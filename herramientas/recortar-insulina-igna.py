# ============================================================
#  recortar-insulina-igna.py  -  la insulina que tira Igna en su reventada
# ============================================================
#  En el dibujo original de Gemini "reventada_insulinas.png" hay tres insulinas
#  volando. Este script recorta la del medio (la que está derecha), le borra el
#  fondo magenta, la achica al tamaño del juego y le pone un contorno oscuro.
#  Resultado: assets/sprites/ignasape19/fatality_jeringa.png (la aguja mira a la derecha)
#  Uso:  python herramientas/recortar-insulina-igna.py
import numpy as np
from PIL import Image

CARPETA = 'assets/sprites/ignasape19/'
original = Image.open(CARPETA + '_originales-ia/reventada_insulinas.png').convert('RGB')
CAJA = (340, 124, 418, 141)        # dónde está la insulina del medio en el dibujo original
LARGO = 30                         # cuánto mide de largo en el juego (en píxeles del sprite = 15 unidades)

recorte = np.array(original.crop(CAJA)).astype(int)
r, g, b = recorte[..., 0], recorte[..., 1], recorte[..., 2]
fondo = (r > 120) & (b > 70) & (g < 90) & (r - g > 80)       # el magenta del fondo
# los bordes quedan teñidos de rosa por el fondo: los pasamos a gris (la lapicera es blanca y celeste)
rosado = (r - g > 25) & (b - g > 10) & ~fondo
gris = (r + g + b) // 3
for canal in range(3):
    recorte[..., canal] = np.where(rosado, gris, recorte[..., canal])
rgba = np.dstack([recorte, np.where(fondo, 0, 255)]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')
alto = max(1, round(img.height * LARGO / img.width))
img = img.resize((LARGO, alto), Image.LANCZOS)

# alfa sin medias tintas (pixel art) + contorno oscuro de 1 px
a = np.array(img)
solido = a[..., 3] > 110
a[..., 3] = np.where(solido, 255, 0)
H, W = solido.shape
lienzo = np.zeros((H + 2, W + 2, 4), np.uint8)
lienzo[1:-1, 1:-1] = a
borde = np.zeros((H + 2, W + 2), bool)
for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
    borde |= np.roll(np.roll(np.pad(solido, 1), dy, 0), dx, 1)
borde &= ~np.pad(solido, 1)
lienzo[borde] = (22, 24, 30, 255)
# la aguja (en el original es una línea finita que se pierde al achicar)
medio = (H + 2) // 2
lienzo = np.concatenate([lienzo, np.zeros((H + 2, 4, 4), np.uint8)], axis=1)
punta = max(np.nonzero(lienzo[medio, :, 3])[0])       # donde termina la lapicera
lienzo[medio, punta + 1:punta + 5] = (200, 208, 218, 255)
lienzo = lienzo[:, :punta + 5]
Image.fromarray(lienzo, 'RGBA').save(CARPETA + 'fatality_jeringa.png')
print('insulina', lienzo.shape[1], 'x', lienzo.shape[0])
