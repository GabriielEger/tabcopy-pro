#!/usr/bin/env python3
"""Read-only TabCopy release verifier; Python 3.9+, no third-party packages.

Validates every file in a ZIP or unpacked tree against SHA256SUMS.txt,
optionally verifies the ZIP SHA-256 and compares a verified baseline.
Never extracts or executes archive contents, writes files or follows symlinks.
Hashes establish consistency, not authenticity.
"""
import argparse
import hashlib
import re
import stat
import sys
import zipfile
from pathlib import Path

MANIFEST = "SHA256SUMS.txt"
HASH_RE = re.compile(r"^([a-fA-F0-9]{64})  (.+)$")
SHA_RE = re.compile(r"^([a-fA-F0-9]{64})(?:\s+\*?(.+))?$")
WINDOWS_RESERVED = re.compile(r"^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)", re.I)
DOC_NAMES = {"README.md", "00_COMECE_AQUI.md", "AGENTS.md", MANIFEST}
SUPPORT = {"Tools/Verify-Release.py", "Tools/test_verify_release.py"}


class VerificationError(Exception):
    pass


def safe_path(name):
    # Accept only portable relative POSIX paths, also safe on Windows.
    if not name or "\\" in name or any(ord(c) < 32 for c in name):
        raise VerificationError(f"Invalid archive path: {name!r}")
    parts = name.split("/")
    if any(not p or p in {".", ".."} or p.endswith((" ", "."))
           or any(c in p for c in ':<>|?*"') or WINDOWS_RESERVED.match(p)
           for p in parts):
        raise VerificationError(f"Unsafe or nonportable path: {name!r}")
    return name


def validate_paths(files, directories=()):
    """Reject exact/case-folding duplicates and file/directory collisions."""
    seen = {}
    for name in directories:
        safe_path(name)
        key = name.casefold()
        if key in seen:
            raise VerificationError(f"Duplicate directory: {name}")
        seen[key] = (name, True)
    for name in files:
        safe_path(name)
        key = name.casefold()
        if key in seen:
            raise VerificationError(f"Duplicate or colliding path: {name}")
        seen[key] = (name, False)
    # Include implied parents, even when the ZIP does not list directories.
    for name in list(files) + list(directories):
        parts = name.split("/")
        for i in range(1, len(parts)):
            parent = "/".join(parts[:i])
            previous = seen.setdefault(parent.casefold(), (parent, True))
            if previous != (parent, True):
                raise VerificationError(f"Parent path collision: {parent}")


def digest_stream(stream):
    digest = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        digest.update(block)
    return digest.hexdigest()


def digest_file(path):
    with path.open("rb") as stream:
        return digest_stream(stream)


def manifest_map(data):
    result = {}
    try:
        lines = data.decode("utf-8").splitlines()
    except UnicodeError as exc:
        raise VerificationError("Manifest is not UTF-8") from exc
    for line in lines:
        match = HASH_RE.fullmatch(line)
        if not match:
            raise VerificationError(f"Malformed manifest entry: {line!r}")
        value, name = match.groups()
        safe_path(name)
        if name == MANIFEST or name in result:
            raise VerificationError(f"Invalid duplicate/self manifest entry: {name}")
        result[name] = value.lower()
    if not result:
        raise VerificationError("Empty manifest")
    validate_paths(list(result))
    return result


def verify_inventory(actual, expected):
    missing = sorted(expected.keys() - actual.keys())
    extra = sorted(actual.keys() - expected.keys())
    changed = sorted(k for k in actual.keys() & expected.keys() if actual[k] != expected[k])
    if missing or extra or changed:
        raise VerificationError(f"Inventory mismatch\nMissing: {missing}\nExtra: {extra}\nSHA-256 mismatch: {changed}")


def verify_zip(path):
    with zipfile.ZipFile(path) as archive:
        entries = {}
        dirs = []
        for member in archive.infolist():
            raw = member.orig_filename
            if raw != member.filename:
                raise VerificationError(f"Truncated ZIP name: {raw!r}")
            mode = (member.external_attr >> 16) & 0xFFFF
            kind = stat.S_IFMT(mode)
            if kind not in (0, stat.S_IFREG, stat.S_IFDIR):
                raise VerificationError(f"Unsupported special ZIP entry: {raw}")
            if member.flag_bits & 1:
                raise VerificationError(f"Encrypted ZIP entry: {raw}")
            if member.is_dir():
                if kind == stat.S_IFREG or member.file_size:
                    raise VerificationError(f"Invalid directory entry: {raw}")
                dirs.append(safe_path(raw[:-1]))
            else:
                if kind == stat.S_IFDIR:
                    raise VerificationError(f"Invalid file entry: {raw}")
                name = safe_path(raw)
                if name in entries:
                    raise VerificationError(f"Duplicate ZIP entry: {name}")
                entries[name] = member
        validate_paths(list(entries), dirs)
        candidates = [name for name in entries if name == MANIFEST or
                      (name.count("/") == 1 and name.endswith("/" + MANIFEST))]
        if len(candidates) != 1:
            raise VerificationError("Expected exactly one root SHA256SUMS.txt (optional single wrapper directory)")
        manifest = candidates[0]
        prefix = manifest[:-len(MANIFEST)]
        if prefix and (any(not n.startswith(prefix) for n in entries)
                       or any(n != prefix[:-1] and not n.startswith(prefix) for n in dirs)):
            raise VerificationError("ZIP has entries outside its project root")
        # Reading every regular entry fully also checks CRC via zipfile.
        with archive.open(entries[manifest]) as stream:
            data = stream.read()
        expected = manifest_map(data)
        actual = {}
        for name, member in entries.items():
            if name == manifest:
                continue
            with archive.open(member) as stream:
                actual[name[len(prefix):]] = digest_stream(stream)
        verify_inventory(actual, expected)
        actual[MANIFEST] = hashlib.sha256(data).hexdigest()
        return actual


def verify_tree(path):
    actual = {}
    dirs = []
    for item in path.rglob("*"):
        name = item.relative_to(path).as_posix()
        attrs = item.lstat()
        if stat.S_ISLNK(attrs.st_mode) or getattr(attrs, "st_file_attributes", 0) & 0x400:
            raise VerificationError(f"Symbolic link/reparse point not allowed: {name}")
        if stat.S_ISDIR(attrs.st_mode):
            dirs.append(name)
        elif stat.S_ISREG(attrs.st_mode):
            actual[name] = digest_file(item)
        else:
            raise VerificationError(f"Unsupported special file: {name}")
    validate_paths(list(actual), dirs)
    if MANIFEST not in actual:
        raise VerificationError("Missing SHA256SUMS.txt")
    manifest_data = (path / MANIFEST).read_bytes()
    manifest_hash = actual.pop(MANIFEST)
    if hashlib.sha256(manifest_data).hexdigest() != manifest_hash:
        raise VerificationError("Manifest changed while being read")
    verify_inventory(actual, manifest_map(manifest_data))
    actual[MANIFEST] = manifest_hash
    return actual


def verified(path):
    if path.is_symlink():
        raise VerificationError("Symbolic link input not allowed")
    if path.is_dir():
        return verify_tree(path)
    if path.is_file() and zipfile.is_zipfile(path):
        return verify_zip(path)
    raise VerificationError(f"Input is not a project directory or ZIP: {path}")


def check_zip_sha(path, sidecar):
    if not path.is_file() or not zipfile.is_zipfile(path):
        raise VerificationError("--sha-file requires a ZIP input")
    match = SHA_RE.fullmatch(sidecar.read_text(encoding="utf-8-sig").strip())
    if not match:
        raise VerificationError("Expected SHA-256 or SHA-256 followed by ZIP filename")
    value, name = match.groups()
    if name and name != path.name:
        raise VerificationError(f"SHA sidecar names another file: {name}")
    actual = digest_file(path)
    if value.lower() != actual:
        raise VerificationError("External ZIP SHA-256 mismatch")
    return actual


def compare(old, new):
    added = sorted(new.keys() - old.keys())
    removed = sorted(old.keys() - new.keys())
    modified = sorted(k for k in old.keys() & new.keys() if old[k] != new[k])
    unchanged = sorted(k for k in old.keys() & new.keys() if old[k] == new[k])
    # Copy/rename hypotheses, not claims of history. Includes replaced paths.
    old_by_hash = {}
    for key in removed + modified:
        old_by_hash.setdefault(old[key], []).append(key)
    relocations = [(src, dst) for dst in added
                   for src in old_by_hash.get(new[dst], ())]
    return added, removed, modified, unchanged, relocations


def runtime_files(inventory):
    """Protect all non-document files including existing tests and tools.
    Only the two named release-verification helpers are exempt as support.
    """
    return {k: v for k, v in inventory.items()
            if not k.startswith("Documentation/") and k not in DOC_NAMES | SUPPORT}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("release", type=Path, help="ZIP or unpacked project root")
    parser.add_argument("--sha-file", type=Path, help="External SHA-256 sidecar for release ZIP")
    parser.add_argument("--baseline", type=Path, help="Previous ZIP or verified tree to compare")
    parser.add_argument("--baseline-sha-file", type=Path, help="External SHA-256 sidecar for baseline ZIP")
    parser.add_argument("--require-runtime-identical", action="store_true",
                        help="Fail if runtime/tests/existing operational tools differ (doc-only release)")
    args = parser.parse_args(argv)
    if (args.require_runtime_identical or args.baseline_sha_file) and not args.baseline:
        parser.error("--require-runtime-identical and --baseline-sha-file require --baseline")
    try:
        if args.sha_file:
            print("External SHA-256 OK:", check_zip_sha(args.release, args.sha_file))
        inventory = verified(args.release)
        print(f"Release OK: {len(inventory)} files, {len(inventory)-1} internal hashes")
        if args.baseline:
            if args.baseline_sha_file:
                print("Baseline external SHA-256 OK:", check_zip_sha(args.baseline, args.baseline_sha_file))
            baseline = verified(args.baseline)
            added, removed, modified, unchanged, relocations = compare(baseline, inventory)
            for label, paths in (("Added", added), ("Removed", removed), ("Modified", modified)):
                print(f"{label}: {len(paths)}")
                for name in paths:
                    print("  " + name)
            print("Same path and hash:", len(unchanged))
            if relocations:
                print("Possible relocations/copies (matching hashes):")
                for src, dst in relocations:
                    print(f"  {src} -> {dst}")
            if args.require_runtime_identical:
                verify_inventory(runtime_files(inventory), runtime_files(baseline))
                print("Protected runtime/tests/operational tools identical:", len(runtime_files(baseline)))
        return 0
    except (VerificationError, OSError, ValueError, RuntimeError, zipfile.BadZipFile) as exc:
        print("VERIFICATION FAILED:", exc, file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
