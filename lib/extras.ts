import type {WidgetDef, WidgetField} from './widgets';

const words=(s:string):Record<string,string>=>{
  const parts=s.split('|');
  return Object.fromEntries('tr en de es fr pt ru'.split(' ').map((l,i)=>[l,parts[i]||parts[1]||parts[0]]));
};
const field=(name:string,label:string,defaultValue='',choices?:string[][]):WidgetField=>({
  name,label:words(label),defaultValue,type:choices?'select':name==='accent'?'color':'text',
  options:choices?.map(([value,title])=>({value,label:words(title||value)}))
});
const title=field('title','Başlık|Title|Titel|Título|Titre|Título|Название');
const base=[
  field('skin','Tema|Theme|Design|Tema|Thème|Tema|Тема','dark',[
    ['dark','Koyu|Dark|Dunkel|Oscuro|Sombre|Escuro|Тёмная'],
    ['light','Açık|Light|Hell|Claro|Clair|Claro|Светлая'],
    ['clear','Şeffaf|Transparent|Transparent|Transparente|Transparent|Transparente|Прозрачная']]),
  field('accent','Vurgu rengi|Accent|Akzent|Color|Couleur|Cor|Цвет','#53fc18')
];
export const zones=['Europe/Istanbul','Europe/Berlin','Europe/London','Europe/Paris','Europe/Madrid','Europe/Moscow','Europe/Lisbon','Europe/Rome','America/New_York','America/Chicago','America/Los_Angeles','America/Sao_Paulo','Asia/Dubai','Asia/Kolkata','Asia/Tokyo','Asia/Seoul','Australia/Sydney','UTC'];
export const socials=['Instagram','TikTok','YouTube','X','Kick','Discord'];
const make=(id:string,name:string,desc:string,fields:WidgetField[]):WidgetDef=>({
  id,name:words(name),description:words(desc),category:'TOOLS',fields:[...fields,...base]
});
export const extras=[
  make('countdown','Geri sayım|Countdown|Countdown|Cuenta atrás|Compte à rebours|Contagem regressiva|Обратный отсчёт',
    'Yayın öncesi veya mola için süre ve bitiş mesajı seç.|Set a starting or break timer with a custom end message.|Timer mit Schlussnachricht.|Temporizador con mensaje final.|Minuteur avec message final.|Temporizador com mensagem final.|Таймер с финальным сообщением.',
    [title,field('duration','Süre (dk:sn)|Duration (mm:ss)|Dauer (mm:ss)|Duración (mm:ss)|Durée (mm:ss)|Duração (mm:ss)|Время (мм:сс)','05:00'),field('finish','Bitiş mesajı|End message|Endtext|Mensaje final|Message final|Mensagem final|Сообщение в конце')]),
  make('stopwatch','Kronometre|Stopwatch|Stoppuhr|Cronómetro|Chronomètre|Cronômetro|Секундомер',
    'OBS Etkileşim penceresinde tıkla ve duraklat. R ile sıfırla.|Click in OBS Interact to pause or resume. R resets.|Klick zum Pausieren, R für Neustart.|Clic para pausar, R para reiniciar.|Clic pour la pause, R pour réinitialiser.|Clique para pausar, R para reiniciar.|Клик — пауза, R — сброс.',[title]),
  make('world-clock','Dünya saati|World clock|Weltuhr|Reloj mundial|Horloge mondiale|Relógio mundial|Мировое время',
    'Seçtiğin şehrin yerel saatini göster.|Show the local time in a selected city.|Ortszeit einer Stadt.|Hora local de una ciudad.|Heure locale d’une ville.|Hora local da cidade.|Местное время города.',
    [field('zone','Saat dilimi|Time zone|Zeitzone|Zona horaria|Fuseau horaire|Fuso horário|Часовой пояс',zones[0],zones.map(z=>[z,z.replaceAll('_',' ')])),title,field('format','Format','24',[['24','24 h'],['12','12 h']])]),
  make('social-rotation','Sosyal medya kartı|Social carousel|Social-Media-Karussell|Redes sociales|Réseaux sociaux|Redes sociais|Соцсети',
    'Hesaplarını sırayla göster. Kullanmadığın alanları boş bırak.|Rotate social handles. Leave unused accounts blank.|Zeige deine Profile im Wechsel.|Alterna tus perfiles.|Affiche tes profils en alternance.|Alterne os perfis.|Показывай аккаунты по очереди.',
    [...socials.map(x=>field(x.toLowerCase(),x)),field('interval','Geçiş süresi|Interval|Intervall|Intervalo|Intervalle|Intervalo|Интервал','5',[3,5,8,10,15,30].map(n=>[String(n),n+' s']))])
];
export const isExtra=(slug:string)=>extras.some(w=>w.id===slug);
