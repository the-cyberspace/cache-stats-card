#!/usr/bin/env python3
"""Build the live demo site (GitHub Pages) of the card.

Usage: python3 scripts/build_demo.py --mdi <path to @mdi/js/mdi.js> [--out _site]

The demo runs the real card (dist/cache-stats-card.js) with a fake ``hass`` object. All data is SAMPLE DATA made up
in demo/demo.js (a fictional account and fictional caches, generated in the browser). The demo makes no requests to
any other site. Serve the result locally with: python3 -m http.server -d _site
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CARD = ROOT / "dist" / "cache-stats-card.js"
DEMO = ROOT / "demo"
ICONS = ROOT / "docs" / "images"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--mdi", required=True, help="mdi.js from the @mdi/js npm package")
    ap.add_argument("--out", default="_site")
    a = ap.parse_args()
    out = Path(a.out)
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    for f in ["index.html", "demo.js", "demo-kit.js", "demo.css"]:
        shutil.copy(DEMO / f, out / f)
    shutil.copy(CARD, out / CARD.name)
    shutil.copy(ICONS / "icon-light.png", out / "icon-light.png")
    shutil.copy(ICONS / "icon-dark.png", out / "icon-dark.png")
    (out / ".nojekyll").write_text("")
    version = re.search(r'CSC_VERSION = "([\d.]+)"', CARD.read_text(encoding="utf-8")).group(1)
    html = (out / "index.html").read_text(encoding="utf-8").replace("{{VERSION}}", version)
    (out / "index.html").write_text(html, encoding="utf-8")

    src = CARD.read_text(encoding="utf-8") + "".join((DEMO / f).read_text(encoding="utf-8") for f in ["demo.js", "index.html"])
    names = sorted(set(re.findall(r"mdi:([a-z0-9-]+)", src)))
    mdi_src = Path(a.mdi).read_text(encoding="utf-8")
    paths = dict(re.findall(r'export var (mdi\w+) = "([^"]+)";', mdi_src))
    icons, missing = {}, []
    for n in names:
        key = "mdi" + "".join(p.capitalize() for p in n.split("-"))
        if key in paths:
            icons[n] = paths[key]
        else:
            missing.append(n)
    mv = re.search(r"Material Design Icons v([\d.]+)", mdi_src)
    (out / "mdi.js").write_text(
        f"// Material Design Icons {mv.group(1) if mv else ''} by Pictogrammers (Pictogrammers Free License, icons under the "
        "Apache License 2.0; only the icons this demo uses)\n"
        f"window.demoIcons = {json.dumps(icons, separators=(',', ':'))};\n",
        encoding="utf-8",
    )

    fail = [f"icon mdi:{n} not in @mdi/js" for n in missing]
    private = re.compile(r"\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?\b")
    for p in out.rglob("*"):
        if p.suffix in {".html", ".js", ".css"}:
            t = p.read_text(encoding="utf-8")
            if private.search(t):
                fail.append(f"private IP address in {p.name}")
            fail += [f"local path {b} in {p.name}" for b in ["/config/", "/root/", "/home/"] if b in t]
    if fail:
        sys.exit("\n".join(fail))
    print(f"demo {version}: {len(icons)} icons, site in {out}")


if __name__ == "__main__":
    main()
