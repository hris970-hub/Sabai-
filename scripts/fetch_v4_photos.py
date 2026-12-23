#!/usr/bin/env python3
"""Download unique Wikipedia/Commons photos for Sabai v4 places."""

from __future__ import annotations

import hashlib
import json
import time
import urllib.parse
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PHOTOS = ROOT / "public" / "photos"
RAW = Path("/tmp/sabai-v4-photo-raw")
UA = "SabaiGuide/1.0 (https://github.com/hris970-hub/Sabai-; curated travel guide photo cache)"

# Prefer exact Wikipedia titles so each place gets a relevant lead image.
TITLES = {
    "wat-arun": ["Wat Arun"],
    "wat-phra-kaew": ["Wat Phra Kaew", "Grand Palace"],
    "doi-suthep": ["Wat Phra That Doi Suthep"],
    "elephant-nature-park": ["Elephant Nature Park"],
    "wat-rong-khun": ["Wat Rong Khun"],
    "erawan-falls": ["Erawan National Park", "Erawan Falls"],
    "maya-bay": ["Maya Bay"],
    "khao-sok-park": ["Khao Sok National Park", "Cheow Lan Lake"],
    "ayutthaya-park": ["Ayutthaya Historical Park", "Wat Mahathat (Ayutthaya)"],
    "sukhothai-park": ["Sukhothai Historical Park"],
    "khao-yai-park": ["Khao Yai National Park"],
    "haew-suwat": ["Haew Suwat Waterfall", "Khao Yai National Park"],
    "granmonte": ["Khao Yai National Park", "Pak Chong"],
    "kirimaya-khao-yai": ["Pak Chong", "Khao Yai National Park"],
    "khao-yai-kitchen": ["Pak Chong"],
    "red-lotus-sea": ["Nong Han", "Udon Thani"],
    "wat-pa-phu-kon": ["Wat Pa Phu Kon", "Udon Thani Province"],
    "ud-town-market": ["Udon Thani"],
    "centara-udon": ["Udon Thani"],
    "udon-kitchen": ["Udon Thani Province", "Isan"],
    "wat-nong-wang": ["Wat Nong Wang", "Khon Kaen"],
    "ton-tann-market": ["Khon Kaen"],
    "bueng-kaen-nakhon": ["Khon Kaen", "Bueng Kaen Nakhon"],
    "pullman-khon-kaen": ["Khon Kaen Province"],
    "khon-kaen-kitchen": ["Khon Kaen Province"],
    "sam-phan-bok": ["Sam Phan Bok", "Pho Sai District"],
    "pha-taem": ["Pha Taem National Park"],
    "wat-sirindhorn": ["Wat Sirindhorn Wararam", "Sirindhorn District"],
    "tohsang-ubon": ["Khong Chiam District", "Ubon Ratchathani"],
    "ubon-kitchen": ["Ubon Ratchathani"],
    "chiang-khan-walking": ["Chiang Khan District", "Chiang Khan"],
    "phu-thok-chiang-khan": ["Loei Province", "Chiang Khan District"],
    "chiang-khan-riverside": ["Chiang Khan District"],
    "chiang-khan-kitchen": ["Loei"],
}

# Extra Commons files when a page lead image is reused or missing.
COMMONS_FILES = {
    "wat-arun": ["Wat Arun at sunset, Bangkok, Thailand.jpg", "Wat Arun Ratchawararam Ratchawaramahawihan.jpg"],
    "wat-phra-kaew": ["Grand Palace Bangkok.jpg", "Wat Phra Kaew by Ninara.jpg"],
    "doi-suthep": ["Doi Suthep.jpg", "Wat Phra That Doi Suthep Chiang Mai.jpg"],
    "elephant-nature-park": ["Elephant Nature Park.jpg"],
    "erawan-falls": ["Erawan Waterfall.jpg", "Erawan National Park Thailand.jpg"],
    "khao-sok-park": ["Khao Sok National Park.jpg", "Cheow Lan Lake.jpg"],
    "khao-yai-park": ["Khao Yai National Park.jpg"],
    "haew-suwat": ["Haew Suwat Waterfall.jpg", "Haew Suwat.jpg"],
    "granmonte": ["Vineyard Thailand.jpg"],
    "red-lotus-sea": ["Red Lotus Sea.jpg", "Talay Bua Daeng.jpg"],
    "wat-pa-phu-kon": ["Wat Pa Phu Kon.jpg"],
    "wat-nong-wang": ["Wat Nong Wang.jpg", "Phra Mahathat Kaen Nakhon.jpg"],
    "sam-phan-bok": ["Sam Phan Bok.jpg", "Samphanbok.jpg"],
    "chiang-khan-walking": ["Chiang Khan.jpg", "Chiang Khan walking street.jpg"],
    "ud-town-market": ["Udon Thani.jpg"],
}


def existing_hashes() -> set[str]:
    hashes = set()
    for path in PHOTOS.glob("*.jpg"):
        hashes.add(hashlib.sha256(path.read_bytes()).hexdigest())
    return hashes


def get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def wiki_image(title: str) -> str | None:
    slug = urllib.parse.quote(title.replace(" ", "_"))
    try:
        data = get_json(f"https://en.wikipedia.org/api/rest_v1/page/summary/{slug}")
    except Exception:
        return None
    image = data.get("originalimage") or data.get("thumbnail") or {}
    return image.get("source")


def commons_file_url(filename: str) -> str | None:
    params = {
        "action": "query",
        "format": "json",
        "titles": f"File:{filename}",
        "prop": "imageinfo",
        "iiprop": "url|mime",
        "iiurlwidth": "1200",
    }
    try:
        data = get_json("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params))
    except Exception:
        return None
    pages = (data.get("query") or {}).get("pages") or {}
    for page in pages.values():
        info = (page.get("imageinfo") or [{}])[0]
        return info.get("thumburl") or info.get("url")
    return None


def wiki_page_images(title: str) -> list[str]:
    params = {
        "action": "query",
        "format": "json",
        "titles": title,
        "generator": "images",
        "gimlimit": "20",
        "prop": "imageinfo",
        "iiprop": "url|mime",
        "iiurlwidth": "1200",
    }
    try:
        data = get_json("https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params))
    except Exception:
        return []
    urls = []
    pages = (data.get("query") or {}).get("pages") or {}
    for page in pages.values():
        info = (page.get("imageinfo") or [{}])[0]
        mime = str(info.get("mime") or "")
        thumb = info.get("thumburl") or info.get("url")
        name = str(page.get("title") or "").lower()
        if not thumb or not mime.startswith("image/") or "svg" in mime:
            continue
        if any(skip in name for skip in ("icon", "logo", "flag", "map", "symbol", "edit")):
            continue
        urls.append(thumb)
    return urls


def download(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as response:
        return response.read()


def compress(raw: bytes, dest: Path) -> bool:
    image = Image.open(BytesIO(raw)).convert("RGB")
    image.thumbnail((1100, 1100))
    quality = 82
    while quality >= 48:
        buf = BytesIO()
        image.save(buf, format="JPEG", quality=quality, optimize=True, progressive=True)
        data = buf.getvalue()
        if len(data) <= 98_000:
            dest.write_bytes(data)
            return True
        quality -= 6
    image.thumbnail((860, 860))
    buf = BytesIO()
    image.save(buf, format="JPEG", quality=52, optimize=True, progressive=True)
    data = buf.getvalue()
    if len(data) <= 98_000:
        dest.write_bytes(data)
        return True
    return False


def candidates(place_id: str) -> list[str]:
    urls = []
    for filename in COMMONS_FILES.get(place_id, []):
        url = commons_file_url(filename)
        if url:
            urls.append(url)
        time.sleep(0.15)
    for title in TITLES.get(place_id, []):
        lead = wiki_image(title)
        if lead:
            urls.append(lead)
        urls.extend(wiki_page_images(title))
        time.sleep(0.2)
    # Keep order, drop duplicates.
    seen = set()
    unique = []
    for url in urls:
        if url not in seen:
            seen.add(url)
            unique.append(url)
    return unique


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    PHOTOS.mkdir(parents=True, exist_ok=True)
    used = existing_hashes()
    report = {}
    for place_id in TITLES:
        dest = PHOTOS / f"{place_id}.jpg"
        saved = False
        try:
            urls = candidates(place_id)
        except Exception as error:
            print("candidate fail", place_id, error)
            urls = []
        for url in urls:
            try:
                raw = download(url)
            except Exception as error:
                print("download fail", place_id, error)
                continue
            digest = hashlib.sha256(raw).hexdigest()
            if digest in used:
                continue
            try:
                if compress(raw, dest):
                    file_hash = hashlib.sha256(dest.read_bytes()).hexdigest()
                    if file_hash in used:
                        dest.unlink(missing_ok=True)
                        continue
                    used.add(file_hash)
                    report[place_id] = {"status": "ok", "bytes": dest.stat().st_size, "url": url}
                    print("saved", place_id, dest.stat().st_size)
                    saved = True
                    break
            except Exception as error:
                print("compress fail", place_id, error)
        if not saved:
            report[place_id] = {"status": "missing"}
            print("MISSING", place_id)
        time.sleep(0.25)
    Path("/tmp/sabai-v4-photo-report.json").write_text(json.dumps(report, indent=2))
    missing = [key for key, value in report.items() if value.get("status") == "missing"]
    print("done", len(report), "missing", missing)


if __name__ == "__main__":
    main()
