import { authState } from "./auth.js";
import { supabase } from "./supabase.js";

// Owner-only admin dashboard. The entry point and sheet are gated on the
// signed-in email; the real protection is Supabase RLS (see docs/admin.md):
// regular users cannot read other people's trips/friendships/suggestions/
// reports/place_views even if they find this code.
export const OWNER_EMAIL = "hris970@gmail.com";

export function isOwner(user = authState.user) {
  return String(user?.email || "").trim().toLowerCase() === OWNER_EMAIL;
}

export const adminState = {
  loading: false,
  loaded: false,
  sections: {},
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function withTimeout(promise, ms = 9000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

// One table read that never throws: { ok, count, rows } or { ok:false }.
// Missing tables / RLS blocks land in ok:false and the sheet shows a
// "run the SQL" notice instead of crashing.
async function readTable(table, { fields = "id", order = null, limit = 0, filter = null } = {}) {
  if (!supabase) return { ok: false, count: null, rows: [] };
  try {
    let query = supabase.from(table).select(fields, { count: "exact" });
    if (filter) query = filter(query);
    if (order) query = query.order(order, { ascending: false });
    if (limit) query = query.limit(limit);
    const { data, count, error } = await withTimeout(query);
    if (error) return { ok: false, count: null, rows: [] };
    return { ok: true, count: count ?? (data ? data.length : 0), rows: Array.isArray(data) ? data : [] };
  } catch {
    return { ok: false, count: null, rows: [] };
  }
}

export async function loadAdmin() {
  if (!isOwner() || adminState.loading) return;
  adminState.loading = true;
  const since30 = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  const [profiles, reviews, trips, friendships, pending, suggestions, reports, views] = await Promise.all([
    readTable("profiles", { fields: "id, username, display_name, created_at", order: "created_at", limit: 10 }),
    readTable("reviews", { fields: "id, place_id, author_name, rating, comment, created_at", order: "created_at", limit: 10 }),
    readTable("trips", { fields: "id, title, created_at", order: "created_at", limit: 5 }),
    readTable("friendships", { fields: "id, status, created_at" }),
    readTable("friendships", { fields: "id", filter: (q) => q.eq("status", "pending") }),
    readTable("place_suggestions", {
      fields: "id, place_name, destination, category, author_name, status, created_at",
      order: "created_at",
      limit: 5,
    }),
    readTable("reports", { fields: "id, place_id, reason, status, created_at", order: "created_at", limit: 5 }),
    readTable("place_views", {
      fields: "place_id, created_at",
      order: "created_at",
      limit: 5000,
      filter: (q) => q.gte("created_at", since30),
    }),
  ]);
  adminState.sections = { profiles, reviews, trips, friendships, pending, suggestions, reports, views };
  adminState.loading = false;
  adminState.loaded = true;
}

// Anonymous place-view counting: place_id + timestamp only. No user id,
// no session id, nothing that identifies the viewer. Once per place per
// browser session so re-opening the same place doesn't inflate counts.
// Fire-and-forget: before the SQL in docs/admin.md is run, inserts simply
// fail silently.
const VIEWED_KEY = "pinandfly-viewed-places";

export function trackPlaceView(placeId) {
  if (!supabase || !placeId) return;
  try {
    const seen = new Set(JSON.parse(sessionStorage.getItem(VIEWED_KEY) || "[]"));
    if (seen.has(placeId)) return;
    seen.add(placeId);
    sessionStorage.setItem(VIEWED_KEY, JSON.stringify([...seen].slice(-200)));
  } catch {
    // sessionStorage unavailable: still count, just without dedupe.
  }
  supabase
    .from("place_views")
    .insert({ place_id: placeId })
    .then(() => {}, () => {});
}

function fmtDate(value, lang) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(lang === "he" ? "he-IL" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statCard(t, labelKey, section, extra = "") {
  const value = section?.ok ? section.count : "—";
  return `<div class="admin-stat"><strong>${value}</strong><span>${t(labelKey)}${extra}</span></div>`;
}

function rowsList(rows, renderRow) {
  if (!rows.length) return "";
  return `<ul class="admin-rows">${rows.map((row) => `<li>${renderRow(row)}</li>`).join("")}</ul>`;
}

export function adminSheetHtml(t, { lang, placeName }) {
  if (!isOwner()) return "";
  const s = adminState.sections;
  const head = `<section class="sheet admin">
    <div class="sheet-head">
      <p class="sub">${t("adminOnlyYou")}</p>
      <h2>${t("adminTitle")}</h2>
    </div>
    <div class="sheet-body">`;
  if (adminState.loading || !adminState.loaded) {
    return `${head}<p class="admin-note">${t("adminLoading")}</p></div></section>`;
  }
  const blocked = [s.trips, s.friendships, s.suggestions, s.reports, s.views].some((x) => x && !x.ok);
  const since7 = Date.now() - 7 * 24 * 3600 * 1000;
  const viewRows = s.views?.rows || [];
  const views7 = viewRows.filter((row) => new Date(row.created_at).getTime() >= since7).length;
  const byPlace = new Map();
  for (const row of viewRows) byPlace.set(row.place_id, (byPlace.get(row.place_id) || 0) + 1);
  const topPlaces = [...byPlace.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  return `${head}
    <div class="admin-grid">
      ${statCard(t, "adminUsers", s.profiles)}
      ${statCard(t, "adminReviews", s.reviews)}
      ${statCard(t, "adminTrips", s.trips)}
      ${statCard(t, "adminFriendships", s.friendships, s.pending?.ok ? ` · ${s.pending.count} ${t("adminPending")}` : "")}
      ${statCard(t, "adminSuggestions", s.suggestions)}
      ${statCard(t, "adminReports", s.reports)}
    </div>
    ${blocked ? `<p class="admin-note warn">${t("adminRunSql")}</p>` : ""}
    <p class="label">${t("adminTopPlaces")}</p>
    ${
      s.views?.ok
        ? `<p class="admin-note">${t("adminViews7")}: <strong>${views7}</strong> · ${t("adminViews30")}: <strong>${viewRows.length}</strong></p>
           ${rowsList(topPlaces, ([id, n]) => `<bdi>${escapeHtml(placeName(id))}</bdi><span class="admin-count">${n}</span>`)}`
        : `<p class="admin-note">${t("adminNoViews")}</p>`
    }
    <p class="label">${t("adminNewUsers")}</p>
    ${rowsList(s.profiles?.rows || [], (row) =>
      `<bdi>${escapeHtml(row.username ? `@${row.username}` : row.display_name || "—")}</bdi><span class="admin-date">${fmtDate(row.created_at, lang)}</span>`,
    )}
    <p class="label">${t("adminLatestReviews")}</p>
    ${rowsList(s.reviews?.rows || [], (row) =>
      `<bdi>${escapeHtml(row.author_name || "—")}</bdi> · <bdi>${escapeHtml(placeName(row.place_id))}</bdi> · ${"★".repeat(Math.max(0, Math.min(5, Number(row.rating) || 0)))}<span class="admin-date">${fmtDate(row.created_at, lang)}</span>${
        row.comment ? `<small>${escapeHtml(String(row.comment).slice(0, 120))}</small>` : ""
      }`,
    )}
    ${
      s.suggestions?.rows?.length
        ? `<p class="label">${t("adminSuggestions")}</p>${rowsList(s.suggestions.rows, (row) =>
            `<bdi>${escapeHtml(row.place_name || "—")}</bdi> · <bdi>${escapeHtml(row.destination || "")}</bdi><span class="admin-date">${fmtDate(row.created_at, lang)}</span>`,
          )}`
        : ""
    }
    ${
      s.reports?.rows?.length
        ? `<p class="label">${t("adminReports")}</p>${rowsList(s.reports.rows, (row) =>
            `<bdi>${escapeHtml(placeName(row.place_id))}</bdi> · ${escapeHtml(row.reason || "")} · ${escapeHtml(row.status || "")}<span class="admin-date">${fmtDate(row.created_at, lang)}</span>`,
          )}`
        : ""
    }
    <button type="button" class="mini-btn admin-refresh" data-action="admin-refresh">${t("adminRefresh")}</button>
  </div></section>`;
}
