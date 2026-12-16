#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID="$ROOT/android/Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha"
EXPECTED_GRADLE="9.6.0"

if ! command -v java >/dev/null 2>&1; then
  echo "ERRO: JDK 17 não encontrado. Instale JDK 17 e configure JAVA_HOME." >&2
  exit 1
fi
if ! command -v gradle >/dev/null 2>&1; then
  echo "ERRO: Gradle não encontrado. Instale Gradle $EXPECTED_GRADLE ou use o workflow .github/workflows/android-companion.yml." >&2
  exit 1
fi
if ! gradle --version | grep -Fq "Gradle $EXPECTED_GRADLE"; then
  echo "ERRO: este projeto exige Gradle $EXPECTED_GRADLE (AGP 9.4.0)." >&2
  exit 1
fi
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [[ -z "$SDK" || ! -d "$SDK/platforms/android-36" ]]; then
  echo "ERRO: Android SDK 36 não encontrado. Configure ANDROID_HOME/ANDROID_SDK_ROOT e instale platforms;android-36." >&2
  exit 1
fi
APKSIGNER="$SDK/build-tools/36.0.0/apksigner"
if [[ ! -x "$APKSIGNER" ]] && command -v apksigner >/dev/null 2>&1; then
  APKSIGNER="$(command -v apksigner)"
fi
if [[ ! -x "$APKSIGNER" ]]; then
  echo "ERRO: apksigner não encontrado. Instale build-tools;36.0.0." >&2
  exit 1
fi

cd "$ANDROID"
gradle --no-daemon --stacktrace :app:assembleDebug :app:lintDebug
APK="app/build/outputs/apk/debug/app-debug.apk"
test -s "$APK"
"$APKSIGNER" verify --verbose "$APK"
sha256sum "$APK" > app-debug.apk.sha256
printf '\nPASS: APK debug gerado em %s\n' "$ANDROID/$APK"
printf 'SHA-256: '
cut -d ' ' -f 1 app-debug.apk.sha256
