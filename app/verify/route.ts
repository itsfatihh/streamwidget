import {studio} from './studio';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';

const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
const table='chessclip:members:v1';
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
function credentials(){
  const env=process.env;
  if(env.UPSTASH_REDIS_REST_URL)return [env.UPSTASH_REDIS_REST_URL,env.UPSTASH_REDIS_REST_TOKEN];
  if(env.KV_REST_API_URL)return [env.KV_REST_API_URL,env.KV_REST_API_TOKEN];
  return [env.STORAGE_KV_REST_API_URL,env.STORAGE_KV_REST_API_TOKEN];
}
async function redis(...args:(string|number)[]){
  const [url,token]=credentials();
  if(!url?.startsWith('https://')||!token)throw Error();
  const res=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify(args),cache:'no-store',signal:AbortSignal.timeout(4500)});
  const data=await res.json();
  if(!res.ok||data.error)throw Error();
  return data.result;
}
export async function POST(req:Request){
  if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>2048)return reply({},400);
  const input=await req.json().catch(()=>null);
  if(!input)return reply({},400);
  const {key,op,id,name,days}=input;
  const now=Date.now();
  try{
    if(!op){
      if(typeof key!=='string'||!/^[a-f0-9]{48}$/.test(key))return reply({active:false});
      const grant=(expires:number)=>reply({active:true,expires,...(input.studio===true?{studio}:{})});
      // One expiring founder invitation before the managed database is provisioned.
      if(!credentials()[0]){
        const expiry=Date.parse('2027-01-08T14:00:00Z');
        return now<expiry && hash(key)==='5452a4811e9dab4d5e4e24fded3bc1046add7dc01bd089e5f5640856b375a999'?grant(expiry):reply({active:false});
      }
      const raw=await redis('HGET',table,hash(key));
      const row=raw&&JSON.parse(raw);
      return row&&!row.blocked&&row.expires>now?grant(row.expires):reply({active:false});
    }
    const admin=process.env.CHESSCLIP_ADMIN_KEY;
    if(!admin||admin.length<32||!timingSafeEqual(Buffer.from(hash(req.headers.get('authorization')||'')),Buffer.from(hash('Bearer '+admin))))
      return reply({error:'Yetkisiz giriş'},403);
    const bad=()=>reply({error:'Üye bilgilerini ve süreyi kontrol et.'},400);
    if(['create','extend'].includes(op)&&(!Number.isInteger(days)||days<1||days>3650))return bad();
    let issued:string|undefined;
    if(op==='create'){
      if(typeof name!=='string'||!name.trim()||name.length>80)return bad();
      issued=randomBytes(24).toString('hex');
      await redis('HSET',table,hash(issued),JSON.stringify({name:name.trim(),expires:now+days*86400000,blocked:false}));
    }else if(op!=='list'){
      if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))return bad();
      const raw=await redis('HGET',table,id);
      if(!raw)return bad();
      const row=JSON.parse(raw);
      switch(op){
        case 'extend':row.expires=Math.max(row.expires,now)+days*86400000;break;
        case 'block':case 'resume':row.blocked=op==='block';break;
        case 'cancel':row.expires=now;break;
        case 'rotate':issued=randomBytes(24).toString('hex');break;
        default:return bad();
      }
      const updated=await redis('EVAL',`
        if redis.call('HGET',KEYS[1],ARGV[1]) ~= ARGV[2] then return 0 end
        redis.call('HSET',KEYS[1],ARGV[3],ARGV[4])
        if ARGV[1] ~= ARGV[3] then redis.call('HDEL',KEYS[1],ARGV[1]) end
        return 1`,1,table,id,raw,issued?hash(issued):id,JSON.stringify(row));
      if(!updated)return reply({error:'Kayıt değişti. Listeyi yenile.'},409);
    }
    const all:string[]=await redis('HGETALL',table);
    const rows=[];
    for(let i=0;i<all.length;i+=2)rows.push({...JSON.parse(all[i+1]),id:all[i]});
    return reply({rows,issued});
  }catch{return reply({error:'Üyelik servisine erişilemedi.'},503)}
}
