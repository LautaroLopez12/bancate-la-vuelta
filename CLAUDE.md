# Bancate la vuelta

Juego de pelea 2D (1v1, 2v2 y 3v3 por relevos, o contra la CPU) con personajes originales basados en amigos de Lautaro.
Lautaro sabe Python procedural y está aprendiendo JavaScript: explicale el código comparándolo con Python.

## Tecnología y cómo se prueba
- HTML + CSS + JavaScript puro sobre un canvas. Sin librerías, sin instalación y sin compilar.
- Se abre con doble clic en `index.html`. `F1` en el juego muestra las cajas de golpe.
- Online: https://lautarolopez12.github.io/bancate-la-vuelta/ (lo que entra a `main` se publica automáticamente).

## Archivos principales
- `index.html`: carga los JS en orden. Un archivo nuevo se agrega ahí, después de los que usa.
- `js/config.js`: números generales y fórmulas de stats. `js/main.js`: bucle a 60 FPS.
- `js/motor/`: lo que comparten todos (`luchador.js` estados y golpes, `especiales.js`, `sprites.js`, `cpu.js`).
- `js/personajes/`: un archivo por personaje. `js/escenarios/` y `js/pantallas/`: lo mismo para cada escenario y pantalla.
- `assets/sprites/<personaje>/`: dibujos. `herramientas/`: scripts de Python que los preparan.
- `README.md`: controles, stats y mapa del código. Actualizalo si el cambio lo deja viejo.

## Estilo
- Pixel art semi-realista con contorno oscuro. Cuadros PNG transparentes, casi todos de 320x240 con los pies en (160, 232).
- Código, comentarios y textos en español rioplatense. Los tiempos se cuentan en frames (60 = 1 segundo).
- En pantalla el remate final se llama "Reventada", nunca "Fatality".

## Qué no tocar
- `assets/sprites/*/_originales-ia/`, `assets/referencias/` y `.nojekyll`.
- Stats, habilidades y looks de los personajes: los decide Lautaro.
- No copiar personajes, nombres, sprites, música ni escenarios de otros juegos, salvo lo que Lautaro ya eligió.

## Reglas
- Respondeme en español y corto.
- Hacé solo lo que pido; otras mejoras, mencionalas en una línea.
- Usá la solución más simple y no agregues librerías sin necesidad.
- Editá solo la parte que cambia, sin reescribir archivos enteros.
- Probá el cambio antes de decir que está listo.
- No inventes precios, teléfonos ni direcciones.
- No borres ni publiques nada sin preguntarme.
