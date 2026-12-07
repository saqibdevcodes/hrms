#!/usr/bin/env bash
set -euo pipefail

# Run the actual deployment flow against temporary folders with HTTP mocked.
test_root=$(mktemp -d "${1:-${TMPDIR:-/tmp}}/hrms-static-test.XXXXXX")
test_root=$(cd "$test_root" && pwd -P)
export test_home="$test_root/home"
mkdir -p "$test_home" "$test_root/bin"
export PATH="$test_root/bin:$PATH"
source_text=$(cat scripts/deploy-static.sh)
source_text=${source_text//\$HOME/\$test_home}
printf '%s\n' "$source_text" > "$test_root/deploy.sh"
cat > "$test_root/bin/curl" <<'MOCK'
#!/usr/bin/env bash
printf '<meta name="deployment-commit" content="%s">' "$TEST_HTTP_COMMIT"
MOCK
for mock_command in flock sleep; do
  printf '#!/usr/bin/env bash\nexit 0\n' > "$test_root/bin/$mock_command"
done
chmod +x "$test_root/bin/"*

counter=0
run_case() {
  local name=$1 existing=$2 failure=$3
  counter=$((counter + 1))
  local commit=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
  local release_id="$commit-$counter-1"
  local app="$test_home/$name"
  local incoming="$test_home/.hrms-frontend-deploy/incoming/$release_id"
  local package="$test_root/package-$counter"
  mkdir -p "$app/assets" "$app/.well-known" "$app/uploads" "$incoming" "$package/assets"
  printf keep-cert > "$app/.well-known/challenge"
  printf keep-upload > "$app/uploads/example"
  printf old-asset > "$app/assets/old-hash.js"
  if [[ "$existing" == true ]]; then
    printf old-index > "$app/index.html"
    printf existing-webuzo-rules > "$app/.htaccess"
  fi
  printf new-asset > "$package/assets/new-hash.js"
  printf '<meta name="deployment-commit" content="%s">' "$commit" > "$package/index.html"
  cp public/.htaccess "$package/.htaccess"
  tar -czf "$incoming/frontend-build.tar.gz" -C "$package" .
  export TEST_HTTP_COMMIT=$commit
  [[ "$failure" == false ]] || TEST_HTTP_COMMIT=old-worker

  if bash "$test_root/deploy.sh" "$app" "$release_id" https://example.com > "$test_root/$name.log" 2>&1; then
    [[ "$failure" == false ]] || { cat "$test_root/$name.log"; return 1; }
    grep -Fq "$commit" "$app/index.html"
  else
    [[ "$failure" == true ]] || { cat "$test_root/$name.log"; return 1; }
    if [[ "$existing" == true ]]; then
      [[ $(cat "$app/index.html") == old-index ]]
    else
      [[ ! -e "$app/index.html" ]]
    fi
  fi
  [[ $(cat "$app/assets/old-hash.js") == old-asset ]]
  [[ $(cat "$app/assets/new-hash.js") == new-asset ]]
  [[ $(cat "$app/.well-known/challenge") == keep-cert ]]
  [[ $(cat "$app/uploads/example") == keep-upload ]]
  [[ ! -e "$app/dist" && ! -e "$app/previous-index.html" && ! -e "$app/served-index.html" ]]
  if [[ "$existing" == true ]]; then
    [[ $(cat "$app/.htaccess") == existing-webuzo-rules ]]
  else
    cmp public/.htaccess "$app/.htaccess"
  fi
  echo "Passed: $name"
}

run_case first-deployment false false
run_case existing-site true false
run_case stale-http-rollback true true
run_case first-deployment-failure false true
echo "Static deployment simulations passed. Temporary fixtures: $test_root"
