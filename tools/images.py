"""Подготавливает фотографии Baletica. Исходные ссылки находятся в SOURCES.md."""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "source-images" / "research"
DESTINATION = ROOT / "assets" / "img"
JOBS = [
    ("11.jpg", "baletica-stage", (680, 1200), None),
    ("9.jpg", "baletica-performance", (620, 1080), None),
    ("5.jpg", "baletica-room", (600, 960), (0, 0, 1, 0.71)),
    ("7.jpg", "plotkina-address", (440, 800), (0.12, 0.08, 0.94, 0.83)),
]

for source, name, sizes, crop in JOBS:
    with Image.open(SOURCES / source) as original:
        frame = ImageOps.exif_transpose(original).convert("RGB")
        if crop:
            box = tuple(round(value * dimension) for value, dimension in zip(crop, frame.size * 2))
            frame = frame.crop(box)
        for width in sizes:
            target_height = round(width * frame.height / frame.width)
            adjusted = frame.resize((width, target_height), Image.Resampling.LANCZOS)
            adjusted.save(DESTINATION / f"{name}-{width}.webp", quality=82, method=6)
        if name == "baletica-stage":
            preview = ImageOps.fit(frame, (1200, 630), Image.Resampling.LANCZOS, centering=(0.5, 0.68))
            preview.save(DESTINATION / "baletica-preview.jpg", quality=85, optimize=True)

with Image.open(SOURCES / "logo.png") as original:
    logo = original.convert("RGB").resize((124, 124), Image.Resampling.LANCZOS)
    logo.save(DESTINATION / "baletica-logo.png", optimize=True)
