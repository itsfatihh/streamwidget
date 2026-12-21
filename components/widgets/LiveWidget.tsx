'use client';
import {useEffect,useRef,useState} from 'react';
import {sampleNews} from '@/lib/extras';
import {useKickChat} from '@/lib/useKickChat';
type Props={slug:string;p:Record<string,string>;preview?:boolean;demo?:boolean};
const pace=(v:string)=>Math.min(2,Math.max(.4,Number(v)||1));
type Drop={id:number;value:string;x:number;time:number};
function Rain({p,demo,preview}:Props){
 const [drops,set]=useState<Drop[]>([]);
 const seq=useRef(0);
 function add(content:string){
   const parts=content.match(/\[emote:\d+:[^\]]+\]|(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*)/gu);
   if(!parts)return;
   const batch=parts.slice(0,14).map(value=>({value,id:++seq.current,x:Math.random()*92,time:2.4+Math.random()*1.8}));
   set(old=>old.concat(batch).slice(-90));
 }
 useKickChat(p.channel||'',m=>add(m.content),0,undefined,true);
 const size=demo?26:Math.min(100,Math.max(20,Number(p.size)||54));
 const sample=demo||(preview&&!p.channel);
 return <div className="relative w-full h-full overflow-hidden" style={{containerType:'size'}}>
 <style>{'@keyframes swDrop{from{transform:translateY(-110%) rotate(-18deg)}to{transform:translateY(105cqh) rotate(26deg)}}'}</style>
 {sample&&Array.from('🔥💚😂👏🚀😍🎉😎').map((v,i)=><span key={i} style={{position:'absolute',top:0,left:i*12+'%',fontSize:size,animation:'swDrop '+(3+i%3)/pace(p.pace)+'s linear -'+i*.73+'s infinite'}}>{v}</span>)}
 {drops.map(d=><span key={'d'+d.id} onAnimationEnd={()=>set(old=>old.filter(x=>x.id!==d.id))} style={{position:'absolute',top:0,left:'min('+d.x+'%, calc(100% - '+size+'px))',fontSize:size,lineHeight:1,animation:'swDrop '+d.time/pace(p.pace)+'s linear both'}}>
 {d.value.startsWith('[')?<img alt="" width={size} src={'https://files.kick.com/emotes/'+d.value.split(':')[1]+'/fullsize'} onError={e=>{const el=e.currentTarget;if(!el.dataset.retry){el.dataset.retry='1';el.src=el.src.replace('files.kick','static-files.kick')}}}/>:d.value}</span>)}
 {preview&&<button type="button" className="absolute bottom-1 left-1 rounded-lg bg-black/70 text-white p-2 text-xs" onClick={()=>add('🔥💚😂👏🚀😍🎉😎')}>▶ {p.lang==='tr'?'Dene':'Test'}</button>}
 </div>
}
function Meter({slug,p,demo,preview}:Props){
 const [fix,set]=useState<{speed:number;distance:number}|null>(null);
 useEffect(()=>{
   set(null);
   if(!p.session)return;
   let stopped=false,timer:ReturnType<typeof setTimeout>;
   async function read(){
     let data=null;
     try{
       const r=await fetch('/api/gps',{headers:{'x-gps-session':p.session},cache:'no-store',signal:AbortSignal.timeout(6000)});
       if(r.ok)data=await r.json();
     }catch{}
     if(stopped)return;
     set(data?.status==='live'?data:null);
     timer=setTimeout(read,3000);
   }
   read();
   return ()=>{stopped=true;clearTimeout(timer)};
 },[p.session]);
 if(!fix&&!preview&&!demo)return null;
 const speed=slug==='speedometer', imperial=p.unit===(speed?'mph':'mi');
 const value=(speed?fix?.speed??68:(fix?.distance??12480)/1000)*(imperial ? 0.621371 : 1);
 const unit=speed?(imperial?'mph':'km/h'):(imperial?'mi':'km');
 const accent=p.accent||'#53fc18';
 const display=new Intl.NumberFormat(['tr','de','fr','pt','ru','es'].includes(p.lang)?p.lang:'en',{minimumFractionDigits:speed?0:2,maximumFractionDigits:speed?0:2}).format(value);
 return <div className="flex flex-col items-center gap-2">
 <div className="flex items-center justify-center relative" style={{background:background(p.skin),color:p.skin==='light'?'#10191c':'white',borderRadius:speed?'50%':20,width:speed?(demo?116:220):'auto',aspectRatio:speed?'1':'auto',padding:speed?0:'14px 22px',gap:12}}>
 {speed?<svg className="absolute inset-0 w-full" viewBox="0 0 120 120">
 {[1,Math.min(1,value/(imperial?120:200))].map((n,i)=><circle key={i} cx="60" cy="60" r="51" fill="none" stroke={i?accent:'currentColor'} opacity={i?1:.16} strokeWidth="7" strokeLinecap="round" pathLength="100" strokeDasharray={75*n+' 100'} transform="rotate(135 60 60)" style={{transition:'stroke-dasharray 1s'}}/>)}
 </svg>:<svg width={demo?30:46} viewBox="0 0 40 40" fill="none" stroke={accent} strokeWidth="3"><circle cx="8" cy="31" r="4"/><circle cx="32" cy="9" r="4"/><path d="M12 31H27Q38 31 34 23Q32 20 26 20H13Q2 20 6 12Q8 9 14 9H28"/></svg>}
 <div className="text-center font-black leading-none tabular-nums" style={{fontSize:speed?(demo?35:66):(demo?28:44)}}>{display}<div style={{fontSize:demo?11:16,letterSpacing:2,marginTop:6,color:accent}}>{unit}</div></div>
 </div>
 {preview&&!fix&&<small className="text-white">{p.lang==='tr'?'Örnek · GPS bekleniyor':'Demo · GPS…'}</small>}
 </div>
}
function background(s:string){return s==='clear'?'transparent':s==='light'?'#f8fafc':'#0b1115ed'}
function Ticker({p,demo}:Props){
 const ref=useRef<HTMLDivElement>(null);
 const msg=p.news?.trim()||sampleNews[p.lang]||sampleNews.en;
 useEffect(()=>{
   const el=ref.current!;
   const resize=new ResizeObserver(()=>{el.style.animationDuration=el.offsetWidth/(pace(p.pace)*(demo?45:95))+'s'});
   resize.observe(el);
   return ()=>resize.disconnect();
 },[p.pace,demo]);
 const line=<div className="flex items-center justify-around shrink-0 min-w-full">{msg.split(/\s+\/\s+/).map((part,i)=><span key={i} className="flex items-center whitespace-nowrap"><b style={{color:p.accent||'#53fc18',margin:'0 1em'}}>✦</b>{part}</span>)}</div>;
 return <div className="w-full overflow-hidden flex font-bold py-3" style={{background:background(p.skin),color:p.skin==='light'?'#12191b':'white',fontSize:demo?16:28}}>
 <style>{'@keyframes swNews{to{transform:translateX(-100%)}}'}</style>
 <div ref={ref} className="flex shrink-0 min-w-full" style={{width:'max-content',animation:'swNews 14s linear infinite',animationDirection:p.direction==='right'?'reverse':'normal'}}><div className="relative min-w-full">{line}<div aria-hidden className="absolute left-full top-0 w-full">{line}</div></div></div>
 </div>
}
export default function LiveWidget(props:Props){
 return <div className="w-full h-full flex items-center justify-center overflow-hidden">
 {props.slug==='emote-rain'?<Rain key={props.p.channel} {...props}/>:props.slug==='news-ticker'?<Ticker {...props}/>:<Meter {...props}/>}
 </div>
}
