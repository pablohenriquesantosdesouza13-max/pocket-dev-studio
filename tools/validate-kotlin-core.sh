#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if ! command -v kotlinc >/dev/null 2>&1; then
  echo "SKIP: kotlinc não está instalado; a compilação Kotlin isolada não foi executada."
  exit 0
fi
ANDROID="$ROOT/android/Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha/app/src/main/java/com/pocketdev/studio"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
kotlinc \
  "$ROOT/tests/stubs/android/content/res/AssetManager.kt" \
  "$ROOT/tests/stubs/android/content/Context.kt" \
  "$ROOT/tests/stubs/android/content/pm/ApplicationInfo.kt" \
  "$ROOT/tests/stubs/android/util/Base64.kt" \
  "$ROOT/tests/stubs/org/json/JSONArray.kt" \
  "$ROOT/tests/stubs/org/json/JSONObject.kt" \
  "$ANDROID/CodexRuntimeBundle.kt" \
  "$ANDROID/CodexAppServer.kt" \
  "$ANDROID/CodexRuntime.kt" \
  "$ANDROID/ProjectStore.kt" \
  -d "$TMP/pds-native-core.jar"
echo "PASS: CodexRuntimeBundle, CodexAppServer, CodexRuntime e ProjectStore compilam contra stubs mínimos; isso não substitui Android SDK/Gradle."
