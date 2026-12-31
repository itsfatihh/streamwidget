'use client';
import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {Gift,Users,MessageCircle,Smile,Mic,Check,Flame,Clock,Radio,Layers,ChevronRight,Pause,Play,Trophy,Dices,Heart} from 'lucide-react';
import {Fit} from './Interactive';
import {useKickChat} from '@/lib/useKickChat';
import {kickSlug} from '@/lib/kickChannel';
import {findStudio,studioText as t} from '@/lib/studio';
import {createStudio,logos} from '@/lib/studioSession';
import {labels} from '@/lib/interactive';
import {bounds,type Settings} from '@/lib/session';

type Props={id:string;p:Settings;demo?:boolean;preview?:boolean};
const css=`
@keyframes swCardIn{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}
@keyframes swScene{to{transform:translate(10%,12%) scale(1.3)}}
@keyframes swCoin{from{transform:perspective(350px) rotateY(-1080deg) scale(.7)}to{transform:perspective(350px) rotateY(0)}}
@keyframes swCredits{from{transform:translateY(0)}to{transform:translateY(-100%)}}
@keyframes swGlow{50%{opacity:.55}}
.sw-studio{font-family:inherit;font-variant-numeric:tabular-nums;line-height:1.25}
.sw-studio b{font-weight:850}
.sw-studio .row{display:flex;align-items:center;gap:12px}
.sw-studio .name{font-size:17px;font-weight:800;letter-spacing:.015em;overflow-wrap:anywhere}
.sw-studio .value{font-size:36px;font-weight:900;letter-spacing:-.03em;overflow-wrap:anywhere}
.sw-studio .tile{border:1px solid #8794a533;border-radius:12px;background:#8794a512;padding:10px}
.sw-studio .minor{font-size:14px;opacity:.76;font-weight:650}
.sw-studio .pop{animation:swCardIn .32s ease-out both}
.sw-studio .center{display:grid;place-items:center;gap:8px;text-align:center}
@media(prefers-reduced-motion:reduce){.sw-studio .pop{animation:none}}
`;
function duration(seconds:number){return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')}
const palettes=['#69bcff','#fcb95d','#cb9aff','#f77796','#65dfcd'];
function Emote({icon}:{icon:string}){
 return icon.startsWith('[emote:')?<img src={'https://files.kick.com/emotes/'+icon.split(':')[1]+'/fullsize'} width={36} alt={icon.split(':')[2].slice(0,-1)}/>:<span style={{fontSize:32}}>{icon}</span>
}
function Logo({src,error}:{src:string;error:string}){
 const [broken,set]=useState(false);
 if(broken)return error?<div role="alert" className="name">{error}</div>:null;
 return <img className="pop" style={{width:300,height:96,objectFit:'contain'}} src={src} referrerPolicy="no-referrer" alt="" onError={()=>set(true)}/>
}
export default function Studio(props:Props){
 const {id,p}=props;
 return <Render key={JSON.stringify([id,p.channel,p.list,p.keyword,p.teams,p.exclude,p.lang,p.interval,p.minutes,p.rest,p.rounds,p.bo,p.rows,p.sides,p.goal])} {...props}/>
}
function Render({id,p,demo,preview}:Props){
 const def=findStudio(id)!;
 const [session]=useState(()=>createStudio(id,p));
 const {L,items,pair,seconds,keyword,goal,sides,wins,rounds}=session.cfg;
 const channel=kickSlug(p.channel||'');
 const [testing,setTesting]=useState(false);
 const [view,setView]=useState(()=>session.read(0));
 const [elapsed,setElapsed]=useState(0);
 const index=useRef(0);
 const dirty=useRef(false);
 const live=def.connected&&!demo?channel:'';
 const status=useKickChat(live,m=>{session.input(m,Date.now());dirty.current=true},0,undefined,true);
 useEffect(()=>{
   if(demo)return;
   if(!def.connected&&['webcam','scene','watermark'].includes(id))return;
   const start=Date.now();
   const timer=setInterval(()=>{
     const now=Date.now();
     if(!def.connected)setElapsed(Math.floor((now-start)/1000));
     else if(dirty.current||id==='rounds'||id==='first-chat'){
       dirty.current=false;setView(session.read(now));
     }
   },def.connected?120:500);
   return ()=>clearInterval(timer);
 },[session,demo,def,id]);
 const sample=!!demo||!!preview&&!channel&&!testing&&def.connected;
 const v=view;
 const title=p.title?.trim()||def.name[L];
 const person=p.handle?.trim()||'StreamWidget';
 const accent=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:'#53fc18';
 const light=p.skin==='light',clear=p.skin==='clear';
 const color=light?'#162131':'#f8fafc';
 const ink=light?'#165c39':accent;
 const surface=clear?'transparent':light?'#fffffff5':'linear-gradient(130deg,#1b242ef7,#090e17f7)';
 const names=['nova','pixel','atlas','mira','luna','leo'];
 const label=(s:string,icon:ReactNode)=><div className="row" style={{marginBottom:14}}><span style={{color:ink}}>{icon}</span><div className="name">{s}</div></div>;
 const empty=<div className="minor">{t.waiting[L]}…</div>;
 const stat=(icon:ReactNode,n:number)=><div className="center tile" style={{flex:1}}><span style={{color:ink}}>{icon}</span><b style={{fontSize:24}}>{n}</b></div>;
 const progress=(k:number)=><div style={{height:10,borderRadius:8,background:color+'26',overflow:'hidden'}}><div style={{height:'100%',background:accent,width:Math.min(100,k*100)+'%',transition:'width .25s'}}/></div>;
 const number=(s:string|number)=><div className="value" style={{color:ink}}>{s}</div>;
 const bare=['scene','webcam','watermark','lower-third'].includes(id);
 const card:CSSProperties={width:420,borderRadius:20,background:surface,color,padding:22,border:clear?'none':'1px solid '+color+'26',boxShadow:clear?'none':'0 5px 16px #0002',textShadow:clear?'0 2px 6px #000':'none'};
 function body():ReactNode{
   if(id==='giveaway'){
    const n=sample?147:v.count;
    return <>{label(title,<Gift/>)}<div className="row" style={{justifyContent:'space-between'}}>
    {v.value?<div key={v.version} className="pop"><div className="minor">{t.winner[L]}</div>{number('@'+v.value)}</div>:<div><div className="minor">{sample||v.active?t.open[L]:n?labels.closed[L]:t.waiting[L]}</div>{number(keyword)}</div>}
    <div className="tile row"><Users size={19}/><b style={{fontSize:22}}>{n}</b></div></div></>
   }
   if(id==='viewer-queue'){
    const list=sample?names.slice(0,3):v.players;
    return <>{label(title+' · '+(sample?3:v.count),<Users/>)}{v.value&&number('@'+v.value)}
     {list.map((u,i)=><div key={u} className="row tile" style={{marginTop:5}}><b style={{color:ink}}>0{i+1}</b><b>{u}</b></div>)}
     <div className="minor mt-3">!play　/　!leave</div></>
   }
   if(id==='first-chat'||id==='ask-box'){
    const ask=id==='ask-box';
    if(!sample&&!v.value)return preview?empty:null;
    return <div key={v.version} className="pop">{label(ask?title:(p.title||t.welcome[L]),ask?<Mic/>:<Heart/>)}{number('@'+(sample?'nova':v.value))}{ask&&<div className="name mt-2">{sample?t.question[L]:v.detail}</div>}</div>
   }
   if(id==='word-cloud'){
    const list=sample?['GG','KICK','nova','pixel','stream','live','atlas','chat','mira'].map((w,i)=>[w,10-i] as [string,number]):v.sorted;
    if(!list.length)return empty;
    return <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1">{list.map(([w,n],i)=><span key={w} style={{color:light?color:i?palettes[i%5]:ink,fontSize:14+Math.round(n/list[0][1]*28),fontWeight:900,overflowWrap:'anywhere'}}>{w}</span>)}</div>
   }
   if(id==='emote-top'){
    const list=sample?[['🔥',72],['💚',54],['😂',33]] as [string,number][]:v.sorted;
    return <>{label(title,<Smile/>)}{!list.length&&empty}<div className="flex flex-wrap justify-center gap-2">{list.map(([icon,n])=><div key={icon} className="tile center" style={{minWidth:80}}><Emote icon={icon}/><b>{n}</b></div>)}</div></>
   }
   if(id==='chat-summary')return <>{label(title,<Radio/>)}<div className="row">{stat(<MessageCircle/>,sample?842:v.total)}{stat(<Users/>,sample?186:v.count)}{stat(<Smile/>,sample?314:v.emoji)}</div></>;
   if(id==='message-goal'){
    const n=sample?Math.ceil(goal*.72):v.total;
    return <>{label(title,n>=goal?<Trophy/>:<Flame/>)}<div className="row mb-3">{number(n)}<b>/ {goal}</b><b style={{marginLeft:'auto'}}>{Math.floor(n/goal*100)}%</b></div>{progress(n/goal)}</>
   }
   if(id==='credits'){
    if(!sample&&!v.active)return preview?empty:null;
    const users=sample?names:v.credits;
    return <div style={{textAlign:'center'}}><div className="name mb-3" style={{color:ink}}>{p.title||t.end[L]}</div>
    <div style={{height:165,overflow:'hidden'}}><div key={v.version} style={{animation:demo?'none':'swCredits '+Math.max(7,users.length*1.3)+'s linear infinite',paddingTop:demo?0:165}}>
    {users.map(u=><div style={{fontSize:24,fontWeight:800,padding:'4px 0'}} key={u}>@{u}</div>)}</div></div></div>
   }
   if(id==='bingo'||id==='checklist'){
    const bingo=id==='bingo';
    const marked=sample?new Set(bingo?[0,4,7]:[0]):v.marks;
    return <>{label(v.bingo?'BINGO!':title,v.bingo?<Trophy/>:<Check/>)}<div style={{display:'grid',gap:6,gridTemplateColumns:bingo?'repeat(3,minmax(0,1fr))':'1fr'}}>
    {items.map((s,i)=><div key={i} className="row tile" style={{fontWeight:750,justifyContent:bingo?'center':'start',background:marked.has(i)?accent:undefined,color:marked.has(i)?'#101620':undefined,overflowWrap:'anywhere'}}>{!bingo&&(marked.has(i)?<Check size={18}/>:<span>{i+1}.</span>)}{s}</div>)}</div></>
   }
   if(id==='dice'||id==='coin'){
    const coin=id==='coin';
    const n=sample?coin?0:Math.min(4,sides-1):v.value===''?-1:Number(v.value);
    return <div className="row" style={{justifyContent:'space-around'}}><div>{label(title,coin?<Layers/>:<Dices/>)}<div className="minor">{coin?'!flip':'!roll · D'+sides}</div></div>
    <div key={v.version} style={{borderRadius:coin?'50%':20,background:coin?'linear-gradient(145deg,#fff1ad,#e99c2a)':accent,color:'#101820',width:116,height:116,border:'4px solid #ffffff66',boxShadow:'inset 0 -7px #0002',animation:'swCoin .8s ease-out',fontSize:coin?18:45,fontWeight:950,overflowWrap:'anywhere',padding:8}} className="center">{n<0?'?':coin?pair[n]:n+1}</div></div>
   }
   if(id==='best-of'){
    const score=sample?[1,0]:v.score;
    return <>{label(title+' · BO'+(wins*2-1),<Trophy/>)}{pair.map((s,i)=><div className="row tile mt-2" key={i}><b className="truncate flex-1">{s}</b>{score[i]===wins&&<Trophy size={18} color={ink}/>}{Array.from({length:wins},(_,j)=><span key={j} style={{width:22,height:12,transform:'skew(-20deg)',borderRadius:3,background:j<score[i]?accent:color+'33'}}/>)}</div>)}</>
   }
   if(id==='rounds'||id==='pomodoro'){
    const pom=id==='pomodoro',focus=bounds(p.minutes,1,180,25)*60,rest=bounds(p.rest,1,180,5)*60;
    const pos=elapsed%(focus+rest),pause=pos>=focus;
    const left=pom?(pause?rest+focus:focus)-pos:sample?Math.ceil(seconds*.65):Math.ceil(v.remaining/1000);
    return <>{label(pom?(pause?t.pause[L]:t.focus[L]):left?title+' · '+v.round+'/'+rounds:t.done[L],<Clock/>)}<div className="row mb-3">{number(duration(left))}{pom||v.active?<Play size={22}/>:<Pause size={22}/>}</div>{progress(left/(pom?pause?rest:focus:seconds))}</>
   }
   if(id==='watermark')return <div className="row" style={{opacity:bounds(p.opacity,10,100,60)/100,color,textShadow:'0 2px 6px #0007',fontSize:28,fontWeight:950}}><Radio color={accent} size={36}/>kick.com/{person.replace(/^@/,'')}</div>;
   if(id==='sponsors'){
    const links=logos(p).filter(u=>/^https:\/\//i.test(u));
    if(!links.length)return !demo?null:<div className="center" style={{height:78,fontSize:32,fontWeight:950,color:ink}}>✦ NOVA</div>;
    return <div className="center"><Logo error={preview?t.broken[L]:''} key={links[Math.floor(elapsed/seconds)%links.length]} src={links[Math.floor(elapsed/seconds)%links.length]}/></div>
   }
   if(id==='scene'){
    const heading=p.scene==='end'?t.end:p.scene==='brb'?t.brb:t.start;
    return <div className="center relative overflow-hidden" style={{width:720,height:405,background:clear?'transparent':light?'#eff4f5':'#091119',color}}>
     {!clear&&<div style={{position:'absolute',inset:'-30%',background:'radial-gradient(ellipse at 70% 22%,'+accent+'50,transparent 45%),radial-gradient(ellipse at 15% 65%,#6777ff66,transparent 42%)',animation:demo?'none':'swScene 6s ease-in-out infinite alternate'}}/>}
     <div className="relative center" style={{padding:30}}><Radio size={44} color={ink}/><b style={{fontSize:52,letterSpacing:'-.04em'}}>{heading[L]}</b><span style={{letterSpacing:4,fontSize:20}}>{person}</span></div></div>
   }
   if(id==='webcam'){
    return <div style={{width:480,aspectRatio:['16:9','4:3','1:1','9:16'].includes(p.ratio)?p.ratio.replace(':',' / '):'16 / 9',position:'relative',borderRadius:18,border:'3px solid '+accent,boxShadow:'inset 0 0 15px '+accent+'44'}}>
    <div style={{position:'absolute',inset:-4,borderRadius:18,boxShadow:'0 0 16px '+accent+'88',animation:'swGlow 2s infinite alternate'}}/>{p.handle||demo?<b style={{position:'absolute',bottom:-2,left:20,background:accent,color:'#0c1511',padding:'6px 20px',borderRadius:'10px 10px 0 0'}}>{person}</b>:null}</div>
   }
   if(id==='lower-third'){
    if(!demo&&elapsed%(seconds+5)>=5)return preview?<div className="minor">{t.waiting[L]} · {duration(seconds+5-elapsed%(seconds+5))}</div>:null;
    return <div className="pop" style={{...card,borderLeft:'8px solid '+accent,borderRadius:'0 16px 16px 0'}}>{number(person)}<div className="name">{p.title||t.guest[L]}</div></div>
   }
   const i=Math.floor(elapsed/seconds)%items.length;
   return <div key={i} className="row pop"><ChevronRight color={ink}/><div className="name flex-1">{items[i]}</div><span className="minor">{i+1}/{items.length}</span></div>
 }
 const content=body();
 const scale=bounds(p.scale,50,200,100)/100;
 const large=id==='scene'||id==='webcam';
 const overlay=<div className="sw-studio w-full h-full" style={{color:'#fff'}}><style>{css}</style>
 {content&&<Fit scale={demo ? .67 : large&&!preview ? scale*10 : scale}><div style={bare?undefined:card}>{content}</div></Fit>}</div>;
 if(!preview)return overlay;
 const admin=id==='checklist'?[...items.map((_,i)=>'!task '+(i+1)),'!task reset']:def.admin;
 function test(cmd:string,mod:boolean){
  if(live)return;
  setTesting(true);
  const user=mod?'host':id==='ask-box'||cmd==='!leave'?'nova':names[index.current++%names.length];
  session.input({id:crypto.randomUUID(),content:cmd==='!ask'?cmd+' '+t.question[L]:cmd,sender:{username:user}},Date.now(),mod);
  setView(session.read(Date.now()));
 }
 const buttons=(cmds:string[],mod:boolean)=><div className="flex flex-wrap gap-2">{cmds.map(raw=>{
  const cmd=raw==='!join'?keyword:raw;
  const disabled=id==='giveaway'&&(cmd==='!draw open'&&(v.active||!!v.value)||cmd==='!draw pick'&&(!v.count||!!v.value)||cmd===keyword&&!v.active);
  return live?<code className="px-2 py-1 bg-slate-500/10 rounded" key={cmd}>{cmd}</code>:<button type="button" className="border border-slate-500/30 bg-slate-500/10 hover:bg-emerald-500/20 disabled:opacity-40 px-3 py-2 rounded-lg text-xs font-mono cursor-pointer" key={cmd} disabled={disabled} onClick={()=>test(cmd,mod)}>{cmd}</button>
 })}</div>;
 return <div className="grid gap-3 min-w-0">
 <div className="relative rounded-2xl overflow-hidden border border-white/10" style={{height:360,background:'radial-gradient(ellipse at bottom,#17343b,transparent 70%),radial-gradient(#ffffff16 1px,transparent 1px) 0 0/16px 16px,#101518'}}>{overlay}{sample&&<small className="absolute left-3 top-2 text-white/60">{labels.sample[L]}</small>}</div>
 {def.connected&&<div className="grid gap-3 text-sm p-4 border border-slate-500/30 rounded-xl">
 <div className="flex justify-between gap-2 flex-wrap"><b>{labels.guide[L]}</b><span className="opacity-80">{live?L==='tr'?status:status.startsWith('Canlı sohbet bağlı')?'● '+t.live[L]:'Kick…':labels.need[L]}</span></div>
 {buttons(admin,true)}
 {def.audience.length>0&&<><b>{live?t.live[L]:labels.viewer[L]}</b>{buttons(def.audience,false)}</>}
 <p className="opacity-80 leading-relaxed">{labels.help[L]} {id==='giveaway'&&t.source[L]}</p></div>}
 </div>
}
