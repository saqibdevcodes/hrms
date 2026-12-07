#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

[[ $# == 3 ]] || { echo 'Usage: deploy-static.sh DOCUMENT_ROOT RELEASE_ID SITE_URL' >&2; exit 1; }
document_root=$(realpath -e -- "$1")
release_id=$2
site_url=$3
[[ "$document_root" == "$HOME/"* && "$document_root" != "$HOME" ]] || { echo 'Use the Webuzo website owner as VPS_USER, and a document root inside their home' >&2; exit 1; }
[[ "$release_id" =~ ^[a-f0-9]{40}-[0-9]+-[0-9]+$ ]] || exit 1
[[ "$site_url" =~ ^https://[a-zA-Z0-9.-]+/?$ ]] || exit 1
[[ -w "$document_root" && -x "$document_root" ]] || { echo 'The deployment user cannot write to the frontend document root' >&2; exit 1; }
for command in tar curl flock install; do command -v "$command" >/dev/null || { echo "Missing command: $command" >&2; exit 1; }; done

deploy_root="$HOME/.hrms-frontend-deploy"
mkdir -p "$deploy_root/releases"
exec 9>"$deploy_root/deploy.lock"
flock -w 30 9 || { echo 'Another frontend deployment is running' >&2; exit 1; }
release="$deploy_root/releases/$release_id"
mkdir "$release"
tar -xzf "$deploy_root/incoming/$release_id/frontend-build.tar.gz" -C "$release" --no-same-owner
commit=${release_id%%-*}
marker="name=\"deployment-commit\" content=\"$commit\""
[[ -f "$release/index.html" && -d "$release/assets" && -f "$release/.htaccess" ]] || { echo 'Build archive is missing index.html, assets, or routing configuration' >&2; exit 1; }
grep -Fq "$marker" "$release/index.html" || { echo 'Build revision does not match this deployment' >&2; exit 1; }

# Normalize only the staged static build, never the whole server document root.
find "$release" -type d -exec chmod 755 {} +
find "$release" -type f -exec chmod 644 {} +
had_index=false
if [[ -e "$document_root/index.html" ]]; then
  [[ -f "$document_root/index.html" ]] || { echo 'Existing index.html must be a regular file' >&2; exit 1; }
  cp -- "$document_root/index.html" "$release/previous-index.html"
  had_index=true
fi
activated=false
rollback() {
  local status=${1:-$?}
  trap - ERR INT TERM
  if [[ "$activated" == true ]]; then
    if [[ "$had_index" == true ]]; then
      install -m 644 "$release/previous-index.html" "$document_root/.index-rollback-$release_id"
      mv -f -- "$document_root/.index-rollback-$release_id" "$document_root/index.html"
      echo 'Restored the previous index.html; previous hashed assets were retained.' >&2
    else
      unlink "$document_root/index.html"
      echo 'First deployment failed; there was no previous index.html.' >&2
    fi
  fi
  exit "$status"
}
trap rollback ERR
trap 'rollback 130' INT
trap 'rollback 143' TERM

# Copy dist CONTENTS directly into the configured folder. Publish index.html last.
# Keep old hashed assets for open browser sessions, and preserve unrelated files.
tar -C "$release" --exclude='./index.html' --exclude='./.htaccess' \
  --exclude='./previous-index.html' -cf - . \
  | tar -C "$document_root" -xpf - --no-same-owner --no-overwrite-dir
if [[ ! -e "$document_root/.htaccess" ]]; then
  install -m 644 "$release/.htaccess" "$document_root/.htaccess"
fi
install -m 644 "$release/index.html" "$document_root/.index-next-$release_id"
mv -f -- "$document_root/.index-next-$release_id" "$document_root/index.html"
activated=true

healthy=false
for attempt in {1..20}; do
  if curl --fail --silent --show-error --connect-timeout 5 --max-time 10 \
      -H 'Cache-Control: no-cache' "${site_url%/}/?deploy=$release_id" > "$release/served-index.html" \
      && grep -Fq "$marker" "$release/served-index.html"; then
    healthy=true
    break
  fi
  sleep 2
done
[[ "$healthy" == true ]] || { echo 'The frontend URL did not serve the new build' >&2; false; }
trap - ERR INT TERM
printf '%s\n' "$release_id" > "$deploy_root/last-successful-release"
echo "Frontend deployed: $commit"
