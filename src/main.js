import "./styles.css";
import { PLACES } from "./data.js";
import { DESTINATIONS, STRINGS } from "./i18n.js";
import {
  addPhotos,
  draft,
  dropPhoto,
  loadReviews,
  resetDraft,
  reviewState,
  reviewsSection,
  submitReview,
} from "./reviews.js";

const FAV_KEY = "sabai-favorites";
const LANG_KEY = "sabai-lang";

// Nudge crowded labels so neighboring towns stay readable.
const PIN_NUDGE = {
  pai: { dx: -26, dy: -12 },
  "chiang-mai": { dx: 38, dy: 10 },
  bangkok: { dx: 8, dy: -4 },
  pattaya: { dx: 34, dy: 2 },
  "hua-hin": { dx: -38, dy: 16 },
  "koh-chang": { dx: 10, dy: 6 },
  "koh-tao": { dx: -54, dy: -30 },
  "koh-samui": { dx: 40, dy: 18 },
  phuket: { dx: -22, dy: 12 },
  krabi: { dx: 30, dy: -8 },
  "koh-phangan": { dx: -6, dy: 2 },
};

const PRIMARY = new Set(["pai", "chiang-mai", "bangkok", "koh-samui", "phuket", "krabi"]);
const MIN_ZOOM = 1;
const MAX_ZOOM = 5.2;
const SECONDARY_ZOOM = 1.42;
const PLACE_ZOOM = 2.15;

const view = { scale: 1, x: 0, y: 0 };
let suppressClick = false;

const LANGS = ["en", "he", "es", "ru"];
const savedLang = localStorage.getItem(LANG_KEY);

const state = {
  lang: LANGS.includes(savedLang) ? savedLang : "en",
  langOpen: false,
  screen: "landing",
  sheet: null,
  category: "hotels",
  destination: null,
  placeId: null,
  query: "",
  kosherOnly: false,
  favorites: loadFavorites(),
  pins: {},
  regions: {},
  placePins: {},
  lightbox: null,
};

const app = document.querySelector("#app");

function loadFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites));
}

function t(key) {
  return STRINGS[state.lang][key] || STRINGS.en[key] || key;
}

function destName(id) {
  const dest = DESTINATIONS.find((d) => d.id === id);
  if (!dest) return t("allThailand");
  return dest[state.lang];
}

function destTagline(id) {
  const dest = DESTINATIONS.find((d) => d.id === id);
  if (!dest) return "";
  return dest.tagline?.[state.lang] || dest.tagline?.en || "";
}

function placeText(place, field) {
  return place[field][state.lang] || place[field].en;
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
    beaches: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 4v3"/><path d="M12 7c-4 0-7 2.2-8 5 3-1.2 5.2-1.2 8 0 2.8-1.2 5-1.2 8 0-1-2.8-4-5-8-5z"/><path d="M12 12v8"/><path d="M5 20h14"/></svg>',
    spas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/></svg>',
    markets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 9h16l-1.2 10.2A1.5 1.5 0 0 1 17.3 20.5H6.7a1.5 1.5 0 0 1-1.5-1.3L4 9z"/><path d="M8 9V7.5A4 4 0 0 1 16 7.5V9"/></svg>',
    chabad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z"/></svg>',
    heartOn: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 6 8 12l6 6"/></svg>',
  };
  return icons[name] || "";
}

function filteredPlaces() {
  return PLACES.filter((place) => {
    if (place.category !== state.category) return false;
    if (state.destination && place.destination !== state.destination) return false;
    if (state.category === "restaurants" && state.kosherOnly && !place.kosher) return false;
    return true;
  });
}

function searchHits(query) {
  const q = query.trim().toLowerCase();
  if (!q) return { places: [], towns: [] };
  const towns = DESTINATIONS.filter((d) => `${d.en} ${d.he} ${d.es} ${d.ru}`.toLowerCase().includes(q));
  const places = PLACES.filter((place) => {
    const hay = [
      place.name.en,
      place.name.he,
      place.name.es,
      place.name.ru,
      place.area.en,
      place.area.he,
      place.area.es,
      place.area.ru,
      place.blurb.en,
      place.blurb.he,
      place.blurb.es,
      place.blurb.ru,
      destName(place.destination),
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
  return { places, towns };
}

function heartButton(id) {
  const on = isFav(id);
  return `<button class="heart ${on ? "on" : ""}" data-fav="${id}" aria-label="${t("saved")}">${on ? icon("heartOn") : icon("heart")}</button>`;
}

function placeCard(place) {
  return `<article class="card" data-place="${place.id}">
    <img src="${place.photo}" alt="" loading="lazy" />
    <div>
      <h3>${placeText(place, "name")}</h3>
      <p class="area">${placeText(place, "area")}</p>
      <p class="blurb">${placeText(place, "blurb")}</p>
      ${place.kosher ? `<p class="kosher-tag">${t("kosher")}</p>` : ""}
    </div>
    ${heartButton(place.id)}
  </article>`;
}

function langControl() {
  const options = [
    ["en", "EN", "English"],
    ["he", "HE", "עברית"],
    ["es", "ES", "Español"],
    ["ru", "RU", "Русский"],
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

function topbar(mode) {
  const sheetOpen = Boolean(state.sheet);
  if (mode === "landing") {
    return `<div class="topbar">
      <button class="icon-btn blue" data-action="favorites" aria-label="${t("profile")}">${icon("user")}</button>
      ${langControl()}
    </div>`;
  }
  return `<div class="topbar">
    <div class="top-left">
      <button class="icon-btn blue" data-action="favorites" aria-label="${t("profile")}">${icon("user")}</button>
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

function pinsHtml() {
  return "";
}

function zoomControls() {
  return `<div class="zoom-controls">
    <button type="button" data-zoom="in" aria-label="${t("zoomIn")}">+</button>
    <button type="button" data-zoom="out" aria-label="${t("zoomOut")}">−</button>
    <button type="button" data-zoom="reset" aria-label="${t("resetMap")}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12a7 7 0 1 0 2-4.9"/><path d="M5 5v4h4"/></svg>
    </button>
  </div>`;
}

const CATEGORIES = ["hotels", "restaurants", "bars", "clubs", "diving", "beaches", "spas", "markets", "chabad"];

function pickerSheet() {
  const sub = state.destination ? destName(state.destination) : t("allThailand");
  return `<section class="sheet picker">
    <div class="sheet-head">
      <p class="sub">${sub}</p>
      <h2>${t("whatAreYouAfter")}</h2>
    </div>
    <div class="sheet-body">
      ${CATEGORIES.map(
        (cat) => `<button class="pick-row" data-cat="${cat}">${icon(cat)}<span>${t(cat)}</span></button>`
      ).join("")}
      <button class="pick-row" data-action="favorites">${icon("heart")}<span>${t("favorites")}</span></button>
    </div>
  </section>`;
}

function categorySheet() {
  const title = t(state.category);
  const sub = state.destination ? destName(state.destination) : t("allThailand");
  const places = filteredPlaces();
  const empty = state.category === "restaurants" && state.kosherOnly ? t("kosherEmpty") : t("noResults");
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
    </div>
    <div class="sheet-body">
      ${places.length ? places.map(placeCard).join("") : `<p class="empty">${empty}</p>`}
    </div>
  </section>`;
}

function detailSheet() {
  const place = PLACES.find((p) => p.id === state.placeId);
  if (!place) return "";
  return `<section class="sheet">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
    </div>
    <div class="sheet-body detail">
      <img class="detail-photo" src="${place.photo}" alt="" />
      <div style="display:flex;justify-content:space-between;align-items:start;gap:8px">
        <h3>${placeText(place, "name")}</h3>
        ${heartButton(place.id)}
      </div>
      <p class="area">${placeText(place, "area")}</p>
      <p>${placeText(place, "description")}</p>
      <p class="label">${t("neighborhood")}</p>
      <p>${placeText(place, "neighborhood")}</p>
      <p class="label">${t("tips")}</p>
      <p>${placeText(place, "tips")}</p>
      ${reviewsSection(t, state.lang)}
    </div>
    ${
      state.lightbox
        ? `<div class="photo-lightbox" data-action="close-photo">
            <button type="button" data-action="close-photo">${t("closePhoto")}</button>
            <img src="/api/photos?id=${encodeURIComponent(state.lightbox)}" alt="" />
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
      <h2>${t("profile")}</h2>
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
          ? ""
          : `${hits.towns.length ? `<p class="label">${t("towns")}</p>` : ""}
             ${hits.towns
               .map((d) => `<button class="dest-item" data-dest="${d.id}">${d[state.lang]}</button>`)
               .join("")}
             ${hits.places.length ? `<p class="label">${t("places")}</p>` : ""}
             ${hits.places.map(placeCard).join("")}
             ${!hits.towns.length && !hits.places.length ? `<p class="empty">${t("noResults")}</p>` : ""}`
      }
    </div>
  </section>`;
}

function menuSheet() {
  return `<section class="sheet tall">
    <div class="sheet-head">
      <button class="back-btn" data-action="back">${icon("chevron")} ${t("back")}</button>
      <h2>${t("menu")}</h2>
    </div>
    <div class="sheet-body">
      <button class="menu-item" data-action="destinations">${t("destinations")}</button>
      <button class="menu-item" data-action="favorites">${t("favorites")}</button>
      <button class="menu-item" data-action="home">${t("home")}</button>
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
      <button class="dest-item" data-dest="all">${t("allThailand")}</button>
      ${DESTINATIONS.map((d) => `<button class="dest-item" data-dest="${d.id}">${d[state.lang]}</button>`).join("")}
    </div>
  </section>`;
}

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
}

function sheetHtml() {
  if (state.sheet === "picker") return pickerSheet();
  if (state.sheet === "category") return categorySheet();
  if (state.sheet === "detail") return detailSheet();
  if (state.sheet === "favorites") return favoritesSheet();
  if (state.sheet === "search") return searchSheet();
  return "";
}

function render() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "he" ? "rtl" : "ltr";
  const previousBody = document.querySelector(".sheet-body.detail");
  const detailScroll = previousBody && state.sheet === "detail" ? previousBody.scrollTop : 0;
  const landing = state.screen === "landing";
  const mapSrc = landing ? "/maps/thailand-landing.jpg" : "/maps/thailand-relief.jpg";
  app.innerHTML = `<div class="phone ${landing ? "landing" : "map"}">
    <div class="map-stage">
      ${
        landing
          ? `<img id="map-image" src="${mapSrc}" alt="" />`
          : `<div class="map-world" id="map-world">
              <img id="map-image" src="${mapSrc}" alt="" draggable="false" />
              <svg id="region-layer" class="region-layer" viewBox="0 0 1170 2340" aria-hidden="true"></svg>
            </div>`
      }
      ${landing || state.sheet ? "" : `<div class="pins" id="pins"></div>`}
      ${landing || state.sheet ? "" : zoomControls()}
      ${
        !landing && state.destination && !state.sheet
          ? `<div class="region-bubble" data-action="browse-region" role="button" tabindex="0">
              <h2>${destName(state.destination)}</h2>
              <p>${destTagline(state.destination)}</p>
              <button class="clear-link" data-action="clear-region">${t("clear")}</button>
            </div>`
          : ""
      }
    </div>
    ${topbar(landing ? "landing" : "map")}
    ${
      landing
        ? `<div class="landing-copy">
            <div class="pin-badge">${icon("pin")}</div>
            <p class="kicker">${t("thailand")}</p>
            <h1 class="brand">Sabai</h1>
            <p class="tagline">${t("tagline")}</p>
            <button class="open-btn" data-action="open-map">${t("openMap")}</button>
          </div>
          <div class="home-bar"></div>`
        : `${sheetHtml()}`
    }
  </div>`;

  const input = document.querySelector("#search-input");
  if (input) {
    input.focus();
    const len = input.value.length;
    input.setSelectionRange(len, len);
  }
  const detailBody = document.querySelector(".sheet-body.detail");
  if (detailBody) detailBody.scrollTop = detailScroll;
  layoutPins();
  bindMapGestures();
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
  await loadReviews(placeId);
  if (state.sheet !== "detail" || state.placeId !== placeId) return;
  const current = document.querySelector("#reviews-root");
  if (current) current.outerHTML = reviewsSection(t, state.lang);
  const nextBody = document.querySelector(".sheet-body.detail");
  if (nextBody) nextBody.scrollTop = scrollTop;
}

function mapMetrics() {
  const stage = document.querySelector(".phone.map .map-stage");
  const img = document.querySelector("#map-image");
  if (!stage || !img) return null;
  const box = stage.getBoundingClientRect();
  const nw = img.naturalWidth || 1170;
  const nh = img.naturalHeight || 2340;
  const base = Math.max(box.width / nw, box.height / nh);
  return { stage, img, box, worldW: nw * base, worldH: nh * base };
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

function layoutPins() {
  const img = document.querySelector("#map-image");
  if (!img || state.screen !== "map") return;
  const apply = () => applyView();
  if (img.complete && img.naturalWidth) apply();
  else img.addEventListener("load", apply, { once: true });
}

function applyView() {
  const metrics = mapMetrics();
  if (!metrics || state.screen !== "map") return;
  clampView(metrics);
  const left = (metrics.box.width - metrics.worldW * view.scale) / 2 + view.x;
  const top = (metrics.box.height - metrics.worldH * view.scale) / 2 + view.y;
  const world = document.querySelector("#map-world");
  if (world) {
    world.style.width = `${metrics.worldW}px`;
    world.style.height = `${metrics.worldH}px`;
    world.style.transform = `translate(${left}px, ${top}px) scale(${view.scale})`;
  }
  paintRegion();
  layoutLabels(metrics, left, top);
}

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function layoutLabels(metrics, left, top) {
  const layer = document.querySelector("#pins");
  if (!layer) return;
  const nudgeFade = Math.max(0, Math.min(1, (1.5 - view.scale) / 0.5));
  const towns = DESTINATIONS.filter((dest) => {
    if (!dest.pin || !state.rawPins?.[dest.id]) return false;
    if (PRIMARY.has(dest.id) || dest.tier === 1) return true;
    if (dest.tier === 3) return view.scale >= 1.78;
    return view.scale >= SECONDARY_ZOOM;
  });
  const html = [];
  for (const dest of towns) {
    const pin = state.rawPins[dest.id];
    const nudge = PIN_NUDGE[dest.id] || { dx: 0, dy: 0 };
    const x = left + pin.x * metrics.worldW * view.scale + nudge.dx * nudgeFade;
    const y = top + pin.y * metrics.worldH * view.scale + nudge.dy * nudgeFade;
    const active = state.destination === dest.id ? "active" : "";
    html.push(
      `<button class="pin ${active}" data-dest="${dest.id}" style="left:${x}px;top:${y}px">${dest[state.lang]}</button>`
    );
  }
  if (view.scale >= PLACE_ZOOM) {
    const places = [...PLACES].sort((a, b) => {
      const aPri = a.category === state.category ? 0 : 1;
      const bPri = b.category === state.category ? 0 : 1;
      return aPri - bPri;
    });
    for (const place of places) {
      if (state.kosherOnly && state.category === "restaurants" && place.category === "restaurants" && !place.kosher) {
        continue;
      }
      const pin = state.placePins[place.id];
      if (!pin) continue;
      const x = left + pin.x * metrics.worldW * view.scale;
      const y = top + pin.y * metrics.worldH * view.scale;
      if (x < -40 || y < -20 || x > metrics.box.width + 40 || y > metrics.box.height + 20) continue;
      html.push(
        `<button class="pin place-pin cat-${place.category}" data-place="${place.id}" style="left:${x}px;top:${y}px"><span></span>${placeText(place, "name")}</button>`
      );
    }
  }
  layer.innerHTML = html.join("");

  const stage = metrics.box;
  const obstacles = [...document.querySelectorAll(".region-bubble, .zoom-controls, .topbar .icon-btn, .topbar .lang-btn, .topbar .lang-pop")]
    .map((node) => {
      const rect = node.getBoundingClientRect();
      return {
        left: rect.left - stage.left - 4,
        right: rect.right - stage.left + 4,
        top: rect.top - stage.top - 4,
        bottom: rect.bottom - stage.top + 4,
      };
    });
  const kept = [];
  const offsets = [
    [0, 0],
    [0, -22],
    [0, 22],
    [28, -8],
    [-28, -8],
    [28, 16],
    [-28, 16],
    [0, -42],
    [0, 40],
    [46, 0],
    [-46, 0],
    [36, -28],
    [-36, -28],
  ];

  const measure = (el) => {
    const rect = el.getBoundingClientRect();
    return {
      left: rect.left - stage.left,
      right: rect.right - stage.left,
      top: rect.top - stage.top,
      bottom: rect.bottom - stage.top,
    };
  };
  const blocked = (box) => {
    const width = box.right - box.left;
    const visible = Math.min(box.right, stage.width - 6) - Math.max(box.left, 6);
    const offscreen = visible < width * 0.92 || box.bottom < 56 || box.top > stage.height - 28;
    const spaced = { left: box.left - 5, right: box.right + 5, top: box.top - 4, bottom: box.bottom + 4 };
    const hit = kept.some((other) => overlaps(spaced, other));
    const covered = obstacles.some((other) => overlaps(box, other));
    return offscreen || hit || covered;
  };

  for (const el of [...layer.querySelectorAll(".pin")]) {
    const baseLeft = parseFloat(el.style.left);
    const baseTop = parseFloat(el.style.top);
    const tries = el.classList.contains("place-pin")
      ? offsets
      : [
          [0, 0],
          [0, 28],
          [0, 52],
          [36, 24],
          [56, 0],
          [0, 78],
          [48, 56],
          [72, 36],
          [28, 88],
          [64, 80],
          [0, 112],
          [36, 112],
          [68, 112],
          [0, 140],
          [44, 140],
          [80, 96],
        ];
    let placed = false;
    for (const [dx, dy] of tries) {
      el.style.left = `${baseLeft + dx}px`;
      el.style.top = `${baseTop + dy}px`;
      const box = measure(el);
      if (!blocked(box)) {
        kept.push(box);
        placed = true;
        break;
      }
    }
    if (!placed) el.remove();
  }
}

function paintRegion() {
  const svg = document.querySelector("#region-layer");
  if (!svg) return;
  const path = state.destination ? state.regions[state.destination] : "";
  if (!path) {
    svg.innerHTML = "";
    return;
  }
  svg.innerHTML = `<defs>
      <filter id="region-glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="10" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <path d="${path}" fill="rgba(126, 184, 255, 0.42)" stroke="#cfe6ff" stroke-width="4" filter="url(#region-glow)" />`;
}

function zoomAt(clientX, clientY, nextScale) {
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
  applyView();
}

function zoomBy(factor) {
  const metrics = mapMetrics();
  if (!metrics) return;
  zoomAt(metrics.box.left + metrics.box.width / 2, metrics.box.top + metrics.box.height / 2, view.scale * factor);
}

function resetView() {
  view.scale = 1;
  view.x = 0;
  view.y = 0;
  applyView();
}

function bindMapGestures() {
  const stage = document.querySelector(".phone.map .map-stage");
  if (!stage || stage.dataset.bound === "1") return;
  stage.dataset.bound = "1";
  const pointers = new Map();
  let drag = null;
  let pinch = null;
  let lastTap = 0;

  stage.addEventListener("pointerdown", (event) => {
    if (state.sheet) return;
    if (event.target.closest(".zoom-controls, .region-bubble, .pin, button")) return;
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      drag = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y, moved: false };
      pinch = null;
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      pinch = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        scale: view.scale,
        cx: (pts[0].x + pts[1].x) / 2,
        cy: (pts[0].y + pts[1].y) / 2,
      };
      drag = null;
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
      zoomAt(cx, cy, pinch.scale * (dist / Math.max(pinch.dist, 1)));
      view.x += cx - pinch.cx;
      view.y += cy - pinch.cy;
      pinch.cx = cx;
      pinch.cy = cy;
      applyView();
      return;
    }
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 8) drag.moved = true;
    if (!drag.moved) return;
    view.x = drag.vx + dx;
    view.y = drag.vy + dy;
    applyView();
  });

  const endPointer = (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = null;
    if (!drag || pointers.size > 0) return;
    if (drag.moved) {
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, 320);
    } else if (!event.target.closest(".pin, button")) {
      const now = Date.now();
      if (now - lastTap < 280) {
        zoomAt(event.clientX, event.clientY, Math.min(MAX_ZOOM, view.scale * 1.75));
        lastTap = 0;
      } else {
        lastTap = now;
      }
    }
    drag = null;
  };
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  stage.addEventListener(
    "wheel",
    (event) => {
      if (state.sheet) return;
      event.preventDefault();
      const factor = Math.exp(-event.deltaY * 0.0015);
      zoomAt(event.clientX, event.clientY, view.scale * factor);
    },
    { passive: false }
  );
}

function openCategory(category, destination = state.destination) {
  state.screen = "map";
  state.sheet = "category";
  state.category = category;
  state.destination = destination;
  state.placeId = null;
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
  if (langChoice) {
    state.lang = langChoice.getAttribute("data-lang");
    state.langOpen = false;
    localStorage.setItem(LANG_KEY, state.lang);
    render();
    return;
  }
  if (state.langOpen && !event.target.closest(".lang-wrap")) {
    state.langOpen = false;
    if (!event.target.closest("button, [data-place], [data-action], [data-dest], [data-cat]")) {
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

  const place = event.target.closest("[data-place]");
  if (place) {
    state.detailFrom = place.classList.contains("place-pin") ? "map" : state.sheet || "category";
    state.sheet = "detail";
    state.placeId = place.getAttribute("data-place");
    state.screen = "map";
    state.lightbox = null;
    if (draft.placeId !== state.placeId) resetDraft(state.placeId);
    reviewState.loading = true;
    reviewState.items = [];
    reviewState.count = 0;
    reviewState.error = "";
    render();
    return;
  }

  const dest = event.target.closest("[data-dest]");
  if (dest) {
    const id = dest.getAttribute("data-dest");
    state.destination = id === "all" ? null : id;
    state.screen = "map";
    state.sheet = state.sheet === "search" ? "picker" : null;
    state.placeId = null;
    render();
    return;
  }

  const cat = event.target.closest("[data-cat]");
  if (cat) {
    openCategory(cat.getAttribute("data-cat"));
    return;
  }

  const action = event.target.closest("[data-action]")?.getAttribute("data-action");
  if (!action) return;

  if (action === "open-map") {
    state.screen = "map";
    state.sheet = null;
    resetView();
    render();
  } else if (action === "lang") {
    state.langOpen = !state.langOpen;
    render();
  } else if (action === "favorites") {
    state.screen = "map";
    state.returnSheet = state.sheet === "picker" ? "picker" : null;
    state.sheet = "favorites";
    render();
  } else if (action === "search") {
    state.sheet = "search";
    state.query = "";
    render();
  } else if (action === "menu" || action === "browse-region") {
    state.sheet = "picker";
    render();
  } else if (action === "home") {
    state.screen = "landing";
    state.sheet = null;
    state.destination = null;
    resetView();
    render();
  } else if (action === "kosher") {
    state.kosherOnly = !state.kosherOnly;
    render();
  } else if (action === "clear-region") {
    state.destination = null;
    if (state.sheet === "detail") {
      state.sheet = "category";
      state.placeId = null;
    }
    render();
  } else if (action === "close") {
    state.sheet = null;
    state.placeId = null;
    render();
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
  } else if (action === "back") {
    if (state.sheet === "detail") {
      state.sheet = state.detailFrom === "map" ? null : state.detailFrom || "category";
      state.placeId = null;
    } else if (state.sheet === "category") {
      state.sheet = "picker";
    } else if (state.sheet === "favorites" && state.returnSheet === "picker") {
      state.sheet = "picker";
    } else {
      state.sheet = null;
    }
    render();
  }
}

async function onChange(event) {
  if (event.target.id !== "review-photos") return;
  try {
    await addPhotos(event.target.files || [], t);
  } catch {
    draft.message = t("reviewFailed");
  }
  render();
}

async function onSubmit(event) {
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
  if (event.target.id === "review-text") {
    draft.text = event.target.value;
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
    ${hits.towns.map((d) => `<button class="dest-item" data-dest="${d.id}">${d[state.lang]}</button>`).join("")}
    ${hits.places.length ? `<p class="label">${t("places")}</p>` : ""}
    ${hits.places.map(placeCard).join("")}
    ${!hits.towns.length && !hits.places.length ? `<p class="empty">${t("noResults")}</p>` : ""}`;
}

async function boot() {
  try {
    const meta = await fetch("/maps/meta.json").then((r) => r.json());
    state.rawPins = meta.pins;
  } catch {
    state.rawPins = {};
  }
  try {
    state.regions = await fetch("/maps/regions.json").then((r) => r.json());
  } catch {
    state.regions = {};
  }
  try {
    state.placePins = await fetch("/maps/places.json").then((r) => r.json());
  } catch {
    state.placePins = {};
  }
  render();
  app.addEventListener("click", onClick);
  app.addEventListener("input", onInput);
  app.addEventListener("change", onChange);
  app.addEventListener("submit", onSubmit);
  window.addEventListener("resize", layoutPins);
}

boot();
