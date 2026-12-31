import type {Message} from './useKickChat';
import {kickSlug} from './kickChannel';
import {studioText,findStudio} from './studio';
import {labels} from './interactive';
import {bounds,type Settings} from './session';
export const splitList=(s:string)=>s?.split(',').map(v=>v.trim()).filter(Boolean)||[];
export const logos=(p:Settings)=>[p.logo1,p.logo2,p.logo3,p.logo4].map(v=>v?.trim()).filter(Boolean);
export function studioError(id:string,p:Settings,lang:string){
 const bad=studioText.invalid[lang]+' · ';
 if(id==='sponsors'){
   const urls=logos(p);
   if(!urls.length||urls.some(v=>{try{const u=new URL(v);return u.protocol!=='https:'||!!u.username||!!u.password}catch{return true}}))return bad+'HTTPS';
 }
 if(id==='giveaway'&&p.keyword!==undefined&&(!/^![\p{L}\d_-]{1,24}$/u.test(p.keyword)||p.keyword.toLowerCase()==='!draw'))return bad+'!join';
 const raw=p.list||p.teams;
 if(raw?.trim()){
   const n=splitList(raw).length;
   if(p.teams&&n!==2)return bad+'2';
   if(id==='bingo'&&n!==9)return bad+'9';
   if(id==='checklist'&&(n<1||n>8))return bad+'1–8';
   if(id==='reminders'&&(n<1||n>20))return bad+'1–20';
 }
 for(const key of ['goal','minutes','rest']){
   const max=key==='goal'?1000000:180;
   if(p[key]!==undefined&&(!/^\d+$/.test(p[key])||Number(p[key])<1||Number(p[key])>max))return bad+findStudio(id)?.fields.find(f=>f.name===key)?.label[lang]+' (1–'+max+')';
 }
 return '';
}
export function config(id:string,p:Settings){
 const L=Object.prototype.hasOwnProperty.call(studioText.start,p.lang)?p.lang:'en';
 const lists=splitList(p.list);
 const team=splitList(p.teams);
 const text=studioText;
 const items=lists.length?lists:id==='bingo'?Array.from({length:9},(_,i)=>String(i+1)):splitList((id==='reminders'?text.reminders:text.tasks)[L]);
 const pair=team.length===2?team:id==='coin'?[text.heads[L],text.tails[L]]:splitList(labels.teams[L]);
 const seconds=bounds(p.interval,1,600,10);
 return {L,items,pair,seconds,keyword:p.keyword?.trim()||'!join',sides:bounds(p.sides,2,100,6),goal:bounds(p.goal,1,1000000,100),limit:bounds(p.rows,1,10,5),wins:Math.ceil(bounds(p.bo,3,9,3)/2),rounds:bounds(p.rounds,1,100,5)}
}
export function createStudio(id:string,p:Settings){
 const cfg=config(id,p);
 const {items,seconds,keyword,wins,rounds}=cfg;
 const ignored=new Set(splitList(p.exclude).map(v=>v.toLowerCase()));
 const channel=kickSlug(p.channel||'');
 const prefix=findStudio(id)?.admin.find(s=>s.endsWith(' reset'));
 const names=new Set<string>(),marks=new Set<number>();
 const freq=new Map<string,number>(),questions=new Map<string,string>();
 let sorted:[string,number][]=[];let dirty=false;
 let game:number[]=[],credits:string[]=[];
 let total=0,emoji=0,active=false,value='',detail='',until=0,version=0,round=1,remaining=seconds*1000;
 function add(s:string){
   if(freq.size<12000||freq.has(s)){freq.set(s,(freq.get(s)||0)+1);dirty=true}
 }
 function choose(seed:string,max:number){
   let x=2166136261;
   for(const c of seed)x=Math.imul(x^c.charCodeAt(0),16777619);
   return (x>>>0)%max;
 }
 function advance(now:number){
   if(id==='rounds'&&active){
    while(now>=until&&round<rounds){round++;until+=seconds*1000}
    remaining=Math.max(0,until-now);
    if(!remaining)active=false;
   }
 }
 function input(m:Message,now:number,local=false){
   const user=m.sender.username.toLowerCase(),raw=m.content.trim(),cmd=raw.toLowerCase();
   const admin=local||!!channel&&(user===channel||!!m.sender.identity?.badges?.some(b=>b.type==='moderator'||b.type==='broadcaster'));
   if(admin&&prefix===cmd){
    names.clear();marks.clear();freq.clear();questions.clear();game=[];credits=[];dirty=true;
    total=emoji=until=0;active=false;value=detail='';round=1;remaining=seconds*1000;version++;return
   }
   if(id==='giveaway'){
    if(admin&&cmd==='!draw open'){names.clear();active=true;value=''}
    if(admin&&cmd==='!draw close')active=false;
    if(active&&cmd===keyword.toLowerCase())names.add(user);
    if(admin&&cmd==='!draw pick'&&names.size&&!value){
      active=false;value=[...names].sort()[choose(m.id,names.size)];version++;
    }
   }else if(id==='viewer-queue'){
    if(cmd==='!play')names.add(user);
    if(cmd==='!leave')names.delete(user);
    if(admin&&cmd==='!queue next'&&names.size){value=names.values().next().value!;names.delete(value);version++}
   }else if(id==='ask-box'){
    if(cmd.startsWith('!ask ')&&raw.length>5)questions.set(user,raw.slice(5,245));
    if(admin&&cmd==='!show hide'){value=detail=''}
    else if(admin&&cmd.startsWith('!show @')){
      const key=cmd.slice(7).trim();
      if(questions.has(key)){value=key;detail=questions.get(key)!;version++}
    }
   }else if(id==='credits'){
    if(!cmd.startsWith('!'))names.add(user);
    if(admin&&cmd==='!credits'){credits=[...names];active=true;version++}
    if(admin&&cmd==='!credits stop')active=false;
   }else if(id==='first-chat'){
    if(!names.has(user)&&!cmd.startsWith('!')){names.add(user);value=user;until=now+seconds*1000;version++}
   }else if(id==='word-cloud'){
    if(cmd.startsWith('!'))return;
    const words=cmd.replace(/\[emote:[^\]]+\]|https?:\/\/\S+/g,' ').match(/[\p{L}\p{N}]{3,24}/gu)||[];
    for(const word of new Set(words))if(!ignored.has(word))add(word);
   }else if(['chat-summary','emote-top','message-goal'].includes(id)){
    if(!cmd||cmd.startsWith('!'))return;
    total++;
    if(id==='message-goal')return;
    if(id==='chat-summary')names.add(user);
    const icons=raw.match(/\[emote:\d+:[^\]]+\]|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*/gu)||[];
    emoji+=icons.length;
    if(id==='emote-top')icons.forEach(add);
   }else if(admin){
    if((id==='dice'&&cmd==='!roll')||(id==='coin'&&cmd==='!flip')){
      value=String(choose(m.id,id==='dice'?cfg.sides:2));version++;
    }
    if(id==='best-of'){
      if(cmd==='!bo undo')game.pop();
      if(/^!bo [12]$/.test(cmd)&&[1,2].every(n=>game.filter(v=>v===n).length<wins))game.push(Number(cmd.at(-1)));
    }
    if((id==='bingo'&&/^!bingo [1-9]$/.test(cmd))||(id==='checklist'&&/^!task [1-8]$/.test(cmd))){
      const n=Number(cmd.at(-1))-1;
      if(n<items.length){if(marks.has(n))marks.delete(n);else marks.add(n)}
    }
    if(id==='rounds'){
      advance(now);
      if(cmd==='!round start'&&remaining&&!active){until=now+remaining;active=true}
      if(cmd==='!round pause')active=false;
      if(cmd==='!round next'){
       if(round>=rounds){active=false;remaining=0}
       else{round++;remaining=seconds*1000;until=now+remaining}
      }
    }
   }
 }
 function read(now:number){
   advance(now);
   if(dirty){sorted=[...freq].sort((a,b)=>b[1]-a[1]).slice(0,id==='word-cloud'?18:cfg.limit);dirty=false}
   const bingo=id==='bingo'&&[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(line=>line.every(i=>marks.has(i)));
   return {bingo,marks:new Set(marks),score:[1,2].map(n=>game.filter(v=>v===n).length),total,emoji,value:id==='first-chat'&&now>=until?'':value,detail,version,active,count:names.size,players:id==='viewer-queue'?[...names].slice(0,cfg.limit):[],sorted,credits,round,remaining};
 }
 return {cfg,input,read}
}
