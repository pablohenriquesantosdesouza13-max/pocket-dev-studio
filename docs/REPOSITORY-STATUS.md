# Repository status

Last reviewed: 18/12/2026 00:04 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Implementation restoration: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
Companion workflow trigger adjustment: `3fb903d5897ac5cee6b52069580599fc16b597c4`
Documentation checkpoint parent: `680eb8303c1abaf5143f750518272e28dd94380a`

## Branch integrity

Prior documentation commits (`44084efe`, `49feb8ab`, `3e86c7b`) created trees without `base_tree_sha`, reducing the branch to four entries. Source-import run #50 re-imported the original ZIP and replaced 13 customized Android/CI files. Commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10` restored the intact implementation tree from `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.

Verified: 104 tree entries / 67 blobs; Android source, PWA, workflows and tools are present, including `tools/audit_android_runtime.py`. The source ZIP was not changed in the second restoration.

**Git safety:** always specify the current head tree as `base_tree_sha`; never create a tree from scratch for documentation-only updates. Verify ref and tree after each write.

## Companion workflow scheduling

Commit `3fb903d5897ac5cee6b52069580599fc16b597c4` makes Companion CI run on relevant code pushes to `main` and `import/**`, and on PR `opened/reopened` only. Documentation-only PR updates should no longer trigger or cancel builds.
- Companion #79 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087) is `in_progress`: JDK 17, SDK 36, Gradle 9.6, contracts and wrapper passed; build/lint active; no artifact.
- Companion #78 (`50214065626`), #77 (`50213985494`) and #76 (`50213870413`) were cancelled during build/lint after successive PR updates.
- Companion #74 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769): build, lint, `apksigner verify` and upload passed. Artifact Companion/PWA: 2,571,695 bytes; SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. No Codex runtime.
- Companion #75 (`50213388199`) ended `action_required`; not a build pass or failure.

## Codex Android ARM64 runtime

- Termux builder pinned to `7cee0fbc1a64329584f4c22af6c399b66c1a2897`; Codex `0.177.4`.
- Run #16 produced `codex_0.177.4-1_aarch64.deb` with non-empty `codex` and `codex-code-mode-host`.
- Static validation passed: ELF64/AArch64/ET_DYN-PIE, `/system/bin/linker64`, SONAME, complete `DT_NEEDED` closure and SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` fixes SDK ownership and adds explicit ELF audit plus early runtime snapshot upload.
- Integrated #17 (`50196767940`) and #18 (`50213351690`) were cancelled at step 6; no artifacts.
- Integrated #19 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`, is `in_progress`: steps 1–5 passed; step 6 is building Codex/Code Mode Host. No artifacts; log retrieval returned 404 `BlobNotFound`.

## Source import

- Import #50 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685) archive checksum, ZIP integrity, path safety and source tests. Its import reverted 13 customized Android/CI files; these were restored in `c2c48c7ee6f75b365906b1b176254dc68bf11a10`. Avoid modifying the source ZIP.

## Next gates

1. Wait for integrated #19; do not start duplicate manual builds.
2. Verify ARM64 package, explicit ELF audit, early snapshot, Gradle build/lint, debug signature, integrated APK contents (Codex + Code Mode Host + PWA) and checksums.
3. Request Motorola G34 installation and physical validation only after the integrated APK passes.
4. Keep PR #2 Draft. No merge to `main`, release, secrets, signing keystore or deployment.
