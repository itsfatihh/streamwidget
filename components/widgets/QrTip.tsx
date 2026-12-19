'use client';
import { QRCodeSVG } from 'qrcode.react';

import React from 'react';

export default function QrTipWidget({ searchParams }: { searchParams: Record<string, any> }) {
  const url = searchParams?.url ?? 'https://streamwidget.live';
  const title = searchParams?.title || 'BAĞIŞ YAP';
  const color = searchParams?.color || '#22c55e';

  const light = searchParams.theme === 'light';
  if (!url.trim() || new TextEncoder().encode(url).length > 1500) return <span>Geçersiz QR verisi</span>;

  return (
    <div className="w-full h-full flex items-center justify-center p-4 bg-transparent select-none font-sans">
      <div
        style={{ background: light ? 'white' : undefined }}
        className="bg-[#0b0e14]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col items-center gap-3"
      >
        <div className="w-40 h-40 rounded-xl overflow-hidden border border-white/5 bg-black/50 flex items-center justify-center p-2">
          <QRCodeSVG value={url.trim()} size={144} marginSize={4} level="M" />
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
          />
          <span
            style={{ color: light ? 'black' : undefined }}
            className="text-xs font-black uppercase tracking-widest text-white/90"
          >
            {title}
          </span>
        </div>
      </div>
    </div>
  );
}
