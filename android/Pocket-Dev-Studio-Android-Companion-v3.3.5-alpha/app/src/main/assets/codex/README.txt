Pocket Dev Studio Android Companion 3.3.5-alpha — Codex runtime

The runtime is intentionally absent from this source-only package until a reviewed Android ARM64 build exists.

Android 10+ (target API 29+) blocks execve() for native executables copied into writable app-private directories. Never place Codex executables in filesDir/cacheDir and never chmod them after installation. Executables and private .so dependencies must be embedded into the APK at app/src/main/jniLibs/arm64-v8a/ and extracted by Package Manager into applicationInfo.nativeLibraryDir.

Reserved executable names:
- libpds_codex.so — Android ARM64 PIE Codex executable
- libpds_codex_code_mode_host.so — matching Code Mode helper

Every packaged ELF must target AArch64 Android, use /system/bin/linker64 when an interpreter is present, and be checked for DT_NEEDED/DT_SONAME. The packageer requires unresolved private libraries to be supplied from the same reviewed build. Names must follow lib*.so for extraction on API 29–35. Versioned SONAMEs such as libssl.so.3 are normalized with patchelf and all DT_NEEDED references updated.

Before compiling Codex 0.177.4, apply:
  tools/apply_codex_android_patch.sh /path/to/codex-source

The patch adds CODEX_CODE_MODE_HOST_PATH support. The Android launcher sets this variable to the verified helper file inside nativeLibraryDir. The runtime packager rejects a codex executable that does not contain the compiled marker. The patch has only been verified with a local fixture; a real Codex build and Android device test are still required.

Prepare only a reviewed Android build:
  python3 tools/prepare_android_runtime.py \
    --codex /path/to/codex \
    --code-mode-host /path/to/codex-code-mode-host \
    --library libc++_shared.so=/path/to/libc++_shared.so \
    --library libssl.so.3=/path/to/libssl.so.3 \
    --library libcrypto.so.3=/path/to/libcrypto.so.3 \
    --version 0.177.4

Pass only libraries actually required by DT_NEEDED. The manifest is runtime-manifest.json. The packager does not compile Codex or validate execution on a device. Review DEPENDENCIES-TO-REVIEW.txt, build the APK, then verify linker, helper, sandbox and login on a physical Android device before enabling the agent.
