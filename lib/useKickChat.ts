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
    let snapshot = 0;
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
    let current:EventSource|undefined;
    let pending:EventSource|undefined;
    let reconnect:ReturnType<typeof setTimeout>;
    let retries=0;
    let receivedLive=false;
    function report(){
      if(current)setStatus('Canlı sohbet bağlı • '+delivered+' mesaj alındı');
    }
    const timers=new Set<()=>void>();
    function connect(){
      if(!active||pending)return;
      const source=new EventSource('/api/kick-live?channel='+encodeURIComponent(channel)+(pins?'&pin=1':''));
      pending=source;
      let watchdog=setTimeout(fail,18000);
      const cancel=()=>{clearTimeout(watchdog);source.close();timers.delete(cancel)};
      timers.add(cancel);
      function fail(){
        cancel();
        if(!active||(current!==source&&pending!==source))return;
        if(pending===source)pending=undefined;
        if(current===source)current=undefined;
        if(!current)setStatus('Canlı bağlantı kesildi. Yeniden bağlanılıyor…');
        if(!pending){
          clearTimeout(reconnect);
          reconnect=setTimeout(connect,Math.min(30000,650*2**retries++)+Math.random()*350);
        }
      }
      source.onerror=fail;
      source.onmessage=e=>{
        if(!active||(current!==source&&pending!==source))return;
        clearTimeout(watchdog);
        watchdog=setTimeout(fail,28000);
        const {type,data}=JSON.parse(e.data);
        if(type==='closed')return fail();
        if(type==='ready'){
          const recovery=!current;
          current?.close();
          current=source;
          pending=undefined;
          retries=0;
          report();
          if(recovery&&!liveOnly)void history();
        }else if(current===source){
          if(type==='rotate')connect();
          if(type==='message'){receivedLive=true;deliver(data,true);report();}
          if(type==='pin')updatePin(data,true);
        }
      };
    }
    connect();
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
    async function history(){
      const generation=++snapshot;
      try {
        const requested=Date.now();
        const res = await fetch('/api/kick-chat?channel=' + encodeURIComponent(channel) + (pins?'&pin=1':''), {
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(11000)]),
          cache: 'no-store',
        });
        const data = await res.json();
        if (!res.ok || !data.success || !Array.isArray(data.messages)) throw Error();
        if (!active||generation!==snapshot) return;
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
      } catch { /* History is optional and cannot interrupt live messages. */ }
    }
    function resume(){
      if(active&&!current&&!pending){clearTimeout(reconnect);connect();}
    }
    window.addEventListener('online',resume);
    return () => {
      active=false;
      window.removeEventListener('online',resume);
      clearTimeout(reconnect);
      for(const cancel of timers)cancel();
      abort.abort();
    };
  }, [channel, historySize,pins,liveOnly]);
  return channel ? status : 'Geçerli bir Kick kanal adı gir.';
}
