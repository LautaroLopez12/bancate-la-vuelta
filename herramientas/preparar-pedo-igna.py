# Arma los dibujos del pedo de Ignasape19:
#   pedo_nube.png       -> la nube de humo de Charlie (Gemini) pintada de verde tóxico
#   mancha_<dibujo>.png -> el easter egg: la mancha oscura del short, en los dibujos de espaldas.
#                          Es una imagen casi toda transparente que el juego pone encima.
# Uso (después de preparar-sprites-ia.py):  python3 herramientas/preparar-pedo-igna.py
import numpy as np
from PIL import Image

C = 'assets/sprites/ignasape19/'

# ---------- La nube ----------
# Pasamos el gris del humo a una escala de verdes: sombra oscura -> luz amarillenta
VERDES = [(0, (20, 34, 10)), (90, (52, 92, 20)), (150, (98, 146, 34)), (195, (146, 194, 52)), (230, (190, 226, 88)), (255, (232, 248, 160))]
a = np.asarray(Image.open('assets/sprites/charlie/humo_nube.png').convert('RGBA')).copy()
lum = a[..., :3].mean(-1)
lum = np.where(lum > 60, np.clip((lum - 215) * 1.7 + 200, 60, 255), lum)     # más contraste: el humo era casi todo blanco
for canal in range(3):
    a[..., canal] = np.interp(lum, [v for v, _ in VERDES], [c[canal] for _, c in VERDES])
nube = Image.fromarray(a, 'RGBA')
nube = nube.crop(nube.getbbox())
nube.save(C + 'pedo_nube.png', optimize=True)

# ---------- Las manchas ----------
# Solo en los dibujos donde está de espaldas: (centro x, centro y, radio a lo ancho, radio a lo alto)
MANCHAS = {
    'especial2_1': (177, 153, 10, 10),
    'boe_no_1': (175, 156, 10, 9),           # asomando entre las dos manos
    'pedo_triste_1': (177, 153, 10, 10),
}

for nombre, (cx, cy, rx, ry) in MANCHAS.items():
    a = np.asarray(Image.open(C + nombre + '.png').convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    tela = (a[..., 3] > 0) & (g >= r - 3) & (g > b + 8) & (g > 24)             # solo el verde del short
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    ang = np.arctan2(Y - cy, X - cx)
    d = np.hypot((X - cx) / rx, (Y - cy) / ry) / (1 + 0.1 * np.sin(ang * 3 + 1))
    # una sombra oscura y transparente, más suave en el borde: se siguen viendo los pliegues
    sale = np.zeros(a.shape, np.uint8)
    sale[..., :3] = (30, 20, 12)
    sale[..., 3] = np.where(tela, np.clip((1.15 - d) * 2.2, 0, 1) * 215, 0)
    Image.fromarray(sale, 'RGBA').save(C + 'mancha_' + nombre + '.png', optimize=True)
