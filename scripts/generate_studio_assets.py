#!/usr/bin/env python3
"""Generate lightweight studio assets (textures only).
CPU-safe, deterministic, small outputs. Requires: pillow, numpy.
"""
from __future__ import annotations
import math, os, random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
TEXTURES = ROOT / "public" / "textures"
TEXTURES.mkdir(parents=True, exist_ok=True)

random.seed(42)
np.random.seed(42)


def save_png(img: Image.Image, name: str, optimize=True):
    path = TEXTURES / name
    img.save(path, "PNG", optimize=optimize)
    print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size} bytes)")


def make_film_grain(size=256, frames=6):
    # A few tileable-ish grain frames (small, used as overlay)
    for i in range(frames):
        arr = np.random.randint(0, 256, (size, size), dtype=np.uint8)
        # soften
        img = Image.fromarray(arr, mode="L").filter(ImageFilter.GaussianBlur(0.6))
        # add some contrast
        arr2 = np.array(img, dtype=np.float32)
        arr2 = np.clip((arr2 - 128) * 1.4 + 128, 0, 255).astype(np.uint8)
        save_png(Image.fromarray(arr2, mode="L"), f"grain-{i}.png")


def make_paper_texture(size=512):
    base = np.full((size, size), 238, dtype=np.uint8)
    noise = np.random.randint(-18, 18, (size, size), dtype=np.int16)
    fiber = np.zeros((size, size), dtype=np.int16)
    for y in range(0, size, 3):
        fiber[y:y+1, :] += np.random.randint(-8, 8)
    arr = np.clip(base.astype(np.int16) + noise + fiber, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, mode="L").convert("RGB")
    save_png(img, "paper-fiber.png")


def make_halftone(size=512, dot=6, gap=14):
    img = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    d = ImageDraw.Draw(img)
    for y in range(0, size, gap):
        for x in range(0, size, gap):
            r = dot * (0.4 + 0.6 * ((x / size) * (y / size)))
            d.ellipse([x-r, y-r, x+r, y+r], fill=(20, 20, 20, 90))
    save_png(img, "halftone.png")


def make_vignette(size=768):
    y, x = np.ogrid[:size, :size]
    cx, cy = size/2, size/2
    maxd = math.hypot(cx, cy)
    d = np.sqrt((x-cx)**2 + (y-cy)**2) / maxd
    v = np.clip((d - 0.35) / 0.75 * 255, 0, 255).astype(np.uint8)
    save_png(Image.fromarray(v, mode="L"), "vignette-mask.png")


def make_light_leak(w=960, h=540):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # warm blobs
    for (cx, cy, r, col) in [
        (w*0.2, h*0.25, 220, (255, 210, 120, 140)),
        (w*0.75, h*0.2, 180, (255, 120, 80, 110)),
        (w*0.6, h*0.75, 260, (255, 180, 90, 90)),
    ]:
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=col)
    img = img.filter(ImageFilter.GaussianBlur(60))
    save_png(img, "light-leak.png")


def make_dust(size=512, count=120):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for _ in range(count):
        x = random.randint(0, size-1)
        y = random.randint(0, size-1)
        r = random.randint(1, 3)
        a = random.randint(30, 90)
        d.ellipse([x-r, y-r, x+r, y+r], fill=(255, 255, 255, a))
    save_png(img, "dust.png")


def main():
    make_film_grain()
    make_paper_texture()
    make_halftone()
    make_vignette()
    make_light_leak()
    make_dust()
    print("done (textures only; no synthetic audio)")


if __name__ == "__main__":
    main()
