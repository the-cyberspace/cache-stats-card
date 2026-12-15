#!/usr/bin/env python3
"""Copy src/cache-stats-card.js to dist/ and run the release checks.

Usage: python3 scripts/build.py [--tag vX.Y.Z] [--check]
  --tag    fail when the tag does not match CSC_VERSION in the source (and CHANGELOG.md has no section for it)
  --check  only verify that dist/ is up to date (used in CI)

Checks: the version, that the card makes no network requests of its own, no private network addresses or local
paths, no third-party logos, and the translations (scripts/check_i18n.py).
"""

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "cache-stats-card.js"
DIST = ROOT / "dist" / "cache-stats-card.js"
code = SRC.read_text(encoding="utf-8")
fail = []

m = re.search(r'const CSC_VERSION = "(\d+\.\d+\.\d+)";', code)
version = m.group(1) if m else None
if not version:
    fail.append("CSC_VERSION not found")
if "--tag" in sys.argv:
    tag = sys.argv[sys.argv.index("--tag") + 1]
    if tag.lstrip("v") != version:
        fail.append(f"tag {tag} does not match CSC_VERSION {version}")
    if f"## {version} " not in (ROOT / "CHANGELOG.md").read_text(encoding="utf-8"):
        fail.append(f"CHANGELOG.md has no section for {version}")

# the card only reads Home Assistant: no requests to other sites, no images from elsewhere
for bad in ["fetch(", "XMLHttpRequest", "WebSocket(", "<img", "url(", "import("]:
    if bad in code:
        fail.append(f"the card must not load anything itself: {bad}")
# no private network addresses or local paths in the published file
if re.search(r"\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?\b", code):
    fail.append("private IP address found")
for bad in ["/media/", "/config/", "/local/"]:
    if bad in code:
        fail.append(f"local path found: {bad}")
# the no-endorsement line stays in the source header
if "Not affiliated with or endorsed by Geocaching HQ" not in code:
    fail.append("no-endorsement line missing from the header")

# translations: all languages complete with the same keys and placeholders as English
if subprocess.run([sys.executable, str(ROOT / "scripts" / "check_i18n.py")]).returncode:
    fail.append("translation check failed (scripts/check_i18n.py)")

if fail:
    sys.exit("build failed:\n  " + "\n  ".join(fail))
if "--check" in sys.argv:
    if not DIST.exists() or DIST.read_text(encoding="utf-8") != code:
        sys.exit("dist/cache-stats-card.js is out of date: run python3 scripts/build.py")
    print(f"dist is up to date ({version})")
else:
    DIST.parent.mkdir(exist_ok=True)
    DIST.write_text(code, encoding="utf-8")
    print(f"dist/cache-stats-card.js {version} ({len(code.encode()) // 1024} kB)")
