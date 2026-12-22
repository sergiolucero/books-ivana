#!/usr/bin/env python3
"""
process-plates.py — turn raw phone photos of the book's esquela pages
into clean, web-ready plates for the Performance mortuoria companion.

Pipeline per image:
  1. perspective-correct the printed page (4-point quad, normalized coords)
  2. greyscale + gentle flat-field to even out lighting/spine shading
  3. mild denoise + unsharp for letterpress grain
  4. archival duotone (warm charcoal -> off-white #f4f1ea)
  5. crop/resize to 1000x1333 (3:4) portrait plate, JPEG q=78 progressive
     + 400x533 card thumbnail under plaques/thumbs/

Usage: python scripts/process-plates.py
Output: public/images/plaques/<slug>.jpg
        public/images/plaques/thumbs/<slug>.jpg
"""
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "source-images"
OUT = ROOT / "public" / "images" / "plaques"

# slug -> (source filename, quad TL,TR,BR,BL in normalized 0..1 coords)
PLATES = {
    "apertura": ("6ae9ab90-c58e-4232-b9c1-3ea08fbf575b.jpg",
                 [(0.0129, 0.0457), (0.9607, 0.0307), (0.9872, 0.9788), (0.0394, 0.9937)]),
    "louis-le-prince": ("162d30be-4638-48f5-b6ba-8b6c1d654208.jpg",
                        [(0.165, 0.088), (0.850, 0.068), (0.932, 0.805), (0.085, 0.830)]),
    "forugh-farrokhzad": ("2c50084c-da4c-43f3-b46d-7447d974e27b.jpg",
                          [(0.158, 0.020), (0.845, 0.048), (0.922, 0.822), (0.072, 0.882)]),
    "gerhard-friedl": ("55d40855-63c0-4ddb-9def-dc8ae1beb06c.jpg",
                       [(0.305, 0.072), (0.898, 0.085), (0.952, 0.800), (0.128, 0.818)]),
    "jorge-cedron": ("a9c86a06-153b-491a-840c-8b7ffd3d78ad.jpg",
                     [(0.190, 0.050), (0.845, 0.055), (0.955, 0.750), (0.075, 0.755)]),
    "jocelyne-saab": ("f26e4aff-44f2-4666-a481-f5427cb90849.jpg",
                      [(0.102, 0.148), (0.788, 0.128), (0.898, 0.782), (0.162, 0.820)]),
    "maya-deren": ("fe8d78cd-7f0c-49a3-a2c0-6a168b293672.jpg",
                   [(0.118, 0.062), (0.912, 0.058), (0.958, 0.745), (0.086, 0.752)]),
    "jean-epstein": ("ffbef994-f614-4ae1-b664-77fa65de6131.jpg",
                     [(0.112, 0.096), (0.935, 0.081), (0.985, 0.948), (0.012, 0.978)]),
}

OUT_W, OUT_H = 1000, 1333
INK = np.array([26, 23, 20], dtype=np.float32)       # warm charcoal
PAPER = np.array([244, 241, 234], dtype=np.float32)  # #f4f1ea archival off-white


def order_quad(pts, w, h):
    return np.array([[p[0] * w, p[1] * h] for p in pts], dtype=np.float32)


def warp(img, quad):
    h, w = img.shape[:2]
    src = order_quad(quad, w, h)
    dst = np.array([[0, 0], [OUT_W - 1, 0], [OUT_W - 1, OUT_H - 1], [0, OUT_H - 1]], dtype=np.float32)
    m = cv2.getPerspectiveTransform(src, dst)
    return cv2.warpPerspective(img, m, (OUT_W, OUT_H), flags=cv2.INTER_CUBIC,
                               borderMode=cv2.BORDER_REPLICATE)


def flatten_light(gray):
    """Even out lighting (spine shadow / lamp falloff) without crushing texture."""
    bg = cv2.GaussianBlur(gray, (0, 0), 90)
    flat = cv2.divide(gray, np.maximum(bg, 1), scale=180).astype(np.uint8)
    # blend 60% flattened + 40% original to keep photographic depth
    return cv2.addWeighted(flat, 0.6, gray, 0.4, 0)


def enhance(gray):
    g = flatten_light(gray)
    g = cv2.fastNlMeansDenoising(g, None, h=4, templateWindowSize=5, searchWindowSize=15)
    # gentle CLAHE for the letterpress grain
    clahe = cv2.createCLAHE(clipLimit=1.4, tileGridSize=(8, 8))
    g = clahe.apply(g)
    # normalise levels with small percentile stretch
    lo, hi = np.percentile(g, (1.0, 99.0))
    g = np.clip((g.astype(np.float32) - lo) * (255.0 / max(hi - lo, 1)), 0, 255).astype(np.uint8)
    # unsharp
    blur = cv2.GaussianBlur(g, (0, 0), 1.4)
    g = cv2.addWeighted(g, 1.45, blur, -0.45, 0)
    return g


def duotone(gray):
    t = (gray.astype(np.float32) / 255.0)[..., None]
    rgb = INK * (1.0 - t) + PAPER * t
    return np.clip(rgb, 0, 255).astype(np.uint8)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, (fname, quad) in PLATES.items():
        src = SRC / fname
        if not src.exists():
            print("missing source:", src)
            continue
        img = cv2.imread(str(src), cv2.IMREAD_COLOR)
        plate = warp(img, quad)
        gray = cv2.cvtColor(plate, cv2.COLOR_BGR2GRAY)
        out = duotone(enhance(gray))
        rgb = out
        # full plate (3:4, 1000x1333, progressive JPEG)
        dst = OUT / f"{slug}.jpg"
        cv2.imwrite(str(dst), cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR),
                    [cv2.IMWRITE_JPEG_QUALITY, 78, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
        # card thumbnail (3:4, 400x533) for the Polaroid grid
        thumb = cv2.resize(rgb, (400, 533), interpolation=cv2.INTER_AREA)
        TH = OUT / "thumbs"
        TH.mkdir(exist_ok=True)
        cv2.imwrite(str(TH / f"{slug}.jpg"), cv2.cvtColor(thumb, cv2.COLOR_RGB2BGR),
                    [cv2.IMWRITE_JPEG_QUALITY, 72, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
        print(f"{slug}: {dst.stat().st_size // 1024} KB jpg | "
              f"{(TH / f'{slug}.jpg').stat().st_size // 1024} KB thumb")


if __name__ == "__main__":
    main()
