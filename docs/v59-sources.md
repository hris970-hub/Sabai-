# V5.9 — price levels, internal notes (audit fixes)

Base: main commit 732a736 (V5.8). Daniela's audit report of 2026-12-30 was
verified line by line against the code before fixing; every claim held.

## 1. Dive centres marked cheapest (fixed)

- `blue-view-divers-phi-phi` and `adang-sea-divers-lipe` (META_V58 in
  `src/place-meta.js`) carried an explicit `฿` tier while their recorded
  prices are 2,900 THB (two fun dives) and 1,600/3,200 THB. On the code's
  own scale any non-hotel amount above 600 THB is tier 3, and BB Divers
  Koh Chang is `฿฿฿` at the same prices. Both are now `฿฿฿`.
- Blue View's bare amounts now carry a currency (3900 THB / 13900 THB,
  ฿ in Hebrew) so they convert to ILS/USD like every other price. The
  park-fee line now reads as a traveller note: park fee extra in cash,
  check the current amount on site (the old text quoted conflicting
  400–600 reports with an internal "— verify").

## 2. Price level with no numeric price (fixed, mechanism + records)

Root cause: `placePriceLevel` trusted an explicit ฿ tier even when the
recorded price contained no amount at all. It now derives a level only
from a recorded price that contains a numeric amount; otherwise the
place has no level, so the price filters and the trip planner ignore it.
`scripts/test-audit-fixes.mjs` now fails if any place has a level with no
numeric price behind it, or if an internal note reaches a price line.

No source confirming any of these 11 levels was found in the docs, so
the tier symbols were removed. Non-price information was kept:

| Place | Before | After |
|---|---|---|
| tiger-cave-temple-krabi | "Free–฿ · entry reports conflict, bring small cash" | "Entry fee reports conflict — bring small cash" (level removed, note kept) |
| shark-bay-thian-og | "Free–฿ · access fees reported, confirm at entrance" | "Access fees reported — confirm at entrance" |
| schnitzel-challah-krabi | "฿฿ · cash only" | "Cash only" / "מזומן בלבד" |
| ons-thai-issan | "฿ · inexpensive" | no price (the word was the level) |
| silver-sand-samet | "฿฿ · mid-range · check dates" | no price |
| baan-ploy-samed | "฿฿ · mid-range" | no price |
| tawandang-buriram | "฿฿ · mid-range" | no price |
| sila-resort-sukhothai | "฿ · budget" | no price |
| poo-restaurant-sukhothai | "฿ · cheap eats" | no price |
| indochina-market-np | "฿ · by purchase" | "By purchase" / "לפי קנייה" |
| ban-na-pa-nat-tai-dam | "฿ · by visit / purchase" | "By visit / purchase" / "לפי ביקור וקנייה" |

## 3. Internal editing notes shown to travellers (removed)

The three price notes sat in PRICE_AUDIT_V56, which is applied last
("audit prices win") and had overwritten good OVERRIDE values:

- `japanico-phuket`: "— kosher status/hours found, no menu prices" →
  restored the OVERRIDE value "Check menu prices" / "בדקו מחירי תפריט"
  (a check-price placeholder, which the UI never shows as a price line).
- `oriya-falafel-samui`: "— existence/kosher status found, no menu
  prices" → same restoration.
- `klong-prao-beach`: "Free (drop unverified lounger price)" → "Free" /
  "חינם" only, in both the audit table and the base OVERRIDE entry (the
  shadowed "loungers about 100–150 THB" was dropped, not restored: no
  verified source for it was recorded).

Sweep of every price field and every HE/EN description for the same
kind of note found three more, also fixed:

- `blue-view-divers-phi-phi` / `adang-sea-divers-lipe` descriptions
  (EN only): "Specific replacement for generic …" sentences removed.
- `time-for-lime-lanta` description (EN): "NOT kosher-certified — do
  not mark kosher" (an instruction to editors) → "Not kosher-certified."
- `khao-lak-lam-ru-national-park` description (EN): "Ton Chong Fa
  waterfall already live separately; this entry = …" removed; the
  traveller part kept ("Keep your ticket — it is reported valid the
  same day at Ton Chong Fa waterfall").
- `real-rocks-climbing-railay` description (EN): "CAVEAT: … verify
  permit status and insurance before publishing" → traveller wording
  ("…check permit status and insurance before booking"), safety content
  kept.
- `koh-adang` price (audit table): "(specified; was \"park ticket
  required\")" edit-history parenthetical removed in all languages.

Checked and deliberately kept (traveller-facing, not editorial):
Shilat Pattaya's "kosher supervision unverified" blurb and "verify
directly" description (a disclosure to travellers, mirrored in Hebrew);
source attributions inside prices such as "(Oct 2026 listing)" /
"per listings", which are the catalog's established freshness style;
one hours line noting "reception hours unverified" (hours, not price —
flagged for a future hours round).

Noted, not changed (outside this round's scope): `bb-divers-kood`
carries an explicit ฿฿ tier with 3,500 THB prices, where the amount
scale would give ฿฿฿; its tier has a numeric price behind it, so the
mechanism fix does not touch it.
