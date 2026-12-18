# Repository status

Last reviewed: 18/12/2026 02:55 BRT (America/Sao_Paulo)
Repository: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
Branch: `import/v3.3.5-alpha-source`
Branch head before this documentation checkpoint: `cf8a78114eeed84a0ba5cd6870bc7e630a5143eb`
Verified tree: `185809643e5c2438a153d3f3d06e07dde52ef3d3` (104 entries; recursive response not truncated)
PR #2: open, Draft, base `main`, not merged.

## Integrated Android result

Integrated run #19 [completed successfully](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490):
- Run ID: `50213862490`
- Source SHA: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
- Job `build-codex-and-apk`, ID `154864796869`: `success`
- All primary steps 1–18 and post-job cleanup steps passed.
- Codex 0.177.4 + Code Mode Host ARM64 compiled with the pinned Termux builder.
- Package extraction, Android runtime bundle preparation and explicit ELF audit passed.
- JDK 17, Android SDK 36, Gradle 9.6, wrapper integrity, APK build, lint, apksigner verification, provenance and artifact uploads passed.

## Final artifacts

- Integrated artifact [ID 17197393978](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490/artifacts/17197393978), name `Pocket-Dev-Studio-Codex-Android-ARM64-19`, 274,709,569 bytes.
- Artifact ZIP digest: `sha256:5c4909604962ed4f8a49c661777865730fe1890d69fc1aed29d7890b898ffded`.
- Expiration: 2027-01-17 02:31:46 BRT.
- APK inside: `app-debug.apk`, 185,568,640 bytes; SHA-256 `d2e95b9751e275cb9022a9f2b6ca2cc8c9b15f1292d09e3f02aee9256ca37d4c`.
- `apksigner verify` passed with APK Signature Scheme v2 and one signer.
- Audit artifact [ID 17197537913](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490/artifacts/17197537913), 266,597,807 bytes; digest `sha256:028dbe4f9af3cef1cc066e54774acd6485923f312fed552570ced45787fae9b0`; expires 2027-01-17 02:29:30 BRT.

## Static audit and APK inspection

The explicit audit report returned `RESULT: PASS`:
- Codex and Code Mode Host are ELF64/AArch64/ET_DYN PIE with `/system/bin/linker64`.
- Private `libcrypto.so` and `libssl.so` are ELF64/AArch64 shared libraries with matching SONAME and SHA-256.
- All `DT_NEEDED` dependencies resolve to packaged private libraries or Android system libraries.
- The final APK ZIP was downloaded and tested with no archive errors.
- APK includes `libpds_codex.so`, `libpds_codex_code_mode_host.so`, `libcrypto.so`, `libssl.so`, runtime manifest and PWA assets.
- SHA-256 of all four extracted native libraries matches the runtime manifest; APK hash matches its checksum file.
- Android source validates native files in `applicationInfo.nativeLibraryDir`, launches Codex from that location, and supplies the verified Code Mode Host path override.

## Source parity

The build used SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`. The branch head before this checkpoint was seven commits ahead. GitHub compare showed only `.github/workflows/android-companion.yml` and the three status documents changed after the build SHA; Android/runtime source was unchanged. The artifact matches the current Android/runtime source.

## Remaining gate

Static build and artifact inspection are complete. Physical execution is not verified.
- User must download the integrated artifact, extract `app-debug.apk`, install it on the Motorola G34, open the app, verify Codex and Code Mode Host availability, complete official Codex device-code login, and test a basic read/conversation and an explicitly approved file change.
- Do not claim device validation until the user reports results.
- If a failure occurs, capture exact error/log and make only evidence-based changes.

The Companion #79 artifact is a separate Companion/PWA-only build and is not the final integrated deliverable.

## Safety and release boundaries

PR #2 remains Draft. No merge to `main`, release, secrets, private signing keystore, or deployment. The debug-signed APK is for controlled device testing only.

## Automation

The hourly automation was disabled after the integrated APK reached the requested approval gate. Wait for user device-test feedback before any further build or release work.
