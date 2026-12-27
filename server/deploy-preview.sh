#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
action=${1:-help}
case "$action" in
  install) npm ci --omit=dev --no-audit --no-fund; exit ;;
  check|migrate|start) ;;
  help) echo 'bash deploy-preview.sh install|check|migrate|start'; exit ;;
  *) exit 2 ;;
esac
[[ -f .env ]] || { echo 'Missing server/.env' >&2; exit 1; }
node --env-file=.env src/preview.mjs "$action"
if [[ "$action" == start ]]; then
  exec node --env-file=.env src/index.mjs
fi
