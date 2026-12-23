# Sabai

Sabai is a mobile-first curated travel guide to Thailand. Open the map, pick a town, and browse hotels, restaurants, bars, clubs, diving, beaches, spas, markets, and Chabad houses. Search places and towns, save favorites on this device, and switch the interface between English, Hebrew, Spanish, and Russian.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

The dev server starts at [http://127.0.0.1:4173](http://127.0.0.1:4173). Reviews and photos use a local PGlite database in `.pglite` unless `DATABASE_URL` is set.

## Production build

```bash
npm run build
npm run preview
```

`npm run build` writes the static app to `dist/` and applies SQL migrations when `DATABASE_URL` is available.
