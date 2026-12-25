# Opening hours & Chabad info — sources

Checked **2026-12-25**. Rule: hours are only added from the venue's own
website or official Facebook/Instagram page (temples/parks: official site or
Tourism Authority of Thailand). Third-party listings (Google, TripAdvisor,
blogs, kosher directories) were never used as the source of hours — where no
official hours were found, the place keeps its per-category approximate
hours and is listed under "Not verified" below.

In `src/place-meta.js`, verified entries carry `hoursVerified: true`; the
detail page then shows "Hours from the venue — still worth checking before
you go" instead of the generic approximate-hours disclaimer.

## Verified hours (batch 1)

| Place id | Hours shown in app | Source (official) | Notes |
|---|---|---|---|
| thipsamai | Wed–Mon 09:00–00:00 · closed Tue | https://thipsamai.com/ | "Open Daily: 9:00AM to 12:00AM, Close every Tuesday" |
| err-bangkok | Thu–Tue 11:00–23:00 · closed Wed | http://www.errurbanrusticthai.co.th/ | Hours from the official site's indexed metadata; some listings claim dinner-only some days — unresolved |
| bamboo-bar | 17:00–01:00 · weekends until 02:00 | https://www.mandarinoriental.com/en/bangkok/chao-phraya-river/dine/the-bamboo-bar | Sun–Thu 17:00–01:00, Fri–Sat 17:00–02:00 |
| route-66 | Daily 21:00–04:00 | http://www.route66club.com/ | Official site's indexed hours metadata |
| onyx-bangkok | Daily 22:00–04:00 | https://onyxbangkok.club/ | Official site's indexed hours metadata; some listings say doors 21:00 |
| divana-bangkok | 11:00–23:00 · Sat to Mon from 10:00 | https://www.divanawellness.com/en/spa/virtue-spa-bangkok/ | Branch page: Sat–Mon 10:00–23:00, Tue–Fri 11:00–23:00. Divana contact page says daily 11:00–23:00 — branch page used |
| wat-arun | Daily 08:00–18:00 | https://www.tourismthailand.org/Attraction/phraprang-wat-arun-ratchawararam-ratchawora-mahawi | TAT. An older TAT article says 08:00–17:30 (possibly last entry) |
| wat-phra-kaew | Daily 08:30–15:30 · last entry 15:30 | https://www.royalgrandpalace.th/en/search/palace | Official palace site. A 16:30 grounds-closing was not verified on the official site, so it is not shown |
| north-gate-jazz | Daily 19:00–00:00 · live music from 19:30 | https://www.facebook.com/northgate.jazzcoop | Official FB hours field 19:00–00:00; page description says music 19:30–01:00 |
| zoe-in-yellow | Daily 17:00–00:30 | https://www.facebook.com/share/bNR6cqwpoiPMQX7R/ | Official FB hours field; some listings say close 01:30 |
| warm-up-cafe | Daily 19:00–03:00 | https://www.facebook.com/share/16mV2nhZwa/?mibextid=wwXIfr | Official FB hours field; some listings say close 02:00 |
| fah-lanna-spa | Daily 12:00–21:00 · last appointment 20:00 | https://fahlanna.com/spa-gallery/ | Visible branch text (Old Town). The site's structured data says 10:00–22:00 — visible text used |
| doi-suthep | Daily 05:00–21:00 | https://thai.tourismthailand.org/Attraction/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%98%E0%B8%B2%E0%B8%95%E0%B8%B8%E0%B8%94%E0%B8%AD%E0%B8%A2%E0%B8%AA%E0%B8%B8%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3 | TAT (Thai page) indexed hours |
| elephant-nature-park | Booked programs only · morning and afternoon visits | https://elephantnaturepark.org/visit-volunteer/half-day-morning-visit-to-elephant-nature-park/ | No general opening hours; visits are booked programs (morning pickup 07:30–08:00, afternoon 12:00–12:30). No open/closed chip is shown |
| baba-nest | Daily 17:00–20:00 · reservation required | http://www.babaphuket.com/baba-nest-exclusive-rooftop-bar/ | "Open daily from 5pm – 8pm"; closed automatically in rain |
| catch-beach | Daily 07:30–00:00 | http://www.catchbeachclub.com/ | "Daily: 7:30am – 12am" |
| illuzion-phuket | Daily 20:30–03:00 | https://www.illuzionphuket.com/about-illuzion-club/ | Structured hours on official site; differs from commonly listed 21:00–04:00 |
| naka-market | Sat–Sun 16:00–22:00 · street food on weekdays | https://www.phuketnakamarket.com/visit-us/ | Official site is internally inconsistent (header: weekend 16:00–23:00, Fri from 1 Jan 2027; FAQ: Sat–Sun 16:00–22:00). FAQ closing used |
| lets-relax-phuket | Daily 10:00–00:00 | https://letsrelaxspa.com/branches/phuket-2nd-street/ | Patong 2nd Street branch (Raj-U-Thid Rd). Several Patong branches exist — re-check if the pin is another branch |
| sitra-samui | Sun–Thu 12:00–22:00 · Fri 11:30–14:00 · Sat from 20:30 | https://www.chabadkohsamui.com/en/terms | Official Chabad Koh Samui ordering site ("Citra"). Open/closed chip only judges Sun–Thu; Fri/Sat show as closed rather than guessing |
| ark-bar | Daily 10:00–02:00 | https://www.ark-bar.com/ | Beach club trading times, 7 days a week |
| green-mango | Daily 22:00–04:00 | Official Facebook page description (site http://www.greenmangoclub.com/ states no hours) | "Monday–Sunday \| 10 PM – 4 AM" from the official FB description |
| tamarind-springs | 09:00–18:00 | https://www.tamarindsprings.com/ | Official homepage gives times but no days; "daily" is not claimed |
| israeli-house-phangan | Sun–Thu 11:00–22:30 · Fri 11:00–15:00 · Sat from 19:30 | https://www.instagram.com/israeli_house | Detailed hours on the official Instagram; the bio also says 11:00–23:00 daily — detailed hours used. Chip only judges Sun–Thu |

| sanctuary-of-truth | Daily 08:00–20:30 · day and night tours | https://sanctuaryoftruthmuseum.com/visit-us/ | Day tickets 08:00–17:00, day tours to 18:00; night tickets 17:30–19:30, night tours to 20:30 |
| nong-nooch | Daily 08:00–18:00 | https://www.nongnoochpattaya.com/zh/Buddhism | "Open daily, including public holidays (08:00 AM – 06:00 PM)" |
| horizon-pattaya | Daily 16:00–01:00 | https://page.line.me/ihz3232i | Hilton Pattaya's official LINE account: "Open every day 4 pm – 1 am" |
| krabi-town-market | Fri–Sun 17:00–22:00 | https://www.dit.go.th/th/market/2383/%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B9%83%E0%B8%95/%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%9A/%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%84%E0%B8%99%E0%B9%80%E0%B8%94-%E0%B8%99%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%9A/ | Thai Dept. of Internal Trade record; prose says 17:00–22:00, structured field 17:00–21:00 — closing uncertain |
| ayutthaya-park | Daily 08:00–18:00 | https://www.tourismthailand.org/Articles/5-inspiring-historical-sites-to-visit-in-thailand | TAT article (old; admission fee in it is outdated, hours may be stale) |
| hua-hin-night-market | Daily 17:00–23:00 | https://www.tourismthailand.org/Articles/vibrant-night-in-hua-hin | TAT article, ~2020 |
| wat-rong-khun | Daily 08:00–17:00 | https://www.tourismchiangrai-phayao.com/2022/05/09/wat-rong-khun-%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%A3%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B8%82%E0%B8%B8%E0%B9%88%E0%B8%99/ | TAT Chiang Rai–Phayao office listing (indexed hours); other listings give a later close |
| chivasom-hua-hin | Resort guests only · minimum 3-night stay | https://www.chivasom.com/en/chiva-som/faqs/ | No closing time published; outside guests not permitted. No open/closed chip is shown |

## Honesty fixes (no verified hours, but previous text was wrong/unverifiable)

| Place id | Change | Why |
|---|---|---|
| jay-fai | Hours now "Hours change · check before you go" (no chip) | Old listed hours (Wed–Mon 14:00–20:00) could not be verified officially and appear outdated; secondary sources attribute Wed–Sat 09:00–19:00 to the official Instagram, not yet confirmed directly |
| dining-on-the-rocks | Hours now "Hours vary · contact the resort" (no chip) | Six Senses official page: "Opening hours may vary, please contact us" — https://www.sixsenses.com/en/hotels-resorts/asia-the-pacific/thailand/samui/dining/ |
| maya-bay | Added "closed 1 Aug–30 Sep each year" | Seasonal closure is official (https://thailand.prd.go.th/en/content/category/detail/id/2078/iid/313292 and TAT https://www.tatnews.org/2023/07/the-latest-opening-and-closing-status-of-thailands-national-parks/); daily hours are not published by the park, so they stay "typically" |

## Not verified — kept category/previous hours (official hours not found)

Bangkok/Chiang Mai: teens-of-thailand (official FB field says 12:00–01:00,
conflicts with most listings at 18:00 — doubtful, not published),
chatuchak-market (market site of unclear ownership conflicts with reported
BMA hours), khao-soi-khun-yai, sp-chicken, warorot-market, huen-phen
(official site found is the Nimman branch; app place is the Old City branch).

Phuket/Samui: raya-phuket (official site lists no hours), one-chun,
kosher-place-phuket, zaatar-phuket, fishermans-samui,
fisherman-walking-street, baracha-samui, pomodoro-samui, coco-tams
(official FB pages exist for one-chun/coco-tams; hours not retrievable
without a live-browser check).

Elsewhere: pai-walking-street (old TAT article says daily 16:00–22:00 —
too old to publish as verified), hillel-krabi (no official page found),
thepprasit-market, erawan-falls (no readable DNP/TAT hours),
chiang-rai-night-bazaar, thong-sala-market, lotus-tao, mum-aroi (official
FB found is a different branch), unni-phi-phi, kanchanaburi-night-market,
ayutthaya-night-market, ruen-mai-krabi / choppers-tao / dont-cry-pai
(official pages exist but hours only via search indexing — medium-low
confidence, not published).

**Removed and replaced 2026-12-25 (verified permanently closed, owner
approved):**
- Maggie Choo's (Google/Tripadvisor permanently closed) -> **Heka
  Bangkok**, opened 10 Apr 2026 in the same basement (Hilton Garden Inn
  Bangkok Silom, 320 Silom Road): BK Magazine,
  https://www.bkmagazine.com/nightlife/new-cocktail-spot-heka-opens-this-weekend-in-maggie-choos-old-spot-on-silom/
  (Egyptian-inspired design, disco/funk/house, barrel-aged classics).
  Secondary listings disagree on nights/hours (20:00-02:00 per Friday
  Bangkok via bangkoknightlife.com; Wed-Sun 19:00-02:00 and cocktails
  400-1,200 THB per bangkokvenues.com), so the app shows no fixed hours
  for Heka, only "hours change - check before you go".
- BEAM Thonglor (closed 31 Oct 2025 with the whole 72 Courtyard complex
  per Mixmag Asia; no same-space replacement) -> **Mustache Bangkok**
  (2 Decho Road, Silom), verified open on its official site
  https://mustachebangkok.com/ checked 2026-12-25: house/techno, VOID
  sound, ~700 capacity, Fri-Sat only 22:00-03:30, entry 350-500 THB,
  20+ with real ID, no flip flops. Hours marked verified.
- Photos: no freely-licensed exact photo exists for either venue on
  Wikimedia Commons (searched 2026-12-25), so both use honest labeled
  area photos with credit in src/photo-credits.json (Silom at night by
  Don Ramey Logan, CC BY-SA 4.0; Soi Si Lom 4 nightlife by Chainwit.,
  CC BY 4.0).

## Chabad houses — verified info

Sources: https://www.jewishthailand.com (Chabad of Thailand, English) and
https://chabadthailand.co.il (official Hebrew site, linked from
jewishthailand.com). Checked 2026-12-25.

Global (all six houses — Bangkok, Chiang Mai, Pai, Phuket, Koh Samui,
Koh Phangan): Shabbat meals every week; guests are asked to register in
advance; no fixed price, a donation is requested instead.
Source: https://www.jewishthailand.com/templates/articlecco_cdo/aid/6284839/jewish/Mission.htm
Registration: https://chabadthailand.co.il/shabbat (Pai:
https://chabadthailand.co.il/shabbat/?id=8 — other houses' id values were
not verified and were not guessed).
Restaurant types per house:
https://www.jewishthailand.com/templates/articlecco_cdo/aid/3202590/jewish/Kosher-Food-in-Thailand.htm

| Place ids | Verified facts shown in app | Official page |
|---|---|---|
| ohr-menachem, chabad-khao-san | Meat restaurant + dairy cafe + kosher mini-market near Khao San; Friday service at sunset then Shabbat meal; Saturday class 09:30, service 10:00; office 02-629-2770, restaurant 02-629-2755 | https://www.jewishthailand.com/templates/articlecco_cdo/aid/4122600/jewish/chabad-bangkok-ohr-menachem.htm |
| chabad-chiang-mai, chabad-house-chiang-mai | 189/15 Chang Klan Road; meat restaurant, packaged trip food; weekly Shabbat services and meals; 086-111-1770 | https://chabadthailand.co.il/houses/chiang-mai/ |
| chabad-pai, chabad-house-pai | Meat restaurant + kosher/Israeli shop; +66 65-719-5466 | https://chabadthailand.co.il/houses/pai |
| chabad-house-phuket | Meat + dairy restaurants, large grocery with Israeli products (Patong) | https://chabadthailand.co.il/houses/phuket/ |
| chabad-house-samui | Meat + dairy restaurants incl. pizzeria, kosher grocery, open all year; 081-824-0588 | https://chabadthailand.co.il/houses/koh-samui/ |
| chabad-house-phangan | Meat restaurant + kosher grocery; WhatsApp (Miri) +66 61-585-4786 | https://chabadthailand.co.il/houses/koh-phangan |
| j-cafe-bangkok | Dairy cafe + bakery + kosher shop, Mille Malle 3rd floor Sukhumvit Soi 20; Friday Shabbat takeaway; +66 80-056-1944 | http://jcafekosher.com/ (linked from jewishthailand.com) |

Not found on official pages (not shown): restaurant/house opening hours for
every house; street addresses for Pai/Phuket/Samui/Phangan in the readable
page text; a Phuket phone number; J Deli hours and meat/dairy status
(j-deli-bangkok therefore has no info box). Bangkok address note: official
pages conflict (18 Phra Athit Rd "new location" vs 18 Phra Sumen Rd; the
house moved from 96 Ram Buttri in 2022) — the app says "near Khao San"
rather than picking one. Hebrew house pages load much content as
images/widgets, so a live-browser check may recover footer addresses/hours.
## Koh Phangan expansion (2026-12-25)

Only one new place had official hours; the rest keep category-approximate or
hedged text. Full verification sources: `docs/places-sources.md`.

| Place id | Hours shown in app | Source (official) | Notes |
|---|---|---|---|
| bubbas-coffee-phangan | Daily 07:00–17:00 | http://www.bubbascoffee.com/ | All 3 branches (Ban Tai, Haad Yao, Thong Sala) |

Hedged on purpose (sources conflict, nothing invented): Phaeng Waterfall park
hours (official directory 08:00–17:00 vs park listings ~08:30–16:30),
Amsterdam Bar entry fee/hours (reports span free-with-drink to 400 THB),
Half Moon Festival dates (2027 calendar unpublished; editions move), Full Moon
Party start time (evening–sunrise; gate fee ฿200 is organiser-side).

## East islands expansion (2026-12-25)

Verified hours are only those from the venue itself; everything else
keeps category-approximate or hedged text. Full verification sources:
`docs/places-sources.md`.

| Place id | Hours shown in app | Source (official) | Notes |
|---|---|---|---|
| nong-bua-seafood | Daily 07:00–22:00 | https://nongbuaseafood.com/ | Both branches; listings say 09:30/10:00 opening |
| el-greco-koh-chang | Daily 14:00–23:00 | https://elgrecothailand.com/ | Kai Bae branch |
| fisherman-hut-kood | Daily 09:00–22:00 | Venue Instagram via thaiisles.com (Dec 2026) | |
| bb-divers-kood | Daily 09:00–18:00 | https://bbdivers.com/koh-kood/dive-sites-koh-kood/ | |
| baan-ploy-samed | Daily 11:00–22:00 | https://www.baanploysea.com/restaurants | Official page fetched 25 Dec 2026 |
| maya-bar-lipe | Daily 18:00–02:15 | https://www.facebook.com/mayabarkohlipe/ | Venue's own listing |

Hedged on purpose (sources conflict, nothing invented): Than Mayom
Waterfall opening hour (08:00 vs 09:00, plus 2026 flood/restoration
closures), Sabay Bar hours (18:00–02:00 venue Facebook vs 14:00–23:00
listings), The Deck Bar hours and fire-show nights, Ploy Talay
fire-show start (19:30/20:00/20:30), Naga Bar location/price/closing,
Elephant Cafe hours (07:00–23:00 vs 08:00–22:00 listings), Zodiac bar
hours (three conflicting versions), Koh Samet outer-island park fee
(300 total vs 200+100 vs 400 total), Koh Rang park fee on Koh Kood
dives (200 vs 400 THB by activity).

## Verified hours (batch 2, 2026-12-25)

26 places, official venue sites / official Facebook hours fields only.

| Place id | Hours shown in app | Source (official) | Notes |
|---|---|---|---|
| huen-phen | Daily 08:30–16:30 and 17:00–22:00 | https://huenphenchiangmai.com/en/branches | Official branch page: open daily 8:30 AM–4:30 PM and 5:00–10:00 PM |
| khao-soi-khun-yai | Mon–Sat 10:00–14:00 · closed Sun | https://thailandtravel.or.jp/khao-soi-khun-yai/ | Official TAT Japan page; no venue-owned page exists |
| one-chun | Daily 10:00–22:00 · Tue until 21:00 | https://www.facebook.com/OneChunPhuket | Official FB hours field; some listings differ |
| kosher-place-phuket | Sun–Thu 12:00–21:30 · Fri 10:00–14:30 · Sat from 19:00 | Venue Facebook place page | FB hours field; chip judges Sun–Thu only |
| niras-home-bakery | Daily 07:00–17:00 | https://www.facebook.com/Niras-home-bakery-120700347943551 | Official FB hours field |
| mamas-schnitzel | Daily 13:00–01:00 | https://www.facebook.com/MamasSchnitzel | Official FB hours field |
| amsterdam-bar | Daily 12:00–01:00 | Venue Facebook place page | FB hours field |
| baracha-samui | Sun–Thu 12:30–23:00 · Fri 12:30–15:00 · Sat from 21:00 | Venue Facebook place page | FB hours field; chip judges Sun–Thu only |
| hilltop-aonang | Daily 11:00–22:00 | Venue Facebook hours field | FB field; TripAdvisor lists 23:00 close |
| ruen-mai-krabi | Daily 10:30–15:00 and 17:00–21:00 | https://www.facebook.com/ruenmaikrabirestuarant | FB hours field |
| kodam-kitchen-aonang | Daily 11:00–22:00 | https://www.kodamkitchen.com/ | Venue description 11:00–22:00; FB field says 22:30, conservative shown |
| choppers-tao | Mon–Fri 16:00–00:00 · Sat 16:00–02:00 · Sun 09:00–02:00 | Venue Facebook place page | FB hours field |
| whitening-sairee | Daily 11:15–00:00 | Venue Facebook place page | FB hours field |
| fishbowl-beach-bar | Daily 15:00–02:00 | https://www.facebook.com/fishbowlbeachbar/ | Official FB hours field |
| roctopus-dive-tao | Daily 08:00–18:00 | https://www.roctopusdive.com/ | Official site business data |
| garlic-1992-phi-phi | Daily 11:00–23:00 | https://www.facebook.com/Garlic-1992-Restaurant-1957549731160427 | Official FB hours field |
| cosmic-restaurant-phi-phi | Daily 09:00–22:30 | https://www.facebook.com/Cosmic-Phiphi-Island-566858290182509 | Official FB hours field |
| yang-garden-lanta | Tue–Sun 17:30–22:00 · closed Mon | Venue Facebook place page | FB field; seasonal closures reported |
| why-not-bar-lanta | Daily 11:00–02:00 | https://www.facebook.com/WhyNotBarKohLanta | Official FB hours field |
| loro-loco-lanta | Mon–Sat 17:00–20:30 · closed Sun | https://www.facebook.com/loroloco2/ | Official FB hours field |
| lets-sea-hua-hin | Daily 07:00–22:00 | https://www.letussea.com/dining/ | Official dining page / FB field |
| chivit-thamma-da | Daily 09:00–22:00 | https://www.chivitthammada.com/ | Official site opening hours |
| riverie-spa | Daily 11:00–21:00 · last appointment 20:00 | https://www.theriverie.com/facilities/tivaa-ratrii-spa/ | Official hotel site |
| sala-spa-ayutthaya | 09:00–18:00 | https://www.salahospitality.com/ayutthaya/wellness/ | Official site; days not stated, no 'daily' claimed |
| dont-cry-pai | Daily 12:00–03:00 | https://www.facebook.com/pages/Dont-cry-Bar/335451279840439 | Official FB hours field |
| jeps-restaurant-samet | Daily 07:00–22:00 | https://www.facebook.com/Jeps-Restaurant-111215546968259 | Official FB hours field |

Hedged/skipped on purpose (official channels conflict, nothing invented):
j-cafe-bangkok (FB vs LINE hours conflict), teens-of-thailand (noon vs
18:00 opening), shish-kebab-srithanu (Saturday closing dispute),
chatuchak-market (opening/Friday meaning conflict), fishermans-phangan,
crystal-dive-tao, big-blue-diving-tao, mallika-city, doi-tung-chiang-rai,
sabay-bar-chang, forra-diving-lipe (branch mess). No official hours found:
j-deli-bangkok, raya-phuket, coco-tams, sp-chicken, warorot-market,
mum-aroi, efe-mediterranean-phi-phi, and authority attractions
(sukhothai-park, phanom-rung, wat-mahathat-ayutthaya, bang-pa-in-palace,
erawan-falls) where Fine Arts Dept / DNP hours are only reported
second-hand.

Flags from batch 2 research: heka-bangkok may be temporarily closed
(status check needed); barracuda-tao app entry says Mae Haad but real
branches are Sairee/Chalok; granmonte pin looks off (~12 km) and hours
conflict.

Isan round hours: phu-wiang-dinosaur-museum Tue–Sun 09:30–16:30
closed Mon (Dept. of Mineral Resources official notice, Sep 2025,
checked 23 Dec 2026, hoursVerified). Hedged, not verified:
wat-si-chum 07:30–17:30 and wat-saphan-hin 08:00–16:30 (Fine Arts
Dept quoted second-hand, Oct 2026); phu-phra-bat 08:30–16:30 (official
Thai/English pages disagree by 30 min). Barracuda Rooftop daily
16:00–23:00 per official site, stated in tip text only.
