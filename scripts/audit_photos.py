#!/usr/bin/env python3
"""Audit Sabai place photos: missing files, duplicate content, undersized
images, unused files, and labeled contact sheets for visual review.

Usage:
    python3 scripts/audit_photos.py [--out DIR] [--per-sheet N]

Contact sheets are written to DIR (default /tmp/sabai-photo-audit).
Exit code is non-zero when problems are found, so it can gate a publish.
Dependency-light: Pillow only (already used by the fetch scripts).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PHOTOS = ROOT / "public" / "photos"
DATA_FILES = ["src/data.js", "src/places-extra.js", "src/places-v4.js"]
MIN_WIDTH = 600
MIN_HEIGHT = 400
MAX_BYTES = 200_000

PLACE_RE = re.compile(
    r'id:\s*"(?P<id>[^"]+)",\s*\n\s*category:\s*"(?P<category>[^"]+)",'
    r'(?:\s*\n\s*destination:\s*"(?P<destination>[^"]+)",)?'
    r'(?:\s*\n\s*(?:lat|lon|lng|kosher):\s*[\w.\-]+,)*'
    r'\s*\n\s*photo:\s*"(?P<photo>[^"]+)",'
    r'\s*\n\s*name:\s*\{\s*en:\s*"(?P<name>[^"]*)"',
)


def load_places() -> list[dict]:
    places: list[dict] = []
    seen: set[str] = set()
    for rel in DATA_FILES:
        text = (ROOT / rel).read_text(encoding="utf-8")
        for match in PLACE_RE.finditer(text):
            place = match.groupdict()
            if place["id"] in seen:
                continue
            seen.add(place["id"])
            places.append(place)
    return places


def font(size: int) -> ImageFont.ImageFont:
    for candidate in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ):
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def contact_sheets(places: list[dict], out: Path, per_sheet: int) -> list[Path]:
    cols = 4
    thumb_w, thumb_h, label_h = 320, 200, 34
    rows = (per_sheet + cols - 1) // cols
    written = []
    for start in range(0, len(places), per_sheet):
        batch = places[start : start + per_sheet]
        sheet = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + label_h)), "white")
        draw = ImageDraw.Draw(sheet)
        for index, place in enumerate(batch):
            x = (index % cols) * thumb_w
            y = (index // cols) * (thumb_h + label_h)
            path = ROOT / "public" / place["photo"].lstrip("/")
            if path.exists():
                with Image.open(path) as img:
                    img = img.convert("RGB")
                    # Center-crop like object-fit: cover in the app.
                    scale = max(thumb_w / img.width, thumb_h / img.height)
                    resized = img.resize(
                        (round(img.width * scale), round(img.height * scale))
                    )
                    left = (resized.width - thumb_w) // 2
                    top = (resized.height - thumb_h) // 2
                    sheet.paste(
                        resized.crop((left, top, left + thumb_w, top + thumb_h)),
                        (x, y),
                    )
            else:
                draw.rectangle([x, y, x + thumb_w, y + thumb_h], fill=(200, 60, 60))
                draw.text((x + 8, y + 8), "MISSING", fill="white", font=font(20))
            label = f'{place["name"]} [{place["category"]}]'
            draw.text((x + 4, y + thumb_h + 2), label[:52], fill="black", font=font(15))
            draw.text(
                (x + 4, y + thumb_h + 18), place["id"], fill=(90, 90, 90), font=font(12)
            )
        target = out / f"contact-{start // per_sheet + 1:02d}.jpg"
        sheet.save(target, quality=82)
        written.append(target)
    return written


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default="/tmp/sabai-photo-audit")
    parser.add_argument("--per-sheet", type=int, default=24)
    args = parser.parse_args()

    places = load_places()
    problems: list[str] = []
    hashes: dict[str, list[str]] = {}
    used: set[str] = set()

    for place in places:
        path = ROOT / "public" / place["photo"].lstrip("/")
        used.add(path.name)
        if not path.exists():
            problems.append(f'missing: {place["id"]} -> {place["photo"]}')
            continue
        digest = hashlib.md5(path.read_bytes()).hexdigest()
        hashes.setdefault(digest, []).append(place["id"])
        with Image.open(path) as img:
            if img.width < MIN_WIDTH or img.height < MIN_HEIGHT:
                problems.append(
                    f'undersized: {place["id"]} is {img.width}x{img.height}'
                )
        if path.stat().st_size > MAX_BYTES:
            problems.append(
                f'oversized: {place["id"]} is {path.stat().st_size // 1024} KB'
            )

    for ids in hashes.values():
        if len(ids) > 1:
            problems.append(f"duplicate photo content: {', '.join(ids)}")

    for path in sorted(PHOTOS.glob("*.jpg")):
        if path.name not in used:
            problems.append(f"unused file: public/photos/{path.name}")

    credits_path = ROOT / "src" / "photo-credits.json"
    credited = 0
    if credits_path.exists():
        credited = len(json.loads(credits_path.read_text(encoding="utf-8")))

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    sheets = contact_sheets(places, out, args.per_sheet)

    print(f"places: {len(places)}  photo files: {len(list(PHOTOS.glob('*.jpg')))}")
    print(f"credited in src/photo-credits.json: {credited}")
    print(f"contact sheets: {len(sheets)} in {out}")
    if problems:
        print(f"\n{len(problems)} problem(s):")
        for problem in problems:
            print(f"  - {problem}")
        return 1
    print("no problems found")
    return 0


if __name__ == "__main__":
    sys.exit(main())
