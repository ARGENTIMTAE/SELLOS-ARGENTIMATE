# Imprime los índices de cuadros que difieren mucho de sus dos vecinos mientras los vecinos se parecen entre sí.
import sys, glob, numpy as np
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/element-*.png'))
fr = [np.asarray(Image.open(f).convert('L').resize((108, 192)), float) for f in fs]
bad = []
for i in range(1, len(fr) - 1):
    a = np.abs(fr[i] - fr[i - 1]).mean(); b = np.abs(fr[i + 1] - fr[i]).mean(); n = np.abs(fr[i + 1] - fr[i - 1]).mean()
    if min(a, b) > 8 and n < min(a, b) / 2: bad.append(str(i))
print(' '.join(bad))
