'use client';
import SocialLogo from '@/components/SocialLogo';
import {useEffect,useState} from 'react';
import {extras,socials,zones} from '@/lib/extras';

type Props={slug:string;p:Record<string,string>;preview?:boolean};
function duration(input:string){
  const m=/^(\d{1,4}):([0-5]\d)$/.exec(input.trim());
  return m?Number(m[1])*60+Number(m[2]):0;
}
function clock(seconds:number){
  const h=Math.floor(seconds/3600);
  return [...(h?[h]:[]),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export default function Extra(props:Props){
  return <Display key={JSON.stringify([props.slug,props.p.duration,props.p.interval])} {...props}/>;
}
function Display({slug,p,preview}:Props){
  const [now,tick]=useState(0);
  const [timer,set]=useState({since:0,spent:0,paused:false});
  const down=slug==='countdown', watch=slug==='stopwatch', social=slug==='social-rotation';
  const timed=down||watch;
  const tr=p.lang==='tr';
  const length=duration(p.duration??'05:00');
  const elapsed=Math.floor((timer.spent+(timer.paused?0:Math.max(0,now-timer.since)))/1000);
  const left=Math.max(0,length-elapsed);
  const done=down&&left===0;
  function reset(){
    const t=Date.now();tick(t);set({since:t,spent:0,paused:false});
  }
  function toggle(){
    if(done)return reset();
    const t=Date.now();tick(t);
    set(old=>({since:t,paused:!old.paused,spent:old.spent+(old.paused?0:t-old.since)}));
  }
  useEffect(()=>{
    reset();
    function key(e:KeyboardEvent){
      if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey)reset();
    }
    if(timed&&!preview)window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[timed,preview]);
  useEffect(()=>{
    if(timer.paused||done)return;
    const id=setInterval(()=>tick(Date.now()),250);
    return ()=>clearInterval(id);
  },[timer.paused,done]);
  const zone=zones.includes(p.zone)?p.zone:zones[0];
  const profiles=socials.filter(name=>p[name.toLowerCase()]?.trim());
  const index=Math.floor(elapsed/Math.max(2,Number(p.interval)||5))%Math.max(1,profiles.length);
  const network=profiles[index];
  const name=extras.find(x=>x.id===slug)?.name;
  let label=p.title?.trim()||name?.[p.lang]||name?.en;
  let value=down?(done&&p.finish?.trim()?p.finish:clock(left)):clock(elapsed);
  if(social){
    if(!network)return preview?<p className="text-sm text-white">{tr?'Önizleme için bir hesap adı gir.':'Enter a handle to preview.'}</p>:null;
    value=p[network.toLowerCase()].trim();
  }else if(!timed){
    label=p.title?.trim()||(tr&&zone===zones[0]?'İstanbul':zone.split('/').pop()?.replaceAll('_',' '));
    value=now?new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:p.format==='12'?'h12':'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(now):'--:--:--';
  }
  if(down&&!length)return preview?<p className="text-white">{tr?'Geçerli süre gir. Örnek 05:00':'Use mm:ss, e.g. 05:00'}</p>:null;
  const accent=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:'#53fc18';
  const light=p.skin==='light',clear=p.skin==='clear';
  return <div className="flex flex-col w-full h-full items-center justify-center gap-3">
    <style>{'@keyframes swCard{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'}</style>
    <div key={network||slug} onClick={timed?toggle:undefined}
      className="max-w-full rounded-2xl px-6 py-3 text-center select-none"
      style={{display:social?'flex':'block',alignItems:'center',gap:12,animation:'swCard .32s ease-out',background:clear?'transparent':light?'#f7faf9':'#101619f5',color:light?'#121815':'white',
        cursor:timed?'pointer':'default',borderLeft:social?'5px solid '+accent:undefined,textShadow:clear?'0 2px 6px black':undefined}}>
      {social ? <SocialLogo network={network}/> : <div className="text-xs font-bold tracking-widest uppercase break-words"><span style={{color:accent}}>● </span>{label}</div>}
      <div className="min-w-0 font-black tracking-tight tabular-nums break-words leading-tight" style={{fontSize:social||done?'clamp(18px,6vw,32px)':'clamp(22px,9vw,50px)'}}>{value}</div>
      {down&&<div className="h-1 rounded-full bg-gray-400/25 mt-2"><div className="h-full rounded-full transition-all" style={{width:100*left/length+'%',background:accent}}/></div>}
    </div>
    {preview&&timed&&<div className="flex flex-col gap-2 text-center text-xs text-white">
      <div className="flex gap-2 justify-center">
        <button className="rounded-lg px-3 py-2 bg-white/15" onClick={toggle}>{done?(tr?'Tekrar':'Replay'):timer.paused?(tr?'Devam':'Resume'):(tr?'Duraklat':'Pause')}</button>
        <button className="rounded-lg px-3 py-2 bg-white/15" onClick={reset}>{tr?'Sıfırla':'Reset'}</button>
      </div>
      {tr?'OBS kaynağı açılınca başlar. Etkileşim penceresinde tıkla veya R ile sıfırla.':'Starts when OBS loads. Click in Interact to pause or press R to reset.'}
    </div>}
  </div>;
}
