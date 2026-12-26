# 🥊 Bancate la vuelta

Juego de pelea 2D, 1 vs 1, en la línea de los clásicos de los 90: dos luchadores, barra de vida, rounds al mejor de 3, especiales y **fatalities**.
Los luchadores son personajes originales basados en amigos (y en Rocky 🐾).

**Edición Taragüí Rock:** se pelea arriba del escenario del Taragüí Rock (Corrientes, estadio Cocomarola).

---

## ▶️ Cómo jugar

- **Online:** abrí el link de GitHub Pages del repo (Settings → Pages).
- **En tu compu:** descargá el repo y hacé doble clic en `index.html`. No hace falta instalar nada.

Se juega de a 2 en el mismo teclado, o con 2 joysticks de PS4 (conectalos y apretá cualquier botón para que el navegador los detecte).

**Modos de juego** (se eligen después del título):

- **Jugador vs Jugador** → **1 contra 1** (cada uno elige un personaje), **2 contra 2** (cada uno elige dos) o **3 contra 3** (cada uno elige tres).
- **Contra la CPU** → dificultad **Fácil / Normal / Difícil**, y después 1 contra 1, 2 contra 2 o 3 contra 3. La CPU elige sus personajes al azar.
- **2 contra 2 y 3 contra 3 son por relevos:** cuando a uno se le acaba la vida, entra el siguiente de su equipo con la vida llena y el que ganó sigue con lo que le quedó. Es un solo round largo (150 s en 2 contra 2, 210 s en 3 contra 3): gana el equipo que voltea a todos los rivales. **La reventada la hace el que voltea al último rival**, sea el primero, el segundo o el tercero de su equipo.
- **Ver los combos:** en el menú de modos, "Combos" (elegís el personaje). En la pelea, pausa → "Combos": en 1 contra 1 muestra los del personaje del que apretó; con equipos, elegís entre los tuyos. Cada personaje los tiene en su `listaCombos`.
- **Personaje al azar:** en la selección, `abajo` va al botón "Al azar" y Golpe te da uno cualquiera.
- **Llamar compañero (solo con equipos):** el que está peleando llama a uno de los que esperan en el banco (si hay dos, 50% y 50%), que cae, tira uno de sus dos especiales (también 50% y 50%) y se va. Alca también puede venir con el eructo e Ignasape19 con el tackle (ahí es un tercio cada cosa). Mientras ayuda no le pueden pegar. Se puede usar cada 20 s (al arrancar, después de 5 s). El último de cada equipo ya no tiene a quién llamar.

| Acción | Jugador 1 | Jugador 2 | Joystick PS4 |
|---|---|---|---|
| Moverse / saltar / agacharse | `W A S D` | Flechas | Palanca o cruceta |
| Golpe (3 veces = combo) | `F` | `Num 1` o `K` | ⬜ Cuadrado |
| Patada | `G` | `Num 2` o `L` | ✖ X |
| Especial 1 | `R` | `Num 4` o `I` | ⭕ Círculo |
| Especial 2 | `T` | `Num 5` o `O` | 🔺 Triángulo |
| Emotes | `1` `2` | `Num 7` `Num 8` o `8` `9` | L1 · R1 |
| Llamar compañero (con equipos) | `E` | `Num 6` o `U` | R2 |
| Cubrirse | mantener **atrás** (agachado para golpes bajos) | | |
| Pausa | `Esc` | `Esc` | Share |

- Con abajo + golpe/patada hacés los golpes agachados. En el aire, golpe y patada hacen golpes aéreos.
- Los especiales tienen una **recarga** (las barritas debajo de la vida).
- **Reventada** (el remate final, lo que en otros juegos sería la "fatality"): en el último round, cuando el rival queda mareado y aparece **¡TERMINALO!**, apretá **Especial 1 + Especial 2 juntos**.
- **El estornudo de Metralleta** (especial 1): si mantenés el botón se carga. **Nivel 1** (toque): marea. **Nivel 2** (1 segundo): llega más lejos y le devuelve al rival lo que haya tirado. **Nivel 3** (casi 2 segundos): llega todavía más lejos, lo tira al piso y se levanta mareado el doble de tiempo. Si te pegan mientras cargás, se corta; y cuanto más cargado, más tarda en recargarse (3, 5 y 9 segundos).
- **La birra de Metralleta** (emote 1): si llega a tomarla entera, recupera un 6% de vida y pega un 25% más fuerte durante 6 segundos. Hace efecto una vez cada 12 segundos.
- **Los combos de Metralleta** (seguís apretando mientras los golpes entran; si te los bloquean, no salen). Desde el cuarto golpe cada uno saca menos, hay una sola mareada por combo y ninguno saca más de un tercio de la vida:
  - *Uno, dos y abajo:* golpe, golpe, patada.
  - *El culazo:* golpe, patada, patada (se da vuelta y lo manda lejos).
  - *La vuelta de fernet:* golpe, golpe, golpe, especial 2.
  - *¡Buisss!:* especial 1 cargado al máximo, te acercás, birra, y golpe, golpe, golpe, especial 2.
  - *Salud, maestro:* golpe, golpe, especial 1 (sale cortito), te acercás, y golpe, golpe, golpe, especial 2.
- **Los combos de Rocky**:
  - *Rasguño y topetazo:* golpe, Golpe, Golpe, Especial 1.
  - *No te vas:* golpe, Golpe, Golpe, Especial 1, acercarse, Golpe, Golpe, Golpe.
  - *Te llevo puesto:* salto, Patada, Especial 1 (en el aire).
  - *Pase y gol:* golpe, Golpe, Patada, Especial 1.
  - *Con los pibes:* especial 2, acercarse, Golpe, Golpe, Golpe, Especial 1.
- **Los combos de Alca**:
  - *De jeta:* golpe, Golpe, Golpe, Especial 1.
  - *Palomita de cancha:* salto, Patada, Especial 1 (en el aire).
  - *Pelota dividida:* golpe, Golpe, Patada, Especial 1.
  - *Gracias, chicas:* especial 2 y, cuando vuelve, Especial 1.
  - *El eructo:* golpe, Patada, Patada (lo deja mareado medio segundo).
- **El aire de Alca**: si hace 3 palomitas en 9 segundos, queda un segundo sin aire y le podés pegar gratis.
- **¡Ocupado!** (emote 2 de Alca): se encierra a "estudiar" y sale pegando un 25% más fuerte durante 5 segundos. Hace efecto una vez cada 12 segundos.
- **La remontada de Alca**:
  - *Con equipos:* si queda solo contra un equipo entero (en 2 contra 2, además, con el primer rival de media vida para arriba), entra serio, con +40% de fuerza y +35% de velocidad hasta el final. En 3 contra 3 viene un ayudante cada 5 segundos.
  - *En 1 contra 1:* si lo voltean cuando iba a perder 2 a 0, se levanta con una vida que se gasta sola en 10 segundos (una vez por pelea). 50% y 50%: rompe el cartel y pelea solo con el mismo boost, o se abre la grieta y lo ayudan los tres.
  - *Los ayudantes:* **El Cuervo** (tira una estrella de facones que busca al rival, esté parado, saltando o tirado), **Don Brasa** (cae del cielo; su carpincho de brasas pasa dos veces: la segunda más grande, más rápido y marea) y **Lavatrón** (también cae del cielo; trae al rival con la manguera, aunque esté tirado o en el aire, y lo deja mareado medio segundo).
- **Los combos de Ignasape19**:
  - *Serie corta:* golpe, Golpe, Especial 1.
  - *Se lo tomó personal:* golpe, Golpe, Patada, Especial 1.
  - *Serie completa:* salto, Patada, Golpe, Golpe, Especial 1.
  - *Cámara de gas:* abajo + Patada, Especial 2.
  - *Descanso entre series:* especial 1 de lejos y, mientras está en el piso, Emote 2 (+fuerza).
  - *El tackle:* golpe, Patada, Patada (se le tira a la cintura y lo lleva al piso).
- **Los combos de Raquel**:
  - *Taconeo:* golpe, Patada, Patada, Especial 1.
  - *Clase de kung fu:* golpe, Golpe, Patada, Patada, Especial 1.
  - *Nota alta:* golpe, Golpe, Golpe, Especial 1.
  - *Entrada triunfal:* salto, Patada, Golpe, Patada, Patada, Especial 1.
  - *Todos a la mesa:* abajo + Patada, Especial 2 (según quién venga, el rival puede llegar a cubrirse).
- **Los combos de Quirce**:
  - *Bandeja:* dash adelante, Golpe, Golpe, Golpe, Especial 1.
  - *Alley-oop:* golpe, Golpe, Golpe, Especial 1.
  - *Volcada:* salto, Patada, Patada (en el aire), Golpe, Golpe, Especial 1.
  - *Triple doble:* golpe, Golpe, Especial 2, y Especial 2 dos veces más, a tiempo.
- **Los combos de Charlie**:
  - *Corte y barba:* golpe, Patada, Especial 1.
  - *Al ras:* golpe, Golpe, Golpe, Especial 1.
  - *Servicio completo:* salto, Patada, Golpe, Golpe, Especial 1.
  - *Paseo de Leroy:* especial 2, acercarse, Golpe, Golpe, Especial 1.
- **El tacle de Rocky** (especial 1) también sale **saltando**: si te agarra en el aire, te lleva puesto.
- **Los dashes de Quirce**: dos toques para **atrás** = esquive largo; dos toques para **adelante** = ataque sorpresa (y de ahí podés salir pegando); en el **aire**, dos veces **patada** = patada voladora. Si te **bloquean** cualquiera de los que pegan, Quirce queda tambaleando medio segundo: es el momento del rival para contraatacar.
- **Triple Dash de Quirce** (especial 2): si el primero pega, apretá el botón de nuevo dentro de medio segundo para el remate en el aire, y otra vez para el rodillazo. También sale **saltando**: va en diagonal hacia el rival y, si le pega, lo patea para arriba solo; de ahí sigue igual.
- **Química de Quirce** (emote 2): se toma una poción al azar: +20% de vida, velocidad x1,25 o +25% de fuerza (5 segundos). Hace efecto una vez cada 12 segundos.
- `F1` muestra las cajas de golpe (modo debug): verde = donde te pueden pegar, rojo = lo que pega.

---

## 👊 Los luchadores

| | Vida | Fuerza | Velocidad | Especial 1 | Especial 2 | Reventada |
|---|---|---|---|---|---|---|
| **Metralleta López** | 4 | 3.5 | 3 | Estornudo Metralla (marea al rival; se carga hasta 3 niveles) | Lluvia de Fernet (3 botellas derecho al rival) | ¡Dale Boca! + ¡¡CHAQUE!! ¡ACHÁ! (rayo que desintegra) |
| **Rocky** | 5 | 4 | 4 | Tacle de Hombro | Estampida (Shulei, la China y Nala) | Home run de hueso |
| **Alca** | 3 | 4 | 4 | Palomita de Boca | Ráfaga de Ganchos (agarre) | ¿Tenés mandioca, amigo? (caña con ruda, machete y piña que lo borra del mapa) |
| **Ignasape19** | 4 | 4 | 3.5 | Mancuernazo (mancuerna en arco: le pega hasta al que salta) | Pedo Tóxico (nube que saca vida 5 segundos; ojo si tira más de 6 en toda la pelea...) | ¡Súper choque! (bue, 3 insulinas como dardos y un hombrazo que lo manda a volar) |
| **Quirce** | 3.75 | 3.5 | 4.5 | Peluches de Miku (2 cargas) | Triple Dash (combo de 3 golpes si apretás a tiempo) | Concierto sorpresa (baja Miku de un portal y cae un Teto gigante) |

Cada uno tiene además su entrada, sus 2 emotes y su festejo de victoria. El press militar de Ignasape19 (emote 2) le da +20% de fuerza por 5 segundos, una vez cada 12 (ojo con el tercero de la pelea...).

---

## 📁 Cómo está organizado el código

```
bancate-la-vuelta/
├── index.html                 ← la página: el lienzo y la lista de archivos JS (en orden)
├── css/estilo.css             ← cómo se ve la página alrededor del juego
├── assets/sonidos/            ← acá van los audios cuando los tengamos
├── assets/sprites/            ← dibujos a mano de cada personaje + guías para dibujar (ver su LEEME.md)
└── js/
    ├── config.js              ← números generales (tamaño, gravedad, tiempo) y fórmulas de stats
    ├── motor/                 ← lo que comparten TODOS los personajes
    │   ├── remontada.js       ← la remontada de Alca (boost con equipos y segunda oportunidad)
    │   ├── ayudantes.js       ← El Cuervo, Don Brasa y Lavatrón
    │   ├── entrada.js         ← teclado + joysticks → "acciones" (golpe, patada, ...)
    │   ├── sonido.js          ← efectos de sonido (y dónde enchufar audios propios)
    │   ├── efectos.js         ← chispas, papelitos, textos flotantes, temblor de pantalla
    │   ├── camara.js          ← la cámara con zoom que sigue a los luchadores
    │   ├── cpu.js             ← la computadora como jugador 2 (y las 3 dificultades)
    │   ├── companero.js       ← llamar a un compañero del banco para que tire un especial (con equipos)
    │   ├── dibujo.js          ← herramientas de dibujo: colores, contorno, sombras (el "estilo sprite")
    │   ├── dibujo-humano.js   ← el muñeco articulado de los humanos: cuerpo, ropa, cara, pelo y poses base
    │   ├── dibujo-perro.js    ← el muñeco articulado de los perros (Rocky y la estampida)
    │   ├── sprites.js         ← personajes dibujados a mano cuadro por cuadro (si no hay dibujo, usa el muñeco)
    │   ├── entidades.js       ← botellas, perros de la estampida, actores de las animaciones
    │   ├── especiales.js      ← los TIPOS de especial (ráfaga, lanzamiento, embestida, nube, ...)
    │   └── luchador.js        ← el luchador: máquina de estados, física, hitbox/hurtbox
    ├── escenarios/
    │   ├── taragui-rock.js    ← escenario del Taragüí Rock (cielo, estructura, pantallas, luces)
    │   ├── costanera-corrientes.js ← la Costanera (arena) + el río (exclusivo de la reventada de Raquel)
    │   ├── patio-cardoso.js   ← el patio con pileta y Virgil, el gato que pasea por el fondo
    │   └── casa-cardoso.js    ← la calle de tierra enfrente de Casa Cardoso (Alca sale por la puerta a alentar)
    ├── personajes/            ← UN archivo por personaje (datos + sus animaciones)
    │   ├── metralleta-lopez.js
    │   ├── rocky.js
    │   ├── alca.js
    │   └── ignasape19.js
    ├── pantallas/
    │   ├── titulo.js          ← pantalla de inicio con los controles
    │   ├── modos.js           ← menú de modos: contra quién, dificultad, 1v1 o 2v2 (y Opciones)
    │   ├── opciones.js        ← volumen y escenario preferido (se guardan en el navegador)
    │   ├── seleccion.js       ← elegir personaje (o dos o tres, con equipos)
    │   ├── combos.js          ← la lista de combos de cada personaje (en el menú y en la pausa)
    │   ├── escenario.js       ← elegir dónde se pelea (después de los personajes)
    │   └── pelea.js           ← rounds, golpes, K.O., fatality y victoria
    └── main.js                ← arranca todo y corre el bucle a 60 FPS
```

### Orden recomendado para estudiarlo

1. `config.js` → lo básico de JavaScript (variables, funciones, objetos) comparado con Python.
2. `main.js` → el **bucle del juego** (leer controles → actualizar → dibujar, 60 veces por segundo).
3. `motor/entrada.js` → cómo se leen teclado y joystick.
4. `motor/luchador.js` → la **máquina de estados** y cómo se decide si un golpe pega.
5. `personajes/metralleta-lopez.js` → cómo se describe un personaje con datos.
6. `pantallas/pelea.js` → cómo se arma una pelea completa.
7. `motor/dibujo.js` → la función `pintar()`: contorno + sombra + color + brillo (el truco del "look sprite").
8. `motor/dibujo-humano.js` y `motor/dibujo-perro.js` → cómo se arman los cuerpos con ángulos (es lo más "matemático").

### Ideas clave

- **Todo se cuenta en frames** (1 frame = 1/60 s). Un golpe tiene *startup* (preparación), *active* (pega) y *recovery* (vuelve a la guardia).
- **Hurtbox / hitbox:** rectángulos. Si la hitbox de un golpe toca la hurtbox del rival, pega. Un golpe pega una sola vez.
- **Máquina de estados:** el luchador siempre está en un estado (`quieto`, `caminar`, `ataque`, `golpeado`, ...) y eso decide qué puede hacer.
- **Cámara:** el escenario entero es el "mundo" y la cámara muestra un pedazo con zoom (`Camara.ZOOM`, en `motor/camara.js`). Sigue el punto medio entre los dos luchadores, frena en los bordes del escenario y no deja que se separen más de lo que entra en pantalla. Para ver más o menos cerca, cambiá `ZOOM`.
- **CPU = joystick invisible:** la computadora no mueve al luchador directamente; cada frame decide qué botones "apretar" y los escribe donde el juego lee los controles del jugador 2 (`Entrada.actual[2]`). Así usa exactamente los mismos golpes y reglas que una persona. Las dificultades son números en `DIFICULTADES` (`motor/cpu.js`): qué tan rápido reacciona y qué tan seguido se cubre, ataca y sigue combos. Para cambiarles el nombre, tocá `nombre` ahí.
- **Equipos:** en `pantallas/pelea.js`, cada lado es una lista de luchadores (`equipos[1]`, `equipos[2]`); `l1` y `l2` son los que pelean ahora. Cuando uno cae y le queda compañero, la fase `relevo` lo cambia.
- **Personajes como datos:** el motor es uno solo; cada personaje es un archivo con números, poses y animaciones.
- **Sin imágenes:** los personajes y el escenario se dibujan con código (formas y ángulos), así que todo se puede tocar desde el código.
- **Look de sprite:** cada parte del cuerpo se pinta con borde oscuro, sombra abajo/atrás y brillo arriba/adelante (la luz viene siempre de adelante). La forma de cada uno sale de su `complexion` (hombros, panza, brazos...), así el mismo código hace a Metralleta robusto y a Alca con pancita.
- **Dibujos hechos con IA:** los tres (Metralleta, Rocky y Alca) tienen dibujos hechos con IA a partir de sus fotos en todos sus movimientos. Los originales están en `assets/sprites/<personaje>/_originales-ia/` y `herramientas/preparar-sprites-ia.py` les borra el fondo magenta y los deja del tamaño justo. Si a un personaje le falta un dibujo para algo, usa el muñeco de código. En `sprites.elegir(l)` cada personaje puede decidir qué dibujo usar en sus especiales, emotes, entrada y victoria (ver Alca).
- **Pixel art:** si un personaje tiene `pixelArt: true` en su apariencia, se dibuja en chiquito, cada píxel se pasa al color más parecido de su paleta y se agranda sin suavizar (ver "MODO PIXEL ART" en `motor/dibujo.js`). Así todas sus animaciones salen pixeladas sin dibujar cuadro por cuadro. Por ahora lo tiene Metralleta.
- **Nitidez:** el juego piensa en 960x540 pero el lienzo real es Full HD (`CONFIG.NITIDEZ = 2`). Si en alguna compu anda lento, se pone en 1.

---

## ➕ Sumar un amigo nuevo

1. Copiá `js/personajes/alca.js` como `js/personajes/nombre.js`.
2. Cambiá `id`, `nombre`, `stats`, `apariencia` (colores de piel, pelo y ropa, `peloEstilo` y `complexion`: qué tan ancho, musculoso o panzón es), golpes y especiales.
   Para los especiales elegí un `tipo` de los que hay en `motor/especiales.js`.
3. Agregá `<script src="js/personajes/nombre.js"></script>` en `index.html`, debajo de los otros personajes.
4. Listo: aparece solo en la selección.

## 🔊 Sumar audios

Guardá el archivo en `assets/sonidos/` y agregá una línea en `ARCHIVOS_DE_SONIDO` (arriba de `js/motor/sonido.js`).
Ya están previstos: `y-este` (entrada de Metralleta), `dale-boca` (fatality), `ahi-tenes` (victoria de Alca) y `ladrido` (Rocky).

---

## 📝 Pendiente / para charlar

- Audios propios (los lugares ya están preparados).
- Emotes de Alca: "Meme" y "¡Ocupado!".
- Banda tocando en el fondo del escenario.
- Modo contra la computadora.
