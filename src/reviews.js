import { isSignedIn, authState } from "./auth.js";
import { profileState, publicName } from "./profiles.js";
import { supabase } from "./supabase.js";

const MAX_PHOTOS = 4;
const MAX_EDGE = 1200;
const JPEG_QUALITY = 0.74;

export const reviewState = {
  placeId: null,
  loading: false,
  error: "",
  signedIn: false,
  viewerName: "",
  average: 0,
  count: 0,
  items: [],
};

// The signed-in user's own reviews, for the profile "My reviews" sheet.
export const myReviewsState = {
  loading: false,
  error: "",
  items: [],
};

export function resetMyReviewsState() {
  myReviewsState.loading = false;
  myReviewsState.error = "";
  myReviewsState.items = [];
}

export const draft = {
  placeId: null,
  rating: 0,
  text: "",
  photos: [],
  submitting: false,
  message: "",
};

export function resetDraft(placeId) {
  for (const photo of draft.photos) URL.revokeObjectURL(photo.url);
  draft.placeId = placeId;
  draft.rating = 0;
  draft.text = "";
  draft.photos = [];
  draft.submitting = false;
  draft.message = "";
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function localeFor(lang) {
  if (lang === "he") return "he-IL";
  if (lang === "es") return "es-ES";
  if (lang === "ru") return "ru-RU";
  return "en-GB";
}

export function formatReviewDate(iso, lang) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(localeFor(lang), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function roundAverage(value) {
  return Math.round(Number(value || 0) * 2) / 2;
}

export function formatAverage(value) {
  const rounded = roundAverage(value);
  return Number.isInteger(rounded) ? `${rounded}.0` : rounded.toFixed(1);
}

function starFill(value, rating) {
  if (rating >= value) return "on";
  if (rating >= value - 0.5) return "half";
  return "";
}

const STAR_PATH = "M12 2.4 14.7 8l6.2.9-4.5 4.4 1.1 6.2L12 16.6 6.5 19.5l1.1-6.2L3.1 8.9 9.3 8 12 2.4z";
let starClip = 0;

function starGlyph(fill) {
  if (fill === "half") {
    const clip = `star-half-${++starClip}`;
    return `<svg class="star-glyph" viewBox="0 0 24 24" aria-hidden="true">
      <defs><clipPath id="${clip}"><rect x="0" y="0" width="12" height="24"/></clipPath></defs>
      <path class="star-outline" d="${STAR_PATH}"/>
      <path class="star-fill" d="${STAR_PATH}" clip-path="url(#${clip})"/>
    </svg>`;
  }
  const shape = fill === "on" ? "star-fill" : "star-outline";
  return `<svg class="star-glyph" viewBox="0 0 24 24" aria-hidden="true"><path class="${shape}" d="${STAR_PATH}"/></svg>`;
}

export function reviewStarsHtml(rating) {
  return starsHtml(rating, false);
}

// Interactive star picker for editing an existing review; the composer on a
// place page keeps using data-action="rate" via starsHtml's default.
export function reviewStarsPickerHtml(rating) {
  return starsHtml(rating, true, "edit-rate");
}

function starsHtml(rating, interactive, action = "rate") {
  return `<div class="stars ${interactive ? "pick" : ""}" dir="ltr" role="${interactive ? "radiogroup" : "img"}" aria-label="${rating}">
    ${[1, 2, 3, 4, 5]
      .map((value) => {
        const fill = interactive ? (value <= rating ? "on" : "") : starFill(value, rating);
        if (!interactive) return `<span class="star ${fill}">${starGlyph(fill)}</span>`;
        return `<button type="button" class="star ${fill}" data-action="${action}" data-rating="${value}" aria-label="${value}">${starGlyph(fill)}</button>`;
      })
      .join("")}
  </div>`;
}

function photoList(item) {
  if (Array.isArray(item.photos)) return item.photos.filter(Boolean);
  return [];
}

export function reviewsSection(t, lang) {
  reviewState.signedIn = isSignedIn();
  reviewState.viewerName = publicName(profileState.profile);
  const rounded = roundAverage(reviewState.average);
  const summary =
    reviewState.count > 0
      ? `<div class="review-summary"><span class="avg">${formatAverage(reviewState.average)}</span><div class="review-score">${starsHtml(rounded, false)}<span>${reviewState.count} ${reviewState.count === 1 ? t("reviewOne") : t("reviewMany")}</span></div></div>`
      : "";

  const composer = reviewState.signedIn
    ? `<form class="review-form" data-review-form>
        <p class="review-as">${t("reviewingAs")} ${escapeHtml(reviewState.viewerName || t("traveler"))}</p>
        <p class="label">${t("yourRating")}</p>
        ${starsHtml(draft.rating, true)}
        <label class="label" for="review-text">${t("yourReview")}</label>
        <textarea id="review-text" dir="auto" maxlength="800" placeholder="${escapeHtml(t("reviewPlaceholder"))}">${escapeHtml(draft.text)}</textarea>
        <div class="photo-picks">
          ${draft.photos
            .map(
              (photo, index) => `<span class="photo-pick">
                <img src="${photo.url}" alt="" />
                <button type="button" data-action="drop-photo" data-index="${index}" aria-label="${escapeHtml(t("removePhoto"))}">×</button>
              </span>`,
            )
            .join("")}
        </div>
        <div class="review-actions">
          <label class="photo-btn">
            ${t("addPhotos")}
            <input id="review-photos" type="file" accept="image/*" multiple />
          </label>
          <button type="submit" class="submit-review" ${draft.submitting ? "disabled" : ""}>${draft.submitting ? t("posting") : t("submitReview")}</button>
        </div>
        ${draft.message ? `<p class="review-note">${escapeHtml(draft.message)}</p>` : ""}
      </form>`
    : `<button type="button" class="sign-in-review" data-action="sign-in-review">${t("signInToReview")}</button>`;

  const list = reviewState.loading
    ? `<p class="review-note">${t("loadingReviews")}</p>`
    : reviewState.error
      ? `<p class="review-note">${t("reviewsLoadError")}</p>`
      : !reviewState.items.length
        ? `<p class="review-note">${t("noReviews")}</p>`
        : reviewState.items
          .filter((item) => !isHiddenReview(item.id))
          .map(
            (item) => `<article class="review-card">
              <div class="review-top">
                <strong>${escapeHtml(item.author_name || t("traveler"))}</strong>
                ${starsHtml(item.rating, false)}
              </div>
              <time datetime="${escapeHtml(item.created_at)}">${escapeHtml(formatReviewDate(item.created_at, lang))}</time>
              ${item.comment ? `<p dir="auto">${escapeHtml(item.comment)}</p>` : ""}
              ${
                photoList(item).length
                  ? `<div class="review-photos">${photoList(item)
                      .map(
                        (url) =>
                          `<button type="button" class="review-photo" data-action="view-photo" data-photo="${escapeHtml(url)}"><img src="${escapeHtml(url)}" alt="" /></button>`,
                      )
                      .join("")}</div>`
                  : ""
              }
              ${reportButtonHtml(t, item)}
              ${reportPanelHtml(t, item)}
            </article>`,
          )
          .join("");

  return `<section class="reviews" id="reviews-root">
    <p class="label">${t("reviews")}</p>
    ${summary}
    ${composer}
    <div class="review-list">${list}</div>
  </section>`;
}


// --- UGC reporting (Google Play policy) -----------------------------------
// A discreet Report action on other people's reviews. Submitting tries to
// insert into a Supabase `reports` table (owner creates it once — SQL in
// docs/play-store.md). If the table does not exist yet or the insert fails,
// the caller falls back to a mailto compose. Either way the review is hidden
// locally for the reporter right away (report + block-ish action).
const HIDDEN_REVIEWS_KEY = "sabai-hidden-reviews";
// Owner: set the same contact email as in public/privacy.html.
export const REPORT_EMAIL = "hris970@gmail.com";

export const reportState = { reviewId: null, busy: false };

function loadHiddenReviews() {
  try {
    const raw = JSON.parse(localStorage.getItem(HIDDEN_REVIEWS_KEY) || "[]");
    return new Set(Array.isArray(raw) ? raw.map(String) : []);
  } catch {
    return new Set();
  }
}
const hiddenReviews = loadHiddenReviews();

export function isHiddenReview(id) {
  return hiddenReviews.has(String(id));
}

export function hideReview(id) {
  hiddenReviews.add(String(id));
  try {
    localStorage.setItem(HIDDEN_REVIEWS_KEY, JSON.stringify([...hiddenReviews].slice(-500)));
  } catch {}
}

export function openReport(reviewId) {
  reportState.reviewId = reviewId;
  reportState.busy = false;
}

export function closeReport() {
  reportState.reviewId = null;
  reportState.busy = false;
}

export const REPORT_REASONS = ["spam", "offensive", "photo", "other"];

export function reportPanelHtml(t, item) {
  if (String(reportState.reviewId) !== String(item.id)) return "";
  const label = { spam: "reportSpam", offensive: "reportOffensive", photo: "reportPhoto", other: "reportOther" };
  return `<div class="report-panel" role="alertdialog" aria-label="${escapeHtml(t("reportTitle"))}">
    <strong>${t("reportTitle")}</strong>
    <p>${t("reportBody")}</p>
    <div class="report-reasons">
      ${REPORT_REASONS.map(
        (reason) =>
          `<button type="button" class="mini-btn" data-action="report-reason" data-review-id="${escapeHtml(item.id)}" data-reason="${reason}" ${reportState.busy ? "disabled" : ""}>${reportState.busy ? t("reportSending") : t(label[reason])}</button>`,
      ).join("")}
      <button type="button" class="mini-btn" data-action="cancel-report" ${reportState.busy ? "disabled" : ""}>${t("reportCancel")}</button>
    </div>
  </div>`;
}

export function reportButtonHtml(t, item) {
  if (!item?.id || (authState.user && String(authState.user.id) === String(item.user_id))) return "";
  return `<button type="button" class="report-btn" data-action="report-review" data-review-id="${escapeHtml(item.id)}">${t("reportReview")}</button>`;
}

// Returns true only if the report was actually saved to Supabase.
export async function submitReport(item, reason) {
  hideReview(item.id);
  if (!supabase) return false;
  try {
    const { error } = await Promise.race([
      supabase.from("reports").insert({
        review_id: item.id,
        place_id: item.place_id || null,
        reported_user_id: item.user_id || null,
        reporter_id: authState.user?.id || null,
        reason,
        status: "pending",
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("report-timeout")), 8000)),
    ]);
    return !error;
  } catch {
    return false;
  }
}

export function reportMailtoUrl(item, reason) {
  const subject = encodeURIComponent(`Pin & Fly report: review ${item.id}`);
  const body = encodeURIComponent(
    `Reason: ${reason}\nReview ID: ${item.id}\nPlace: ${item.place_id || ""}\nAuthor: ${item.author_name || ""}\nComment: ${item.comment || ""}`,
  );
  return `mailto:${REPORT_EMAIL}?subject=${subject}&body=${body}`;
}

export async function loadReviews(placeId) {
  reviewState.placeId = placeId;
  reviewState.loading = true;
  reviewState.error = "";
  reviewState.signedIn = isSignedIn();
  reviewState.viewerName = publicName(profileState.profile);
  if (!supabase) {
    reviewState.items = [];
    reviewState.count = 0;
    reviewState.average = 0;
    reviewState.loading = false;
    return;
  }
  try {
    const query = supabase
      .from("reviews")
      .select("id, place_id, user_id, author_name, rating, comment, photos, created_at")
      .eq("place_id", placeId)
      .order("created_at", { ascending: false });
    // Never leave the section on "Loading reviews…" if the request hangs.
    const { data, error } = await Promise.race([
      query,
      new Promise((_, reject) => setTimeout(() => reject(new Error("reviews-timeout")), 8000)),
    ]);
    if (error) throw error;
    if (reviewState.placeId !== placeId) return;
    const items = Array.isArray(data) ? data : [];
    reviewState.items = items;
    reviewState.count = items.length;
    reviewState.average = items.length ? items.reduce((sum, item) => sum + Number(item.rating || 0), 0) / items.length : 0;
  } catch {
    if (reviewState.placeId !== placeId) return;
    reviewState.error = "load";
    reviewState.items = [];
    reviewState.count = 0;
    reviewState.average = 0;
  } finally {
    if (reviewState.placeId === placeId) reviewState.loading = false;
  }
}

export async function loadMyReviews() {
  myReviewsState.error = "";
  if (!supabase || !isSignedIn() || !authState.user) {
    resetMyReviewsState();
    return myReviewsState.items;
  }
  const userId = authState.user.id;
  myReviewsState.loading = true;
  try {
    const query = supabase
      .from("reviews")
      .select("id, place_id, user_id, author_name, rating, comment, photos, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    // Same hang guard as loadReviews: never spin on "Loading…" forever.
    const { data, error } = await Promise.race([
      query,
      new Promise((_, reject) => setTimeout(() => reject(new Error("reviews-timeout")), 8000)),
    ]);
    if (error) throw error;
    if (authState.user?.id !== userId) return myReviewsState.items;
    myReviewsState.items = Array.isArray(data) ? data : [];
  } catch {
    if (authState.user?.id !== userId) return myReviewsState.items;
    myReviewsState.error = "load";
    myReviewsState.items = [];
  } finally {
    if (authState.user?.id === userId) myReviewsState.loading = false;
  }
  return myReviewsState.items;
}

// Edit/delete of the signed-in user's own reviews, from the "My reviews"
// sheet. Both queries are scoped by id AND user_id, so they can only ever
// touch the owner's row, on top of whatever row-level security Supabase
// enforces. `.select()` returns the affected rows: an empty result means
// nothing changed (not the owner, already gone, or a policy blocked it),
// which is surfaced as an error instead of silently pretending it worked.
// Photos are intentionally left as-is in this round.
async function withReviewTimeout(query) {
  const { data, error } = await Promise.race([
    query,
    new Promise((_, reject) => setTimeout(() => reject(new Error("reviews-timeout")), 8000)),
  ]);
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function updateMyReview(reviewId, { rating, comment }) {
  if (!supabase || !isSignedIn() || !authState.user) throw new Error("signed-out");
  const rows = await withReviewTimeout(
    supabase
      .from("reviews")
      .update({ rating, comment })
      .eq("id", reviewId)
      .eq("user_id", authState.user.id)
      .select("id, place_id, user_id, author_name, rating, comment, photos, created_at"),
  );
  if (!rows.length) throw new Error("not-updated");
  const updated = rows[0];
  const index = myReviewsState.items.findIndex((item) => item.id === reviewId);
  if (index >= 0) myReviewsState.items[index] = { ...myReviewsState.items[index], ...updated };
  return updated;
}

export async function deleteMyReview(reviewId) {
  if (!supabase || !isSignedIn() || !authState.user) throw new Error("signed-out");
  const rows = await withReviewTimeout(
    supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId)
      .eq("user_id", authState.user.id)
      .select("id"),
  );
  if (!rows.length) throw new Error("not-deleted");
  myReviewsState.items = myReviewsState.items.filter((item) => item.id !== reviewId);
  return true;
}

async function compressImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const webp = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", JPEG_QUALITY));
  if (webp && webp.size > 0 && webp.type === "image/webp") return webp;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) throw new Error("compress");
  return blob;
}

export async function addPhotos(fileList, t) {
  const files = [...fileList].filter((file) => file.type.startsWith("image/"));
  const room = MAX_PHOTOS - draft.photos.length;
  if (room <= 0) {
    draft.message = t("photoLimit");
    return;
  }
  for (const file of files.slice(0, room)) {
    const blob = await compressImage(file);
    draft.photos.push({ url: URL.createObjectURL(blob), blob });
  }
  if (files.length > room) draft.message = t("photoLimit");
  else draft.message = "";
}

export function dropPhoto(index) {
  const [removed] = draft.photos.splice(index, 1);
  if (removed) URL.revokeObjectURL(removed.url);
}

export async function submitReview(placeId, t) {
  if (!isSignedIn() || !authState.user) {
    draft.message = t("signInToReview");
    return false;
  }
  if (!draft.rating) {
    draft.message = t("needRating");
    return false;
  }
  if (!supabase) {
    draft.message = t("reviewFailed");
    return false;
  }
  draft.submitting = true;
  draft.message = "";
  try {
    const user = authState.user;
    const photoUrls = [];
    const stamp = Date.now();
    for (const [idx, photo] of draft.photos.entries()) {
      const path = `${user.id}/${stamp}-${idx}.jpg`;
      const { error: uploadError } = await supabase.storage.from("review-photos").upload(path, photo.blob, {
        contentType: photo.blob.type || "image/jpeg",
        upsert: false,
      });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("review-photos").getPublicUrl(path);
      if (data?.publicUrl) photoUrls.push(data.publicUrl);
    }
    const { error } = await supabase.from("reviews").insert({
      place_id: placeId,
      user_id: user.id,
      author_name: publicName(profileState.profile) || t("traveler"),
      rating: draft.rating,
      comment: draft.text.trim(),
      photos: photoUrls,
    });
    if (error) throw error;
    resetDraft(placeId);
    await loadReviews(placeId);
    draft.message = t("reviewSaved");
    return true;
  } catch {
    draft.message = t("reviewFailed");
    return false;
  } finally {
    draft.submitting = false;
  }
}
