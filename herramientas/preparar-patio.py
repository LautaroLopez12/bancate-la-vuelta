# ============================================================
#  preparar-patio.py  -  arma las imágenes del escenario Patio Cardoso
# ============================================================
#  Lee los dibujos de assets/escenarios/patio-cardoso/_originales-ia/ y escribe en la
#  carpeta de arriba:
#    patio.png          el fondo, "pixeleado": 960x540 = 2 píxeles por unidad del mundo
#    virgil_<pose>.png  cada pose del gato, recortada, con los pies en el borde de abajo
#  Uso:  python herramientas/preparar-patio.py
import os
import numpy as np
from PIL import Image, ImageFilter

SALIDA = 'assets/escenarios/patio-cardoso/'
ORIG = SALIDA + '_originales-ia/'

# ---------- El fondo ----------
fondo = Image.open(ORIG + 'patio.jpg').convert('RGB').resize((960, 540), Image.LANCZOS)
# pocos colores (como en los juegos viejos) y sin difuminar entre uno y otro
fondo.quantize(256, method=Image.MEDIANCUT, kmeans=4, dither=Image.NONE).save(SALIDA + 'patio.png')

# ---------- Virgil ----------
# Las láminas traen varias poses sobre magenta. Cada pose está en una celda de la grilla.
ESCALA = 0.19      # de la lámina al juego (parado queda de unos 40 px de alto: medio metro con orejas)

def sin_magenta(img):
    """Devuelve la imagen con el fondo magenta transparente."""
    a = np.asarray(img.convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fondo = np.minimum(r, b) - g > 60
    alfa = np.where(fondo, 0, 255)
    # lo que quedó con un tinte rosado en el borde lo pasamos a gris
    tinte = np.minimum(r, b) - g > 24
    for canal in (0, 2):
        a[..., canal] = np.where(tinte, g, a[..., canal])
    return Image.fromarray(np.dstack([a, alfa]).astype('uint8'), 'RGBA')

def recortar(lamina, columnas, filas, nombres, escala=ESCALA):
    """Corta la lámina en celdas y guarda cada pose (None = esa celda no se usa)."""
    img = sin_magenta(Image.open(ORIG + lamina))
    ancho, alto = img.width / columnas, img.height / filas
    for i, nombre in enumerate(nombres):
        if not nombre: continue
        x, y = i % columnas * ancho, i // columnas * alto
        pose = img.crop((round(x), round(y), round(x + ancho), round(y + alto)))
        # caja de lo que no es transparente, sin contar los bigotes sueltos
        solido = pose.getchannel('A').filter(ImageFilter.MedianFilter(7))
        pose = pose.crop(solido.getbbox())
        # achicar con los colores "premultiplicados", así el magenta no se mete en el borde
        chica = pose.convert('RGBa').resize((round(pose.width * escala), round(pose.height * escala)), Image.LANCZOS).convert('RGBA')
        alfa = chica.getchannel('A').point(lambda v: 255 if v > 110 else 0)   # borde duro, sin difuminar
        chica.putalpha(alfa)
        # contorno de 1 píxel, gris y no negro como el de los luchadores: Virgil es parte del fondo
        final = Image.new('RGBA', (chica.width + 2, chica.height + 1), (0, 0, 0, 0))
        sombra = Image.new('RGBA', chica.size, (46, 44, 58, 255))
        for dx, dy in ((0, 1), (2, 1), (1, 0)):
            final.paste(sombra, (dx, dy), alfa)
        final.paste(chica, (1, 1), alfa)
        final.save(SALIDA + 'virgil_' + nombre + '.png')

def mismo_ancho(nombres):
    """Agrega aire a la derecha para que midan lo mismo: así el cuerpo no salta al cambiar de dibujo."""
    rutas = [SALIDA + 'virgil_' + n + '.png' for n in nombres]
    imgs = [Image.open(r) for r in rutas]
    ancho = max(i.width for i in imgs)
    for ruta, img in zip(rutas, imgs):
        lienzo = Image.new('RGBA', (ancho, img.height), (0, 0, 0, 0))
        lienzo.paste(img, (0, 0))
        lienzo.save(ruta)

recortar('virgil.jpg', 4, 3, [None, None, None, 'parado',
                              'sentado', 'lame_pata', 'lame_pecho', 'acostado',
                              'dormido', 'asustado', 'corre_1', 'corre_2'])
mismo_ancho(['sentado', 'lame_pata', 'lame_pecho'])

# La caminata vino aparte, dibujada casi el doble de grande
caminata = ['camina_1', 'camina_2', 'camina_3', 'camina_4']
recortar('virgil-camina.jpg', 2, 2, caminata, ESCALA * 0.53)
mismo_ancho(caminata)
