#!/usr/bin/env python3
"""Create a reproducible static ELF audit report for the prepared Android runtime."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import stat
import subprocess
import sys

ABI = "arm64-v8a"
TARGET = "aarch64-linux-android"
INTERPRETER = "/system/bin/linker64"
EXECUTABLES = {
    "codex": "libpds_codex.so",
    "codex-code-mode-host": "libpds_codex_code_mode_host.so",
}


def fail(message: str) -> "NoReturn":
    raise SystemExit(f"ELF audit failed: {message}")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def readelf(path: Path, option: str) -> str:
    result = subprocess.run(
        ["readelf", option, str(path)],
        check=False,
        text=True,
        capture_output=True,
    )
    if result.returncode:
        fail(f"readelf {option} failed for {path.name}: {result.stderr.strip()}")
    return result.stdout


def regular_file(path: Path) -> None:
    try:
        mode = path.lstat().st_mode
    except FileNotFoundError:
        fail(f"missing file: {path}")
    if not stat.S_ISREG(mode):
        fail(f"not a regular, non-symlink file: {path}")
    if path.stat().st_size <= 0:
        fail(f"empty file: {path}")


def inspect_elf(path: Path, executable: bool, expected_soname: str | None = None) -> dict:
    regular_file(path)
    header = readelf(path, "-h")
    for label, pattern in (
        ("ELF64", r"Class:\s+ELF64\b"),
        ("AArch64", r"Machine:\s+AArch64\b"),
        ("ET_DYN/PIE", r"Type:\s+DYN\b"),
    ):
        if not re.search(pattern, header):
            fail(f"{path.name} does not satisfy {label}")
    program_headers = readelf(path, "-l") if executable else ""
    if executable:
        match = re.search(r"Requesting program interpreter:\s*([^\]]+)", program_headers)
        if not match or match.group(1).strip() != INTERPRETER:
            fail(f"{path.name} does not request Android linker {INTERPRETER}")
    dynamic = readelf(path, "-d")
    needed = sorted(set(re.findall(r"Shared library: \[([^\]]+)\]", dynamic)))
    soname_match = re.search(r"Library soname: \[([^\]]+)\]", dynamic)
    soname = soname_match.group(1) if soname_match else None
    if expected_soname is not None and soname != expected_soname:
        fail(f"{path.name}: expected SONAME {expected_soname}, got {soname!r}")
    return {
        "path": str(path),
        "sha256": sha256(path),
        "elf_class": "ELF64",
        "machine": "AArch64",
        "type": "ET_DYN",
        "interpreter": INTERPRETER if executable else None,
        "soname": soname,
        "needed": needed,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--companion-dir", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()

    companion = args.companion_dir.resolve()
    main_dir = companion / "app" / "src" / "main"
    assets_dir = main_dir / "assets" / "codex"
    jni_dir = main_dir / "jniLibs" / ABI
    manifest_path = assets_dir / "runtime-manifest.json"
    regular_file(manifest_path)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    if manifest.get("target") != TARGET or manifest.get("abi") != ABI:
        fail(f"manifest target/ABI mismatch: {manifest.get('target')!r}/{manifest.get('abi')!r}")
    if manifest.get("interpreter") != INTERPRETER:
        fail(f"manifest interpreter mismatch: {manifest.get('interpreter')!r}")

    records: dict[str, dict] = {}
    packaged_names: set[str] = set()
    lines = [
        "Pocket Dev Studio — Codex Android ARM64 ELF audit",
        f"Version: {manifest.get('version', 'unknown')}",
        f"Target: {TARGET}",
        f"Android ABI: {ABI}",
        f"PT_INTERP: {INTERPRETER}",
        "",
    ]

    binaries = manifest.get("binaries")
    if not isinstance(binaries, dict):
        fail("manifest has no binaries object")
    for key, expected_name in EXECUTABLES.items():
        entry = binaries.get(key)
        if not isinstance(entry, dict) or entry.get("fileName") != expected_name:
            fail(f"manifest entry for {key} is missing or has an unexpected filename")
        path = jni_dir / expected_name
        info = inspect_elf(path, executable=True)
        expected_hash = entry.get("sha256")
        if not expected_hash or info["sha256"] != expected_hash:
            fail(f"SHA-256 mismatch for {expected_name}")
        records[expected_name] = info
        packaged_names.add(expected_name)
        lines.extend([
            f"[PASS] {key}: ELF64 / AArch64 / ET_DYN (PIE)",
            f"       PT_INTERP: {info['interpreter']}",
            f"       SHA-256: {info['sha256']}",
            f"       DT_NEEDED: {', '.join(info['needed']) or '(none)'}",
        ])

    libraries = manifest.get("libraries")
    if not isinstance(libraries, list) or not libraries:
        fail("manifest has no private runtime libraries")
    for entry in libraries:
        if not isinstance(entry, dict):
            fail("malformed private library entry in manifest")
        name = entry.get("fileName")
        if not isinstance(name, str) or name in packaged_names:
            fail(f"invalid or duplicate private library name: {name!r}")
        info = inspect_elf(jni_dir / name, executable=False, expected_soname=name)
        if not entry.get("sha256") or info["sha256"] != entry["sha256"]:
            fail(f"SHA-256 mismatch for {name}")
        records[name] = info
        packaged_names.add(name)
        lines.extend([
            f"[PASS] private library {name}: ELF64 / AArch64 / ET_DYN",
            f"       SONAME: {info['soname']}",
            f"       SHA-256: {info['sha256']}",
            f"       DT_NEEDED: {', '.join(info['needed']) or '(none)'}",
        ])

    system_libraries = set(manifest.get("androidSystemLibraries", []))
    all_needed = sorted({dep for record in records.values() for dep in record["needed"]})
    unresolved = sorted(set(all_needed) - packaged_names - system_libraries)
    if unresolved:
        fail("unresolved DT_NEEDED dependencies: " + ", ".join(unresolved))
    manifest_needed = sorted(set(manifest.get("neededLibraries", [])))
    if manifest_needed != all_needed:
        fail("manifest neededLibraries does not match the actual DT_NEEDED entries")
    manifest_system = sorted(set(all_needed) & system_libraries)
    if sorted(manifest.get("androidSystemLibraries", [])) != manifest_system:
        fail("manifest androidSystemLibraries does not match the actual system dependencies")

    lines.extend([
        "",
        "[PASS] all DT_NEEDED entries resolve to packaged private libraries or Android system libraries",
        f"Private runtime libraries: {len(libraries)}",
        f"Resolved dependency names: {', '.join(all_needed) or '(none)'}",
        f"Android-provided dependencies: {', '.join(manifest_system) or '(none)'}",
        f"Manifest SHA-256: {sha256(manifest_path)}",
        "",
        "RESULT: PASS — ELF64, AArch64, PIE, Android linker, dependency closure and SHA-256 verified.",
        "Scope: static ELF/package audit only; runtime execution still requires Android-device testing.",
    ])

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
