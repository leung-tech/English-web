#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"

run_step() {
  local name="$1"; shift
  printf '\n==> %s\n' "$name"
  "$@"
  printf 'PASSED: %s\n' "$name"
}

run_step 'Primary and shared quality audit' node .quality-audit.js
run_step 'S1–S3 vocabulary runtime audit' node secondary-vocabulary-runtime-audit.js
run_step 'S1–S3 curriculum alignment audit' node secondary-curriculum-alignment-audit.js
run_step 'S1–S3 complete audit' node secondary-s1-s3-audit.js
run_step 'S1–S3 explicit difficulty source audit' node secondary-difficulty-source-audit.js
run_step 'S1–S3 and S4–S6 difficulty distribution audit' node difficulty-distribution-audit.js
run_step 'S4–S6 content and difficulty audit' node senior-english-audit.js
run_step 'S4–S6 item-level content audit' node senior-content-audit.js
run_step 'S4–S6 explicit difficulty source audit' node senior-difficulty-source-audit.js
run_step 'P1–S6 scoring contract audit' node scoring-contract-audit.js

printf '\n==> JavaScript syntax checks\n'
while IFS= read -r -d '' file; do
  node --check "$file" >/dev/null
done < <(find . -type f -name '*.js' -not -path './node_modules/*' -print0)
printf 'PASSED: JavaScript syntax checks\n'

run_step 'Git whitespace check' git diff --check

server_log="${TMPDIR:-/tmp}/english-web-ci-http-$RANDOM.log"
python3 -m http.server 4173 --bind 127.0.0.1 >"$server_log" 2>&1 &
server_pid=$!
cleanup() { kill "$server_pid" 2>/dev/null || true; rm -f "$server_log"; }
trap cleanup EXIT
sleep 1
run_step 'P1–S6 browser smoke test (no Firebase account or student upload)' env SMOKE_BASE_URL=http://127.0.0.1:4173/ node browser-smoke-test.js

printf '\nCI TEST: PASSED — P1–S6 scoring, difficulty coverage, syntax, audits and smoke test\n'
