"""Easter egg de Charlie: hace los ojos rojos y achinados de TODOS sus movimientos.

No genera un Charlie nuevo: para cada dibujo del juego crea una imagen casi toda
transparente (<dibujo>_fumado.png) que solo tiene los ojos y, si está con la boca
cerrada, la sonrisita. El juego la pinta encima del dibujo de siempre (ver
"encima" en js/personajes/charlie.js), así el cuerpo es exactamente el mismo.

Uso, desde la raíz del repositorio:   python3 herramientas/ojos-fumado.py
"""
import math
import os
from PIL import Image

CARPETA = 'assets/sprites/charlie/'

COLORES = {
    'n': (38, 26, 22),      # ceja y pestañas
    'm': (112, 66, 48),     # borde suave de la ceja y las pestañas
    's': (253, 176, 122),   # piel (tapa el ojo de antes)
    't': (232, 154, 106),   # piel un poco en sombra (arranque de la nariz)
    'p': (206, 122, 86),    # párpado caído
    'r': (214, 26, 32),     # el ojo, bien rojo
    'w': (244, 104, 98),    # brillito del ojo
    'o': (84, 8, 14),       # pupila
    'i': (238, 134, 106),   # ojera irritada
}

# El ojo de cerca y el de lejos, en una grilla de 1 letra = 1 píxel ('.' = no tocar).
OJOS = [
    '..mnnnm..',
    '.msssssss',
    '.spppptsm',
    '.nnnnnmtn',   # <- fila del punto de referencia
    '.mrworrtr',
    '..iiiis.i',
]
REF_X, REF_Y = 4, 3         # columna y fila de la grilla que cae en el punto de referencia

# dibujo: (x, y del blanco del ojo, inclinación de la cabeza en grados, ¿lleva la sonrisita?)
POSES = {
    'guardia_1': (171, 91, 0, True),
    'guardia_2': (171, 92, 0, True),
    'caminar_1': (170, 91, 0, True),
    'salto_1': (169, 118, 0, True),
    'agachado_1': (171, 122, 0, False),
    'bloqueo_1': (173, 100, 0, False),
    'golpe1_1': (168, 91, 0, False),
    'golpe2_1': (169, 91, 0, False),
    'golpeAgachado_1': (168, 133, 0, False),
    'patadaAgachada_1': (154, 158, 0, False),
    'patadaAire_1': (178, 135, 15, False),
    'emote1_1': (165, 87, 0, False),
    'emote2_1': (167, 89, 0, False),
    'emote2_2': (167, 89, 0, False),
    'emote2_3': (167, 89, 0, False),
    'especial1_A': (172, 104, 0, False),
    'especial1_B': (166, 100, 0, False),
    'especial2_vuela': (184, 183, 0, False),
    # en estos dos la cabeza mira para atrás: van espejados e inclinados
    'golpeado_1': (142, 93, 30, False, 'espejo'),
    'patada_1': (141, 94, 30, False, 'espejo'),
    # acostado boca arriba: la grilla va girada
    'tumbado_1': (99, 200, 0, False, 'acostado'),
    # festejo: acá tiene anteojos de sol, así que primero se los sacamos
    'fatality_brazos': (161, 90, 0, False, 'anteojos'),
}

# De frente, con la mano en la frente: se pinta a mano (x, y de la esquina, grilla)
A_MANO = {
    'especial2_aterriza': (163, 92, [
        '.pppp..pppp.',
        'nnnnn..nnnnn',
        '.rwor..rworm',
        '.iiii..iiii.',
    ]),
}


def pintar_ojos(capa, dibujo, x, y, grados, modo=None):
    seno = math.sin(math.radians(grados))

    def poner(px, py, letra):
        if dibujo.getpixel((px, py))[3]:            # nunca pintar afuera del personaje
            capa.putpixel((px, py), COLORES[letra] + (255,))

    if modo == 'anteojos':
        for py in range(y - 4, y + 3):
            for px in range(x - 4, x + 5):
                poner(px, py, 's')
    for fila, letras in enumerate(OJOS):
        for col, letra in enumerate(letras):
            if letra == '.':
                continue
            adelante, abajo = col - REF_X, fila - REF_Y      # respecto de la cara
            # cabeza inclinada: cada columna baja un poquito, sin deformar los píxeles
            abajo += round(adelante * seno)
            if modo == 'espejo':
                poner(x - adelante, y + abajo, letra)
            elif modo == 'acostado':
                poner(x + abajo, y - adelante, letra)
            else:
                poner(x + adelante, y + abajo, letra)


def pintar_sonrisa(capa, x, y):
    """Copia la sonrisita del dibujo guardia_fumado (ojo en 171,91) a la misma distancia del ojo."""
    fumado = Image.open(CARPETA + 'guardia_fumado.png').convert('RGBA')
    boca = fumado.crop((168, 95, 175, 101))
    capa.paste(boca, (x - 3, y + 4))


def pintar_a_mano(capa, x, y, grilla):
    for fila, letras in enumerate(grilla):
        for col, letra in enumerate(letras):
            if letra != '.':
                capa.putpixel((x + col, y + fila), COLORES[letra] + (255,))


for nombre in list(POSES) + list(A_MANO):
    dibujo = Image.open(f'{CARPETA}{nombre}.png').convert('RGBA')
    capa = Image.new('RGBA', dibujo.size, (0, 0, 0, 0))
    if nombre in POSES:
        x, y, grados, sonrisa, *modo = POSES[nombre]
        if sonrisa:
            pintar_sonrisa(capa, x, y)
        pintar_ojos(capa, dibujo, x, y, grados, *modo)
    else:
        pintar_a_mano(capa, *A_MANO[nombre])
    capa.save(f'{CARPETA}{nombre}_fumado.png')
print(f'Listo: {len(POSES) + len(A_MANO)} dibujos')
