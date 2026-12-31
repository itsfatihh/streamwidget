'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Skull,Trophy,Swords,Timer,Flame,Check,Pause,Play} from 'lucide-react';
import {useKickChat,type Message} from '@/lib/useKickChat';
import {kickSlug} from '@/lib/kickChannel';
import {createSession,bounds,type Settings} from '@/lib/session';
import {actions,findInteractive,labels} from '@/lib/interactive';

type Props={id:string;p:Settings;demo?:boolean;preview?:boolean};
const clock=(ms:number)=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(v=>String(v).padStart(2,'0')).join(':');
const colors=['#53fc18','#73cfff','#ffb957','#ff839d','#bda1ff','#5fe3cf','#fefd8e','#fb8b62','#79aaff','#ebadff'];
function Wheel({items,angle,accent}:{items:string[];angle:number;accent:string}){
 const step=360/items.length;
 return <div style={{position:'relative',width:260,margin:'0 auto'}}>
  <div style={{position:'absolute',top:-5,left:119,zIndex:1,width:0,height:0,borderLeft:'11px solid transparent',borderRight:'11px solid transparent',borderTop:'24px solid white',filter:'drop-shadow(0 3px 4px #0008)'}}/>
  <div style={{borderRadius:'50%',width:260,height:260,background:'conic-gradient('+items.map((_,i)=>(i?colors[i]:accent)+' '+i*step+'deg '+(i+1)*step+'deg').join(',')+')',transform:'rotate('+angle+'deg)',transition:angle?'transform 3.6s cubic-bezier(.15,.72,.07,1)':'none',boxShadow:'0 0 0 5px #1c232d,0 8px 26px #0006'}}>
  {items.map((v,i)=><div key={i} style={{position:'absolute',width:130,top:118,left:130,lineHeight:'24px',transformOrigin:'left center',transform:'rotate('+((i+.5)*step-90)+'deg)',paddingLeft:26,color:'#0a1014',textShadow:'0 0 5px #fff8',fontSize:14,fontWeight:900}}><div className="truncate" style={{width:96}}>{v}</div></div>)}
  <div style={{position:'absolute',inset:109,borderRadius:'50%',background:'#121820',border:'5px solid white'}}/>
  </div>
 </div>
}

export function Fit({children,scale}:{children:ReactNode;scale:number}){
 const box=useRef<HTMLDivElement>(null),content=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const el=content.current!,parent=box.current!;
   function fit(){el.style.transform='scale('+Math.min(scale,(parent.clientWidth-10)/el.offsetWidth,(parent.clientHeight-10)/el.offsetHeight)+')'}
   const resize=new ResizeObserver(fit);resize.observe(parent);resize.observe(el);fit();
   return ()=>resize.disconnect();
 },[scale]);
 return <div ref={box} className="w-full h-full flex items-center justify-center overflow-hidden"><div ref={content} className="shrink-0" style={{transform:'scale('+scale+')'}}>{children}</div></div>
}

export default function Interactive(props:Props){
 const {id,p}=props;
 return <Session key={JSON.stringify([id,p.channel,p.items,p.duration,p.min,p.minutes,p.rows,p.lang])} {...props}/>
}
function Session({id,p,demo,preview}:Props){
 const [session]=useState(()=>createSession(id,p));
 const {items}=session;
 const [view,setView]=useState(()=>session.tick(0));
 const [tested,setTested]=useState(false);

 const lang=Object.prototype.hasOwnProperty.call(labels.start,p.lang)?p.lang:'en';
 const name=findInteractive(id)!.name[lang];
 const channel=kickSlug(p.channel||'');
 const sample=!!demo||!!preview&&!channel&&!tested&&id!=='spin-wheel'&&id!=='marathon-timer';
 const poll=id==='chat-poll',battle=id==='chat-battle',wheel=id==='spin-wheel',combo=id==='emote-combo';
 const accent=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:'#53fc18';
 const light=p.skin==='light';
 const ink=light?'#101722':'#f8fafc';
 const highlight=light?'#10361b':accent;
 const surface=light?'#ffffffed':p.skin==='clear'?'transparent':'linear-gradient(125deg,#19242bf5,#0a0f16f5)';

 const live=demo?'':channel;
 const status=useKickChat(live,(message:Message)=>{
    session.input(message,Date.now());
    if(!['chat-leaders','hype-meter','emote-combo'].includes(id)&&message.content.trim().startsWith('!'))setView(session.tick(Date.now()));
 },0,undefined,true);
 useEffect(()=>{
   if(demo||!['chat-leaders','hype-meter','emote-combo','chat-battle','chat-poll','spin-wheel','marathon-timer'].includes(id))return;
   const timer=setInterval(()=>{
     const next=session.tick(Date.now());
     setView(old=>old.counts.every((v,i)=>v===next.counts[i])&&old.left===next.left&&old.done===next.done&&old.spinning===next.spinning&&old.top===next.top&&old.hype===next.hype&&old.streak===next.streak&&old.version===next.version&&old.combo===next.combo?old:next);
   },150);
   return ()=>clearInterval(timer);
 },[session,demo,id]);
 const commands=actions(id);
 const [first,second]=sample?[7,3]:view.counts;
 const title=p.title?.trim()||name;
 const tall=id==='chat-leaders';
 const theme={width:wheel?310:400,padding:wheel?'18px 14px':'20px 24px',borderRadius:22,background:surface,color:ink,fontVariantNumeric:'tabular-nums',border:p.skin==='clear'?'none':'1px solid '+ink+'22',textShadow:p.skin==='clear'?'0 2px 6px #000':'none',boxShadow:p.skin==='clear'?'none':'0 6px 20px #0002'} as const;
 const caption=(s:string)=><div className="truncate font-bold" style={{fontSize:16,letterSpacing:'.04em',opacity:.88}}>{s}</div>;
 const bar=(percent:number,color:string)=><div style={{height:9,borderRadius:8,background:ink+'20',overflow:'hidden'}}><div style={{height:'100%',background:color,width:percent+'%',borderRadius:8,transition:'width .3s ease'}}/></div>;
 function body(){
   if(wheel)return <><Wheel items={items} angle={view.angle} accent={accent}/><div className="mt-4 text-center break-words font-black text-xl" style={{color:highlight}}>{view.spinning?'•••':view.winner<0?'!spin':items[view.winner]}</div></>;
   if(poll||battle){
     const votes=sample?items.map((_,i)=>[48,32,14,4,2][i]):view.counts;
     const sum=votes.reduce((a,b)=>a+b,0);
     const progress=votes.map(n=>sum?100*n/sum:0);
     const top=Math.max(...votes);
     return <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
      <strong className="break-words min-w-0 text-xl">{battle?name:p.title?.trim()||labels.question[lang]}</strong>
      <b className="shrink-0 text-sm" style={{color:highlight}}>{sample?'00:38':view.done?labels.closed[lang]:view.until?clock(Math.ceil(view.left/1000)*1000).slice(3):labels.ready[lang]}</b></div>
      {items.map((v,i)=><div key={i}><div className="flex items-center gap-2 mb-1 text-base">
      <b className="px-2 rounded-md text-slate-950" style={{background:battle?['#61bdff','#ff899d'][i]:accent}}>{battle?'!':''}{i+1}</b>
      <b className="break-words flex-1 min-w-0">{v}</b>
      {view.done&&top>0&&votes[i]===top&&<Check size={18}/>}
      <span className="opacity-70">{votes[i]}</span><b className="w-14 text-right">{Math.round(progress[i])}%</b></div>
      {bar(progress[i],battle?['#61bdff','#ff899d'][i]:accent)}</div>)}
      <div className="text-sm opacity-75 font-bold">{sum} {labels.votes[lang]}</div>
     </div>
   }
   if(tall){
     const rows=sample?[['nova',128],['pixel',96],['atlas',74]] as [string,number][]:view.top;
     return <div className="grid gap-2"><div className="flex gap-2 items-center"><Trophy size={20} color={highlight}/>{caption(name)}</div>
     {!rows.length&&caption(labels.waiting[lang])}
     {rows.map(([user,n],i)=><div key={user} className="relative flex items-center gap-3 rounded-lg px-3 py-1.5 overflow-hidden">
     <div className="absolute inset-y-0 left-0 rounded-lg" style={{background:accent,opacity:.13,width:n/rows[0][1]*100+'%'}}/>
     <b style={{color:['#e8ae37','#9daabd','#cd875f'][i]||ink}}>{String(i+1).padStart(2,'0')}</b>
     <b className="truncate flex-1">{user}</b><b>{n}</b></div>)}</div>
   }
   if(id==='hype-meter'){
     const n=sample?46:view.hype,goal=bounds(p.goal,1,100000,60);
     const hot=n>=goal;
     return <div className="grid gap-3"><div className="flex items-center gap-2"><Flame color={hot?'#ff814b':highlight}/>{caption(name)}<b className="ml-auto">{n} {labels.minute[lang]}</b></div>
     <div className="flex gap-1">{Array.from({length:28},(_,i)=><i key={i} style={{height:32,flex:1,borderRadius:3,background:i<28*n/goal?(i>23?'#ff824e':i>19?'#facc15':accent):ink+'22'}}/>)}</div></div>
   }
   if(combo){
     const icon=sample?'🔥':view.combo;
     return <div key={view.version} className="flex items-center justify-center gap-5" style={{animation:'swBump .22s ease-out'}}>
       {!icon?caption(labels.waiting[lang]):<><span style={{fontSize:64,lineHeight:1}}>{icon.startsWith('[')?<img src={'https://files.kick.com/emotes/'+icon.split(':')[1]+'/fullsize'} width={72} alt={icon.split(':')[2].slice(0,-1)}/>:icon}</span>
       <div><div style={{fontSize:48,lineHeight:1,color:highlight,fontWeight:950}}>×{sample?24:view.streak}</div><b style={{letterSpacing:'.25em'}}>COMBO</b></div></>}
     </div>
   }
   if(id==='scoreboard')return <div className="grid items-center text-center font-black gap-2" style={{gridTemplateColumns:'minmax(0,1fr) auto minmax(0,1fr)'}}>
    <span className="truncate text-lg">{items[0]}</span><div className="flex items-center gap-3 text-4xl"><span style={{color:highlight}}>{sample?2:first}</span><Swords size={19}/>{sample?1:second}</div><span className="truncate text-lg">{items[1]}</span></div>
   if(id==='win-loss')return <div className="grid gap-2">{caption(title)}<div className="flex items-center justify-between font-black text-3xl"><span style={{color:highlight}}>W {first}</span><span style={{color:light?'#b52947':'#ff829a'}}>L {second}</span><span>{Math.round(first/(first+second||1)*100)}%</span></div>{bar(first/(first+second||1)*100,accent)}</div>
   if(id==='death-counter')return <div className="flex items-center gap-4"><Skull size={46} color={highlight}/>{caption(title)}<b key={view.version} className="ml-auto text-5xl" style={{animation:'swBump .2s ease-out'}}>{sample?12:first}</b></div>
   return <div><div className="flex items-center justify-center gap-2"><Timer color={highlight} size={19}/>{caption(title)}</div><div className="flex items-center justify-center gap-3 mt-2"><span className="font-black text-5xl" style={{color:highlight}}>{demo?'01:42:18':clock(Math.ceil(view.left/1000)*1000)}</span>{view.until||demo?<Play size={22}/>:<Pause size={22}/>}</div></div>
 }
 function test(cmd:string){
   setTested(true);
   const uuid=crypto.randomUUID();
   session.input({id:uuid,content:cmd,sender:{username:'nova_'+uuid.slice(0,4)}},Date.now(),true);
   setView(session.tick(Date.now()));
 }
 const viewerButtons=poll||battle?items.map((_,i)=>(battle?'!':'')+(i+1)):combo?['🔥','💚']:tall||id==='hype-meter'?['GG!']:[];
 const idle=p.idle==='hide'&&((wheel&&view.winner<0)||((battle||poll)&&!view.until&&!view.done));
 if(!demo&&!preview&&idle)return null;
 const renderButtons=(list:string[],viewer=false)=><div className="flex flex-wrap gap-2">{list.map(cmd=><button type="button" disabled={(viewer&&(poll||battle)&&!view.until)||(wheel&&!!view.spinning)} className="cursor-pointer rounded-lg border border-slate-500/30 bg-slate-500/10 px-2.5 py-1.5 text-xs font-mono hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-default" key={cmd} onClick={()=>test(cmd)}>{cmd}</button>)}</div>;
 const overlay=<Fit scale={demo?(wheel ? .42 : tall||poll||battle ? .64 : .7):bounds(p.scale,50,200,100)/100}>
 <style>{'@keyframes swBump{from{transform:scale(.88)}to{transform:scale(1)}}'}</style>
 {(!combo||preview||demo||view.combo)&&<div style={theme}>{body()}</div>}</Fit>;
 if(!preview)return overlay;
 return <div className="grid gap-3 min-w-0">
 <div className="relative rounded-2xl overflow-hidden border border-white/10" style={{height:360,background:'radial-gradient(ellipse at bottom,#17343b,transparent 70%),radial-gradient(#ffffff16 1px,transparent 1px) 0 0/16px 16px,#101518'}}>{overlay}{sample&&<small className="absolute left-3 top-2 text-white/60">{labels.sample[lang]}</small>}</div>
 <div className="rounded-2xl border border-slate-500/30 p-4 grid gap-3 text-sm">
 <div className="flex flex-wrap gap-2 items-center justify-between"><b>{labels.guide[lang]}</b><span className="text-xs opacity-80">{channel?lang==='tr'?status:status.startsWith('Canlı sohbet bağlı')?'● LIVE':'Kick…':labels.need[lang]}</span></div>
 {renderButtons(commands)}
 {!!viewerButtons.length&&<><b>{labels.viewer[lang]}</b>{renderButtons(viewerButtons,true)}</>}
 <p className="opacity-80 leading-relaxed">{labels.help[lang]}</p>
 </div></div>
}
