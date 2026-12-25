import { authState, isSignedIn } from "./auth.js";
import { ensureProfile, findProfile, loadProfile, publicName, searchProfiles } from "./profiles.js";
import { supabase, supabaseConfigured } from "./supabase.js";

export const friendsState = {
  loading: false,
  error: "",
  query: "",
  searching: false,
  results: [],
  friendships: [],
  people: {},
  incoming: [],
  outgoing: [],
  accepted: [],
  locations: [],
  feed: [],
  pendingCount: 0,
  inviteHandle: "",
  inviteProfile: null,
  inviteStatus: "",
  inviteBusy: false,
};

const PROFILE_FIELDS = "id, display_name, username, avatar_url, status_text, current_location, share_location";

function otherId(row, me) {
  return row.requester_id === me ? row.addressee_id : row.requester_id;
}

export function resetFriendsState() {
  friendsState.loading = false;
  friendsState.error = "";
  friendsState.query = "";
  friendsState.searching = false;
  friendsState.results = [];
  friendsState.friendships = [];
  friendsState.people = {};
  friendsState.incoming = [];
  friendsState.outgoing = [];
  friendsState.accepted = [];
  friendsState.locations = [];
  friendsState.feed = [];
  friendsState.pendingCount = 0;
}

export function acceptedFriendIds() {
  return friendsState.accepted.map((row) => row.friendId);
}

export function friendshipWith(userId) {
  const me = authState.user?.id;
  if (!me || !userId) return null;
  return (
    friendsState.friendships.find(
      (row) =>
        (row.requester_id === me && row.addressee_id === userId) ||
        (row.requester_id === userId && row.addressee_id === me),
    ) || null
  );
}

async function loadPeople(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!supabase || !unique.length) return {};
  const { data, error } = await supabase.from("profiles").select(PROFILE_FIELDS).in("id", unique);
  if (error) throw error;
  const map = { ...friendsState.people };
  for (const row of data || []) map[row.id] = row;
  friendsState.people = map;
  return map;
}

function classify(rows, me) {
  friendsState.friendships = rows;
  friendsState.incoming = rows
    .filter((row) => row.addressee_id === me && row.status === "pending")
    .map((row) => ({ ...row, friendId: row.requester_id }));
  friendsState.outgoing = rows
    .filter((row) => row.requester_id === me && row.status === "pending")
    .map((row) => ({ ...row, friendId: row.addressee_id }));
  friendsState.accepted = rows
    .filter((row) => row.status === "accepted")
    .map((row) => ({ ...row, friendId: otherId(row, me) }));
  friendsState.pendingCount = friendsState.incoming.length;
}

export async function refreshPendingCount() {
  if (!supabaseConfigured || !supabase || !isSignedIn() || !authState.user) {
    friendsState.pendingCount = 0;
    return 0;
  }
  try {
    const { count, error } = await supabase
      .from("friendships")
      .select("id", { count: "exact", head: true })
      .eq("addressee_id", authState.user.id)
      .eq("status", "pending");
    if (error) throw error;
    friendsState.pendingCount = count || 0;
  } catch {
    // Keep the last known count: a failed refresh must not hide a badge that
    // loadFriendsGraph already set correctly.
  }
  return friendsState.pendingCount;
}

export async function loadFriendsGraph() {
  friendsState.error = "";
  if (!supabaseConfigured || !supabase || !isSignedIn() || !authState.user) {
    resetFriendsState();
    return;
  }
  friendsState.loading = true;
  try {
    await ensureProfile(authState.user);
    const me = authState.user.id;
    const { data, error } = await supabase
      .from("friendships")
      .select("id, requester_id, addressee_id, status, created_at, updated_at")
      .or(`requester_id.eq.${me},addressee_id.eq.${me}`)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    const rows = Array.isArray(data) ? data : [];
    classify(rows, me);
    const ids = rows.map((row) => otherId(row, me));
    await loadPeople(ids);
    const acceptedIds = friendsState.accepted.map((row) => row.friendId);
    friendsState.locations = acceptedIds
      .map((id) => friendsState.people[id])
      .filter((person) => person?.share_location && person.current_location);
    if (acceptedIds.length) {
      const { data: reviews, error: reviewError } = await supabase
        .from("reviews")
        .select("id, place_id, user_id, author_name, rating, comment, photos, created_at")
        .in("user_id", acceptedIds)
        .order("created_at", { ascending: false })
        .limit(40);
      if (reviewError) throw reviewError;
      friendsState.feed = Array.isArray(reviews) ? reviews : [];
    } else {
      friendsState.feed = [];
    }
  } catch {
    friendsState.error = "load";
    friendsState.incoming = [];
    friendsState.pendingCount = 0;
    friendsState.outgoing = [];
    friendsState.accepted = [];
    friendsState.locations = [];
    friendsState.feed = [];
  } finally {
    friendsState.loading = false;
  }
}

export async function runFriendSearch() {
  friendsState.searching = true;
  friendsState.results = [];
  try {
    if (!isSignedIn() || !authState.user) return [];
    const results = await searchProfiles(friendsState.query, authState.user.id);
    friendsState.results = results;
    for (const row of results) friendsState.people[row.id] = row;
    return results;
  } catch {
    friendsState.results = [];
    return [];
  } finally {
    friendsState.searching = false;
  }
}

export async function sendFriendRequest(targetId) {
  if (!isSignedIn() || !authState.user || !supabase) throw new Error("signed-out");
  if (!targetId || targetId === authState.user.id) throw new Error("self");
  await ensureProfile(authState.user);
  const target = friendsState.people[targetId] || (await loadProfile(targetId));
  if (!target) throw new Error("missing");
  friendsState.people[target.id] = target;
  const existing = friendshipWith(targetId);
  if (existing?.status === "accepted") throw new Error("already");
  if (existing?.status === "pending") throw new Error("pending");
  if (existing?.status === "declined") {
    const { error } = await supabase.from("friendships").delete().eq("id", existing.id);
    if (error) throw error;
  }
  const reverse = (
    await supabase
      .from("friendships")
      .select("id, requester_id, addressee_id, status")
      .eq("requester_id", targetId)
      .eq("addressee_id", authState.user.id)
      .maybeSingle()
  ).data;
  if (reverse?.status === "pending") {
    const { error } = await supabase
      .from("friendships")
      .update({ status: "accepted", updated_at: new Date().toISOString() })
      .eq("id", reverse.id);
    if (error) throw error;
    await loadFriendsGraph();
    return "accepted";
  }
  const { error } = await supabase.from("friendships").insert({
    requester_id: authState.user.id,
    addressee_id: targetId,
    status: "pending",
  });
  if (error) throw error;
  await loadFriendsGraph();
  return "pending";
}

export async function respondToRequest(friendshipId, status) {
  if (!supabase || !isSignedIn()) throw new Error("signed-out");
  const { error } = await supabase
    .from("friendships")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", friendshipId);
  if (error) throw error;
  await loadFriendsGraph();
}

export async function removeFriendship(friendshipId) {
  if (!supabase || !isSignedIn()) throw new Error("signed-out");
  const { error } = await supabase.from("friendships").delete().eq("id", friendshipId);
  if (error) throw error;
  await loadFriendsGraph();
}

export async function resolveInvite(handle) {
  friendsState.inviteHandle = String(handle || "").trim();
  friendsState.inviteProfile = null;
  friendsState.inviteStatus = "";
  if (!friendsState.inviteHandle) {
    friendsState.inviteStatus = "missing";
    return null;
  }
  if (!supabaseConfigured || !supabase) {
    friendsState.inviteStatus = "unavailable";
    return null;
  }
  try {
    const profile = await findProfile(friendsState.inviteHandle);
    friendsState.inviteProfile = profile;
    if (!profile) {
      friendsState.inviteStatus = "missing";
      return null;
    }
    if (isSignedIn() && authState.user?.id === profile.id) {
      friendsState.inviteStatus = "self";
      return profile;
    }
    if (isSignedIn()) {
      await loadFriendsGraph();
      const existing = friendshipWith(profile.id);
      if (existing?.status === "accepted") friendsState.inviteStatus = "already";
      else if (existing?.status === "pending" && existing.requester_id === authState.user.id) friendsState.inviteStatus = "pending";
      else if (existing?.status === "pending") friendsState.inviteStatus = "incoming";
      else friendsState.inviteStatus = "ready";
    } else {
      friendsState.inviteStatus = "signin";
    }
    return profile;
  } catch {
    friendsState.inviteStatus = "missing";
    return null;
  }
}

export function inviteUrl(profile) {
  const handle = profile?.username || profile?.id || "";
  const url = new URL(window.location.origin);
  if (handle) url.searchParams.set("addFriend", handle);
  return url.toString();
}

export function friendRecommendations(reviews, minRating = 4) {
  const ids = new Set(acceptedFriendIds());
  if (!ids.size) return [];
  return (reviews || [])
    .filter((item) => ids.has(item.user_id) && Number(item.rating) >= minRating)
    .map((item) => ({
      userId: item.user_id,
      name: publicName(friendsState.people[item.user_id]) || item.author_name,
      rating: item.rating,
    }));
}
