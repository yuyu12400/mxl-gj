#!/bin/bash
# 少年游：把 6 个旅行脚本按依赖顺序合成 travel-bundle.js
# 改完任一 travel-*.js 后运行：bash build-travel.sh
set -e
cd "$(dirname "$0")"
OUT=travel-bundle.js
echo "/* travel bundle $(date +%Y%m%d-%H%M%S) */" > "$OUT"
for f in travel-scenes.js travel-shell.js travel-app.js travel-setup.js travel-journey.js travel-journal.js; do
  echo "" >> "$OUT"
  echo "/* ===== $f ===== */" >> "$OUT"
  cat "$f" >> "$OUT"
done
echo "built $OUT $(wc -c < "$OUT") bytes"
