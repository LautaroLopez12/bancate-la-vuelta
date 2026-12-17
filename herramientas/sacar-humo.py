# Saca el humo "pegado" de algunos dibujos de Charlie y del porro gigante.
# Ese humo venía dentro del dibujo y se veía cortado (como un recorte de PNG); el juego
# ahora dibuja su propio humo, continuo, saliendo de las bocas y de la punta del porro.
# Uso (después de preparar-sprites-ia.py):  python3 herramientas/sacar-humo.py
import numpy as np
from PIL import Image

C = 'assets/sprites/charlie/'
BORDE = np.array([18, 12, 16])     # color del contorno que pone preparar-sprites-ia.py


def vecinos(m):
    v = m.copy()
    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        v |= np.roll(np.roll(m, dy, 0), dx, 1)
    return v


def gris(a):
    mx, mn = a[..., :3].max(-1).astype(int), a[..., :3].min(-1).astype(int)
    return (a[..., 3] > 0) & (mx - mn < 28) & (mx > 100)


def limpiar(nombre, zonas):
    # zonas: lista de (fila0, fila1, col0, col1, 'todo' o 'gris')
    a = np.asarray(Image.open(C + nombre + '.png').convert('RGBA')).copy()
    g = gris(a)
    for y0, y1, x0, x1, modo in zonas:
        caja = np.zeros(g.shape, bool); caja[y0:y1, x0:x1] = True
        if modo == 'claro':        # la tierra: todo lo clarito (la rueda es negra y violeta)
            m = (a[..., 3] > 0) & (a[..., :3].min(-1) > 105)
        else:
            m = g if modo == 'gris' else (a[..., 3] > 0)
        a[caja & m] = 0
    # el contorno que quedó suelto (sin nada adentro) también se va
    al = a[..., 3] > 0
    borde = al & (np.abs(a[..., :3].astype(int) - BORDE).sum(-1) < 8)
    for _ in range(3):
        solido = (a[..., 3] > 0) & ~borde
        suelto = borde & ~vecinos(solido)
        a[suelto] = 0
        borde &= ~suelto
    # y los puntitos sueltos que quedaron del humo (manchitas de menos de 15 píxeles)
    from scipy.ndimage import label
    grupos, n = label(a[..., 3] > 0)
    tam = np.bincount(grupos.ravel())
    a[(tam[grupos] < 15) & (grupos > 0)] = 0
    Image.fromarray(a, 'RGBA').save(C + nombre + '.png')


def fila_brasa(nombre):
    # la primera fila con la brasa naranja de la punta del porro
    a = np.asarray(Image.open(C + nombre + '.png').convert('RGBA')).astype(int)
    m = (a[..., 3] > 0) & (a[..., 0] > 200) & (a[..., 1] > 60) & (a[..., 1] < 170) & (a[..., 2] < 80)
    return int(np.where(m.any(1))[0].min())


# Charlie soplando: todo lo que está adelante de la boca
limpiar('fatality_sopla', [(225, 305, 254, 480, 'todo')])
# Charlie fumando: la nube de arriba de la cabeza
limpiar('fatality_fuma', [(0, 110, 150, 320, 'gris'), (0, 110, 186, 320, 'todo')])
# el porro: el humo de arriba de la brasa (y el del soplido, adelante de la boca)
for n in ['porro_1', 'porro_2', 'porro_sopla', 'porro_brazos']:
    limpiar(n, [(0, fila_brasa(n) - 1, 0, 480, 'todo'), (0, fila_brasa(n) + 2, 0, 480, 'gris')])
limpiar('porro_sopla', [(262, 352, 242, 480, 'gris'), (262, 352, 262, 480, 'todo')])
# la moto llegando: la nube de tierra de atrás de la rueda (ahora el juego dibuja las marcas del derrape)
limpiar('entrada_1', [(320, 400, 100, 152, 'todo'), (386, 400, 140, 225, 'claro'), (330, 400, 140, 157, 'claro'), (372, 390, 150, 166, 'claro')])
print('humo sacado')
