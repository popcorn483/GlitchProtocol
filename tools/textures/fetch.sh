#!/bin/sh
# Fetches the photo-scanned surface textures the game uses (ambientCG, CC0 - public domain, no credit needed) from the zuujis-cc0
# GitHub mirrors of ambientCG's library: only the 1K JPG maps of the sets listed in tools/textures/textures.json.
# usage: sh tools/textures/fetch.sh [dir]   (default /tmp/dl) - then: python3 tools/textures/build.py [dir]
H=$(cd "$(dirname "$0")" && pwd); D=${1:-/tmp/dl}; mkdir -p "$D"; cd "$D" || exit 1
python3 - "$H/textures.json" <<'PY' | while read repo asset; do
import json, sys
for k, v in json.load(open(sys.argv[1]))['sets'].items():
    if 'repo' in v: print(v['repo'], v['asset'])
PY
  [ -d "$repo" ] || git clone -q --depth 1 --filter=blob:none --no-checkout "https://github.com/zuujis-cc0/ambientcg-materials-$repo" "$repo"
  (cd "$repo" && git checkout -q HEAD -- $(git ls-tree -r HEAD --name-only | grep "^$asset/1K-JPG/.*\.jpg$"))
done
