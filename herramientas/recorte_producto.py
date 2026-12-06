# La IA SOLO calcula la máscara (alfa). El RGB del producto se copia byte a byte del original.
import sys, numpy as np
from PIL import Image
from rembg import remove, new_session
from scipy import ndimage as nd
sess=new_session(sys.argv[3] if len(sys.argv)>3 else 'isnet-general-use')
for src in sys.argv[1].split(','):
    name=src.split('/')[-1].rsplit('.',1)[0]
    im=Image.open(src).convert('RGB')
    m=np.asarray(remove(im,session=sess,only_mask=True)).astype(float)
    fg=nd.binary_fill_holes(m>128)
    alpha=np.where(fg,np.maximum(m,255*fg),m).astype('uint8')
    alpha[alpha<10]=0
    out=Image.fromarray(np.dstack([np.asarray(im),alpha]),'RGBA')
    bb=Image.fromarray(alpha).point(lambda v:255 if v>8 else 0).getbbox(); out=out.crop(bb)
    out.save(f"{sys.argv[2]}/{name}.png")
    oo=np.asarray(out); print(name,out.size,'RGB idéntico:',bool((oo[...,:3]==np.asarray(im.crop(bb))).all()))
