import type {WidgetDef, WidgetField} from './widgets';
import {words,field,base} from './extras';

export const labels={
 viewer:words('İzleyici mesajlarını dene|Simulate viewer messages|Zuschauer testen|Simular mensajes|Simuler des messages|Simular mensagens|Тест сообщений зрителей'),
 invalid:words('Virgülle ayrılmış farklı seçenekler gir|Enter distinct comma-separated choices|Unterschiedliche Optionen mit Komma trennen|Separa opciones distintas con comas|Sépare les choix distincts par des virgules|Separe opções distintas por vírgulas|Введите разные варианты через запятую'),
 length:words('En fazla 40 karakter|Up to 40 characters|Maximal 40 Zeichen|Máximo 40 caracteres|40 caractères maximum|Até 40 caracteres|До 40 символов'),
 minutes:words('1–5999 arasında tam dakika gir|Enter 1–5999 whole minutes|1–5999 ganze Minuten eingeben|Escribe 1–5999 minutos enteros|Saisis 1 à 5999 minutes entières|Informe 1–5999 minutos inteiros|Введите от 1 до 5999 целых минут'),
 idle:words('Başlamadan önce OBS’de gizle|Hide in OBS until started|Bis zum Start in OBS ausblenden|Ocultar en OBS hasta iniciar|Masquer dans OBS avant le début|Ocultar no OBS até iniciar|Скрыть в OBS до старта'),
 ready:words('Başlamaya hazır|Ready|Bereit|Listo|Prêt|Pronto|Готово'),

 game:words('Oyun|Gaming|Spiele|Juegos|Jeux|Jogos|Игры'),
 search:words('Widget ara|Search widgets|Widgets suchen|Buscar widgets|Rechercher un widget|Buscar widgets|Поиск виджетов'),
 empty:words('Sonuç bulunamadı|No results|Keine Treffer|Sin resultados|Aucun résultat|Sem resultados|Ничего не найдено'),
 question:words('Sırada ne var?|What’s next?|Was kommt jetzt?|¿Qué sigue?|On fait quoi ?|O que vem agora?|Что дальше?'),
 options:words('Satranç, Sohbet, IRL|Chess, Chat, IRL|Schach, Chat, IRL|Ajedrez, Charla, IRL|Échecs, Discussion, IRL|Xadrez, Conversa, IRL|Шахматы, Чат, IRL'),
 teams:words('Mavi, Kırmızı|Blue, Red|Blau, Rot|Azul, Rojo|Bleu, Rouge|Azul, Vermelho|Синие, Красные'),
 votes:words('oy|votes|Stimmen|votos|votes|votos|голосов'),
 closed:words('Bitti|Closed|Beendet|Fin|Terminé|Encerrado|Завершено'),
 minute:words('mesaj/dk|msg/min|Nachr./Min.|mens./min|msg/min|msg/min|сообщ./мин'),
 start:words('Başlat|Start|Start|Iniciar|Démarrer|Iniciar|Старт'),
 stop:words('Durdur|Stop|Stopp|Parar|Arrêter|Parar|Стоп'),
 reset:words('Sıfırla|Reset|Zurücksetzen|Reiniciar|Réinitialiser|Reiniciar|Сброс'),
 spin:words('Çevir|Spin|Drehen|Girar|Tourner|Girar|Крутить'),
 sample:words('Örnek|Demo|Demo|Demo|Démo|Demo|Пример'),
 waiting:words('Mesaj bekleniyor|Waiting for chat|Warte auf Chat|Esperando mensajes|En attente du chat|Aguardando chat|Ждём сообщений'),
 guide:words('Yayıncı ve moderatör komutları|Streamer and moderator commands|Streamer- und Mod-Befehle|Comandos de moderación|Commandes de modération|Comandos da moderação|Команды стримера и модераторов'),
 help:words('Düğmeler önizleme içindir. OBS kaynağı açıkken komutları Kick sohbetine yaz. Her kaynak kendi oturumunu tutar. Yenilemek sıfırlar.|Buttons test the preview. Type commands in Kick while OBS is active. Each source resets on reload.|Tasten testen die Vorschau. Befehle im Kick-Chat bei aktiver OBS-Quelle eingeben. Neuladen setzt zurück.|Botones de prueba. Usa comandos en Kick con OBS activo. Recargar reinicia la sesión.|Boutons de test. Utilise les commandes dans Kick avec OBS actif. Recharger réinitialise la session.|Botões de teste. Use comandos no Kick com OBS ativo. Recarregar reinicia a sessão.|Кнопки для теста. Команды вводите в Kick при активном OBS. Обновление сбрасывает сеанс.'),
 need:words('OBS için Kick kanalını gir|Enter a Kick channel for OBS|Kick-Kanal für OBS eingeben|Escribe tu canal de Kick|Indique ta chaîne Kick|Digite o canal Kick|Введите канал Kick'),
};
const channel=field('channel','Kick kanalı|Kick channel|Kick-Kanal|Canal de Kick|Chaîne Kick|Canal Kick|Канал Kick');
const teams=field('items','Takımlar (virgülle ayır)|Teams (comma separated)|Teams (mit Komma)|Equipos (con coma)|Équipes (virgules)|Times (vírgulas)|Команды через запятую');
const options=field('items','Seçenekler (virgülle ayır)|Options (comma separated)|Optionen (mit Komma)|Opciones (con coma)|Choix (virgules)|Opções (vírgulas)|Варианты через запятую');
const title=field('title','Başlık|Title|Titel|Título|Titre|Título|Название');
const choose=(name:string,label:string,values:string[],v:string)=>field(name,label,v,values.map(x=>[x]));
const seconds='Süre (sn)|Duration (s)|Dauer (s)|Duración (s)|Durée (s)|Duração (s)|Время (с)';
const size=choose('scale','Boyut (%)|Size (%)|Größe (%)|Tamaño (%)|Taille (%)|Tamanho (%)|Размер (%)',['75','100','125','150'],'100');
const hide:WidgetField={name:'idle',type:'select',defaultValue:'show',label:labels.idle,options:[
 {value:'show',label:words('Hayır|No|Nein|No|Non|Não|Нет')},
 {value:'hide',label:words('Evet|Yes|Ja|Sí|Oui|Sim|Да')}
]};
const commands:Record<string,string[]>={
 'chat-poll':['!poll start','!poll stop','!poll reset'],
 'chat-battle':['!battle start','!battle stop','!battle reset'],
 'chat-leaders':['!top reset'],'hype-meter':['!hype reset'],'emote-combo':['!combo reset'],
 'spin-wheel':['!spin','!spin reset'],
 'win-loss':['!win','!loss','!win -1','!loss -1','!wl reset'],
 'death-counter':['!death','!death -1','!death reset'],
 scoreboard:['!score 2 1','!score +1','!score +2','!score reset'],
 'marathon-timer':['!timer start','!timer pause','!timer +5','!timer -5','!timer reset']
};
export const actions=(id:string)=>commands[id]||[];
const define=(id:string,group:string,name:string,desc:string,fields:WidgetField[]=[]):WidgetDef=>({
 id,category:group,name:words(name),description:words(desc),fields:[channel,...fields,...(['chat-poll','chat-battle','spin-wheel'].includes(id)?[hide]:[]),...base,size]
});
export const interactive=[
 define('chat-poll','Chat','Canlı Anket|Chat Poll|Chat-Umfrage|Encuesta|Sondage|Enquete|Опрос',
 '2–5 seçenek. Sohbete seçenek numarasını yaz, kişi başı son oy sayılır.|2–5 choices. Type the number in chat. Last vote counts.|2–5 Optionen. Zahl im Chat, letzte Stimme zählt.|2–5 opciones. Vota con el número. Cuenta el último voto.|2–5 choix. Vote par numéro, dernier vote retenu.|2–5 opções. Vote pelo número. Vale o último voto.|2–5 вариантов. Напишите номер. Учитывается последний голос.',[title,options,choose('duration',seconds,['30','60','120','300'],'60')]),
 define('spin-wheel','Tools','Karar Çarkı|Spin Wheel|Glücksrad|Ruleta|Roue|Roleta|Колесо',
 '2–10 seçenek arasından !spin ile seçim yap.|Choose from 2–10 options with !spin.|Mit !spin aus 2–10 Optionen wählen.|Elige entre 2–10 opciones con !spin.|Tire au sort parmi 2–10 choix avec !spin.|Use !spin com 2–10 opções.|Выбор из 2–10 вариантов через !spin.',[options]),
 define('chat-leaders','Chat','Sohbet Liderleri|Chat Leaderboard|Chat-Rangliste|Ranking del chat|Classement du chat|Ranking do chat|Топ чата',
 'Bu oturumda en çok mesaj yazanları göster.|Rank chatters by messages this session.|Aktivste Nutzer dieser Sitzung.|Los más activos de la sesión.|Les plus actifs de la session.|Mais ativos da sessão.|Самые активные за сеанс.',[choose('rows','İlk|Top|Top|Top|Top|Top|Топ',['3','5','10'],'5')]),
 define('emote-combo','Chat','Emote Kombosu|Emote Combo|Emote-Kombo|Combo de emotes|Combo d’emotes|Combo de emotes|Комбо эмоций',
 'Aynı emojiyi kullanan farklı izleyicilerin serisi.|Unique viewers using the same emote in a streak.|Verschiedene Zuschauer mit gleichem Emote.|Usuarios distintos con el mismo emote.|Spectateurs distincts avec la même emote.|Pessoas diferentes com o mesmo emote.|Разные зрители с одинаковой эмоцией.',[choose('duration',seconds,['3','5','10','15'],'5'),choose('min','En az kişi|Min. viewers|Min. Nutzer|Mínimo|Minimum|Mínimo|Минимум',['2','3','5','10'],'2')]),
 define('hype-meter','Chat','Sohbet Nabzı|Hype Meter|Chat-Puls|Ritmo del chat|Rythme du chat|Ritmo do chat|Пульс чата',
 'Son 60 saniyedeki mesajlarla dolan gösterge.|A live meter of messages in the last 60 seconds.|Nachrichten der letzten 60 Sekunden.|Mensajes de los últimos 60 segundos.|Messages des 60 dernières secondes.|Mensagens dos últimos 60 segundos.|Сообщения за 60 секунд.',[choose('goal',labels.minute.tr+'|Messages/min|Nachrichten/min|Mensajes/min|Messages/min|Mensagens/min|Сообщений/мин',['10','30','60','120','300','1000'],'60')]),
 define('chat-battle','Chat','Takım Kapışması|Chat Battle|Chat-Duell|Duelo de chat|Duel du chat|Duelo do chat|Битва чата',
 'Takımını !1 veya !2 ile seç. Kişi başı tek oy.|Join a team with !1 or !2. One vote each.|Team mit !1 oder !2 wählen. Eine Stimme.|Elige con !1 o !2. Un voto.|Choisis !1 ou !2. Un vote.|Escolha !1 ou !2. Um voto.|Выбор через !1 или !2. Один голос.',[teams,choose('duration',seconds,['30','60','120','300'],'60')]),
 define('win-loss','Gaming','Galibiyet & Mağlubiyet|Win / Loss|Siege & Niederlagen|Victorias y derrotas|Victoires et défaites|Vitórias e derrotas|Победы и поражения',
 'Maç sonuçlarını ve kazanma oranını takip et.|Match results and win rate.|Ergebnisse und Siegquote.|Resultados y tasa de victorias.|Résultats et taux de victoire.|Resultados e taxa de vitória.|Результаты и процент побед.',[title]),
 define('scoreboard','Gaming','Skor Tabelası|Scoreboard|Spielstand|Marcador|Tableau des scores|Placar|Табло',
 'İki takımın skorunu sohbetten güncelle.|Update both scores from chat.|Spielstand im Chat ändern.|Actualiza el marcador en el chat.|Change le score depuis le chat.|Altere o placar pelo chat.|Меняйте счёт через чат.',[teams]),
 define('death-counter','Gaming','Ölüm Sayacı|Death Counter|Todeszähler|Contador de muertes|Compteur de morts|Contador de mortes|Счётчик смертей',
 'Her !death komutuyla bir artır.|Add one with each !death command.|Mit !death hochzählen.|Suma uno con !death.|Ajoute un point avec !death.|Some um com !death.|Добавляйте по одному через !death.',[title]),
 define('marathon-timer','Tools','Maraton Sayacı|Marathon Timer|Marathon-Timer|Maratón|Chrono marathon|Maratona|Марафон',
 'Sohbet komutlarıyla süreyi dakika olarak değiştir.|Add or subtract minutes via chat.|Minuten im Chat ändern.|Ajusta los minutos por chat.|Ajuste les minutes par chat.|Ajuste os minutos pelo chat.|Меняйте минуты через чат.',[title,field('minutes','Dakika|Minutes|Minuten|Minutos|Minutes|Minutos|Минуты','60')])
];
export const findInteractive=(id:string)=>interactive.find(w=>w.id===id);

export function settingsError(id:string,p:Record<string,string>,lang:string){
 if(id==='marathon-timer'&&p.minutes!==undefined&&(!/^\d+$/.test(p.minutes)||Number(p.minutes)<1||Number(p.minutes)>5999))return labels.minutes[lang];
 if(!p.items?.trim())return '';
 const list=p.items.split(/[,،\n]/).map(s=>s.trim().toLowerCase());
 const max=id==='spin-wheel'?10:id==='chat-poll'?5:2;
 if(list.some(x=>x.length>40))return labels.length[lang];
 if(list.length<2||list.length>max||list.includes('')||new Set(list).size!==list.length)
   return labels.invalid[lang]+' ('+(max===2?'2':'2–'+max)+')';
 return '';
}
