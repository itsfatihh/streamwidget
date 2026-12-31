import type {Message} from './useKickChat';
import {kickSlug} from './kickChannel';
import {labels} from './interactive';
export type Settings=Record<string,string>;
export function bounds(raw:string,min:number,max:number,fallback:number){
  const n=Number(raw);
  return raw&&Number.isFinite(n)?Math.min(max,Math.max(min,Math.round(n))):fallback;
}
export function choices(id:string,p:Settings){
  const team=id==='chat-battle'||id==='scoreboard';
  const fallback=(team?labels.teams:labels.options)[p.lang]||'A, B';
  const list=p.items?.split(/[,،\n]/).map(s=>s.trim().slice(0,40)).filter(Boolean)||[];
  return (list.length>=2?list:fallback.split(', ')).slice(0,team?2:id==='spin-wheel'?10:5);
}
export function createSession(id:string,p:Settings){
  const items=choices(id,p);
  const channel=kickSlug(p.channel||'');
  const duration=bounds(p.duration,1,3600,id==='emote-combo'?5:60)*1000;
  const total=bounds(p.minutes,1,5999,60)*60000;
  const voters=new Map<string,number>();
  const scores=new Map<string,number>();
  const combos=new Map<string,{until:number;people:Set<string>}>();
  const times:number[]=[];
  const state={
    counts:items.map(()=>0),until:0,done:false,left:total,angle:0,winner:-1,
    spinning:0,combo:'',streak:0,hype:0,top:[] as [string,number][],version:0
  };
  const poll=id==='chat-poll',battle=id==='chat-battle';
  const prefix=poll?'!poll':'!battle';
  let dirty=false;
  function tick(now:number){
    if(state.until && state.until<=now){
      state.until=0;
      state.done=true;
      state.left=0;
    }
    if(state.until)state.left=state.until-now;
    if(state.spinning<=now)state.spinning=0;
    while(times.length&&times[0]<=now-60000)times.shift();
    state.hype=times.length;
    for(const [key,c] of combos)if(c.until<=now)combos.delete(key);
    if(state.combo&&!combos.has(state.combo)){state.combo='';state.streak=0}
    if(dirty){
      state.top=[...scores].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,bounds(p.rows,3,10,5));
      dirty=false;
    }
    return {...state,counts:[...state.counts]};
  }
  function input(m:Message,now:number,local=false){
    const user=m.sender.username.toLowerCase();
    const admin=local||!!channel&&(channel===user||!!m.sender.identity?.badges?.some(b=>['moderator','broadcaster'].includes(b.type)));
    const raw=m.content.trim();
    const cmd=raw.toLowerCase().replace(/\s+/g,' ');
    const [op,n]=cmd.split(' ');
    const count=state.counts;
    if(poll||battle){
      if(admin&&cmd===prefix+' start'){
        voters.clear();count.fill(0);state.until=now+duration;state.done=false;
      }else if(admin&&cmd===prefix+' reset'){
        voters.clear();count.fill(0);state.until=0;state.done=false;
      }else if(admin&&cmd===prefix+' stop'&&state.until){
        state.until=0;state.done=true;
      }else if(state.until>now&&(battle?/^![12]$/:/^!?[1-5]$/).test(cmd)){
        const index=Number(cmd.replace('!',''))-1;
        if(index>=items.length)return;
        const old=voters.get(user);
        if(old!==undefined)count[old]--;
        voters.set(user,index);count[index]++;
      }
    }else if(id==='chat-leaders'){
      if(admin&&cmd==='!top reset')scores.clear();
      else if(!cmd.startsWith('!'))scores.set(user,(scores.get(user)||0)+1);
      dirty=true;
    }else if(id==='hype-meter'){
      if(admin&&cmd==='!hype reset')times.length=0;
      else times.push(now);
    }else if(id==='emote-combo'){
      if(admin&&cmd==='!combo reset'){combos.clear();return}
      const matches=raw.match(/\[emote:\d+:[^\]]+\]|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*/gu);
      for(const token of new Set(matches?.slice(0,12))){
        const key=token.replace(/\uFE0F/g,'');
        let c=combos.get(key);
        if(!c||c.until<=now){
          if(combos.size>=500)combos.delete(combos.keys().next().value!);
          c={until:now+duration,people:new Set<string>()};combos.set(key,c);
        }
        if(c.people.has(user))continue;
        c.people.add(user);c.until=now+duration;
        if(c.people.size>=bounds(p.min,2,100,2)&&(c.people.size>=state.streak||(combos.get(state.combo)?.until||0)<=now)){
          state.combo=key;state.streak=c.people.size;state.version++;
        }
      }
    }else if(admin){
      if(id==='spin-wheel'&&state.spinning<=now){
        if(cmd==='!spin reset'){state.winner=-1;state.angle=0}
        if(cmd==='!spin'){
          // Use the same public event ID for a consistent result across sources.
          let hash=0;
          for(const ch of String(m.id))hash=(Math.imul(hash,31)+ch.charCodeAt(0))>>>0;
          state.winner=hash%items.length;
          state.angle=360*(Math.ceil(state.angle/360)+6)-(state.winner+.5)*360/items.length;
          state.spinning=now+3600;
        }
      }
      if(id==='win-loss'||id==='death-counter'){
        const deaths=id==='death-counter';
        if(cmd===(deaths?'!death reset':'!wl reset'))count.fill(0);
        if((deaths?/^!death( -1)?$/:/^!(win|loss)( -1)?$/).test(cmd)){
          const i=op==='!loss'?1:0;
          count[i]=Math.max(0,count[i]+(n==='-1'?-1:1));state.version++;
        }
      }
      if(id==='scoreboard'){
        if(cmd==='!score reset')count.fill(0);
        if(/^!score \d{1,3} \d{1,3}$/.test(cmd)){count[0]=Number(n);count[1]=Number(cmd.split(' ')[2])}
        if(/^!score \+[12]$/.test(cmd)){const i=Number(n)-1;count[i]=Math.min(999,count[i]+1)}
      }
      if(id==='marathon-timer'){
        if(state.until)state.left=Math.max(0,state.until-now);
        if(cmd==='!timer reset'){state.until=0;state.left=total}
        if(cmd==='!timer pause')state.until=0;
        if(cmd==='!timer start'&&state.left)state.until=now+state.left;
        if(/^!timer [+-]\d{1,4}$/.test(cmd)){
          state.left=Math.max(0,Math.min(359999000,state.left+Number(n)*60000));
          if(state.until)state.until=now+state.left;
        }
      }
    }
  }
  return {input,tick,items};
}
