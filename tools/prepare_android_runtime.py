#!/usr/bin/env python3
"""Prepare an audited Codex Android ARM64 runtime inside the APK JNI library area.

This tool does not compile Codex. It accepts executables and the exact private
shared libraries emitted by a reviewed Android build. It verifies ELF/ABI,
interpreter, SONAME and dependency closure, renames versioned libraries to
extractable lib*.so names (patching DT_NEEDED/DT_SONAME with patchelf), and
writes SHA-256 metadata consumed by the Companion. It never puts executable
code in writable app storage; Android 10+ blocks execve() there for modern apps.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile

TARGET = "aarch64-linux-android"
ABI = "arm64-v8a"
INTERPRETER = "/system/bin/linker64"
MAX_BINARY_BYTES = 768 * 1024 * 1024
CODEX_APK_NAME = "libpds_codex.so"
HELPER_APK_NAME = "libpds_codex_code_mode_host.so"
LIBRARY_NAME = re.compile(r"lib[A-Za-z0-9_.+-]+\.so(?:\.\d+(?:\.\d+)*)?\Z")
APK_LIBRARY_NAME = re.compile(r"lib[A-Za-z0-9_.+-]+\.so\Z")
VERSIONED_LIBRARY_NAME = re.compile(r"^(lib[A-Za-z0-9_.+-]+\.so)\.\d+(?:\.\d+)*$")
CODEX_HELPER_OVERRIDE_MARKER = b"CODEX_CODE_MODE_HOST_PATH"

# Only public Android NDK/system libraries are assumed to exist on the target.
ANDROID_SYSTEM_LIBRARIES = {
    "libaaudio.so", "libamidi.so", "libandroid.so", "libbinder_ndk.so",
    "libcamera2ndk.so", "libc.so", "libdl.so", "libEGL.so",
    "libGLESv1_CM.so", "libGLESv2.so", "libjnigraphics.so", "liblog.so",
    "libm.so", "libmediandk.so", "libnativewindow.so", "libneuralnetworks.so",
    "libOpenSLES.so", "libsync.so", "libvulkan.so", "libz.so",
}


def fail(message: str) -> "NoReturn":
    raise SystemExit(f"ERRO: {message}")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def contains_bytes(path: Path, needle: bytes) -> bool:
    """Search large binaries in bounded memory, including cross-block matches."""
    if not needle:
        return True
    overlap = b""
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            combined = overlap + block
            if needle in combined:
                return True
            overlap = combined[-(len(needle) - 1):] if len(needle) > 1 else b""
    return False


def require_regular_non_symlink(path: Path, label: str) -> Path:
    try:
        metadata = path.lstat()
    except FileNotFoundError:
        fail(f"{label} não encontrado: {path}")
    if stat.S_ISLNK(metadata.st_mode):
        fail(f"{label} não pode ser link simbólico: {path}")
    if not stat.S_ISREG(metadata.st_mode):
        fail(f"{label} precisa ser um arquivo regular: {path}")
    absolute = path.absolute()
    size = absolute.stat().st_size
    if size <= 0 or size > MAX_BINARY_BYTES:
        fail(f"Tamanho inválido para {path.name}: {size} bytes")
    return absolute


def readelf(path: Path, flag: str) -> str:
    tool = shutil.which("readelf")
    if not tool:
        fail("readelf não encontrado. Instale binutils para auditar os ELF.")
    result = subprocess.run([tool, flag, str(path)], text=True, capture_output=True)
    if result.returncode:
        fail(f"readelf {flag} falhou para {path.name}: {result.stderr.strip()}")
    return result.stdout


def _verify_elf_header(path: Path, expected_type: str | None = None) -> str:
    header = readelf(path, "-h")
    if not re.search(r"Class:\s+ELF64\b", header):
        fail(f"{path.name} não é ELF64.")
    if not re.search(r"Machine:\s+AArch64\b", header):
        fail(f"{path.name} não foi compilado para AArch64.")
    type_match = re.search(r"Type:\s+([A-Z]+)\b", header)
    elf_type = type_match.group(1) if type_match else ""
    if expected_type and elf_type != expected_type:
        fail(f"{path.name} precisa ser ELF do tipo {expected_type}; recebido: {elf_type or 'desconhecido'}.")
    return elf_type


def _dynamic_info(path: Path) -> tuple[list[str], str | None]:
    dynamic = readelf(path, "-d")
    needed = sorted(set(re.findall(r"Shared library: \[([^]]+)\]", dynamic)))
    soname_match = re.search(r"Library soname: \[([^]]+)\]", dynamic)
    return needed, soname_match.group(1) if soname_match else None


def inspect_android_executable(path: Path) -> list[str]:
    path = require_regular_non_symlink(path, "Executável Android")
    # Android API 21+ requires position-independent executables; Android ARM64
    # Rust binaries should be PIE (ET_DYN), not legacy ET_EXEC.
    _verify_elf_header(path, expected_type="DYN")
    program_headers = readelf(path, "-l")
    interpreter_match = re.search(r"Requesting program interpreter:\s*([^\]]+)", program_headers)
    if not interpreter_match or interpreter_match.group(1).strip() != INTERPRETER:
        fail(f"{path.name} não declara o interpretador Android {INTERPRETER}.")
    needed, _ = _dynamic_info(path)
    return needed


def inspect_android_shared_library(path: Path, declared_name: str) -> list[str]:
    path = require_regular_non_symlink(path, f"Biblioteca {declared_name}")
    if not LIBRARY_NAME.fullmatch(declared_name):
        fail(f"Nome de biblioteca inválido: {declared_name}")
    if path.name != declared_name:
        fail(f"O arquivo {path.name} não corresponde ao nome declarado {declared_name}.")
    _verify_elf_header(path, expected_type="DYN")
    needed, soname = _dynamic_info(path)
    if soname and soname != declared_name:
        fail(f"SONAME de {declared_name} diverge: o ELF declara {soname}.")
    if not soname:
        fail(f"{declared_name} não declara DT_SONAME; não será empacotada sem identidade estável.")
    return needed


def apk_name_for_library(soname: str) -> str:
    """Return a PackageManager-extractable lib*.so name for a SONAME."""
    if APK_LIBRARY_NAME.fullmatch(soname):
        return soname
    match = VERSIONED_LIBRARY_NAME.fullmatch(soname)
    if match:
        return match.group(1)
    fail(
        f"SONAME {soname} não pode ser extraído pelo Android como lib*.so. "
        "Use um SONAME libNAME.so ou uma versão libNAME.so.N para normalizar com patchelf."
    )


def run_patchelf(arguments: list[str], path: Path) -> None:
    tool = shutil.which("patchelf")
    if not tool:
        fail("patchelf é obrigatório para renomear SONAME/DT_NEEDED versionados. Instale patchelf e repita.")
    result = subprocess.run([tool, *arguments, str(path)], text=True, capture_output=True)
    if result.returncode:
        fail(f"patchelf falhou em {path.name}: {result.stderr.strip() or result.stdout.strip()}")


def parse_library_argument(value: str) -> tuple[str, Path]:
    if "=" not in value:
        fail("Use --library NOME_DO_ARQUIVO.so=/caminho/da/biblioteca.so.")
    name, raw_path = value.split("=", 1)
    if not LIBRARY_NAME.fullmatch(name) or not raw_path.strip():
        fail(f"Argumento --library inválido: {value}")
    return name, Path(raw_path)


def _replace_dependencies(path: Path, renames: dict[str, str]) -> None:
    needed, _soname = _dynamic_info(path)
    needed_set = set(needed)
    for old_name, new_name in sorted(renames.items()):
        if old_name != new_name and old_name in needed_set:
            run_patchelf(["--replace-needed", old_name, new_name], path)


def remove_path(path: Path) -> None:
    if path.is_symlink() or path.is_file():
        path.unlink(missing_ok=True)
    elif path.is_dir():
        shutil.rmtree(path)


def activate_pair(
    staged_assets: Path,
    assets_dir: Path,
    staged_jni: Path,
    jni_dir: Path,
) -> None:
    """Replace assets + ABI directory as one rollback-capable operation."""
    assets_backup = assets_dir.parent / ".codex-assets-backup"
    jni_backup = jni_dir.parent / ".codex-arm64-backup"
    for backup in (assets_backup, jni_backup):
        if backup.exists() or backup.is_symlink():
            fail(f"Backup anterior encontrado em {backup.name}. Inspecione ou restaure-o antes de substituir o bundle.")

    moved: list[tuple[Path, Path]] = []
    activated: list[Path] = []
    try:
        for destination, backup in ((assets_dir, assets_backup), (jni_dir, jni_backup)):
            if destination.exists() or destination.is_symlink():
                destination.rename(backup)
                moved.append((backup, destination))
        staged_assets.rename(assets_dir)
        activated.append(assets_dir)
        staged_jni.rename(jni_dir)
        activated.append(jni_dir)
    except Exception:
        for destination in reversed(activated):
            remove_path(destination)
        for backup, destination in reversed(moved):
            if backup.exists() or backup.is_symlink():
                backup.rename(destination)
        raise

    # Delete backups only after both new directories are active.
    for backup, _destination in moved:
        remove_path(backup)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--codex", required=True, type=Path, help="Executável Codex Android ARM64")
    parser.add_argument("--code-mode-host", required=True, type=Path, help="Helper correspondente ao mesmo build Codex")
    parser.add_argument("--library", action="append", default=[], metavar="NAME=PATH", help="Biblioteca dinâmica não fornecida pelo Android; pode repetir")
    parser.add_argument("--version", required=True, help="Versão exata do Codex (ex.: 0.177.4)")
    parser.add_argument(
        "--companion-dir",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "android" / "Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha",
        help="Raiz do projeto Android Companion",
    )
    args = parser.parse_args()

    if not re.fullmatch(r"[A-Za-z0-9._+-]{1,64}", args.version):
        fail("Formato de versão inválido.")

    companion = args.companion_dir.resolve()
    main_dir = companion / "app" / "src" / "main"
    assets_dir = main_dir / "assets" / "codex"
    jni_dir = main_dir / "jniLibs" / ABI
    if not (companion / "app" / "build.gradle.kts").is_file():
        fail(f"Diretório Companion inválido: {companion}")
    for directory in (main_dir, assets_dir, jni_dir):
        if directory.is_symlink():
            fail(f"O diretório de destino não pode ser link simbólico: {directory}")
        if directory.exists() and not directory.is_dir():
            fail(f"O destino existe, mas não é uma pasta: {directory}")

    codex_path = require_regular_non_symlink(args.codex, "Executável codex")
    helper_path = require_regular_non_symlink(args.code_mode_host, "Executável codex-code-mode-host")
    try:
        if os.path.samefile(codex_path, helper_path):
            fail("codex e codex-code-mode-host precisam ser arquivos distintos.")
    except OSError as error:
        fail(f"Não foi possível comparar os executáveis: {error}")

    library_inputs: dict[str, Path] = {}
    for item in args.library:
        name, raw_path = parse_library_argument(item)
        if name in {"codex", "codex-code-mode-host", "runtime-manifest.json"} or name in library_inputs:
            fail(f"Nome de biblioteca duplicado ou reservado: {name}")
        library_inputs[name] = require_regular_non_symlink(raw_path, f"Biblioteca {name}")

    # Validate all original inputs and resolve dependencies before creating staging dirs.
    codex_deps = inspect_android_executable(codex_path)
    helper_deps = inspect_android_executable(helper_path)
    if not contains_bytes(codex_path, CODEX_HELPER_OVERRIDE_MARKER):
        fail(
            "Executável codex sem o marcador CODEX_CODE_MODE_HOST_PATH. "
            "Aplique o patch Android ao checkout upstream e recompile antes de empacotar."
        )
    library_deps: dict[str, list[str]] = {}
    for name, path in sorted(library_inputs.items()):
        library_deps[name] = inspect_android_shared_library(path, name)

    all_original_deps = set(codex_deps + helper_deps)
    for dependencies in library_deps.values():
        all_original_deps.update(dependencies)
    unresolved_original = sorted(all_original_deps - set(library_inputs) - ANDROID_SYSTEM_LIBRARIES)
    if unresolved_original:
        fail(
            "Dependências dinâmicas sem resolução: " + ", ".join(unresolved_original)
            + ". Inclua cada biblioteca não fornecida pelo Android com --library NOME=CAMINHO."
        )

    library_renames: dict[str, str] = {}
    target_names: dict[str, str] = {}
    for original_name in sorted(library_inputs):
        target_name = apk_name_for_library(original_name)
        if target_name in {CODEX_APK_NAME, HELPER_APK_NAME} or target_name in target_names:
            fail(f"Colisão de nome ao preparar biblioteca nativa {original_name} -> {target_name}.")
        target_names[target_name] = original_name
        library_renames[original_name] = target_name

    companion_main = main_dir.resolve()
    if not assets_dir.parent.exists():
        assets_dir.parent.mkdir(parents=True, exist_ok=True)
    jni_dir.parent.mkdir(parents=True, exist_ok=True)
    staging_root = Path(tempfile.mkdtemp(prefix=".codex-apk-runtime-", dir=str(companion_main)))
    staged_assets = staging_root / "assets" / "codex"
    staged_jni = staging_root / "jniLibs" / ABI
    staged_assets.mkdir(parents=True)
    staged_jni.mkdir(parents=True)

    try:
        readme = assets_dir / "README.txt"
        if readme.is_file() and not readme.is_symlink():
            shutil.copy2(readme, staged_assets / "README.txt")

        staged_codex = staged_jni / CODEX_APK_NAME
        staged_helper = staged_jni / HELPER_APK_NAME
        shutil.copy2(codex_path, staged_codex)
        shutil.copy2(helper_path, staged_helper)
        os.chmod(staged_codex, 0o700)
        os.chmod(staged_helper, 0o700)

        staged_libraries: dict[str, Path] = {}
        library_records = []
        for original_name, source in sorted(library_inputs.items()):
            target_name = library_renames[original_name]
            target = staged_jni / target_name
            shutil.copy2(source, target)
            os.chmod(target, 0o700)
            staged_libraries[original_name] = target

        # Rename versioned SONAMEs to names that Android PackageManager extracts
        # on API 29-35, and update every DT_NEEDED reference in the bundle.
        for original_name, target_name in sorted(library_renames.items()):
            target = staged_libraries[original_name]
            if original_name != target_name:
                run_patchelf(["--set-soname", target_name], target)
        all_staged_elfs = [staged_codex, staged_helper, *staged_libraries.values()]
        for elf in all_staged_elfs:
            _replace_dependencies(elf, library_renames)

        # Re-read the patched artifacts. The manifest describes final APK bytes,
        # not the pre-patch artifacts supplied by the builder.
        codex_final_deps, _ = _dynamic_info(staged_codex)
        helper_final_deps, _ = _dynamic_info(staged_helper)
        final_library_deps: dict[str, list[str]] = {}
        for original_name, staged_library in sorted(staged_libraries.items()):
            final_deps, final_soname = _dynamic_info(staged_library)
            expected_soname = library_renames[original_name]
            if final_soname != expected_soname:
                fail(f"SONAME final de {staged_library.name} incorreto: {final_soname or 'ausente'}; esperado {expected_soname}.")
            final_library_deps[expected_soname] = final_deps
            library_records.append({
                "fileName": expected_soname,
                "originalSoname": original_name,
                "sha256": sha256(staged_library),
            })

        final_dependencies = set(codex_final_deps + helper_final_deps)
        for dependencies in final_library_deps.values():
            final_dependencies.update(dependencies)
        packaged_names = {CODEX_APK_NAME, HELPER_APK_NAME, *library_renames.values()}
        unresolved_final = sorted(final_dependencies - packaged_names - ANDROID_SYSTEM_LIBRARIES)
        if unresolved_final:
            fail("Dependências sem resolução após normalização do APK: " + ", ".join(unresolved_final))

        manifest = {
            "schemaVersion": 2,
            "version": args.version,
            "target": TARGET,
            "abi": ABI,
            "interpreter": INTERPRETER,
            "packaging": "apk-jni-libs",
            "helperPathOverrideMarker": CODEX_HELPER_OVERRIDE_MARKER.decode("ascii"),
            "binaries": {
                "codex": {"fileName": CODEX_APK_NAME, "sha256": sha256(staged_codex)},
                "codex-code-mode-host": {"fileName": HELPER_APK_NAME, "sha256": sha256(staged_helper)},
            },
            "libraries": library_records,
            "neededLibraries": sorted(final_dependencies),
            "androidSystemLibraries": sorted(final_dependencies & ANDROID_SYSTEM_LIBRARIES),
            "renamedLibraries": [
                {"originalSoname": old, "apkFileName": new}
                for old, new in sorted(library_renames.items()) if old != new
            ],
        }
        (staged_assets / "runtime-manifest.json").write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        (staged_assets / "DEPENDENCIES-TO-REVIEW.txt").write_text(
            "Final DT_NEEDED dependencies for the APK bundle:\n"
            + ("\n".join(sorted(final_dependencies)) if final_dependencies else "(none reported)")
            + "\n\nPrivate libraries included in app/src/main/jniLibs/arm64-v8a:\n"
            + ("\n".join(sorted(library_renames.values())) if library_renames else "(none supplied)")
            + "\n\nRenamed versioned SONAMEs:\n"
            + ("\n".join(f"{old} -> {new}" for old, new in sorted(library_renames.items()) if old != new) or "(none)")
            + "\n\nThis is a static ELF/dependency check, not proof that Android executes or loads the files on a device.\n",
            encoding="utf-8",
        )

        activate_pair(staged_assets, assets_dir, staged_jni, jni_dir)
    finally:
        if staging_root.exists():
            shutil.rmtree(staging_root, ignore_errors=True)

    print(f"PASS: runtime Android {args.version} preparado em {jni_dir}")
    print("IMPORTANTE: compile/instale o APK e valide o linker, helper, sandbox e login em Android real.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
