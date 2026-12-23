#!/bin/bash
# Publish ~/gym-app to GitHub Pages (repo babakmvmv-lab/puttclub-gym). Usage: publish.sh "message"
set -e
[ -f /tmp/gh ] || { iconv -f UTF-16 -t UTF-8 ~/uploads/github.tokens.txt | tr -d '\r\n ' > /tmp/gh; chmod 600 /tmp/gh; }
T=$(cat /tmp/gh); A="http.extraheader=Authorization: Basic $(printf x-access-token:%s "$T"|base64 -w0)"
R=~/gym-app
# the 3D source (smart-body) is only in the workspace when needed (bash ~/work/restore-3d.sh); otherwise play/ is used as-is
if [ -f ~/smart-body/puttclub-gym-bench-press.html ]; then cmp -s ~/smart-body/puttclub-gym-bench-press.html $R/play/bench-press.html || cp ~/smart-body/puttclub-gym-bench-press.html $R/play/bench-press.html; cp ~/smart-body/CREDITS.txt $R/play/CREDITS.txt; fi
python3 $R/tools/build.py
rm -rf /tmp/pg && git -c "$A" clone -q https://github.com/babakmvmv-lab/puttclub-gym.git /tmp/pg && cd /tmp/pg
git rm -rq --ignore-unmatch . >/dev/null
cp -r $R/index.html $R/sw.js $R/version.json $R/manifest.webmanifest $R/assets $R/icons $R/fonts $R/play $R/src $R/vendor .
mkdir -p tools && cp $R/tools/build.py tools/ && cp $R/.geo.js .geo.js
cp $R/README.repo.md README.md && cp $R/play/CREDITS.txt CREDITS.txt && touch .nojekyll
[ -f $R/CNAME ] && cp $R/CNAME CNAME
cp -r $R/.github .github
# MediaPipe runtime (~20 MB) lives only in the Pages repo (vendor/mp/README.txt) → keep it when the workspace copy is absent
[ -f $R/vendor/mp/pose_landmarker_full.task ] || git checkout HEAD -- vendor/mp/vision_bundle.mjs vendor/mp/wasm vendor/mp/pose_landmarker_full.task 2>/dev/null || true
git add -A && git -c user.name="babakmvmv-lab" -c user.email="babakmvmv-lab@users.noreply.github.com" commit -qm "${1:-Update PuttClub Gym app}" && git -c "$A" push -q origin HEAD:main && git log --oneline -1
