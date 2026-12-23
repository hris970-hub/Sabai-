#!/usr/bin/env python3
"""Render sculptural relief maps of Thailand from elevation tiles and a boundary."""

from __future__ import annotations

import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

ROOT = Path(__file__).resolve().parents[1]
GEO = Path("/tmp/sabai-geo/tha-adm0.geojson")
TILE_DIR = Path("/tmp/sabai-geo/tiles")
OUT = ROOT / "public" / "maps"
Z = 9
TILE = 256

W, H = 1170, 2340
PAD_X = 36
PAD_TOP = 168
PAD_BOT = 210

PINS = {
    "pai": (98.4367, 19.3583),
    "chiang-mai": (98.9853, 18.7883),
    "bangkok": (100.5018, 13.7563),
    "koh-samui": (100.0136, 9.5120),
    "phuket": (98.3923, 7.8804),
    "krabi": (98.9063, 8.0863),
    "hua-hin": (99.9577, 12.5684),
    "koh-tao": (99.8400, 10.0956),
    "koh-chang": (102.3480, 12.0500),
    "pattaya": (100.8825, 12.9236),
    "koh-phangan": (100.0330, 9.7400),
    "chiang-rai": (99.8325, 19.9105),
    "sukhothai": (99.7030, 17.0170),
    "ayutthaya": (100.5684, 14.3532),
    "kanchanaburi": (99.5328, 14.0228),
    "koh-samet": (101.4540, 12.5680),
    "koh-kood": (102.5400, 11.6500),
    "koh-phi-phi": (98.7780, 7.7410),
    "koh-lanta": (99.0780, 7.5600),
    "khao-lak": (98.2960, 8.6430),
    "khao-sok": (98.5300, 8.9150),
    "koh-lipe": (99.3050, 6.4880),
}


def lonlat_to_merc(lon: float, lat: float) -> tuple[float, float]:
    x = (lon + 180.0) / 360.0
    s = math.sin(math.radians(lat))
    y = 0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)
    return x, y


def load_boundary():
    data = json.loads(GEO.read_text())
    return data["features"][0]["geometry"]["coordinates"]


def stitch_elevation() -> tuple[np.ndarray, int, int]:
    xs, ys = [], []
    for p in TILE_DIR.glob(f"{Z}_*.png"):
        _, x, y = p.stem.split("_")
        xs.append(int(x))
        ys.append(int(y))
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    cols, rows = x1 - x0 + 1, y1 - y0 + 1
    mosaic = np.zeros((rows * TILE, cols * TILE), dtype=np.float32)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            im = np.asarray(Image.open(TILE_DIR / f"{Z}_{x}_{y}.png").convert("RGB"))
            elev = (
                im[:, :, 0].astype(np.float32) * 256.0
                + im[:, :, 1].astype(np.float32)
                + im[:, :, 2].astype(np.float32) / 256.0
                - 32768.0
            )
            mosaic[(y - y0) * TILE : (y - y0 + 1) * TILE, (x - x0) * TILE : (x - x0 + 1) * TILE] = elev
    return mosaic, x0, y0


def sample_elevation(mosaic: np.ndarray, x0: int, y0: int, lon: np.ndarray, lat: np.ndarray) -> np.ndarray:
    n = 2**Z
    mx = (lon + 180.0) / 360.0 * n
    s = np.sin(np.radians(lat))
    my = (0.5 - np.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    px = mx * TILE - x0 * TILE
    py = my * TILE - y0 * TILE
    h, w = mosaic.shape
    x_i = np.clip(px, 0, w - 1.001)
    y_i = np.clip(py, 0, h - 1.001)
    x_a = np.floor(x_i).astype(np.int32)
    y_a = np.floor(y_i).astype(np.int32)
    x_b = np.clip(x_a + 1, 0, w - 1)
    y_b = np.clip(y_a + 1, 0, h - 1)
    fx = (x_i - x_a).astype(np.float32)
    fy = (y_i - y_a).astype(np.float32)
    v00 = mosaic[y_a, x_a]
    v10 = mosaic[y_a, x_b]
    v01 = mosaic[y_b, x_a]
    v11 = mosaic[y_b, x_b]
    return (v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy


def raster_mask(polys, project) -> np.ndarray:
    img = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(img)
    for poly in polys:
        exterior = [project(lon, lat) for lon, lat in poly[0]]
        if len(exterior) >= 3:
            draw.polygon(exterior, fill=255)
        for hole in poly[1:]:
            pts = [project(lon, lat) for lon, lat in hole]
            if len(pts) >= 3:
                draw.polygon(pts, fill=0)
    # Close pinholes and soften the cut without swallowing small islands.
    img = img.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    img = img.filter(ImageFilter.GaussianBlur(radius=0.6))
    return np.asarray(img).astype(np.float32) / 255.0


def blur01(arr: np.ndarray, radius: float) -> np.ndarray:
    im = Image.fromarray(np.clip(arr * 255.0, 0, 255).astype(np.uint8), mode="L")
    im = im.filter(ImageFilter.GaussianBlur(radius=radius))
    return np.asarray(im).astype(np.float32) / 255.0


def blur_elev(elev: np.ndarray, radius: float) -> np.ndarray:
    return gaussian_filter(elev.astype(np.float32), sigma=radius, mode="nearest")


def hillshade(elev: np.ndarray, z_factor: float, altitude: float = 46.0) -> np.ndarray:
    dy, dx = np.gradient(elev * z_factor)
    slope = np.arctan(np.hypot(dx, dy))
    aspect = np.arctan2(-dx, dy)
    az = math.radians(315.0)
    alt = math.radians(altitude)
    hs = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
    return np.clip(hs, 0, 1)


def mix(a, b, t):
    t = np.clip(t, 0, 1)
    if t.ndim == 2:
        t = t[..., None]
    return a * (1 - t) + b * t


def colorize(elev: np.ndarray, hs: np.ndarray, palette: str) -> np.ndarray:
    e = np.clip(elev, 0, 2200)
    if palette == "natural":
        sand = np.array([242, 214, 168], dtype=np.float32)
        plain = np.array([232, 198, 150], dtype=np.float32)
        hill = np.array([158, 166, 112], dtype=np.float32)
        mount = np.array([146, 140, 76], dtype=np.float32)
        crest = np.array([220, 198, 140], dtype=np.float32)
        fold = np.array([104, 108, 58], dtype=np.float32)
    else:
        sand = np.array([236, 206, 108], dtype=np.float32)
        plain = np.array([222, 190, 92], dtype=np.float32)
        hill = np.array([214, 184, 88], dtype=np.float32)
        mount = np.array([196, 164, 70], dtype=np.float32)
        crest = np.array([246, 220, 128], dtype=np.float32)
        fold = np.array([156, 124, 46], dtype=np.float32)

    base = mix(sand, plain, np.clip(e / 80.0, 0, 1))
    base = mix(base, hill, np.clip((e - 120.0) / 340.0, 0, 1))
    base = mix(base, mount, np.clip((e - 520.0) / 700.0, 0, 1))

    # Plains stay open and warm. Mountains take a stronger sculpted light.
    mountain = np.clip((e - 180.0) / 420.0, 0, 1)
    shade = 0.96 + 0.14 * (hs - 0.55)
    shade = shade + mountain * (0.28 * (hs - 0.55))
    rgb = base * shade[..., None]

    local = e - blur_elev(e, 4.2)
    ridge = np.clip(local / 38.0, 0, 1) * np.clip((e - 140.0) / 260.0, 0, 1)
    valley = np.clip(-local / 48.0, 0, 1) * np.clip((e - 80.0) / 320.0, 0, 1)
    lit = np.clip((hs - 0.46) / 0.32, 0, 1)
    rgb = mix(rgb, crest, ridge * (0.22 + 0.62 * lit))
    rgb = mix(rgb, fold, valley * (0.28 + 0.42 * (1.0 - lit)))
    return np.clip(rgb, 0, 255)


def ocean_field(palette: str) -> np.ndarray:
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    nx = xx / W
    ny = yy / H
    if palette == "natural":
        shallow = np.array([188, 214, 202], dtype=np.float32)
        deep = np.array([162, 198, 186], dtype=np.float32)
        haze = np.array([210, 226, 216], dtype=np.float32)
    else:
        shallow = np.array([228, 220, 132], dtype=np.float32)
        deep = np.array([210, 200, 108], dtype=np.float32)
        haze = np.array([240, 230, 150], dtype=np.float32)

    brush = (
        0.50
        + 0.10 * np.sin(nx * 6.2 + ny * 2.4)
        + 0.07 * np.sin(nx * 17.0 - ny * 9.0)
        + 0.04 * np.sin(xx * 0.028 + yy * 0.016)
        + 0.03 * np.sin(yy * 0.11)
    )
    t = np.clip(0.18 + 0.34 * ny + 0.16 * brush, 0, 1)
    rgb = mix(shallow, deep, t)
    top = np.clip(1.0 - ny / 0.20, 0, 1) ** 1.35
    rgb = mix(rgb, haze, top * 0.62)
    # Soft paper grain so the sea reads as painted, not flat fill.
    rng = np.random.default_rng(7)
    grain = gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), 0.7)
    rgb = rgb + grain[..., None] * (3.2 if palette == "natural" else 2.4)
    return np.clip(rgb, 0, 255)


def shift(arr: np.ndarray, dx: int, dy: int) -> np.ndarray:
    out = np.zeros_like(arr)
    ys = slice(max(dy, 0), H + min(dy, 0))
    xs = slice(max(dx, 0), W + min(dx, 0))
    src_y = slice(max(-dy, 0), H - max(dy, 0))
    src_x = slice(max(-dx, 0), W - max(dx, 0))
    out[ys, xs] = arr[src_y, src_x]
    return out


def compose(land_rgb: np.ndarray, mask: np.ndarray, palette: str) -> np.ndarray:
    ocean = ocean_field(palette)
    hard = (mask > 0.45).astype(np.float32)

    shadow = blur01(shift(hard, 10, 22), 16.0)
    shadow = np.clip(shadow * 1.15, 0, 1)
    if palette == "natural":
        shadow_col = np.array([92, 138, 128], dtype=np.float32)
        cliff_hi = np.array([214, 196, 142], dtype=np.float32)
        cliff_lo = np.array([150, 154, 96], dtype=np.float32)
        lip_col = np.array([252, 244, 214], dtype=np.float32)
    else:
        shadow_col = np.array([176, 154, 72], dtype=np.float32)
        cliff_hi = np.array([232, 200, 104], dtype=np.float32)
        cliff_lo = np.array([186, 154, 64], dtype=np.float32)
        lip_col = np.array([255, 242, 176], dtype=np.float32)

    canvas = mix(ocean, shadow_col, shadow * 0.38)

    thickness = 22
    for i in range(thickness, 0, -1):
        layer = shift(hard, 1, i)
        wall = np.clip(layer - hard, 0, 1)
        t = i / thickness
        cliff = cliff_hi * (1 - t) + cliff_lo * t
        canvas = mix(canvas, cliff, wall)

    lip = np.clip(hard - shift(hard, 2, 3), 0, 1)
    canvas = mix(canvas, lip_col, lip * 0.78)

    top = np.clip(mask, 0, 1)
    canvas = mix(canvas, land_rgb, top)
    return np.clip(canvas, 0, 255)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    polys = load_boundary()
    mosaic, x0, y0 = stitch_elevation()

    xs, ys = [], []

    def walk(c):
        if isinstance(c[0], (int, float)):
            mx, my = lonlat_to_merc(c[0], c[1])
            xs.append(mx)
            ys.append(my)
        else:
            for n in c:
                walk(n)

    walk(polys)
    minx, maxx = min(xs), max(xs)
    miny, maxy = min(ys), max(ys)
    mx_pad = (maxx - minx) * 0.045
    my_pad = (maxy - miny) * 0.02
    minx -= mx_pad
    maxx += mx_pad
    miny -= my_pad
    maxy += my_pad

    avail_w = W - PAD_X * 2
    avail_h = H - PAD_TOP - PAD_BOT
    scale = min(avail_w / (maxx - minx), avail_h / (maxy - miny))
    draw_w = (maxx - minx) * scale
    draw_h = (maxy - miny) * scale
    ox = (W - draw_w) / 2
    oy = PAD_TOP + (avail_h - draw_h) * 0.42

    def project(lon, lat):
        mx, my = lonlat_to_merc(lon, lat)
        return (ox + (mx - minx) * scale, oy + (my - miny) * scale)

    mask = raster_mask(polys, project)
    hard = (mask > 0.45).astype(np.float32)

    px = np.arange(W, dtype=np.float32)
    py = np.arange(H, dtype=np.float32)
    mx = minx + (px - ox) / scale
    my = miny + (py - oy) / scale
    lon = mx * 360.0 - 180.0
    lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * my))))
    lon_g, lat_g = np.meshgrid(lon, lat)
    elev = sample_elevation(mosaic, x0, y0, lon_g, lat_g)
    elev = np.where(hard > 0.5, np.maximum(elev, 0), 0)

    # Coarse sculpted form, with a lighter ridge layer so northern crests stay crisp.
    coarse = blur_elev(elev, 2.15)
    fine = blur_elev(elev, 0.85)
    form = coarse * 0.55 + fine * 0.45
    form = np.where(hard > 0.5, form, 0)

    hs_coarse = hillshade(blur_elev(form, 1.5), z_factor=38.0, altitude=48.0)
    hs_fine = hillshade(form, z_factor=22.0, altitude=42.0)
    hs = np.clip(hs_coarse * 0.55 + hs_fine * 0.45, 0, 1)
    hs = np.where(hard > 0.5, hs, 0.7)

    meta = {"width": W, "height": H, "pins": {}}
    for key, (lon_p, lat_p) in PINS.items():
        x, y = project(lon_p, lat_p)
        meta["pins"][key] = {"x": round(float(x / W), 5), "y": round(float(y / H), 5)}

    for palette, name in (("natural", "thailand-relief.jpg"), ("gold", "thailand-landing.jpg")):
        land = colorize(form, hs, palette)
        rgb = compose(land, mask, palette)
        img = Image.fromarray(rgb.astype(np.uint8), mode="RGB")
        img = img.filter(ImageFilter.UnsharpMask(radius=1.0, percent=38, threshold=3))
        img.save(OUT / name, quality=88, optimize=True, progressive=True)
        print("wrote", OUT / name)

    (OUT / "meta.json").write_text(json.dumps(meta, indent=2))
    print(json.dumps(meta["pins"], indent=2))


if __name__ == "__main__":
    main()
