#!/usr/bin/env bash
# Render robusto: secuencia de cuadros → detecta cuadros con falla de mosaico (Chrome headless) →
# los vuelve a renderizar → codifica con el audio de Remotion. Saca versión con y sin música.
set -e
cd "$(dirname "$0")"
R="--browser-executable=/opt/pw-browsers/chromium --log=error"
rm -rf out/frames && mkdir -p out/frames
npx remotion render src/index.ts NavidadArgenti out/frames --sequence --image-format=png $R
for pass in 1 2 3; do
  BAD=$(python3 scripts/glitch-frames.py out/frames)
  [ -z "$BAD" ] && break
  echo "pasada $pass: rehago cuadros $BAD"
  for n in $BAD; do npx remotion still src/index.ts NavidadArgenti out/frames/element-$(printf %03d $n).png --frame=$n $R; done
done
npx remotion render src/index.ts NavidadArgenti out/audio-bgm.wav --codec=wav $R
npx remotion render src/index.ts NavidadArgenti out/audio-sfx.wav --codec=wav --props=props-nobgm.json $R
for v in bgm sfx; do
  name=$([ $v = bgm ] && echo navidad-argenti || echo navidad-argenti-sin-musica)
  ffmpeg -loglevel error -y -framerate 30 -i out/frames/element-%03d.png -i out/audio-$v.wav -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest out/$name.mp4
done
ls -la out/*.mp4
