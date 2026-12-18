#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
node --check "$ROOT/web/js/app.js"
node --check "$ROOT/web/js/pds-backup.js"
node --test "$ROOT/tests/test_backup_core.cjs"
python3 "$ROOT/web/docs/validate_release.py"
python3 -m unittest discover -s "$ROOT/tests" -p 'test_*.py' -v
"$ROOT/tools/validate-kotlin-core.sh"
