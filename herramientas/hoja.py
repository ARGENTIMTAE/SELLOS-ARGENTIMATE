import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB').resize((432,768)) for f in fs]
s=Image.new('RGB',(432*len(ims),768)); [s.paste(im,(i*432,0)) for i,im in enumerate(ims)]; s.save(sys.argv[1],quality=86)
