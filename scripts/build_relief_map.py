#!/usr/bin/env python3
"""Build the sharp 3D-relief base map (src/maps/thailand-relief-data.js).

Owner rejected the flat vector map and asked for the previous relief style,
just sharper. The old map was a 1170x2340 JPG; this renders the same style
(Thailand landmass only, sandy lowlands, olive-green mountains, teal sea,
extruded southern edge) from real elevation data at 2x resolution
(2340x4680), shipped as a base64 JPEG data URI inside a JS text file
(the push route is text-only).

Data:
- Elevation: AWS Terrain Tiles (terrarium PNG, zoom 9),
  https://registry.opendata.aws/terrain-tiles/ — SRTM/GMTED/ETOPO composite,
  open data. Download tiles covering lng 96.6-106.4, lat 3.3-21.2 to
  /tmp/relief/tiles/9_{x}_{y}.png first (see urls generation in git history /
  README note in src/maps/index.js).
- Coastline/border mask: Natural Earth 10m admin-0 countries (public domain),
  /tmp/relief/countries10.geojson.

Projection: same Mercator fit to the app pins as scripts/build_vector_map.py
(RMS 3.4px in the 1170x2340 viewBox), scaled by S. Pins/labels/regions in
the app are untouched.

Usage: python3 scripts/build_relief_map.py [--preview-only]
"""
import base64, io, json, math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 2                      # output scale vs 1170x2340 viewBox
W, H = 1170 * S, 2340 * S
AX, BX = 121.3022, -11727.11
AY, BY = -121.3385, 2756.10
TILE_DIR = "/tmp/relief/tiles"
GEOJSON = "/tmp/relief/countries10.geojson"
Z = 9
TX0, TX1, TY0, TY1 = 393, 407, 225, 251

def proj(lng, lat):
    m = math.degrees(math.log(math.tan(math.pi / 4 + math.radians(max(-85, min(85, lat))) / 2)))
    return ((AX * lng + BX) * S, (AY * m + BY) * S)

# --- elevation mosaic -------------------------------------------------------
def load_dem():
    mw, mh = (TX1 - TX0 + 1) * 256, (TY1 - TY0 + 1) * 256
    mos = np.zeros((mh, mw), np.float32)
    for tx in range(TX0, TX1 + 1):
        for ty in range(TY0, TY1 + 1):
            p = f"{TILE_DIR}/9_{tx}_{ty}.png"
            a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32)
            mos[(ty - TY0) * 256:(ty - TY0 + 1) * 256,
                (tx - TX0) * 256:(tx - TX0 + 1) * 256] = \
                a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    return mos

def sample_dem(mos):
    xs = np.arange(W, dtype=np.float64)
    ys = np.arange(H, dtype=np.float64)
    lng = ((xs / S) - BX) / AX
    merc = ((ys / S) - BY) / AY                      # mercator degrees
    lat = np.degrees(2 * np.arctan(np.exp(np.radians(merc))) - math.pi / 2)
    world = 256 * 2 ** Z
    px = (lng + 180) / 360 * world - TX0 * 256
    r = np.radians(lat)
    py = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * world - TY0 * 256
    x0 = np.clip(np.floor(px).astype(int), 0, mos.shape[1] - 2)
    y0 = np.clip(np.floor(py).astype(int), 0, mos.shape[0] - 2)
    fx = np.clip(px - x0, 0, 1)[None, :]
    fy = np.clip(py - y0, 0, 1)[:, None]
    top = mos[np.ix_(y0, x0)] * (1 - fx) + mos[np.ix_(y0, x0 + 1)] * fx
    bot = mos[np.ix_(y0 + 1, x0)] * (1 - fx) + mos[np.ix_(y0 + 1, x0 + 1)] * fx
    return (top * (1 - fy) + bot * fy).astype(np.float32)

# --- Thailand mask ----------------------------------------------------------
def thailand_mask():
    gj = json.load(open(GEOJSON))
    polys = None
    for f in gj["features"]:
        if f["properties"].get("NAME") == "Thailand":
            g = f["geometry"]
            polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    for poly in polys:
        for i, ring in enumerate(poly):
            pts = [proj(c[0], c[1]) for c in ring]
            if len(pts) >= 3:
                d.polygon(pts, fill=255 if i == 0 else 0)
    # Supplement tiny destination islands Natural Earth drops, using the
    # app's region silhouettes scaled to a visible minimum (as before).
    regions = json.load(open(REPO + "/public/maps/regions.json"))
    for iid in ("koh-tao", "koh-phi-phi", "koh-lipe", "koh-samet"):
        nums = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", regions[iid])]
        xs, ys = nums[0::2], nums[1::2]
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
        dim = max(max(xs) - min(xs), max(ys) - min(ys))
        s = max(1.0, 13.0 / dim) * S
        pts = [(cx * S + (x - cx) * s, cy * S + (y - cy) * s) for x, y in zip(xs, ys)]
        d.polygon(pts, fill=255)
    return np.asarray(mask) > 0

# --- styling ----------------------------------------------------------------
# Palette sampled from the old thailand-relief.jpg
SEA_TOP = np.array([198, 220, 208], float)
SEA_BOT = np.array([168, 203, 190], float)
RAMP = [  # (elev m, rgb) lowland sand -> olive mountains
    (0,    [228, 198, 152]),
    (60,   [226, 196, 148]),
    (180,  [214, 186, 138]),
    (400,  [188, 172, 118]),
    (800,  [140, 144, 88]),
    (1400, [116, 122, 72]),
    (2200, [96, 104, 60]),
]
EDGE = np.array([176, 174, 124], float)   # extruded side wall

def ramp_color(elev):
    stops = np.array([r[0] for r in RAMP], float)
    cols = np.array([r[1] for r in RAMP], float)
    out = np.empty(elev.shape + (3,), float)
    for c in range(3):
        out[:, :, c] = np.interp(elev, stops, cols[:, c])
    return out

def render():
    mos = load_dem()
    elev = sample_dem(mos)
    mask = thailand_mask()
    elev = np.where(mask, np.maximum(elev, 2), 0)
    # supplemented islands may sit on sea elevation: give them a gentle dome
    elev = np.where(mask & (elev <= 2), 90, elev)

    # smooth a touch for clean shading, keep detail
    e_img = Image.fromarray(np.clip(elev / 8 + 128, 0, 255).astype(np.uint8))
    e_sm = np.asarray(e_img.filter(ImageFilter.GaussianBlur(1.2))).astype(float)
    gy, gx = np.gradient(e_sm)
    # light from NW, like the old map
    shade = (-gx * 0.9 - gy * 0.9)
    shade = np.clip(1 + shade * 0.07, 0.5, 1.5)
    slope = np.clip(np.hypot(gx, gy) * 0.09, 0, 1)

    land = ramp_color(np.clip(elev, 0, 2600))
    # steep ground greens/darkens like the old relief
    green = np.array([104, 112, 62], float)
    land = land * (1 - slope[:, :, None] * 0.55) + green * (slope[:, :, None] * 0.55)
    land *= shade[:, :, None]

    # sea: vertical gradient
    t = np.linspace(0, 1, H)[:, None, None]
    img = (SEA_TOP * (1 - t) + SEA_BOT * t) * np.ones((1, W, 1))

    # extruded edge + soft shadow under the landmass
    m_img = Image.fromarray((mask * 255).astype(np.uint8))
    shadow = Image.new("L", (W, H), 0)
    shadow.paste(m_img, (0, 16 * S // 2))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10 * S // 2))
    sh = np.asarray(shadow).astype(float) / 255
    img *= (1 - sh[:, :, None] * 0.16)
    for dy in range(14 * S // 2, 0, -1):
        wall = np.zeros_like(mask)
        wall[dy:, :] = mask[:-dy, :]
        wall &= ~mask
        img[wall] = EDGE * (0.92 + 0.08 * dy / (14 * S // 2))

    img[mask] = land[mask]
    # crisp coastline: darken mask boundary
    er = np.asarray(m_img.filter(ImageFilter.MinFilter(3))) > 0
    img[mask & ~er] *= 0.82
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

if __name__ == "__main__":
    im = render()
    im.save("/tmp/relief/new-relief.jpg", quality=88)
    print("rendered", im.size, os.path.getsize("/tmp/relief/new-relief.jpg"))
    if "--preview-only" in sys.argv:
        sys.exit()
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=82, optimize=True, progressive=True)
    b64 = base64.b64encode(buf.getvalue()).decode()
    print("jpeg bytes", len(buf.getvalue()), "base64 chars", len(b64))
    chunks = [b64[i:i + 100000] for i in range(0, len(b64), 100000)]
    js = ("// Sharp 3D-relief base map for Thailand, 2340x4680 JPEG as a data URI.\n"
          "// Rendered from AWS Terrain Tiles elevation + Natural Earth coastline\n"
          "// by scripts/build_relief_map.py (see that file for sources/projection).\n"
          "// Base64 in a text file because the push route is text-only.\n"
          "const PARTS = [\n" +
          "".join(f'  "{c}",\n' for c in chunks) +
          "];\n"
          'export const THAILAND_RELIEF_SRC = "data:image/jpeg;base64," + PARTS.join("");\n')
    out = REPO + "/src/maps/thailand-relief-data.js"
    open(out, "w").write(js)
    print("wrote", out, len(js))
