# Repository status

Last reviewed: 18/12/2026 01:55 BRT (America/Sao_Paulo)
Repository: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
Branch: `import/v3.3.5-alpha-source`
Head before this documentation checkpoint: `5514ed31204237730b10b5c16ec1d9b747d46bf0`
Verified tree: `8fe7b8c07e4266620363ce6ac51d62362c70827e` (104 entries; recursive response not truncated)
PR #2: open, Draft, base `main`

## Branch integrity

The 104-entry branch tree includes Android/Gradle, PWA, both workflows, and `tools/audit_android_runtime.py`. The Android Gradle wrapper, `web/index.html`, and the integrated/Companion workflow files were confirmed present.

Integrated #19 builds SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`. The current branch head is six commits ahead; the comparison shows only `.github/workflows/android-companion.yml` and the three status documents changed after the build SHA. No Android/runtime source changes were introduced after the #19 checkout.

For documentation commits, always create the tree with the current `base_tree_sha`, create one commit, and update the branch ref with `expected_sha`. Never create a tree from scratch.

## Integrated Codex ARM64 build

- Integrated #19 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), ID `50213862490`, SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`: `in_progress`.
- Job `build-codex-and-apk`, ID `154864796869`; steps 1–5 passed, step 6 (official Termux Codex + Code Mode Host ARM64 build) remains `in_progress`; steps 7–18 pending.
- No artifacts. Run began around 00:01 BRT and has been active for about 1h54. Last GitHub `updated_at`: 03:01:26 UTC. Workflow timeout is 360 minutes.
- Job log retrieval at 01:55 BRT returned HTTP 404 `BlobNotFound`; this is unavailable log data, not proof of build failure.
- **No change; run #19 remains at step 6.** Do not start a duplicate while it is active.
- Integrated #18 (`50213351690`) and #17 (`50196767940`) were cancelled; no artifacts.

## Android Companion CI

- Companion #79 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), ID `50214150087`, SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`.
- JDK 17, Android SDK 36, Gradle 9.6, web/native contracts, Gradle wrapper, debug build, lint, apksigner verification and artifact upload all passed.
- Artifact ID `17189328442`, 2,571,699 bytes, SHA-256 `43749f4fd838163a12fb10a2d108cc0e116f7ff2cd0bb5e2803b76f0dc131b7a`; expires 2027-01-01 03:05:45 UTC.
- This is Companion/PWA only. It does not contain Codex and is not the integrated deliverable.

## Source import

- Import #50 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685), validating the ZIP and importing the source.
- The import replaced 13 custom files; they were restored in commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Runtime foundation

- Codex version: `0.177.4`.
- Pinned Termux package builder: `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 produced `codex_0.177.4-1_aarch64.deb` with non-empty Codex and Code Mode Host binaries.
- Earlier static audit passed ELF64, AArch64, ET_DYN/PIE, Android linker, SONAME, `DT_NEEDED` closure and SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` fixes SDK ownership and adds the explicit runtime audit and early snapshot upload.
- No integrated APK is approved yet.

## Next gates

1. Wait for #19 step 6; no duplicate build.
2. Validate extracted package and generated Android bundle.
3. Run explicit ELF/linker/dependency/hash audit and inspect the early runtime snapshot.
4. Complete JDK/SDK/Gradle, wrapper, APK build, lint, debug signature, provenance and final artifact inspection.
5. Confirm integrated APK includes Codex, Code Mode Host and PWA before requesting Motorola G34 testing.
6. Keep PR #2 Draft; no merge to `main`, release, secrets, keystore or deployment.
