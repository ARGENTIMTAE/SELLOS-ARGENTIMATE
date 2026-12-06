#!/usr/bin/env bash
# Montaje final: 6 escenas + placa, fundidos de 0,4 s, música + ambiente, -14 LUFS.
set -euo pipefail
V="$1"   # carpeta con e1.mp4 … e6.mp4
P="$2"   # raíz de produccion/
OUT="$3"
ffmpeg -y -loglevel error \
  -i "$V/e1.mp4" -i "$V/e2.mp4" -i "$V/e3.mp4" -i "$V/e4.mp4" -i "$V/e5.mp4" -i "$V/e6.mp4" -i "$P/placa-final/placa_final.mp4" \
  -i "$P/audio/musica_corto.wav" -i "$P/audio/ambiente_corto.wav" \
  -filter_complex "
   [0:v]settb=1/24,fps=24,format=yuv420p[v0];[1:v]settb=1/24,fps=24,format=yuv420p[v1];[2:v]settb=1/24,fps=24,format=yuv420p[v2];
   [3:v]settb=1/24,fps=24,format=yuv420p[v3];[4:v]settb=1/24,fps=24,format=yuv420p[v4];[5:v]settb=1/24,fps=24,format=yuv420p[v5];[6:v]settb=1/24,fps=24,format=yuv420p[v6];
   [v0][v1]xfade=transition=fade:duration=0.4:offset=8.2[x1];
   [x1][v2]xfade=transition=fade:duration=0.4:offset=17.2[x2];
   [x2][v3]xfade=transition=fade:duration=0.4:offset=26.2[x3];
   [x3][v4]xfade=transition=fade:duration=0.4:offset=34.2[x4];
   [x4][v5]xfade=transition=fade:duration=0.4:offset=44.2[x5];
   [x5][v6]xfade=transition=fade:duration=0.6:offset=53.0[vout];
   [7:a]atrim=0:59.0,asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st=56.8:d=2.2,volume=1.0[m];
   [8:a]atrim=0:59.0,asetpts=PTS-STARTPTS,volume=0.55[a];
   [m][a]amix=inputs=2:normalize=0,acompressor=threshold=-26dB:ratio=3:attack=20:release=300:makeup=4,loudnorm=I=-14:TP=-1.5:LRA=7[aout]" \
  -map "[vout]" -map "[aout]" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 192k -ar 48000 -t 59.0 "$OUT"
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height -of csv=p=0 "$OUT"
