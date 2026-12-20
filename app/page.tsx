'use client';
import SocialLogo from '@/components/SocialLogo';
import StreamMark from '@/components/StreamMark';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {isExtra} from '@/lib/extras';
import { panels, metrics, isStats } from '@/lib/streamStats';
import { WIDGETS_LIST } from '@/lib/widgets';
import { LangCode, UI_TEXTS, previewLocale } from '@/lib/i18n';
import HeaderControls from '@/components/HeaderControls';

import { QRCodeSVG } from 'qrcode.react';

function Landscape() {
  return <svg aria-hidden="true" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
    <defs>
      <radialGradient id="sky" cx=".62" cy=".55" r=".65">
        <stop stopColor="#d7ff89"/><stop offset=".38" stopColor="#46ac87"/><stop offset="1" stopColor="#12242d"/>
      </radialGradient>
      <path id="pine" d="M0 0 -4 13 -2 12 -7 23 -4 22 -10 34 -2 32 -2 39 2 39 2 32 10 34 4 22 7 23 2 12 4 13Z"/>
    </defs>
    <rect width="720" height="340" fill="url(#sky)"/>
    {Array.from({length:60},(_,i)=><circle key={i} cx={(i*137)%720} cy={8+(i*47)%120} r={i%4===0?1:.55} fill="white" opacity=".55"/>)}
    <circle cx="448" cy="134" r="68" fill="#eaffbe" opacity=".12"/>
    <circle cx="448" cy="134" r="53" fill="#efffcc"/>
    <path fill="#408878" d="M0 155 140 86 237 155 282 130 317 146 351 112 364 125 379 121 434 172 493 139 526 148 614 61 720 112V340H0Z"/>
    <path fill="#20595a" d="M0 90 140 135 216 85 310 169 339 160 426 213 518 175 555 129 578 134 648 75 720 139V340H0Z"/>
    <path fill="#113c40" d="M0 100 180 145 300 202 365 211 468 259 584 197 660 185 720 141V340H0Z"/>
    {[0,1,2].map(j=><g key={j} fill={['#10373a','#0b252c','#07181c'][j]}>
      {Array.from({length:135},(_,i)=>{
        const x=i*5.6, y=263+j*40-Math.abs(x-440)*.37+Math.sin(x*.038+j)*9;
        const scale=.5+j*.48+((i*37)%17)*.055;
        return <g key={i} transform={`translate(${x} ${y})`}><rect width="7" height="300"/><use href="#pine" transform={`scale(${scale}) translate(0 -31)`}/></g>
      })}
    </g>)}
  </svg>
}

function Demo({id,lang}:{id:string;lang:LangCode}) {
  const d = previewLocale(lang);
  const number = new Intl.NumberFormat(d.locale);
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
  const group=(id:string)=>isExtra(id)?'Tools':isStats(id)?'Stats':['mini-map','irl-hud'].includes(id)?'IRL':['chat-overlay','pinned-message'].includes(id)?'Chat':id==='qr-tip'?'QR':'Goals';
  const list=WIDGETS_LIST.filter(w=>filter==='all'||group(w.id)===filter);
  return (
    <div className="sw-home min-h-screen">
      <style>{`
        .sw-home{--bg-main:#f4f6f5;--bg-card:white;--bg-input:#eef2ef;--text-main:#101812;--text-muted:#526059;--border-color:#dbe2dd;--accent:#217410;background:var(--bg-main);color:var(--text-main)}
        .dark .sw-home{--bg-main:#0b0e10;--bg-card:#15191c;--bg-input:#1e2427;--text-main:#f5f8f6;--text-muted:#a1abae;--border-color:#292f32;--accent:#53fc18}
        .sw-home header,.sw-card{background:var(--bg-card);border-color:var(--border-color)}
        .sw-wrap{width:min(1180px,92%);margin:auto}
        .sw-hero{background:#0b191b;border:1px solid #ffffff20;isolation:isolate}
        .sw-art{position:absolute;inset:0 0 0 36%;z-index:-1;mask-image:linear-gradient(90deg,transparent,#000 42%)}
        .sw-chip{background:#0b1014eb;border:1px solid #ffffff26;color:white;border-radius:12px;padding:10px 15px;box-shadow:0 8px 18px #0003}
        .sw-card{transition:transform .2s,border-color .2s}
        .sw-card:hover,.sw-card:focus-visible{transform:translateY(-3px);border-color:var(--accent)}
        .sw-demo{background:radial-gradient(ellipse at 50% 90%,var(--glow),transparent 82%),radial-gradient(#ffffff16 1px,transparent 1px) 0 0/14px 14px,#101518}
        .sw-home button{cursor:pointer}
        .sw-tab{color:var(--text-muted);font-size:13px;font-weight:650;border-radius:9px;padding:8px 14px}
        .sw-tab:hover{background:var(--bg-input)}
        .sw-tab[aria-pressed=true]{background:#53fc18;color:#0b160a}
        @media(max-width:720px){.sw-art{inset:44% 0 0;mask-image:linear-gradient(transparent,black 35%)}.sw-hero{padding-bottom:176px}.sw-tab{padding:7px 10px}}
      `}</style>
      <header className="border-b"><div className="sw-wrap h-[72px] flex items-center justify-between">
        <div className="flex items-center gap-2 font-black text-base sm:text-xl tracking-tight">
          <StreamMark />
          StreamWidget
        </div><HeaderControls lang={lang} onLangChange={setLang}/>
      </div></header>
      <main className="sw-wrap pt-6 pb-16">
        <section className="sw-hero relative overflow-hidden rounded-3xl text-white px-6 py-7 md:px-12 md:py-11">
          <div className="sw-art"><Landscape/></div>
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-[.18em] text-[#adff91]"><span className="w-6 h-0.5 bg-[#53fc18]"/> KICK　/　OBS　/　STREAMLABS</div>
          <h1 className="mt-4 text-4xl md:text-5xl lg:text-[54px] font-black tracking-[-.05em] leading-[1.04] max-w-lg">{tr?<>Yayınını <span className="text-[#53fc18]">tasarla.</span></>:lang==='en'?<>Design your <span className="text-[#53fc18]">stream.</span></>:t.heroTitle}</h1>
          <p className="mt-4 max-w-md text-sm md:text-base leading-relaxed text-[#c1d0d0]">{tr?'Widget seç, canlı önizlemede düzenle ve bağlantıyı OBS’ye ekle.':lang==='en'?'Choose a widget, customize it in the live preview, then paste the link into OBS.':t.heroSubtitle}</p>
          <Link href="/builder/chat-overlay" className="inline-flex items-center gap-5 mt-6 bg-[#53fc18] hover:bg-[#8aff5e] text-[#0b1708] px-5 py-3 rounded-xl text-sm font-bold">{tr?'Sohbeti özelleştir':lang==='en'?'Customize chat':t.customize+' · Chat'} <span>→</span></Link>
          <div aria-hidden="true" className="absolute right-[5%] bottom-[10%] rotate-[-3deg] sm:scale-110"><Demo id="chat-overlay" lang={lang}/></div>
        </section>
        <div className="flex flex-wrap gap-4 justify-between items-center mt-9 mb-5">
          <h2 className="text-2xl font-bold tracking-tight">{tr?'Widget kütüphanesi':'Widgets'} <span className="text-sm font-mono align-middle opacity-60">({list.length})</span></h2>
          <div className="flex flex-wrap gap-1">{['all','Tools','Stats','Chat','IRL','Goals','QR'].map(key=><button key={key} className="sw-tab" aria-pressed={key===filter} onClick={()=>setFilter(key)}>{key==='all'?({tr:'Tümü',en:'All',de:'Alle',es:'Todos',fr:'Tous',pt:'Todos',ru:'Все'})[lang]:key==='Tools'?({tr:'Araçlar',en:'Tools',de:'Tools',es:'Herramientas',fr:'Outils',pt:'Ferramentas',ru:'Инструменты'})[lang]:key==='Stats'?(tr?'İstatistik':'Stats'):tr&&key==='Goals'?'Hedefler':tr&&key==='Chat'?'Sohbet':key}</button>)}</div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(w=><Link className="sw-card border rounded-2xl overflow-hidden flex flex-col" href={'/builder/'+w.id} key={w.id}>
            <div aria-hidden="true" className="sw-demo flex items-center justify-center h-40" style={{'--glow':({'Tools':'#674aa970','Stats':'#14785970','Chat':'#56347b77','IRL':'#11695969','Goals':'#27609955','QR':'#88622955'} as Record<string,string>)[group(w.id)]} as React.CSSProperties}><Demo id={w.id} lang={lang}/></div>
            <div className="p-5 flex flex-col flex-1">
              <h3 className="text-lg tracking-tight font-bold">{w.name[lang]||w.name.en}</h3>
              <p className="mt-2 mb-5 text-sm leading-relaxed" style={{color:'var(--text-muted)'}}>{w.description[lang]||w.description.en}</p>
              <div className="flex justify-between items-center mt-auto text-sm font-semibold" style={{color:'var(--accent)'}}>{t.customize}<span className="text-lg">↗</span></div>
            </div>
          </Link>)}
        </div>
      </main>
    </div>
  );
}
