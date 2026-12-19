#!/usr/bin/env python3
"""Fail-closed repository hygiene, privacy, version-sync, and EOL auditor for TabCopy PRO."""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "README.md",
    "README.pt-BR.md",
    "LICENSE",
    "SECURITY.md",
    "AGENTS.md",
    "CHANGELOG.md",
    "docs/INDEX.md",
    "docs/ROADMAP.md",
    "docs/STATE.json",
    ".gitattributes",
    ".editorconfig",
    ".gitignore",
    "Tools/Publicar-GitHub.cmd",
]

JSON_FILES = [
    "package.json",
    "Extension/manifest.json",
    "docs/STATE.json",
]

BINARY_EXTS = {
    ".png", ".jpg", ".jpeg", ".ico", ".gif", ".webp",
    ".pdf", ".zip", ".exe", ".dll", ".pdb",
}

# Self-protected regexes so this auditor never false-positives on itself
# while scanning 100% of tracked files (including .github/ and Tools/).
PRIVACY_AND_SECRET_PATTERNS = [
    ("personal_win_users", re.compile(r"[A-Za-z]:\\[U]sers\\(?!Public|Default|Demo|User|Example)[A-Za-z0-9._ -]+", re.I)),
    ("personal_onedrive", re.compile(r"[A-Za-z]:\\[O]neDrive", re.I)),
    ("personal_home", re.compile(r"/[h]ome/(?!runner|user|demo|example)[a-z0-9._-]+/", re.I)),
    ("private_key", re.compile(r"BEGIN [A-Z ]*[P]RIVATE KEY")),
    ("gh_token", re.compile(r"gh[p]_[A-Za-z0-9]{20,}|gh[o]_[A-Za-z0-9]{20,}|github[_]pat[_][A-Za-z0-9_]{20,}")),
    ("openai_key", re.compile(r"\bs[k]-[A-Za-z0-9]{20,}\b")),
    ("aws_key", re.compile(r"\bAK[I]A[0-9A-Z]{16}\b")),
]


def tracked_files() -> list[str]:
    out = subprocess.check_output(["git", "ls-files"], cwd=ROOT, text=True)
    return [line.strip() for line in out.splitlines() if line.strip()]


def main() -> int:
    errors: list[str] = []

    # 1. Required files
    for rel in REQUIRED_FILES:
        if not (ROOT / rel).is_file():
            errors.append(f"Missing required file: {rel}")

    # 2. Valid JSON files
    parsed: dict[str, dict] = {}
    for rel in JSON_FILES:
        p = ROOT / rel
        if p.is_file():
            try:
                parsed[rel] = json.loads(p.read_text(encoding="utf-8"))
            except Exception as exc:
                errors.append(f"Invalid JSON in {rel}: {exc}")

    # 3. Version synchronization
    manifest_ver = str(parsed.get("Extension/manifest.json", {}).get("version", "")).strip()
    pkg_ver = str(parsed.get("package.json", {}).get("version", "")).strip()
    state_ver = str(parsed.get("docs/STATE.json", {}).get("version", "")).strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", manifest_ver):
        errors.append(f"Invalid manifest version: {manifest_ver!r}")
    if pkg_ver != manifest_ver:
        errors.append(f"Version mismatch: package.json={pkg_ver!r} != manifest={manifest_ver!r}")
    if state_ver != manifest_ver:
        errors.append(f"Version mismatch: docs/STATE.json={state_ver!r} != manifest={manifest_ver!r}")

    changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8") if (ROOT / "CHANGELOG.md").is_file() else ""
    if f"## [{manifest_ver}]" not in changelog:
        errors.append(f"CHANGELOG.md missing section ## [{manifest_ver}]")
    for doc in ("README.md", "README.pt-BR.md"):
        p = ROOT / doc
        if p.is_file() and f"v{manifest_ver}" not in p.read_text(encoding="utf-8"):
            errors.append(f"{doc} missing v{manifest_ver}")

    # 4. Privacy & secrets scan across ALL tracked files (including .github/ and Tools/)
    files = tracked_files()
    for rel in files:
        p = ROOT / rel
        if not p.is_file() or p.suffix.lower() in BINARY_EXTS:
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        for lineno, line in enumerate(text.splitlines(), 1):
            for name, rx in PRIVACY_AND_SECRET_PATTERNS:
                m = rx.search(line)
                if m:
                    errors.append(f"Privacy/secret hit ({name}) in {rel}:{lineno}: {m.group(0)!r}")

    # 5. ASCII + CRLF validation for Tools/Publicar-GitHub.cmd
    pub = ROOT / "Tools" / "Publicar-GitHub.cmd"
    if pub.is_file():
        raw = pub.read_bytes()
        non_ascii = sum(1 for b in raw if b > 127)
        lone_lf = len(re.findall(rb"(?<!\r)\n", raw))
        if non_ascii != 0:
            errors.append(f"Tools/Publicar-GitHub.cmd contains {non_ascii} non-ASCII byte(s)")
        if lone_lf != 0:
            errors.append(f"Tools/Publicar-GitHub.cmd contains {lone_lf} lone LF byte(s) (must be CRLF)")

    # 6. LF invariant for AutoHotkey/TabCopy.ahk
    ahk = ROOT / "AutoHotkey" / "TabCopy.ahk"
    if ahk.is_file() and b"\r\n" in ahk.read_bytes():
        errors.append("AutoHotkey/TabCopy.ahk must use LF line endings")

    if errors:
        print(f"Audit FAILED ({len(errors)} issue(s)):")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(
        f"Audit PASSED: {len(files)} tracked files scanned, 0 privacy/secret hits, "
        f"version v{manifest_ver} synced, Tools/Publicar-GitHub.cmd ASCII+CRLF verified."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
