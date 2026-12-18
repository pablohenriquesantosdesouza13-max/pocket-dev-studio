# Repository status

Last reviewed: 17/12/2026 23:58 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Head before second restoration: `da548cd896912c9c884fcb48daf7ab301bfd436a`
Implementation tree source: `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`

## Branch integrity

The branch was temporarily reduced to four Git tree entries because three documentation-only commits were created without `base_tree_sha`. The first restoration (`dbe6d328ec2543e9879e50dfd2d700e898f763c8`) restored the complete tree from `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.

The source-archive workflow #50 then ran because the ZIP file was reintroduced in that restoration diff. It validated the archive and committed `da548cd896912c9c884fcb48daf7ab301bfd436a`, but re-imported the original ZIP and replaced 13 custom Android/CI files. A tree comparison identified the exact changed paths. This second restoration reapplies the intact implementation tree from `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`. The ZIP is already present and remains unchanged in this correction, so the archive-import path should not be triggered again.

**Mandatory Git safety:** always create trees with the current head's `base_tree_sha`; never create a new tree from scratch for a documentation update. Verify the branch ref and tree paths after each write.

## Android Companion

- Companion #73 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50197978803) on `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`: JDK 17, SDK 36, Gradle 9.6, contracts, build, lint, `apksigner verify`, upload.
- Artifact `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`: 2,571,693 bytes; SHA-256 `333645e6e14505dc20817c2fa4869b6bd78eabea225f6d25b65b4eca3ecb6e8b`. It contains Companion/PWA only, no Codex runtime.
- Companion #74 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769) was in progress on `dbe6d328ec2543e9879e50dfd2d700e898f763c8`; SDK passed and Gradle 9.6 setup was active.
- Companion #75 (`50213388199`) ended `action_required`; not a build pass or failure.

## Codex Android ARM64 runtime

- Termux builder pinned to `7cee0fbc1a64329584f4c22af6c399b66c1a2897`; Codex `0.177.4`.
- Run #16 produced `codex_0.177.4-1_aarch64.deb`, containing non-empty `codex` and `codex-code-mode-host`.
- Static validation passed: ELF64/AArch64/ET_DYN-PIE, `/system/bin/linker64`, SONAME, complete `DT_NEEDED` closure and SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` fixes SDK ownership and adds `tools/audit_android_runtime.py`, explicit audit and early snapshot upload.
- Integrated #17 (`50196767940`) was cancelled during step 6 when #18 entered the concurrency group; no artifacts.
- Integrated #18 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351690), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`, was in progress at step 3 before this second restoration. It may be cancelled by the new run triggered by restored source changes; inspect current status rather than assuming.

## Source import

- Import run #50 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685) archive checksum, ZIP integrity, path safety and source tests. Its push-time re-import restored baseline source and overwrote 13 custom Android/CI files; this second restoration reapplies them. Do not modify the archive unless the user explicitly changes the source ZIP.

## Next gates

1. Verify the complete branch tree and all restored Android/CI files.
2. Check the latest integrated and Companion workflows after this restoration.
3. Confirm early runtime artifact, explicit ELF audit, Gradle build/lint, debug signature, integrated APK contents (Codex + Code Mode Host + PWA) and checksums.
4. Request Motorola G34 installation and physical validation only after the integrated APK passes.
5. Keep PR #2 Draft. No merge to `main`, release, secrets, signing keystore or deployment without later explicit authorization.
