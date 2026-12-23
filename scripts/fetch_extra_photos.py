#!/usr/bin/env python3
"""Download a photo for each extra Sabai place, with a local fallback."""

from __future__ import annotations

import json
import shutil
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PHOTOS = ROOT / "public" / "photos"
UA = "SabaiGuide/1.0 (local curated travel guide; photo fetch)"

# Wikipedia titles that are likely to have a usable lead image.
TITLES = {
    "riverie-chiang-rai": "Chiang Rai",
    "chivit-thamma-da": "Chiang Rai",
    "chiang-rai-night-bazaar": "Chiang Rai",
    "riverie-spa": "Chiang Rai",
    "tharaburi-sukhothai": "Sukhothai Historical Park",
    "chopper-sukhothai": "Sukhothai Historical Park",
    "sukhothai-night-market": "Sukhothai (town)",
    "legendha-spa": "Sukhothai Historical Park",
    "sala-ayutthaya": "Ayutthaya Historical Park",
    "ban-watcharachai": "Ayutthaya (city)",
    "ayutthaya-night-market": "Ayutthaya (city)",
    "sala-spa-ayutthaya": "Ayutthaya Historical Park",
    "u-inchantree": "Bridge over the River Kwai",
    "blue-rice-kanchanaburi": "Kanchanaburi",
    "kanchanaburi-night-market": "Kanchanaburi",
    "inchantree-spa": "Kanchanaburi Province",
    "ao-prao-samet": "Ko Samet",
    "sai-kaew-beach": "Ko Samet",
    "samet-divers": "Ko Samet",
    "samed-pavilion": "Ko Samet",
    "soneva-kiri": "Ko Kut",
    "klong-chao-beach": "Ko Kut",
    "kood-divers": "Ko Kut",
    "kood-seafood": "Ko Kut",
    "zeavola-phi-phi": "Phi Phi Islands",
    "long-beach-phi-phi": "Phi Phi Islands",
    "phi-phi-scuba": "Phi Phi Islands",
    "unni-phi-phi": "Phi Phi Islands",
    "pimalai-lanta": "Ko Lanta",
    "long-beach-lanta": "Ko Lanta",
    "lanta-diver": "Ko Lanta",
    "red-snapper-lanta": "Ko Lanta",
    "lanta-old-town-market": "Ko Lanta",
    "sarojin-khao-lak": "Khao Lak",
    "nang-thong-beach": "Khao Lak",
    "sea-dragon-khao-lak": "Similan Islands",
    "bang-niang-market": "Khao Lak",
    "our-jungle-house": "Khao Sok National Park",
    "khao-sok-village-kitchen": "Khao Sok National Park",
    "khao-sok-spa": "Khao Sok National Park",
    "idyllic-lipe": "Ko Lipe",
    "pattaya-beach-lipe": "Ko Lipe",
    "lipe-diving": "Ko Lipe",
    "lipe-walking-street": "Ko Lipe",
    "chatuchak-market": "Chatuchak Weekend Market",
    "divana-bangkok": "Bangkok",
    "ohr-menachem": "Khao San Road",
    "fah-lanna-spa": "Chiang Mai",
    "warorot-market": "Warorot Market",
    "chabad-house-chiang-mai": "Chiang Mai",
    "pai-walking-street": "Pai, Thailand",
    "pai-hotspring-spa": "Pai, Thailand",
    "chabad-house-pai": "Pai, Thailand",
    "kata-beach": "Kata Beach",
    "sunrise-divers-phuket": "Phuket Province",
    "naka-market": "Phuket (city)",
    "lets-relax-phuket": "Patong",
    "chabad-house-phuket": "Patong",
    "railay-west": "Railay Beach",
    "krabi-diving": "Krabi Province",
    "krabi-town-market": "Krabi",
    "tamarind-springs": "Ko Samui",
    "chaweng-beach": "Chaweng Beach",
    "samui-diving": "Ko Samui",
    "fisherman-walking-street": "Ko Samui",
    "chabad-house-samui": "Ko Samui",
    "bottle-beach": "Ko Pha Ngan",
    "phangan-divers": "Ko Pha Ngan",
    "thong-sala-market": "Ko Pha Ngan",
    "chabad-house-phangan": "Ko Pha Ngan",
    "sairee-beach": "Ko Tao",
    "crystal-dive-tao": "Ko Tao",
    "mae-haad-market": "Ko Tao",
    "hua-hin-beach": "Hua Hin",
    "hua-hin-divers": "Hua Hin",
    "hua-hin-night-market": "Hua Hin",
    "chivasom-hua-hin": "Hua Hin",
    "jomtien-beach": "Jomtien Beach",
    "pattaya-diving": "Pattaya",
    "thepprasit-market": "Pattaya",
    "white-sand-chang": "Ko Chang",
    "bb-divers-chang": "Ko Chang",
    "chang-spa": "Ko Chang",
}

FALLBACK = {
    "bangkok": "jay-fai.jpg",
    "chiang-mai": "rachamankha.jpg",
    "pai": "pai-village.jpg",
    "phuket": "raya-phuket.jpg",
    "krabi": "rayavadee.jpg",
    "koh-samui": "library-samui.jpg",
    "koh-phangan": "koh-phangan.jpg",
    "koh-tao": "bans-diving-resort.jpg",
    "hua-hin": "anantara-hua-hin.jpg",
    "koh-chang": "dewa-koh-chang.jpg",
    "pattaya": "hilton-pattaya.jpg",
}


def wiki_thumb(title: str) -> str | None:
    query = urllib.parse.urlencode(
        {
            "action": "query",
            "titles": title,
            "prop": "pageimages",
            "pithumbsize": "900",
            "format": "json",
        }
    )
    req = urllib.request.Request(
        "https://en.wikipedia.org/w/api.php?" + query,
        headers={"User-Agent": UA},
    )
    with urllib.request.urlopen(req, timeout=25) as res:
        data = json.loads(res.read().decode())
    pages = data.get("query", {}).get("pages", {})
    for page in pages.values():
        thumb = page.get("thumbnail", {}).get("source")
        if thumb:
            return thumb
    return None


def download(url: str, dest: Path) -> bool:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as res:
        blob = res.read()
    if len(blob) < 4000:
        return False
    dest.write_bytes(blob)
    return True


def destination_of(place_id: str) -> str:
    text = (ROOT / "src" / "places-extra.js").read_text()
    marker = f'id: "{place_id}"'
    start = text.find(marker)
    chunk = text[start : start + 400]
    for line in chunk.splitlines():
        if "destination:" in line:
            return line.split('"')[1]
    return "bangkok"


def main():
    PHOTOS.mkdir(parents=True, exist_ok=True)
    cache: dict[str, Path] = {}
    ok = 0
    fallback = 0
    for place_id, title in TITLES.items():
        dest = PHOTOS / f"{place_id}.jpg"
        if dest.exists() and dest.stat().st_size > 4000:
            ok += 1
            continue
        saved = False
        if title in cache and cache[title].exists():
            shutil.copyfile(cache[title], dest)
            saved = True
        else:
            try:
                url = wiki_thumb(title)
                if url and download(url, dest):
                    cache[title] = dest
                    saved = True
                    ok += 1
                    print("photo", place_id)
                    time.sleep(0.15)
                    continue
            except Exception as exc:
                print("fail", place_id, exc)
        if saved:
            ok += 1
            continue
        dest_id = destination_of(place_id)
        source_name = FALLBACK.get(dest_id, "jay-fai.jpg")
        source = PHOTOS / source_name
        if not source.exists():
            source = next(PHOTOS.glob("*.jpg"))
        shutil.copyfile(source, dest)
        fallback += 1
        print("fallback", place_id, source.name)
    print("done", "saved", ok, "fallback", fallback, "total", len(TITLES))


if __name__ == "__main__":
    main()
