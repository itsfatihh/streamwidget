import { useEffect, useRef, useState } from 'react';
import { parsePin } from './parsePin';
import { kickSlug } from './kickChannel';

export type Message = {
  id: string;
  content: string;
  sender: { username: string; identity?: { color?: string; badges?: { type: string; text?: string }[] } };
};

export function useKickChat(input: string, receive: (message: Message) => void, historySize = 0, onPin?: (pin: ReturnType<typeof parsePin>, sound:boolean)=>void, liveOnly=false) {
  const channel = kickSlug(input);
  const pinHandler=useRef(onPin);
  const pins=!!onPin;
  useEffect(()=>{pinHandler.current=onPin;},[onPin]);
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
    let polling = false;
    const seen = new Set<string>();
    const started = Date.now();
    let initial = true;
    let lastPin:string|null|undefined;
    let ignoreHistoryUntil=0;
    function updatePin(raw:unknown,event:boolean){
      const pin=parsePin(raw);
      if(pin===undefined)return;
      if(event)ignoreHistoryUntil=Date.now()+8500;
      const id=pin?.id??null;
      if(id===lastPin)return;
      pinHandler.current?.(pin,!!pin&&(event||lastPin!==undefined));
      lastPin=id;
    }
    let delivered = 0;
    let socket: WebSocket | undefined;
    let live = false;
    let receivedLive = false;
    let reconnect: ReturnType<typeof setTimeout> | undefined;
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let retries = 0;
    function report() {
      const mode = live ? 'Canlı sohbet bağlı' : 'Sohbet aralıklı kontrol ediliyor';
      setStatus(mode + (delivered ? ' • ' + delivered + ' mesaj alındı' : ' • henüz mesaj yok'));
    }
    function retry() {
      if (!active) return;
      live = false;
      clearTimeout(watchdog);
      setStatus('Canlı bağlantı kesildi. Yeniden deneniyor.');
      reconnect = setTimeout(connect, Math.min(30000, 2000 * 2 ** retries++));
      clearTimeout(timer);
      timer = setTimeout(poll, 0);
    }
    async function connect() {
      try {
        const res = await fetch('/api/kick?channel=' + encodeURIComponent(channel), {
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(9000)]),
          cache: 'no-store',
        });
        if (!res.ok) throw Error();
        const id = (await res.json()).chatroom_id;
        if (!active) return;
        if (!Number.isSafeInteger(id) || id <= 0) throw Error();
        const room = 'chatrooms.' + id + '.v2';
        const ws = new WebSocket('wss://ws-us2.pusher.com/app/32cbd69e4b950bf97679?protocol=7&client=js&version=8.4.0-rc2&flash=false');
        socket = ws;
        const arm = (ms: number) => {
          clearTimeout(watchdog);
          watchdog = setTimeout(() => ws.close(), ms);
        };
        arm(12000);
        ws.onclose = retry;
        ws.onerror = () => ws.close();
        ws.onmessage = ({ data }) => {
          if (!active || ws !== socket || ws.readyState !== WebSocket.OPEN) return;
          try {
            const frame = JSON.parse(data);
            if (live) arm(150000);
            if (frame.event === 'pusher:connection_established') {
              ws.send(JSON.stringify({ event: 'pusher:subscribe', data: { channel: room } }));
            } else if (frame.event === 'pusher:ping') {
              ws.send(JSON.stringify({ event: 'pusher:pong', data: {} }));
            } else if (frame.event === 'pusher:error') {
              ws.close();
            } else if (frame.channel === room) {
              if (frame.event === 'pusher_internal:subscription_succeeded') {
                live = true;
                retries = 0;
                arm(150000);
                report();
              } else if (pins && frame.event?.endsWith('PinnedMessageCreatedEvent')) {
                updatePin(frame.data,true);
              } else if (pins && frame.event?.endsWith('PinnedMessageDeletedEvent')) {
                updatePin(null,true);
              } else if (!pins && frame.event === 'App\\Events\\ChatMessageEvent') {
                receivedLive = true;
                deliver(typeof frame.data === 'string' ? JSON.parse(frame.data) : frame.data, true);
                report();
              }
            }
          } catch {
            // Ignore malformed frames without stopping the stream.
          }
        };
      } catch {
        if (active) {
          reconnect = setTimeout(connect, Math.min(30000, 3000 * 2 ** retries++));
        }
      }
    }
    if (liveOnly || pins || historySize > 0) void connect();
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
      if (!active || polling) return;
      polling = true;
      let delay = 4000;
      try {
        const requested=Date.now();
        const res = await fetch('/api/kick-chat?channel=' + encodeURIComponent(channel) + (pins?'&pin=1':''), {
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(11000)]),
          cache: 'no-store',
        });
        if (!active) return;
        if (!live && res.status === 404) {
          setStatus('Kanal veya sohbet bulunamadı. Kanal adını kontrol et.');
          timer = setTimeout(poll, 30000);
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.success || !Array.isArray(data.messages)) throw Error();
        if (!active) return;
        failures = 0;
        // Kick returns newest first. Seed deduplication with the entire first page.
        if(pins && requested>=ignoreHistoryUntil)updatePin(data.pin,false);
        const rows = data.messages.reverse();
        rows.forEach((msg: Message & { createdAt: number }, index: number) => {
          // HUD commands must never replay from chat history.
          const show =
            historySize > 0 ? !initial || (!receivedLive && index >= rows.length - historySize) || msg.createdAt >= started : msg.createdAt >= started;
          deliver(msg, show);
        });
        initial = false;
        report();
      } catch {
        if (!active) return;
        delay = Math.min(30000, 5000 * 2 ** failures++);
        if (!live) setStatus('Kick mesaj akışı alınamadı. Yeniden deneniyor.');
      } finally {
        polling = false;
      }
      if (active) timer = setTimeout(poll, live ? (pins?12000:30000) : delay);
    }
    return () => {
      active = false;
      clearTimeout(reconnect);
      clearTimeout(watchdog);
      socket?.close();
      abort.abort();
      clearTimeout(timer);
    };
  }, [channel, historySize,pins,liveOnly]);
  return channel ? status : 'Geçerli bir Kick kanal adı gir.';
}
