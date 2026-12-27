#!/usr/bin/env bash
# Run once after deploy, as root. Keep both Plan configs identical.
set -euo pipefail
umask 077
[[ $EUID == 0 ]] || exit 1
exec 9>/run/lock/luxmist-sites.lock
flock -n 9
src=/root/plan-rn-app/runtime/nginx.conf
dst=/etc/nginx/conf.d/simpleplan-preview.conf
[[ -f $src && -f $dst && ! -L $src && ! -L $dst ]]
cmp "$src" "$dst"
grep -Fq 'server_name plan.luxmist.cn;' "$src"
master(){ ps -ww -C nginx -o pid=,args= | awk '$2=="nginx:" && $3=="master"{print $1}'; }
pid=$(master)
[[ $pid =~ ^[0-9]+$ ]]
case $(ps -ww -p "$pid" -o args=) in
  *" -c /root/blissxml-web/nginx.conf") main=/root/blissxml-web/nginx.conf ;;
  *" -c /etc/nginx/nginx.conf"|*"master process /usr/sbin/nginx -g daemon on; master_process on;"|*"master process nginx") main=/etc/nginx/nginx.conf ;;
  *) echo "Unknown Nginx master"; exit 1 ;;
esac
validate(){
  nginx -t -c /etc/nginx/nginx.conf &&
    "/proc/$pid/exe" -t -c "$main" && [[ $(master) == "$pid" ]]
}
validate
dir=$(mktemp -d /root/plan-rn-app/profile-backup.XXXXXXXX)
echo "Backup: $dir"
cp -p "$src" "$dir/original"
head -c 65536 /dev/zero >"$dir/probe"
check(){
  curl -sS --noproxy '*' --max-time 5 --resolve plan.luxmist.cn:443:127.0.0.1 --resolve plan.luxmist.cn:80:127.0.0.1 \
    -o /dev/null -w '%{http_code}' -X PATCH --data-binary "@$dir/probe" "$1/v1/me"
}
[[ $(check http://127.0.0.1:3101) == 401 ]]
code=$(check https://plan.luxmist.cn)
echo "Before: $code"
if [[ $code == 401 ]]; then echo 'Upload probe OK, no change'; exit 0; fi
[[ $code == 500 ]] || exit 1
if grep -Eq 'location[[:space:]]+=[[:space:]]+/v1/me' "$src"; then
  echo 'Existing profile location, inspect Nginx error.log'; exit 1
fi
# Duplicate only the known simple proxy block, preserving all headers and both listeners.
awk '
  /^[[:space:]]*location \/v1\/ *\{ *$/ {
    print "    location = /v1/me {"
    print "        proxy_http_version 1.1;"
    print "        proxy_request_buffering off;"
    original=$0
    count++
    copying=1
    next
  }
  copying {
    if ($0 ~ /\{|proxy_http_version|proxy_request_buffering/) exit 2
    if ($0 ~ /proxy_pass http:\/\/127\.0\.0\.1:3101;/) proxies++
    original=original "\n" $0
    print
    if ($0 ~ /^[[:space:]]*} *$/) {print original; copying=0}
    next
  }
  {print}
  END {if (copying || !count || proxies!=count) exit 2}
' "$src" >"$dir/new"
apply(){
  install -m644 "$1" "$src"
  install -m644 "$1" "$dst"
}
restore(){
  trap - EXIT
  echo 'Restoring Plan configuration' >&2
  apply "$dir/original"
  if validate; then kill -HUP "$pid"; fi
  exit 1
}
trap restore EXIT
apply "$dir/new"
validate
kill -HUP "$pid"
for n in {1..10}; do
  sleep 1
  if [[ $(check https://plan.luxmist.cn) == 401 && $(check http://plan.luxmist.cn) == 401 ]]; then
    trap - EXIT
    echo 'Profile upload probe OK (HTTP/HTTPS 401 without login)'
    exit 0
  fi
done
exit 1
