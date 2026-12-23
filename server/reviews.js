import { randomUUID } from "node:crypto";
import { getIdentity } from "../cursor/identity.js";
import { sql } from "./db.js";

const PLACE_ID = /^[a-z0-9-]{2,64}$/;
const PHOTO_ID = /^[0-9a-f-]{36}$/;
const MAX_BODY = 800;
const MAX_PHOTOS = 4;
const MAX_PHOTO_BYTES = 450_000;
const MAX_REVIEWS = 40;
const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "private, no-store",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function stageOf(identity) {
  return identity?.verified && identity.stage === "preview" ? "preview" : "production";
}

function displayName(identity) {
  const name = String(identity?.name || "").trim();
  return name.slice(0, 80);
}

function isJpeg(bytes) {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function sameOriginWrite(request) {
  const site = request.headers.get("sec-fetch-site");
  return !site || site === "same-origin" || site === "none";
}

function decodePhoto(photo) {
  if (!photo || typeof photo !== "object") return null;
  const raw = String(photo.data || "");
  const comma = raw.indexOf(",");
  const base64 = raw.startsWith("data:") && comma >= 0 ? raw.slice(comma + 1) : raw;
  if (!base64 || base64.length > 700_000) return null;
  let bytes;
  try {
    bytes = Buffer.from(base64, "base64");
  } catch {
    return null;
  }
  if (!bytes.length || bytes.length > MAX_PHOTO_BYTES || !isJpeg(bytes)) return null;
  return bytes;
}

export async function readViewer(request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind !== "person") {
    return { signedIn: false, name: "", stage: "production" };
  }
  return {
    signedIn: true,
    name: displayName(identity),
    stage: stageOf(identity),
    sub: identity.sub,
  };
}

export async function listReviews(placeId, stage) {
  const reviews = await sql(
    `select id, author_name, rating, body, created_at
     from reviews
     where place_id = $1 and stage = $2
     order by created_at desc
     limit $3`,
    [placeId, stage, MAX_REVIEWS],
  );
  const stats = await sql(
    `select coalesce(avg(rating), 0)::float as average, count(*)::int as count
     from reviews
     where place_id = $1 and stage = $2`,
    [placeId, stage],
  );
  const photos = reviews.length
    ? await sql(
        `select p.id, p.review_id
         from review_photos p
         join reviews r on r.id = p.review_id
         where r.place_id = $1 and r.stage = $2
         order by p.created_at asc`,
        [placeId, stage],
      )
    : [];
  const photosByReview = new Map();
  for (const photo of photos) {
    const list = photosByReview.get(photo.review_id) || [];
    list.push(photo.id);
    photosByReview.set(photo.review_id, list);
  }
  return {
    average: Math.round(Number(stats[0]?.average || 0) * 10) / 10,
    count: Number(stats[0]?.count || 0),
    reviews: reviews.map((row) => ({
      id: row.id,
      name: row.author_name,
      rating: Number(row.rating),
      body: row.body,
      createdAt: new Date(row.created_at).toISOString(),
      photoIds: photosByReview.get(row.id) || [],
    })),
  };
}

export async function createReview(request) {
  if (!sameOriginWrite(request)) return json({ error: "forbidden" }, 403);
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind !== "person") {
    return json({ error: "sign_in_required" }, 401);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const placeId = String(payload?.placeId || "");
  const rating = Number(payload?.rating);
  const body = String(payload?.body || "").trim();
  const photos = Array.isArray(payload?.photos) ? payload.photos : [];
  if (!PLACE_ID.test(placeId)) return json({ error: "invalid_place" }, 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: "invalid_rating" }, 400);
  if (body.length > MAX_BODY) return json({ error: "invalid_body" }, 400);
  if (photos.length > MAX_PHOTOS) return json({ error: "too_many_photos" }, 400);

  const decoded = [];
  for (const photo of photos) {
    const bytes = decodePhoto(photo);
    if (!bytes) return json({ error: "invalid_photo" }, 400);
    decoded.push(bytes);
  }

  const recent = await sql(
    `select count(*)::int as count from reviews
     where author_sub = $1 and created_at > now() - interval '10 minutes'`,
    [identity.sub],
  );
  if (Number(recent[0]?.count || 0) >= 8) return json({ error: "rate_limited" }, 429);

  const reviewId = randomUUID();
  const name = displayName(identity) || "Traveler";
  await sql(
    `insert into reviews (id, place_id, author_sub, author_name, rating, body, stage)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [reviewId, placeId, identity.sub, name, rating, body, stageOf(identity)],
  );
  const photoIds = [];
  try {
    for (const bytes of decoded) {
      const photoId = randomUUID();
      await sql(
        `insert into review_photos (id, review_id, mime, bytes) values ($1, $2, $3, $4)`,
        [photoId, reviewId, "image/jpeg", bytes],
      );
      photoIds.push(photoId);
    }
  } catch (error) {
    await sql("delete from review_photos where review_id = $1", [reviewId]);
    await sql("delete from reviews where id = $1", [reviewId]);
    throw error;
  }

  return json({
    review: {
      id: reviewId,
      name,
      rating,
      body,
      createdAt: new Date().toISOString(),
      photoIds,
    },
  }, 201);
}

export async function readPhoto(id) {
  if (!PHOTO_ID.test(id)) return new Response("Not found", { status: 404 });
  const rows = await sql(`select mime, bytes from review_photos where id = $1`, [id]);
  const row = rows[0];
  if (!row) return new Response("Not found", { status: 404 });
  const bytes = row.bytes instanceof Uint8Array ? row.bytes : Buffer.from(row.bytes);
  return new Response(bytes, {
    status: 200,
    headers: {
      "content-type": row.mime || "image/jpeg",
      "cache-control": "private, max-age=3600",
      "x-content-type-options": "nosniff",
    },
  });
}

export function placeIdFrom(request) {
  const placeId = new URL(request.url).searchParams.get("placeId") || "";
  return PLACE_ID.test(placeId) ? placeId : "";
}

export { json, PLACE_ID };
