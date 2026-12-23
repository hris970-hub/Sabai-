import { supabase, supabaseConfigured } from "./supabase.js";
import { authState, isSignedIn } from "./auth.js";

const LOCAL_KEY = "sabai-trips";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function loadLocalTrips() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveLocalTrips(trips) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(trips));
}

export function upsertLocalTrip(trip) {
  const trips = loadLocalTrips();
  const next = { ...trip, updated_at: new Date().toISOString() };
  const index = trips.findIndex((item) => item.id === trip.id);
  if (index >= 0) trips[index] = next;
  else trips.unshift(next);
  saveLocalTrips(trips);
  return next;
}

export async function loadRemoteTrips() {
  if (!supabaseConfigured || !isSignedIn() || !supabase) return [];
  const { data, error } = await supabase
    .from("trips")
    .select("id, user_id, title, days_json, meta_json, created_at, updated_at")
    .eq("user_id", authState.user.id)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveRemoteTrip(trip) {
  if (!supabaseConfigured || !isSignedIn() || !supabase) {
    throw new Error("signed-out");
  }
  const payload = {
    id: trip.id,
    user_id: authState.user.id,
    title: trip.title,
    days_json: trip.days,
    meta_json: trip.meta || {},
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("trips").upsert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function submitPlaceSuggestion(entry) {
  if (!supabaseConfigured || !isSignedIn() || !supabase) {
    throw new Error("signed-out");
  }
  const { error } = await supabase.from("place_suggestions").insert({
    user_id: authState.user.id,
    author_name: entry.author_name,
    place_name: entry.place_name,
    destination: entry.destination,
    category: entry.category,
    note: entry.note,
    maps_url: entry.maps_url || null,
    status: "pending",
  });
  if (error) throw error;
}

export function isTripUuid(value) {
  return UUID_RE.test(String(value || ""));
}

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function fromBase64Url(value) {
  const padded = String(value || "").replaceAll("-", "+").replaceAll("_", "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeTripPayload(trip) {
  const compact = {
    v: 1,
    t: trip.title || "",
    m: trip.meta || {},
    d: (trip.days || []).map((day) => [
      day.day,
      day.destination,
      day.placeIds || [],
      day.notes || "",
      day.transit
        ? [day.transit.from, day.transit.to, day.transit.mode, day.transit.hours, day.transit.cost]
        : 0,
      day.stayId || "",
    ]),
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeTripPayload(token) {
  try {
    const parsed = JSON.parse(fromBase64Url(token));
    if (!parsed || !Array.isArray(parsed.d)) return null;
    return {
      id: crypto.randomUUID(),
      title: parsed.t || "",
      meta: parsed.m || {},
      days: parsed.d.map((row) => {
        const transit = Array.isArray(row[4])
          ? { from: row[4][0], to: row[4][1], mode: row[4][2], hours: row[4][3], cost: row[4][4] }
          : null;
        return {
          day: row[0],
          destination: row[1],
          placeIds: Array.isArray(row[2]) ? row[2] : [],
          notes: row[3] || "",
          transit,
          stayId: row[5] || "",
        };
      }),
    };
  } catch {
    return null;
  }
}

export async function fetchSharedTrip(tripId) {
  if (!supabaseConfigured || !supabase || !isTripUuid(tripId)) return null;
  const { data, error } = await supabase.rpc("get_shared_trip", { p_trip_id: tripId });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    days: row.days_json || [],
    meta: row.meta_json || {},
  };
}

export function shareTokenForTrip(trip, { preferUuid = false } = {}) {
  if (preferUuid && isTripUuid(trip?.id)) return trip.id;
  return encodeTripPayload(trip);
}
