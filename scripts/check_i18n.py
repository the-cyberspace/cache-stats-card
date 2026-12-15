#!/usr/bin/env python3
"""Check the card translations (the I18N object in src/cache-stats-card.js).

Every language must have exactly the keys of English (no missing, no extra keys), use the same
{name} placeholders as English, and have no empty texts. Exit code 1 on any problem.
Usage: python3 scripts/check_i18n.py
"""

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LANGUAGES = ["en", "nl", "de", "fr"]


def parse(code: str) -> dict[str, dict[str, str]]:
    """Language code -> {key: text} from the I18N object."""
    start = code.index("const I18N = {")
    end = code.index("\n  };", start)
    block = code[start:end]
    out: dict[str, dict[str, str]] = {}
    for m in re.finditer(r"^    ([a-z]{2}): \{\n(.*?)^    \},", block, re.S | re.M):
        pairs = re.findall(r'(\w+): "((?:[^"\\]|\\.)*)"', m.group(2))
        keys = [k for k, _ in pairs]
        dupes = {k for k in keys if keys.count(k) > 1}
        if dupes:
            sys.exit(f"{m.group(1)}: duplicate keys {sorted(dupes)}")
        out[m.group(1)] = dict(pairs)
    return out


def main() -> int:
    tables = parse((ROOT / "src" / "cache-stats-card.js").read_text(encoding="utf-8"))
    errors = []
    if sorted(tables) != sorted(LANGUAGES):
        errors.append(f"languages {sorted(tables)} != {sorted(LANGUAGES)}")
    en = tables.get("en", {})
    ph = lambda s: sorted(re.findall(r"\{\w+\}", s))  # noqa: E731
    for lang, table in tables.items():
        for k in sorted(set(en) - set(table)):
            errors.append(f"{lang}: missing key {k}")
        for k in sorted(set(table) - set(en)):
            errors.append(f"{lang}: extra key {k}")
        for k, v in table.items():
            if not v.strip() and en.get(k, "").strip():
                errors.append(f"{lang}: empty text for {k}")
            if k in en and ph(v) != ph(en[k]):
                errors.append(f"{lang}: placeholders of {k} {ph(v)} != en {ph(en[k])}")
    if errors:
        print("translation check failed:\n  " + "\n  ".join(errors))
        return 1
    print(f"translations OK: {', '.join(sorted(tables))} ({len(en)} keys each)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
