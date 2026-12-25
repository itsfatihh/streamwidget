import { kickData } from '@/lib/kickData';
import { parsePin } from '@/lib/parsePin';

export const runtime = 'nodejs';
export const maxDuration = 300;

const base = 'https://web.kick.com/api/v1/realtime/';
async function guest(id:string, signal:AbortSignal) {
  const response = await fetch(base+'auth/connection', {
    method:'POST', headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({client_id:id}),cache:'no-store',
    signal:AbortSignal.any([signal,AbortSignal.timeout(8000)])
  });
  if(!response.ok) throw Error('guest '+response.status);
  const token=(await response.json()).data?.token;
  if(typeof token!=='string'||!token)throw Error('guest');
  return token;
}

export async function GET(req:Request){
  const res=openFeed(req);
  if(!res.ok||new URL(req.url).searchParams.get('check')!=='1')return res;
  const reader=res.body!.getReader();
  const start=Date.now();
  let connected=false;
  try{
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      const frame=JSON.parse(new TextDecoder().decode(value).slice(6));
      if(frame.type==='closed')return Response.json({connected,reason:frame.data});
      if(frame.type==='ready')connected=true;
      if(frame.type==='message'||Date.now()-start>11000)
        return Response.json({connected,message:frame.type==='message',ms:Date.now()-start});
    }
    return Response.json({connected});
  }finally{await reader.cancel();}
}
function openFeed(req:Request){
  const params=new URL(req.url).searchParams;
  const slug=params.get('channel')||'';
  const pins=params.get('pin')==='1';
  if(!/^[a-z0-9_-]{1,50}$/.test(slug))return new Response(null,{status:400});
  const encoder=new TextEncoder();
  const abort=new AbortController();
  let ws:WebSocket|undefined;
  let timeout:ReturnType<typeof setTimeout>;
  let end:ReturnType<typeof setTimeout>;
  let rotate:ReturnType<typeof setTimeout>;
  let keep:ReturnType<typeof setInterval>;
  function stop(){
    if(abort.signal.aborted)return;
    abort.abort();
    clearTimeout(timeout);
    clearTimeout(end);
    clearTimeout(rotate);
    clearInterval(keep);
    ws?.close();
  }
  const stream=new ReadableStream({
    cancel:stop,
    start(controller){
      function send(type:string,data:unknown=null){
        if(!abort.signal.aborted)controller.enqueue(encoder.encode('data: '+JSON.stringify({type,data})+'\n\n'));
      }
      function close(reason:string){
        if(abort.signal.aborted)return;
        send('closed',reason);
        stop();
        controller.close();
      }
      req.signal.addEventListener('abort',stop,{once:true});
      function arm(ms:number){
        clearTimeout(timeout);
        timeout=setTimeout(()=>close('timeout'),ms);
      }
      send('opening');
      arm(15000);
      keep=setInterval(()=>send('heartbeat'),12000);
      rotate=setTimeout(()=>send('rotate'),235000);
      end=setTimeout(()=>close('renew'),270000);
      async function start(){
        const info=await kickData(slug,60);
        const id=Number(info.chatroom?.id??info.chatroom_id);
        if(!Number.isSafeInteger(id)||id<=0||info.slug?.toLowerCase()!==slug)return close('channel');
        const room='chatrooms.'+id+'.v2';
        const token=await guest(crypto.randomUUID(),abort.signal);
        if(abort.signal.aborted)return;
        const url='wss://realtime.us-east-1.platform.kick.com/connection/websocket';
        // Node's native WebSocket accepts an options dictionary in addition to protocols.
        const socket=new WebSocket(url,{headers:{Origin:'https://kick.com'}} as unknown as string[]);
        ws=socket;
        socket.onopen=()=>socket.send(JSON.stringify({id:1,connect:{token,name:'js'}}));
        socket.onclose=()=>close('disconnect');
        socket.onerror=()=>close('socket');
        socket.onmessage=({data})=>{
          if(abort.signal.aborted)return;
          for(const row of String(data).split('\n')){
            if(!row.trim())continue;
            try {
              const frame=JSON.parse(row);
              if(frame.error||frame.push?.disconnect||frame.push?.unsub)return close('subscription');
              if(!Object.keys(frame).length){socket.send('{}');arm(60000);continue;}
              if(frame.id===1&&frame.connect){
                socket.send(JSON.stringify({id:2,subscribe:{channel:room}}));
              }else if(frame.id===2&&frame.subscribe){
                arm(60000);
                send('ready');
              }else if(frame.push?.channel===room&&frame.push.pub){
                arm(60000);
                const event=frame.push.pub.data;
                if(pins){
                  if(event.event?.endsWith('PinnedMessageDeletedEvent'))send('pin',null);
                  if(event.event?.endsWith('PinnedMessageCreatedEvent')){
                    const pin=parsePin(event.data);
                    if(pin)send('pin',{id:pin.id,content:pin.content,sender:{username:pin.username}});
                  }
                }else if(event.event?.endsWith('ChatMessageEvent')){
                  const m=typeof event.data==='string'?JSON.parse(event.data):event.data;
                  if(m?.id&&typeof m.content==='string'&&m.sender?.username)
                    send('message',{id:m.id,content:m.content,sender:{username:m.sender.username,identity:m.sender.identity}});
                }
              }
            }catch{ /* Ignore an invalid publication, keep the subscription. */ }
          }
        };
      }
      void start().catch(e=>close(/^guest( \d+)?$/.test(e?.message)?e.message:'setup'));
    }
  });
  return new Response(stream,{headers:{
    'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'private, no-store, no-transform',
    'X-Accel-Buffering':'no'
  }});
}
