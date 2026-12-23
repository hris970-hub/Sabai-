#!/usr/bin/env python3
"""Download curated Wikimedia Commons thumbnails for Sabai places."""

from __future__ import annotations

import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "photos"
UA = "SabaiGuide/1.0 (curated travel guide; local thumbnail cache)"

# id -> Commons search. Prefer a named place; fall back later if needed.
QUERIES = {
    "anantara-hua-hin": "Hua Hin beach Thailand",
    "bans-diving-resort": "Sairee Beach Koh Tao",
    "belle-villa-pai": "Pai Mae Hong Son Thailand",
    "dewa-koh-chang": "Koh Chang Thailand beach",
    "hilton-pattaya": "Pattaya Beach Road",
    "137-pillars": "Chiang Mai old city temple",
    "rachamankha": "Rachamankha Chiang Mai",
    "pai-village": "Pai river Thailand",
    "capella-bangkok": "Chao Phraya Bangkok river",
    "the-siam": "Bangkok riverside hotel",
    "ariyasom": "Sukhumvit Bangkok street",
    "four-seasons-samui": "Koh Samui beach",
    "library-samui": "Chaweng beach Koh Samui",
    "trisara": "Phuket beach Thailand",
    "the-slate": "Nai Yang beach Phuket",
    "rayavadee": "Railay beach Krabi",
    "phulay-bay": "Krabi limestone Thailand",
    "hyatt-hua-hin": "Hua Hin Thailand",
    "jamahkiri": "Koh Tao Thailand",
    "santhiya-chang": "Koh Chang Thailand",
    "khao-soi-khun-yai": "Khao soi Chiang Mai",
    "huen-phen": "Northern Thai food",
    "sp-chicken": "Chiang Mai street food",
    "nas-kitchen": "Pai Thailand food",
    "jay-fai": "Jay Fai Bangkok",
    "thipsamai": "Pad thai Bangkok",
    "err-bangkok": "Bangkok restaurant Thai food",
    "dining-on-the-rocks": "Bophut Koh Samui",
    "fishermans-samui": "Koh Samui seafood",
    "raya-phuket": "Phuket old town",
    "one-chun": "Phuket Town street",
    "ruen-mai-krabi": "Ao Nang Krabi",
    "lets-sea-hua-hin": "Hua Hin seafood",
    "barracuda-tao": "Koh Tao restaurant",
    "chow-lay-chang": "Bang Bao Koh Chang",
    "mum-aroi": "Pattaya seafood",
    "teens-of-thailand": "Bangkok Chinatown night",
    "bamboo-bar": "Mandarin Oriental Bangkok",
    "maggie-choos": "Bangkok nightlife",
    "north-gate-jazz": "Chiang Mai night market",
    "zoe-in-yellow": "Zoe in Yellow Chiang Mai",
    "dont-cry-pai": "Pai walking street night",
    "coco-tams": "Bophut beach bar",
    "ark-bar": "Chaweng beach night",
    "baba-nest": "Phuket rooftop",
    "catch-beach": "Bang Tao beach Phuket",
    "hilltop-aonang": "Ao Nang beach sunset",
    "choppers-tao": "Koh Tao bar",
    "ting-tong": "Koh Chang nightlife",
    "horizon-pattaya": "Pattaya night",
    "lets-relax-bar": "Hua Hin night",
    "route-66": "RCA Bangkok",
    "onyx-bangkok": "Bangkok club night",
    "beam-bangkok": "Thonglor Bangkok night",
    "warm-up-cafe": "Chiang Mai night",
    "illuzion-phuket": "Patong beach night",
    "green-mango": "Chaweng Koh Samui night",
    "marine-disco": "Walking Street Pattaya",
    "pai-circus": "Pai Thailand night",
    "chang-club-krabi": "Krabi night",
    "lotus-tao": "Koh Tao night",
    "insomnia-huahin": "Hua Hin beach night",
    "fallback-thailand": "Thailand travel",
}


def api(params: dict) -> dict:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as res:
        return json.loads(res.read().decode("utf-8"))


def search_thumb(query: str) -> str | None:
    data = api(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": query,
            "gsrnamespace": 6,
            "gsrlimit": 8,
            "prop": "imageinfo",
            "iiprop": "url|mime|size",
            "iiurlwidth": 800,
        }
    )
    pages = (data.get("query") or {}).get("pages") or {}
    ranked = sorted(pages.values(), key=lambda p: p.get("index", 99))
    for page in ranked:
        info = (page.get("imageinfo") or [None])[0]
        if not info:
            continue
        mime = info.get("mime", "")
        if mime not in {"image/jpeg", "image/png", "image/webp"}:
            continue
        title = page.get("title", "").lower()
        if any(bad in title for bad in (".svg", "logo", "icon", "map", "flag", "diagram")):
            continue
        return info.get("thumburl") or info.get("url")
    return None


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as res:
        dest.write_bytes(res.read())


def to_jpeg(src: Path, dest: Path) -> None:
    im = Image.open(src).convert("RGB")
    im.thumbnail((720, 720))
    im.save(dest, "JPEG", quality=78, optimize=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    raw = Path("/tmp/sabai-photos")
    raw.mkdir(exist_ok=True)
    report = {}
    for pid, query in QUERIES.items():
        dest = OUT / f"{pid}.jpg"
        if dest.exists() and dest.stat().st_size > 4000:
            report[pid] = "cached"
            continue
        url = None
        try:
            url = search_thumb(query)
            if not url:
                url = search_thumb("Thailand " + query)
        except Exception as exc:
            report[pid] = f"search-error {exc}"
            time.sleep(0.4)
            continue
        if not url:
            report[pid] = "no-result"
            continue
        tmp = raw / f"{pid}.bin"
        try:
            download(url, tmp)
            to_jpeg(tmp, dest)
            report[pid] = f"ok {dest.stat().st_size}"
        except Exception as exc:
            report[pid] = f"download-error {exc}"
        time.sleep(0.25)
        print(pid, report[pid], flush=True)
    (OUT / "sources.json").write_text(json.dumps(report, indent=2))
    missing = [k for k, v in report.items() if not str(v).startswith("ok") and v != "cached"]
    print("missing", missing)


if __name__ == "__main__":
    main()
