# Repository status

Last reviewed: 2026-12-15

## Imported baseline

- The repository is private.
- The initial project README has been committed.
- The Android Companion source archive is being imported as a historical 3.2.0-alpha baseline.
- The web PWA 3.2.0 source archive is not yet stored in this repository.
- No Android APK has been built or validated in this environment.
- The Codex ARM64 runtime is absent from the source archive and must not be represented as included.

## Known Android baseline gaps

1. No Codex executable/runtime is bundled in the source archive.
2. No Android SDK or full Gradle build has been run in the current environment.
3. The Android file chooser is not implemented in the baseline MainActivity.
4. ProjectStore.sync deletes the previous mirror before the replacement is fully written; this requires transactional replacement.
5. Real ChatGPT login, App Server startup, and device-level acceptance tests remain outstanding.

## Acceptance gate

A build is not release-ready until CI verifies the source archive, Android build completes, runtime packaging is checksum-verified, and a real ARM64 device test confirms login, chat, approval/decline, project sync, and preview.
