# Sprites de Metralleta López (dibujados a mano)

Acá van los dibujos cuadro por cuadro de Metralleta. Mientras una animación no esté
dibujada, el juego usa el muñeco de código, así que se pueden ir sumando de a una.

## Reglas de cada imagen

- **Tamaño:** 320 x 240 píxeles, fondo transparente, PNG.
- **Mirando a la derecha** (el juego lo da vuelta solo cuando mira a la izquierda).
- **Pies en el ancla:** x = 160, y = 232 (la crucecita rosa de las guías).
- **Escala:** 2 píxeles = 1 unidad del juego. Metralleta mide unos 170 píxeles de alto.
- **Nombre:** `<animación>_<cuadro>.png`, empezando en 1. Ejemplo: `guardia_1.png`, `guardia_2.png`.

## Cómo dibujar

1. Abrí una guía de la carpeta `_guias/` (por ejemplo `_guias/guardia_1.png`) en un programa de
   pixel art: **Piskel** (gratis, en el navegador), **LibreSprite** (gratis) o **Aseprite**.
2. Poné la guía en una capa de abajo, medio transparente, y dibujá encima en otra capa.
3. Borrá la capa de la guía y exportá solo tu dibujo, con el mismo nombre, en esta carpeta.
4. En `js/personajes/metralleta-lopez.js`, dentro de `sprites.animaciones`, anotá la animación:
   `guardia: { cuadros: 4 },`

`_guias/_todas_juntas.png` muestra todas las poses de una vez.

## Look (de sus fotos)

Rulos cortos y oscuros, piel morena, cejas gruesas, remera negra con una estampita roja y amarilla
en el pecho, correa de un bolsito cruzado, jean celeste clarito, zapatillas blancas.

Colores base: piel `#c68a5e` · pelo `#1c1511` · remera `#26262c` · jean `#5b7fae` ·
zapatillas `#ecebe6` · estampa `#d8402f` y `#f2c94c`.

Para que quede como los juegos de los 90: borde oscuro de 1 píxel, 3 o 4 tonos por color
(sombra fuerte, sombra, color, brillo) y la luz viniendo de adelante y arriba.

## Animaciones y cuántos cuadros lleva cada una

| Animación | Cuadros | Qué es |
|---|---|---|
| `guardia` | 4 | Quieto en guardia, respirando |
| `caminar` | 6 | Caminando (adelante; para atrás se pasa al revés) |
| `agachado` | 1 | Agachado en guardia |
| `salto` | 3 | Salto: subiendo, arriba, bajando |
| `bloqueo` | 1 | Cubriéndose parado |
| `bloqueoBajo` | 1 | Cubriéndose agachado |
| `golpe1` | 3 | Piña 1 del combo (jab) |
| `golpe2` | 3 | Piña 2 del combo (cross) |
| `golpe3` | 4 | Remate del combo (gancho de abajo) |
| `patada` | 3 | Patada baja de taekwondo |
| `golpeAgachado` | 2 | Piña agachado |
| `patadaAgachada` | 3 | Barrida |
| `golpeAire` | 2 | Piña en el aire |
| `patadaAire` | 2 | Patada en el aire |
| `especial1` | 4 | Especial 1 (preparación y ataque) |
| `especial2` | 4 | Especial 2 |
| `golpeado` | 2 | Recibe un golpe |
| `mareado` | 2 | Mareado |
| `volando` | 2 | Sale volando |
| `tumbado` | 1 | En el piso |
| `levantarse` | 2 | Se levanta |
| `emote1` | 3 | Emote 1 |
| `emote2` | 3 | Emote 2 |
| `entrada` | 4 | Entrada al principio de la pelea |
| `victoria` | 3 | Festejo cuando gana |
