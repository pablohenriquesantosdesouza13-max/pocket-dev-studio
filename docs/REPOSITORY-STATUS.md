# Repository status

Last reviewed: 2026-12-15

## Repository contents

- This GitHub repository is private.
- The main branch contains initial project documentation and release rules.
- The branch release/v3.3.0-alpha-source contains additional alpha architecture/acceptance documentation.
- The v3.3.0-alpha PWA and Android Companion source ZIPs were prepared in the working session, but were not imported into GitHub. Do not assume this repository contains the application source code yet.

## Local source validation

- The PWA JavaScript syntax and static release validator passed.
- 17 static contract tests passed.
- Four Kotlin classes compiled together against local Android/AndroidX/JSON stubs.
- Both source ZIPs passed archive integrity validation.

The Kotlin stubs are not the Android SDK. No full Android Gradle build was performed.

## Android release blockers

1. The Codex ARM64 runtime is not bundled.
2. A compatible, licensed runtime origin, checksum, ABI and Android API compatibility still need to be established.
3. A full Gradle build and APK install have not been run.
4. Device-code login, App Server startup and real tool calls have not been tested with a real ChatGPT account on an ARM64 Android device.

## Acceptance gate

Do not label the Android app operational until CI confirms a full Android build and a physical device test confirms runtime startup, official device-code login, chat, tool approval/decline, project sync and preview.
