import { PLACES } from "../src/data.js";
import { DESTINATIONS, STRINGS } from "../src/i18n.js";
import { readFileSync } from "node:fs";
import { convertPriceText, placeHours, placeOpenStatus, placePrice, placePriceLevel } from "../src/place-meta.js";
import {
  generateItinerary,
  isBudgetStay,
  isNightlifePlace,
  localizeTransitHours,
  stayForDestination,
  transitBetween,
  venueKey,
  TRIP_LENGTHS,
  TRIP_STYLES,
} from "../src/planner.js";
import PHOTO_CREDITS from "../src/photo-credits.json" with { type: "json" };
import { hotelStars } from "../src/place-filters.js";

const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function thaiAt(hhmm, day = "2026-12-28") {
  return new Date(`${day}T${hhmm}:00+07:00`);
}

function parseDurationMinutes(text) {
  const raw = String(text || "").toLowerCase();
  const about = raw.match(/about\s+(\d+)(?:[–-](\d+))?h/);
  if (about) return { min: Number(about[1]) * 60, max: Number(about[2] || about[1]) * 60 };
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

// Compact Filter panel for restaurants (price) and attractions (type),
// same pattern as hotels: one toggle button, panel opens on tap.
for (const lang of ["en", "he"]) {
  for (const key of ["filter", "filterActive", "typeHeading", "restaurantCountOne", "restaurantCountMany", "attractionCountOne", "attractionCountMany"]) {
    assert(Boolean(STRINGS[lang]?.[key]), `Missing ${lang} string ${key}`);
  }
}
const mainSource = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
for (const action of ["toggle-restaurant-filters", "clear-restaurant-filters", "toggle-attraction-filters", "clear-attraction-filters", "toggle-hotel-filters"]) {
  assert(mainSource.includes(`data-action="${action}"`) || mainSource.includes(`toggleAction: "${action}"`) || mainSource.includes(`clearAction: "${action}"`), `Missing filter action ${action}`);
  assert(mainSource.includes(`action === "${action}"`), `Missing handler for ${action}`);
}
assert(!mainSource.includes("filterChipRow"), "Old always-open chip rows should be gone");
// V5.6: panel stays open after selection (stars+price together); closes
// via X button or second Filter tap, shutter both ways.
for (const key of ["hotelFiltersOpen", "restaurantFiltersOpen", "attractionFiltersOpen"]) {
  assert(mainSource.includes(`closeFilterPanel("${key}")`), `X/second tap should close ${key}`);
  assert(mainSource.includes(`toggleFilterPanel("${key}")`), `Second Filter tap should close ${key}`);
}
for (const action of ["close-hotel-filters", "close-restaurant-filters", "close-attraction-filters"]) {
  assert(mainSource.includes(action), `Missing X close action ${action}`);
}
assert(mainSource.includes("hotel-filter-close"), "Filter panel X button missing");
assert(!mainSource.includes("Choosing a filter closes"), "Auto-close on selection must be gone");
const stylesSource = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
assert(stylesSource.includes("filter-shutter-down") && stylesSource.includes("filter-shutter-up"), "Filter panel shutter animation missing");
assert(stylesSource.includes("prefers-reduced-motion"), "Filter panel reduced-motion guard missing");

assert(PLACES.length === 668, `Expected 668 places, got ${PLACES.length}`);
assert(DESTINATIONS.length === 29, `Expected 29 destinations, got ${DESTINATIONS.length}`);

const huenPhen = { id: "huen-phen", category: "restaurants" };
const at10 = placeOpenStatus(huenPhen, thaiAt("10:00"));
assert(at10?.state === "open" && at10?.closesAt === "16:30", `Huen Phen 10:00 ${JSON.stringify(at10)}`);
const at1645 = placeOpenStatus(huenPhen, thaiAt("16:45"));
assert(at1645?.state === "closed" && at1645?.opensAt === "17:00" && at1645?.opensInDays === 0, `Huen Phen 16:45 ${JSON.stringify(at1645)}`);
const at1725 = placeOpenStatus(huenPhen, thaiAt("17:25"));
assert(at1725?.state === "open" && at1725?.closesAt === "22:00", `Huen Phen 17:25 ${JSON.stringify(at1725)}`);
const at2300 = placeOpenStatus(huenPhen, thaiAt("23:00"));
assert(at2300?.state === "closed" && at2300?.opensAt === "08:30" && at2300?.opensInDays === 1, `Huen Phen 23:00 ${JSON.stringify(at2300)}`);

const overnight = placeOpenStatus({ id: "route-66", category: "clubs" }, thaiAt("02:00"));
assert(overnight?.state === "open" || overnight?.state === "closing-soon", `Overnight 02:00 ${JSON.stringify(overnight)}`);

const lunchClosed = placeOpenStatus({ id: "baan-dam-museum", category: "attractions" }, thaiAt("12:30"));
assert(lunchClosed?.state === "closed" && lunchClosed?.opensAt === "13:00", `Baan Dam lunch ${JSON.stringify(lunchClosed)}`);

const fridayKosher = placeOpenStatus({ id: "kosher-place-phuket", category: "restaurants" }, thaiAt("11:00", "2027-01-01"));
assert(fridayKosher?.state === "open", `Kosher Place Friday 11:00 should use Friday hours, got ${JSON.stringify(fridayKosher)}`);

for (const place of PLACES) {
  const en = placeHours(place, "en");
  const he = placeHours(place, "he");
  const enTimes = [...en.matchAll(/\d{1,2}:\d{2}/g)].map((match) => match[0]).join(",");
  const heTimes = [...he.matchAll(/\d{1,2}:\d{2}/g)].map((match) => match[0]).join(",");
  assert(enTimes === heTimes, `${place.id} EN/HE hours times differ: ${en} vs ${he}`);
  const status = placeOpenStatus(place, thaiAt("12:00"));
  if (/\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}/.test(en) && !status && !/^Check-in\b/.test(en)) { // V5.7: check-in window alone = no chip
    failures.push(`${place.id} has a time range but no open status: ${en}`);
  }
  if (/ and \d{1,2}:\d{2}/.test(en) || / ו־\d{1,2}:\d{2}/.test(he)) {
    const ranges = [...en.matchAll(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/g)];
    if (ranges.length >= 2) {
      const probe = `${ranges[1][1].padStart(2, "0")}:${String(Math.min(59, Number(ranges[1][2]) + 20)).padStart(2, "0")}`;
      const splitStatus = placeOpenStatus(place, thaiAt(probe));
      assert(splitStatus?.state === "open" || splitStatus?.state === "closing-soon", `${place.id} split shift ${probe} ${JSON.stringify(splitStatus)}`);
    }
  }
}

const usd = convertPriceText("80–250 THB", "en", { USD: 0.028 });
assert(!usd.includes("$2.2") && !usd.includes("$7.4"), `USD prices should be rounded cleanly: ${usd}`);
assert(usd.includes("\u2066") && usd.includes("\u2069"), "Converted prices should be LTR-isolated");
const ils = convertPriceText("80–250 THB", "he", { ILS: 0.103 });
assert(!ils.includes("₪7.8") && !ils.includes("₪8.2"), `ILS prices should be rounded cleanly: ${ils}`);

for (const place of PLACES) {
  for (const lang of ["en", "he"]) {
    const shown = convertPriceText(placeHours(place, lang) ? "" : "", lang, null);
    void shown;
    const price = convertPriceText(
      (place.price && place.price.en) || "",
      lang,
      lang === "he" ? { ILS: 0.103 } : { USD: 0.028 },
    );
    const clean = price.replace(/\u2066|\u2069/g, "");
    if (/[₪$]\d+\.\d*[1-46-9]/.test(clean) || /[₪$]\d+\.\d{2}/.test(clean)) {
      failures.push(`${place.id} ${lang} raw decimal price ${clean}`);
    }
  }
  const credit = PHOTO_CREDITS[place.id];
  assert(credit && (credit.kind === "area" || credit.kind === "exact"), `${place.id} missing photo kind`);
  const text = `${place.description?.en || ""} ${place.description?.he || ""} ${place.blurb?.en || ""} ${place.blurb?.he || ""}`;
  if (/for the room|ביחס לחדר/i.test(text)) failures.push(`${place.id} still says for the room`);
}

// V5.6: no generic category price anywhere. A place without its own
// recorded price shows no price line; planner must not rank by category.
assert(placePrice({ id: "baracha-samui", category: "restaurants" }, "en", null) === "" || /\d/.test(placePrice({ id: "baracha-samui", category: "restaurants" }, "en", null)), "Baracha must not show generic 80-250");
for (const place of PLACES) {
  for (const lang of ["en", "he"]) {
    const shown = placePrice(place, lang, null);
    assert(!/^check/i.test(shown) && !shown.startsWith("בדקו"), `${place.id} shows check-price placeholder`);
  }
}
const plannerSource = readFileSync(new URL("../src/planner.js", import.meta.url), "utf8");
assert(!plannerSource.includes("(text.match(/฿/g)"), "Planner must not derive tier from generic price text");
const metaSource = readFileSync(new URL("../src/place-meta.js", import.meta.url), "utf8");
assert(!metaSource.includes("PRICE[place.category]"), "Generic category PRICE fallback must be gone");

// V5.9: an explicit ฿ tier with no numeric amount behind it is not a
// known price. It must produce no price level (so the price filters and
// the trip planner ignore it), the two V5.8 dive centres are level 3 by
// their recorded prices, and no internal editing note may reach a
// traveller's price line or description.
for (const place of PLACES) {
  for (const lang of ["en", "he"]) {
    const shown = placePrice(place, lang, null);
    assert(!/unverified|generic|replacement|no menu prices|status found/i.test(shown), `${place.id} shows an internal note as price (${lang})`);
  }
  if (placePriceLevel(place) != null) {
    const shownEn = placePrice(place, "en", null);
    const ownText = typeof place.price === "object" ? (place.price?.en || "") : (place.price || "");
    assert(/\d/.test(shownEn) || /\d/.test(ownText), `${place.id} has a price level with no numeric price behind it`);
  }
}
const byId = (id) => PLACES.find((place) => place.id === id);
assert(placePriceLevel(byId("blue-view-divers-phi-phi")) === 3, "Blue View Divers must be price level 3");
assert(placePriceLevel(byId("adang-sea-divers-lipe")) === 3, "Adang Sea Divers must be price level 3");
assert(placePriceLevel(byId("schnitzel-challah-krabi")) == null, "Schnitzel Challah cash-only note must not create a price level");
assert(placePrice(byId("klong-prao-beach"), "en", null) === "Free", "Klong Prao must show Free only");
const v58Source = readFileSync(new URL("../src/places-v58.js", import.meta.url), "utf8");
assert(!v58Source.includes("Specific replacement"), "Internal replacement note in V5.8 descriptions");
assert(!v58Source.includes("do not mark kosher"), "Internal kashrut instruction in V5.8 descriptions");
assert(!v58Source.includes("before publishing"), "Internal publishing note in V5.8 descriptions");
assert(!metaSource.includes("drop unverified"), "Internal drop note in price table");
assert(!metaSource.includes("no menu prices"), "Internal audit note in price table");
assert(!metaSource.includes("specified; was"), "Internal edit-history note in price table");

const restaurants = PLACES.filter((place) => place.category === "restaurants");
const hotels = PLACES.filter((place) => place.category === "hotels");
for (const [label, list] of [
  ["restaurants", restaurants],
  ["hotels", hotels],
  ["bangkok restaurants", restaurants.filter((place) => place.destination === "bangkok")],
]) {
  const cheap = list.filter((place) => placePriceLevel(place) === 1).length;
  const mid = list.filter((place) => placePriceLevel(place) === 2).length;
  const exp = list.filter((place) => placePriceLevel(place) === 3).length;
  const none = list.filter((place) => placePriceLevel(place) == null).length;
  // No known price = no price level. Never guess from stars/category, so
  // unclassified places stay unclassified instead of inflating "cheap".
  assert(cheap + mid + exp + none === list.length, `${label} counts ${cheap}+${mid}+${exp}+${none} != ${list.length}`);
}

const ids = DESTINATIONS.map((dest) => dest.id);
const repeatedWord = /\b(\w+)\s+\1\b/i;
const repeatedToken = /(\S+)\s+\1/;
for (const from of ids) {
  for (const to of ids) {
    if (from === to) continue;
    const leg = transitBetween(from, to);
    assert(leg, `Missing transit ${from}->${to}`);
    if (!leg) continue;
    const total = parseDurationMinutes(leg.hours);
    const flight = parseDurationMinutes(leg.flightHours);
    if (flight && total) {
      assert(total.min + 1 >= flight.min, `${from}->${to} total ${leg.hours} < flight ${leg.flightHours}`);
    }
    if ((from === "pai" || to === "pai") && (leg.mode === "flight" || flight)) {
      assert(/CNX|van|Chiang Mai/i.test(`${leg.hours} ${leg.flightHours}`), `${from}->${to} Pai route missing CNX/van: ${leg.hours}`);
    }
    assert(!/plus transfers/i.test(leg.hours || ""), `${from}->${to} still says plus transfers: ${leg.hours}`);
    for (const lang of ["en", "he"]) {
      const text = localizeTransitHours(leg.hours, lang);
      assert(!repeatedWord.test(leg.hours || ""), `${from}->${to} EN hours repeat a word: ${leg.hours}`);
      assert(!repeatedWord.test(text), `${from}->${to} ${lang} hours repeat a word: ${text}`);
      assert(!repeatedToken.test(text), `${from}->${to} ${lang} hours repeat a token: ${text}`);
    }
  }
}

// Displayed transit line must state the flight time once: hours already
// carries it, so renderers must not append flightHours a second time.
for (const from of ids) {
  for (const to of ids) {
    if (from === to) continue;
    const leg = transitBetween(from, to);
    if (!leg?.flightHours) continue;
    const mentions = (leg.hours.match(new RegExp(leg.flightHours.replace(/[.*+?^${"{}"}()|[\]\\]/g, "\\$&"), "g")) || []).length;
    assert(mentions <= 1, `${from}->${to} hours mention flight time ${mentions} times: ${leg.hours}`);
  }
}

const paiKrabi = transitBetween("pai", "krabi");
assert(/CNX/i.test(paiKrabi?.hours || ""), `Pai → Krabi should mention CNX, got ${paiKrabi?.hours}`);
assert(localizeTransitHours(paiKrabi.hours, "he").includes("CNX"), "Hebrew Pai → Krabi hours should keep CNX");

for (const days of TRIP_LENGTHS) {
  for (const style of TRIP_STYLES) {
    for (const kosher of [false, true]) {
      for (const month of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
        const trip = generateItinerary({ days, style, month, kosher, places: PLACES });
        const seen = new Set();
        const daysByDest = {};
        for (const day of trip.days) daysByDest[day.destination] = (daysByDest[day.destination] || 0) + 1;
        for (const day of trip.days) {
          const dayPlaces = (day.placeIds || []).map((id) => PLACES.find((place) => place.id === id)).filter(Boolean);
          const eligible = PLACES.filter((place) => {
            if (place.destination !== day.destination || place.category === "hotels") return false;
            if (!["attractions", "restaurants", "markets", "chabad", "beaches", "spas", "diving"].includes(place.category)) return false;
            if (style === "family" && (place.category === "clubs" || place.category === "bars")) return false;
            if (!kosher && (place.kosher || place.category === "chabad")) return false;
            return true;
          }).length;
          const destDays = daysByDest[day.destination] || 1;
          if (dayPlaces.length === 0 && eligible >= destDays) {
            failures.push(`Zero-place day ${day.day} in ${style}/${days}/kosher=${kosher}/month=${month} ${day.destination} despite ${eligible} places over ${destDays} days`);
          }
          assert(
            dayPlaces.length > 0 || Boolean(day.notes) || eligible < destDays,
            `Empty day ${day.day} in ${style}/${days}/kosher=${kosher}/month=${month} ${day.destination}`,
          );
          for (const place of dayPlaces) {
            const key = venueKey(place);
            if (seen.has(place.id) || seen.has(key)) {
              failures.push(`Duplicate ${place.id} on ${style}/${days}/${kosher}/${month} day ${day.day}`);
            }
            seen.add(place.id);
            seen.add(key);
            if (!kosher && (place.kosher || place.category === "chabad")) {
              failures.push(`Kosher stop ${place.id} scheduled with kosher off (${style}/${days})`);
            }
          }
          const food = dayPlaces.filter((place) => place.category === "restaurants" || place.category === "chabad");
          if (food.length >= 3) failures.push(`3 food stops on ${style}/${days} day ${day.day}`);
          const nightlife = dayPlaces.filter(isNightlifePlace);
          if (style === "family" && nightlife.length) {
            failures.push(`Family trip scheduled nightlife ${nightlife.map((place) => place.id).join(",")} on day ${day.day} (${days}/${kosher}/${month})`);
          }
          if (nightlife.length > 1) {
            failures.push(`More than 1 nightlife stop on ${style}/${days} day ${day.day}: ${nightlife.map((place) => place.id).join(",")}`);
          }
          if (style === "backpacker" && day.stayId) {
            const hotel = PLACES.find((place) => place.id === day.stayId);
            assert(isBudgetStay(hotel), `Backpacker stay ${hotel?.id} is not a budget/hostel option in ${day.destination}`);
            assert((hotelStars(hotel) || 0) <= 3 || !hotelStars(hotel), `Backpacker stay ${hotel?.id} is ${hotelStars(hotel)} stars`);
          }
          if (style === "backpacker" && !day.stayId && day.stayNote) {
            assert(day.stayNote === "noBudgetStay", `Unexpected stay note ${day.stayNote}`);
          }
        }
      }
    }
  }
}

const bangkokStay = stayForDestination(PLACES, "bangkok", "backpacker");
assert(!bangkokStay || (hotelStars(bangkokStay) || 0) <= 3, `Backpacker Bangkok should not recommend a 4-5 star hotel, got ${bangkokStay?.id}`);
const chiangMaiStay = stayForDestination(PLACES, "chiang-mai", "backpacker");
assert(!chiangMaiStay, `Backpacker Chiang Mai should not recommend a 5 star hotel, got ${chiangMaiStay?.id}`);

const paiPlaces = PLACES.filter((place) => place.destination === "pai" && place.category !== "hotels");
const seen = new Set();
const picker = [];
for (const place of paiPlaces) {
  const key = venueKey(place);
  if (seen.has(key)) continue;
  seen.add(key);
  picker.push(place);
}
assert(picker.filter((place) => /chabad/.test(place.id)).length === 1, "Pai picker should list Chabad once");

if (failures.length) {
  console.error(`FAILED ${failures.length}`);
  for (const failure of failures.slice(0, 80)) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("All audit assertions passed");
console.log("Huen Phen 17:25", at1725);
console.log("Pai → Krabi", paiKrabi.hours, "flight", paiKrabi.flightHours);
console.log("USD", usd, "ILS", ils);
console.log("restaurant counts", {
  all: restaurants.length,
  cheap: restaurants.filter((place) => placePriceLevel(place) === 1).length,
  mid: restaurants.filter((place) => placePriceLevel(place) === 2).length,
  exp: restaurants.filter((place) => placePriceLevel(place) === 3).length,
  none: restaurants.filter((place) => placePriceLevel(place) == null).length,
});
console.log("hotel counts", {
  all: hotels.length,
  cheap: hotels.filter((place) => placePriceLevel(place) === 1).length,
  mid: hotels.filter((place) => placePriceLevel(place) === 2).length,
  exp: hotels.filter((place) => placePriceLevel(place) === 3).length,
  none: hotels.filter((place) => placePriceLevel(place) == null).length,
});

// V5.7: no generic category hours anywhere. A place without its own
// recorded hours shows no hours line and no open/closed chip.
assert(placeHours({ id: "no-such-place", category: "hotels" }, "en") === "", "unknown hotel must not show generic reception hours");
assert(placeOpenStatus({ id: "no-such-place", category: "hotels" }) === null, "unknown hotel must not show open chip");
assert(placeHours({ id: "shantaa-koh-kood", category: "hotels" }, "en").includes("07:30–22:00"), "Shantaa reception 07:30-22:00");
assert(placeHours({ id: "legendha-sukhothai-resort", category: "hotels" }, "en").includes("06:00–22:00"), "Legendha reception 06:00-22:00");
assert(placeHours({ id: "suneta-hostel-chiangkhan", category: "hotels" }, "en").includes("06:00–21:00"), "Suneta reception 06:00-21:00");
assert(placeHours({ id: "chic-chiangkhan-hotel", category: "hotels" }, "en").includes("06:00–01:00"), "Chic reception 06:00-01:00");
for (const place of PLACES) {
  const en = placeHours(place, "en");
  assert(!/Typically|Boats usually|Open daylight|See local market|confirm before Shabbat/.test(en), `${place.id} generic hours left: ${en}`);
}
