import { useEffect, useRef, useState } from 'react';
import { kickSlug } from './kickChannel';

export type Message = {
  id: string;
  content: string;
  sender: { username: string; identity?: { color?: string; badges?: { type: string; text?: string }[] } };
};

export function useKickChat(input: string, receive: (message: Message) => void, historySize = 0) {
  const channel = kickSlug(input);
  const handler = useRef(receive);
  useEffect(() => {
    handler.current = receive;
  }, [receive]);
  const [status, setStatus] = useState('Bağlanıyor…');
  useEffect(() => {
    if (!channel) return;
    let active = true;
    setStatus('Bağlanıyor…');
    const abort = new AbortController();
    let timer = setTimeout(poll, 400);
    let failures = 0;
    const seen = new Set<string>();
    const started = Date.now();
    let initial = true;
    let delivered = 0;
    function deliver(message: Message, display: boolean) {
      if (
        !active ||
        !message?.id ||
        typeof message.content !== 'string' ||
        typeof message.sender?.username !== 'string'
      )
        return;
      const id = String(message.id);
      if (seen.has(id)) return;
      seen.add(id);
      if (seen.size > 300) seen.delete(seen.values().next().value!);
      if (display) {
        delivered++;
        handler.current(message);
      }
    }
    async function poll() {
      if (!active) return;
      let delay = 4000;
      try {
        const res = await fetch('/api/kick-chat?channel=' + encodeURIComponent(channel), {
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(11000)]),
          cache: 'no-store',
        });
        if (!active) return;
        if (res.status === 404) {
          setStatus('Kanal veya sohbet bulunamadı. Kanal adını kontrol et.');
          timer = setTimeout(poll, 30000);
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.success || !Array.isArray(data.messages)) throw Error();
        if (!active) return;
        failures = 0;
        // Kick returns newest first. Seed deduplication with the entire first page.
        const rows = data.messages.reverse();
        rows.forEach((msg: Message & { createdAt: number }, index: number) => {
          // HUD commands must never replay from chat history.
          const show =
            historySize > 0 ? !initial || index >= rows.length - historySize : msg.createdAt >= started;
          deliver(msg, show);
        });
        initial = false;
        setStatus(delivered ? `Sohbet bağlı • ${delivered} mesaj alındı` : 'Sohbet bağlı • henüz mesaj yok');
      } catch {
        if (!active) return;
        delay = Math.min(30000, 5000 * 2 ** failures++);
        setStatus('Kick mesaj akışı alınamadı. Yeniden deneniyor.');
      }
      if (active) timer = setTimeout(poll, delay);
    }
    return () => {
      active = false;
      abort.abort();
      clearTimeout(timer);
    };
  }, [channel, historySize]);
  return channel ? status : 'Geçerli bir Kick kanal adı gir.';
}
