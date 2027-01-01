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
async function resolveVod(id:unknown){
  if(typeof id!=='string'||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))
    return reply({error:'Geçersiz Kick kayıt numarası.'},400);
  try{
    const res=await fetch('https://web.kick.com/api/v1/stream/'+id+'/playback',{
      method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({video_player:{player:{}},video_session:{},user_session:{non_personalised_ads:true}}),
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8500)
    });
    if(res.status===429)return reply({error:'Kick istek sınırına ulaştı. Biraz sonra tekrar dene.'},429);
    if([401,403].includes(res.status))return reply({error:'Kick erişim vermedi. Herkese açık bir geçmiş yayın seç.'},403);
    const data=res.ok?await res.json().catch(()=>null):null;
    let vod=data?.playback_url?.vod;
    if(!vod){
      const fallback=await fetch('https://kick.com/api/v1/video/'+id,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
      if(fallback.ok)vod=(await fallback.json()).source;
    }
    const url=new URL(vod);
    if(url.protocol!=='https:'||!url.pathname.endsWith('.m3u8'))throw Error();
    if(!['web.kick.com','stream.kick.com'].includes(url.hostname)||url.port||url.username||url.password)throw Error();
    // Only the top-level playlist needs same-origin delivery. Video stays on Kick's CDN.
    const master=await fetch(url.href,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!master.ok)return reply({error:'Kick yayın listesi açılamadı.'},master.status);
    const text=await master.text();
    if(!text.trimStart().startsWith('#EXTM3U')||text.length>1000000)throw Error();
    function absolute(ref:string){
      const child=new URL(ref,url);
      if(child.protocol!=='https:'||child.username||child.password||child.port||
        !['.kick.com','.cloudfront.net','.live-video.net','.kickcdn.com'].some(domain=>child.hostname.endsWith(domain)))throw Error();
      return child.href;
    }
    const body=text.split(/\r?\n/).map(line=>{
      if(!line.trim())return '';
      if(line.startsWith('#'))return line.replace(/URI="([^"]+)"/g,(_,value)=>'URI="'+absolute(value)+'"');
      return absolute(line.trim());
    }).join('\n');
    return new Response(body,{headers:{'Content-Type':'application/vnd.apple.mpegurl','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }catch{return reply({error:'Kick oynatma adresi alınamadı. Kayıt erişimini kontrol et veya masaüstü sürümünü dene.'},502)}
}
export async function GET(req:Request){
  const now=Date.now();
  try{
    const session=req.headers.get('cookie')?.match(/(?:^|; *)cc_vod=([a-f0-9]{64})(?:;|$)/)?.[1];
    if(!session)return reply({error:'Üye girişi yapıp tekrar dene.'},401);
    const raw=await redis('HGET',table,session);
    const record=raw&&JSON.parse(raw);
    if(!record||record.blocked||record.expires<=now)return reply({error:'Üyelik aktif değil.'},403);
    return resolveVod(new URL(req.url).searchParams.get('vod'));
  }catch{return reply({error:'Üyelik kontrol edilemedi.'},503)}
}
export async function POST(req:Request){
  if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>2048)return reply({},400);
  const input=await req.json().catch(()=>null);
  if(!input)return reply({},400);
  const {key,op,id,name,days}=input;
  const now=Date.now();
  try{
    if(!op){
      if(input.vod!==undefined){
        if(typeof input.vod!=='string'||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(input.vod))return reply({},400);
        const session=req.headers.get('cookie')?.match(/(?:^|; *)cc_vod=([a-f0-9]{64})(?:;|$)/)?.[1];
        if(!session)return reply({error:'Üye girişi yapıp tekrar dene.'},401);
        const link=new URL('/verify',req.url);
        link.searchParams.set('vod',input.vod);
        link.searchParams.set('format','master.m3u8');
        return reply({source:link.href});
      }
      if(typeof key!=='string'||!/^[a-f0-9]{48}$/.test(key))return reply({active:false});
      const grant=(expires:number)=>{
        const response=reply({active:true,expires,...(input.studio===true?{studio}:{})});
        if(input.studio===true)response.headers.set('Set-Cookie','cc_vod='+hash(key)+'; Path=/verify; HttpOnly; Secure; SameSite=Strict');
        return response;
      };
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
