#!/usr/bin/env bash
set -euo pipefail

# Appends this run to history.json and regenerates dashboard.html on the
# orphan `test-history` branch.
#
# Not committed to `main`: a bot commit there would re-trigger this workflow
# (`push: branches: [main]`) and would need to bypass main's branch
# protection. Nothing triggers on `test-history`.
#
# Needs `contents: write` on the calling job.
#
# Usage: publish-test-history.sh <resultsPath>

BRANCH="test-history"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel)"

if [ ! -f "$1" ]; then
  echo "No $1 found — the test step produced no report, nothing to record."
  exit 0
fi
RESULTS_PATH="$(realpath "$1")"
WORKTREE_DIR="$(mktemp -d)"

cleanup() {
  git -C "$REPO_ROOT" worktree remove --force "$WORKTREE_DIR"
}
trap cleanup EXIT

cd "$REPO_ROOT"

# The branch does not exist yet on the very first run.
if git fetch --quiet origin "$BRANCH" 2>/dev/null; then
  git worktree add "$WORKTREE_DIR" "$BRANCH"
else
  echo "$BRANCH not found on origin — creating it as an orphan branch."
  git worktree add --detach "$WORKTREE_DIR" HEAD
  git -C "$WORKTREE_DIR" checkout --orphan "$BRANCH"
  git -C "$WORKTREE_DIR" rm -rf --quiet .
fi

node "$SCRIPT_DIR/append-test-history.js" "$RESULTS_PATH" "$WORKTREE_DIR/history.json"
node "$SCRIPT_DIR/generate-dashboard.js" "$WORKTREE_DIR/history.json" "$WORKTREE_DIR/dashboard.html"

cd "$WORKTREE_DIR"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add history.json dashboard.html
git commit -q -m "Update test history (${GITHUB_SHA})"
git push origin "HEAD:$BRANCH"
echo "Published history.json and dashboard.html to $BRANCH."
