export const TRIP_LENGTHS = [5, 7, 10, 14, 21];
export const TRIP_STYLES = ["couples", "family", "backpacker", "mix"];
export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const REGIONS = {
  andaman: ["phuket", "krabi", "koh-phi-phi", "koh-lanta", "koh-lipe", "khao-lak", "khao-sok"],
  gulf: ["koh-samui", "koh-phangan", "koh-tao"],
  north: ["chiang-mai", "chiang-rai", "pai", "sukhothai"],
  isan: ["khao-yai", "udon-thani", "khon-kaen", "ubon-ratchathani", "chiang-khan"],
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

const TRANSIT = {
  "bangkok|chiang-mai": { mode: "flight", hours: "1h 20m", cost: "1,200–2,800 THB" },
  "bangkok|pai": { mode: "van", hours: "12–14h via Chiang Mai", cost: "800–1,400 THB" },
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

export function transitBetween(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return null;
  const known = TRANSIT_INDEX[pairKey(fromId, toId)];
  if (known) return { from: fromId, to: toId, ...known };
  const fromRegion = regionForDestination(fromId);
  const toRegion = regionForDestination(toId);
  if (fromRegion === toRegion && (fromRegion === "andaman" || fromRegion === "gulf" || fromRegion === "east")) {
    return { from: fromId, to: toId, mode: "ferry", hours: "1.5–4h", cost: "300–900 THB" };
  }
  if (fromRegion === toRegion) {
    return { from: fromId, to: toId, mode: "van", hours: "2–5h", cost: "150–450 THB" };
  }
  return { from: fromId, to: toId, mode: "flight", hours: "1–2h plus transfers", cost: "1,200–3,500 THB" };
}

export function destinationTransit(destinationId) {
  const partners = ["bangkok", "chiang-mai", "phuket", "krabi", "koh-samui", "khao-yai", "udon-thani"];
  return partners
    .filter((id) => id !== destinationId)
    .map((id) => transitBetween(destinationId, id))
    .filter(Boolean)
    .slice(0, 4);
}

const KOSHER_DESTS = new Set(["bangkok", "chiang-mai", "pai", "phuket", "koh-samui", "koh-phangan", "krabi"]);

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

function pickRoute(days, month, style, kosher) {
  const pool = [
    "bangkok", "chiang-mai", "pai", "chiang-rai", "ayutthaya", "kanchanaburi",
    "phuket", "krabi", "koh-phi-phi", "koh-lanta", "koh-lipe", "khao-lak", "khao-sok",
    "koh-samui", "koh-phangan", "koh-tao", "hua-hin", "koh-chang",
    "khao-yai", "udon-thani", "khon-kaen", "ubon-ratchathani", "chiang-khan",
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
  return route;
}

function placesForDay(places, destination, style, kosher, used) {
  const local = places.filter((place) => place.destination === destination && !used.has(place.id));
  const pick = [];
  const take = (predicate) => {
    const found = local.find((place) => predicate(place) && !pick.includes(place));
    if (found) pick.push(found);
  };
  if (kosher) take((place) => place.kosher || place.category === "chabad");
  take((place) => place.category === "attractions");
  if (style === "family") take((place) => place.category === "attractions" || place.category === "markets");
  if (style === "backpacker") take((place) => place.category === "markets" || place.category === "restaurants");
  if (style === "couples") take((place) => place.category === "restaurants" || place.category === "hotels");
  take((place) => place.category === "hotels");
  take((place) => place.category === "restaurants");
  take((place) => place.category === "markets");
  return pick.slice(0, 3);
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

  const used = new Set();
  const itinerary = [];
  let dayNumber = 1;
  nights.forEach((stop, stopIndex) => {
    for (let i = 0; i < stop.days; i += 1) {
      const dayPlaces = placesForDay(places, stop.destination, style, kosher, used);
      dayPlaces.forEach((place) => used.add(place.id));
      const nextStop = i === stop.days - 1 ? nights[stopIndex + 1] : null;
      itinerary.push({
        day: dayNumber,
        destination: stop.destination,
        notes: "",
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

export function itineraryText(trip, { destName, placeName, t }) {
  const lines = [trip.title || t("tripPlanner"), ""];
  for (const day of trip.days || []) {
    lines.push(`${t("day")} ${day.day} · ${destName(day.destination)}`);
    if (day.notes) lines.push(day.notes);
    for (const id of day.placeIds || []) lines.push(`- ${placeName(id)}`);
    if (day.transit) {
      lines.push(`${t("transit")}: ${destName(day.transit.from)} → ${destName(day.transit.to)} · ${t(day.transit.mode)} · ${day.transit.hours} · ${day.transit.cost}`);
    }
    lines.push("");
  }
  return lines.join("\n").trim();
}
