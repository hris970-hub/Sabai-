const PRICE = {
  hotels: { en: "฿฿ · 2,500–6,000 THB / night", he: "฿฿ · 2,500–6,000 ฿ ללילה", es: "฿฿ · 2.500–6.000 THB / noche", ru: "฿฿ · 2 500–6 000 THB / ночь" },
  restaurants: { en: "฿ · 80–250 THB", he: "฿ · 80–250 ฿", es: "฿ · 80–250 THB", ru: "฿ · 80–250 THB" },
  bars: { en: "฿฿ · 180–450 THB", he: "฿฿ · 180–450 ฿", es: "฿฿ · 180–450 THB", ru: "฿฿ · 180–450 THB" },
  clubs: { en: "฿฿ · 300–800 THB", he: "฿฿ · 300–800 ฿", es: "฿฿ · 300–800 THB", ru: "฿฿ · 300–800 THB" },
  diving: { en: "฿฿฿ · 2,500–4,500 THB / day", he: "฿฿฿ · 2,500–4,500 ฿ ליום", es: "฿฿฿ · 2.500–4.500 THB / día", ru: "฿฿฿ · 2 500–4 500 THB / день" },
  beaches: { en: "Free · beach chairs ฿ · 50–150 THB", he: "חינם · כיסאות חוף ฿ · 50–150 ฿", es: "Gratis · hamacas ฿ · 50–150 THB", ru: "Бесплатно · шезлонги ฿ · 50–150 THB" },
  spas: { en: "฿฿ · 400–1,200 THB", he: "฿฿ · 400–1,200 ฿", es: "฿฿ · 400–1.200 THB", ru: "฿฿ · 400–1 200 THB" },
  markets: { en: "฿ · 40–200 THB", he: "฿ · 40–200 ฿", es: "฿ · 40–200 THB", ru: "฿ · 40–200 THB" },
  chabad: { en: "Meals by registration", he: "ארוחות בהרשמה", es: "Comidas con registro", ru: "Трапезы по записи" },
  attractions: { en: "฿ · 50–400 THB · parks often 200–400 THB", he: "฿ · 50–400 ฿ · פארקים לרוב 200–400 ฿", es: "฿ · 50–400 THB · parques suele 200–400 THB", ru: "฿ · 50–400 THB · парки обычно 200–400 THB" },
};

const HOURS = {
  hotels: { en: "Check-in from 14:00 · reception 24h", he: "כניסה מ־14:00 · קבלה 24 שעות", es: "Entrada desde las 14:00 · recepción 24 h", ru: "Заезд с 14:00 · стойка 24 часа" },
  restaurants: { en: "Typically 11:00–22:00", he: "בדרך כלל 11:00–22:00", es: "Suele abrir 11:00–22:00", ru: "Обычно 11:00–22:00" },
  bars: { en: "Typically 17:00–01:00", he: "בדרך כלל 17:00–01:00", es: "Suele abrir 17:00–01:00", ru: "Обычно 17:00–01:00" },
  clubs: { en: "Typically 22:00–late", he: "בדרך כלל 22:00 עד מאוחר", es: "Suele abrir 22:00 hasta tarde", ru: "Обычно с 22:00 допоздна" },
  diving: { en: "Boats usually 07:30–16:00", he: "הסירות בדרך כלל 07:30–16:00", es: "Barcas normalmente 07:30–16:00", ru: "Лодки обычно 07:30–16:00" },
  beaches: { en: "Open daylight hours", he: "פתוח בשעות האור", es: "Abierto de día", ru: "Открыт в светлое время" },
  spas: { en: "Typically 10:00–21:00", he: "בדרך כלל 10:00–21:00", es: "Suele abrir 10:00–21:00", ru: "Обычно 10:00–21:00" },
  markets: { en: "See local market hours", he: "ראו שעות שוק מקומיות", es: "Consulta el horario local", ru: "Смотрите местные часы рынка" },
  chabad: { en: "Hours change · confirm before Shabbat", he: "השעות משתנות · אשרו לפני שבת", es: "El horario cambia · confirma antes de Shabat", ru: "Часы меняются · уточните до Шаббата" },
  attractions: { en: "Typically 08:00–17:00", he: "בדרך כלל 08:00–17:00", es: "Suele abrir 08:00–17:00", ru: "Обычно 08:00–17:00" },
};

const OVERRIDE = {
  "jay-fai": {
    price: { en: "฿฿฿ · 1,000–2,000 THB", he: "฿฿฿ · 1,000–2,000 ฿", es: "฿฿฿ · 1.000–2.000 THB", ru: "฿฿฿ · 1 000–2 000 THB" },
    hours: { en: "Wed–Mon 14:00–20:00 · closed Tue", he: "ד׳–ב׳ 14:00–20:00 · סגור בג׳", es: "Mié–lun 14:00–20:00 · cierra mar", ru: "Ср–пн 14:00–20:00 · вт выходной" },
  },
  thipsamai: {
    price: { en: "฿ · 80–180 THB", he: "฿ · 80–180 ฿", es: "฿ · 80–180 THB", ru: "฿ · 80–180 THB" },
    hours: { en: "Typically 17:00–00:00", he: "בדרך כלל 17:00–00:00", es: "Suele abrir 17:00–00:00", ru: "Обычно 17:00–00:00" },
  },
  "khao-soi-khun-yai": {
    price: { en: "฿ · 60–120 THB", he: "฿ · 60–120 ฿", es: "฿ · 60–120 THB", ru: "฿ · 60–120 THB" },
    hours: { en: "Morning until the pot is gone", he: "בוקר עד שהסיר נגמר", es: "Por la mañana hasta que se acaba", ru: "Утром, пока не закончится кастрюля" },
  },
  "capella-bangkok": {
    price: { en: "฿฿฿ · 15,000+ THB / night", he: "฿฿฿ · 15,000+ ฿ ללילה", es: "฿฿฿ · 15.000+ THB / noche", ru: "฿฿฿ · 15 000+ THB / ночь" },
  },
  "the-siam": {
    price: { en: "฿฿฿ · 12,000+ THB / night", he: "฿฿฿ · 12,000+ ฿ ללילה", es: "฿฿฿ · 12.000+ THB / noche", ru: "฿฿฿ · 12 000+ THB / ночь" },
  },
  "four-seasons-samui": {
    price: { en: "฿฿฿ · 18,000+ THB / night", he: "฿฿฿ · 18,000+ ฿ ללילה", es: "฿฿฿ · 18.000+ THB / noche", ru: "฿฿฿ · 18 000+ THB / ночь" },
  },
  rayavadee: {
    price: { en: "฿฿฿ · 16,000+ THB / night", he: "฿฿฿ · 16,000+ ฿ ללילה", es: "฿฿฿ · 16.000+ THB / noche", ru: "฿฿฿ · 16 000+ THB / ночь" },
  },
  "dining-on-the-rocks": {
    price: { en: "฿฿฿ · 1,500+ THB", he: "฿฿฿ · 1,500+ ฿", es: "฿฿฿ · 1.500+ THB", ru: "฿฿฿ · 1 500+ THB" },
    hours: { en: "Dinner from 18:00 · book sunset", he: "ארוחת ערב מ־18:00 · הזמינו שקיעה", es: "Cena desde 18:00 · reserva el atardecer", ru: "Ужин с 18:00 · бронируйте закат" },
  },
  "bamboo-bar": {
    price: { en: "฿฿฿ · 450–900 THB", he: "฿฿฿ · 450–900 ฿", es: "฿฿฿ · 450–900 THB", ru: "฿฿฿ · 450–900 THB" },
  },
  "teens-of-thailand": {
    price: { en: "฿฿ · 350–550 THB", he: "฿฿ · 350–550 ฿", es: "฿฿ · 350–550 THB", ru: "฿฿ · 350–550 THB" },
    hours: { en: "Typically 19:00–01:00", he: "בדרך כלל 19:00–01:00", es: "Suele abrir 19:00–01:00", ru: "Обычно 19:00–01:00" },
  },
  "err-bangkok": {
    price: { en: "฿฿฿ · 1,500+ THB", he: "฿฿฿ · 1,500+ ฿", es: "฿฿฿ · 1.500+ THB", ru: "฿฿฿ · 1 500+ THB" },
  },
  "chatuchak-market": {
    hours: { en: "Sat–Sun 09:00–18:00", he: "שבת–ראשון 09:00–18:00", es: "Sáb–dom 09:00–18:00", ru: "Сб–вс 09:00–18:00" },
  },
  "warorot-market": {
    hours: { en: "Typically 06:00–17:00", he: "בדרך כלל 06:00–17:00", es: "Suele abrir 06:00–17:00", ru: "Обычно 06:00–17:00" },
  },
  "pai-walking-street": {
    hours: { en: "Evenings from about 17:00", he: "בערבים בערך מ־17:00", es: "Por la tarde desde las 17:00", ru: "Вечером примерно с 17:00" },
  },
};

const BEACH_PRICE = {
  en: "Free · sunbeds about 100–200 THB",
  he: "חינם · מיטות שיזוף בערך 100–200 ฿",
  es: "Gratis · hamacas unos 100–200 THB",
  ru: "Бесплатно · шезлонги около 100–200 THB",
};
const BEACH_HOURS = {
  en: "Open 24 hours · swim in daylight",
  he: "פתוח 24 שעות · רחצה בשעות האור",
  es: "Abierto 24 horas · baño de día",
  ru: "Открыт круглосуточно · купание днём",
};
const PUBLIC_BEACHES = [
  "kata-beach",
  "sai-kaew-beach",
  "klong-chao-beach",
  "long-beach-phi-phi",
  "long-beach-lanta",
  "nang-thong-beach",
  "pattaya-beach-lipe",
  "railay-west",
  "chaweng-beach",
  "bottle-beach",
  "sairee-beach",
  "hua-hin-beach",
  "jomtien-beach",
  "white-sand-chang",
];
for (const id of PUBLIC_BEACHES) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), price: BEACH_PRICE, hours: BEACH_HOURS };
}
OVERRIDE["maya-bay"] = {
  price: {
    en: "฿ · park fee about 400 THB",
    he: "฿ · דמי פארק בערך 400 ฿",
    es: "฿ · tasa del parque unos 400 THB",
    ru: "฿ · сбор парка около 400 THB",
  },
  hours: {
    en: "Typically 07:00–16:00 · check park notices",
    he: "בדרך כלל 07:00–16:00 · בדקו הודעות פארק",
    es: "Suele abrir 07:00–16:00 · consulta avisos del parque",
    ru: "Обычно 07:00–16:00 · смотрите объявления парка",
  },
};

function pick(map, lang) {
  if (!map) return "";
  return map[lang] || map.en || "";
}

// Prices are stored as THB text ("฿฿ · 2,500–6,000 THB / night") but shown in
// the reader's currency: dollars in English, shekels in Hebrew. Rates are
// THB-based (1 THB = rate USD/ILS), matching state.fxRates in main.js; the
// fallbacks mirror FX_DEFAULTS there for when live rates are unavailable.
const FX_FALLBACK = { USD: 0.028, ILS: 0.103 };

export function displayCurrency(lang) {
  return lang === "he" ? { code: "ILS", symbol: "₪" } : { code: "USD", symbol: "$" };
}

function formatConverted(thb, rate, symbol) {
  const value = thb * rate;
  let text;
  if (value < 1) text = value.toFixed(2);
  else if (value < 10) text = value.toFixed(1).replace(/\.0$/, "");
  else if (value < 100) text = String(Math.round(value));
  else if (value < 1000) text = String(Math.round(value / 5) * 5);
  else text = String(Math.round(value / 10) * 10);
  const [whole, fraction] = text.split(".");
  const grouped = Number(whole).toLocaleString("en-US");
  return symbol + (fraction ? `${grouped}.${fraction}` : grouped);
}

// Convert every THB amount in a display string ("80–250 THB", "15,000+ THB",
// "400 ฿") to the language's currency, and price-level marks (฿/฿฿/฿฿฿) to
// the matching symbol ($/$$/$$$ or ₪/₪₪/₪₪₪). Text without THB amounts is
// returned unchanged.
export function convertPriceText(text, lang, rates) {
  const { code, symbol } = displayCurrency(lang);
  const rate = Number(rates?.[code]) > 0 ? Number(rates[code]) : FX_FALLBACK[code];
  const amount = (raw) => formatConverted(Number(raw.replaceAll(",", "")), rate, symbol);
  return String(text || "")
    .replace(
      /\bTHB\s*(\d[\d,]*(?:\.\d+)?)(\s*[–-]\s*(\d[\d,]*(?:\.\d+)?))?(\+)?/g,
      (_, first, range, second, plus) =>
        amount(first) + (range ? `–${amount(second)}` : "") + (plus || ""),
    )
    .replace(
      /(\d[\d,]*(?:\.\d+)?)(\s*[–-]\s*(\d[\d,]*(?:\.\d+)?))?(\+)?\s*(?:THB|฿)/g,
      (_, first, range, second, plus) =>
        amount(first) + (range ? `–${amount(second)}` : "") + (plus || ""),
    )
    .replace(/฿+/g, (run) => symbol.repeat(run.length))
    .replace(/\bTHB\b/g, code);
}

// Pass rates === null for the raw internal THB text (planner price parsing).
export function placePrice(place, lang, rates) {
  const raw = pick(OVERRIDE[place.id]?.price, lang) || pick(PRICE[place.category], lang);
  return rates === null ? raw : convertPriceText(raw, lang, rates);
}

export function placeHours(place, lang) {
  return pick(OVERRIDE[place.id]?.hours, lang) || pick(HOURS[place.category], lang);
}

// "Probably open now" status, computed from the English hours text (the
// canonical wording) against the current time in Thailand, whatever the
// reader's own timezone is. Hours are approximate — mostly per category —
// so the UI hedges ("probably") and shows a disclaimer. Truly vague hours
// (generic markets, Chabad, "until the pot is gone") return null and the UI
// shows no status at all rather than guessing.

const DAY_INDEX = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

function thailandNow(now) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Bangkok",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  return {
    day: DAY_INDEX[get("weekday").slice(0, 3).toLowerCase()],
    minutes: hour * 60 + minute,
    time: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
  };
}

function parseHoursText(text) {
  const lower = text.toLowerCase();
  if (/see local|hours change|confirm before|until the pot|morning until/.test(lower)) return null;
  if (/24 hours|reception 24h|open 24/.test(lower)) return { alwaysOpen: true };

  // Day restrictions: "Wed–Mon ... · closed Tue", "Sat–Sun 09:00–18:00".
  let allowedDays = null;
  const range = lower.match(/\b(sun|mon|tue|wed|thu|fri|sat)\s*[–-]\s*(sun|mon|tue|wed|thu|fri|sat)\b/);
  if (range) {
    allowedDays = new Set();
    let day = DAY_INDEX[range[1]];
    for (let i = 0; i < 7; i += 1) {
      allowedDays.add(day);
      if (day === DAY_INDEX[range[2]]) break;
      day = (day + 1) % 7;
    }
  }
  const closed = lower.match(/closed\s+(sun|mon|tue|wed|thu|fri|sat)\b/);
  if (closed) {
    allowedDays = allowedDays || new Set([0, 1, 2, 3, 4, 5, 6]);
    allowedDays.delete(DAY_INDEX[closed[1]]);
  }

  const toMinutes = (hour, minute) => Number(hour) * 60 + Number(minute);
  let open = null;
  let close = null;
  const times = lower.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  const late = lower.match(/(\d{1,2}):(\d{2})\s*[–-]\s*late/);
  const from = lower.match(/(?:from|about)\s*(\d{1,2}):(\d{2})/);
  if (times) {
    open = toMinutes(times[1], times[2]);
    close = toMinutes(times[3], times[4]);
  } else if (late) {
    open = toMinutes(late[1], late[2]);
    close = 2 * 60; // "22:00–late" — assume 02:00
  } else if (/daylight/.test(lower)) {
    open = 6 * 60;
    close = 18 * 60 + 30;
  } else if (from) {
    open = toMinutes(from[1], from[2]);
    close = 23 * 60; // dinner / evenings, no stated close
  } else {
    return null;
  }
  if (close <= open) close += 24 * 60; // overnight, incl. "–00:00"
  return { open, close, allowedDays };
}

function formatMinutes(minutes) {
  const wrapped = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
}

// Returns null when the hours are too vague to judge, otherwise
// { state: "open" | "closing-soon" | "closed", closesAt, opensAt,
//   opensInDays, opensWeekday, thailandTime }.
export function placeOpenStatus(place, now = new Date()) {
  const text = pick(OVERRIDE[place.id]?.hours, "en") || pick(HOURS[place.category], "en");
  const parsed = parseHoursText(text);
  if (!parsed) return null;
  const thai = thailandNow(now);
  const base = { thailandTime: thai.time, closesAt: null, opensAt: null, opensInDays: null, opensWeekday: null };
  if (parsed.alwaysOpen) return { ...base, state: "open" };

  const { open, close, allowedDays } = parsed;
  const dayAllowed = (day) => !allowedDays || allowedDays.has(((day % 7) + 7) % 7);
  // A session that started yesterday can still be running after midnight.
  for (const offset of [-1, 0]) {
    if (!dayAllowed(thai.day + offset)) continue;
    const nowAbs = thai.minutes - offset * 24 * 60;
    if (nowAbs >= open && nowAbs < close) {
      const closesAt = formatMinutes(close);
      return close - nowAbs <= 60
        ? { ...base, state: "closing-soon", closesAt }
        : { ...base, state: "open", closesAt };
    }
  }
  for (let offset = 0; offset <= 7; offset += 1) {
    if (!dayAllowed(thai.day + offset)) continue;
    if (offset * 24 * 60 + open > thai.minutes) {
      return {
        ...base,
        state: "closed",
        opensAt: formatMinutes(open),
        opensInDays: offset,
        opensWeekday: (thai.day + offset) % 7,
      };
    }
  }
  return { ...base, state: "closed" };
}

export function mapsUrl(place) {
  const lat = place.lat;
  const lng = place.lng ?? place.lon;
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  const query = `${place.name.en} ${place.area.en} Thailand`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
