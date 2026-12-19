'use client';

import { kickSlug } from '@/lib/kickChannel';
import React, { useState, useEffect, useRef } from 'react';
import { useKickChat, type Message } from '@/lib/useKickChat';

export default function ChatOverlayWidget({ searchParams }: { searchParams: Record<string, any> }) {
  const channel = kickSlug(searchParams.channel ?? 'itsfatih');
  const theme = searchParams?.theme || 'dark';
  const fontSize = searchParams?.font_size || '14';
  const showBadges = searchParams?.show_badges !== 'false';

  const [messages, setMessages] = useState<Message[]>([]);
  useEffect(() => setMessages([]), [channel]);
  const statusText = useKickChat(channel, (msg) => setMessages((prev) => [...prev.slice(-49), msg]), 5);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const renderMessageContent = (content: string) => {
    if (!content) return '';
    const emoteRegex = /\[emote:(\d+):([a-zA-Z0-9_-]+)\]/g;
    const parts: (string | React.ReactNode)[] = [];
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    while ((match = emoteRegex.exec(content)) !== null) {
      if (match.index > lastIdx) parts.push(content.substring(lastIdx, match.index));
      const emoteId = match[1];
      const emoteName = match[2];
      parts.push(
        <img
          key={`${emoteId}-${match.index}`}
          src={`https://files.kick.com/emotes/${emoteId}/fullsize`}
          alt={emoteName}
          title={emoteName}
          className="inline-block align-middle mx-1 my-0.5 max-h-[1.4em] w-auto select-none object-contain"
          onError={(e) => {
            const el = e.currentTarget as HTMLImageElement;
            if (!el.src.includes('static-files.kick.com'))
              el.src = `https://static-files.kick.com/emotes/${emoteId}/fullsize`;
          }}
        />,
      );
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < content.length) parts.push(content.substring(lastIdx));
    return parts.length > 0 ? parts : content;
  };
  useEffect(() => {
    const box = chatBottomRef.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages]);
  const isLight = theme === 'light';
  return (
    <div
      className="w-full h-full flex flex-col justify-end p-4 overflow-hidden bg-transparent select-none font-sans"
      style={{ fontSize: `${fontSize}px` }}
    >
      {searchParams.preview && <span className="shrink-0 mb-2 text-xs text-emerald-400">{statusText}</span>}
      <div className="flex min-h-0 flex-col gap-2 overflow-y-auto no-scrollbar">
        {messages.map((msg, index) => (
          <div
            key={msg.id || index}
            className={`flex shrink-0 flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-xl border backdrop-blur-md shadow-md animate-[fadeIn_0.2s_ease-out] ${isLight ? 'bg-white/90 border-black/5 text-slate-900 shadow-slate-200/50' : 'bg-[#0b0e14]/90 border-white/10 text-white shadow-black/40'}`}
          >
            {showBadges && Array.isArray(msg.sender?.identity?.badges) && (
              <div className="flex items-center gap-1 flex-shrink-0">
                {msg.sender.identity.badges.map((b: any, i: number) => (
                  <span
                    key={i}
                    className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-white/15 text-white border border-white/10"
                  >
                    {b.type}
                  </span>
                ))}
              </div>
            )}
            <span
              className="font-black flex-shrink-0"
              style={{ color: msg.sender?.identity?.color || '#00e701' }}
            >
              {msg.sender?.username}:
            </span>
            <span className="font-medium break-words leading-relaxed flex-1 min-w-0">
              {renderMessageContent(msg.content)}
            </span>
          </div>
        ))}
        <div ref={chatBottomRef} />
      </div>
    </div>
  );
}
