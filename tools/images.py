"""Prepare responsive images from the school's photographs listed in SOURCES.md."""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "source-images" / "research"
DESTINATION = ROOT / "assets" / "img"
JOBS = [
    ("10.jpg", "portrait", (600, 960, 1280)),
    ("4.jpg", "class-floor", (400, 660)),
    ("3.jpg", "class-barre", (600, 960)),
    ("14.jpg", "stage-solo", (656,)),
    ("6.jpg", "studio-sign", (560, 960)),
]

for source, name, sizes in JOBS:
    with Image.open(SOURCES / source) as original:
        frame = ImageOps.exif_transpose(original).convert("RGB")
        for width in sizes:
            height = round(width * frame.height / frame.width)
            image = frame.resize((width, height), Image.Resampling.LANCZOS)
            image.save(DESTINATION / f"{name}-{width}.webp", quality=86, method=6)
        if name == "portrait":
            preview = ImageOps.fit(frame, (1200, 630), centering=(0.5, 0.43))
            preview.save(DESTINATION / "baletica-social.jpg", quality=87, optimize=True)
