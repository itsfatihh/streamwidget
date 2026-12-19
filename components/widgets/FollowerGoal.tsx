'use client';
import { useKickCount } from '@/lib/useKickCount';

import React from 'react';

export default function FollowerGoalWidget({ searchParams }: { searchParams: Record<string, any> }) {
  const channel = (searchParams?.channel || 'itsfatih').trim().toLowerCase();
  const target = Math.max(1, parseInt(searchParams?.target || '1000', 10) || 1);
  const title = searchParams?.title || 'TAKİPÇİ HEDEFİ';
  const barColor = searchParams?.bar_color || searchParams.color || '#00e701';

  const current = useKickCount(channel, 'followers_count', searchParams.current);
  if (current == null)
    return searchParams.preview ? (
      <span className="text-sm text-white">
        {current === null ? 'Kick verisi yok. Elle bir sayı girebilirsin.' : 'Bağlanıyor…'}
      </span>
    ) : null;

  const percentage = Math.min(100, Math.max(0, Math.round((current / (target || 1)) * 100)));

  return (
    <div className="w-full h-full flex items-center justify-center p-4 bg-transparent select-none font-sans">
      <div className="bg-[#0b0e14]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl max-w-md w-full">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-black uppercase tracking-wider text-white/90">{title}</span>
          <span className="text-xs font-mono font-bold text-white/70">
            {current} / {target} ({percentage}%)
          </span>
        </div>
        <div className="w-full h-3.5 bg-black/60 rounded-full overflow-hidden p-0.5 border border-white/5">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out shadow-sm"
            style={{ width: `${percentage}%`, backgroundColor: barColor }}
          />
        </div>
      </div>
    </div>
  );
}
