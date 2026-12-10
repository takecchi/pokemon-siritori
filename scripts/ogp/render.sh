#!/bin/sh
# OGP 画像を headless Chrome で生成する: sh scripts/ogp/render.sh
set -e
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
"$CHROME" --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 \
  --screenshot="$PWD/public/ogp.png" "file://$PWD/scripts/ogp/ogp.html"
echo "wrote public/ogp.png"
