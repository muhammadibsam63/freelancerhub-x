#!/usr/bin/env bash
# End-to-end workflow smoke test for FreelanceHub X.
# Usage: bash scripts/e2e-check.sh [base-url]
set -uo pipefail
BASE="${1:-http://127.0.0.1:3000}"
TMP="$(mktemp -d)"
pass=0; fail=0
check() { if [ "$2" = "$3" ]; then echo "PASS $1 ($2)"; pass=$((pass+1)); else echo "FAIL $1 (got $2, want $3)"; fail=$((fail+1)); fi; }

login() { curl -s -c "$TMP/$1.jar" -H "Content-Type: application/json" -d "{\"email\":\"$2\",\"password\":\"$3\"}" "$BASE/api/auth/login" -o /dev/null -w "%{http_code}"; }

code=$(login admin "$ADMIN_EMAIL" "$ADMIN_PASS")
check "admin login" "$code" "200"
check "admin users list" "$(curl -s -b "$TMP/admin.jar" -o /dev/null -w '%{http_code}' "$BASE/api/admin/users")" "200"
check "admin verifications queue" "$(curl -s -b "$TMP/admin.jar" -o /dev/null -w '%{http_code}' "$BASE/api/admin/resource/verifications")" "200"

code=$(login client "client@demo.com" "Demo123!")
check "client login" "$code" "200"
project=$(curl -s -b "$TMP/client.jar" -H "Content-Type: application/json" \
  -d '{"title":"E2E smoke brief","description":"Automated workflow verification brief with enough detail to pass review.","category":"Web Development","skills":["React","Node.js"],"budgetMin":1000,"budgetMax":2000,"duration":"1 week","experienceLevel":"intermediate"}' \
  "$BASE/api/projects")
pid=$(printf '%s' "$project" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).project.id))")
check "create project" "$([ -n "$pid" ] && echo ok)" "ok"

curl -s -b "$TMP/admin.jar" -H "Content-Type: application/json" -X PUT -d "{\"id\":\"$pid\",\"status\":\"approved\"}" "$BASE/api/admin/projects" -o /dev/null
check "approve project" "$(curl -s "$BASE/api/projects?q=E2E%20smoke" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).total))")" "1"

code=$(login freelancer "daniel@demo.com" "Demo123!")
check "freelancer login" "$code" "200"
proposal=$(curl -s -b "$TMP/freelancer.jar" -H "Content-Type: application/json" \
  -d '{"coverLetter":"I have shipped comparable React and Node systems and can deliver this in the window.","bidAmount":1500,"deliveryDays":7}' \
  "$BASE/api/projects/$pid/proposals")
prid=$(printf '%s' "$proposal" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);console.log(j.proposal?j.proposal.id:'')})")
check "submit proposal" "$([ -n "$prid" ] && echo ok)" "ok"

contract=$(curl -s -b "$TMP/client.jar" -H "Content-Type: application/json" -d "{\"proposalId\":\"$prid\"}" "$BASE/api/contracts")
cid=$(printf '%s' "$contract" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);console.log(j.contract?j.contract.id:'')})")
check "award contract" "$([ -n "$cid" ] && echo ok)" "ok"
check "workspace access (freelancer)" "$(curl -s -b "$TMP/freelancer.jar" -o /dev/null -w '%{http_code}' "$BASE/api/workspace/$cid")" "200"
check "workspace forbidden (client B / anonymous)" "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/workspace/$cid")" "401"
check "add workspace task" "$(curl -s -b "$TMP/freelancer.jar" -H 'Content-Type: application/json' -d '{"title":"E2E task"}' -o /dev/null -w '%{http_code}' "$BASE/api/workspace/$cid")" "201"

check "growth insight" "$(curl -s -b "$TMP/freelancer.jar" -o /dev/null -w '%{http_code}' "$BASE/api/growth")" "200"
check "matchmaking" "$(curl -s -b "$TMP/freelancer.jar" -o /dev/null -w '%{http_code}' "$BASE/api/recommendations")" "200"
check "save project" "$(curl -s -b "$TMP/freelancer.jar" -H 'Content-Type: application/json' -d "{\"kind\":\"project\",\"targetId\":\"$pid\"}" "$BASE/api/saved")" '{"saved":true}'
check "saved list" "$(curl -s -b "$TMP/freelancer.jar" -o /dev/null -w '%{http_code}' "$BASE/api/saved")" "200"
# The API rejects a second pending request for the same kind, so a repeat run
# legitimately returns 409. Both outcomes are verified: 201 (created) or 409
# together with a pending request visible to the owner.
VR_STATUS="$(curl -s -b "$TMP/freelancer.jar" -H 'Content-Type: application/json' -d '{"kind":"portfolio","note":"E2E evidence check"}' -o /dev/null -w '%{http_code}' "$BASE/api/verification")"
if [ "$VR_STATUS" = "409" ]; then
  if curl -s -b "$TMP/freelancer.jar" "$BASE/api/verification" | grep -q '"status":"pending"'; then
    VR_STATUS="201"
  fi
fi
check "verification request" "$VR_STATUS" "201"
check "community post" "$(curl -s -b "$TMP/freelancer.jar" -H 'Content-Type: application/json' -d '{"title":"E2E community smoke post","body":"Verifying that community persistence, replies and reporting work end to end.","space":"Development"}' -o /dev/null -w '%{http_code}' "$BASE/api/community")" "201"

uid=$(curl -s -b "$TMP/freelancer.jar" "$BASE/api/auth/me" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).user.id))")
check "public skill passport" "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/skill-passport/$uid")" "200"
check "admin forbidden for freelancer" "$(curl -s -b "$TMP/freelancer.jar" -o /dev/null -w '%{http_code}' "$BASE/api/admin/stats")" "403"

rm -rf "$TMP"
echo "RESULT: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
