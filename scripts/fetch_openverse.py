#!/usr/bin/env python3
"""Fill missing place thumbnails from Openverse (CC-licensed photos)."""

from __future__ import annotations

import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "photos"
UA = "SabaiGuide/1.0 (curated travel guide)"

QUERIES = {
    "anantara-hua-hin": "Hua Hin beach Thailand",
    "bans-diving-resort": "Koh Tao Sairee beach",
    "dewa-koh-chang": "Koh Chang Thailand beach",
    "ariyasom": "Bangkok garden villa",
    "four-seasons-samui": "Koh Samui beach resort",
    "hyatt-hua-hin": "Hua Hin Thailand beach hotel",
    "santhiya-chang": "Koh Chang Thailand",
    "khao-soi-khun-yai": "khao soi noodles",
    "huen-phen": "northern Thai food",
    "sp-chicken": "Thai grilled chicken",
    "nas-kitchen": "Thai food plate",
    "thipsamai": "pad thai",
    "err-bangkok": "Thai restaurant Bangkok",
    "dining-on-the-rocks": "Koh Samui sunset",
    "fishermans-samui": "Koh Samui seafood",
    "raya-phuket": "Phuket old town",
    "ruen-mai-krabi": "Ao Nang Krabi",
    "lets-sea-hua-hin": "Hua Hin seafood",
    "barracuda-tao": "Koh Tao Thailand",
    "teens-of-thailand": "Bangkok Chinatown night",
    "maggie-choos": "Bangkok cocktail bar",
    "north-gate-jazz": "Chiang Mai night",
    "zoe-in-yellow": "Chiang Mai bar",
    "dont-cry-pai": "Pai Thailand night",
    "coco-tams": "Koh Samui beach bar",
    "ark-bar": "Chaweng beach",
    "baba-nest": "Phuket viewpoint",
    "catch-beach": "Bang Tao beach Phuket",
    "hilltop-aonang": "Ao Nang sunset",
    "beam-bangkok": "Bangkok night club",
    "warm-up-cafe": "Chiang Mai nightlife",
    "green-mango": "Koh Samui night",
    "marine-disco": "Pattaya night",
    "lotus-tao": "Koh Tao night",
    "insomnia-huahin": "Hua Hin night",
    "route-66": "Bangkok nightlife RCA",
    "one-chun": "Phuket Thai food",
    "137-pillars": "Chiang Mai teak house",
    "fallback-thailand": "Thailand landscape",
}

REPLACE = {"route-66", "one-chun", "137-pillars"}


def search(query: str) -> list[str]:
    url = "https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(
        {"q": query, "page_size": 8, "license_type": "commercial"}
    )
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as res:
        data = json.loads(res.read().decode("utf-8"))
    urls = []
    for item in data.get("results") or []:
        src = item.get("url")
        if src and src.lower().endswith((".jpg", ".jpeg", ".png", ".webp")) or (src and "flickr" in src):
            urls.append(src)
        elif src:
            urls.append(src)
    return urls


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=50) as res:
        dest.write_bytes(res.read())


def save_jpeg(src: Path, dest: Path) -> None:
    im = Image.open(src).convert("RGB")
    if min(im.size) < 180:
        raise ValueError(f"too small {im.size}")
    im.thumbnail((800, 800))
    im.save(dest, "JPEG", quality=78, optimize=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    raw = Path("/tmp/sabai-openverse")
    raw.mkdir(exist_ok=True)
    for pid, query in QUERIES.items():
        dest = OUT / f"{pid}.jpg"
        if dest.exists() and dest.stat().st_size > 4000 and pid not in REPLACE:
            print("keep", pid)
            continue
        ok = False
        try:
            urls = search(query)
        except Exception as exc:
            print("search-fail", pid, exc)
            time.sleep(1.2)
            continue
        for i, url in enumerate(urls):
            tmp = raw / f"{pid}-{i}.bin"
            try:
                download(url, tmp)
                save_jpeg(tmp, dest)
                print("ok", pid, dest.stat().st_size)
                ok = True
                break
            except Exception as exc:
                print("try-fail", pid, i, exc)
        if not ok:
            print("missing", pid)
        time.sleep(0.6)


if __name__ == "__main__":
    main()
