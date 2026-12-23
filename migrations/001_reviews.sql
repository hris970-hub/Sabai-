create table if not exists reviews (
  id text primary key,
  place_id text not null,
  author_sub text not null,
  author_name text not null,
  rating integer not null,
  body text not null,
  stage text not null default 'production',
  created_at timestamptz not null default now(),
  constraint reviews_rating_check check (rating >= 1 and rating <= 5)
);

create index if not exists reviews_place_stage_idx on reviews (place_id, stage, created_at desc);

create table if not exists review_photos (
  id text primary key,
  review_id text not null references reviews (id),
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

create index if not exists review_photos_review_idx on review_photos (review_id);
