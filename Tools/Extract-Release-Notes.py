#!/usr/bin/env python3
"""Extract the Keep-a-Changelog release notes section for a given Git tag (e.g., v1.1.1)."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def extract_notes(changelog_text: str, tag: str) -> str:
    ver = tag.strip().lstrip("v")
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?", ver):
        raise ValueError(f"Invalid release tag: {tag!r}")
    normalized = changelog_text.replace("\r\n", "\n")
    pattern = rf"(?ms)^## \[{re.escape(ver)}\][^\n]*\n(.*?)(?=^## \[|\Z)"
    m = re.search(pattern, normalized)
    if not m:
        return f"Release {tag}.\n"
    body = m.group(1).strip()
    body = re.sub(r"(?ms)\n\[[^\]]+\]:\s+https://.*$", "", body).strip()
    return (body or f"Release {tag}.") + "\n"


def main(argv: list[str]) -> int:
    if len(argv) < 3:
        print("Usage: Extract-Release-Notes.py <tag> <output_path>", file=sys.stderr)
        return 2
    tag, out_path = argv[1], Path(argv[2])
    changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    notes = extract_notes(changelog, tag)
    out_path.write_text(notes, encoding="utf-8", newline="\n")
    print(f"Extracted release notes for {tag} ({len(notes)} bytes) -> {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
