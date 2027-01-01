// Big parties and festivals Israelis plan Thailand trips around.
//
// Dates are only listed when an official/organiser source published them
// (checked 2027-01-01, see docs/events-sources.md). Events whose next date
// is not announced carry `typical` timing text instead of a date — the app
// never invents a date. `expected: true` marks a date derived from the
// lunar calendar / organiser listing that authorities have not confirmed.

export const EVENTS = [
  {
    id: "full-moon-party",
    category: "party",
    destination: "koh-phangan",
    name: { en: "Full Moon Party", he: "מסיבת הירח המלא" },
    venue: { en: "Haad Rin Sunrise Beach, Koh Phangan", he: "חוף האד רין, קופנגן" },
    priceThb: "200 THB",
    link: "https://fullmoonpartythailand.com",
    occurrences: [
      "2026-12-31", "2027-01-22", "2027-02-22", "2027-03-22", "2027-04-21",
      "2027-05-21", "2027-06-19", "2027-07-20", "2027-08-17", "2027-09-15",
      "2027-10-16", "2027-11-13", "2027-12-13", "2027-12-31",
    ].map((start) => ({ start, end: start })),
    description: {
      en: "The famous all-night beach party, once a month under the full moon: thousands of people, fire shows, body paint and music until sunrise. New Year's Eve is the biggest edition of the year.",
      he: "מסיבת החוף המפורסמת, פעם בחודש מתחת לירח מלא: אלפי אנשים, מופעי אש, צבעי גוף ומוזיקה עד הזריחה. ערב ראש השנה האזרחי הוא המהדורה הגדולה של השנה.",
    },
    tips: {
      en: "Book a room 2-3 nights around the party — Haad Rin fills up and prices jump. Entry is 200 baht cash at the gate. Wear shoes you can lose, keep valuables at the hotel, and agree the taxi price before you ride back.",
      he: "הזמינו חדר ל־2–3 לילות סביב המסיבה — האד רין מתמלא והמחירים קופצים. כניסה 200 באט במזומן בשער. נעלו נעליים שלא חבל לאבד, השאירו חפצים יקרים במלון, וסגרו מחיר מונית לפני הנסיעה חזרה.",
    },
  },
  {
    id: "half-moon-festival",
    category: "party",
    destination: "koh-phangan",
    name: { en: "Half Moon Festival", he: "פסטיבל חצי הירח" },
    venue: { en: "Harmony Beach Club + Magic Forest, Ban Tai, Koh Phangan", he: "הרמוני ביץ׳ קלאב + יער הקסמים, באן טאי, קופנגן" },
    priceThb: "4,000–4,500 THB",
    link: "https://www.halfmoonfestival.com",
    occurrences: [
      ["2027-01-03", "2027-01-04"], ["2027-01-15", "2027-01-16"],
      ["2027-01-30", "2027-01-31"], ["2027-02-13", "2027-02-14"],
      ["2027-02-28", "2027-03-01"], ["2027-03-14", "2027-03-15"],
      ["2027-03-29", "2027-03-30"], ["2027-04-11", "2027-04-12"],
      ["2027-04-28", "2027-04-29"], ["2027-07-11", "2027-07-12"],
      ["2027-07-25", "2027-07-26"], ["2027-08-09", "2027-08-10"],
      ["2027-08-24", "2027-08-25"], ["2027-09-08", "2027-09-09"],
      ["2027-09-22", "2027-09-23"], ["2027-10-05", "2027-10-06"],
      ["2027-12-05", "2027-12-06"], ["2027-12-20", "2027-12-21"],
    ].map(([start, end]) => ({ start, end })),
    description: {
      en: "A two-day electronic festival in the Ban Tai jungle, roughly every two weeks: a beach party on day one and the main forest night on day two. More produced and less chaotic than Full Moon.",
      he: "פסטיבל אלקטרוני של יומיים בג׳ונגל של באן טאי, בערך כל שבועיים: מסיבת חוף ביום הראשון והלילה המרכזי ביער ביום השני. מופק יותר ופחות כאוטי מהירח המלא.",
    },
    tips: {
      en: "Buy tickets only from the organiser's own channels. It is 20+ with ID. Stay in Ban Tai or Thong Sala for an easy ride home, and check which venue each day uses.",
      he: "קנו כרטיסים רק מהערוצים הרשמיים של המארגנים. הכניסה מגיל 20 עם תעודה. לינה בבאן טאי או בתונג סאלה תקל על החזרה בלילה, ובדקו באיזה מתחם כל יום מתקיים.",
    },
  },
  {
    id: "jungle-experience",
    category: "party",
    destination: "koh-phangan",
    name: { en: "Jungle Experience", he: "ג׳אנגל אקספיריינס" },
    venue: { en: "Ban Tai jungle, Koh Phangan", he: "הג׳ונגל של באן טאי, קופנגן" },
    priceThb: "850–1,400 THB",
    link: "https://jungle-experience.com",
    typical: {
      en: "Usually the night before the Full Moon Party; only the next edition is announced at a time",
      he: "בדרך כלל בלילה שלפני מסיבת הירח המלא; בכל פעם מוכרזת רק המהדורה הקרובה",
    },
    occurrences: [
      { start: "2026-12-30", end: "2026-12-30" },
      { start: "2027-01-21", end: "2027-01-21" },
    ],
    description: {
      en: "Open-air jungle party with house, techno and drum & bass, fire shows and a Muay Thai ring — the classic warm-up the night before Full Moon.",
      he: "מסיבת ג׳ונגל פתוחה עם האוס, טכנו ודראם אנד בייס, מופעי אש וזירת מואי תאי — החימום הקלאסי בלילה שלפני הירח המלא.",
    },
    tips: {
      en: "Tickets sell through the official site and Megatix; gates open 22:00. Two party nights in a row is a marathon — plan a slow day after.",
      he: "הכרטיסים נמכרים באתר הרשמי וב־Megatix; השערים נפתחים ב־22:00. שני לילות מסיבה ברצף זה מרתון — תכננו יום רגוע אחרי.",
    },
  },
  {
    id: "eden-garden",
    category: "party",
    destination: "koh-phangan",
    name: { en: "Eden Garden Party", he: "מסיבת עדן גארדן" },
    venue: { en: "Haad Yuan beach, Koh Phangan (boat access)", he: "חוף האד יואן, קופנגן (הגעה בסירה)" },
    priceThb: "Free",
    link: null,
    typical: {
      en: "Weekly, usually Saturday night into Sunday sunrise",
      he: "שבועית, בדרך כלל מוצאי שבת עד זריחת ראשון",
    },
    weeklyDay: 6, // Saturday
    occurrences: [],
    description: {
      en: "A beloved weekly sunrise party on a boat-access beach: deep house, barefoot dancing and swimming at dawn. A favourite with Israelis who stay on the island longer.",
      he: "מסיבת זריחה שבועית אהובה בחוף שמגיעים אליו בסירה: דיפ האוס, ריקודים יחפים ושחייה עם שחר. חביבה על ישראלים שנשארים באי יותר זמן.",
    },
    tips: {
      en: "Longtail boats run from Haad Rin; agree the return price before you go and keep cash for the ride back. Confirm the night locally — the schedule moves in low season.",
      he: "סירות לונגטייל יוצאות מהאד רין; סגרו מחיר חזרה מראש ושמרו מזומן לנסיעה. אשרו את הלילה במקום — בלואו סיזן הלו״ז זז.",
    },
  },
  {
    id: "chinese-new-year",
    category: "festival",
    destination: "bangkok",
    name: { en: "Chinese New Year in Yaowarat", he: "ראש השנה הסיני ביאוואראט" },
    venue: { en: "Yaowarat Road, Chinatown, Bangkok", he: "רחוב יאוואראט, צ׳יינה טאון, בנגקוק" },
    priceThb: "Free",
    link: "https://www.tatnews.org",
    occurrences: [{ start: "2027-02-06", end: "2027-02-06" }],
    description: {
      en: "Bangkok's Chinatown turns red: lanterns, lion dances and street food along Yaowarat Road for the lunar new year. The city's own street programme is announced a few weeks before.",
      he: "צ׳יינה טאון של בנגקוק נצבעת אדום: פנסים, ריקודי אריה ואוכל רחוב לאורך רחוב יאוואראט לראש השנה הירחי. תוכנית הרחוב של העיר מתפרסמת כמה שבועות לפני.",
    },
    tips: {
      en: "Come hungry and early; Yaowarat gets packed by evening. MRT Wat Mangkon is the easiest way in and out. Wear red for luck.",
      he: "בואו רעבים ומוקדם; יאוואראט מתמלא בערב. תחנת MRT ואט מנגקון היא הדרך הקלה פנימה והחוצה. ללבוש אדום למזל.",
    },
  },
  {
    id: "songkran",
    category: "festival",
    destination: "chiang-mai",
    name: { en: "Songkran — Thai New Year", he: "סונגקראן — ראש השנה התאילנדי" },
    venue: { en: "Nationwide; biggest in Chiang Mai, Bangkok and Pattaya", he: "בכל המדינה; הכי גדול בצ׳יאנג מאי, בנגקוק ופטאיה" },
    priceThb: "Free",
    link: "https://www.tatnews.org",
    occurrences: [
      { start: "2027-04-13", end: "2027-04-15" },
      { start: "2028-04-13", end: "2028-04-15" },
    ],
    description: {
      en: "Thailand's new year and the world's biggest water fight: three official holidays of water blessings, temple visits and street battles with buckets and water guns.",
      he: "ראש השנה של תאילנד ומלחמת המים הגדולה בעולם: שלושה ימי חג רשמיים של ברכות מים, ביקורים במקדשים וקרבות רחוב עם דליים ורובי מים.",
    },
    tips: {
      en: "Book flights and hotels months ahead — the whole country travels. Waterproof pouch for phone and passport, no white shirt, and expect to get wet everywhere. Chiang Mai's moat is the classic spot.",
      he: "הזמינו טיסות ומלונות חודשים מראש — כל המדינה נוסעת. נרתיק אטום למים לטלפון ולדרכון, בלי חולצה לבנה, וצפו להירטב בכל מקום. החפיר של צ׳יאנג מאי הוא המקום הקלאסי.",
    },
  },
  {
    id: "siam-songkran",
    category: "party",
    destination: "bangkok",
    name: { en: "SIAM Songkran Music Festival", he: "פסטיבל סיאם סונגקראן" },
    venue: { en: "Bravo BKK, Bangkok", he: "Bravo BKK, בנגקוק" },
    priceThb: "",
    link: null,
    occurrences: [{ start: "2027-04-10", end: "2027-04-13" }],
    description: {
      en: "Four days of EDM and water cannons in Bangkok over Songkran — the big-city alternative to street water fights.",
      he: "ארבעה ימים של EDM ותותחי מים בבנגקוק בסונגקראן — החלופה העירונית הגדולה למלחמות המים ברחוב.",
    },
    tips: {
      en: "Buy passes from the organiser only and bring a dry bag. Bangkok hotels near the venue sell out for Songkran week.",
      he: "קנו כרטיסים רק מהמארגנים והביאו תיק יבש. המלונות ליד המתחם בבנגקוק מתמלאים בשבוע סונגקראן.",
    },
  },
  {
    id: "s2o-songkran",
    category: "party",
    destination: "bangkok",
    name: { en: "S2O Songkran Music Festival", he: "פסטיבל S2O סונגקראן" },
    venue: { en: "S2O Land, Bangkok", he: "S2O Land, בנגקוק" },
    priceThb: "",
    link: "https://www.s2ofestival.com",
    typical: {
      en: "Mid-April over Songkran; 2027 dates not announced yet",
      he: "באמצע אפריל בסונגקראן; תאריכי 2027 עוד לא הוכרזו",
    },
    occurrences: [],
    description: {
      en: "The original Songkran EDM water festival: international DJs and 360-degree water effects. The 2026 edition ran 11–13 April.",
      he: "פסטיבל המים האלקטרוני המקורי של סונגקראן: דיג׳יים בינלאומיים ואפקטי מים מכל כיוון. מהדורת 2026 הייתה ב־11–13 באפריל.",
    },
    tips: {
      en: "Dates usually drop a few months before April. Do not buy tickets from unofficial sellers — check the official site first.",
      he: "התאריכים בדרך כלל מתפרסמים כמה חודשים לפני אפריל. אל תקנו כרטיסים ממוכרים לא רשמיים — בדקו קודם באתר הרשמי.",
    },
  },
  {
    id: "phuket-vegetarian",
    category: "festival",
    destination: "phuket",
    name: { en: "Phuket Vegetarian Festival", he: "פסטיבל הצמחונות בפוקט" },
    venue: { en: "Shrines of Phuket Town", he: "המקדשים של פוקט טאון" },
    priceThb: "Free",
    link: "https://www.tatnews.org",
    expected: true,
    occurrences: [{ start: "2027-09-30", end: "2027-10-08" }],
    description: {
      en: "Nine days of Taoist ritual: street processions, firecrackers, spirit mediums and incredible vegetarian street food around Phuket Town's shrines. Dates follow the Chinese lunar calendar; shrine timetables come closer to the festival.",
      he: "תשעה ימים של טקסים טאואיסטיים: תהלוכות רחוב, נפצים, מדיומים ואוכל רחוב צמחוני מדהים סביב מקדשי פוקט טאון. התאריכים לפי הלוח הירחי הסיני; לוחות המקדשים מתפרסמים קרוב לפסטיבל.",
    },
    tips: {
      en: "Wear white like the devotees, bring earplugs for the firecrackers, and watch respectfully from the pavement. The biggest processions are in the final days.",
      he: "ללבוש לבן כמו המאמינים, להביא אטמי אוזניים לנפצים, ולצפות בכבוד מהמדרכה. התהלוכות הגדולות בימים האחרונים.",
    },
  },
  {
    id: "loy-krathong",
    category: "festival",
    destination: "bangkok",
    name: { en: "Loy Krathong", he: "לוי קראטונג" },
    venue: { en: "Nationwide — rivers, canals and lakes", he: "בכל המדינה — נהרות, תעלות ואגמים" },
    priceThb: "Free",
    link: "https://www.tatnews.org",
    expected: true,
    occurrences: [{ start: "2027-11-13", end: "2027-11-13" }],
    description: {
      en: "On the full-moon night, Thailand floats candle-lit krathongs on the water to thank the river goddess and make a wish. Sukhothai, Bangkok and Chiang Mai are the classic spots. Sources differ on 13 vs 14 November 2027 — check closer to the date.",
      he: "בליל הירח המלא תאילנד משיטה קראטונגים עם נרות על המים כדי להודות לאלת הנהר ולבקש משאלה. סוכותאי, בנגקוק וצ׳יאנג מאי הם המקומות הקלאסיים. המקורות חלוקים בין 13 ל־14 בנובמבר 2027 — בדקו קרוב לתאריך.",
    },
    tips: {
      en: "Buy a krathong from a riverside vendor, light the candle, make a wish and float it gently. Choose a banana-leaf krathong, not foam.",
      he: "קנו קראטונג מדוכן על הנהר, הדליקו את הנר, בקשו משאלה והשיטו בעדינות. בחרו קראטונג מעלי בננה, לא מקלקר.",
    },
  },
  {
    id: "yi-peng",
    category: "festival",
    destination: "chiang-mai",
    name: { en: "Yi Peng Lantern Festival", he: "פסטיבל הפנסים יי פנג" },
    venue: { en: "Chiang Mai Old City and Mae On", he: "העיר העתיקה צ׳יאנג מאי ומה און" },
    priceThb: "Free",
    link: "https://www.tatnews.org",
    expected: true,
    occurrences: [{ start: "2027-11-13", end: "2027-11-14" }],
    description: {
      en: "Chiang Mai's lantern festival on the same full moon as Loy Krathong: candlelit temples, hanging lanterns and ticketed mass sky-lantern releases outside town. The city programme is confirmed in autumn.",
      he: "פסטיבל הפנסים של צ׳יאנג מאי באותו ירח מלא כמו לוי קראטונג: מקדשים מוארים בנרות, פנסים תלויים ושחרורי פנסי שמיים המוניים בכרטיס מחוץ לעיר. תוכנית העיר מתאשרת בסתיו.",
    },
    tips: {
      en: "Book Chiang Mai early — it is the city's busiest weekend. Sky lanterns cannot be released in town or near the airport; the mass releases are ticketed events outside the city.",
      he: "הזמינו את צ׳יאנג מאי מוקדם — זה סוף השבוע העמוס של העיר. אסור לשחרר פנסי שמיים בעיר או ליד שדה התעופה; השחרורים ההמוניים הם אירועים בכרטיס מחוץ לעיר.",
    },
  },
  {
    id: "wonderfruit",
    category: "festival",
    destination: "pattaya",
    name: { en: "Wonderfruit", he: "וונדרפרוט" },
    venue: { en: "The Fields at Siam Country Club, near Pattaya", he: "The Fields, סיאם קאנטרי קלאב, ליד פטאיה" },
    priceThb: "",
    link: "https://wonderfruit.co",
    occurrences: [{ start: "2027-12-02", end: "2027-12-06" }],
    description: {
      en: "Five days of music, art, wellness and shared feasts in the fields near Pattaya — Thailand's answer to Burning Man, with camping under the stars.",
      he: "חמישה ימים של מוזיקה, אמנות, וולנס וסעודות משותפות בשדות ליד פטאיה — התשובה של תאילנד לברנינג מן, עם קמפינג מתחת לכוכבים.",
    },
    tips: {
      en: "Passes sell through the official site and early tiers go fast. Plan transport from Bangkok or Pattaya and book accommodation before the lineup drops.",
      he: "הכרטיסים נמכרים באתר הרשמי והמדרגות המוקדמות נחטפות. תכננו הגעה מבנגקוק או פטאיה והזמינו לינה לפני פרסום הליינאפ.",
    },
  },
];

// --- Pure date logic (testable in node) ---

const DAY_MS = 24 * 60 * 60 * 1000;

export function parseDay(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function toIsoDay(utcMs) {
  return new Date(utcMs).toISOString().slice(0, 10);
}

// Today in Asia/Bangkok as an ISO day string.
export function bangkokToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return parts; // en-CA gives YYYY-MM-DD
}

export function daysUntil(isoDay, todayIso) {
  return Math.round((parseDay(isoDay) - parseDay(todayIso)) / DAY_MS);
}

// Next occurrence that has not ended yet (an event running today counts).
// Weekly events (Eden Garden) roll to the next matching weekday.
// Returns { start, end } or null when nothing is announced.
export function nextOccurrence(event, todayIso) {
  const today = parseDay(todayIso);
  const upcoming = (event.occurrences || [])
    .filter((occ) => parseDay(occ.end || occ.start) >= today)
    .sort((a, b) => parseDay(a.start) - parseDay(b.start));
  if (upcoming.length) return upcoming[0];
  if (typeof event.weeklyDay === "number") {
    const dow = new Date(today).getUTCDay();
    const delta = (event.weeklyDay - dow + 7) % 7;
    const start = toIsoDay(today + delta * DAY_MS);
    return { start, end: start, weekly: true };
  }
  return null;
}

// Events with their next occurrence, soonest first. Unannounced events
// (no date) sort last, keeping their listed order.
export function upcomingEvents(todayIso, category = "all") {
  return EVENTS.filter((event) => category === "all" || event.category === category)
    .map((event, index) => ({ event, index, next: nextOccurrence(event, todayIso) }))
    .sort((a, b) => {
      if (a.next && b.next) return parseDay(a.next.start) - parseDay(b.next.start) || a.index - b.index;
      if (a.next) return -1;
      if (b.next) return 1;
      return a.index - b.index;
    });
}

export function nextEventForDestination(destinationId, todayIso) {
  return upcomingEvents(todayIso).find((row) => row.event.destination === destinationId && row.next) || null;
}
