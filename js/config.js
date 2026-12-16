// ============================================================
//  config.js  -  números generales del juego y funciones útiles
// ============================================================
//
//  JS vs Python, lo básico que vas a ver en todo el código:
//   - `const x = 5;`  es una variable que no se reasigna.  `let x = 5;` sí se puede cambiar.
//   - Las llaves { } reemplazan a la sangría de Python. El ; al final es opcional pero prolijo.
//   - Un "objeto" { clave: valor } es como un diccionario de Python, pero se lee con punto:
//       CONFIG.ANCHO  es lo mismo que  CONFIG["ANCHO"]
//   - `function nombre(a, b) { return a + b; }`  ==  `def nombre(a, b): return a + b`
//   - Comentarios con //  (en Python eran con #)
//
//  El juego "piensa" en una pantalla chiquita de 480x270 píxeles (estilo retro)
//  y después la agranda x2 para mostrarla. Por eso todos los números de
//  posiciones y tamaños están en esa escala.

const CONFIG = {
  ANCHO: 480,            // ancho del mundo (en píxeles "retro")
  ALTO: 270,             // alto del mundo
  ESCALA: 2,             // cuánto se agranda al mostrarse (480x270 -> 960x540)
  NITIDEZ: 2,            // píxeles reales por cada píxel de 960x540. Con 2 el lienzo es Full HD (1920x1080)
                         // y los personajes se ven nítidos en pantalla grande. Si una compu anda lenta, poné 1.
  SUELO: 238,            // altura (y) del piso del escenario. En pantallas, y crece hacia ABAJO.
  BORDE_IZQ: 18,         // hasta dónde puede caminar un luchador
  BORDE_DER: 462,
  GRAVEDAD: 0.42,        // cuánto acelera hacia abajo cada frame
  FPS: 60,               // la lógica corre a 60 cuadros por segundo FIJOS
  TIEMPO_ROUND: 99,      // segundos por round
  ROUNDS_PARA_GANAR: 2,  // al mejor de 3
  ROUNDS_2V2: 1,         // en 2 contra 2 y 3 contra 3: un solo round (hay que voltear a todo el equipo rival)
  TIEMPO_ROUND_2V2: 150, // ...con más tiempo, porque son 4 luchadores
  TIEMPO_ROUND_3V3: 210, // y en 3 contra 3 todavía más, porque son 6
  ENFRIAMIENTO_COMPANERO: 1200,   // con equipos: frames de espera entre llamadas al compañero (20 segundos)
  ESPERA_INICIAL_COMPANERO: 300,  // ...y al arrancar la pelea hay que esperar 5 segundos
  ENFRIAMIENTO_1: 180,   // frames de espera entre usos del especial 1 (3 segundos)
  ENFRIAMIENTO_2: 360,   // frames de espera del especial 2 (6 segundos)
  DEBUG: false,          // F1 lo prende: muestra las cajas de golpe
};

// ------------------------------------------------------------
//  Cómo se pasan los stats (escala 1 a 5) a números del juego
// ------------------------------------------------------------
//  Así, si un día querés retocar el balance, cambiás estas 3 fórmulas
//  y afecta a todos los personajes por igual.

function statAVida(stat) {
  return 550 + 150 * stat;          // 3 -> 1000,  4 -> 1150,  5 -> 1300
}

function statAFuerza(stat) {
  return 0.7 + 0.1 * stat;          // multiplicador de daño: 3 -> x1.0,  4 -> x1.1
}

function statAVelocidad(stat) {
  return 1.0 + 0.3 * stat;          // píxeles por frame al caminar: 3 -> 1.9,  4 -> 2.2
}

// Tamaño de la pantalla en el que se piensa la interfaz (barras de vida, textos)
const ANCHO_PANTALLA = CONFIG.ANCHO * CONFIG.ESCALA;   // 960
const ALTO_PANTALLA = CONFIG.ALTO * CONFIG.ESCALA;     // 540

// Elige "en qué escala dibujamos" de acá en adelante.
//   ponerEscala(ctx, CONFIG.ESCALA)  -> dibujar en el mundo de 480x270
//   ponerEscala(ctx, 1)              -> dibujar en la pantalla de 960x540
// Le suma la NITIDEZ, así nadie más tiene que acordarse de ella.
function ponerEscala(ctx, escala, dx = 0, dy = 0) {
  const n = CONFIG.NITIDEZ;
  ctx.setTransform(escala * n, 0, 0, escala * n, dx * n, dy * n);
}

// ------------------------------------------------------------
//  La "imagen estática" de un escenario (lo que no se mueve: estadio, piso, puente...)
// ------------------------------------------------------------
// Se dibuja UNA vez en un lienzo aparte (bien grande, para que se vea nítido) y después
// se copia cada frame. Pero ojo: si la compu se queda corta de memoria de video, o la
// ventana del juego queda escondida un rato (ej: al cambiar de ventana para sacar una
// captura), el navegador puede "tirar" ese lienzo y dejarlo vacío ("context lost").
// Si pasaba eso, el escenario dejaba de borrarse: el piso se lavaba con las luces y
// los luchadores dejaban un caminito de copias. Por eso pedimos la imagen con esta
// función: si el navegador la tiró, la volvemos a dibujar.
function imagenEstaticaDe(escenario) {
  const img = escenario.imagenEstatica;
  const ctxImg = img && img.getContext && img.getContext('2d');
  const perdida = ctxImg && ctxImg.isContextLost && ctxImg.isContextLost();
  if (!img || perdida) {
    const nueva = escenario.crearImagenEstatica();
    // el navegador avisa cuando la tira: la marcamos para rehacerla en el próximo frame
    // (y cuando la "devuelve", viene vacía: también hay que rehacerla)
    const olvidar = () => { if (escenario.imagenEstatica === nueva) escenario.imagenEstatica = null; };
    nueva.addEventListener('contextlost', olvidar);
    nueva.addEventListener('contextrestored', olvidar);
    escenario.imagenEstatica = nueva;
  }
  return escenario.imagenEstatica;
}

// ------------------------------------------------------------
//  Funciones matemáticas chiquitas que se usan en todos lados
// ------------------------------------------------------------

// Deja un número dentro de un rango (como max(min(v, maximo), minimo) en Python)
function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

// Mezcla entre a y b. t=0 da a, t=1 da b, t=0.5 da la mitad.
function mezclar(a, b, t) {
  return a + (b - a) * t;
}

// Número al azar entre minimo y maximo (como random.uniform de Python)
function azar(minimo, maximo) {
  return minimo + Math.random() * (maximo - minimo);
}

// ¿Se tocan dos rectángulos?  Cada uno es { x, y, w, h } (w = ancho, h = alto)
// Es LA función más importante de un juego de pelea: así se decide si un golpe pega.
function rectsSeTocan(a, b) {
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y;
}

// Suaviza una animación (empieza y termina lento). t va de 0 a 1.
function suave(t) {
  t = limitar(t, 0, 1);
  return t * t * (3 - 2 * t);
}
