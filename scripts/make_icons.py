#!/usr/bin/env python3
"""Cut the black serif S from the Sabai logo onto square home-screen icons."""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(__file__).resolve().parent / "sabai-logo-source.jpg"
OUT = ROOT / "public"
YELLOW = (253, 229, 105, 255)


def extract_s() -> Image.Image:
    src = Image.open(SRC).convert("RGB")
    arr = np.asarray(src).astype(np.float32)
    # The large S occupies the upper band; the word Sabai sits below it.
    band = arr[100:460, :, :]
    lum = band.mean(axis=2)
    # Soft matte: black ink is near 0, yellow paper is near 200.
    alpha = np.clip((150.0 - lum) / 110.0, 0, 1)
    alpha = np.where(lum < 70, 1.0, alpha)
    alpha_img = Image.fromarray((alpha * 255).astype(np.uint8), mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=0.4))
    ink = Image.new("RGBA", (band.shape[1], band.shape[0]), (17, 17, 17, 0))
    ink.putalpha(alpha_img)
    bbox = ink.getbbox()
    if not bbox:
        raise SystemExit("could not find the S")
    return ink.crop(bbox)


def place(letter: Image.Image, size: int, fill: float) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), YELLOW)
    target_h = int(size * fill)
    scale = target_h / letter.height
    target_w = max(1, int(letter.width * scale))
    glyph = letter.resize((target_w, target_h), Image.Resampling.LANCZOS)
    x = (size - target_w) // 2
    y = (size - target_h) // 2
    canvas.alpha_composite(glyph, (x, y))
    return canvas.convert("RGB")


def main():
    letter = extract_s()
    # Generous padding so rounded iOS/Android masks never clip the S.
    specs = {
        "apple-touch-icon.png": (180, 0.46),
        "icon-192.png": (192, 0.46),
        "icon-512.png": (512, 0.46),
        "favicon-32.png": (32, 0.58),
        "favicon-64.png": (64, 0.56),
    }
    for name, (size, fill) in specs.items():
        icon = place(letter, size, fill)
        icon.save(OUT / name, optimize=True)
        print("wrote", OUT / name, icon.size)


if __name__ == "__main__":
    main()
