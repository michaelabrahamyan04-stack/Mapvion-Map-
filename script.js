/*!
 * MAPVION — interactive world map
 * Explore places, search locations, find your position, drop custom pins,
 * and get directions with arrival times.
 *
 * Built with Leaflet.js + OpenStreetMap data. Routing by OSRM. No backend required.
 */

'use strict';

/* ==========================================================================
   1. Configuration
   ========================================================================== */
const CONFIG = {
  /** Where the map is centred when the app first opens */
  defaultCenter: [22, 6],
  defaultZoom: 2,

  /**
   * Map styles. Each is a free tile provider — no API keys required.
   * `chromeTheme` is the app UI theme that matches each style.
   */
  mapStyles: {
    voyager: {
      label: 'Voyager',
      desc: 'Colourful & modern',
      chromeTheme: 'light',
      url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      options: {
        subdomains: 'abcd',
        maxZoom: 20,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors ' +
          '&copy; <a href="https://carto.com/attributions">CARTO</a>',
      },
    },
    satellite: {
      label: 'Satellite',
      desc: 'Real-world imagery',
      chromeTheme: 'light',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxZoom: 19,
        attribution:
          'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
      },
      // Transparent label tiles overlaid on the imagery so names stay visible
      labels: {
        url: 'https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png',
        options: {
          subdomains: 'abcd',
          maxZoom: 19,
          attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
        },
      },
    },
    dark: {
      label: 'Dark',
      desc: 'Sleek night mode',
      chromeTheme: 'dark',
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      options: {
        subdomains: 'abcd',
        maxZoom: 20,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors ' +
          '&copy; <a href="https://carto.com/attributions">CARTO</a>',
      },
      // NASA night-time imagery — glowing city lights on top of the dark map
      lights: {
        url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2012-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png',
        options: {
          pane: 'cityLights',
          opacity: 0.9,
          maxNativeZoom: 8, // GIBS serves this product only down to zoom 8
          maxZoom: 8, // lights vanish once you zoom into a city (no blurry upscaled tiles)
          attribution:
            'Night lights &copy; <a href="https://earthdata.nasa.gov">NASA Black Marble (VIIRS)</a>',
        },
      },
    },
    nebula: {
      label: 'Nebula',
      desc: 'Purple night sky',
      chromeTheme: 'dark',
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      options: {
        subdomains: 'abcd',
        maxZoom: 20,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors ' +
          '&copy; <a href="https://carto.com/attributions">CARTO</a>',
      },
      // NASA night-time imagery — glowing city lights on top of the dark map
      lights: {
        url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2012-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png',
        options: {
          pane: 'cityLights',
          opacity: 0.9,
          maxNativeZoom: 8, // GIBS serves this product only down to zoom 8
          maxZoom: 8, // lights vanish once you zoom into a city (no blurry upscaled tiles)
          attribution:
            'Night lights &copy; <a href="https://earthdata.nasa.gov">NASA Black Marble (VIIRS)</a>',
        },
      },
    },
  },

  /** Nominatim is OpenStreetMap's free geocoding service — no API key needed */
  nominatimUrl: 'https://nominatim.openstreetmap.org/search',

  /** OSRM's free public routing server (driving directions + ETA) */
  osrmUrl: 'https://router.project-osrm.org/route/v1/driving',

  /** Where MAPVION keeps saved data in the browser */
  storageKeys: {
    style: 'mapvion.style',
    theme: 'mapvion.theme', // legacy key (pre-v1.1)
    markers: 'mapvion.markers',
    lang: 'mapvion.lang',
    prefs: 'mapvion.prefs',
  },

  /* Search behaviour */
  searchMinChars: 2,
  searchDebounceMs: 350,
  searchLimit: 6,

  /* The intro splash stays on screen for at least this long (ms) */
  minSplashMs: 1400,

  /* How long the translated "Welcome :)" stays on the splash after the language is chosen */
  welcomeDisplayMs: 1600,
};

/* ==========================================================================
   1b. Languages (multilingual welcome)
   ========================================================================== */
const LANGUAGES = [
  { code: 'en', flag: '🇬🇧', name: 'English', native: 'English', welcome: 'Welcome :)' },
  { code: 'es', flag: '🇪🇸', name: 'Spanish', native: 'Español', welcome: '¡Bienvenido! :)' },
  { code: 'fr', flag: '🇫🇷', name: 'French', native: 'Français', welcome: 'Bienvenue :)' },
  { code: 'de', flag: '🇩🇪', name: 'German', native: 'Deutsch', welcome: 'Willkommen :)' },
  { code: 'it', flag: '🇮🇹', name: 'Italian', native: 'Italiano', welcome: 'Benvenuto :)' },
  { code: 'pt', flag: '🇵🇹', name: 'Portuguese', native: 'Português', welcome: 'Bem-vindo :)' },
  { code: 'nl', flag: '🇳🇱', name: 'Dutch', native: 'Nederlands', welcome: 'Welkom :)' },
  { code: 'pl', flag: '🇵🇱', name: 'Polish', native: 'Polski', welcome: 'Witaj :)' },
  { code: 'ru', flag: '🇷🇺', name: 'Russian', native: 'Русский', welcome: 'Добро пожаловать :)' },
  { code: 'uk', flag: '🇺🇦', name: 'Ukrainian', native: 'Українська', welcome: 'Ласкаво просимо :)' },
  { code: 'tr', flag: '🇹🇷', name: 'Turkish', native: 'Türkçe', welcome: 'Hoş geldin :)' },
  { code: 'el', flag: '🇬🇷', name: 'Greek', native: 'Ελληνικά', welcome: 'Καλώς ήρθες :)' },
  { code: 'sv', flag: '🇸🇪', name: 'Swedish', native: 'Svenska', welcome: 'Välkommen :)' },
  { code: 'da', flag: '🇩🇰', name: 'Danish', native: 'Dansk', welcome: 'Velkommen :)' },
  { code: 'no', flag: '🇳🇴', name: 'Norwegian', native: 'Norsk', welcome: 'Velkommen :)' },
  { code: 'fi', flag: '🇫🇮', name: 'Finnish', native: 'Suomi', welcome: 'Tervetuloa :)' },
  { code: 'cs', flag: '🇨🇿', name: 'Czech', native: 'Čeština', welcome: 'Vítejte :)' },
  { code: 'sk', flag: '🇸🇰', name: 'Slovak', native: 'Slovenčina', welcome: 'Vitajte :)' },
  { code: 'hu', flag: '🇭🇺', name: 'Hungarian', native: 'Magyar', welcome: 'Üdvözlünk :)' },
  { code: 'ro', flag: '🇷🇴', name: 'Romanian', native: 'Română', welcome: 'Bine ai venit :)' },
  { code: 'bg', flag: '🇧🇬', name: 'Bulgarian', native: 'Български', welcome: 'Добре дошъл :)' },
  { code: 'hr', flag: '🇭🇷', name: 'Croatian', native: 'Hrvatski', welcome: 'Dobrodošli :)' },
  { code: 'sr', flag: '🇷🇸', name: 'Serbian', native: 'Српски', welcome: 'Добро дошли :)' },
  { code: 'sl', flag: '🇸🇮', name: 'Slovenian', native: 'Slovenščina', welcome: 'Dobrodošli :)' },
  { code: 'lt', flag: '🇱🇹', name: 'Lithuanian', native: 'Lietuvių', welcome: 'Sveiki atvykę :)' },
  { code: 'lv', flag: '🇱🇻', name: 'Latvian', native: 'Latviešu', welcome: 'Laipni lūdzam :)' },
  { code: 'et', flag: '🇪🇪', name: 'Estonian', native: 'Eesti', welcome: 'Tere tulemast :)' },
  { code: 'is', flag: '🇮🇸', name: 'Icelandic', native: 'Íslenska', welcome: 'Velkomin :)' },
  { code: 'ga', flag: '🇮🇪', name: 'Irish', native: 'Gaeilge', welcome: 'Fáilte :)' },
  { code: 'cy', flag: '🏴', name: 'Welsh', native: 'Cymraeg', welcome: 'Croeso :)' },
  { code: 'ar', flag: '🇸🇦', name: 'Arabic', native: 'العربية', welcome: 'أهلاً وسهلاً :)' },
  { code: 'he', flag: '🇮🇱', name: 'Hebrew', native: 'עברית', welcome: 'ברוכים הבאים :)' },
  { code: 'fa', flag: '🇮🇷', name: 'Persian', native: 'فارسی', welcome: 'خوش آمدید :)' },
  { code: 'hi', flag: '🇮🇳', name: 'Hindi', native: 'हिन्दी', welcome: 'स्वागत है :)' },
  { code: 'bn', flag: '🇧🇩', name: 'Bengali', native: 'বাংলা', welcome: 'স্বাগতম :)' },
  { code: 'ur', flag: '🇵🇰', name: 'Urdu', native: 'اردو', welcome: 'خوش آمدید :)' },
  { code: 'pa', flag: '🇮🇳', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', welcome: 'ਜੀ ਆਇਆਂ ਨੂੰ :)' },
  { code: 'mr', flag: '🇮🇳', name: 'Marathi', native: 'मराठी', welcome: 'स्वागत आहे :)' },
  { code: 'ta', flag: '🇮🇳', name: 'Tamil', native: 'தமிழ்', welcome: 'வரவேற்கிறோம் :)' },
  { code: 'te', flag: '🇮🇳', name: 'Telugu', native: 'తెలుగు', welcome: 'స్వాగతం :)' },
  { code: 'kn', flag: '🇮🇳', name: 'Kannada', native: 'ಕನ್ನಡ', welcome: 'ಸುಸ್ವಾಗತ :)' },
  { code: 'ml', flag: '🇮🇳', name: 'Malayalam', native: 'മലയാളം', welcome: 'സ്വാഗതം :)' },
  { code: 'gu', flag: '🇮🇳', name: 'Gujarati', native: 'ગુજરાતી', welcome: 'સ્વાગત છે :)' },
  { code: 'ne', flag: '🇳🇵', name: 'Nepali', native: 'नेपाली', welcome: 'स्वागतम् :)' },
  { code: 'si', flag: '🇱🇰', name: 'Sinhala', native: 'සිංහල', welcome: 'සාදරයෙන් පිළිගනිමු :)' },
  { code: 'my', flag: '🇲🇲', name: 'Burmese', native: 'မြန်မာ', welcome: 'ကြိုဆိုပါတယ် :)' },
  { code: 'km', flag: '🇰🇭', name: 'Khmer', native: 'ខ្មែរ', welcome: 'ស្វាគមន៍ :)' },
  { code: 'th', flag: '🇹🇭', name: 'Thai', native: 'ไทย', welcome: 'ยินดีต้อนรับ :)' },
  { code: 'vi', flag: '🇻🇳', name: 'Vietnamese', native: 'Tiếng Việt', welcome: 'Chào mừng bạn :)' },
  { code: 'id', flag: '🇮🇩', name: 'Indonesian', native: 'Bahasa Indonesia', welcome: 'Selamat datang :)' },
  { code: 'ms', flag: '🇲🇾', name: 'Malay', native: 'Bahasa Melayu', welcome: 'Selamat datang :)' },
  { code: 'tl', flag: '🇵🇭', name: 'Filipino', native: 'Filipino', welcome: 'Maligayang pagdating :)' },
  { code: 'zh', flag: '🇨🇳', name: 'Chinese (Simplified)', native: '简体中文', welcome: '欢迎 :)' },
  { code: 'zh-TW', flag: '🇹🇼', name: 'Chinese (Traditional)', native: '繁體中文', welcome: '歡迎 :)' },
  { code: 'ja', flag: '🇯🇵', name: 'Japanese', native: '日本語', welcome: 'ようこそ :)' },
  { code: 'ko', flag: '🇰🇷', name: 'Korean', native: '한국어', welcome: '환영합니다 :)' },
  { code: 'mn', flag: '🇲🇳', name: 'Mongolian', native: 'Монгол', welcome: 'Тавтай морил :)' },
  { code: 'kk', flag: '🇰🇿', name: 'Kazakh', native: 'Қазақша', welcome: 'Қош келдіңіз :)' },
  { code: 'az', flag: '🇦🇿', name: 'Azerbaijani', native: 'Azərbaycanca', welcome: 'Xoş gəldiniz :)' },
  { code: 'ka', flag: '🇬🇪', name: 'Georgian', native: 'ქართული', welcome: 'კეთილი იყოს თქვენი მობრძანება :)' },
  { code: 'hy', flag: '🇦🇲', name: 'Armenian', native: 'Հայերեն', welcome: 'Բարի գալուստ :)' },
  { code: 'sw', flag: '🇰🇪', name: 'Swahili', native: 'Kiswahili', welcome: 'Karibu :)' },
  { code: 'yo', flag: '🇳🇬', name: 'Yoruba', native: 'Yorùbá', welcome: 'Ẹ káàbọ̀ :)' },
  { code: 'ha', flag: '🇳🇬', name: 'Hausa', native: 'Hausa', welcome: 'Barka da zuwa :)' },
  { code: 'ig', flag: '🇳🇬', name: 'Igbo', native: 'Igbo', welcome: 'Nnọọ :)' },
  { code: 'zu', flag: '🇿🇦', name: 'Zulu', native: 'isiZulu', welcome: 'Siyakwamukela :)' },
  { code: 'xh', flag: '🇿🇦', name: 'Xhosa', native: 'isiXhosa', welcome: 'Wamkelekile :)' },
  { code: 'af', flag: '🇿🇦', name: 'Afrikaans', native: 'Afrikaans', welcome: 'Welkom :)' },
  { code: 'am', flag: '🇪🇹', name: 'Amharic', native: 'አማርኛ', welcome: 'እንኳን ደህና መጡ :)' },
  { code: 'so', flag: '🇸🇴', name: 'Somali', native: 'Soomaali', welcome: 'Soo dhowow :)' },
  { code: 'eo', flag: '🌍', name: 'Esperanto', native: 'Esperanto', welcome: 'Bonvenon :)' },
];

/* ==========================================================================
   1c. UI translations (strings live in i18n.js; I18N falls back to English)
   ========================================================================== */
/** The dictionary for the active language (English until one is chosen) */
function currentDict() {
  const code = state && state.lang ? state.lang.code : 'en';
  return I18N[code] || I18N.en;
}

/** Translate a key, substituting {0}, {1}, … placeholders */
function t(key, ...args) {
  const dict = currentDict();
  let str = dict[key] || I18N.en[key] || key;
  args.forEach((arg, i) => {
    str = str.split(`{${i}}`).join(String(arg));
  });
  return str;
}

/**
 * Elements updated whenever the language changes.
 * `attr` sets an attribute (placeholder/title/aria); otherwise textContent is
 * set and any existing title/aria-label attributes stay in sync.
 * `attrsOnly` keeps the element's content (icon-only buttons with an SVG
 * logo) and only syncs its title/aria-label attributes.
 * `index` picks one node when a selector matches several.
 */
const UI_BINDINGS = [
  { sel: '.lang-tagline', key: 'chooseLanguage' },
  { sel: '#lang-search', key: 'searchLanguages', attr: 'placeholder' },
  { sel: '#settings-lang-search', key: 'searchLanguages', attr: 'placeholder' },
  { sel: '#lang-skip', key: 'continueEnglish' },
  { sel: '.loading-sub-text', key: 'loadingWorld' },
  { sel: '#search-input', key: 'searchPlace', attr: 'placeholder' },
  { sel: '#search-clear', key: 'clearSearch', attrsOnly: true },
  { sel: '#btn-locate', key: 'showLocation', attrsOnly: true },
  { sel: '#btn-marker', key: 'addMarker', attrsOnly: true },
  { sel: '#btn-nav', key: 'directions', attrsOnly: true },
  { sel: '#btn-layers', key: 'chooseMapStyle', attrsOnly: true },
  { sel: '.layers-panel-title', key: 'mapStyle' },
  { sel: '#btn-settings', key: 'openSettings', attrsOnly: true },
  { sel: '#settings-title', key: 'settings' },
  { sel: '#settings-close', key: 'closeSettings', attrsOnly: true },
  { sel: '#directions-title', key: 'directions' },
  { sel: '#directions-close', key: 'closeDirections', attrsOnly: true },
  { sel: '#dir-start', key: 'chooseStart', attr: 'placeholder' },
  { sel: '#dir-end', key: 'chooseDestination', attr: 'placeholder' },
  { sel: '#dir-use-me', key: 'useMyLocation', attrsOnly: true },
  { sel: '#dir-swap', key: 'swapPoints', attrsOnly: true },
  { sel: '#btn-route', key: 'navigate' },
  { sel: '#btn-clear-route', key: 'clear' },
  { sel: '.directions-hint', key: 'directionsHint' },
  { sel: '#settings .settings-section:nth-child(1) h3 .section-label', key: 'language' },
  { sel: '#settings .settings-section:nth-child(2) h3 .section-label', key: 'mapStyleSection' },
  { sel: '#settings .settings-section:nth-child(3) h3 .section-label', key: 'preferences' },
  { sel: '#settings .settings-section:nth-child(4) h3 .section-label', key: 'data' },
  { sel: '#settings .settings-section:nth-child(5) h3 .section-label', key: 'about' },
  { sel: '#settings .setting-label', index: 0, key: 'rememberMarkers' },
  { sel: '#settings .setting-label', index: 1, key: 'reduceMotion' },
  { sel: '#btn-clear-data', key: 'clearSavedData' },
  { sel: '#settings .settings-about p', index: 0, key: 'aboutTagline' },
  { sel: '#marker-modal-title', key: 'addMarkerTitle' },
  { sel: '#marker-modal .modal-subtitle', key: 'markerSubtitle' },
  { sel: '#marker-name', key: 'markerPlaceholder', attr: 'placeholder' },
  { sel: '#marker-cancel', key: 'cancel' },
  { sel: '#marker-save', key: 'addMarker' },
  { sel: '.layer-option[data-style="voyager"] .layer-desc', key: 'descVoyager' },
  { sel: '.layer-option[data-style="satellite"] .layer-desc', key: 'descSatellite' },
  { sel: '.layer-option[data-style="dark"] .layer-desc', key: 'descDark' },
  { sel: '.layer-option[data-style="nebula"] .layer-desc', key: 'descNebula' },
];

/** Push the current language's strings into the static UI */
function applyUIStrings() {
  UI_BINDINGS.forEach(({ sel, key, index = 0, attr, attrsOnly }) => {
    const nodes = document.querySelectorAll(sel);
    if (!nodes.length) return;
    const el = nodes[index] || nodes[0];
    const text = t(key);
    // Icon-only buttons (an SVG logo inside): keep the icon and only sync the
    // accessible tooltip labels, so the logo is never replaced by text.
    if (attrsOnly) {
      if (el.hasAttribute('title')) el.setAttribute('title', text);
      if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
      return;
    }
    if (attr) {
      el.setAttribute(attr, text);
      return;
    }
    el.textContent = text;
    if (el.hasAttribute('title')) el.setAttribute('title', text);
    if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
  });
}

/* ==========================================================================
   2. Small helpers
   ========================================================================== */
const $ = (selector, scope = document) => scope.querySelector(selector);

/** Escape user text before inserting it into HTML (prevents broken markup) */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Pretty-print coordinates, e.g. "48.85837, 2.29448" */
function formatCoords(lat, lng, decimals = 5) {
  return `${lat.toFixed(decimals)}, ${lng.toFixed(decimals)}`;
}

/** Unique id for each custom marker */
function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `m${Date.now()}${Math.random().toString(16).slice(2)}`;
}

/** Format a duration in seconds as "12 min" or "1 hr 5 min" */
function formatDuration(seconds) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return 'under 1 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

/** Format a distance in metres as "850 m" or "5.4 km" */
function formatDistance(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

/** Promise wrapper around the browser geolocation API */
function getPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 30000,
    });
  });
}

/* ==========================================================================
   3. Application state
   ========================================================================== */
const state = {
  map: null,
  tileLayer: null,
  labelLayer: null,
  lightsLayer: null, // NASA city-lights overlay (dark / nebula styles)
  lightsPane: null,
  style: 'voyager',
  theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  addMode: false,
  locating: false,
  userMarker: null,
  userAccuracyCircle: null,
  searchMarker: null,
  searchToken: 0, // guards against out-of-order search responses
  markers: [], // saved custom markers: { id, lat, lng, name, addedAt, layer }
  loadingHidden: false,
  tileErrorShown: false,
  // Directions / routing state
  routeStart: null,
  routeEnd: null,
  routeLine: null,
  routeCasing: null,
  routeStartMarker: null,
  routeEndMarker: null,
  routing: false,
  // Language / intro state
  lang: null,
  langChosen: false,
  mapReady: false,
  minSplashDone: false,
  welcomeShownAt: 0,
  welcomeToastShown: false,
  // Preferences
  persistMarkers: true,
  reduceMotion: false,
};

/** Pick the saved map style, falling back through legacy choices to the default */
function getInitialStyle() {
  try {
    const saved = localStorage.getItem(CONFIG.storageKeys.style);
    if (saved && CONFIG.mapStyles[saved]) return saved;

    const legacy = localStorage.getItem(CONFIG.storageKeys.theme);
    if (legacy === 'dark') return 'dark';
    if (legacy === 'light') return 'voyager';
  } catch (error) {
    /* storage unavailable — use the default */
  }
  return 'voyager';
}

/* ==========================================================================
   4. Toasts (small notification messages)
   ========================================================================== */
const toastsEl = $('#toasts');

function toast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.textContent = message;
  toastsEl.appendChild(el);

  // Let the browser paint the element once before it animates in
  requestAnimationFrame(() => el.classList.add('toast--visible'));

  setTimeout(() => {
    el.classList.remove('toast--visible');
    setTimeout(() => el.remove(), 300);
  }, 4200);
}

/* ==========================================================================
   5. Map + tiles
   ========================================================================== */
/**
 * Smallest zoom level where one copy of the world still fills the screen.
 * Below this, Leaflet tiles the map side by side ("many maps"), so we clamp.
 */
function getMinZoom() {
  const worldPx = 256; // one world tile at zoom 0
  const viewportPx = Math.max(window.innerWidth, window.innerHeight);
  return Math.max(CONFIG.defaultZoom, Math.ceil(Math.log2(viewportPx / worldPx)));
}

function createMap() {
  const minZoom = getMinZoom();
  const map = L.map('map', {
    center: CONFIG.defaultCenter,
    zoom: Math.max(CONFIG.defaultZoom, minZoom),
    minZoom,
    zoomControl: false, // we add a styled zoom control below
    worldCopyJump: true,
  });

  L.control.zoom({ position: 'bottomright' }).addTo(map);

  state.map = map;
  setTileLayer(state.style);
  updateLayersPanelUI();

  // If the window grows wider, raise the zoom floor so repeated worlds never reappear
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const floor = getMinZoom();
      map.setMinZoom(floor);
      if (map.getZoom() < floor) map.setZoom(floor);
    }, 200);
  });

  // Hide the splash once the map is ready, a minimum time has passed,
  // AND the user has chosen a language (or one was already saved).
  map.whenReady(() => {
    state.mapReady = true;
    maybeHideLoading();
  });

  setTimeout(() => {
    state.minSplashDone = true;
    maybeHideLoading();
  }, CONFIG.minSplashMs);

  // If tiles fail (e.g. offline), show one helpful message and move on
  map.on('tileerror', () => {
    if (!state.tileErrorShown) {
      state.tileErrorShown = true;
      toast(t('tileError'), 'error');
      hideLoading();
    }
  });

  // City lights fade out as the user zooms in on a city
  map.on('zoomend', updateLightsOpacity);

  // Safety net: never leave the splash up forever
  setTimeout(hideLoading, 8000);

  // Clicking the map:
  //  - while in "add marker" mode places a pin
  //  - while the directions panel is open sets the destination
  map.on('click', (event) => {
    if (state.addMode) {
      openMarkerDialog(event.latlng);
      return;
    }
    if (!directionsEl.hidden) setDestination(event.latlng);
  });

  return map;
}

/** Swap the tile layer (used when the map style changes) */
function setTileLayer(style) {
  const config = CONFIG.mapStyles[style];
  if (!config) return;
  if (state.tileLayer) state.map.removeLayer(state.tileLayer);
  if (state.labelLayer) state.map.removeLayer(state.labelLayer);
  state.labelLayer = null;
  if (state.lightsLayer) state.map.removeLayer(state.lightsLayer);
  state.lightsLayer = null;

  state.tileLayer = L.tileLayer(config.url, config.options).addTo(state.map);
  // Some styles (e.g. satellite) need a transparent label layer on top
  if (config.labels) {
    state.labelLayer = L.tileLayer(config.labels.url, config.labels.options).addTo(state.map);
  }
  // Night styles (dark / nebula) get NASA's city lights glowing over the map
  if (config.lights) {
    if (!state.lightsPane) state.lightsPane = state.map.createPane('cityLights');
    state.lightsLayer = L.tileLayer(config.lights.url, config.lights.options).addTo(state.map);
    updateLightsOpacity();
  }
  // Tag the container so CSS can apply per-style treatments (e.g. the Nebula tint)
  state.map.getContainer().dataset.mapStyle = style;
}

/** Fade the city lights out as the map zooms in — NASA's night imagery is
 *  low-resolution, so the lights look great from afar but blurry up close. */
function updateLightsOpacity() {
  if (!state.lightsLayer) return;
  const config = CONFIG.mapStyles[state.style];
  const base = (config && config.lights && config.lights.options.opacity) || 0.9;
  const zoom = state.map.getZoom();
  // Fully lit up to zoom 7, fading out between 7 and 9, gone by zoom 9
  const fade = zoom <= 7 ? 1 : zoom >= 9 ? 0 : 1 - (zoom - 7) / 2;
  state.lightsLayer.setOpacity(base * fade);
}

/* --- Splash / loading overlay --- */
const loadingEl = $('#loading');
let welcomeTimer = null;

/** Hide the splash once the map is ready, a minimum time has passed, AND the
 *  user has chosen a language. The translated welcome gets a moment to shine. */
function maybeHideLoading() {
  if (!(state.mapReady && state.minSplashDone && state.langChosen)) return;
  if (!state.welcomeShownAt) state.welcomeShownAt = Date.now();

  const elapsed = Date.now() - state.welcomeShownAt;
  if (elapsed < CONFIG.welcomeDisplayMs) {
    clearTimeout(welcomeTimer);
    welcomeTimer = setTimeout(hideLoading, CONFIG.welcomeDisplayMs - elapsed);
    return;
  }
  hideLoading();
}

function hideLoading() {
  if (state.loadingHidden) return;
  state.loadingHidden = true;
  document.body.classList.add('app-ready'); // starts the entrance animations
  loadingEl.classList.add('is-hidden');

  // Greet the user in their chosen language once the map is on screen
  if (!state.welcomeToastShown && state.lang) {
    state.welcomeToastShown = true;
    setTimeout(() => toast(state.lang.welcome, 'success'), 1100);
  }
}

/* ==========================================================================
   6. Search (Nominatim geocoding)
   ========================================================================== */
const searchInput = $('#search-input');
const searchClear = $('#search-clear');
const searchSpinner = $('#search-spinner');
const searchResultsEl = $('#search-results');

let searchTimer = null;
let searchItems = []; // the currently displayed results
let activeIndex = -1; // keyboard-highlighted result (-1 = none)

/** fetch() that gives up after a while so the UI can never hang forever */
async function fetchWithTimeout(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Shared place lookup used by the main search bar and the directions fields */
async function fetchPlaces(query) {
  const url =
    `${CONFIG.nominatimUrl}?format=jsonv2&limit=${CONFIG.searchLimit}&q=${encodeURIComponent(query)}`;
  const response = await fetchWithTimeout(url);
  if (!response.ok) throw new Error(`Search request failed: ${response.status}`);
  const data = await response.json();
  return data.map((item) => ({
    name: item.name || item.display_name.split(',')[0],
    subtitle: item.display_name,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
  }));
}

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  const query = searchInput.value.trim();
  searchClear.hidden = query.length === 0;

  if (query.length < CONFIG.searchMinChars) {
    closeSearchResults();
    return;
  }

  // Debounce: only search after the user pauses typing
  searchTimer = setTimeout(() => runSearch(query), CONFIG.searchDebounceMs);
});

searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    const index = activeIndex >= 0 ? activeIndex : 0;
    if (searchItems[index]) selectSearchResult(index);
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveHighlight(1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    moveHighlight(-1);
  } else if (event.key === 'Escape') {
    closeSearchResults();
  }
});

async function runSearch(query) {
  const token = ++state.searchToken;
  searchSpinner.classList.add('show');

  try {
    const results = await fetchPlaces(query);

    // Ignore stale responses if the user typed something newer
    if (token !== state.searchToken) return;

    searchItems = results;
    renderSearchResults();
  } catch (error) {
    console.error('Search error:', error);
    if (token === state.searchToken) {
      closeSearchResults();
      toast(t('searchFailed'), 'error');
    }
  } finally {
    searchSpinner.classList.remove('show');
  }
}

function renderSearchResults() {
  searchResultsEl.innerHTML = '';

  if (searchItems.length === 0) {
    const li = document.createElement('li');
    li.className = 'sr-empty';
    li.textContent = t('noPlacesFound');
    searchResultsEl.appendChild(li);
  } else {
    searchItems.forEach((item, index) => {
      const li = document.createElement('li');
      li.dataset.index = String(index);
      li.innerHTML = `
        <span class="sr-title">${escapeHtml(item.name)}</span>
        <span class="sr-sub">${escapeHtml(item.subtitle)}</span>
      `;
      li.addEventListener('click', () => selectSearchResult(index));
      searchResultsEl.appendChild(li);
    });
  }

  activeIndex = -1;
  searchResultsEl.hidden = false;
}

function moveHighlight(step) {
  if (searchItems.length === 0) return;
  activeIndex = (activeIndex + step + searchItems.length) % searchItems.length;
  const items = [...searchResultsEl.children].filter((el) => el.dataset.index);
  items.forEach((el, i) => el.classList.toggle('selected', i === activeIndex));
  if (items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
}

function selectSearchResult(index) {
  const item = searchItems[index];
  if (!item) return;

  searchInput.value = item.name;
  searchClear.hidden = false;
  closeSearchResults();

  // Drop a pin and fly to the place
  placeSearchMarker(item);
  state.map.flyTo([item.lat, item.lng], 14, { duration: 1.2 });
  state.map.once('moveend', () => state.searchMarker && state.searchMarker.openPopup());
}

function placeSearchMarker(item) {
  if (state.searchMarker) state.map.removeLayer(state.searchMarker);
  state.searchMarker = L.marker([item.lat, item.lng], { icon: pinIcon() })
    .addTo(state.map)
    .bindPopup(
      `<div class="mv-popup">
        <div class="mv-popup-title">${escapeHtml(item.name)}</div>
        <div class="mv-popup-coords">${formatCoords(item.lat, item.lng)}</div>
        <div class="mv-popup-meta">${t('searchResult')}</div>
      </div>`
    );
}

function closeSearchResults() {
  searchResultsEl.hidden = true;
  searchItems = [];
  activeIndex = -1;
}

searchClear.addEventListener('click', () => {
  searchInput.value = '';
  searchClear.hidden = true;
  if (state.searchMarker) {
    state.map.removeLayer(state.searchMarker);
    state.searchMarker = null;
  }
  closeSearchResults();
  searchInput.focus();
});

/* ==========================================================================
   7. User location (geolocation)
   ========================================================================== */
const btnLocate = $('#btn-locate');

btnLocate.addEventListener('click', locateUser);

function locateUser() {
  if (!('geolocation' in navigator)) {
    toast(t('geoNotSupported'), 'error');
    return;
  }
  if (state.locating) return;
  state.locating = true;
  btnLocate.classList.add('active', 'locating');

  navigator.geolocation.getCurrentPosition(onLocationFound, onLocationError, {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 30000,
  });
}

function onLocationFound(position) {
  state.locating = false;
  btnLocate.classList.remove('active', 'locating');

  const { latitude, longitude, accuracy } = position.coords;
  const latlng = [latitude, longitude];

  // Soft blue circle showing the accuracy radius
  if (state.userAccuracyCircle) state.map.removeLayer(state.userAccuracyCircle);
  state.userAccuracyCircle = L.circle(latlng, {
    radius: accuracy,
    color: '#6d5df6',
    weight: 1,
    fillColor: '#6d5df6',
    fillOpacity: 0.12,
  }).addTo(state.map);

  // Blue "you are here" dot with a pulsing halo
  if (state.userMarker) state.map.removeLayer(state.userMarker);
  state.userMarker = L.marker(latlng, { icon: userDotIcon(), zIndexOffset: 1000 })
    .addTo(state.map)
    .bindPopup(
      `<div class="mv-popup">
        <div class="mv-popup-title">${t('youAreHere')}</div>
        <div class="mv-popup-coords">${formatCoords(latitude, longitude)}</div>
        <div class="mv-popup-meta">${t('accuracy', Math.round(accuracy))}</div>
      </div>`
    );

  state.map.flyTo(latlng, Math.max(state.map.getZoom(), 14), { duration: 1.2 });
  toast(t('showingLocation'), 'success');
}

function onLocationError(error) {
  state.locating = false;
  btnLocate.classList.remove('active', 'locating');

  const messages = {
    1: t('denied'),
    2: t('unavailable'),
    3: t('timedOut'),
  };
  toast(messages[error.code] || t('cannotDetermine'), 'error');
}

/* ==========================================================================
   8. Custom markers
   ========================================================================== */
const btnMarker = $('#btn-marker');

btnMarker.addEventListener('click', () => setAddMode(!state.addMode));

function setAddMode(on) {
  state.addMode = on;
  btnMarker.classList.toggle('active', on);
  state.map.getContainer().style.cursor = on ? 'crosshair' : '';
  if (on) toast(t('clickToPlace'));
}

/* --- Add-marker dialog --- */
const markerModal = $('#marker-modal');
const markerNameInput = $('#marker-name');
const markerCoordsEl = $('#marker-modal-coords');
let pendingLatLng = null;

function openMarkerDialog(latlng) {
  pendingLatLng = latlng;
  markerCoordsEl.textContent = formatCoords(latlng.lat, latlng.lng);
  markerNameInput.value = '';
  markerModal.hidden = false;
  setTimeout(() => markerNameInput.focus(), 50);
}

function closeMarkerDialog() {
  markerModal.hidden = true;
  pendingLatLng = null;
}

$('#marker-save').addEventListener('click', () => {
  if (!pendingLatLng) return;
  const name = markerNameInput.value.trim() || t('pinnedLocation');
  const marker = addCustomMarker(pendingLatLng, name);
  closeMarkerDialog();
  setAddMode(false);
  marker.openPopup();
  toast(t('markerAdded'), 'success');
});

$('#marker-cancel').addEventListener('click', cancelMarkerPlacement);

// Clicking the dark backdrop (but not the dialog itself) also cancels
markerModal.addEventListener('click', (event) => {
  if (event.target === markerModal) cancelMarkerPlacement();
});

function cancelMarkerPlacement() {
  closeMarkerDialog();
  setAddMode(false);
}

markerNameInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') $('#marker-save').click();
  if (event.key === 'Escape') cancelMarkerPlacement();
});

/* --- Marker storage + rendering --- */
function addCustomMarker(latlng, name) {
  const data = {
    id: uid(),
    lat: latlng.lat,
    lng: latlng.lng,
    name,
    addedAt: Date.now(),
  };

  const marker = L.marker([data.lat, data.lng], { icon: pinIcon() }).addTo(state.map);
  marker.bindPopup(popupHtml(data));

  state.markers.push({ ...data, layer: marker });
  saveMarkers();
  return marker;
}

function popupHtml(data) {
  const date = new Date(data.addedAt).toLocaleDateString(state.lang ? state.lang.code : undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  return `
    <div class="mv-popup">
      <div class="mv-popup-title">${escapeHtml(data.name)}</div>
      <div class="mv-popup-coords">${formatCoords(data.lat, data.lng)}</div>
      <div class="mv-popup-meta">${t('added', date)}</div>
      <button class="mv-popup-remove" data-id="${data.id}" type="button">${t('removeMarker')}</button>
    </div>`;
}

// Delegated handler: the "Remove marker" buttons live inside popups
document.addEventListener('click', (event) => {
  const button = event.target.closest('.mv-popup-remove');
  if (!button) return;
  removeCustomMarker(button.dataset.id);
});

function removeCustomMarker(id) {
  const entry = state.markers.find((m) => m.id === id);
  if (!entry) return;
  state.map.removeLayer(entry.layer);
  state.markers = state.markers.filter((m) => m.id !== id);
  saveMarkers();
  toast(t('markerRemoved'));
}

/** Persist markers (without the Leaflet layer object) to localStorage */
function saveMarkers() {
  if (!state.persistMarkers) return; // "Remember my markers" is off
  const plain = state.markers.map(({ layer, ...data }) => data);
  try {
    localStorage.setItem(CONFIG.storageKeys.markers, JSON.stringify(plain));
  } catch (error) {
    console.warn('Could not save markers to localStorage:', error);
  }
}

/** Recreate saved markers when the app starts */
function loadSavedMarkers() {
  if (!state.persistMarkers) return; // "Remember my markers" is off
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem(CONFIG.storageKeys.markers) || '[]');
  } catch (error) {
    console.warn('Could not read saved markers:', error);
  }

  saved.forEach((data) => {
    if (typeof data.lat !== 'number' || typeof data.lng !== 'number') return;
    const marker = L.marker([data.lat, data.lng], { icon: pinIcon() }).addTo(state.map);
    marker.bindPopup(popupHtml(data));
    state.markers.push({ ...data, layer: marker });
  });
}

/* ==========================================================================
   9. Marker icons (pure CSS — no external image files)
   ========================================================================== */
function pinIcon() {
  return L.divIcon({
    className: '',
    html: '<div class="mv-pin"><span class="pin-pulse"></span></div>',
    iconSize: [30, 40],
    iconAnchor: [15, 38], // tip of the pin sits exactly on the coordinate
  });
}

function userDotIcon() {
  return L.divIcon({
    className: '',
    html: '<div class="mv-user-dot"></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function routeDotIcon(kind) {
  return L.divIcon({
    className: '',
    html: `<div class="mv-route-dot mv-route-dot--${kind}"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

/* ==========================================================================
   10. Map style picker (Voyager / Satellite / Dark)
   ========================================================================== */
const btnLayers = $('#btn-layers');
const layersPanel = $('#layers-panel');

btnLayers.addEventListener('click', (event) => {
  event.stopPropagation(); // don't let the document listener close it immediately
  const open = layersPanel.hidden;
  layersPanel.hidden = !open;
  btnLayers.classList.toggle('active', open);
  btnLayers.setAttribute('aria-expanded', String(open));
});

// Clicking anywhere outside the panel closes it
document.addEventListener('click', (event) => {
  if (!event.target.closest('.layers-wrap')) closeLayersPanel();
});

function closeLayersPanel() {
  layersPanel.hidden = true;
  btnLayers.classList.remove('active');
  btnLayers.setAttribute('aria-expanded', 'false');
}

layersPanel.querySelectorAll('.layer-option').forEach((option) => {
  option.addEventListener('click', () => {
    setMapStyle(option.dataset.style);
    closeLayersPanel();
  });
});

/** Apply a map style: swap tiles and match the app UI theme to it */
function setMapStyle(style, persist = true) {
  const config = CONFIG.mapStyles[style];
  if (!config) return;

  state.style = style;
  state.theme = config.chromeTheme;
  document.documentElement.dataset.theme = config.chromeTheme;

  setTileLayer(style);
  updateLayersPanelUI();
  updateSettingsStylesUI();

  if (persist) {
    try {
      localStorage.setItem(CONFIG.storageKeys.style, style);
    } catch (error) {
      /* storage unavailable — the style still applies for this session */
    }
  }
}

function updateLayersPanelUI() {
  layersPanel.querySelectorAll('.layer-option').forEach((option) => {
    const selected = option.dataset.style === state.style;
    option.classList.toggle('selected', selected);
    option.setAttribute('aria-checked', String(selected));
  });

  const current = CONFIG.mapStyles[state.style];
  if (current) btnLayers.title = t('mapStyleLabel', current.label);
}

/* ==========================================================================
   11. Directions & routing
   ========================================================================== */
const btnNav = $('#btn-nav');
const directionsEl = $('#directions');
const dirStartInput = $('#dir-start');
const dirEndInput = $('#dir-end');
const dirUseMe = $('#dir-use-me');
const dirSwap = $('#dir-swap');
const btnRoute = $('#btn-route');
const btnClearRoute = $('#btn-clear-route');
const routeSummary = $('#route-summary');
const routeTimeEl = $('#route-time');
const routeDistanceEl = $('#route-distance');

btnNav.addEventListener('click', () => {
  const open = directionsEl.hidden;
  directionsEl.hidden = !open;
  btnNav.classList.toggle('active', open);
  if (open) {
    closeLayersPanel();
    closeSearchResults();
    // Prefill the start with the user's current location when possible
    if (!state.routeStart) tryUseMyLocationAsStart();
    setTimeout(() => dirEndInput.focus(), 60);
  }
});

$('#directions-close').addEventListener('click', closeDirections);

function closeDirections() {
  directionsEl.hidden = true;
  btnNav.classList.remove('active');
}

/* --- Setting start / destination --- */

// "Use my location" button for the start field
dirUseMe.addEventListener('click', async () => {
  const ok = await tryUseMyLocationAsStart();
  if (ok) {
    hideDirError();
    toast(t('startSet'), 'success');
    maybeAutoRoute();
  } else {
    toast(t('getLocationFail'), 'error');
  }
});

/** Use the browser's current location as the route start. Returns true on success. */
async function tryUseMyLocationAsStart() {
  if (!('geolocation' in navigator)) return false;
  try {
    const position = await getPosition();
    const latlng = { lat: position.coords.latitude, lng: position.coords.longitude };
    state.routeStart = latlng;
    dirStartInput.value = t('myLocation', formatCoords(latlng.lat, latlng.lng, 4));
    updateRouteMarker('start', latlng);
    return true;
  } catch (error) {
    console.warn('Could not get location for start:', error);
    return false;
  }
}

// Swap the two points (and their markers)
dirSwap.addEventListener('click', () => {
  [state.routeStart, state.routeEnd] = [state.routeEnd, state.routeStart];
  [dirStartInput.value, dirEndInput.value] = [dirEndInput.value, dirStartInput.value];

  // Rebuild markers from the swapped state
  ['start', 'end'].forEach((kind) => {
    const key = kind === 'start' ? 'routeStartMarker' : 'routeEndMarker';
    if (state[key]) {
      state.map.removeLayer(state[key]);
      state[key] = null;
    }
  });
  if (state.routeStart) updateRouteMarker('start', state.routeStart);
  if (state.routeEnd) updateRouteMarker('end', state.routeEnd);

  clearRouteGraphics();
  maybeAutoRoute();
});

/** Called when the map is clicked while the directions panel is open */
function setDestination(latlng) {
  state.routeEnd = { lat: latlng.lat, lng: latlng.lng };
  dirEndInput.value = t('pickedPoint', formatCoords(latlng.lat, latlng.lng, 4));
  updateRouteMarker('end', latlng);
  maybeAutoRoute();
}

function updateRouteMarker(kind, latlng) {
  const key = kind === 'start' ? 'routeStartMarker' : 'routeEndMarker';
  if (state[key]) state.map.removeLayer(state[key]);
  state[key] = L.marker([latlng.lat, latlng.lng], {
    icon: routeDotIcon(kind),
    zIndexOffset: 900,
    interactive: false,
  }).addTo(state.map);
}

/* --- Autocomplete for the two direction fields --- */
function initPlaceAutocomplete(input, onPick) {
  const field = input.closest('.dir-field');
  const list = document.createElement('ul');
  list.className = 'dir-results';
  list.hidden = true;
  field.appendChild(list);

  let timer = null;
  let items = [];
  let active = -1;
  let token = 0;

  input.addEventListener('input', () => {
    clearTimeout(timer);
    // Typing again clears any validation error on this field
    const wrap = input.closest('.dir-input-wrap');
    if (wrap) wrap.classList.remove('invalid');
    hideDirError();
    const query = input.value.trim();
    if (query.length < CONFIG.searchMinChars) {
      list.hidden = true;
      return;
    }
    timer = setTimeout(async () => {
      const current = ++token;
      try {
        const results = await fetchPlaces(query);
        if (current !== token) return; // a newer keystroke came in
        items = results;
        active = -1;
        list.innerHTML = '';

        if (items.length === 0) {
          const li = document.createElement('li');
          li.className = 'dir-empty';
          li.textContent = t('noPlacesFoundShort');
          list.appendChild(li);
        } else {
          items.forEach((item, index) => {
            const li = document.createElement('li');
            li.dataset.index = String(index);
            li.innerHTML = `
              <span class="sr-title">${escapeHtml(item.name)}</span>
              <span class="sr-sub">${escapeHtml(item.subtitle)}</span>
            `;
            li.addEventListener('click', () => pick(index));
            list.appendChild(li);
          });
        }
        list.hidden = false;
      } catch (error) {
        console.error('Place search error:', error);
      }
    }, CONFIG.searchDebounceMs);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const index = active >= 0 ? active : 0;
      if (items[index]) {
        pick(index);
      } else {
        btnRoute.click();
      }
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveDirHighlight(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveDirHighlight(-1);
    }
  });

  function moveDirHighlight(step) {
    if (items.length === 0) return;
    active = (active + step + items.length) % items.length;
    const children = [...list.children].filter((el) => el.dataset.index);
    children.forEach((el, i) => el.classList.toggle('selected', i === active));
  }

  function pick(index) {
    const item = items[index];
    if (!item) return;
    input.value = item.name;
    list.hidden = true;
    onPick(item);
  }

  // Close the dropdown when clicking anywhere else
  document.addEventListener('click', (event) => {
    if (!field.contains(event.target)) list.hidden = true;
  });
}

initPlaceAutocomplete(dirStartInput, (item) => {
  state.routeStart = { lat: item.lat, lng: item.lng };
  updateRouteMarker('start', state.routeStart);
  maybeAutoRoute();
});

initPlaceAutocomplete(dirEndInput, (item) => {
  state.routeEnd = { lat: item.lat, lng: item.lng };
  updateRouteMarker('end', state.routeEnd);
  maybeAutoRoute();
});

/* --- Routing (OSRM) --- */
btnRoute.addEventListener('click', navigate);

btnClearRoute.addEventListener('click', clearRoute);

/** Re-run the route automatically once both points are known */
function maybeAutoRoute() {
  if (state.routeStart && state.routeEnd) navigate();
}

async function navigate() {
  if (state.routing) return;
  hideDirError();
  clearInvalidFields();

  // No start set? Try the user's current location automatically.
  if (!state.routeStart) {
    const located = await tryUseMyLocationAsStart();
    if (!located) {
      highlightMissingFields();
      return;
    }
  }

  // Still missing a destination? Point it out clearly.
  if (!state.routeEnd) {
    highlightMissingFields();
    return;
  }

  state.routing = true;
  btnRoute.disabled = true;
  btnRoute.textContent = t('findingRoute');

  try {
    const route = await fetchRoute(state.routeStart, state.routeEnd);
    drawRoute(route);
    toast(t('routeFound', formatDuration(route.seconds)), 'success');
  } catch (error) {
    console.error('Routing error:', error);
    if (error.status === 429) {
      toast(t('serviceBusy'), 'error');
    } else if (error.name === 'AbortError') {
      toast(t('serviceSlow'), 'error');
    } else {
      toast(t('noRoute'), 'error');
    }
  } finally {
    state.routing = false;
    btnRoute.disabled = false;
    btnRoute.textContent = t('navigate');
  }
}

/* --- Missing-point feedback (inline, impossible to miss) --- */
const dirErrorEl = $('#dir-error');

function showDirError(message) {
  if (!dirErrorEl) return;
  dirErrorEl.textContent = message;
  dirErrorEl.hidden = false;
}

function hideDirError() {
  if (!dirErrorEl) return;
  dirErrorEl.textContent = '';
  dirErrorEl.hidden = true;
}

function clearInvalidFields() {
  [dirStartInput, dirEndInput].forEach((input) => {
    const wrap = input.closest('.dir-input-wrap');
    if (wrap) wrap.classList.remove('invalid');
  });
}

/** Mark the empty/unpicked field(s), show an inline message, and focus the first one */
function highlightMissingFields() {
  const problems = [];
  if (!state.routeStart) problems.push({ kind: 'start', input: dirStartInput });
  if (!state.routeEnd) problems.push({ kind: 'end', input: dirEndInput });
  if (problems.length === 0) return;

  problems.forEach(({ input }) => {
    const wrap = input.closest('.dir-input-wrap');
    if (wrap) wrap.classList.add('invalid');
  });

  const first = problems[0];
  const typedButNotPicked = first.input.value.trim() !== '';
  if (typedButNotPicked) {
    showDirError(first.kind === 'start' ? t('startSuggestion') : t('endSuggestion'));
  } else if (problems.length === 2) {
    showDirError(t('addBoth'));
  } else {
    showDirError(first.kind === 'start' ? t('addStartFirst') : t('addDestFirst'));
  }

  first.input.focus();
}

async function fetchRoute(start, end) {
  const url =
    `${CONFIG.osrmUrl}/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`;
  const response = await fetchWithTimeout(url);
  if (!response.ok) {
    const error = new Error(`Routing request failed: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const data = await response.json();
  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error(`No route found: ${data.code}`);
  }

  const route = data.routes[0];
  return {
    coords: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    seconds: route.duration,
    meters: route.distance,
  };
}

function drawRoute(route) {
  clearRouteGraphics();

  // White casing underneath for contrast on any basemap
  state.routeCasing = L.polyline(route.coords, {
    color: '#ffffff',
    weight: 9,
    opacity: 0.85,
    lineCap: 'round',
    lineJoin: 'round',
    interactive: false,
  }).addTo(state.map);

  // Accent line with marching-ants animation on top
  state.routeLine = L.polyline(route.coords, {
    color: '#6d5df6',
    weight: 5,
    opacity: 0.95,
    lineCap: 'round',
    lineJoin: 'round',
    className: 'route-line',
    interactive: false,
  }).addTo(state.map);

  showRouteSummary(route.seconds, route.meters);
  btnClearRoute.hidden = false;

  state.map.fitBounds(state.routeLine.getBounds(), {
    paddingTopLeft: [30, 110],
    paddingBottomRight: [30, 70],
  });
}

function clearRouteGraphics() {
  [state.routeLine, state.routeCasing].forEach((layer) => {
    if (layer) state.map.removeLayer(layer);
  });
  state.routeLine = null;
  state.routeCasing = null;
}

/** Remove the route, its markers, and the summary */
function clearRoute() {
  clearRouteGraphics();
  ['start', 'end'].forEach((kind) => {
    const key = kind === 'start' ? 'routeStartMarker' : 'routeEndMarker';
    if (state[key]) {
      state.map.removeLayer(state[key]);
      state[key] = null;
    }
  });
  state.routeStart = null;
  state.routeEnd = null;
  dirStartInput.value = '';
  dirEndInput.value = '';
  routeSummary.hidden = true;
  btnClearRoute.hidden = true;
  hideDirError();
  clearInvalidFields();
}

function showRouteSummary(seconds, meters) {
  const locale = state.lang ? state.lang.code : undefined;
  const eta = new Date(Date.now() + seconds * 1000).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
  routeTimeEl.textContent = formatDuration(seconds);
  routeDistanceEl.textContent = `${formatDistance(meters)} · ${t('arriveBy', eta)}`;
  routeSummary.hidden = false;
}

/* ==========================================================================
   12. Language selection (multilingual welcome)
   ========================================================================== */
const langScreen = $('#lang-screen');
const langList = $('#lang-list');
const langSearch = $('#lang-search');
const loadingWelcomeEl = $('#loading-welcome');

langSearch.addEventListener('input', () => renderLanguages(langSearch.value));

langSearch.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    const first = langList.querySelector('.lang-option');
    if (first) first.click();
  }
});

$('#lang-skip').addEventListener('click', () => chooseLanguage('en', false));

/** Decide between the picker (first visit) and a saved language (returning visitor) */
function initLanguage() {
  let saved = null;
  try {
    saved = localStorage.getItem(CONFIG.storageKeys.lang);
  } catch (error) {
    /* storage unavailable */
  }

  const lang = saved ? LANGUAGES.find((l) => l.code === saved) : null;

  if (lang) {
    // Returning visitor — skip the picker and greet them right away
    state.lang = lang;
    state.langChosen = true;
    state.welcomeShownAt = Date.now();
    loadingWelcomeEl.textContent = lang.welcome;
    loadingWelcomeEl.hidden = false;
    langScreen.hidden = true;
    applyUIStrings();
    return;
  }

  // First visit — show the language picker
  langScreen.hidden = false;
  renderLanguages();
}

/** Render the language grid, optionally filtered by the search box */
function renderLanguages(filter = '') {
  const query = filter.trim().toLowerCase();
  langList.innerHTML = '';

  const langs = query
    ? LANGUAGES.filter(
        (l) => l.name.toLowerCase().includes(query) || l.native.toLowerCase().includes(query)
      )
    : LANGUAGES;

  if (langs.length === 0) {
    const li = document.createElement('li');
    li.className = 'lang-empty';
    li.textContent = t('noLanguages');
    langList.appendChild(li);
    return;
  }

  langs.forEach((lang, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lang-option';
    button.dataset.code = lang.code;
    button.style.animationDelay = `${Math.min(index * 25, 700)}ms`;
    button.innerHTML = `
      <span class="lang-flag" aria-hidden="true">${lang.flag}</span>
      <span class="lang-names">
        <span class="lang-native">${lang.native}</span>
        <span class="lang-eng">${lang.name}</span>
      </span>
    `;
    button.addEventListener('click', () => chooseLanguage(lang.code));
    langList.appendChild(button);
  });
}

/** Apply a language: remember it, show its welcome, persist if asked */
function applyLanguage(lang, persist = true) {
  state.lang = lang;
  state.langChosen = true;
  state.welcomeShownAt = Date.now();

  loadingWelcomeEl.textContent = lang.welcome;
  loadingWelcomeEl.hidden = false;

  if (persist) {
    try {
      localStorage.setItem(CONFIG.storageKeys.lang, lang.code);
    } catch (error) {
      /* storage unavailable */
    }
  }
  applyUIStrings();
}

/** Pick a language from the intro screen: apply it and let the splash take over */
function chooseLanguage(code, persist = true) {
  applyLanguage(LANGUAGES.find((l) => l.code === code) || LANGUAGES[0], persist);

  // Zoom the picker away, then reveal the splash with the welcome
  langScreen.classList.add('leaving');
  setTimeout(() => {
    langScreen.hidden = true;
  }, 550);

  maybeHideLoading();
}

/* ==========================================================================
   13. Settings drawer
   ========================================================================== */
const btnSettings = $('#btn-settings');
const settingsBackdrop = $('#settings-backdrop');
const settingsPanel = $('#settings');
const settingsBody = $('.settings-body');
const settingsLangBtn = $('#settings-lang-btn');
const settingsLangCurrent = $('#settings-lang-current');
const settingsLangList = $('#settings-lang-list');
const settingsLangSearch = $('#settings-lang-search');
const settingsLangOptions = $('#settings-lang-options');
const settingsStylesEl = $('#settings-styles');
const setPersistMarkers = $('#set-persist-markers');
const setReduceMotion = $('#set-reduce-motion');
const btnClearData = $('#settings-clear');

btnSettings.addEventListener('click', openSettings);
$('#settings-close').addEventListener('click', closeSettings);

// Clicking the dark backdrop closes the drawer
settingsBackdrop.addEventListener('click', closeSettings);

function openSettings() {
  closeLayersPanel();
  closeDirections();
  closeSearchResults();
  setAddMode(false);

  settingsBackdrop.hidden = false;
  settingsPanel.hidden = false;
  requestAnimationFrame(() => {
    settingsBackdrop.classList.add('open');
    settingsPanel.classList.add('open');
  });
  restaggerSettings();
}

function closeSettings() {
  settingsBackdrop.classList.remove('open');
  settingsPanel.classList.remove('open');
  collapseLanguageList();
  setTimeout(() => {
    settingsBackdrop.hidden = true;
    settingsPanel.hidden = true;
  }, 380);
}

/** Re-trigger the staggered entrance of the settings sections on every open */
function restaggerSettings() {
  const children = [...settingsBody.children];
  children.forEach((el) => {
    el.style.animation = 'none';
  });
  void settingsBody.offsetWidth; // force a reflow so the animation restarts
  children.forEach((el, i) => {
    el.style.animation = `fadeSlideIn 0.35s ease ${i * 60}ms both`;
  });
}

/* --- Language: change anytime --- */
settingsLangBtn.addEventListener('click', () => {
  const open = settingsLangList.hidden;
  settingsLangList.hidden = !open;
  settingsLangBtn.classList.toggle('open', open);
  settingsLangBtn.setAttribute('aria-expanded', String(open));
  if (open) setTimeout(() => settingsLangSearch.focus(), 60);
});

settingsLangSearch.addEventListener('input', () => renderSettingsLanguages(settingsLangSearch.value));

function collapseLanguageList() {
  settingsLangList.hidden = true;
  settingsLangBtn.classList.remove('open');
  settingsLangBtn.setAttribute('aria-expanded', 'false');
}

function renderSettingsLanguageUI() {
  if (state.lang) {
    settingsLangCurrent.textContent = `${state.lang.native} ${state.lang.flag}`;
  }
  renderSettingsLanguages('');
}

function renderSettingsLanguages(filter = '') {
  const query = filter.trim().toLowerCase();
  settingsLangOptions.innerHTML = '';

  const langs = query
    ? LANGUAGES.filter(
        (l) => l.name.toLowerCase().includes(query) || l.native.toLowerCase().includes(query)
      )
    : LANGUAGES;

  langs.forEach((lang, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'settings-lang-option';
    button.dataset.code = lang.code;
    button.style.animationDelay = `${Math.min(index * 15, 300)}ms`;
    if (state.lang && lang.code === state.lang.code) button.classList.add('selected');
    button.innerHTML = `
      <span class="lang-flag" aria-hidden="true">${lang.flag}</span>
      <span class="lang-native">${lang.native}</span>
      <span class="lang-eng">${lang.name}</span>
      <svg class="icon settings-lang-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>
    `;
    button.addEventListener('click', () => changeLanguage(lang.code));
    settingsLangOptions.appendChild(button);
  });
}

/** Change the app language from Settings */
function changeLanguage(code) {
  applyLanguage(LANGUAGES.find((l) => l.code === code) || LANGUAGES[0], true);
  renderSettingsLanguageUI();
  collapseLanguageList();
  toast(state.lang.welcome, 'success');
}

/* --- Map style: same choices as the topbar layers button --- */
function renderSettingsStyles() {
  settingsStylesEl.innerHTML = '';
  Object.entries(CONFIG.mapStyles).forEach(([key, config]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'layer-option';
    button.dataset.style = key;
    button.innerHTML = `
      <span class="layer-swatch layer-swatch--${key}" aria-hidden="true"></span>
      <span class="layer-info">
        <span class="layer-name">${config.label}</span>
        <span class="layer-desc">${t('desc' + key.charAt(0).toUpperCase() + key.slice(1))}</span>
      </span>
      <svg class="icon layer-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>
    `;
    button.addEventListener('click', () => setMapStyle(key));
    settingsStylesEl.appendChild(button);
  });
  updateSettingsStylesUI();
}

function updateSettingsStylesUI() {
  settingsStylesEl.querySelectorAll('.layer-option').forEach((option) => {
    const selected = option.dataset.style === state.style;
    option.classList.toggle('selected', selected);
    option.setAttribute('aria-checked', String(selected));
  });
}

/* --- Preferences --- */
function loadPrefs() {
  let prefs = { persistMarkers: true, reduceMotion: false };
  try {
    const raw = localStorage.getItem(CONFIG.storageKeys.prefs);
    if (raw) prefs = { ...prefs, ...JSON.parse(raw) };
  } catch (error) {
    /* keep defaults */
  }
  return prefs;
}

function savePrefs() {
  try {
    localStorage.setItem(
      CONFIG.storageKeys.prefs,
      JSON.stringify({ persistMarkers: state.persistMarkers, reduceMotion: state.reduceMotion })
    );
  } catch (error) {
    /* storage unavailable */
  }
}

setPersistMarkers.addEventListener('change', () => {
  state.persistMarkers = setPersistMarkers.checked;
  savePrefs();
  toast(
    state.persistMarkers ? t('markersSaved') : t('markersNotSaved'),
    state.persistMarkers ? 'success' : 'info'
  );
});

setReduceMotion.addEventListener('change', () => {
  state.reduceMotion = setReduceMotion.checked;
  document.documentElement.classList.toggle('reduce-motion', state.reduceMotion);
  savePrefs();
  toast(state.reduceMotion ? t('animationsReduced') : t('animationsEnabled'), 'info');
});

/* --- Data: clear everything --- */
let clearArmed = false;
let clearArmTimer = null;

btnClearData.addEventListener('click', () => {
  if (!clearArmed) {
    // First click arms the button; second click confirms
    clearArmed = true;
    btnClearData.textContent = t('clickAgainConfirm');
    btnClearData.classList.add('armed');
    clearArmTimer = setTimeout(() => {
      clearArmed = false;
      btnClearData.textContent = t('clearSavedData');
      btnClearData.classList.remove('armed');
    }, 4000);
    return;
  }

  clearTimeout(clearArmTimer);
  Object.values(CONFIG.storageKeys).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      /* ignore */
    }
  });
  toast(t('dataCleared'), 'success');
  setTimeout(() => location.reload(), 900);
});

/* ==========================================================================
   14. Keyboard shortcuts + startup
   ========================================================================== */
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!layersPanel.hidden) {
    closeLayersPanel();
    return;
  }
  if (!settingsPanel.hidden) {
    closeSettings();
    return;
  }
  if (!directionsEl.hidden) {
    closeDirections();
    return;
  }
  if (!markerModal.hidden) {
    cancelMarkerPlacement();
    return;
  }
  closeSearchResults();
  setAddMode(false);
});

/* --- Start the app --- */
const prefs = loadPrefs();
state.persistMarkers = prefs.persistMarkers;
state.reduceMotion = prefs.reduceMotion;
setPersistMarkers.checked = state.persistMarkers;
setReduceMotion.checked = state.reduceMotion;
document.documentElement.classList.toggle('reduce-motion', state.reduceMotion);

state.style = getInitialStyle();
initLanguage();
createMap();
loadSavedMarkers();
renderSettingsStyles();
renderSettingsLanguageUI();
