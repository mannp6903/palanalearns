#!/usr/bin/env bash
# Used by the test-site workflow. Builds the newest version. If that is not possible, it builds the last good one again,
# with the newest link results, so that a link that went bad still disappears for everyone.
#   LAST_GOOD   the version that is on the test address now (empty if there is none)
set -euo pipefail
export PALANA_VERSION="$(git rev-parse HEAD)"
if npm run build:test; then exit 0; fi
if [ -z "${LAST_GOOD:-}" ] || ! git cat-file -e "$LAST_GOOD^{commit}" 2>/dev/null; then echo "The newest version could not be built, and there is no earlier one."; exit 1; fi
echo "::error::The newest version could not be built. Publishing the last good one ($LAST_GOOD), so bad links still disappear."
here="$PWD"; good="$(mktemp -d)/good"
git worktree add -q --detach "$good" "$LAST_GOOD"
trap 'git -C "$here" worktree remove --force "$good"' EXIT
# The code of the good version, with the newest link results and the newest list of links from the owner.
node "$good/scripts/hide-removed.ts" "$good/src/data/link-status.json"
export PALANA_VERSION="$LAST_GOOD"
(cd "$good" && npm ci --no-audit --no-fund && npm run build:test)
rm -rf dist && mv "$good/dist" dist
[ -z "${GITHUB_OUTPUT:-}" ] || echo "fallback=1" >> "$GITHUB_OUTPUT"
