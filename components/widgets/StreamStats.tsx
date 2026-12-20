'use client';
import { useState,useEffect } from 'react';
import { kickSlug } from '@/lib/kickChannel';
import { panels,metrics } from '@/lib/streamStats';

type Sample = {start:number;first:number;last:number;peak:number;total:number;n:number};
type State = {channel:string; status:'error'|'offline'|'live'; viewers?:number; start?:number; subs?:number; sample?:Sample};

function record(old:Sample|undefined,start:number,value:number,now:number):Sample {
  if(!old || old.start!==start || !Number.isSafeInteger(old.n) || old.n<1 ||
    ![old.total,old.peak,old.first,old.last].every(Number.isFinite))
    return {start,first:now,last:now,peak:value,total:value,n:1};
  if(now-old.last<25000) return old;
  return {...old,last:now,peak:Math.max(old.peak,value),total:old.total+value,n:old.n+1};
}
function elapsed(seconds:number) {
  return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
}
export default function StreamStats({slug,params,preview=false}:{slug:string;params:Record<string,string>;preview?:boolean}) {
  const channel=kickSlug(params.channel??'elraenn');
  const lang=params.lang||'en';
  const tr=lang==='tr';
  const keys=panels[slug];
  const [state,setState]=useState<State>();
  const [now,setNow]=useState(0);
  useEffect(()=>{
    if(!channel || channel.length>25) return;
    let active=true;
    const abort=new AbortController();
    const storageKey='sw:audience:v1:'+channel;
    let sample:Sample|undefined;
    let busy=false;
    async function refresh(){
      if(busy)return;
      busy=true;
      try{
        const res=await fetch('/api/kick-subs?metrics=1&channel='+encodeURIComponent(channel),{
          signal:AbortSignal.any([abort.signal,AbortSignal.timeout(15000)])});
        if(!res.ok)throw Error();
        const data=await res.json();
        if(!active)return;
        if(typeof data.live!=='boolean')throw Error();
        if(!data.live){setState({channel,status:'offline'});return;}
        const time=Date.now();
        const start=Date.parse(data.start);
        const viewers=data.viewers;
        if(slug==='viewer-statistics' && Number.isFinite(start) && Number.isSafeInteger(viewers)){
          try{
            const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
            if(saved?.start===start && (!sample || saved.last>=sample.last))sample=saved;
          }catch{}
          sample=record(sample,start,viewers,time);
          try{localStorage.setItem(storageKey,JSON.stringify(sample));}catch{}
        }
        setNow(time);
        setState({channel,status:'live',start,viewers,subs:data.subs,sample:sample?.start===start?sample:undefined});
      }catch{if(active)setState({channel,status:'error'});}
      finally{busy=false;}
    }
    const first=setTimeout(refresh,350);
    const interval=setInterval(refresh,30000);
    return ()=>{active=false;abort.abort();clearTimeout(first);clearInterval(interval);};
  },[channel,slug]);
  useEffect(()=>{
    if(!keys.includes('uptime'))return;
    const timer=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[keys]);
  const current=state?.channel===channel?state:undefined;
  const live=current?.status==='live';
  if(!preview&&!live)return null;
  const sample=current?.sample;
  const start=current?.start;
  const values={
    viewers:current?.viewers,subs:current?.subs,
    uptime:start&&Number.isFinite(start)?elapsed(Math.max(0,Math.floor((now-start)/1000))):undefined,
    average:sample?Math.round(sample.total/sample.n):undefined,peak:sample?.peak,
  };
  const demo={viewers:864,subs:109,uptime:'01:24:36',average:742,peak:1025};
  const light=params.skin==='light', clear=params.skin==='clear';
  const accent=/^#[0-9a-f]{6}$/i.test(params.accent)?params.accent:'#53fc18';
  const note=!channel||channel.length>25?(tr?'Geçerli bir kanal gir':'Enter a valid channel'):
    !current?(tr?'Bağlanıyor…':'Connecting…'):current.status==='error'?(tr?'Kick verisi alınamadı':'Kick unavailable'):
    !live?(tr?'Yayın kapalı':'Offline'):'';
  return <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-2">
    {preview&&!live&&<div className="text-sm text-slate-300">{note} · {tr?'Örnek görünüm':'Demo'}</div>}
    <div style={{background:clear?'transparent':light?'#f8fafc':'#0b1115f5',color:light?'#0c161b':'white',
      border:clear?'none':'1px solid #87959b40',textShadow:clear?'0 2px 5px #000':undefined,
      borderTop:clear?'none':'3px solid '+accent}}
      className="max-w-full flex flex-wrap justify-center rounded-2xl py-3 px-1">
      {keys.map(key=><div key={key} className="flex flex-col items-center gap-1 px-4 py-1">
        <span className="flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase">
          <span style={{background:accent,boxShadow:'0 0 9px '+accent+'77'}} className="size-2 rounded-full"/>
          {metrics[key][lang]||metrics[key].en}</span>
        <b className="tabular-nums tracking-tight leading-tight" style={{fontSize:keys.length===1?'clamp(22px,8vw,46px)':'clamp(18px,5vw,30px)'}}>
          {live?(values[key]??'—'):demo[key]}</b>
      </div>)}
    </div>
    {preview&&slug==='viewer-statistics'&&<p className="text-center text-xs text-slate-300">
      {tr?'Zirve ve ortalama bu tarayıcıda açıkken 30 saniyede bir ölçülür.':'Peak and average use 30-second samples while open in this browser.'}
      {sample&&' · '+new Date(sample.first).toLocaleTimeString(tr?'tr-TR':'en-GB')+' · '+sample.n+(tr?' ölçüm':' samples')}
    </p>}
  </div>;
}
