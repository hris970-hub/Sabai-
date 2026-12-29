import { convertPriceText, placePrice, placePriceLevel } from "./place-meta.js";
import { hotelStars } from "./place-filters.js";

export const TRIP_LENGTHS = [5, 7, 10, 14, 21];
export const TRIP_STYLES = ["couples", "family", "backpacker", "mix"];
export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const MONTH_NAMES = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  he: ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"],
  es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  ru: ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"],
};

export const REGIONS = {
  andaman: ["phuket", "krabi", "koh-phi-phi", "koh-lanta", "koh-lipe", "khao-lak", "khao-sok"],
  gulf: ["koh-samui", "koh-phangan", "koh-tao"],
  north: ["chiang-mai", "chiang-rai", "pai", "sukhothai"],
  isan: ["khao-yai", "udon-thani", "khon-kaen", "ubon-ratchathani", "chiang-khan", "buriram", "nakhon-phanom"],
  central: ["bangkok", "ayutthaya", "kanchanaburi", "hua-hin", "pattaya"],
  east: ["koh-chang", "koh-samet", "koh-kood"],
};

const ANDAMAN = {
  1: "peak", 2: "peak", 3: "peak", 4: "shoulder", 5: "rainy", 6: "rainy",
  7: "rainy", 8: "rainy", 9: "rainy", 10: "shoulder", 11: "peak", 12: "peak",
};
const GULF = {
  1: "peak", 2: "peak", 3: "peak", 4: "peak", 5: "shoulder", 6: "peak",
  7: "peak", 8: "shoulder", 9: "shoulder", 10: "rainy", 11: "rainy", 12: "rainy",
};
const NORTH = {
  1: "peak", 2: "peak", 3: "shoulder", 4: "shoulder", 5: "shoulder", 6: "rainy",
  7: "rainy", 8: "rainy", 9: "rainy", 10: "shoulder", 11: "peak", 12: "peak",
};
const ISAN = NORTH;
const CENTRAL = {
  1: "peak", 2: "peak", 3: "shoulder", 4: "shoulder", 5: "rainy", 6: "rainy",
  7: "rainy", 8: "rainy", 9: "rainy", 10: "shoulder", 11: "peak", 12: "peak",
};
const EAST = {
  1: "peak", 2: "peak", 3: "peak", 4: "shoulder", 5: "rainy", 6: "rainy",
  7: "rainy", 8: "rainy", 9: "rainy", 10: "shoulder", 11: "peak", 12: "peak",
};

const SEASON_BY_REGION = { andaman: ANDAMAN, gulf: GULF, north: NORTH, isan: ISAN, central: CENTRAL, east: EAST };

export function regionForDestination(id) {
  for (const [region, ids] of Object.entries(REGIONS)) {
    if (ids.includes(id)) return region;
  }
  return "central";
}

export function seasonStatus(region, month) {
  return SEASON_BY_REGION[region]?.[month] || "shoulder";
}

export function monthGuide(month) {
  return Object.keys(REGIONS).map((region) => ({
    region,
    status: seasonStatus(region, month),
    destinations: REGIONS[region],
  }));
}

export function monthName(month, lang = "en") {
  const names = MONTH_NAMES[lang] || MONTH_NAMES.en;
  return names[month - 1] || String(month);
}

const TRANSIT = {
  "bangkok|chiang-mai": { mode: "flight", hours: "1h 15m", cost: "1,200–2,800 THB" },
  "bangkok|pai": { mode: "flight", hours: "via Chiang Mai · flight 1h 15m + van 3h", cost: "1,400–3,000 THB" },
  "bangkok|phuket": { mode: "flight", hours: "1h 25m", cost: "1,400–3,200 THB" },
  "bangkok|krabi": { mode: "flight", hours: "1h 25m", cost: "1,400–3,000 THB" },
  "bangkok|koh-samui": { mode: "flight", hours: "1h 15m", cost: "2,200–4,500 THB" },
  "bangkok|koh-phangan": { mode: "ferry", hours: "flight + ferry, 4–6h", cost: "2,400–4,800 THB" },
  "bangkok|khao-yai": { mode: "van", hours: "2.5–3.5h", cost: "250–600 THB" },
  "bangkok|udon-thani": { mode: "flight", hours: "1h 10m", cost: "1,200–2,600 THB" },
  "bangkok|khon-kaen": { mode: "train", hours: "6–8h", cost: "400–1,200 THB" },
  "bangkok|ubon-ratchathani": { mode: "flight", hours: "1h 10m", cost: "1,300–2,800 THB" },
  "bangkok|chiang-khan": { mode: "van", hours: "8–10h", cost: "500–900 THB" },
  "chiang-mai|pai": { mode: "van", hours: "3–4h, 762 curves", cost: "150–250 THB" },
  "chiang-mai|chiang-rai": { mode: "van", hours: "3–3.5h", cost: "200–350 THB" },
  "phuket|koh-phi-phi": { mode: "ferry", hours: "1.5–2h", cost: "400–700 THB" },
  "phuket|koh-lanta": { mode: "van", hours: "ferry + van, 4–5h", cost: "500–900 THB" },
  "phuket|krabi": { mode: "van", hours: "ferry + van, 3–4h", cost: "400–800 THB" },
  "krabi|koh-phi-phi": { mode: "ferry", hours: "1.5–2h", cost: "350–650 THB" },
  "krabi|koh-lanta": { mode: "van", hours: "2–3h", cost: "350–600 THB" },
  "koh-samui|koh-phangan": { mode: "ferry", hours: "30–50m", cost: "200–400 THB" },
  "koh-samui|koh-tao": { mode: "ferry", hours: "1.5–2.5h", cost: "500–800 THB" },
  "koh-phangan|koh-tao": { mode: "ferry", hours: "1–1.5h", cost: "400–700 THB" },
  "khao-yai|khon-kaen": { mode: "van", hours: "3–4h", cost: "250–450 THB" },
  "khon-kaen|udon-thani": { mode: "van", hours: "1.5–2h", cost: "120–250 THB" },
  "udon-thani|chiang-khan": { mode: "van", hours: "3.5–4.5h", cost: "200–350 THB" },
  "khon-kaen|ubon-ratchathani": { mode: "van", hours: "4–5h", cost: "250–450 THB" },
  "bangkok|ayutthaya": { mode: "train", hours: "1.5–2h", cost: "20–350 THB" },
  "bangkok|kanchanaburi": { mode: "van", hours: "2.5–3.5h", cost: "120–250 THB" },
  "bangkok|hua-hin": { mode: "van", hours: "3–4h", cost: "180–350 THB" },
  "bangkok|koh-chang": { mode: "van", hours: "van + ferry, 6–7h", cost: "400–800 THB" },
  "koh-lanta|koh-lipe": { mode: "ferry", hours: "4–6h", cost: "1,200–1,800 THB" },
};

function pairKey(a, b) {
  return [a, b].sort().join("|");
}

const TRANSIT_INDEX = {};
for (const [key, value] of Object.entries(TRANSIT)) {
  const [a, b] = key.split("|");
  TRANSIT_INDEX[pairKey(a, b)] = value;
}

export const AIRPORTS = {
  bangkok: { codes: ["BKK", "DMK"], name: { en: "Suvarnabhumi / Don Mueang", he: "סוברנבהומי / דון מואנג", es: "Suvarnabhumi / Don Mueang", ru: "Суварнабхуми / Донмыанг" } },
  "chiang-mai": { codes: ["CNX"], name: { en: "Chiang Mai International", he: "נמל התעופה צ'יאנג מאי", es: "Aeropuerto de Chiang Mai", ru: "Аэропорт Чиангмай" } },
  "chiang-rai": { codes: ["CEI"], name: { en: "Mae Fah Luang", he: "מה פה לואנג", es: "Mae Fah Luang", ru: "Ме Фа Луанг" } },
  sukhothai: { codes: ["THS"], name: { en: "Sukhothai Airport", he: "נמל התעופה סוכותאי", es: "Aeropuerto de Sukhothai", ru: "Аэропорт Сукхотай" } },
  phuket: { codes: ["HKT"], name: { en: "Phuket International", he: "נמל התעופה פוקט", es: "Aeropuerto de Phuket", ru: "Аэропорт Пхукет" } },
  krabi: { codes: ["KBV"], name: { en: "Krabi International", he: "נמל התעופה קראבי", es: "Aeropuerto de Krabi", ru: "Аэропорт Краби" } },
  "koh-samui": { codes: ["USM"], name: { en: "Samui Airport", he: "נמל התעופה סמוי", es: "Aeropuerto de Samui", ru: "Аэропорт Самуи" } },
  "udon-thani": { codes: ["UTH"], name: { en: "Udon Thani International", he: "נמל התעופה אודון תאני", es: "Aeropuerto de Udon Thani", ru: "Аэропорт Удонтхани" } },
  "khon-kaen": { codes: ["KKC"], name: { en: "Khon Kaen Airport", he: "נמל התעופה קון קן", es: "Aeropuerto de Khon Kaen", ru: "Аэропорт Кхонкэн" } },
  "ubon-ratchathani": { codes: ["UBP"], name: { en: "Ubon Ratchathani Airport", he: "נמל התעופה אובון", es: "Aeropuerto de Ubon", ru: "Аэропорт Убон" } },
  "hua-hin": { codes: ["HHQ"], name: { en: "Hua Hin Airport", he: "נמל התעופה הואה הין", es: "Aeropuerto de Hua Hin", ru: "Аэропорт Хуахин" } },
  pattaya: { codes: ["UTP"], name: { en: "U-Tapao", he: "או-טפאו", es: "U-Tapao", ru: "Утапао" } },
  buriram: { codes: ["BFV"], name: { en: "Buriram Airport", he: "נמל התעופה בוריראם", es: "Aeropuerto de Buriram", ru: "Аэропорт Бурирам" } },
  "nakhon-phanom": { codes: ["KOP"], name: { en: "Nakhon Phanom Airport", he: "נמל התעופה נקהון פאנום", es: "Aeropuerto de Nakhon Phanom", ru: "Аэропорт Накхонпханом" } },
};

const GATEWAYS = {
  pai: { airportId: "chiang-mai", onwardMode: "van", onwardHours: "3–4h" },
  "koh-phangan": { airportId: "koh-samui", altCodes: ["URT"], onwardMode: "ferry", onwardHours: "30–50m" },
  "koh-tao": { airportId: "koh-samui", onwardMode: "ferry", onwardHours: "1.5–2.5h" },
  "koh-phi-phi": { airportId: "phuket", altAirportId: "krabi", onwardMode: "ferry", onwardHours: "1.5–2h" },
  "koh-lanta": { airportId: "krabi", onwardMode: "van", onwardHours: "2–3h" },
  "koh-lipe": { airportId: "phuket", onwardMode: "ferry", onwardHours: "4–6h" },
  "khao-lak": { airportId: "phuket", onwardMode: "van", onwardHours: "1.5–2h" },
  "khao-sok": { airportId: "phuket", altCodes: ["URT"], onwardMode: "van", onwardHours: "2–3h" },
  ayutthaya: { airportId: "bangkok", onwardMode: "train", onwardHours: "1.5–2h" },
  kanchanaburi: { airportId: "bangkok", onwardMode: "van", onwardHours: "2.5–3.5h" },
  "khao-yai": { airportId: "bangkok", onwardMode: "van", onwardHours: "2.5–3.5h" },
  "chiang-khan": { airportId: "udon-thani", altCodes: ["LOE"], onwardMode: "van", onwardHours: "3.5–4.5h" },
  "koh-chang": { airportId: "bangkok", altCodes: ["TDX"], onwardMode: "van", onwardHours: "van + ferry 6–7h" },
  "koh-samet": { airportId: "bangkok", onwardMode: "van", onwardHours: "van + ferry 3.5–4.5h" },
  "koh-kood": { airportId: "bangkok", altCodes: ["TDX"], onwardMode: "van", onwardHours: "van + ferry 6–8h" },
};

const FLIGHT_TIMES = {
  "bangkok|chiang-mai": "1h 15m",
  "bangkok|chiang-rai": "1h 25m",
  "bangkok|sukhothai": "1h 10m",
  "bangkok|phuket": "1h 25m",
  "bangkok|krabi": "1h 25m",
  "bangkok|koh-samui": "1h 15m",
  "bangkok|udon-thani": "1h 10m",
  "bangkok|khon-kaen": "1h 05m",
  "bangkok|ubon-ratchathani": "1h 10m",
  "bangkok|hua-hin": "45m",
  "bangkok|buriram": "1h 00m",
  "bangkok|nakhon-phanom": "1h 10m",
  "chiang-mai|phuket": "2h 05m",
  "chiang-mai|krabi": "2h 10m",
  "chiang-mai|koh-samui": "2h 00m",
  "chiang-mai|udon-thani": "1h 15m",
  "phuket|koh-samui": "1h 10m",
  "phuket|krabi": "40m",
  "krabi|koh-samui": "1h 05m",
};

function airportFor(destinationId) {
  if (AIRPORTS[destinationId]) {
    return { destinationId, ...AIRPORTS[destinationId], via: false };
  }
  const gate = GATEWAYS[destinationId];
  if (!gate) return null;
  const airport = AIRPORTS[gate.airportId];
  if (!airport) return null;
  return {
    destinationId: gate.airportId,
    ...airport,
    via: true,
    onwardMode: gate.onwardMode,
    onwardHours: gate.onwardHours,
    altCodes: gate.altCodes || [],
    altAirportId: gate.altAirportId || "",
  };
}

function flightDuration(fromId, toId) {
  return FLIGHT_TIMES[pairKey(fromId, toId)] || FLIGHT_TIMES[`${fromId}|${toId}`] || FLIGHT_TIMES[`${toId}|${fromId}`] || "1–2h";
}

function parseDurationMinutes(text) {
  const raw = String(text || "").toLowerCase();
  const rangeH = raw.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*h/);
  if (rangeH) return { min: Number(rangeH[1]) * 60, max: Number(rangeH[2]) * 60 };
  const hm = raw.match(/(\d+)\s*h(?:\s*(\d+)\s*m)?/);
  if (hm) {
    const mins = Number(hm[1]) * 60 + Number(hm[2] || 0);
    return { min: mins, max: mins };
  }
  const rangeM = raw.match(/(\d+)\s*[–-]\s*(\d+)\s*m\b/);
  if (rangeM) return { min: Number(rangeM[1]), max: Number(rangeM[2]) };
  const onlyM = raw.match(/(\d+)\s*m\b/);
  if (onlyM) return { min: Number(onlyM[1]), max: Number(onlyM[1]) };
  return null;
}

function formatHourRange(minMinutes, maxMinutes) {
  const minH = Math.max(1, Math.round(minMinutes / 60));
  const maxH = Math.max(minH, Math.round(maxMinutes / 60));
  return minH === maxH ? `${minH}h` : `${minH}–${maxH}h`;
}

function onwardPhrase(airport) {
  const hours = String(airport?.onwardHours || "").trim();
  const mode = String(airport?.onwardMode || "").trim();
  if (!hours) return mode;
  if (!mode) return hours;
  if (hours.toLowerCase().startsWith(mode.toLowerCase())) return hours;
  return `${mode} ${hours}`;
}

function cleanTransitHours(text) {
  let next = String(text || "");
  const repeated = /\b(van|ferry|train|flight|ואן|מעבורת|רכבת|טיסה)\s+\1\b/gi;
  let prev = "";
  while (next !== prev) {
    prev = next;
    next = next.replace(repeated, "$1");
  }
  return next.replace(/\s{2,}/g, " ").trim();
}

function honestFlightHours(leg, flightHours) {
  if (!flightHours) return leg.hours;
  const fromAir = airportFor(leg.from);
  const toAir = airportFor(leg.to);
  const parts = [];
  let min = 0;
  let max = 0;
  const add = (text) => {
    const duration = parseDurationMinutes(text);
    if (!duration) return;
    min += duration.min;
    max += duration.max;
  };
  if (fromAir?.via) {
    const code = fromAir.codes?.[0] || "airport";
    parts.push(`${onwardPhrase(fromAir)} to ${code}`);
    add(fromAir.onwardHours);
  }
  parts.push(`flight ${flightHours}`);
  add(flightHours);
  if (toAir?.via) {
    const code = toAir.codes?.[0] || "airport";
    parts.push(`${onwardPhrase(toAir)} from ${code}`);
    add(toAir.onwardHours);
  }
  // Check-in, airport transfer, and connection time so the total is never
  // shorter than the flight itself.
  min += 60;
  max += 90;
  const total = formatHourRange(min, max);
  const listed = parseDurationMinutes(leg.hours);
  const flight = parseDurationMinutes(flightHours);
  const needsRewrite =
    Boolean(fromAir?.via || toAir?.via) ||
    (listed && flight && listed.max + 1 < flight.min) ||
    /plus transfers/i.test(leg.hours || "");
  if (!needsRewrite) return leg.hours;
  if (fromAir?.via || toAir?.via) return `about ${total} · ${parts.join(" + ")}`;
  return `about ${total} · flight ${flightHours}`;
}

function ensureHonestHours(leg, flightHours) {
  if (flightHours) return honestFlightHours(leg, flightHours);
  if (/plus transfers/i.test(leg.hours || "")) {
    const fromAir = airportFor(leg.from);
    const toAir = airportFor(leg.to);
    let min = 120;
    let max = 300;
    const add = (text) => {
      const duration = parseDurationMinutes(text);
      if (!duration) return;
      min += duration.min;
      max += duration.max;
    };
    if (fromAir?.via) add(fromAir.onwardHours);
    if (toAir?.via) add(toAir.onwardHours);
    return `about ${formatHourRange(min, max)} · transfers included`;
  }
  return leg.hours;
}

function enrichTransit(leg) {
  if (!leg) return null;
  const fromAir = airportFor(leg.from);
  const toAir = airportFor(leg.to);
  const airports = [];
  if (fromAir) airports.push(fromAir);
  if (toAir && toAir.destinationId !== fromAir?.destinationId) airports.push(toAir);
  const flightFrom = fromAir?.destinationId;
  const flightTo = toAir?.destinationId;
  const flightHours =
    leg.mode === "flight" || fromAir?.via || toAir?.via
      ? flightFrom && flightTo && flightFrom !== flightTo
        ? flightDuration(flightFrom, flightTo)
        : ""
      : "";
  const hours = cleanTransitHours(ensureHonestHours(leg, flightHours));
  return {
    ...leg,
    hours,
    airports,
    flightHours,
    fromAirport: fromAir,
    toAirport: toAir,
  };
}

export function airportLabel(airport, lang = "en") {
  if (!airport) return "";
  const codes = [...(airport.codes || []), ...(airport.altCodes || [])].join("/");
  const name = airport.name?.[lang] || airport.name?.en || "";
  return codes ? `${codes} · ${name}` : name;
}

export function transitBetween(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return null;
  const known = TRANSIT_INDEX[pairKey(fromId, toId)];
  let leg;
  if (known) leg = { from: fromId, to: toId, ...known };
  else {
    const fromRegion = regionForDestination(fromId);
    const toRegion = regionForDestination(toId);
    if (fromRegion === toRegion && (fromRegion === "andaman" || fromRegion === "gulf" || fromRegion === "east")) {
      leg = { from: fromId, to: toId, mode: "ferry", hours: "1.5–4h", cost: "300–900 THB" };
    } else if (fromRegion === toRegion) {
      leg = { from: fromId, to: toId, mode: "van", hours: "2–5h", cost: "150–450 THB" };
    } else {
      const fromAir = airportFor(fromId);
      const toAir = airportFor(toId);
      if (fromAir && toAir && fromAir.destinationId === toAir.destinationId) {
        const parts = [];
        let min = 0;
        let max = 0;
        const add = (text) => {
          const duration = parseDurationMinutes(text);
          if (!duration) return;
          min += duration.min;
          max += duration.max;
        };
        if (fromAir.via) {
          parts.push(onwardPhrase(fromAir));
          add(fromAir.onwardHours);
        }
        if (toAir.via) {
          parts.push(onwardPhrase(toAir));
          add(toAir.onwardHours);
        }
        if (!parts.length) {
          parts.push("van 2–5h");
          add("2–5h");
        }
        leg = {
          from: fromId,
          to: toId,
          mode: fromAir.onwardMode || toAir.onwardMode || "van",
          hours: `about ${formatHourRange(min, max)} · ${parts.join(" + ")}`,
          cost: "150–800 THB",
        };
      } else {
        leg = { from: fromId, to: toId, mode: "flight", hours: "1–2h plus transfers", cost: "1,200–3,500 THB" };
      }
    }
    if (fromId === "pai" || toId === "pai") {
      leg.cost = leg.mode === "flight" ? "1,500–3,800 THB" : leg.cost;
    }
  }
  return enrichTransit(leg);
}

export function destinationTransit(destinationId) {
  const partners = ["bangkok", "chiang-mai", "phuket", "krabi", "koh-samui", "khao-yai", "udon-thani"];
  return partners
    .filter((id) => id !== destinationId)
    .map((id) => transitBetween(destinationId, id))
    .filter(Boolean)
    .slice(0, 4);
}

const HOURS_I18N = {
  he: [
    [/via Chiang Mai/gi, "דרך צ'יאנג מאי"],
    [/flight 1h 15m \+ van 3h/gi, "טיסה שעה ורבע + ואן 3 שע׳"],
    [/plus transfers/gi, "כולל מעברים"],
    [/transfers included/gi, "כולל מעברים"],
    [/\babout\s+/gi, "כ־"],
    [/\bflight\b/gi, "טיסה"],
    [/\bvan\b/gi, "ואן"],
    [/\bferry\b/gi, "מעבורת"],
    [/\btrain\b/gi, "רכבת"],
    [/\bto CNX\b/gi, "ל־CNX"],
    [/\bfrom CNX\b/gi, "מ־CNX"],
    [/\bto ([A-Z]{3})\b/g, "ל־$1"],
    [/\bfrom ([A-Z]{3})\b/g, "מ־$1"],
    [/flight \+ ferry/gi, "טיסה ומעבורת"],
    [/ferry \+ van/gi, "מעבורת וואן"],
    [/van \+ ferry/gi, "ואן ומעבורת"],
    [/762 curves/gi, "762 עיקולים"],
    [/(\d+(?:\.\d+)?)–(\d+(?:\.\d+)?)h/g, "$1–$2 שע׳"],
    [/(\d+(?:\.\d+)?)h\b/g, "$1 שע׳"],
    [/(\d+)–(\d+)m\b/g, "$1–$2 דק׳"],
    [/(\d+)m\b/g, "$1 דק׳"],
  ],
  es: [
    [/via Chiang Mai/gi, "vía Chiang Mai"],
    [/plus transfers/gi, "más traslados"],
    [/flight \+ ferry/gi, "vuelo + ferry"],
    [/ferry \+ van/gi, "ferry + van"],
    [/van \+ ferry/gi, "van + ferry"],
    [/762 curves/gi, "762 curvas"],
  ],
  ru: [
    [/via Chiang Mai/gi, "через Чиангмай"],
    [/plus transfers/gi, "плюс трансферы"],
    [/flight \+ ferry/gi, "перелёт + паром"],
    [/ferry \+ van/gi, "паром + ван"],
    [/van \+ ferry/gi, "ван + паром"],
    [/762 curves/gi, "762 поворота"],
    [/(\d+(?:\.\d+)?)–(\d+(?:\.\d+)?)h/g, "$1–$2 ч"],
    [/(\d+(?:\.\d+)?)h\b/g, "$1 ч"],
    [/(\d+)–(\d+)m\b/g, "$1–$2 мин"],
    [/(\d+)m\b/g, "$1 мин"],
  ],
};

export function localizeTransitHours(hours, lang = "en") {
  let text = String(hours || "");
  if (lang === "he" && text === "1h 15m") return "שעה ורבע";
  if (lang === "he" && text === "1h 25m") return "שעה ו־25 דק׳";
  if (lang === "he" && text === "1h 10m") return "שעה ו־10 דק׳";
  if (lang === "he" && text === "1h 20m") return "שעה ו־20 דק׳";
  for (const [pattern, replacement] of HOURS_I18N[lang] || []) {
    text = text.replace(pattern, replacement);
  }
  return cleanTransitHours(text);
}

export function localizeTransitCost(cost, lang = "en", rates) {
  return convertPriceText(String(cost || ""), lang, rates);
}

const KOSHER_DESTS = new Set(["bangkok", "chiang-mai", "pai", "phuket", "koh-samui", "koh-phangan", "krabi"]);
const ACTIVITY_CATEGORIES = new Set(["attractions", "restaurants", "markets", "chabad", "beaches", "spas", "diving"]);
const NIGHTLIFE_CATEGORIES = new Set(["clubs", "bars"]);

export function isNightlifePlace(place) {
  return NIGHTLIFE_CATEGORIES.has(place?.category);
}

function scoreDestination(id, month, style, kosher) {
  const region = regionForDestination(id);
  const status = seasonStatus(region, month);
  let score = status === "peak" ? 6 : status === "shoulder" ? 3 : 0;
  if (style === "family" && ["bangkok", "hua-hin", "khao-yai", "chiang-mai", "phuket"].includes(id)) score += 2;
  if (style === "couples" && ["koh-samui", "krabi", "koh-lanta", "pai", "chiang-khan"].includes(id)) score += 2;
  if (style === "backpacker" && ["pai", "koh-phangan", "koh-tao", "chiang-mai", "khao-sok"].includes(id)) score += 2;
  if (kosher && KOSHER_DESTS.has(id)) score += 5;
  if (id === "bangkok") score += 2;
  return score;
}

function insertHubs(route) {
  const next = [...route];
  if (next.includes("pai") && !next.includes("chiang-mai")) {
    const paiAt = next.indexOf("pai");
    next.splice(paiAt, 0, "chiang-mai");
  }
  if (next.includes("koh-phangan") && next.includes("bangkok") && !next.includes("koh-samui")) {
    const at = next.indexOf("koh-phangan");
    next.splice(at, 0, "koh-samui");
  }
  return next;
}

function orderRoute(route) {
  if (route.length < 3) return route;
  const start = route.includes("bangkok") ? "bangkok" : route[0];
  const remaining = route.filter((id) => id !== start);
  const ordered = [start];
  while (remaining.length) {
    const from = ordered[ordered.length - 1];
    remaining.sort((a, b) => {
      const regionScore = (id) => (regionForDestination(id) === regionForDestination(from) ? 0 : 1);
      const hubScore = (id) => (from === "bangkok" && id === "chiang-mai" ? -1 : 0) + (from === "chiang-mai" && id === "pai" ? -1 : 0);
      return regionScore(a) - regionScore(b) || hubScore(a) - hubScore(b);
    });
    ordered.push(remaining.shift());
  }
  return ordered;
}

function pickRoute(days, month, style, kosher) {
  const pool = [
    "bangkok", "chiang-mai", "pai", "chiang-rai", "ayutthaya", "kanchanaburi",
    "phuket", "krabi", "koh-phi-phi", "koh-lanta", "koh-lipe", "khao-lak", "khao-sok",
    "koh-samui", "koh-phangan", "koh-tao", "hua-hin", "koh-chang",
    "khao-yai", "udon-thani", "khon-kaen", "ubon-ratchathani", "chiang-khan",
    "buriram", "nakhon-phanom", "koh-kood", "pattaya",
  ];
  const ranked = [...pool].sort((a, b) => scoreDestination(b, month, style, kosher) - scoreDestination(a, month, style, kosher));
  const stops = Math.max(2, Math.min(6, Math.round(days / 3.2)));
  const route = [];
  if (!ranked.includes("bangkok") || scoreDestination("bangkok", month, style, kosher) >= 2) route.push("bangkok");
  for (const id of ranked) {
    if (route.includes(id)) continue;
    if (kosher && route.length > 0 && !KOSHER_DESTS.has(id) && route.filter((item) => KOSHER_DESTS.has(item)).length < 2) {
      continue;
    }
    route.push(id);
    if (route.length >= stops) break;
  }
  if (route.length < 2) route.push(ranked.find((id) => id !== route[0]) || "chiang-mai");
  return orderRoute(insertHubs(route)).slice(0, Math.max(stops, 2) + 1);
}

export function venueKey(place) {
  return String(place?.id || place || "")
    .replace(/^chabad-house-/, "chabad-")
    .replace(/^chabad-/, "chabad-");
}

const FOOD_CATEGORIES = new Set(["restaurants", "chabad"]);

function isFoodStop(place) {
  return FOOD_CATEGORIES.has(place?.category);
}

function isActivityStop(place) {
  return Boolean(place) && place.category !== "hotels" && !isFoodStop(place);
}

function balanceDayPlaces(pick, local, canTake) {
  const next = [...pick];
  if (!next.some(isActivityStop)) {
    const activity = local.find((place) => isActivityStop(place) && canTake(place, false) && !next.includes(place));
    if (activity) {
      if (next.length >= 3) {
        const foodIndex = [...next].reverse().findIndex(isFoodStop);
        if (foodIndex >= 0) next.splice(next.length - 1 - foodIndex, 1);
        else next.pop();
      }
      next.push(activity);
    }
  }
  const activities = next.filter((place) => !isFoodStop(place));
  const foods = next.filter(isFoodStop);
  const balanced = [];
  while (activities.length || foods.length) {
    if (activities.length) balanced.push(activities.shift());
    if (foods.length) balanced.push(foods.shift());
  }
  return balanced.slice(0, 3);
}

// Rough price level from the display price ("฿", "฿฿", "฿฿฿" plus the
// first number), so travel style can steer picks without new data fields.
function priceLevel(place) {
  // Only the place's own recorded price counts. Unknown price is neutral
  // (mid), never a category guess, so backpacker/couples ranking is not
  // steered by invented cheapness.
  const text = placePrice(place, "en", null) || ""; // raw THB: internal parsing only
  const tier = placePriceLevel(place);
  const amount = tier ? Number((text.replaceAll(",", "").match(/\d+/) || [0])[0]) || 0 : 0;
  const stars = hotelStars(place) || 0;
  return stars * 1000000 + (tier || 2) * 100000 + amount;
}

export function isBudgetStay(place) {
  if (!place || place.category !== "hotels") return false;
  const stars = hotelStars(place);
  if (stars && stars <= 3) return true;
  if (stars && stars >= 4) return false;
  const name = `${place.id} ${place.name?.en || ""}`.toLowerCase();
  return /hostel|guesthouse|guest house|bungalow|raft/.test(name) || placePriceLevel(place) === 1;
}

export function stayForDestination(places, destination, style = "mix") {
  const hotels = (places || []).filter(
    (place) => place.destination === destination && place.category === "hotels",
  );
  if (!hotels.length) return null;
  if (style === "backpacker") {
    const budget = hotels.filter(isBudgetStay);
    if (!budget.length) return null;
    return budget
      .map((place, index) => ({ place, index, level: priceLevel(place), stars: hotelStars(place) || 0 }))
      .sort((a, b) => a.stars - b.stars || a.level - b.level || a.index - b.index)[0].place;
  }
  if (style === "mix") return hotels[0];
  const ranked = hotels
    .map((place, index) => ({ place, index, level: priceLevel(place), stars: hotelStars(place) || 0 }))
    .sort((a, b) => {
      if (style === "couples") return b.stars - a.stars || b.level - a.level || a.index - b.index;
      // family: comfortable mid-range first, luxury last
      const mid = (stars) => (stars >= 5 ? 2 : stars >= 3 ? 0 : 1);
      return mid(a.stars) - mid(b.stars) || a.level - b.level || a.index - b.index;
    });
  return ranked[0].place;
}

function activityPool(places, destination, kosher, style) {
  return (places || []).filter((place) => {
    if (place.destination !== destination || place.category === "hotels") return false;
    if (!ACTIVITY_CATEGORIES.has(place.category)) return false;
    if (style === "family" && isNightlifePlace(place)) return false;
    if (!kosher && (place.kosher || place.category === "chabad")) return false;
    return true;
  });
}

const RELAXED_DAY_NOTE = {
  en: "Relaxed exploration · neighborhood stroll, local market, or beach time",
  he: "יום רגוע · שיטוט בשכונה, שוק מקומי או זמן בחוף",
};

function dayQuotas(placeCount, dayCount, maxPerDay = 3) {
  const usable = Math.min(placeCount, dayCount * maxPerDay);
  const base = Math.floor(usable / dayCount);
  const extra = usable % dayCount;
  return Array.from({ length: dayCount }, (_, index) => Math.min(maxPerDay, base + (index < extra ? 1 : 0)));
}

function nightlifePool(places, destination, kosher) {
  return (places || []).filter((place) => {
    if (place.destination !== destination || !isNightlifePlace(place)) return false;
    if (!kosher && (place.kosher || place.category === "chabad")) return false;
    return true;
  });
}

function placesForDay(places, destination, style, kosher, usedTrip, usedYesterday, maxPlaces = 3) {
  if (maxPlaces <= 0) return [];
  const local = activityPool(places, destination, kosher, style);
  if (style === "backpacker" || style === "couples") {
    // Stable sort: within each category, backpackers see cheaper places
    // first and couples see the splurge options first.
    const direction = style === "backpacker" ? 1 : -1;
    local.sort((a, b) => direction * (priceLevel(a) - priceLevel(b)));
  }
  const pick = [];
  const takenVenues = new Set();
  const canTake = (place, allowTripReuse) => {
    if (!place || pick.includes(place)) return false;
    if (pick.length >= maxPlaces) return false;
    if (takenVenues.has(venueKey(place))) return false;
    if (usedYesterday.has(place.id) || usedYesterday.has(venueKey(place))) return false;
    if (usedTrip.has(place.id) || usedTrip.has(venueKey(place))) return false;
    if (isFoodStop(place) && pick.filter(isFoodStop).length >= 2) return false;
    return true;
  };
  const take = (predicate, allowTripReuse = false) => {
    if (pick.length >= maxPlaces) return;
    const found = local.find((place) => predicate(place) && canTake(place, allowTripReuse));
    if (found) {
      pick.push(found);
      takenVenues.add(venueKey(found));
    }
  };
  if (kosher) take((place) => place.kosher || place.category === "chabad");
  take((place) => place.category === "attractions");
  if (style === "family") take((place) => place.category === "attractions" || place.category === "markets");
  if (style === "backpacker") take((place) => place.category === "markets" || place.category === "restaurants");
  if (style === "couples") take((place) => place.category === "restaurants" || place.category === "spas");
  take((place) => place.category === "restaurants");
  take((place) => place.category === "markets");
  take((place) => place.category === "attractions" || place.category === "restaurants" || place.category === "markets");
  const fillOrder = [...local.filter((place) => !isFoodStop(place)), ...local.filter(isFoodStop)];
  for (const place of fillOrder) {
    if (pick.length >= maxPlaces) break;
    if (canTake(place, false)) {
      pick.push(place);
      takenVenues.add(venueKey(place));
    }
  }
  const balanced = balanceDayPlaces(pick, local, canTake).slice(0, maxPlaces);
  if (style !== "family" && balanced.length < maxPlaces && !balanced.some(isNightlifePlace)) {
    const night = nightlifePool(places, destination, kosher).find((place) => canTake(place, false) && !balanced.includes(place));
    if (night) balanced.push(night);
  }
  return balanced.slice(0, maxPlaces);
}

export function generateItinerary({ days, style, month, kosher, places }) {
  const route = pickRoute(days, month, style, kosher);
  const nights = [];
  let remaining = days;
  route.forEach((id, index) => {
    const leftStops = route.length - index;
    const stay = Math.max(1, Math.round(remaining / leftStops));
    nights.push({ destination: id, days: stay });
    remaining -= stay;
  });
  if (remaining !== 0) nights[nights.length - 1].days += remaining;
  if (nights[nights.length - 1].days < 1) nights[nights.length - 1].days = 1;
  let allocated = nights.reduce((sum, stop) => sum + stop.days, 0);
  while (allocated > days && nights.length) {
    const last = nights[nights.length - 1];
    if (last.days > 1) last.days -= 1;
    else nights.pop();
    allocated = nights.reduce((sum, stop) => sum + stop.days, 0);
  }
  while (allocated < days && nights.length) {
    nights[nights.length - 1].days += 1;
    allocated += 1;
  }

  const usedTrip = new Set();
  let usedYesterday = new Set();
  const itinerary = [];
  let dayNumber = 1;
  nights.forEach((stop, stopIndex) => {
    const stay = stayForDestination(places, stop.destination, style);
    const stayNote = style === "backpacker" && !stay ? "noBudgetStay" : "";
    const eligible = activityPool(places, stop.destination, kosher, style).filter(
      (place) => !usedTrip.has(place.id) && !usedTrip.has(venueKey(place)),
    );
    const nightlifeCount =
      style === "family"
        ? 0
        : nightlifePool(places, stop.destination, kosher).filter(
            (place) => !usedTrip.has(place.id) && !usedTrip.has(venueKey(place)),
          ).length;
    const quotas = dayQuotas(eligible.length + Math.min(nightlifeCount, stop.days), stop.days);
    for (let i = 0; i < stop.days; i += 1) {
      const dayPlaces = placesForDay(places, stop.destination, style, kosher, usedTrip, usedYesterday, quotas[i]);
      const nextYesterday = new Set();
      dayPlaces.forEach((place) => {
        usedTrip.add(place.id);
        usedTrip.add(venueKey(place));
        nextYesterday.add(place.id);
        nextYesterday.add(venueKey(place));
      });
      usedYesterday = nextYesterday;
      const nextStop = i === stop.days - 1 ? nights[stopIndex + 1] : null;
      itinerary.push({
        day: dayNumber,
        destination: stop.destination,
        notes: dayPlaces.length ? "" : RELAXED_DAY_NOTE.en,
        stayId: i === 0 ? stay?.id || "" : "",
        stayNote: i === 0 ? stayNote : "",
        placeIds: dayPlaces.map((place) => place.id),
        transit: nextStop ? transitBetween(stop.destination, nextStop.destination) : null,
      });
      dayNumber += 1;
    }
  });
  return {
    title: "",
    days: itinerary,
    meta: { days, style, month, kosher, route: nights.map((stop) => stop.destination) },
  };
}

// Add an event (party/festival) to a trip: the event is not a catalog
// place, so it lands as a day note on the first day in its destination,
// or on a new day appended at the end (with transit) when the trip does
// not cover that destination yet. With no trip, a minimal one-day trip is
// created. Never mutates the input trip. Returns { trip, day, added }.
export function addEventToTrip(trip, { destination, note }, { title = "", id = "" } = {}) {
  if (!destination || !note) return { trip, day: null, added: false };
  const next = trip
    ? { ...trip, days: (trip.days || []).map((day) => ({ ...day, placeIds: [...(day.placeIds || [])] })) }
    : { id, title, days: [], meta: { days: 1, route: [destination] } };

  let target = next.days.find((day) => day.destination === destination);
  if (!target) {
    const previous = next.days[next.days.length - 1];
    target = {
      day: next.days.length + 1,
      destination,
      notes: "",
      stayId: "",
      placeIds: [],
      transit: null,
    };
    if (previous && previous.destination !== destination && !previous.transit) {
      previous.transit = transitBetween(previous.destination, destination);
    }
    next.days.push(target);
  }
  if (!(target.notes || "").includes(note)) {
    target.notes = target.notes ? `${target.notes}\n${note}` : note;
  }
  next.days.forEach((day, index) => {
    day.day = index + 1;
  });
  if (next.meta) {
    next.meta = { ...next.meta, days: next.days.length };
    if (Array.isArray(next.meta.route) && !next.meta.route.includes(destination)) {
      next.meta.route = [...next.meta.route, destination];
    }
  }
  return { trip: next, day: target.day, added: true };
}

// Is this place already part of the trip — as a day place, or as the stay?
export function tripHasPlace(trip, place) {
  if (!trip || !place) return false;
  return (trip.days || []).some(
    (day) => day.stayId === place.id || (day.placeIds || []).includes(place.id),
  );
}

// Add a place picked from its detail page to a trip, without mutating the
// input trip (a shared/read-only trip must never change). Hotels become the
// stay for every day in their destination (replacing a previous stay — the
// user explicitly chose this hotel); other places join the first day in
// their destination. A destination the trip does not cover yet gets a new
// day appended at the end, with the transit leg from the previous stop.
// With no trip at all, a minimal one-day trip is created so Save/Share in
// the planner work. Returns { trip, day, added, alreadyInTrip }.
export function addPlaceToTrip(trip, place, { title = "", id = "" } = {}) {
  if (!place) return { trip, day: null, added: false, alreadyInTrip: false };
  const existing = (trip?.days || []).find(
    (day) => day.stayId === place.id || (day.placeIds || []).includes(place.id),
  );
  if (existing) return { trip, day: existing.day, added: false, alreadyInTrip: true };

  const next = trip
    ? { ...trip, days: (trip.days || []).map((day) => ({ ...day, placeIds: [...(day.placeIds || [])] })) }
    : { id, title, days: [], meta: { days: 1, route: [place.destination] } };

  const matching = next.days.filter((day) => day.destination === place.destination);
  let target;
  if (!matching.length) {
    const previous = next.days[next.days.length - 1];
    target = {
      day: next.days.length + 1,
      destination: place.destination,
      notes: "",
      stayId: place.category === "hotels" ? place.id : "",
      placeIds: place.category === "hotels" ? [] : [place.id],
      transit: null,
    };
    if (previous && previous.destination !== place.destination && !previous.transit) {
      previous.transit = transitBetween(previous.destination, place.destination);
    }
    next.days.push(target);
  } else if (place.category === "hotels") {
    matching.forEach((day) => {
      day.stayId = place.id;
    });
    target = matching[0];
  } else {
    target = matching[0];
    target.placeIds.push(place.id);
  }

  next.days.forEach((day, index) => {
    day.day = index + 1;
  });
  if (next.meta) {
    next.meta = { ...next.meta, days: next.days.length };
    if (Array.isArray(next.meta.route) && !next.meta.route.includes(place.destination)) {
      next.meta.route = [...next.meta.route, place.destination];
    }
  }
  return { trip: next, day: target.day, added: true, alreadyInTrip: false };
}

export function itineraryText(trip, { destName, placeName, t, lang = "en", fxRates }) {
  const lines = [trip.title || t("tripPlanner"), ""];
  let lastStay = "";
  for (const day of trip.days || []) {
    lines.push(`${t("day")} ${day.day} · ${destName(day.destination)}`);
    const stayId = day.stayId || "";
    // Unknown ids (places removed from the catalog, e.g. permanently
    // closed venues) resolve to "" and are skipped, never shown raw.
    if (stayId && stayId !== lastStay && placeName(stayId)) {
      lines.push(`${t("whereToStay")}: ${placeName(stayId)}`);
      lastStay = stayId;
    }
    if (day.notes) lines.push(day.notes);
    for (const id of day.placeIds || []) {
      const name = placeName(id);
      if (name) lines.push(`- ${name}`);
    }
    if (day.transit) {
      const arrow = lang === "he" ? "←" : "→";
      const airports = (day.transit.airports || [])
        .map((airport) => airportLabel(airport, lang))
        .filter(Boolean)
        .join(" · ");
      // transit.hours already states the flight time; do not append it again.
      lines.push(
        `${t("transit")}: ${destName(day.transit.from)} ${arrow} ${destName(day.transit.to)} · ${t(day.transit.mode)} · ${localizeTransitHours(day.transit.hours, lang)} · ${localizeTransitCost(day.transit.cost, lang, fxRates)}${airports ? ` · ${airports}` : ""}`,
      );
    }
    lines.push("");
  }
  return lines.join("\n").trim();
}
