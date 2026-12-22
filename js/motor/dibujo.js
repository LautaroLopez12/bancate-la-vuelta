// ============================================================
//  dibujo.js  -  herramientas de dibujo que usan todos los cuerpos
// ============================================================
//
//  No usamos imágenes: los personajes se dibujan con código, como un
//  muñeco articulado (un "rig"). Este archivo tiene las herramientas;
//  los cuerpos están en:
//     dibujo-humano.js  ->  Metralleta, Alca (y los amigos que vengan)
//     dibujo-perro.js   ->  Rocky y los perros de la estampida
//
//  EL ESTILO "SPRITE" (lo que hace que se vean lindos)
//  Cada parte del cuerpo (un brazo, el torso, un zapato...) se pinta
//  con la función pintar(), que hace 4 pasos, como un dibujante:
//     1) CONTORNO: un borde oscuro alrededor (del mismo color, pero
//        muy oscuro). Es lo que hace que la figura "se despegue" del fondo.
//     2) SOMBRA: toda la parte se pinta en un tono más oscuro.
//     3) COLOR: encima va el color normal, corrido un poquito hacia la luz.
//        Lo que queda sin tapar, abajo y atrás, es la sombra.
//     4) BRILLO: un filito más claro del lado de donde viene la luz.
//  La luz viene siempre de ADELANTE y ARRIBA del personaje.
//
//  CONVENCIÓN DE ÁNGULOS (en grados):
//    0   = la parte cuelga derecho hacia abajo
//    90  = apunta hacia ADELANTE (hacia donde mira el personaje)
//    -90 = apunta hacia ATRÁS
//    180 = apunta hacia arriba
//  El personaje siempre se dibuja mirando a la derecha; si mira a la
//  izquierda, se "espeja" la imagen entera.

const GRADOS = Math.PI / 180;

// Punta de un segmento que sale de (x, y) con cierto ángulo y largo
function segmento(x, y, anguloGrados, largo) {
  const a = anguloGrados * GRADOS;
  return { x: x + Math.sin(a) * largo, y: y + Math.cos(a) * largo };
}

// Dibuja una línea gruesa con puntas redondas
function linea(ctx, a, b, grosor, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function circulo(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  ctx.fill();
}

function elipse(ctx, x, y, rx, ry, rot, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

// ------------------------------------------------------------
//  Colores
// ------------------------------------------------------------

// Pasa un color "#rrggbb" o "rgb(r,g,b)" a una lista [r, g, b]
function aRGB(color) {
  if (color[0] === '#') {
    const n = parseInt(color.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return color.match(/[\d.]+/g).slice(0, 3).map(Number);
}

function deRGB(r, g, b) {
  return `rgb(${limitar(Math.round(r), 0, 255)},${limitar(Math.round(g), 0, 255)},${limitar(Math.round(b), 0, 255)})`;
}

// Oscurece o aclara un color. factor < 1 oscurece, > 1 aclara.
function tono(color, factor) {
  const [r, g, b] = aRGB(color);
  return deRGB(r * factor, g * factor, b * factor);
}

// Mezcla dos colores: t=0 -> color1, t=1 -> color2 (como mezclar pintura)
function mezclarColor(color1, color2, t) {
  const a = aRGB(color1), b = aRGB(color2);
  return deRGB(mezclar(a[0], b[0], t), mezclar(a[1], b[1], t), mezclar(a[2], b[2], t));
}

// Los 4 tonos de una parte del cuerpo a partir de su color
const ESTILO = {
  grosorContorno: 1.25,       // ancho del borde oscuro (en píxeles del mundo, antes de escalar)
  colorTinta: '#0b0710',       // el "negro" del contorno (un violeta muy oscuro queda mejor que el negro puro)
  colorSombra: '#1a0f2e',      // las sombras tiran a violeta, como la luz del escenario
  colorBrillo: '#fff4e0',      // el brillo tira a cálido
};

function paleta(color) {
  return {
    contorno: mezclarColor(color, ESTILO.colorTinta, 0.78),
    sombra: mezclarColor(color, ESTILO.colorSombra, 0.38),
    base: color,
    brillo: mezclarColor(color, ESTILO.colorBrillo, 0.28),
    sombraProfunda: mezclarColor(color, ESTILO.colorSombra, 0.62),
  };
}

// ------------------------------------------------------------
//  pintar(): el corazón del estilo. Ver la explicación de arriba.
// ------------------------------------------------------------
//  trazar = una función que arma el CAMINO (la silueta) de la parte,
//           sin pintarlo. pintar() la llama varias veces.
//  op (opcional):
//     contorno: false     -> sin borde
//     sombra: 1.4         -> cuánto se corre el color (más = más sombra)
//     brillo: 0.9         -> ancho del filo de brillo (0 = sin brillo)
//     detalle(ctx, pal)   -> dibuja cosas ADENTRO de la parte (costuras, rayas...)
//                            sin salirse del borde
function pintar(ctx, trazar, color, op = {}) {
  const pal = paleta(color);
  const despSombra = op.sombra !== undefined ? op.sombra : 1.4;
  const anchoBrillo = op.brillo !== undefined ? op.brillo : 0.9;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1) contorno
  if (op.contorno !== false) {
    ctx.beginPath(); trazar(ctx);
    ctx.lineWidth = ESTILO.grosorContorno * 2;
    ctx.strokeStyle = pal.contorno;
    ctx.stroke();
  }
  // 2) sombra (toda la parte)
  ctx.beginPath(); trazar(ctx);
  ctx.fillStyle = ESTILO.detallado ? pal.sombraProfunda : pal.sombra;
  ctx.fill();
  ctx.clip();   // de acá en adelante no se pinta nada fuera de la parte

  // 2b) en modo detallado: la sombra va en dos escalones (profunda en el borde, media adentro),
  //     como los sprites pintados a mano
  if (ESTILO.detallado) {
    ctx.save();
    ctx.translate(despSombra * 0.35, -despSombra * 0.6);
    ctx.beginPath(); trazar(ctx);
    ctx.fillStyle = pal.sombra;
    ctx.fill();
    ctx.restore();
  }

  // 3) color base corrido hacia la luz (adelante y arriba)
  ctx.save();
  ctx.translate(despSombra * 0.55, -despSombra);
  ctx.beginPath(); trazar(ctx);
  ctx.fillStyle = pal.base;
  ctx.fill();
  ctx.restore();

  // 4) brillo: lo que queda de la parte si la corremos hacia la sombra
  if (anchoBrillo > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-1000, -1000, 2000, 2000);
    ctx.translate(-anchoBrillo * 0.6, anchoBrillo);
    trazar(ctx);
    ctx.restore();
    ctx.save();
    ctx.clip('evenodd');
    ctx.beginPath(); trazar(ctx);
    ctx.fillStyle = pal.brillo;
    ctx.fill();
    ctx.restore();
  }

  if (op.detalle) op.detalle(ctx, pal);
  ctx.restore();
}

// ------------------------------------------------------------
//  Siluetas que se usan mucho
// ------------------------------------------------------------

// Un "miembro" (brazo, pierna, pata): va de a hasta b, con un grosor en
// cada punta (ra, rb) y un bulto opcional en el medio (el músculo).
// bultoAdelante / bultoAtras: cuánto se "infla" de cada lado.
function caminoMiembro(a, b, ra, rb, bultoAdelante = 0, bultoAtras = 0, dondeBulto = 0.4) {
  return (ctx) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    const largo = Math.hypot(dx, dy) || 0.001;
    const ux = dx / largo, uy = dy / largo;   // dirección del hueso
    const nx = -uy, ny = ux;                  // perpendicular
    const ang = Math.atan2(ny, nx);
    const m = { x: a.x + dx * dondeBulto, y: a.y + dy * dondeBulto };
    const rm = mezclar(ra, rb, dondeBulto);
    // El lado "-n" es el de adelante cuando el miembro cuelga (bíceps, cuádriceps);
    // como gira junto con el hueso, el músculo siempre queda del lado correcto.
    const bA = bultoAtras, bB = bultoAdelante;
    ctx.moveTo(a.x + nx * ra, a.y + ny * ra);
    ctx.quadraticCurveTo(m.x + nx * (rm + bA) * 1.15, m.y + ny * (rm + bA) * 1.15, b.x + nx * rb, b.y + ny * rb);
    ctx.arc(b.x, b.y, rb, ang, ang + Math.PI, true);
    ctx.quadraticCurveTo(m.x - nx * (rm + bB) * 1.15, m.y - ny * (rm + bB) * 1.15, a.x - nx * ra, a.y - ny * ra);
    ctx.arc(a.x, a.y, ra, ang + Math.PI, ang, true);
    ctx.closePath();
  };
}

function caminoCirculo(x, y, r) {
  return (ctx) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); };
}

function caminoElipse(x, y, rx, ry, rot = 0) {
  return (ctx) => {
    ctx.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx);
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  };
}

// Una figura hecha de puntos unidos con curvas suaves (para torsos, cabezas, cuerpos de perro)
// puntos = [[x, y], [x, y], ...] en orden, dando la vuelta a la figura.
function caminoSuave(puntos) {
  return (ctx) => {
    const n = puntos.length;
    const medio = (i) => {
      const a = puntos[i % n], b = puntos[(i + 1) % n];
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    };
    const inicio = medio(n - 1);
    ctx.moveTo(inicio[0], inicio[1]);
    for (let i = 0; i < n; i++) {
      const m = medio(i);
      ctx.quadraticCurveTo(puntos[i][0], puntos[i][1], m[0], m[1]);
    }
    ctx.closePath();
  };
}

// Como caminoSuave, pero algunos tramos se "inflan" hacia afuera formando
// bultos (sirve para pelo con rulos, ondas o pelaje).
// puntos = [[x, y, bulto], ...]: el bulto es cuánto se infla el tramo que LLEGA a ese punto.
// centro = un punto de adentro de la figura (para saber cuál es "afuera").
function caminoBultos(puntos, centro) {
  return (ctx) => {
    const n = puntos.length;
    ctx.moveTo(puntos[0][0], puntos[0][1]);
    for (let i = 1; i <= n; i++) {
      const a = puntos[i - 1], b = puntos[i % n];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const bulto = b[2] || 0;
      let ox = mx - centro.x, oy = my - centro.y;
      const d = Math.hypot(ox, oy) || 1;
      ox /= d; oy /= d;
      ctx.quadraticCurveTo(mx + ox * bulto, my + oy * bulto, b[0], b[1]);
    }
    ctx.closePath();
  };
}

// Mezcla dos poses: t=0 -> poseA, t=1 -> poseB.
// Los números se interpolan; lo que no es número (ej: 'puno') se toma de la que "pesa" más.
function mezclarPoses(poseA, poseB, t) {
  const resultado = Object.assign({}, poseA);
  for (const clave in poseB) {
    const a = poseA[clave], b = poseB[clave];
    if (typeof b === 'number') {
      resultado[clave] = mezclar(typeof a === 'number' ? a : 0, b, t);
    } else if (t >= 0.5 || a === undefined) {
      resultado[clave] = b;
    }
  }
  return resultado;
}

// ============================================================
//  MODO PIXEL ART (estilo juegos de pelea de los 90)
// ============================================================
//  Si un personaje tiene  apariencia.pixelArt = true , no se dibuja directo
//  en la pantalla. Se hace así:
//    1) Se dibuja en un "lienzo borrador" chiquito, de baja resolución.
//    2) Cada píxel de ese borrador se pasa al color más parecido de la
//       PALETA del personaje (pocos colores, como las consolas viejas).
//       Así desaparecen los bordes suaves y queda "pixelado" de verdad.
//    3) Alrededor de la silueta se agrega un borde oscuro de 1 píxel.
//    4) Se pega en la pantalla agrandado SIN suavizar (cada píxel = un cuadradito).
//  Como el muñeco sigue siendo el mismo rig de ángulos, TODAS las animaciones
//  (golpes, especiales, fatality) salen en pixel art sin dibujar cuadro por cuadro.

const PIXEL_ART = {
  tamPixel: 2,        // cuántos píxeles de 960x540 mide cada "pixelito" del sprite (2 -> 4 píxeles reales en Full HD)
  colorBorde: [16, 9, 20],
  borrador: null,
  paletas: new Map(),  // paletas ya armadas (para no recalcularlas cada frame)
};

// Colores que aparecen en cualquier cara/mano y no están en la apariencia
const COLORES_FIJOS = ['#f4ede4', '#3a2416', '#1a0f12', '#5a1620', '#ffffff', '#c8342a', '#e8e8e8', '#f2c94c',
                       '#1f4a2a', '#e9e2c9', '#b8222c', '#d9b44a', '#121218', '#ffd200', '#d8402f'];

// Arma la paleta de un personaje a partir de los colores de su apariencia:
// cada color con sus 4 tonos (contorno, sombra, base, brillo) y su versión "de atrás".
function paletaPixel(ap) {
  const colores = Object.values(ap).filter((v) => typeof v === 'string' && (v[0] === '#' || v.startsWith('rgb(')));
  const clave = colores.join('|');
  if (PIXEL_ART.paletas.has(clave)) return PIXEL_ART.paletas.get(clave);
  const lista = [];
  for (const c of colores.concat(ap.coloresExtra || [], COLORES_FIJOS)) {
    for (const base of [c, mezclarColor(c, ESTILO.colorSombra, 0.38)]) {
      const pal = paleta(base);
      for (const t of [pal.contorno, pal.sombraProfunda, pal.sombra, pal.base, pal.brillo]) lista.push(aRGB(t));
    }
  }
  const resultado = { lista, cache: new Map() };
  PIXEL_ART.paletas.set(clave, resultado);
  return resultado;
}

// El color de la paleta más parecido a (r, g, b). Guarda el resultado para no repetir la cuenta.
function colorMasParecido(pal, r, g, b) {
  const clave = (r << 16) | (g << 8) | b;
  let c = pal.cache.get(clave);
  if (c) return c;
  let mejor = null, menor = Infinity;
  for (const p of pal.lista) {
    // distancia "con peso": el ojo nota más el verde que el azul
    const d = 2 * (p[0] - r) ** 2 + 4 * (p[1] - g) ** 2 + 3 * (p[2] - b) ** 2;
    if (d < menor) { menor = d; mejor = p; }
  }
  pal.cache.set(clave, mejor);
  return mejor;
}

// Dibuja algo (la función "dibujar") en modo pixel art.
// (x, y) = los pies del personaje; ancho y alto = el espacio que puede ocupar (en unidades del mundo).
function dibujarPixelado(ctx, x, y, ancho, alto, ap, dibujar) {
  const m = ctx.getTransform();
  const pxPorUnidad = Math.hypot(m.a, m.b);                      // píxeles reales por unidad del mundo
  const R = pxPorUnidad / ((ap.tamPixel || PIXEL_ART.tamPixel) * CONFIG.NITIDEZ);  // pixelitos del sprite por unidad
  const W = Math.ceil(ancho * R), H = Math.ceil(alto * R * 1.2);
  if (!PIXEL_ART.borrador) PIXEL_ART.borrador = document.createElement('canvas');
  const borrador = PIXEL_ART.borrador;
  if (borrador.width < W || borrador.height < H) { borrador.width = Math.max(W, borrador.width); borrador.height = Math.max(H, borrador.height); }
  const b = borrador.getContext('2d', { willReadFrequently: true });

  // 1) dibujar en chiquito
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.clearRect(0, 0, W, H);
  b.setTransform(R, 0, 0, R, Math.round(W / 2) - x * R, Math.round(alto * R) - y * R);
  ESTILO.detallado = !!ap.detallado;   // sombreado en más capas y detalles finos (ver pintar)
  dibujar(b);
  ESTILO.detallado = false;

  // 2) cada píxel al color más parecido de la paleta (y nada de semitransparencias)
  const img = b.getImageData(0, 0, W, H);
  const d = img.data;
  const pal = paletaPixel(ap);
  const lleno = new Uint8Array(W * H);
  for (let i = 0, p = 0; p < W * H; p++, i += 4) {
    if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
    const c = colorMasParecido(pal, d[i], d[i + 1], d[i + 2]);
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    lleno[p] = 1;
  }
  // 3) borde oscuro de 1 pixelito alrededor de la silueta
  const [br, bg, bb] = PIXEL_ART.colorBorde;
  for (let yy = 0; yy < H; yy++) {
    for (let xx = 0; xx < W; xx++) {
      const p = yy * W + xx;
      if (lleno[p]) continue;
      if ((xx > 0 && lleno[p - 1]) || (xx < W - 1 && lleno[p + 1]) || (yy > 0 && lleno[p - W]) || (yy < H - 1 && lleno[p + W])) {
        const i = p * 4;
        d[i] = br; d[i + 1] = bg; d[i + 2] = bb; d[i + 3] = 255;
      }
    }
  }
  b.putImageData(img, 0, 0);

  // 4) pegarlo en la pantalla, agrandado sin suavizar
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(borrador, 0, 0, W, H, x - Math.round(W / 2) / R, y - Math.round(alto * R) / R, W / R, H / R);
  ctx.restore();
}

// ------------------------------------------------------------
//  Nubes de humo que se mueven "por píxeles"
// ------------------------------------------------------------
// Dibuja la imagen de una nube con centro en (x, y), "alto" unidades de alto y transparencia
// "alfa". La corta en tiritas horizontales y corre cada una un poquito para los costados con
// una onda, así parece que hierve. La usan el humo de Charlie y el pedo de Ignasape19.
function dibujarNubeEnTiras(ctx, img, x, y, alto, mira, frame, alfa) {
  const k = alto / img.naturalHeight;
  const w = img.naturalWidth, h = img.naturalHeight;
  const TIRA = 6;                 // alto de cada tirita (en píxeles de la imagen)
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y);
  ctx.scale(mira * k, k);
  for (let ty = 0; ty < h; ty += TIRA) {
    // cada tirita se corre de a píxeles enteros: da ese movimiento "pixelado"
    const corrimiento = Math.round(Math.sin(frame * 0.12 + ty * 0.07) * 3 + Math.sin(frame * 0.05 + ty * 0.19) * 2);
    ctx.drawImage(img, 0, ty, w, Math.min(TIRA, h - ty), -w / 2 + corrimiento, ty - h / 2, w, Math.min(TIRA, h - ty));
  }
  ctx.restore();
}
