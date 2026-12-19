import { useEffect, useRef, useState } from 'react';
import Pusher from 'pusher-js';

export type Message = {
  id: string;
  content: string;
  sender: { username: string; identity?: { color?: string; badges?: { type: string; text?: string }[] } };
};

export function useKickChat(channel: string, receive: (message: Message) => void) {
  const handler = useRef(receive);
  useEffect(() => {
    handler.current = receive;
  }, [receive]);
  const [status, setStatus] = useState('Bağlanıyor…');
  useEffect(() => {
    if (!channel) return;
    let active = true;
    let client: Pusher | undefined;
    let timer = setTimeout(connect, 350);
    let fallback: ReturnType<typeof setTimeout>;
    let connected = false;
    const seen = new Set<string>();
    const started = Date.now();
    function deliver(message: Message) {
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
      handler.current(message);
    }
    async function poll() {
      if (!active || connected) return;
      try {
        const res = await fetch('/api/kick-chat?channel=' + encodeURIComponent(channel), {
          signal: AbortSignal.timeout(8000),
        });
        const data = await res.json();
        if (!data.success) throw Error();
        if (!active || connected) return;
        setStatus('Sohbet • düzenli güncelleme');
        for (const msg of data.messages.reverse()) {
          if (msg.createdAt >= started) deliver(msg);
        }
      } catch {
        if (active && !connected) setStatus('Sohbete ulaşılamıyor, tekrar deneniyor…');
      }
      if (active && !connected) fallback = setTimeout(poll, 7000);
    }
    async function connect() {
      try {
        const res = await fetch('/api/kick?channel=' + encodeURIComponent(channel), {
          signal: AbortSignal.timeout(9000),
        });
        const data = await res.json();
        if (!active) return;
        if (!data.chatroom_id || !data.pusher_key) throw Error();
        client = new Pusher(data.pusher_key, { cluster: 'us2', forceTLS: true });
        const room = client.subscribe('chatrooms.' + data.chatroom_id + '.v2');
        room.bind('pusher:subscription_succeeded', () => {
          if (!active) return;
          connected = true;
          clearTimeout(fallback);
          setStatus('Bağlandı');
        });
        room.bind_global((event: string, payload: Message) => {
          if (event.endsWith('ChatMessageEvent')) deliver(payload);
        });
        client.connection.bind('state_change', ({ current }: { current: string }) => {
          if (active && connected && current !== 'connected') {
            connected = false;
            fallback = setTimeout(poll, 1000);
          }
        });
      } catch {
        if (active) timer = setTimeout(connect, 30000);
      }
    }
    fallback = setTimeout(poll, 5000);
    return () => {
      active = false;
      clearTimeout(timer);
      clearTimeout(fallback);
      client?.disconnect();
    };
  }, [channel]);
  return status;
}
