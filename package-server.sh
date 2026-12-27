#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
output_dir="$project_dir/dist"
archive="$output_dir/rixu-api.tar.gz"
template="$project_dir/server/.env.example"

# Refuse to package a template containing populated credential fields.
if grep -Eq '^[[:space:]]*[A-Za-z0-9_]*(PASSWORD|SECRET|KEY_ID|TOKEN)[[:space:]]*=[[:space:]]*[^[:space:]#]' "$template"; then
  printf '%s\n' 'server/.env.example must have blank credential fields.' >&2
  exit 1
fi

mkdir -p -- "$output_dir"
temporary="$(mktemp "$output_dir/.rixu-api.XXXXXX")"
trap 'rm -f -- "$temporary"' EXIT

tar -czf "$temporary" \
  --exclude='*.test.mjs' \
  -C "$project_dir" \
  server/src \
  server/migrations \
  server/package.json \
  server/package-lock.json \
  server/.env.example \
  server/deploy-preview.sh \
  server/README.md

mv -f -- "$temporary" "$archive"
printf 'Created %s\n' "$archive"
