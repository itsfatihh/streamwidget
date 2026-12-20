'use client';
import {useEffect,useRef,useState} from 'react';
import {useKickChat} from '@/lib/useKickChat';
import {kickSlug} from '@/lib/kickChannel';
import type {parsePin} from '@/lib/parsePin';
type Props={p:Record<string,string>;preview?:boolean};
export default function PinWidget(props:Props){
  return <PinCard key={kickSlug(props.p.channel||'')} {...props}/>;
}
function PinCard({p,preview}:Props){
  const [pin,setPin]=useState<ReturnType<typeof parsePin>>(null);
  const [demo,test]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  const tr=p.lang==='tr';
  useEffect(()=>()=>{void audio.current?.close();},[]);
  function ding(){
    const volume=Number(p.volume??'25');
    if(!(volume>0))return;
    try{
      const ctx=audio.current??=new AudioContext();
      void ctx.resume().catch(()=>{});
      for(const [freq,offset] of [[740,0],[988,0.095]]){
        const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+offset;
        osc.frequency.value=freq;
        gain.gain.setValueAtTime(0,t);
        gain.gain.linearRampToValueAtTime(Math.min(volume,100)*0.0016,t+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.26);
        osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.28);
      }
    }catch{}
  }
  const status=useKickChat(p.channel||'',()=>{},0,(next,notify)=>{
    test(false);setPin(next);if(notify)ding();
  });
  const shown=demo?{username:'StreamWidget',id:'demo',content:tr?'Yayına hoş geldiniz! 👋':'Welcome to the stream! 👋'}:pin;
  if(!shown&&!preview)return null;
  const accent=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:'#53fc18';
  return <div className="w-full h-full flex flex-col gap-4 items-center justify-center p-2">
    {preview&&<div className="flex items-center gap-3 text-white text-xs flex-wrap justify-center">
      <span>{demo?(tr?'Test mesajı':'Test'):pin?'':status.includes('bağlı')||status.includes('kontrol ediliyor')?(tr?'Sabit mesaj bekleniyor':'Waiting for a pin'):status}</span>
      <button className="rounded-lg bg-white/15 px-3 py-2 font-bold" onClick={()=>{if(!demo)ding();test(!demo);}}>
        {demo?(tr?'Testi kaldır':'Clear test'):(tr?'Sabitlemeyi test et':'Test pin')}</button>
    </div>}
    {shown&&<div className="w-full max-w-xl rounded-2xl bg-[#101518]/95 text-white shadow-xl p-4" style={{borderLeft:'4px solid '+accent}}>
      <div className="flex gap-2 items-center font-bold mb-1 text-sm" style={{color:accent}}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 2l8 8-2 2-1-1-5 5v3l-1 1-4-4-6 6-1-1 6-6-4-4 1-1h3l5-5-1-1z"/></svg>
        <span className="break-all">{shown.username}</span>
      </div>
      <div className="break-words whitespace-pre-wrap leading-snug" style={{fontSize:Math.min(48,Math.max(12,Number(p.size)||20))}}>
        {shown.content.split(/(\[emote:\d+:[^\]]+\])/g).map((part,i)=>{
          const m=part.match(/^\[emote:(\d+):([^\]]+)\]$/);
          return m?<img key={i} alt={m[2]} className="inline-block h-[1.4em] w-auto" src={'https://files.kick.com/emotes/'+m[1]+'/fullsize'}/>:part;
        })}
      </div>
    </div>}
  </div>;
}