import "./styles.css";
import { PLACES } from "./data.js";
import { adminSheetHtml, adminState, isOwner, loadAdmin, trackPlaceView } from "./admin.js";
import { DESTINATIONS, STRINGS } from "./i18n.js";
import {
  addPhotos,
  deleteMyReview,
  draft,
  dropPhoto,
  formatReviewDate,
  closeReport,
  isHiddenReview,
  loadMyReviews,
  loadReviews,
  openReport,
  reportButtonHtml,
  reportMailtoUrl,
  reportPanelHtml,
  reportState,
  submitReport,
  myReviewsState,
  resetDraft,
  resetMyReviewsState,
  reviewState,
  reviewStarsHtml,
  reviewStarsPickerHtml,
  reviewsSection,
  submitReview,
  updateMyReview,
} from "./reviews.js";
import {
  acceptedFriendIds,
  friendRecommendations,
  friendsState,
  inviteUrl,
  loadFriendsGraph,
  refreshPendingCount,
  removeFriendship,
  resetFriendsState,
  resolveInvite,
  respondToRequest,
  runFriendSearch,
  sendFriendRequest,
} from "./friends.js";
import {
  avatarSrc,
  ensureProfile,
  hydrateOwnProfile,
  pickAvatar,
  profileState,
  publicName,
  resetProfileState,
  saveOwnProfile,
} from "./profiles.js";
import {
  authState,
  displayName,
  initAuth,
  isSignedIn,
  onAuthChange,
  signInWithGoogle,
  signInWithPassword,
  signOut,
  signUpWithPassword,
  supabaseConfigured,
} from "./auth.js";
import {
  chabadInfo,
  convertPriceText,
  displayCurrency,
  mapsUrl,
  placeHours,
  placeHoursVerified,
  placeOpenStatus,
  placePrice,
  placePriceLevel,
} from "./place-meta.js";
import {
  ATTRACTION_SUBCATEGORIES,
  ATTRACTION_SUBCAT,
  hotelStars,
} from "./place-filters.js";
import PHOTO_CREDITS from "./photo-credits.json";
import { searchCatalog } from "./search.js";
import {
  TRIP_LENGTHS,
  TRIP_STYLES,
  addEventToTrip,
  addPlaceToTrip,
  airportLabel,
  venueKey,
  destinationTransit,
  generateItinerary,
  transitBetween,
  itineraryText,
  localizeTransitCost,
  localizeTransitHours,
  monthGuide,
  monthName,
  tripHasPlace,
} from "./planner.js";
import {
  decodeTripPayload,
  fetchSharedTrip,
  isTripUuid,
  loadLocalTrips,
  loadRemoteTrips,
  saveRemoteTrip,
  shareTokenForTrip,
  submitPlaceSuggestion,
  upsertLocalTrip,
} from "./trips.js";
import { cachedWeather, loadWeather, monthlyClimate, weatherCondition } from "./weather.js";
import {
  EVENTS,
  bangkokToday,
  daysUntil,
  nextEventForDestination,
  nextOccurrence,
  upcomingEvents,
} from "./events.js";
import {
  BUDGET_CATEGORIES,
  BUDGET_CURRENCIES,
  addExpense,
  budgetTotals,
  deleteExpense,
  fromThb,
  loadBudget,
  saveBudget,
  sortedExpenses,
  toThb,
} from "./budget.js";

const FAV_KEY = "sabai-favorites";
const LANG_KEY = "sabai-lang";
const AUTH_RETURN_KEY = "sabai-auth-return";
const AUTH_SHEET_KEY = "sabai-auth-sheet";
const SPLASH_MS = 1500;
const MAP_HINT_KEY = "sabai-map-hint-seen";

const PRIMARY = new Set(["pai", "chiang-mai", "bangkok", "koh-samui", "phuket", "krabi"]);
const MIN_ZOOM = 1;
const MAX_ZOOM = 5.2;
const SECONDARY_ZOOM = 1.42;
const PLACE_ZOOM = 2.15;
const TOWN_ZOOM = 2.35;
const CATEGORIES = ["hotels", "restaurants", "bars", "clubs", "diving", "attractions", "markets", "chabad"];
const EASTERN = new Set([
  "khao-yai",
  "udon-thani",
  "khon-kaen",
  "ubon-ratchathani",
  "chiang-khan",
  "pattaya",
  "koh-chang",
  "koh-kood",
  "koh-samet",
  "buriram",
  "nakhon-phanom",
]);
const FX_DEFAULTS = { ILS: 0.103, USD: 0.028, EUR: 0.026 };
const FX_KEY = "sabai-fx-rates";
const LANGS = ["en", "he"];
const THAILAND_BOUNDS = { minLat: 5.5, maxLat: 20.6, minLng: 97.2, maxLng: 105.7 };

const view = { scale: 1, x: 0, y: 0 };
let suppressClick = false;
let historyReady = false;
let applyingHistory = false;
let viewAnim = 0;
const splashStarted = Date.now();
let friendSearchTimer = 0;
let appBooted = false;

const savedLang = localStorage.getItem(LANG_KEY);
// Spanish/Russian were removed; migrate a stored choice to English.
if (savedLang && !LANGS.includes(savedLang)) localStorage.setItem(LANG_KEY, "en");
const initialSearch = new URLSearchParams(window.location.search);
const urlLang = initialSearch.get("lang");
const initialTripParam = initialSearch.get("trip");
if (LANGS.includes(urlLang)) localStorage.setItem(LANG_KEY, urlLang);

function browserDefaultLang() {
  const raw = String(navigator.language || navigator.userLanguage || "").toLowerCase();
  return raw.startsWith("he") || raw.startsWith("iw") ? "he" : "en";
}

function hasHebrew(text) {
  return /[\u0590-\u05FF]/.test(String(text || ""));
}

const state = {
  lang: LANGS.includes(urlLang) ? urlLang : LANGS.includes(savedLang) ? savedLang : browserDefaultLang(),
  langOpen: false,
  screen: "map",
  sheet: null,
  category: "hotels",
  destination: null,
  placeId: null,
  query: "",
  kosherOnly: false,
  attractionSub: "all",
  hotelStarsFilter: "all",
  hotelPriceFilter: "all",
  hotelFiltersOpen: false,
  restaurantPriceFilter: "all",
  restaurantFiltersOpen: false,
  attractionFiltersOpen: false,
  favorites: loadFavorites(),
  pins: {},
  regions: {},
  placePins: {},
  lightbox: null,
  toast: "",
  authTab: "signin",
  authEmail: "",
  authPassword: "",
  authName: "",
  authBusy: false,
  authError: "",
  authNote: "",
  authFromPlace: null,
  tripDays: 7,
  tripStyle: "mix",
  tripMonth: new Date().getMonth() + 1,
  tripKosher: false,
  trip: null,
  savedTrips: loadLocalTrips(),
  seasonMonth: new Date().getMonth() + 1,
  fxAmount: "1000",
  fxFrom: "THB",
  fxTo: "ILS",
  fxRates: loadFxRates(),
  suggestName: "",
  suggestDest: "bangkok",
  suggestCat: "attractions",
  suggestNote: "",
  suggestMaps: "",
  suggestBusy: false,
  friendQuery: "",
  inviteHandle: "",
  fxUpdated: "",
  fxLive: false,
  sharedTrip: null,
  sharedTripError: "",
  sharedTripToken: initialTripParam || "",
  langPinned: LANGS.includes(urlLang),
  openNotes: {},
  profileEditOpen: false,
  profileEmailOpen: false,
  editingReviewId: null,
  editReviewRating: 0,
  editReviewText: "",
  editReviewBusy: false,
  editReviewMessage: "",
  confirmDeleteReviewId: null,
  deleteReviewBusy: false,
  deleteReviewMessage: "",
  weather: {},
  weatherLoading: {},
  budget: loadBudget(),
  eventFilter: "all",
  eventId: null,
  budgetDraft: { amount: "", currency: "THB", category: "food", note: "", date: "" },
  online: navigator.onLine,
  mapHintSeen: localStorage.getItem(MAP_HINT_KEY) === "1",
};

const app = document.querySelector("#app");

// "Install Pin & Fly" (add to home screen). Chrome/Android fires
// beforeinstallprompt when the PWA is installable; we keep the event so the
// menu tile can trigger the native prompt on tap. Registered at module load
// because the event can fire before boot() finishes. No auto-popup: the
// only entry point is the menu tile (plus its instructions sheet).
let deferredInstallPrompt = null;

function isStandaloneApp() {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function isIosDevice() {
  return (
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1)
  );
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (appBooted && (state.sheet === "picker" || state.sheet === "install")) render();
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (!appBooted) return;
  if (state.sheet === "install") render();
  else showToast(t("installDone"));
});

async function promptInstall() {
  if (!deferredInstallPrompt) {
    openSheet("install");
    return;
  }
  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === "accepted") showToast(t("installDone"));
    else render();
  } catch {
    render();
  }
}

function installSheet() {
  const steps = isIosDevice()
    ? [t("installIosStep1"), t("installIosStep2"), t("installIosStep3")]
    : [t("installOtherStep1"), t("installOtherStep2"), t("installOtherStep3")];
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("installSabai")}</h2>
    </div>
    <div class="sheet-body">
      <p class="install-body">${t("installBody")}</p>
      ${
        isStandaloneApp()
          ? `<p class="empty">${t("installAlready")}</p>`
          : deferredInstallPrompt
            ? `<button type="button" class="auth-submit" data-action="install-now">${t("installNow")}</button>`
            : `<ol class="install-steps">${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`
      }
    </div>
  </section>`;
}

function loadFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    // Drop ids of places that no longer exist (e.g. permanently closed
    // venues removed from the catalog) so counts stay honest.
    const known = new Set(PLACES.map((place) => place.id));
    return raw.filter((id) => known.has(id));
  } catch {
    return [];
  }
}

function saveFavorites() {
  localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites));
}

function loadFxRates() {
  try {
    const raw = JSON.parse(localStorage.getItem(FX_KEY) || "null");
    if (raw && typeof raw === "object" && raw.rates) {
      return { ...FX_DEFAULTS, ...raw.rates };
    }
    return { ...FX_DEFAULTS, ...(raw && typeof raw === "object" ? raw : {}) };
  } catch {
    return { ...FX_DEFAULTS };
  }
}

function loadFxMeta() {
  try {
    const raw = JSON.parse(localStorage.getItem(FX_KEY) || "null");
    return { updated: raw?.updated || "", live: Boolean(raw?.live) };
  } catch {
    return { updated: "", live: false };
  }
}

function saveFxRates() {
  localStorage.setItem(
    FX_KEY,
    JSON.stringify({ rates: state.fxRates, updated: state.fxUpdated, live: state.fxLive }),
  );
}

async function refreshFxRates() {
  const meta = loadFxMeta();
  state.fxUpdated = meta.updated;
  state.fxLive = meta.live;
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/THB");
    if (!response.ok) throw new Error("fx");
    const data = await response.json();
    const rates = data?.rates || {};
    ["ILS", "USD", "EUR"].forEach((code) => {
      if (Number.isFinite(rates[code])) state.fxRates[code] = Number(rates[code]);
    });
    state.fxUpdated = data.time_last_update_utc || new Date().toISOString();
    state.fxLive = true;
    saveFxRates();
    if (appBooted) render(); // prices are shown converted; refresh them
  } catch {
    state.fxLive = false;
  }
}

function t(key) {
  return STRINGS[state.lang]?.[key] || STRINGS.en[key] || key;
}

function tf(key, vars = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
}

// "1 friend request waiting" / "{count} friend requests waiting" (HE has its
// own singular/plural strings), used in badges' accessible labels and the
// profile notice so a pending request is impossible to miss.
function pendingRequestsLabel(count = friendsState.pendingCount) {
  return count === 1 ? t("friendRequestWaitingOne") : tf("friendRequestsWaitingMany", { count });
}

function pendingBadge(className) {
  const count = friendsState.pendingCount;
  if (!count) return "";
  return `<span class="${className}" aria-hidden="true">${count > 9 ? "9+" : count}</span>`;
}

function destName(id) {
  const dest = DESTINATIONS.find((d) => d.id === id);
  if (!dest) return t("allThailand");
  return dest[state.lang] || dest.en;
}

function destTagline(id) {
  const dest = DESTINATIONS.find((d) => d.id === id);
  if (!dest) return "";
  return dest.tagline?.[state.lang] || dest.tagline?.en || "";
}

function placeText(place, field, lang = state.lang) {
  return place[field]?.[lang] || place[field]?.en || "";
}

function isolated(text) {
  return `<bdi>${escapeHtml(String(text ?? ""))}</bdi>`;
}

function placeNameHtml(place) {
  return isolated(placeText(place, "name"));
}

// Free text (blurb/description/tips) with any embedded THB amounts converted
// to the display currency, like the price line.
function placeDisplayText(place, field) {
  return convertPriceText(placeText(place, field), state.lang, state.fxRates);
}

function isFav(id) {
  return state.favorites.includes(id);
}

function toggleFav(id) {
  if (isFav(id)) state.favorites = state.favorites.filter((x) => x !== id);
  else state.favorites = [...state.favorites, id];
  saveFavorites();
}

function icon(name) {
  const icons = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19c1.4-3 3.6-4.5 6.5-4.5S17.1 16 18.5 19"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6"/><path d="M16 16.5 20 20.5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14M5 12h14M5 16h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="white"><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2.2" fill="#d62828"/></svg>',
    hotels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19V8.5A1.5 1.5 0 0 1 5.5 7H10v12"/><path d="M10 11h8.5A1.5 1.5 0 0 1 20 12.5V19"/><path d="M3 19h18"/><path d="M7 10h.01"/></svg>',
    restaurants: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M16 3v18M16 3c2.2 1.2 3 3.2 3 5.5S17.5 13 16 13"/></svg>',
    bars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 4h10l-4 7v6h3M10 17h4"/><path d="M8 20h8"/></svg>',
    clubs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/></svg>',
    diving: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 9c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2"/><path d="M3 15c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2"/></svg>',
    attractions: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19h16"/><path d="M7 19V10l5-5 5 5v9"/><path d="M10 19v-5h4v5"/></svg>',
    trip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
    season: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h10M4 12h16M4 17h8"/><circle cx="17" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>',
    suggest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 5v14M5 12h14"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.5 5 6v5.5c0 4.4 2.9 7.4 7 9 4.1-1.6 7-4.6 7-9V6z"/><path d="m9 11.8 2.1 2.1L15.4 9.6"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20h16"/><path d="M7 20v-6M12 20V9M17 20v-9"/></svg>',
    markets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 9h16l-1.2 10.2A1.5 1.5 0 0 1 17.3 20.5H6.7a1.5 1.5 0 0 1-1.5-1.3L4 9z"/><path d="M8 9V7.5A4 4 0 0 1 16 7.5V9"/></svg>',
    chabad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z"/></svg>',
    heartOn: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 6 8 12l6 6"/></svg>',
    locate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21"/></svg>',
    friends: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9" cy="8" r="2.6"/><circle cx="16" cy="9" r="2.2"/><path d="M4.5 18c.8-2.6 2.6-4 4.5-4s3.7 1.4 4.5 4"/><path d="M13.2 18c.5-1.8 1.8-3 3.3-3 1.4 0 2.6.9 3.2 2.4"/></svg>',
    install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M12 8v6M9.5 11.5 12 14l2.5-2.5"/></svg>',
    events: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
    budget: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 7l13-2.2A1.6 1.6 0 0 1 19 6.4V7"/><circle cx="16.5" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>',
  };
  return icons[name] || "";
}

function categoryCount(category, destination = state.destination) {
  return PLACES.filter((place) => {
    if (place.category !== category) return false;
    if (destination && place.destination !== destination) return false;
    return true;
  }).length;
}

function visibleCategories() {
  return CATEGORIES.filter((cat) => !state.destination || categoryCount(cat) > 0);
}

function destinationCount(id) {
  return PLACES.filter((place) => place.destination === id).length;
}

// Places in the current category + destination, before the list filters
// (subcategory / stars / price). Chip counts come from this base so they
// always describe the list the user is looking at.
function categoryBasePlaces() {
  return PLACES.filter((place) => {
    if (place.category !== state.category) return false;
    if (state.destination && place.destination !== state.destination) return false;
    if (state.category === "restaurants" && state.kosherOnly && !place.kosher) return false;
    return true;
  });
}

function matchesHotelStars(place, value) {
  if (value === "all") return true;
  const stars = hotelStars(place);
  if (value === "unrated") return !stars;
  if (value === "2") return Boolean(stars) && stars <= 2;
  return stars === Number(value);
}

function matchesHotelPrice(place, value) {
  return value === "all" || placePriceLevel(place) === Number(value);
}

function matchesListFilters(place) {
  if (state.category === "attractions" && state.attractionSub !== "all") {
    return ATTRACTION_SUBCAT[place.id] === state.attractionSub;
  }
  if (state.category === "hotels") {
    if (!matchesHotelStars(place, state.hotelStarsFilter)) return false;
    if (!matchesHotelPrice(place, state.hotelPriceFilter)) return false;
  }
  if (
    state.category === "restaurants" &&
    state.restaurantPriceFilter !== "all" &&
    placePriceLevel(place) !== Number(state.restaurantPriceFilter)
  ) {
    return false;
  }
  return true;
}

function filteredPlaces() {
  return categoryBasePlaces().filter(matchesListFilters);
}

const SUBCAT_LABEL_KEYS = {
  beaches: "subBeaches",
  nature: "subNature",
  temples: "subTemples",
  culture: "subCulture",
  animals: "subAnimals",
  adventure: "subAdventure",
  viewpoints: "subViewpoints",
  museums: "subMuseums",
};

function priceFilterOptions(base) {
  return [
    { value: "all", label: t("filterAll"), count: base.length },
    { value: "1", label: t("priceCheap"), count: base.filter((p) => placePriceLevel(p) === 1).length },
    { value: "2", label: t("priceMid"), count: base.filter((p) => placePriceLevel(p) === 2).length },
    { value: "3", label: t("priceExpensive"), count: base.filter((p) => placePriceLevel(p) === 3).length },
  ];
}

function hotelStarCount(base, value) {
  return base.filter((place) => {
    const stars = hotelStars(place);
    if (value === "unrated") return !stars;
    if (value === "2") return stars !== null && stars <= 2;
    return stars === Number(value);
  }).length;
}

function hotelFilterActiveCount() {
  return (state.hotelStarsFilter !== "all" ? 1 : 0) + (state.hotelPriceFilter !== "all" ? 1 : 0);
}

function hotelCountLabel(count) {
  return count === 1 ? t("hotelCountOne") : tf("hotelCountMany", { count });
}

function hotelFilterChips(options, active, action) {
  return options
    .filter((option) => option.value === "all" || option.count > 0)
    .map(
      (option) =>
        `<button type="button" class="chip filter-chip ${active === option.value ? "on" : ""}" data-action="${action}" data-filter="${option.value}" aria-pressed="${active === option.value}">${isolated(option.label)} <small>${option.count}</small></button>`,
    )
    .join("");
}

// Compact category filters (hotels, restaurants, attractions): one
// "Filter" toolbar row by default, with the options tucked into a panel
// that opens on tap, so the list stays near the top on mobile. Counts in
// each section reflect the other active filters (cross-filter counts).
// Filter panel shutter: opens sliding down, closes sliding up only via
// the X button or a second tap of the Filter button. Selecting a filter
// keeps the panel open (hotels need stars + price together). The closing animation runs on
// the live DOM first, then state flips and the list re-renders.
const FILTER_PANEL_ANIM_MS = 280;
function closeFilterPanel(stateKey) {
  const wrap = document.querySelector(".hotel-filter-panel-wrap");
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!wrap || reduceMotion) {
    state[stateKey] = false;
    render();
    return;
  }
  wrap.classList.add("closing");
  window.setTimeout(() => {
    state[stateKey] = false;
    render();
  }, FILTER_PANEL_ANIM_MS);
}
let filterPanelJustOpened = false;
function toggleFilterPanel(stateKey) {
  if (state[stateKey]) closeFilterPanel(stateKey);
  else {
    state[stateKey] = true;
    filterPanelJustOpened = true;
    render();
    filterPanelJustOpened = false;
  }
}
function compactFiltersHtml({ open, activeCount, countLabel, toggleAction, clearAction, closeAction, sections }) {
  return `<div class="hotel-filters category-filters">
    <div class="hotel-filter-bar">
      <button type="button" class="hotel-filter-toggle ${activeCount ? "on" : ""} ${open ? "open" : ""}" data-action="${toggleAction}" aria-expanded="${open}">
        ${isolated(activeCount ? tf("filterActive", { count: activeCount }) : t("filter"))}
      </button>
      ${activeCount ? `<button type="button" class="hotel-filter-clear" data-action="${clearAction}">${isolated(t("clear"))}</button>` : ""}
      <span class="hotel-filter-count">${isolated(countLabel)}</span>
    </div>
    ${
      open
        ? `<div class="hotel-filter-panel-wrap ${filterPanelJustOpened ? "opening" : ""}"><div class="hotel-filter-panel-clip"><div class="hotel-filter-panel">
            <button type="button" class="hotel-filter-close" data-action="${closeAction}" aria-label="${escapeAttr(t("close"))}">×</button>
            ${sections
              .map(
                (section) => `<div class="hotel-filter-section">
              <p class="hotel-filter-heading">${isolated(section.heading)}</p>
              <div class="hotel-filter-options" role="group" aria-label="${escapeAttr(section.heading)}">
                ${hotelFilterChips(section.options, section.active, section.action)}
              </div>
            </div>`,
              )
              .join("")}
          </div></div></div>`
        : ""
    }
  </div>`;
}

function hotelFiltersHtml(base) {
  const shown = filteredPlaces().length;
  // Cross-filter counts: each row's numbers reflect the other row's active
  // filter, so picking 5 stars immediately narrows the price counts too
  // (and picking a price narrows the star counts).
  const starBase = base.filter((p) => matchesHotelPrice(p, state.hotelPriceFilter));
  const priceBase = base.filter((p) => matchesHotelStars(p, state.hotelStarsFilter));
  const starOptions = [
    { value: "all", label: t("filterAllHotel"), count: starBase.length },
    { value: "5", label: t("starsChip5"), count: hotelStarCount(starBase, "5") },
    { value: "4", label: t("starsChip4"), count: hotelStarCount(starBase, "4") },
    { value: "3", label: t("starsChip3"), count: hotelStarCount(starBase, "3") },
    { value: "2", label: t("starsChip2"), count: hotelStarCount(starBase, "2") },
    { value: "unrated", label: t("starsUnrated"), count: hotelStarCount(starBase, "unrated") },
  ];
  const priceOptions = [
    { value: "all", label: t("filterAllHotel"), count: priceBase.length },
    { value: "1", label: t("priceBudget"), count: priceBase.filter((p) => placePriceLevel(p) === 1).length },
    { value: "2", label: t("priceMidShort"), count: priceBase.filter((p) => placePriceLevel(p) === 2).length },
    { value: "3", label: t("priceExpensive"), count: priceBase.filter((p) => placePriceLevel(p) === 3).length },
  ];
  return compactFiltersHtml({
    open: state.hotelFiltersOpen,
    activeCount: hotelFilterActiveCount(),
    countLabel: hotelCountLabel(shown),
    toggleAction: "toggle-hotel-filters",
    clearAction: "clear-hotel-filters",
    closeAction: "close-hotel-filters",
    sections: [
      { heading: t("starsHeading"), options: starOptions, active: state.hotelStarsFilter, action: "filter-hotel-stars" },
      { heading: t("priceLevel"), options: priceOptions, active: state.hotelPriceFilter, action: "filter-hotel-price" },
    ],
  });
}

// Restaurants filter by price level only, from real known prices: a
// restaurant with no known price has no level and is never guessed into
// one. The base already reflects the kosher toggle, so counts cross-update
// with it. Hidden entirely when no price level exists in this view and no
// filter is active, so the button never opens an empty panel.
function restaurantFiltersHtml(base) {
  const options = priceFilterOptions(base);
  const activeCount = state.restaurantPriceFilter !== "all" ? 1 : 0;
  if (!activeCount && !options.some((option) => option.value !== "all" && option.count > 0)) return "";
  const shown = filteredPlaces().length;
  return compactFiltersHtml({
    open: state.restaurantFiltersOpen,
    activeCount,
    countLabel: shown === 1 ? t("restaurantCountOne") : tf("restaurantCountMany", { count: shown }),
    toggleAction: "toggle-restaurant-filters",
    clearAction: "clear-restaurant-filters",
    closeAction: "close-restaurant-filters",
    sections: [
      { heading: t("priceLevel"), options, active: state.restaurantPriceFilter, action: "filter-restaurant-price" },
    ],
  });
}

// Attractions filter by subcategory/type, same compact panel as hotels.
function attractionFiltersHtml(base) {
  const options = [
    { value: "all", label: t("filterAll"), count: base.length },
    ...ATTRACTION_SUBCATEGORIES.map((sub) => ({
      value: sub,
      label: t(SUBCAT_LABEL_KEYS[sub]),
      count: base.filter((p) => ATTRACTION_SUBCAT[p.id] === sub).length,
    })),
  ];
  const activeCount = state.attractionSub !== "all" ? 1 : 0;
  if (!activeCount && options.filter((option) => option.value === "all" || option.count > 0).length < 2) return "";
  const shown = filteredPlaces().length;
  return compactFiltersHtml({
    open: state.attractionFiltersOpen,
    activeCount,
    countLabel: shown === 1 ? t("attractionCountOne") : tf("attractionCountMany", { count: shown }),
    toggleAction: "toggle-attraction-filters",
    clearAction: "clear-attraction-filters",
    closeAction: "close-attraction-filters",
    sections: [
      { heading: t("typeHeading"), options, active: state.attractionSub, action: "filter-attraction-sub" },
    ],
  });
}

function categoryFiltersHtml() {
  const base = categoryBasePlaces();
  if (state.category === "attractions") {
    return attractionFiltersHtml(base);
  }
  if (state.category === "hotels") {
    return hotelFiltersHtml(base);
  }
  if (state.category === "restaurants") {
    return restaurantFiltersHtml(base);
  }
  return "";
}

// Gold star class for hotels with a verified rating; unrated/boutique
// hotels show nothing rather than a guessed class.
function hotelStarsHtml(place, className = "hotel-stars") {
  if (place.category !== "hotels") return "";
  const stars = hotelStars(place);
  if (!stars) return "";
  return `<p class="${className}" role="img" aria-label="${escapeAttr(tf("starHotel", { count: stars }))}"><span aria-hidden="true">${"★".repeat(stars)}</span></p>`;
}

function searchHits(query) {
  return searchCatalog({
    query,
    places: PLACES,
    destinations: DESTINATIONS,
    categoryLabel: (category, lang) => STRINGS[lang]?.[category] || STRINGS.en[category] || category,
    destName: (id) => destName(id),
    placeText,
  });
}

function heartButton(id) {
  const on = isFav(id);
  return `<button class="heart ${on ? "on" : ""}" data-fav="${id}" aria-label="${t("saved")}">${on ? icon("heartOn") : icon("heart")}</button>`;
}

// Hedged open/closed status from the approximate hours, in Thailand time.
// Returns "" when the hours are too vague to judge.
function openStatusLabel(status) {
  if (status.state === "open") return t("probablyOpenNow");
  if (status.state === "closing-soon") return tf("closingSoon", { time: status.closesAt });
  if (!status.opensAt) return t("probablyClosed");
  const opens =
    status.opensInDays === 0
      ? tf("opensToday", { time: status.opensAt })
      : status.opensInDays === 1
        ? tf("opensTomorrow", { time: status.opensAt })
        : tf("opensOnDay", {
            day: new Intl.DateTimeFormat(state.lang === "he" ? "he-IL" : "en", {
              weekday: "long",
              timeZone: "UTC",
            }).format(new Date(Date.UTC(2024, 0, 7 + status.opensWeekday))),
            time: status.opensAt,
          });
  return `${t("probablyClosed")} · ${opens}`;
}

function openStatusChip(place) {
  const status = placeOpenStatus(place);
  if (!status) return "";
  return `<p class="open-status ${status.state}"><span class="open-dot" aria-hidden="true"></span>${escapeHtml(openStatusLabel(status))}</p>`;
}

// Credited replacement photos (photo-credits.json) load directly from
// Wikimedia Commons via remoteUrl; every other place uses its local file.
// If a remote photo fails to load, the card-photo error handler swaps in
// the /og.jpg placeholder — never the old, wrong local photo.
function photoSrc(place, width = 720) {
  const remote = PHOTO_CREDITS[place.id]?.remoteUrl;
  if (!remote) return place.photo;
  // Card thumbnails render at 64px; asking Wikimedia for a 240px version
  // instead of 720px cuts most of the bytes in lists. Detail keeps 720.
  return width === 720 ? remote : remote.replace(/([?&]width=)\d+/, `$1${width}`);
}

function placeCard(place) {
  return `<article class="card" data-place="${place.id}">
    <img class="card-photo" src="${escapeAttr(photoSrc(place, 240))}" alt="" loading="lazy" decoding="async" />
    <div>
      <h3>${placeNameHtml(place)}</h3>
      ${hotelStarsHtml(place)}
      <p class="area">${placeText(place, "area")}</p>
      ${areaPhotoTag(place)}
      ${openStatusChip(place)}
      <p class="blurb">${placeDisplayText(place, "blurb")}</p>
      ${place.kosher ? `<p class="kosher-tag">${t("kosher")}</p>` : ""}
    </div>
    ${heartButton(place.id)}
  </article>`;
}

function langControl() {
  const options = [
    ["en", "EN", "English"],
    ["he", "HE", "עברית"],
  ];
  return `<div class="lang-wrap">
    <button class="lang-btn" data-action="lang" aria-expanded="${state.langOpen}" aria-label="${state.lang.toUpperCase()}">${state.lang.toUpperCase()}</button>
    ${
      state.langOpen
        ? `<div class="lang-pop" role="menu">${options
            .map(
              ([id, code, label]) =>
                `<button type="button" role="menuitem" data-lang="${id}" class="${state.lang === id ? "active" : ""}"><b>${code}</b><span>${label}</span></button>`
            )
            .join("")}</div>`
        : ""
    }
  </div>`;
}

function topbar() {
  const sheetOpen = Boolean(state.sheet);
  const pending = friendsState.pendingCount;
  const profileLabel = pending ? `${t("myProfile")} · ${pendingRequestsLabel()}` : t("myProfile");
  return `<div class="topbar">
    <div class="top-left">
      <button class="icon-btn blue" data-action="profile" aria-label="${escapeAttr(profileLabel)}">${icon("user")}${pendingBadge("pending-badge")}</button>
      <button class="icon-btn" data-action="search" aria-label="${t("search")}">${icon("search")}</button>
    </div>
    <div class="top-right">
      ${langControl()}
      ${
        sheetOpen
          ? `<button class="icon-btn blue square" data-action="close" aria-label="${t("close")}">${icon("close")}</button>`
          : `<button class="icon-btn blue square" data-action="menu" aria-label="${t("menu")}">${icon("menu")}</button>`
      }
    </div>
  </div>`;
}

function zoomControls() {
  return `<div class="zoom-controls">
    <button type="button" data-action="near-me" aria-label="${t("nearMe")}">${icon("locate")}</button>
    <button type="button" data-zoom="in" aria-label="${t("zoomIn")}">+</button>
    <button type="button" data-zoom="out" aria-label="${t("zoomOut")}">−</button>
    <button type="button" data-zoom="reset" aria-label="${t("resetMap")}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12a7 7 0 1 0 2-4.9"/><path d="M5 5v4h4"/></svg>
    </button>
  </div>`;
}

function destRecord(id) {
  return DESTINATIONS.find((dest) => dest.id === id) || null;
}

function ltr(value) {
  return `<span dir="ltr">${escapeHtml(String(value ?? ""))}</span>`;
}

function transitArrow() {
  return state.lang === "he" ? "←" : "→";
}

function transitAirportsHtml(leg) {
  const airports = leg.airports || [];
  if (!airports.length) return "";
  return `<p class="transit-airports">${airports
    .map((airport) => {
      const codes = [...(airport.codes || []), ...(airport.altCodes || [])].join("/");
      const name = airport.name?.[state.lang] || airport.name?.en || "";
      return `${codes ? `<bdi dir="ltr">${escapeHtml(codes)}</bdi>` : ""}${codes && name ? " · " : ""}${
        name ? `<bdi>${escapeHtml(name)}</bdi>` : ""
      }`;
    })
    .join(" · ")}</p>`;
}

function transitLineHtml(leg) {
  const hours = localizeTransitHours(leg.hours, state.lang);
  const cost = localizeTransitCost(leg.cost, state.lang, state.fxRates);
  // leg.hours already states the flight time where there is one; appending
  // leg.flightHours again showed e.g. "flight 2h 10m" twice on Pai → Krabi.
  return `<p class="transit-line">
    <bdi>${escapeHtml(destName(leg.from))}</bdi>
    <span class="transit-arrow" dir="ltr">${transitArrow()}</span>
    <bdi>${escapeHtml(destName(leg.to))}</bdi>
    · <bdi>${escapeHtml(t(leg.mode))}</bdi>
    · ${ltr(hours)}
    · ${ltr(cost)}
  </p>${transitAirportsHtml(leg)}`;
}

function weatherFor(destinationId) {
  return state.weather[destinationId] || cachedWeather(destRecord(destinationId)?.lat, destRecord(destinationId)?.lng);
}

function weatherBlock(destinationId, { compact = false } = {}) {
  const dest = destRecord(destinationId);
  if (!dest) return "";
  const data = weatherFor(destinationId);
  if (!data?.current) {
    return `<article class="weather-card"><p class="label">${t("liveNow")}</p><p class="hint">${
      state.weatherLoading[destinationId] ? t("liveNow") : t("weatherUnavailable")
    }</p></article>`;
  }
  const current = weatherCondition(data.current.weather_code, state.lang);
  const days = (data.daily?.time || []).slice(0, 7);
  return `<article class="weather-card">
    <div class="weather-now">
      <span class="weather-pill">${current.icon} ${ltr(`${Math.round(data.current.temperature_2m)}°C`)} · ${escapeHtml(current.label)}</span>
      <small>${t("liveNow")}</small>
    </div>
    ${
      compact
        ? ""
        : `<p class="label">${t("forecast7")}</p>
          <div class="forecast-row">${days
            .map((date, index) => {
              const cond = weatherCondition(data.daily.weather_code[index], state.lang);
              const high = Math.round(data.daily.temperature_2m_max[index]);
              const low = Math.round(data.daily.temperature_2m_min[index]);
              const rain = data.daily.precipitation_probability_max?.[index];
              const label = new Date(`${date}T12:00:00`).toLocaleDateString(state.lang === "he" ? "he-IL" : state.lang, {
                weekday: "short",
              });
              return `<div class="forecast-day"><small>${escapeHtml(label)}</small><span>${cond.icon}</span><bdi dir="ltr">${high}°/${low}°</bdi>${
                Number.isFinite(rain) ? `<small>${escapeHtml(tf("rainChance", { n: rain }))}</small>` : ""
              }</div>`;
            })
            .join("")}</div>`
    }
  </article>`;
}

async function ensureWeather(destinationId) {
  const dest = destRecord(destinationId);
  if (!dest || state.weatherLoading[destinationId]) return;
  if (state.weather[destinationId]) return;
  state.weatherLoading[destinationId] = true;
  const data = await loadWeather(dest.lat, dest.lng);
  state.weatherLoading[destinationId] = false;
  if (data) state.weather[destinationId] = data;
  if (
    (state.sheet === "seasons" || state.sheet === "picker" || (!state.sheet && state.destination === destinationId)) &&
    (state.destination === destinationId || state.sheet === "seasons")
  ) {
    render();
  }
}

function pickerSheet() {
  const sub = state.destination ? destName(state.destination) : t("allThailand");
  return `<section class="sheet picker">
    <div class="sheet-head">
      <p class="sub">${sub}</p>
      <h2>${t("whatAreYouAfter")}</h2>
    </div>
    <div class="sheet-body">
      ${accountPill()}
      ${state.destination ? weatherBlock(state.destination) : ""}
      ${state.destination ? nextEventBlock(state.destination) : ""}
      <p class="label">${t("explore")}</p>
      <div class="menu-grid">
        ${visibleCategories()
          .map((cat) => {
            const count = categoryCount(cat);
            return `<button class="pick-tile" data-cat="${cat}">${icon(cat)}<span>${isolated(t(cat))}</span><small>${count}</small></button>`;
          })
          .join("")}
        <button class="pick-tile" data-action="favorites">${icon("heart")}<span>${isolated(t("favorites"))}</span><small>${state.favorites.length}</small></button>
      </div>
      <p class="label">${t("planTools")}</p>
      <div class="menu-grid">
        <button class="pick-tile" data-action="planner">${icon("trip")}<span>${isolated(t("tripPlanner"))}</span></button>
        <button class="pick-tile" data-action="seasons">${icon("season")}<span>${isolated(t("seasonGuide"))}</span></button>
        <button class="pick-tile" data-action="tools">${icon("tools")}<span>${isolated(t("travelTools"))}</span></button>
        <button class="pick-tile" data-action="events">${icon("events")}<span>${isolated(t("events"))}</span><small>${t("eventsHint")}</small></button>
        ${
          isStandaloneApp()
            ? ""
            : `<button class="pick-tile install-tile" data-action="install-app">${icon("install")}<span>${isolated(t("installSabai"))}</span><small>${t("installSabaiHint")}</small></button>`
        }
      </div>
      <p class="label">${t("community")}</p>
      <div class="menu-grid">
        <button class="pick-tile" data-action="friends">${icon("friends")}<span>${t("friends")}</span>${
          friendsState.pendingCount ? `<span class="badge">${friendsState.pendingCount}</span>` : ""
        }</button>
        <button class="pick-tile" data-action="suggest">${icon("suggest")}<span>${t("suggestPlace")}</span></button>
        <button class="pick-tile" data-action="photo-credits">${icon("camera")}<span>${t("photoCredits")}</span></button>
        <a class="pick-tile" href="/privacy.html" target="_blank" rel="noopener noreferrer">${icon("shield")}<span>${t("privacyPolicy")}</span></a>
        ${isOwner() ? `<button class="pick-tile" data-action="admin">${icon("chart")}<span>${t("adminTitle")}</span></button>` : ""}
      </div>
      ${state.destination ? transitBlock(state.destination) : ""}
    </div>
  </section>`;
}

function transitBlock(destinationId) {
  const legs = destinationTransit(destinationId);
  if (!legs.length) return "";
  return `<p class="label">${t("transit")}</p>
    ${legs
      .map(
        (leg) => `<article class="transit-card">
          <strong><bdi>${escapeHtml(destName(leg.from))}</bdi> <span dir="ltr">${transitArrow()}</span> <bdi>${escapeHtml(destName(leg.to))}</bdi></strong>
          ${transitLineHtml(leg)}
        </article>`
      )
      .join("")}`;
}

function monthChips(selected, attr) {
  return `<div class="chip-row">${Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return `<button type="button" class="chip ${selected === month ? "on" : ""}" data-${attr}="${month}">${escapeHtml(monthName(month, state.lang))}</button>`;
  }).join("")}</div>`;
}

function stayCard(day, previousDestination) {
  if (day.destination === previousDestination) return "";
  if (day.stayNote === "noBudgetStay") {
    return `<article class="stay-card" data-stay-day="${day.day}">
    <p class="label">${t("whereToStay")}</p>
    <p class="stay-note">${escapeHtml(t("noBudgetStay"))}</p>
    <small>${escapeHtml(destName(day.destination))}</small>
  </article>`;
  }
  if (!day.stayId) return "";
  const stay = PLACES.find((place) => place.id === day.stayId);
  if (!stay) return "";
  return `<article class="stay-card" data-stay-day="${day.day}">
    <p class="label">${t("whereToStay")}</p>
    <button type="button" data-place="${stay.id}">${placeNameHtml(stay)}</button>
    <small>${escapeHtml(destName(day.destination))}</small>
  </article>`;
}

function dayNotesBlock(day, readOnly) {
  const relaxed = !(day.placeIds || []).length;
  const noteText = relaxed ? t("relaxedDay") : day.notes;
  const open = Boolean(noteText) || Boolean(state.openNotes[day.day]);
  if (readOnly) return noteText ? `<p class="day-note">${escapeHtml(noteText)}</p>` : "";
  if (!open) {
    return `<button type="button" class="text-btn add-note" data-open-note="${day.day}">${t("addNote")}</button>`;
  }
  return `<label class="note-label">${t("dayNotes")}<textarea data-day-notes="${day.day}" rows="2">${escapeHtml(day.notes || "")}</textarea></label>`;
}

function tripDaysHtml(trip, { readOnly = false } = {}) {
  let previousDestination = "";
  return (trip.days || [])
    .map((day) => {
      const usedVenues = new Set(
        (day.placeIds || []).map((id) => venueKey(PLACES.find((place) => place.id === id) || id)),
      );
      const unused = [];
      for (const place of PLACES) {
        if (place.destination !== day.destination || place.category === "hotels") continue;
        if (day.placeIds.includes(place.id) || usedVenues.has(venueKey(place))) continue;
        unused.push(place);
        usedVenues.add(venueKey(place));
        if (unused.length >= 8) break;
      }
      const html = `${stayCard(day, previousDestination)}<article class="day-card" data-trip-day="${day.day}">
        <h3>${t("day")} ${day.day} · ${isolated(destName(day.destination))}</h3>
        ${dayNotesBlock(day, readOnly)}
        ${(day.placeIds || [])
          .map((id) => {
            const place = PLACES.find((item) => item.id === id);
            if (!place) return "";
            return `<div class="trip-place" data-trip-place="${day.day}:${place.id}"><button type="button" data-place="${place.id}">${placeNameHtml(place)}</button>${
              readOnly
                ? ""
                : `<button type="button" class="remove-place" data-remove-place="${day.day}:${place.id}" aria-label="${escapeAttr(t("removePlace"))}">×</button>`
            }</div>`;
          })
          .join("")}
        ${
          !readOnly && unused.length
            ? `<label class="note-label">${t("addPlace")}<select data-add-place="${day.day}"><option value="">${t("addPlace")}</option>${unused
                .map((place) => `<option value="${place.id}">${escapeHtml(placeText(place, "name"))}</option>`)
                .join("")}</select></label>`
            : ""
        }
        ${
          day.transit
            ? `<article class="transit-card"><strong>${t("transit")}</strong>${transitLineHtml(
                day.transit.airports ? day.transit : transitBetween(day.transit.from, day.transit.to) || day.transit,
              )}</article>`
            : ""
        }
      </article>`;
      previousDestination = day.destination;
      return html;
    })
    .join("");
}

function plannerSheet() {
  const trip = state.trip;
  return `<section class="sheet tall" data-sheet="planner">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("tripPlanner")}</h2>
    </div>
    <div class="sheet-body" id="planner-body">
      <p class="label">${t("tripLength")}</p>
      <div class="chip-row">${TRIP_LENGTHS.map((days) => `<button type="button" class="chip ${state.tripDays === days ? "on" : ""}" data-trip-days="${days}">${days} ${t("daysLabel")}</button>`).join("")}</div>
      <p class="label">${t("travelStyle")}</p>
      <div class="chip-row">${TRIP_STYLES.map((style) => `<button type="button" class="chip ${state.tripStyle === style ? "on" : ""}" data-trip-style="${style}">${t(style)}</button>`).join("")}</div>
      <p class="label">${t("travelMonth")}</p>
      ${monthChips(state.tripMonth, "trip-month")}
      <div class="kosher-row">
        <span>${t("kosherTrip")}</span>
        <button class="switch ${state.tripKosher ? "on" : ""}" data-action="trip-kosher" role="switch" aria-checked="${state.tripKosher}" aria-label="${t("kosherTrip")}"><span class="knob"></span></button>
      </div>
      <button type="button" class="auth-submit" data-action="generate-trip">${t("generateTrip")}</button>
      ${
        trip
          ? `<div id="trip-result">${tripDaysHtml(trip)}
            <div class="place-actions">
              <button type="button" class="action-btn primary" data-action="save-trip">${t("saveTrip")}</button>
              <button type="button" class="action-btn" data-action="share-trip">${t("shareTrip")}</button>
            </div>
            ${!isSignedIn() ? `<p class="auth-note">${t("localTripNote")}</p><button type="button" class="sign-in-review" data-action="account">${t("signInToSync")}</button>` : ""}</div>`
          : `<p class="empty">${t("emptyTrip")}</p>`
      }
      ${
        state.savedTrips.length
          ? `<p class="label">${t("savedTrips")}</p>${state.savedTrips
              .map((item) => `<button class="dest-item" data-load-trip="${item.id}">${escapeHtml(item.title || t("tripPlanner"))}<small>${(item.days || item.days_json || []).length} ${t("daysLabel")}</small></button>`)
              .join("")}`
          : ""
      }
    </div>
  </section>`;
}

function sharedTripSheet() {
  const trip = state.sharedTrip;
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("sharedTrip")}</h2>
      <p class="sub">${t("readOnlyTrip")}</p>
    </div>
    <div class="sheet-body">
      ${
        state.sharedTripError
          ? `<p class="empty">${escapeHtml(state.sharedTripError)}</p>
             <button type="button" class="auth-submit" data-action="close">${t("backToMap")}</button>`
          : trip
            ? `<h3 class="shared-title">${escapeHtml(trip.title || t("tripPlanner"))}</h3>
               ${tripDaysHtml(trip, { readOnly: true })}
               <button type="button" class="auth-submit" data-action="save-copy">${t("saveCopy")}</button>`
            : `<p class="empty">${t("sharedTrip")}</p>`
      }
    </div>
  </section>`;
}

function seasonsSheet() {
  const guide = monthGuide(state.seasonMonth);
  const labels = { andaman: t("andaman"), gulf: t("gulf"), north: t("north"), isan: t("isan"), central: t("central"), east: t("eastCoast") };
  const statusLabel = { peak: t("sunnyPeak"), shoulder: t("shoulder"), rainy: t("rainyMonsoon") };
  const liveDest = state.destination || "bangkok";
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("seasonGuide")}</h2>
      <p class="sub">${destName(liveDest)}</p>
    </div>
    <div class="sheet-body">
      ${weatherBlock(liveDest)}
      ${monthChips(state.seasonMonth, "season-month")}
      ${guide
        .map((row) => {
          const climate = monthlyClimate(row.region, state.seasonMonth);
          return `<article class="season-card ${row.status}">
            <div class="season-top"><strong>${labels[row.region]}</strong><span>${statusLabel[row.status]}</span></div>
            <p>${t("typicalWeather")}: ${ltr(`${climate.low}–${climate.high}°C`)}</p>
            <p>${row.destinations.map((id) => destName(id)).join(" · ")}</p>
          </article>`;
        })
        .join("")}
    </div>
  </section>`;
}

function convertFx() {
  const amount = Number(state.fxAmount);
  if (!Number.isFinite(amount)) return "";
  const toThb = (value, currency) => (currency === "THB" ? value : value / (state.fxRates[currency] || 1));
  const fromThb = (value, currency) => (currency === "THB" ? value : value * (state.fxRates[currency] || 1));
  return fromThb(toThb(amount, state.fxFrom), state.fxTo).toFixed(2);
}

function toolsSheet() {
  const result = convertFx();
  const currencies = ["THB", "ILS", "USD", "EUR"];
  const numbers = [
    ["touristPolice", "1155"],
    ["police", "191"],
    ["medical", "1669"],
    ["fire", "199"],
    ["embassy", "+66 2 204 9200"],
  ];
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("travelTools")}</h2>
    </div>
    <div class="sheet-body">
      <p class="label">${t("currency")}</p>
      <div class="fx-row">
        <input id="fx-amount" inputmode="decimal" value="${escapeAttr(state.fxAmount)}" aria-label="${t("amount")}" />
        <select id="fx-from">${currencies.map((code) => `<option ${state.fxFrom === code ? "selected" : ""}>${code}</option>`).join("")}</select>
        <span>→</span>
        <select id="fx-to">${currencies.map((code) => `<option ${state.fxTo === code ? "selected" : ""}>${code}</option>`).join("")}</select>
      </div>
      <p class="fx-result">${result} ${state.fxTo}</p>
      <p class="hint">${
        state.fxUpdated
          ? escapeHtml(tf("rateUpdated", { date: new Date(state.fxUpdated).toLocaleDateString(state.lang === "he" ? "he-IL" : state.lang) }))
          : t("rateOffline")
      }${state.fxLive ? "" : ` · ${t("rateOffline")}`}</p>
      <div class="fx-rates">
        ${["ILS", "USD", "EUR"]
          .map(
            (code) => `<label>${t("rate")} THB→${code}<input data-fx-rate="${code}" inputmode="decimal" value="${escapeAttr(String(state.fxRates[code]))}" /></label>`
          )
          .join("")}
      </div>
      <p class="label">${t("emergency")}</p>
      ${numbers
        .map(
          ([key, number]) => `<a class="emergency-row" href="tel:${number.replaceAll(" ", "")}"><span>${t(key)}</span><strong>${number}</strong></a>`
        )
        .join("")}
    </div>
  </section>`;
}

// Trip budget: stored on-device in THB (see budget.js), shown in the
// reader's currency (ILS in Hebrew, USD in English) like place prices.
function budgetCategoryLabel(category) {
  const key = {
    food: "catFood",
    transport: "catTransport",
    hotel: "catHotel",
    activities: "catActivities",
    shopping: "catShopping",
    other: "catOther",
  }[category];
  return t(key || "catOther");
}

function formatMoney(amount, currency) {
  const locale = state.lang === "he" ? "he-IL" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: Math.abs(amount) < 10 && amount % 1 !== 0 ? 2 : 0,
  }).format(amount);
}

function formatThbAsDisplay(thb) {
  const { code } = displayCurrency(state.lang);
  return formatMoney(fromThb(thb, code, state.fxRates), code);
}

function budgetSheet() {
  const { code } = displayCurrency(state.lang);
  const totals = budgetTotals(state.budget);
  const draft = state.budgetDraft;
  const today = new Date().toISOString().slice(0, 10);
  const budgetInputValue = totals.budgetThb
    ? String(Math.round(fromThb(totals.budgetThb, code, state.fxRates)))
    : "";
  const categoryRows = BUDGET_CATEGORIES.filter((cat) => totals.byCategory[cat] > 0)
    .map(
      (cat) => `<div class="budget-cat-row"><span>${escapeHtml(budgetCategoryLabel(cat))}</span><strong>${ltr(formatThbAsDisplay(totals.byCategory[cat]))}</strong></div>`,
    )
    .join("");
  const expenses = sortedExpenses(state.budget);
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("tripBudget")}</h2>
      <p class="sub">${t("budgetHint")}</p>
    </div>
    <div class="sheet-body">
      <article class="budget-summary">
        <div class="budget-numbers">
          <div><small>${t("spent")}</small><strong>${ltr(formatThbAsDisplay(totals.spentThb))}</strong></div>
          <div><small>${t("remaining")}</small><strong class="${totals.overBudget ? "budget-over" : ""}">${ltr(formatThbAsDisplay(totals.remainingThb))}</strong></div>
          <div><small>${t("totalBudget")}</small><strong>${totals.budgetThb ? ltr(formatThbAsDisplay(totals.budgetThb)) : "—"}</strong></div>
        </div>
        ${
          totals.budgetThb
            ? `<div class="budget-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(totals.progress * 100)}"><span class="${totals.overBudget ? "over" : ""}" style="width:${Math.round(totals.progress * 100)}%"></span></div>
               ${totals.overBudget ? `<p class="budget-over-note">${escapeHtml(tf("overBudget", { amount: formatThbAsDisplay(totals.spentThb - totals.budgetThb) }))}</p>` : ""}`
            : `<p class="hint">${t("budgetNoTotal")}</p>`
        }
      </article>
      <form class="auth-form budget-form" data-budget-form>
        <label>${t("totalBudget")} (${code})<input id="budget-total" inputmode="decimal" value="${escapeAttr(budgetInputValue)}" placeholder="0" /></label>
        <button type="submit" class="auth-submit">${t("setBudget")}</button>
      </form>
      <p class="label budget-label">${t("addExpense")}</p>
      <form class="auth-form budget-form" data-expense-form>
        <div class="budget-row">
          <label class="grow">${t("expenseAmount")}<input id="expense-amount" inputmode="decimal" value="${escapeAttr(draft.amount)}" placeholder="0" /></label>
          <label>${t("expenseCurrency")}<select id="expense-currency">${BUDGET_CURRENCIES.map((cur) => `<option value="${cur}" ${draft.currency === cur ? "selected" : ""}>${cur}</option>`).join("")}</select></label>
        </div>
        <div class="budget-row">
          <label class="grow">${t("expenseCategory")}<select id="expense-category">${BUDGET_CATEGORIES.map((cat) => `<option value="${cat}" ${draft.category === cat ? "selected" : ""}>${escapeHtml(budgetCategoryLabel(cat))}</option>`).join("")}</select></label>
          <label>${t("expenseDate")}<input id="expense-date" type="date" value="${escapeAttr(draft.date || today)}" /></label>
        </div>
        <label>${t("expenseNote")}<input id="expense-note" value="${escapeAttr(draft.note)}" placeholder="${escapeAttr(t("expenseNotePlaceholder"))}" maxlength="120" /></label>
        <button type="submit" class="auth-submit">${t("addExpense")}</button>
      </form>
      ${categoryRows ? `<p class="label budget-label">${t("byCategory")}</p>${categoryRows}` : ""}
      ${
        expenses.length
          ? expenses
              .map((expense) => {
                const original = formatMoney(expense.amount, expense.currency);
                const converted =
                  expense.currency === code ? "" : ` · ${formatThbAsDisplay(expense.thb)}`;
                const dateLabel = expense.date
                  ? new Date(`${expense.date}T12:00:00`).toLocaleDateString(
                      state.lang === "he" ? "he-IL" : "en-GB",
                      { day: "numeric", month: "short" },
                    )
                  : "";
                return `<article class="budget-expense">
                  <div class="grow">
                    <strong>${escapeHtml(budgetCategoryLabel(expense.category))}${expense.note ? ` · <span dir="auto">${escapeHtml(expense.note)}</span>` : ""}</strong>
                    <small>${escapeHtml(dateLabel)}</small>
                  </div>
                  <strong>${ltr(original + converted)}</strong>
                  <button type="button" class="remove-place" data-action="delete-expense" data-expense-id="${escapeAttr(expense.id)}" aria-label="${escapeAttr(t("deleteExpense"))}">×</button>
                </article>`;
              })
              .join("")
          : `<p class="empty">${t("budgetEmpty")}</p>`
      }
    </div>
  </section>`;
}

function suggestSheet() {
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("suggestPlace")}</h2>
    </div>
    <div class="sheet-body">
      ${
        !isSignedIn()
          ? `${valuePreview("suggest")}<p class="empty">${t("signInToSuggest")}</p><button type="button" class="auth-submit" data-action="account">${t("signIn")}</button>`
          : `<form class="auth-form" data-suggest-form>
              <label>${t("placeName")}<input id="suggest-name" value="${escapeAttr(state.suggestName)}" /></label>
              <label>${t("destination")}<select id="suggest-dest">${DESTINATIONS.map((dest) => `<option value="${dest.id}" ${state.suggestDest === dest.id ? "selected" : ""}>${destName(dest.id)}</option>`).join("")}</select></label>
              <label>${t("category")}<select id="suggest-cat">${CATEGORIES.map((cat) => `<option value="${cat}" ${state.suggestCat === cat ? "selected" : ""}>${t(cat)}</option>`).join("")}</select></label>
              <label>${t("whyGreat")}<textarea id="suggest-note" rows="3">${escapeHtml(state.suggestNote)}</textarea></label>
              <label>${t("mapsUrl")}<input id="suggest-maps" value="${escapeAttr(state.suggestMaps)}" /></label>
              <button type="submit" class="auth-submit" ${state.suggestBusy ? "disabled" : ""}>${t("submitSuggestion")}</button>
            </form>`
      }
    </div>
  </section>`;
}

function categorySheet() {
  const title = t(state.category);
  const sub = state.destination ? destName(state.destination) : t("allThailand");
  const places = filteredPlaces();
  const empty =
    state.category === "restaurants" && state.kosherOnly && !categoryBasePlaces().length
      ? t("kosherEmpty")
      : t("noFilterResults");
  return `<section class="sheet">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${title}</h2>
      <div class="sub-row">
        <p class="sub">${sub}</p>
        ${state.destination ? `<button class="clear-region" data-action="clear-region">${t("clearRegion")}</button>` : ""}
      </div>
      ${
        state.category === "restaurants"
          ? `<div class="kosher-row">
              <span>${t("kosher")}</span>
              <button class="switch ${state.kosherOnly ? "on" : ""}" data-action="kosher" role="switch" aria-checked="${state.kosherOnly}" aria-label="${t("kosher")}">
                <span class="knob"></span>
              </button>
            </div>`
          : ""
      }
      ${categoryFiltersHtml()}
    </div>
    <div class="sheet-body">
      ${places.length ? places.map(placeCard).join("") : `<p class="empty">${empty}</p>`}
    </div>
  </section>`;
}

// Honest caption under the detail photo: "Area photo" when the image shows
// the surroundings rather than the place itself, plus photographer credit
// when we have one recorded in photo-credits.json.
function areaPhotoTag(place) {
  return PHOTO_CREDITS[place.id]?.kind === "area" ? `<p class="area-photo-tag">${t("areaPhoto")}</p>` : "";
}

function photoCaption(place) {
  const credit = PHOTO_CREDITS[place.id];
  if (!credit) return "";
  const parts = [];
  if (credit.kind === "area") parts.push(t("areaPhoto"));
  if (credit.author) {
    parts.push(tf("photoBy", { author: credit.author, license: credit.license || "" }));
  }
  if (!parts.length) return "";
  return `<p class="photo-caption">${escapeHtml(parts.join(" · "))}</p>`;
}

function photoCreditsSheet() {
  const rows = PLACES.filter((place) => PHOTO_CREDITS[place.id])
    .map((place) => {
      const credit = PHOTO_CREDITS[place.id];
      const kind = credit.kind === "area" ? ` · ${t("areaPhoto")}` : "";
      const source = credit.sourceUrl
        ? ` · <a href="${escapeAttr(credit.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(credit.title || t("photoCredits"))}</a>`
        : "";
      return `<li><strong>${escapeHtml(placeText(place, "name"))}</strong>${escapeHtml(kind)}<br /><span dir="auto">${escapeHtml(credit.author || "")} · ${escapeHtml(credit.license || "")}</span>${source}</li>`;
    })
    .join("");
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("photoCredits")}</h2>
    </div>
    <div class="sheet-body">
      <p class="sub">${t("photoCreditsIntro")}</p>
      <ul class="credit-list">${rows}</ul>
    </div>
  </section>`;
}

function detailSheet() {
  const place = PLACES.find((p) => p.id === state.placeId);
  if (!place) return "";
  const price = placePrice(place, state.lang, state.fxRates);
  const hours = placeHours(place, state.lang);
  const hoursVerified = placeHoursVerified(place);
  const openStatus = placeOpenStatus(place);
  const chabad = chabadInfo(place, state.lang);
  const inTrip = tripHasPlace(state.trip, place);
  return `<section class="sheet">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
    </div>
    <div class="sheet-body detail">
      <img class="detail-photo card-photo" src="${escapeAttr(photoSrc(place))}" alt="" decoding="async" />
      ${photoCaption(place)}
      <div style="display:flex;justify-content:space-between;align-items:start;gap:8px">
        <h3>${placeNameHtml(place)}</h3>
        ${heartButton(place.id)}
      </div>
      <p class="area">${placeText(place, "area")}</p>
      ${hotelStarsHtml(place, "hotel-stars detail-stars")}
      <div class="place-actions">
        <a class="action-btn primary" href="${mapsUrl(place)}" target="_blank" rel="noopener noreferrer">${t("directions")}</a>
        <button type="button" class="action-btn" data-action="share">${t("share")}</button>
        <button type="button" class="action-btn trip-action${inTrip ? " in-trip" : ""}" data-action="add-to-trip" aria-pressed="${inTrip}">${inTrip ? t("inYourTrip") : t("addToTripPlanner")}</button>
      </div>
      ${price ? `<p class="meta-line"><span>${t("price")}</span>${ltr(price)}</p>` : ""}
      ${hours ? `<p class="meta-line"><span>${t("hours")}</span>${ltr(hours)}</p>` : ""}
      ${
        openStatus
          ? `<p class="open-status detail-status ${openStatus.state}"><span class="open-dot" aria-hidden="true"></span>${escapeHtml(openStatusLabel(openStatus))}</p>
      <p class="hours-note">${escapeHtml(tf("thailandTime", { time: openStatus.thailandTime }))} · ${escapeHtml(t(hoursVerified ? "hoursDisclaimerVerified" : "hoursDisclaimer"))}</p>`
          : hoursVerified
            ? `<p class="hours-note">${escapeHtml(t("hoursDisclaimerVerified"))}</p>`
            : ""
      }
      <p>${placeDisplayText(place, "description")}</p>
      ${
        chabad
          ? `<p class="label">${t("chabadInfoTitle")}</p>
      ${chabad.lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
      <p class="chabad-links">${
        chabad.registerUrl
          ? `<a href="${escapeAttr(chabad.registerUrl)}" target="_blank" rel="noopener noreferrer">${t("chabadRegister")}</a> · `
          : ""
      }<a href="${escapeAttr(chabad.sourceUrl)}" target="_blank" rel="noopener noreferrer">${t("chabadSource")}</a></p>`
          : ""
      }
      <p class="label">${t("neighborhood")}</p>
      <p>${placeDisplayText(place, "neighborhood")}</p>
      <p class="label">${t("tips")}</p>
      <p>${placeDisplayText(place, "tips")}</p>
      <div id="friend-recommend">${friendRecommendBadge()}</div>
      ${reviewsSection(t, state.lang)}
    </div>
    ${
      state.lightbox
        ? `<div class="photo-lightbox" data-action="close-photo">
            <button type="button" data-action="close-photo">${t("closePhoto")}</button>
            <img src="${escapeAttr(state.lightbox)}" alt="" />
          </div>`
        : ""
    }
  </section>`;
}

function favoritesSheet() {
  const places = PLACES.filter((p) => isFav(p.id));
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("favorites")}</h2>
      <p class="sub">${t("saved")}</p>
    </div>
    <div class="sheet-body">
      ${places.length ? places.map(placeCard).join("") : `<p class="empty">${t("savedEmpty")}</p>`}
    </div>
  </section>`;
}

function searchSheet() {
  const hits = searchHits(state.query);
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("search")}</h2>
      <input class="search-box" id="search-input" value="${escapeAttr(state.query)}" placeholder="${t("searchPlaceholder")}" />
    </div>
    <div class="sheet-body">
      ${
        !state.query.trim()
          ? `<p class="label">${t("searchTry")}</p>
             <div class="chip-row">${[destName("bangkok"), destName("koh-samui"), t("markets"), t("diving"), t("chabad")]
               .map((example) => `<button type="button" class="chip" data-search-example="${escapeAttr(example)}">${escapeHtml(example)}</button>`)
               .join("")}</div>`
          : `${hits.towns.length ? `<p class="label">${t("towns")}</p>` : ""}
             ${hits.towns
               .map((d) => `<button class="dest-item" data-dest="${d.id}">${destName(d.id)}</button>`)
               .join("")}
             ${hits.places.length ? `<p class="label">${t("places")}</p>` : ""}
             ${hits.places.map(placeCard).join("")}
             ${!hits.towns.length && !hits.places.length ? `<p class="empty">${t("noResults")}</p>` : ""}`
      }
    </div>
  </section>`;
}

function destinationsSheet() {
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("destinations")}</h2>
      <p class="sub">${t("allThailand")}</p>
    </div>
    <div class="sheet-body">
      <button class="dest-item" data-dest="all">${t("allThailand")}<small>${PLACES.length}</small></button>
      ${DESTINATIONS.map((d) => `<button class="dest-item" data-dest="${d.id}">${isolated(destName(d.id))}<small>${destinationCount(d.id)}</small></button>`).join("")}
    </div>
  </section>`;
}

function avatarHtml(profile, size = "", own = false) {
  const src = own ? avatarSrc(profile) : profile?.avatar_url || "";
  const name = publicName(profile) || t("traveler");
  const letter = escapeHtml((name.replace(/^@/, "").trim()[0] || "P").toUpperCase());
  if (src) return `<img class="avatar ${size}" src="${escapeAttr(src)}" alt="" />`;
  return `<span class="avatar-fallback ${size}">${letter}</span>`;
}

function accountPill() {
  const profile = profileState.profile;
  const signedIn = isSignedIn();
  const name = signedIn ? publicName(profile) || displayName() || t("traveler") : t("myProfile");
  const sub = signedIn ? t("editProfile") : t("signIn");
  return `<button type="button" class="account-pill" data-action="profile">
    ${avatarHtml(signedIn ? profile || { username: name.replace(/^@/, ""), avatar_url: "" } : { username: "P" }, "", signedIn)}
    <span><strong>${escapeHtml(name)}</strong><small>${escapeHtml(sub)}</small></span>
  </button>`;
}

function valuePreview(kind, limit = 3) {
  const keys = {
    profile: ["previewProfile1", "previewProfile2", "previewProfile3"],
    friends: ["previewFriends1", "previewFriends2", "previewFriends3"],
    suggest: ["previewSuggest1", "previewSuggest2", "previewSuggest3"],
  }[kind] || [];
  if (!keys.length) return "";
  return `<ul class="value-preview">${keys
    .slice(0, limit)
    .map((key) => `<li>${t(key)}</li>`)
    .join("")}</ul>`;
}

function signInCta(messageKey, previewKind = "") {
  return `${previewKind ? valuePreview(previewKind) : ""}<p class="empty">${t(messageKey)}</p>
    <button type="button" class="google-btn" data-action="google" ${state.authBusy ? "disabled" : ""}>${t("continueGoogle")}</button>
    <div class="auth-tabs" role="tablist">
      <button type="button" role="tab" data-auth-tab="signin" class="${state.authTab === "signin" ? "active" : ""}">${t("signIn")}</button>
      <button type="button" role="tab" data-auth-tab="signup" class="${state.authTab === "signup" ? "active" : ""}">${t("createAccount")}</button>
    </div>
    <form class="auth-form" data-auth-form>
      ${
        state.authTab === "signup"
          ? `<label>${t("yourName")}<input id="auth-name" name="name" autocomplete="name" value="${escapeAttr(state.authName)}" /></label>`
          : ""
      }
      <label>${t("email")}<input id="auth-email" name="email" type="email" autocomplete="email" value="${escapeAttr(state.authEmail)}" /></label>
      <label>${t("password")}<input id="auth-password" name="password" type="password" autocomplete="${state.authTab === "signup" ? "new-password" : "current-password"}" value="${escapeAttr(state.authPassword)}" /></label>
      ${state.authError ? `<p class="auth-error">${escapeHtml(state.authError)}</p>` : ""}
      ${state.authNote ? `<p class="auth-note">${escapeHtml(state.authNote)}</p>` : ""}
      ${!supabaseConfigured ? `<p class="auth-note">${t("authUnavailable")}</p>` : ""}
      <button type="submit" class="auth-submit" ${state.authBusy ? "disabled" : ""}>${
        state.authBusy ? (state.authTab === "signup" ? t("creatingAccount") : t("signingIn")) : state.authTab === "signup" ? t("createAccount") : t("signIn")
      }</button>
    </form>`;
}

function friendRecommendBadge() {
  const recs = friendRecommendations(reviewState.items, 4);
  if (!recs.length) return "";
  const first = recs[0].name || t("traveler");
  const label = recs.length > 1 ? tf("recommendedByMany", { name: first }) : tf("recommendedBy", { name: first });
  return `<p class="friend-badge">${escapeHtml(label)}</p>`;
}

function compactProfileSignIn() {
  return `${valuePreview("profile", 2)}
    <button type="button" class="google-btn" data-action="google" ${state.authBusy ? "disabled" : ""}>${t("continueGoogle")}</button>
    <button type="button" class="email-btn" data-action="toggle-profile-email">${t("continueEmail")}</button>
    ${
      state.profileEmailOpen
        ? `<div class="auth-tabs" role="tablist">
            <button type="button" role="tab" data-auth-tab="signin" class="${state.authTab === "signin" ? "active" : ""}">${t("signIn")}</button>
            <button type="button" role="tab" data-auth-tab="signup" class="${state.authTab === "signup" ? "active" : ""}">${t("createAccount")}</button>
          </div>
          <form class="auth-form" data-auth-form>
            ${
              state.authTab === "signup"
                ? `<label>${t("yourName")}<input id="auth-name" name="name" autocomplete="name" value="${escapeAttr(state.authName)}" /></label>`
                : ""
            }
            <label>${t("email")}<input id="auth-email" name="email" type="email" autocomplete="email" value="${escapeAttr(state.authEmail)}" /></label>
            <label>${t("password")}<input id="auth-password" name="password" type="password" autocomplete="${state.authTab === "signup" ? "new-password" : "current-password"}" value="${escapeAttr(state.authPassword)}" /></label>
            ${state.authError ? `<p class="auth-error">${escapeHtml(state.authError)}</p>` : ""}
            ${state.authNote ? `<p class="auth-note">${escapeHtml(state.authNote)}</p>` : ""}
            ${!supabaseConfigured ? `<p class="auth-note">${t("authUnavailable")}</p>` : ""}
            <button type="submit" class="auth-submit" ${state.authBusy ? "disabled" : ""}>${
              state.authBusy ? (state.authTab === "signup" ? t("creatingAccount") : t("signingIn")) : state.authTab === "signup" ? t("createAccount") : t("signIn")
            }</button>
          </form>`
        : `${state.authError ? `<p class="auth-error">${escapeHtml(state.authError)}</p>` : ""}${
            state.authNote ? `<p class="auth-note">${escapeHtml(state.authNote)}</p>` : ""
          }${!supabaseConfigured ? `<p class="auth-note">${t("authUnavailable")}</p>` : ""}`
    }`;
}

function profileSheet() {
  const signedIn = isSignedIn();
  const profile = profileState.profile;
  const draft = profileState.draft;
  const statusLen = String(draft.status_text || "").length;
  const display = publicName(profile) || displayName() || t("traveler");
  return `<section class="sheet compact profile-sheet${state.profileEditOpen ? " is-editing" : ""}${state.profileEmailOpen ? " is-email" : ""}" data-sheet="profile">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("myProfile")}</h2>
    </div>
    <div class="sheet-body">
      ${
        !signedIn
          ? compactProfileSignIn()
          : profileState.loading
            ? `<p class="empty">${t("loadingProfile")}</p>`
            : profileState.error
              ? `<p class="empty">${t("profileLoadError")}</p>`
              : `<div class="profile-card">
                  <label class="avatar-hit" aria-label="${escapeAttr(t("changePhoto"))}">
                    ${avatarHtml({ ...profile, avatar_url: avatarSrc(profile) }, "avatar-md", true)}
                    <input id="avatar-input" type="file" accept="image/jpeg,image/png,image/webp" />
                  </label>
                  <div class="profile-card-copy">
                    <h3>${escapeHtml(display)}</h3>
                    ${
                      profile?.status_text
                        ? `<p class="profile-status" dir="auto">${escapeHtml(profile.status_text)}</p>`
                        : ""
                    }
                    ${
                      profile?.share_location && profile.current_location
                        ? `<p><span class="loc-pill">${escapeHtml(destName(profile.current_location))}</span></p>`
                        : ""
                    }
                  </div>
                </div>
                <div class="stat-row compact-stats">
                  <button type="button" class="stat-pill stat-link" data-action="friends" aria-label="${escapeAttr(friendsState.pendingCount ? `${t("friends")} · ${pendingRequestsLabel()}` : t("friends"))}">${friendsState.accepted.length} <span>${t("friendsCount")}</span>${pendingBadge("stat-badge")}</button>
                  <button type="button" class="stat-pill stat-link" data-action="my-reviews" aria-label="${escapeAttr(t("myReviews"))}">${profileState.reviewCount} <span>${t("reviewsCount")}</span></button>
                </div>
                ${
                  friendsState.pendingCount
                    ? `<button type="button" class="request-notice" data-action="friends">${icon("friends")}<span>${escapeHtml(pendingRequestsLabel())}</span></button>`
                    : ""
                }
                <button type="button" class="edit-profile-toggle" data-action="toggle-profile-edit" aria-expanded="${state.profileEditOpen}">${t("editProfile")}</button>
                ${
                  state.profileEditOpen
                    ? `<form class="profile-form" data-profile-form>
                  <label>${t("username")}<input id="profile-username" maxlength="24" value="${escapeAttr(draft.username)}" /><span class="hint">${t("usernameHint")}</span></label>
                  <label>${t("shortStatus")}<textarea id="profile-status" maxlength="100" dir="auto" placeholder="${escapeAttr(t("statusPlaceholder"))}">${escapeHtml(draft.status_text)}</textarea></label>
                  <p class="char-count" id="status-count">${statusLen}/100</p>
                  <div class="kosher-row">
                    <span>${t("shareLocation")}</span>
                    <button type="button" class="switch ${draft.share_location ? "on" : ""}" data-action="share-location" role="switch" aria-checked="${draft.share_location}" aria-label="${t("shareLocation")}"><span class="knob"></span></button>
                  </div>
                  <p class="hint">${t("shareLocationHint")}</p>
                  <label>${t("currentLocation")}
                    <select id="profile-location">
                      <option value="">${t("chooseDestination")}</option>
                      ${DESTINATIONS.map((dest) => `<option value="${dest.id}" ${draft.current_location === dest.id ? "selected" : ""}>${destName(dest.id)}</option>`).join("")}
                    </select>
                  </label>
                  ${profileState.note ? `<p class="auth-note">${escapeHtml(profileState.note)}</p>` : ""}
                  <button type="submit" class="auth-submit" ${profileState.saving ? "disabled" : ""}>${t("saveProfile")}</button>
                </form>`
                    : profileState.note
                      ? `<p class="auth-note">${escapeHtml(profileState.note)}</p>`
                      : ""
                }
                <div class="profile-footer">
                  <button type="button" class="text-btn sign-out-link" data-action="sign-out">${t("signOut")}</button>
                </div>`
      }
    </div>
  </section>`;
}

function personLine(person, fallback = "") {
  const name = publicName(person) || fallback || t("traveler");
  return `<div class="friend-row">
    ${avatarHtml(person || { username: name.replace(/^@/, "") })}
    <div class="grow"><strong>${escapeHtml(name)}</strong>${person?.status_text ? `<small dir="auto">${escapeHtml(person.status_text)}</small>` : ""}</div>
  </div>`;
}

function friendsSheet() {
  const signedIn = isSignedIn();
  // Incoming requests go first when there are any, so someone who was sent a
  // request sees it (and Accept/Decline) immediately instead of below search.
  // With none, the section keeps its usual place with the empty text.
  const incomingSection = `<div class="incoming-requests">
              <p class="label">${t("incomingRequests")}${friendsState.incoming.length ? ` · ${escapeHtml(pendingRequestsLabel(friendsState.incoming.length))}` : ""}</p>
              ${
                friendsState.incoming.length
                  ? friendsState.incoming
                      .map((row) => {
                        const person = friendsState.people[row.friendId];
                        return `<article class="friend-card request-card">${personLine(person)}<div class="friend-actions">
                          <button type="button" class="mini-btn primary" data-accept="${row.id}">${t("accept")}</button>
                          <button type="button" class="mini-btn" data-decline="${row.id}">${t("decline")}</button>
                        </div></article>`;
                      })
                      .join("")
                  : `<p class="empty">${t("noIncoming")}</p>`
              }
              </div>`;
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("friends")}</h2>
    </div>
    <div class="sheet-body">
      ${
        !signedIn
          ? signInCta("signInForFriends", "friends")
          : friendsState.loading
            ? `<p class="empty">${t("loadingFriends")}</p>`
            : `${friendsState.error ? `<p class="empty">${t("friendsLoadError")}</p>` : ""}
              ${friendsState.incoming.length ? incomingSection : ""}
              <p class="label">${t("whereFriendsAre")}</p>
              ${
                friendsState.locations.length
                  ? `<div class="location-strip">${friendsState.locations
                      .map(
                        (person) => `<button type="button" class="location-chip" data-friend-dest="${escapeAttr(person.current_location)}">
                          ${avatarHtml(person)}
                          <strong>${escapeHtml(publicName(person) || t("traveler"))}</strong>
                          <span class="loc-pill">${escapeHtml(destName(person.current_location))}</span>
                          ${person.status_text ? `<small dir="auto">${escapeHtml(person.status_text)}</small>` : ""}
                        </button>`,
                      )
                      .join("")}</div>`
                  : `<p class="empty">${t("noFriendLocations")}</p>`
              }
              <p class="label">${t("addFriends")}</p>
              <div class="friend-search">
                <label>${t("searchFriends")}<input id="friend-search" value="${escapeAttr(friendsState.query)}" placeholder="${escapeAttr(t("searchFriendsPlaceholder"))}" /></label>
              </div>
              <div class="place-actions">
                <button type="button" class="action-btn" data-action="copy-invite">${t("copyInvite")}</button>
                <button type="button" class="action-btn primary" data-action="share-invite">${t("shareInvite")}</button>
              </div>
              ${
                friendsState.query.trim().length >= 2
                  ? friendsState.results.length
                    ? friendsState.results
                        .map((person) => {
                          const rel = friendsState.friendships.find(
                            (row) => row.requester_id === person.id || row.addressee_id === person.id,
                          );
                          const action =
                            rel?.status === "accepted"
                              ? `<span class="hint">${t("alreadyFriends")}</span>`
                              : rel?.status === "pending"
                                ? `<span class="hint">${t("requestPending")}</span>`
                                : `<button type="button" class="mini-btn primary" data-add-friend="${person.id}">${t("addFriend")}</button>`;
                          return `<article class="friend-card">${personLine(person)}${action}</article>`;
                        })
                        .join("")
                    : `<p class="empty">${t("noFriendResults")}</p>`
                  : ""
              }
              ${friendsState.incoming.length ? "" : incomingSection}
              <p class="label">${t("sentRequests")}</p>
              ${
                friendsState.outgoing.length
                  ? friendsState.outgoing
                      .map((row) => {
                        const person = friendsState.people[row.friendId];
                        return `<article class="friend-card">${personLine(person)}<div class="friend-actions">
                          <button type="button" class="mini-btn" data-cancel-request="${row.id}">${t("cancelRequest")}</button>
                        </div></article>`;
                      })
                      .join("")
                  : `<p class="empty">${t("noSent")}</p>`
              }
              <p class="label">${t("currentFriends")}</p>
              ${
                friendsState.accepted.length
                  ? friendsState.accepted
                      .map((row) => {
                        const person = friendsState.people[row.friendId];
                        return `<article class="friend-card">${personLine(person)}<div class="friend-actions">
                          <button type="button" class="mini-btn danger" data-remove-friend="${row.id}">${t("removeFriend")}</button>
                        </div></article>`;
                      })
                      .join("")
                  : `<p class="empty">${t("noFriends")}</p>`
              }
              <p class="label">${t("friendsFeed")}</p>
              ${
                friendsState.feed.filter((item) => !isHiddenReview(item.id)).length
                  ? friendsState.feed
                      .filter((item) => !isHiddenReview(item.id))
                      .map((item) => {
                        const person = friendsState.people[item.user_id];
                        const place = PLACES.find((entry) => entry.id === item.place_id);
                        const photos = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
                        return `<article class="feed-card" ${place ? `data-place="${escapeAttr(place.id)}"` : ""}>
                          <div class="feed-top">
                            ${avatarHtml(person || { username: String(item.author_name || "").replace(/^@/, "") })}
                            <div class="grow">
                              <strong>${escapeHtml(publicName(person) || item.author_name || t("traveler"))}</strong>
                              ${reviewStarsHtml(item.rating)}
                            </div>
                          </div>
                          <p>${escapeHtml(place ? placeText(place, "name") : t("placeNoLongerListed"))}${place ? ` · ${escapeHtml(destName(place.destination))}` : ""}</p>
                          ${item.comment ? `<p dir="auto">${escapeHtml(item.comment)}</p>` : ""}
                          ${
                            photos.length
                              ? `<div class="review-photos">${photos
                                  .map((url) => `<img src="${escapeAttr(url)}" alt="" loading="lazy" decoding="async" />`)
                                  .join("")}</div>`
                              : ""
                          }
                          <time>${escapeHtml(new Date(item.created_at).toLocaleDateString())}</time>
                          ${reportButtonHtml(t, item)}
                          ${reportPanelHtml(t, item)}
                        </article>`;
                      })
                      .join("")
                  : `<p class="empty">${t("noFriendsFeed")}</p>`
              }`
      }
    </div>
  </section>`;
}

function myReviewsSheet() {
  const signedIn = isSignedIn();
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("myReviews")}</h2>
    </div>
    <div class="sheet-body">
      ${
        !signedIn
          ? signInCta("signInForMyReviews")
          : myReviewsState.loading
            ? `<p class="empty">${t("loadingReviews")}</p>`
            : myReviewsState.error
              ? `<p class="empty">${t("reviewsLoadError")}</p>
                 <button type="button" class="auth-submit" data-action="retry-my-reviews">${t("retry")}</button>`
              : !myReviewsState.items.length
                ? `<p class="empty">${t("noMyReviews")}</p>`
                : myReviewsState.items
                    .map((item) => {
                      const place = PLACES.find((entry) => entry.id === item.place_id);
                      const photos = Array.isArray(item.photos) ? item.photos.filter(Boolean) : [];
                      const title = place ? placeText(place, "name") : t("placeNoLongerListed");
                      const placeLine = place
                        ? `<button type="button" class="my-review-place" data-place="${escapeAttr(place.id)}"><strong>${escapeHtml(title)}</strong><span>${escapeHtml(destName(place.destination))}</span></button>`
                        : `<strong>${escapeHtml(title)}</strong>`;
                      const editing = state.editingReviewId === item.id;
                      const confirmingDelete = state.confirmDeleteReviewId === item.id;
                      const busy = state.editReviewBusy || state.deleteReviewBusy;
                      const editForm = `<form class="review-form my-review-edit" data-edit-review-form>
                          <p class="label">${t("yourRating")}</p>
                          ${reviewStarsPickerHtml(state.editReviewRating)}
                          <label class="label" for="edit-review-text">${t("yourReview")}</label>
                          <textarea id="edit-review-text" dir="auto" maxlength="800" placeholder="${escapeAttr(t("reviewPlaceholder"))}">${escapeHtml(state.editReviewText)}</textarea>
                          <div class="review-actions">
                            <button type="button" class="photo-btn" data-action="cancel-edit-review" ${state.editReviewBusy ? "disabled" : ""}>${t("cancelEdit")}</button>
                            <button type="submit" class="submit-review" ${state.editReviewBusy ? "disabled" : ""}>${state.editReviewBusy ? t("savingReview") : t("saveReviewChanges")}</button>
                          </div>
                          ${state.editReviewMessage ? `<p class="review-note">${escapeHtml(state.editReviewMessage)}</p>` : ""}
                        </form>`;
                      const deleteConfirm = `<div class="delete-confirm" role="alertdialog" aria-label="${escapeAttr(t("deleteReviewConfirm"))}">
                          <strong>${t("deleteReviewConfirm")}</strong>
                          <p>${t("deleteReviewBody")}</p>
                          <div class="review-actions">
                            <button type="button" class="photo-btn" data-action="cancel-delete-review" ${state.deleteReviewBusy ? "disabled" : ""}>${t("cancelEdit")}</button>
                            <button type="button" class="submit-review danger" data-action="confirm-delete-review" data-review-id="${escapeAttr(item.id)}" ${state.deleteReviewBusy ? "disabled" : ""}>${state.deleteReviewBusy ? t("deletingReview") : t("deleteReview")}</button>
                          </div>
                          ${state.deleteReviewMessage ? `<p class="review-note">${escapeHtml(state.deleteReviewMessage)}</p>` : ""}
                        </div>`;
                      return `<article class="review-card my-review-card">
                        <div class="review-top">
                          ${placeLine}
                          ${editing ? "" : reviewStarsHtml(item.rating)}
                        </div>
                        <time datetime="${escapeAttr(item.created_at)}">${escapeHtml(formatReviewDate(item.created_at, state.lang))}</time>
                        ${editing ? editForm : item.comment ? `<p dir="auto">${escapeHtml(item.comment)}</p>` : ""}
                        ${
                          photos.length
                            ? `<div class="review-photos">${photos
                                .map((url) => `<img class="my-review-photo" src="${escapeAttr(url)}" alt="" loading="lazy" decoding="async" />`)
                                .join("")}</div>`
                            : ""
                        }
                        ${
                          confirmingDelete
                            ? deleteConfirm
                            : editing
                              ? ""
                              : `<div class="my-review-actions">
                                  <button type="button" class="text-action" data-action="edit-review" data-review-id="${escapeAttr(item.id)}" ${busy ? "disabled" : ""}>${t("editReview")}</button>
                                  <button type="button" class="text-action danger" data-action="delete-review" data-review-id="${escapeAttr(item.id)}" ${busy ? "disabled" : ""}>${t("deleteReview")}</button>
                                </div>`
                        }
                      </article>`;
                    })
                    .join("")
      }
    </div>
  </section>`;
}

function inviteSheet() {
  const profile = friendsState.inviteProfile;
  const status = friendsState.inviteStatus;
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("inviteTitle")}</h2>
    </div>
    <div class="sheet-body">
      ${
        status === "missing" || status === "unavailable"
          ? `<p class="empty">${t("inviteMissing")}</p>
             <div class="place-actions">
               <button type="button" class="action-btn primary" data-action="friends">${t("searchFriendsCta")}</button>
               <button type="button" class="action-btn" data-action="close">${t("backToMap")}</button>
             </div>`
          : `<article class="invite-card">
              ${personLine(profile, friendsState.inviteHandle)}
              <h3>${escapeHtml(publicName(profile) || friendsState.inviteHandle || t("traveler"))}</h3>
              <p>${escapeHtml(tf("inviteBody", { name: publicName(profile) || friendsState.inviteHandle || t("traveler") }))}</p>
              ${
                status === "self"
                  ? `<p class="empty">${t("cannotAddSelf")}</p>`
                  : status === "already"
                    ? `<p class="empty">${t("alreadyFriends")}</p>`
                    : status === "pending"
                      ? `<p class="empty">${t("requestPending")}</p>`
                      : status === "signin" || !isSignedIn()
                        ? signInCta("inviteSignIn")
                        : `<button type="button" class="auth-submit" data-action="accept-invite" ${friendsState.inviteBusy ? "disabled" : ""}>${
                            status === "incoming" ? t("accept") : t("sendFriendRequest")
                          }</button>`
              }
            </article>`
      }
    </div>
  </section>`;
}

function accountSheet() {
  const signedIn = isSignedIn();
  const user = authState.user;
  return `<section class="sheet compact auth-sheet" data-sheet="account">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("account")}</h2>
    </div>
    <div class="sheet-body">
      ${
        signedIn
          ? `<div class="account-card">
              <p class="account-kicker">${t("signedInAs")}</p>
              <h3>${escapeHtml(publicName(profileState.profile) || displayName(user) || t("traveler"))}</h3>
              <p class="account-email">${escapeHtml(user?.email || "")}</p>
              <button type="button" class="auth-submit" data-action="profile">${t("myProfile")}</button>
              <button type="button" class="auth-submit" data-action="sign-out">${t("signOut")}</button>
            </div>`
          : `<button type="button" class="google-btn" data-action="google" ${state.authBusy ? "disabled" : ""}>${t("continueGoogle")}</button>
            <div class="auth-tabs" role="tablist">
              <button type="button" role="tab" data-auth-tab="signin" class="${state.authTab === "signin" ? "active" : ""}">${t("signIn")}</button>
              <button type="button" role="tab" data-auth-tab="signup" class="${state.authTab === "signup" ? "active" : ""}">${t("createAccount")}</button>
            </div>
            <form class="auth-form" data-auth-form>
              ${
                state.authTab === "signup"
                  ? `<label>${t("yourName")}<input id="auth-name" name="name" autocomplete="name" value="${escapeAttr(state.authName)}" /></label>`
                  : ""
              }
              <label>${t("email")}<input id="auth-email" name="email" type="email" autocomplete="email" value="${escapeAttr(state.authEmail)}" /></label>
              <label>${t("password")}<input id="auth-password" name="password" type="password" autocomplete="${state.authTab === "signup" ? "new-password" : "current-password"}" value="${escapeAttr(state.authPassword)}" /></label>
              ${state.authError ? `<p class="auth-error">${escapeHtml(state.authError)}</p>` : ""}
              ${state.authNote ? `<p class="auth-note">${escapeHtml(state.authNote)}</p>` : ""}
              ${!supabaseConfigured ? `<p class="auth-note">${t("authUnavailable")}</p>` : ""}
              <button type="submit" class="auth-submit" ${state.authBusy ? "disabled" : ""}>${
                state.authBusy ? (state.authTab === "signup" ? t("creatingAccount") : t("signingIn")) : state.authTab === "signup" ? t("createAccount") : t("signIn")
              }</button>
            </form>`
      }
    </div>
  </section>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
}

// --- Events: big parties and festivals (data/logic in events.js) ---

function eventText(event, field) {
  return event[field]?.[state.lang] || event[field]?.en || "";
}

function formatEventDate(isoDay) {
  const [y, m, d] = isoDay.split("-").map(Number);
  return new Intl.DateTimeFormat(state.lang === "he" ? "he-IL" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function eventDateLabel(event, next, todayIso) {
  if (!next) return event.typical ? eventText(event, "typical") : t("eventDateTba");
  const range =
    next.end && next.end !== next.start
      ? `${formatEventDate(next.start)} – ${formatEventDate(next.end)}`
      : formatEventDate(next.start);
  const days = daysUntil(next.start, todayIso);
  const countdown =
    days <= 0 && daysUntil(next.end || next.start, todayIso) >= 0
      ? t("eventToday")
      : days === 1
        ? t("eventTomorrow")
        : tf("eventInDays", { n: days });
  return `${range} · ${countdown}`;
}

function eventPriceLabel(event) {
  if (!event.priceThb) return "";
  if (event.priceThb === "Free") return t("eventFree");
  return convertPriceText(event.priceThb, state.lang, state.fxRates);
}

function eventCard(event, next, todayIso) {
  const price = eventPriceLabel(event);
  return `<button type="button" class="event-card" data-action="open-event" data-event-id="${escapeAttr(event.id)}">
    <span class="event-top"><strong>${escapeHtml(eventText(event, "name"))}</strong><span class="event-cat">${t(event.category === "party" ? "eventsParties" : "eventsFestivals")}</span></span>
    <span class="event-when">${escapeHtml(eventDateLabel(event, next, todayIso))}</span>
    <span class="event-where">${escapeHtml(destName(event.destination))} · ${escapeHtml(eventText(event, "venue"))}${price ? ` · ${escapeHtml(price)}` : ""}</span>
    ${event.expected && next ? `<span class="event-expected">${t("eventExpected")}</span>` : ""}
  </button>`;
}

function eventsSheet() {
  const todayIso = bangkokToday();
  const rows = upcomingEvents(todayIso, state.eventFilter);
  const filters = [
    ["all", "eventsAll"],
    ["party", "eventsParties"],
    ["festival", "eventsFestivals"],
  ];
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("events")}</h2>
      <p class="sub">${t("eventsHint")}</p>
    </div>
    <div class="sheet-body">
      <div class="chip-row">${filters
        .map(
          ([value, key]) =>
            `<button type="button" class="chip ${state.eventFilter === value ? "on" : ""}" data-action="event-filter" data-filter="${value}">${t(key)}</button>`,
        )
        .join("")}</div>
      ${rows.map(({ event, next }) => eventCard(event, next, todayIso)).join("")}
      <p class="hint">${t("eventsDisclaimer")}</p>
    </div>
  </section>`;
}

function eventDetailSheet() {
  const event = EVENTS.find((item) => item.id === state.eventId);
  if (!event) return eventsSheet();
  const todayIso = bangkokToday();
  const next = nextOccurrence(event, todayIso);
  const price = eventPriceLabel(event);
  const upcoming = (event.occurrences || [])
    .filter((occ) => daysUntil(occ.end || occ.start, todayIso) >= 0)
    .slice(0, 6);
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${escapeHtml(eventText(event, "name"))}</h2>
      <p class="sub">${escapeHtml(destName(event.destination))} · ${escapeHtml(eventText(event, "venue"))}</p>
    </div>
    <div class="sheet-body">
      <p class="event-when big">${escapeHtml(eventDateLabel(event, next, todayIso))}</p>
      ${event.expected && next ? `<p class="event-expected">${t("eventExpected")}</p>` : ""}
      ${price ? `<p><strong>${t("eventPrice")}:</strong> ${escapeHtml(price)}</p>` : ""}
      <p>${escapeHtml(convertPriceText(eventText(event, "description"), state.lang, state.fxRates))}</p>
      <p class="label">${t("tips")}</p>
      <p>${escapeHtml(convertPriceText(eventText(event, "tips"), state.lang, state.fxRates))}</p>
      ${
        upcoming.length > 1
          ? `<p class="label">${t("events")}</p><ul class="event-dates">${upcoming
              .map(
                (occ) =>
                  `<li>${escapeHtml(occ.end && occ.end !== occ.start ? `${formatEventDate(occ.start)} – ${formatEventDate(occ.end)}` : formatEventDate(occ.start))}</li>`,
              )
              .join("")}</ul>`
          : ""
      }
      <div class="place-actions">
        <button type="button" class="action-btn trip-action" data-action="add-event-to-trip">${t("addToTripPlanner")}</button>
        ${event.link ? `<a class="action-btn" href="${escapeAttr(event.link)}" target="_blank" rel="noopener noreferrer">${t("eventOfficialSite")}</a>` : ""}
      </div>
      <p class="hint">${t("eventsDisclaimer")}</p>
    </div>
  </section>`;
}

// Small banner on a destination's menu: its next big event, if any.
function nextEventBlock(destinationId) {
  const row = nextEventForDestination(destinationId, bangkokToday());
  if (!row) return "";
  return `<button type="button" class="event-banner" data-action="open-event" data-event-id="${escapeAttr(row.event.id)}">
    <span class="label">${t("nextEventHere")}</span>
    <strong>${escapeHtml(eventText(row.event, "name"))}</strong>
    <span>${escapeHtml(eventDateLabel(row.event, row.next, bangkokToday()))}</span>
  </button>`;
}

function sheetHtml() {
  if (state.sheet === "picker") return pickerSheet();
  if (state.sheet === "category") return categorySheet();
  if (state.sheet === "detail") return detailSheet();
  if (state.sheet === "favorites") return favoritesSheet();
  if (state.sheet === "search") return searchSheet();
  if (state.sheet === "account") return accountSheet();
  if (state.sheet === "destinations") return destinationsSheet();
  if (state.sheet === "planner") return plannerSheet();
  if (state.sheet === "shared-trip") return sharedTripSheet();
  if (state.sheet === "seasons") return seasonsSheet();
  if (state.sheet === "tools") return toolsSheet();
  if (state.sheet === "suggest") return suggestSheet();
  if (state.sheet === "profile") return profileSheet();
  if (state.sheet === "friends") return friendsSheet();
  if (state.sheet === "my-reviews") return myReviewsSheet();
  if (state.sheet === "invite") return inviteSheet();
  if (state.sheet === "photo-credits") return photoCreditsSheet();
  if (state.sheet === "install") return installSheet();
  if (state.sheet === "budget") return budgetSheet();
  if (state.sheet === "events") return eventsSheet();
  if (state.sheet === "event-detail") return eventDetailSheet();
  if (state.sheet === "admin" && isOwner())
    return adminSheetHtml(t, {
      lang: state.lang,
      placeName: (id) => {
        const place = PLACES.find((item) => item.id === id);
        return place ? placeText(place, "name") : id || "—";
      },
    });
  return "";
}

let renderedSheet = null;

function currentSheetBody() {
  return document.querySelector(".sheet .sheet-body");
}

function restoreSheetScroll(scrollTop) {
  const body = currentSheetBody();
  if (body) body.scrollTop = scrollTop;
}

function render() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "he" ? "rtl" : "ltr";
  const metaDescription = state.lang === "he" ? "Pin & Fly — מדריך טיולים. סמנו. טוסו לשם." : "Pin & Fly — a curated travel guide. Pin it. Fly there.";
  document.querySelector('meta[name="description"]')?.setAttribute("content", metaDescription);
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", metaDescription);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", "Pin & Fly");
  const previousBody = currentSheetBody();
  const keepSheetScroll = Boolean(previousBody && renderedSheet && renderedSheet === state.sheet);
  const sheetScroll = keepSheetScroll ? previousBody.scrollTop : 0;
  app.innerHTML = `<div class="phone map">
    <div class="map-stage">
      <div class="map-world" id="map-world">
        <img id="map-image" src="/maps/thailand-relief.jpg" alt="" draggable="false" decoding="async" fetchpriority="high" />
        <svg id="region-layer" class="region-layer" viewBox="0 0 1170 2340" aria-hidden="true"></svg>
      </div>
      ${state.sheet ? "" : `<div class="pins" id="pins"></div>`}
      ${state.sheet ? "" : zoomControls()}
      ${state.sheet ? "" : `<button type="button" class="season-pill" data-action="seasons">${t("seasonGuide")}</button>`}
      ${state.sheet || state.destination ? "" : `<button type="button" class="dest-pill" data-action="destinations">${t("allDestinations")}</button>`}
      ${!state.sheet && !state.destination && !state.mapHintSeen ? `<div class="map-hint" role="note">${t("mapHint")}</div>` : ""}
      ${
        state.destination && !state.sheet
          ? `<div class="region-bubble">
              <h2>${isolated(destName(state.destination))}</h2>
              <p>${destTagline(state.destination)}</p>
              ${weatherBlock(state.destination, { compact: true })}
              <div class="bubble-actions">
                <button type="button" class="explore-btn" data-action="browse-region">${t("explorePlaces")}</button>
                <button class="clear-link" data-action="clear-region">${t("clear")}</button>
              </div>
            </div>`
          : ""
      }
    </div>
    ${topbar()}
    ${state.online ? "" : `<div class="offline-banner" role="status">${escapeHtml(t("offlineNow"))}</div>`}
    ${sheetHtml()}
    ${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ""}
  </div>`;

  const input = document.querySelector("#search-input");
  if (input) {
    input.focus();
    const len = input.value.length;
    input.setSelectionRange(len, len);
  }
  if (keepSheetScroll) {
    restoreSheetScroll(sheetScroll);
    window.requestAnimationFrame(() => restoreSheetScroll(sheetScroll));
  }
  renderedSheet = state.sheet;
  layoutPins();
  bindMapGestures();
  if (state.destination) ensureWeather(state.destination);
  if (state.sheet === "seasons") ensureWeather(state.destination || "bangkok");
  if (state.sheet === "picker" && state.destination) ensureWeather(state.destination);
  if (
    state.sheet === "detail" &&
    state.placeId &&
    !state.lightbox &&
    (reviewState.placeId !== state.placeId || reviewState.loading)
  ) {
    hydrateReviews(state.placeId);
  }
}

async function hydrateReviews(placeId) {
  const root = document.querySelector("#reviews-root");
  if (!root) return;
  const body = document.querySelector(".sheet-body.detail");
  const scrollTop = body ? body.scrollTop : 0;
  if (isSignedIn() && !acceptedFriendIds().length) {
    try {
      await Promise.race([
        loadFriendsGraph(),
        new Promise((resolve) => setTimeout(resolve, 4000)),
      ]);
    } catch {
      /* keep the place sheet even if friends cannot load */
    }
  }
  await loadReviews(placeId);
  if (state.sheet !== "detail" || state.placeId !== placeId) return;
  const badge = document.querySelector("#friend-recommend");
  if (badge) badge.innerHTML = friendRecommendBadge();
  const current = document.querySelector("#reviews-root");
  if (current) current.outerHTML = reviewsSection(t, state.lang);
  const nextBody = document.querySelector(".sheet-body.detail");
  if (nextBody) nextBody.scrollTop = scrollTop;
}

let metricsCache = null;
let liveRaf = 0;
let livePinBand = -1;
let wheelSettle = 0;

function invalidateMetrics() {
  metricsCache = null;
}

function mapMetrics(force = false) {
  if (!force && metricsCache) return metricsCache;
  const stage = document.querySelector(".phone.map .map-stage");
  const img = document.querySelector("#map-image");
  if (!stage || !img) return null;
  const box = stage.getBoundingClientRect();
  const nw = img.naturalWidth || 1170;
  const nh = img.naturalHeight || 2340;
  const base = Math.min(box.width / nw, box.height / nh);
  metricsCache = { stage, img, box, worldW: nw * base, worldH: nh * base };
  return metricsCache;
}

function clampView(metrics) {
  const dispW = metrics.worldW * view.scale;
  const dispH = metrics.worldH * view.scale;
  const slack = 0;
  const maxX = Math.max(0, (dispW - metrics.box.width) / 2) + slack;
  const maxY = Math.max(0, (dispH - metrics.box.height) / 2) + slack;
  view.x = Math.min(maxX, Math.max(-maxX, view.x));
  view.y = Math.min(maxY, Math.max(-maxY, view.y));
}

function pinBand(scale = view.scale) {
  if (scale >= PLACE_ZOOM) return 3;
  if (scale >= 1.78) return 2;
  if (scale >= SECONDARY_ZOOM) return 1;
  return 0;
}

function viewOffset(metrics) {
  return {
    left: (metrics.box.width - metrics.worldW * view.scale) / 2 + view.x,
    top: (metrics.box.height - metrics.worldH * view.scale) / 2 + view.y,
  };
}

function syncWorldSize(metrics) {
  const world = document.querySelector("#map-world");
  if (!world) return;
  world.style.width = `${metrics.worldW}px`;
  world.style.height = `${metrics.worldH}px`;
}

function setWorldTransform(left, top) {
  const world = document.querySelector("#map-world");
  if (!world) return;
  world.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${view.scale})`;
}

function layoutPins() {
  invalidateMetrics();
  const img = document.querySelector("#map-image");
  if (!img || state.screen !== "map") return;
  const apply = () => {
    if (img.decode) img.decode().catch(() => {});
    applyView("full");
  };
  if (img.complete && img.naturalWidth) apply();
  else img.addEventListener("load", apply, { once: true });
}

function pinScreenPoint(pin, metrics, left, top) {
  return {
    x: left + pin.x * metrics.worldW * view.scale,
    y: top + pin.y * metrics.worldH * view.scale,
  };
}

function mapChromeRects(metrics) {
  const stageBox = metrics.box;
  return [...document.querySelectorAll(".season-pill, .dest-pill, .zoom-controls, .map-hint, .region-bubble")].map((el) => {
    const rect = el.getBoundingClientRect();
    return {
      left: rect.left - stageBox.left - 3,
      right: rect.right - stageBox.left + 3,
      top: rect.top - stageBox.top - 3,
      bottom: rect.bottom - stageBox.top + 3,
    };
  });
}

function rectsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function positionPinsLive(metrics, left, top) {
  const layer = document.querySelector("#pins");
  if (!layer) return;
  // Labels stay locked to their geographic point while panning, but a
  // lower-priority label is hidden when it would overlap an already
  // placed one, and labels near the edge are nudged inside the screen
  // instead of being clipped. DOM order is priority order (active city,
  // primary towns, eastern/tier towns, then places). Bottom map controls
  // and the first-visit hint are treated as occupied space so names such
  // as Koh Lipe stay readable.
  const placed = [];
  const chrome = mapChromeRects(metrics);
  const margin = 4;
  for (const el of layer.querySelectorAll(".pin")) {
    const point = pinScreenPoint({ x: Number(el.dataset.nx), y: Number(el.dataset.ny) }, metrics, left, top);
    if (!el.dataset.labelW) {
      el.dataset.labelW = String(el.offsetWidth || 60);
      el.dataset.labelH = String(el.offsetHeight || 24);
    }
    const w = Number(el.dataset.labelW);
    const h = Number(el.dataset.labelH);
    const lift = el.classList.contains("place-pin") ? 1.3 : 1.2;
    const offscreen =
      point.x < 0 || point.x > metrics.box.width || point.y < 0 || point.y > metrics.box.height;
    // Island clusters sit almost on top of each other at whole-Thailand
    // zoom (Samui/Phangan/Tao share nearly one longitude; Phuket/Krabi/
    // Phi Phi/Lanta are a few pixels apart), so the generic candidates
    // all collide and the later label is hidden. These destinations get
    // a preferred side first: Phangan east over the sea, Tao and Phuket
    // west, Samui below its pin, Krabi east and down, Phi Phi west
    // and down, Lanta east and down. The generic candidates remain as fallbacks.
    const preferred = {
      "koh-phangan": [point.x + w / 2 + 26, point.y + 10],
      "koh-tao": [point.x - w / 2 - 26, point.y],
      "koh-samui": [point.x, point.y + 6 + lift * h],
      phuket: [point.x - w / 2 - 18, point.y],
      krabi: [point.x + w / 2 + 18, point.y + 18],
      "koh-phi-phi": [point.x - w / 2 - 18, point.y + 36],
      "koh-lanta": [point.x + w / 2 + 18, point.y + 36],
      // Bangkok/Pattaya/Hua Hin cluster: Pattaya east over the sea,
      // Hua Hin west over land, so all three names show at whole view.
      pattaya: [point.x + w / 2 + 22, point.y],
      "hua-hin": [point.x - w / 2 - 22, point.y],
      "chiang-rai": [point.x + w / 2 + 16, point.y - 8],
      sukhothai: [point.x + w / 2 + 18, point.y],
      ayutthaya: [point.x + w / 2 + 20, point.y - 10],
      kanchanaburi: [point.x - w / 2 - 18, point.y],
      "khao-lak": [point.x - w / 2 - 16, point.y - 8],
      "khao-sok": [point.x + w / 2 + 16, point.y + 8],
    }[el.dataset.dest];
    // Try the preferred side (if any), then above the point, then
    // below/left/right, before hiding.
    const candidates = [
      ...(preferred ? [preferred] : []),
      [point.x, point.y],
      [point.x, point.y + 6 + lift * h],
      [point.x - w / 2 - 8, point.y + (lift - 0.5) * h],
      [point.x + w / 2 + 8, point.y + (lift - 0.5) * h],
      [point.x - w / 2 - 18, point.y],
      [point.x + w / 2 + 18, point.y],
      [point.x + w / 2 + 44, point.y + 36],
      [point.x - w / 2 - 44, point.y + 36],
    ];
    let x = point.x;
    let y = point.y;
    let rect = null;
    for (const [cx, cy] of candidates) {
      const nx = Math.min(metrics.box.width - margin - w / 2, Math.max(margin + w / 2, cx));
      const ny = Math.min(
        metrics.box.height - margin + (lift - 1) * h,
        Math.max(margin + lift * h, cy),
      );
      const next = { left: nx - w / 2 - 3, right: nx + w / 2 + 3, top: ny - lift * h - 2, bottom: ny - (lift - 1) * h + 2 };
      const collides =
        placed.some((other) => rectsOverlap(next, other)) || chrome.some((other) => rectsOverlap(next, other));
      x = nx;
      y = ny;
      rect = next;
      if (!collides) break;
      rect = null;
    }
    const hide = offscreen || !rect;
    el.classList.toggle("pin-hidden", hide);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    if (!hide) placed.push(rect);
  }
}

function applyView(mode = "full") {
  const metrics = mapMetrics();
  if (!metrics || state.screen !== "map") return;
  clampView(metrics);
  const { left, top } = viewOffset(metrics);
  if (mode === "full") syncWorldSize(metrics);
  setWorldTransform(left, top);
  if (mode === "live") {
    if (pinBand() !== livePinBand) {
      paintRegion();
      layoutLabels(metrics, left, top);
      livePinBand = pinBand();
      return;
    }
    // Keep the selection outline/ring a steady on-screen size while
    // pinch-zooming, without rebuilding the region SVG every frame.
    updateRegionHighlightScale();
    positionPinsLive(metrics, left, top);
    return;
  }
  paintRegion();
  layoutLabels(metrics, left, top);
  livePinBand = pinBand();
}

function requestLiveView() {
  if (liveRaf) return;
  liveRaf = requestAnimationFrame(() => {
    liveRaf = 0;
    applyView("live");
  });
}

function setGesturing(on) {
  const stage = document.querySelector(".phone.map .map-stage");
  if (stage) stage.classList.toggle("gesturing", on);
}

function layoutLabels(metrics, left, top) {
  const layer = document.querySelector("#pins");
  if (!layer) return;
  const towns = DESTINATIONS.filter((dest) => {
    if (!dest.pin || !state.rawPins?.[dest.id]) return false;
    if (state.destination && dest.id !== state.destination) return false;
    if (PRIMARY.has(dest.id) || dest.tier === 1 || dest.tier === 2 || EASTERN.has(dest.id)) return true;
    if (dest.tier === 3) return view.scale >= 1.78;
    return view.scale >= SECONDARY_ZOOM;
  }).sort((a, b) => {
    const primaryOrder = ["bangkok", "chiang-mai", "phuket", "koh-samui", "krabi", "pai"];
    const rank = (dest) =>
      dest.id === state.destination
        ? 0
        : PRIMARY.has(dest.id)
          ? 1 + primaryOrder.indexOf(dest.id) / 10
          : EASTERN.has(dest.id) || dest.tier === 1
            ? 2
            : 3;
    return rank(a) - rank(b);
  });
  const html = [];
  for (const dest of towns) {
    const pin = state.rawPins[dest.id];
    const point = pinScreenPoint(pin, metrics, left, top);
    const active = state.destination === dest.id ? "active" : "";
    html.push(
      `<button class="pin ${active}${dest.tier === 2 ? " compact" : ""}" data-dest="${dest.id}" data-nx="${pin.x}" data-ny="${pin.y}" style="left:${point.x}px;top:${point.y}px">${isolated(destName(dest.id))}</button>`
    );
  }
  if (view.scale >= PLACE_ZOOM) {
    const places = [...PLACES].sort((a, b) => {
      const aPri = a.category === state.category ? 0 : 1;
      const bPri = b.category === state.category ? 0 : 1;
      return aPri - bPri || (b.rating || 0) - (a.rating || 0);
    });
    for (const place of places) {
      if (state.kosherOnly && state.category === "restaurants" && place.category === "restaurants" && !place.kosher) {
        continue;
      }
      if (state.destination && place.destination !== state.destination) continue;
      const pin = state.placePins[place.id];
      if (!pin) continue;
      const point = pinScreenPoint(pin, metrics, left, top);
      if (point.x < -40 || point.y < -20 || point.x > metrics.box.width + 40 || point.y > metrics.box.height + 20) continue;
      html.push(
        `<button class="pin place-pin cat-${place.category}" data-place="${place.id}" data-nx="${pin.x}" data-ny="${pin.y}" style="left:${point.x}px;top:${point.y}px"><span></span>${placeNameHtml(place)}</button>`
      );
    }
  }
  layer.innerHTML = html.join("");
  positionPinsLive(metrics, left, top);
}

// Selected-city highlight. Every destination shows its real region shape in
// blue, uniformly: white under-stroke for contrast on the relief map, soft
// blue fill inside, blue outline. Island regions are only a few viewBox
// units across (Koh Lipe is 3x2 in the 1170x2340 viewBox), so their shape is
// scaled up around its own center to a minimum display size and selecting
// one zooms in moderately (see focusTown) — the shape itself is what shows,
// never a circle. Stroke widths are compensated for zoom and for that
// scale-up in updateRegionHighlightScale() so the highlight stays soft.
// The layer itself is pointer-events:none (see .region-layer in styles.css),
// so the highlight never blocks taps.
const REGION_OUTLINE_BLUE = "#1f7bff";
const REGION_MIN_DISPLAY_DIM = 40; // viewBox units; smaller shapes scale up to this
const regionBoundsCache = new Map();
let regionShapeScale = 1; // scale-up factor of the current selection's shape

function regionPathBounds(id, d) {
  if (regionBoundsCache.has(id)) return regionBoundsCache.get(id);
  const nums = String(d || "").match(/-?\d+(?:\.\d+)?/g)?.map(Number) || [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < nums.length - 1; i += 2) {
    minX = Math.min(minX, nums[i]);
    maxX = Math.max(maxX, nums[i]);
    minY = Math.min(minY, nums[i + 1]);
    maxY = Math.max(maxY, nums[i + 1]);
  }
  const bounds = Number.isFinite(minX)
    ? { width: maxX - minX, height: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 }
    : { width: 0, height: 0, cx: 0, cy: 0 };
  regionBoundsCache.set(id, bounds);
  return bounds;
}

function updateRegionHighlightScale() {
  const svg = document.querySelector("#region-layer");
  if (!svg || !svg.firstElementChild) return;
  // viewBox units per screen pixel shrink as the user zooms in; dividing by
  // scale^0.7 keeps the on-screen stroke growing only gently (about 3px at
  // whole-Thailand view on a phone, about 5px at max zoom).
  const zoomComp = Math.pow(Math.max(1, view.scale), 0.7);
  // Divide by the shape scale-up so a scaled island outline is no thicker
  // on screen than Bangkok's.
  const outlineWidth = Math.max(2.4, 7.5 / zoomComp) / regionShapeScale;
  const underWidth = (Math.max(2.4, 7.5 / zoomComp) + Math.max(1.0, 2.2 / zoomComp)) / regionShapeScale;
  const setWidth = (selector, width) => {
    const el = svg.querySelector(selector);
    if (el) el.setAttribute("stroke-width", width.toFixed(2));
  };
  setWidth(".region-outline-under", underWidth);
  setWidth(".region-outline", outlineWidth);
}

function paintRegion() {
  const svg = document.querySelector("#region-layer");
  if (!svg) return;
  const id = state.destination;
  const path = id ? state.regions[id] : "";
  regionShapeScale = 1;
  if (!path) {
    svg.innerHTML = "";
    return;
  }
  const bounds = regionPathBounds(id, path);
  const maxDim = Math.max(bounds.width, bounds.height);
  // Tiny islands: scale the real shape up around its center so it reads
  // clearly, the same soft blue as a big province. No ring, no dot.
  regionShapeScale = maxDim > 0 ? Math.max(1, REGION_MIN_DISPLAY_DIM / maxDim) : 1;
  const transform =
    regionShapeScale > 1
      ? ` transform="translate(${bounds.cx.toFixed(1)} ${bounds.cy.toFixed(1)}) scale(${regionShapeScale.toFixed(3)}) translate(${(-bounds.cx).toFixed(1)} ${(-bounds.cy).toFixed(1)})"`
      : "";
  svg.innerHTML = `
    <path class="region-outline-under" d="${path}"${transform} fill="none" stroke="rgba(255, 255, 255, 0.80)" stroke-linejoin="round" />
    <path class="region-fill" d="${path}"${transform} fill="rgba(64, 156, 255, 0.26)" stroke="none" />
    <path class="region-outline" d="${path}"${transform} fill="none" stroke="${REGION_OUTLINE_BLUE}" stroke-linejoin="round" />`;
  updateRegionHighlightScale();
}

let regionHitCtx = null;
const regionHitPaths = new Map();
const regionHitAreas = new Map();

function regionHitContext() {
  if (!regionHitCtx) {
    const canvas = document.createElement("canvas");
    regionHitCtx = canvas.getContext("2d");
  }
  return regionHitCtx;
}

function regionPathArea(id, d) {
  if (regionHitAreas.has(id)) return regionHitAreas.get(id);
  const nums = String(d || "").match(/-?\d+(?:\.\d+)?/g)?.map(Number) || [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < nums.length - 1; i += 2) {
    minX = Math.min(minX, nums[i]);
    maxX = Math.max(maxX, nums[i]);
    minY = Math.min(minY, nums[i + 1]);
    maxY = Math.max(maxY, nums[i + 1]);
  }
  const area = Number.isFinite(minX) ? Math.max(1, (maxX - minX) * (maxY - minY)) : Number.POSITIVE_INFINITY;
  regionHitAreas.set(id, area);
  return area;
}

function destinationAtClientPoint(clientX, clientY) {
  const metrics = mapMetrics(true);
  if (!metrics || !state.regions) return "";
  const { left, top } = viewOffset(metrics);
  const worldX = (clientX - metrics.box.left - left) / view.scale;
  const worldY = (clientY - metrics.box.top - top) / view.scale;
  const svgX = (worldX / metrics.worldW) * 1170;
  const svgY = (worldY / metrics.worldH) * 2340;
  const ctx = regionHitContext();
  if (!ctx) return "";
  const hits = [];
  for (const [id, d] of Object.entries(state.regions)) {
    if (!d) continue;
    let path = regionHitPaths.get(id);
    if (!path) {
      path = new Path2D(d);
      regionHitPaths.set(id, path);
    }
    if (ctx.isPointInPath(path, svgX, svgY)) hits.push(id);
  }
  if (!hits.length) return "";
  if (state.destination && hits.includes(state.destination)) return state.destination;
  hits.sort((a, b) => regionPathArea(a, state.regions[a]) - regionPathArea(b, state.regions[b]));
  return hits[0];
}

function clearDestinationSelection() {
  state.destination = null;
  if (state.sheet === "detail") {
    state.sheet = "category";
    state.placeId = null;
  }
  render();
  replaceHistory();
  // Deselecting a city returns to the whole-Thailand view.
  resetView();
}

function markMapHintSeen() {
  if (state.mapHintSeen) return;
  state.mapHintSeen = true;
  localStorage.setItem(MAP_HINT_KEY, "1");
}

function toggleMapDestination(id) {
  if (!id) return;
  if (state.destination === id) {
    clearDestinationSelection();
    return;
  }
  selectDestination(id);
}

function zoomAt(clientX, clientY, nextScale, mode = "full") {
  const metrics = mapMetrics();
  if (!metrics) return;
  const px = clientX - metrics.box.left;
  const py = clientY - metrics.box.top;
  const left = (metrics.box.width - metrics.worldW * view.scale) / 2 + view.x;
  const top = (metrics.box.height - metrics.worldH * view.scale) / 2 + view.y;
  const wx = (px - left) / view.scale;
  const wy = (py - top) / view.scale;
  view.scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextScale));
  const nextLeft = px - wx * view.scale;
  const nextTop = py - wy * view.scale;
  view.x = nextLeft - (metrics.box.width - metrics.worldW * view.scale) / 2;
  view.y = nextTop - (metrics.box.height - metrics.worldH * view.scale) / 2;
  if (mode === "live") requestLiveView();
  else applyView("full");
}

function zoomBy(factor) {
  const metrics = mapMetrics();
  if (!metrics) return;
  const target = zoomTarget(
    metrics.box.left + metrics.box.width / 2,
    metrics.box.top + metrics.box.height / 2,
    view.scale * factor
  );
  animateView(target, 240);
}

function resetView() {
  animateView({ scale: 1, x: 0, y: 0 }, 280);
}

function zoomTarget(clientX, clientY, nextScale) {
  const metrics = mapMetrics();
  if (!metrics) return null;
  const px = clientX - metrics.box.left;
  const py = clientY - metrics.box.top;
  const left = (metrics.box.width - metrics.worldW * view.scale) / 2 + view.x;
  const top = (metrics.box.height - metrics.worldH * view.scale) / 2 + view.y;
  const wx = (px - left) / view.scale;
  const wy = (py - top) / view.scale;
  const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextScale));
  const nextLeft = px - wx * scale;
  const nextTop = py - wy * scale;
  return {
    scale,
    x: nextLeft - (metrics.box.width - metrics.worldW * scale) / 2,
    y: nextTop - (metrics.box.height - metrics.worldH * scale) / 2,
  };
}

function viewForPin(pin, scale) {
  const metrics = mapMetrics();
  if (!metrics || !pin) return null;
  const nextScale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale));
  const x = metrics.box.width / 2 - pin.x * metrics.worldW * nextScale - (metrics.box.width - metrics.worldW * nextScale) / 2;
  const y = metrics.box.height / 2 - pin.y * metrics.worldH * nextScale - (metrics.box.height - metrics.worldH * nextScale) / 2;
  return { scale: nextScale, x, y };
}

function animateView(target, duration = 520) {
  if (!target) return;
  const start = { ...view };
  const started = performance.now();
  const token = ++viewAnim;
  setGesturing(true);
  const step = (now) => {
    if (token !== viewAnim) {
      setGesturing(false);
      return;
    }
    const t = Math.min(1, (now - started) / duration);
    const ease = 1 - (1 - t) ** 3;
    view.scale = start.scale + (target.scale - start.scale) * ease;
    view.x = start.x + (target.x - start.x) * ease;
    view.y = start.y + (target.y - start.y) * ease;
    applyView(t < 1 ? "live" : "full");
    if (t < 1) requestAnimationFrame(step);
    else setGesturing(false);
  };
  requestAnimationFrame(step);
}

function focusTown(id) {
  const pin = state.rawPins?.[id];
  if (!pin) return;
  // Small islands zoom in a bit more so their blue shape is clearly visible,
  // but stay well short of max zoom (the relief map softens up close).
  const path = state.regions?.[id];
  const maxDim = path ? Math.max(regionPathBounds(id, path).width, regionPathBounds(id, path).height) : 0;
  const target = maxDim > 0 && maxDim < 10 ? 3.1 : maxDim > 0 && maxDim < REGION_MIN_DISPLAY_DIM ? 2.8 : TOWN_ZOOM;
  animateView(viewForPin(pin, Math.max(view.scale, target)));
}

function bindMapGestures() {
  const stage = document.querySelector(".phone.map .map-stage");
  if (!stage || stage.dataset.bound === "1") return;
  stage.dataset.bound = "1";
  const pointers = new Map();
  let drag = null;
  let pinch = null;
  let lastTap = 0;
  const TAP_SLOP = 7;

  const capture = (pointerId) => {
    try {
      stage.setPointerCapture(pointerId);
    } catch {
      /* capture can fail if the pointer already ended */
    }
  };

  const beginPinch = () => {
    const pts = [...pointers.values()];
    if (pts.length < 2) return;
    pinch = {
      dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
      scale: view.scale,
      cx: (pts[0].x + pts[1].x) / 2,
      cy: (pts[0].y + pts[1].y) / 2,
    };
    drag = null;
    setGesturing(true);
  };

  const finishGesture = () => {
    if (liveRaf) {
      cancelAnimationFrame(liveRaf);
      liveRaf = 0;
    }
    setGesturing(false);
    applyView("full");
  };

  stage.addEventListener("pointerdown", (event) => {
    if (state.sheet) return;
    if (event.target.closest(".zoom-controls, .region-bubble, .season-pill, .dest-pill")) return;
    viewAnim += 1;
    mapMetrics(true);
    const pin = event.target.closest(".pin");
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    capture(event.pointerId);
    if (pointers.size === 1) {
      drag = {
        x: event.clientX,
        y: event.clientY,
        vx: view.x,
        vy: view.y,
        moved: false,
        startedOnControl: Boolean(pin),
        pinPlace: pin?.getAttribute("data-place") || "",
        pinDest: pin?.getAttribute("data-dest") || "",
        pointerId: event.pointerId,
      };
      pinch = null;
    } else if (pointers.size === 2) {
      beginPinch();
    }
  });

  stage.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch && pointers.size >= 2) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      zoomAt(cx, cy, pinch.scale * (dist / Math.max(pinch.dist, 1)), "live");
      view.x += cx - pinch.cx;
      view.y += cy - pinch.cy;
      pinch.cx = cx;
      pinch.cy = cy;
      requestLiveView();
      return;
    }
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > TAP_SLOP) {
      drag.moved = true;
      setGesturing(true);
    }
    if (!drag.moved) return;
    view.x = drag.vx + dx;
    view.y = drag.vy + dy;
    requestLiveView();
  });

  const endPointer = (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 1 && !drag) {
      const remaining = [...pointers.entries()][0];
      drag = {
        x: remaining[1].x,
        y: remaining[1].y,
        vx: view.x,
        vy: view.y,
        moved: true,
        startedOnControl: false,
        pointerId: remaining[0],
      };
      setGesturing(true);
      return;
    }
    if (pointers.size > 0) return;
    const wasDrag = Boolean(drag?.moved);
    const startedOnControl = Boolean(drag?.startedOnControl);
    if (wasDrag) {
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, 320);
      finishGesture();
    } else if (startedOnControl) {
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, 320);
      setGesturing(false);
      if (drag.pinPlace) openPlace(drag.pinPlace, "map");
      else if (drag.pinDest) toggleMapDestination(drag.pinDest);
    } else if (!event.target.closest(".pin, button")) {
      const regionId = destinationAtClientPoint(event.clientX, event.clientY);
      if (regionId) {
        suppressClick = true;
        window.setTimeout(() => {
          suppressClick = false;
        }, 320);
        lastTap = 0;
        setGesturing(false);
        toggleMapDestination(regionId);
      } else {
        const now = Date.now();
        if (now - lastTap < 280) {
          const target = zoomTarget(event.clientX, event.clientY, Math.min(MAX_ZOOM, view.scale * 1.75));
          animateView(target, 240);
          lastTap = 0;
        } else {
          lastTap = now;
          setGesturing(false);
        }
      }
    } else {
      setGesturing(false);
    }
    drag = null;
    pinch = null;
  };

  const cancelPointer = (event) => {
    pointers.delete(event.pointerId);
    if (pointers.size === 0) {
      drag = null;
      pinch = null;
      finishGesture();
    } else if (pointers.size < 2) {
      pinch = null;
    }
  };

  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", cancelPointer);
  stage.addEventListener("lostpointercapture", (event) => {
    if (pointers.has(event.pointerId) && event.buttons === 0) endPointer(event);
  });

  stage.addEventListener(
    "wheel",
    (event) => {
      if (state.sheet) return;
      event.preventDefault();
      viewAnim += 1;
      mapMetrics(true);
      setGesturing(true);
      const factor = Math.exp(-event.deltaY * 0.0015);
      zoomAt(event.clientX, event.clientY, view.scale * factor, "live");
      window.clearTimeout(wheelSettle);
      wheelSettle = window.setTimeout(() => {
        setGesturing(false);
        applyView("full");
      }, 90);
    },
    { passive: false }
  );
}

function snapshot() {
  return {
    sabai: true,
    sheet: state.sheet,
    placeId: state.placeId,
    category: state.category,
    destination: state.destination,
    detailFrom: state.detailFrom || null,
    returnSheet: state.returnSheet || null,
    authFromPlace: state.authFromPlace || null,
    query: state.query || "",
    inviteHandle: state.inviteHandle || "",
  };
}

function urlForState() {
  const params = new URLSearchParams();
  if (state.sheet === "detail" && state.placeId) params.set("place", state.placeId);
  if (state.destination) params.set("dest", state.destination);
  if ((state.sheet === "category" || state.sheet === "detail") && state.category) params.set("cat", state.category);
  if (state.sheet === "invite" && state.inviteHandle) params.set("addFriend", state.inviteHandle);
  if (state.sheet === "shared-trip" && (state.sharedTripToken || initialTripParam)) {
    params.set("trip", state.sharedTripToken || initialTripParam);
  }
  if (LANGS.includes(urlLang) || state.langPinned) params.set("lang", state.lang === "he" ? "he" : "en");
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

function pushHistory() {
  if (!historyReady || applyingHistory) return;
  history.pushState(snapshot(), "", urlForState());
}

function replaceHistory() {
  history.replaceState(snapshot(), "", urlForState());
}

function applySnapshot(snap) {
  if (!snap) {
    state.sheet = null;
    state.placeId = null;
    return;
  }
  state.sheet = snap.sheet || null;
  state.placeId = snap.placeId || null;
  state.category = snap.category || state.category;
  state.destination = snap.destination || null;
  state.detailFrom = snap.detailFrom || null;
  state.returnSheet = snap.returnSheet || null;
  state.authFromPlace = snap.authFromPlace || null;
  state.query = snap.query || "";
  state.inviteHandle = snap.inviteHandle || "";
  state.lightbox = null;
}

function openSheet(sheet, extras = {}) {
  Object.assign(state, extras);
  state.sheet = sheet;
  state.screen = "map";
  render();
  pushHistory();
}

function closeSheetToMap() {
  state.sheet = null;
  state.placeId = null;
  state.lightbox = null;
  render();
}

function goBack() {
  if (history.state?.sabai && history.state.sheet) {
    history.back();
    return;
  }
  closeSheetToMap();
  replaceHistory();
}

function openPlace(placeId, from = "category") {
  const place = PLACES.find((item) => item.id === placeId);
  if (!place) return;
  state.detailFrom = from;
  state.sheet = "detail";
  state.placeId = place.id;
  state.category = place.category;
  state.destination = state.destination || place.destination;
  state.screen = "map";
  state.lightbox = null;
  if (draft.placeId !== state.placeId) resetDraft(state.placeId);
  trackPlaceView(place.id);
  reviewState.loading = true;
  reviewState.items = [];
  reviewState.count = 0;
  reviewState.error = "";
  render();
  pushHistory();
}

function openCategory(category, destination = state.destination) {
  state.screen = "map";
  state.sheet = "category";
  state.category = category;
  state.attractionSub = "all";
  state.hotelStarsFilter = "all";
  state.hotelPriceFilter = "all";
  state.hotelFiltersOpen = false;
  state.restaurantPriceFilter = "all";
  state.restaurantFiltersOpen = false;
  state.attractionFiltersOpen = false;
  state.destination = destination;
  state.placeId = null;
  render();
  pushHistory();
}

function selectDestination(id, { openPicker = false } = {}) {
  markMapHintSeen();
  state.destination = id === "all" ? null : id;
  state.screen = "map";
  state.placeId = null;
  if (state.destination) focusTown(state.destination);
  if (openPicker || state.sheet === "search" || state.sheet === "destinations") {
    state.sheet = "picker";
    render();
    pushHistory();
    return;
  }
  state.sheet = state.sheet === "search" ? "picker" : state.sheet;
  render();
  replaceHistory();
}

function showToast(message) {
  state.toast = message;
  render();
  window.setTimeout(() => {
    if (state.toast === message) {
      state.toast = "";
      const toast = document.querySelector(".toast");
      if (toast) toast.remove();
    }
  }, 2200);
}

function haversine(aLat, aLng, bLat, bLng) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function nearestDestination(lat, lng) {
  let best = null;
  let bestDist = Infinity;
  for (const dest of DESTINATIONS) {
    if (!Number.isFinite(dest.lat) || !Number.isFinite(dest.lng)) continue;
    const dist = haversine(lat, lng, dest.lat, dest.lng);
    if (dist < bestDist) {
      best = dest;
      bestDist = dist;
    }
  }
  return best;
}

function locateNearMe() {
  if (!navigator.geolocation) {
    showToast(t("locationFailed"));
    return;
  }
  showToast(t("locating"));
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      const inside =
        latitude >= THAILAND_BOUNDS.minLat &&
        latitude <= THAILAND_BOUNDS.maxLat &&
        longitude >= THAILAND_BOUNDS.minLng &&
        longitude <= THAILAND_BOUNDS.maxLng;
      if (!inside) {
        showToast(t("locationOutside"));
        return;
      }
      const nearest = nearestDestination(latitude, longitude);
      if (!nearest) {
        showToast(t("locationFailed"));
        return;
      }
      state.destination = nearest.id;
      state.sheet = null;
      focusTown(nearest.id);
      showToast(`${t("nearestTown")}: ${destName(nearest.id)}`);
      replaceHistory();
    },
    (error) => {
      showToast(error?.code === 1 ? t("locationDenied") : t("locationFailed"));
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
  );
}

async function sharePlace() {
  const place = PLACES.find((item) => item.id === state.placeId);
  if (!place) return;
  const url = `${window.location.origin}/?place=${encodeURIComponent(place.id)}`;
  const payload = { title: placeText(place, "name"), text: placeText(place, "blurb"), url };
  try {
    if (navigator.share) {
      await navigator.share(payload);
      return;
    }
    await navigator.clipboard.writeText(url);
    showToast(t("linkCopied"));
  } catch (error) {
    if (error?.name === "AbortError") return;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t("linkCopied"));
    } catch {
      showToast(t("shareFailed"));
    }
  }
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function submitAuth() {
  state.authError = "";
  state.authNote = "";
  const email = state.authEmail.trim();
  const password = state.authPassword;
  const name = state.authName.trim();
  if (state.authTab === "signup" && !name) {
    state.authError = t("needName");
    render();
    return;
  }
  if (!validEmail(email)) {
    state.authError = t("invalidEmail");
    render();
    return;
  }
  if (password.length < 6) {
    state.authError = t("shortPassword");
    render();
    return;
  }
  if (!supabaseConfigured) {
    state.authError = t("authUnavailable");
    render();
    return;
  }
  state.authBusy = true;
  render();
  try {
    if (state.authTab === "signup") {
      const { data, error } = await signUpWithPassword(email, password, name);
      if (error) throw error;
      if (!data.session) {
        state.authNote = t("checkEmail");
        state.authBusy = false;
        render();
        return;
      }
    } else {
      const { error } = await signInWithPassword(email, password);
      if (error) throw error;
    }
    state.authBusy = false;
    state.authPassword = "";
    afterSignedIn();
  } catch (error) {
    state.authBusy = false;
    state.authError = error?.message || t("authFailed");
    render();
  }
}

async function syncSocial() {
  if (!isSignedIn()) {
    resetProfileState();
    resetFriendsState();
    resetMyReviewsState();
    return;
  }
  try {
    await ensureProfile();
    await hydrateOwnProfile();
    await loadFriendsGraph();
    await refreshPendingCount();
  } catch {
    /* signed-in UI still works if social tables are empty */
  }
}

async function openProfile() {
  state.returnSheet = state.sheet === "picker" ? "picker" : state.returnSheet;
  state.profileEditOpen = false;
  state.profileEmailOpen = false;
  if (!isSignedIn()) sessionStorage.setItem(AUTH_SHEET_KEY, "profile");
  openSheet("profile");
  if (!isSignedIn()) return;
  profileState.loading = true;
  render();
  await hydrateOwnProfile();
  try {
    await loadFriendsGraph();
  } catch {
    /* friend counts can stay at zero */
  }
  profileState.friendCount = friendsState.accepted.length;
  if (state.sheet === "profile") render();
}

async function openFriends() {
  state.returnSheet = state.sheet === "picker" ? "picker" : state.returnSheet;
  if (!isSignedIn()) sessionStorage.setItem(AUTH_SHEET_KEY, "friends");
  openSheet("friends");
  if (!isSignedIn()) return;
  friendsState.loading = true;
  render();
  await loadFriendsGraph();
  if (state.sheet === "friends") render();
}

function clearReviewEditState() {
  state.editingReviewId = null;
  state.editReviewRating = 0;
  state.editReviewText = "";
  state.editReviewBusy = false;
  state.editReviewMessage = "";
  state.confirmDeleteReviewId = null;
  state.deleteReviewBusy = false;
  state.deleteReviewMessage = "";
}

async function saveReviewEdit() {
  const reviewId = state.editingReviewId;
  if (!reviewId || state.editReviewBusy) return;
  const text = document.querySelector("#edit-review-text");
  if (text) state.editReviewText = text.value;
  if (!state.editReviewRating) {
    state.editReviewMessage = t("needRating");
    render();
    return;
  }
  state.editReviewBusy = true;
  state.editReviewMessage = "";
  render();
  try {
    await updateMyReview(reviewId, {
      rating: state.editReviewRating,
      comment: state.editReviewText.trim(),
    });
    clearReviewEditState();
    showToast(t("reviewUpdated"));
  } catch {
    // Keep the form and the typed text: the review itself is unchanged.
    state.editReviewBusy = false;
    state.editReviewMessage = t("reviewUpdateFailed");
    render();
  }
}

async function confirmReviewDelete(reviewId) {
  if (!reviewId || state.deleteReviewBusy) return;
  state.deleteReviewBusy = true;
  state.deleteReviewMessage = "";
  render();
  try {
    await deleteMyReview(reviewId);
    clearReviewEditState();
    profileState.reviewCount = myReviewsState.items.length;
    showToast(t("reviewDeleted"));
  } catch {
    state.deleteReviewBusy = false;
    state.deleteReviewMessage = t("reviewDeleteFailed");
    render();
  }
}

async function openMyReviews() {
  state.returnSheet = state.sheet === "picker" ? "picker" : state.returnSheet;
  if (!isSignedIn()) sessionStorage.setItem(AUTH_SHEET_KEY, "my-reviews");
  // Retry from the error state reloads in place instead of stacking history.
  if (state.sheet !== "my-reviews") {
    clearReviewEditState();
    openSheet("my-reviews");
  }
  if (!isSignedIn()) return;
  myReviewsState.loading = true;
  render();
  await loadMyReviews();
  if (!myReviewsState.error) profileState.reviewCount = myReviewsState.items.length;
  if (state.sheet === "my-reviews") render();
}

async function openInvite(handle) {
  state.inviteHandle = String(handle || "").trim();
  if (!isSignedIn()) sessionStorage.setItem(AUTH_SHEET_KEY, "invite");
  openSheet("invite", { inviteHandle: state.inviteHandle });
  friendsState.inviteBusy = true;
  render();
  await resolveInvite(state.inviteHandle);
  friendsState.inviteBusy = false;
  if (state.sheet === "invite") render();
}

async function shareInviteLink() {
  const url = inviteUrl(profileState.profile);
  try {
    if (navigator.share) {
      await navigator.share({ title: "Pin & Fly", text: t("inviteTitle"), url });
      return;
    }
    await navigator.clipboard.writeText(url);
    showToast(t("inviteCopied"));
  } catch (error) {
    if (error?.name === "AbortError") return;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t("inviteCopied"));
    } catch {
      showToast(t("inviteShareFailed"));
    }
  }
}

function afterSignedIn() {
  const placeId = state.authFromPlace || sessionStorage.getItem(AUTH_RETURN_KEY);
  const returnSheet = sessionStorage.getItem(AUTH_SHEET_KEY);
  sessionStorage.removeItem(AUTH_RETURN_KEY);
  sessionStorage.removeItem(AUTH_SHEET_KEY);
  state.authFromPlace = null;
  syncSocial().catch(() => {});
  if (placeId && PLACES.some((place) => place.id === placeId)) {
    state.sheet = "detail";
    state.placeId = placeId;
    if (draft.placeId !== placeId) resetDraft(placeId);
    reviewState.loading = true;
    render();
    replaceHistory();
    return;
  }
  if (state.inviteHandle) {
    openInvite(state.inviteHandle);
    return;
  }
  if (returnSheet === "profile" || returnSheet === "friends" || returnSheet === "invite" || returnSheet === "my-reviews") {
    if (returnSheet === "profile") openProfile();
    else if (returnSheet === "friends") openFriends();
    else if (returnSheet === "my-reviews") openMyReviews();
    else openInvite(state.inviteHandle);
    return;
  }
  state.sheet = "profile";
  render();
}

function playStarCascade(rating) {
  const stars = [...document.querySelectorAll(".stars.pick .star")];
  stars.forEach((star, index) => {
    if (index >= rating) return;
    window.setTimeout(() => {
      star.classList.remove("pop");
      void star.offsetWidth;
      star.classList.add("pop");
      if (index === rating - 1) {
        const burst = document.createElement("span");
        burst.className = "star-burst";
        star.appendChild(burst);
        window.setTimeout(() => burst.remove(), 540);
      }
    }, index * 60);
  });
}

function playHeart(id) {
  const button = document.querySelector(`.heart[data-fav="${id}"]`);
  if (!button) return;
  button.classList.add("pop");
  const burst = document.createElement("span");
  burst.className = "heart-burst";
  button.appendChild(burst);
  window.setTimeout(() => {
    button.classList.remove("pop");
    burst.remove();
  }, 520);
}

function onClick(event) {
  const langChoice = event.target.closest("[data-lang]");
  if (langChoice && LANGS.includes(langChoice.getAttribute("data-lang"))) {
    state.lang = langChoice.getAttribute("data-lang");
    state.langOpen = false;
    state.langPinned = true;
    localStorage.setItem(LANG_KEY, state.lang);
    const tagline = document.querySelector("#splash-tagline");
    if (tagline) tagline.textContent = t("tagline");
    render();
    return;
  }
  if (state.langOpen && !event.target.closest(".lang-wrap")) {
    state.langOpen = false;
    if (!event.target.closest("button, [data-place], [data-action], [data-dest], [data-cat], a")) {
      render();
      return;
    }
  }

  if (suppressClick) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  const zoom = event.target.closest("[data-zoom]");
  if (zoom) {
    const kind = zoom.getAttribute("data-zoom");
    if (kind === "in") zoomBy(1.35);
    else if (kind === "out") zoomBy(1 / 1.35);
    else resetView();
    return;
  }

  const fav = event.target.closest("[data-fav]");
  if (fav) {
    event.preventDefault();
    event.stopPropagation();
    const id = fav.getAttribute("data-fav");
    const turningOn = !isFav(id);
    toggleFav(id);
    render();
    if (turningOn) playHeart(id);
    return;
  }

  const tab = event.target.closest("[data-auth-tab]");
  if (tab) {
    state.authTab = tab.getAttribute("data-auth-tab");
    state.authError = "";
    state.authNote = "";
    render();
    return;
  }

  const searchExample = event.target.closest("[data-search-example]");
  if (searchExample) {
    state.query = searchExample.getAttribute("data-search-example") || "";
    render();
    return;
  }

  const place = event.target.closest("[data-place]");
  if (place && !event.target.closest("[data-action]")) {
    openPlace(place.getAttribute("data-place"), place.classList.contains("place-pin") ? "map" : state.sheet || "category");
    return;
  }

  const dest = event.target.closest("[data-dest]");
  if (dest) {
    const destId = dest.getAttribute("data-dest");
    if (dest.classList.contains("pin") && !state.sheet) {
      toggleMapDestination(destId);
      return;
    }
    selectDestination(destId, { openPicker: state.sheet === "search" || state.sheet === "destinations" });
    return;
  }

  const cat = event.target.closest("[data-cat]");
  if (cat) {
    openCategory(cat.getAttribute("data-cat"));
    return;
  }

  const tripDays = event.target.closest("[data-trip-days]");
  if (tripDays) {
    state.tripDays = Number(tripDays.getAttribute("data-trip-days"));
    render();
    return;
  }
  const tripStyle = event.target.closest("[data-trip-style]");
  if (tripStyle) {
    state.tripStyle = tripStyle.getAttribute("data-trip-style");
    render();
    return;
  }
  const tripMonth = event.target.closest("[data-trip-month]");
  if (tripMonth) {
    state.tripMonth = Number(tripMonth.getAttribute("data-trip-month"));
    render();
    return;
  }
  const seasonMonth = event.target.closest("[data-season-month]");
  if (seasonMonth) {
    state.seasonMonth = Number(seasonMonth.getAttribute("data-season-month"));
    render();
    return;
  }
  const openNote = event.target.closest("[data-open-note]");
  if (openNote) {
    const day = openNote.getAttribute("data-open-note");
    const plannerBody = document.querySelector("#planner-body");
    const plannerScroll = plannerBody ? plannerBody.scrollTop : 0;
    state.openNotes[day] = true;
    render();
    restoreSheetScroll(plannerScroll);
    const noteField = document.querySelector(`[data-day-notes="${day}"]`);
    noteField?.focus({ preventScroll: true });
    restoreSheetScroll(plannerScroll);
    return;
  }
  const removePlace = event.target.closest("[data-remove-place]");
  if (removePlace) {
    const [day, placeId] = removePlace.getAttribute("data-remove-place").split(":");
    const row = removePlace.closest(".trip-place");
    const finish = () => {
      const plannerBody = document.querySelector("#planner-body");
      const plannerScroll = plannerBody ? plannerBody.scrollTop : 0;
      const target = state.trip?.days?.find((item) => item.day === Number(day));
      if (target) target.placeIds = target.placeIds.filter((id) => id !== placeId);
      render();
      restoreSheetScroll(plannerScroll);
    };
    if (row) {
      row.classList.add("leaving");
      window.setTimeout(finish, 240);
    } else finish();
    return;
  }
  const addFriend = event.target.closest("[data-add-friend]");
  if (addFriend) {
    sendFriendRequest(addFriend.getAttribute("data-add-friend"))
      .then((result) => {
        showToast(result === "accepted" ? t("friendAdded") : t("friendRequestSent"));
        render();
      })
      .catch((error) => {
        const code = error?.message;
        showToast(code === "already" ? t("alreadyFriends") : code === "pending" ? t("requestPending") : t("friendRequestFailed"));
      });
    return;
  }
  const acceptReq = event.target.closest("[data-accept]");
  if (acceptReq) {
    respondToRequest(acceptReq.getAttribute("data-accept"), "accepted")
      .then(() => {
        showToast(t("friendAdded"));
        render();
      })
      .catch(() => showToast(t("friendRequestFailed")));
    return;
  }
  const declineReq = event.target.closest("[data-decline]");
  if (declineReq) {
    respondToRequest(declineReq.getAttribute("data-decline"), "declined")
      .then(() => {
        showToast(t("requestDeclined"));
        render();
      })
      .catch(() => showToast(t("friendRequestFailed")));
    return;
  }
  const cancelReq = event.target.closest("[data-cancel-request]");
  if (cancelReq) {
    removeFriendship(cancelReq.getAttribute("data-cancel-request"))
      .then(() => {
        showToast(t("requestCancelled"));
        render();
      })
      .catch(() => showToast(t("friendRequestFailed")));
    return;
  }
  const removeFriend = event.target.closest("[data-remove-friend]");
  if (removeFriend) {
    removeFriendship(removeFriend.getAttribute("data-remove-friend"))
      .then(() => {
        showToast(t("friendRemoved"));
        render();
      })
      .catch(() => showToast(t("friendRequestFailed")));
    return;
  }
  const friendDest = event.target.closest("[data-friend-dest]");
  if (friendDest) {
    const destId = friendDest.getAttribute("data-friend-dest");
    if (DESTINATIONS.some((dest) => dest.id === destId)) {
      state.sheet = null;
      selectDestination(destId);
    }
    return;
  }

  const loadTrip = event.target.closest("[data-load-trip]");
  if (loadTrip) {
    const found = state.savedTrips.find((item) => item.id === loadTrip.getAttribute("data-load-trip"));
    if (found) {
      const meta = found.meta || found.meta_json || {};
      state.trip = {
        id: found.id,
        title: found.title,
        days: found.days || found.days_json || [],
        meta,
      };
      if (meta.days) state.tripDays = meta.days;
      if (meta.style) state.tripStyle = meta.style;
      if (meta.month) state.tripMonth = meta.month;
      if (typeof meta.kosher === "boolean") state.tripKosher = meta.kosher;
      state.sheet = "planner";
      render();
      window.requestAnimationFrame(() => {
        document.querySelector("#trip-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    return;
  }

  const action = event.target.closest("[data-action]")?.getAttribute("data-action");
  if (!action) return;

  if (action === "lang") {
    state.langOpen = !state.langOpen;
    render();
  } else if (action === "account") {
    state.authFromPlace = null;
    state.authError = "";
    state.authNote = "";
    openSheet("account");
  } else if (action === "profile") {
    openProfile();
  } else if (action === "toggle-profile-edit") {
    state.profileEditOpen = !state.profileEditOpen;
    render();
  } else if (action === "toggle-profile-email") {
    state.profileEmailOpen = !state.profileEmailOpen;
    render();
  } else if (action === "friends") {
    openFriends();
  } else if (action === "my-reviews" || action === "retry-my-reviews") {
    openMyReviews();
  } else if (action === "install-app" || action === "install-now") {
    promptInstall();
  } else if (action === "edit-review") {
    const reviewId = event.target.closest("[data-review-id]")?.getAttribute("data-review-id");
    const item = myReviewsState.items.find((entry) => String(entry.id) === String(reviewId));
    if (!item) return;
    clearReviewEditState();
    state.editingReviewId = item.id;
    state.editReviewRating = Number(item.rating) || 0;
    state.editReviewText = item.comment || "";
    render();
    window.requestAnimationFrame(() => document.querySelector("#edit-review-text")?.focus());
  } else if (action === "edit-rate") {
    state.editReviewRating = Number(event.target.closest("[data-rating]")?.getAttribute("data-rating") || 0);
    state.editReviewMessage = "";
    render();
  } else if (action === "cancel-edit-review") {
    clearReviewEditState();
    render();
  } else if (action === "delete-review") {
    const reviewId = event.target.closest("[data-review-id]")?.getAttribute("data-review-id");
    const item = myReviewsState.items.find((entry) => String(entry.id) === String(reviewId));
    if (!item) return;
    clearReviewEditState();
    state.confirmDeleteReviewId = item.id;
    render();
  } else if (action === "cancel-delete-review") {
    clearReviewEditState();
    render();
  } else if (action === "confirm-delete-review") {
    const reviewId = event.target.closest("[data-review-id]")?.getAttribute("data-review-id");
    const item = myReviewsState.items.find((entry) => String(entry.id) === String(reviewId));
    if (item) confirmReviewDelete(item.id);
  } else if (action === "report-review") {
    const reviewId = event.target.closest("[data-review-id]")?.getAttribute("data-review-id");
    if (reviewId) openReport(reviewId);
    render();
  } else if (action === "cancel-report") {
    closeReport();
    render();
  } else if (action === "report-reason") {
    const el = event.target.closest("[data-review-id]");
    const reviewId = el?.getAttribute("data-review-id");
    const reason = el?.getAttribute("data-reason") || "other";
    const item =
      reviewState.items.find((entry) => String(entry.id) === String(reviewId)) ||
      friendsState.feed.find((entry) => String(entry.id) === String(reviewId));
    if (item && !reportState.busy) {
      reportState.busy = true;
      render();
      submitReport(item, reason).then((saved) => {
        closeReport();
        if (saved) {
          showToast(t("reportDone"));
        } else {
          showToast(t("reportMail"));
          window.location.href = reportMailtoUrl(item, reason);
        }
        render();
      });
    }
  } else if (action === "share-location") {
    profileState.draft.share_location = !profileState.draft.share_location;
    render();
  } else if (action === "copy-invite") {
    navigator.clipboard.writeText(inviteUrl(profileState.profile)).then(
      () => showToast(t("inviteCopied")),
      () => showToast(t("inviteShareFailed")),
    );
  } else if (action === "share-invite") {
    shareInviteLink();
  } else if (action === "accept-invite") {
    const target = friendsState.inviteProfile;
    if (!target) return;
    friendsState.inviteBusy = true;
    render();
    const work =
      friendsState.inviteStatus === "incoming"
        ? respondToRequest(friendsState.friendships.find((row) => row.requester_id === target.id)?.id, "accepted")
        : sendFriendRequest(target.id);
    Promise.resolve(work)
      .then(() => resolveInvite(state.inviteHandle))
      .then(() => {
        friendsState.inviteBusy = false;
        showToast(friendsState.inviteStatus === "already" ? t("friendAdded") : t("friendRequestSent"));
        render();
      })
      .catch(() => {
        friendsState.inviteBusy = false;
        showToast(t("friendRequestFailed"));
        render();
      });
  } else if (action === "sign-in-review") {
    state.authFromPlace = state.placeId;
    state.authError = "";
    state.authNote = "";
    openSheet("account");
  } else if (action === "favorites") {
    state.returnSheet = state.sheet === "picker" ? "picker" : null;
    openSheet("favorites");
  } else if (action === "search") {
    state.query = "";
    openSheet("search");
  } else if (action === "menu" || action === "browse-region") {
    openSheet("picker");
  } else if (action === "destinations") {
    openSheet("destinations");
  } else if (action === "kosher") {
    state.kosherOnly = !state.kosherOnly;
    render();
  } else if (action === "toggle-hotel-filters") {
    toggleFilterPanel("hotelFiltersOpen");
  } else if (action === "close-hotel-filters") {
    closeFilterPanel("hotelFiltersOpen");
  } else if (action === "clear-hotel-filters") {
    state.hotelStarsFilter = "all";
    state.hotelPriceFilter = "all";
    render();
  } else if (action === "toggle-restaurant-filters") {
    toggleFilterPanel("restaurantFiltersOpen");
  } else if (action === "close-restaurant-filters") {
    closeFilterPanel("restaurantFiltersOpen");
  } else if (action === "clear-restaurant-filters") {
    state.restaurantPriceFilter = "all";
    render();
  } else if (action === "toggle-attraction-filters") {
    toggleFilterPanel("attractionFiltersOpen");
  } else if (action === "close-attraction-filters") {
    closeFilterPanel("attractionFiltersOpen");
  } else if (action === "clear-attraction-filters") {
    state.attractionSub = "all";
    render();
  } else if (action.startsWith("filter-")) {
    const value = event.target.closest("[data-filter]")?.getAttribute("data-filter") || "all";
    if (action === "filter-attraction-sub") state.attractionSub = value;
    else if (action === "filter-hotel-stars") state.hotelStarsFilter = value;
    else if (action === "filter-hotel-price") state.hotelPriceFilter = value;
    else if (action === "filter-restaurant-price") state.restaurantPriceFilter = value;
    // Panel stays open after selecting, so hotels can combine stars and
    // price; it closes via the X button or a second Filter tap.
    render();
  } else if (action === "clear-region") {
    clearDestinationSelection();
  } else if (action === "close") {
    goBack();
  } else if (action === "rate") {
    draft.rating = Number(event.target.closest("[data-rating]")?.getAttribute("data-rating") || 0);
    draft.message = "";
    render();
    playStarCascade(draft.rating);
  } else if (action === "drop-photo") {
    dropPhoto(Number(event.target.closest("[data-index]")?.getAttribute("data-index")));
    render();
  } else if (action === "view-photo") {
    state.lightbox = event.target.closest("[data-photo]")?.getAttribute("data-photo") || null;
    render();
  } else if (action === "close-photo") {
    state.lightbox = null;
    render();
  } else if (action === "share") {
    sharePlace();
  } else if (action === "near-me") {
    locateNearMe();
  } else if (action === "google") {
    if (!supabaseConfigured) {
      state.authError = t("authUnavailable");
      render();
      return;
    }
    if (state.authFromPlace) sessionStorage.setItem(AUTH_RETURN_KEY, state.authFromPlace);
    if (state.sheet === "profile" || state.sheet === "friends" || state.sheet === "invite" || state.sheet === "my-reviews") {
      sessionStorage.setItem(AUTH_SHEET_KEY, state.sheet);
    }
    state.authBusy = true;
    render();
    signInWithGoogle().then(({ error }) => {
      if (error) {
        state.authBusy = false;
        state.authError = error.message || t("authFailed");
        render();
      }
    });
  } else if (action === "sign-out") {
    signOut().then(() => {
      resetProfileState();
      resetFriendsState();
      resetMyReviewsState();
      clearReviewEditState();
      state.profileEditOpen = false;
      state.profileEmailOpen = false;
      state.sheet = "profile";
      render();
    });
  } else if (action === "back") {
    goBack();
  } else if (action === "add-to-trip") {
    const place = PLACES.find((item) => item.id === state.placeId);
    if (!place) return;
    // Like the planner's own add/remove edits, this updates the in-memory
    // trip; it persists when the user taps Save trip in the planner.
    const result = addPlaceToTrip(state.trip, place, {
      id: crypto.randomUUID(),
      title: `${destName(place.destination)} · ${t("tripPlanner")}`,
    });
    state.trip = result.trip;
    openSheet("planner");
    if (result.added) showToast(t("addedToTrip"));
    window.requestAnimationFrame(() => {
      const target =
        document.querySelector(`[data-stay-day="${result.day}"]`) ||
        document.querySelector(`[data-trip-day="${result.day}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  } else if (action === "planner") {
    openSheet("planner");
  } else if (action === "seasons") {
    openSheet("seasons");
  } else if (action === "tools") {
    openSheet("tools");
  } else if (action === "budget") {
    openSheet("budget");
  } else if (action === "events") {
    openSheet("events");
  } else if (action === "event-filter") {
    state.eventFilter = event.target.closest("[data-filter]")?.getAttribute("data-filter") || "all";
    render();
  } else if (action === "open-event") {
    state.eventId = event.target.closest("[data-event-id]")?.getAttribute("data-event-id") || null;
    if (state.eventId) openSheet("event-detail");
  } else if (action === "add-event-to-trip") {
    const ev = EVENTS.find((item) => item.id === state.eventId);
    if (!ev) return;
    const next = nextOccurrence(ev, bangkokToday());
    const note = `🎉 ${eventText(ev, "name")}${next ? ` · ${formatEventDate(next.start)}` : ""} · ${eventText(ev, "venue")}`;
    const result = addEventToTrip(
      state.trip,
      { destination: ev.destination, note },
      { id: crypto.randomUUID(), title: `${destName(ev.destination)} · ${t("tripPlanner")}` },
    );
    state.trip = result.trip;
    openSheet("planner");
    if (result.added) showToast(t("addedToTrip"));
    window.requestAnimationFrame(() => {
      document.querySelector(`[data-trip-day="${result.day}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  } else if (action === "delete-expense") {
    const expenseId = event.target.closest("[data-expense-id]")?.getAttribute("data-expense-id");
    if (expenseId && deleteExpense(state.budget, expenseId)) {
      saveBudget(state.budget);
      showToast(t("expenseDeleted"));
    }
  } else if (action === "suggest") {
    openSheet("suggest");
  } else if (action === "photo-credits") {
    openSheet("photo-credits");
  } else if (action === "admin" && isOwner()) {
    openSheet("admin");
    loadAdmin().then(() => {
      if (state.sheet === "admin") render();
    });
  } else if (action === "admin-refresh" && isOwner()) {
    adminState.loaded = false;
    render();
    loadAdmin().then(() => {
      if (state.sheet === "admin") render();
    });
  } else if (action === "trip-kosher") {
    state.tripKosher = !state.tripKosher;
    render();
  } else if (action === "generate-trip") {
    const generated = generateItinerary({
      days: state.tripDays,
      style: state.tripStyle,
      month: state.tripMonth,
      kosher: state.tripKosher,
      places: PLACES,
    });
    generated.id = crypto.randomUUID();
    generated.title = `${state.tripDays} ${t("daysLabel")} · ${t(state.tripStyle)}`;
    state.trip = generated;
    state.openNotes = {};
    render();
    window.requestAnimationFrame(() => {
      document.querySelector("#trip-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  } else if (action === "save-copy") {
    saveSharedCopy();
  } else if (action === "save-trip") {
    saveCurrentTrip();
  } else if (action === "share-trip") {
    shareCurrentTrip();
  }
}

async function saveCurrentTrip() {
  if (!state.trip) return;
  const local = upsertLocalTrip(state.trip);
  state.savedTrips = loadLocalTrips();
  if (!isSignedIn()) {
    showToast(t("tripSaved"));
    return;
  }
  try {
    await saveRemoteTrip(local);
    showToast(t("tripSaved"));
  } catch {
    showToast(t("tripSaveFailed"));
  }
}

async function sendSuggestion() {
  if (!isSignedIn()) {
    showToast(t("signInToSuggest"));
    return;
  }
  const placeName = state.suggestName.trim();
  if (!placeName) return;
  state.suggestBusy = true;
  render();
  try {
    await submitPlaceSuggestion({
      author_name: publicName(profileState.profile) || t("traveler"),
      place_name: placeName,
      destination: state.suggestDest,
      category: state.suggestCat,
      note: state.suggestNote.trim(),
      maps_url: state.suggestMaps.trim(),
    });
    state.suggestBusy = false;
    state.suggestName = "";
    state.suggestNote = "";
    state.suggestMaps = "";
    showToast(t("suggestionSaved"));
  } catch {
    state.suggestBusy = false;
    showToast(t("suggestionFailed"));
  }
}

function tripShareUrl(trip) {
  const preferUuid = isSignedIn() && isTripUuid(trip.id);
  const token = shareTokenForTrip(trip, { preferUuid });
  const params = new URLSearchParams();
  params.set("trip", token);
  params.set("lang", state.lang === "he" ? "he" : "en");
  return `${window.location.origin}/?${params.toString()}`;
}

async function shareCurrentTrip() {
  if (!state.trip) return;
  if (isSignedIn()) {
    try {
      await saveRemoteTrip(state.trip);
    } catch {
      /* encoded links still work if the remote save fails */
    }
  }
  const text = itineraryText(state.trip, {
    destName,
    placeName: (id) => {
      const place = PLACES.find((item) => item.id === id);
      return place ? placeText(place, "name") : "";
    },
    t,
    lang: state.lang,
    fxRates: state.fxRates,
  });
  const url = tripShareUrl(state.trip);
  try {
    if (navigator.share) {
      await navigator.share({ title: state.trip.title || t("tripPlanner"), text, url });
      return;
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    showToast(t("tripCopied"));
  } catch (error) {
    if (error?.name === "AbortError") return;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t("tripCopied"));
    } catch {
      showToast(t("tripShareFailed"));
    }
  }
}

function saveSharedCopy() {
  if (!state.sharedTrip) return;
  const copy = {
    ...state.sharedTrip,
    id: crypto.randomUUID(),
    title: state.sharedTrip.title || t("tripPlanner"),
    days: (state.sharedTrip.days || []).map((day) => ({ ...day, placeIds: [...(day.placeIds || [])] })),
  };
  state.trip = copy;
  upsertLocalTrip(copy);
  state.savedTrips = loadLocalTrips();
  if (isSignedIn()) saveRemoteTrip(copy).catch(() => {});
  state.sheet = "planner";
  showToast(t("copySaved"));
}

async function openSharedTrip(token) {
  state.sheet = "shared-trip";
  state.sharedTrip = null;
  state.sharedTripError = "";
  state.sharedTripToken = token;
  render();
  try {
    let trip = null;
    if (isTripUuid(token)) trip = await fetchSharedTrip(token);
    if (!trip) trip = decodeTripPayload(token);
    if (!trip) {
      state.sharedTripError = t("sharedTripMissing");
    } else {
      state.sharedTrip = trip;
    }
  } catch {
    const decoded = decodeTripPayload(token);
    if (decoded) state.sharedTrip = decoded;
    else state.sharedTripError = t("sharedTripMissing");
  }
  if (!LANGS.includes(urlLang) && state.sharedTrip) {
    const haystack = `${state.sharedTrip.title || ""} ${(state.sharedTrip.days || []).map((day) => day.notes || "").join(" ")}`;
    if (hasHebrew(haystack) && state.lang !== "he") {
      state.lang = "he";
      localStorage.setItem(LANG_KEY, "he");
    }
  }
  if (state.sheet === "shared-trip") {
    render();
    replaceHistory();
  }
}

async function onChange(event) {
  if (event.target.id === "expense-currency") {
    state.budgetDraft.currency = event.target.value;
    return;
  }
  if (event.target.id === "expense-category") {
    state.budgetDraft.category = event.target.value;
    return;
  }
  if (event.target.id === "expense-date") {
    state.budgetDraft.date = event.target.value;
    return;
  }
  if (event.target.id === "fx-from") {
    state.fxFrom = event.target.value;
    render();
    return;
  }
  if (event.target.id === "fx-to") {
    state.fxTo = event.target.value;
    render();
    return;
  }
  if (event.target.matches("[data-add-place]")) {
    const day = Number(event.target.getAttribute("data-add-place"));
    const placeId = event.target.value;
    const target = state.trip?.days?.find((item) => item.day === day);
    if (target && placeId && !target.placeIds.includes(placeId)) target.placeIds.push(placeId);
    const plannerScroll = document.querySelector("#planner-body")?.scrollTop || 0;
    render();
    restoreSheetScroll(plannerScroll);
    return;
  }
  if (event.target.id === "suggest-dest") {
    state.suggestDest = event.target.value;
    return;
  }
  if (event.target.id === "suggest-cat") {
    state.suggestCat = event.target.value;
    return;
  }
  if (event.target.id === "profile-location") {
    profileState.draft.current_location = event.target.value;
    return;
  }
  if (event.target.id === "avatar-input") {
    const file = event.target.files?.[0];
    if (!file) return;
    pickAvatar(file)
      .then(() => render())
      .catch(() => {
        profileState.note = t("photoTypeError");
        render();
      });
    return;
  }
  if (event.target.id !== "review-photos") return;
  try {
    await addPhotos(event.target.files || [], t);
  } catch {
    draft.message = t("reviewFailed");
  }
  render();
}

async function onSubmit(event) {
  if (event.target.matches("[data-auth-form]")) {
    event.preventDefault();
    const name = document.querySelector("#auth-name");
    const email = document.querySelector("#auth-email");
    const password = document.querySelector("#auth-password");
    if (name) state.authName = name.value;
    if (email) state.authEmail = email.value;
    if (password) state.authPassword = password.value;
    await submitAuth();
    return;
  }
  if (event.target.matches("[data-budget-form]")) {
    event.preventDefault();
    const { code } = displayCurrency(state.lang);
    const amount = Number(document.querySelector("#budget-total")?.value);
    state.budget.budgetThb =
      Number.isFinite(amount) && amount > 0 ? toThb(amount, code, state.fxRates) : 0;
    saveBudget(state.budget);
    showToast(t("budgetSaved"));
    return;
  }
  if (event.target.matches("[data-expense-form]")) {
    event.preventDefault();
    const added = addExpense(
      state.budget,
      {
        amount: document.querySelector("#expense-amount")?.value,
        currency: document.querySelector("#expense-currency")?.value,
        category: document.querySelector("#expense-category")?.value,
        note: document.querySelector("#expense-note")?.value,
        date: document.querySelector("#expense-date")?.value,
      },
      state.fxRates,
    );
    if (!added) return;
    saveBudget(state.budget);
    state.budgetDraft = { ...state.budgetDraft, amount: "", note: "" };
    showToast(t("expenseAdded"));
    return;
  }
  if (event.target.matches("[data-suggest-form]")) {
    event.preventDefault();
    await sendSuggestion();
    return;
  }
  if (event.target.matches("[data-profile-form]")) {
    event.preventDefault();
    const username = document.querySelector("#profile-username");
    const status = document.querySelector("#profile-status");
    const location = document.querySelector("#profile-location");
    if (username) profileState.draft.username = username.value;
    if (status) profileState.draft.status_text = status.value.slice(0, 100);
    if (location) profileState.draft.current_location = location.value;
    profileState.saving = true;
    render();
    const ok = await saveOwnProfile(t);
    if (ok) showToast(t("profileSaved"));
    else render();
    return;
  }
  if (event.target.matches("[data-edit-review-form]")) {
    event.preventDefault();
    await saveReviewEdit();
    return;
  }
  if (!event.target.matches("[data-review-form]")) return;
  event.preventDefault();
  const text = document.querySelector("#review-text");
  if (text) draft.text = text.value;
  draft.submitting = true;
  render();
  await submitReview(state.placeId, t);
  render();
}

function onInput(event) {
  if (event.target.id === "expense-amount") {
    state.budgetDraft.amount = event.target.value;
    return;
  }
  if (event.target.id === "expense-note") {
    state.budgetDraft.note = event.target.value;
    return;
  }
  if (event.target.id === "review-text") {
    draft.text = event.target.value;
    return;
  }
  if (event.target.id === "edit-review-text") {
    state.editReviewText = event.target.value;
    return;
  }
  if (event.target.id === "auth-email") {
    state.authEmail = event.target.value;
    return;
  }
  if (event.target.id === "auth-password") {
    state.authPassword = event.target.value;
    return;
  }
  if (event.target.id === "auth-name") {
    state.authName = event.target.value;
    return;
  }
  if (event.target.id === "fx-amount") {
    state.fxAmount = event.target.value;
    const result = document.querySelector(".fx-result");
    if (result) result.textContent = `${convertFx()} ${state.fxTo}`;
    return;
  }
  if (event.target.matches("[data-fx-rate]")) {
    const code = event.target.getAttribute("data-fx-rate");
    const value = Number(event.target.value);
    if (Number.isFinite(value) && value > 0) {
      state.fxRates[code] = value;
      saveFxRates();
    }
    const result = document.querySelector(".fx-result");
    if (result) result.textContent = `${convertFx()} ${state.fxTo}`;
    return;
  }
  if (event.target.matches("[data-day-notes]")) {
    const day = Number(event.target.getAttribute("data-day-notes"));
    const target = state.trip?.days?.find((item) => item.day === day);
    if (target) target.notes = event.target.value;
    return;
  }
  if (event.target.id === "suggest-name") {
    state.suggestName = event.target.value;
    return;
  }
  if (event.target.id === "suggest-note") {
    state.suggestNote = event.target.value;
    return;
  }
  if (event.target.id === "suggest-maps") {
    state.suggestMaps = event.target.value;
    return;
  }
  if (event.target.id === "profile-username") {
    profileState.draft.username = event.target.value;
    return;
  }
  if (event.target.id === "profile-status") {
    profileState.draft.status_text = event.target.value.slice(0, 100);
    const count = document.querySelector("#status-count");
    if (count) count.textContent = `${profileState.draft.status_text.length}/100`;
    return;
  }
  if (event.target.id === "friend-search") {
    friendsState.query = event.target.value;
    window.clearTimeout(friendSearchTimer);
    friendSearchTimer = window.setTimeout(async () => {
      if (state.sheet !== "friends") return;
      await runFriendSearch();
      if (state.sheet !== "friends") return;
      const active = document.activeElement?.id === "friend-search";
      const pos = active ? document.activeElement.selectionStart : 0;
      render();
      const input = document.querySelector("#friend-search");
      if (input) {
        input.focus();
        input.setSelectionRange(pos, pos);
      }
    }, 220);
    return;
  }
  if (event.target.id !== "search-input") return;
  state.query = event.target.value;
  const body = document.querySelector(".sheet-body");
  const hits = searchHits(state.query);
  if (!body) return;
  if (!state.query.trim()) {
    body.innerHTML = "";
    return;
  }
  body.innerHTML = `${hits.towns.length ? `<p class="label">${t("towns")}</p>` : ""}
    ${hits.towns.map((d) => `<button class="dest-item" data-dest="${d.id}">${destName(d.id)}</button>`).join("")}
    ${hits.places.length ? `<p class="label">${t("places")}</p>` : ""}
    ${hits.places.map(placeCard).join("")}
    ${!hits.towns.length && !hits.places.length ? `<p class="empty">${t("noResults")}</p>` : ""}`;
}

function readLaunchParams() {
  const params = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(String(window.location.hash || "").replace(/^#/, ""));
  return {
    place: params.get("place"),
    dest: params.get("dest"),
    cat: params.get("cat"),
    addFriend: params.get("addFriend"),
    trip: params.get("trip") || hash.get("trip"),
    lang: params.get("lang"),
  };
}

function applyLaunchParams() {
  const launch = readLaunchParams();
  if (LANGS.includes(launch.lang) && state.lang !== launch.lang) {
    state.lang = launch.lang;
    localStorage.setItem(LANG_KEY, launch.lang);
  }
  if (launch.dest && DESTINATIONS.some((dest) => dest.id === launch.dest)) {
    state.destination = launch.dest;
  }
  if (launch.cat && CATEGORIES.includes(launch.cat)) state.category = launch.cat;
  if (!launch.trip) history.replaceState(snapshot(), "", urlForState());
  if (launch.place && PLACES.some((place) => place.id === launch.place)) {
    const place = PLACES.find((item) => item.id === launch.place);
    state.detailFrom = "map";
    state.sheet = "detail";
    state.placeId = place.id;
    state.category = place.category;
    if (draft.placeId !== place.id) resetDraft(place.id);
    reviewState.loading = true;
    history.pushState(snapshot(), "", urlForState());
  } else if (launch.cat && CATEGORIES.includes(launch.cat)) {
    state.sheet = "category";
    history.pushState(snapshot(), "", urlForState());
  }
  if (launch.addFriend) {
    state.inviteHandle = launch.addFriend;
    state.sheet = "invite";
    history.pushState(snapshot(), "", urlForState());
    resolveInvite(launch.addFriend).then(() => {
      if (state.sheet === "invite") render();
    });
  }
  if (launch.trip) {
    openSharedTrip(launch.trip);
  }
}

async function hideSplash() {
  const splash = document.querySelector("#splash");
  const tagline = document.querySelector("#splash-tagline");
  if (tagline) tagline.textContent = t("tagline");
  const wait = Math.max(0, SPLASH_MS - (Date.now() - splashStarted));
  await new Promise((resolve) => window.setTimeout(resolve, wait));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#acccbf");
  if (!splash) return;
  splash.classList.add("fade");
  await new Promise((resolve) => window.setTimeout(resolve, 420));
  splash.remove();
}

async function boot() {
  const tagline = document.querySelector("#splash-tagline");
  if (tagline) tagline.textContent = t("tagline");
  // Map data files are versioned: phones that cached the pre-PR-#26
  // regions.json (ellipse placeholders for 7 destinations) kept serving it
  // from the service-worker + HTTP cache, so the blue highlight stayed an
  // ellipse. A versioned URL misses both caches and forces a fresh copy.
  // Bump MAP_DATA_VERSION whenever public/maps/*.json changes.
  const MAP_DATA_VERSION = "20261231b";
  try {
    const meta = await fetch(`/maps/meta.json?v=${MAP_DATA_VERSION}`).then((r) => r.json());
    state.rawPins = meta.pins;
  } catch {
    state.rawPins = {};
  }
  try {
    state.regions = await fetch(`/maps/regions.json?v=${MAP_DATA_VERSION}`).then((r) => r.json());
  } catch {
    state.regions = {};
  }
  try {
    state.placePins = await fetch(`/maps/places.json?v=${MAP_DATA_VERSION}`).then((r) => r.json());
  } catch {
    state.placePins = {};
  }
  await refreshFxRates();
  await initAuth();
  if (isSignedIn()) {
    try {
      const remote = await loadRemoteTrips();
      if (remote.length) state.savedTrips = remote;
    } catch {
      /* keep local trips if the remote list is unavailable */
    }
    await syncSocial();
  }
  const returnPlace = sessionStorage.getItem(AUTH_RETURN_KEY);
  if (returnPlace && isSignedIn()) {
    sessionStorage.removeItem(AUTH_RETURN_KEY);
    state.authFromPlace = returnPlace;
  }
  render();
  appBooted = true;
  applyLaunchParams();
  if (isSignedIn() && (state.authFromPlace || sessionStorage.getItem(AUTH_SHEET_KEY) || state.inviteHandle)) afterSignedIn();
  else render();
  historyReady = true;
  app.addEventListener("click", onClick);
  // A missing/broken place photo should never show as a blank grey box.
  app.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (img instanceof HTMLImageElement && img.classList.contains("card-photo") && !img.dataset.fallback) {
        img.dataset.fallback = "1";
        img.src = "/og.jpg";
      }
    },
    true,
  );
  app.addEventListener("input", onInput);
  app.addEventListener("change", onChange);
  app.addEventListener("submit", onSubmit);
  window.addEventListener("online", () => {
    state.online = true;
    render();
  });
  window.addEventListener("offline", () => {
    state.online = false;
    render();
  });
  window.addEventListener("resize", () => {
    invalidateMetrics();
    layoutPins();
  });
  // A request can arrive while the app sits in the background (installed PWA
  // resumed without a reload). Re-check the pending count on return to the
  // foreground so the profile badge appears without reopening the app.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !isSignedIn()) return;
    const before = friendsState.pendingCount;
    refreshPendingCount()
      .then(() => {
        if (friendsState.pendingCount !== before) render();
      })
      .catch(() => {});
  });
  window.addEventListener("popstate", (event) => {
    applyingHistory = true;
    applySnapshot(event.state?.sabai ? event.state : null);
    render();
    applyingHistory = false;
  });
  onAuthChange(() => {
    if (isSignedIn()) syncSocial().then(() => {
      if (state.sheet === "account" || state.sheet === "profile" || state.sheet === "friends" || state.sheet === "invite") afterSignedIn();
      else render();
    });
    else {
      resetProfileState();
      resetFriendsState();
      if (state.sheet === "detail" || state.sheet === "account" || state.sheet === "profile" || state.sheet === "friends" || state.sheet === "invite") render();
    }
  });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => layoutPins()).catch(() => {});
  }
  await hideSplash();
}

boot();
