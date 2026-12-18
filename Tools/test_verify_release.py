"""Offline regression tests for the maintenance verifier, not the TabCopy runtime."""
import hashlib
import importlib.util
from pathlib import Path
import stat
import tempfile
import unittest
import warnings
import zipfile

spec = importlib.util.spec_from_file_location("verify_release", Path(__file__).with_name("Verify-Release.py"))
vr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vr)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def manifest(files):
    return "".join(f"{sha(data)}  {name}\n" for name, data in sorted(files.items())).encode()


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix="TabCopy verify spaces ")
        self.root = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)
        self.files = {"Extension/manifest.json": b'{"version":"0.8.0"}', "README.md": b"hello"}

    def make_zip(self, files=None, prefix="TabCopy 0.8.0/", manifest_data=None, extras=()):
        if files is None:
            files = self.files
        p = self.root / "release package.zip"
        with zipfile.ZipFile(p, "w", zipfile.ZIP_DEFLATED) as z:
            for name, data in files.items():
                z.writestr(prefix + name, data)
            z.writestr(prefix + vr.MANIFEST, manifest(files) if manifest_data is None else manifest_data)
            for name, data in extras:
                z.writestr(name, data)
        return p

    def make_tree(self):
        path = self.root / "unpacked tree"
        path.mkdir()
        for name, data in {**self.files, vr.MANIFEST: manifest(self.files)}.items():
            file = path / name
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(data)
        return path

    def test_zip_and_tree_equivalence(self):
        self.assertEqual(vr.verified(self.make_zip()), vr.verified(self.make_tree()))

    def test_flat_zip(self):
        self.assertEqual(len(vr.verified(self.make_zip(prefix=""))), 3)

    def test_outer_sha(self):
        p = self.make_zip()
        side = self.root / "sidecar.sha256"
        side.write_text(f"{sha(p.read_bytes())}  {p.name}\n")
        self.assertEqual(vr.check_zip_sha(p, side), sha(p.read_bytes()))
        side.write_text("0" * 64)
        with self.assertRaises(vr.VerificationError):
            vr.check_zip_sha(p, side)

    def test_wrong_sidecar_name(self):
        p = self.make_zip()
        side = self.root / "sidecar.sha256"
        side.write_text(f"{sha(p.read_bytes())}  other.zip")
        with self.assertRaises(vr.VerificationError):
            vr.check_zip_sha(p, side)

    def test_corrupt_tree(self):
        path = self.make_tree()
        (path/"README.md").write_text("tampered")
        with self.assertRaisesRegex(vr.VerificationError, "SHA-256 mismatch"):
            vr.verified(path)

    def test_missing_zip_member(self):
        p = self.make_zip({"README.md": b"hello"}, manifest_data=manifest(self.files))
        with self.assertRaisesRegex(vr.VerificationError, "Missing:"):
            vr.verified(p)

    def test_extra_tree_member(self):
        path = self.make_tree()
        (path/"extra.txt").write_text("extra")
        with self.assertRaisesRegex(vr.VerificationError, "Extra:"):
            vr.verified(path)

    def test_unsafe_names(self):
        for name in ("../escape", "/abs", "C:/drive", "dir/../x", "dir\\file", "aux.txt", "dir/file."):
            with self.subTest(name=name):
                p = self.make_zip(extras=[(name, b"x")])
                with self.assertRaises(vr.VerificationError):
                    vr.verified(p)

    def test_case_collision(self):
        p = self.make_zip(extras=[("TabCopy 0.8.0/readme.md", b"x")])
        with self.assertRaisesRegex(vr.VerificationError, "colliding"):
            vr.verified(p)

    def test_parent_case_collision(self):
        p = self.make_zip(extras=[("TabCopy 0.8.0/extension/other", b"x")])
        with self.assertRaisesRegex(vr.VerificationError, "Parent"):
            vr.verified(p)

    def test_duplicate_zip(self):
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            p = self.make_zip(extras=[("TabCopy 0.8.0/README.md", b"x")])
        with self.assertRaisesRegex(vr.VerificationError, "Duplicate"):
            vr.verified(p)

    def test_outside_root(self):
        p = self.make_zip(extras=[("other/file.txt", b"x")])
        with self.assertRaisesRegex(vr.VerificationError, "outside"):
            vr.verified(p)

    def test_symlink_zip(self):
        p = self.make_zip()
        with zipfile.ZipFile(p, "a") as z:
            info = zipfile.ZipInfo("TabCopy 0.8.0/link")
            info.create_system = 3
            info.external_attr = (stat.S_IFLNK | 0o777) << 16
            z.writestr(info, "README.md")
        with self.assertRaisesRegex(vr.VerificationError, "special"):
            vr.verified(p)

    def test_symlink_tree(self):
        path = self.make_tree()
        try:
            (path/"link").symlink_to(path/"README.md")
        except (OSError, NotImplementedError):
            self.skipTest("Symlink creation not permitted")
        with self.assertRaisesRegex(vr.VerificationError, "link"):
            vr.verified(path)

    def test_duplicate_manifest(self):
        p = self.make_zip(manifest_data=manifest(self.files) * 2)
        with self.assertRaisesRegex(vr.VerificationError, "duplicate"):
            vr.verified(p)

    def test_comparison_and_protection(self):
        before = {"Extension/a.js": "a", "Documentation/old.md": "b", "Tests/core.test.js": "c"}
        after = {"Extension/a.js": "a", "Documentation/new.md": "b", "Tests/core.test.js": "changed"}
        added, removed, modified, same, moved = vr.compare(before, after)
        self.assertEqual((added, removed, modified, same),
                         (["Documentation/new.md"], ["Documentation/old.md"], ["Tests/core.test.js"], ["Extension/a.js"]))
        self.assertEqual(moved, [("Documentation/old.md", "Documentation/new.md")])
        with self.assertRaises(vr.VerificationError):
            vr.verify_inventory(vr.runtime_files(after), vr.runtime_files(before))
        after["Tests/core.test.js"] = "c"
        after["Tools/Verify-Release.py"] = "helper"
        vr.verify_inventory(vr.runtime_files(after), vr.runtime_files(before))


if __name__ == "__main__":
    unittest.main(verbosity=2)
