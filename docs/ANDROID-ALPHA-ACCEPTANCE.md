# Android alpha build and acceptance criteria

This workflow compiles the Android source into a debug APK for build validation only.

It does **not** make the app install-ready:
- The Codex ARM64 runtime is not bundled.
- The debug APK cannot start the local Codex App Server without that runtime.
- Login has not yet been validated with a real ChatGPT account on an ARM64 Android device.

Required acceptance tests before calling the product operational:
1. Runtime packaging: license, origin, checksum, ABI and Android API compatibility verified.
2. Clean Gradle build and APK install on Android 10+ ARM64.
3. Runtime startup and App Server initialize over stdio.
4. Device-code login and account/read on a real account.
5. New/resumed conversation and dynamic tool calls.
6. Approve and decline write proposals; stale-change protection.
7. Project import, sync, editor persistence and preview.
8. Confirm no secrets or tokens are written to the repository, PWA storage or exported ZIPs.

The build workflow compiles source only. It is not a release workflow and must not publish or label the APK as ready for end users.
