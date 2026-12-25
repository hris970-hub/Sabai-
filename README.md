# Sabai

Sabai is a mobile-first curated travel guide to Thailand. Open the map, pick a town, and browse hotels, restaurants, bars, clubs, diving, attractions, markets, and Chabad houses. Search places and towns, save favorites on this device, plan a trip, check seasons, convert currency, suggest a place when signed in, leave reviews, keep a profile, add friends, and switch the interface between English and Hebrew, with prices shown in dollars or shekels.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`. The dev server starts at [http://127.0.0.1:4173](http://127.0.0.1:4173). The app still opens without those values; account and review writes stay unavailable until they are set.

## Production build

```bash
npm run build
npm run preview
```

`npm run build` writes a static Vite SPA to `dist/`. Deploy that folder on Vercel with the same `VITE_SUPABASE_*` environment variables. `vercel.json` rewrites client routes to `index.html` and sets long-lived cache headers for hashed assets, photos, and fonts.

## Supabase

The frontend reads and writes `public.reviews`, `public.trips`, `public.place_suggestions`, `public.profiles`, and `public.friendships`. Review photos go to the public `review-photos` bucket, and profile pictures go to the public `avatars` bucket. Enable Google and email/password auth in the Supabase project, and add the site origin to the Auth redirect allow list. Signed-out trips stay on the device until the traveler signs in.
