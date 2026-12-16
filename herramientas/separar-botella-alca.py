# ============================================================
#  separar-botella-alca.py  -  separa la botella de caña del dibujo de Alca
# ============================================================
#  En el dibujo de Gemini "fatality_tira" Alca ya tiene la botella saliendo de la mano.
#  Para que la botella VUELE (y no queden dos botellas: la del dibujo y la del código),
#  este script la recorta del dibujo y la guarda sola:
#     fatality_tira_vacia.png  -> Alca sin la botella (la mano ya la soltó)
#     fatality_botella.png     -> la botella sola, centrada en un cuadrado chiquito
#  Uso:  python herramientas/separar-botella-alca.py
from collections import deque
from PIL import Image

CARPETA = 'assets/sprites/alca/'
dibujo = Image.open(CARPETA + 'fatality_tira.png').convert('RGBA')
px = dibujo.load()
W, H = dibujo.size

# La botella es una "isla" de píxeles separada de la mano: la buscamos a partir
# de un punto del medio de la botella (relleno por inundación, como el balde de Paint).
SEMILLA = (123, 90)
LIMITE_X = 138          # la mano empieza un poco más a la derecha: no pasamos de acá
isla = set()
cola = deque([SEMILLA])
while cola:
    x, y = cola.popleft()
    if (x, y) in isla or not (0 <= x < LIMITE_X and 0 <= y < H) or px[x, y][3] == 0:
        continue
    isla.add((x, y))
    cola.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])

xs = [p[0] for p in isla]; ys = [p[1] for p in isla]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
lado = max(x1 - x0, y1 - y0) + 3
botella = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
cx, cy = (x0 + x1) // 2, (y0 + y1) // 2          # centro de la botella en el dibujo
for (x, y) in isla:
    botella.putpixel((x - cx + lado // 2, y - cy + lado // 2), px[x, y])
    px[x, y] = (0, 0, 0, 0)                      # y la borramos del dibujo de Alca
botella.save(CARPETA + 'fatality_botella.png')
dibujo.save(CARPETA + 'fatality_tira_vacia.png')
print('botella', len(isla), 'pixeles, centro en el dibujo', (cx, cy), 'tamaño', lado)
