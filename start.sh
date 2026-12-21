#!/usr/bin/env bash
# Launch the Performance mortuoria companion (Vite dev server).
# Usage: ./start.sh          (installs deps on first run, opens browser)
#        NO_OPEN=1 ./start.sh (do not open the browser)
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is required (v20+). Install it from https://nodejs.org/" >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install
fi

if [ "${NO_OPEN:-0}" = "1" ]; then
  exec node server/index.js --dev
else
  exec node server/index.js --dev --open
fi
