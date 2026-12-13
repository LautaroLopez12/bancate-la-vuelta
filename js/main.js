// ============================================================
//  main.js  -  arranca el juego y maneja el "bucle principal"
// ============================================================
//
//  Un juego es un bucle infinito que hace, 60 veces por segundo:
//     1) leer los controles
//     2) actualizar (mover todo, ver quién le pegó a quién)
//     3) dibujar
//
//  En Python sería algo como:
//     while True:
//         leer_controles(); actualizar(); dibujar(); esperar(1/60)
//
//  En el navegador no se puede hacer un while True (se congela la página),
//  así que usamos requestAnimationFrame: "avisame cuando toque dibujar
//  el próximo cuadro". Y contamos el tiempo para que la LÓGICA corra
//  siempre a 60 FPS exactos, aunque el monitor sea de 144 Hz.

const lienzo = document.getElementById('pantalla');
// El lienzo tiene más píxeles que 960x540 (ver CONFIG.NITIDEZ) para que se vea nítido
lienzo.width = ANCHO_PANTALLA * CONFIG.NITIDEZ;
lienzo.height = ALTO_PANTALLA * CONFIG.NITIDEZ;
const ctx = lienzo.getContext('2d');

// El "director": sabe en qué pantalla estamos (título, selección o pelea)
const Juego = {
  pantalla: null,
  frameGlobal: 0,

  irA(pantalla, datos) {
    this.pantalla = pantalla;
    if (pantalla.iniciar) pantalla.iniciar(datos);
  },
};

const DURACION_FRAME = 1000 / CONFIG.FPS;   // 16.67 milisegundos
let tiempoAnterior = performance.now();
let acumulado = 0;

function bucle(ahora) {
  acumulado += Math.min(ahora - tiempoAnterior, 250);   // si la pestaña estuvo dormida, no "recuperamos" de golpe
  tiempoAnterior = ahora;

  // Puede que toque correr 0, 1 o 2 pasos de lógica según el monitor
  while (acumulado >= DURACION_FRAME) {
    paso();
    acumulado -= DURACION_FRAME;
  }
  Juego.pantalla.dibujar(ctx);
  requestAnimationFrame(bucle);
}

// Un paso de lógica (1 frame)
function paso() {
  Entrada.actualizar();
  if (Entrada.usarDebug()) CONFIG.DEBUG = !CONFIG.DEBUG;
  Juego.pantalla.actualizar();
  Juego.frameGlobal++;
}

// ¡Arrancamos!
for (const pj of PERSONAJES) Sprites.cargar(pj);   // pide los dibujos a mano (si los hay)
Entrada.iniciar();
// Si el juego está metido dentro de otra página, un clic le da el foco del teclado
lienzo.addEventListener('pointerdown', () => window.focus());
Juego.irA(PantallaTitulo);
requestAnimationFrame(bucle);
