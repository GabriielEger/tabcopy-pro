#!/usr/bin/env python3
"""Build verified TabCopy PRO release bundles (Chromium, Firefox, Windows Full) + SHA-256 sums."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DIST = ROOT / "dist"
EXT_DIR = ROOT / "Extension"
AHK_DIR = ROOT / "AutoHotkey"

SKIP_NAMES = {
    ".DS_Store",
    "Thumbs.db",
    "desktop.ini",
    "TabCopy.ini",
    "Keyboard.ini",
    "__pycache__",
}


def read_version() -> str:
    manifest = json.loads((EXT_DIR / "manifest.json").read_text(encoding="utf-8"))
    ver = str(manifest.get("version", "")).strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", ver):
        raise RuntimeError(f"Invalid manifest version: {ver!r}")
    return ver


def verify_version_parity(version: str) -> None:
    checks = {
        "package.json": lambda t: json.loads(t).get("version") == version,
        "Extension/popup.html": lambda t: f">{version}<" in t,
        "AutoHotkey/TabCopy.ahk": lambda t: (
            f"TabCopy {version}" in t
            and f"@Ahk2Exe-SetVersion {version}.0" in t
            and "@Ahk2Exe-SetDescription TabCopy PRO Companion" in t
        ),
        "AutoHotkey/ProofWorker.ahk": lambda t: (
            f"@Ahk2Exe-SetVersion {version}.0" in t
            and "@Ahk2Exe-SetDescription TabCopy PRO Companion Worker" in t
        ),
        "Iniciar-TabCopy.cmd": lambda t: (
            f"TabCopy PRO {version}" in t
            and all(m == version for m in re.findall(r"\b\d+\.\d+\.\d+\b", t))
        ),
    }
    mismatches = []
    for rel, fn in checks.items():
        text = (ROOT / rel).read_text(encoding="utf-8")
        if not fn(text):
            mismatches.append(rel)
    if mismatches:
        raise RuntimeError(f"Version mismatch (expected {version}) in: {', '.join(mismatches)}")


def add_dir_to_zip(zf: zipfile.ZipFile, src_dir: Path, arc_prefix: str = "") -> int:
    count = 0
    for path in sorted(src_dir.rglob("*")):
        if any(part in SKIP_NAMES for part in path.parts):
            continue
        if path.suffix.lower() in {".pyc", ".pyo", ".log", ".pdb"}:
            continue
        if path.is_file():
            rel = path.relative_to(src_dir).as_posix()
            arc = f"{arc_prefix}/{rel}" if arc_prefix else rel
            zf.write(path, arc)
            count += 1
    return count


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build TabCopy PRO release bundles.")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=DEFAULT_DIST,
        help="Destination directory for built release archives and SHA256SUMS.txt",
    )
    args = parser.parse_args(argv)
    out_dir: Path = args.out_dir.resolve()

    version = read_version()
    verify_version_parity(version)
    out_dir.mkdir(parents=True, exist_ok=True)
    for stale in out_dir.glob("TabCopy-PRO-*"):
        if stale.is_file():
            try:
                stale.unlink()
            except OSError:
                pass

    # 1. Build fresh Firefox MV3 directory (clean temp copy if custom out-dir)
    subprocess.run(
        [sys.executable, "-B", str(ROOT / "Tools" / "Build-Firefox.py")],
        check=True,
        cwd=str(ROOT),
    )
    ff_dir = DEFAULT_DIST / "firefox"

    chromium_zip = out_dir / f"TabCopy-PRO-{version}-Chromium.zip"
    firefox_zip = out_dir / f"TabCopy-PRO-{version}-Firefox.zip"
    windows_zip = out_dir / f"TabCopy-PRO-{version}-Windows-Full.zip"

    # 2. Chromium extension bundle
    with zipfile.ZipFile(chromium_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        c_count = add_dir_to_zip(zf, EXT_DIR)

    # 3. Firefox extension bundle
    with zipfile.ZipFile(firefox_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        f_count = add_dir_to_zip(zf, ff_dir)

    # 4. Windows Full bundle (Chromium + Firefox + AutoHotkey + launchers + docs)
    with zipfile.ZipFile(windows_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        w_count = 0
        w_count += add_dir_to_zip(zf, EXT_DIR, "Extension-Chromium")
        w_count += add_dir_to_zip(zf, ff_dir, "Extension-Firefox")
        w_count += add_dir_to_zip(zf, AHK_DIR, "AutoHotkey")
        for top_file in [
            "Iniciar-TabCopy.cmd",
            "Compilar-TabCopy.cmd",
            "README.md",
            "README.pt-BR.md",
            "CHANGELOG.md",
            "LICENSE",
            "SECURITY.md",
        ]:
            fp = ROOT / top_file
            if fp.is_file():
                zf.write(fp, top_file)
                w_count += 1
        for tool_file in ["Build-Icon.py", "Build-AhkExe.ps1"]:
            tf = ROOT / "Tools" / tool_file
            if tf.is_file():
                zf.write(tf, f"Tools/{tool_file}")
                w_count += 1

    # 5. GNU canonical SHA-256 checksums (sorted by basename, 2 spaces, LF, UTF-8 no BOM)
    archives = sorted([chromium_zip, firefox_zip, windows_zip], key=lambda p: p.name)
    sums_lines = [f"{sha256_file(a)}  {a.name}" for a in archives]
    sums_path = out_dir / f"TabCopy-PRO-{version}-SHA256SUMS.txt"
    sums_path.write_text("\n".join(sums_lines) + "\n", encoding="utf-8", newline="\n")

    print(f"Release v{version} packaged in {out_dir}:")
    print(f"  - {chromium_zip.name} ({c_count} files)")
    print(f"  - {firefox_zip.name} ({f_count} files)")
    print(f"  - {windows_zip.name} ({w_count} files)")
    print(f"  - {sums_path.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
