# Arma los dibujos del pedo de Ignasape19:
#   pedo_nube.png       -> la nube de humo de Charlie (Gemini) pintada de verde tóxico
#   mancha_<dibujo>.png -> el easter egg: la mancha del short para CADA dibujo de Igna.
#                          Es una imagen casi toda transparente que el juego pone encima.
# Uso (después de preparar-sprites-ia.py):  python3 herramientas/preparar-pedo-igna.py
import glob, os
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
# Dónde va el centro de la mancha: atrás del short (Igna mira a la derecha, así que es el borde
# izquierdo). En algunos dibujos se dice a mano: (x, y, radio a lo ancho, radio a lo alto)
A_MANO = {
    'especial2_1': (180, 152, 12, 13),       # de espaldas: justo en el medio
    'boe_no_1': (177, 155, 12, 13),          # ídem, asomando entre las dos manos
}
SIN_SHORT = ('pedo_nube', 'fatality_jeringa')


def short(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (a[..., 3] > 0) & (g >= r) & (g > b + 12) & (g > 30)


for ruta in sorted(glob.glob(C + '*.png')):
    nombre = os.path.basename(ruta)[:-4]
    if nombre.startswith('mancha_') or nombre in SIN_SHORT:
        continue
    a = np.asarray(Image.open(ruta).convert('RGBA'))
    tela = short(a)
    ys, xs = np.where(tela)
    if len(xs) < 80:
        print('sin short:', nombre)
        continue
    if nombre in A_MANO:
        cx, cy, rx, ry = A_MANO[nombre]
    else:
        y0, y1 = np.percentile(ys, 3), np.percentile(ys, 97)
        cy = y0 + (y1 - y0) * 0.5
        fila = xs[np.abs(ys - cy) < 3]
        cx, rx, ry = fila.min() + 4, 8.5, 9
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    ang = np.arctan2(Y - cy, X - cx)
    borde = 1 + 0.16 * np.sin(ang * 5 + 1) + 0.1 * np.sin(ang * 9)            # borde irregular
    d = np.hypot((X - cx) / rx, (Y - cy) / ry) / borde
    chorrea = (np.abs(X - cx - 1) < 1.6) & (Y > cy) & (Y < cy + ry * 1.7)      # una gotita que baja
    luz = a[..., :3].mean(-1, keepdims=True) / 75                              # respeta los pliegues de la tela
    marron = np.where((d < 0.6)[..., None], (74, 44, 18), (104, 70, 30)) * np.clip(luz, 0.45, 1.35)
    m = tela & ((d < 1) | chorrea)
    sale = np.zeros_like(a)
    sale[..., :3] = np.clip(marron, 0, 255).astype(np.uint8)
    sale[..., 3] = np.where(m, 255, 0)
    sale[~m] = 0
    Image.fromarray(sale, 'RGBA').save(C + 'mancha_' + nombre + '.png', optimize=True)
    print(nombre, int(cx), int(cy), int(m.sum()))
