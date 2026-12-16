#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Uso: $0 /caminho/para/codex-rust-v0.177.4" >&2
  exit 2
fi

SOURCE_DIR="$(cd "$1" && pwd)"
TARGET="$SOURCE_DIR/codex-rs/install-context/src/lib.rs"
PATCH_FILE="$(cd "$(dirname "$0")/.." && pwd)/android/Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha/patches/codex-android-code-mode-host-path.patch"

if [[ ! -f "$TARGET" ]]; then
  echo "Checkout Codex inválido: arquivo install-context/src/lib.rs ausente." >&2
  exit 1
fi
if grep -q 'CODEX_CODE_MODE_HOST_PATH' "$TARGET"; then
  echo "PASS: patch de resolução do helper já aplicado."
  exit 0
fi

patch --dry-run --silent -d "$SOURCE_DIR" -p1 < "$PATCH_FILE"
patch --silent -d "$SOURCE_DIR" -p1 < "$PATCH_FILE"
grep -q 'CODEX_CODE_MODE_HOST_PATH' "$TARGET"
echo "PASS: CODEX_CODE_MODE_HOST_PATH habilitado no checkout Codex."
