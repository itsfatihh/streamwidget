import type {WidgetDef, WidgetField} from './widgets';

export const words=(s:string):Record<string,string>=>{
  const parts=s.split('|');
  return Object.fromEntries('tr en de es fr pt ru'.split(' ').map((l,i)=>[l,parts[i]||parts[1]||parts[0]]));
};
export const field=(name:string,label:string,defaultValue='',choices?:string[][]):WidgetField=>({
  name,label:words(label),defaultValue,type:choices?'select':name==='accent'?'color':'text',
  options:choices?.map(([value,title])=>({value,label:words(title||value)}))
});
const title=field('title','Başlık|Title|Titel|Título|Titre|Título|Название');
export const base=[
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

export const gpsWidgets=['speedometer','distance-tracker'];
export const usesGps=(id:string)=>id==='mini-map'||gpsWidgets.includes(id);
export const sampleNews=words('Yayına hoş geldin!|Welcome to the stream!|Willkommen im Stream!|¡Bienvenidos al directo!|Bienvenue sur le live !|Boas-vindas à live!|Добро пожаловать на стрим!');
export const gpsHelp=words('QR kodu telefonunda aç ve GPS takibini başlat. Konumun sunucuya gönderilir. Bağlantıyı gizli tut. Mesafe her başlatmada sıfırlanır.|Scan on your phone and start GPS. Location is sent to the server. Keep the link private. Distance resets on each start.|QR-Code scannen und GPS starten. Standort wird gesendet. Link geheim halten. Strecke zählt ab Start.|Escanea e inicia GPS. Se envía tu ubicación. Enlace privado. Distancia desde el inicio.|Scanne et démarre le GPS. Position transmise au serveur. Lien privé. Distance depuis le départ.|Leia o QR e inicie o GPS. Localização enviada ao servidor. Link privado. Distância desde o início.|Отсканируйте код и включите GPS. Координаты передаются серверу. Ссылка личная. Расстояние от старта.');
const unit=(a:string,b:string)=>field('unit','Birim|Unit|Einheit|Unidad|Unité|Unidade|Единица',a,[[a],[b]]);
const pace=field('pace','Hız|Speed|Tempo|Velocidad|Vitesse|Velocidade|Скорость','1',[['0.6','0.6×'],['1','1×'],['1.6','1.6×']]);
export const liveWidgets:WidgetDef[]=[
 {...make('emote-rain','Emote Yağmuru|Emote Rain|Emote-Regen|Lluvia de emotes|Pluie d’emotes|Chuva de emotes|Дождь эмоций',
 'Kick sohbetindeki emote ve emojiler ekrana yağsın.|Make Kick chat emotes and emoji rain down.|Emotes aus dem Kick-Chat regnen lassen.|Lluvia de emojis del chat de Kick.|Une pluie d’emotes du chat Kick.|Chuva de emojis do chat Kick.|Эмодзи из чата Kick падают сверху.',[]),category:'CHAT',fields:[
 field('channel','Kick kanalı|Kick channel|Kick-Kanal|Canal de Kick|Chaîne Kick|Canal Kick|Канал Kick'),pace,
 field('size','Boyut|Size|Größe|Tamaño|Taille|Tamanho|Размер','54',[['32','32 px'],['54','54 px'],['84','84 px']])]},
 {...make('speedometer','Hız Göstergesi|Speedometer|Tacho|Velocímetro|Compteur de vitesse|Velocímetro|Спидометр',
 'Telefon GPS’iyle anlık hızını göster.|Live speed from your phone GPS.|Live-Tempo per Handy-GPS.|Velocidad por GPS móvil.|Vitesse GPS du téléphone.|Velocidade pelo GPS do celular.|Скорость по GPS телефона.',[unit('km/h','mph')]),category:'IRL'},
 {...make('distance-tracker','Mesafe Takibi|Distance Tracker|Streckenzähler|Distancia|Distance parcourue|Distância percorrida|Пройденный путь',
 'GPS takibi başladığından beri gidilen mesafe.|Distance since GPS tracking started.|Strecke seit GPS-Start.|Distancia desde el inicio del GPS.|Distance depuis le début du suivi GPS.|Distância desde o início do GPS.|Расстояние с запуска GPS.',[unit('km','mi')]),category:'IRL'},
 make('news-ticker','Kayan Duyuru|News Ticker|Lauftext|Texto deslizante|Bandeau défilant|Texto rolante|Бегущая строка',
 'Duyurularını kayan bir şeritte göster.|Scroll announcements across your stream.|Ankündigungen als Lauftext.|Anuncios en movimiento.|Fais défiler tes annonces.|Avisos em movimento.|Показывайте объявления бегущей строкой.',[
 field('news','Duyurular ( / ile ayır)|Announcements (/)|Ankündigungen (/)|Avisos (/)|Annonces (/)|Avisos (/)|Объявления (/)'),pace,
 field('direction','Yön|Direction|Richtung|Dirección|Sens|Direção|Направление','left',[['left','←'],['right','→']])])
];
export const isLiveWidget=(id:string)=>liveWidgets.some(w=>w.id===id);
