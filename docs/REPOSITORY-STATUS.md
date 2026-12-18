# Repository status

Last reviewed: 18/12/2026 00:55 BRT (America/Sao_Paulo)
Repository: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
Branch: `import/v3.3.5-alpha-source`
Head before this documentation checkpoint: `b300bd883295f2f17909c45effdcaa1bc09f4225`
Verified tree: `afd5546214791191db7e6febdb29533faa9caff1` (104 entries; not truncated)
PR #2: open, Draft, base `main`

## Branch integrity

The current branch tree contains 104 entries and includes Android source, PWA, workflows and tools, including `tools/audit_android_runtime.py`. Commit `b300bd883295f2f17909c45effdcaa1bc09f4225` changed only the three status documents. The Companion workflow trigger adjustment is in `3fb903d5897ac5cee6b52069580599fc16b597c4`.

For documentation commits, always build on the current `base_tree_sha`, create one commit, and update the ref with `expected_sha`. Never create a tree from scratch.

## Integrated Codex ARM64 build

- Integrated #19 [run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), ID `50213862490`, SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`: `in_progress`.
- Job `build-codex-and-apk`, ID `154864796869`; steps 1–5 passed, step 6 (official Termux Codex + Code Mode Host build) remains `in_progress`; steps 7–18 pending.
- No artifacts yet. GitHub last reported run update at 03:01:26 UTC. Log download at 03:55:27 UTC returned 404 `BlobNotFound`, which is unavailable active log data, not a build failure.
- **No change; run #19 remains at step 6.** Workflow timeout is 360 minutes. Do not start a duplicate build while #19 is active.
- Integrated #18 (`50213351690`) and #17 (`50196767940`) were cancelled at step 6; no artifacts.

## Android Companion CI

- Companion #79 [passed](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), ID `50214150087`, SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`.
- JDK 17, Android SDK 36, Gradle 9.6, web/native contracts, Gradle wrapper, debug build, lint, apksigner verification and artifact upload all passed.
- Artifact: `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`, ID `17189328442`, 2,571,699 bytes, SHA-256 `43749f4fd838163a12fb10a2d108cc0e116f7ff2cd0bb5e2803b76f0dc131b7a`; expires 2027-01-01 03:05:45 UTC.
- This is Companion/PWA only; it does not contain the Codex ARM64 runtime and is not the integrated deliverable.
- Companion #78 (`50214065626`), #77 (`50213985494`) and #76 (`50213870413`) were cancelled during successive PR updates. #75 (`50213388199`) ended `action_required`.

## Runtime foundation

- Codex version: `0.177.4`.
- Pinned Termux package builder: `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 produced `codex_0.177.4-1_aarch64.deb` with non-empty Codex and Code Mode Host binaries.
- Earlier static audit passed ELF64, AArch64, ET_DYN/PIE, Android linker, SONAME, `DT_NEEDED` closure and SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` fixes Android SDK ownership and adds `tools/audit_android_runtime.py`, explicit audit and early runtime artifact upload.
- The integrated #19 revalidation has not yet reached extraction/audit; no integrated APK is approved.

## Next gates

1. Wait for #19 step 6; no duplicate build.
2. Validate extracted package and generated Android bundle.
3. Run explicit ELF/linker/dependency/hash audit and inspect the early runtime snapshot.
4. Complete JDK/SDK/Gradle, wrapper, APK build, lint, debug signature and artifact inspection.
5. Confirm integrated APK includes Codex, Code Mode Host and PWA before asking for Motorola G34 testing.
6. Keep PR #2 Draft; no merge to `main`, release, secrets, keystore or deployment.
