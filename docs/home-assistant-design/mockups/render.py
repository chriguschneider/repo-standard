"""Draw, check and file away what the mockups show.

    uv run --with playwright --with pillow python render.py                 # pictures in ../images, what is in force
    uv run --with playwright --with pillow python render.py --lang de --out DIR
    uv run --with playwright --with pillow python render.py --proposals --out DIR
    uv run --with playwright python render.py --check
    uv run --with playwright --with pillow python render.py --single FILE   # the document as one HTML file
    uv run --with playwright python render.py --archive lares --slug one-card-per-child \\
        --decision accepted --note-en "..." --note-de "..."

Needs Chromium and the font Roboto, as Home Assistant uses it.
"""
import argparse
import base64
import datetime
import json
import re
import shutil
import sys
from contextlib import contextmanager
from pathlib import Path

HERE = Path(__file__).resolve().parent
ARCHIVE = HERE.parent / "archive"
# Page, tab, height and width of the picture: 1510 px leave room for three boxes in a row.
PAGES = [
    ("cunning-plan", "calendar", 800, 1420), ("cunning-plan", "today", 720, 1510),
    ("silly-walks", "today", 1080, 1420), ("silly-walks", "room", 560, 1420),
    ("silly-walks", "plan", 720, 1420),
    ("dead-parrot", "today", 660, 1510), ("dead-parrot", "house", 680, 1420),
    ("dead-parrot", "setup", 480, 1420),
    ("bright-side", "today", 800, 1420), ("bright-side", "forecast", 620, 1420),
    ("lares", "today", 680, 1510), ("lares", "activity", 560, 1510),
]
PARTS = ["colours", "certain", "sizes", "blocks", "settings", "wizard", "statistics", "cards", "editor", "entries"]


@contextmanager
def chromium():
    from playwright.sync_api import sync_playwright

    names = ("chromium", "chromium-browser", "google-chrome")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=next(filter(None, map(shutil.which, names)), None))
        yield browser
        browser.close()


def url(query: str = "") -> str:
    return (HERE / "index.html").as_uri() + (f"?{query}" if query else "")


def single(target: Path, preset: dict, archive_list: bool = True) -> None:
    """Put style, scripts and icons into one file that opens anywhere."""
    html = (HERE / "index.html").read_text(encoding="utf-8")

    def style(m: re.Match) -> str:
        return f"<style>{(HERE / m[1]).read_text(encoding='utf-8')}</style>"

    def script(m: re.Match) -> str:
        if m[1].endswith("list.js") and not archive_list:
            return "<script>const ARCHIVE = [];</script>"
        return f"<script>{(HERE / m[1]).read_text(encoding='utf-8')}</script>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', style, html)
    html = re.sub(r'<script src="([^"]+)"></script>', script, html)
    if preset:
        data = json.dumps(preset, ensure_ascii=False).replace("<", "\\u003c")
        html = html.replace("<body>", f"<body>\n<script>window.PRESET = {data};</script>", 1)
    icons = {
        p.stem: "data:image/svg+xml;base64," + base64.b64encode(p.read_bytes()).decode()
        for p in sorted((HERE / "../../icons").glob("*.svg"))
    }
    table = json.dumps(icons)
    html, n = re.subn(r"const icon = .*", lambda _: f"const ICONS = {table};\nconst icon = (n) => `<img src=\"${{ICONS[n]}}\" alt=\"\">`;", html)
    assert n == 1, "helper icon() not found in core.js"
    target.write_text(html, encoding="utf-8")


def shoot(browser, name: str, query: str, width: int, out: Path) -> None:
    from PIL import Image

    page = browser.new_page(viewport={"width": width, "height": 400}, device_scale_factor=1.5)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url(query))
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


def pictures(out: Path, lang: str, only: str | None) -> None:
    """The pictures of the README: what is in force."""
    out.mkdir(parents=True, exist_ok=True)
    jobs = [(f"{p}-{t}", f"part=pages&page={p}&tab={t}&h={h}", w) for p, t, h, w in PAGES]
    for part in PARTS:
        jobs += [(part, f"part={part}", 1240), (f"{part}-dark", f"part={part}&theme=dark", 1240)]
    with chromium() as browser:
        for name, query, width in jobs:
            if only and not re.search(only, name):
                continue
            shoot(browser, name, f"lang={lang}&show=current&{query}", width, out)


def proposals(out: Path, lang: str, only: str | None) -> None:
    """One picture per tab of every open proposal, as high as its content."""
    out.mkdir(parents=True, exist_ok=True)
    with chromium() as browser:
        probe = browser.new_page(viewport={"width": 1510, "height": 800})
        probe.goto(url(f"lang={lang}&part=pages&show=proposal"))
        open_ones = probe.evaluate(
            "Object.entries(PAGES).filter(([, p]) => p.proposal).map(([k, p]) => [k, p.proposal.tabs.map(x => x.id)])")
        if not open_ones:
            print("no proposal is open")
        for ext, tabs in open_ones:
            for tab in tabs:
                name = f"{ext}-{tab}-proposal"
                if only and not re.search(only, name):
                    continue
                query = f"lang={lang}&part=pages&show=proposal&page={ext}&tab={tab}"
                probe.goto(url(query + "&h=400"))
                height = probe.evaluate(
                    "(() => { const c = document.querySelector('.computer .content');"
                    " return c.closest('.computer').offsetHeight - c.clientHeight + c.scrollHeight; })()")
                shoot(browser, name, f"{query}&h={min(max(height, 480), 2400)}", 1510, out)


# Runs in the page: shows one state and says what is wrong with it.
LOOK = """([ext, tabName, mode, theme]) => {
  page = ext; tab = tabName; show = mode; dark = theme === 'dark'; UNKNOWN.clear(); draw();
  const wrong = [], seen = (e) => e.getClientRects().length > 0;
  const over = document.documentElement.scrollWidth - innerWidth;
  if (over > 0) wrong.push(`the document scrolls sideways by ${over} px`);
  document.querySelectorAll('.content, .plate, .tabs, .controls, .choose').forEach((e) => {
    if (seen(e) && e.scrollWidth > e.clientWidth + 1) wrong.push(`.${e.classList[0]} scrolls sideways by ${e.scrollWidth - e.clientWidth} px`);
  });
  const words = (root) => {
    const found = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) found.push(n.textContent);
    root.querySelectorAll('[aria-label], [title]').forEach((e) => found.push(e.getAttribute('aria-label') || '', e.getAttribute('title') || ''));
    return found.map((x) => x.trim()).filter(Boolean);
  };
  const book = document.querySelector('.book');
  words(book).forEach((x) => { if (/\\bundefined\\b|\\bNaN\\b/.test(x)) wrong.push(`text: ${x}`); });
  if (book.querySelector('[d="undefined"]')) wrong.push('a symbol without a path');
  UNKNOWN.forEach((n) => wrong.push(`unknown symbol: ${n}`));
  const mine = [...document.querySelectorAll('.computer .frame, .proposal')].flatMap(words);
  const opens = [...document.querySelectorAll('.frame [data-open]')].map((e) => e.dataset.open);
  return { wrong, mine, opens };
}"""

# Words that are the same in both languages on purpose.
SAME = re.compile(r"^(Alex|Sam|Mia|Robin|Kim|Nuces|Tablets?|Laptop|Family Link|Music Assistant|Nintendo Switch|"
                  r"Cunning Plan|Silly Walks|Dead Parrot( \(\d\))?|Bright Side|Lares|Panels|Live|Plan|Sofa|Apps|Assistant|Videos|Admins|Brunch|Judo|Solar|West|Winter|Jan|Feb|Apr|Aug|Sep|Nov|"
                  r"Panel [A-Z]\d|Garage( [A-Z]\d|, [\d.]+ kWh)?|Reserve \d+ %)$")
# Units and names do not make a text a sentence.
UNITS = re.compile(r"\b(kWh|min|Nuces|Alex|Sam|Mia|Robin|Kim)\b")


def check() -> int:
    """Every extension, in force and proposed, every tab, both languages and themes, three widths."""
    errors: dict[str, str] = {}
    texts: dict[str, dict[str, set]] = {"en": {}, "de": {}}
    states = 0
    with chromium() as browser:
        for lang in ("en", "de"):
            for width in (1280, 390, 320):
                page = browser.new_page(viewport={"width": width, "height": 800}, reduced_motion="reduce")
                where = f"{lang} {width}px"

                def failed(e, where=where):
                    errors.setdefault(f"script: {getattr(e, 'text', e)}", where)

                page.on("pageerror", failed)
                page.on("console", lambda m, failed=failed: m.type == "error" and failed(m))
                page.goto(url(f"lang={lang}"))
                extensions = page.evaluate(
                    "Object.entries(PAGES).map(([k, p]) => [k, p.tabs.map(x => x.id), p.proposal && p.proposal.tabs.map(x => x.id)])")
                for ext, current, proposed in extensions:
                    for mode, tabs in (("current", current), ("proposal", proposed)):
                        if tabs is None:
                            continue
                        queue = list(tabs)
                        for tab in queue:  # grows with the pages behind a tab
                            for theme in ("light", "dark"):
                                state = f"{ext} {mode} {tab}"
                                try:
                                    found = page.evaluate(LOOK, [ext, tab, mode, theme])
                                except Exception as e:  # the page could not be drawn
                                    errors.setdefault(f"{state}: {str(e).splitlines()[0]}", f"{where} {theme}")
                                    continue
                                states += 1
                                for w in found["wrong"]:
                                    errors.setdefault(f"{state}: {w}", f"{where} {theme}")
                                texts[lang].setdefault(state, set()).update(found["mine"])
                                queue += [x for x in dict.fromkeys(found["opens"]) if x not in queue]
                page.close()
    same = {}
    for state, english in texts["en"].items():
        for x in english & texts["de"].get(state, set()):
            if re.search(r"[^\W\d_]{3}", UNITS.sub("", x)) and not SAME.match(x):
                same.setdefault(x, state)
    if same:
        print(f"Hint: the same in English and German, is a translation missing? ({len(same)})")
        for x, state in sorted(same.items()):
            print(f"  {x!r}  ({state})")
    for what, where in errors.items():
        print(f"ERROR {what}  [{where}]")
    print(f"{states} states checked, {len(errors)} errors")
    return bool(errors) or not states


def read_list() -> list:
    text = (ARCHIVE / "list.js").read_text(encoding="utf-8")
    return json.loads(re.search(r"^const ARCHIVE = (.*);$", text, re.M | re.S)[1])


def archive(ext: str, slug: str, decision: str, note: dict) -> None:
    """Freeze the document with an open proposal and enter it in the list."""
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug):
        sys.exit("--slug: small letters, digits and hyphens")
    title = {}
    with chromium() as browser:
        page = browser.new_page()
        for lang in ("en", "de"):
            page.goto(url(f"lang={lang}"))
            title[lang] = page.evaluate("(id) => PAGES[id]?.proposal?.title", ext)
    if not title["en"]:
        sys.exit(f"{ext} has no open proposal")
    date = datetime.date.today().isoformat()
    name = f"{date}-{ext}-{slug}.html"
    target = ARCHIVE / name
    if target.exists():
        sys.exit(f"{target} exists already, frozen files are not changed")
    entry = {"date": date, "extension": ext, "file": name, "decision": decision, "title": title, "note": note}
    frozen = {"date": date, "decision": decision, "note": note}
    single(target, {"page": ext, "show": "proposal", "frozen": frozen}, archive_list=False)
    entries = json.dumps([entry, *read_list()], ensure_ascii=False, indent=2)
    listing = ARCHIVE / "list.js"
    head = listing.read_text(encoding="utf-8").split("const ARCHIVE = ")[0]
    listing.write_text(f"{head}const ARCHIVE = {entries};\n", encoding="utf-8")
    then = "make it what is in force" if decision == "accepted" else "remove it"
    print(f"{target}\nNow {then}: edit mockups/pages/{ext}.js by hand and take `proposal` out.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--lang", choices=["en", "de"], help="pictures: default en; --single: what it opens with")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--only", help="pattern for the names of the pictures")
    what = parser.add_mutually_exclusive_group()
    what.add_argument("--single", type=Path, metavar="FILE")
    what.add_argument("--check", action="store_true")
    what.add_argument("--proposals", action="store_true")
    what.add_argument("--archive", metavar="ID", help="the extension whose proposal is decided")
    parser.add_argument("--slug")
    parser.add_argument("--decision", choices=["accepted", "declined"])
    parser.add_argument("--note-en")
    parser.add_argument("--note-de")
    args = parser.parse_args()
    if args.single:
        single(args.single, {"lang": args.lang} if args.lang else {})
    elif args.check:
        sys.exit(check())
    elif args.proposals:
        if not args.out:
            parser.error("--proposals needs --out")
        proposals(args.out, args.lang or "en", args.only)
    elif args.archive:
        if not all((args.slug, args.decision, args.note_en, args.note_de)):
            parser.error("--archive needs --slug, --decision, --note-en and --note-de")
        archive(args.archive, args.slug, args.decision, {"en": args.note_en, "de": args.note_de})
    else:
        pictures(args.out or HERE / "../images", args.lang or "en", args.only)
