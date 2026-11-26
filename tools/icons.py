"""Собирает SVG-спрайт assets/icons.svg из иконок Phosphor (@phosphor-icons/core 2.1.1, MIT).
Пакет: npm install --save-dev "@phosphor-icons/core@2.1.1" --before=<дата две недели назад>
Запуск: python -I tools/icons.py. Названия иконок: https://phosphoricons.com
В HTML: <svg aria-hidden="true"><use href="assets/icons.svg#i-phone"></use></svg>
"""
import os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "node_modules", "@phosphor-icons", "core", "assets")
ICONS = {
    "regular": ["phone", "map-pin", "arrow-up-right", "arrow-up", "arrow-right", "list", "x", "moon-stars", "sun"],
    "fill": ["star"],
}
if not os.path.isdir(A):
    sys.exit("Нет пакета @phosphor-icons/core: поставь его (команда в начале файла).")
out = ['<svg xmlns="http://www.w3.org/2000/svg">']
for weight, names in ICONS.items():
    for n in names:
        file = f"{n}.svg" if weight == "regular" else f"{n}-{weight}.svg"
        svg = open(os.path.join(A, weight, file), encoding="utf-8").read()
        inner = re.search(r"<svg[^>]*>(.*)</svg>", svg, re.S).group(1)
        sid = n if weight == "regular" else f"{n}-{weight}"
        out.append(f'<symbol id="i-{sid}" viewBox="0 0 256 256" fill="currentColor">{inner}</symbol>')
out.append("</svg>")
os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
open(os.path.join(ROOT, "assets", "icons.svg"), "w", encoding="utf-8").write("\n".join(out))
print("иконок:", sum(len(v) for v in ICONS.values()))
