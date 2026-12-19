'use client';

import React from 'react';

export default function GoalBarWidget({ searchParams }: { searchParams: Record<string, any> }) {
  const title =
    searchParams?.title !== undefined && searchParams?.title !== '' ? searchParams.title : 'HEDEF';
  const target = Math.max(1, parseInt(searchParams?.target || '100', 10) || 100);
  const color = searchParams?.color || '#22c55e';

  const current = Math.max(0, Math.trunc(Number(searchParams.current) || 0));

  const percentage = Math.min(100, Math.round((100 * current) / target));

  return (
    <div className="w-full h-full flex items-center justify-center p-4 bg-transparent select-none font-sans">
      <div className="w-full max-w-lg bg-[#0b0e14]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-[0_12px_40px_rgba(0,0,0,0.85)] flex flex-col gap-2.5">
        {/* Başlık ve Sayaç */}
        <div className="flex items-center justify-between text-xs font-mono font-bold tracking-wider">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse shadow-sm"
              style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
            />
            <span className="text-white/90 uppercase font-black">{title}</span>
          </div>

          <div className="flex items-center gap-1.5 text-white">
            <span className="text-white font-extrabold">{current.toLocaleString('tr-TR')}</span>
            <span className="text-white/40">/</span>
            <span className="text-white/60">{target.toLocaleString('tr-TR')}</span>
            <span className="text-white/40 font-normal">({percentage}%)</span>
          </div>
        </div>

        {/* İlerleme Çubuğu */}
        <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden border border-white/5 relative p-0.5">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out shadow-lg"
            style={{
              width: `${percentage}%`,
              backgroundColor: color,
              boxShadow: `0 0 12px ${color}80`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
