'use client';
import LiveWidget from '@/components/widgets/LiveWidget';
import Interactive from '@/components/widgets/Interactive';
import {findInteractive,labels,settingsError} from '@/lib/interactive';
import Studio from '@/components/widgets/Studio';
import {findStudio,studioText} from '@/lib/studio';
import {studioError} from '@/lib/studioSession';
import StreamMark from '@/components/StreamMark';
import { previewLocale } from '@/lib/i18n';
import StreamStats from '@/components/widgets/StreamStats';
import {isExtra,isLiveWidget,usesGps,gpsHelp} from '@/lib/extras';
import Extra from '@/components/widgets/Extra';
import { isStats } from '@/lib/streamStats';
import { kickSlug } from '@/lib/kickChannel';

import { QRCodeSVG } from 'qrcode.react';
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { WIDGETS_LIST, WidgetDef } from '@/lib/widgets';
import IrlHudWidget from '@/components/widgets/IrlHud';
import MiniMapWidget from '@/components/widgets/MiniMap';
import FollowerGoalWidget from '@/components/widgets/FollowerGoal';
import SubGoalWidget from '@/components/widgets/SubGoal';
import GoalBarWidget from '@/components/widgets/GoalBar';
import PinWidget from '@/components/widgets/PinWidget';
import ChatOverlayWidget from '@/components/widgets/ChatOverlay';
import SubCounterWidget from '@/components/widgets/SubCounter';
import QrTipWidget from '@/components/widgets/QrTip';

const LANGUAGES = [
  { code: 'tr', label: 'TR' },
  { code: 'en', label: 'EN' },
  { code: 'de', label: 'DE' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'pt', label: 'PT' },
  { code: 'ru', label: 'RU' },
];

export default function BuilderPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const widget: WidgetDef | undefined = WIDGETS_LIST.find((w) => w.id === slug);

  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState('en');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const savedLang = localStorage.getItem('sw_lang');
    if (savedLang) setLang(savedLang);

    const savedTheme = localStorage.getItem('sw_theme') as 'dark' | 'light';
    if (savedTheme) setThemeMode(savedTheme);
  }, []);

  const changeLanguage = (l: string) => {
    setLang(l);
    localStorage.setItem('sw_lang', l);
  };

  const toggleTheme = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    localStorage.setItem('sw_theme', next);
  };

  useEffect(() => {
    if (widget) {
      const initial: Record<string, string> = {};
      widget.fields.forEach((f) => {
        initial[f.name] = f.defaultValue;
      });

      if (usesGps(slug)) {
        initial.session = sessionStorage.getItem('gps-session') || crypto.randomUUID();
        sessionStorage.setItem('gps-session', initial.session);
      }

      setFormValues(initial);
    }
  }, [widget, slug]);

  if (!widget) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center p-4 ${themeMode === 'dark' ? 'bg-[#0b0e10] text-white' : 'bg-slate-50 text-slate-900'}`}
      >
        <h1 className="text-2xl font-black mb-4">Widget Bulunamadı</h1>
        <Link
          href="/"
          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all"
        >
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  const handleChange = (name: string, value: string) => {
    setCopied(false);
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const studio=findStudio(slug);
  const interactive=findInteractive(slug);
  const invalid=studio?studioError(slug,formValues,lang):interactive?settingsError(slug,formValues,lang):'';
  const missingChannel=!!invalid||!!(interactive||studio?.connected)&&!kickSlug(formValues.channel||'');
  const chatSlug = slug === 'chat-overlay' ? kickSlug(formValues.channel || '') : '';
  const nativeChat = chatSlug ? 'https://kick.com/popout/' + chatSlug + '/chat' : '';
  const queryParams = new URLSearchParams((studio||interactive||isLiveWidget(slug)||isStats(slug)||isExtra(slug)||slug==='pinned-message')?{...formValues,lang}:formValues).toString();
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://www.streamwidget.live';
  const obsUrl = `${baseUrl}/w/${slug}?${queryParams}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(obsUrl);
    } catch {
      window.alert('Bağlantıyı seçip elle kopyalayın.');
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isDark = themeMode === 'dark';

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-200 selection:bg-emerald-500 selection:text-black ${
        isDark ? 'bg-[#07090e] text-white' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Üst Menü */}
      <header
        className={`w-full border-b backdrop-blur-xl px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-50 transition-colors ${
          isDark ? 'border-white/5 bg-[#15191c]/80' : 'border-slate-200 bg-white/80'
        }`}
      >
        <Link
          href="/"
          className={`flex items-center gap-2 font-bold text-sm transition-colors ${
            isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-slate-950'
          }`}
        >
          <span className="text-lg">←</span>
          <span className="inline-flex items-center gap-2 sm:mr-2 sm:pr-4 sm:border-r border-current/20 font-black tracking-tight text-base sm:text-lg"><StreamMark /> StreamWidget</span>
          <span className="hidden sm:inline">{lang === 'tr' ? 'Tüm Widgetlar' : 'All Widgets'}</span>
        </Link>

        {/* Sağ Kontroller */}
        <div className="flex items-center gap-3">
          <select aria-label="Language" value={lang} onChange={event=>changeLanguage(event.target.value)}
            className={`cursor-pointer px-3 py-2 rounded-lg text-xs font-bold border ${isDark?'bg-[#1e2427] border-white/10':'bg-white border-slate-200'}`}>
            {LANGUAGES.map(item=><option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
          <button
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className={`p-2 rounded-xl border text-sm font-bold transition-all flex items-center justify-center ${
              isDark
                ? 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          {isDark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></> : <path d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/>}
        </svg>
          </button>
        </div>
      </header>

      {/* Ana Panel */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sol Panel: Ayarlar */}
        <div
          className={`lg:col-span-5 min-w-0 flex flex-col gap-6 rounded-2xl p-5 md:p-7 shadow-lg border backdrop-blur-2xl transition-colors ${
            isDark
              ? 'bg-[#15191c]/90 border-white/10'
              : 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
          }`}
        >
          <div>
            <span style={{color:isDark?'#82ff54':'#256410'}} className="text-[10px] font-mono font-black uppercase tracking-widest px-2.5 py-1 rounded-md bg-[#53fc18]/10 text-[#469c21] border border-[#53fc18]/30">
              {widget.category}
            </span>
            <h1 className="text-2xl font-black tracking-tight mt-3">
              {widget.name[lang] || widget.name['tr']}
            </h1>
            <p
              className={`text-xs font-medium mt-1 leading-relaxed ${isDark ? 'text-white/60' : 'text-slate-500'}`}
            >
              {widget.description[lang] || widget.description['tr']}
            </p>
          </div>

          {/* Form Alanları */}
          <div className="flex flex-col gap-4">
            {widget.fields.filter(field => slug !== 'chat-overlay' || formValues.auto_hide === 'true' ||
              !['duration', 'exit'].includes(field.name)).map((field) => (
              <div key={field.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    className={`text-sm font-semibold tracking-normal ${isDark ? 'text-white/70' : 'text-slate-700'}`}
                  >
                    {field.label[lang] || field.label['en'] || field.label['tr']}
                  </label>
                </div>

                {field.type === 'select' ? (
                  <select
                    value={formValues[field.name] || field.defaultValue}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-sm font-medium border focus:outline-none focus:border-[#4bb42b] transition-colors ${
                      isDark
                        ? 'bg-[#0d1113] border-white/10 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    {field.options?.map((opt) => (
                      <option
                        key={opt.value}
                        value={opt.value}
                        className={isDark ? 'bg-[#0b0e14] text-white' : 'bg-white text-slate-900'}
                      >
                        {opt.label[lang] || opt.label['tr']}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'color' ? (
                  <div
                    className={`flex items-center gap-3 rounded-xl p-2 border ${
                      isDark ? 'bg-[#0d1113] border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <input
                      type="color"
                      value={formValues[field.name] || field.defaultValue}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      className="w-8 h-8 rounded-lg border-0 cursor-pointer bg-transparent"
                    />
                    <input
                      type="text"
                      value={formValues[field.name] || field.defaultValue}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      className={`flex-1 bg-transparent text-sm font-mono focus:outline-none ${isDark ? 'text-white' : 'text-slate-900'}`}
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    aria-label={field.label[lang]||field.label.en}
                    placeholder={studio?field.name==='channel'?'@itsfatih':field.name==='handle'?'StreamWidget':field.name==='list'?(slug==='bingo'?'1, 2, 3, 4, 5, 6, 7, 8, 9':slug==='reminders'?studioText.reminders[lang]:studioText.tasks[lang]):field.name==='teams'?(slug==='coin'?studioText.heads[lang]+', '+studioText.tails[lang]:labels.teams[lang]):field.name.startsWith('logo')?'https://…':undefined:!interactive?undefined:field.name==='channel'?'@itsfatih':field.name==='items'?(['chat-battle','scoreboard'].includes(slug)?labels.teams[lang]:labels.options[lang]):field.name==='title'?(slug==='chat-poll'?labels.question[lang]:interactive.name[lang]):undefined}
                    value={formValues[field.name] !== undefined ? formValues[field.name] : field.defaultValue}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-sm font-medium border focus:outline-none focus:border-[#4bb42b] transition-colors ${
                      isDark
                        ? 'bg-[#0d1113] border-white/10 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {nativeChat && (
            <div className="space-y-2 text-sm p-3 border rounded-xl border-emerald-500/30">
              <a
                className="text-emerald-500 font-bold underline"
                target="_blank"
                rel="noopener noreferrer"
                href={nativeChat}
              >
                {lang === 'tr' ? 'Kick sohbetini aç' : 'Open Kick chat'} ↗
              </a>
              <p>
                {lang === 'tr'
                  ? 'Mesajlar gelmezse OBS özel tarayıcı panelinde bu adresi kullan. Kick’in kendi tasarımıyla açılır.'
                  : 'If messages are unavailable, use this URL in an OBS custom browser dock. It uses Kick’s own layout.'}
              </p>
              <code className="select-all break-all text-xs">{nativeChat}</code>
            </div>
          )}

        </div>

        {/* Sağ Panel: Canlı Önizleme */}
        <div className="lg:col-span-7 min-w-0 lg:sticky lg:top-24 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <span
              className={`text-[11px] font-mono font-black uppercase tracking-widest ${isDark ? 'text-white/70' : 'text-slate-500'}`}
            >
              {lang==='tr'?'Canlı önizleme':'Live preview'}
            </span>
            <span className="w-2 h-2 rounded-full bg-[#53fc18] shadow-[0_0_10px_#53fc1880]" />
          </div>

          {invalid?<div role="alert" className="p-5 rounded-xl border border-orange-500/60 bg-orange-500/10">{invalid}</div>:studio?<Studio id={slug} p={{...formValues,lang}} preview/>:interactive?<Interactive id={slug} p={{...formValues,lang}} preview/>:<div className="w-full aspect-video min-h-[330px] bg-[#101518] border border-white/10 rounded-2xl overflow-hidden shadow-lg relative flex items-center justify-center p-3 md:p-6 bg-[radial-gradient(#ffffff18_1px,transparent_1px)] [background-size:16px_16px]">
            {slug === 'irl-hud' && <IrlHudWidget searchParams={{ ...formValues, preview: '1' }} />}
            {slug === 'mini-map' && <MiniMapWidget searchParams={{ ...formValues, preview: '1' }} />}
            {slug === 'follower-goal' && (
              <FollowerGoalWidget searchParams={{ ...formValues, preview: '1' }} />
            )}
            {slug === 'sub-goal' && <SubGoalWidget searchParams={{ ...formValues, preview: '1' }} />}
            {slug === 'goal-bar' && <GoalBarWidget searchParams={{ ...formValues, preview: '1' }} />}
            {slug === 'pinned-message' && <PinWidget p={{...formValues,lang}} preview/>}
            {slug === 'chat-overlay' && <ChatOverlayWidget searchParams={{ ...formValues, uiLang: lang, preview: '1' }} />}
            {isLiveWidget(slug) && <LiveWidget slug={slug} p={{...formValues,lang}} preview/>}
            {isExtra(slug) && <Extra slug={slug} p={{...formValues,lang}} preview/>}
            {isStats(slug) && <StreamStats slug={slug} params={{...formValues,lang}} preview/>}
            {slug === 'sub-counter' && <SubCounterWidget searchParams={{ ...formValues, preview: '1' }} />}
            {slug === 'qr-tip' && <QrTipWidget searchParams={{ ...formValues, preview: '1' }} />}
          </div>}

          {/* OBS Link Alanı */}
          <div
            className={`flex flex-col gap-3 p-4 border rounded-2xl ${isDark ? 'border-white/10 bg-[#15191c]' : 'border-slate-200 bg-white'}`}
          >
            <span
              className={`text-[11px] font-mono font-bold uppercase tracking-wider ${isDark ? 'text-white/50' : 'text-slate-500'}`}
            >
              {lang === 'tr' ? 'OBS tarayıcı kaynağı' : 'OBS browser source'}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={missingChannel?'':obsUrl}
                placeholder={invalid||labels.need[lang]}
                className={`min-w-0 flex-1 rounded-xl px-3.5 py-2.5 text-xs font-mono truncate select-all border focus:outline-none ${
                  isDark
                    ? 'bg-black/70 border-white/10 text-white/70'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              />
              <button
                onClick={copyToClipboard}
                disabled={missingChannel}
                className={`disabled:opacity-40 px-5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap shadow-lg ${
                  copied
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'bg-[#53fc18] hover:bg-[#8aff5e] text-black font-extrabold shadow-none'
                }`}
              >
                {copied ? (lang==='tr'?'Kopyalandı!':'Copied!') : (lang==='tr'?'Linki kopyala':'Copy link')}
              </button>
            </div>
          </div>
          {/* IRL HUD Chat Komutları Kullanım Kılavuzu */}
          {usesGps(slug) && formValues.session && (
            <div className="space-y-2 text-sm">
              <QRCodeSVG size={144} marginSize={4} value={baseUrl + '/gps?session=' + formValues.session} />
              <p>
                {slug==='mini-map'?`Bu özel bağlantıyı telefonunda aç ve GPS takibini başlat. Bağlantıları paylaşma. Haritada
                konumun yayında görünür ve harita için OpenStreetMap’e gönderilir.`:gpsHelp[lang]}
              </p>
              <a
                className="block break-all underline text-emerald-500"
                href={baseUrl + '/gps?session=' + formValues.session}
              >
                {baseUrl}/gps?session={formValues.session}
              </a>
            </div>
          )}
          {slug === 'irl-hud' && (
            <div
              className={`rounded-3xl p-6 shadow-xl border flex flex-col gap-3.5 transition-colors ${
                isDark
                  ? 'bg-[#15191c]/90 border-white/10 text-white/80'
                  : 'bg-white border-slate-200 text-slate-700 shadow-slate-200/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">💬</span>
                <span
                  className={`text-xs font-black uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}
                >
                  {lang === 'tr' ? 'Canlı Sohbet Komutları ile Yönetim' : 'Manage with Live Chat Commands'}
                </span>
              </div>
              <p className="text-xs leading-relaxed opacity-90">
                {lang === 'tr'
                  ? 'Yayın esnasında widget panelini açmadan, Kick sohbetine yazacağınız komutlarla konumu ve hava durumunu anında güncelleyebilirsiniz (Yalnızca yayıncı ve moderatörler kullanabilir):'
                  : 'You can update location and weather directly via Kick chat commands without opening the dashboard (Broadcaster & Mods only):'}
              </p>

              <div className="flex flex-col gap-2.5 pt-1">
                <div
                  className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <code className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-500 font-mono text-xs font-bold">
                      !location {previewLocale(lang).city}
                    </code>
                  </div>
                  <span className="text-[11px] font-medium opacity-80">
                    {previewLocale(lang).help}
                  </span>
                </div>

                <div
                  className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <code className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-500 font-mono text-xs font-bold">
                      !auto
                    </code>
                  </div>
                  <span className="text-[11px] font-medium opacity-80">
                    {lang === 'tr'
                      ? 'Manuel şehri sıfırlar, tekrar otomatik IP konumuna ve hava durumuna döner.'
                      : 'Resets manual city and returns to automatic IP geolocation.'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
