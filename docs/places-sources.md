# Place verification sources

## Koh Phangan expansion — checked 2026-12-25

Koh Phangan went from 7 to 25 places. Every place below was verified open /
current in December 2026 from its official site or a recent (2026) reliable
source before being added. Prices in the app are typical ranges from these
sources, not live quotes; December–January and Full Moon weeks spike,
especially in Haad Rin. Hours are only shown as verified when they come from
the venue itself (see `docs/hours-sources.md`); where sources conflict, the
app stays hedged instead of publishing one version as fact.

### Hotels

| Place id | Verification source | Notes |
|---|---|---|
| anantara-rasananda | https://www.anantara.com/en/rasananda-koh-phangan and /offers | Official offers valid into 2026/2027; advance purchase from ฿11,900, blackout 22 Dec 2026–6 Jan 2027 |
| explorar-phangan | https://www.explorarhotels.com/koh-phangan/ | Official room list ฿4,500–14,535; 16+ adults only, Haad Rin Nai |
| cocohut-phangan | https://www.cocohutkohphangan.com/ | Official site current Dec 2026; typical $76–139 |
| milky-bay-resort | https://www.milkybayresort.com/ | Official site live 25 Dec 2026 with booking engine; typical ฿1,255–2,267 |
| seaflower-bungalows | https://seaflowerbungalows.com/ | Official site updated 14 Dec 2026; typical $28–75. Site notes a future renovation Apr 2028–Jan 2029 |
| shiralea-phangan | https://shiralea.com/about-us ; https://www.hostelworld.com/blog/best-hostels-for-the-full-moon-party/ | Official site + 2026 listing; new rooms opened Dec 2025–Jan 2026; dorm ~฿350–600 |

### Beaches, nature, parties

| Place id | Verification source | Notes |
|---|---|---|
| haad-rin-full-moon | https://thailandtravelkit.com/destinations/koh-phangan/full-moon-party/ ; https://en.wikipedia.org/wiki/Hat_Rin | Dec 2026 editions 24 + 31 Dec; gate wristband ฿200 (organiser-side figure, can change); dates can shift for Buddhist holy days |
| zen-beach | https://kohphangan.life/beach/zen-beach ; https://kohphangan.guide/zen-beach-koh-phangan/ | Informal sunset gathering, free, no organiser/hours |
| haad-yao-beach | https://kohphangan.life/beach/haad-yao-beach | Public beach, no entry fee |
| thong-nai-pan | https://kohphangan.life/thong-nai-pan-beach | Public beaches (Noi + Yai), no entry fee |
| phaeng-waterfall | https://kohphangan.com/phaeng-waterfall/ | National park entry ฿100 foreign adult / ฿50 child, cash. Park hours conflict between official directory (08:00–17:00) and park listings (~08:30–16:30), so the app shows hedged daytime text |
| amsterdam-bar | https://kohphangan.com/koh-phangan-viewpoints/ ; https://roamingvegans.com/koh-phangan-secret-viewpoint-bars/ | Open in 2026 reports. Entry fee unverifiable (reports: free with drink / 100 / 300 / 400 THB) and hours listing-only, so neither is published as fact |
| half-moon-festival | https://www.halfmoonfestival.com/post/halfmoon-x-psygathering ; https://kohphangan.com/half-moon-festival-koh-phangan/ | Recurring since 2002; 18–19 Dec 2026 edition ฿1,500–4,500 by ticket type. 2027 dates not yet published by the organiser, so the app does not hard-code dates. Pin is area-level (Ban Tai) |

### Restaurants and cafes

| Place id | Verification source | Notes |
|---|---|---|
| mamas-schnitzel | https://www.facebook.com/MamasSchnitzel ; https://destinationsuncovered.com/travel-planners/4-day-koh-phangan-itinerary/ (updated 1 Sep 2026, ate there) | Meal + beer ~฿220 reported Sep 2026 |
| shish-kebab-srithanu | https://kohphangan-live.com/restaurants/ (updated 20 Nov 2026) ; https://eatphangan.com/en/srithanu | Israeli grill, Srithanu; reported closed Saturdays. No published menu prices found — app range is a typical estimate |
| fishermans-phangan | http://fishermansphangan.com/ (official, live) ; https://thailandaddict.com/en/koh-phangan-seafood (updated 21 Jun 2026) | ~฿500–900/person reported Jun 2026 |
| niras-home-bakery | https://phanganist.com/koh-phangan/best-places-get-cakes-and-sweet-things-koh-phangan (updated 11 Dec 2026) | Thong Sala institution since 1985; inexpensive listing level, no exact menu prices — app range is a typical estimate |
| bubbas-coffee-phangan | http://www.bubbascoffee.com/ ; https://bubbascoffee.com/pages/menu | Official: 3 branches (Ban Tai, Haad Yao, Thong Sala), daily 07:00–17:00, brunch mains ฿240–360. Pin is the Haad Yao branch |

### Photos

All 18 new photos are freely licensed Wikimedia Commons images recorded in
`src/photo-credits.json`. Three are exact photos of the place
(`haad-rin-full-moon`, `haad-yao-beach`, `thong-nai-pan`); the other 15 are
honestly labelled area photos of the same beach/area. No hotel or press
photos were used. Local copies were downloaded with
`scripts/fetch_credited_photos.py` for the photo audit and visual check; the
app loads the credited Commons `remoteUrl`, as with the earlier 101.

### Checked but NOT added

- **Karma Kafe (Srithanu)** — closed in 2026 (vegan guide checked Oct 2026;
  place listing permanently closed).
- **Anutta (Hin Kong)** — permanently closed per two place listings; only
  stale guide mentions remain.
- **Holy Grill (Chaloklum)** — owners moved on by 2019; 2026 mentions recycle
  old copy, no active official page.
- **L'Alcove (Hin Kong)** — conflicting: official site live and an Aug 2026
  review, but a Dec 2026 guide found it shut in November and a listing says
  temporarily closed. Likely seasonal; verify directly before listing.
- **Mr. PITA (Thong Sala), Paprika / Taboon / Capara / Jaffa (Haad Rin)** —
  named in older guides with no dated 2025–2026 evidence; unverifiable.
- **Buri Rasa Village Phangan** — open, but rebranding to Avani from
  1 Jan 2027 with phased renovation through 2027
  (https://www.burirasa.com/phangan); skipped this round to avoid listing a
  name that is about to change. Revisit as "Avani (formerly Buri Rasa)".
- **Panviman, The Cabin, Phangan Bayshore, Santhiya, Longtail** — verified
  open, held back only to keep the round balanced (Thong Nai Pan already has
  Anantara; Haad Rin already has Explorar + Cocohut). Good candidates for a
  later round.
- **Wonderland Healing Center** — verified open, but it is an all-inclusive
  retreat programme (minimum 4 nights), not a normal hotel stay; skipped so
  the planner does not offer it as a regular hotel.
- **Than Sadet Waterfall, Khao Ra, Wat Phu Khao Noi, Eden Garden, Jungle
  Experience, Orion Cafe, Romanzo Tropicale** — verified current, held back
  for balance/size. Notes if added later: Khao Ra trail is seasonally closed
  15 May–15 Nov; Eden Garden is Saturday-only and intermittent in low season;
  Jungle Experience is tied to the Full Moon cycle; Orion Cafe official hours
  08:30–22:00 (https://www.orionhealing.com/orion-cafe/).
