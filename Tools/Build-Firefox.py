#!/usr/bin/env python3
"""Build a ready-to-load Mozilla Firefox MV3 package in dist/firefox/."""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXT_DIR = ROOT / "Extension"
OUT_DIR = ROOT / "dist" / "firefox"

EXCLUDE_FILES = {"offscreen.html", "offscreen.js"}


def build_firefox_manifest(src_manifest: dict) -> dict:
    manifest = json.loads(json.dumps(src_manifest))
    manifest["permissions"] = [
        p for p in manifest.get("permissions", []) if p != "offscreen"
    ]
    bg = manifest.get("background", {})
    if "service_worker" in bg:
        sw = bg["service_worker"]
        new_bg = {"scripts": [sw]}
        if bg.get("type"):
            new_bg["type"] = bg["type"]
        manifest["background"] = new_bg
    manifest["browser_specific_settings"] = {
        "gecko": {
            "id": "tabcopy-pro@tabcopy.local",
            "strict_min_version": "121.0",
        }
    }
    return manifest


def main() -> int:
    if not EXT_DIR.is_dir():
        print(f"Error: Extension directory not found: {EXT_DIR}", file=sys.stderr)
        return 1

    if OUT_DIR.exists():
        shutil.rmtree(OUT_DIR)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    copied = 0
    for item in sorted(EXT_DIR.iterdir()):
        if item.name in EXCLUDE_FILES:
            continue
        dest = OUT_DIR / item.name
        if item.is_dir():
            shutil.copytree(item, dest)
            copied += 1
        elif item.name == "manifest.json":
            src_manifest = json.loads(item.read_text(encoding="utf-8"))
            ff_manifest = build_firefox_manifest(src_manifest)
            dest.write_text(
                json.dumps(ff_manifest, indent=2, ensure_ascii=False) + "\n",
                encoding="utf-8",
            )
            copied += 1
        else:
            shutil.copy2(item, dest)
            copied += 1

    print(
        f"Built Firefox MV3 package in {OUT_DIR} "
        f"({copied} entries, version {ff_manifest['version']})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
