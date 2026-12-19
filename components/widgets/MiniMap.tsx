'use client';

import React, { useState, useEffect } from 'react';

const isEnabled = (val: any, defaultVal = true): boolean => {
  if (val === undefined || val === null || val === '') return defaultVal;
  if (val === false || val === 'false' || val === '0' || val === 'hide') return false;
  return true;
};

export default function MiniMapWidget({ searchParams }: { searchParams: Record<string, any> }) {
  const session = searchParams.session;
  const zoom = Math.max(3, Math.min(19, Number(searchParams.zoom) || 15));
  const mapTheme = searchParams.theme || searchParams.mapTheme || 'dark';
  const showSpeed = isEnabled(searchParams.show_speed ?? searchParams.showSpeed);
  const shape = searchParams.shape || 'circle';
  const [fix, setFix] = useState<{ lat: number; lng: number; speed: number } | null>(null);
  useEffect(() => {
    if (!session) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function read() {
      let next = null;
      try {
        const res = await fetch('/api/gps', {
          headers: { 'x-gps-session': session },
          cache: 'no-store',
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) next = await res.json();
      } catch {}
      if (stopped) return;
      setFix(next?.status === 'live' ? next : null);
      timer = setTimeout(read, 3000);
    }
    read();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [session]);
  if (!fix)
    return searchParams.preview ? (
      <span className="text-sm text-white">Telefon GPS bağlantısı bekleniyor…</span>
    ) : null;
  const { lat, lng: lon, speed } = fix;
  const delta = 0.0075 * Math.pow(2, 15 - zoom);
  const bbox = `${lon - delta},${lat - delta},${lon + delta},${lat + delta}`;
  const mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;

  return (
    <div className="w-full h-full flex items-center justify-center p-4 bg-transparent select-none font-sans">
      <div
        className={`relative overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.85)] border-2 transition-all duration-300 ${
          shape === 'circle' ? 'w-60 h-60 rounded-full' : 'w-72 h-56 rounded-3xl'
        } ${
          mapTheme === 'dark'
            ? 'border-emerald-500/40 bg-[#090d14]'
            : mapTheme === 'midnight'
              ? 'border-cyan-500/40 bg-[#070b19]'
              : 'border-white/30 bg-slate-100'
        }`}
      >
        {/* Harita Katmanı */}
        <div
          className={`w-full h-full relative transition-all duration-500 ${
            mapTheme === 'dark'
              ? 'invert-[0.93] hue-rotate-[185deg] brightness-[0.78] contrast-[1.25] saturate-[0.3]'
              : mapTheme === 'midnight'
                ? 'invert-[0.96] hue-rotate-[205deg] brightness-[0.72] contrast-[1.35] saturate-[0.5]'
                : 'brightness-[0.98]'
          }`}
        >
          <iframe
            referrerPolicy="no-referrer"
            src={mapEmbedUrl}
            className="w-[150%] h-[150%] -top-[25%] -left-[25%] absolute border-0 pointer-events-none"
            scrolling="no"
            title="Mini Map"
          />
        </div>

        {/* Radar Izgara Efekti */}
        {(mapTheme === 'dark' || mapTheme === 'midnight') && (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_40%,rgba(0,0,0,0.6)_100%)] pointer-events-none" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#00ffcc08_1px,transparent_1px),linear-gradient(to_bottom,#00ffcc08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
            <div className="absolute inset-0 rounded-full border border-emerald-500/20 pointer-events-none scale-75" />
            <div className="absolute inset-0 rounded-full border border-emerald-500/10 pointer-events-none scale-50" />
          </>
        )}

        {/* Merkez Oyuncu Pini */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="relative flex items-center justify-center">
            <span className="w-6 h-6 rounded-full bg-emerald-400/30 animate-ping absolute" />
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white shadow-[0_0_12px_rgba(52,211,153,1)] z-10" />
          </div>
        </div>

        {/* Üst Konum Rozeti */}
        <div className="absolute top-2.5 inset-x-0 flex justify-center items-center pointer-events-none z-20 px-4">
          <div className="bg-[#0b0e14]/90 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-1.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-white">GPS</span>
          </div>
        </div>

        {/* Alt Hız Göstergesi */}
        {showSpeed && (
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center items-center pointer-events-none z-20">
            <div className="bg-[#0b0e14]/95 backdrop-blur-md px-3 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1.5 shadow-lg">
              <span className="text-xs font-mono font-black text-emerald-400">{speed}</span>
              <span className="text-[9px] font-bold text-white/60 tracking-wider">KM/H</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
