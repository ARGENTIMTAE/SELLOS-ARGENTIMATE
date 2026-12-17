#!/bin/bash
# uso: ./stills.sh <composicion> <escala> frame1 frame2 ...  -> out/<comp>_<frame>.png + out/<comp>_hoja.png
COMP=$1; S=$2; shift 2
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
for fr in "$@"; do npx remotion still src/index.ts $COMP out/${COMP}_$fr.png --frame=$fr --browser-executable=$BR --scale=$S --log=error; done
python3 - "$COMP" "$@" <<'PY'
import sys
from PIL import Image
c=sys.argv[1]; fs=sys.argv[2:]
ims=[Image.open(f'out/{c}_{f}.png') for f in fs]
w,h=ims[0].size; n=len(ims); cols=min(n,4); rows=(n+cols-1)//cols
m=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): m.paste(im,((i%cols)*w,(i//cols)*h))
m.save(f'out/{c}_hoja.png')
PY
