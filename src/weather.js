const CACHE_KEY = "sabai-weather";
const TTL_MS = 45 * 60 * 1000;

export const MONTHLY_CLIMATE = {
  andaman: [
    { high: 32, low: 23 }, { high: 33, low: 23 }, { high: 34, low: 24 }, { high: 34, low: 25 },
    { high: 32, low: 25 }, { high: 31, low: 25 }, { high: 31, low: 24 }, { high: 31, low: 24 },
    { high: 31, low: 24 }, { high: 31, low: 24 }, { high: 31, low: 24 }, { high: 31, low: 23 },
  ],
  gulf: [
    { high: 30, low: 24 }, { high: 31, low: 25 }, { high: 32, low: 25 }, { high: 33, low: 26 },
    { high: 33, low: 26 }, { high: 32, low: 26 }, { high: 32, low: 25 }, { high: 32, low: 25 },
    { high: 32, low: 25 }, { high: 31, low: 24 }, { high: 30, low: 24 }, { high: 29, low: 24 },
  ],
  north: [
    { high: 29, low: 14 }, { high: 32, low: 16 }, { high: 35, low: 19 }, { high: 36, low: 22 },
    { high: 34, low: 23 }, { high: 32, low: 23 }, { high: 31, low: 23 }, { high: 31, low: 23 },
    { high: 31, low: 22 }, { high: 31, low: 21 }, { high: 29, low: 18 }, { high: 28, low: 15 },
  ],
  isan: [
    { high: 30, low: 16 }, { high: 33, low: 18 }, { high: 36, low: 22 }, { high: 36, low: 24 },
    { high: 34, low: 24 }, { high: 33, low: 24 }, { high: 32, low: 24 }, { high: 32, low: 24 },
    { high: 32, low: 23 }, { high: 31, low: 22 }, { high: 30, low: 19 }, { high: 29, low: 16 },
  ],
  central: [
    { high: 32, low: 21 }, { high: 33, low: 23 }, { high: 34, low: 25 }, { high: 35, low: 26 },
    { high: 34, low: 26 }, { high: 33, low: 25 }, { high: 33, low: 25 }, { high: 33, low: 25 },
    { high: 32, low: 25 }, { high: 32, low: 24 }, { high: 32, low: 23 }, { high: 31, low: 21 },
  ],
  east: [
    { high: 31, low: 23 }, { high: 32, low: 24 }, { high: 33, low: 25 }, { high: 33, low: 26 },
    { high: 32, low: 25 }, { high: 31, low: 25 }, { high: 31, low: 25 }, { high: 31, low: 25 },
    { high: 31, low: 24 }, { high: 31, low: 24 }, { high: 31, low: 23 }, { high: 30, low: 22 },
  ],
};

const CONDITIONS = {
  0: { icon: "☀️", en: "Clear", he: "בהיר", es: "Despejado", ru: "Ясно" },
  1: { icon: "🌤️", en: "Mostly clear", he: "בהיר ברובו", es: "Casi despejado", ru: "Преимущественно ясно" },
  2: { icon: "⛅", en: "Partly cloudy", he: "מעונן חלקית", es: "Parcialmente nublado", ru: "Переменная облачность" },
  3: { icon: "☁️", en: "Cloudy", he: "מעונן", es: "Nublado", ru: "Облачно" },
  45: { icon: "🌫️", en: "Fog", he: "ערפל", es: "Niebla", ru: "Туман" },
  48: { icon: "🌫️", en: "Fog", he: "ערפל", es: "Niebla", ru: "Туман" },
  51: { icon: "🌦️", en: "Light drizzle", he: "טפטוף קל", es: "Llovizna ligera", ru: "Лёгкая морось" },
  53: { icon: "🌦️", en: "Drizzle", he: "טפטוף", es: "Llovizna", ru: "Морось" },
  55: { icon: "🌧️", en: "Heavy drizzle", he: "טפטוף חזק", es: "Llovizna intensa", ru: "Сильная морось" },
  61: { icon: "🌧️", en: "Light rain", he: "גשם קל", es: "Lluvia ligera", ru: "Небольшой дождь" },
  63: { icon: "🌧️", en: "Rain", he: "גשם", es: "Lluvia", ru: "Дождь" },
  65: { icon: "🌧️", en: "Heavy rain", he: "גשם חזק", es: "Lluvia fuerte", ru: "Сильный дождь" },
  80: { icon: "🌦️", en: "Showers", he: "ממטרים", es: "Chubascos", ru: "Ливни" },
  81: { icon: "🌧️", en: "Showers", he: "ממטרים", es: "Chubascos", ru: "Ливни" },
  82: { icon: "⛈️", en: "Heavy showers", he: "ממטרים חזקים", es: "Chubascos fuertes", ru: "Сильные ливни" },
  95: { icon: "⛈️", en: "Thunderstorm", he: "סופת רעמים", es: "Tormenta", ru: "Гроза" },
  96: { icon: "⛈️", en: "Thunderstorm", he: "סופת רעמים", es: "Tormenta", ru: "Гроза" },
  99: { icon: "⛈️", en: "Thunderstorm", he: "סופת רעמים", es: "Tormenta", ru: "Гроза" },
};

export function weatherCondition(code, lang = "en") {
  const row = CONDITIONS[code] || CONDITIONS[3];
  return { icon: row.icon, label: row[lang] || row.en };
}

function cacheKey(lat, lng) {
  return `${Number(lat).toFixed(3)},${Number(lng).toFixed(3)}`;
}

function readCache() {
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

function writeCache(all) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(all));
  } catch {
    /* ignore quota */
  }
}

export function cachedWeather(lat, lng) {
  const entry = readCache()[cacheKey(lat, lng)];
  return entry?.data || null;
}

export async function loadWeather(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const key = cacheKey(lat, lng);
  const all = readCache();
  const cached = all[key];
  if (cached?.data && Date.now() - cached.at < TTL_MS) return cached.data;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lng)}` +
    `&current=temperature_2m,weather_code` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code` +
    `&timezone=Asia%2FBangkok&forecast_days=7`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("weather");
    const data = await response.json();
    all[key] = { at: Date.now(), data };
    writeCache(all);
    return data;
  } catch {
    return cached?.data || null;
  } finally {
    window.clearTimeout(timer);
  }
}

export function monthlyClimate(region, month) {
  return MONTHLY_CLIMATE[region]?.[month - 1] || { high: 32, low: 24 };
}
