// Scan every Hebrew price and hours text that a traveler can actually see
// (effective OVERRIDE value via placePrice / placeHours), plus any leftover
// source fields on the place object. Lists Latin letters, with an allowlist
// for proper names and units that convertPriceText does not rewrite.
import { PLACES } from "../src/data.js";
import { convertPriceText, placeHours, placePrice } from "../src/place-meta.js";

export const LATIN_ALLOWLIST = [
  "Open Water",
  "Beach Club",
  "Google",
  "PADI",
  "ATV",
  "km",
  "cm",
];

const LATIN_RE = /[A-Za-z]+(?:[ '\u2013-][A-Za-z]+)*/g;
const DOUBLED_PREP_RE = /ב ב[׳']/;

export function latinTokens(text) {
  return [...String(text || "").matchAll(LATIN_RE)].map((match) => match[0]);
}

export function unexpectedLatin(text, allowlist = LATIN_ALLOWLIST) {
  const allowed = new Set(allowlist);
  return latinTokens(text).filter((token) => !allowed.has(token));
}

export function hasDoubledPreposition(text) {
  return DOUBLED_PREP_RE.test(String(text || ""));
}

function ownPriceHe(place) {
  if (!place?.price) return "";
  if (typeof place.price === "object") return place.price.he || "";
  return "";
}

export function scanHebrewPriceHours() {
  const hits = [];
  for (const place of PLACES) {
    const priceHe = placePrice(place, "he", null);
    const hoursHe = placeHours(place, "he");
    const ownHe = ownPriceHe(place);
    for (const [field, text] of [
      ["price", priceHe],
      ["hours", hoursHe],
      ["ownPrice", ownHe],
    ]) {
      if (!text) continue;
      const latin = latinTokens(text);
      const unexpected = unexpectedLatin(text);
      const doubled = hasDoubledPreposition(text);
      if (latin.length || doubled) {
        hits.push({
          id: place.id,
          field,
          text,
          latin,
          unexpected,
          doubled,
        });
      }
    }
  }
  return hits;
}

const isMain = process.argv[1] && process.argv[1].endsWith("scan-he-price-hours.mjs");
if (isMain) {
  const hits = scanHebrewPriceHours();
  const unexpected = hits.filter((hit) => hit.unexpected.length || hit.doubled);
  console.log(`Scanned ${PLACES.length} places`);
  console.log(`Hebrew price/hours fields with Latin or doubled prepositions: ${hits.length}`);
  console.log(`Unexpected after allowlist (${LATIN_ALLOWLIST.join(", ")}): ${unexpected.length}`);
  console.log("THB is converted by convertPriceText; sample:", convertPriceText("200 ฿", "he", { ILS: 0.103 }).replace(/\u2066|\u2069/g, ""));
  for (const hit of hits) {
    const flags = [
      hit.unexpected.length ? `unexpected: ${hit.unexpected.join(", ")}` : "",
      hit.latin.length && !hit.unexpected.length ? `allowed: ${hit.latin.join(", ")}` : "",
      hit.doubled ? "doubled preposition" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    console.log(`${hit.id} [${hit.field}] ${flags}`);
    console.log(`  ${hit.text}`);
  }
  if (unexpected.length) process.exitCode = 1;
}
