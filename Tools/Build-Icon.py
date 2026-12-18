#!/usr/bin/env python3
"""Build multi-resolution AutoHotkey/TabCopy.ico from Extension/icons PNGs.

Uses PNG-in-ICO encoding (supported natively since Windows Vista / Windows 10/11)
with zero external Python dependencies.
"""
from pathlib import Path
import struct
import sys

SIZES = (16, 24, 32, 48, 64, 128, 256)


def build_ico(icons_dir: Path, out_ico: Path) -> None:
    images: list[tuple[int, bytes]] = []
    for size in SIZES:
        png_path = icons_dir / f"icon-{size}.png"
        if not png_path.is_file():
            raise FileNotFoundError(f"Missing icon PNG: {png_path}")
        data = png_path.read_bytes()
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError(f"Invalid PNG header: {png_path}")
        images.append((size, data))

    count = len(images)
    # ICONDIR: reserved(2)=0, type(2)=1 (ICO), count(2)
    header = struct.pack("<HHH", 0, 1, count)
    entries = bytearray()
    payload = bytearray()
    offset = 6 + 16 * count

    for size, data in images:
        dim = 0 if size >= 256 else size
        # width, height, colorCount, reserved, planes, bitCount, bytesInRes, imageOffset
        entries.extend(struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(data), offset))
        payload.extend(data)
        offset += len(data)

    out_ico.parent.mkdir(parents=True, exist_ok=True)
    out_ico.write_bytes(header + bytes(entries) + bytes(payload))
    print(f"Generated {out_ico} ({out_ico.stat().st_size} bytes, {count} sizes: {SIZES})")


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    icons_dir = root / "Extension" / "icons"
    out_ico = root / "AutoHotkey" / "TabCopy.ico"
    build_ico(icons_dir, out_ico)
    return 0


if __name__ == "__main__":
    sys.exit(main())
