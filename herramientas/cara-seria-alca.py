# ============================================================
#  cara-seria-alca.py  -  le pone la cara seria a los golpes de Alca
# ============================================================
#  Para la remontada (js/motor/remontada.js) Alca pelea con cara seria. Gemini dibujó la
#  guardia así (guardia_1_serio). En casi todos los golpes la cabeza es igual a la de la
#  guardia, entonces copiamos esa cara: buscamos dónde calza mejor y pegamos solo la cara.
#  Uso (después de preparar-sprites-ia.py):  python herramientas/cara-seria-alca.py
import numpy as np
from PIL import Image

CARPETA = 'assets/sprites/alca/'
abrir = lambda n: np.asarray(Image.open(CARPETA + n + '.png').convert('RGBA')).astype(int)
serio = abrir('guardia_1_serio')
CABEZA = (152, 68, 182, 92)      # x1, y1, x2, y2: pelo, oreja y ojos (para calzar una con otra)
CARA = (163, 79, 178, 98)        # lo que se copia: de las cejas al mentón


def buscar(otra):
    # prueba correr la cabeza para todos lados y se queda con donde menos difieren
    x1, y1, x2, y2 = CABEZA
    molde = serio[y1:y2, x1:x2]
    mejor = None
    for dy in range(-8, 75):
        for dx in range(-45, 60):
            zona = otra[y1 + dy:y2 + dy, x1 + dx:x2 + dx]
            if zona.shape != molde.shape:
                continue
            dif = np.abs(zona - molde).mean()
            if mejor is None or dif < mejor[0]:
                mejor = (dif, dx, dy)
    return mejor


def es_piel(p):      # piel, dientes o cachete colorado; no la manga celeste ni el buzo negro
    return (p[..., 3] > 0) & (p[..., 0] > p[..., 2] - 12) & (p[..., :3].sum(-1) > 130)


for nombre in ['caminar_1', 'salto_1', 'golpe1_1', 'golpe2_1', 'golpe3_1', 'patada_1', 'especial1_prepara']:
    otra = abrir(nombre)
    dif, dx, dy = buscar(otra)
    x1, y1, x2, y2 = CARA
    cara = serio[y1:y2, x1:x2]
    zona = otra[y1 + dy:y2 + dy, x1 + dx:x2 + dx]          # (una "ventana": si la cambio, cambia otra)
    # en la fila de abajo el dibujo original manda: ahí empiezan el cuello y los brazos
    copiar = (cara[..., 3] > 0) & (zona[..., 3] > 0) & (es_piel(cara) | (np.arange(y2 - y1)[:, None] < 14))
    copiar &= es_piel(zona) | (np.arange(y2 - y1)[:, None] < 14)
    zona[copiar] = cara[copiar]
    Image.fromarray(otra.astype(np.uint8), 'RGBA').save(CARPETA + nombre + '_serio.png', optimize=True)
    print(nombre, 'corrida', dx, dy, 'diferencia', round(dif, 1))


# Estas tienen la cabeza en otra posición: no calza la cara, así que solo les cerramos la boca.
# (x1, y1, x2, y2) = dónde está la boca; se pinta de piel y se le dibuja la línea de los labios.
for nombre, boca, labios in [('bloqueo_1', (164, 92, 170, 97), [(166, 95), (167, 95), (168, 94), (169, 94)]),
                                         ('patadaAgachada_1', (132, 157, 142, 164), [(135, 160), (136, 160), (137, 160), (138, 160), (139, 159)]),
                                         ('especial1_1', None, None)]:
    a = abrir(nombre)
    if boca:
        x1, y1, x2, y2 = boca
    else:          # la palomita: se mide desde la punta de la cabeza
        ys, xs = np.where(a[..., 3] > 0)
        ox, oy = xs.max() + 1 - 58, ys.min() - 4
        x1, y1, x2, y2 = ox + 33, oy + 28, ox + 44, oy + 46
        labios = [(ox + 37, oy + 36), (ox + 38, oy + 36), (ox + 39, oy + 35), (ox + 40, oy + 35), (ox + 41, oy + 34)]
    zona = a[y1:y2, x1:x2]
    # todo lo que no sea color piel (dientes, lengua, sombras de la boca) pasa a ser piel
    piel = np.array([244, 164, 108, 255])
    distinto = np.abs(zona - piel)[..., :3].max(-1) > 30
    # menos el contorno (lo que toca el fondo transparente) y la ropa celeste
    solido = a[..., 3] > 0
    adentro = solido & np.roll(solido, 1, 0) & np.roll(solido, -1, 0) & np.roll(solido, 1, 1) & np.roll(solido, -1, 1)
    celeste = zona[..., 2] > zona[..., 0] + 25
    zona[distinto & adentro[y1:y2, x1:x2] & ~celeste] = piel
    for x, y in labios:
        a[y, x] = [140, 78, 52, 255]
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(CARPETA + nombre + '_serio.png', optimize=True)

# la respiración de la guardia: el mismo dibujo, 1 píxel más bajito
g = Image.open(CARPETA + 'guardia_1_serio.png')
x1, y1, x2, y2 = g.getbbox()
chico = g.crop((x1, y1, x2, y2)).resize((x2 - x1, y2 - y1 - 1), Image.NEAREST)
c = Image.new('RGBA', g.size, (0, 0, 0, 0))
c.paste(chico, (x1, y1 + 1))
c.save(CARPETA + 'guardia_2_serio.png', optimize=True)
