# Convierte el recorte de un producto en una ILUSTRACIÓN derivada de la foto original:
# misma silueta, proporciones, virola y colores (no se redibuja de memoria ni con IA generativa).
# Pasos: suavizado que conserva bordes → colores planos tipo gouache → línea de tinta → textura de pincel/papel.
# Uso: python3 ilustrar_producto.py entrada.png salida.png [escala=2] [saturacion=1.25]
import sys, numpy as np, cv2

src, dst = sys.argv[1], sys.argv[2]
S = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
SAT = float(sys.argv[4]) if len(sys.argv) > 4 else 1.25
rgba = cv2.imread(src, cv2.IMREAD_UNCHANGED)
rgba = cv2.resize(rgba, None, fx=S, fy=S, interpolation=cv2.INTER_LANCZOS4)
bgr, a = rgba[..., :3].copy(), rgba[..., 3].copy()
h, w = a.shape
mask = a > 128
# rellenar el fondo con el color del borde para que los filtros no "manchen" con blanco
bg = cv2.inpaint(bgr, (~mask).astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA) if (~mask).any() else bgr

# 1) suavizado que conserva bordes (aspecto pintado)
sm = cv2.edgePreservingFilter(bg, flags=cv2.RECURS_FILTER, sigma_s=40 * S / 2, sigma_r=0.32)
sm = cv2.bilateralFilter(sm, 9, 40, 9)

# 2) colores planos: cuantización k-means sobre el producto, mezclada con el suavizado (gouache)
px = sm[mask].reshape(-1, 3).astype(np.float32)
K = 16
crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
_, lab, cen = cv2.kmeans(px, K, None, crit, 3, cv2.KMEANS_PP_CENTERS)
q = sm.copy(); q[mask] = cen[lab.flatten()].astype(np.uint8)
q = cv2.medianBlur(q, 5)
paint = cv2.addWeighted(q, 0.72, sm, 0.28, 0)

# 3) colores más vivos (saturación y un toque cálido), respetando el tono original
hsv = cv2.cvtColor(paint, cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[..., 1] = np.clip(hsv[..., 1] * SAT, 0, 255)
hsv[..., 2] = np.clip((hsv[..., 2] - 128) * 1.06 + 132, 0, 255)
paint = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
paint[..., 2] *= 1.03; paint[..., 0] *= 0.98

# 4) textura: trazos de pincel direccionales + grano de papel (solo dentro del producto)
rng = np.random.default_rng(3)
n = rng.normal(0, 1, (h, w)).astype(np.float32)
k = np.zeros((1, int(15 * S / 2) * 2 + 1), np.float32); k[:] = 1 / k.size
strokes = cv2.filter2D(n, -1, cv2.warpAffine(np.pad(k, ((k.shape[1] // 2,) * 2, (0, 0))), cv2.getRotationMatrix2D((k.shape[1] / 2, k.shape[1] / 2), 70, 1), (k.shape[1], k.shape[1])))
strokes = strokes / (strokes.std() + 1e-6)
grain = cv2.GaussianBlur(n, (0, 0), 0.8)
tex = 1 + strokes[..., None] * 0.045 + grain[..., None] * 0.03
paint = np.clip(paint * tex, 0, 255)

# 5) línea de tinta: bordes internos suaves + contorno exterior
gray = cv2.GaussianBlur(cv2.cvtColor(q, cv2.COLOR_BGR2GRAY), (0, 0), 1.2)
ed = cv2.Canny(gray, 55, 140)
ed[~mask] = 0
# quitar trazos sueltos cortos (ruido)
nlab, lab2, stats, _ = cv2.connectedComponentsWithStats(ed, 8)
keep = np.zeros(nlab, bool); keep[1:] = stats[1:, cv2.CC_STAT_AREA] >= int(28 * S)
ed = (keep[lab2] * 255).astype(np.uint8)
ed = cv2.dilate(ed, np.ones((2, 2), np.uint8))
ed = cv2.GaussianBlur(ed.astype(np.float32), (0, 0), 0.9) / 255 * 0.55
cont = cv2.morphologyEx(mask.astype(np.uint8) * 255, cv2.MORPH_GRADIENT, np.ones((int(3 * S / 2) + 2,) * 2, np.uint8)).astype(np.float32) / 255
ink = np.array([22, 32, 52], np.float32)  # tinta marrón oscuro (BGR)
line = np.clip(np.maximum(ed, cont * 0.85), 0, 1)[..., None]
paint = paint * (1 - line) + ink * line

# alfa: original, más el ancho del contorno
alpha = np.maximum(a, (cont * 255).astype(np.uint8))
out = np.dstack([paint.astype(np.uint8), alpha])
cv2.imwrite(dst, out)
print('ok', dst, out.shape[1], 'x', out.shape[0])
