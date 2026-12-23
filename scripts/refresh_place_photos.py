#!/usr/bin/env python3
"""Download unique Wikimedia photos for every Sabai place."""

from __future__ import annotations

import hashlib
import json
import re
import subprocess
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PHOTOS = ROOT / "public" / "photos"
RAW = Path("/tmp/sabai-photo-raw")
REPORT = Path("/tmp/sabai-photo-report.json")
UA = "SabaiGuide/1.0 (https://github.com/hris970-hub/Sabai-; curated travel guide photo cache)"

DEST_LABEL = {
    "hua-hin": "Hua Hin",
    "koh-tao": "Ko Tao",
    "pai": "Pai",
    "koh-chang": "Ko Chang",
    "pattaya": "Pattaya",
    "chiang-mai": "Chiang Mai",
    "bangkok": "Bangkok",
    "koh-samui": "Ko Samui",
    "phuket": "Phuket",
    "krabi": "Krabi",
    "koh-phangan": "Ko Pha Ngan",
    "chiang-rai": "Chiang Rai",
    "sukhothai": "Sukhothai",
    "ayutthaya": "Ayutthaya",
    "kanchanaburi": "Kanchanaburi",
    "koh-samet": "Ko Samet",
    "koh-kood": "Ko Kut",
    "koh-phi-phi": "Phi Phi",
    "koh-lanta": "Ko Lanta",
    "khao-lak": "Khao Lak",
    "khao-sok": "Khao Sok",
    "koh-lipe": "Ko Lipe",
}

DEST_CATEGORIES = {
    "hua-hin": ["Hua Hin", "Hua Hin Railway Station"],
    "koh-tao": ["Ko Tao"],
    "pai": ["Pai District", "Pai River"],
    "koh-chang": ["Ko Chang"],
    "pattaya": ["Pattaya Beach", "Pattaya"],
    "chiang-mai": ["Chiang Mai", "Chiang Mai Night Bazaar"],
    "bangkok": ["Bangkok", "Chao Phraya River in Bangkok"],
    "koh-samui": ["Ko Samui", "Chaweng Beach"],
    "phuket": ["Phuket Province", "Phuket (city)", "Patong"],
    "krabi": ["Krabi Province", "Ao Nang"],
    "koh-phangan": ["Ko Pha Ngan"],
    "chiang-rai": ["Chiang Rai"],
    "sukhothai": ["Sukhothai Historical Park", "Sukhothai Province"],
    "ayutthaya": ["Ayutthaya (city)", "Ayutthaya Historical Park"],
    "kanchanaburi": ["Kanchanaburi", "Bridge over the River Kwai"],
    "koh-samet": ["Ko Samet"],
    "koh-kood": ["Ko Kut", "Koh Kood"],
    "koh-phi-phi": ["Ko Phi Phi", "Phi Phi Islands", "Ao Nang"],
    "koh-lanta": ["Ko Lanta"],
    "khao-lak": ["Khao Lak"],
    "khao-sok": ["Khao Sok National Park"],
    "koh-lipe": ["Ko Lipe"],
}

DEST_WIKI = {
    "hua-hin": ["Hua Hin", "Hua Hin railway station"],
    "koh-tao": ["Ko Tao"],
    "pai": ["Pai, Thailand", "Pai River"],
    "koh-chang": ["Ko Chang"],
    "pattaya": ["Pattaya", "Pattaya Beach"],
    "chiang-mai": ["Chiang Mai"],
    "bangkok": ["Bangkok", "Wat Arun", "Grand Palace"],
    "koh-samui": ["Ko Samui"],
    "phuket": ["Phuket province", "Phuket (city)", "Patong"],
    "krabi": ["Krabi province", "Railay Beach", "Ao Nang"],
    "koh-phangan": ["Ko Pha Ngan"],
    "chiang-rai": ["Chiang Rai", "Wat Rong Khun"],
    "sukhothai": ["Sukhothai Historical Park", "Sukhothai (town)"],
    "ayutthaya": ["Ayutthaya Historical Park", "Ayutthaya (city)"],
    "kanchanaburi": ["Kanchanaburi", "Bridge over the River Kwai"],
    "koh-samet": ["Ko Samet"],
    "koh-kood": ["Ko Kut"],
    "koh-phi-phi": ["Phi Phi Islands"],
    "koh-lanta": ["Ko Lanta"],
    "khao-lak": ["Khao Lak"],
    "khao-sok": ["Khao Sok National Park"],
    "koh-lipe": ["Ko Lipe"],
}

# Exact venue / landmark titles when Wikipedia or Commons has a page or file.
EXACT = {
    "hilton-pattaya": {"wiki": ["Hilton Pattaya"], "files": ["File:Hilton Pattaya Hotel.jpg"]},
    "jay-fai": {"wiki": ["Jay Fai"], "files": []},
    "thipsamai": {"wiki": ["Thipsamai"], "files": []},
    "chatuchak-market": {"wiki": ["Chatuchak Weekend Market"], "files": [], "cats": ["Chatuchak Market"]},
    "warorot-market": {"wiki": ["Warorot Market"], "files": []},
    "kata-beach": {"wiki": ["Kata Beach"], "files": [], "cats": ["Kata Beach", "Karon Beach"]},
    "railay-west": {"wiki": ["Railay Beach"], "files": [], "cats": ["Railay Beach", "Ao Nang"]},
    "chaweng-beach": {"wiki": ["Chaweng Beach"], "files": [], "cats": ["Chaweng Beach"]},
    "sairee-beach": {"wiki": ["Sairee Beach"], "files": [], "cats": ["Ko Tao"]},
    "hua-hin-beach": {"wiki": ["Hua Hin Beach"], "files": [], "cats": ["Hua Hin"]},
    "jomtien-beach": {"wiki": ["Jomtien Beach"], "files": [], "cats": ["Jomtien Beach"]},
    "sai-kaew-beach": {"wiki": ["Ko Samet"], "files": [], "cats": ["Ko Samet"]},
    "bottle-beach": {"wiki": ["Ko Pha Ngan"], "files": [], "cats": ["Ko Pha Ngan"]},
    "long-beach-phi-phi": {"wiki": ["Phi Phi Islands"], "files": [], "cats": ["Ko Phi Phi"]},
    "pattaya-beach-lipe": {"wiki": ["Ko Lipe"], "files": [], "cats": ["Ko Lipe"]},
    "nang-thong-beach": {"wiki": ["Khao Lak"], "files": [], "cats": ["Khao Lak"]},
    "klong-chao-beach": {"wiki": ["Ko Kut"], "files": [], "cats": ["Ko Kut", "Koh Kood"]},
    "white-sand-chang": {"wiki": ["Ko Chang"], "files": [], "cats": ["Ko Chang"]},
    "rayavadee": {"wiki": ["Rayavadee", "Railay Beach"], "files": []},
    "bamboo-bar": {"wiki": ["Mandarin Oriental, Bangkok"], "files": []},
    "capella-bangkok": {"wiki": ["Capella Bangkok"], "files": []},
    "the-siam": {"wiki": ["The Siam Hotel"], "files": []},
    "137-pillars": {"wiki": ["137 Pillars House"], "files": []},
    "chivasom-hua-hin": {"wiki": ["Chiva-Som"], "files": []},
    "soneva-kiri": {"wiki": ["Soneva"], "files": []},
    "pai-hotspring-spa": {"wiki": ["Pai, Thailand"], "files": []},
    "chiang-rai-night-bazaar": {"wiki": ["Chiang Rai"], "files": [], "cats": ["Chiang Rai"]},
    "naka-market": {"wiki": ["Phuket (city)"], "files": []},
    "marine-disco": {"wiki": ["Walking Street, Pattaya"], "files": [], "cats": ["Walking Street, Pattaya", "Pattaya"]},
    "illuzion-phuket": {"wiki": ["Patong"], "files": [], "cats": ["Patong"]},
    "catch-beach": {"wiki": ["Bang Tao Beach"], "files": []},
    "khao-soi-khun-yai": {"wiki": ["Khao soi"], "files": []},
    "crystal-dive-tao": {"wiki": ["Ko Tao"], "files": [], "cats": ["Ko Tao"]},
    "sea-dragon-khao-lak": {"wiki": ["Similan Islands"], "files": [], "cats": ["Similan Islands"]},
    "u-inchantree": {"wiki": ["Bridge over the River Kwai"], "files": []},
    "sala-ayutthaya": {"wiki": ["Ayutthaya Historical Park"], "files": []},
    "tharaburi-sukhothai": {"wiki": ["Sukhothai Historical Park"], "files": []},
    "our-jungle-house": {"wiki": ["Khao Sok National Park"], "files": []},
    "zeavola-phi-phi": {"wiki": ["Phi Phi Islands"], "files": []},
    "pimalai-lanta": {"wiki": ["Ko Lanta"], "files": []},
    "ayutthaya-night-market": {"wiki": ["Ayutthaya (city)"], "files": []},
    "rachamankha": {"wiki": ["Rachamankha"], "files": []},
}

BAD = re.compile(
    r"(svg|logo|icon|map|flag|diagram|coat of arms|locator|signature|watermark|"
    r"frog|snake|bird|insect|butterfly|moth|spider|lizard|gecko|caecilian|mushroom|"
    r"fungus|gyrodontium|species|wildlife|murder|killed|death|funeral|crime|fire|"
    r"accident|covid|protest|prison|airport|racecourse|zoo|estonia|da nang|"
    r"portrait|actor|actress)",
    re.I,
)

CATEGORY_HINTS = {
    "hotels": ("hotel", "resort", "villa", "beach", "pool", "palace"),
    "restaurants": ("food", "restaurant", "cuisine", "kitchen", "noodle", "market", "street", "dish"),
    "bars": ("bar", "night", "beach", "street", "pub"),
    "clubs": ("night", "street", "beach", "club"),
    "diving": ("dive", "diving", "boat", "sea", "island", "beach", "bay", "reef"),
    "beaches": ("beach", "coast", "bay", "island", "sand", "sea"),
    "spas": ("spa", "massage", "temple", "garden", "river", "park"),
    "markets": ("market", "bazaar", "street", "night", "vendor"),
    "chabad": ("street", "town", "market", "road", "city"),
}


def api(host: str, params: dict) -> dict:
    url = f"https://{host}/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as res:
        return json.loads(res.read().decode("utf-8"))


def wiki_page_image(title: str) -> dict | None:
    data = api(
        "en.wikipedia.org",
        {
            "action": "query",
            "format": "json",
            "titles": title,
            "prop": "pageimages|info",
            "piprop": "thumbnail|original|name",
            "pithumbsize": 900,
            "inprop": "url",
        },
    )
    pages = (data.get("query") or {}).get("pages") or {}
    for page in pages.values():
        if page.get("missing") is not None:
            return None
        thumb = page.get("thumbnail") or {}
        original = page.get("original") or {}
        src = thumb.get("source") or original.get("source")
        if not src:
            return None
        return {
            "url": src,
            "title": page.get("title") or title,
            "page": page.get("fullurl") or "",
            "width": thumb.get("width") or original.get("width") or 0,
            "desc": page.get("title") or title,
        }
    return None


def commons_file(title: str) -> dict | None:
    data = api(
        "commons.wikimedia.org",
        {
            "action": "query",
            "format": "json",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|mime|size",
            "iiurlwidth": 900,
        },
    )
    pages = (data.get("query") or {}).get("pages") or {}
    for page in pages.values():
        info = (page.get("imageinfo") or [None])[0]
        if not info:
            return None
        if info.get("mime") not in {"image/jpeg", "image/png", "image/webp"}:
            return None
        return {
            "url": info.get("thumburl") or info.get("url"),
            "title": page.get("title") or title,
            "page": info.get("descriptionurl") or "",
            "width": info.get("thumbwidth") or info.get("width") or 0,
            "desc": page.get("title") or title,
        }
    return None


def category_files(category: str, limit: int = 40) -> list[dict]:
    data = api(
        "commons.wikimedia.org",
        {
            "action": "query",
            "format": "json",
            "generator": "categorymembers",
            "gcmtitle": f"Category:{category}",
            "gcmtype": "file",
            "gcmlimit": limit,
            "prop": "imageinfo",
            "iiprop": "url|mime|size",
            "iiurlwidth": 900,
        },
    )
    pages = (data.get("query") or {}).get("pages") or {}
    out = []
    for page in pages.values():
        info = (page.get("imageinfo") or [None])[0]
        title = page.get("title") or ""
        if not info or info.get("mime") not in {"image/jpeg", "image/png", "image/webp"}:
            continue
        if BAD.search(title):
            continue
        width = info.get("thumbwidth") or info.get("width") or 0
        if width and width < 400:
            continue
        out.append(
            {
                "url": info.get("thumburl") or info.get("url"),
                "title": title,
                "page": info.get("descriptionurl") or "",
                "width": width,
                "desc": title,
            }
        )
    return out


def tokens(text: str) -> set[str]:
    skip = {"the", "and", "of", "in", "at", "file", "jpg", "jpeg", "png"}
    return {t for t in re.findall(r"[a-z0-9]+", text.lower()) if t not in skip and len(t) > 2}


def looks_exact(place_name: str, candidate: dict) -> bool:
    name = tokens(place_name)
    hay = tokens(candidate.get("title", "") + " " + candidate.get("desc", ""))
    if not name:
        return False
    hit = name & hay
    if len(name) == 1:
        token = next(iter(name))
        return len(token) >= 6 and token in hay
    return len(hit) >= 2 and len(hit) / max(len(name), 1) >= 0.6


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as res:
        dest.write_bytes(res.read())


def to_jpeg(src: Path, dest: Path) -> tuple[int, int, int]:
    subprocess.check_call(
        ["ffmpeg", "-y", "-i", str(src), "-vf", "scale='min(900,iw)':-2", "-q:v", "6", str(dest)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if dest.stat().st_size > 100_000:
        tmp = dest.with_suffix(".q.jpg")
        subprocess.check_call(
            ["ffmpeg", "-y", "-i", str(dest), "-vf", "scale='min(800,iw)':-2", "-q:v", "8", str(tmp)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        tmp.replace(dest)
    probe = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(dest)],
        text=True,
    ).strip()
    w, h = [int(x) for x in probe.split(",")]
    return w, h, dest.stat().st_size


def file_hash(path: Path) -> str:
    return hashlib.md5(path.read_bytes()).hexdigest()


def load_places() -> list[dict]:
    text = (ROOT / "src" / "data.js").read_text() + "\n" + (ROOT / "src" / "places-extra.js").read_text()
    places = []
    for m in re.finditer(
        r'id:\s*"([^"]+)"[\s\S]*?category:\s*"([^"]+)"[\s\S]*?destination:\s*"([^"]+)"[\s\S]*?photo:\s*"([^"]+)"[\s\S]*?name:\s*\{\s*en:\s*"([^"]+)"',
        text,
    ):
        places.append(
            {
                "id": m.group(1),
                "category": m.group(2),
                "destination": m.group(3),
                "photo": m.group(4),
                "name": m.group(5),
            }
        )
    return places


def hint_score(place: dict, cand: dict) -> int:
    hay = (cand.get("title", "") + " " + cand.get("desc", "")).lower()
    return sum(1 for word in CATEGORY_HINTS.get(place["category"], ()) if word in hay)


def main() -> None:
    RAW.mkdir(parents=True, exist_ok=True)
    PHOTOS.mkdir(parents=True, exist_ok=True)
    places = load_places()
    dest_pool: dict[str, list[dict]] = {}
    for dest, cats in DEST_CATEGORIES.items():
        pool = []
        seen = set()
        for title in DEST_WIKI.get(dest, []):
            try:
                img = wiki_page_image(title)
            except Exception:
                img = None
            if img and img["url"] not in seen and not BAD.search(img["title"]):
                pool.append(img)
                seen.add(img["url"])
            time.sleep(0.12)
        for cat in cats:
            try:
                files = category_files(cat, 50)
            except Exception as exc:
                print("cat-error", cat, exc, flush=True)
                files = []
            for item in files:
                if item["url"] not in seen:
                    pool.append(item)
                    seen.add(item["url"])
            time.sleep(0.12)
        dest_pool[dest] = pool
        print(f"pool {dest}: {len(pool)}", flush=True)

    used_hashes: set[str] = set()
    used_urls: set[str] = set()
    report = {"places": [], "exact": 0, "unique_fallback": 0, "failed": []}

    for place in places:
        pid = place["id"]
        candidates: list[dict] = []
        exact_cfg = EXACT.get(pid, {})
        for title in exact_cfg.get("wiki", []):
            try:
                img = wiki_page_image(title)
            except Exception:
                img = None
            if img:
                candidates.append(img)
            time.sleep(0.08)
        for filename in exact_cfg.get("files", []):
            try:
                img = commons_file(filename)
            except Exception:
                img = None
            if img:
                candidates.append(img)
            time.sleep(0.08)
        for cat in exact_cfg.get("cats", []):
            try:
                candidates.extend(category_files(cat, 20))
            except Exception:
                pass
            time.sleep(0.08)

        pool = list(dest_pool.get(place["destination"], []))
        pool.sort(key=lambda c: -hint_score(place, c))
        candidates.extend(pool)

        dest = PHOTOS / f"{pid}.jpg"
        tmp_raw = RAW / f"{pid}.bin"
        tmp_jpg = RAW / f"{pid}.jpg"
        chosen = None
        kind = "unique_fallback"

        ranked = sorted(
            candidates,
            key=lambda c: (0 if looks_exact(place["name"], c) else 1, -hint_score(place, c)),
        )
        for cand in ranked:
            url = cand.get("url")
            title = cand.get("title") or ""
            if not url or url in used_urls or BAD.search(title):
                continue
            try:
                download(url, tmp_raw)
                w, h, size = to_jpeg(tmp_raw, tmp_jpg)
            except Exception:
                continue
            if w < 400:
                continue
            digest = file_hash(tmp_jpg)
            if digest in used_hashes:
                continue
            tmp_jpg.replace(dest)
            used_hashes.add(digest)
            used_urls.add(url)
            chosen = cand
            kind = "exact" if looks_exact(place["name"], cand) else "unique_fallback"
            break

        if not chosen:
            report["failed"].append(pid)
            print(pid, "FAILED", flush=True)
            continue
        if kind == "exact":
            report["exact"] += 1
        else:
            report["unique_fallback"] += 1
        report["places"].append(
            {
                "id": pid,
                "name": place["name"],
                "kind": kind,
                "title": chosen.get("title"),
                "url": chosen.get("url"),
                "page": chosen.get("page"),
                "bytes": dest.stat().st_size,
            }
        )
        print(f"{pid}\t{kind}\t{chosen.get('title')}\t{dest.stat().st_size}", flush=True)

    report["total"] = len(places)
    REPORT.write_text(json.dumps(report, indent=2))
    print("DONE", report["exact"], report["unique_fallback"], "failed", report["failed"], flush=True)


if __name__ == "__main__":
    main()
