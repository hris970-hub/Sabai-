// Country map registry.
//
// Each country plugs in as one entry: a base map image (3D-relief style,
// shipped as a base64 data URI inside a JS text file because the push route
// is text-only), its viewBox size, the pin/region/place-pin data files, and
// the lat/lng bounds used for geolocation. Adding a country later = render
// its relief image (see scripts/build_relief_map.py), add its data files +
// one entry here, then point ACTIVE_COUNTRY at it (or wire a country
// switcher to choose the entry). Nothing else in the map code needs to know
// which country is showing.
import { THAILAND_RELIEF_SRC } from "./thailand-relief-data.js";

export const COUNTRY_MAPS = {
  thailand: {
    id: "thailand",
    width: 1170,
    height: 2340,
    imageSrc: THAILAND_RELIEF_SRC,
    metaUrl: "/maps/meta.json",
    regionsUrl: "/maps/regions.json",
    placesUrl: "/maps/places.json",
    bounds: { minLat: 5.5, maxLat: 20.6, minLng: 97.2, maxLng: 105.7 },
  },
};

export const ACTIVE_COUNTRY = COUNTRY_MAPS.thailand;
