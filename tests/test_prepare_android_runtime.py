from __future__ import annotations

import hashlib
import importlib.util
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
MODULE_PATH = ROOT / "tools" / "prepare_android_runtime.py"
SPEC = importlib.util.spec_from_file_location("prepare_android_runtime", MODULE_PATH)
assert SPEC and SPEC.loader
prepare = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(prepare)


class PrepareAndroidRuntimeTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.companion = self.root / "companion"
        (self.companion / "app").mkdir(parents=True)
        (self.companion / "app" / "build.gradle.kts").write_text("plugins {}", encoding="utf-8")
        main = self.companion / "app" / "src" / "main"
        self.assets = main / "assets" / "codex"
        self.assets.mkdir(parents=True)
        (self.assets / "README.txt").write_text("keep docs", encoding="utf-8")
        self.jni = main / "jniLibs" / "arm64-v8a"
        self.codex = self.root / "codex"
        self.helper = self.root / "helper"
        self.codex.write_bytes(b"codex-elf-fixture CODEX_CODE_MODE_HOST_PATH")
        self.helper.write_bytes(b"helper-elf-fixture")

    def tearDown(self):
        self.temp.cleanup()

    @staticmethod
    def valid_readelf(path: Path, flag: str) -> str:
        if flag == "-h":
            elf_type = "DYN (Shared object file)"
            return f"Class: ELF64\nMachine: AArch64\nType: {elf_type}\n"
        if flag == "-l":
            return "[Requesting program interpreter: /system/bin/linker64]\n"
        if flag == "-d":
            return "Shared library: [libc.so]\nShared library: [liblog.so]\n"
        raise AssertionError(flag)

    def run_builder(self, codex: Path | None = None, helper: Path | None = None, version: str = "0.177.4", libraries: list[tuple[str, Path]] | None = None, readelf=None) -> int:
        argv = [
            "prepare_android_runtime.py",
            "--codex", str(codex or self.codex),
            "--code-mode-host", str(helper or self.helper),
            "--version", version,
            "--companion-dir", str(self.companion),
        ]
        for name, path in libraries or []:
            argv.extend(["--library", f"{name}={path}"])
        with patch.object(sys, "argv", argv), patch.object(prepare, "readelf", side_effect=readelf or self.valid_readelf):
            return prepare.main()

    def test_packages_both_executables_in_apk_jni_libs_and_writes_manifest(self):
        (self.assets / "stale-runtime-file").write_text("old", encoding="utf-8")
        self.run_builder()

        codex_apk = self.jni / "libpds_codex.so"
        helper_apk = self.jni / "libpds_codex_code_mode_host.so"
        self.assertTrue(codex_apk.is_file())
        self.assertTrue(helper_apk.is_file())
        self.assertTrue(codex_apk.stat().st_mode & 0o100)
        self.assertTrue(helper_apk.stat().st_mode & 0o100)
        self.assertFalse((self.assets / "stale-runtime-file").exists())
        self.assertEqual((self.assets / "README.txt").read_text(encoding="utf-8"), "keep docs")

        manifest = json.loads((self.assets / "runtime-manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["schemaVersion"], 2)
        self.assertEqual(manifest["target"], "aarch64-linux-android")
        self.assertEqual(manifest["abi"], "arm64-v8a")
        self.assertEqual(manifest["interpreter"], "/system/bin/linker64")
        self.assertEqual(manifest["packaging"], "apk-jni-libs")
        self.assertEqual(manifest["helperPathOverrideMarker"], "CODEX_CODE_MODE_HOST_PATH")
        self.assertEqual(manifest["binaries"]["codex"]["fileName"], "libpds_codex.so")
        self.assertEqual(manifest["binaries"]["codex"]["sha256"], hashlib.sha256(b"codex-elf-fixture CODEX_CODE_MODE_HOST_PATH").hexdigest())
        self.assertEqual(manifest["binaries"]["codex-code-mode-host"]["fileName"], "libpds_codex_code_mode_host.so")
        self.assertFalse((self.assets.parent / ".codex-assets-backup").exists())
        self.assertFalse((self.jni.parent / ".codex-arm64-backup").exists())
        self.assertEqual(list((self.companion / "app" / "src" / "main").glob(".codex-apk-runtime-*")), [])

    def test_rejects_symlink_input_before_following_it(self):
        link = self.root / "codex-link"
        link.symlink_to(self.codex)
        with self.assertRaisesRegex(SystemExit, "link simbólico"):
            self.run_builder(codex=link)
        self.assertTrue((self.assets / "README.txt").is_file())
        self.assertFalse((self.assets / "runtime-manifest.json").exists())
        self.assertFalse(self.jni.exists())

    def test_rejects_same_file_for_both_executables(self):
        hardlink = self.root / "helper-hardlink"
        os.link(self.codex, hardlink)
        with self.assertRaisesRegex(SystemExit, "arquivos distintos"):
            self.run_builder(helper=hardlink)
        self.assertFalse((self.assets / "runtime-manifest.json").exists())

    def test_rejects_wrong_elf_architecture_without_replacing_existing_assets(self):
        (self.assets / "previous-runtime.marker").write_text("preserve", encoding="utf-8")

        def wrong_arch(path: Path, flag: str) -> str:
            if flag == "-h":
                return "Class: ELF64\nMachine: Advanced Micro Devices X86-64\nType: EXEC (Executable file)\n"
            return self.valid_readelf(path, flag)

        with self.assertRaisesRegex(SystemExit, "AArch64"):
            self.run_builder(readelf=wrong_arch)
        self.assertEqual((self.assets / "previous-runtime.marker").read_text(encoding="utf-8"), "preserve")
        self.assertFalse((self.assets.parent / ".codex-assets-backup").exists())

    def test_rejects_codex_binary_without_android_helper_path_patch_marker(self):
        self.codex.write_bytes(b"codex-elf-fixture unpatched-upstream-build")
        with self.assertRaisesRegex(SystemExit, "sem o marcador CODEX_CODE_MODE_HOST_PATH"):
            self.run_builder()
        self.assertFalse((self.assets / "runtime-manifest.json").exists())
        self.assertFalse(self.jni.exists())

    def test_invalid_helper_is_detected_before_old_bundle_is_moved(self):
        (self.assets / "previous-runtime.marker").write_text("preserve", encoding="utf-8")

        def bad_helper(path: Path, flag: str) -> str:
            if path == self.helper and flag == "-l":
                return "[Requesting program interpreter: /lib/ld-linux-aarch64.so.1]\n"
            return self.valid_readelf(path, flag)

        with self.assertRaisesRegex(SystemExit, "interpretador Android"):
            self.run_builder(readelf=bad_helper)
        self.assertEqual((self.assets / "previous-runtime.marker").read_text(encoding="utf-8"), "preserve")

    def test_existing_backup_blocks_replacement(self):
        backup = self.assets.parent / ".codex-assets-backup"
        backup.mkdir()
        (backup / "recovery.txt").write_text("do not delete", encoding="utf-8")
        with self.assertRaisesRegex(SystemExit, "Backup anterior encontrado"):
            self.run_builder()
        self.assertEqual((backup / "recovery.txt").read_text(encoding="utf-8"), "do not delete")
        self.assertTrue((self.assets / "README.txt").is_file())

    def test_includes_private_libraries_and_normalizes_versioned_sonames_for_android(self):
        library_files = {}
        for name in ("libc++_shared.so", "libssl.so.3", "libcrypto.so.3"):
            path = self.root / name
            path.write_bytes((name + "-fixture").encode())
            library_files[name] = path

        def readelf_with_runtime_deps(path: Path, flag: str) -> str:
            if flag == "-h":
                elf_type = "DYN (Shared object file)"
                return f"Class: ELF64\nMachine: AArch64\nType: {elf_type}\n"
            if flag == "-l":
                return "[Requesting program interpreter: /system/bin/linker64]\n"
            deps_by_name = {
                "codex": ["libc++_shared.so", "libssl.so.3", "liblog.so"],
                "helper": ["libc++_shared.so", "libcrypto.so.3"],
                "libpds_codex.so": ["libc++_shared.so", "libssl.so", "liblog.so"],
                "libpds_codex_code_mode_host.so": ["libc++_shared.so", "libcrypto.so"],
                "libc++_shared.so": ["libdl.so"],
                "libssl.so.3": ["libcrypto.so.3"],
                "libcrypto.so.3": ["libc.so"],
                "libssl.so": ["libcrypto.so"],
                "libcrypto.so": ["libc.so"],
            }
            soname = None
            if path.name in library_files:
                soname = path.name
            elif path.name in {"libc++_shared.so", "libssl.so", "libcrypto.so"} and path.parent.name == "arm64-v8a":
                soname = path.name
            lines = [f"Library soname: [{soname}]" ] if soname else []
            lines.extend(f"Shared library: [{name}]" for name in deps_by_name[path.name])
            return "\n".join(lines) + "\n"

        argv_libraries = list(library_files.items())
        argv = ["prepare_android_runtime.py", "--codex", str(self.codex), "--code-mode-host", str(self.helper), "--version", "0.177.4", "--companion-dir", str(self.companion)]
        for name, path in argv_libraries:
            argv.extend(["--library", f"{name}={path}"])
        with patch.object(sys, "argv", argv), patch.object(prepare, "readelf", side_effect=readelf_with_runtime_deps), patch.object(prepare, "run_patchelf") as patcher:
            prepare.main()

        manifest = json.loads((self.assets / "runtime-manifest.json").read_text(encoding="utf-8"))
        self.assertEqual([item["fileName"] for item in manifest["libraries"]], ["libc++_shared.so", "libcrypto.so", "libssl.so"])
        self.assertEqual(manifest["neededLibraries"], ["libc++_shared.so", "libc.so", "libcrypto.so", "libdl.so", "liblog.so", "libssl.so"])
        self.assertEqual(manifest["renamedLibraries"], [
            {"originalSoname": "libcrypto.so.3", "apkFileName": "libcrypto.so"},
            {"originalSoname": "libssl.so.3", "apkFileName": "libssl.so"},
        ])
        self.assertGreaterEqual(patcher.call_count, 2)
        for name, path in library_files.items():
            target_name = prepare.apk_name_for_library(name)
            self.assertEqual(hashlib.sha256((self.jni / target_name).read_bytes()).hexdigest(), hashlib.sha256(path.read_bytes()).hexdigest())

    def test_unresolved_non_system_dependency_blocks_bundle_creation(self):
        (self.assets / "previous-runtime.marker").write_text("preserve", encoding="utf-8")

        def unresolved(path: Path, flag: str) -> str:
            if flag == "-d":
                return "Shared library: [libunknown-private.so]\n"
            return self.valid_readelf(path, flag)

        with self.assertRaisesRegex(SystemExit, "Dependências dinâmicas sem resolução"):
            self.run_builder(readelf=unresolved)
        self.assertTrue((self.assets / "previous-runtime.marker").is_file())

    def test_private_library_requires_matching_soname(self):
        library = self.root / "libssl.so.3"
        library.write_bytes(b"library fixture")

        def bad_soname(path: Path, flag: str) -> str:
            if path == library and flag == "-h":
                return "Class: ELF64\nMachine: AArch64\nType: DYN (Shared object file)\n"
            if path == library and flag == "-d":
                return "Library soname: [libssl.so.4]\n"
            return self.valid_readelf(path, flag)

        argv = ["prepare_android_runtime.py", "--codex", str(self.codex), "--code-mode-host", str(self.helper), "--version", "0.177.4", "--companion-dir", str(self.companion), "--library", f"libssl.so.3={library}"]
        with patch.object(sys, "argv", argv), patch.object(prepare, "readelf", side_effect=bad_soname):
            with self.assertRaisesRegex(SystemExit, "SONAME de libssl.so.3 diverge"):
                prepare.main()
        self.assertFalse((self.assets / "runtime-manifest.json").exists())

    def test_private_library_symlink_is_rejected(self):
        target = self.root / "libc++_shared.so"
        target.write_bytes(b"library fixture")
        link = self.root / "libc++_shared-link.so"
        link.symlink_to(target)
        with self.assertRaisesRegex(SystemExit, "link simbólico"):
            self.run_builder(libraries=[("libc++_shared-link.so", link)])
        self.assertFalse((self.assets / "runtime-manifest.json").exists())

    def test_versioned_library_requires_patchelf(self):
        library = self.root / "libssl.so.3"
        library.write_bytes(b"library fixture")

        def with_ssl(path: Path, flag: str) -> str:
            if flag == "-h" and path == library:
                return "Class: ELF64\nMachine: AArch64\nType: DYN (Shared object file)\n"
            if flag == "-d" and path == library:
                return "Library soname: [libssl.so.3]\n"
            if flag == "-d":
                return "Shared library: [libssl.so.3]\n"
            return self.valid_readelf(path, flag)

        with patch.object(prepare, "run_patchelf", side_effect=SystemExit("patchelf required")):
            with self.assertRaisesRegex(SystemExit, "patchelf required"):
                self.run_builder(libraries=[("libssl.so.3", library)], readelf=with_ssl)
        self.assertFalse((self.assets / "runtime-manifest.json").exists())

    def test_rejects_non_pie_android_executables(self):
        def non_pie(path: Path, flag: str) -> str:
            if flag == "-h":
                return "Class: ELF64\nMachine: AArch64\nType: EXEC (Executable file)\n"
            return self.valid_readelf(path, flag)

        with self.assertRaisesRegex(SystemExit, "precisa ser ELF do tipo DYN"):
            self.run_builder(readelf=non_pie)
        self.assertFalse((self.assets / "runtime-manifest.json").exists())

    def test_invalid_version_is_rejected_before_reading_binaries(self):
        with self.assertRaisesRegex(SystemExit, "Formato de versão inválido"):
            self.run_builder(version="../../latest")
        self.assertTrue((self.assets / "README.txt").is_file())


if __name__ == "__main__":
    unittest.main(verbosity=2)
