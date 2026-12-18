#!/usr/bin/env python3
"""Extract and render visually polished GitHub Release notes from CHANGELOG.md.

Usage:
  Extract-Release-Notes.py <tag> <output_path>
  Extract-Release-Notes.py --title <tag>
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _resolve_repo_url() -> str:
    """Resolve the GitHub repository HTTPS URL from env or local git remote."""
    gh_server = os.environ.get("GITHUB_SERVER_URL", "").rstrip("/")
    gh_repo = os.environ.get("GITHUB_REPOSITORY", "").strip("/")
    if gh_server and gh_repo:
        return f"{gh_server}/{gh_repo}"
    try:
        raw = subprocess.check_output(
            ["git", "config", "--get", "remote.origin.url"],
            cwd=str(ROOT),
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        if raw:
            raw = re.sub(r"\.git$", "", raw)
            if raw.startswith("git@github.com:"):
                raw = "https://github.com/" + raw.split(":", 1)[1]
            return raw.rstrip("/")
    except Exception:
        pass
    return ""


def _parse_semver(ver: str) -> tuple[int, int, int]:
    core = ver.split("-", 1)[0]
    major, minor, patch = core.split(".")
    return int(major), int(minor), int(patch)


def _find_all_versions(changelog_text: str) -> list[tuple[str, str]]:
    """Return [(version, date), ...] in descending order as declared in CHANGELOG.md."""
    normalized = changelog_text.replace("\r\n", "\n")
    return re.findall(
        r"(?m)^## \[(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\]\s*(?:-\s*(\d{4}-\d{2}-\d{2}))?",
        normalized,
    )


def _extract_raw_section(changelog_text: str, ver: str) -> tuple[str, str]:
    normalized = changelog_text.replace("\r\n", "\n")
    pattern = rf"(?ms)^## \[{re.escape(ver)}\](?:\s*-\s*(\d{{4}}-\d{{2}}-\d{{2}}))?[^\n]*\n(.*?)(?=^## \[|\Z)"
    m = re.search(pattern, normalized)
    if not m:
        return "", ""
    date_str = (m.group(1) or "").strip()
    body = m.group(2).strip()
    body = re.sub(r"(?ms)\n\[[^\]]+\]:\s+https://.*$", "", body).strip()
    return date_str, body


def _extract_theme(body: str) -> str:
    """Pull optional bold theme from a leading blockquote like `> **Theme** — ...`."""
    m = re.match(r"^>\s*\*\*([^*\n]+)\*\*", body.strip())
    return m.group(1).strip() if m else ""


def extract_title(changelog_text: str, tag: str) -> str:
    ver = tag.strip().lstrip("v")
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?", ver):
        raise ValueError(f"Invalid release tag: {tag!r}")
    _, body = _extract_raw_section(changelog_text, ver)
    theme = _extract_theme(body)
    if theme:
        return f"TabCopy PRO v{ver} — {theme}"
    return f"TabCopy PRO v{ver}"


def _browser_support_label(ver_tuple: tuple[int, int, int]) -> str:
    if ver_tuple >= (0, 14, 0):
        return "Chrome · Edge · Brave · Opera · Vivaldi · Firefox"
    if ver_tuple >= (0, 13, 0):
        return "Chrome · Edge · Brave · Opera · Vivaldi · Chromium"
    return "Google Chrome"


def _previous_tag_for(changelog_text: str, ver: str) -> str | None:
    """Find the previous tagged version (v0.10.0+) for the GitHub compare link."""
    versions = [v for v, _ in _find_all_versions(changelog_text) if _parse_semver(v) >= (0, 10, 0)]
    if ver not in versions:
        return None
    idx = versions.index(ver)
    if idx + 1 < len(versions):
        return f"v{versions[idx + 1]}"
    return None


def extract_notes(changelog_text: str, tag: str, repo_url: str | None = None) -> str:
    ver = tag.strip().lstrip("v")
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?", ver):
        raise ValueError(f"Invalid release tag: {tag!r}")

    date_str, body = _extract_raw_section(changelog_text, ver)
    if not body:
        return f"Release {tag}.\n"

    ver_tuple = _parse_semver(ver)
    resolved_repo = (repo_url if repo_url is not None else _resolve_repo_url()).rstrip("/")
    browsers = _browser_support_label(ver_tuple)
    languages = "10 Built-in (Auto OS · EN default · PT-BR)" if ver_tuple >= (1, 1, 0) else "English & Português (BR)"

    meta_rows = [
        f"| **Release** | `v{ver}`" + (f" · `{date_str}`" if date_str else "") + " |",
        f"| **Browsers** | {browsers} |",
        f"| **Languages** | {languages} |",
        "| **Privacy** | 100% Local-First · Zero Telemetry · Zero Cloud |",
    ]

    parts: list[str] = [
        "| Spec | Details |",
        "| :--- | :--- |",
        *meta_rows,
        "",
        body,
    ]

    if ver_tuple >= (1, 0, 0):
        parts.extend([
            "",
            "### 📦 Release Packages",
            "",
            "| Package | Contents |",
            "| :--- | :--- |",
            f"| `TabCopy-PRO-{ver}-Chromium.zip` | MV3 extension for Chrome, Edge, Brave, Opera, Vivaldi & Chromium |",
            f"| `TabCopy-PRO-{ver}-Firefox.zip` | MV3 extension tailored for Mozilla Firefox, LibreWolf, Zen & Waterfox |",
            f"| `TabCopy-PRO-{ver}-Windows-Full.zip` | Complete bundle with extension + optional **TabCopy PRO Companion** (`Ctrl+C/X/V` accelerator) |",
            f"| `TabCopy-PRO-{ver}-SHA256SUMS.txt` | SHA-256 verification checksums for all release archives |",
        ])

    prev_tag = _previous_tag_for(changelog_text, ver)
    if resolved_repo:
        if prev_tag:
            compare_link = f"**Full Changelog:** [`{prev_tag}...v{ver}`]({resolved_repo}/compare/{prev_tag}...v{ver})"
        else:
            compare_link = f"**Commit History:** [`v{ver}`]({resolved_repo}/commits/v{ver})"
        footer = (
            f"{compare_link} · "
            f"[README (EN)]({resolved_repo}/blob/main/README.md) · "
            f"[Documentação (PT-BR)]({resolved_repo}/blob/main/README.pt-BR.md) · "
            f"[CHANGELOG]({resolved_repo}/blob/main/CHANGELOG.md)"
        )
        parts.extend(["", "---", footer])

    return "\n".join(parts).strip() + "\n"


def main(argv: list[str]) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(argv) == 3 and argv[1] == "--title":
        changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
        print(extract_title(changelog, argv[2]))
        return 0
    if len(argv) < 3:
        print("Usage: Extract-Release-Notes.py <tag> <output_path> | --title <tag>", file=sys.stderr)
        return 2
    tag, out_path = argv[1], Path(argv[2])
    changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    notes = extract_notes(changelog, tag)
    out_path.write_text(notes, encoding="utf-8", newline="\n")
    print(f"Extracted release notes for {tag} ({len(notes)} bytes) -> {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
