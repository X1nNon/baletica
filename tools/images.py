"""Готовит фото для сайта: обрезка и WebP в двух размерах. Исходники лежат в source-images/.
Запуск: python -I tools/images.py

Заполни JOBS: имя на сайте -> (исходник без .jpg, обрезка в долях x0, y0, x1, y1, ширины).
Логотип-маска и картинка для превью ссылки - внизу, включаются, когда есть исходники.
"""
import os, sys
from PIL import Image, ImageOps
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, "source-images"), os.path.join(ROOT, "assets", "img")
os.makedirs(OUT, exist_ok=True)

JOBS = {
    "rehearsal": ("rehearsal", (0, 0, 1, 1), (680, 1120)),
    "stage": ("stage", (0, 0, 1, 1), (640, 1040)),
}

def open_src(name):
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        p = os.path.join(SRC, name + ext)
        if os.path.exists(p):
            return ImageOps.exif_transpose(Image.open(p)).convert("RGB")
    raise FileNotFoundError(name)

for name, (src, (x0, y0, x1, y1), widths) in JOBS.items():
    im = open_src(src)
    w, h = im.size
    im = im.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
    for wd in widths:
        wd2 = min(wd, im.width)
        out = im.resize((wd2, round(im.height * wd2 / im.width)), Image.LANCZOS)
        out.save(os.path.join(OUT, f"{name}-{wd2}.webp"), "WEBP", quality=80, method=6)
    print(name, im.size, "->", widths)

def logo_mask(src="vk_ava", channel="G", lo=70, hi=245, pad=6):
    """Аватар со светлыми буквами на цветном фоне -> PNG-маска для CSS mask (красится через currentColor)."""
    ava = open_src(src)
    alpha = ava.getchannel(channel).point(lambda v: max(0, min(255, round((v - lo) * 255 / (hi - lo)))))
    box = alpha.point(lambda v: 255 if v > 60 else 0).getbbox()
    box = (max(box[0] - pad, 0), max(box[1] - pad, 0), box[2] + pad, box[3] + pad)
    mask = Image.new("RGBA", ava.size, (255, 255, 255, 0))
    mask.putalpha(alpha)
    mask = mask.crop(box)
    mask.save(os.path.join(OUT, "logo-mask.png"), optimize=True)
    ava.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, "apple-touch-icon.png"), optimize=True)
    ava.resize((64, 64), Image.LANCZOS).save(os.path.join(OUT, "favicon-64.png"), optimize=True)
    print("логотип", mask.size, "- в CSS aspect-ratio:", f"{mask.width} / {mask.height}")

def og_image(src, top=0.16):
    """Картинка для превью ссылки 1200x630 из горизонтальной полосы фото."""
    im = open_src(src)
    w, h = im.size
    crop_h = round(w * 630 / 1200)
    y = min(round(h * top), h - crop_h)
    im.crop((0, y, w, y + crop_h)).resize((1200, 630), Image.LANCZOS).save(os.path.join(OUT, "og.jpg"), quality=84, optimize=True)
    print("og.jpg 1200x630")

# logo_mask("vk_ava")
og_image("rehearsal")
