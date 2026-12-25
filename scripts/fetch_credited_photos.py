#!/usr/bin/env python3
"""Download credited place photos from Wikimedia Commons into public/photos/.

The app currently loads the 119 credited replacement photos directly from
Wikimedia Commons (remoteUrl in src/photo-credits.json) because they could
not be committed as binary files. Run this script to bundle them locally
instead; once the downloaded JPGs are committed, remoteUrl can be dropped
from photo-credits.json and the app falls back to the local files.

Usage:
    python3 scripts/fetch_credited_photos.py [--force] [--width N]

Existing files are skipped unless --force is given. Downloads are paced
and identify themselves with a descriptive User-Agent, per Wikimedia policy.
"""

from __future__ import annotations

import argparse
import io
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CREDITS = ROOT / "src" / "photo-credits.json"
PHOTOS = ROOT / "public" / "photos"
UA = "SabaiGuide/1.0 (https://github.com/hris970-hub/Sabai-; credited photo fetch)"
PACE_SECONDS = 1.0


def remote_url(credit: dict, width: int) -> str:
    url = credit.get("remoteUrl")
    if url:
        # Re-apply the requested width to the Special:FilePath URL.
        base = url.split("?", 1)[0]
        return f"{base}?width={width}"
    filename = credit["title"].replace(" ", "_")
    encoded = urllib.parse.quote(filename, safe="")
    return (
        "https://commons.wikimedia.org/wiki/Special:FilePath/"
        f"{encoded}?width={width}"
    )


def download(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


def save_jpeg(data: bytes, dest: Path, width: int) -> None:
    image = Image.open(io.BytesIO(data)).convert("RGB")
    if image.width > width:
        height = round(image.height * width / image.width)
        image = image.resize((width, height), Image.LANCZOS)
    tmp = dest.with_suffix(".jpg.tmp")
    image.save(tmp, "JPEG", quality=82, optimize=True)
    tmp.replace(dest)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--force", action="store_true", help="re-download even if the file exists"
    )
    parser.add_argument(
        "--width", type=int, default=900, help="max width in px (default 900)"
    )
    args = parser.parse_args()

    credits = json.loads(CREDITS.read_text())
    PHOTOS.mkdir(parents=True, exist_ok=True)

    downloaded = skipped = failed = 0
    for place_id in sorted(credits):
        dest = PHOTOS / f"{place_id}.jpg"
        if dest.exists() and not args.force:
            skipped += 1
            continue
        url = remote_url(credits[place_id], args.width)
        try:
            data = download(url)
            save_jpeg(data, dest, args.width)
        except urllib.error.HTTPError as error:
            print(f"FAIL {place_id}: HTTP {error.code} {url}", file=sys.stderr)
            failed += 1
            if error.code == 429:
                print("Rate limited by Wikimedia; stopping.", file=sys.stderr)
                break
        except Exception as error:  # network, decode, write errors
            print(f"FAIL {place_id}: {error}", file=sys.stderr)
            failed += 1
        else:
            downloaded += 1
            print(f"OK   {place_id} -> {dest.relative_to(ROOT)}")
        time.sleep(PACE_SECONDS)

    print(f"downloaded={downloaded} skipped={skipped} failed={failed}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
