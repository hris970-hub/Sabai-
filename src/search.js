const QUOTE_MARKS = /["״'׳`´‘’“”]/g;
const PUNCT = /[.,/#!$%^&*;:{}=_`~()+\-?[\]\\|<>@]/g;

export function normalizeSearch(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(QUOTE_MARKS, "")
    .replace(PUNCT, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\bko\b/g, "koh");
}

function wordsOf(value) {
  return normalizeSearch(value).split(" ").filter(Boolean);
}

function isWordBoundaryMatch(haystack, query) {
  if (!query) return false;
  const words = wordsOf(haystack);
  if (words.some((word) => word === query || word.startsWith(query))) return true;
  const joined = words.join(" ");
  if (joined === query || joined.startsWith(`${query} `) || joined.includes(` ${query}`)) return true;
  return false;
}

function scoreField(field, query, weight) {
  const normalized = normalizeSearch(field);
  if (!normalized || !query) return 0;
  if (normalized === query) return 120 * weight;
  if (isWordBoundaryMatch(field, query)) return 80 * weight;
  const queryWords = query.split(" ").filter(Boolean);
  if (queryWords.length > 1 && queryWords.every((part) => isWordBoundaryMatch(field, part) || normalizeSearch(field).includes(part))) {
    return 70 * weight;
  }
  if (query.length >= 4 && normalized.includes(query)) return 25 * weight;
  return 0;
}

export function searchCatalog({ query, places, destinations, categoryLabel, destName, placeText }) {
  const q = normalizeSearch(query);
  if (!q) return { places: [], towns: [] };

  const towns = destinations
    .map((dest) => {
      const score = Math.max(
        scoreField(dest.en, q, 1.2),
        scoreField(dest.he, q, 1.2),
        scoreField(dest.es, q, 1.2),
        scoreField(dest.ru, q, 1.2),
      );
      return { dest, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((row) => row.dest);

  const ranked = [];
  for (const place of places) {
    const categoryNames = ["en", "he", "es", "ru"].map((lang) => categoryLabel(place.category, lang));
    const fields = [
      [placeText(place, "name", "en"), 1.4],
      [placeText(place, "name", "he"), 1.4],
      [placeText(place, "name", "es"), 1.4],
      [placeText(place, "name", "ru"), 1.4],
      [place.category, 1.3],
      ...categoryNames.map((name) => [name, 1.35]),
      [placeText(place, "area", "en"), 1],
      [placeText(place, "area", "he"), 1],
      [placeText(place, "neighborhood", "en"), 0.9],
      [placeText(place, "neighborhood", "he"), 0.9],
      [destName(place.destination), 0.9],
      [placeText(place, "blurb", "en"), 0.7],
      [placeText(place, "blurb", "he"), 0.7],
      [placeText(place, "description", "en"), 0.55],
      [placeText(place, "description", "he"), 0.55],
      [placeText(place, "tips", "en"), 0.5],
      [placeText(place, "tips", "he"), 0.5],
      [placeText(place, "blurb", "es"), 0.7],
      [placeText(place, "blurb", "ru"), 0.7],
      [placeText(place, "description", "es"), 0.55],
      [placeText(place, "description", "ru"), 0.55],
      [placeText(place, "tips", "es"), 0.5],
      [placeText(place, "tips", "ru"), 0.5],
    ];
    let score = 0;
    for (const [field, weight] of fields) score = Math.max(score, scoreField(field, q, weight));
    if (score > 0) ranked.push({ place, score });
  }

  ranked.sort((a, b) => b.score - a.score || placeText(a.place, "name", "en").localeCompare(placeText(b.place, "name", "en")));
  return { places: ranked.map((row) => row.place), towns };
}
