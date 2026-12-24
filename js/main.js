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

  // Igual que irA, pero la pantalla se oscurece, cambia y se vuelve a aclarar.
  // Se usa al entrar a la pelea. Es muy barato: un rectángulo negro encima de todo.
  FUNDIDO: 18,          // frames que tarda en oscurecerse (y otros tantos en aclararse)
  fundido: null,        // { frame, pantalla, datos } mientras hay un fundido en marcha

  irConFundido(pantalla, datos) {
    this.fundido = { frame: 0, pantalla, datos };
  },

  actualizarFundido() {
    const f = this.fundido;
    if (!f) return;
    f.frame++;
    if (f.frame === this.FUNDIDO) this.irA(f.pantalla, f.datos);   // en el momento más oscuro, cambiamos
    if (f.frame >= this.FUNDIDO * 2) this.fundido = null;
  },

  dibujarFundido(ctx) {
    const f = this.fundido;
    if (!f) return;
    // sube de 0 a 1 (se oscurece) y después baja de 1 a 0 (se aclara)
    const opacidad = f.frame < this.FUNDIDO ? f.frame / this.FUNDIDO : 2 - f.frame / this.FUNDIDO;
    ponerEscala(ctx, 1);
    ctx.fillStyle = `rgba(0,0,0,${limitar(opacidad, 0, 1)})`;
    ctx.fillRect(0, 0, ANCHO_PANTALLA, ALTO_PANTALLA);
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
  borrarPantalla();
  Juego.pantalla.dibujar(ctx);
  Juego.dibujarFundido(ctx);
  requestAnimationFrame(bucle);
}

// Un paso de lógica (1 frame)
function paso() {
  Entrada.actualizar();
  if (Entrada.usarDebug()) CONFIG.DEBUG = !CONFIG.DEBUG;
  Juego.pantalla.actualizar();
  Juego.actualizarFundido();
  Juego.frameGlobal++;
}

// Antes de cada cuadro dejamos el lienzo en negro y "como nuevo" (sin transparencia ni
// mezcla de colores que haya quedado de antes). Así nunca quedan restos del cuadro
// anterior, aunque algo no se dibuje (ver imagenEstaticaDe en config.js).
function borrarPantalla() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
}

// ¡Arrancamos!
for (const pj of PERSONAJES) Sprites.cargar(pj);   // pide los dibujos a mano (si los hay)
Sprites.cargar(AYUDANTES);                          // y los de los ayudantes de la remontada
Entrada.iniciar();
Opciones.cargar();                                  // volumen y escenario guardados
// Si el juego está metido dentro de otra página, un clic le da el foco del teclado
lienzo.addEventListener('pointerdown', () => window.focus());
Juego.irA(PantallaTitulo);
requestAnimationFrame(bucle);
