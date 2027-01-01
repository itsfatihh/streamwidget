'use client';
import Interactive from '@/components/widgets/Interactive';
import {findInteractive,labels} from '@/lib/interactive';
import Studio from '@/components/widgets/Studio';
import {findStudio,studioText} from '@/lib/studio';
import SocialLogo from '@/components/SocialLogo';
import StreamMark from '@/components/StreamMark';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import LiveWidget from '@/components/widgets/LiveWidget';
import {isExtra,isLiveWidget,gpsWidgets} from '@/lib/extras';
import { panels, metrics, isStats } from '@/lib/streamStats';
import { WIDGETS_LIST } from '@/lib/widgets';
import { LangCode, UI_TEXTS, previewLocale } from '@/lib/i18n';
import HeaderControls from '@/components/HeaderControls';

import { QRCodeSVG } from 'qrcode.react';

function Demo({id,lang}:{id:string;lang:LangCode}) {
  const d = previewLocale(lang);
  const number = new Intl.NumberFormat(d.locale);
  if(findStudio(id))return <Studio id={id} p={{lang}} demo/>;
  if(findInteractive(id))return <Interactive id={id} p={{lang}} demo/>;
  if(isLiveWidget(id))return <div className="w-full h-full"><LiveWidget slug={id} p={{lang}} demo/></div>;
  if(isExtra(id)){
    if(id==='social-rotation')return <div className="sw-chip flex items-center gap-3"><SocialLogo network="Instagram"/><strong className="text-xl">@StreamWidget</strong></div>;
    const demo:Record<string,string>={'world-clock':d.city+' · 18:42',stopwatch:'01:32:18',countdown:'04:59'};
    return <div className="sw-chip text-center"><div className="text-xs text-[#8dff69] tracking-wider">{WIDGETS_LIST.find(w=>w.id===id)?.name[lang]}</div><strong className="text-2xl">{demo[id]}</strong>
      {id==='countdown'&&<div className="h-1 w-20 mt-2 rounded-full bg-[#53fc18]"/>}</div>
  }
  if(id==='pinned-message')return <div className="sw-chip text-sm" style={{borderLeft:'4px solid #53fc18'}}><b className="text-[#53fc18]">📌 nova</b><div>{d.chat} 👋</div></div>;
  if(id==='chat-overlay') return <div className="grid gap-1.5 text-xs">
    <div className="sw-chip"><b style={{color:'#53fc18'}}>✦ nova</b>　{d.chat} 🔥</div>
    <div className="sw-chip ml-4"><b style={{color:'#baabff'}}>◆ pixel</b>　GG! 👏</div></div>;
  if(id==='irl-hud') return <div className="sw-chip flex items-center gap-4"><strong className="text-2xl tracking-tight">{lang==='en'?'6:42 PM':'18:42'}</strong><div className="border-l border-white/20 pl-4 text-xs"><b>{d.city}, {d.country}</b><div className="text-[#96ff72]">☀ {lang==='en'?'75°F':'24°C'}</div></div></div>;
  if(id==='mini-map') return <svg width="200" height="100" viewBox="0 0 200 100">
    <rect width="200" height="100" rx="14" fill="#1e3439"/>
    <path d="M0 71L42 47 88 58 154 12 200 25" stroke="#255c78" strokeWidth="13" fill="none"/>
    <path d="M10 100 114 0M51 100 157 0M5 10 175 100M87 0 200 67M0 27 134 98M164 100 198 61" stroke="#547177" strokeWidth="3" fill="none"/>
    <path d="M26 85 61 50 93 66 124 36" stroke="#53fc18" fill="none" strokeWidth="4" strokeLinejoin="round"/><circle cx="124" cy="36" r="16" fill="#53fc1844"/><circle cx="124" cy="36" r="7" fill="#53fc18" stroke="white" strokeWidth="3"/></svg>;
  if(id==='qr-tip') return <div className="rounded-xl bg-white p-2"><QRCodeSVG size={78} value="https://www.streamwidget.live/" /></div>;
  if(isStats(id)){
    const demo={viewers:number.format(864),uptime:'01:24:36',subs:'109',peak:number.format(1025),average:'742'};
    return <div className="sw-chip flex gap-3 text-center max-w-full" style={{borderTop:'2px solid #53fc18'}}>
      {panels[id].map(k=><div key={k}><div className="text-[10px] text-slate-300">{metrics[k][lang]}</div><b className={panels[id].length===1?'text-3xl':'text-lg'}>{demo[k]}</b></div>)}
    </div>;
  }
  if(id==='sub-counter') return <div className="sw-chip text-xl font-black"><span className="text-yellow-300">★</span> {number.format(1284)} <span className="text-xs tracking-widest">{d.subs.toLocaleUpperCase(d.locale)}</span></div>;
  const sub=id==='sub-goal', goal=id==='goal-bar';
  return <div className="sw-chip w-[78%] max-w-64 text-xs font-bold"><div className="flex justify-between gap-2 flex-wrap mb-3"><span>{sub?'★ '+d.subs:goal?d.goal:'♥ '+d.followers}</span><span>{sub?'42 / 50':goal?d.money:'860 / '+number.format(1000)}</span></div>
    <div className="h-2 rounded-full bg-white/15"><div className="h-full rounded-full" style={{width:sub?'84%':goal?'64%':'86%',background:sub?'#b29aff':goal?'#51dcff':'#53fc18'}}/></div></div>
}

export default function HomePage() {
  const [lang, setLang] = useState<LangCode>('en');

  useEffect(() => {
    const saved = (localStorage.getItem('sw_lang') as LangCode) || 'en';
    setLang(saved);

    const onLangChange = () => {
      const updated = (localStorage.getItem('sw_lang') as LangCode) || 'en';
      setLang(updated);
    };
    window.addEventListener('sw_lang_changed', onLangChange);
    return () => window.removeEventListener('sw_lang_changed', onLangChange);
  }, []);

  const t = UI_TEXTS[lang] || UI_TEXTS.en;

  const [filter,setFilter]=useState('all');
  const tr=lang==='tr';
  useEffect(()=>{
    function readFilter(){
      const key=window.location.hash.slice(1);
      setFilter(['new','Design','Gaming','Tools','Stats','Chat','IRL','Goals','QR'].includes(key)?key:'all');
    }
    readFilter();
    window.addEventListener('hashchange',readFilter);
    return ()=>window.removeEventListener('hashchange',readFilter);
  },[]);
  function chooseFilter(key:string){
    setFilter(key);
    window.history.replaceState(null,'',window.location.pathname+window.location.search+(key==='all'?'':'#'+key));
  }
  const [query,setQuery]=useState('');
  const group=(id:string)=>findStudio(id)?.category??findInteractive(id)?.category??(id==='news-ticker'||isExtra(id)?'Tools':isStats(id)?'Stats':[...gpsWidgets,'mini-map','irl-hud'].includes(id)?'IRL':['emote-rain','chat-overlay','pinned-message'].includes(id)?'Chat':id==='qr-tip'?'QR':'Goals');
  const normalize=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[-/]/g,' ');
  const list=WIDGETS_LIST.filter(w=>(filter==='all'||group(w.id)===filter||(filter==='new'&&!!findStudio(w.id)))&&normalize([w.id,w.name[lang],w.name.en,w.description[lang]].join(' ')).includes(normalize(query.trim())));
  return (
    <div className="sw-home min-h-screen">
      <style>{`
        .sw-home{--bg-main:#f4f6f5;--bg-card:white;--bg-input:#eef2ef;--text-main:#101812;--text-muted:#526059;--border-color:#dbe2dd;--accent:#217410;background:var(--bg-main);color:var(--text-main)}
        .dark .sw-home{--bg-main:#0b0e10;--bg-card:#15191c;--bg-input:#1e2427;--text-main:#f5f8f6;--text-muted:#a1abae;--border-color:#292f32;--accent:#53fc18}
        .sw-home header,.sw-card{background:var(--bg-card);border-color:var(--border-color)}
        .sw-wrap{width:min(1180px,92%);margin:auto}
        .sw-chip{background:#0b1014eb;border:1px solid #ffffff26;color:white;border-radius:12px;padding:10px 15px;box-shadow:0 8px 18px #0003}
        .sw-card{transition:transform .2s,border-color .2s}
        .sw-card:hover,.sw-card:focus-visible{transform:translateY(-3px);border-color:var(--accent)}
        .sw-demo{background:radial-gradient(ellipse at 50% 90%,var(--glow),transparent 82%),radial-gradient(#ffffff16 1px,transparent 1px) 0 0/14px 14px,#101518}
        .sw-home button{cursor:pointer}
        .sw-tab{color:var(--text-muted);font-size:13px;font-weight:650;border-radius:9px;padding:8px 14px}
        .sw-tab:hover{background:var(--bg-input)}
        .sw-tab[aria-pressed=true]{background:#53fc18;color:#0b160a}
        @media(max-width:720px){.sw-tab{padding:7px 10px}}
      `}</style>
      <header className="border-b"><div className="sw-wrap h-[72px] flex items-center justify-between">
        <div className="flex items-center gap-2 font-black text-base sm:text-xl tracking-tight">
          <StreamMark />
          StreamWidget
        </div><HeaderControls lang={lang} onLangChange={setLang}/>
      </div></header>
      <main className="sw-wrap pt-6 pb-16">
        <div className="flex flex-wrap gap-4 justify-between items-center mb-5">
          <h1 className="text-2xl font-bold tracking-tight">{tr?'Widget kütüphanesi':'Widgets'} <span className="text-sm font-mono align-middle opacity-60">({list.length})</span></h1>
          <input type="search" aria-label={labels.search[lang]} placeholder={labels.search[lang]+'…'} value={query} onChange={e=>setQuery(e.target.value)} className="w-full sm:w-64 px-4 py-2.5 rounded-xl border text-sm focus:outline-2 focus:outline-emerald-500" style={{background:'var(--bg-card)',borderColor:'var(--border-color)'}}/>
          <div className="flex flex-wrap gap-1 w-full">{['all','new','Design','Gaming','Tools','Stats','Chat','IRL','Goals','QR'].map(key=><button key={key} className="sw-tab" aria-pressed={key===filter} onClick={()=>chooseFilter(key)}>{key==='new'?studioText.new[lang]:key==='Design'?studioText.design[lang]:key==='Gaming'?labels.game[lang]:key==='all'?({tr:'Tümü',en:'All',de:'Alle',es:'Todos',fr:'Tous',pt:'Todos',ru:'Все'})[lang]:key==='Tools'?({tr:'Araçlar',en:'Tools',de:'Tools',es:'Herramientas',fr:'Outils',pt:'Ferramentas',ru:'Инструменты'})[lang]:key==='Stats'?(tr?'İstatistik':'Stats'):tr&&key==='Goals'?'Hedefler':tr&&key==='Chat'?'Sohbet':key}</button>)}</div>
        </div>
        {!list.length&&<div className="text-center py-16">{labels.empty[lang]} <button className="underline px-2" onClick={()=>{chooseFilter('all');setQuery('')}}>{labels.reset[lang]}</button></div>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(w=><Link className="sw-card border rounded-2xl overflow-hidden flex flex-col" href={'/builder/'+w.id} key={w.id}>
            <div aria-hidden="true" className="sw-demo flex items-center justify-center h-40" style={{'--glow':({'Design':'#297f8066','Gaming':'#ab454960','Tools':'#674aa970','Stats':'#14785970','Chat':'#56347b77','IRL':'#11695969','Goals':'#27609955','QR':'#88622955'} as Record<string,string>)[group(w.id)]} as React.CSSProperties}><Demo id={w.id} lang={lang}/></div>
            <div className="p-5 flex flex-col flex-1">
              <h3 className="text-lg tracking-tight font-bold">{w.name[lang]||w.name.en}</h3>
              <p className="mt-2 mb-5 text-sm leading-relaxed" style={{color:'var(--text-muted)'}}>{w.description[lang]||w.description.en}</p>
              <div className="flex justify-between items-center mt-auto text-sm font-semibold" style={{color:'var(--accent)'}}>{tr?'Özelleştir':t.customize}<span className="text-lg">↗︎</span></div>
            </div>
          </Link>)}
        </div>
        {process.env.NEXT_PUBLIC_CC_INVITES !== '0' && (
          <div className="flex justify-end pt-5">
            <a href="/invite.html" rel="nofollow" aria-label={tr?'Davetli girişi':'Invite access'}
              className="grid size-9 place-items-center rounded-full opacity-40 hover:opacity-100 focus-visible:opacity-100">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
