#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID="$ROOT/android/Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha"
EXPECTED_GRADLE="9.6.0"
EXPECTED_DISTRIBUTION_SHA256="bbaeb2fef8710818cf0e261201dab964c572f92b942812df0c3620d62a529a01"

if ! command -v java >/dev/null 2>&1; then
  echo "ERRO: JDK 17 não encontrado. Instale JDK 17 e configure JAVA_HOME." >&2
  exit 1
fi
if [[ ! -x "$ANDROID/gradlew" ]]; then
  echo "ERRO: Gradle Wrapper oficial ausente ou sem permissão de execução." >&2
  exit 1
fi
PROPERTIES="$ANDROID/gradle/wrapper/gradle-wrapper.properties"
grep -Fq "gradle-$EXPECTED_GRADLE-bin.zip" "$PROPERTIES"
grep -Fq "distributionSha256Sum=$EXPECTED_DISTRIBUTION_SHA256" "$PROPERTIES"
(
  cd "$ANDROID/gradle/wrapper"
  sha256sum --check gradle-wrapper.jar.sha256
)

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
./gradlew --no-daemon --version | grep -F "Gradle $EXPECTED_GRADLE"
./gradlew --no-daemon --stacktrace :app:assembleDebug :app:lintDebug
APK="app/build/outputs/apk/debug/app-debug.apk"
test -s "$APK"
"$APKSIGNER" verify --verbose "$APK"
sha256sum "$APK" > app-debug.apk.sha256

printf '\nPASS: APK debug gerado em %s\n' "$ANDROID/$APK"
printf 'SHA-256: '
cut -d ' ' -f 1 app-debug.apk.sha256
