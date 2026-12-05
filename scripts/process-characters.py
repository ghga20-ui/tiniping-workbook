"""
Convert raw Teenieping character images (JPG/PNG on white background) into
clean transparent-background PNGs using corner flood-fill (preserving white eyes/details!),
tight bounding-box crop with 14px padding, and crisp Lanczos resize (max 520px).

Usage:
  1. Put color raw images in assets/raw/<id>.png (or .jpg)
  2. Put coloring line-art raw images in assets/raw/coloring/<id>.png (or .jpg)
  3. Run: python scripts/process-characters.py
"""
import glob
import os
from collections import deque
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT, "assets", "raw")
RAW_COLORING_DIR = os.path.join(RAW_DIR, "coloring")
OUT_DIR = os.path.join(ROOT, "assets", "characters")
OUT_COLORING_DIR = os.path.join(OUT_DIR, "coloring")

CHARACTER_IDS = [
    "hachuping", "hachuping-hero",
    "raraping", "chachaping", "joaping", "bangleping", "mideoping",
    "haengunping", "kkuraeping", "nanaping", "shashaping", "posilping",
    "mallangping", "bitnaping", "chorongping", "ppanjjakping",
]


def flood_fill_transparent(img: Image.Image, tolerance: int = 24) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    if all(c[3] == 0 for c in corners):
        return rgba

    bg_r = sum(c[0] for c in corners) // 4
    bg_g = sum(c[1] for c in corners) // 4
    bg_b = sum(c[2] for c in corners) // 4

    def is_bg(r, g, b, a):
        if a < 10:
            return True
        return (
            abs(r - bg_r) <= tolerance
            and abs(g - bg_g) <= tolerance
            and abs(b - bg_b) <= tolerance
            and r >= 220 and g >= 220 and b >= 220
        )

    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))

    while q:
        x, y = q.popleft()
        idx = y * w + x
        if visited[idx]:
            continue
        visited[idx] = 1
        r, g, b, a = px[x, y]
        if is_bg(r, g, b, a):
            px[x, y] = (255, 255, 255, 0)
            if x > 0 and not visited[idx - 1]:
                q.append((x - 1, y))
            if x + 1 < w and not visited[idx + 1]:
                q.append((x + 1, y))
            if y > 0 and not visited[idx - w]:
                q.append((x, y - 1))
            if y + 1 < h and not visited[idx + w]:
                q.append((x, y + 1))

    # Soften 1px white halo adjacent to transparency
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and r > 232 and g > 232 and b > 232:
                if (
                    px[x - 1, y][3] == 0
                    or px[x + 1, y][3] == 0
                    or px[x, y - 1][3] == 0
                    or px[x, y + 1][3] == 0
                ):
                    px[x, y] = (r, g, b, 90)

    return rgba


def process_one(src_path: str, out_path: str, tolerance: int = 24):
    img = Image.open(src_path)
    rgba = flood_fill_transparent(img, tolerance=tolerance)
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    pad = 14
    canvas = Image.new("RGBA", (rgba.width + pad * 2, rgba.height + pad * 2), (255, 255, 255, 0))
    canvas.paste(rgba, (pad, pad))
    canvas.thumbnail((520, 520), Image.Resampling.LANCZOS)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    canvas.save(out_path, "PNG", optimize=True)
    print(f"Saved {out_path} ({canvas.width}x{canvas.height})")


def process_dir(src_dir: str, dst_dir: str):
    if not os.path.isdir(src_dir):
        print(f"Skip (missing folder): {src_dir}")
        return
    os.makedirs(dst_dir, exist_ok=True)
    for cid in CHARACTER_IDS:
        matches = sorted(
            glob.glob(os.path.join(src_dir, f"{cid}.*"))
            + glob.glob(os.path.join(src_dir, f"{cid.replace('-', '_')}.*")),
            key=os.path.getmtime,
            reverse=True,
        )
        if not matches:
            continue
        process_one(matches[0], os.path.join(dst_dir, f"{cid}.png"))


def main():
    process_dir(RAW_DIR, OUT_DIR)
    process_dir(RAW_COLORING_DIR, OUT_COLORING_DIR)


if __name__ == "__main__":
    main()
