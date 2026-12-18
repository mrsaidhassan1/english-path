#!/usr/bin/env bash
# Wait until all 5 A2 Listening Exams of a unit are recorded (scripts/build_a2_listening_voices.py),
# then commit only the listening audio + manifest, run the A2 listening test and push to main (the site deploys from main).
# Usage: bash scripts/publish_a2_listening_unit.sh <unit>     Exit 0 = pushed; 2 = merge conflict; 3 = test failed.
set -u
U="$1"
cd "$(dirname "$0")/.."
DONE=scripts/out/a2-listening/done
until [ -f $DONE/w${U}l1.json ] && [ -f $DONE/w${U}l2.json ] && [ -f $DONE/w${U}l3.json ] && [ -f $DONE/w${U}l4.json ] && [ -f $DONE/w${U}l5.json ]; do sleep 120; done
sleep 30   # let the recorder finish writing the manifest
echo "Unit $U recorded at $(date '+%H:%M')"
git fetch -q origin
if [ -n "$(git log --oneline HEAD..origin/main)" ]; then
  git merge -q --no-edit origin/main || { git merge --abort; echo "merge conflict"; exit 2; }
fi
git add src/data/generated/a2-listening-audio.json public/audio/a2-listening src/__tests__/a2Listening.test.ts scripts/publish_a2_listening_unit.sh
git commit -q -m "A2 Listening Exams in new Chatterbox voices: Unit $U

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || echo "nothing new to commit"
node node_modules/vitest/vitest.mjs run src/__tests__/a2Listening.test.ts src/__tests__/audio.test.ts 2>&1 | tail -6
[ "${PIPESTATUS[0]}" = 0 ] || { echo "test failed: not pushed"; exit 3; }
for i in 1 2 3 4 5; do   # the connection sometimes drops during the upload: try again
  git push -q origin HEAD:main && { echo "pushed $(git rev-parse --short HEAD)"; exit 0; }
  sleep 60
done
exit 1
