#!/bin/bash
# uso: ./stills.sh <escala> frame1 frame2 ...
S=$1; shift
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
for fr in "$@"; do npx remotion still src/index.ts Reel out/f$fr.png --frame=$fr --browser-executable=$BR --scale=$S --log=error; done
