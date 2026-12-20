import type { WidgetDef, WidgetField } from './widgets';

function labels(line: string): Record<string,string> {
  const values = line.split('|');
  return Object.fromEntries(['tr','en','de','es','fr','pt','ru'].map((lang,i)=>[lang,values[i] || values[1]]));
}

export const metrics = {
  viewers: labels('Anlık izleyici|Live viewers|Zuschauer|Espectadores|Spectateurs|Espectadores|Зрители'),
  uptime: labels('Yayın süresi|Uptime|Sendedauer|Duración|Durée|Duração|Время эфира'),
  subs: labels('Aktif abone|Active subs|Aktive Abos|Suscriptores|Abonnés|Inscritos|Подписки'),
  peak: labels('Zirve|Peak|Spitze|Máximo|Pic|Pico|Пик'),
  average: labels('Ortalama|Average|Durchschnitt|Promedio|Moyenne|Média|Среднее'),
};
export const panels: Record<string, (keyof typeof metrics)[]> = {
  'live-viewers':['viewers'],
  'stream-uptime':['uptime'],
  'stream-statistics':['viewers','uptime','subs'],
  'viewer-statistics':['peak','average','viewers'],
};
export function isStats(id:string) { return Object.prototype.hasOwnProperty.call(panels,id); }

const fields:WidgetField[]=[
  {name:'channel',type:'text',defaultValue:'elraenn',label:labels('Kick kanalı|Kick channel|Kick-Kanal|Canal Kick|Chaîne Kick|Canal Kick|Канал Kick')},
  {name:'skin',type:'select',defaultValue:'dark',label:labels('Tema|Theme|Design|Tema|Thème|Tema|Тема'),options:[
    {value:'dark',label:labels('Koyu|Dark|Dunkel|Oscuro|Sombre|Escuro|Тёмная')},
    {value:'light',label:labels('Açık|Light|Hell|Claro|Clair|Claro|Светлая')},
    {value:'clear',label:labels('Şeffaf|Transparent|Transparent|Transparente|Transparent|Transparente|Прозрачная')},
  ]},
  {name:'accent',type:'color',defaultValue:'#53fc18',label:labels('Vurgu rengi|Accent color|Akzentfarbe|Color|Couleur|Cor|Цвет')},
];
const names:Record<string,Record<string,string>>={
  'live-viewers':metrics.viewers,
  'stream-uptime':metrics.uptime,
  'stream-statistics':labels('Yayın istatistikleri|Stream statistics|Stream-Statistik|Estadísticas del directo|Statistiques du direct|Estatísticas da live|Статистика эфира'),
  'viewer-statistics':labels('İzleyici istatistikleri|Viewer statistics|Zuschauerstatistik|Estadísticas de audiencia|Statistiques d’audience|Estatísticas de público|Статистика зрителей'),
};
export const statsWidgets:WidgetDef[]=Object.entries(panels).map(([id,keys])=>({
  id, name:names[id],category:'STATS',fields,
  description:Object.fromEntries(Object.keys(metrics.viewers).map(lang=>[lang,
    keys.length>1 ? keys.map(k=>metrics[k][lang]).join(' · ') :
    id==='stream-uptime' ? labels('Kick yayın başlangıcından itibaren geçen süre.|Time since your Kick stream started.|Zeit seit Sendebeginn.|Tiempo desde el inicio.|Temps depuis le début du direct.|Tempo desde o início.|Время с начала эфира.')[lang] :
    labels('Kick izleyici sayısı 30 saniyede bir güncellenir.|Kick viewer count updated every 30 seconds.|Zuschauerzahl alle 30 Sekunden.|Audiencia cada 30 segundos.|Audience toutes les 30 secondes.|Público a cada 30 segundos.|Число зрителей каждые 30 секунд.')[lang]
  ])),
}));
