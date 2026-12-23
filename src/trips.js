import { supabase, supabaseConfigured } from "./supabase.js";
import { authState, isSignedIn } from "./auth.js";

const LOCAL_KEY = "sabai-trips";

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
