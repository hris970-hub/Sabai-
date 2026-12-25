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

## Islands expansion — checked 2026-12-25

Koh Phi Phi 5→19, Koh Lanta 5→19, Krabi 9→20, Koh Tao 8→21 places
(app total 227→279). Every place below was verified open / current in
December 2026 from its official site or a recent (2025–26) reliable source
before being added. Prices are typical ranges from these sources, not live
quotes; high season spikes. Hours are only marked verified when they come
from the venue/operator itself (Barakuda dive-trip times, Koh Nang Yuan day
window); conflicting listing hours stay hedged in the app. All 52 new photos
are freely licensed Wikimedia Commons images recorded in
`src/photo-credits.json` and visually checked on contact sheets: 13 exact,
39 honestly labelled area photos. No hotel or press photos were used.

### Koh Phi Phi (14 new)

| Place id | Verification source | Notes |
|---|---|---|
| saii-phi-phi-island-village | saiihotels.com/phiphiisland-village + official 2025 factsheet; thailandlux.com Dec 2026 rates | Garden bungalow ~฿6,000 Jul / ~฿12,300 Mar |
| phi-phi-natural-resort | phiphinatural.com; Dec 2026 hotel guides | From ~฿2,500–4,180 by season |
| phi-phi-the-beach-resort | phiphithebeach.com; thailandlux.com Dec 2026 | Standard ~฿3,200 Jul / ~฿4,500 Mar |
| pp-princess-resort | ppprincess.com; thaiholidayguide.com checked 20 Dec 2026 | From ~฿3,500 |
| blanco-beach-bar-hostel | Hostelworld listing, Dec 2026 events | Dorms from ~฿200; ages 18–35, cash, passport held |
| pileh-lagoon | bookkrabitours.com/pileh-lagoon (26 Nov 2026) | Park fee ฿400/200; open during Maya Bay closure |
| phi-phi-viewpoint | visitphiphiislands.com checked 6 Dec 2026 | Entry ~฿50 |
| monkey-beach-phi-phi | doctorphiphi.com guide Nov 2026 | No entry fee; never feed monkeys |
| bamboo-island-phi-phi | bambooislandthailand.com Dec 2026 | Park fee ฿400/200 |
| efe-mediterranean-phi-phi | Tripadvisor reviews Nov–Dec 2026, Travellers' Choice 2026 | Falafel/hummus; not Israeli, not kosher |
| garlic-1992-phi-phi | Tripadvisor reviews Apr–Sep 2026 | Pad thai ~฿80–85 reported |
| cosmic-restaurant-phi-phi | Tripadvisor reviews Jan–Sep 2026 | Mains ~฿100–250 |
| slinky-beach-bar-phi-phi | bookkrabitours.com/phi-phi-nightlife (Nov 2026) | Fire show nightly; large Chang ~฿140 |
| barakuda-diving-phi-phi | barakudaphiphi.com/dive-trips (official, crawled 25 Dec 2026) | 2 dives ฿2,700 + ฿600 park fee; trip times official |

Existing-entry fix: `zeavola-phi-phi` was acquired by Outrigger, renovated
and reopened 1 May 2026 as **OUTRIGGER Phi Phi Island Resort** (fully open
16 Dec 2026); the entry was renamed in place (id kept for reviews/favorites)
with Dec 2026 rates ~฿8,800 Jul / ~฿17,100 Mar (thailandlux.com).

Not added: Viking Cave (cannot enter/land), Loh Samah Bay (Maya Bay access
pier, not standalone), Anna's (European/Thai, not Israeli), Rozmarin
(unverifiable). Verified reserves: Phi Phi CoCo, Viking Nature, Ibiza
House, Stones Bar dorms, Nui Beach, Papaya, Carlito's, Rolling Stoned,
Princess Divers.

### Koh Lanta (14 new)

No Israeli restaurant, certified kosher venue or Chabad house on Koh Lanta
could be verified for 2025–26 (visitasia.co.il kosher guide checked
9 Nov 2026; kosherwherever.com Oct 2026). Loro Loco serves hummus/falafel
but is not labelled Israeli or kosher.

| Place id | Verification source | Notes |
|---|---|---|
| twin-lotus-lanta | twinlotusresort.com; thailandlux.com Dec 2026 | From ~฿7,200; seasonal age policy |
| layana-lanta | layanaresort.com; thailandlux.com Dec 2026 | Adults-only; ~฿6,300 Jul / ~฿17,500 Mar |
| lanta-castaway | lantacastaway.com; Orbitz price 25 Dec 2026 | No pool; seasonal closures reported |
| srilanta-resort | srilantaresort.com; 2026 listings | From ~฿2,200–2,500 |
| blanco-hostel-lanta | HostelConnect read 25 Dec 2026; Cloudbeds "now open again" | Dorms from ฿350 low season |
| klong-dao-beach | koh-lanta-island.com guide Oct 2026 | Free public beach |
| kantiang-bay | lantalocal.com Nov 2026 | Free; quiet south-west bay |
| mu-ko-lanta-national-park | bookkrabitours.com Nov 2026 fees | Foreign adult ฿200; hours conflict, none published |
| lanta-old-town | asiaroamer.com 11 Dec 2026 | Distinct from the existing market entry |
| loro-loco-lanta | Tripadvisor reviews Jan–Nov 2026 | Pizza + hummus/falafel; cash only; not kosher |
| yang-garden-lanta | Tripadvisor Travellers' Choice 2026, Nov 2026 reviews | Dinner only; reserve; cash |
| why-not-bar-lanta | Tripadvisor reviews Jan–Oct 2026 | Fire show 20:30 reported |
| blue-planet-divers-lanta | blueplanetdivers.net (official, Dec 2026) | Koh Haa 2 dives ฿3,300–3,500 + park fee |
| saladan-walking-street | Tripadvisor Mar 2026; guides Dec 2026 | Times conflict; app stays hedged |

Not added: Patty's Secret Garden (permanently/possibly closed listings
conflict), Tiger Cave Lanta (unverified; not Krabi's Wat Tham Suea),
Diamond Cliff (not clearly standalone), Khlong Chak Waterfall (fee/access
conflict, seasonal — reserve). Verified reserves: Rawi Warin, Anda Lanta,
Lanta Sand, Lanta Casa Blanca, Non La Mer, Bamboo Bay, Drunken Sailors,
Uncle O, Living Room, Irish Embassy, Scubafish.

### Krabi (11 new)

| Place id | Verification source | Notes |
|---|---|---|
| centara-ao-nang | centarahotelsresorts.com 2026 offers; thailandlux.com 23 Dec 2026 | ~฿5,800 Jul / ~฿20,100 Jan |
| railay-bay-resort | krabi-railaybay.com; Expedia Nov 2026 | ~฿2,500–4,000 |
| krabi-seabass-hotel | krabiseabasshotel.com (official, Dec 2026) | ฿1,250–2,100 |
| blanco-hideout-railay | blancothailand.com; Hostelworld Nov 2026 | Ages 18–35; dorms ฿350–800 |
| phra-nang-cave-beach | guides Nov 2026 | Free on foot; Princess Cave shrine |
| emerald-pool-krabi | tourismthailand.org; guides Nov–Dec 2026 | Foreign adult ฿400; hours hedged |
| tiger-cave-temple-krabi | guides Nov–Dec 2026 | Entry reports conflict; heat risk stated |
| hong-island-krabi | hongislandkrabi.com checked Nov 2026 | Tour ฿1,245–1,695 + ฿300 park fee |
| kodam-kitchen-aonang | kodamkitchen.com; Dec 2026 guide prices | Hours conflict 22:00/22:30 close |
| schnitzel-challah-krabi | schnitzelchallakosher.com (official, live 25 Dec 2026) | Advertised kosher; app says verify certificate/supervision; cash only |
| ao-nang-landmark-night-market | guides Nov 2026, revisited May 2026 | Dishes ~฿70–100; hours hedged |

Existing-entry warning: `hillel-krabi` — Sep 2026 inspection reported by
Ynet/Thaiger (no offence established); kohsher.com (13 Dec 2026) marks it
"to verify". The entry already says confirm opening and supervision
directly; kept as-is pending direct confirmation.

Not added: Jenna's Bistro (permanently closed), Anyavee Tubkaek (renamed
Panorama Tubkaek), MediJungle (kosher claim uncorroborated), Boogie Bar
(open, but no verified photo/price — reserve). Verified reserves: Holiday
Inn Ao Nang, Sand Sea Railay, Pakasai, Deevana Plaza, Lae Lay Grill,
Carnivore, Four Islands tour, Hot Springs Klong Thom, Ao Thalane kayaking,
Why Not Bar Railay.

### Koh Tao (13 new)

| Place id | Verification source | Notes |
|---|---|---|
| haadtien-beach-resort | Expedia prices 19 Dec 2026; thailandlux.com | From ~฿4,400 Jul / ~฿8,700 Mar |
| tarna-align-resort | Tripadvisor Apr–Jul 2026; Expedia 22 Dec 2026 | From ~฿2,500–3,000 |
| sairee-cottage-resort | saireecottagediving.com (official, Dec 2026) | ฿800–5,500 by room/package |
| sensi-paradise-beach-resort | Reviews Oct–Dec 2026; Expedia 24 Dec 2026 | ~฿2,900–3,650 |
| shark-bay-thian-og | Snorkelling guides Nov–Dec 2026 | Access fee conflict; app says confirm |
| tanote-bay | Guides checked Nov 2026 | Free; jump rock warning |
| koh-nang-yuan | nangyuan.com/visit-koh-nangyuan (official) | Entry ฿250; day visitors 10:00–15:00 verified |
| john-suwan-viewpoint | Guides Dec 2026 | Entry ~฿50 incl. Freedom Beach |
| milk-and-honey-tao | milkandhoneykohtao.com (official, live 25 Dec 2026); reviews Jan–Oct 2026 | Israeli-owned falafel/hummus; opening days conflict, app hedged |
| whitening-sairee | Tripadvisor reviews Mar–Dec 2026 | Mains ฿300+; minimum spend reported |
| fishbowl-beach-bar | Guides Sep–Dec 2026 | Buckets ~฿250–350 reported |
| big-blue-diving-tao | bigbluediving.com; price check 12 Nov 2026 | SSI Open Water ฿12,000 (not labelled PADI) |
| roctopus-dive-tao | roctopusdive.com (official, Dec 2026) | RAID Open Water ฿11,000 (not labelled PADI) |

Not added: Pinnacle Koh Tao (seasonal-closure conflict), Goodtime Beach
Backpackers (ambiguous identity), Blue Tao Beach Hotel (Sairee, volatile
prices/noise — reserve), Blue Water (verified, first alternate). Not
assessed: Summer Luxury, Koh Tao Cabana, Coral Grand, Aow Leuk, Mango
Viewpoint, Coconut Monkey, Cafe Culture, High Bar, Maya Beach Club, Leo
Bar, Master Divers.

## North + central expansion (2026-12-25)

49 new places, verified open Dec 2026. Prices typical, not live quotes.
Photos: 23 exact, 26 labeled area (Wikimedia Commons, credits in
src/photo-credits.json, visually checked on contact sheets; 5 weak area
photos replaced after inspection).

### Pai (10 new; 9 -> 19)
Reverie Siam (Expedia Dec 2026), Rose of Pai (Expedia 23 Dec 2026),
Common Grounds (Hostelworld Dec 2026), Pai Canyon (checked 9 Dec 2026),
White Buddha (checked Sep 2026), Bamboo Bridge (updated Dec 2026),
Om Garden / Charlie & Lek (Tripadvisor reviews 2026), Earth Tone
(checked Nov 2026), Spirit Bar (updated Oct 2026).
Not added: Edible Jazz (now operates as Jazz Up — re-verify under new
name), Pam Bok Waterfall + Yun Lai (verified reserves), Tha Pai Hot
Springs (possible duplicate of pai-hotspring-spa).

### Chiang Rai (13 new; 5 -> 18)
Le Meridien (official festive event 24 Dec 2026), Nak Nakara + Mercy
Hostel (Nov 2026 prices), Blue Temple (TAT, free 07:00–20:00),
Baan Dam (updated 11 Dec 2026), Wat Huay Pla Kang (lift fee reports
conflict — app hedges), Singha Park (TAT), Golden Triangle, Doi Tung,
Choui Fong (updated 25 Dec 2026), Clock Tower light show, Barrab
(Tripadvisor Oct 2026), Melt in Your Mouth (Dec 2026).
Not added: Reggae Bar + Akha Cottage (no 2025–26 verification),
Siam Corner (weak verification). Reserves: Khun Korn Waterfall
(seasonal closure), Hilltribe Museum.

### Kanchanaburi (13 new; 5 -> 18)
FloatHouse (official, checked Nov 2026), Felix + Good Times
(Nov 2026), Hintok River Camp (rates to Oct 2027), Bridge over the
River Kwai, Thailand–Burma Railway Centre, Hellfire Pass (official
DVA; reopened 8 Oct 2026 after floods), Wat Tham Sua, Sai Yok Noi
(reopened 10 Oct 2026), Mallika City, Giant Rain Tree, ElephantsWorld
(no riding/shows; hands-on feeding/bathing caveat in copy),
On's Thai Issan (Travellers' Choice 2026).
Not added: Mangosteen Cafe (permanently closed), No Name Bar /
Sugar Member / VN Guesthouse (no recent verification), Bell's
Pizzeria (weak verification), Lawa Cave (closed for repair Oct 2026,
reopening unverified), elephant riding camps (ethics).

### Ayutthaya (13 new; 5 -> 18)
Classic Kameo (official 2026 fact sheet), Baan Tye Wang (Agoda
Nov 2026), Stockhome Hostel (2026 stays), Wat Mahathat, Wat
Chaiwatthanaram, Wat Phanan Choeng (TAT 2025), Wat Yai Chai Mongkhon
(fee reports conflict — hedged), Bang Pa-In, island boat tour
(Nov 2026 prices), Roti Sai Mai Mae Pom (Michelin-checked Oct 2026),
Lung Lek (checked Jun 2026), Malakor (reviews Nov 2026),
Summer House (visit Nov 2026).
Not added: Ayutthaya Historical Study Centre (closed to public since
2019). Reserves: Kantary, Zleepinezz, Chao Sam Phraya Museum,
Japanese/Portuguese Villages (fee/hours conflicts).
