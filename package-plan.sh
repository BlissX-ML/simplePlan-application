#!/usr/bin/env bash
# Run in Git Bash. Only --apk submits a build to EAS.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
if (( $# > 1 )) || [[ ${1:-} != "" && ${1:-} != --apk ]]; then
  printf 'Usage: bash package-plan.sh [--apk]\n' >&2
  exit 2
fi
mkdir -p dist
work=$(mktemp -d dist/.plan-build.XXXXXXXX)
trap 'rm -rf -- "$work"' EXIT
[[ -f node_modules/expo/package.json ]] || npm ci
PLAN_H5_BUILD=1 EXPO_PUBLIC_API_URL="${PLAN_API_URL:-https://plan.luxmist.cn}" \
  npx --no-install expo export --platform web --output-dir "$work/web"
test -s "$work/web/index.html"
node -p 'require("node:crypto").randomUUID()' >"$work/release-id"
cp "$work/release-id" "$work/web/release-id"
tar -czf "$work/plan-h5-preview.tar.gz" -C "$work/web" .
tar -czf "$work/rixu-api.tar.gz" --exclude='*.test.mjs' \
  server/src server/migrations server/package.json server/package-lock.json \
  server/deploy-preview.sh server/fix-profile-upload.sh -C "$work" release-id
for file in plan-h5-preview.tar.gz rixu-api.tar.gz; do
  tar -tzf "$work/$file" > "$work/list"
  if grep -Eq '(^|/)(\.env[^/]*|[^/]*\.(pem|key))$' "$work/list"; then
    echo 'Unexpected private file in package' >&2
    exit 1
  fi
done
mv -f "$work/plan-h5-preview.tar.gz" "$work/rixu-api.tar.gz" dist/
printf '\nUpload these two files:\n  dist/plan-h5-preview.tar.gz\n  dist/rixu-api.tar.gz\n'
if [[ ${1:-} == --apk ]]; then
  # Git Bash does not inherit the Windows system proxy.
  if [[ ${OSTYPE:-} == msys* && -z ${HTTPS_PROXY:-} && -z ${https_proxy:-} ]]; then
    proxy=$(powershell.exe -NoProfile -Command '$p = Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings"; if ($p.ProxyEnable -eq 1) { $p.ProxyServer }' | tr -d '\r' || true)
    if [[ $proxy =~ ^127\.0\.0\.1:[0-9]+$ ]]; then
      export HTTPS_PROXY="http://$proxy" HTTP_PROXY="http://$proxy"
    fi
  fi
  npm run apk
fi
