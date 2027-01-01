import { readFileSync } from "node:fs";
import { PLACES } from "../src/data.js";
import { convertPriceText, placeHours, placePrice } from "../src/place-meta.js";
import {
  LATIN_ALLOWLIST,
  hasDoubledPreposition,
  scanHebrewPriceHours,
  unexpectedLatin,
} from "./scan-he-price-hours.mjs";

const failures = [];

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function numbersIn(text) {
  return [...String(text || "").matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((match) => match[0].replaceAll(",", ""));
}

const hits = scanHebrewPriceHours();
for (const hit of hits) {
  assert(
    hit.unexpected.length === 0,
    `${hit.id} Hebrew ${hit.field} has unexpected Latin (${hit.unexpected.join(", ")}): ${hit.text}`,
  );
  assert(!hit.doubled, `${hit.id} Hebrew ${hit.field} has a doubled preposition: ${hit.text}`);
}

for (const place of PLACES) {
  for (const [field, text] of [
    ["price", placePrice(place, "he", null)],
    ["hours", placeHours(place, "he")],
  ]) {
    if (!text) continue;
    const unexpected = unexpectedLatin(text);
    assert(
      unexpected.length === 0,
      `${place.id} Hebrew ${field} has unexpected Latin (${unexpected.join(", ")}): ${text}`,
    );
    assert(!hasDoubledPreposition(text), `${place.id} Hebrew ${field} has a doubled preposition: ${text}`);
    assert(!/\d·/.test(text), `${place.id} Hebrew ${field} is missing a space before ·: ${text}`);
  }
}

const before = JSON.parse(readFileSync(new URL("./he-changed-numeric-before.json", import.meta.url), "utf8"));
assert(before.length > 0, "numeric fixture for changed Hebrew fields is missing");
for (const row of before) {
  const place = PLACES.find((item) => item.id === row.id);
  assert(Boolean(place), `changed field place missing: ${row.id}`);
  if (!place) continue;
  const text = row.field === "hours" ? placeHours(place, "he") : placePrice(place, "he", null);
  const after = numbersIn(text);
  assert(
    JSON.stringify(after) === JSON.stringify(row.numbers),
    `${row.id} Hebrew ${row.field} numeric content changed: ${JSON.stringify(row.numbers)} -> ${JSON.stringify(after)} (${text})`,
  );
}

const rates = { ILS: 0.103 };
const samples = {
  "wat-arun": "200 ฿",
  "similan-islands": "2,200–4,500 ฿",
  "lipe-walking-street": "80–100 ฿",
};
for (const [id, amount] of Object.entries(samples)) {
  const place = PLACES.find((item) => item.id === id);
  const raw = placePrice(place, "he", null);
  assert(raw.includes(amount), `${id} Hebrew price should keep ${amount}: ${raw}`);
  const converted = convertPriceText(raw, "he", rates).replace(/\u2066|\u2069/g, "");
  assert(converted.includes("₪"), `${id} convertPriceText should show shekels: ${converted}`);
  assert(!/\d[\d,]*\s*฿/.test(converted), `${id} convertPriceText left a baht amount: ${converted}`);
}

assert(LATIN_ALLOWLIST.includes("Open Water"), "Open Water should stay on the Latin allowlist");
assert(placeHours(PLACES.find((place) => place.id === "ubon-national-museum"), "he").includes("סגור בימים ב׳–ג׳"), "Ubon museum hours should use סגור בימים");
assert(placeHours(PLACES.find((place) => place.id === "hillel-krabi"), "he").includes("ערבי חג"), "Hillel hours should say ערבי חג");
assert(placePrice(PLACES.find((place) => place.id === "wat-arun"), "he", null).includes("לתיירים זרים"), "Wat Arun price should say לתיירים זרים");

if (failures.length) {
  console.error(`Hebrew price/hours test failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Hebrew price/hours test passed (${PLACES.length} places, ${before.length} changed fields checked)`);
