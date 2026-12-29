// V5.6: no generic category price table. A place without its own
// recorded price shows no price line at all (never a category range
// that looks like the place's real price).
// V5.7: same for hours. No generic category hours table: a place
// without its own recorded hours shows no hours line and no
// open/closed chip (never category hours presented as its own).


// Hours helper for the verified-hours batch (2026-12-25): EN + HE are the
// live languages; es/ru mirror EN. Sources: docs/hours-sources.md.
const H = (en, he) => ({ en, he, es: en, ru: en });

const OVERRIDE = {
  "jay-fai": {
    price: { en: "฿฿฿ · 1,000–2,000 THB", he: "฿฿฿ · 1,000–2,000 ฿", es: "฿฿฿ · 1.000–2.000 THB", ru: "฿฿฿ · 1 000–2 000 THB" },
    // Old listed hours could not be verified on an official source and
    // appear outdated; stay vague rather than show wrong hours.
    hours: H("Hours change · check before you go", "השעות משתנות · בדקו לפני שמגיעים"),
  },
  thipsamai: {
    price: { en: "฿ · 80–180 THB", he: "฿ · 80–180 ฿", es: "฿ · 80–180 THB", ru: "฿ · 80–180 THB" },
    hours: H("Wed–Mon 09:00–00:00 · closed Tue", "ד׳–ב׳ 09:00–00:00 · סגור בג׳"),
    hoursVerified: true,
  },
  "khao-soi-khun-yai": {
    price: { en: "฿ · 60–120 THB", he: "฿ · 60–120 ฿", es: "฿ · 60–120 THB", ru: "฿ · 60–120 THB" },
    hours: H("Mon–Sat 10:00–14:00 · closed Sun", "ב׳–שבת 10:00–14:00 · סגור בראשון"),
    hoursVerified: true,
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
    // Six Senses states opening hours may vary; no fixed hours published.
    hours: H("Hours vary · contact the resort", "השעות משתנות · צרו קשר עם המלון"),
  },
  "bamboo-bar": {
    price: { en: "฿฿฿ · 450–900 THB", he: "฿฿฿ · 450–900 ฿", es: "฿฿฿ · 450–900 THB", ru: "฿฿฿ · 450–900 THB" },
    hours: H("17:00–01:00 · weekends until 02:00", "17:00–01:00 · בסופי שבוע עד 02:00"),
    hoursVerified: true,
  },
  "teens-of-thailand": {
    price: { en: "฿฿ · 350–550 THB", he: "฿฿ · 350–550 ฿", es: "฿฿ · 350–550 THB", ru: "฿฿ · 350–550 THB" },
    hours: { en: "Typically 19:00–01:00", he: "בדרך כלל 19:00–01:00", es: "Suele abrir 19:00–01:00", ru: "Обычно 19:00–01:00" },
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
  // Verified-hours batch 1 (2026-12-25), from each venue's official site or
  // official social page. Sources and quotes: docs/hours-sources.md.
  // English text must stay parseable by parseHoursText below: one optional
  // day range (Mon–Fri style), then one or more HH:MM–HH:MM ranges.
  // Split daily shifts are joined with and / & / , / (e.g. Huen Phen).
  "err-bangkok": { price: { en: "฿฿ · about 400–1,200 THB / person", he: "฿฿ · כ־400–1,200 ฿ לאדם", es: "฿฿ · about 400–1,200 THB / person", ru: "฿฿ · about 400–1,200 THB / person" }, hours: H("Thu–Tue 11:00–23:00 · closed Wed", "ה׳–ג׳ 11:00–23:00 · סגור בד׳"), hoursVerified: true },
  "route-66": { hours: H("Daily 21:00–04:00", "כל יום 21:00–04:00"), hoursVerified: true },
  "onyx-bangkok": { hours: H("Daily 22:00–04:00", "כל יום 22:00–04:00"), hoursVerified: true },
  "divana-bangkok": { hours: H("11:00–23:00 · Sat to Mon from 10:00", "11:00–23:00 · שבת עד שני מ־10:00"), hoursVerified: true },
  "wat-arun": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00"), hoursVerified: true },
  "wat-phra-kaew": { hours: H("Daily 08:30–15:30 · last entry 15:30", "כל יום 08:30–15:30 · כניסה אחרונה 15:30"), hoursVerified: true },
  "north-gate-jazz": { hours: H("Daily 19:00–00:00 · live music from 19:30", "כל יום 19:00–00:00 · מוזיקה חיה מ־19:30"), hoursVerified: true },
  "zoe-in-yellow": { hours: H("Daily 17:00–00:30", "כל יום 17:00–00:30"), hoursVerified: true },
  "warm-up-cafe": { hours: H("Daily 19:00–03:00", "כל יום 19:00–03:00"), hoursVerified: true },
  "fah-lanna-spa": { hours: H("Daily 12:00–21:00 · last appointment 20:00", "כל יום 12:00–21:00 · תור אחרון 20:00"), hoursVerified: true },
  "doi-suthep": { hours: H("Daily 05:00–21:00", "כל יום 05:00–21:00"), hoursVerified: true },
  "elephant-nature-park": {
    hours: H("Booked programs only · morning and afternoon visits", "רק בתוכניות מוזמנות מראש · ביקורי בוקר וצהריים"),
    hoursVerified: true,
  },
  "baba-nest": { hours: H("Daily 17:00–20:00 · reservation required", "כל יום 17:00–20:00 · בהזמנה מראש"), hoursVerified: true },
  "catch-beach": { hours: H("Daily 07:30–00:00", "כל יום 07:30–00:00"), hoursVerified: true },
  "illuzion-phuket": { hours: H("Daily 20:30–03:00", "כל יום 20:30–03:00"), hoursVerified: true },
  "naka-market": { hours: H("Sat–Sun 16:00–22:00 · street food on weekdays", "שבת–ראשון 16:00–22:00 · אוכל רחוב באמצע השבוע"), hoursVerified: true },
  "lets-relax-phuket": { hours: H("Daily 10:00–00:00", "כל יום 10:00–00:00"), hoursVerified: true },
  "sitra-samui": {
    price: { en: "฿฿ · moderate · schnitzel meal under $10 (2019)", he: "฿฿ · בינוני · ארוחת שניצל מתחת ל־10$ (2019)", es: "฿฿ · moderate · schnitzel meal under $10 (2019)", ru: "฿฿ · moderate · schnitzel meal under $10 (2019)" },
    hours: H("Sun–Thu 12:00–22:00 · Fri 11:30–14:00 · Sat from 20:30", "א׳–ה׳ 12:00–22:00 · שישי 11:30–14:00 · שבת מ־20:30"),
    hoursVerified: true,
  },
  "ark-bar": { hours: H("Daily 10:00–02:00", "כל יום 10:00–02:00"), hoursVerified: true },
  "green-mango": { hours: H("Daily 22:00–04:00", "כל יום 22:00–04:00"), hoursVerified: true },
  "tamarind-springs": { hours: H("09:00–18:00", "09:00–18:00"), hoursVerified: true },
  "israeli-house-phangan": {
    price: { en: "฿฿ · full meal about 200–350 THB", he: "฿฿ · ארוחה מלאה כ־200–350 ฿", es: "฿฿ · full meal about 200–350 THB", ru: "฿฿ · full meal about 200–350 THB" },
    hours: H("Sun–Thu 11:00–22:30 · Fri 11:00–15:00 · Sat from 19:30", "א׳–ה׳ 11:00–22:30 · שישי 11:00–15:00 · שבת מ־19:30"),
    hoursVerified: true,
  },
  "sanctuary-of-truth": { hours: H("Daily 08:00–20:30 · day and night tours", "כל יום 08:00–20:30 · סיורי יום ולילה"), hoursVerified: true },
  "nong-nooch": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00"), hoursVerified: true },
  "horizon-pattaya": { hours: H("Daily 16:00–01:00", "כל יום 16:00–01:00"), hoursVerified: true },
  "krabi-town-market": { hours: H("Fri–Sun 17:00–22:00", "שישי–ראשון 17:00–22:00"), hoursVerified: true },
  "ayutthaya-park": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00"), hoursVerified: true },
  "hua-hin-night-market": { hours: H("Daily 17:00–23:00", "כל יום 17:00–23:00"), hoursVerified: true },
  "wat-rong-khun": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00"), hoursVerified: true },
  "chivasom-hua-hin": {
    hours: H("Resort guests only · minimum 3-night stay", "לאורחי המלון בלבד · מינימום 3 לילות"),
    hoursVerified: true,
  },
  // Replacements for permanently closed venues (2026-12-25). Heka opened
  // Apr 2026 in Maggie Choo's old Silom basement (BK Magazine); secondary
  // listings disagree on its nights/hours, so no fixed hours are shown.
  // Mustache hours/tickets are from its official site. See
  // docs/hours-sources.md.
  "heka-bangkok": {
    price: { en: "฿฿฿ · 400–1,200 THB", he: "฿฿฿ · 400–1,200 ฿", es: "฿฿฿ · 400–1.200 THB", ru: "฿฿฿ · 400–1 200 THB" },
    hours: H("Hours change · check before you go", "השעות משתנות · בדקו לפני שמגיעים"),
  },
  // Koh Phangan expansion (2026-12-25). Prices are typical ranges from
  // official sites / 2026 guides, not live quotes; Full Moon weeks spike.
  // Sources per place: docs/places-sources.md.
  "anantara-rasananda": { price: { en: "฿฿฿ · 11,900+ THB / night", he: "฿฿฿ · 11,900+ ฿ ללילה", es: "฿฿฿ · 11.900+ THB / noche", ru: "฿฿฿ · 11 900+ THB / ночь" } },
  "explorar-phangan": { price: { en: "฿฿฿ · 4,500–14,500 THB / night", he: "฿฿฿ · 4,500–14,500 ฿ ללילה", es: "฿฿฿ · 4.500–14.500 THB / noche", ru: "฿฿฿ · 4 500–14 500 THB / ночь" } },
  "cocohut-phangan": { price: { en: "฿฿ · 2,500–4,500 THB / night", he: "฿฿ · 2,500–4,500 ฿ ללילה", es: "฿฿ · 2.500–4.500 THB / noche", ru: "฿฿ · 2 500–4 500 THB / ночь" } },
  "milky-bay-resort": { price: { en: "฿฿ · 1,300–2,300 THB / night", he: "฿฿ · 1,300–2,300 ฿ ללילה", es: "฿฿ · 1.300–2.300 THB / noche", ru: "฿฿ · 1 300–2 300 THB / ночь" } },
  "seaflower-bungalows": { price: { en: "฿ · 900–2,500 THB / night", he: "฿ · 900–2,500 ฿ ללילה", es: "฿ · 900–2.500 THB / noche", ru: "฿ · 900–2 500 THB / ночь" } },
  "shiralea-phangan": { price: { en: "฿ · dorm 350–600 THB · bungalows 750+ THB / night", he: "฿ · מעונות 350–600 ฿ · בקתות 750+ ฿ ללילה", es: "฿ · dormitorio 350–600 THB · bungalows 750+ THB / noche", ru: "฿ · дорм 350–600 THB · бунгало 750+ THB / ночь" } },
  "haad-rin-full-moon": {
    price: { en: "Beach free · party entry about 200 THB", he: "החוף חינם · כניסה למסיבה כ־200 ฿", es: "Playa gratis · entrada a la fiesta unos 200 THB", ru: "Пляж бесплатно · вход на вечеринку около 200 THB" },
    hours: H("Beach open 24 hours · party monthly, evening to sunrise", "החוף פתוח 24 שעות · מסיבה חודשית, מהערב עד הזריחה"),
  },
  "phaeng-waterfall": {
    price: { en: "฿ · park entry about 100 THB", he: "฿ · כניסה לפארק כ־100 ฿", es: "฿ · entrada al parque unos 100 THB", ru: "฿ · вход в парк около 100 THB" },
    // Park hours conflict between official directory and park listings;
    // stay hedged rather than publish one set as fact.
    hours: H("Daytime · last entry mid-afternoon, check at the gate", "בשעות היום · כניסה אחרונה באמצע אחר הצהריים, בדקו בשער"),
  },
  "amsterdam-bar": {
    // Entry-fee reports conflict (free with a drink to 400 THB) and hours
    // are listing-only; publish neither as fact.
    price: { en: "฿฿ · drinks 180–450 THB", he: "฿฿ · משקאות 180–450 ฿", es: "฿฿ · bebidas 180–450 THB", ru: "฿฿ · напитки 180–450 THB" },
    hours: H("Daily 12:00–01:00", "כל יום 12:00–01:00"),
    hoursVerified: true,
  },
  "half-moon-festival": {
    price: { en: "฿฿฿ · tickets about 1,400–4,500 THB by edition", he: "฿฿฿ · כרטיסים כ־1,400–4,500 ฿ לפי מהדורה", es: "฿฿฿ · entradas unos 1.400–4.500 THB según edición", ru: "฿฿฿ · билеты около 1 400–4 500 THB по изданию" },
    hours: H("Festival dates change · check the organiser page", "תאריכי הפסטיבל משתנים · בדקו בדף המארגן"),
  },
  "mamas-schnitzel": { price: { en: "฿ · 180–350 THB", he: "฿ · 180–350 ฿", es: "฿ · 180–350 THB", ru: "฿ · 180–350 THB" } },
  "shish-kebab-srithanu": { price: { en: "฿฿ · 250–500 THB", he: "฿฿ · 250–500 ฿", es: "฿฿ · 250–500 THB", ru: "฿฿ · 250–500 THB" } },
  "fishermans-phangan": { price: { en: "฿฿ · 500–900 THB", he: "฿฿ · 500–900 ฿", es: "฿฿ · 500–900 THB", ru: "฿฿ · 500–900 THB" } },
  "niras-home-bakery": { price: { en: "฿ · 120–280 THB", he: "฿ · 120–280 ฿", es: "฿ · 120–280 THB", ru: "฿ · 120–280 THB" } },
  "bubbas-coffee-phangan": {
    price: { en: "฿ · brunch 240–360 THB · coffee 80–100 THB", he: "฿ · בראנץ' 240–360 ฿ · קפה 80–100 ฿", es: "฿ · brunch 240–360 THB · café 80–100 THB", ru: "฿ · бранч 240–360 THB · кофе 80–100 THB" },
    hours: H("Daily 13:00–01:00", "כל יום 13:00–01:00"),
    hoursVerified: true,
  },
  "mustache-bangkok": {
    price: { en: "฿฿ · entry 350–500 THB", he: "฿฿ · כניסה 350–500 ฿", es: "฿฿ · entrada 350–500 THB", ru: "฿฿ · вход 350–500 THB" },
    hours: H("Fri–Sat 22:00–03:30", "שישי–שבת 22:00–03:30"),
    hoursVerified: true,
  },
  // Islands expansion (2026-12-25): Phi Phi, Lanta, Krabi, Tao. Prices are
  // typical ranges from official sites / Dec 2026 guides, not live quotes.
  // Sources per place: docs/places-sources.md.
  "saii-phi-phi-island-village": { price: { en: "฿฿฿ · 6,000–12,300 THB / night", he: "฿฿฿ · 6,000–12,300 ฿ ללילה", es: "฿฿฿ · 6,000–12,300 THB / night", ru: "฿฿฿ · 6,000–12,300 THB / night" } },
  "phi-phi-natural-resort": { price: { en: "฿฿ · 2,500–4,200 THB / night", he: "฿฿ · 2,500–4,200 ฿ ללילה", es: "฿฿ · 2,500–4,200 THB / night", ru: "฿฿ · 2,500–4,200 THB / night" } },
  "phi-phi-the-beach-resort": { price: { en: "฿฿ · 3,200–4,800 THB / night", he: "฿฿ · 3,200–4,800 ฿ ללילה", es: "฿฿ · 3,200–4,800 THB / night", ru: "฿฿ · 3,200–4,800 THB / night" } },
  "pp-princess-resort": { price: { en: "฿฿ · 3,500+ THB / night", he: "฿฿ · 3,500+ ฿ ללילה", es: "฿฿ · 3,500+ THB / night", ru: "฿฿ · 3,500+ THB / night" } },
  "blanco-beach-bar-hostel": { price: { en: "฿ · dorms from 200 THB / night", he: "฿ · מעונות מ־200 ฿ ללילה", es: "฿ · dorms from 200 THB / night", ru: "฿ · dorms from 200 THB / night" } },
  "pileh-lagoon": { price: { en: "฿ · park fee about 400 THB", he: "฿ · דמי פארק כ־400 ฿", es: "฿ · park fee about 400 THB", ru: "฿ · park fee about 400 THB" } },
  "phi-phi-viewpoint": { price: { en: "฿ · entry about 50 THB", he: "฿ · כניסה כ־50 ฿", es: "฿ · entry about 50 THB", ru: "฿ · entry about 50 THB" } },
  "monkey-beach-phi-phi": { price: { en: "Free · kayak rental about 100–200 THB / hour", he: "חינם · קיאק כ־100–200 ฿ לשעה", es: "Free · kayak rental about 100–200 THB / hour", ru: "Free · kayak rental about 100–200 THB / hour" } },
  "bamboo-island-phi-phi": { price: { en: "฿ · park fee about 400 THB", he: "฿ · דמי פארק כ־400 ฿", es: "฿ · park fee about 400 THB", ru: "฿ · park fee about 400 THB" } },
  "efe-mediterranean-phi-phi": { price: { en: "฿฿ · 260–400 THB", he: "฿฿ · 260–400 ฿", es: "฿฿ · 260–400 THB", ru: "฿฿ · 260–400 THB" } },
  "garlic-1992-phi-phi": { price: { en: "฿ · 100–180 THB", he: "฿ · 100–180 ฿", es: "฿ · 100–180 THB", ru: "฿ · 100–180 THB" } },
  "cosmic-restaurant-phi-phi": { price: { en: "฿ · 100–250 THB", he: "฿ · 100–250 ฿", es: "฿ · 100–250 THB", ru: "฿ · 100–250 THB" } },
  "slinky-beach-bar-phi-phi": { price: { en: "฿ · drinks about 140–300 THB", he: "฿ · משקאות כ־140–300 ฿", es: "฿ · drinks about 140–300 THB", ru: "฿ · drinks about 140–300 THB" } },
  "barakuda-diving-phi-phi": { price: { en: "฿฿ · two dives about 2,700 THB + park fee", he: "฿฿ · שתי צלילות כ־2,700 ฿ + דמי פארק", es: "฿฿ · two dives about 2,700 THB + park fee", ru: "฿฿ · two dives about 2,700 THB + park fee" }, hours: H("Daily 09:00–22:30", "כל יום 09:00–22:30"), hoursVerified: true },
  "twin-lotus-lanta": { price: { en: "฿฿฿ · 7,200+ THB / night", he: "฿฿฿ · 7,200+ ฿ ללילה", es: "฿฿฿ · 7,200+ THB / night", ru: "฿฿฿ · 7,200+ THB / night" } },
  "layana-lanta": { price: { en: "฿฿฿ · 6,300–17,500 THB / night", he: "฿฿฿ · 6,300–17,500 ฿ ללילה", es: "฿฿฿ · 6,300–17,500 THB / night", ru: "฿฿฿ · 6,300–17,500 THB / night" } },
  "lanta-castaway": { price: { en: "฿฿ · 1,500–4,000 THB / night", he: "฿฿ · 1,500–4,000 ฿ ללילה", es: "฿฿ · 1,500–4,000 THB / night", ru: "฿฿ · 1,500–4,000 THB / night" } },
  "srilanta-resort": { price: { en: "฿฿ · 2,200–3,500 THB / night", he: "฿฿ · 2,200–3,500 ฿ ללילה", es: "฿฿ · 2,200–3,500 THB / night", ru: "฿฿ · 2,200–3,500 THB / night" } },
  "blanco-hostel-lanta": { price: { en: "฿ · dorms from 350 THB / night", he: "฿ · מעונות מ־350 ฿ ללילה", es: "฿ · dorms from 350 THB / night", ru: "฿ · dorms from 350 THB / night" } },
  "klong-dao-beach": { price: { en: "Free · public beach", he: "חינם · חוף ציבורי", es: "Free · public beach", ru: "Free · public beach" } },
  "kantiang-bay": { price: { en: "Free · public beach", he: "חינם · חוף ציבורי", es: "Free · public beach", ru: "Free · public beach" } },
  "mu-ko-lanta-national-park": { price: { en: "฿ · park entry about 200 THB", he: "฿ · כניסה לפארק כ־200 ฿", es: "฿ · park entry about 200 THB", ru: "฿ · park entry about 200 THB" } },
  "lanta-old-town": { price: { en: "Free · museum by donation", he: "חינם · מוזיאון בתרומה", es: "Free · museum by donation", ru: "Free · museum by donation" } },
  "loro-loco-lanta": { price: { en: "฿฿ · 200–400 THB", he: "฿฿ · 200–400 ฿", es: "฿฿ · 200–400 THB", ru: "฿฿ · 200–400 THB" } },
  "yang-garden-lanta": { price: { en: "฿฿฿ · mains from about 240 THB", he: "฿฿฿ · עיקריות מכ־240 ฿", es: "฿฿฿ · mains from about 240 THB", ru: "฿฿฿ · mains from about 240 THB" } },
  "why-not-bar-lanta": { price: { en: "฿฿ · mains 150–250 THB", he: "฿฿ · עיקריות 150–250 ฿", es: "฿฿ · mains 150–250 THB", ru: "฿฿ · mains 150–250 THB" } },
  "blue-planet-divers-lanta": { price: { en: "฿฿ · two dives 3,300–3,500 THB + park fee", he: "฿฿ · שתי צלילות 3,300–3,500 ฿ + דמי פארק", es: "฿฿ · two dives 3,300–3,500 THB + park fee", ru: "฿฿ · two dives 3,300–3,500 THB + park fee" } },
  "saladan-walking-street": { price: { en: "฿ · dishes 100–150 THB", he: "฿ · מנות 100–150 ฿", es: "฿ · dishes 100–150 THB", ru: "฿ · dishes 100–150 THB" }, hours: H("Evenings · times vary, check locally", "בערבים · השעות משתנות, בדקו במקום") },
  "centara-ao-nang": { price: { en: "฿฿฿ · 5,800–20,100 THB / night", he: "฿฿฿ · 5,800–20,100 ฿ ללילה", es: "฿฿฿ · 5,800–20,100 THB / night", ru: "฿฿฿ · 5,800–20,100 THB / night" } },
  "railay-bay-resort": { price: { en: "฿฿ · 2,500–4,000 THB / night", he: "฿฿ · 2,500–4,000 ฿ ללילה", es: "฿฿ · 2,500–4,000 THB / night", ru: "฿฿ · 2,500–4,000 THB / night" } },
  "krabi-seabass-hotel": { price: { en: "฿฿ · 1,250–2,100 THB / night", he: "฿฿ · 1,250–2,100 ฿ ללילה", es: "฿฿ · 1,250–2,100 THB / night", ru: "฿฿ · 1,250–2,100 THB / night" } },
  "blanco-hideout-railay": { price: { en: "฿ · dorms 350–800 THB / night", he: "฿ · מעונות 350–800 ฿ ללילה", es: "฿ · dorms 350–800 THB / night", ru: "฿ · dorms 350–800 THB / night" } },
  "phra-nang-cave-beach": { price: { en: "Free on foot from Railay", he: "חינם ברגל מריילי", es: "Free on foot from Railay", ru: "Free on foot from Railay" } },
  "emerald-pool-krabi": { price: { en: "฿฿ · park entry about 400 THB", he: "฿฿ · כניסה לפארק כ־400 ฿", es: "฿฿ · park entry about 400 THB", ru: "฿฿ · park entry about 400 THB" }, hours: H("Daytime · arrive by about 15:00, check at the gate", "בשעות היום · הגיעו עד כ־15:00, בדקו בשער") },
  "tiger-cave-temple-krabi": { price: { en: "Free–฿ · entry reports conflict, bring small cash", he: "חינם–฿ · דיווחי הכניסה סותרים, הביאו מזומן קטן", es: "Free–฿ · entry reports conflict, bring small cash", ru: "Free–฿ · entry reports conflict, bring small cash" }, hours: H("Reported 06:00–18:00 · check locally", "מדווח 06:00–18:00 · בדקו במקום") },
  "hong-island-krabi": { price: { en: "฿฿ · tour about 1,245–1,695 THB + park fee", he: "฿฿ · טיול כ־1,245–1,695 ฿ + דמי פארק", es: "฿฿ · tour about 1,245–1,695 THB + park fee", ru: "฿฿ · tour about 1,245–1,695 THB + park fee" } },
  "kodam-kitchen-aonang": { price: { en: "฿ · 100–380 THB", he: "฿ · 100–380 ฿", es: "฿ · 100–380 THB", ru: "฿ · 100–380 THB" }, hours: H("11:00–22:00/22:30 · check on the day", "11:00–22:00/22:30 · בדקו באותו יום") },
  "schnitzel-challah-krabi": { price: { en: "฿฿ · cash only", he: "฿฿ · מזומן בלבד", es: "฿฿ · cash only", ru: "฿฿ · cash only" }, hours: H("Hours change · check before you go", "השעות משתנות · בדקו לפני שמגיעים") },
  "ao-nang-landmark-night-market": { price: { en: "฿ · dishes about 70–100 THB", he: "฿ · מנות כ־70–100 ฿", es: "฿ · dishes about 70–100 THB", ru: "฿ · dishes about 70–100 THB" }, hours: H("Evenings about 17:00–23:00 · check locally", "בערבים כ־17:00–23:00 · בדקו במקום") },
  "haadtien-beach-resort": { price: { en: "฿฿฿ · 4,400–8,700+ THB / night", he: "฿฿฿ · 4,400–8,700+ ฿ ללילה", es: "฿฿฿ · 4,400–8,700+ THB / night", ru: "฿฿฿ · 4,400–8,700+ THB / night" } },
  "tarna-align-resort": { price: { en: "฿฿ · 2,500–3,000+ THB / night", he: "฿฿ · 2,500–3,000+ ฿ ללילה", es: "฿฿ · 2,500–3,000+ THB / night", ru: "฿฿ · 2,500–3,000+ THB / night" } },
  "sairee-cottage-resort": { price: { en: "฿฿ · 800–5,500 THB / night", he: "฿฿ · 800–5,500 ฿ ללילה", es: "฿฿ · 800–5,500 THB / night", ru: "฿฿ · 800–5,500 THB / night" } },
  "sensi-paradise-beach-resort": { price: { en: "฿฿ · 2,900–3,650 THB / night", he: "฿฿ · 2,900–3,650 ฿ ללילה", es: "฿฿ · 2,900–3,650 THB / night", ru: "฿฿ · 2,900–3,650 THB / night" } },
  "shark-bay-thian-og": { price: { en: "Free–฿ · access fees reported, confirm at entrance", he: "חינם–฿ · דווחו דמי גישה, אשרו בכניסה", es: "Free–฿ · access fees reported, confirm at entrance", ru: "Free–฿ · access fees reported, confirm at entrance" } },
  "tanote-bay": { price: { en: "Free · snorkel rental about 100–200 THB", he: "חינם · שנורקל כ־100–200 ฿", es: "Free · snorkel rental about 100–200 THB", ru: "Free · snorkel rental about 100–200 THB" } },
  "koh-nang-yuan": { price: { en: "฿฿ · entry 250 THB + boat", he: "฿฿ · כניסה 250 ฿ + סירה", es: "฿฿ · entry 250 THB + boat", ru: "฿฿ · entry 250 THB + boat" }, hours: H("Mon–Sat 17:00–20:30 · closed Sun", "ב׳–שבת 17:00–20:30 · סגור בראשון"), hoursVerified: true },
  "john-suwan-viewpoint": { price: { en: "฿ · entry about 50 THB", he: "฿ · כניסה כ־50 ฿", es: "฿ · entry about 50 THB", ru: "฿ · entry about 50 THB" } },
  "milk-and-honey-tao": { price: { en: "฿฿ · 200–400 THB", he: "฿฿ · 200–400 ฿", es: "฿฿ · 200–400 THB", ru: "฿฿ · 200–400 THB" }, hours: H("Opening days vary · confirm before you go", "ימי הפתיחה משתנים · אשרו לפני שיוצאים") },
  "whitening-sairee": { price: { en: "฿฿฿ · mains 300+ THB", he: "฿฿฿ · עיקריות 300+ ฿", es: "฿฿฿ · mains 300+ THB", ru: "฿฿฿ · mains 300+ THB" } },
  "fishbowl-beach-bar": { price: { en: "฿฿ · buckets about 250–350 THB", he: "฿฿ · באקטים כ־250–350 ฿", es: "฿฿ · buckets about 250–350 THB", ru: "฿฿ · buckets about 250–350 THB" } },
  "big-blue-diving-tao": { price: { en: "฿฿ · Open Water about 12,000 THB", he: "฿฿ · מים פתוחים כ־12,000 ฿", es: "฿฿ · Open Water about 12,000 THB", ru: "฿฿ · Open Water about 12,000 THB" } },
  "roctopus-dive-tao": { price: { en: "฿฿ · Open Water about 11,000 THB", he: "฿฿ · מים פתוחים כ־11,000 ฿", es: "฿฿ · Open Water about 11,000 THB", ru: "฿฿ · Open Water about 11,000 THB" } },
  "zeavola-phi-phi": { price: { en: "฿฿฿ · 8,800–17,100 THB / night", he: "฿฿฿ · 8,800–17,100 ฿ ללילה", es: "฿฿฿ · 8,800–17,100 THB / noche", ru: "฿฿฿ · 8,800–17,100 THB / ночь" } },
  // North + central expansion (2026-12-25): Pai, Chiang Rai,
  // Kanchanaburi, Ayutthaya. Typical prices; sources in docs/places-sources.md.
  "reverie-siam-pai": { price: { en: "฿฿฿ · 4,800–6,800 THB / night", he: "฿฿฿ · 4,800–6,800 ฿ ללילה", es: "฿฿฿ · 4,800–6,800 THB / night", ru: "฿฿฿ · 4,800–6,800 THB / night" } },
  "rose-of-pai": { price: { en: "฿฿ · 2,400–3,500 THB / night", he: "฿฿ · 2,400–3,500 ฿ ללילה", es: "฿฿ · 2,400–3,500 THB / night", ru: "฿฿ · 2,400–3,500 THB / night" } },
  "common-grounds-pai": { price: { en: "฿ · dorms from 350 THB / night", he: "฿ · דורם מ־350 ฿ ללילה", es: "฿ · dorms from 350 THB / night", ru: "฿ · dorms from 350 THB / night" } },
  "pai-canyon": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00"), hoursVerified: true },
  "white-buddha-pai": { price: { en: "Free · donations welcome", he: "חינם · תרומות מתקבלות", es: "Free · donations welcome", ru: "Free · donations welcome" }, hours: H("Daily about 06:00–18:00 · check locally", "כל יום כ־06:00–18:00 · בדקו במקום") },
  "bamboo-bridge-pai": { price: { en: "฿ · entry about 30 THB", he: "฿ · כניסה כ־30 ฿", es: "฿ · entry about 30 THB", ru: "฿ · entry about 30 THB" }, hours: H("Daily about 08:00–17:00", "כל יום כ־08:00–17:00") },
  "om-garden-pai": { price: { en: "฿ · 120–280 THB", he: "฿ · 120–280 ฿", es: "฿ · 120–280 THB", ru: "฿ · 120–280 THB" }, hours: H("Daytime · closed one weekday, check locally", "בשעות היום · סגור יום אחד בשבוע, בדקו במקום") },
  "earth-tone-pai": { price: { en: "฿ · 150–280 THB", he: "฿ · 150–280 ฿", es: "฿ · 150–280 THB", ru: "฿ · 150–280 THB" }, hours: H("Sun–Fri 09:00–16:30 · closed Sat", "ראשון–שישי 09:00–16:30 · סגור שבת"), hoursVerified: true },
  "charlie-and-lek-pai": { price: { en: "฿ · 60–100 THB", he: "฿ · 60–100 ฿", es: "฿ · 60–100 THB", ru: "฿ · 60–100 THB" }, hours: H("Mon–Sat about 10:30–20:30 · closed Sun", "שני–שבת כ־10:30–20:30 · סגור ראשון") },
  "spirit-bar-pai": { price: { en: "฿ · beer about 90–130 THB", he: "฿ · בירה כ־90–130 ฿", es: "฿ · beer about 90–130 THB", ru: "฿ · beer about 90–130 THB" }, hours: H("Daily 17:00–00:00", "כל יום 17:00–00:00"), hoursVerified: true },
  "le-meridien-chiang-rai": { price: { en: "฿฿฿ · 3,000–6,000 THB / night", he: "฿฿฿ · 3,000–6,000 ฿ ללילה", es: "฿฿฿ · 3,000–6,000 THB / night", ru: "฿฿฿ · 3,000–6,000 THB / night" } },
  "nak-nakara-chiang-rai": { price: { en: "฿฿ · 1,500–2,200 THB / night", he: "฿฿ · 1,500–2,200 ฿ ללילה", es: "฿฿ · 1,500–2,200 THB / night", ru: "฿฿ · 1,500–2,200 THB / night" } },
  "mercy-hostel-chiang-rai": { price: { en: "฿ · dorms 350–500 THB / night", he: "฿ · דורם 350–500 ฿ ללילה", es: "฿ · dorms 350–500 THB / night", ru: "฿ · dorms 350–500 THB / night" } },
  "wat-rong-suea-ten": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Daily 07:00–20:00", "כל יום 07:00–20:00"), hoursVerified: true },
  "baan-dam-museum": { price: { en: "฿ · entry about 80 THB", he: "฿ · כניסה כ־80 ฿", es: "฿ · entry about 80 THB", ru: "฿ · entry about 80 THB" }, hours: H("Daily 09:00–17:00 · lunch break 12:00–13:00", "כל יום 09:00–17:00 · הפסקת צהריים 12:00–13:00"), hoursVerified: true },
  "wat-huay-pla-kang": { price: { en: "Free grounds · lift fee on site", he: "מתחם חינם · מעלית בתשלום במקום", es: "Free grounds · lift fee on site", ru: "Free grounds · lift fee on site" }, hours: H("Daily about 07:00–21:00 · lift to 18:00", "כל יום כ־07:00–21:00 · מעלית עד 18:00") },
  "singha-park-chiang-rai": { price: { en: "Free entry · tram about 150 THB", he: "כניסה חינם · טראם כ־150 ฿", es: "Free entry · tram about 150 THB", ru: "Free entry · tram about 150 THB" }, hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00"), hoursVerified: true },
  "golden-triangle-chiang-rai": { price: { en: "Free viewpoint · boat optional", he: "תצפית חינם · סירה אופציונלית", es: "Free viewpoint · boat optional", ru: "Free viewpoint · boat optional" } },
  "doi-tung-chiang-rai": { price: { en: "฿ · about 90 THB per site · combo about 220 THB", he: "฿ · כ־90 ฿ לאתר · משולב כ־220 ฿", es: "฿ · about 90 THB per site · combo about 220 THB", ru: "฿ · about 90 THB per site · combo about 220 THB" }, hours: H("Daily about 08:00–17:00", "כל יום כ־08:00–17:00") },
  "choui-fong-tea": { price: { en: "Free entry · café 55–150 THB", he: "כניסה חינם · קפה 55–150 ฿", es: "Free entry · café 55–150 THB", ru: "Free entry · café 55–150 THB" }, hours: H("Daily 08:30–17:30", "כל יום 08:30–17:30"), hoursVerified: true },
  "chiang-rai-clock-tower": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Light show 19:00, 20:00, 21:00", "מופע אור 19:00, 20:00, 21:00"), hoursVerified: true },
  "barrab-chiang-rai": { price: { en: "฿ · mains 100–320 THB", he: "฿ · עיקריות 100–320 ฿", es: "฿ · mains 100–320 THB", ru: "฿ · mains 100–320 THB" }, hours: H("11:00–20:00 · closed Wed", "11:00–20:00 · סגור רביעי"), hoursVerified: true },
  "melt-in-your-mouth-chiang-rai": { price: { en: "฿ · 80–300 THB", he: "฿ · 80–300 ฿", es: "฿ · 80–300 THB", ru: "฿ · 80–300 THB" }, hours: H("Daily 09:00–20:00", "כל יום 09:00–20:00"), hoursVerified: true },
  "floathouse-river-kwai": { price: { en: "฿฿฿ · about 10,100–10,600 THB / night", he: "฿฿฿ · כ־10,100–10,600 ฿ ללילה", es: "฿฿฿ · about 10,100–10,600 THB / night", ru: "฿฿฿ · about 10,100–10,600 THB / night" } },
  "felix-river-kwai": { price: { en: "฿฿ · 1,500–2,500 THB / night", he: "฿฿ · 1,500–2,500 ฿ ללילה", es: "฿฿ · 1,500–2,500 THB / night", ru: "฿฿ · 1,500–2,500 THB / night" } },
  "good-times-kanchanaburi": { price: { en: "฿ · from about 1,100 THB / night", he: "฿ · מכ־1,100 ฿ ללילה", es: "฿ · from about 1,100 THB / night", ru: "฿ · from about 1,100 THB / night" } },
  "hintok-river-camp": { price: { en: "฿฿ · about 2,000–3,500 THB / night", he: "฿฿ · כ־2,000–3,500 ฿ ללילה", es: "฿฿ · about 2,000–3,500 THB / night", ru: "฿฿ · about 2,000–3,500 THB / night" } },
  "bridge-river-kwai": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Open 24 hours", "פתוח 24 שעות"), hoursVerified: true },
  "thailand-burma-railway-centre": { price: { en: "฿ · entry about 160 THB", he: "฿ · כניסה כ־160 ฿", es: "฿ · entry about 160 THB", ru: "฿ · entry about 160 THB" }, hours: H("Daily about 09:00–16:00 · arrive by 14:30", "כל יום כ־09:00–16:00 · הגיעו עד 14:30") },
  "hellfire-pass": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Daily 09:00–16:00 · closed some holidays", "כל יום 09:00–16:00 · סגור בחלק מהחגים"), hoursVerified: true },
  "wat-tham-sua-kanchanaburi": { price: { en: "Free · small tram fee reported", he: "חינם · דווח תשלום קטן לקרונית", es: "Free · small tram fee reported", ru: "Free · small tram fee reported" }, hours: H("Daily about 08:00–17:00 · check locally", "כל יום כ־08:00–17:00 · בדקו במקום") },
  "sai-yok-noi-waterfall": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Daily about 08:00–16:30", "כל יום כ־08:00–16:30") },
  "mallika-city": { price: { en: "฿฿ · entry about 250 THB", he: "฿฿ · כניסה כ־250 ฿", es: "฿฿ · entry about 250 THB", ru: "฿฿ · entry about 250 THB" }, hours: H("Daily about 09:00–18:00", "כל יום כ־09:00–18:00") },
  "giant-rain-tree-kanchanaburi": { price: { en: "Free reported · check on site", he: "דווח חינם · בדקו במקום", es: "Free reported · check on site", ru: "Free reported · check on site" }, hours: H("Daytime · hours vary, check locally", "בשעות היום · השעות משתנות, בדקו במקום") },
  "elephantsworld-kanchanaburi": { price: { en: "฿฿ · half day about 1,800 THB · day about 2,500 THB", he: "฿฿ · חצי יום כ־1,800 ฿ · יום כ־2,500 ฿", es: "฿฿ · half day about 1,800 THB · day about 2,500 THB", ru: "฿฿ · half day about 1,800 THB · day about 2,500 THB" } },
  "ons-thai-issan": { price: { en: "฿ · inexpensive", he: "฿ · זול", es: "฿ · inexpensive", ru: "฿ · inexpensive" }, hours: H("Daily about 10:00–21:00", "כל יום כ־10:00–21:00") },
  "classic-kameo-ayutthaya": { price: { en: "฿฿ · 1,700–2,800 THB / night", he: "฿฿ · 1,700–2,800 ฿ ללילה", es: "฿฿ · 1,700–2,800 THB / night", ru: "฿฿ · 1,700–2,800 THB / night" } },
  "baan-tye-wang-ayutthaya": { price: { en: "฿฿ · 1,200–2,050 THB / night", he: "฿฿ · 1,200–2,050 ฿ ללילה", es: "฿฿ · 1,200–2,050 THB / night", ru: "฿฿ · 1,200–2,050 THB / night" } },
  "stockhome-hostel-ayutthaya": { price: { en: "฿ · private rooms about 580–750 THB / night", he: "฿ · חדר פרטי כ־580–750 ฿ ללילה", es: "฿ · private rooms about 580–750 THB / night", ru: "฿ · private rooms about 580–750 THB / night" } },
  "wat-mahathat-ayutthaya": { price: { en: "฿ · entry about 80 THB", he: "฿ · כניסה כ־80 ฿", es: "฿ · entry about 80 THB", ru: "฿ · entry about 80 THB" }, hours: H("Daily about 08:00–18:00", "כל יום כ־08:00–18:00") },
  "wat-chaiwatthanaram": { price: { en: "฿ · entry about 80 THB", he: "฿ · כניסה כ־80 ฿", es: "฿ · entry about 80 THB", ru: "฿ · entry about 80 THB" }, hours: H("Daily about 08:00–18:00 · arrive by 16:00", "כל יום כ־08:00–18:00 · הגיעו עד 16:00") },
  "wat-phanan-choeng": { price: { en: "฿ · entry about 20 THB", he: "฿ · כניסה כ־20 ฿", es: "฿ · entry about 20 THB", ru: "฿ · entry about 20 THB" }, hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00"), hoursVerified: true },
  "wat-yai-chai-mongkhon": { price: { en: "฿ · entry about 20–40 THB, check at gate", he: "฿ · כניסה כ־20–40 ฿, בדקו בשער", es: "฿ · entry about 20–40 THB, check at gate", ru: "฿ · entry about 20–40 THB, check at gate" }, hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00"), hoursVerified: true },
  "bang-pa-in-palace": { price: { en: "฿ · entry about 100 THB", he: "฿ · כניסה כ־100 ฿", es: "฿ · entry about 100 THB", ru: "฿ · entry about 100 THB" }, hours: H("Daily about 08:00–16:00 · may close for royal use", "כל יום כ־08:00–16:00 · עלול להיסגר לשימוש מלכותי") },
  "ayutthaya-boat-tour": { price: { en: "฿฿ · boat about 800–1,800 THB", he: "฿฿ · סירה כ־800–1,800 ฿", es: "฿฿ · boat about 800–1,800 THB", ru: "฿฿ · boat about 800–1,800 THB" } },
  "roti-sai-mai-mae-pom": { price: { en: "฿ · about 50 THB a set, cash only", he: "฿ · כ־50 ฿ לסט, מזומן בלבד", es: "฿ · about 50 THB a set, cash only", ru: "฿ · about 50 THB a set, cash only" }, hours: H("Daily about 08:00–19:00", "כל יום כ־08:00–19:00") },
  "lung-lek-boat-noodles": { price: { en: "฿ · bowls about 20–40 THB, cash", he: "฿ · קערית כ־20–40 ฿, מזומן", es: "฿ · bowls about 20–40 THB, cash", ru: "฿ · bowls about 20–40 THB, cash" }, hours: H("About 08:00–16:00 · closed some Wed–Thu", "כ־08:00–16:00 · סגור בחלק מימי רביעי–חמישי") },
  "malakor-ayutthaya": { price: { en: "฿ · 150–250 THB", he: "฿ · 150–250 ฿", es: "฿ · 150–250 THB", ru: "฿ · 150–250 THB" }, hours: H("Tue–Sun 11:00–20:30 · closed Mon", "שלישי–ראשון 11:00–20:30 · סגור שני"), hoursVerified: true },
  "summer-house-ayutthaya": { price: { en: "฿฿ · 200–400 THB", he: "฿฿ · 200–400 ฿", es: "฿฿ · 200–400 THB", ru: "฿฿ · 200–400 THB" }, hours: H("Daily 09:30–21:30", "כל יום 09:30–21:30"), hoursVerified: true },
  // East islands expansion (2026-12-25): Koh Chang, Koh Kood, Koh Samet,
  // Koh Lipe. Typical prices; sources in docs/places-sources.md.
  "kc-grande-koh-chang": { price: { en: "฿฿ · from about 2,400 THB / night, seasonal", he: "฿฿ · מכ־2,400 ฿ ללילה, עונתי", es: "฿฿ · from about 2,400 THB / night, seasonal", ru: "฿฿ · from about 2,400 THB / night, seasonal" } },
  "dinso-koh-chang": { price: { en: "฿฿฿ · about 4,500+ THB / night in high season", he: "฿฿฿ · כ־4,500+ ฿ ללילה בעונה", es: "฿฿฿ · about 4,500+ THB / night in high season", ru: "฿฿฿ · about 4,500+ THB / night in high season" } },
  "pajamas-koh-chang": { price: { en: "฿ · dorms about 400–550 THB / night", he: "฿ · דורם כ־400–550 ฿ ללילה", es: "฿ · dorms about 400–550 THB / night", ru: "฿ · dorms about 400–550 THB / night" } },
  "kai-bae-viewpoint": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Sunset stop · no set hours", "עצירת שקיעה · אין שעות קבועות") },
  "bang-bao-village": { price: { en: "Free to walk · seafood and boats extra", he: "חינם להסתובב · פירות ים וסירות בתוספת", es: "Free to walk · seafood and boats extra", ru: "Free to walk · seafood and boats extra" } },
  "klong-prao-beach": { price: { en: "Free · loungers about 100–150 THB", he: "חינם · מיטות שיזוף כ־100–150 ฿", es: "Free · loungers about 100–150 THB", ru: "Free · loungers about 100–150 THB" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "than-mayom-waterfall": { price: { en: "฿ · park entry 200 THB foreign adult · 100 THB child", he: "฿ · כניסת פארק 200 ฿ למבוגר זר · 100 ฿ לילד", es: "฿ · park entry 200 THB foreign adult · 100 THB child", ru: "฿ · park entry 200 THB foreign adult · 100 THB child" }, hours: H("Daytime · opening time disputed, check before going", "שעות היום · שעת הפתיחה שנויה במחלוקת, בדקו לפני שיוצאים") },
  "nong-bua-seafood": { price: { en: "฿฿ · dishes about 150–400 THB", he: "฿฿ · מנות כ־150–400 ฿", es: "฿฿ · dishes about 150–400 THB", ru: "฿฿ · dishes about 150–400 THB" }, hours: H("Daily 07:00–22:00", "כל יום 07:00–22:00"), hoursVerified: true },
  "el-greco-koh-chang": { price: { en: "฿฿ · mains about 350–600 THB", he: "฿฿ · עיקריות כ־350–600 ฿", es: "฿฿ · mains about 350–600 THB", ru: "฿฿ · mains about 350–600 THB" }, hours: H("Daily 14:00–23:00", "כל יום 14:00–23:00"), hoursVerified: true },
  "sabay-bar-chang": { price: { en: "฿฿ · cocktails about 200–350 THB", he: "฿฿ · קוקטיילים כ־200–350 ฿", es: "฿฿ · cocktails about 200–350 THB", ru: "฿฿ · cocktails about 200–350 THB" }, hours: H("Evenings · hours vary, check locally", "ערבים · השעות משתנות, בדקו במקום") },
  "koh-kood-resort": { price: { en: "฿฿ · from about 2,500–3,000 THB / night, high season higher", he: "฿฿ · מכ־2,500–3,000 ฿ ללילה, בעונה יותר", es: "฿฿ · from about 2,500–3,000 THB / night, high season higher", ru: "฿฿ · from about 2,500–3,000 THB / night, high season higher" } },
  "tolani-koh-kood": { price: { en: "฿฿ · from about 4,500 THB / night, seasonal", he: "฿฿ · מכ־4,500 ฿ ללילה, עונתי", es: "฿฿ · from about 4,500 THB / night, seasonal", ru: "฿฿ · from about 4,500 THB / night, seasonal" } },
  "shantaa-koh-kood": { price: { en: "฿฿ · about 4,000–5,500 THB / night", he: "฿฿ · כ־4,000–5,500 ฿ ללילה", es: "฿฿ · about 4,000–5,500 THB / night", ru: "฿฿ · about 4,000–5,500 THB / night" } },
  "high-season-koh-kood": { price: { en: "฿฿฿ · pool villas about 10,600–18,400 THB / night", he: "฿฿฿ · וילות בריכה כ־10,600–18,400 ฿ ללילה", es: "฿฿฿ · pool villas about 10,600–18,400 THB / night", ru: "฿฿฿ · pool villas about 10,600–18,400 THB / night" } },
  "mark-house-kood": { price: { en: "฿ · from about 1,500 THB / night", he: "฿ · מכ־1,500 ฿ ללילה", es: "฿ · from about 1,500 THB / night", ru: "฿ · from about 1,500 THB / night" } },
  "bang-bao-beach-kood": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "ao-phrao-kood": { price: { en: "Free · seafood dishes about 100–250 THB nearby", he: "חינם · מנות פירות ים כ־100–250 ฿ בסביבה", es: "Free · seafood dishes about 100–250 THB nearby", ru: "Free · seafood dishes about 100–250 THB nearby" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "makka-tree-kood": { price: { en: "Free", he: "חינם", es: "Free", ru: "Free" }, hours: H("Daylight only", "רק באור יום") },
  "ao-yai-kood": { price: { en: "Free to visit · seafood about 200–600 THB / person", he: "חינם לבקר · פירות ים כ־200–600 ฿ לאדם", es: "Free to visit · seafood about 200–600 THB / person", ru: "Free to visit · seafood about 200–600 THB / person" } },
  "deck-bar-kood": { price: { en: "฿฿ · moderate", he: "฿฿ · בינוני", es: "฿฿ · moderate", ru: "฿฿ · moderate" }, hours: H("Evenings · fire-show nights vary, check at the bar", "ערבים · ערבי מופע האש משתנים, בדקו בבר") },
  "fisherman-hut-kood": { price: { en: "฿฿ · about 300–600 THB / person", he: "฿฿ · כ־300–600 ฿ לאדם", es: "฿฿ · about 300–600 THB / person", ru: "฿฿ · about 300–600 THB / person" }, hours: H("Daily 09:00–22:00", "כל יום 09:00–22:00"), hoursVerified: true },
  "bb-divers-kood": { price: { en: "฿฿ · 2 boat dives 3,500 THB · Open Water 15,500 THB", he: "฿฿ · שתי צלילות סירה 3,500 ฿ · מים פתוחים 15,500 ฿", es: "฿฿ · 2 boat dives 3,500 THB · Open Water 15,500 THB", ru: "฿฿ · 2 boat dives 3,500 THB · Open Water 15,500 THB" }, hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00"), hoursVerified: true },
  "klong-chao-kayak": { price: { en: "฿ · kayak about 400 THB / 2 hours", he: "฿ · קיאק כ־400 ฿ לשעתיים", es: "฿ · kayak about 400 THB / 2 hours", ru: "฿ · kayak about 400 THB / 2 hours" }, hours: H("Daytime · rentals vary by shop", "שעות היום · ההשכרה משתנה בין חנויות") },
  "sai-kaew-beach-resort": { price: { en: "฿฿ · about 3,000–6,500 THB / night by season and package", he: "฿฿ · כ־3,000–6,500 ฿ ללילה לפי עונה וחבילה", es: "฿฿ · about 3,000–6,500 THB / night by season and package", ru: "฿฿ · about 3,000–6,500 THB / night by season and package" } },
  "paradee-samet": { price: { en: "฿฿฿ · about 11,000–22,500+ THB / night by season", he: "฿฿฿ · כ־11,000–22,500+ ฿ ללילה לפי עונה", es: "฿฿฿ · about 11,000–22,500+ THB / night by season", ru: "฿฿฿ · about 11,000–22,500+ THB / night by season" } },
  "le-vimarn-samet": { price: { en: "฿฿฿ · from about 5,900–7,000+ THB / night", he: "฿฿฿ · מכ־5,900–7,000+ ฿ ללילה", es: "฿฿฿ · from about 5,900–7,000+ THB / night", ru: "฿฿฿ · from about 5,900–7,000+ THB / night" } },
  "tubtim-samet": { price: { en: "฿ · from about 1,300–2,200 THB / night", he: "฿ · מכ־1,300–2,200 ฿ ללילה", es: "฿ · from about 1,300–2,200 THB / night", ru: "฿ · from about 1,300–2,200 THB / night" } },
  "silver-sand-samet": { price: { en: "฿฿ · mid-range · check dates", he: "฿฿ · בינוני · בדקו תאריכים", es: "฿฿ · mid-range · check dates", ru: "฿฿ · mid-range · check dates" }, hours: H("Club evenings · busiest weekends", "מועדון בערבים · עמוס בסופי שבוע") },
  "stay-samed": { price: { en: "฿ · dorms from about 900 THB / night", he: "฿ · דורם מכ־900 ฿ ללילה", es: "฿ · dorms from about 900 THB / night", ru: "฿ · dorms from about 900 THB / night" } },
  "ao-wong-duean": { price: { en: "Free · park fee 200 THB on island arrival", he: "חינם · דמי פארק 200 ฿ בהגעה לאי", es: "Free · park fee 200 THB on island arrival", ru: "Free · park fee 200 THB on island arrival" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "ao-hin-khok": { price: { en: "Free · park fee 200 THB on island arrival", he: "חינם · דמי פארק 200 ฿ בהגעה לאי", es: "Free · park fee 200 THB on island arrival", ru: "Free · park fee 200 THB on island arrival" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "samet-southern-tip": { price: { en: "Free · park fee 200 THB on island arrival", he: "חינם · דמי פארק 200 ฿ בהגעה לאי", es: "Free · park fee 200 THB on island arrival", ru: "Free · park fee 200 THB on island arrival" }, hours: H("Best at dawn and sunset · no set hours", "הכי טוב בזריחה ובשקיעה · אין שעות קבועות") },
  "samet-snorkel-trips": { price: { en: "฿฿ · about 500–990 THB / person · park fee extra", he: "฿฿ · כ־500–990 ฿ לאדם · דמי פארק בתוספת", es: "฿฿ · about 500–990 THB / person · park fee extra", ru: "฿฿ · about 500–990 THB / person · park fee extra" }, hours: H("Operator departures · check when booking", "יציאות לפי מפעיל · בדקו בהזמנה") },
  "ploy-talay-samet": { price: { en: "฿฿ · about 500 THB / person, seafood by weight extra", he: "฿฿ · כ־500 ฿ לאדם, פירות ים לפי משקל בתוספת", es: "฿฿ · about 500 THB / person, seafood by weight extra", ru: "฿฿ · about 500 THB / person, seafood by weight extra" }, hours: H("Fire show nightly from around 20:00 · arrive by 19:30", "מופע אש בכל ערב מכ־20:00 · הגיעו עד 19:30") },
  "jeps-restaurant-samet": { price: { en: "฿฿ · mid-range", he: "฿฿ · בינוני", es: "฿฿ · mid-range", ru: "฿฿ · mid-range" } },
  "baan-ploy-samed": { price: { en: "฿฿ · mid-range", he: "฿฿ · בינוני", es: "฿฿ · mid-range", ru: "฿฿ · mid-range" }, hours: H("Daily 07:00–22:00", "כל יום 07:00–22:00"), hoursVerified: true },
  "naga-bar-samet": { price: { en: "฿ · buckets about 150–300 THB", he: "฿ · באקטים כ־150–300 ฿", es: "฿ · buckets about 150–300 THB", ru: "฿ · buckets about 150–300 THB" }, hours: H("Late evening · hours vary", "מאוחר בערב · השעות משתנות") },
  "bundhaya-lipe": { price: { en: "฿฿ · from about 3,500 THB / night, peak higher", he: "฿฿ · מכ־3,500 ฿ ללילה, בשיא יותר", es: "฿฿ · from about 3,500 THB / night, peak higher", ru: "฿฿ · from about 3,500 THB / night, peak higher" } },
  "akira-lipe": { price: { en: "฿฿ · about 3,500–8,900 THB / night by season", he: "฿฿ · כ־3,500–8,900 ฿ ללילה לפי עונה", es: "฿฿ · about 3,500–8,900 THB / night by season", ru: "฿฿ · about 3,500–8,900 THB / night by season" } },
  "castaway-lipe": { price: { en: "฿฿ · garden bungalows about 3,000–4,500 THB / night", he: "฿฿ · בונגלוס גינה כ־3,000–4,500 ฿ ללילה", es: "฿฿ · garden bungalows about 3,000–4,500 THB / night", ru: "฿฿ · garden bungalows about 3,000–4,500 THB / night" } },
  "bloom-hostel-lipe": { price: { en: "฿ · dorms about 400–600 THB / night", he: "฿ · דורם כ־400–600 ฿ ללילה", es: "฿ · dorms about 400–600 THB / night", ru: "฿ · dorms about 400–600 THB / night" } },
  "sunrise-beach-lipe": { price: { en: "Free · park fee 200 THB on island arrival", he: "חינם · דמי פארק 200 ฿ בהגעה לאי", es: "Free · park fee 200 THB on island arrival", ru: "Free · park fee 200 THB on island arrival" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "sunset-beach-lipe": { price: { en: "Free · park fee 200 THB on island arrival", he: "חינם · דמי פארק 200 ฿ בהגעה לאי", es: "Free · park fee 200 THB on island arrival", ru: "Free · park fee 200 THB on island arrival" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "karma-beach-lipe": { price: { en: "Free · park fee 200 THB on island arrival", he: "חינם · דמי פארק 200 ฿ בהגעה לאי", es: "Free · park fee 200 THB on island arrival", ru: "Free · park fee 200 THB on island arrival" }, hours: H("Open 24 hours · swim in daylight", "פתוח 24 שעות · רחצה בשעות האור") },
  "koh-adang": { price: { en: "฿ · taxi-boat about 100 THB each way · park ticket required", he: "฿ · סירת מונית כ־100 ฿ לכיוון · נדרש כרטיס פארק", es: "฿ · taxi-boat about 100 THB each way · park ticket required", ru: "฿ · taxi-boat about 100 THB each way · park ticket required" }, hours: H("Day trip · seasonal closures June–September", "טיול יום · סגירות עונתיות ביוני–ספטמבר") },
  "jabang-snorkeling": { price: { en: "฿฿ · shared tour about 700 THB / person · park fee extra", he: "฿฿ · טיול משותף כ־700 ฿ לאדם · דמי פארק בתוספת", es: "฿฿ · shared tour about 700 THB / person · park fee extra", ru: "฿฿ · shared tour about 700 THB / person · park fee extra" }, hours: H("Day tours · seasonal closures June–September", "טיולי יום · סגירות עונתיות ביוני–ספטמבר") },
  "elephant-lipe": { price: { en: "฿฿ · brunch about 200–320 THB", he: "฿฿ · בראנץ' כ־200–320 ฿", es: "฿฿ · brunch about 200–320 THB", ru: "฿฿ · brunch about 200–320 THB" }, hours: H("Hours vary · check locally", "השעות משתנות · בדקו במקום") },
  "papaya-mom-lipe": { price: { en: "฿ · most dishes 80–150 THB", he: "฿ · רוב המנות 80–150 ฿", es: "฿ · most dishes 80–150 THB", ru: "฿ · most dishes 80–150 THB" } },
  "maya-bar-lipe": { price: { en: "฿฿ · premium cocktails for the island", he: "฿฿ · קוקטיילים יקרים יחסית לאי", es: "฿฿ · premium cocktails for the island", ru: "฿฿ · premium cocktails for the island" }, hours: H("Daily 18:00–02:15", "כל יום 18:00–02:15"), hoursVerified: true },
  "zodiac-bar-lipe": { price: { en: "฿ · beer about 100–160 THB", he: "฿ · בירה כ־100–160 ฿", es: "฿ · beer about 100–160 THB", ru: "฿ · beer about 100–160 THB" }, hours: H("Sunset into evening · hours vary", "מהשקיעה לתוך הערב · השעות משתנות") },
  "forra-diving-lipe": { price: { en: "฿฿ · Open Water 14,930 THB · fun dive 1,730 THB", he: "฿฿ · מים פתוחים 14,930 ฿ · צלילת כיף 1,730 ฿", es: "฿฿ · Open Water 14,930 THB · fun dive 1,730 THB", ru: "฿฿ · Open Water 14,930 THB · fun dive 1,730 THB" } },
  // Hua Hin + Pattaya expansion (2026-12-25). Sources: docs/places-sources.md
  "litera-hostel-huahin": {
    price: { en: "฿ · 390+ THB / night", he: "฿ · 390+ ฿ ללילה", es: "฿ · 390+ THB / night", ru: "฿ · 390+ THB / night" },
  },
  "g-hua-hin": {
    price: { en: "฿฿ · 1,600–3,500 THB / night", he: "฿฿ · 1,600–3,500 ฿ ללילה", es: "฿฿ · 1,600–3,500 THB / night", ru: "฿฿ · 1,600–3,500 THB / night" },
  },
  "holiday-inn-vana-nava": {
    price: { en: "฿฿฿ · 3,800–6,000 THB / night", he: "฿฿฿ · 3,800–6,000 ฿ ללילה", es: "฿฿฿ · 3,800–6,000 THB / night", ru: "฿฿฿ · 3,800–6,000 THB / night" },
  },
  "khao-takiab": {
    price: { en: "Free · songthaew 15–40 THB", he: "חינם · סונגתאו 15–40 ฿", es: "Free · songthaew 15–40 THB", ru: "Free · songthaew 15–40 THB" },
  },
  "phraya-nakhon-cave": {
    price: { en: "฿ · 200 THB park fee + boat ~400 THB", he: "฿ · 200 ฿ דמי פארק + סירה כ־400 ฿", es: "฿ · 200 THB park fee + boat ~400 THB", ru: "฿ · 200 THB park fee + boat ~400 THB" },
    hours: H("Daily 08:00–16:00", "כל יום 08:00–16:00"),
  },
  "vana-nava": {
    price: { en: "฿฿฿ · 850–1,400 THB", he: "฿฿฿ · 850–1,400 ฿", es: "฿฿฿ · 850–1,400 THB", ru: "฿฿฿ · 850–1,400 THB" },
    hours: H("Daily 11:00–17:00", "כל יום 11:00–17:00"),
    hoursVerified: true,
  },
  "ogen-hua-hin": {
    price: { en: "฿฿ · 180–450 THB", he: "฿฿ · 180–450 ฿", es: "฿฿ · 180–450 THB", ru: "฿฿ · 180–450 THB" },
  },
  "ko-mark-huahin": {
    price: { en: "฿฿ · 300–480 THB", he: "฿฿ · 300–480 ฿", es: "฿฿ · 300–480 THB", ru: "฿฿ · 300–480 THB" },
  },
  "chao-lay-seafood": {
    price: { en: "฿฿ · 400–600 THB", he: "฿฿ · 400–600 ฿", es: "฿฿ · 400–600 THB", ru: "฿฿ · 400–600 THB" },
  },
  "cicada-market": {
    price: { en: "Free entry · food by coupon", he: "כניסה חינם · אוכל בקופונים", es: "Free entry · food by coupon", ru: "Free entry · food by coupon" },
    hours: H("Fri–Sun 16:00–23:00", "ו׳–א׳ 16:00–23:00"),
    hoursVerified: true,
  },
  "tamarind-market": {
    price: { en: "฿ · 60–250 THB", he: "฿ · 60–250 ฿", es: "฿ · 60–250 THB", ru: "฿ · 60–250 THB" },
    hours: H("Thu–Sun 17:00–23:00", "ה׳–א׳ 17:00–23:00"),
  },
  "the-sky-huahin": {
    price: { en: "฿฿ · 290–450 THB", he: "฿฿ · 290–450 ฿", es: "฿฿ · 290–450 THB", ru: "฿฿ · 290–450 THB" },
    hours: H("Daily 17:00–00:00", "כל יום 17:00–00:00"),
    hoursVerified: true,
  },
  "nonze-hostel-pattaya": {
    price: { en: "฿ · 500–700 THB / night", he: "฿ · 500–700 ฿ ללילה", es: "฿ · 500–700 THB / night", ru: "฿ · 500–700 THB / night" },
  },
  "siam-at-siam-pattaya": {
    price: { en: "฿฿ · 2,500–4,000 THB / night", he: "฿฿ · 2,500–4,000 ฿ ללילה", es: "฿฿ · 2,500–4,000 THB / night", ru: "฿฿ · 2,500–4,000 THB / night" },
  },
  "centara-grand-mirage": {
    price: { en: "฿฿฿ · 5,300–8,000 THB / night", he: "฿฿฿ · 5,300–8,000 ฿ ללילה", es: "฿฿฿ · 5,300–8,000 THB / night", ru: "฿฿฿ · 5,300–8,000 THB / night" },
  },
  "pratumnak-big-buddha": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "wong-amat-beach": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
    hours: H("Open daylight hours", "פתוח בשעות האור"),
  },
  "ramayana-water-park": {
    price: { en: "฿฿฿ · 1,099–1,199 THB", he: "฿฿฿ · 1,099–1,199 ฿", es: "฿฿฿ · 1,099–1,199 THB", ru: "฿฿฿ · 1,099–1,199 THB" },
    hours: H("11:00–18:00 · closed Wed", "11:00–18:00 · סגור ברביעי"),
    hoursVerified: true,
  },
  "alcazar-cabaret": {
    price: { en: "฿฿ · 450–800 THB", he: "฿฿ · 450–800 ฿", es: "฿฿ · 450–800 THB", ru: "฿฿ · 450–800 THB" },
    hours: H("Shows 17:00, 18:30, 20:00, 21:30", "מופעים 17:00, 18:30, 20:00, 21:30"),
  },
  "birkat-eliyahu": {
    price: { en: "฿฿ · 200–600 THB", he: "฿฿ · 200–600 ฿", es: "฿฿ · 200–600 THB", ru: "฿฿ · 200–600 THB" },
  },
  "shawarma-factory-pattaya": {
    price: { en: "฿ · 100–250 THB", he: "฿ · 100–250 ฿", es: "฿ · 100–250 THB", ru: "฿ · 100–250 THB" },
  },
  "shambalooloo": {
    price: { en: "฿ · 120–280 THB", he: "฿ · 120–280 ฿", es: "฿ · 120–280 THB", ru: "฿ · 120–280 THB" },
    hours: H("Sun–Fri 11:00–23:00 · closed Sat", "א׳–ו׳ 11:00–23:00 · סגור בשבת"),
  },
  "walking-street-pattaya": {
    price: { en: "Free to walk · beer 80–150 THB", he: "הליכה חינם · בירה 80–150 ฿", es: "Free to walk · beer 80–150 THB", ru: "Free to walk · beer 80–150 THB" },
    hours: H("Pedestrian 19:00–04:00", "להולכי רגל 19:00–04:00"),
  },
  "lan-pho-market": {
    price: { en: "฿฿ · 350–650 THB / kg", he: "฿฿ · 350–650 ฿ לק״ג", es: "฿฿ · 350–650 THB / kg", ru: "฿฿ · 350–650 THB / kg" },
    hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00"),
  },
  // Verified hours batch 2 (2026-12-25). Sources: docs/hours-sources.md
  "huen-phen": {
    price: { en: "฿ · dishes about 80–250 THB", he: "฿ · מנות כ־80–250 ฿", es: "฿ · dishes about 80–250 THB", ru: "฿ · dishes about 80–250 THB" },
    hours: H("Daily 08:30–16:30 and 17:00–22:00", "כל יום 08:30–16:30 ו־17:00–22:00"),
    hoursVerified: true,
  },
  "one-chun": {
    price: { en: "฿฿ · about 250–500 THB / person", he: "฿฿ · כ־250–500 ฿ לאדם", es: "฿฿ · about 250–500 THB / person", ru: "฿฿ · about 250–500 THB / person" },
    hours: H("Daily 10:00–22:00 · Tue until 21:00", "כל יום 10:00–22:00 · בשלישי עד 21:00"),
    hoursVerified: true,
  },
  "kosher-place-phuket": {
    hours: H("Sun–Thu 12:00–21:30 · Fri 10:00–14:30 · Sat from 19:00", "א׳–ה׳ 12:00–21:30 · שישי 10:00–14:30 · שבת מ־19:00"),
    hoursVerified: true,
  },
  "baracha-samui": {
    hours: H("Sun–Thu 12:30–23:00 · Fri 12:30–15:00 · Sat from 21:00", "א׳–ה׳ 12:30–23:00 · שישי 12:30–15:00 · שבת מ־21:00"),
    hoursVerified: true,
  },
  "hilltop-aonang": {
    hours: H("Daily 11:00–22:00", "כל יום 11:00–22:00"),
    hoursVerified: true,
  },
  "ruen-mai-krabi": {
    price: { en: "฿฿ · about 200–500 THB / person", he: "฿฿ · כ־200–500 ฿ לאדם", es: "฿฿ · about 200–500 THB / person", ru: "฿฿ · about 200–500 THB / person" },
    hours: H("Daily 10:30–15:00 and 17:00–21:00", "כל יום 10:30–15:00 ו־17:00–21:00"),
    hoursVerified: true,
  },
  "choppers-tao": {
    hours: H("Mon–Fri 16:00–00:00 · Sat 16:00–02:00 · Sun 09:00–02:00", "ב׳–ו׳ 16:00–00:00 · שבת 16:00–02:00 · ראשון 09:00–02:00"),
    hoursVerified: true,
  },
  "lets-sea-hua-hin": {
    price: { en: "฿฿฿ · mains about 390–860 THB + tax/service", he: "฿฿฿ · עיקריות כ־390–860 ฿ + מס ושירות", es: "฿฿฿ · mains about 390–860 THB + tax/service", ru: "฿฿฿ · mains about 390–860 THB + tax/service" },
    hours: H("Daily 07:00–22:00", "כל יום 07:00–22:00"),
    hoursVerified: true,
  },
  "chivit-thamma-da": {
    price: { en: "฿฿ · about 250–500 THB / person", he: "฿฿ · כ־250–500 ฿ לאדם", es: "฿฿ · about 250–500 THB / person", ru: "฿฿ · about 250–500 THB / person" },
    hours: H("Daily 09:00–22:00", "כל יום 09:00–22:00"),
    hoursVerified: true,
  },
  "riverie-spa": {
    hours: H("Daily 11:00–21:00 · last appointment 20:00", "כל יום 11:00–21:00 · תור אחרון 20:00"),
    hoursVerified: true,
  },
  "sala-spa-ayutthaya": {
    hours: H("09:00–18:00", "09:00–18:00"),
    hoursVerified: true,
  },
  "dont-cry-pai": {
    hours: H("Daily 12:00–03:00", "כל יום 12:00–03:00"),
    hoursVerified: true,
  },
  "prasat-muang-tam": {
    price: { en: "฿ · 120 THB", he: "฿ · 120 ฿", es: "฿ · 120 THB", ru: "฿ · 120 THB" },
  },
  "khao-kradong-forest-park": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "chang-international-circuit": {
    price: { en: "Grounds free · race tickets ticketed", he: "המתחם חינם · מרוצים בכרטיס", es: "Grounds free · race tickets ticketed", ru: "Grounds free · race tickets ticketed" },
  },
  "buriram-walking-street": {
    price: { en: "Free entry · dinner 100–200 THB", he: "כניסה חינם · ארוחה 100–200 ฿", es: "Free entry · dinner 100–200 THB", ru: "Free entry · dinner 100–200 THB" },
  },
  "amari-buriram-united": {
    price: { en: "฿฿฿ · premium for Buriram", he: "฿฿฿ · יקר לבוריראם", es: "฿฿฿ · premium for Buriram", ru: "฿฿฿ · premium for Buriram" },
  },
  "klim-hotel-buriram": {
    price: { en: "฿฿ · 850+ THB / night", he: "฿฿ · 850+ ฿ ללילה", es: "฿฿ · 850+ THB / night", ru: "฿฿ · 850+ THB / night" },
  },
  "hop-inn-buriram": {
    price: { en: "฿ · 600–900 THB / night", he: "฿ · 600–900 ฿ ללילה", es: "฿ · 600–900 THB / night", ru: "฿ · 600–900 THB / night" },
  },
  "kai-yang-sida": {
    price: { en: "฿ · 100–300 THB", he: "฿ · 100–300 ฿", es: "฿ · 100–300 THB", ru: "฿ · 100–300 THB" },
  },
  "tawandang-buriram": {
    price: { en: "฿฿ · mid-range", he: "฿฿ · מחיר בינוני", es: "฿฿ · mid-range", ru: "฿฿ · mid-range" },
  },
  "wat-phra-that-nong-bua": {
    price: { en: "Free · donations", he: "חינם · תרומות", es: "Free · donations", ru: "Free · donations" },
  },
  "wat-thung-si-mueang": {
    price: { en: "Free · donations", he: "חינם · תרומות", es: "Free · donations", ru: "Free · donations" },
  },
  "ubon-national-museum": {
    price: { en: "฿ · 100–120 THB", he: "฿ · 100–120 ฿", es: "฿ · 100–120 THB", ru: "฿ · 100–120 THB" },
  },
  "thung-si-mueang-park": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "huk-mun-market": {
    price: { en: "Free entry · local food prices", he: "כניסה חינם · מחירי אוכל מקומיים", es: "Free entry · local food prices", ru: "Free entry · local food prices" },
  },
  "sunee-grand-ubon": {
    price: { en: "฿฿ · 900+ THB / night", he: "฿฿ · 900+ ฿ ללילה", es: "฿฿ · 900+ THB / night", ru: "฿฿ · 900+ THB / night" },
  },
  "the-bliss-ubon": {
    price: { en: "฿ · 900+ THB / night", he: "฿ · 900+ ฿ ללילה", es: "฿ · 900+ THB / night", ru: "฿ · 900+ THB / night" },
  },
  "laithong-hotel-ubon": {
    price: { en: "฿ · 700–1,200 THB / night", he: "฿ · 700–1,200 ฿ ללילה", es: "฿ · 700–1,200 THB / night", ru: "฿ · 700–1,200 THB / night" },
  },
  "indochine-ubon": {
    price: { en: "฿ · 100–250 THB", he: "฿ · 100–250 ฿", es: "฿ · 100–250 THB", ru: "฿ · 100–250 THB" },
  },
  "peppers-ubon": {
    price: { en: "฿฿ · mid-range", he: "฿฿ · מחיר בינוני", es: "฿฿ · mid-range", ru: "฿฿ · mid-range" },
  },
  "pb-valley-khao-yai": {
    price: { en: "฿ · tour 380 THB", he: "฿ · סיור 380 ฿", es: "฿ · tour 380 THB", ru: "฿ · tour 380 THB" },
  },
  "khao-yai-art-museum": {
    price: { en: "Free–50 THB", he: "חינם–50 ฿", es: "Free–50 THB", ru: "Free–50 THB" },
  },
  "chocolate-factory-khao-yai": {
    price: { en: "฿฿ · about 200–1,000 THB · free entry", he: "฿฿ · כ־200–1,000 ฿ · כניסה חינם", es: "฿฿ · about 200–1,000 THB · free entry", ru: "฿฿ · about 200–1,000 THB · free entry" },
  },
  "midwinter-khao-yai": {
    price: { en: "฿฿฿ · 500–1,000 THB", he: "฿฿฿ · 500–1,000 ฿", es: "฿฿฿ · 500–1,000 THB", ru: "฿฿฿ · 500–1,000 THB" },
  },
  "ribs-mannn-khao-yai": {
    price: { en: "฿฿ · 400–800 THB", he: "฿฿ · 400–800 ฿", es: "฿฿ · 400–800 THB", ru: "฿฿ · 400–800 THB" },
  },
  "thames-valley-khao-yai": {
    price: { en: "฿฿฿ · 3,500+ THB / night", he: "฿฿฿ · 3,500+ ฿ ללילה", es: "฿฿฿ · 3,500+ THB / night", ru: "฿฿฿ · 3,500+ THB / night" },
  },
  "hotel-labaris-khao-yai": {
    price: { en: "฿฿฿ · 4,500+ THB / night", he: "฿฿฿ · 4,500+ ฿ ללילה", es: "฿฿฿ · 4,500+ THB / night", ru: "฿฿฿ · 4,500+ THB / night" },
  },
  "khao-yai-garden-lodge": {
    price: { en: "฿ · 1,000+ THB / night", he: "฿ · 1,000+ ฿ ללילה", es: "฿ · 1,000+ THB / night", ru: "฿ · 1,000+ THB / night" },
  },
  "wat-si-chum": {
    price: { en: "฿ · 100–120 THB zone ticket", he: "฿ · כרטיס אזור 100–120 ฿", es: "฿ · 100–120 THB zone ticket", ru: "฿ · 100–120 THB zone ticket" },
    hours: H("Daily 07:30–17:30", "כל יום 07:30–17:30"),
  },
  "si-satchanalai-park": {
    price: { en: "฿ · 100–200 THB", he: "฿ · 100–200 ฿", es: "฿ · 100–200 THB", ru: "฿ · 100–200 THB" },
  },
  "ramkhamhaeng-museum": {
    price: { en: "฿ · 150 THB", he: "฿ · 150 ฿", es: "฿ · 150 THB", ru: "฿ · 150 THB" },
  },
  "wat-saphan-hin": {
    price: { en: "฿ · 100–120 THB zone ticket", he: "฿ · כרטיס אזור 100–120 ฿", es: "฿ · 100–120 THB zone ticket", ru: "฿ · 100–120 THB zone ticket" },
    hours: H("Daily 08:00–16:30", "כל יום 08:00–16:30"),
  },
  "sriwilai-sukhothai": {
    price: { en: "฿฿฿ · 4,100–4,700 THB / night", he: "฿฿฿ · 4,100–4,700 ฿ ללילה", es: "฿฿฿ · 4,100–4,700 THB / night", ru: "฿฿฿ · 4,100–4,700 THB / night" },
  },
  "sukhothai-treasure-resort": {
    price: { en: "฿฿ · 2,500+ THB / night", he: "฿฿ · 2,500+ ฿ ללילה", es: "฿฿ · 2,500+ THB / night", ru: "฿฿ · 2,500+ THB / night" },
  },
  "sila-resort-sukhothai": {
    price: { en: "฿ · budget", he: "฿ · תקציבי", es: "฿ · budget", ru: "฿ · budget" },
  },
  "poo-restaurant-sukhothai": {
    price: { en: "฿ · cheap eats", he: "฿ · אוכל זול", es: "฿ · cheap eats", ru: "฿ · cheap eats" },
  },
  "ban-na-ton-chan-homestay": {
    price: { en: "฿ · 800 THB / person incl. meals", he: "฿ · 800 ฿ לאדם כולל ארוחות", es: "฿ · 800 THB / person incl. meals", ru: "฿ · 800 THB / person incl. meals" },
  },
  "the-sands-khao-lak": {
    price: { en: "฿฿ · 2,800–3,500 THB / night", he: "฿฿ · 2,800–3,500 ฿ ללילה", es: "฿฿ · 2,800–3,500 THB / night", ru: "฿฿ · 2,800–3,500 THB / night" },
  },
  "la-flora-khao-lak": {
    price: { en: "฿฿฿ · 4,200+ THB / night", he: "฿฿฿ · 4,200+ ฿ ללילה", es: "฿฿฿ · 4,200+ THB / night", ru: "฿฿฿ · 4,200+ THB / night" },
  },
  "theppahrak-hostel-khaolak": {
    price: { en: "฿ · 350–450 THB / dorm bed", he: "฿ · 350–450 ฿ למיטת דורם", es: "฿ · 350–450 THB / dorm bed", ru: "฿ · 350–450 THB / dorm bed" },
  },
  "white-sand-beach-khao-lak": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "ton-chong-fa-waterfall": {
    price: { en: "฿ · 100 THB park entry", he: "฿ · כניסת פארק 100 ฿", es: "฿ · 100 THB park entry", ru: "฿ · 100 THB park entry" },
  },
  "sai-rung-waterfall": {
    price: { en: "Free · parking ~20 THB", he: "חינם · חניה כ־20 ฿", es: "Free · parking ~20 THB", ru: "Free · parking ~20 THB" },
  },
  "police-boat-813": {
    price: { en: "Free · donations", he: "חינם · תרומות", es: "Free · donations", ru: "Free · donations" },
  },
  "similan-islands": {
    price: { en: "฿฿฿ · day trip 2,800–3,400 THB", he: "฿฿฿ · טיול יום 2,800–3,400 ฿", es: "฿฿฿ · day trip 2,800–3,400 THB", ru: "฿฿฿ · day trip 2,800–3,400 THB" },
  },
  "spinach-restaurant-khao-lak": {
    price: { en: "฿ · 300–400 THB / person", he: "฿ · 300–400 ฿ לאדם", es: "฿ · 300–400 THB / person", ru: "฿ · 300–400 THB / person" },
  },
  "cheow-lan-lake": {
    price: { en: "฿฿ · park 300 THB + boat", he: "฿฿ · פארק 300 ฿ + סירה", es: "฿฿ · park 300 THB + boat", ru: "฿฿ · park 300 THB + boat" },
  },
  "panvaree-the-greenery": {
    price: { en: "฿฿฿ · package ~7,500 THB / person", he: "฿฿฿ · חבילה כ־7,500 ฿ לאדם", es: "฿฿฿ · package ~7,500 THB / person", ru: "฿฿฿ · package ~7,500 THB / person" },
  },
  "praiwan-raft-house": {
    price: { en: "฿฿ · package 5,000–6,600 THB / person", he: "฿฿ · חבילה 5,000–6,600 ฿ לאדם", es: "฿฿ · package 5,000–6,600 THB / person", ru: "฿฿ · package 5,000–6,600 THB / person" },
  },
  "chillax-khaosok-hostel": {
    price: { en: "฿ · dorm ~400 THB", he: "฿ · דורם כ־400 ฿", es: "฿ · dorm ~400 THB", ru: "฿ · dorm ~400 THB" },
  },
  "rock-and-treehouse-resort": {
    price: { en: "฿฿ · 2,300–2,800 THB / night", he: "฿฿ · 2,300–2,800 ฿ ללילה", es: "฿฿ · 2,300–2,800 THB / night", ru: "฿฿ · 2,300–2,800 THB / night" },
  },
  "elephant-hills-khao-sok": {
    price: { en: "฿฿฿ · packages from ~13,875 THB", he: "฿฿฿ · חבילות מכ־13,875 ฿", es: "฿฿฿ · packages from ~13,875 THB", ru: "฿฿฿ · packages from ~13,875 THB" },
  },
  "pawns-restaurant-khao-sok": {
    price: { en: "฿ · 80–200 THB / dish", he: "฿ · 80–200 ฿ למנה", es: "฿ · 80–200 THB / dish", ru: "฿ · 80–200 THB / dish" },
  },
  "coco-khao-sok-restaurant": {
    price: { en: "฿ · 40–220 THB", he: "฿ · 40–220 ฿", es: "฿ · 40–220 THB", ru: "฿ · 40–220 THB" },
  },
  "sok-river-canoe": {
    price: { en: "฿฿ · 800–1,100 THB / person", he: "฿฿ · 800–1,100 ฿ לאדם", es: "฿฿ · 800–1,100 THB / person", ru: "฿฿ · 800–1,100 THB / person" },
  },
  "ban-chiang-museum": {
    price: { en: "฿ · ~200 THB", he: "฿ · כ־200 ฿", es: "฿ · ~200 THB", ru: "฿ · ~200 THB" },
  },
  "phu-phra-bat": {
    price: { en: "฿ · 120 THB", he: "฿ · 120 ฿", es: "฿ · 120 THB", ru: "฿ · 120 THB" },
    hours: H("Daily 08:30–16:30", "כל יום 08:30–16:30"),
  },
  "kham-chanot": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "nong-prajak-park": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "vt-nam-nueng-udon": {
    price: { en: "฿ · 100–250 THB", he: "฿ · 100–250 ฿", es: "฿ · 100–250 THB", ru: "฿ · 100–250 THB" },
  },
  "precha-market-udon": {
    price: { en: "฿ · ~200 THB for two", he: "฿ · כ־200 ฿ לשניים", es: "฿ · ~200 THB for two", ru: "฿ · ~200 THB for two" },
  },
  "prajaktra-design-hotel": {
    price: { en: "฿฿ · 1,100+ THB / night", he: "฿฿ · 1,100+ ฿ ללילה", es: "฿฿ · 1,100+ THB / night", ru: "฿฿ · 1,100+ THB / night" },
  },
  "brown-house-udon": {
    price: { en: "฿฿ · 1,300+ THB / night", he: "฿฿ · 1,300+ ฿ ללילה", es: "฿฿ · 1,300+ THB / night", ru: "฿฿ · 1,300+ THB / night" },
  },
  "hop-inn-udon": {
    price: { en: "฿ · 500–900 THB / night", he: "฿ · 500–900 ฿ ללילה", es: "฿ · 500–900 THB / night", ru: "฿ · 500–900 THB / night" },
  },
  "khon-kaen-national-museum": {
    price: { en: "฿ · 100–200 THB", he: "฿ · 100–200 ฿", es: "฿ · 100–200 THB", ru: "฿ · 100–200 THB" },
  },
  "phu-wiang-dinosaur-museum": {
    price: { en: "฿ · 60 THB", he: "฿ · 60 ฿", es: "฿ · 60 THB", ru: "฿ · 60 THB" },
    hours: H("Tue–Sun 09:30–16:30 · closed Mon", "ג׳–א׳ 09:30–16:30 · סגור בב׳"),
    hoursVerified: true,
  },
  "ubolratana-dam": {
    price: { en: "Free viewpoint · food by order", he: "תצפית חינם · אוכל לפי הזמנה", es: "Free viewpoint · food by order", ru: "Free viewpoint · food by order" },
  },
  "columbo-craft-village": {
    price: { en: "Free entry · workshops paid", he: "כניסה חינם · סדנאות בתשלום", es: "Free entry · workshops paid", ru: "Free entry · workshops paid" },
  },
  "kaen-restaurant-khon-kaen": {
    price: { en: "฿฿ · 700–1,000 THB", he: "฿฿ · 700–1,000 ฿", es: "฿฿ · 700–1,000 THB", ru: "฿฿ · 700–1,000 THB" },
  },
  "baan-heng-khon-kaen": {
    price: { en: "฿ · 100–250 THB", he: "฿ · 100–250 ฿", es: "฿ · 100–250 THB", ru: "฿ · 100–250 THB" },
  },
  "ruen-rom-night-market": {
    price: { en: "฿ · cheap dishes", he: "฿ · מנות זולות", es: "฿ · cheap dishes", ru: "฿ · cheap dishes" },
  },
  "ad-lib-khon-kaen": {
    price: { en: "฿฿฿ · 2,200–2,600 THB / night", he: "฿฿฿ · 2,200–2,600 ฿ ללילה", es: "฿฿฿ · 2,200–2,600 THB / night", ru: "฿฿฿ · 2,200–2,600 THB / night" },
  },
  "hop-inn-khon-kaen": {
    price: { en: "฿ · 650–900 THB / night", he: "฿ · 650–900 ฿ ללילה", es: "฿ · 650–900 THB / night", ru: "฿ · 650–900 THB / night" },
  },
  "phaya-si-sattanakharat": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "ho-chi-minh-house-np": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "saint-anna-nong-saeng": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "governor-residence-museum-np": {
    price: { en: "฿ · 50 THB", he: "฿ · 50 ฿", es: "฿ · 50 THB", ru: "฿ · 50 THB" },
  },
  "nakhon-phanom-walking-street": {
    price: { en: "฿ · dishes 40–100 THB", he: "฿ · מנות 40–100 ฿", es: "฿ · dishes 40–100 THB", ru: "฿ · dishes 40–100 THB" },
  },
  "indochina-market-np": {
    price: { en: "฿ · by purchase", he: "฿ · לפי קנייה", es: "฿ · by purchase", ru: "฿ · by purchase" },
  },
  "mae-numphorn-np": {
    price: { en: "฿ · 150–350 THB", he: "฿ · 150–350 ฿", es: "฿ · 150–350 THB", ru: "฿ · 150–350 THB" },
  },
  "fortune-river-view-np": {
    price: { en: "฿฿ · 1,500+ THB / night", he: "฿฿ · 1,500+ ฿ ללילה", es: "฿฿ · 1,500+ THB / night", ru: "฿฿ · 1,500+ THB / night" },
  },
  "blu-hotel-np": {
    price: { en: "฿ · 700+ THB / night", he: "฿ · 700+ ฿ ללילה", es: "฿ · 700+ THB / night", ru: "฿ · 700+ THB / night" },
  },
  "the-river-hotel-np": {
    price: { en: "฿ · 900+ THB / night", he: "฿ · 900+ ฿ ללילה", es: "฿ · 900+ THB / night", ru: "฿ · 900+ THB / night" },
  },
  "chiang-khan-skywalk": {
    price: { en: "฿ · 40–60 THB", he: "฿ · 40–60 ฿", es: "฿ · 40–60 THB", ru: "฿ · 40–60 THB" },
  },
  "kaeng-khut-khu": {
    price: { en: "Free entry · boat paid at pier", he: "כניסה חינם · סירה בתשלום במזח", es: "Free entry · boat paid at pier", ru: "Free entry · boat paid at pier" },
  },
  "wat-si-khun-mueang": {
    price: { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  },
  "ban-na-pa-nat-tai-dam": {
    price: { en: "฿ · by visit / purchase", he: "฿ · לפי ביקור וקנייה", es: "฿ · by visit / purchase", ru: "฿ · by visit / purchase" },
  },
  "chiang-khan-morning-alms": {
    price: { en: "Free to watch · rice set small fee", he: "צפייה חינם · סט אורז בתשלום קטן", es: "Free to watch · rice set small fee", ru: "Free to watch · rice set small fee" },
  },
  "heuan-luang-prabang": {
    price: { en: "฿฿ · 200–500 THB", he: "฿฿ · 200–500 ฿", es: "฿฿ · 200–500 THB", ru: "฿฿ · 200–500 THB" },
  },
  "luk-phochana-chiang-khan": {
    price: { en: "฿ · 100–250 THB", he: "฿ · 100–250 ฿", es: "฿ · 100–250 THB", ru: "฿ · 100–250 THB" },
  },
  "with-a-view-chiang-khan": {
    price: { en: "฿฿ · 1,200+ THB / night", he: "฿฿ · 1,200+ ฿ ללילה", es: "฿฿ · 1,200+ THB / night", ru: "฿฿ · 1,200+ THB / night" },
  },
  "old-chiangkhan-boutique": {
    price: { en: "฿฿ · 1,600+ THB / night", he: "฿฿ · 1,600+ ฿ ללילה", es: "฿฿ · 1,600+ THB / night", ru: "฿฿ · 1,600+ THB / night" },
  },
  "chiangkhan-cozy-hotel": {
    price: { en: "฿ · ~1,300 THB / night", he: "฿ · כ־1,300 ฿ ללילה", es: "฿ · ~1,300 THB / night", ru: "฿ · ~1,300 THB / night" },
  },
  // Price-level completion round (2026-12-26): real price signals from
  // official sites/menus, Agoda/Booking/Expedia/Google Hotels, Tripadvisor,
  // Wongnai/MICHELIN. Sources per place: docs/filters-sources.md.
  "sala-ayutthaya": { price: { en: "฿฿฿ · about 5,950–6,650 THB / night", he: "฿฿฿ · כ־5,950–6,650 ฿ ללילה", es: "฿฿฿ · about 5,950–6,650 THB / night", ru: "฿฿฿ · about 5,950–6,650 THB / night" } },
  "ariyasom": { price: { en: "฿฿฿ · about 5,300+ THB / night", he: "฿฿฿ · כ־5,300+ ฿ ללילה", es: "฿฿฿ · about 5,300+ THB / night", ru: "฿฿฿ · about 5,300+ THB / night" } },
  "137-pillars": { price: { en: "฿฿฿ · about 21,000+ THB / night", he: "฿฿฿ · כ־21,000+ ฿ ללילה", es: "฿฿฿ · about 21,000+ THB / night", ru: "฿฿฿ · about 21,000+ THB / night" } },
  "rachamankha": { price: { en: "฿฿฿ · about 9,900+ THB / night", he: "฿฿฿ · כ־9,900+ ฿ ללילה", es: "฿฿฿ · about 9,900+ THB / night", ru: "฿฿฿ · about 9,900+ THB / night" } },
  "riverie-chiang-rai": { price: { en: "฿฿฿ · about 3,200–4,600 THB / night", he: "฿฿฿ · כ־3,200–4,600 ฿ ללילה", es: "฿฿฿ · about 3,200–4,600 THB / night", ru: "฿฿฿ · about 3,200–4,600 THB / night" } },
  "anantara-hua-hin": { price: { en: "฿฿฿ · about 7,900+ THB / night", he: "฿฿฿ · כ־7,900+ ฿ ללילה", es: "฿฿฿ · about 7,900+ THB / night", ru: "฿฿฿ · about 7,900+ THB / night" } },
  "hyatt-hua-hin": { price: { en: "฿฿฿ · about 7,800+ THB / night", he: "฿฿฿ · כ־7,800+ ฿ ללילה", es: "฿฿฿ · about 7,800+ THB / night", ru: "฿฿฿ · about 7,800+ THB / night" } },
  "u-inchantree": { price: { en: "฿฿ · about 2,500–3,800 THB / night", he: "฿฿ · כ־2,500–3,800 ฿ ללילה", es: "฿฿ · about 2,500–3,800 THB / night", ru: "฿฿ · about 2,500–3,800 THB / night" } },
  "sarojin-khao-lak": { price: { en: "฿฿฿ · about 7,300+ THB / night", he: "฿฿฿ · כ־7,300+ ฿ ללילה", es: "฿฿฿ · about 7,300+ THB / night", ru: "฿฿฿ · about 7,300+ THB / night" } },
  "our-jungle-house": { price: { en: "฿฿ · about 1,800–3,800 THB / night", he: "฿฿ · כ־1,800–3,800 ฿ ללילה", es: "฿฿ · about 1,800–3,800 THB / night", ru: "฿฿ · about 1,800–3,800 THB / night" } },
  "kirimaya-khao-yai": { price: { en: "฿฿฿ · about 9,000+ THB / night", he: "฿฿฿ · כ־9,000+ ฿ ללילה", es: "฿฿฿ · about 9,000+ THB / night", ru: "฿฿฿ · about 9,000+ THB / night" } },
  "pullman-khon-kaen": { price: { en: "฿฿ · about 1,900–2,400 THB / night", he: "฿฿ · כ־1,900–2,400 ฿ ללילה", es: "฿฿ · about 1,900–2,400 THB / night", ru: "฿฿ · about 1,900–2,400 THB / night" } },
  "santhiya-chang": { price: { en: "฿฿฿ · about 8,300+ THB / night", he: "฿฿฿ · כ־8,300+ ฿ ללילה", es: "฿฿฿ · about 8,300+ THB / night", ru: "฿฿฿ · about 8,300+ THB / night" } },
  "dewa-koh-chang": { price: { en: "฿฿ · about 4,000 THB / night, high season higher", he: "฿฿ · כ־4,000 ฿ ללילה, בעונה גבוה יותר", es: "฿฿ · about 4,000 THB / night, high season higher", ru: "฿฿ · about 4,000 THB / night, high season higher" } },
  "pimalai-lanta": { price: { en: "฿฿฿ · about 9,500+ THB / night", he: "฿฿฿ · כ־9,500+ ฿ ללילה", es: "฿฿฿ · about 9,500+ THB / night", ru: "฿฿฿ · about 9,500+ THB / night" } },
  "idyllic-lipe": { price: { en: "฿฿฿ · about 6,500 THB / night in season", he: "฿฿฿ · כ־6,500 ฿ ללילה בעונה", es: "฿฿฿ · about 6,500 THB / night in season", ru: "฿฿฿ · about 6,500 THB / night in season" } },
  "sanctuary-phangan": { price: { en: "฿ · dorms/budget huts from about 1,200 THB / night", he: "฿ · מעונות/בקתות תקציביות מכ־1,200 ฿ ללילה", es: "฿ · dorms/budget huts from about 1,200 THB / night", ru: "฿ · dorms/budget huts from about 1,200 THB / night" } },
  "ao-prao-samet": { price: { en: "฿฿฿ · about 8,850 THB / night", he: "฿฿฿ · כ־8,850 ฿ ללילה", es: "฿฿฿ · about 8,850 THB / night", ru: "฿฿฿ · about 8,850 THB / night" } },
  "library-samui": { price: { en: "฿฿฿ · about 10,700+ THB / night", he: "฿฿฿ · כ־10,700+ ฿ ללילה", es: "฿฿฿ · about 10,700+ THB / night", ru: "฿฿฿ · about 10,700+ THB / night" } },
  "bans-diving-resort": { price: { en: "฿ · dorms/fan rooms from about 700 THB / night", he: "฿ · מעונות/חדרי מאוורר מכ־700 ฿ ללילה", es: "฿ · dorms/fan rooms from about 700 THB / night", ru: "฿ · dorms/fan rooms from about 700 THB / night" } },
  "jamahkiri": { price: { en: "฿฿฿ · about 4,900+ THB / night", he: "฿฿฿ · כ־4,900+ ฿ ללילה", es: "฿฿฿ · about 4,900+ THB / night", ru: "฿฿฿ · about 4,900+ THB / night" } },
  "phulay-bay": { price: { en: "฿฿฿ · about 28,000+ THB / night", he: "฿฿฿ · כ־28,000+ ฿ ללילה", es: "฿฿฿ · about 28,000+ THB / night", ru: "฿฿฿ · about 28,000+ THB / night" } },
  "belle-villa-pai": { price: { en: "฿฿ · about 1,500–2,100 THB / night", he: "฿฿ · כ־1,500–2,100 ฿ ללילה", es: "฿฿ · about 1,500–2,100 THB / night", ru: "฿฿ · about 1,500–2,100 THB / night" } },
  "pai-village": { price: { en: "฿฿ · about 2,600–3,200 THB / night", he: "฿฿ · כ־2,600–3,200 ฿ ללילה", es: "฿฿ · about 2,600–3,200 THB / night", ru: "฿฿ · about 2,600–3,200 THB / night" } },
  "hilton-pattaya": { price: { en: "฿฿฿ · about 5,200+ THB / night", he: "฿฿฿ · כ־5,200+ ฿ ללילה", es: "฿฿฿ · about 5,200+ THB / night", ru: "฿฿฿ · about 5,200+ THB / night" } },
  "the-slate": { price: { en: "฿฿฿ · about 8,300+ THB / night", he: "฿฿฿ · כ־8,300+ ฿ ללילה", es: "฿฿฿ · about 8,300+ THB / night", ru: "฿฿฿ · about 8,300+ THB / night" } },
  "trisara": { price: { en: "฿฿฿ · about 40,000+ THB / night", he: "฿฿฿ · כ־40,000+ ฿ ללילה", es: "฿฿฿ · about 40,000+ THB / night", ru: "฿฿฿ · about 40,000+ THB / night" } },
  "tharaburi-sukhothai": { price: { en: "฿฿ · about 3,200 THB / night", he: "฿฿ · כ־3,200 ฿ ללילה", es: "฿฿ · about 3,200 THB / night", ru: "฿฿ · about 3,200 THB / night" } },
  "tohsang-ubon": { price: { en: "฿฿฿ · about 2,800 THB / night", he: "฿฿฿ · כ־2,800 ฿ ללילה", es: "฿฿฿ · about 2,800 THB / night", ru: "฿฿฿ · about 2,800 THB / night" } },
  "centara-udon": { price: { en: "฿฿ · about 1,900+ THB / night", he: "฿฿ · כ־1,900+ ฿ ללילה", es: "฿฿ · about 1,900+ THB / night", ru: "฿฿ · about 1,900+ THB / night" } },
  "ban-watcharachai": { price: { en: "฿฿ · about 300–500 THB / person", he: "฿฿ · כ־300–500 ฿ לאדם", es: "฿฿ · about 300–500 THB / person", ru: "฿฿ · about 300–500 THB / person" } },
  "j-cafe-bangkok": { price: { en: "฿ · dishes about 189–229 THB", he: "฿ · מנות כ־189–229 ฿", es: "฿ · dishes about 189–229 THB", ru: "฿ · dishes about 189–229 THB" } },
  "j-deli-bangkok": { price: { en: "฿฿ · mains about 390–590 THB", he: "฿฿ · עיקריות כ־390–590 ฿", es: "฿฿ · mains about 390–590 THB", ru: "฿฿ · mains about 390–590 THB" } },
  "sp-chicken": { price: { en: "฿ · whole chicken about 140–190 THB", he: "฿ · עוף שלם כ־140–190 ฿", es: "฿ · whole chicken about 140–190 THB", ru: "฿ · whole chicken about 140–190 THB" } },
  "blue-rice-kanchanaburi": { price: { en: "฿ · dishes about 120–180 THB", he: "฿ · מנות כ־120–180 ฿", es: "฿ · dishes about 120–180 THB", ru: "฿ · dishes about 120–180 THB" } },
  "chow-lay-chang": { price: { en: "฿฿ · about 300–500 THB / person", he: "฿฿ · כ־300–500 ฿ לאדם", es: "฿฿ · about 300–500 THB / person", ru: "฿฿ · about 300–500 THB / person" } },
  "red-snapper-lanta": { price: { en: "฿฿ · mains about 200–400 THB", he: "฿฿ · עיקריות כ־200–400 ฿", es: "฿฿ · mains about 200–400 THB", ru: "฿฿ · mains about 200–400 THB" } },
  "unni-phi-phi": { price: { en: "฿฿ · mains about 280–450 THB", he: "฿฿ · עיקריות כ־280–450 ฿", es: "฿฿ · mains about 280–450 THB", ru: "฿฿ · mains about 280–450 THB" } },
  "pomodoro-samui": { price: { en: "฿฿ · mains about 400–500 THB", he: "฿฿ · עיקריות כ־400–500 ฿", es: "฿฿ · mains about 400–500 THB", ru: "฿฿ · mains about 400–500 THB" } },
  "barracuda-tao": { price: { en: "฿฿฿ · set menus about 700–1,200 THB", he: "฿฿฿ · תפריטי סט כ־700–1,200 ฿", es: "฿฿฿ · set menus about 700–1,200 THB", ru: "฿฿฿ · set menus about 700–1,200 THB" } },
  "nas-kitchen": { price: { en: "฿ · dishes about 60–130 THB", he: "฿ · מנות כ־60–130 ฿", es: "฿ · dishes about 60–130 THB", ru: "฿ · dishes about 60–130 THB" } },
  "mum-aroi": { price: { en: "฿฿ · about 500–1,000 THB / person", he: "฿฿ · כ־500–1,000 ฿ לאדם", es: "฿฿ · about 500–1,000 THB / person", ru: "฿฿ · about 500–1,000 THB / person" } },
  "raya-phuket": { price: { en: "฿฿ · about 300–600 THB / person", he: "฿฿ · כ־300–600 ฿ לאדם", es: "฿฿ · about 300–600 THB / person", ru: "฿฿ · about 300–600 THB / person" } },
  "chopper-sukhothai": { price: { en: "฿฿ · about 300 THB / person", he: "฿฿ · כ־300 ฿ לאדם", es: "฿฿ · about 300 THB / person", ru: "฿฿ · about 300 THB / person" } },


  // Wave 1 (2026-12-28): prices/hours only where sourced; see docs/wave1-sources.md.
  // No price = "check" text with no amount, so no price level is guessed.
  "abba-shimon-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Hours change · call before you go", "השעות משתנות · התקשרו לפני שמגיעים") },
  "japanico-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 12:00–00:00 · Fri 11:00–15:00", "א׳–ה׳ 12:00–00:00 · שישי 11:00–15:00") },
  "mahane-yehuda-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 12:00–02:00 · Fri 12:00–16:00", "א׳–ה׳ 12:00–02:00 · שישי 12:00–16:00") },
  "mama-mazal-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Hours change · check before you go", "השעות משתנות · בדקו לפני שמגיעים") },
  "j-cafe-phuket": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 09:00–22:30 · Fri 10:00–14:30 · closed Sat", "א׳–ה׳ 09:00–22:30 · שישי 10:00–14:30 · סגור בשבת") },
  "japanico-phuket": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 12:00–00:00 · Fri 12:00–15:30", "א׳–ה׳ 12:00–00:00 · שישי 12:00–15:30") },
  "pistuk-house-phuket": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 11:00–23:45 · Fri 10:00–16:00 · Sat 19:45–23:45", "א׳–ה׳ 11:00–23:45 · שישי 10:00–16:00 · שבת 19:45–23:45") },
  "medijungle-krabi": { price: { en: "฿฿ · about 200–400 THB / person", he: "฿฿ · כ־200–400 ฿ לאדם", es: "฿฿ · about 200–400 THB / person", ru: "฿฿ · about 200–400 THB / person" }, hours: H("Sun–Thu 09:00–18:00 · Fri 09:00–16:00 · closed Sat", "א׳–ה׳ 09:00–18:00 · שישי 09:00–16:00 · סגור בשבת"), hoursVerified: true },
  "shnitzel-chala-krabi": { price: { en: "฿฿ · about 400–600 THB", he: "฿฿ · כ־400–600 ฿", es: "฿฿ · about 400–600 THB", ru: "฿฿ · about 400–600 THB" }, hours: H("Sun–Thu 14:00–21:30 · Fri 11:00–17:30 · Sat 19:00–23:00", "א׳–ה׳ 14:00–21:30 · שישי 11:00–17:30 · שבת 19:00–23:00") },
  "sababa-chiang-mai": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Daily 11:00–22:00", "כל יום 11:00–22:00") },
  "taboon-phangan": { price: { en: "฿฿ · combo plates 290–370 THB", he: "฿฿ · מנות קומבו 290–370 ฿", es: "฿฿ · combo plates 290–370 THB", ru: "฿฿ · combo plates 290–370 THB" }, hours: H("Daily 11:00–03:00", "כל יום 11:00–03:00") },
  "8adventures-chiang-mai": { price: { en: "฿฿฿ · 3,500 THB · 3 hours", he: "฿฿฿ · 3,500 ฿ · 3 שעות", es: "฿฿฿ · 3,500 THB · 3 hours", ru: "฿฿฿ · 3,500 THB · 3 hours" }, hours: H("Daily 09:00–17:30", "כל יום 09:00–17:30") },
  "red-brick-jeep": { price: { en: "฿฿฿ · about 6,900 THB · 3 days", he: "฿฿฿ · כ־6,900 ฿ · 3 ימים", es: "฿฿฿ · about 6,900 THB · 3 days", ru: "฿฿฿ · about 6,900 THB · 3 days" }, hours: H("3-day tour · confirm departure days", "טיול 3 ימים · אשרו ימי יציאה") },
  "atv-buggy-pattaya": { price: { en: "฿฿฿ · 2,990–3,500 THB", he: "฿฿฿ · 2,990–3,500 ฿", es: "฿฿฿ · 2,990–3,500 THB", ru: "฿฿฿ · 2,990–3,500 THB" }, hours: H("Daily 08:30–18:30 · book ahead", "כל יום 08:30–18:30 · הזמינו מראש") },
  "x-centre-mae-rim": { price: { en: "฿฿฿ · ATV from 1,600 THB", he: "฿฿฿ · טרקטורון מ־1,600 ฿", es: "฿฿฿ · ATV from 1,600 THB", ru: "฿฿฿ · ATV from 1,600 THB" }, hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00") },
  "ssj-atv-pai": { price: { en: "฿฿฿ · from 800 THB", he: "฿฿฿ · מ־800 ฿", es: "฿฿฿ · from 800 THB", ru: "฿฿฿ · from 800 THB" }, hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00") },
  "kanchanaburi-atv-erawan": { price: { en: "Check price before booking", he: "בדקו מחיר לפני הזמנה", es: "Check price before booking", ru: "Check price before booking" }, hours: H("Daily 09:00–17:30", "כל יום 09:00–17:30") },
  "mr-ung-jeep-safari-samui": { price: { en: "Check price before booking", he: "בדקו מחיר לפני הזמנה", es: "Check price before booking", ru: "Check price before booking" }, hours: H("About 6 hours · hotel pickup", "כ־6 שעות · איסוף מהמלון") },
  "samui-quad-motor": { price: { en: "฿฿฿ · 1,800 THB · 1 hour", he: "฿฿฿ · 1,800 ฿ · שעה", es: "฿฿฿ · 1,800 THB · 1 hour", ru: "฿฿฿ · 1,800 THB · 1 hour" }, hours: H("Daily 09:00–17:00", "כל יום 09:00–17:00") },
  "phuket-paradise-atv": { price: { en: "฿฿฿ · from 790 THB · 30 min", he: "฿฿฿ · מ־790 ฿ · 30 דקות", es: "฿฿฿ · from 790 THB · 30 min", ru: "฿฿฿ · from 790 THB · 30 min" }, hours: H("Daily 08:00–17:30", "כל יום 08:00–17:30") },
  "jungle-flight-atv-phangan": { price: { en: "Check price before booking", he: "בדקו מחיר לפני הזמנה", es: "Check price before booking", ru: "Check price before booking" }, hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00") },
  "atv-nature-hill-aonang": { price: { en: "Check price before booking", he: "בדקו מחיר לפני הזמנה", es: "Check price before booking", ru: "Check price before booking" }, hours: H("Rides 30–60 min · confirm times", "רכיבות 30–60 דקות · אשרו שעות") },
  "tiger-atv-lanta": { price: { en: "฿฿฿ · from 1,195 THB · 30 min", he: "฿฿฿ · מ־1,195 ฿ · 30 דקות", es: "฿฿฿ · from 1,195 THB · 30 min", ru: "฿฿฿ · from 1,195 THB · 30 min" }, hours: H("Daily 09:00–17:00", "כל יום 09:00–17:00") },

  // Wave 2 (2026-12-28): prices/hours only where sourced; see docs/wave2-sources.md.
  "burekas-ramla-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Hours change · closed Sat", "השעות משתנות · סגור בשבת") },
  "shipudei-babi-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 12:00–23:00 · Fri 12:00–16:00 · Sat 20:00–00:00", "א׳–ה׳ 12:00–23:00 · שישי 12:00–16:00 · שבת 20:00–00:00") },
  "hummus-shoshana-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 09:00–20:00 · Fri 09:00–16:00 · check opening", "א׳–ה׳ 09:00–20:00 · שישי 09:00–16:00 · בדקו פתיחה") },
  "zohara-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 12:00–02:00 · Fri 12:00–17:00 · Sat 20:00–02:00", "א׳–ה׳ 12:00–02:00 · שישי 12:00–17:00 · שבת 20:00–02:00") },
  "tom-yam-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 12:00–02:00 · Fri 12:00–16:45 · Sat 20:00–02:00", "א׳–ה׳ 12:00–02:00 · שישי 12:00–16:45 · שבת 20:00–02:00") },
  "arancini-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 10:00–02:00 · Fri 10:00–17:00 · Sat 20:00–02:00", "א׳–ה׳ 10:00–02:00 · שישי 10:00–17:00 · שבת 20:00–02:00") },
  "four-spices-samui": { price: { en: "฿฿ · about 400–1,600 THB", he: "฿฿ · כ־400–1,600 ฿", es: "฿฿ · about 400–1,600 THB", ru: "฿฿ · about 400–1,600 THB" }, hours: H("Sun–Thu 16:00–23:00 · closed Fri · Sat 20:30–23:00", "א׳–ה׳ 16:00–23:00 · סגור בשישי · שבת 20:30–23:00") },
  "halati-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 13:30–23:00 · Fri 12:30–17:00 · Sat 19:30–23:00", "א׳–ה׳ 13:30–23:00 · שישי 12:30–17:00 · שבת 19:30–23:00") },
  "genesis-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 08:00–17:00 · Fri 08:00–15:00", "א׳–ה׳ 08:00–17:00 · שישי 08:00–15:00") },
  "oriya-falafel-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 12:00–00:00 · Fri 11:00–16:30 · Sat 20:00–01:00", "א׳–ה׳ 12:00–00:00 · שישי 11:00–16:30 · שבת 20:00–01:00") },
  "hallelujah-phuket": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Sun–Thu 10:00–23:00 · Fri 09:00–18:00", "א׳–ה׳ 10:00–23:00 · שישי 09:00–18:00") },
  "shoshana-bangkok": { price: { en: "฿ · dishes about 160–260 THB", he: "฿ · מנות כ־160–260 ฿", es: "฿ · dishes about 160–260 THB", ru: "฿ · dishes about 160–260 THB" }, hours: H("Daily 10:30–23:00", "כל יום 10:30–23:00") },
  "kingkong-zipline-chiang-mai": { price: { en: "฿฿฿ · 1,900–2,500 THB", he: "฿฿฿ · 1,900–2,500 ฿", es: "฿฿฿ · 1,900–2,500 THB", ru: "฿฿฿ · 1,900–2,500 THB" }, hours: H("Courses 1–2 hours · book ahead", "מסלולים של 1–2 שעות · הזמינו מראש") },
  "hanuman-world-phuket": { price: { en: "฿฿฿ · zipline 1,500–2,900 THB", he: "฿฿฿ · אומגה 1,500–2,900 ฿", es: "฿฿฿ · zipline 1,500–2,900 THB", ru: "฿฿฿ · zipline 1,500–2,900 THB" }, hours: H("Sessions 08:00 · 10:00 · 13:00 · 15:00", "סבבים 08:00 · 10:00 · 13:00 · 15:00") },
  "asia-scenic-cooking-chiang-mai": { price: { en: "฿฿ · 1,000–1,200 THB / person", he: "฿฿ · 1,000–1,200 ฿ לאדם", es: "฿฿ · 1,000–1,200 THB / person", ru: "฿฿ · 1,000–1,200 THB / person" }, hours: H("09:00–13:30 or 16:00–20:30 · farm mornings", "09:00–13:30 או 16:00–20:30 · חווה בבקרים") },
  "silom-cooking-bangkok": { price: { en: "฿฿ · 1,200 THB / person · cash", he: "฿฿ · 1,200 ฿ לאדם · מזומן", es: "฿฿ · 1,200 THB / person · cash", ru: "฿฿ · 1,200 THB / person · cash" }, hours: H("Daily 09:00 · 14:00 · 18:00 classes", "שיעורים כל יום 09:00 · 14:00 · 18:00") },
  "rajadamnern-stadium-bangkok": { price: { en: "฿฿฿ · tickets 1,000–2,500 THB", he: "฿฿฿ · כרטיסים 1,000–2,500 ฿", es: "฿฿฿ · tickets 1,000–2,500 THB", ru: "฿฿฿ · tickets 1,000–2,500 THB" }, hours: H("Fights every night · doors 17:00–18:00", "קרבות כל לילה · דלתות 17:00–18:00") },
  "bangla-boxing-phuket": { price: { en: "฿฿฿ · tickets 1,600–2,000 THB", he: "฿฿฿ · כרטיסים 1,600–2,000 ฿", es: "฿฿฿ · tickets 1,600–2,000 THB", ru: "฿฿฿ · tickets 1,600–2,000 THB" }, hours: H("Nightly about 21:00–00:00 · check fight nights", "כל לילה כ־21:00–00:00 · בדקו לילות קרבות") },
  "tiger-muay-thai-phuket": { price: { en: "฿฿ · drop-in 500 THB + VAT", he: "฿฿ · אימון חד־פעמי 500 ฿ + מע״מ", es: "฿฿ · drop-in 500 THB + VAT", ru: "฿฿ · drop-in 500 THB + VAT" }, hours: H("Mon–Sat 08:00–10:00 · 15:00–17:00", "שני–שבת 08:00–10:00 · 15:00–17:00") },
  "charn-chai-muay-thai-pai": { price: { en: "฿ · 350–500 THB / day", he: "฿ · 350–500 ฿ ליום", es: "฿ · 350–500 THB / day", ru: "฿ · 350–500 THB / day" }, hours: H("Mon–Sat 08:00–10:00 · 15:00–17:00", "שני–שבת 08:00–10:00 · 15:00–17:00") },
  "diamond-muay-thai-phangan": { price: { en: "฿ · single session 400 THB", he: "฿ · אימון בודד 400 ฿", es: "฿ · single session 400 THB", ru: "฿ · single session 400 THB" }, hours: H("Mon–Sat 08:00–10:00 · 16:00–18:00", "שני–שבת 08:00–10:00 · 16:00–18:00") },
  "monsoon-gym-koh-tao": { price: { en: "฿ · drop-in 400 THB", he: "฿ · אימון חד־פעמי 400 ฿", es: "฿ · drop-in 400 THB", ru: "฿ · drop-in 400 THB" }, hours: H("90-min sessions · confirm times", "אימוני 90 דקות · אשרו שעות") },
  "john-gray-sea-canoe-phuket": { price: { en: "฿฿฿ · 3,950 THB / adult", he: "฿฿฿ · 3,950 ฿ למבוגר", es: "฿฿฿ · 3,950 THB / adult", ru: "฿฿฿ · 3,950 THB / adult" }, hours: H("Afternoon to evening · about 10 hours", "מהצהריים לערב · כ־10 שעות") },
  "seastar-phi-phi-phuket": { price: { en: "฿฿฿ · 2,300 THB / adult", he: "฿฿฿ · 2,300 ฿ למבוגר", es: "฿฿฿ · 2,300 THB / adult", ru: "฿฿฿ · 2,300 THB / adult" }, hours: H("09:00–17:00 · hotel pickup included", "09:00–17:00 · כולל איסוף מהמלון") },
  "aonang-four-islands-krabi": { price: { en: "฿฿ · 1,300 THB / adult + park fee", he: "฿฿ · 1,300 ฿ למבוגר + דמי פארק", es: "฿฿ · 1,300 THB / adult + park fee", ru: "฿฿ · 1,300 THB / adult + park fee" }, hours: H("Pickup 08:15 · back about 15:00", "איסוף 08:15 · חזרה כ־15:00") },
  "angthong-marine-park-samui": { price: { en: "฿฿ · from 1,600 THB + 300 THB park fee", he: "฿฿ · מ־1,600 ฿ + 300 ฿ דמי פארק", es: "฿฿ · from 1,600 THB + 300 THB park fee", ru: "฿฿ · from 1,600 THB + 300 THB park fee" }, hours: H("Full day · closed 1 Nov–15 Dec", "יום מלא · סגור 1 בנובמבר–15 בדצמבר") },
  "mexicano-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("12:00–02:00 · verify Fri hours", "12:00–02:00 · ודאו שעות שישי") },
  "al-hanahar-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("16:00–02:00 · verify Fri hours", "16:00–02:00 · ודאו שעות שישי") },
  "bakery-26-samui": { price: { en: "Check menu prices", he: "בדקו מחירי תפריט", es: "Check menu prices", ru: "Check menu prices" }, hours: H("Hours change · check before you go", "השעות משתנות · בדקו לפני שמגיעים") },
  "fairtex-pattaya": { price: { en: "฿฿ · 800 THB / session", he: "฿฿ · 800 ฿ לאימון", es: "฿฿ · 800 THB / session", ru: "฿฿ · 800 THB / session" }, hours: H("Mon–Sat 07:30–10:00 · 14:30–17:00", "שני–שבת 07:30–10:00 · 14:30–17:00") },
};


// V5.6 price audit (2026-12-29): every place checked against real web
// sources; corrections/fills below, sources in docs/prices-v56-sources.md.
// Places with no verified price show no price line at all.
const PRICE_AUDIT_V56 = {
  "---": { en: "---", he: "---", es: "---", ru: "---" },
  "amari-buriram-united": { en: "฿฿ · from about 1,800 THB / night, more on event days", he: "฿฿ · מ־בערך 1,800 ฿ ללילה, more on event days", es: "฿฿ · from about 1,800 THB / night, more on event days", ru: "฿฿ · from about 1,800 THB / night, more on event days" },
  "anantara-hua-hin": { en: "฿฿฿ · from about 4,200 THB / night, typically 5,500–10,000 THB", he: "฿฿฿ · מ־בערך 4,200 ฿ ללילה, typically 5,500–10,000 ฿", es: "฿฿฿ · from about 4,200 THB / night, typically 5,500–10,000 THB", ru: "฿฿฿ · from about 4,200 THB / night, typically 5,500–10,000 THB" },
  "ao-tapao-kood": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "ark-bar": { en: "฿฿ · 200–1,200 THB (Google price band, checked 28 Dec 2026)", he: "฿฿ · 200–1,200 ฿ (Google price band, checked 28 Dec 2026)", es: "฿฿ · 200–1,200 THB (Google price band, checked 28 Dec 2026)", ru: "฿฿ · 200–1,200 THB (Google price band, checked 28 Dec 2026)" },
  "ayutthaya-night-market": { en: "฿ · Free entry · dishes about 30–60 THB", he: "฿ · כניסה חינם · מנות בערך 30–60 ฿", es: "฿ · Free entry · dishes about 30–60 THB", ru: "฿ · Free entry · dishes about 30–60 THB" },
  "ayutthaya-park": { en: "฿ · 80 THB per temple · 300 THB combined ticket", he: "฿ · 80 ฿ למקדש · 300 ฿ כרטיס משולב", es: "฿ · 80 THB per temple · 300 THB combined ticket", ru: "฿ · 80 THB per temple · 300 THB combined ticket" },
  "baba-nest": { en: "฿฿฿ · minimum spend 3,000 THB / person for outside guests", he: "฿฿฿ · minimum spend 3,000 ฿ לאדם for outside guests", es: "฿฿฿ · minimum spend 3,000 THB / person for outside guests", ru: "฿฿฿ · minimum spend 3,000 THB / person for outside guests" },
  "bamboo-bar": { en: "฿฿฿ · cocktails 540–700 THB + service/VAT", he: "฿฿฿ · קוקטיילים 540–700 ฿ + service/VAT", es: "฿฿฿ · cocktails 540–700 THB + service/VAT", ru: "฿฿฿ · cocktails 540–700 THB + service/VAT" },
  "bang-niang-market": { en: "฿ · dishes about 60–150 THB", he: "฿ · מנות בערך 60–150 ฿", es: "฿ · dishes about 60–150 THB", ru: "฿ · dishes about 60–150 THB" },
  "bb-divers-chang": { en: "฿฿฿ · 2 fun dives 3,500 THB · Open Water 15,500 THB", he: "฿฿฿ · 2 fun dives 3,500 ฿ · Open Water 15,500 ฿", es: "฿฿฿ · 2 fun dives 3,500 THB · Open Water 15,500 THB", ru: "฿฿฿ · 2 fun dives 3,500 THB · Open Water 15,500 THB" },
  "bloom-hostel-lipe": { en: "฿ · dorms about 320–450 THB / night", he: "฿ · דורמס בערך 320–450 ฿ ללילה", es: "฿ · dorms about 320–450 THB / night", ru: "฿ · dorms about 320–450 THB / night" },
  "bottle-beach": { en: "Free · boat about 150–200 THB each way", he: "חינם · boat בערך 150–200 ฿ לכל כיוון", es: "Free · boat about 150–200 THB each way", ru: "Free · boat about 150–200 THB each way" },
  "bubbas-coffee-phangan": { en: "฿ · brunch 240–390 THB · coffee 80–100 THB", he: "฿ · brunch 240–390 ฿ · coffee 80–100 ฿", es: "฿ · brunch 240–390 THB · coffee 80–100 THB", ru: "฿ · brunch 240–390 THB · coffee 80–100 THB" },
  "bueng-kaen-nakhon": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "bundhaya-lipe": { en: "฿฿ · from about 1,600 THB / night, peak much higher", he: "฿฿ · מ־בערך 1,600 ฿ ללילה, peak much higher", es: "฿฿ · from about 1,600 THB / night, peak much higher", ru: "฿฿ · from about 1,600 THB / night, peak much higher" },
  "buriram-kitchen": { en: "฿ · night-market dishes about 40–100 THB", he: "฿ · night-market מנות בערך 40–100 ฿", es: "฿ · night-market dishes about 40–100 THB", ru: "฿ · night-market dishes about 40–100 THB" },
  "buriram-stay": { en: "฿ · town hotels about 650–1,800 THB / night", he: "฿ · מלונות בעיר בערך 650–1,800 ฿ ללילה", es: "฿ · town hotels about 650–1,800 THB / night", ru: "฿ · town hotels about 650–1,800 THB / night" },
  "capella-bangkok": { en: "฿฿฿ · from about 29,000 THB / night, seasonal", he: "฿฿฿ · מ־בערך 29,000 ฿ ללילה, לפי עונה", es: "฿฿฿ · from about 29,000 THB / night, seasonal", ru: "฿฿฿ · from about 29,000 THB / night, seasonal" },
  "castaway-lipe": { en: "฿฿ · bungalows from about 3,500 THB / night in high season", he: "฿฿ · bungalows מ־בערך 3,500 ฿ ללילה in high season", es: "฿฿ · bungalows from about 3,500 THB / night in high season", ru: "฿฿ · bungalows from about 3,500 THB / night in high season" },
  "catch-beach": { en: "฿฿฿ · day pass / minimum spend from about 3,500–4,000 THB per sunbed, seasonal, mostly as food & drink credit", he: "฿฿฿ · day pass / minimum spend מ־בערך 3,500–4,000 ฿ per sunbed, לפי עונה, mostly as אוכל & drink credit", es: "฿฿฿ · day pass / minimum spend from about 3,500–4,000 THB per sunbed, seasonal, mostly as food & drink credit", ru: "฿฿฿ · day pass / minimum spend from about 3,500–4,000 THB per sunbed, seasonal, mostly as food & drink credit" },
  "chabad-house-phuket": { en: "— Shabbat meals by registration, no fixed published price", he: "— Shabbat meals by registration, no fixed published price", es: "— Shabbat meals by registration, no fixed published price", ru: "— Shabbat meals by registration, no fixed published price" },
  "chabad-house-samui": { en: "฿฿ · restaurant meals about 200–400 THB / person · Shabbat meals by booking, donation", he: "฿฿ · restaurant meals בערך 200–400 ฿ לאדם · Shabbat meals by booking, donation", es: "฿฿ · restaurant meals about 200–400 THB / person · Shabbat meals by booking, donation", ru: "฿฿ · restaurant meals about 200–400 THB / person · Shabbat meals by booking, donation" },
  "chang-arena": { en: "฿ · stadium tour about 100–150 THB · match tickets low hundreds THB", he: "฿ · stadium tour בערך 100–150 ฿ · match כרטיסים low hundreds ฿", es: "฿ · stadium tour about 100–150 THB · match tickets low hundreds THB", ru: "฿ · stadium tour about 100–150 THB · match tickets low hundreds THB" },
  "chang-club-krabi": { en: "฿ · beers about 120–180 THB, cocktails about 180–280 THB", he: "฿ · בירהs בערך 120–180 ฿, קוקטיילים בערך 180–280 ฿", es: "฿ · beers about 120–180 THB, cocktails about 180–280 THB", ru: "฿ · beers about 120–180 THB, cocktails about 180–280 THB" },
  "chatuchak-market": { en: "Free entry · food about 60–150 THB", he: "כניסה חינם · אוכל בערך 60–150 ฿", es: "Free entry · food about 60–150 THB", ru: "Free entry · food about 60–150 THB" },
  "chaweng-beach": { en: "Free · public beach", he: "חינם · public beach", es: "Free · public beach", ru: "Free · public beach" },
  "chiang-khan-riverside": { en: "฿ · riverside guesthouses about 400–1,200 THB / night", he: "฿ · riverside guesthouses בערך 400–1,200 ฿ ללילה", es: "฿ · riverside guesthouses about 400–1,200 THB / night", ru: "฿ · riverside guesthouses about 400–1,200 THB / night" },
  "chiang-khan-skywalk": { en: "฿ · 60 THB incl. shuttle and shoe covers", he: "฿ · 60 ฿ כולל shuttle and shoe covers", es: "฿ · 60 THB incl. shuttle and shoe covers", ru: "฿ · 60 THB incl. shuttle and shoe covers" },
  "chiang-khan-walking": { en: "Free entry · snacks about 20–60 THB", he: "כניסה חינם · חטיפים בערך 20–60 ฿", es: "Free entry · snacks about 20–60 THB", ru: "Free entry · snacks about 20–60 THB" },
  "chiang-rai-night-bazaar": { en: "฿ · dishes about 50–150 THB", he: "฿ · מנות בערך 50–150 ฿", es: "฿ · dishes about 50–150 THB", ru: "฿ · dishes about 50–150 THB" },
  "chivasom-hua-hin": { en: "฿฿฿ · retreats from about 24,000++ THB / person / night", he: "฿฿฿ · retreats מ־בערך 24,000++ ฿ לאדם ללילה", es: "฿฿฿ · retreats from about 24,000++ THB / person / night", ru: "฿฿฿ · retreats from about 24,000++ THB / person / night" },
  "chow-lay-chang": { en: "฿฿ · about 300–700 THB / person", he: "฿฿ · בערך 300–700 ฿ לאדם", es: "฿฿ · about 300–700 THB / person", ru: "฿฿ · about 300–700 THB / person" },
  "coco-khao-sok-restaurant": { en: "฿ · mains about 100–250 THB · coffee from 40 THB", he: "฿ · עיקריות בערך 100–250 ฿ · coffee מ־40 ฿", es: "฿ · mains about 100–250 THB · coffee from 40 THB", ru: "฿ · mains about 100–250 THB · coffee from 40 THB" },
  "coco-tams": { en: "฿฿ · cocktails about 250–400 THB", he: "฿฿ · קוקטיילים בערך 250–400 ฿", es: "฿฿ · cocktails about 250–400 THB", ru: "฿฿ · cocktails about 250–400 THB" },
  "crystal-dive-tao": { en: "฿฿฿ · Open Water 12,500 THB · try dive 3,500 THB", he: "฿฿฿ · Open Water 12,500 ฿ · try dive 3,500 ฿", es: "฿฿฿ · Open Water 12,500 THB · try dive 3,500 THB", ru: "฿฿฿ · Open Water 12,500 THB · try dive 3,500 THB" },
  "deck-bar-kood": { en: "฿฿ · about 200–400 THB / person", he: "฿฿ · בערך 200–400 ฿ לאדם", es: "฿฿ · about 200–400 THB / person", ru: "฿฿ · about 200–400 THB / person" },
  "dewa-koh-chang": { en: "฿฿฿ · rooms about 3,000–9,600 THB / night by season", he: "฿฿฿ · חדרים בערך 3,000–9,600 ฿ ללילה לפי עונה", es: "฿฿฿ · rooms about 3,000–9,600 THB / night by season", ru: "฿฿฿ · rooms about 3,000–9,600 THB / night by season" },
  "dining-on-the-rocks": { en: "฿฿฿ · tasting menus 3,200–3,900 THB + service/VAT", he: "฿฿฿ · tasting menus 3,200–3,900 ฿ + service/VAT", es: "฿฿฿ · tasting menus 3,200–3,900 THB + service/VAT", ru: "฿฿฿ · tasting menus 3,200–3,900 THB + service/VAT" },
  "dinso-koh-chang": { en: "฿฿฿ · about 6,400–9,900+ THB / night (lower in low season)", he: "฿฿฿ · בערך 6,400–9,900+ ฿ ללילה (lower in low season)", es: "฿฿฿ · about 6,400–9,900+ THB / night (lower in low season)", ru: "฿฿฿ · about 6,400–9,900+ THB / night (lower in low season)" },
  "divana-bangkok": { en: "฿฿฿ · treatments about 2,150–9,900 THB", he: "฿฿฿ · טיפולים בערך 2,150–9,900 ฿", es: "฿฿฿ · treatments about 2,150–9,900 THB", ru: "฿฿฿ · treatments about 2,150–9,900 THB" },
  "doi-suthep": { en: "฿ · 30 THB entry for foreign visitors · tram extra", he: "฿ · 30 ฿ כניסה for foreign visitors · tram בתוספת", es: "฿ · 30 THB entry for foreign visitors · tram extra", ru: "฿ · 30 THB entry for foreign visitors · tram extra" },
  "elephant-hills-khao-sok": { en: "฿฿฿ · packages from about 22,410 THB per adult · 3 days / 2 nights", he: "฿฿฿ · packages מ־בערך 22,410 ฿ per adult · 3 days / 2 nights", es: "฿฿฿ · packages from about 22,410 THB per adult · 3 days / 2 nights", ru: "฿฿฿ · packages from about 22,410 THB per adult · 3 days / 2 nights" },
  "elephant-nature-park": { en: "฿฿฿ · 2,500 THB half-day · 3,500 THB full-day", he: "฿฿฿ · 2,500 ฿ half-day · 3,500 ฿ full-day", es: "฿฿฿ · 2,500 THB half-day · 3,500 THB full-day", ru: "฿฿฿ · 2,500 THB half-day · 3,500 THB full-day" },
  "erawan-falls": { en: "฿ · park entry 300 THB", he: "฿ · park כניסה 300 ฿", es: "฿ · park entry 300 THB", ru: "฿ · park entry 300 THB" },
  "fah-lanna-spa": { en: "฿฿ · Thai massage 800 THB / hour · packages from 1,600 THB", he: "฿฿ · Thai massage 800 ฿ לשעה · packages מ־1,600 ฿", es: "฿฿ · Thai massage 800 THB / hour · packages from 1,600 THB", ru: "฿฿ · Thai massage 800 THB / hour · packages from 1,600 THB" },
  "fisherman-walking-street": { en: "Free entry · food and stalls extra", he: "כניסה חינם · אוכל and stalls בתוספת", es: "Free entry · food and stalls extra", ru: "Free entry · food and stalls extra" },
  "fishermans-samui": { en: "฿฿ · many mains 200–400 THB, upscale places more", he: "฿฿ · many עיקריות 200–400 ฿, upscale places more", es: "฿฿ · many mains 200–400 THB, upscale places more", ru: "฿฿ · many mains 200–400 THB, upscale places more" },
  "garlic-1992-phi-phi": { en: "฿ · mains about 120–250 THB", he: "฿ · עיקריות בערך 120–250 ฿", es: "฿ · mains about 120–250 THB", ru: "฿ · mains about 120–250 THB" },
  "giant-rain-tree-kanchanaburi": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "granmonte": { en: "฿฿ · vineyard tour + tasting 690 THB adult · 590 THB under 20", he: "฿฿ · vineyard tour + tasting 690 ฿ adult · 590 ฿ under 20", es: "฿฿ · vineyard tour + tasting 690 THB adult · 590 THB under 20", ru: "฿฿ · vineyard tour + tasting 690 THB adult · 590 THB under 20" },
  "haad-yao-beach": { en: "Free · public beach", he: "חינם · public beach", es: "Free · public beach", ru: "Free · public beach" },
  "haew-suwat": { en: "฿฿ · 400 THB Khao Yai park entry (foreign adult)", he: "฿฿ · 400 ฿ Khao Yai park כניסה (foreign adult)", es: "฿฿ · 400 THB Khao Yai park entry (foreign adult)", ru: "฿฿ · 400 THB Khao Yai park entry (foreign adult)" },
  "half-moon-festival": { en: "฿฿฿ · tickets 1,500–4,500 THB by edition/day", he: "฿฿฿ · כרטיסים 1,500–4,500 ฿ by edition/day", es: "฿฿฿ · tickets 1,500–4,500 THB by edition/day", ru: "฿฿฿ · tickets 1,500–4,500 THB by edition/day" },
  "hilton-pattaya": { en: "฿฿฿ · about 6,200+ THB / night", he: "฿฿฿ · בערך 6,200+ ฿ ללילה", es: "฿฿฿ · about 6,200+ THB / night", ru: "฿฿฿ · about 6,200+ THB / night" },
  "hintok-river-camp": { en: "฿฿ · about 2,520–5,300 THB / night by season/board", he: "฿฿ · בערך 2,520–5,300 ฿ ללילה לפי עונה/board", es: "฿฿ · about 2,520–5,300 THB / night by season/board", ru: "฿฿ · about 2,520–5,300 THB / night by season/board" },
  "horizon-pattaya": { en: "฿฿฿ · cocktails about 410–520 THB", he: "฿฿฿ · קוקטיילים בערך 410–520 ฿", es: "฿฿฿ · cocktails about 410–520 THB", ru: "฿฿฿ · cocktails about 410–520 THB" },
  "hua-hin-beach": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "hua-hin-divers": { en: "฿฿฿ · day diving 4,800 THB (2 dives) · snorkelling 2,700 THB", he: "฿฿฿ · day diving 4,800 ฿ (2 dives) · snorkelling 2,700 ฿", es: "฿฿฿ · day diving 4,800 THB (2 dives) · snorkelling 2,700 THB", ru: "฿฿฿ · day diving 4,800 THB (2 dives) · snorkelling 2,700 THB" },
  "hua-hin-night-market": { en: "฿ · free entry · most dishes 40–100 THB, seafood more", he: "฿ · כניסה חינם · most מנות 40–100 ฿, seaאוכל more", es: "฿ · free entry · most dishes 40–100 THB, seafood more", ru: "฿ · free entry · most dishes 40–100 THB, seafood more" },
  "idyllic-lipe": { en: "฿฿฿ · about 8,000–18,000 THB / night, seasonal (promos lower)", he: "฿฿฿ · בערך 8,000–18,000 ฿ ללילה, לפי עונה (promos lower)", es: "฿฿฿ · about 8,000–18,000 THB / night, seasonal (promos lower)", ru: "฿฿฿ · about 8,000–18,000 THB / night, seasonal (promos lower)" },
  "illuzion-phuket": { en: "฿฿ · entry free–2,000 THB by event · beer about 200 THB", he: "฿฿ · כניסה free–2,000 ฿ by event · בירה בערך 200 ฿", es: "฿฿ · entry free–2,000 THB by event · beer about 200 THB", ru: "฿฿ · entry free–2,000 THB by event · beer about 200 THB" },
  "inchantree-spa": { en: "฿฿ · massage 1,000–2,600 THB", he: "฿฿ · massage 1,000–2,600 ฿", es: "฿฿ · massage 1,000–2,600 THB", ru: "฿฿ · massage 1,000–2,600 THB" },
  "japanico-phuket": { en: "— kosher status/hours found, no menu prices", he: "— kosher status/hours found, no menu prices", es: "— kosher status/hours found, no menu prices", ru: "— kosher status/hours found, no menu prices" },
  "jeps-restaurant-samet": { en: "฿฿ · dishes about 150–350 THB", he: "฿฿ · מנות בערך 150–350 ฿", es: "฿฿ · dishes about 150–350 THB", ru: "฿฿ · dishes about 150–350 THB" },
  "john-suwan-viewpoint": { en: "฿ · entry about 50–100 THB", he: "฿ · כניסה בערך 50–100 ฿", es: "฿ · entry about 50–100 THB", ru: "฿ · entry about 50–100 THB" },
  "jomtien-beach": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "kaen-restaurant-khon-kaen": { en: "฿฿ · about 400–1,000 THB / person", he: "฿฿ · בערך 400–1,000 ฿ לאדם", es: "฿฿ · about 400–1,000 THB / person", ru: "฿฿ · about 400–1,000 THB / person" },
  "kanchanaburi-atv-erawan": { en: "฿฿ · about 1,700 THB / adult for the 2-hour ride (listed at US$51)", he: "฿฿ · בערך 1,700 ฿ / adult for the 2-hour ride (listed at US$51)", es: "฿฿ · about 1,700 THB / adult for the 2-hour ride (listed at US$51)", ru: "฿฿ · about 1,700 THB / adult for the 2-hour ride (listed at US$51)" },
  "kanchanaburi-night-market": { en: "฿ · dishes about 40–60 THB", he: "฿ · מנות בערך 40–60 ฿", es: "฿ · dishes about 40–60 THB", ru: "฿ · dishes about 40–60 THB" },
  "kata-beach": { en: "Free (public beach)", he: "חינם (public beach)", es: "Free (public beach)", ru: "Free (public beach)" },
  "kc-grande-koh-chang": { en: "฿฿฿ · entry rooms about 2,900–8,800 THB / night by season", he: "฿฿฿ · כניסה חדרים בערך 2,900–8,800 ฿ ללילה לפי עונה", es: "฿฿฿ · entry rooms about 2,900–8,800 THB / night by season", ru: "฿฿฿ · entry rooms about 2,900–8,800 THB / night by season" },
  "khao-soi-khun-yai": { en: "฿ · 60–70 THB", he: "฿ · 60–70 ฿", es: "฿ · 60–70 THB", ru: "฿ · 60–70 THB" },
  "khao-sok-park": { en: "฿ · 200 THB park HQ / 300 THB lake zone, foreign adults", he: "฿ · 200 ฿ park HQ / 300 ฿ lake zone, foreign adults", es: "฿ · 200 THB park HQ / 300 THB lake zone, foreign adults", ru: "฿ · 200 THB park HQ / 300 THB lake zone, foreign adults" },
  "khao-sok-spa": { en: "฿ · village massage about 200–400 THB / hour", he: "฿ · village massage בערך 200–400 ฿ לשעה", es: "฿ · village massage about 200–400 THB / hour", ru: "฿ · village massage about 200–400 THB / hour" },
  "khao-sok-village-kitchen": { en: "฿ · dishes about 80–200 THB", he: "฿ · מנות בערך 80–200 ฿", es: "฿ · dishes about 80–200 THB", ru: "฿ · dishes about 80–200 THB" },
  "khao-yai-garden-lodge": { en: "฿฿ · about 1,000–3,000 THB / night", he: "฿฿ · בערך 1,000–3,000 ฿ ללילה", es: "฿฿ · about 1,000–3,000 THB / night", ru: "฿฿ · about 1,000–3,000 THB / night" },
  "khao-yai-kitchen": { en: "฿ · dishes about 40–100 THB", he: "฿ · מנות בערך 40–100 ฿", es: "฿ · dishes about 40–100 THB", ru: "฿ · dishes about 40–100 THB" },
  "khao-yai-park": { en: "฿ · entry 400 THB (foreign adult)", he: "฿ · כניסה 400 ฿ (foreign adult)", es: "฿ · entry 400 THB (foreign adult)", ru: "฿ · entry 400 THB (foreign adult)" },
  "klim-hotel-buriram": { en: "฿ · 850+ THB / night", he: "฿ · 850+ ฿ ללילה", es: "฿ · 850+ THB / night", ru: "฿ · 850+ THB / night" },
  "klong-chao-beach": { en: "Free public beach", he: "חינם public beach", es: "Free public beach", ru: "Free public beach" },
  "klong-chao-waterfall": { en: "Free · small donation/upkeep fee reported (about 5–20 THB)", he: "חינם · small donation/upkeep fee reported (בערך 5–20 ฿)", es: "Free · small donation/upkeep fee reported (about 5–20 THB)", ru: "Free · small donation/upkeep fee reported (about 5–20 THB)" },
  "klong-plu-waterfall": { en: "฿ · park entry 200 THB", he: "฿ · park כניסה 200 ฿", es: "฿ · park entry 200 THB", ru: "฿ · park entry 200 THB" },
  "klong-prao-beach": { en: "Free (drop unverified lounger price)", he: "חינם (drop unverified lounger price)", es: "Free (drop unverified lounger price)", ru: "Free (drop unverified lounger price)" },
  "kodam-kitchen-aonang": { en: "฿ · mains about 80–220 THB", he: "฿ · עיקריות בערך 80–220 ฿", es: "฿ · mains about 80–220 THB", ru: "฿ · mains about 80–220 THB" },
  "koh-adang": { en: "฿ · taxi-boat about 100 THB each way · park ticket 200 THB (specified; was \"park ticket required\")", he: "฿ · taxi-boat בערך 100 ฿ לכל כיוון · park כרטיס 200 ฿ (specified; was \"park כרטיס required\")", es: "฿ · taxi-boat about 100 THB each way · park ticket 200 THB (specified; was \"park ticket required\")", ru: "฿ · taxi-boat about 100 THB each way · park ticket 200 THB (specified; was \"park ticket required\")" },
  "koh-larn": { en: "฿ · Free entry · public ferry about 40 THB each way", he: "฿ · כניסה חינם · public ferry בערך 40 ฿ לכל כיוון", es: "฿ · Free entry · public ferry about 40 THB each way", ru: "฿ · Free entry · public ferry about 40 THB each way" },
  "kood-divers": { en: "฿฿฿ · 2 fun dives 3,500 THB (+400 THB Koh Rang park fee)", he: "฿฿฿ · 2 fun dives 3,500 ฿ (+400 ฿ Koh Rang park fee)", es: "฿฿฿ · 2 fun dives 3,500 THB (+400 THB Koh Rang park fee)", ru: "฿฿฿ · 2 fun dives 3,500 THB (+400 THB Koh Rang park fee)" },
  "kood-seafood": { en: "฿฿ · about 200–400 THB / person", he: "฿฿ · בערך 200–400 ฿ לאדם", es: "฿฿ · about 200–400 THB / person", ru: "฿฿ · about 200–400 THB / person" },
  "krabi-town-market": { en: "฿ · dishes about 50–80 THB", he: "฿ · מנות בערך 50–80 ฿", es: "฿ · dishes about 50–80 THB", ru: "฿ · dishes about 50–80 THB" },
  "lan-pho-market": { en: "฿฿ · shrimp about 200–650 THB / kg · cooking 20–50 THB / kg", he: "฿฿ · shrimp בערך 200–650 ฿ / kg · cooking 20–50 ฿ / kg", es: "฿฿ · shrimp about 200–650 THB / kg · cooking 20–50 THB / kg", ru: "฿฿ · shrimp about 200–650 THB / kg · cooking 20–50 THB / kg" },
  "lanta-diver": { en: "฿฿฿ · 2 dives 3,500–4,700 THB + 600 THB marine park fee", he: "฿฿฿ · 2 dives 3,500–4,700 ฿ + 600 ฿ marine park fee", es: "฿฿฿ · 2 dives 3,500–4,700 THB + 600 THB marine park fee", ru: "฿฿฿ · 2 dives 3,500–4,700 THB + 600 THB marine park fee" },
  "layana-lanta": { en: "฿฿฿ · about 11,000+ THB / night in high season, less in low season", he: "฿฿฿ · בערך 11,000+ ฿ ללילה in high season, less in low season", es: "฿฿฿ · about 11,000+ THB / night in high season, less in low season", ru: "฿฿฿ · about 11,000+ THB / night in high season, less in low season" },
  "le-meridien-chiang-rai": { en: "฿฿฿ · about 3,500–7,500 THB / night", he: "฿฿฿ · בערך 3,500–7,500 ฿ ללילה", es: "฿฿฿ · about 3,500–7,500 THB / night", ru: "฿฿฿ · about 3,500–7,500 THB / night" },
  "le-vimarn-samet": { en: "฿฿฿ · from about 8,900–13,600 THB / night", he: "฿฿฿ · מ־בערך 8,900–13,600 ฿ ללילה", es: "฿฿฿ · from about 8,900–13,600 THB / night", ru: "฿฿฿ · from about 8,900–13,600 THB / night" },
  "lets-relax-phuket": { en: "฿฿ · treatments about 650–1,600 THB", he: "฿฿ · טיפולים בערך 650–1,600 ฿", es: "฿฿ · treatments about 650–1,600 THB", ru: "฿฿ · treatments about 650–1,600 THB" },
  "lipe-diving": { en: "฿฿฿ · Open Water about 14,500–16,000 THB · 2 fun dives about 3,000–3,500 THB", he: "฿฿฿ · Open Water בערך 14,500–16,000 ฿ · 2 fun dives בערך 3,000–3,500 ฿", es: "฿฿฿ · Open Water about 14,500–16,000 THB · 2 fun dives about 3,000–3,500 THB", ru: "฿฿฿ · Open Water about 14,500–16,000 THB · 2 fun dives about 3,000–3,500 THB" },
  "lipe-walking-street": { en: "฿ · snacks from 40 THB · plates 80–100 THB, seafood more", he: "฿ · חטיפים מ־40 ฿ · plates 80–100 ฿, seaאוכל more", es: "฿ · snacks from 40 THB · plates 80–100 THB, seafood more", ru: "฿ · snacks from 40 THB · plates 80–100 THB, seafood more" },
  "lonely-beach-chang": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "long-beach-lanta": { en: "Free public beach", he: "חינם public beach", es: "Free public beach", ru: "Free public beach" },
  "mae-haad-market": { en: "฿ · dishes about 40–100 THB", he: "฿ · מנות בערך 40–100 ฿", es: "฿ · dishes about 40–100 THB", ru: "฿ · dishes about 40–100 THB" },
  "mama-mazal-samui": { en: "฿฿ · mains around 325 THB", he: "฿฿ · עיקריות around 325 ฿", es: "฿฿ · mains around 325 THB", ru: "฿฿ · mains around 325 THB" },
  "maya-bar-lipe": { en: "฿฿ · cocktails 200–280 THB", he: "฿฿ · קוקטיילים 200–280 ฿", es: "฿฿ · cocktails 200–280 THB", ru: "฿฿ · cocktails 200–280 THB" },
  "maya-bay": { en: "฿ · park entry 400 THB (tour extra)", he: "฿ · park כניסה 400 ฿ (tour בתוספת)", es: "฿ · park entry 400 THB (tour extra)", ru: "฿ · park entry 400 THB (tour extra)" },
  "melt-in-your-mouth-chiang-rai": { en: "฿฿ · about 200–400 THB / person", he: "฿฿ · בערך 200–400 ฿ לאדם", es: "฿฿ · about 200–400 THB / person", ru: "฿฿ · about 200–400 THB / person" },
  "mercy-hostel-chiang-rai": { en: "฿ · dorms from about 250 THB / night", he: "฿ · דורמס מ־בערך 250 ฿ ללילה", es: "฿ · dorms from about 250 THB / night", ru: "฿ · dorms from about 250 THB / night" },
  "midwinter-khao-yai": { en: "฿฿ · mains about 300–600 THB, steaks higher", he: "฿฿ · עיקריות בערך 300–600 ฿, steaks higher", es: "฿฿ · mains about 300–600 THB, steaks higher", ru: "฿฿ · mains about 300–600 THB, steaks higher" },
  "mr-ung-jeep-safari-samui": { en: "฿฿ · shared tour about 1,700 THB / person", he: "฿฿ · shared tour בערך 1,700 ฿ לאדם", es: "฿฿ · shared tour about 1,700 THB / person", ru: "฿฿ · shared tour about 1,700 THB / person" },
  "nakhon-phanom-stay": { en: "฿฿ · riverfront hotels about 800–1,500 THB / night", he: "฿฿ · riverfront hotels בערך 800–1,500 ฿ ללילה", es: "฿฿ · riverfront hotels about 800–1,500 THB / night", ru: "฿฿ · riverfront hotels about 800–1,500 THB / night" },
  "nang-thong-beach": { en: "Free (public beach)", he: "חינם (public beach)", es: "Free (public beach)", ru: "Free (public beach)" },
  "nong-nooch": { en: "฿฿ · entry 600 THB · 800 THB with shows (foreign adult)", he: "฿฿ · כניסה 600 ฿ · 800 ฿ with shows (foreign adult)", es: "฿฿ · entry 600 THB · 800 THB with shows (foreign adult)", ru: "฿฿ · entry 600 THB · 800 THB with shows (foreign adult)" },
  "north-gate-jazz": { en: "฿ · Free entry · beer about 80–120 THB", he: "฿ · כניסה חינם · בירה בערך 80–120 ฿", es: "฿ · Free entry · beer about 80–120 THB", ru: "฿ · Free entry · beer about 80–120 THB" },
  "ogen-hua-hin": { en: "฿฿ · mains about 190–600 THB + 7% tax", he: "฿฿ · עיקריות בערך 190–600 ฿ + 7% tax", es: "฿฿ · mains about 190–600 THB + 7% tax", ru: "฿฿ · mains about 190–600 THB + 7% tax" },
  "ohr-menachem": { en: "Free Shabbat meals by booking · donations welcome", he: "חינם Shabbat meals by booking · תרומות מתקבלות", es: "Free Shabbat meals by booking · donations welcome", ru: "Free Shabbat meals by booking · donations welcome" },
  "om-garden-pai": { en: "฿ · dishes about 60–150 THB", he: "฿ · מנות בערך 60–150 ฿", es: "฿ · dishes about 60–150 THB", ru: "฿ · dishes about 60–150 THB" },
  "onyx-bangkok": { en: "฿฿ · entry about 500 THB incl. a drink · event nights 650–1,000 THB", he: "฿฿ · כניסה בערך 500 ฿ כולל a drink · event nights 650–1,000 ฿", es: "฿฿ · entry about 500 THB incl. a drink · event nights 650–1,000 THB", ru: "฿฿ · entry about 500 THB incl. a drink · event nights 650–1,000 THB" },
  "oriya-falafel-samui": { en: "— existence/kosher status found, no menu prices", he: "— existence/kosher status found, no menu prices", es: "— existence/kosher status found, no menu prices", ru: "— existence/kosher status found, no menu prices" },
  "pai-hotspring-spa": { en: "฿ · entry 300 THB (foreign adult)", he: "฿ · כניסה 300 ฿ (foreign adult)", es: "฿ · entry 300 THB (foreign adult)", ru: "฿ · entry 300 THB (foreign adult)" },
  "pai-village": { en: "฿฿ · about 3,200–4,500 THB / night by season", he: "฿฿ · בערך 3,200–4,500 ฿ ללילה לפי עונה", es: "฿฿ · about 3,200–4,500 THB / night by season", ru: "฿฿ · about 3,200–4,500 THB / night by season" },
  "pai-walking-street": { en: "฿ · dishes about 20–80 THB · grazing dinner about 100–300 THB / person", he: "฿ · מנות בערך 20–80 ฿ · grazing dinner בערך 100–300 ฿ לאדם", es: "฿ · dishes about 20–80 THB · grazing dinner about 100–300 THB / person", ru: "฿ · dishes about 20–80 THB · grazing dinner about 100–300 THB / person" },
  "panvaree-the-greenery": { en: "฿฿฿ · package 4,750–6,250 THB / person + VAT (2D1N, by day type)", he: "฿฿฿ · package 4,750–6,250 ฿ לאדם + VAT (2D1N, by day type)", es: "฿฿฿ · package 4,750–6,250 THB / person + VAT (2D1N, by day type)", ru: "฿฿฿ · package 4,750–6,250 THB / person + VAT (2D1N, by day type)" },
  "papaya-mom-lipe": { en: "฿ · mains about 100–250 THB", he: "฿ · עיקריות בערך 100–250 ฿", es: "฿ · mains about 100–250 THB", ru: "฿ · mains about 100–250 THB" },
  "pattaya-beach-lipe": { en: "฿ · Free beach · Tarutao park fee 200 THB foreign adult on arrival", he: "฿ · חינם beach · Tarutao park fee 200 ฿ foreign adult on arrival", es: "฿ · Free beach · Tarutao park fee 200 THB foreign adult on arrival", ru: "฿ · Free beach · Tarutao park fee 200 THB foreign adult on arrival" },
  "pattaya-diving": { en: "฿฿ · 2 dives about 2,600–3,500 THB", he: "฿฿ · 2 dives בערך 2,600–3,500 ฿", es: "฿฿ · 2 dives about 2,600–3,500 THB", ru: "฿฿ · 2 dives about 2,600–3,500 THB" },
  "peppers-ubon": { en: "฿฿ · about 200–400 THB", he: "฿฿ · בערך 200–400 ฿", es: "฿฿ · about 200–400 THB", ru: "฿฿ · about 200–400 THB" },
  "pha-taem": { en: "฿ · entry 200 THB (foreign adult)", he: "฿ · כניסה 200 ฿ (foreign adult)", es: "฿ · entry 200 THB (foreign adult)", ru: "฿ · entry 200 THB (foreign adult)" },
  "phanom-rung": { en: "฿ · entry 200 THB (250 THB combined with Muang Tam)", he: "฿ · כניסה 200 ฿ (250 ฿ combined with Muang Tam)", es: "฿ · entry 200 THB (250 THB combined with Muang Tam)", ru: "฿ · entry 200 THB (250 THB combined with Muang Tam)" },
  "phi-phi-scuba": { en: "฿฿฿ · 2 fun dives about 2,700–2,900 THB + 600 THB park fee first day", he: "฿฿฿ · 2 fun dives בערך 2,700–2,900 ฿ + 600 ฿ park fee first day", es: "฿฿฿ · 2 fun dives about 2,700–2,900 THB + 600 THB park fee first day", ru: "฿฿฿ · 2 fun dives about 2,700–2,900 THB + 600 THB park fee first day" },
  "phu-thok-chiang-khan": { en: "฿ · no entry fee · songthaew about 25–40 THB return", he: "฿ · no כניסה fee · songthaew בערך 25–40 ฿ הלוך־חזור", es: "฿ · no entry fee · songthaew about 25–40 THB return", ru: "฿ · no entry fee · songthaew about 25–40 THB return" },
  "phulay-bay": { en: "฿฿฿ · about 25,700–38,000+ THB / night", he: "฿฿฿ · בערך 25,700–38,000+ ฿ ללילה", es: "฿฿฿ · about 25,700–38,000+ THB / night", ru: "฿฿฿ · about 25,700–38,000+ THB / night" },
  "pp-princess-resort": { en: "฿฿฿ · about 4,500–10,800 THB / night", he: "฿฿฿ · בערך 4,500–10,800 ฿ ללילה", es: "฿฿฿ · about 4,500–10,800 THB / night", ru: "฿฿฿ · about 4,500–10,800 THB / night" },
  "praiwan-raft-house": { en: "฿฿ · 2D/1N package from about 5,500 THB / person", he: "฿฿ · 2D/1N package מ־בערך 5,500 ฿ לאדם", es: "฿฿ · 2D/1N package from about 5,500 THB / person", ru: "฿฿ · 2D/1N package from about 5,500 THB / person" },
  "railay-west": { en: "Free · longtail from Ao Nang about 100–150 THB each way", he: "חינם · longtail מ־Ao Nang בערך 100–150 ฿ לכל כיוון", es: "Free · longtail from Ao Nang about 100–150 THB each way", ru: "Free · longtail from Ao Nang about 100–150 THB each way" },
  "ramkhamhaeng-museum": { en: "฿ · entry 200 THB", he: "฿ · כניסה 200 ฿", es: "฿ · entry 200 THB", ru: "฿ · entry 200 THB" },
  "rayavadee": { en: "฿฿฿ · pavilions about 22,600–40,000 THB / night by season", he: "฿฿฿ · pavilions בערך 22,600–40,000 ฿ ללילה לפי עונה", es: "฿฿฿ · pavilions about 22,600–40,000 THB / night by season", ru: "฿฿฿ · pavilions about 22,600–40,000 THB / night by season" },
  "red-lotus-sea": { en: "฿฿ · boat 400 THB small / 600 THB large, per boat", he: "฿฿ · boat 400 ฿ small / 600 ฿ large, per boat", es: "฿฿ · boat 400 THB small / 600 THB large, per boat", ru: "฿฿ · boat 400 THB small / 600 THB large, per boat" },
  "riverie-spa": { en: "", he: "", es: "", ru: "" },
  "rock-and-treehouse-resort": { en: "฿฿ · from about 1,500 THB / night, dry season higher", he: "฿฿ · מ־בערך 1,500 ฿ ללילה, dry season higher", es: "฿฿ · from about 1,500 THB / night, dry season higher", ru: "฿฿ · from about 1,500 THB / night, dry season higher" },
  "roti-sai-mai-mae-pom": { en: "฿ · small set 40–50 THB · large set about 99 THB", he: "฿ · small set 40–50 ฿ · large set בערך 99 ฿", es: "฿ · small set 40–50 THB · large set about 99 THB", ru: "฿ · small set 40–50 THB · large set about 99 THB" },
  "route-66": { en: "฿฿ · entry about 400 THB incl. 200 THB drink coupon", he: "฿฿ · כניסה בערך 400 ฿ כולל 200 ฿ drink coupon", es: "฿฿ · entry about 400 THB incl. 200 THB drink coupon", ru: "฿฿ · entry about 400 THB incl. 200 THB drink coupon" },
  "ruen-mai-krabi": { en: "฿฿ · about 200–450 THB / person", he: "฿฿ · בערך 200–450 ฿ לאדם", es: "฿฿ · about 200–450 THB / person", ru: "฿฿ · about 200–450 THB / person" },
  "ruen-rom-night-market": { en: "฿ · dishes from about 40–50 THB", he: "฿ · מנות מ־בערך 40–50 ฿", es: "฿ · dishes from about 40–50 THB", ru: "฿ · dishes from about 40–50 THB" },
  "sai-kaew-beach": { en: "฿ · beach free · 200 THB national park fee on island arrival", he: "฿ · beach free · 200 ฿ national park fee on island arrival", es: "฿ · beach free · 200 THB national park fee on island arrival", ru: "฿ · beach free · 200 THB national park fee on island arrival" },
  "sairee-beach": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "sala-spa-ayutthaya": { en: "", he: "", es: "", ru: "" },
  "sam-phan-bok": { en: "Free entry · local shuttle about 200 THB / vehicle; boats about 500–1,000 THB", he: "כניסה חינם · local shuttle בערך 200 ฿ / vehicle; boats בערך 500–1,000 ฿", es: "Free entry · local shuttle about 200 THB / vehicle; boats about 500–1,000 THB", ru: "Free entry · local shuttle about 200 THB / vehicle; boats about 500–1,000 THB" },
  "samed-pavilion": { en: "฿฿ · dishes about 120–400 THB (seafood by weight extra)", he: "฿฿ · מנות בערך 120–400 ฿ (seaאוכל by weight בתוספת)", es: "฿฿ · dishes about 120–400 THB (seafood by weight extra)", ru: "฿฿ · dishes about 120–400 THB (seafood by weight extra)" },
  "samet-divers": { en: "— no Koh Samet-specific operator price found; nearby Pattaya/Samaesan prices not used", he: "— no Koh Samet-specific operator price found; nearby Pattaya/Samaesan prices not used", es: "— no Koh Samet-specific operator price found; nearby Pattaya/Samaesan prices not used", ru: "— no Koh Samet-specific operator price found; nearby Pattaya/Samaesan prices not used" },
  "samui-diving": { en: "฿฿ · 2 dives about 4,500–5,500 THB", he: "฿฿ · 2 dives בערך 4,500–5,500 ฿", es: "฿฿ · 2 dives about 4,500–5,500 THB", ru: "฿฿ · 2 dives about 4,500–5,500 THB" },
  "sanctuary-of-truth": { en: "฿฿ · 500 THB day / 700 THB night, adults", he: "฿฿ · 500 ฿ day / 700 ฿ night, adults", es: "฿฿ · 500 THB day / 700 THB night, adults", ru: "฿฿ · 500 THB day / 700 THB night, adults" },
  "santhiya-chang": { en: "฿฿฿ · about 5,100–13,200 THB / night by season", he: "฿฿฿ · בערך 5,100–13,200 ฿ ללילה לפי עונה", es: "฿฿฿ · about 5,100–13,200 THB / night by season", ru: "฿฿฿ · about 5,100–13,200 THB / night by season" },
  "sea-dragon-khao-lak": { en: "฿฿฿ · 2 dives 5,300 THB + 700 THB park fee (gear +500)", he: "฿฿฿ · 2 dives 5,300 ฿ + 700 ฿ park fee (gear +500)", es: "฿฿฿ · 2 dives 5,300 THB + 700 THB park fee (gear +500)", ru: "฿฿฿ · 2 dives 5,300 THB + 700 THB park fee (gear +500)" },
  "shantaa-koh-kood": { en: "฿฿ · about 4,500–6,500 THB / night", he: "฿฿ · בערך 4,500–6,500 ฿ ללילה", es: "฿฿ · about 4,500–6,500 THB / night", ru: "฿฿ · about 4,500–6,500 THB / night" },
  "shiralea-phangan": { en: "฿ · dorms from about 200 THB · bungalows about 720+ THB / night", he: "฿ · דורמס מ־בערך 200 ฿ · bungalows בערך 720+ ฿ ללילה", es: "฿ · dorms from about 200 THB · bungalows about 720+ THB / night", ru: "฿ · dorms from about 200 THB · bungalows about 720+ THB / night" },
  "si-satchanalai-park": { en: "฿ · 200 THB main zone for foreign visitors · 400 THB combined", he: "฿ · 200 ฿ main zone for foreign visitors · 400 ฿ combined", es: "฿ · 200 THB main zone for foreign visitors · 400 THB combined", ru: "฿ · 200 THB main zone for foreign visitors · 400 THB combined" },
  "siam-at-siam-pattaya": { en: "฿฿ · about 2,800–8,100 THB / night by season and room", he: "฿฿ · בערך 2,800–8,100 ฿ ללילה לפי עונה and room", es: "฿฿ · about 2,800–8,100 THB / night by season and room", ru: "฿฿ · about 2,800–8,100 THB / night by season and room" },
  "similan-islands": { en: "฿฿฿ · day trip about 2,200–4,500 THB, park fee included on most tours", he: "฿฿฿ · day trip בערך 2,200–4,500 ฿, park fee כוללuded on most tours", es: "฿฿฿ · day trip about 2,200–4,500 THB, park fee included on most tours", ru: "฿฿฿ · day trip about 2,200–4,500 THB, park fee included on most tours" },
  "sitra-samui": { en: "", he: "", es: "", ru: "" },
  "ssj-atv-pai": { en: "฿฿ · tours from 800 THB", he: "฿฿ · tours מ־800 ฿", es: "฿฿ · tours from 800 THB", ru: "฿฿ · tours from 800 THB" },
  "stockhome-hostel-ayutthaya": { en: "฿ · from about 230 THB / night, rooms under 600 THB", he: "฿ · מ־בערך 230 ฿ ללילה, חדרים under 600 ฿", es: "฿ · from about 230 THB / night, rooms under 600 THB", ru: "฿ · from about 230 THB / night, rooms under 600 THB" },
  "sukhothai-night-market": { en: "Free entry · dishes about 40–60 THB", he: "כניסה חינם · מנות בערך 40–60 ฿", es: "Free entry · dishes about 40–60 THB", ru: "Free entry · dishes about 40–60 THB" },
  "sukhothai-park": { en: "฿ · central zone 200 THB · combined ticket 400 THB", he: "฿ · central zone 200 ฿ · כרטיס משולב 400 ฿", es: "฿ · central zone 200 THB · combined ticket 400 THB", ru: "฿ · central zone 200 THB · combined ticket 400 THB" },
  "sunrise-divers-phuket": { en: "฿฿฿ · day boat about 3,000–4,200 THB (2 dives) / 3,700–4,700 THB (3 dives)", he: "฿฿฿ · day boat בערך 3,000–4,200 ฿ (2 dives) / 3,700–4,700 ฿ (3 dives)", es: "฿฿฿ · day boat about 3,000–4,200 THB (2 dives) / 3,700–4,700 THB (3 dives)", ru: "฿฿฿ · day boat about 3,000–4,200 THB (2 dives) / 3,700–4,700 THB (3 dives)" },
  "tamarind-springs": { en: "฿฿฿ · steam caves 1,500++ THB; treatments from 1,800++ THB", he: "฿฿฿ · steam caves 1,500++ ฿; טיפולים מ־1,800++ ฿", es: "฿฿฿ · steam caves 1,500++ THB; treatments from 1,800++ THB", ru: "฿฿฿ · steam caves 1,500++ THB; treatments from 1,800++ THB" },
  "the-sands-khao-lak": { en: "฿฿฿ · from about 2,800 THB / night, much higher in peak season", he: "฿฿฿ · מ־בערך 2,800 ฿ ללילה, much higher in peak season", es: "฿฿฿ · from about 2,800 THB / night, much higher in peak season", ru: "฿฿฿ · from about 2,800 THB / night, much higher in peak season" },
  "the-siam": { en: "฿฿฿ · from about 21,000 THB / night", he: "฿฿฿ · מ־בערך 21,000 ฿ ללילה", es: "฿฿฿ · from about 21,000 THB / night", ru: "฿฿฿ · from about 21,000 THB / night" },
  "the-sky-huahin": { en: "฿฿ · signature cocktails about 350–360 THB++", he: "฿฿ · signature קוקטיילים בערך 350–360 ฿++", es: "฿฿ · signature cocktails about 350–360 THB++", ru: "฿฿ · signature cocktails about 350–360 THB++" },
  "thepprasit-market": { en: "Free entry · dishes about 50–100 THB", he: "כניסה חינם · מנות בערך 50–100 ฿", es: "Free entry · dishes about 50–100 THB", ru: "Free entry · dishes about 50–100 THB" },
  "thipsamai": { en: "฿ · pad thai 90–150 THB · special 500 THB", he: "฿ · pad thai 90–150 ฿ · special 500 ฿", es: "฿ · pad thai 90–150 THB · special 500 THB", ru: "฿ · pad thai 90–150 THB · special 500 THB" },
  "thong-nai-pan": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "thong-sala-market": { en: "฿ · meals about 60–150 THB", he: "฿ · meals בערך 60–150 ฿", es: "฿ · meals about 60–150 THB", ru: "฿ · meals about 60–150 THB" },
  "tiger-atv-lanta": { en: "฿฿฿ · from about 1,400 THB", he: "฿฿฿ · מ־בערך 1,400 ฿", es: "฿฿฿ · from about 1,400 THB", ru: "฿฿฿ · from about 1,400 THB" },
  "ting-tong": { en: "฿ · buckets about 150–280 THB", he: "฿ · buckets בערך 150–280 ฿", es: "฿ · buckets about 150–280 THB", ru: "฿ · buckets about 150–280 THB" },
  "tolani-koh-kood": { en: "฿฿฿ · about 7,000–11,300+ THB / night", he: "฿฿฿ · בערך 7,000–11,300+ ฿ ללילה", es: "฿฿฿ · about 7,000–11,300+ THB / night", ru: "฿฿฿ · about 7,000–11,300+ THB / night" },
  "ton-tann-market": { en: "Free entry · street food about 20–150 THB", he: "כניסה חינם · street אוכל בערך 20–150 ฿", es: "Free entry · street food about 20–150 THB", ru: "Free entry · street food about 20–150 THB" },
  "twin-lotus-lanta": { en: "฿฿฿ · about 1,800–7,200+ THB / night by season", he: "฿฿฿ · בערך 1,800–7,200+ ฿ ללילה לפי עונה", es: "฿฿฿ · about 1,800–7,200+ THB / night by season", ru: "฿฿฿ · about 1,800–7,200+ THB / night by season" },
  "u-inchantree": { en: "฿฿ · from about 2,200 THB / night, peak higher", he: "฿฿ · מ־בערך 2,200 ฿ ללילה, peak higher", es: "฿฿ · from about 2,200 THB / night, peak higher", ru: "฿฿ · from about 2,200 THB / night, peak higher" },
  "ubon-national-museum": { en: "฿ · 120 THB entry for foreign adults", he: "฿ · 120 ฿ כניסה for foreign adults", es: "฿ · 120 THB entry for foreign adults", ru: "฿ · 120 THB entry for foreign adults" },
  "udon-kitchen": { en: "฿ · dishes about 40–150 THB · larb 60–100 THB", he: "฿ · מנות בערך 40–150 ฿ · larb 60–100 ฿", es: "฿ · dishes about 40–150 THB · larb 60–100 THB", ru: "฿ · dishes about 40–150 THB · larb 60–100 THB" },
  "warorot-market": { en: "Free entry · snacks & dishes about 20–60 THB", he: "כניסה חינם · חטיפים & מנות בערך 20–60 ฿", es: "Free entry · snacks & dishes about 20–60 THB", ru: "Free entry · snacks & dishes about 20–60 THB" },
  "wat-arun": { en: "฿ · entry 200 THB (foreign visitors)", he: "฿ · כניסה 200 ฿ (foreign visitors)", es: "฿ · entry 200 THB (foreign visitors)", ru: "฿ · entry 200 THB (foreign visitors)" },
  "wat-huay-pla-kang": { en: "Free grounds · lift 40 THB", he: "חינם grounds · lift 40 ฿", es: "Free grounds · lift 40 THB", ru: "Free grounds · lift 40 THB" },
  "wat-nong-wang": { en: "Free entry", he: "כניסה חינם", es: "Free entry", ru: "Free entry" },
  "wat-pa-phu-kon": { en: "Free · donations welcome", he: "חינם · תרומות מתקבלות", es: "Free · donations welcome", ru: "Free · donations welcome" },
  "wat-phra-kaew": { en: "฿฿ · entry 500 THB for foreign visitors", he: "฿฿ · כניסה 500 ฿ for foreign visitors", es: "฿฿ · entry 500 THB for foreign visitors", ru: "฿฿ · entry 500 THB for foreign visitors" },
  "wat-phra-that-phanom": { en: "Free (donations welcome)", he: "חינם (תרומות מתקבלות)", es: "Free (donations welcome)", ru: "Free (donations welcome)" },
  "wat-rong-khun": { en: "฿ · 200 THB entry for foreign visitors", he: "฿ · 200 ฿ כניסה for foreign visitors", es: "฿ · 200 THB entry for foreign visitors", ru: "฿ · 200 THB entry for foreign visitors" },
  "wat-sirindhorn": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "white-sand-chang": { en: "Free · public beach", he: "חינם · public beach", es: "Free · public beach", ru: "Free · public beach" },
  "zen-beach": { en: "Free", he: "חינם", es: "Free", ru: "Free" },
  "zoe-in-yellow": { en: "฿ · free entry · beers about 100–120 THB, cocktails about 200 THB", he: "฿ · כניסה חינם · בירהs בערך 100–120 ฿, קוקטיילים בערך 200 ฿", es: "฿ · free entry · beers about 100–120 THB, cocktails about 200 THB", ru: "฿ · free entry · beers about 100–120 THB, cocktails about 200 THB" },
};
for (const [id, price] of Object.entries(PRICE_AUDIT_V56)) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), price };
}
const BEACH_PRICE = {
  en: "Free",
  he: "חינם",
  es: "Gratis",
  ru: "Бесплатно",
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
  "zen-beach",
  "haad-yao-beach",
  "thong-nai-pan",
  "sairee-beach",
  "hua-hin-beach",
  "jomtien-beach",
  "white-sand-chang",
  "klong-dao-beach",
  "kantiang-bay",
  "tanote-bay",
  "phra-nang-cave-beach",
];
for (const id of PUBLIC_BEACHES) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), price: BEACH_PRICE };
}
OVERRIDE["maya-bay"] = {
  price: {
    en: "฿ · park fee about 400 THB",
    he: "฿ · דמי פארק בערך 400 ฿",
    es: "฿ · tasa del parque unos 400 THB",
    ru: "฿ · сбор парка около 400 THB",
  },
  hours: {
    // Daily hours are not published by the park; the 1 Aug–30 Sep seasonal
    // closure is official (see docs/hours-sources.md).
    en: "Closed 1 Aug–30 Sep each year",
    he: "סגור בכל שנה מ־1 באוגוסט עד 30 בספטמבר",
    es: "Cerrado del 1 ago al 30 sep",
    ru: "Закрыт с 1 авг по 30 сен",
  },
};
// Audit prices win over beach/maya defaults above.
for (const [id, price] of Object.entries(PRICE_AUDIT_V56)) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), price };
}

// Uniformity round (2026-12-28): specific hours for places that showed no
// open/closed chip (markets, Chabad houses, vague placeholders). Sources:
// docs/uniformity-sources.md. hoursVerified only where an official/operator
// source states the hours; listing-sourced hours stay hedged ("probably").
const UNIFORMITY_HOURS = {
  "chiang-rai-night-bazaar": { hours: H("Daily 18:30–23:00", "כל יום 18:30–23:00") },
  "sukhothai-night-market": { hours: H("Fri–Sun 16:00–21:00", "שישי–ראשון 16:00–21:00") },
  "ayutthaya-night-market": { hours: H("Fri–Sun 16:00–22:00", "שישי–ראשון 16:00–22:00") },
  "kanchanaburi-night-market": { hours: H("Daily 17:00–22:00", "כל יום 17:00–22:00") },
  "lanta-old-town-market": { hours: H("Sat–Sun 11:00–22:00", "שבת–ראשון 11:00–22:00") },
  "bang-niang-market": { hours: H("Mon 14:00–22:00 · Wed 14:00–22:00 · Thu 14:00–22:00 · Sat 14:00–22:00", "שני 14:00–22:00 · רביעי 14:00–22:00 · חמישי 14:00–22:00 · שבת 14:00–22:00"), hoursVerified: true },
  "lipe-walking-street": { hours: H("Daily 18:00–23:00", "כל יום 18:00–23:00") },
  "fisherman-walking-street": { hours: H("Fri 17:00–23:00", "שישי 17:00–23:00") },
  "thong-sala-market": { hours: H("Daily 16:00–22:00", "כל יום 16:00–22:00") },
  "thepprasit-market": { hours: H("Daily 17:00–23:00", "כל יום 17:00–23:00") },
  "buriram-walking-street": { hours: H("Sat–Sun 16:00–21:30", "שבת–ראשון 16:00–21:30") },
  "huk-mun-market": { hours: H("Daily 16:00–00:00", "כל יום 16:00–00:00") },
  "precha-market-udon": { hours: H("Daily 11:30–22:00", "כל יום 11:30–22:00") },
  "ruen-rom-night-market": { hours: H("Tue–Sun 17:00–02:00 · closed Mon", "שלישי–ראשון 17:00–02:00 · סגור בשני") },
  "nakhon-phanom-walking-street": { hours: H("Fri–Sun 16:00–22:00", "שישי–ראשון 16:00–22:00") },
  "indochina-market-np": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00") },
  "ud-town-market": { hours: H("Daily 10:00–22:00", "כל יום 10:00–22:00"), hoursVerified: true },
  "ton-tann-market": { hours: H("Daily 16:00–23:00", "כל יום 16:00–23:00"), hoursVerified: true },
  "chiang-khan-walking": { hours: H("Daily 17:00–22:00", "כל יום 17:00–22:00") },
  "ohr-menachem": { hours: H("Sun–Thu 09:00–22:00 · Fri 09:00–15:00 · Sat 19:00–23:00", "ראשון–חמישי 09:00–22:00 · שישי 09:00–15:00 · מוצ״ש 19:00–23:00") },
  "chabad-house-chiang-mai": { hours: H("Sun–Thu 13:00–21:00 · Fri 10:00–14:00", "ראשון–חמישי 13:00–21:00 · שישי 10:00–14:00 · מוצ״ש מצאת השבת") },
  "chabad-house-phuket": { hours: H("Sun–Thu 12:00–21:00 · Fri 12:00–15:00", "ראשון–חמישי 12:00–21:00 · שישי 12:00–15:00 · מוצ״ש מצאת השבת") },
  "chabad-house-samui": { hours: H("Sun–Thu 12:00–22:00 · Fri 11:30–14:00 · Sat 20:30–22:00", "ראשון–חמישי 12:00–22:00 · שישי 11:30–14:00 · מוצ״ש 20:30–22:00") },
  "chabad-house-phangan": { hours: H("Sun–Thu 10:45–21:30 · Fri 10:30–14:00", "ראשון–חמישי 10:45–21:30 · שישי 10:30–14:00") },
  "rayavadee": { hours: H("Open 24 hours", "פתוח 24 שעות") },
  "jay-fai": { hours: H("Wed–Sat 09:00–19:30 · closed Sun–Tue", "רביעי–שבת 09:00–19:30 · סגור ראשון–שלישי") },
  "dining-on-the-rocks": { hours: H("Daily 18:00–22:30", "כל יום 18:00–22:30") },
  "heka-bangkok": { hours: H("Wed–Sun 19:00–02:00 · closed Mon–Tue", "רביעי–ראשון 19:00–02:00 · סגור שני–שלישי") },
  "saladan-walking-street": { hours: H("Daily 17:30–23:00", "כל יום 17:30–23:00") },
  "schnitzel-challah-krabi": { hours: H("Sun–Thu 14:00–22:30 · Fri 11:00–17:00 · Sat 19:00–23:00", "ראשון–חמישי 14:00–22:30 · שישי 11:00–17:00 · מוצ״ש 19:00–23:00"), hoursVerified: true },
  "john-suwan-viewpoint": { hours: H("Daily 09:00–19:00", "כל יום 09:00–19:00") },
  "milk-and-honey-tao": { hours: H("Daily 10:00–21:00", "כל יום 10:00–21:00") },
  "om-garden-pai": { hours: H("Tue–Sun 08:30–17:00 · closed Mon", "שלישי–ראשון 08:30–17:00 · סגור בשני") },
  "giant-rain-tree-kanchanaburi": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00") },
  "kai-bae-viewpoint": { hours: H("Open 24 hours", "פתוח 24 שעות") },
  "than-mayom-waterfall": { hours: H("Daily 09:00–16:30", "כל יום 09:00–16:30") },
  "sabay-bar-chang": { hours: H("Daily 14:00–23:00", "כל יום 14:00–23:00") },
  "deck-bar-kood": { hours: H("Daily 11:00–23:00", "כל יום 11:00–23:00") },
  "tubtim-samet": { hours: H("Daily 06:00–22:00", "כל יום 06:00–22:00") },
  "naga-bar-samet": { hours: H("Daily 14:00–02:00", "כל יום 14:00–02:00") },
  "koh-adang": { hours: H("Daily 08:30–16:30 · seasonal closures Jun–Sep", "כל יום 08:30–16:30 · סגירה עונתית יוני–ספטמבר") },
  "elephant-lipe": { hours: H("Daily 07:00–23:00", "כל יום 07:00–23:00") },
  "zodiac-bar-lipe": { hours: H("Daily 11:00–23:00", "כל יום 11:00–23:00") },
  "elephant-nature-park": { hours: H("Daily 07:00–17:00", "כל יום 07:00–17:00") },
  "abba-shimon-samui": { hours: H("Sun–Thu 12:00–23:30 · Fri 12:00–17:00 · Sat 20:00–23:30", "ראשון–חמישי 12:00–23:30 · שישי 12:00–17:00 · מוצ״ש 20:00–23:30") },
  "burekas-ramla-samui": { hours: H("Sun–Thu 08:00–17:00 · Fri 08:00–15:00 · closed Sat", "ראשון–חמישי 08:00–17:00 · שישי 08:00–15:00 · סגור בשבת") },
  "kingkong-zipline-chiang-mai": { hours: H("Daily 08:30–17:30", "כל יום 08:30–17:30") },
  "monsoon-gym-koh-tao": { hours: H("Daily 08:00–20:00", "כל יום 08:00–20:00") },
  "john-gray-sea-canoe-phuket": { hours: H("Daily 08:00–19:00", "כל יום 08:00–19:00") },
  "angthong-marine-park-samui": { hours: H("Daily 08:00–17:00 · closed 1 Nov–15 Dec", "כל יום 08:00–17:00 · סגור 1 בנובמבר–15 בדצמבר") },
  "bakery-26-samui": { hours: H("Sun–Thu 09:30–17:00 · Fri 09:00–16:30 · closed Sat", "ראשון–חמישי 09:30–17:00 · שישי 09:00–16:30 · סגור בשבת") },
  "blue-planet-divers-lanta": { hours: H("Daily 09:00–17:00", "כל יום 09:00–17:00"), hoursVerified: true },
};
for (const [id, entry] of Object.entries(UNIFORMITY_HOURS)) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), ...entry };
}


// V5.6 hotels (2026-12-29): sourced nightly price range + check-in/desk
// hours for every new hotel, so none falls back to a category price or
// generic hours. Sources: docs/hotels-v56-sources.md.
const HOTELS_V56_META = {
  "mandarin-oriental-bangkok": { price: { en: "฿฿฿ · about 19,150–23,850 THB / night", he: "฿฿฿ · כ־19,150–23,850 ฿ ללילה", es: "฿฿฿ · about 19,150–23,850 THB / night", ru: "฿฿฿ · about 19,150–23,850 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "novotel-bangkok-platinum-pratunam": { price: { en: "฿฿ · about 3,832–5,025 THB / night", he: "฿฿ · כ־3,832–5,025 ฿ ללילה", es: "฿฿ · about 3,832–5,025 THB / night", ru: "฿฿ · about 3,832–5,025 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "ibis-bangkok-siam": { price: { en: "฿ · about 1,924–2,694 THB / night", he: "฿ · כ־1,924–2,694 ฿ ללילה", es: "฿ · about 1,924–2,694 THB / night", ru: "฿ · about 1,924–2,694 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "hotel-indigo-bangkok-wireless-road": { price: { en: "฿฿ · about 4,900–5,600 THB / night", he: "฿฿ · כ־4,900–5,600 ฿ ללילה", es: "฿฿ · about 4,900–5,600 THB / night", ru: "฿฿ · about 4,900–5,600 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "rambuttri-village-hotel-bangkok": { price: { en: "฿ · about 808–1,548 THB / night", he: "฿ · כ־808–1,548 ฿ ללילה", es: "฿ · about 808–1,548 THB / night", ru: "฿ · about 808–1,548 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "grande-centre-point-terminal-21-bangkok": { price: { en: "฿฿ · about 4,200–7,000 THB / night", he: "฿฿ · כ־4,200–7,000 ฿ ללילה", es: "฿฿ · about 4,200–7,000 THB / night", ru: "฿฿ · about 4,200–7,000 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "anantara-chiang-mai-resort": { price: { en: "฿฿฿ · about 8,500–16,769 THB / night", he: "฿฿฿ · כ־8,500–16,769 ฿ ללילה", es: "฿฿฿ · about 8,500–16,769 THB / night", ru: "฿฿฿ · about 8,500–16,769 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "shangri-la-chiang-mai": { price: { en: "฿฿ · about 4,200–8,000 THB / night", he: "฿฿ · כ־4,200–8,000 ฿ ללילה", es: "฿฿ · about 4,200–8,000 THB / night", ru: "฿฿ · about 4,200–8,000 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "u-chiang-mai": { price: { en: "฿ · about 1,799–7,300 THB / night", he: "฿ · כ־1,799–7,300 ฿ ללילה", es: "฿ · about 1,799–7,300 THB / night", ru: "฿ · about 1,799–7,300 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "de-lanna-hotel-chiang-mai": { price: { en: "฿ · about 1,800–4,300 THB / night", he: "฿ · כ־1,800–4,300 ฿ ללילה", es: "฿ · about 1,800–4,300 THB / night", ru: "฿ · about 1,800–4,300 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "art-mai-gallery-nimman-chiang-mai": { price: { en: "฿฿ · about 2,000–3,500 THB / night", he: "฿฿ · כ־2,000–3,500 ฿ ללילה", es: "฿฿ · about 2,000–3,500 THB / night", ru: "฿฿ · about 2,000–3,500 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "amari-phuket": { price: { en: "฿฿ · about 4,535–8,622 THB / night", he: "฿฿ · כ־4,535–8,622 ฿ ללילה", es: "฿฿ · about 4,535–8,622 THB / night", ru: "฿฿ · about 4,535–8,622 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "ibis-phuket-patong": { price: { en: "฿ · about 900–1,800 THB / night", he: "฿ · כ־900–1,800 ฿ ללילה", es: "฿ · about 900–1,800 THB / night", ru: "฿ · about 900–1,800 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "katathani-phuket-beach-resort": { price: { en: "฿฿ · about 4,000–8,000 THB / night", he: "฿฿ · כ־4,000–8,000 ฿ ללילה", es: "฿฿ · about 4,000–8,000 THB / night", ru: "฿฿ · about 4,000–8,000 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "centara-karon-resort-phuket": { price: { en: "฿฿ · about 2,240–5,108 THB / night", he: "฿฿ · כ־2,240–5,108 ฿ ללילה", es: "฿฿ · about 2,240–5,108 THB / night", ru: "฿฿ · about 2,240–5,108 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "intercontinental-phuket-resort": { price: { en: "฿฿฿ · about 7,500–14,457 THB / night", he: "฿฿฿ · כ־7,500–14,457 ฿ ללילה", es: "฿฿฿ · about 7,500–14,457 THB / night", ru: "฿฿฿ · about 7,500–14,457 THB / night" }, hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "dusit-thani-laguna-phuket": { price: { en: "฿฿฿ · about 8,487–12,982 THB / night", he: "฿฿฿ · כ־8,487–12,982 ฿ ללילה", es: "฿฿฿ · about 8,487–12,982 THB / night", ru: "฿฿฿ · about 8,487–12,982 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "ozo-chaweng-samui": { price: { en: "฿฿ · about 2,500–5,000 THB / night", he: "฿฿ · כ־2,500–5,000 ฿ ללילה", es: "฿฿ · about 2,500–5,000 THB / night", ru: "฿฿ · about 2,500–5,000 THB / night" }, hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "ibis-samui-bophut": { price: { en: "฿ · about 1,500–2,500 THB / night", he: "฿ · כ־1,500–2,500 ฿ ללילה", es: "฿ · about 1,500–2,500 THB / night", ru: "฿ · about 1,500–2,500 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "anantara-bophut-koh-samui": { price: { en: "฿฿฿ · about 8,500–16,000 THB / night", he: "฿฿฿ · כ־8,500–16,000 ฿ ללילה", es: "฿฿฿ · about 8,500–16,000 THB / night", ru: "฿฿฿ · about 8,500–16,000 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "pavilion-samui-villas-resort": { price: { en: "฿฿ · about 3,500–6,000 THB / night", he: "฿฿ · כ־3,500–6,000 ฿ ללילה", es: "฿฿ · about 3,500–6,000 THB / night", ru: "฿฿ · about 3,500–6,000 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "amari-koh-samui": { price: { en: "฿฿ · about 3,800–8,500 THB / night", he: "฿฿ · כ־3,800–8,500 ฿ ללילה", es: "฿฿ · about 3,800–8,500 THB / night", ru: "฿฿ · about 3,800–8,500 THB / night" }, hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "intercontinental-pattaya-resort": { price: { en: "฿฿ · about 3,806–6,693 THB / night", he: "฿฿ · כ־3,806–6,693 ฿ ללילה", es: "฿฿ · about 3,806–6,693 THB / night", ru: "฿฿ · about 3,806–6,693 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "movenpick-siam-na-jomtien-pattaya": { price: { en: "฿฿ · about 3,000–4,599 THB / night", he: "฿฿ · כ־3,000–4,599 ฿ ללילה", es: "฿฿ · about 3,000–4,599 THB / night", ru: "฿฿ · about 3,000–4,599 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "long-beach-garden-hotel-pattaya": { price: { en: "฿ · about 1,300–2,400 THB / night", he: "฿ · כ־1,300–2,400 ฿ ללילה", es: "฿ · about 1,300–2,400 THB / night", ru: "฿ · about 1,300–2,400 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "d-varee-jomtien-beach-pattaya": { price: { en: "฿ · about 1,498–2,384 THB / night", he: "฿ · כ־1,498–2,384 ฿ ללילה", es: "฿ · about 1,498–2,384 THB / night", ru: "฿ · about 1,498–2,384 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "dusit-thani-krabi-beach-resort": { price: { en: "฿฿ · about 4,440–15,963 THB / night", he: "฿฿ · כ־4,440–15,963 ฿ ללילה", es: "฿฿ · about 4,440–15,963 THB / night", ru: "฿฿ · about 4,440–15,963 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "holiday-inn-resort-krabi-ao-nang": { price: { en: "฿฿ · about 4,100–11,600 THB / night", he: "฿฿ · כ־4,100–11,600 ฿ ללילה", es: "฿฿ · about 4,100–11,600 THB / night", ru: "฿฿ · about 4,100–11,600 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "pakasai-resort-krabi": { price: { en: "฿฿ · about 4,573–7,053 THB / night", he: "฿฿ · כ־4,573–7,053 ฿ ללילה", es: "฿฿ · about 4,573–7,053 THB / night", ru: "฿฿ · about 4,573–7,053 THB / night" }, hours: H("Check-in 15:00–23:00 · check-out by 12:00", "כניסה 15:00–23:00 · יציאה עד 12:00"), hoursVerified: true },
  "hilton-hua-hin-resort-spa": { price: { en: "฿฿ · about 3,500–8,500 THB / night", he: "฿฿ · כ־3,500–8,500 ฿ ללילה", es: "฿฿ · about 3,500–8,500 THB / night", ru: "฿฿ · about 3,500–8,500 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "the-standard-hua-hin": { price: { en: "฿฿ · about 4,899–9,600 THB / night", he: "฿฿ · כ־4,899–9,600 ฿ ללילה", es: "฿฿ · about 4,899–9,600 THB / night", ru: "฿฿ · about 4,899–9,600 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "ibis-hua-hin": { price: { en: "฿ · about 1,200–2,000 THB / night", he: "฿ · כ־1,200–2,000 ฿ ללילה", es: "฿ · about 1,200–2,000 THB / night", ru: "฿ · about 1,200–2,000 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "panviman-resort-koh-phangan": { price: { en: "฿฿ · about 2,940–5,938 THB / night", he: "฿฿ · כ־2,940–5,938 ฿ ללילה", es: "฿฿ · about 2,940–5,938 THB / night", ru: "฿฿ · about 2,940–5,938 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "buri-rasa-village-phangan": { price: { en: "฿฿ · about 3,342–6,406 THB / night", he: "฿฿ · כ־3,342–6,406 ฿ ללילה", es: "฿฿ · about 3,342–6,406 THB / night", ru: "฿฿ · about 3,342–6,406 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "koh-tao-montra-resort": { price: { en: "฿฿ · about 2,128–3,738 THB / night", he: "฿฿ · כ־2,128–3,738 ฿ ללילה", es: "฿฿ · about 2,128–3,738 THB / night", ru: "฿฿ · about 2,128–3,738 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "sai-daeng-resort-koh-tao": { price: { en: "฿฿ · about 5,600–11,000 THB / night", he: "฿฿ · כ־5,600–11,000 ฿ ללילה", es: "฿฿ · about 5,600–11,000 THB / night", ru: "฿฿ · about 5,600–11,000 THB / night" }, hours: H("Check-in 14:00–22:00 · check-out by 11:00", "כניסה 14:00–22:00 · יציאה עד 11:00"), hoursVerified: true },
  "phi-phi-holiday-resort": { price: { en: "฿฿ · about 3,000–14,000 THB / night", he: "฿฿ · כ־3,000–14,000 ฿ ללילה", es: "฿฿ · about 3,000–14,000 THB / night", ru: "฿฿ · about 3,000–14,000 THB / night" }, hours: H("Check-in 15:00–00:00 · check-out by 11:30", "כניסה 15:00–00:00 · יציאה עד 11:30"), hoursVerified: true },
  "pp-charlie-beach-resort": { price: { en: "฿ · about 1,503–3,880 THB / night", he: "฿ · כ־1,503–3,880 ฿ ללילה", es: "฿ · about 1,503–3,880 THB / night", ru: "฿ · about 1,503–3,880 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "royal-lanta-resort-spa": { price: { en: "฿฿ · about 4,539–5,477 THB / night", he: "฿฿ · כ־4,539–5,477 ฿ ללילה", es: "฿฿ · about 4,539–5,477 THB / night", ru: "฿฿ · about 4,539–5,477 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "lanta-miami-resort": { price: { en: "฿฿ · about 2,093–4,114 THB / night", he: "฿฿ · כ־2,093–4,114 ฿ ללילה", es: "฿฿ · about 2,093–4,114 THB / night", ru: "฿฿ · about 2,093–4,114 THB / night" }, hours: H("Check-in 13:30–22:00 · check-out by 11:00", "כניסה 13:30–22:00 · יציאה עד 11:00"), hoursVerified: true },
  "mora-boutique-hotel-chiang-rai": { price: { en: "฿฿ · about 3,200–5,100 THB / night", he: "฿฿ · כ־3,200–5,100 ฿ ללילה", es: "฿฿ · about 3,200–5,100 THB / night", ru: "฿฿ · about 3,200–5,100 THB / night" }, hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "the-legend-chiang-rai": { price: { en: "฿฿ · about 3,100–5,000 THB / night", he: "฿฿ · כ־3,100–5,000 ฿ ללילה", es: "฿฿ · about 3,100–5,000 THB / night", ru: "฿฿ · about 3,100–5,000 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "b2-pai-premier-resort": { price: { en: "฿ · about 750–1,470 THB / night", he: "฿ · כ־750–1,470 ฿ ללילה", es: "฿ · about 750–1,470 THB / night", ru: "฿ · about 750–1,470 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "puripai-villa-pai": { price: { en: "฿฿ · about 3,400–4,400 THB / night", he: "฿฿ · כ־3,400–4,400 ฿ ללילה", es: "฿฿ · about 3,400–4,400 THB / night", ru: "฿฿ · about 3,400–4,400 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "kantary-hotel-ayutthaya": { price: { en: "฿ · about 1,600–3,500 THB / night", he: "฿ · כ־1,600–3,500 ฿ ללילה", es: "฿ · about 1,600–3,500 THB / night", ru: "฿ · about 1,600–3,500 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "centara-ayutthaya": { price: { en: "฿฿ · about 2,529–4,700 THB / night", he: "฿฿ · כ־2,529–4,700 ฿ ללילה", es: "฿฿ · about 2,529–4,700 THB / night", ru: "฿฿ · about 2,529–4,700 THB / night" }, hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "dheva-mantra-resort-kanchanaburi": { price: { en: "฿฿ · about 4,000–6,500 THB / night", he: "฿฿ · כ־4,000–6,500 ฿ ללילה", es: "฿฿ · about 4,000–6,500 THB / night", ru: "฿฿ · about 4,000–6,500 THB / night" }, hours: H("Check-in from 15:00 · check-out by 11:00", "כניסה מ־15:00 · יציאה עד 11:00"), hoursVerified: true },
  "mida-resort-kanchanaburi": { price: { en: "฿ · about 1,854–5,500 THB / night", he: "฿ · כ־1,854–5,500 ฿ ללילה", es: "฿ · about 1,854–5,500 THB / night", ru: "฿ · about 1,854–5,500 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "intercontinental-khao-yai": { price: { en: "฿฿฿ · about 7,000–14,000 THB / night", he: "฿฿฿ · כ־7,000–14,000 ฿ ללילה", es: "฿฿฿ · about 7,000–14,000 THB / night", ru: "฿฿฿ · about 7,000–14,000 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "u-khao-yai": { price: { en: "฿฿ · about 2,900–6,500 THB / night", he: "฿฿ · כ־2,900–6,500 ฿ ללילה", es: "฿฿ · about 2,900–6,500 THB / night", ru: "฿฿ · about 2,900–6,500 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "legendha-sukhothai-resort": { price: { en: "฿฿ · about 2,700–3,000 THB / night", he: "฿฿ · כ־2,700–3,000 ฿ ללילה", es: "฿฿ · about 2,700–3,000 THB / night", ru: "฿฿ · about 2,700–3,000 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "le-charme-sukhothai-resort": { price: { en: "฿ · about 1,800–2,000 THB / night", he: "฿ · כ־1,800–2,000 ฿ ללילה", es: "฿ · about 1,800–2,000 THB / night", ru: "฿ · about 1,800–2,000 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "kacha-koh-chang": { price: { en: "฿฿ · about 3,500–6,500 THB / night", he: "฿฿ · כ־3,500–6,500 ฿ ללילה", es: "฿฿ · about 3,500–6,500 THB / night", ru: "฿฿ · about 3,500–6,500 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "alina-grande-koh-chang": { price: { en: "฿ · about 800–2,200 THB / night", he: "฿ · כ־800–2,200 ฿ ללילה", es: "฿ · about 800–2,200 THB / night", ru: "฿ · about 800–2,200 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "tinkerbell-koh-kood": { price: { en: "฿฿ · about 6,500–9,000 THB / night", he: "฿฿ · כ־6,500–9,000 ฿ ללילה", es: "฿฿ · about 6,500–9,000 THB / night", ru: "฿฿ · about 6,500–9,000 THB / night" }, hours: H("Check-in from 13:00 · check-out by 11:00", "כניסה מ־13:00 · יציאה עד 11:00"), hoursVerified: true },
  "medee-koh-kood": { price: { en: "฿฿ · about 2,500–16,000 THB / night", he: "฿฿ · כ־2,500–16,000 ฿ ללילה", es: "฿฿ · about 2,500–16,000 THB / night", ru: "฿฿ · about 2,500–16,000 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "samed-villa-samet": { price: { en: "฿฿ · about 2,524–3,800 THB / night", he: "฿฿ · כ־2,524–3,800 ฿ ללילה", es: "฿฿ · about 2,524–3,800 THB / night", ru: "฿฿ · about 2,524–3,800 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "samed-tamarind-samet": { price: { en: "฿฿ · about 5,335–6,700 THB / night", he: "฿฿ · כ־5,335–6,700 ฿ ללילה", es: "฿฿ · about 5,335–6,700 THB / night", ru: "฿฿ · about 5,335–6,700 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "ananya-lipe": { price: { en: "฿฿ · about 4,800–6,700 THB / night", he: "฿฿ · כ־4,800–6,700 ฿ ללילה", es: "฿฿ · about 4,800–6,700 THB / night", ru: "฿฿ · about 4,800–6,700 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "cabana-lipe": { price: { en: "฿฿ · about 2,800–5,663 THB / night", he: "฿฿ · כ־2,800–5,663 ฿ ללילה", es: "฿฿ · about 2,800–5,663 THB / night", ru: "฿฿ · about 2,800–5,663 THB / night" }, hours: H("Check-in from 14:00 · check-out by 11:30", "כניסה מ־14:00 · יציאה עד 11:30"), hoursVerified: true },
  "jw-marriott-khao-lak": { price: { en: "฿฿ · about 6,500–14,837 THB / night", he: "฿฿ · כ־6,500–14,837 ฿ ללילה", es: "฿฿ · about 6,500–14,837 THB / night", ru: "฿฿ · about 6,500–14,837 THB / night" }, hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "kokotel-khao-lak": { price: { en: "฿ · about 752–1,200 THB / night", he: "฿ · כ־752–1,200 ฿ ללילה", es: "฿ · about 752–1,200 THB / night", ru: "฿ · about 752–1,200 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "tree-house-khao-sok": { price: { en: "฿฿ · about 2,300–6,300 THB / night", he: "฿฿ · כ־2,300–6,300 ฿ ללילה", es: "฿฿ · about 2,300–6,300 THB / night", ru: "฿฿ · about 2,300–6,300 THB / night" }, hours: H("Check-in from 14:00 · check-out by 11:00", "כניסה מ־14:00 · יציאה עד 11:00"), hoursVerified: true },
  "riverside-cottages-khao-sok": { price: { en: "฿ · about 800–1,500 THB / night", he: "฿ · כ־800–1,500 ฿ ללילה", es: "฿ · about 800–1,500 THB / night", ru: "฿ · about 800–1,500 THB / night" }, hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00"), hoursVerified: true },
  "modena-by-fraser-buriram": { price: { en: "฿ · about 1,290–2,800 THB / night", he: "฿ · כ־1,290–2,800 ฿ ללילה", es: "฿ · about 1,290–2,800 THB / night", ru: "฿ · about 1,290–2,800 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "best-western-royal-buriram": { price: { en: "฿ · about 1,100–1,600 THB / night", he: "฿ · כ־1,100–1,600 ฿ ללילה", es: "฿ · about 1,100–1,600 THB / night", ru: "฿ · about 1,100–1,600 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "centara-ubon": { price: { en: "฿฿ · about 2,000–3,500 THB / night", he: "฿฿ · כ־2,000–3,500 ฿ ללילה", es: "฿฿ · about 2,000–3,500 THB / night", ru: "฿฿ · about 2,000–3,500 THB / night" }, hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "eco-inn-ubon-ratchathani": { price: { en: "฿ · about 750–850 THB / night", he: "฿ · כ־750–850 ฿ ללילה", es: "฿ · about 750–850 THB / night", ru: "฿ · about 750–850 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "the-pannarai-hotel-udon": { price: { en: "฿ · about 1,200–2,400 THB / night", he: "฿ · כ־1,200–2,400 ฿ ללילה", es: "฿ · about 1,200–2,400 THB / night", ru: "฿ · about 1,200–2,400 THB / night" }, hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "vela-dhi-udon-thani": { price: { en: "฿ · about 1,200–2,500 THB / night", he: "฿ · כ־1,200–2,500 ฿ ללילה", es: "฿ · about 1,200–2,500 THB / night", ru: "฿ · about 1,200–2,500 THB / night" }, hours: H("Check-in 14:00–24:00 · check-out by 12:00", "כניסה 14:00–24:00 · יציאה עד 12:00"), hoursVerified: true },
  "avani-khon-kaen": { price: { en: "฿ · about 1,600–3,500 THB / night", he: "฿ · כ־1,600–3,500 ฿ ללילה", es: "฿ · about 1,600–3,500 THB / night", ru: "฿ · about 1,600–3,500 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "b2-khon-kaen-premier": { price: { en: "฿ · about 764–1,100 THB / night", he: "฿ · כ־764–1,100 ฿ ללילה", es: "฿ · about 764–1,100 THB / night", ru: "฿ · about 764–1,100 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "vela-dhi-nakhon-phanom": { price: { en: "฿ · about 1,800–2,800 THB / night", he: "฿ · כ־1,800–2,800 ฿ ללילה", es: "฿ · about 1,800–2,800 THB / night", ru: "฿ · about 1,800–2,800 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "chewa-khong-nakhon-phanom": { price: { en: "฿ · about 1,100–1,700 THB / night", he: "฿ · כ־1,100–1,700 ฿ ללילה", es: "฿ · about 1,100–1,700 THB / night", ru: "฿ · about 1,100–1,700 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "suneta-hostel-chiangkhan": { price: { en: "฿ · about 600–1,500 THB / night", he: "฿ · כ־600–1,500 ฿ ללילה", es: "฿ · about 600–1,500 THB / night", ru: "฿ · about 600–1,500 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "chic-chiangkhan-hotel": { price: { en: "฿ · about 1,500–4,500 THB / night", he: "฿ · כ־1,500–4,500 ฿ ללילה", es: "฿ · about 1,500–4,500 THB / night", ru: "฿ · about 1,500–4,500 THB / night" }, hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
};
for (const [id, entry] of Object.entries(HOTELS_V56_META)) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), ...entry };
}
// V5.7 hours audit (2026-12-29): all 621 places checked against real
// sources; fills/corrections below at medium+ confidence, sources in
// docs/hours-v57-sources.md. hoursVerified only for official/operator
// sources. Places listed in HOURS_REMOVED_V57 had vague/unverifiable
// hours and now show no hours line and no open/closed chip.
const HOURS_V57 = {
  "137-pillars": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "8adventures-chiang-mai": { hours: H("Daily 09:00–17:30", "כל יום 09:00–17:30"), hoursVerified: true },
  "ad-lib-khon-kaen": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "akira-lipe": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "amari-koh-samui": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "amari-phuket": { hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00") },
  "amsterdam-bar": { hours: H("Daily 12:00–01:00", "כל יום 12:00–01:00") },
  "anantara-bophut-koh-samui": { hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00") },
  "anantara-chiang-mai-resort": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "anantara-hua-hin": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "anantara-rasananda": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "ao-nang-landmark-night-market": { hours: H("Daily 17:00–23:00", "מדי יום 17:00–23:00") },
  "ao-prao-samet": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־ 15:00 · קבלה 24 שעות") },
  "ariyasom": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "asia-scenic-cooking-chiang-mai": { hours: H("Daily 09:00–20:30", "כל יום 09:00–20:30") },
  "atv-buggy-pattaya": { hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00") },
  "avani-khon-kaen": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "baan-dam-museum": { hours: H("Daily 09:00–17:00 · lunch break 12:00–13:00", "כל יום 09:00–17:00 · הפסקת צהריים 12:00–13:00") },
  "baan-ploy-samed": { hours: H("Daily 11:00–22:00", "כל יום 11:00–22:00"), hoursVerified: true },
  "baan-tye-wang-ayutthaya": { hours: H("Check-in from 14:00 · reception 08:00–20:00", "כניסה מ־14:00 · קבלה 08:00–20:00") },
  "bamboo-bar": { hours: H("Sun–Thu 17:00–01:00 · Fri–Sat 17:00–02:00", "א׳–ה׳ 17:00–01:00 · ו׳–שבת 17:00–02:00"), hoursVerified: true },
  "bamboo-bridge-pai": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00") },
  "ban-chiang-museum": { hours: H("Wed–Sun 09:00–16:00 · closed Mon–Tue", "ד׳–א׳ 09:00–16:00 · סגור ב׳–ג׳"), hoursVerified: true },
  "ban-watcharachai": { hours: H("Daily 09:00–21:00", "כל יום 09:00–21:00") },
  "bang-niang-market": { hours: H("Mon 14:00–22:00 · Wed 14:00–22:00 · Thu 14:00–22:00 · Sat 14:00–22:00", "ב׳ 14:00–22:00 · ד׳ 14:00–22:00 · ה׳ 14:00–22:00 · שבת 14:00–22:00") },
  "bang-pa-in-palace": { hours: H("Daily 08:00–16:00", "כל יום 08:00–16:00") },
  "bangla-boxing-phuket": { hours: H("Daily 20:00–00:00", "כל יום 20:00–00:00"), hoursVerified: true },
  "bans-diving-resort": { hours: H("Check-in from 14:00 · reception 07:00–20:00", "כניסה מ־14:00 · קבלה 07:00–20:00") },
  "baracha-samui": { hours: H("Sun–Thu 12:30–23:00 · Fri 12:30–15:00 · Sat 21:00–23:00", "א׳–ה׳ 12:30–23:00 · ו׳ 12:30–15:00 · שבת 21:00–23:00") },
  "barakuda-diving-phi-phi": { hours: H("Daily 09:00–21:00", "כל יום 09:00–21:00") },
  "barrab-chiang-rai": { hours: H("Mon–Tue 11:00–20:00 · Thu–Sun 11:00–20:00 · closed Wed", "ב׳–ג׳ 11:00–20:00 · ה׳–א׳ 11:00–20:00 · סגור ד׳") },
  "barracuda-tao": { hours: H("Daily 16:00–23:00", "כל יום 16:00–23:00") },
  "bb-divers-chang": { hours: H("Daily 08:00–19:00", "כל יום 08:00–19:00") },
  "bb-divers-kood": { hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00") },
  "belle-villa-pai": { hours: H("Check-in from 14:00 · reception 06:00–21:00", "כניסה מ־14:00 · קבלה 06:00–21:00") },
  "big-blue-diving-tao": { hours: H("Daily 07:00–18:00", "כל יום 07:00–18:00"), hoursVerified: true },
  "birkat-eliyahu": { hours: H("Sun–Thu 08:00–21:30 · Fri 08:00–15:00 · closed Sat", "א׳–ה׳ 08:00–21:30 · ו׳ 08:00–15:00 · סגור שבת") },
  "blanco-beach-bar-hostel": { hours: H("Check-in from 14:00 · reception 08:00–20:00", "כניסה מ־ 14:00 · קבלה 08:00–20:00") },
  "blanco-hideout-railay": { hours: H("Check-in from 14:00 · reception 08:00–21:00", "כניסה מ־14:00 · קבלה 08:00–21:00") },
  "blanco-hostel-lanta": { hours: H("Check-in from 14:00 · reception 07:00–20:00", "כניסה מ־14:00 · קבלה 07:00–20:00") },
  "bloom-hostel-lipe": { hours: H("Check-in from 14:00 · reception 07:30–20:30", "כניסה מ־14:00 · קבלה 07:30–20:30") },
  "blu-hotel-np": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "bridge-river-kwai": { hours: H("Daily 00:00–24:00", "כל יום 00:00–24:00") },
  "brown-house-udon": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "bubbas-coffee-phangan": { hours: H("Daily 07:00–17:00", "כל יום 07:00–17:00"), hoursVerified: true },
  "cabana-lipe": { hours: H("Check-in from 14:00 · check-out by 11:30", "כניסה מ־14:00 · יציאה עד 11:30") },
  "capella-bangkok": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "castaway-lipe": { hours: H("Check-in from 15:00 · reception 07:00–23:00", "כניסה מ־ 15:00 · קבלה 07:00–23:00") },
  "centara-ao-nang": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־ 15:00 · קבלה 24 שעות") },
  "centara-ayutthaya": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "centara-grand-mirage": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "centara-karon-resort-phuket": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "centara-udon": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "chabad-chiang-mai": { hours: H("Sun–Thu 11:00–21:00 · Fri 10:00–14:30 · Sat 18:30–21:00", "א׳–ה׳ 11:00–21:00 · ו׳ 10:00–14:30 · שבת 18:30–21:00"), hoursVerified: true },
  "chabad-house-pai": { hours: H("Sun–Thu 10:00–21:30 · Fri 10:00–23:00 · Sat 08:30–22:00", "א׳–ה׳ 10:00–21:30 · ו׳ 10:00–23:00 · שבת 08:30–22:00") },
  "chabad-house-samui": { hours: H("Sun–Thu 11:30–22:00 · Fri 11:00–15:00 · Sat 20:30–23:00", "א׳–ה׳ 11:30–22:00 · ו׳ 11:00–15:00 · שבת 20:30–23:00"), hoursVerified: true },
  "chabad-khao-san": { hours: H("Sun–Thu 13:00–22:00 · Fri 10:00–15:00 · Sat 19:00–23:00", "א׳–ה׳ 13:00–22:00 · ו׳ 10:00–15:00 · שבת 19:00–23:00") },
  "chang-arena": { hours: H("Daily 09:30–17:00", "מדי יום 09:30–17:00"), hoursVerified: true },
  "chang-international-circuit": { hours: H("Daily 09:00–17:00", "כל יום 09:00–17:00") },
  "chao-lay-seafood": { hours: H("Daily 10:00–21:30", "כל יום 10:00–21:30") },
  "charlie-and-lek-pai": { hours: H("Mon–Sat 10:30–20:30 · closed Sun", "ב׳–שבת 10:30–20:30 · סגור ביום א׳") },
  "charn-chai-muay-thai-pai": { hours: H("Mon–Fri 08:00–10:00 & 15:00–17:00 · Sat 08:00–10:00 & 14:00–16:00 · closed Sun", "ב׳–ו׳ 08:00–10:00 & 15:00–17:00 · שבת 08:00–10:00 & 14:00–16:00 · סגור א׳") },
  "chiang-khan-morning-alms": { hours: H("Daily 05:30–06:30", "מדי יום 05:30–06:30"), hoursVerified: true },
  "chiang-khan-skywalk": { hours: H("Daily 07:00–18:00", "כל יום 07:00–18:00"), hoursVerified: true },
  "chiang-rai-clock-tower": { hours: H("Light show 19:00, 20:00, 21:00", "מופע אור 19:00, 20:00, 21:00") },
  "chic-chiangkhan-hotel": { hours: H("Check-in from 14:00 · reception 06:00–01:00", "כניסה מ־14:00 · קבלה 06:00–01:00") },
  "chillax-khaosok-hostel": { hours: H("Check-in from 14:00 · reception 07:30–20:00", "כניסה מ־14:00 · קבלה 07:30–20:00") },
  "chocolate-factory-khao-yai": { hours: H("Sun–Thu 10:30–21:00 · Fri–Sat 10:30–21:30", "א׳–ה׳ 10:30–21:00 · ו׳–שבת 10:30–21:30") },
  "chopper-sukhothai": { hours: H("Daily 10:00–23:30", "כל יום 10:00–23:30") },
  "choui-fong-tea": { hours: H("Daily 08:30–17:30", "כל יום 08:30–17:30") },
  "chow-lay-chang": { hours: H("Daily 09:00–22:00", "כל יום 09:00–22:00") },
  "cicada-market": { hours: H("Fri–Sun 16:00–23:00", "ו׳–א׳ 16:00–23:00") },
  "classic-kameo-ayutthaya": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "coco-tams": { hours: H("Daily 13:00–00:00", "כל יום 13:00–00:00") },
  "cocohut-phangan": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "columbo-craft-village": { hours: H("Wed–Mon 11:00–18:00 · closed Tue", "ד׳–ב׳ 11:00–18:00 · סגור בג׳"), hoursVerified: true },
  "common-grounds-pai": { hours: H("Check-in from 14:00 · reception 09:00–21:00", "כניסה מ־14:00 · קבלה 09:00–21:00") },
  "cosmic-restaurant-phi-phi": { hours: H("Daily 09:00–22:30", "כל יום 09:00–22:30"), hoursVerified: true },
  "crystal-dive-tao": { hours: H("Daily 09:00–17:00", "כל יום 09:00–17:00"), hoursVerified: true },
  "deck-bar-kood": { hours: H("Daily 11:00–23:00", "כל יום 11:00–23:00"), hoursVerified: true },
  "dewa-koh-chang": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־ 14:00 · קבלה 24 שעות") },
  "dheva-mantra-resort-kanchanaburi": { hours: H("Check-in from 15:00 · reception 06:00–22:00", "כניסה מ־15:00 · קבלה 06:00–22:00") },
  "diamond-muay-thai-phangan": { hours: H("Mon–Sat 08:00–10:00 & 16:00–18:00 · closed Sun", "ב׳–שבת 08:00–10:00 & 16:00–18:00 · סגור א׳"), hoursVerified: true },
  "dining-on-the-rocks": { hours: H("Daily 17:30–22:30", "כל יום 17:30–22:30"), hoursVerified: true },
  "dinso-koh-chang": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "divana-bangkok": { hours: H("Sat–Mon 10:00–23:00 · Tue–Fri 11:00–23:00", "שבת–ב׳ 10:00–23:00 · ג׳–ו׳ 11:00–23:00"), hoursVerified: true },
  "doi-tung-chiang-rai": { hours: H("Daily 08:00–17:00", "מדי יום 08:00–17:00"), hoursVerified: true },
  "efe-mediterranean-phi-phi": { hours: H("Daily 11:30–22:00", "כל יום 11:30–22:00") },
  "elephant-nature-park": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00") },
  "elephantsworld-kanchanaburi": { hours: H("Daily 09:00–12:00 & 13:00–16:00", "מדי יום 09:00–12:00 & 13:00–16:00") },
  "emerald-pool-krabi": { hours: H("Daily 08:30–16:30", "כל יום 08:30–16:30") },
  "erawan-falls": { hours: H("Daily 08:00–16:30", "כל יום 08:00–16:30") },
  "err-bangkok": { hours: H("Thu–Tue 11:00–23:00 · closed Wed", "ה׳–ג׳ 11:00–23:00 · סגור ד׳") },
  "explorar-phangan": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "felix-river-kwai": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־ 14:00 · קבלה 24 שעות") },
  "fishbowl-beach-bar": { hours: H("Daily 15:00–02:00", "כל יום 15:00–02:00"), hoursVerified: true },
  "floathouse-river-kwai": { hours: H("Check-in from 14:00 · reception 06:00–20:00", "כניסה מ־14:00 · קבלה 06:00–20:00") },
  "forra-diving-lipe": { hours: H("Daily 08:00–21:00", "כל יום 08:00–21:00"), hoursVerified: true },
  "four-seasons-samui": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־ 15:00 · קבלה 24 שעות"), hoursVerified: true },
  "g-hua-hin": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "garlic-1992-phi-phi": { hours: H("Daily 10:30–23:00", "כל יום 10:30–23:00") },
  "good-times-kanchanaburi": { hours: H("Check-in from 14:00 · reception 06:00–22:00", "כניסה מ־14:00 · קבלה 06:00–22:00") },
  "grande-centre-point-terminal-21-bangkok": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "granmonte": { hours: H("Daily 08:00–21:00", "כל יום 08:00–21:00") },
  "haadtien-beach-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "haew-suwat": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00") },
  "hallelujah-phuket": { hours: H("Sun–Thu 10:00–23:00 · Fri 09:00–18:00 · closed Sat", "א׳–ה׳ 10:00–23:00 · ו׳ 09:00–18:00 · סגור בשבת") },
  "hanuman-world-phuket": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00") },
  "hellfire-pass": { hours: H("Daily 09:00–16:00", "כל יום 09:00–16:00"), hoursVerified: true },
  "heuan-luang-prabang": { hours: H("Daily 11:00–15:00 & 17:00–22:00", "כל יום 11:00–15:00 & 17:00–22:00") },
  "hilltop-aonang": { hours: H("Daily 11:00–23:00", "כל יום 11:00–23:00") },
  "hilton-hua-hin-resort-spa": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "hilton-pattaya": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "hintok-river-camp": { hours: H("Check-in from 14:00 · reception 06:00–22:00", "כניסה מ־14:00 · קבלה 06:00–22:00") },
  "ho-chi-minh-house-np": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00") },
  "holiday-inn-vana-nava": { hours: H("Check-in from 15:00 · check-out by 12:00", "כניסה מ־15:00 · יציאה עד 12:00"), hoursVerified: true },
  "hong-island-krabi": { hours: H("Daily 08:00–16:00", "כל יום 08:00–16:00") },
  "hop-inn-buriram": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "hop-inn-udon": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "hotel-labaris-khao-yai": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "hua-hin-night-market": { hours: H("Daily 18:00–00:00", "מדי יום 18:00–00:00") },
  "huen-phen": { hours: H("Daily 08:30–16:30 & 17:00–22:00", "מדי יום 08:30–16:30 & 17:00–22:00") },
  "hummus-shoshana-samui": { hours: H("Sun–Thu 09:00–20:00 · Fri 09:00–16:00 · closed Sat", "א׳–ה׳ 09:00–20:00 · ו׳ 09:00–16:00 · סגור בשבת") },
  "hyatt-hua-hin": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "ibis-phuket-patong": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "idyllic-lipe": { hours: H("Check-in from 14:00 · reception 08:00–22:00", "כניסה מ־14:00 · קבלה 08:00–22:00") },
  "illuzion-phuket": { hours: H("Daily 21:00–04:00", "מדי יום 21:00–04:00") },
  "indochine-ubon": { hours: H("Daily 09:00–20:00", "כל יום 09:00–20:00"), hoursVerified: true },
  "intercontinental-pattaya-resort": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "israeli-house-phangan": { hours: H("Sun–Thu 11:00–22:30 · Fri 11:00–15:00 · Sat 19:30–22:30", "א׳–ה׳ 11:00–22:30 · ו׳ 11:00–15:00 · שבת 19:30–22:30") },
  "j-cafe-bangkok": { hours: H("Sun–Thu 09:00–21:00 · Fri 08:00–17:00 · Sat 19:00–22:00", "א׳–ה׳ 09:00–21:00 · ו׳ 08:00–17:00 · שבת 19:00–22:00") },
  "j-cafe-phuket": { hours: H("Sun–Thu 09:00–22:30 · Fri 10:00–14:30 · Sat 19:30–22:30", "א׳–ה׳ 09:00–22:30 · ו׳ 10:00–14:30 · שבת 19:30–22:30") },
  "jamahkiri": { hours: H("Check-in from 14:00 · reception 07:00–23:00", "כניסה מ־14:00 · קבלה 07:00–23:00") },
  "japanico-phuket": { hours: H("Sun–Thu 12:00–00:00 · Fri 12:00–15:30 · closed Sat", "א׳–ה׳ 12:00–00:00 · ו׳ 12:00–15:30 · סגור בשבת") },
  "jeps-restaurant-samet": { hours: H("Daily 07:00–22:00", "כל יום 07:00–22:00"), hoursVerified: true },
  "john-gray-sea-canoe-phuket": { hours: H("Daily 08:00–20:00", "כל יום 08:00–20:00") },
  "jw-marriott-khao-lak": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "kacha-koh-chang": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "kantary-hotel-ayutthaya": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "katathani-phuket-beach-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "kc-grande-koh-chang": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "kham-chanot": { hours: H("Daily 08:00–16:30", "כל יום 08:00–16:30") },
  "khao-soi-khun-yai": { hours: H("Mon–Sat 10:00–14:00 · closed Sun", "ב׳–שבת 10:00–14:00 · סגור ביום ראשון") },
  "khao-takiab": { hours: H("Daily 09:00–17:30", "כל יום 09:00–17:30") },
  "khao-yai-park": { hours: H("Daily 08:00–18:00", "מדי יום 08:00–18:00") },
  "khon-kaen-national-museum": { hours: H("Wed–Sun 09:00–16:00 · closed Mon–Tue", "ד׳–א׳ 09:00–16:00 · סגור ב׳–ג׳") },
  "kingkong-zipline-chiang-mai": { hours: H("Daily 08:30–17:30", "כל יום 08:30–17:30"), hoursVerified: true },
  "kirimaya-khao-yai": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "klim-hotel-buriram": { hours: H("Check-in from 14:00 · reception 07:00–22:00", "כניסה מ־14:00 · קבלה 07:00–22:00") },
  "klong-plu-waterfall": { hours: H("Daily 08:30–16:30", "כל יום 08:30–16:30") },
  "ko-mark-huahin": { hours: H("Daily 11:00–16:00 & 17:00–21:00", "כל יום 11:00–16:00 & 17:00–21:00") },
  "kodam-kitchen-aonang": { hours: H("Daily 11:00–22:30", "כל יום 11:00–22:30"), hoursVerified: true },
  "koh-kood-resort": { hours: H("Check-in from 14:00 · reception 07:00–22:00", "כניסה מ־14:00 · קבלה 07:00–22:00") },
  "koh-nang-yuan": { hours: H("Daily 10:00–15:00", "כל יום 10:00–15:00"), hoursVerified: true },
  "kokotel-khao-lak": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "kosher-place-phuket": { hours: H("Sun–Thu 12:00–21:30 · Fri 10:00–14:30 · Sat from 19:00", "א׳–ה׳ 12:00–21:30 · שישי 10:00–14:30 · שבת מ־19:00") },
  "krabi-seabass-hotel": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "la-flora-khao-lak": { hours: H("Check-in from 14:00", "כניסה מ־14:00") },
  "laithong-hotel-ubon": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "lan-pho-market": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "layana-lanta": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "le-meridien-chiang-rai": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "le-vimarn-samet": { hours: H("Check-in from 15:00 · reception 09:00–20:00", "כניסה מ־15:00 · קבלה 09:00–20:00") },
  "legendha-spa": { hours: H("Daily 10:00–22:00", "כל יום 10:00–22:00") },
  "legendha-sukhothai-resort": { hours: H("Check-in from 14:00 · reception 06:00–22:00", "כניסה מ־14:00 · קבלה 06:00–22:00") },
  "lets-sea-hua-hin": { hours: H("Daily 07:00–22:00", "כל יום 07:00–22:00") },
  "library-samui": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "litera-hostel-huahin": { hours: H("Check-in from 14:00 · reception 09:00–18:00", "כניסה מ־14:00 · קבלה 09:00–18:00") },
  "loro-loco-lanta": { hours: H("Mon–Sat 17:00–20:30 · closed Sun", "ב׳–שבת 17:00–20:30 · סגור א׳") },
  "luk-phochana-chiang-khan": { hours: H("Daily 06:00–14:00", "כל יום 06:00–14:00"), hoursVerified: true },
  "lung-lek-boat-noodles": { hours: H("Daily 08:00–16:00", "כל יום 08:00–16:00") },
  "mae-numphorn-np": { hours: H("Daily 11:00–23:00", "מדי יום 11:00–23:00"), hoursVerified: true },
  "mallika-city": { hours: H("Daily 09:00–17:00", "כל יום 09:00–17:00"), hoursVerified: true },
  "mamas-schnitzel": { hours: H("Daily 13:00–01:00", "כל יום 13:00–01:00"), hoursVerified: true },
  "mark-house-kood": { hours: H("Check-in from 14:00", "כניסה מ־14:00") },
  "maya-bar-lipe": { hours: H("Daily 18:00–02:15", "כל יום 18:00–02:15") },
  "mercy-hostel-chiang-rai": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "mexicano-samui": { hours: H("Sun–Thu 12:00–02:00 · Fri 12:00–16:00 · closed Sat", "א׳–ה׳ 12:00–02:00 · ו׳ 12:00–16:00 · סגור בשבת") },
  "midwinter-khao-yai": { hours: H("Daily 10:00–23:00", "מדי יום 10:00–23:00") },
  "milky-bay-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "monsoon-gym-koh-tao": { hours: H("Daily 08:00–20:00", "כל יום 08:00–20:00"), hoursVerified: true },
  "mu-ko-lanta-national-park": { hours: H("Daily 08:30–16:30", "כל יום 08:30–16:30") },
  "mum-aroi": { hours: H("Daily 10:30–23:00", "כל יום 10:30–23:00") },
  "naga-bar-samet": { hours: H("Daily 14:00–00:00", "כל יום 14:00–00:00"), hoursVerified: true },
  "nak-nakara-chiang-rai": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "naka-market": { hours: H("Fri–Sun 16:00–22:00", "שישי–ראשון 16:00–22:00"), hoursVerified: true },
  "nas-kitchen": { hours: H("Tue–Sat 17:00–23:00 · closed Sun–Mon", "ג׳–שבת 17:00–23:00 · סגור א׳–ב׳") },
  "niras-home-bakery": { hours: H("Daily 07:00–17:00", "מדי יום 07:00–17:00"), hoursVerified: true },
  "nong-bua-seafood": { hours: H("Daily 10:00–22:00", "כל יום 10:00–22:00"), hoursVerified: true },
  "nong-prajak-park": { hours: H("Daily 04:00–20:00", "כל יום 04:00–20:00") },
  "north-gate-jazz": { hours: H("Daily 19:00–00:00", "מדי יום 19:00–00:00"), hoursVerified: true },
  "ogen-hua-hin": { hours: H("Daily 12:00–23:00", "מדי יום 12:00–23:00"), hoursVerified: true },
  "one-chun": { hours: H("Daily 10:00–22:00 · Tue until 21:00", "כל יום 10:00–22:00 · ג׳ עד 21:00") },
  "ons-thai-issan": { hours: H("Daily 10:00–21:00", "כל יום 10:00–21:00"), hoursVerified: true },
  "our-jungle-house": { hours: H("Check-in from 14:00 · reception 07:30–20:30", "כניסה מ־14:00 · קבלה 07:30–20:30") },
  "pai-canyon": { hours: H("Daily 06:00–19:00", "כל יום 06:00–19:00") },
  "pai-hotspring-spa": { hours: H("Daily 08:00–18:00", "מדי יום 08:00–18:00"), hoursVerified: true },
  "pai-village": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות"), hoursVerified: true },
  "pai-walking-street": { hours: H("Daily 18:00–22:00", "כל יום 18:00–22:00") },
  "pajamas-koh-chang": { hours: H("Check-in from 14:00 · reception 08:00–22:00", "כניסה מ־14:00 · קבלה 08:00–22:00") },
  "pakasai-resort-krabi": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות"), hoursVerified: true },
  "panvaree-the-greenery": { hours: H("Check-in from 12:30 · reception 06:00–21:00", "כניסה מ־12:30 · קבלה 06:00–21:00") },
  "paradee-samet": { hours: H("Check-in from 15:00 · reception 09:00–20:00", "כניסה מ־15:00 · קבלה 09:00–20:00") },
  "pavilion-samui-villas-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "peppers-ubon": { hours: H("Wed–Mon 11:00–22:00 · closed Tue", "ד׳–ב׳ 11:00–22:00 · סגור בג׳"), hoursVerified: true },
  "pha-taem": { hours: H("Daily 05:00–18:00", "מדי יום 05:00–18:00"), hoursVerified: true },
  "phaeng-waterfall": { hours: H("Daily 08:30–16:30", "כל יום 08:30–16:30") },
  "phanom-rung": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "phi-phi-holiday-resort": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "phi-phi-natural-resort": { hours: H("Check-in from 14:00 · reception 06:00–22:00", "כניסה מ־14:00 · קבלה 06:00–22:00") },
  "phi-phi-the-beach-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "phi-phi-viewpoint": { hours: H("Daily 05:30–20:00", "מדי יום 05:30–20:00"), hoursVerified: true },
  "phu-wiang-dinosaur-museum": { hours: H("Tue–Sun 09:30–16:30 · closed Mon", "ג׳–א׳ 09:30–16:30 · סגור ב׳") },
  "phulay-bay": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "pimalai-lanta": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "ploy-talay-samet": { hours: H("Daily 07:00–22:00", "מדי יום 07:00–22:00") },
  "police-boat-813": { hours: H("Daily 08:30–18:00", "כל יום 08:30–18:00") },
  "pomodoro-samui": { hours: H("Sun–Thu 12:00–23:00 · Fri 12:00–16:00 · closed Sat", "א׳–ה׳ 12:00–23:00 · ו׳ 12:00–16:00 · סגור בשבת") },
  "poo-restaurant-sukhothai": { hours: H("Daily 11:00–22:00", "כל יום 11:00–22:00") },
  "pp-charlie-beach-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "pp-princess-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "prasat-muang-tam": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "pratumnak-big-buddha": { hours: H("Daily 07:00–22:00", "כל יום 07:00–22:00") },
  "puripai-villa-pai": { hours: H("Check-in from 14:00 · check-out by 12:00", "כניסה מ־14:00 · יציאה עד 12:00") },
  "rachamankha": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "railay-bay-resort": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "rambuttri-village-hotel-bangkok": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "ramkhamhaeng-museum": { hours: H("Daily 09:00–16:00", "כל יום 09:00–16:00"), hoursVerified: true },
  "raya-phuket": { hours: H("Daily 10:30–22:00", "מדי יום 10:30–22:00") },
  "rayavadee": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "reverie-siam-pai": { hours: H("Check-in from 14:00 · reception 14:00–22:00", "כניסה מ־ 14:00 · קבלה 14:00–22:00") },
  "ribs-mannn-khao-yai": { hours: H("Sun–Thu 10:30–22:00 · Fri–Sat 10:30–22:30", "א׳–ה׳ 10:30–22:00 · ו׳–שבת 10:30–22:30") },
  "riverie-chiang-rai": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־ 14:00 · קבלה 24 שעות") },
  "riverie-spa": { hours: H("Daily 11:00–21:00", "כל יום 11:00–21:00") },
  "rock-and-treehouse-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "roctopus-dive-tao": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00"), hoursVerified: true },
  "rose-of-pai": { hours: H("Check-in from 14:00 · reception 07:30–21:00", "כניסה מ־14:00 · קבלה 07:30–21:00") },
  "route-66": { hours: H("Daily 21:00–04:00", "כל יום 21:00–04:00") },
  "royal-lanta-resort-spa": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "ruen-mai-krabi": { hours: H("Daily 10:30–15:00 & 17:00–21:00", "כל יום 10:30–15:00 & 17:00–21:00"), hoursVerified: true },
  "sabay-bar-chang": { hours: H("Daily 14:00–23:00", "מדי יום 14:00–23:00"), hoursVerified: true },
  "sai-daeng-resort-koh-tao": { hours: H("Check-in 14:00–21:00 · check-out by 11:00", "כניסה 14:00–21:00 · יציאה עד 11:00") },
  "sai-kaew-beach-resort": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־ 15:00 · קבלה 24 שעות"), hoursVerified: true },
  "sai-rung-waterfall": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00") },
  "sai-yok-noi-waterfall": { hours: H("Daily 08:00–16:30", "כל יום 08:00–16:30") },
  "saii-phi-phi-island-village": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "saint-anna-nong-saeng": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00"), hoursVerified: true },
  "sairee-cottage-resort": { hours: H("Check-in from 14:00 · check-out by 11:00", "כניסה מ־14:00 · יציאה עד 11:00") },
  "sala-ayutthaya": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־ 15:00 · קבלה 24 שעות") },
  "sala-spa-ayutthaya": { hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00"), hoursVerified: true },
  "sam-phan-bok": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "sanctuary-of-truth": { hours: H("Daily 08:00–18:00 & 18:30–20:30", "כל יום 08:00–18:00 ו־18:30–20:30") },
  "sanctuary-phangan": { hours: H("Check-in from 14:00 · check-out by 11:00", "כניסה מ־14:00 · יציאה עד 11:00") },
  "santhiya-chang": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־ 15:00 · קבלה 24 שעות") },
  "sarojin-khao-lak": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־ 14:00 · קבלה 24 שעות") },
  "sea-dragon-khao-lak": { hours: H("Daily 07:00–18:00", "מדי יום 07:00–18:00") },
  "seaflower-bungalows": { hours: H("Check-in from 14:00 · reception 08:00–21:30", "כניסה מ־14:00 · קבלה 08:00–21:30") },
  "sensi-paradise-beach-resort": { hours: H("Check-in from 12:00 · reception 07:00–22:00", "כניסה מ־12:00 · קבלה 07:00–22:00") },
  "shambalooloo": { hours: H("Sun–Fri 11:00–23:00 · closed Sat", "א׳–ו׳ 11:00–23:00 · סגור בשבת"), hoursVerified: true },
  "shantaa-koh-kood": { hours: H("Check-in from 14:00 · reception 07:30–22:00", "כניסה מ־14:00 · קבלה 07:30–22:00"), hoursVerified: true },
  "shiralea-phangan": { hours: H("Check-in from 14:00 · reception 08:00–23:30", "כניסה מ־14:00 · קבלה 08:00–23:30") },
  "shish-kebab-srithanu": { hours: H("Sun–Fri 12:00–23:00 · closed Sat", "א׳–ו׳ 12:00–23:00 · סגור בשבת") },
  "siam-at-siam-pattaya": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "singha-park-chiang-rai": { hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00") },
  "sitra-samui": { hours: H("Sun–Thu 12:00–22:00 · Fri 11:30–14:00 · Sat 20:30–22:00", "א׳–ה׳ 12:00–22:00 · ו׳ 11:30–14:00 · שבת 20:30–22:00"), hoursVerified: true },
  "slinky-beach-bar-phi-phi": { hours: H("Daily 09:00–02:00", "כל יום 09:00–02:00") },
  "sp-chicken": { hours: H("Daily 10:00–17:00", "כל יום 10:00–17:00") },
  "spirit-bar-pai": { hours: H("Daily 17:00–00:00", "כל יום 17:00–00:00") },
  "stay-samed": { hours: H("Check-in 14:00–18:00 · check-out by 11:00", "כניסה 14:00–18:00 · יציאה עד 11:00") },
  "stockhome-hostel-ayutthaya": { hours: H("Check-in from 15:00 · reception 08:00–22:00", "כניסה מ־15:00 · קבלה 08:00–22:00") },
  "sukhothai-park": { hours: H("Sun–Fri 06:30–19:30 · Sat 06:30–21:00", "א׳–ו׳ 06:30–19:30 · שבת 06:30–21:00") },
  "sukhothai-treasure-resort": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "sunee-grand-ubon": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "suneta-hostel-chiangkhan": { hours: H("Check-in from 14:00 · reception 06:00–21:00", "כניסה מ־14:00 · קבלה 06:00–21:00") },
  "tamarind-market": { hours: H("Thu–Sun 17:00–23:00", "ה׳–ראשון 17:00–23:00"), hoursVerified: true },
  "tamarind-springs": { hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00"), hoursVerified: true },
  "tarna-align-resort": { hours: H("Check-in from 14:00 · reception 06:00–23:00", "כניסה מ־14:00 · קבלה 06:00–23:00") },
  "teens-of-thailand": { hours: H("Daily 12:00–01:00", "כל יום 12:00–01:00"), hoursVerified: true },
  "thailand-burma-railway-centre": { hours: H("Daily 09:00–16:00", "כל יום 09:00–16:00"), hoursVerified: true },
  "thames-valley-khao-yai": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "tharaburi-sukhothai": { hours: H("Check-in from 14:00 · reception 06:30–22:00", "כניסה מ־14:00 · קבלה 06:30–22:00") },
  "the-pannarai-hotel-udon": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "the-river-hotel-np": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "the-siam": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "the-slate": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "the-standard-hua-hin": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "theppahrak-hostel-khaolak": { hours: H("Check-in from 14:00 · reception 09:00–21:00", "כניסה מ־14:00 · קבלה 09:00–21:00") },
  "tiger-cave-temple-krabi": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "tiger-muay-thai-phuket": { hours: H("Mon–Fri 06:00–20:00 · Sat 07:00–18:00 · closed Sun", "ב׳–ו׳ 06:00–20:00 · שבת 07:00–18:00 · סגור א׳"), hoursVerified: true },
  "ting-tong": { hours: H("Daily 00:00–24:00", "כל יום 00:00–24:00") },
  "tohsang-ubon": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "tolani-koh-kood": { hours: H("Check-in from 15:00 · reception 07:00–00:00", "כניסה מ־15:00 · קבלה 07:00–00:00") },
  "ton-chong-fa-waterfall": { hours: H("Daily 08:30–16:30", "כל יום 08:30–16:30") },
  "tree-house-khao-sok": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "trisara": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "tubtim-samet": { hours: H("Check-in from 15:00 · reception 06:00–22:00", "כניסה מ־15:00 · קבלה 06:00–22:00") },
  "twin-lotus-lanta": { hours: H("Check-in from 15:00 · reception 24h", "כניסה מ־15:00 · קבלה 24 שעות") },
  "u-inchantree": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "ubolratana-dam": { hours: H("Daily 07:00–18:00", "כל יום 07:00–18:00") },
  "unni-phi-phi": { hours: H("Mon–Sat 08:00–02:00 · Sun 08:00–22:30", "ב׳–שבת 08:00–02:00 · א׳ 08:00–22:30") },
  "vana-nava": { hours: H("Daily 11:00–17:00", "כל יום 11:00–17:00") },
  "vela-dhi-udon-thani": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "vt-nam-nueng-udon": { hours: H("Daily 06:00–20:30", "כל יום 06:00–20:30") },
  "walking-street-pattaya": { hours: H("Daily 19:00–03:00", "מדי יום 19:00–03:00") },
  "warm-up-cafe": { hours: H("Daily 19:00–03:00", "כל יום 19:00–03:00") },
  "warorot-market": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "wat-chaiwatthanaram": { hours: H("Daily 08:00–18:30", "כל יום 08:00–18:30") },
  "wat-huay-pla-kang": { hours: H("Daily 07:00–21:00 · lift 07:00–18:00", "כל יום 07:00–21:00 · מעלית 07:00–18:00") },
  "wat-mahathat-ayutthaya": { hours: H("Daily 08:00–18:00", "כל יום 08:00–18:00") },
  "wat-nong-wang": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00"), hoursVerified: true },
  "wat-phanan-choeng": { hours: H("Mon–Fri 08:00–17:00 · Sat–Sun 07:00–17:30", "ב׳–ו׳ 08:00–17:00 · שבת–א׳ 07:00–17:30") },
  "wat-phra-kaew": { hours: H("Daily 08:30–16:30", "כל יום 08:30–16:30") },
  "wat-phra-that-nong-bua": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "wat-rong-khun": { hours: H("Mon–Fri 08:00–17:00 · Sat–Sun 08:00–17:30", "ב׳–ו׳ 08:00–17:00 · שבת–א׳ 08:00–17:30") },
  "wat-rong-suea-ten": { hours: H("Daily 07:00–20:00", "כל יום 07:00–20:00") },
  "wat-sirindhorn": { hours: H("Daily 06:00–21:00", "כל יום 06:00–21:00") },
  "wat-tham-sua-kanchanaburi": { hours: H("Daily 08:00–17:00", "כל יום 08:00–17:00") },
  "white-buddha-pai": { hours: H("Daily 06:00–18:00", "כל יום 06:00–18:00") },
  "whitening-sairee": { hours: H("Daily 11:15–00:00", "כל יום 11:15–00:00") },
  "why-not-bar-lanta": { hours: H("Daily 11:00–02:00", "כל יום 11:00–02:00") },
  "x-centre-mae-rim": { hours: H("Daily 09:00–18:00", "כל יום 09:00–18:00"), hoursVerified: true },
  "yang-garden-lanta": { hours: H("Tue–Sun 17:30–22:00 · closed Mon", "ג׳–א׳ 17:30–22:00 · סגור ב׳") },
  "zaatar-phuket": { hours: H("Sun–Thu 12:00–00:00 · Fri 09:00–16:00 · closed Sat", "א׳–ה׳ 12:00–00:00 · ו׳ 09:00–16:00 · סגור שבת") },
  "zeavola-phi-phi": { hours: H("Check-in from 14:00 · reception 24h", "כניסה מ־14:00 · קבלה 24 שעות") },
  "zodiac-bar-lipe": { hours: H("Daily 11:00–23:00", "מדי יום 11:00–23:00"), hoursVerified: true },
};
for (const [id, entry] of Object.entries(HOURS_V57)) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), hours: entry.hours, hoursVerified: Boolean(entry.hoursVerified) };
}
const HOURS_REMOVED_V57 = ["ao-phrao-kood", "bang-bao-beach-kood", "bottle-beach", "haad-rin-full-moon", "haad-yao-beach", "half-moon-festival", "hua-hin-beach", "jomtien-beach", "kai-bae-viewpoint", "kantiang-bay", "karma-beach-lipe", "kata-beach", "klong-chao-beach", "long-beach-lanta", "long-beach-phi-phi", "makka-tree-kood", "nang-thong-beach", "pattaya-beach-lipe", "phra-nang-cave-beach", "railay-west", "red-brick-jeep", "sai-kaew-beach", "samet-snorkel-trips", "samet-southern-tip", "silver-sand-samet", "sunrise-beach-lipe", "sunset-beach-lipe", "tanote-bay", "thong-nai-pan", "tinkerbell-koh-kood", "zen-beach", "wong-amat-beach", "mama-mazal-samui", "al-hanahar-samui"];
for (const id of HOURS_REMOVED_V57) {
  if (OVERRIDE[id]) { delete OVERRIDE[id].hours; delete OVERRIDE[id].hoursVerified; }
}
// V5.8: new-place prices/hours + Daniela-file values re-verified against
// their source pages (docs/v58-sources.md). Hotel check-in times from that
// file were NOT applied as reception hours.
const META_V58 = {
  "wat-pho-bangkok": {
    "price": {
      "en": "฿ · entry 300 THB",
      "he": "฿ · כניסה 300 ฿"
    },
    "hours": {
      "en": "Daily 08:00–19:30",
      "he": "כל יום 08:00–19:30"
    }
  },
  "mahanakhon-skywalk-bangkok": {
    "price": {
      "en": "฿฿฿ · adult 1,000–1,200 THB",
      "he": "฿฿฿ · מבוגר 1,000–1,200 ฿"
    },
    "hours": {
      "en": "Daily 10:00–19:00",
      "he": "כל יום 10:00–19:00"
    }
  },
  "baba-shuk-bangkok": {
    "price": {
      "en": "฿฿ · dishes about 180–550 THB",
      "he": "฿฿ · מנות כ־ 180–550 ฿"
    },
    "hours": {
      "en": "Daily 11:30–22:00",
      "he": "כל יום 11:30–22:00"
    }
  },
  "wat-phra-si-sanphet-ayutthaya": {
    "price": {
      "en": "฿ · entry 80 THB · combo 300 THB",
      "he": "฿ · כניסה 80 ฿ · משולב 300 ฿"
    },
    "hours": {
      "en": "Daily 08:00–18:00",
      "he": "כל יום 08:00–18:00"
    }
  },
  "wat-ratchaburana-ayutthaya": {
    "price": {
      "en": "฿ · entry 80 THB · combo 300 THB",
      "he": "฿ · כניסה 80 ฿ · משולב 300 ฿"
    },
    "hours": {
      "en": "Daily 08:00–18:00",
      "he": "כל יום 08:00–18:00"
    }
  },
  "chao-sam-phraya-museum-ayutthaya": {
    "price": {
      "en": "฿฿ · entry 200 THB",
      "he": "฿฿ · כניסה 200 ฿"
    },
    "hours": {
      "en": "Tue–Sun 09:00–16:00 · closed Mon",
      "he": "ג׳–א׳ 09:00–16:00 · סגור ב ב׳"
    }
  },
  "kanchanaburi-war-cemetery": {
    "price": {
      "en": "Free",
      "he": "חינם"
    }
  },
  "sai-yok-yai-waterfall-kanchanaburi": {
    "price": {
      "en": "฿฿ · park entry 300 THB",
      "he": "฿฿ · park כניסה 300 ฿"
    },
    "hours": {
      "en": "Daily 08:00–16:30",
      "he": "כל יום 08:00–16:30"
    }
  },
  "rajabhakti-park-hua-hin": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 08:00–18:00",
      "he": "כל יום 08:00–18:00"
    }
  },
  "hua-hin-railway-station": {
    "price": {
      "en": "Free",
      "he": "חינם"
    }
  },
  "monsoon-valley-vineyard-hua-hin": {
    "price": {
      "en": "฿฿ · entry about 200 THB · tasting from about 240 THB",
      "he": "฿฿ · כניסה כ־ 200 ฿ · טעימה מ־ כ־ 240 ฿"
    },
    "hours": {
      "en": "Daily 09:00–19:00",
      "he": "כל יום 09:00–19:00"
    }
  },
  "shilat-avenue-pattaya": {
    "hours": {
      "en": "Check-in from 15:00 · reception hours unverified",
      "he": "כניסה מ־ 15:00 · שעות קבלה לא אומתו"
    }
  },
  "tiffanys-show-pattaya": {
    "price": {
      "en": "฿฿฿ · tickets 1,200–2,800 THB",
      "he": "฿฿฿ · כרטיסים 1,200–2,800 ฿"
    },
    "hours": {
      "en": "Daily shows 18:00, 19:30, 21:00",
      "he": "כל יום מופעים 18:00, 19:30, 21:00"
    }
  },
  "pattaya-floating-market": {
    "price": {
      "en": "฿฿ · entry about 200 THB · boat extra",
      "he": "฿฿ · כניסה כ־ 200 ฿ · סירה בנפרד"
    },
    "hours": {
      "en": "Daily 09:00–19:00",
      "he": "כל יום 09:00–19:00"
    }
  },
  "basilicom-samui": {
    "hours": {
      "en": "Daily 10:00–22:00",
      "he": "כל יום 10:00–22:00"
    }
  },
  "big-buddha-samui": {
    "price": {
      "en": "Free",
      "he": "חינם"
    }
  },
  "wat-plai-laem-samui": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 06:00–18:00",
      "he": "כל יום 06:00–18:00"
    }
  },
  "na-muang-waterfall-samui": {
    "price": {
      "en": "Free · parking about 20–60 THB",
      "he": "חינם · חניה כ־ 20–60 ฿"
    }
  },
  "shipudei-babi-phangan": {
    "price": {
      "en": "฿฿ · about 200–400 THB",
      "he": "฿฿ · כ־ 200–400 ฿"
    },
    "hours": {
      "en": "Sun–Thu 12:00–23:00 · Fri 12:00–15:30",
      "he": "א׳–ה׳ 12:00–23:00 · ו׳ 12:00–15:30"
    }
  },
  "than-sadet-waterfall-phangan": {
    "price": {
      "en": "฿ · park entry 100 THB",
      "he": "฿ · park כניסה 100 ฿"
    },
    "hours": {
      "en": "Daily 08:30–16:30",
      "he": "כל יום 08:30–16:30"
    }
  },
  "mae-haad-koh-ma-phangan": {
    "price": {
      "en": "Free",
      "he": "חינם"
    }
  },
  "aow-leuk-tao": {
    "price": {
      "en": "฿ · entry about 50–100 THB",
      "he": "฿ · כניסה כ־ 50–100 ฿"
    }
  },
  "mango-bay-tao": {
    "price": {
      "en": "฿ · land entry about 100 THB",
      "he": "฿ · land כניסה כ־ 100 ฿"
    }
  },
  "freedom-beach-tao": {
    "price": {
      "en": "฿ · entry about 50 THB",
      "he": "฿ · כניסה כ־ 50 ฿"
    }
  },
  "diamond-cave-khao-sok": {
    "price": {
      "en": "฿฿฿ · day tour about 2,600 THB",
      "he": "฿฿฿ · day tour כ־ 2,600 ฿"
    }
  },
  "500-rai-floating-resort-khao-sok": {
    "price": {
      "en": "฿฿฿ · about 23,000–50,000 THB / night",
      "he": "฿฿฿ · כ־ 23,000–50,000 ฿ ללילה"
    }
  },
  "wat-phra-singh-chiang-mai": {
    "price": {
      "en": "฿ · halls about 40–50 THB",
      "he": "฿ · אולמות כ־ 40–50 ฿"
    },
    "hours": {
      "en": "Daily 08:00–17:00",
      "he": "כל יום 08:00–17:00"
    }
  },
  "wat-chedi-luang-chiang-mai": {
    "price": {
      "en": "฿ · entry 50 THB",
      "he": "฿ · כניסה 50 ฿"
    },
    "hours": {
      "en": "Daily 08:00–17:00",
      "he": "כל יום 08:00–17:00"
    }
  },
  "sunday-walking-street-chiang-mai": {
    "hours": {
      "en": "Sun 17:00–22:00",
      "he": "א׳ 17:00–22:00"
    }
  },
  "bua-tong-sticky-waterfall": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 08:00–17:00",
      "he": "כל יום 08:00–17:00"
    }
  },
  "yun-lai-viewpoint-pai": {
    "price": {
      "en": "฿ · entry 20 THB",
      "he": "฿ · כניסה 20 ฿"
    }
  },
  "mo-paeng-waterfall-pai": {
    "price": {
      "en": "฿ · entry 100 THB",
      "he": "฿ · כניסה 100 ฿"
    },
    "hours": {
      "en": "Daily 09:00–17:00",
      "he": "כל יום 09:00–17:00"
    }
  },
  "two-huts-pai": {
    "hours": {
      "en": "Daily 11:00–21:00",
      "he": "כל יום 11:00–21:00"
    }
  },
  "wat-phra-kaew-chiang-rai": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 07:00–18:00",
      "he": "כל יום 07:00–18:00"
    }
  },
  "tham-luang-cave-chiang-rai": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 08:30–16:30",
      "he": "כל יום 08:30–16:30"
    }
  },
  "wat-maha-that-chiang-khan": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 08:30–16:30",
      "he": "כל יום 08:30–16:30"
    }
  },
  "wat-tha-khok-chiang-khan": {
    "price": {
      "en": "Free",
      "he": "חינם"
    }
  },
  "tree-top-adventure-koh-chang": {
    "price": {
      "en": "฿฿฿ · 900 THB · with transfer 1,050 THB",
      "he": "฿฿฿ · 900 ฿ · עם הסעה 1,050 ฿"
    }
  },
  "klong-kloi-beach-koh-chang": {
    "price": {
      "en": "Free",
      "he": "חינם"
    }
  },
  "salak-khok-gondola-koh-chang": {
    "price": {
      "en": "฿฿ · about 200 THB / person",
      "he": "฿฿ · כ־ 200 ฿ לאדם"
    }
  },
  "ao-salad-village-koh-kood": {
    "price": {
      "en": "Free",
      "he": "חינם"
    }
  },
  "winkks-beach-club-koh-samet": {
    "price": {
      "en": "฿฿฿ · dinner for two about 1,000–2,000 THB",
      "he": "฿฿฿ · ארוחת ערב לשניים כ־ 1,000–2,000 ฿"
    },
    "hours": {
      "en": "Daily 11:00–23:00",
      "he": "כל יום 11:00–23:00"
    }
  },
  "primo-piazza-khao-yai": {
    "price": {
      "en": "฿฿ · entry about 200 THB",
      "he": "฿฿ · כניסה כ־ 200 ฿"
    },
    "hours": {
      "en": "Daily 09:00–18:00",
      "he": "כל יום 09:00–18:00"
    }
  },
  "pete-maze-khao-yai": {
    "price": {
      "en": "฿ · entry 150 THB",
      "he": "฿ · כניסה 150 ฿"
    },
    "hours": {
      "en": "Daily 09:00–18:00",
      "he": "כל יום 09:00–18:00"
    }
  },
  "wat-mahathat-sukhothai": {
    "price": {
      "en": "฿฿ · park entry about 200 THB",
      "he": "฿฿ · park כניסה כ־ 200 ฿"
    },
    "hours": {
      "en": "Daily 06:30–19:30",
      "he": "כל יום 06:30–19:30"
    }
  },
  "wat-sa-si-sukhothai": {
    "price": {
      "en": "฿฿ · park entry about 200 THB",
      "he": "฿฿ · park כניסה כ־ 200 ฿"
    },
    "hours": {
      "en": "Daily 06:30–19:30",
      "he": "כל יום 06:30–19:30"
    }
  },
  "sangkhalok-museum-sukhothai": {
    "price": {
      "en": "฿ · entry 100 THB",
      "he": "฿ · כניסה 100 ฿"
    },
    "hours": {
      "en": "Daily 08:00–17:00",
      "he": "כל יום 08:00–17:00"
    }
  },
  "phu-pha-man-national-park": {
    "price": {
      "en": "฿ · entry 100 THB",
      "he": "฿ · כניסה 100 ฿"
    },
    "hours": {
      "en": "Daily 08:30–16:30",
      "he": "כל יום 08:30–16:30"
    }
  },
  "udon-thani-city-museum": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Tue–Sun 09:00–15:30 · closed Mon",
      "he": "ג׳–א׳ 09:00–15:30 · סגור ב ב׳"
    }
  },
  "wat-phothisomphon-udon": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 08:00–16:00",
      "he": "כל יום 08:00–16:00"
    }
  },
  "kaeng-tana-national-park": {
    "price": {
      "en": "฿ · entry 100 THB",
      "he": "฿ · כניסה 100 ฿"
    },
    "hours": {
      "en": "Daily 08:00–17:00",
      "he": "כל יום 08:00–17:00"
    }
  },
  "thung-si-mueang-night-market-ubon": {
    "price": {
      "en": "฿ · dishes about 20–80 THB",
      "he": "฿ · מנות כ־ 20–80 ฿"
    },
    "hours": {
      "en": "Daily 16:30–22:30",
      "he": "כל יום 16:30–22:30"
    }
  },
  "buriram-castle": {
    "price": {
      "en": "Free",
      "he": "חינם"
    },
    "hours": {
      "en": "Daily 10:00–21:00",
      "he": "כל יום 10:00–21:00"
    }
  },
  "big-buddha-phuket": {
    "price": {
      "en": "Free entry, donations welcome",
      "he": "כניסה חינם, תרומות מתקבלות"
    },
    "hours": {
      "en": "Daily 09:00–18:00",
      "he": "כל יום 09:00–18:00"
    }
  },
  "wat-chalong-phuket": {
    "price": {
      "en": "Free, donations welcome, parking free",
      "he": "חינם, תרומות מתקבלות, חניה free"
    },
    "hours": {
      "en": "Daily 07:00–17:00",
      "he": "כל יום 07:00–17:00"
    }
  },
  "lard-yai-sunday-market-phuket": {
    "price": {
      "en": "Free entry; pay for food and purchases",
      "he": "כניסה חינם; משלמים על אוכל וקניות"
    },
    "hours": {
      "en": "Sundays only 16:00–22:00",
      "he": "Sundays only 16:00–22:00"
    }
  },
  "andamanda-phuket": {
    "price": {
      "en": "฿฿฿ · 1800 THB (122cm+), 1200 THB (91-121cm and age 60+), under 91cm free; Dec 2026 online deal was 1600/1100",
      "he": "฿฿฿ · 1800 ฿ (122cm+), 1200 ฿ (91-121cm and age 60+), under 91cm free; Dec 2026 online deal was 1600/1100"
    },
    "hours": {
      "en": "Daily 10:00–18:00",
      "he": "כל יום 10:00–18:00"
    }
  },
  "dragon-crest-krabi": {
    "price": {
      "en": "฿฿ · 200 THB foreign adult, 100 THB foreign child, cash at ranger desk",
      "he": "฿฿ · 200 ฿ foreign מבוגר, 100 ฿ foreign ילד, מזומן בעמדת הפקח"
    }
  },
  "ao-thalane-kayaking-krabi": {
    "price": {
      "en": "฿฿฿ · Half-day guided ~1000 THB adult / 900 THB child (named operator listing; others 895-1200)",
      "he": "฿฿฿ · חצי יום מודרך ~1000 ฿ מבוגר / 900 ฿ ילד (named operator listing; אחרים 895-1200)"
    }
  },
  "real-rocks-climbing-railay": {
    "price": {
      "en": "฿฿฿ · Half-day group 1500 THB adult (child 1200 reported), full-day 2600 THB; gear, water, insurance, Ao Nang transfers included per listings, lunch excluded",
      "he": "฿฿฿ · קבוצת חצי יום 1500 ฿ מבוגר (ילד 1200 reported), יום מלא 2600 ฿; ציוד, מים, ביטוח והסעות מאו נאנג כלולים לפי רישומים, ארוחת צהריים לא"
    }
  },
  "blue-view-divers-phi-phi": {
    "price": {
      "en": "฿ · 2 fun dives 2900 THB (checked 26 Dec 2026); Discover Scuba 3900, Open Water 13900; park fee extra in cash (amount reports conflict 400-600 — verify)",
      "he": "฿ · 2 צלילות 2900 ฿ (נבדק 26.12.2026); צלילת היכרות 3900, קורס מים פתוחים 13900; דמי פארק במזומן בנפרד (דיווחי הסכום חלוקים 400-600 — לאמת)"
    }
  },
  "carlitos-bar-phi-phi": {
    "price": {
      "en": "฿฿ · Cocktails about 250 THB (Oct 2026 listing)",
      "he": "฿฿ · קוקטיילים כ־ 250 ฿ (רישום אוקטובר 2026)"
    },
    "hours": {
      "en": "Daily 11:00–00:00",
      "he": "כל יום 11:00–00:00"
    }
  },
  "lanta-animal-welfare": {
    "price": {
      "en": "฿฿ · Tour/entrance 300 THB adult, 200 THB child",
      "he": "฿฿ · סיור/כניסה 300 ฿ מבוגר, 200 ฿ ילד"
    },
    "hours": {
      "en": "Mon–Sat 10:30–11:30",
      "he": "ב׳–שבת 10:30–11:30"
    }
  },
  "time-for-lime-lanta": {
    "price": {
      "en": "฿฿฿ · Solo chef 2300 THB/person, partner chefs 3600 THB total for two (2025-26 menu)",
      "he": "฿฿฿ · שף יחיד 2300 ฿/person, שפים בזוג 3600 ฿ סך הכול לשניים (2025-26 menu)"
    },
    "hours": {
      "en": "Tue–Sat 11:00–21:30",
      "he": "ג׳–שבת 11:00–21:30"
    }
  },
  "koh-rok-koh-haa-lanta": {
    "price": {
      "en": "฿฿฿ · Shared speedboat from 1796 THB + national park fee 400 THB foreign adult / 200 child in cash",
      "he": "฿฿฿ · סירת מנוע משותפת מ־ 1796 ฿ + דמי פארק לאומי 400 ฿ foreign מבוגר / 200 ילד במזומן"
    }
  },
  "khao-lak-lam-ru-national-park": {
    "price": {
      "en": "฿ · 100 THB foreign adult, 50 THB foreign child (Dec 2026 checked; older listings say 200 — verify at gate)",
      "he": "฿ · 100 ฿ foreign מבוגר, 50 ฿ foreign ילד (Dec 2026 checked; רישומים ישנים אומרים 200 — לאמת at gate)"
    }
  },
  "surin-islands-khao-lak": {
    "price": {
      "en": "฿฿฿ · Day trips from Khao Lak ~3000-5500 THB by operator; park fee 500 THB foreign adult / 250 child — check if included",
      "he": "฿฿฿ · טיולי יום מקאו לאק ~3000-5500 ฿ לפי מפעיל; דמי פארק 500 ฿ foreign מבוגר / 250 ילד — לבדוק אם כלול"
    }
  },
  "memories-beach-bar-khao-lak": {
    "price": {
      "en": "฿ · Most cocktails 150-170 THB (review-sourced, approximate)",
      "he": "฿ · רוב הקוקטיילים 150-170 ฿ (לפי ביקורות, בערך)"
    },
    "hours": {
      "en": "Daily 09:00–22:30",
      "he": "כל יום 09:00–22:30"
    }
  },
  "koh-hin-ngam-lipe": {
    "price": {
      "en": "฿฿฿ · Shared longtail 600 THB half-day / 700 inner-islands / 800 far-islands per adult + Tarutao park fee 200 THB foreign adult / 100 child",
      "he": "฿฿฿ · לונגטייל משותף 600 ฿ חצי יום / 700 איים פנימיים / 800 איים רחוקים per מבוגר + דמי פארק טארוטאו 200 ฿ foreign מבוגר / 100 ילד"
    }
  },
  "adang-sea-divers-lipe": {
    "price": {
      "en": "฿ · 1 fun dive 1600 THB, 2-dive trip 3200 THB, incl. equipment/lunch/water/insurance/guide; park fee +200 THB/day",
      "he": "฿ · 1 צלילה 1600 ฿, 2-טיול צלילה 3200 ฿, כולל ציוד/ארוחה/מים/ביטוח/מדריך; דמי פארק +200 ฿/day"
    }
  },
  "on-the-rocks-lipe": {
    "price": {
      "en": "฿฿ · About 300-500 THB/person (chicken green curry listed 300 THB, checked 16 Dec 2026)",
      "he": "฿฿ · About 300-500 ฿/person (קארי ירוק עוף רשום 300 ฿, נבדק 16.12.2026)"
    },
    "hours": {
      "en": "Daily 10:00–22:00",
      "he": "כל יום 10:00–22:00"
    }
  },
  "mustache-bangkok": {
    "price": {
      "en": "฿฿ · Tickets from 350 THB; guest-DJ nights from 500-650 THB; some events up to 2,000 THB",
      "he": "฿฿ · כרטיסים מ־ 350 ฿· guest–DJ nights from 500–650 ฿· אירועים מסוימים עד 2,000 ฿"
    }
  },
  "j-deli-bangkok": {
    "hours": {
      "en": "Sun–Thu 13:30–21:30",
      "he": "א׳–ה׳ 13:30–21:30"
    },
    "price": {
      "en": "฿ · Menu items about 140-540 THB (hummus 180, mains/sandwiches up to 540)",
      "he": "฿ · מנות כ־ 140–540 ฿ (hummus 180, mains/sandwiches up to 540)"
    }
  },
  "tawandang-buriram": {
    "hours": {
      "en": "Daily 21:00–03:00",
      "he": "כל יום 21:00–03:00"
    }
  },
  "ban-na-pa-nat-tai-dam": {
    "hours": {
      "en": "Daily 08:00–17:00",
      "he": "כל יום 08:00–17:00"
    }
  },
  "kaeng-khut-khu": {
    "hours": {
      "en": "Daily roughly 06:00–18:00",
      "he": "כל יום בערך 06:00–18:00"
    }
  },
  "wat-si-khun-mueang": {
    "hours": {
      "en": "Daily 06:00–18:00",
      "he": "כל יום 06:00–18:00"
    }
  },
  "chabad-house-chiang-mai": {
    "hours": {
      "en": "Sun–Thu 10:30–21:00 · Fri 10:00–14:30 · Sat 09:30–22:00",
      "he": "א׳–ה׳ 10:30–21:00· ו׳ 10:00–14:30· שבת 09:30–22:00"
    },
    "hoursVerified": true
  },
  "lets-sea-hua-hin": {
    "price": {
      "en": "฿฿ · Menu items mostly about 358-698 THB, range about 188-998 THB, plus 10% service and VAT",
      "he": "฿฿ · מנות בעיקר כ־ 358–698 ฿, טווח כ־ 188–998 ฿, בתוספת 10% שירות ומע״מ"
    }
  },
  "spinach-restaurant-khao-lak": {
    "hours": {
      "en": "Daily 11:30–22:00",
      "he": "כל יום 11:30–22:00"
    }
  },
  "cheow-lan-lake": {
    "hours": {
      "en": "Daily about 07:00–17:00",
      "he": "כל יום בערך 07:00–17:00"
    }
  },
  "khao-sok-park": {
    "hours": {
      "en": "Daily 08:00–16:30 (headquarters and visitor centre)",
      "he": "כל יום 08:00–16:30 (headquarters ו visitor centre)"
    }
  },
  "coco-khao-sok-restaurant": {
    "hours": {
      "en": "Daily 07:30–21:00",
      "he": "כל יום 07:30–21:00"
    }
  },
  "khao-yai-art-museum": {
    "hours": {
      "en": "Daily 09:00–17:30",
      "he": "כל יום 09:00–17:30"
    }
  },
  "bueng-kaen-nakhon": {
    "hours": {
      "en": "Daily 05:00–21:00",
      "he": "כל יום 05:00–21:00"
    }
  },
  "baan-heng-khon-kaen": {
    "hours": {
      "en": "Daily 06:00–21:00",
      "he": "כל יום 06:00–21:00"
    }
  },
  "papaya-mom-lipe": {
    "hours": {
      "en": "Sun–Wed and Sat 09:00–21:30 · Thu–Fri 09:30–22:00",
      "he": "א׳–ד׳ ו שבת 09:00–21:30· ה׳–ו׳ 09:30–22:00"
    }
  },
  "green-mango": {
    "price": {
      "en": "Free entry; local beer 100-200 THB; cocktails/mixed drinks 200-300 THB",
      "he": "כניסה חינם· בירה מקומית 100–200 ฿· קוקטיילים 200–300 ฿"
    }
  },
  "al-hanahar-samui": {
    "hours": {
      "en": "Sun–Thu 16:00–02:00 · Fri 12:00–15:00 · Sat 20:00–02:00",
      "he": "א׳–ה׳ 16:00–02:00· ו׳ 12:00–15:00· שבת 20:00–02:00"
    }
  },
  "sitra-samui": {
    "price": {
      "en": "฿฿ · Mains about 375-630 THB (schnitzel 482, shawarma 449, chicken breast 439 THB); falafel 128 THB",
      "he": "฿฿ · מנות עיקריות כ־ 375–630 ฿ (schnitzel 482, shawarma 449, chicken breast 439 ฿)· falafel 128 ฿"
    }
  },
  "shark-bay-thian-og": {
    "hours": {
      "en": "Beach Club day pass access 08:00–17:30",
      "he": "Beach Club day pass access 08:00–17:30"
    }
  },
  "barracuda-tao": {
    "price": {
      "en": "฿฿ · Mains about 270-480 THB; seafood platter 720 THB per person (min 2)",
      "he": "฿฿ · מנות עיקריות כ־ 270–480 ฿· פלטת פירות ים 720 ฿ לאדם (מינימום 2)"
    }
  },
  "hilltop-aonang": {
    "price": {
      "en": "฿฿ · About 200-680 THB / person",
      "he": "฿฿ · About 200–680 ฿ / person"
    }
  },
  "hillel-krabi": {
    "hours": {
      "en": "Sun–Thu 10:00–22:00 · Fri and holiday eves 10:00–17:00",
      "he": "א׳–ה׳ 10:00–22:00· ו׳ ו holiday eves 10:00–17:00"
    }
  },
  "shnitzel-chala-krabi": {
    "hours": {
      "en": "Sun–Thu 14:00–22:30 · Fri 11:00–17:00 · Sat 19:00–23:00",
      "he": "א׳–ה׳ 14:00–22:30· ו׳ 11:00–17:00· שבת 19:00–23:00"
    },
    "hoursVerified": true
  },
  "governor-residence-museum-np": {
    "hours": {
      "en": "Wed–Sun 09:00–17:00 · closed Mon–Tue",
      "he": "ד׳–א׳ 09:00–17:00· סגור ב ב׳–ג׳"
    }
  },
  "wat-phra-that-phanom": {
    "hours": {
      "en": "Daily 05:00–20:00",
      "he": "כל יום 05:00–20:00"
    }
  },
  "pai-circus": {
    "hours": {
      "en": "Daily 10:00–01:00",
      "he": "כל יום 10:00–01:00"
    }
  },
  "chabad-pai": {
    "hours": {
      "en": "Daily 10:00–22:30",
      "he": "כל יום 10:00–22:30"
    }
  },
  "birkat-eliyahu": {
    "hours": {
      "en": "Sun–Thu 08:00–21:30 · Fri 08:00–15:00",
      "he": "א׳–ה׳ 08:00–21:30· ו׳ 08:00–15:00"
    },
    "hoursVerified": true
  },
  "naka-market": {
    "price": {
      "en": "Free entry",
      "he": "כניסה חינם"
    }
  },
  "j-cafe-phuket": {
    "price": {
      "en": "฿฿ · About 200–400 THB / person",
      "he": "฿฿ · About 200–400 ฿ / person"
    }
  },
  "pistuk-house-phuket": {
    "price": {
      "en": "฿฿ · About 400-600 THB / person",
      "he": "฿฿ · About 400–600 ฿ / person"
    }
  },
  "si-satchanalai-park": {
    "hours": {
      "en": "Daily 08:30–17:00",
      "he": "כל יום 08:30–17:00"
    }
  },
  "ubon-national-museum": {
    "hours": {
      "en": "Wed–Sun 09:00–16:00 · closed Mon–Tue",
      "he": "ד׳–א׳ 09:00–16:00· סגור ב ב׳–ג׳"
    }
  },
  "wat-thung-si-mueang": {
    "hours": {
      "en": "Daily 06:00–18:00",
      "he": "כל יום 06:00–18:00"
    }
  },
  "koh-nang-yuan": {
    "hours": {
      "en": "Daily 10:00–15:00 · day visitors",
      "he": "כל יום 10:00–15:00 · מבקרי יום"
    },
    "hoursVerified": true
  }
};
for (const [id, entry] of Object.entries(META_V58)) {
  OVERRIDE[id] = { ...(OVERRIDE[id] || {}), ...entry };
}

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
  let rounded;
  // Traveler-friendly: nearest 0.5 under 5 (so $2.4 becomes $2.5, never
  // $2.4), otherwise whole shekels/dollars. Larger amounts stay grouped.
  if (value < 5) {
    rounded = Math.round(value * 2) / 2;
    if (value > 0 && rounded === 0) rounded = 0.5;
  } else if (value < 100) rounded = Math.round(value);
  else if (value < 1000) rounded = Math.round(value / 5) * 5;
  else rounded = Math.round(value / 10) * 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  const [whole, fraction] = text.split(".");
  const grouped = Number(whole).toLocaleString("en-US");
  return symbol + (fraction ? `${grouped}.${fraction}` : grouped);
}

// Keep converted amounts and ranges in left-to-right order inside Hebrew
// RTL text, so a range never paints as ₪24–₪8.
function isolateLtr(text) {
  return `\u2066${text}\u2069`;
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
        isolateLtr(amount(first) + (range ? `–${amount(second)}` : "") + (plus || "")),
    )
    .replace(
      /(\d[\d,]*(?:\.\d+)?)(\s*[–-]\s*(\d[\d,]*(?:\.\d+)?))?(\+)?\s*(?:THB|฿)/g,
      (_, first, range, second, plus) =>
        isolateLtr(amount(first) + (range ? `–${amount(second)}` : "") + (plus || "")),
    )
    .replace(/฿+/g, (run) => symbol.repeat(run.length))
    .replace(/\bTHB\b/g, code);
}

// Pass rates === null for the raw internal THB text (planner price parsing).
const NO_PRICE_TEXT = /^(check|בדקו)/i;

export function placePrice(place, lang, rates) {
  const own = place?.price && typeof place.price === "object" ? place.price : null;
  const hasOverridePrice = Boolean(OVERRIDE[place.id] && "price" in OVERRIDE[place.id]);
  const raw = hasOverridePrice ? pick(OVERRIDE[place.id].price, lang) : pick(own, lang);
  if (!raw || NO_PRICE_TEXT.test(raw.trim())) return "";
  return rates === null ? raw : convertPriceText(raw, lang, rates);
}

function bahtTier(text) {
  const raw = String(text || "");
  const leading = raw.match(/^(฿+)/);
  if (leading) return Math.min(leading[1].length, 3);
  const any = raw.match(/฿+/);
  if (any) return Math.min(any[0].length, 3);
  return null;
}

function amountTier(place, text) {
  const amount = Number((String(text || "").replaceAll(",", "").match(/\d+/) || [])[0]);
  if (!amount) return null;
  if (place.category === "hotels") {
    if (amount < 2000) return 1;
    if (amount < 7000) return 2;
    return 3;
  }
  if (amount < 200) return 1;
  if (amount < 600) return 2;
  return 3;
}

// Price band for list filters: 1 (cheap) / 2 (mid) / 3 (expensive).
// Only the place's own recorded price counts: an explicit OVERRIDE ฿ tier,
// its own ฿ tier, or a THB amount in that same recorded price. No known
// price means no price level (null) — never guess from hotel stars or a
// category default, so a filter chip only counts places we actually know.
export function placePriceLevel(place) {
  const override = pick(OVERRIDE[place.id]?.price, "en");
  const explicit = bahtTier(override);
  if (explicit) return explicit;
  const own = place?.price?.en || place?.price || "";
  const ownTier = bahtTier(own);
  if (ownTier) return ownTier;
  return amountTier(place, override || own);
}

export function placeHours(place, lang) {
  return pick(OVERRIDE[place.id]?.hours, lang) || "";
}

// True when this place's hours came from the venue itself (official site or
// official social page), not from the per-category approximation.
export function placeHoursVerified(place) {
  return Boolean(OVERRIDE[place.id]?.hoursVerified);
}

// Verified Chabad house info (checked 2026-12-25 against the official
// Chabad Thailand sites: jewishthailand.com and chabadthailand.co.il).
// Shabbat meal times follow sunset, so no fixed clock times are shown;
// registration is requested in advance and there is no fixed price —
// guests are asked to donate so the next traveler can come too.
// Duplicate entries (Chiang Mai, Pai) intentionally share the same info.
const SHABBAT_LINE = {
  en: "Shabbat meals every week — please register in advance so they can prepare. No fixed price; a donation keeps it going for the next traveler.",
  he: "ארוחות שבת בכל שבוע — נא להירשם מראש כדי שיוכלו להיערך. אין מחיר קבוע; תרומה מאפשרת את הארוחה הבאה.",
};
const REGISTER_URL = "https://chabadthailand.co.il/shabbat";

const CHABAD_INFO = {
  "ohr-menachem": {
    lines: {
      en: [
        "Meat restaurant, dairy cafe and kosher mini-market on site, near Khao San.",
        "Friday: service at sunset, then the Shabbat meal. Saturday: class 09:30, service 10:00.",
        SHABBAT_LINE.en,
        "Office 02-629-2770 · Restaurant 02-629-2755",
      ],
      he: [
        "מסעדה בשרית, בית קפה חלבי ומיני־מרקט כשר במקום, ליד קאו סן.",
        "שישי: תפילה בשקיעה ואחריה סעודת שבת. שבת: שיעור 09:30, תפילה 10:00.",
        SHABBAT_LINE.he,
        "משרד 02-629-2770 · מסעדה 02-629-2755",
      ],
    },
    sourceUrl: "https://www.jewishthailand.com/templates/articlecco_cdo/aid/4122600/jewish/chabad-bangkok-ohr-menachem.htm",
    registerUrl: REGISTER_URL,
  },
  "chabad-chiang-mai": {
    lines: {
      en: [
        "189/15 Chang Klan Road, near the Night Bazaar.",
        "Kosher meat restaurant; packaged food for trips can be ordered.",
        "Weekly Shabbat services and meals.",
        SHABBAT_LINE.en,
        "Phone 086-111-1770",
      ],
      he: [
        "189/15 דרך צ'אנג קלאן, ליד שוק הלילה.",
        "מסעדה כשרה בשרית; אפשר להזמין אוכל ארוז לטיולים.",
        "תפילות וסעודות שבת בכל שבוע.",
        SHABBAT_LINE.he,
        "טלפון 086-111-1770",
      ],
    },
    sourceUrl: "https://chabadthailand.co.il/houses/chiang-mai/",
    registerUrl: REGISTER_URL,
  },
  "chabad-pai": {
    lines: {
      en: [
        "Kosher meat restaurant and a shop with kosher and Israeli products.",
        SHABBAT_LINE.en,
        "Phone +66 65-719-5466",
      ],
      he: [
        "מסעדה כשרה בשרית ומכולת עם מוצרים כשרים וישראליים.",
        SHABBAT_LINE.he,
        "טלפון ‎+66 65-719-5466",
      ],
    },
    sourceUrl: "https://chabadthailand.co.il/houses/pai",
    registerUrl: "https://chabadthailand.co.il/shabbat/?id=8",
  },
  "chabad-house-phuket": {
    lines: {
      en: [
        "Meat restaurant, dairy restaurant and a large grocery with Israeli products, in Patong.",
        SHABBAT_LINE.en,
      ],
      he: [
        "מסעדה בשרית, מסעדה חלבית ומכולת גדולה עם מוצרים ישראליים, בפטונג.",
        SHABBAT_LINE.he,
      ],
    },
    sourceUrl: "https://chabadthailand.co.il/houses/phuket/",
    registerUrl: REGISTER_URL,
  },
  "chabad-house-samui": {
    lines: {
      en: [
        "Meat and dairy restaurants (including a pizzeria) and a kosher grocery. Open all year.",
        SHABBAT_LINE.en,
        "Phone 081-824-0588",
      ],
      he: [
        "מסעדות בשרית וחלבית (כולל פיצרייה) ומכולת כשרה. פתוח כל השנה.",
        SHABBAT_LINE.he,
        "טלפון 081-824-0588",
      ],
    },
    sourceUrl: "https://chabadthailand.co.il/houses/koh-samui/",
    registerUrl: REGISTER_URL,
  },
  "chabad-house-phangan": {
    lines: {
      en: [
        "Kosher meat restaurant and kosher grocery.",
        SHABBAT_LINE.en,
        "WhatsApp (Miri) +66 61-585-4786",
      ],
      he: [
        "מסעדה כשרה בשרית ומכולת כשרה.",
        SHABBAT_LINE.he,
        "וואטסאפ (מירי) ‎+66 61-585-4786",
      ],
    },
    sourceUrl: "https://chabadthailand.co.il/houses/koh-phangan",
    registerUrl: REGISTER_URL,
  },
  "j-cafe-bangkok": {
    lines: {
      en: [
        "Kosher dairy cafe with a bakery and kosher shop, 3rd floor of Mille Malle, Sukhumvit Soi 20.",
        "Shabbat takeaway available on Fridays.",
        "Phone +66 80-056-1944",
      ],
      he: [
        "בית קפה כשר חלבי עם מאפייה וחנות כשרה, קומה 3 במיל מאל, סוקומוויט סוי 20.",
        "בימי שישי אפשר לקחת אוכל לשבת.",
        "טלפון ‎+66 80-056-1944",
      ],
    },
    sourceUrl: "http://jcafekosher.com/",
    registerUrl: null,
  },
};
// The restaurant entries for the same houses share the house info.
CHABAD_INFO["chabad-khao-san"] = CHABAD_INFO["ohr-menachem"];
CHABAD_INFO["chabad-house-chiang-mai"] = CHABAD_INFO["chabad-chiang-mai"];
CHABAD_INFO["chabad-house-pai"] = CHABAD_INFO["chabad-pai"];

export function chabadInfo(place, lang) {
  const info = CHABAD_INFO[place.id];
  if (!info) return null;
  return {
    lines: info.lines[lang] || info.lines.en,
    sourceUrl: info.sourceUrl,
    registerUrl: info.registerUrl,
  };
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

const toMinutes = (hour, minute) => Number(hour) * 60 + Number(minute);

function normalizeSession(open, close) {
  let end = close;
  if (end <= open) end += 24 * 60; // overnight, incl. "–00:00"
  return { open, close: end };
}

function expandDayRange(start, end) {
  const days = new Set();
  let day = DAY_INDEX[start];
  for (let i = 0; i < 7; i += 1) {
    days.add(day);
    if (day === DAY_INDEX[end]) break;
    day = (day + 1) % 7;
  }
  return days;
}

function parseSessionsFromClause(clause) {
  const sessions = [];
  const firstRange = clause.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  const late = clause.match(/(\d{1,2}):(\d{2})\s*[–-]\s*late/);
  const from = clause.match(/(?:from|about)\s*(\d{1,2}):(\d{2})/);
  if (firstRange) {
    sessions.push(normalizeSession(toMinutes(firstRange[1], firstRange[2]), toMinutes(firstRange[3], firstRange[4])));
    let rest = clause.slice(firstRange.index + firstRange[0].length);
    const splitJoin = /^\s*(?:and|&|,|\/|ו־|ו-)\s*(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/;
    while (true) {
      const next = rest.match(splitJoin);
      if (!next) break;
      sessions.push(normalizeSession(toMinutes(next[1], next[2]), toMinutes(next[3], next[4])));
      rest = rest.slice(next[0].length);
    }
  } else if (late) {
    sessions.push(normalizeSession(toMinutes(late[1], late[2]), 2 * 60));
  } else if (/daylight/.test(clause)) {
    sessions.push({ open: 6 * 60, close: 18 * 60 + 30 });
  } else if (from) {
    sessions.push({ open: toMinutes(from[1], from[2]), close: 23 * 60 });
  }
  sessions.sort((a, b) => a.open - b.open);
  return sessions;
}

function subtractLunchBreak(sessions, clause) {
  const lunch = clause.match(/lunch(?:\s+break)?\s*(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!lunch || !sessions?.length) return sessions;
  const gapOpen = toMinutes(lunch[1], lunch[2]);
  const gapClose = toMinutes(lunch[3], lunch[4]);
  const next = [];
  for (const session of sessions) {
    if (gapClose <= session.open || gapOpen >= session.close) {
      next.push(session);
      continue;
    }
    if (gapOpen > session.open) next.push({ open: session.open, close: gapOpen });
    if (gapClose < session.close) next.push({ open: gapClose, close: session.close });
  }
  return next;
}

function parseHoursText(text) {
  const lower = String(text || "").toLowerCase();
  if (/see local|hours change|confirm before|until the pot|morning until/.test(lower)) return null;
  if (/24 hours|reception 24h|open 24/.test(lower)) return { alwaysOpen: true };
  // Hotel reception with stated hours: the chip follows reception hours,
  // not check-in time. Check-in alone says nothing about being open now.
  const reception = lower.match(/reception\s+(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})/);
  if (reception) {
    const sessions = parseSessionsFromClause(reception[1]);
    if (sessions.length) {
      return { byDay: Array.from({ length: 7 }, () => sessions), sessions, allowedDays: null, open: sessions[0].open, close: sessions[0].close };
    }
    return null;
  }
  if (/^check-in\b/.test(lower)) return null;

  let allowedDays = null;
  const range = lower.match(/\b(sun|mon|tue|wed|thu|fri|sat)\s*[–-]\s*(sun|mon|tue|wed|thu|fri|sat)\b/);
  if (range) allowedDays = expandDayRange(range[1], range[2]);
  const closed = lower.match(/closed\s+(sun|mon|tue|wed|thu|fri|sat)\b/);
  if (closed) {
    allowedDays = allowedDays || new Set([0, 1, 2, 3, 4, 5, 6]);
    allowedDays.delete(DAY_INDEX[closed[1]]);
  }

  const byDay = Array.from({ length: 7 }, () => null);
  let defaultSessions = parseSessionsFromClause(lower);
  const clauses = lower.split(/\s*·\s*/);
  let hasExplicitDays = false;
  let hasDefaultClause = false;
  for (const clause of clauses) {
    if (/lunch/.test(clause)) {
      defaultSessions = subtractLunchBreak(defaultSessions, clause);
      continue;
    }
    if (/^closed\b/.test(clause) && !/\d{1,2}:\d{2}/.test(clause)) continue;
    const sessions = parseSessionsFromClause(clause);
    if (!sessions.length) continue;
    const dayRange = clause.match(/\b(sun|mon|tue|wed|thu|fri|sat)\s*[–-]\s*(sun|mon|tue|wed|thu|fri|sat)\b/);
    const singleDay = clause.match(/\b(sun|mon|tue|wed|thu|fri|sat)\b/);
    if (dayRange) {
      hasExplicitDays = true;
      for (const day of expandDayRange(dayRange[1], dayRange[2])) byDay[day] = sessions;
    } else if (singleDay && !/^daily\b/.test(clause)) {
      hasExplicitDays = true;
      byDay[DAY_INDEX[singleDay[1]]] = sessions;
    } else {
      hasDefaultClause = true;
      if (!defaultSessions.length) defaultSessions = sessions;
    }
  }

  if (!defaultSessions.length && byDay.every((sessions) => !sessions)) return null;
  for (let day = 0; day < 7; day += 1) {
    if (byDay[day]) continue;
    if (allowedDays && !allowedDays.has(day)) {
      byDay[day] = [];
      continue;
    }
    // Hours stated only for named days (e.g. kosher Sun-Thu + Fri, a Friday
    // walking street, a market on Mon/Wed/Thu/Sat) mean the other days are
    // closed; do not fill them with the first clause's sessions.
    byDay[day] = hasExplicitDays && !hasDefaultClause ? [] : defaultSessions;
  }
  const firstOpenDay = byDay.find((sessions) => sessions?.length);
  return {
    byDay,
    sessions: firstOpenDay || defaultSessions,
    allowedDays,
    open: (firstOpenDay || defaultSessions)[0]?.open ?? null,
    close: (firstOpenDay || defaultSessions)[0]?.close ?? null,
  };
}

function formatMinutes(minutes) {
  const wrapped = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
}

// Returns null when the hours are too vague to judge, otherwise
// { state: "open" | "closing-soon" | "closed", closesAt, opensAt,
//   opensInDays, opensWeekday, thailandTime }.
export function placeOpenStatus(place, now = new Date()) {
  const text = pick(OVERRIDE[place.id]?.hours, "en");
  const parsed = parseHoursText(text);
  if (!parsed) return null;
  const thai = thailandNow(now);
  const base = { thailandTime: thai.time, closesAt: null, opensAt: null, opensInDays: null, opensWeekday: null };
  if (parsed.alwaysOpen) return { ...base, state: "open" };

  const sessionsOn = (day) => parsed.byDay?.[((day % 7) + 7) % 7] || parsed.sessions || [];
  // A session that started yesterday can still be running after midnight.
  for (const offset of [-1, 0]) {
    const sessions = sessionsOn(thai.day + offset);
    const nowAbs = thai.minutes - offset * 24 * 60;
    for (const session of sessions) {
      if (nowAbs >= session.open && nowAbs < session.close) {
        const closesAt = formatMinutes(session.close);
        return session.close - nowAbs <= 60
          ? { ...base, state: "closing-soon", closesAt }
          : { ...base, state: "open", closesAt };
      }
    }
  }
  for (let offset = 0; offset <= 7; offset += 1) {
    const sessions = sessionsOn(thai.day + offset);
    const upcoming = sessions
      .map((session) => session.open)
      .filter((open) => offset * 24 * 60 + open > thai.minutes)
      .sort((a, b) => a - b);
    if (!upcoming.length) continue;
    return {
      ...base,
      state: "closed",
      opensAt: formatMinutes(upcoming[0]),
      opensInDays: offset,
      opensWeekday: (thai.day + offset) % 7,
    };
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
