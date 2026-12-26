# Owner dashboard (admin)

Inside the app, the menu shows a "Owner dashboard" / "לוח בעלים" tile
**only** when the signed-in email is `hris970@gmail.com`
(`src/admin.js`, `isOwner()`). Regular users never see the tile or the sheet.

The client-side gate only hides the UI. The real protection is Supabase
Row Level Security: without the policies below, the dashboard can only read
what any user can read (profiles, reviews) and shows "—" plus a notice for
the rest. Nothing crashes before the SQL is run.

## One-time SQL (run in Supabase → SQL Editor)

```sql
-- 1) Anonymous place-view counting: place + time only, no user identity.
create table if not exists public.place_views (
  id bigint generated always as identity primary key,
  place_id text not null,
  created_at timestamptz not null default now()
);
alter table public.place_views enable row level security;

drop policy if exists "anyone can count a view" on public.place_views;
create policy "anyone can count a view"
  on public.place_views for insert
  to anon, authenticated
  with check (true);

drop policy if exists "owner reads place views" on public.place_views;
create policy "owner reads place views"
  on public.place_views for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'hris970@gmail.com');

-- 2) Owner read access for the dashboard counts.
-- (Additive policies: existing user policies stay untouched.)
drop policy if exists "owner reads trips" on public.trips;
create policy "owner reads trips"
  on public.trips for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'hris970@gmail.com');

drop policy if exists "owner reads friendships" on public.friendships;
create policy "owner reads friendships"
  on public.friendships for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'hris970@gmail.com');

drop policy if exists "owner reads suggestions" on public.place_suggestions;
create policy "owner reads suggestions"
  on public.place_suggestions for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'hris970@gmail.com');

-- 3) Reports table (skip the create if it already exists from the
--    Google Play preparation in docs/play-store.md).
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid,
  place_id text,
  reported_user_id uuid,
  reporter_id uuid,
  reason text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;

drop policy if exists "anyone can report" on public.reports;
create policy "anyone can report"
  on public.reports for insert
  to anon, authenticated
  with check (true);

drop policy if exists "owner reads reports" on public.reports;
create policy "owner reads reports"
  on public.reports for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'hris970@gmail.com');
```

Notes:

- If a `reports` table already exists with different columns, only run the
  two `reports` policies (and adjust column names if needed).
- Place views are counted once per place per browser session, with no user
  ID stored. Disclosed in `public/privacy.html` section 5 (HE+EN).
- The dashboard reads at most the last 5,000 view rows (30 days) and
  aggregates in the browser; fine at current scale.

## Vercel Web Analytics

`index.html` loads `/_vercel/insights/script.js`. It only starts collecting
after Web Analytics is enabled for the project in the Vercel dashboard
(project "sabai" → Analytics → Enable). Until then the script 404s silently
and the app is unaffected. Cookieless; disclosed in the privacy policy.
