"""Draw the pictures in ../images from the mockups.

    uv run --with playwright --with pillow python render.py                 # all, English
    uv run --with playwright --with pillow python render.py --lang de --out DIR
    uv run --with playwright --with pillow python render.py --single FILE    # the book as one HTML file

Needs Chromium and the font Roboto, as Home Assistant uses it.
"""
import argparse
import base64
import re
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
# Page, tab, height and width of the picture: 1510 px leave room for three boxes in a row.
PAGES = [
    ("cunning-plan", "calendar", 800, 1420), ("cunning-plan", "today", 720, 1510),
    ("silly-walks", "today", 1080, 1420), ("silly-walks", "room", 560, 1420),
    ("silly-walks", "plan", 720, 1420),
    ("dead-parrot", "today", 660, 1510), ("dead-parrot", "house", 680, 1420),
    ("dead-parrot", "setup", 480, 1420),
    ("bright-side", "today", 800, 1420), ("bright-side", "forecast", 620, 1420),
    ("lares", "today", 680, 1510), ("lares", "activity", 560, 1510),
    ("lares", "setup", 560, 1420),
]
PARTS = ["colours", "certain", "sizes", "blocks", "cards", "editor", "entries"]


def single(target: Path, lang: str) -> None:
    """Put style, scripts and icons into one file that opens anywhere."""
    html = (HERE / "index.html").read_text(encoding="utf-8").replace('lang="en"', f'lang="{lang}"')
    for href in ("../design.css", "mock.css"):
        css = (HERE / href).read_text(encoding="utf-8")
        html = html.replace(f'<link rel="stylesheet" href="{href}">', f"<style>{css}</style>")
    for name in ("symbols.js", "pages.js", "book.js"):
        js = (HERE / name).read_text(encoding="utf-8").replace("|| 'en'", f"|| '{lang}'")
        html = html.replace(f'<script src="{name}"></script>', f"<script>{js}</script>")
    icons = {
        p.stem: "data:image/svg+xml;base64," + base64.b64encode(p.read_bytes()).decode()
        for p in sorted((HERE / "../../icons").glob("*.svg"))
    }
    table = ", ".join(f"'{k}': '{v}'" for k, v in icons.items())
    html, n = re.subn(r"const icon = .*", lambda _: f"const ICONS = {{{table}}};\nconst icon = (n) => `<img src=\"${{ICONS[n]}}\" alt=\"\">`;", html)
    assert n == 1, "helper icon() not found in pages.js"
    target.write_text(html, encoding="utf-8")


def pictures(out: Path, lang: str, only: str | None) -> None:
    from PIL import Image
    from playwright.sync_api import sync_playwright

    out.mkdir(parents=True, exist_ok=True)
    jobs = [(f"{p}-{t}", f"part=pages&page={p}&tab={t}&h={h}", w) for p, t, h, w in PAGES]
    for part in PARTS:
        jobs += [(part, f"part={part}", 1240), (f"{part}-dark", f"part={part}&theme=dark", 1240)]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for name, query, width in jobs:
            if only and not re.search(only, name):
                continue
            page = browser.new_page(viewport={"width": width, "height": 400}, device_scale_factor=1.5)
            errors = []
            page.on("pageerror", lambda e, errors=errors: errors.append(str(e)))
            page.goto(f"{(HERE / 'index.html').as_uri()}?lang={lang}&{query}")
            page.evaluate("document.fonts.ready")
            page.add_style_tag(content="*,*::before{animation:none!important}")
            wide = page.evaluate(
                "[...document.querySelectorAll('.content, .plate')].filter(e => e.scrollWidth > e.clientWidth + 1).length")
            target = out / f"{name}.png"
            page.locator("body").screenshot(path=target)
            # 255 colours are enough for flat drawings and a quarter of the size
            Image.open(target).convert("RGB").quantize(255, dither=Image.Dither.NONE).save(target, optimize=True)
            print(name, "sideways!" if wide else "", *errors)
            page.close()
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--lang", default="en", choices=["en", "de"])
    parser.add_argument("--out", type=Path, default=HERE / "../images")
    parser.add_argument("--only", help="pattern for the names of the pictures")
    parser.add_argument("--single", type=Path, metavar="FILE")
    args = parser.parse_args()
    if args.single:
        single(args.single, args.lang)
    else:
        pictures(args.out, args.lang, args.only)
