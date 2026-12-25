import { authState, displayName, isSignedIn } from "./auth.js";
import { supabase, supabaseConfigured } from "./supabase.js";

const AVATAR_EDGE = 512;
const AVATAR_QUALITY = 0.82;
const USERNAME_RE = /^[a-z0-9_]{3,24}$/;

export const profileState = {
  loading: false,
  saving: false,
  error: "",
  note: "",
  profile: null,
  reviewCount: 0,
  friendCount: 0,
  draft: emptyDraft(),
  previewUrl: "",
  pendingBlob: null,
};

function emptyDraft() {
  return {
    username: "",
    status_text: "",
    share_location: false,
    current_location: "",
    avatar_url: "",
  };
}

export function normalizeUsername(value) {
  return String(value || "")
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 24);
}

export function isValidUsername(value) {
  return USERNAME_RE.test(normalizeUsername(value));
}

// The one public identity: @username everywhere. The legacy display_name
// column is kept untouched in the DB and only used as a fallback for old
// profiles that somehow have no username.
export function publicName(profile) {
  if (profile?.username) return `@${profile.username}`;
  return profile?.display_name || "";
}

export function suggestUsername(user = authState.user) {
  const named = displayName(user);
  const emailLocal = String(user?.email || "").split("@")[0] || "";
  const fromName = normalizeUsername(named.replace(/\s+/g, "_"));
  if (fromName.length >= 3) return fromName;
  const fromEmail = normalizeUsername(emailLocal.replace(/[.]/g, "_"));
  if (fromEmail.length >= 3) return fromEmail;
  const suffix = String(user?.id || "guest").replace(/-/g, "").slice(0, 6);
  return `traveler_${suffix}`;
}

function googleAvatar(user = authState.user) {
  const meta = user?.user_metadata || {};
  return String(meta.avatar_url || meta.picture || "").trim();
}

function applyDraft(profile) {
  profileState.draft = {
    username: profile?.username || "",
    status_text: profile?.status_text || "",
    share_location: Boolean(profile?.share_location),
    current_location: profile?.current_location || "",
    avatar_url: profile?.avatar_url || "",
  };
}

export function resetProfileState() {
  if (profileState.previewUrl) URL.revokeObjectURL(profileState.previewUrl);
  profileState.loading = false;
  profileState.saving = false;
  profileState.error = "";
  profileState.note = "";
  profileState.profile = null;
  profileState.reviewCount = 0;
  profileState.friendCount = 0;
  profileState.draft = emptyDraft();
  profileState.previewUrl = "";
  profileState.pendingBlob = null;
}

async function usernameTaken(username, exceptId) {
  if (!supabase || !username) return false;
  const { data, error } = await supabase.from("profiles").select("id").eq("username", username).maybeSingle();
  if (error) throw error;
  return Boolean(data?.id && data.id !== exceptId);
}

async function uniqueUsername(base, exceptId) {
  const root = normalizeUsername(base) || suggestUsername();
  for (let i = 0; i < 40; i += 1) {
    const candidate = i === 0 ? root.slice(0, 24) : `${root.slice(0, 20)}${i + 1}`;
    if (!(await usernameTaken(candidate, exceptId))) return candidate;
  }
  return `${root.slice(0, 16)}${Date.now().toString(36).slice(-6)}`;
}

export async function loadProfile(userId) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, username, avatar_url, status_text, current_location, share_location, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

export async function findProfile(handle) {
  if (!supabase) return null;
  const raw = String(handle || "").trim();
  if (!raw) return null;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw);
  if (uuid) return loadProfile(raw);
  const username = normalizeUsername(raw);
  if (!username) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, username, avatar_url, status_text, current_location, share_location, created_at, updated_at")
    .eq("username", username)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

export async function searchProfiles(query, exceptId) {
  if (!supabase) return [];
  const cleaned = String(query || "")
    .trim()
    .replace(/^@+/, "")
    .replace(/[%_,.()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length < 2) return [];
  const pattern = `%${cleaned}%`;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, username, avatar_url, status_text, current_location, share_location")
    .ilike("username", pattern)
    .limit(12);
  if (error) throw error;
  return (data || []).filter((row) => row.id !== exceptId);
}

async function countOwnReviews(userId) {
  if (!supabase || !userId) return 0;
  const { count, error } = await supabase.from("reviews").select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (error) return 0;
  return count || 0;
}

export async function ensureProfile(user = authState.user) {
  if (!supabaseConfigured || !supabase || !user?.id) return null;
  const existing = await loadProfile(user.id);
  if (existing) {
    profileState.profile = existing;
    if (!profileState.draft.username) applyDraft(existing);
    return existing;
  }
  const username = await uniqueUsername(suggestUsername(user), user.id);
  const payload = {
    id: user.id,
    // Legacy column kept populated with the username; not user-editable.
    display_name: username,
    username,
    avatar_url: googleAvatar(user) || null,
    status_text: null,
    current_location: null,
    share_location: false,
  };
  const { data, error } = await supabase.from("profiles").insert(payload).select().single();
  if (error) {
    const raced = await loadProfile(user.id);
    if (raced) {
      profileState.profile = raced;
      applyDraft(raced);
      return raced;
    }
    throw error;
  }
  profileState.profile = data;
  applyDraft(data);
  return data;
}

export async function hydrateOwnProfile() {
  profileState.error = "";
  profileState.note = "";
  if (!isSignedIn() || !authState.user) {
    resetProfileState();
    return null;
  }
  profileState.loading = true;
  try {
    const profile = await ensureProfile(authState.user);
    profileState.profile = profile;
    applyDraft(profile);
    profileState.reviewCount = await countOwnReviews(authState.user.id);
    return profile;
  } catch {
    profileState.error = "load";
    return null;
  } finally {
    profileState.loading = false;
  }
}

async function compressAvatar(file) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = Math.max(0, Math.round((bitmap.width - side) / 2));
  const sy = Math.max(0, Math.round((bitmap.height - side) / 2));
  const edge = Math.max(1, Math.min(AVATAR_EDGE, side));
  const canvas = document.createElement("canvas");
  canvas.width = edge;
  canvas.height = edge;
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, sx, sy, side, side, 0, 0, edge, edge);
  bitmap.close();
  const webp = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", AVATAR_QUALITY));
  if (webp && webp.size > 0 && webp.type === "image/webp") return webp;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", AVATAR_QUALITY));
  if (!blob) throw new Error("compress");
  return blob;
}

export async function pickAvatar(file) {
  if (!file || !file.type.startsWith("image/")) throw new Error("type");
  const blob = await compressAvatar(file);
  if (profileState.previewUrl) URL.revokeObjectURL(profileState.previewUrl);
  profileState.pendingBlob = blob;
  profileState.previewUrl = URL.createObjectURL(blob);
  profileState.draft.avatar_url = profileState.previewUrl;
  return profileState.previewUrl;
}

async function uploadAvatar(userId, blob) {
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/avatar.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, blob, {
    contentType: blob.type || "image/jpeg",
    upsert: true,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  const url = data?.publicUrl || "";
  return url ? `${url}?v=${Date.now()}` : "";
}

export async function saveOwnProfile(t) {
  if (!isSignedIn() || !authState.user || !supabase) {
    profileState.note = t("signInForProfile");
    return false;
  }
  const username = normalizeUsername(profileState.draft.username);
  const status = String(profileState.draft.status_text || "").slice(0, 100);
  if (!isValidUsername(username)) {
    profileState.note = t("usernameInvalid");
    return false;
  }
  profileState.saving = true;
  profileState.note = "";
  try {
    await ensureProfile(authState.user);
    if (await usernameTaken(username, authState.user.id)) {
      profileState.note = t("usernameTaken");
      return false;
    }
    let avatarUrl = profileState.profile?.avatar_url || profileState.draft.avatar_url || null;
    if (profileState.pendingBlob) {
      avatarUrl = await uploadAvatar(authState.user.id, profileState.pendingBlob);
    }
    const share = Boolean(profileState.draft.share_location);
    const location = String(profileState.draft.current_location || "").trim() || null;
    const { data, error } = await supabase
      .from("profiles")
      .update({
        username,
        status_text: status || null,
        share_location: share,
        current_location: location,
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", authState.user.id)
      .select()
      .single();
    if (error) throw error;
    if (profileState.previewUrl) URL.revokeObjectURL(profileState.previewUrl);
    profileState.previewUrl = "";
    profileState.pendingBlob = null;
    profileState.profile = data;
    applyDraft(data);
    profileState.note = t("profileSaved");
    return true;
  } catch {
    profileState.note = t("profileSaveFailed");
    return false;
  } finally {
    profileState.saving = false;
  }
}

export function avatarSrc(profile) {
  return profileState.previewUrl || profile?.avatar_url || profileState.draft.avatar_url || "";
}
