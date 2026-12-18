# Repository status

Last reviewed: 17/12/2026 23:55 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Previous head before restoration: `3e86c7b0c0fa18689dbdd53bac78f568fcb881f4`
Restoration source tree: `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`

## Branch integrity

A serious checkpoint error was found: commits `44084efe`, `49feb8ab` and `3e86c7b` were created from a new Git tree without `base_tree_sha`. The branch tree consequently contained only four entries (three status documents and the `docs` directory), omitting the application, Android project, workflows, scripts and assets.

This restoration uses the complete tree from `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c` (104 entries). Tree comparison confirmed the relevant implementation/workflow files match integrated-build commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`; the restoration tree also includes the continuity document. Keep all future documentation commits based on the current branch tree SHA.

## Android Companion

- Companion run [#73](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50197978803) completed successfully on commit `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.
- JDK 17, Android SDK 36, Gradle 9.6.0, contracts, Gradle wrapper integrity, debug build, lint, `apksigner verify` and artifact upload passed.
- Artifact: `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`, 2,571,693 bytes, SHA-256 `333645e6e14505dc20817c2fa4869b6bd78eabea225f6d25b65b4eca3ecb6e8b`.
- This Companion/PWA APK does not contain the Codex runtime and must not be delivered as the integrated APK.

## Codex Android ARM64 runtime

- Termux package builder pinned to `7cee0fbc1a64329584f4c22af6c399b66c1a2897`; Codex version `0.177.4`.
- Initial ARM64 build run [#16](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/49877869962) produced `codex_0.177.4-1_aarch64.deb`, with non-empty `codex` and `codex-code-mode-host` binaries.
- Static package validation passed for ELF64/AArch64/ET_DYN-PIE, Android linker `/system/bin/linker64`, SONAME, complete `DT_NEEDED` closure and SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` fixes Android SDK directory ownership and adds `tools/audit_android_runtime.py`, explicit ELF audit and early runtime snapshot upload.
- Integrated run [#17](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196767940) is still `in_progress`: steps 1–5 passed; step 6 (Termux Codex + Code Mode Host build) remains active. At 23:55 BRT it had been active for about 1h59. No artifacts were available. Job-log retrieval returned HTTP 404 `BlobNotFound`, which does not prove the build failed.
- Restoring missing source paths may trigger a new CI run; identify its actual ID and status after the push. Do not launch duplicate manual runs.

## Next gates

1. Verify all source/workflow files are restored on the branch.
2. Inspect the newly triggered workflows and current integrated run; wait for active jobs.
3. Verify the explicit ELF audit report, early snapshot, Gradle build/lint, debug signature, integrated APK contents (Codex + Code Mode Host + PWA) and checksums.
4. Ask the user to install and test only after the integrated APK is approved, on the Motorola G34.
5. Keep PR #2 Draft. No merge to `main`, release, secrets, signing keystore or deployment without explicit later authorization.
