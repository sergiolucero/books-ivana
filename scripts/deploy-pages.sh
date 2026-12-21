#!/usr/bin/env bash
# Build the static demo (no Node backend) and publish dist/ to the gh-pages branch.
# Usage: npm run deploy:pages
set -euo pipefail
cd "$(dirname "$0")/.."

REMOTE=$(git remote get-url origin)
GIT_NAME=$(git config user.name || true)
GIT_EMAIL=$(git config user.email || true)

VITE_STATIC_DEMO=1 npm run build

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
cp -R dist/. "$TMP/"
touch "$TMP/.nojekyll"

cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="${GIT_NAME:-Sergio Lucero}" \
    -c user.email="${GIT_EMAIL:-sergiolucero@gmail.com}" \
    commit -q -m "Deploy static demo to GitHub Pages"
git push -q --force "$REMOTE" gh-pages
echo "Deployed dist/ to gh-pages."
