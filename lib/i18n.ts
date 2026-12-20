export type LangCode = 'en' | 'tr' | 'es' | 'de' | 'pt' | 'fr' | 'ru';

export interface LangOption {
  code: LangCode;
  label: string;
  flag: string;
}

export const LANGUAGES: LangOption[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', label: 'Português', flag: '🇵🇹' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
];

export const UI_TEXTS: Record<LangCode, Record<string, string>> = {
  en: {
    heroTitle: 'Level Up Your Live Streams',
    heroSubtitle: 'Modern, transparent and real-time live streaming widget overlays for OBS, Streamlabs and Kick.',
    customize: 'Customizer',
    settings: 'Settings',
    livePreview: 'Live Preview',
    obsUrl: 'OBS Browser Source URL',
    copyUrl: 'Copy Link',
    copied: 'Copied!',
    backToHome: 'Back to Widgets',
    themeLight: 'Light',
    themeDark: 'Dark',
  },
  tr: {
    heroTitle: 'Yayınlarınızı Üst Seviyeye Taşıyın',
    heroSubtitle: 'OBS, Streamlabs ve Kick için modern, şeffaf ve gerçek zamanlı canlı yayın widget katmanları.',
    customize: 'Özelleştirici',
    settings: 'Ayarlar',
    livePreview: 'Canlı Önizleme',
    obsUrl: 'OBS Tarayıcı Kaynağı Linki',
    copyUrl: 'Linki Kopyala',
    copied: 'Kopyalandı!',
    backToHome: 'Widget Listesine Dön',
    themeLight: 'Aydınlık',
    themeDark: 'Karanlık',
  },
  es: {
    heroTitle: 'Lleva tus transmisiones al siguiente nivel',
    heroSubtitle: 'Superposiciones de widgets modernas, transparentes y en tiempo real para OBS, Streamlabs y Kick.',
    customize: 'Personalizador',
    settings: 'Configuración',
    livePreview: 'Vista Previa en Vivo',
    obsUrl: 'URL de Fuente de Navegador OBS',
    copyUrl: 'Copiar Enlace',
    copied: '¡Copiado!',
    backToHome: 'Volver a Widgets',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
  },
  de: {
    heroTitle: 'Bringe deine Live-Streams auf das nächste Level',
    heroSubtitle: 'Moderne, transparente und Echtzeit-Streaming-Widget-Overlays für OBS, Streamlabs und Kick.',
    customize: 'Anpassen',
    settings: 'Einstellungen',
    livePreview: 'Live-Vorschau',
    obsUrl: 'OBS Browserquellen-URL',
    copyUrl: 'Link kopieren',
    copied: 'Kopiert!',
    backToHome: 'Zurück zu Widgets',
    themeLight: 'Hell',
    themeDark: 'Dunkel',
  },
  pt: {
    heroTitle: 'Eleve o nível das suas transmissões ao vivo',
    heroSubtitle: 'Widgets modernos, transparentes e em tempo real para OBS, Streamlabs e Kick.',
    customize: 'Personalizar',
    settings: 'Configurações',
    livePreview: 'Pré-visualização ao Vivo',
    obsUrl: 'URL da Fonte do Navegador OBS',
    copyUrl: 'Copiar Link',
    copied: 'Copiado!',
    backToHome: 'Voltar aos Widgets',
    themeLight: 'Claro',
    themeDark: 'Escuro',
  },
  fr: {
    heroTitle: 'Faites passer vos livestreams au niveau supérieur',
    heroSubtitle: 'Overlays de widgets modernes, transparents et en temps réel pour OBS, Streamlabs et Kick.',
    customize: 'Personnaliser',
    settings: 'Paramètres',
    livePreview: 'Aperçu en direct',
    obsUrl: 'URL Source Navigateur OBS',
    copyUrl: 'Copier le lien',
    copied: 'Copié !',
    backToHome: 'Retour aux widgets',
    themeLight: 'Clair',
    themeDark: 'Sombre',
  },
  ru: {
    heroTitle: 'Поднимите ваши стримы на новый уровень',
    heroSubtitle: 'Современные, прозрачные оверлеи виджетов в реальном времени для OBS, Streamlabs и Kick.',
    customize: 'Настроить',
    settings: 'Настройки',
    livePreview: 'Предпросмотр',
    obsUrl: 'URL Источника Браузера OBS',
    copyUrl: 'Скопировать ссылку',
    copied: 'Скопировано!',
    backToHome: 'Назад к виджетам',
    themeLight: 'Светлая',
    themeDark: 'Темная',
  },
};


const previewLocales = {
  tr: {"locale":"tr-TR","city":"İstanbul","country":"TR","money":"320 TL / 500 TL","chat":"Harika yayın!","subs":"Abone","followers":"Takipçi","goal":"Hedef","help":"Konumu ve hava durumunu bu şehre göre ayarlar."},
  en: {"locale":"en-US","city":"New York","country":"US","money":"$320 / $500","chat":"Great stream!","subs":"Subs","followers":"Followers","goal":"Goal","help":"Sets the location and weather for this city."},
  de: {"locale":"de-DE","city":"Berlin","country":"DE","money":"320 € / 500 €","chat":"Super Stream!","subs":"Abos","followers":"Follower","goal":"Ziel","help":"Stellt Ort und Wetter für diese Stadt ein."},
  fr: {"locale":"fr-FR","city":"Paris","country":"FR","money":"320 € / 500 €","chat":"Super live !","subs":"Abonnés","followers":"Followers","goal":"Objectif","help":"Affiche la localisation et la météo de cette ville."},
  es: {"locale":"es-ES","city":"Madrid","country":"ES","money":"320 € / 500 €","chat":"¡Gran directo!","subs":"Suscriptores","followers":"Seguidores","goal":"Meta","help":"Muestra la ubicación y el tiempo de esta ciudad."},
  pt: {"locale":"pt-BR","city":"São Paulo","country":"BR","money":"R$ 320 / R$ 500","chat":"Ótima live!","subs":"Inscritos","followers":"Seguidores","goal":"Meta","help":"Mostra a localização e o clima desta cidade."},
  ru: {"locale":"ru-RU","city":"Москва","country":"RU","money":"320 ₽ / 500 ₽","chat":"Классный стрим!","subs":"Подписки","followers":"Фолловеры","goal":"Цель","help":"Показывает местоположение и погоду в этом городе."},
} satisfies Record<LangCode, Record<string,string>>;

export function previewLocale(lang: string) {
  return Object.prototype.hasOwnProperty.call(previewLocales, lang)
    ? previewLocales[lang as LangCode] : previewLocales.en;
}
