import {studio} from './studio';
import {interactive} from './interactive';
import {extras,liveWidgets} from './extras';
import { statsWidgets } from './streamStats';
import { subGoalWidget } from "./widgets_config/subGoal";
import { subCounterWidget } from "./widgets_config/subCounter";
import { goalBarWidget } from "./widgets_config/goalBar";
export interface WidgetFieldOption {
  label: Record<string, string>;
  value: string;
}

export interface WidgetField {
  name: string;
  label: Record<string, string>;
  type: 'text' | 'select' | 'color';
  defaultValue: string;
  options?: WidgetFieldOption[];
}

export interface WidgetDef {
  id: string;
  name: Record<string, string>;
  description: Record<string, string>;
  category: string;
  fields: WidgetField[];
}

export const WIDGETS_LIST: WidgetDef[] = [
  {
    id: "irl-hud",
    name: {
      tr: "IRL Canlı Yayın HUD",
      en: "IRL Stream HUD",
      de: "IRL-Stream-HUD",
      es: "HUD de Transmisión IRL",
      fr: "HUD de Stream IRL",
      pt: "HUD de Stream IRL",
      ru: "IRL Стрим HUD"
    },
    description: {
      tr: "Canlı saat, IP tabanlı konum ve hava durumu. Kick chat komutlarıyla anlık yönetilebilir.",
      en: "Live clock, IP-based location and weather. Real-time controls via Kick chat.",
      de: "Live-Uhr, IP-basierter Standort und Wetter.",
      es: "Reloj en vivo, ubicación y clima basados en IP.",
      fr: "Horloge en direct, localisation par IP et météo.",
      pt: "Relógio ao vivo, localização por IP e clima.",
      ru: "Живые часы, погода и геолокация по IP."
    },
    category: "IRL",
    fields: [
      {
        name: "channel",
        label: { tr: "Kick Kanal Adı", en: "Kick Channel", de: "Kick-Kanal", es: "Canal Kick", fr: "Chaîne Kick", pt: "Canal Kick", ru: "Канал Kick" },
        type: "text",
        defaultValue: "itsfatih"
      },
      {
        name: "show_live",
        label: { tr: "Live Rozeti", en: "Live Badge", de: "Live-Badge", es: "Insignia en Vivo", fr: "Badge Live", pt: "Selo Ao Vivo", ru: "Live значок" },
        type: "select",
        defaultValue: "true",
        options: [
          { label: { tr: "Açık", en: "Enabled", de: "Aktiviert", es: "Activado", fr: "Activé", pt: "Ativado", ru: "Вкл" }, value: "true" },
          { label: { tr: "Kapalı", en: "Disabled", de: "Deaktiviert", es: "Desactivado", fr: "Désactivé", pt: "Desativado", ru: "Выкл" }, value: "false" }
        ]
      },
      {
        name: "show_clock",
        label: { tr: "Canlı Saat", en: "Live Clock", de: "Live-Uhr", es: "Reloj en Vivo", fr: "Horloge", pt: "Relógio", ru: "Часы" },
        type: "select",
        defaultValue: "true",
        options: [
          { label: { tr: "Açık", en: "Enabled", de: "Aktiviert", es: "Activado", fr: "Activé", pt: "Ativado", ru: "Вкл" }, value: "true" },
          { label: { tr: "Kapalı", en: "Disabled", de: "Deaktiviert", es: "Desactivado", fr: "Désactivé", pt: "Desativado", ru: "Выкл" }, value: "false" }
        ]
      },
      {
        name: "show_location",
        label: { tr: "Konum (Şehir)", en: "Location", de: "Standort", es: "Ubicación", fr: "Emplacement", pt: "Localização", ru: "Локация" },
        type: "select",
        defaultValue: "true",
        options: [
          { label: { tr: "Açık", en: "Enabled", de: "Aktiviert", es: "Activado", fr: "Activé", pt: "Ativado", ru: "Вкл" }, value: "true" },
          { label: { tr: "Kapalı", en: "Disabled", de: "Deaktiviert", es: "Desactivado", fr: "Désactivé", pt: "Desativado", ru: "Выкл" }, value: "false" }
        ]
      },
      {
        name: "show_weather",
        label: { tr: "Hava Durumu", en: "Weather", de: "Wetter", es: "Clima", fr: "Météo", pt: "Clima", ru: "Погода" },
        type: "select",
        defaultValue: "true",
        options: [
          { label: { tr: "Açık", en: "Enabled", de: "Aktiviert", es: "Activado", fr: "Activé", pt: "Ativado", ru: "Вкл" }, value: "true" },
          { label: { tr: "Kapalı", en: "Disabled", de: "Deaktiviert", es: "Desactivado", fr: "Désactivé", pt: "Desativado", ru: "Выкл" }, value: "false" }
        ]
      },
      {
        name: "theme",
        label: { tr: "Tasarım Teması", en: "Theme Style", de: "Design-Stil", es: "Estilo de Tema", fr: "Style de Thème", pt: "Estilo", ru: "Тема" },
        type: "select",
        defaultValue: "capsule",
        options: [
          { label: { tr: "Çerçeveli Kapsül", en: "Bordered Capsule", de: "Kapsel", es: "Cápsula", fr: "Capsule", pt: "Cápsula", ru: "Капсула" }, value: "capsule" },
          { label: { tr: "Minimal", en: "Minimal", de: "Minimal", es: "Minimalista", fr: "Minimaliste", pt: "Minimalista", ru: "Минимал" }, value: "minimal" }
        ]
      }
    ]
  },
  {
    id: "mini-map",
    name: {
      tr: "Mini Harita",
      en: "Mini Map",
      de: "Minikarte",
      es: "Mini Mapa",
      fr: "Mini Carte",
      pt: "Mini Mapa",
      ru: "Мини-карта"
    },
    description: {
      tr: "Canlı GPS takip radarı ve mini harita. Yayında anlık konumunuzu ve hızınızı şık bir harita üzerinde gösterir.",
      en: "Live GPS tracking radar and mini map. Shows current location and speed.",
      de: "Live-GPS-Tracking-Radar und Minikarte.",
      es: "Radar y mini mapa GPS en vivo.",
      fr: "Radar GPS et mini-carte en direct.",
      pt: "Radar de rastreamento GPS e mini mapa ao vivo.",
      ru: "GPS радар и мини-карта в реальном времени."
    },
    category: "IRL",
    fields: [
      {
        name: "theme",
        label: { tr: "Harita Teması", en: "Map Theme", de: "Kartenthema", es: "Tema del Mapa", fr: "Thème de Carte", pt: "Tema do Mapa", ru: "Тема карты" },
        type: "select",
        defaultValue: "dark",
        options: [
          { label: { tr: "Karanlık Mod", en: "Dark Mode", de: "Dunkel", es: "Oscuro", fr: "Sombre", pt: "Escuro", ru: "Темная" }, value: "dark" },
          { label: { tr: "Aydınlık Mod", en: "Light Mode", de: "Hell", es: "Claro", fr: "Clair", pt: "Claro", ru: "Светлая" }, value: "light" }
        ]
      },
      {
        name: "zoom",
        label: { tr: "Harita Yakınlaştırma (12 - 18)", en: "Zoom Level (12 - 18)", de: "Zoom", es: "Zoom", fr: "Zoom", pt: "Zoom", ru: "Зум" },
        type: "text",
        defaultValue: "15"
      },
      {
        name: "show_speed",
        label: { tr: "Hız Göstergesi (km/h)", en: "Speed Indicator", de: "Geschwindigkeit", es: "Velocímetro", fr: "Vitesse", pt: "Velocidade", ru: "Скорость" },
        type: "select",
        defaultValue: "true",
        options: [
          { label: { tr: "Açık", en: "Enabled", de: "Aktiviert", es: "Activado", fr: "Activé", pt: "Ativado", ru: "Вкл" }, value: "true" },
          { label: { tr: "Kapalı", en: "Disabled", de: "Deaktiviert", es: "Desactivado", fr: "Désactivé", pt: "Desativado", ru: "Выкл" }, value: "false" }
        ]
      }
    ]
  },
  {
    id: "follower-goal",
    name: {
      tr: "Takipçi Hedefi",
      en: "Follower Goal",
      de: "Follower-Ziel",
      es: "Meta de Seguidores",
      fr: "Objectif Follower",
      pt: "Meta de Seguidores",
      ru: "Цель фолловеров"
    },
    description: {
      tr: "Kick takipçi sayısını otomatik çeken ve yeni takip geldikçe canlı ilerleyen çubuk.",
      en: "Automatically tracks Kick follower count with dynamic animated progress.",
      de: "Verfolgt automatisch die Kick-Follower-Zahl.",
      es: "Rastrea seguidores de Kick automáticamente.",
      fr: "Suit automatiquement les followers Kick.",
      pt: "Acompanha seguidores da Kick automaticamente.",
      ru: "Автоматический трекер фолловеров Kick."
    },
    category: "ENGAGE",
    fields: [
      {
        name: "channel",
        label: { tr: "Kick Kanal Adı", en: "Kick Channel", de: "Kick-Kanal", es: "Canal Kick", fr: "Chaîne Kick", pt: "Canal Kick", ru: "Канал Kick" },
        type: "text",
        defaultValue: "itsfatih"
      },
      {
        name: "target",
        label: { tr: "Hedef Sayısı", en: "Target Goal", de: "Zielanzahl", es: "Objetivo", fr: "Cible", pt: "Meta", ru: "Цель" },
        type: "text",
        defaultValue: "1000"
      },
      {
        name: "title",
        label: { tr: "Başlık Metni", en: "Title Text", de: "Titel", es: "Título", fr: "Titre", pt: "Título", ru: "Заголовок" },
        type: "text",
        defaultValue: "TAKİPÇİ HEDEFİ"
      },
      {
        name: "bar_color",
        label: { tr: "Bar Rengi", en: "Bar Color", de: "Balkenfarbe", es: "Color de Barra", fr: "Couleur de Barre", pt: "Cor da Barra", ru: "Цвет полосы" },
        type: "color",
        defaultValue: "#00e701"
      }
    ]
  },
  {
    id:'pinned-message',category:'CHAT',
    name:{tr:'Sabitlenen mesaj',en:'Pinned message',de:'Angeheftete Nachricht',es:'Mensaje fijado',fr:'Message épinglé',pt:'Mensagem fixada',ru:'Закреплённое сообщение'},
    description:{tr:'Kick’te sabitlenen mesajı kaldırılana kadar göster. Yeni sabitlemelerde kısa bir ses çal.',en:'Show the current Kick pin until removed, with an optional chime for new pins.'},
    fields:[
      {name:'channel',type:'text',defaultValue:'elraenn',label:{tr:'Kick kanalı',en:'Kick channel'}},
      {name:'volume',type:'select',defaultValue:'25',label:{tr:'Bildirim sesi',en:'Chime volume'},options:[
        {value:'0',label:{tr:'Kapalı',en:'Off'}},...['10','25','50','75','100'].map(value=>({value,label:{tr:'%'+value,en:value+'%'}}))
      ]},
      {name:'size',type:'text',defaultValue:'20',label:{tr:'Yazı boyutu (px)',en:'Font size (px)'}},
      {name:'accent',type:'color',defaultValue:'#53fc18',label:{tr:'Vurgu rengi',en:'Accent color'}}
    ]
  },
  {
    id: "chat-overlay",
    name: {
      tr: "Canlı Sohbet Kutusu",
      en: "Chat Overlay",
      de: "Chat-Overlay",
      es: "Superposición de Chat",
      fr: "Overlay de Chat",
      pt: "Overlay de Chat",
      ru: "Чат Оверлей"
    },
    description: {
      tr: "Kick canlı sohbet mesajlarını şeffaf ve animasyonlu olarak yayına yansıtır.",
      en: "Displays live Kick chat messages with transparent custom styling.",
      de: "Zeigt Kick-Live-Chat-Nachrichten mit modernem Design an.",
      es: "Muestra el chat de Kick en vivo con estilos personalizados.",
      fr: "Affiche les messages du chat Kick en direct.",
      pt: "Exibe mensagens do chat da Kick ao vivo.",
      ru: "Отображает сообщения чата Kick с анимацией."
    },
    category: "CHAT",
    fields: [
      {
        name: "channel",
        label: { tr: "Kick Kanal Adı", en: "Kick Channel", de: "Kick-Kanal", es: "Canal Kick", fr: "Chaîne Kick", pt: "Canal Kick", ru: "Канал Kick" },
        type: "text",
        defaultValue: "itsfatih"
      },
      {
        name: "theme",
        label: { tr: "Tasarım Teması", en: "Theme Style", de: "Design-Stil", es: "Estilo", fr: "Thème", pt: "Tema", ru: "Тема" },
        type: "select",
        defaultValue: "dark",
        options: [
          { label: { tr: "Karanlık Kapsül", en: "Dark Capsule", de: "Dunkel", es: "Cápsula Oscura", fr: "Sombre", pt: "Escuro", ru: "Темная" }, value: "dark" },
          { label: { tr: "Aydınlık Kapsül", en: "Light Capsule", de: "Hell", es: "Cápsula Clara", fr: "Clair", pt: "Claro", ru: "Светлая" }, value: "light" },
          {"value":"neon","label":{"tr":"Neon Mint","en":"Neon Mint"}},
          {"value":"aurora","label":{"tr":"Aurora","en":"Aurora"}},
          {"value":"sunset","label":{"tr":"Gün Batımı","en":"Sunset","de":"Sonnenuntergang","es":"Atardecer","fr":"Crépuscule","pt":"Pôr do sol","ru":"Закат"}},
          {"value":"arcade","label":{"tr":"Retro Arcade","en":"Retro Arcade"}},
          {"value":"glass","label":{"tr":"Buzlu Cam","en":"Frosted Glass","de":"Milchglas","es":"Cristal mate","fr":"Verre dépoli","pt":"Vidro fosco","ru":"Матовое стекло"}},
          {"value":"minimal","label":{"tr":"Minimal · Şeffaf","en":"Minimal · Transparent","de":"Minimal · Transparent","es":"Minimal · Transparente","fr":"Minimal · Transparent","pt":"Minimal · Transparente","ru":"Минимализм"}}
        ]
      },
      {"name":"enter","label":{"tr":"Giriş animasyonu","en":"Entry animation","de":"Einblenden","es":"Entrada","fr":"Entrée","pt":"Entrada","ru":"Появление"},"type":"select","defaultValue":"fade",
        "options":[
          {"value":"fade","label":{"tr":"Solma","en":"Fade","de":"Überblenden","es":"Fundido","fr":"Fondu","pt":"Desvanecer","ru":"Затухание"}},
          {"value":"left","label":{"tr":"Sol","en":"Left","de":"Links","es":"Izquierda","fr":"Gauche","pt":"Esquerda","ru":"Слева"}},
          {"value":"right","label":{"tr":"Sağ","en":"Right","de":"Rechts","es":"Derecha","fr":"Droite","pt":"Direita","ru":"Справа"}},
          {"value":"top","label":{"tr":"Üst","en":"Top","de":"Oben","es":"Arriba","fr":"Haut","pt":"Cima","ru":"Сверху"}},
          {"value":"bottom","label":{"tr":"Alt","en":"Bottom","de":"Unten","es":"Abajo","fr":"Bas","pt":"Baixo","ru":"Снизу"}},
          {"value":"zoom","label":{"tr":"Zoom","en":"Zoom"}},
          {"value":"none","label":{"tr":"Animasyonsuz","en":"None","de":"Keine","es":"Ninguna","fr":"Aucune","pt":"Nenhuma","ru":"Нет"}}]},
      {"name":"auto_hide","label":{"tr":"Mesajları otomatik gizle","en":"Auto-hide messages","de":"Automatisch ausblenden","es":"Ocultar automáticamente","fr":"Masquer automatiquement","pt":"Ocultar automaticamente","ru":"Автоскрытие"},"type":"select","defaultValue":"false",
        "options":[
          {"value":"false","label":{"tr":"Kapalı","en":"Off","de":"Aus","es":"No","fr":"Non","pt":"Não","ru":"Выкл"}},
          {"value":"true","label":{"tr":"Açık","en":"On","de":"Ein","es":"Sí","fr":"Oui","pt":"Sim","ru":"Вкл"}}]},
      {"name":"duration","label":{"tr":"Ekranda kalma süresi (sn)","en":"Visible time (seconds)","de":"Dauer (Sekunden)","es":"Duración (s)","fr":"Durée (s)","pt":"Duração (s)","ru":"Время (с)"},"type":"select","defaultValue":"15",
        "options":[
          {"value":"3","label":{"tr":"3 s","en":"3 s"}},
          {"value":"5","label":{"tr":"5 s","en":"5 s"}},
          {"value":"8","label":{"tr":"8 s","en":"8 s"}},
          {"value":"10","label":{"tr":"10 s","en":"10 s"}},
          {"value":"15","label":{"tr":"15 s","en":"15 s"}},
          {"value":"20","label":{"tr":"20 s","en":"20 s"}},
          {"value":"30","label":{"tr":"30 s","en":"30 s"}},
          {"value":"45","label":{"tr":"45 s","en":"45 s"}},
          {"value":"60","label":{"tr":"60 s","en":"60 s"}},
          {"value":"90","label":{"tr":"90 s","en":"90 s"}},
          {"value":"120","label":{"tr":"120 s","en":"120 s"}},
          {"value":"180","label":{"tr":"180 s","en":"180 s"}},
          {"value":"300","label":{"tr":"300 s","en":"300 s"}}]},
      {"name":"exit","label":{"tr":"Çıkış animasyonu","en":"Exit animation","de":"Ausblenden","es":"Salida","fr":"Sortie","pt":"Saída","ru":"Исчезновение"},"type":"select","defaultValue":"fade",
        "options":[
          {"value":"fade","label":{"tr":"Solma","en":"Fade","de":"Überblenden","es":"Fundido","fr":"Fondu","pt":"Desvanecer","ru":"Затухание"}},
          {"value":"left","label":{"tr":"Sol","en":"Left","de":"Links","es":"Izquierda","fr":"Gauche","pt":"Esquerda","ru":"Слева"}},
          {"value":"right","label":{"tr":"Sağ","en":"Right","de":"Rechts","es":"Derecha","fr":"Droite","pt":"Direita","ru":"Справа"}},
          {"value":"top","label":{"tr":"Üst","en":"Top","de":"Oben","es":"Arriba","fr":"Haut","pt":"Cima","ru":"Сверху"}},
          {"value":"bottom","label":{"tr":"Alt","en":"Bottom","de":"Unten","es":"Abajo","fr":"Bas","pt":"Baixo","ru":"Снизу"}},
          {"value":"zoom","label":{"tr":"Zoom","en":"Zoom"}},
          {"value":"none","label":{"tr":"Animasyonsuz","en":"None","de":"Keine","es":"Ninguna","fr":"Aucune","pt":"Nenhuma","ru":"Нет"}}]},
      {
        name: "font_size",
        label: { tr: "Yazı Boyutu (px)", en: "Font Size (px)", de: "Schriftgröße", es: "Tamaño de Fuente", fr: "Taille de Police", pt: "Tamanho da Fonte", ru: "Размер шрифта" },
        type: "text",
        defaultValue: "14"
      },
      {
        name: "show_badges",
        label: { tr: "Rozetleri Göster (Mod/Vip)", en: "Show Badges", de: "Badges anzeigen", es: "Mostrar Insignias", fr: "Afficher Badges", pt: "Mostrar Emblemas", ru: "Показывать значки" },
        type: "select",
        defaultValue: "true",
        options: [
          { label: { tr: "Açık", en: "Enabled", de: "Aktiviert", es: "Activado", fr: "Activé", pt: "Ativado", ru: "Вкл" }, value: "true" },
          { label: { tr: "Kapalı", en: "Disabled", de: "Deaktiviert", es: "Desactivado", fr: "Désactivé", pt: "Desativado", ru: "Выкл" }, value: "false" }
        ]
      }
    ]
  },
  ...interactive, ...studio, ...liveWidgets, ...extras,
  ...statsWidgets,
  subGoalWidget, subCounterWidget, goalBarWidget,
  {
    id: "qr-tip",
    name: {
      tr: "QR Bağış & Destek",
      en: "QR Tip & Donate",
      de: "QR-Spende",
      es: "Donación por QR",
      fr: "Donation QR",
      pt: "Doação via QR",
      ru: "QR Донат"
    },
    description: {
      tr: "BBN, ByNoGame veya Kripto bağış linkinizi dinamik QR kod olarak ekranda gösterir.",
      en: "Generate custom QR codes for your tipping or crypto links.",
      de: "Generieren Sie QR-Codes für Spendenlinks.",
      es: "Genera códigos QR para enlaces de donaciones.",
      fr: "Générez des QR codes pour vos liens de dons.",
      pt: "Gere códigos QR para seus links de doação.",
      ru: "Генератор QR-кодов для донатов."
    },
    category: "ENGAGE",
    fields: [
      {
        name: "url",
        label: { tr: "Bağış / Profil Linki", en: "Tip Link / URL", de: "Spenden-URL", es: "Enlace de Donación", fr: "Lien de Don", pt: "Link de Doação", ru: "Ссылка на донат" },
        type: "text",
        defaultValue: "https://streamwidget.live"
      },
      {
        name: "title",
        label: { tr: "Başlık Metni", en: "Title Text", de: "Titel", es: "Título", fr: "Titre", pt: "Título", ru: "Заголовок" },
        type: "text",
        defaultValue: "BAĞIŞ & DESTEK"
      },
      {
        name: "theme",
        label: { tr: "Tasarım Teması", en: "Theme Style", de: "Design", es: "Estilo", fr: "Thème", pt: "Tema", ru: "Тема" },
        type: "select",
        defaultValue: "dark",
        options: [
          { label: { tr: "Karanlık Kapsül", en: "Dark Capsule", de: "Dunkel", es: "Cápsula Oscura", fr: "Sombre", pt: "Escuro", ru: "Темная" }, value: "dark" },
          { label: { tr: "Aydınlık Kapsül", en: "Light Capsule", de: "Hell", es: "Cápsula Clara", fr: "Clair", pt: "Claro", ru: "Светлая" }, value: "light" }
        ]
      }
    ]
  }
];


for (const widget of WIDGETS_LIST) {
  if (['sub-counter','sub-goal','follower-goal'].includes(widget.id)) {
    widget.fields.push({ name:'current', type:'text', defaultValue:'',
      label:{tr:'Elle sayı gir (otomatik için boş bırak)',en:'Manual count (empty for automatic)'} });
  }
}
