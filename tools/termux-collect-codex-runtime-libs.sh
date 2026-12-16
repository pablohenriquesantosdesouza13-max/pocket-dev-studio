#!/usr/bin/env bash
# Collect the exact non-system shared-library closure for the Termux-built Codex pair.
# Runs inside the official Termux package-builder during termux_step_make_install.
set -euo pipefail

: "${TERMUX_PREFIX:?TERMUX_PREFIX must be set by Termux build system}"
CODEX_BIN="$TERMUX_PREFIX/bin/codex"
HELPER_BIN="$TERMUX_PREFIX/bin/codex-code-mode-host"
RUNTIME_DIR="$TERMUX_PREFIX/lib/pds-codex-runtime"

for binary in "$CODEX_BIN" "$HELPER_BIN"; do
  [[ -s "$binary" ]] || { echo "Missing Codex executable: $binary" >&2; exit 1; }
done
command -v readelf >/dev/null || { echo "readelf is required in the Termux builder." >&2; exit 1; }

rm -rf "$RUNTIME_DIR"
mkdir -p "$RUNTIME_DIR"

declare -A seen=()
queue=("$CODEX_BIN" "$HELPER_BIN")
index=0

is_android_system_library() {
  case "$1" in
    libc.so|libdl.so|libm.so|liblog.so|libandroid.so|libz.so|libEGL.so|libGLESv1_CM.so|libGLESv2.so|libvulkan.so|libjnigraphics.so|libmediandk.so|libnativewindow.so|libOpenSLES.so|libaaudio.so|libcamera2ndk.so|libneuralnetworks.so|libsync.so|libamidi.so|libbinder_ndk.so)
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

while (( index < ${#queue[@]} )); do
  elf="${queue[$index]}"
  index=$((index + 1))
  [[ -f "$elf" ]] || { echo "Runtime dependency is not a regular file: $elf" >&2; exit 1; }

  while IFS= read -r dependency; do
    [[ -n "$dependency" ]] || continue
    [[ -n "${seen[$dependency]+x}" ]] && continue
    seen["$dependency"]=1

    if is_android_system_library "$dependency"; then
      continue
    fi

    # Termux packages may provide the SONAME as a symlink. Find it, dereference
    # it into a regular file, but preserve the SONAME filename expected by DT_NEEDED.
    candidate="$(find "$TERMUX_PREFIX" \( -type f -o -type l \) -name "$dependency" -print -quit)"
    if [[ -z "$candidate" || ! -e "$candidate" ]]; then
      echo "Unresolved non-system dependency '$dependency' required by '$elf'." >&2
      exit 1
    fi

    destination="$RUNTIME_DIR/$dependency"
    cp -L -- "$candidate" "$destination"
    chmod 755 "$destination"
    [[ -s "$destination" && ! -L "$destination" ]] || {
      echo "Failed to materialize private dependency '$dependency'." >&2
      exit 1
    }
    queue+=("$destination")
  done < <(readelf -d "$elf" | sed -n 's/.*Shared library: \[\([^]]*\)\].*/\1/p')
done

# Keep a deterministic list for the host-side Android packager and CI evidence.
find "$RUNTIME_DIR" -maxdepth 1 -type f -name '*.so*' -printf '%f\n' | sort > "$RUNTIME_DIR/DEPENDENCIES.txt"
test -s "$RUNTIME_DIR/DEPENDENCIES.txt"
echo "Collected private runtime libraries:"
cat "$RUNTIME_DIR/DEPENDENCIES.txt"
