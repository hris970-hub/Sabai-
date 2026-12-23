#!/usr/bin/env python3
"""Project destination regions onto the Sabai map and write SVG paths."""

from __future__ import annotations

import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ADM0 = Path("/tmp/sabai-geo/tha-adm0.geojson")
ADM1 = Path("/tmp/sabai-geo/tha-adm1.geojson")
OUT = ROOT / "public" / "maps"

W, H = 1170, 2340
PAD_X = 36
PAD_TOP = 168
PAD_BOT = 210

PROVINCES = {
    "pai": "Mae Hong Son Province",
    "chiang-mai": "Chiang Mai Province",
    "chiang-rai": "Chiang Rai Province",
    "sukhothai": "Sukhothai Province",
    "bangkok": "Bangkok",
    "ayutthaya": "Phra Nakhon Si Ayutthaya Province",
    "kanchanaburi": "Kanchanaburi Province",
    "phuket": "Phuket Province",
    "krabi": "Krabi Province",
    "hua-hin": "Prachuap Khiri Khan Province",
    "pattaya": "Chon Buri Province",
    "khao-lak": "Phangnga Province",
    "khao-sok": "Surat Thani Province",
}

ISLANDS = {
    "koh-samui": (100.0136, 9.5120),
    "koh-tao": (99.8400, 10.0956),
    "koh-chang": (102.3480, 12.0500),
    "koh-phangan": (100.0330, 9.7400),
    "koh-samet": (101.4540, 12.5680),
    "koh-kood": (102.5400, 11.6500),
    "koh-phi-phi": (98.7780, 7.7410),
    "koh-lanta": (99.0780, 7.5600),
    "koh-lipe": (99.3050, 6.4880),
}

PINS = {
    "pai": (98.4367, 19.3583),
    "chiang-mai": (98.9853, 18.7883),
    "chiang-rai": (99.8325, 19.9105),
    "sukhothai": (99.7030, 17.0170),
    "bangkok": (100.5018, 13.7563),
    "ayutthaya": (100.5684, 14.3532),
    "kanchanaburi": (99.5328, 14.0228),
    "koh-samui": (100.0136, 9.5120),
    "phuket": (98.3923, 7.8804),
    "krabi": (98.9063, 8.0863),
    "hua-hin": (99.9577, 12.5684),
    "koh-tao": (99.8400, 10.0956),
    "koh-chang": (102.3480, 12.0500),
    "koh-samet": (101.4540, 12.5680),
    "koh-kood": (102.5400, 11.6500),
    "pattaya": (100.8825, 12.9236),
    "koh-phangan": (100.0330, 9.7400),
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


def projector(polys):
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
    minx -= (maxx - minx) * 0.045
    maxx += (maxx - minx) * 0.045
    miny -= (maxy - miny) * 0.02
    maxy += (maxy - miny) * 0.02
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

    return project


def ring_path(ring, project) -> str:
    pts = [project(lon, lat) for lon, lat in ring]
    if len(pts) < 3:
        return ""
    # Drop near-duplicate points so the path stays light.
    kept = [pts[0]]
    for pt in pts[1:]:
        if abs(pt[0] - kept[-1][0]) + abs(pt[1] - kept[-1][1]) >= 1.2:
            kept.append(pt)
    if len(kept) < 3:
        kept = pts
    cmds = [f"M {kept[0][0]:.1f} {kept[0][1]:.1f}"]
    cmds += [f"L {x:.1f} {y:.1f}" for x, y in kept[1:]]
    cmds.append("Z")
    return " ".join(cmds)


def geom_path(geom, project) -> str:
    gtype = geom["type"]
    coords = geom["coordinates"]
    parts = []
    if gtype == "Polygon":
        polys = [coords]
    elif gtype == "MultiPolygon":
        polys = coords
    else:
        return ""
    for poly in polys:
        for ring in poly:
            path = ring_path(ring, project)
            if path:
                parts.append(path)
    return " ".join(parts)


def centroid(ring):
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return sum(xs) / len(xs), sum(ys) / len(ys)


def nearest_island(polys, lon, lat):
    # The mainland outline contains every island coordinate, so skip it.
    mainland = max(polys, key=lambda poly: len(poly[0]))
    islands = [poly for poly in polys if poly is not mainland]
    containing = []
    for poly in islands:
        xs = [p[0] for p in poly[0]]
        ys = [p[1] for p in poly[0]]
        if min(xs) <= lon <= max(xs) and min(ys) <= lat <= max(ys) and len(poly[0]) >= 12:
            containing.append(poly)
    if containing:
        return max(containing, key=lambda poly: len(poly[0]))
    best = None
    best_d = 1e9
    for poly in islands:
        cx, cy = centroid(poly[0])
        d = (cx - lon) ** 2 + (cy - lat) ** 2
        if d < best_d:
            best_d = d
            best = poly
    return best


def main():
    adm0 = json.loads(ADM0.read_text())["features"][0]["geometry"]["coordinates"]
    adm1 = json.loads(ADM1.read_text())["features"]
    project = projector(adm0)
    by_name = {f["properties"]["shapeName"]: f["geometry"] for f in adm1}

    regions = {}
    for dest, name in PROVINCES.items():
        regions[dest] = geom_path(by_name[name], project)

    for dest, (lon, lat) in ISLANDS.items():
        poly = nearest_island(adm0, lon, lat)
        regions[dest] = geom_path({"type": "Polygon", "coordinates": poly}, project)

    (OUT / "regions.json").write_text(json.dumps(regions))

    meta_path = OUT / "meta.json"
    meta = json.loads(meta_path.read_text())
    meta["width"] = W
    meta["height"] = H
    for key, (lon, lat) in PINS.items():
        x, y = project(lon, lat)
        meta["pins"][key] = {"x": round(x / W, 5), "y": round(y / H, 5)}
    meta_path.write_text(json.dumps(meta, indent=2))
    print("regions", {k: len(v) for k, v in regions.items()})
    print("koh-phangan pin", meta["pins"]["koh-phangan"])


if __name__ == "__main__":
    main()
