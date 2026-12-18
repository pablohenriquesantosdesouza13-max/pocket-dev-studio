# Repository status

Last reviewed: 18/12/2026 00:01 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Implementation restoration commit: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`

## Branch integrity

Three prior documentation commits (`44084efe`, `49feb8ab`, `3e86c7b`) created trees without `base_tree_sha`, reducing the branch to four entries. A first restoration was followed by source-import run #50, which re-imported the original ZIP and replaced 13 customized Android/CI files. The second restoration commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reapplied the complete implementation tree from `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.

Verified tree after restoration: 104 entries / 67 blobs. Android source, PWA, workflows and tools are present, including `tools/audit_android_runtime.py`, `.github/workflows/codex-android-arm64.yml` and `CodexRuntime.kt`.

**Git safety:** every future tree write must specify the current head's `base_tree_sha`. Verify ref and tree paths after each write. Do not modify the source ZIP; its import workflow overwrites customized Android files.

## Android Companion

- Companion #74 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769) on `dbe6d328ec2543e9879e50dfd2d700e898f763c8`: JDK 17, SDK 36, Gradle 9.6, contracts, wrapper, build, lint, `apksigner verify` and upload.
- Artifact `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`: 2,571,695 bytes; SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. Companion/PWA only, no Codex.
- Companion #75 (`50213388199`) ended `action_required`; not a build pass or failure.
- Companion #73 also passed on the prior intact tree; its artifact is superseded by #74.

## Codex Android ARM64 runtime

- Termux builder pinned to `7cee0fbc1a64329584f4c22af6c399b66c1a2897`; Codex `0.177.4`.
- Run #16 produced `codex_0.177.4-1_aarch64.deb` with non-empty `codex` and `codex-code-mode-host`.
- Static validation passed: ELF64/AArch64/ET_DYN-PIE, `/system/bin/linker64`, SONAME, full `DT_NEEDED` closure and SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` fixes SDK ownership and adds explicit ELF audit and early runtime snapshot upload.
- Integrated #17 (`50196767940`) was cancelled at step 6; no artifacts.
- Integrated #18 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351690), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`, remains `in_progress`: steps 1–5 passed; step 6 is building Codex/Code Mode Host. No artifacts; log retrieval returns 404 `BlobNotFound`.
- Integrated #19 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`, is `pending` without a job. Do not start another manual run.

## Source import

- Import #50 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685) ZIP SHA-256, integrity, path safety and source tests. It re-imported the archive and reverted 13 customized Android/CI files; the second restoration reapplied them. Avoid changing the archive.

## Next gates

1. Wait for integrated #18/#19; inspect current status on every check.
2. Verify ARM64 package, explicit ELF audit, early snapshot, Gradle build/lint, debug signature, integrated APK contents (Codex + Code Mode Host + PWA) and checksums.
3. Request Motorola G34 installation and physical validation only after the integrated APK passes.
4. Keep PR #2 Draft. No merge to `main`, release, secrets, signing keystore or deployment.
