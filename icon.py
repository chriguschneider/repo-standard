#!/usr/bin/env python3
"""Check a repo's icon against the icon family and render its PNGs.

The drawing is one SVG in the repo (docs/images/icon.svg, or images/icon.svg,
or images/logo.svg). This checks the mechanical rules of docs/icons.md, then
renders the PNGs Home Assistant needs into custom_components/<domain>/brand/
(a repo without that folder needs no PNGs). Needs `rsvg-convert` (librsvg).

  python3 icon.py ~/Projects/<repo>                      check and render
  python3 icon.py ~/Projects/<repo> --check              check only
  python3 icon.py ~/Projects/<repo> --preview out.png    also draw it large
                                                         and small, on light
                                                         and dark
  python3 icon.py ~/Projects/<repo> --gallery            also copy the SVG to
                                                         docs/icons/ here
"""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TEMPLATE = ROOT / "common/docs/images/icon.svg"
GALLERY = ROOT / "docs/icons"

# Where the drawing may live, in this order.
SOURCES = ("docs/images/icon.svg", "images/icon.svg", "images/logo.svg")

GROUND = "#44739E"
PALETTE = {
    GROUND: "ground",
    "#FFFFFF": "the thing itself",
    "#84D1FD": "surroundings, comparison",
    "#FF9800": "the point it is about",
    "#FFD700": "the sun, nothing else",
}
SHAPES = {"svg", "title", "g", "rect", "circle", "ellipse", "path", "line", "polyline", "polygon"}

# File names and edge lengths of the brand folder. The logo is optional;
# it is only rendered where the repo already ships one.
ICONS = {"icon.png": 256, "icon@2x.png": 512}
LOGOS = {"logo.png": 256, "logo@2x.png": 512}


def find_source(repo: Path) -> Path | None:
    return next((repo / rel for rel in SOURCES if (repo / rel).is_file()), None)


def problems(svg: str) -> list[str]:
    """The rules a script can judge. Whether it is a good icon, it cannot."""
    root = ET.fromstring(svg)
    out: list[str] = []
    if root.get("viewBox") != "0 0 256 256":
        out.append('viewBox is not "0 0 256 256"')

    tags = {el.tag.rsplit("}", 1)[-1] for el in root.iter() if isinstance(el.tag, str)}
    if tags - SHAPES:
        out.append(f"only flat shapes, found: {', '.join(sorted(tags - SHAPES))}")

    drawn = [el for el in root if el.tag.rsplit("}", 1)[-1] != "title"]
    ground = {"width": "256", "height": "256", "rx": "56", "fill": GROUND}
    if not drawn or any(drawn[0].get(k) != v for k, v in ground.items()):
        out.append(f'first shape is not the ground (<rect width="256" height="256" rx="56" fill="{GROUND}"/>)')

    used = {
        value
        for el in root.iter()
        for key in ("fill", "stroke")
        if (value := el.get(key)) and value != "none"
    }
    if used - set(PALETTE):
        out.append(f"colours outside the palette: {', '.join(sorted(used - set(PALETTE)))}")
    if any(el.get("style") for el in root.iter()):
        out.append("style attributes hide colours from this check; use fill and stroke")
    return out


def render(svg: Path, png: Path, edge: int) -> None:
    subprocess.run(["rsvg-convert", "-w", str(edge), "-h", str(edge), str(svg), "-o", str(png)], check=True)


def preview(svg: Path, png: Path) -> None:
    """The icon at 256, 48 and 24 px, on a light and on a dark page."""
    inner = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", svg.read_text(encoding="utf-8"), flags=re.S)
    parts = []
    for row, page in enumerate(("#FAFAFA", "#111111")):
        top = row * 304
        parts.append(f'<rect y="{top}" width="440" height="304" fill="{page}"/>')
        for x, edge in ((24, 256), (304, 48), (376, 24)):
            y = top + 24 + (256 - edge) / 2
            parts.append(f'<svg x="{x}" y="{y}" width="{edge}" height="{edge}" viewBox="0 0 256 256">{inner}</svg>')
    sheet = f'<svg xmlns="http://www.w3.org/2000/svg" width="440" height="608">{"".join(parts)}</svg>'
    subprocess.run(["rsvg-convert", "-o", str(png)], input=sheet.encode(), check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("repo", type=Path)
    ap.add_argument("--check", action="store_true", help="only check, write nothing")
    ap.add_argument("--preview", type=Path, metavar="PNG", help="also write a sheet with 256, 48 and 24 px")
    ap.add_argument("--gallery", action="store_true", help="also copy the SVG to docs/icons/ of repo-standard")
    args = ap.parse_args()

    repo = args.repo.expanduser().resolve()
    svg = find_source(repo)
    if not svg:
        sys.exit(f"no icon in {repo} (looked for {', '.join(SOURCES)})")
    found = problems(svg.read_text(encoding="utf-8"))
    if svg.read_bytes() == TEMPLATE.read_bytes() and repo != ROOT:
        found.append("this is still the placeholder")
    for line in found:
        print("  ", line)
    if found:
        sys.exit(f"{svg}: not in line with docs/icons.md")
    print(f"{svg.relative_to(repo)}: ok")
    if args.check:
        return

    if not shutil.which("rsvg-convert"):
        sys.exit("rsvg-convert is missing (package librsvg, on Debian librsvg2-bin)")
    for brand in sorted(repo.glob("custom_components/*/brand")):
        sizes = ICONS | {n: e for n, e in LOGOS.items() if (brand / n).is_file()}
        for name, edge in sizes.items():
            render(svg, brand / name, edge)
            print(f"wrote {(brand / name).relative_to(repo)} ({edge} px)")
    if args.preview:
        preview(svg, args.preview.expanduser())
        print(f"wrote {args.preview}: look at the small ones")
    if args.gallery:
        shutil.copyfile(svg, GALLERY / f"{repo.name}.svg")
        print(f"copied to docs/icons/{repo.name}.svg; add it to the table in docs/icons.md")


if __name__ == "__main__":
    main()
