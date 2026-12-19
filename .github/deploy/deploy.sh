#!/usr/bin/env bash
# Build a game and upload it to s3://<bucket>/games/<id>/, rebuild games/index.json, invalidate.
#
#   ./deploy.sh <game-id> <game-repo-dir>
#
# The game repo must contain build.py (writes dist/index.html) and a game.json
# (copy examples/suspect-packet/game.json as a start). Uses your own AWS login
# (AWS_PROFILE etc.). Bucket and distribution come from the CloudFormation stack
# outputs unless BUCKET / DISTRIBUTION_ID are set.
#
# Environment: STACK (default games-hub), AWS_REGION (default us-east-1),
#   SKIP_BUILD=1 to reuse an existing dist/, DRYRUN=1 to print changes instead of making them.
set -euo pipefail

if [ $# -ne 2 ]; then echo "usage: $0 <game-id> <game-repo-dir>" >&2; exit 2; fi
ID="$1"; REPO="$(cd "$2" && pwd)"
STACK="${STACK:-games-hub}"
export AWS_DEFAULT_REGION="${AWS_REGION:-us-east-1}"
HERE="$(cd "$(dirname "$0")" && pwd)"
CACHE="public, max-age=60, must-revalidate"

if ! [[ "$ID" =~ ^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$ ]]; then
  echo "bad game id '$ID' (3-40 chars: lowercase letters, digits, hyphens; no leading/trailing hyphen)" >&2; exit 2
fi

run() { if [ -n "${DRYRUN:-}" ]; then echo "[dry run] $*"; else "$@"; fi; }
output() { aws cloudformation describe-stacks --stack-name "$STACK" \
  --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text; }

BUCKET="${BUCKET:-$(output BucketName)}"
DIST="${DISTRIBUTION_ID:-$(output DistributionId)}"
echo "bucket=$BUCKET distribution=$DIST game=$ID"

if [ -z "${SKIP_BUILD:-}" ]; then (cd "$REPO" && python3 build.py); fi
HTML="$REPO/dist/index.html"
[ -f "$HTML" ] || { echo "missing $HTML" >&2; exit 1; }
[ -f "$REPO/game.json" ] || { echo "missing $REPO/game.json (see examples/suspect-packet/game.json)" >&2; exit 1; }

# Warn (not fail) about storage keys that break the "<game-id>-" prefix rule.
grep -oE "(localStorage|sessionStorage)\.(getItem|setItem|removeItem)\(['\"][^'\"]+['\"]" "$HTML" \
  | sed -E "s/.*\(['\"]//; s/['\"]$//" | sort -u | while read -r key; do
    case "$key" in "$ID"-*) ;; *) echo "WARNING: storage key '$key' does not start with '$ID-'" >&2 ;; esac
  done || true
grep -qE "localStorage\.clear\(" "$HTML" && echo "WARNING: game calls localStorage.clear()" >&2 || true

# game.json with version and updatedAt stamped in.
VERSION="$(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo dev)"
TMP="$(mktemp)"; trap 'rm -f "$TMP"' EXIT
python3 - "$REPO/game.json" "$ID" "$VERSION" > "$TMP" <<'PY'
import datetime, json, sys
g = json.load(open(sys.argv[1], encoding="utf-8"))
if g.get("id") != sys.argv[2]:
    sys.exit("game.json id %r != %r" % (g.get("id"), sys.argv[2]))
g["path"] = "/games/%s/" % sys.argv[2]
g["version"] = sys.argv[3]
g["updatedAt"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
print(json.dumps(g, indent=2, ensure_ascii=False))
PY

# Game page first, then its description, then the list.
run aws s3 cp "$HTML" "s3://$BUCKET/games/$ID/index.html" \
  --cache-control "$CACHE" --content-type "text/html; charset=utf-8"
run aws s3 cp "$TMP" "s3://$BUCKET/games/$ID/game.json" \
  --cache-control "$CACHE" --content-type "application/json"

# Optional cover image named by game.json "thumbnail" (relative file in dist/ or the repo root).
THUMB="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("thumbnail",""))' "$REPO/game.json")"
if [ -n "$THUMB" ]; then
  case "$THUMB" in /*|*..*|*://*) echo "bad thumbnail path '$THUMB'" >&2; exit 1;; esac
  SRC="$REPO/dist/$THUMB"; [ -f "$SRC" ] || SRC="$REPO/$THUMB"
  [ -f "$SRC" ] || { echo "thumbnail '$THUMB' not found in dist/ or repo root" >&2; exit 1; }
  case "$THUMB" in *.svg) CT=image/svg+xml;; *.png) CT=image/png;; *.webp) CT=image/webp;; *.jpg|*.jpeg) CT=image/jpeg;; *) echo "unsupported thumbnail type" >&2; exit 1;; esac
  run aws s3 cp "$SRC" "s3://$BUCKET/games/$ID/$THUMB" --cache-control "$CACHE" --content-type "$CT"
fi

if [ -n "${DRYRUN:-}" ]; then echo "[dry run] python3 scripts/build-index.py --bucket $BUCKET"
else python3 "$HERE/scripts/build-index.py" --bucket "$BUCKET"; fi

run aws cloudfront create-invalidation --distribution-id "$DIST" \
  --paths "/games/$ID/*" "/games/index.json"
echo "done: /games/$ID/"
