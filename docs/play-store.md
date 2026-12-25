# Pin & Fly — Google Play submission pack

Prepared 2026-12-25. Everything here is copy-paste ready except the steps marked
**OWNER** (Harel must do them himself in Play Console).

## How the app ships: TWA (Trusted Web Activity)

Pin & Fly is a PWA. The Play app is a thin Android wrapper (TWA) around
https://sabai-bay.vercel.app, generated with PWABuilder (pwabuilder.com) or
Bubblewrap. No separate Android codebase. Updates to the website update the
app automatically; a new Play release is only needed if the wrapper changes.

### Readiness audit (2026-12-25)

- [x] HTTPS: https://sabai-bay.vercel.app
- [x] Manifest: name/short_name "Pin & Fly", display standalone, start_url `/`,
      background #FDE569, theme #acccbf
- [x] Icons: 192 + 512 + 512-maskable PNG (generated at build time from
      `scripts/icons/*.png.b64` by `scripts/decode-icons.mjs`), plus SVG
- [x] Service worker with offline cache (`public/sw.js`)
- [x] Privacy policy page: `/privacy.html` (HE+EN) — **OWNER: fill in contact
      email** (search for `hris970@gmail.com` / `hris970@gmail.com`)
- [ ] Digital Asset Links (see below) — needs the signing fingerprint from
      Play Console, cannot be prepared in advance
- [ ] Package name decision: suggested `app.pinandfly.twa` (must be unique,
      cannot change after first upload). If a custom domain is bought later,
      the TWA still points at the domain chosen at packaging time — decide
      domain before packaging if possible, or accept sabai-bay.vercel.app.

### Digital Asset Links (after creating the app in Play Console)

1. In Play Console: Setup → App integrity → copy the SHA-256 certificate
   fingerprint of the **app signing key** (Play re-signs the app; use that
   fingerprint, not the upload key).
2. Create `public/.well-known/assetlinks.json` in this repo with:

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "app.pinandfly.twa",
    "sha256_cert_fingerprints": ["PASTE_FINGERPRINT_HERE"]
  }
}]
```

3. Publish the site, then verify https://sabai-bay.vercel.app/.well-known/assetlinks.json
   loads. Without this file the TWA shows a browser address bar.
   Do NOT publish a placeholder fingerprint — a wrong fingerprint is worse
   than none. That is why the file is not in the repo yet.

## Store listing

- **App name (26/30 chars):** `Pin & Fly — Thailand Guide`
- **Category:** Travel & Local
- **Tags:** travel guide, Thailand, trip planner, map, Hebrew
- **Contact email:** OWNER to fill
- **Privacy policy URL:** https://sabai-bay.vercel.app/privacy.html

### Short description (80 chars max)

EN (74): `Thailand guide in Hebrew: 492 places, map, trip planner, prices in shekels`

HE (63): `מדריך תאילנד בעברית: 492 מקומות, מפה, מתכנן טיול, מחירים בשקלים`

### Full description EN

Pin & Fly is a Thailand travel guide built for Israelis — in Hebrew and English.

Explore 492 hand-picked places across 29 destinations on one map: Bangkok,
the islands, the north, Isan and everywhere in between. Hotels, restaurants,
beaches, bars, diving, markets, spas and attractions — each with an honest
description, a credited photo, and a price you can understand: shekels in
Hebrew, dollars in English, converted at live rates.

• Map of Thailand with every destination and place pinned
• Trip planner: build day-by-day itineraries and share them with a link
• "Probably open now" status by Thailand time, with real opening hours
  where the venue publishes them
• Events: Full Moon and Half Moon parties, Songkran, Loy Krathong and more,
  with official dates and practical tips
• Chabad houses and Israeli food, with honest notes where kosher status is
  not certified
• Reviews, friends and favorites — see where your friends have been
• Works offline after your first visit
• No account needed to browse

Pin it. Fly there.

### Full description HE

Pin & Fly הוא מדריך טיולים לתאילנד שנבנה לישראלים — בעברית ובאנגלית.

492 מקומות נבחרים ב־29 יעדים על מפה אחת: בנגקוק, האיים, הצפון, איסאן וכל מה שביניהם. מלונות, מסעדות, חופים, ברים, צלילה, שווקים, ספא ואטרקציות — כל מקום עם תיאור כן, תמונה עם קרדיט לצלם, ומחיר שמבינים: בשקלים בעברית ובדולרים באנגלית, לפי שער עדכני.

• מפת תאילנד עם כל היעדים והמקומות מסומנים
• מתכנן טיול: בונים מסלול יום־יום ומשתפים בקישור
• סטטוס "כנראה פתוח עכשיו" לפי שעון תאילנד, עם שעות פתיחה אמיתיות איפה שהמקום מפרסם אותן
• אירועים: מסיבות פול מון והאף מון, סונגקראן, לוי קראטונג ועוד, עם תאריכים רשמיים וטיפים מעשיים
• בתי חב"ד ואוכל ישראלי, עם הערות כנות איפה שהכשרות לא מוסמכת
• ביקורות, חברים ומועדפים — לראות איפה חברים היו
• עובד גם בלי אינטרנט אחרי הביקור הראשון
• לא צריך חשבון כדי לעיין

Pin it. Fly there.

## Graphics

- App icon 512×512: `public/icon-512.png` (generated at build; also in dist)
- Feature graphic 1024×500: `play-feature.png` (base64 source:
  `scripts/icons/play-feature.png.b64`, decoded to `public/play-feature.png`
  at build; preview copy in `~/workspace/pinandfly-logo/play-feature.png`)
- Phone screenshots 1080×1920: composed marketing images in
  `~/workspace/pinandfly-logo/play-shot-1-map.png`, `play-shot-2.png`,
  `play-shot-3.png` (real relief map + real pins + headline). NOTE: these are
  composed, not raw device captures. Before final submission, replace or
  supplement with real screenshots from Harel's phone for authenticity —
  Play allows marketing-style screenshots but real UI converts better.

## Content rating questionnaire (draft answers)

- Category: Travel / reference app
- Violence, sexual content, profanity, drugs, gambling: **No** to all
  (the app lists bars/clubs as places; it does not sell alcohol or depict use)
- User-generated content: **Yes** — reviews, uploaded photos, usernames.
  Declare UGC. Moderation: in-app Report action on every review (place page
  + friends feed) with reason choices (spam / offensive / inappropriate
  photo / other); reporting hides the review for the reporter immediately
  and records the report (Supabase `reports` table, mailto fallback until
  the table exists — see below). Users can delete their own reviews.
- Location sharing: No (location used on-device only, not shared)
- Digital purchases: No
- Expected rating: Everyone / PEGI 3 equivalent, possibly Teen due to UGC

## Data safety form (draft answers, based on actual code)

- Data collected: email address + username (account, optional), user content
  (reviews, photos, trips), app activity is NOT tracked, no ads, no analytics SDK
- Location: precise location accessed on-device only when user taps "near me",
  not collected/shared — declare as not collected (verify current form wording;
  if unsure, declare collected-but-not-shared, optional, app functionality)
- Data shared with third parties: No (Supabase/Vercel are processors)
- Encrypted in transit: Yes (HTTPS)
- Users can request deletion: Yes (email; reviews self-deletable in app)
- Account creation: optional; browsing without account

## OWNER steps (Harel only)

1. Create Play Console developer account: $25 one-time, identity verification
   (government ID), personal account. play.google.com/console
2. Fill contact email in `public/privacy.html` (3 places) and publish site.
3. Decide package name + whether to buy a domain first.
4. Generate the TWA package (PWABuilder with the site URL, or Bubblewrap),
   upload the .aab to Play Console as a closed test.
5. Copy app-signing SHA-256 fingerprint into assetlinks.json (above), publish.
6. **Closed testing requirement:** personal accounts created after
   13 Nov 2023 must run a closed test with at least 12 testers opted in
   continuously for 14 days before applying for production access
   (Play Console Help, checked Dec 2026). Recruit 15+ friends/family with
   Android phones to be safe; they must stay opted in the full 14 days.
7. Fill store listing from this doc, upload icon/feature graphic/screenshots,
   complete content rating + data safety + target audience forms.
8. Apply for production access after the 14 days; review typically days.

## Risks

- 14-day closed test delays public launch by ~2-3 weeks from account creation.
- UGC policy: report + local hide implemented; create the Supabase `reports`
  table (below) so reports are stored server-side, and check them regularly.
- Target API level: new apps must target recent Android API (36 from
  31 Aug 2026 per current policy) — PWABuilder/Bubblewrap current versions
  handle this; verify at packaging time.
- TWA quality: if assetlinks is wrong/missing, app shows browser bar and may
  be rejected as low-quality web wrapper. Verify before submitting.
- Domain: packaging against sabai-bay.vercel.app locks that origin into the
  app; changing domain later means a new TWA release (possible, but plan it).


## UGC reports — one-time Supabase setup (owner, copy-paste)

The app inserts reports into a `reports` table. Until it exists, reporting
still hides the review for the reporter and falls back to opening the
reporter's email app. To store reports server-side:

1. Supabase dashboard → SQL Editor → paste and run:

```sql
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid,
  place_id text,
  reported_user_id uuid,
  reporter_id uuid,
  reason text not null check (reason in ('spam','offensive','photo','other')),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
-- Anyone (signed in or not) may file a report; nobody can read them via the
-- anon/authenticated API. The owner reads them in the Supabase dashboard.
create policy "anyone can report" on public.reports
  for insert to anon, authenticated with check (true);
```

2. Set the contact email in two places (same address): `public/privacy.html`
   (3 placeholders) and `REPORT_EMAIL` in `src/reviews.js` (mailto fallback).
3. Moderation routine: check `reports` in the Supabase Table Editor, delete
   offending rows from `reviews` (and photos from the `review-photos`
   bucket), mark the report status `done`. Aim to act within a few days —
   Play expects timely action on reported UGC.
