// ============================================================
//  dibujo.js  -  cómo se dibujan los cuerpos (humanos y perros)
// ============================================================
//
//  No usamos imágenes: los personajes se dibujan con código, como un
//  muñeco articulado (un "rig"). Cada parte del cuerpo tiene un ÁNGULO.
//  Una POSE es un diccionario con esos ángulos, por ejemplo:
//
//     { lean: 6, bF1: 90, bF2: 0 }   ->  "inclinate un poco y estirá el brazo de adelante"
//
//  Para animar, el juego va mezclando de una pose a otra frame a frame.
//  Como el mundo es de 480x270 y después se agranda x2, queda con look pixelado retro.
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

// Dibuja una línea gruesa con puntas redondas (brazos, piernas, torso)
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
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function elipse(ctx, x, y, rx, ry, rot, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

// Oscurece o aclara un color "#rrggbb". factor < 1 oscurece, > 1 aclara.
function tono(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = limitar(Math.round(((n >> 16) & 255) * factor), 0, 255);
  const g = limitar(Math.round(((n >> 8) & 255) * factor), 0, 255);
  const b = limitar(Math.round((n & 255) * factor), 0, 255);
  return `rgb(${r},${g},${b})`;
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
//  HUMANOS
// ============================================================

// Medidas del cuerpo (antes de escalar)
const CUERPO = { muslo: 14, canilla: 14, torso: 25, brazo: 12, antebrazo: 12, cabeza: 8 };

// Poses base que comparten todos los humanos. Cada personaje puede pisar las que quiera.
const POSES_HUMANO = {
  guardia:      { lean: 6, cab: -4, bA1: 25, bA2: 125, bF1: 40, bF2: 110, pA1: -18, pA2: -4, pF1: 18, pF2: -14 },
  salto:        { lean: 4, cab: 0, bA1: 30, bA2: 110, bF1: 50, bF2: 100, pA1: -10, pA2: -70, pF1: 55, pF2: -85, aire: true },
  agachado:     { lean: 20, cab: -10, bA1: 40, bA2: 120, bF1: 55, bF2: 105, pA1: 50, pA2: -125, pF1: 85, pF2: -120 },
  bloqueo:      { lean: -4, cab: 6, bA1: 60, bA2: 115, bF1: 70, bF2: 105, pA1: -22, pA2: -4, pF1: 14, pF2: -10, manoA: 'puno', cara: 'aguante' },
  bloqueoBajo:  { lean: 12, cab: 0, bA1: 70, bA2: 105, bF1: 80, bF2: 95, pA1: 50, pA2: -125, pF1: 85, pF2: -120, cara: 'aguante' },
  golpeado:     { lean: -22, cab: -18, bA1: -40, bA2: 50, bF1: 20, bF2: 70, pA1: -25, pA2: -2, pF1: 22, pF2: -10, cara: 'dolor' },
  mareado:      { lean: 0, cab: 10, bA1: 8, bA2: 15, bF1: 12, bF2: 15, pA1: -10, pA2: 0, pF1: 10, pF2: 0, cara: 'mareado' },
  volando:      { lean: -10, cab: -20, bA1: -120, bA2: 40, bF1: 150, bF2: 30, pA1: -30, pA2: -40, pF1: 40, pF2: -60, aire: true, rot: -50, cara: 'dolor' },
  tumbado:      { lean: 0, cab: 0, bA1: -160, bA2: 10, bF1: 170, bF2: 10, pA1: -5, pA2: 0, pF1: 8, pF2: 0, tumbado: true, cara: 'mareado' },
  victoria:     { lean: -2, cab: -6, bA1: 160, bA2: 10, bF1: 175, bF2: 5, pA1: -14, pA2: 0, pF1: 14, pF2: 0, cara: 'contento' },
};

// Elige la pose según lo que esté haciendo el luchador (su "estado")
function poseHumanaBase(l) {
  const P = Object.assign({}, POSES_HUMANO, l.pj.poses || {});
  const f = l.frameEstado;
  switch (l.estado) {
    case 'quieto': {
      const r = Math.sin(f * 0.08);
      return Object.assign({}, P.guardia, { lean: P.guardia.lean + r * 1.5, bF1: P.guardia.bF1 + r * 4, bA1: P.guardia.bA1 - r * 3 });
    }
    case 'caminar': {
      const s = Math.sin(f * 0.22 * l.direccionCaminar);
      return Object.assign({}, P.guardia, {
        pA1: -4 + s * 18, pA2: -10 - Math.max(0, s) * 20,
        pF1: 4 - s * 18, pF2: -10 - Math.max(0, -s) * 20,
      });
    }
    case 'salto': return P.salto;
    case 'agachado': return P.agachado;
    case 'bloqueo': return l.agachado ? P.bloqueoBajo : P.bloqueo;
    case 'golpeado': return l.agachado ? Object.assign({}, P.agachado, { lean: 5, cara: 'dolor' }) : P.golpeado;
    case 'aturdido':
    case 'mareado': {
      const s = Math.sin(f * 0.1);
      return Object.assign({}, P.mareado, { lean: s * 10, cab: 10 - s * 8 });
    }
    case 'volando': return P.volando;
    case 'agarrado': return f < 8 ? P.golpeado : Object.assign({}, P.golpeado, { lean: -14, cab: -8 });
    case 'caido': case 'ko': return P.tumbado;
    case 'levantarse': return mezclarPoses(P.tumbado, P.agachado, suave(f / 12));
    case 'ataque': return poseDeAtaque(l, P);
    default: return P.guardia;
  }
}

// Un ataque va de la guardia a la pose del golpe (preparación), la mantiene
// mientras pega (activo) y vuelve (recuperación).
function poseDeAtaque(l, P) {
  const at = l.ataque;
  const base = at.aire ? P.salto : (at.agachado ? P.agachado : P.guardia);
  const objetivo = Object.assign({}, base, at.pose);
  const f = l.frameEstado;
  if (f < at.startup) return mezclarPoses(base, objetivo, suave((f + 1) / at.startup));
  if (f < at.startup + at.active) return objetivo;
  return mezclarPoses(objetivo, base, suave((f - at.startup - at.active) / at.recovery));
}

// Dibuja un humano. (x, y) es el punto entre los pies, en el piso.
function dibujarHumano(ctx, x, y, mira, pose, ap) {
  const p = Object.assign({ lean: 0, cab: 0, bA1: 0, bA2: 0, bF1: 0, bF2: 0, pA1: 0, pA2: 0, pF1: 0, pF2: 0, rot: 0 }, pose);
  const esc = ap.escala || 1.15;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(mira * esc, esc);   // mira = -1 espeja todo

  // 1) Piernas (calculadas desde la cadera en 0,0)
  const cadera = { x: 0, y: 0 };
  const rodillaA = segmento(0, 0, p.pA1, CUERPO.muslo);
  const pieA = segmento(rodillaA.x, rodillaA.y, p.pA1 + p.pA2, CUERPO.canilla);
  const rodillaF = segmento(0, 0, p.pF1, CUERPO.muslo);
  const pieF = segmento(rodillaF.x, rodillaF.y, p.pF1 + p.pF2, CUERPO.canilla);

  // 2) "Apoyar en el piso": bajamos el cuerpo hasta que el pie más bajo toque el suelo
  let alturaCadera;
  if (p.tumbado) {
    ctx.translate(0, -5);
    ctx.rotate(-90 * GRADOS);
    alturaCadera = 0;
  } else if (p.aire) {
    alturaCadera = -(CUERPO.muslo + CUERPO.canilla) * 0.95;
  } else {
    alturaCadera = -Math.max(pieA.y, pieF.y, 4);
  }
  if (!p.tumbado) ctx.translate(0, alturaCadera + (p.dy || 0));
  if (p.rot) ctx.rotate(p.rot * GRADOS);

  // 3) Torso, cabeza y brazos
  const hombro = segmento(0, 0, 180 + p.lean, CUERPO.torso);
  const centroCabeza = segmento(hombro.x, hombro.y, 180 + p.lean + p.cab, 3 + CUERPO.cabeza);
  const codoA = segmento(hombro.x, hombro.y, p.bA1, CUERPO.brazo);
  const manoA = segmento(codoA.x, codoA.y, p.bA1 + p.bA2, CUERPO.antebrazo);
  const codoF = segmento(hombro.x, hombro.y, p.bF1, CUERPO.brazo);
  const manoF = segmento(codoF.x, codoF.y, p.bF1 + p.bF2, CUERPO.antebrazo);

  const oscuro = 0.72;   // las partes de atrás van un poco más oscuras (da profundidad)

  // Orden de dibujo: de atrás hacia adelante
  dibujarPierna(ctx, cadera, rodillaA, pieA, ap, oscuro);
  dibujarBrazo(ctx, hombro, codoA, manoA, ap, oscuro, p.manoA || 'puno', p);
  dibujarTorso(ctx, hombro, p, ap);
  dibujarPierna(ctx, cadera, rodillaF, pieF, ap, 1);
  dibujarCabeza(ctx, centroCabeza, p, ap);
  dibujarBrazo(ctx, hombro, codoF, manoF, ap, 1, p.manoF || 'puno', p);

  ctx.restore();
}

function dibujarPierna(ctx, cadera, rodilla, pie, ap, luz) {
  const pantalon = tono(ap.pantalon, luz);
  linea(ctx, cadera, rodilla, 8, pantalon);
  linea(ctx, rodilla, pie, 7, pantalon);
  // Zapatilla
  ctx.fillStyle = tono(ap.zapatillas, luz);
  ctx.beginPath();
  ctx.ellipse(pie.x + 2.5, pie.y + 1, 5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (ap.suela) { ctx.fillStyle = tono(ap.suela, luz); ctx.fillRect(pie.x - 2.5, pie.y + 2, 10, 1.5); }
}

function dibujarBrazo(ctx, hombro, codo, mano, ap, luz, tipoMano, p) {
  const piel = tono(ap.piel, luz);
  if (ap.mangaLarga) {
    linea(ctx, hombro, codo, 6.5, tono(ap.mangas, luz));
    linea(ctx, codo, mano, 6, tono(ap.mangas, luz));
  } else {
    linea(ctx, hombro, codo, 6, piel);
    linea(ctx, codo, mano, 5.5, piel);
    // manga corta: tapa la mitad del brazo
    const mitad = { x: mezclar(hombro.x, codo.x, 0.55), y: mezclar(hombro.y, codo.y, 0.55) };
    linea(ctx, hombro, mitad, 7.5, tono(ap.mangas, luz));
  }
  dibujarMano(ctx, mano, codo, ap, luz, tipoMano);
}

function dibujarMano(ctx, mano, codo, ap, luz, tipo) {
  const colorMano = ap.guantes ? tono(ap.guantes, luz) : tono(ap.piel, luz);
  const radio = ap.guantes ? 4.4 : 3.4;
  circulo(ctx, mano.x, mano.y, radio, colorMano);
  if (ap.guantes) circulo(ctx, mano.x - 1, mano.y - 1, 1.3, 'rgba(255,255,255,0.25)');

  if (tipo === 'pulgar') {
    // pulgar estirado (para señalar al rival)
    linea(ctx, mano, { x: mano.x + 5, y: mano.y - 1.5 }, 2.2, tono(ap.piel, luz));
  } else if (tipo === 'birra') {
    // latita de cerveza
    ctx.fillStyle = '#d33b2c';
    ctx.fillRect(mano.x - 2.5, mano.y - 7, 5, 9);
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(mano.x - 2.5, mano.y - 7, 5, 1.5);
    ctx.fillRect(mano.x - 2.5, mano.y + 0.5, 5, 1.5);
  } else if (tipo === 'botella') {
    dibujarBotellaFernet(ctx, mano.x, mano.y - 5, 0);
  } else if (tipo === 'anteojos') {
    ctx.fillStyle = '#111';
    ctx.fillRect(mano.x - 1, mano.y - 3, 9, 3);
  }
}

function dibujarTorso(ctx, hombro, p, ap) {
  const cadera = { x: 0, y: 0 };
  // Cuello
  linea(ctx, hombro, segmento(hombro.x, hombro.y, 180 + p.lean, 4), 5, ap.piel);
  // Cuerpo (remera / buzo)
  linea(ctx, cadera, hombro, ap.ancho || 14, ap.remera);
  // Panza (Alca tiene más)
  if (ap.panza) {
    const medio = segmento(0, 0, 180 + p.lean, CUERPO.torso * 0.35);
    circulo(ctx, medio.x + 3, medio.y, ap.panza, ap.remera);
  }
  // Cinturón / borde del pantalón
  linea(ctx, { x: -5, y: 1 }, { x: 5, y: 1 }, 4, ap.pantalon);
  // Detalle del pecho (estampa de la remera, rayas del buzo, etc.)
  if (ap.dibujarPecho) ap.dibujarPecho(ctx, hombro, p);
}

function dibujarCabeza(ctx, c, p, ap) {
  const r = CUERPO.cabeza;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate((p.lean + p.cab) * GRADOS * 0.5);

  if (p.mirarCamara) {
    dibujarCaraDeFrente(ctx, r, p, ap);
    ctx.restore();
    return;
  }

  // Oreja y cara
  circulo(ctx, 0, 0, r, ap.piel);
  circulo(ctx, -1.5, 1, 2, tono(ap.piel, 0.8));
  // nariz
  circulo(ctx, r - 0.5, 1, 1.8, ap.piel);

  // Pelo
  dibujarPelo(ctx, r, ap);

  // Ojo y ceja según la cara
  const cara = p.cara || 'normal';
  ctx.fillStyle = '#1a1010';
  if (cara === 'dolor' || cara === 'aguante') {
    linea(ctx, { x: 2.3, y: -2 }, { x: 5.3, y: -0.6 }, 1.3, '#1a1010');   // ojo apretado
  } else if (cara === 'mareado') {
    ctx.font = 'bold 5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('@', 4, 0);
  } else {
    ctx.fillRect(3.2, -2, 1.8, 2.2);
  }
  // ceja
  const cejaY = cara === 'serio' || cara === 'grito' ? -3.4 : -4.2;
  linea(ctx, { x: 1.5, y: cejaY - (cara === 'serio' ? 0.8 : 0) }, { x: 5.5, y: cejaY + (cara === 'serio' ? 0.6 : 0) }, 1.2, ap.pelo);

  // Boca
  if (cara === 'grito' || cara === 'dolor') {
    elipse(ctx, 4.6, 4, 1.8, 2.2, 0, '#5a1a1a');
  } else if (cara === 'contento') {
    ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(4.2, 2.6, 2, 0.1 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  } else {
    linea(ctx, { x: 3.5, y: 4 }, { x: 6, y: 3.6 }, 1, '#5a1a1a');
  }

  // Anteojos de sol
  if (p.anteojos) {
    ctx.fillStyle = '#0d0d12';
    ctx.fillRect(1.5, -3, 6.2, 3);
    ctx.fillRect(-1, -2.6, 3, 1);
    ctx.fillStyle = 'rgba(120,180,255,0.5)';
    ctx.fillRect(4, -2.6, 2, 1);
  }
  ctx.restore();
}

function dibujarPelo(ctx, r, ap) {
  ctx.fillStyle = ap.pelo;
  // casquete de pelo (arriba y atrás), dejando libre la frente y la cara
  ctx.beginPath();
  ctx.arc(0, 0, r + 0.6, Math.PI * 0.85, Math.PI * 1.8);
  ctx.lineTo(r * 0.25, -r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-r - 0.6, -1, 4, 5);   // nuca
  if (ap.peloEstilo === 'rulos') {
    // rulitos cortos
    for (let a = 160; a <= 345; a += 22) {
      const pto = { x: Math.cos(a * GRADOS) * (r + 0.4), y: Math.sin(a * GRADOS) * (r + 0.4) };
      circulo(ctx, pto.x, pto.y, 2.3, ap.pelo);
    }
  } else if (ap.peloEstilo === 'ondulado') {
    // pelo más largo y desordenado, con un mechón sobre la frente
    for (let a = 150; a <= 340; a += 26) {
      const pto = { x: Math.cos(a * GRADOS) * (r + 1.2), y: Math.sin(a * GRADOS) * (r + 1.2) };
      circulo(ctx, pto.x, pto.y, 3, ap.pelo);
    }
    circulo(ctx, 4.2, -r + 1.5, 2.4, ap.pelo);
    circulo(ctx, -r, 3, 2.6, ap.pelo);
  }
}

// Cara mirando de frente (para romper la cuarta pared)
function dibujarCaraDeFrente(ctx, r, p, ap) {
  circulo(ctx, -r + 0.5, 1, 1.8, tono(ap.piel, 0.8));
  circulo(ctx, r - 0.5, 1, 1.8, tono(ap.piel, 0.8));
  circulo(ctx, 0, 0, r, ap.piel);
  ctx.fillStyle = ap.pelo;
  ctx.beginPath(); ctx.arc(0, 0, r + 0.6, Math.PI, 0); ctx.closePath(); ctx.fill();
  for (let a = 190; a <= 350; a += 20) {
    circulo(ctx, Math.cos(a * GRADOS) * (r + 0.5), Math.sin(a * GRADOS) * (r + 0.5) - 0.5, 2.3, ap.pelo);
  }
  ctx.fillStyle = '#1a1010';
  ctx.fillRect(-3.2, -1.6, 1.7, 2);
  ctx.fillRect(1.6, -1.6, 1.7, 2);
  linea(ctx, { x: -4, y: -3.6 }, { x: -1.4, y: -3.2 }, 1.1, ap.pelo);
  linea(ctx, { x: 1.4, y: -2.6 }, { x: 4, y: -3.8 }, 1.1, ap.pelo);  // una ceja levantada
  ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-2.5, 3.6); ctx.quadraticCurveTo(0.5, 4.4, 3, 2.6); ctx.stroke(); // media sonrisa
}

// Botella de fernet (la usa Metralleta). (x, y) es el centro.
function dibujarBotellaFernet(ctx, x, y, angulo) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo);
  ctx.fillStyle = '#1d3b22';            // vidrio verde oscuro
  ctx.fillRect(-2.5, -3, 5, 9);
  ctx.fillRect(-1.2, -7, 2.4, 4);
  ctx.fillStyle = '#e9e2c9';            // etiqueta
  ctx.fillRect(-2.5, -0.5, 5, 3.5);
  ctx.fillStyle = '#b8222c';
  ctx.fillRect(-2.5, 0.8, 5, 1);
  ctx.fillStyle = '#d9b44a';            // tapita
  ctx.fillRect(-1.2, -8, 2.4, 1.3);
  ctx.restore();
}

// ============================================================
//  PERROS (Rocky y la estampida)
// ============================================================

const POSES_PERRO = {
  parado:   { cuerpoY: 0, incl: 0, cab: 0, boca: 0, d1: 8, d2: -6, t1: -10, t2: 6, cola: 40 },
  caminar:  { cuerpoY: 0, incl: 0, cab: 0, boca: 0, d1: 8, d2: -6, t1: -10, t2: 6, cola: 50 },
  agachado: { cuerpoY: 12, incl: -4, cab: 10, boca: 0, d1: 35, d2: 25, t1: -40, t2: -30, cola: 20 },
  salto:    { cuerpoY: 0, incl: 12, cab: -5, boca: 0.3, d1: 60, d2: 50, t1: -60, t2: -50, cola: 70, aire: true },
  bloqueo:  { cuerpoY: 6, incl: -8, cab: 20, boca: 0, d1: 30, d2: 20, t1: -20, t2: -10, cola: 10 },
  golpeado: { cuerpoY: 0, incl: 10, cab: -25, boca: 0.5, d1: -10, d2: -20, t1: -20, t2: 0, cola: 0 },
  mareado:  { cuerpoY: 4, incl: 0, cab: 15, boca: 0.4, d1: 10, d2: -4, t1: -8, t2: 6, cola: 0, lengua: true },
  volando:  { cuerpoY: 0, incl: 30, cab: -20, boca: 0.6, d1: 40, d2: -30, t1: -40, t2: 20, cola: 90, aire: true },
  tumbado:  { cuerpoY: 30, incl: 0, cab: 10, boca: 0.3, d1: 80, d2: 80, t1: -80, t2: -80, cola: 0, tumbado: true },
};

function posePerroBase(l) {
  const P = Object.assign({}, POSES_PERRO, l.pj.poses || {});
  const f = l.frameEstado;
  switch (l.estado) {
    case 'quieto': {
      const r = Math.sin(f * 0.08);
      return Object.assign({}, P.parado, { cuerpoY: r * 1, cola: 40 + Math.sin(f * 0.3) * 15 });
    }
    case 'caminar': {
      const s = Math.sin(f * 0.3);
      return Object.assign({}, P.caminar, { d1: 8 + s * 22, d2: -6 - s * 22, t1: -10 - s * 20, t2: 6 + s * 20, cola: 50 + s * 15 });
    }
    case 'salto': return P.salto;
    case 'agachado': return P.agachado;
    case 'bloqueo': return P.bloqueo;
    case 'golpeado': return P.golpeado;
    case 'aturdido': case 'mareado': return Object.assign({}, P.mareado, { incl: Math.sin(f * 0.1) * 6 });
    case 'volando': return P.volando;
    case 'agarrado': return P.golpeado;
    case 'caido': case 'ko': return P.tumbado;
    case 'levantarse': return mezclarPoses(P.tumbado, P.parado, suave(f / 12));
    case 'ataque': {
      const at = l.ataque;
      const base = at.aire ? P.salto : (at.agachado ? P.agachado : P.parado);
      const objetivo = Object.assign({}, base, at.pose);
      if (f < at.startup) return mezclarPoses(base, objetivo, suave((f + 1) / at.startup));
      if (f < at.startup + at.active) return objetivo;
      return mezclarPoses(objetivo, base, suave((f - at.startup - at.active) / at.recovery));
    }
    default: return P.parado;
  }
}

// Dibuja un perro mirando a la derecha. (x, y) = el piso, debajo del centro del cuerpo.
// ap = apariencia: { color, pecho, largo, grosor, alto, escala, orejas, peludo, manchas, ... }
function dibujarPerro(ctx, x, y, mira, pose, ap) {
  const p = Object.assign({ cuerpoY: 0, incl: 0, cab: 0, boca: 0, d1: 0, d2: 0, t1: 0, t2: 0, cola: 30, zarpa: 0, cabAdelante: 0 }, pose);
  const esc = ap.escala || 1;
  const L = ap.largo, G = ap.grosor, A = ap.alto;   // largo del cuerpo, grosor y largo de patas
  const pata = A / 2;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(mira * esc, esc);
  if (p.tumbado) { ctx.translate(0, -G * 0.45); ctx.rotate(-12 * GRADOS); }
  else if (p.aire) ctx.translate(0, -A * 0.4);
  ctx.translate(0, -A - G * 0.35 + p.cuerpoY);
  ctx.rotate(-p.incl * GRADOS);
  if (p.rot) ctx.rotate(p.rot * GRADOS);

  const colorOscuro = tono(ap.color, 0.7);
  const anchoPata = ap.anchoPata || G * 0.22;

  // Patas de atrás (las "lejanas" primero, más oscuras)
  const hombroD = { x: L * 0.3, y: G * 0.15 };
  const caderaT = { x: -L * 0.32, y: G * 0.1 };
  dibujarPataPerro(ctx, caderaT, p.t2, -p.t2 * 0.3 + 10, pata, anchoPata, colorOscuro, ap, true);
  dibujarPataPerro(ctx, hombroD, p.d2, 0, pata, anchoPata, colorOscuro, ap, false);

  // Cola
  const baseCola = { x: -L * 0.5, y: -G * 0.15 };
  const puntaCola = segmento(baseCola.x, baseCola.y, -90 - (p.cola || 0) * 0.9 + 180 - 90, L * 0.28);
  linea(ctx, baseCola, puntaCola, ap.peludo ? 5 : 3, ap.colaColor || ap.color);

  // Cuerpo: panza + pecho grande + cadera
  elipse(ctx, 0, 0, L * 0.5, G * 0.45, 0, ap.color);
  circulo(ctx, L * 0.28, -G * 0.02, G * 0.55, ap.color);   // pecho
  circulo(ctx, -L * 0.3, 0, G * 0.45, ap.color);           // cadera
  if (ap.musculoso) {
    circulo(ctx, L * 0.36, G * 0.05, G * 0.32, tono(ap.color, 1.35));  // hombro marcado
    circulo(ctx, -L * 0.33, G * 0.02, G * 0.3, tono(ap.color, 1.3));   // muslo marcado
    linea(ctx, { x: -L * 0.05, y: -G * 0.1 }, { x: L * 0.12, y: G * 0.15 }, 1.2, tono(ap.color, 1.5)); // costillas
  }
  if (ap.manchas) ap.manchas(ctx, L, G);
  if (ap.peludo) {
    for (let i = -4; i <= 4; i++) circulo(ctx, i * L * 0.1, -G * 0.38, G * 0.18, ap.color);
    for (let i = -3; i <= 3; i++) circulo(ctx, i * L * 0.12, G * 0.38, G * 0.16, ap.color);
  }

  // Mancha blanca del pecho (la de Rocky)
  if (ap.pecho) {
    circulo(ctx, L * 0.49, G * 0.02, G * 0.12, ap.pecho);
    circulo(ctx, L * 0.46, G * 0.16, G * 0.1, ap.pecho);
  }

  // Patas de adelante (las "cercanas")
  dibujarPataPerro(ctx, { x: caderaT.x + 3, y: caderaT.y }, p.t1, -p.t1 * 0.3 + 10, pata, anchoPata, ap.color, ap, true);
  const zarpa = p.zarpa || 0;
  dibujarPataPerro(ctx, { x: hombroD.x + 3, y: hombroD.y }, p.d1 + zarpa * 100, -zarpa * 30, pata, anchoPata, ap.color, ap, false);
  if (zarpa > 0.5) {
    // marcas del rasguño
    const garra = segmento(hombroD.x + 3, hombroD.y, p.d1 + zarpa * 100, pata * 2);
    for (let i = 0; i < 3; i++) linea(ctx, { x: garra.x + 3, y: garra.y - 6 + i * 4 }, { x: garra.x + 10, y: garra.y - 9 + i * 4 }, 1, 'rgba(255,255,255,0.8)');
  }

  // Cabeza
  dibujarCabezaPerro(ctx, L, G, p, ap);

  ctx.restore();
}

function dibujarPataPerro(ctx, inicio, ang1, ang2, largo, ancho, color, ap, trasera) {
  const rodilla = segmento(inicio.x, inicio.y, ang1, largo);
  const pie = segmento(rodilla.x, rodilla.y, ang1 + ang2 + (trasera ? -8 : 0), largo);
  linea(ctx, inicio, rodilla, ancho * (trasera ? 1.35 : 1.2), color);
  linea(ctx, rodilla, pie, ancho, color);
  elipse(ctx, pie.x + 1.5, pie.y, ancho * 0.75, ancho * 0.45, 0, ap.patas || color);
}

function dibujarCabezaPerro(ctx, L, G, p, ap) {
  const cuello = { x: L * 0.42, y: -G * 0.32 };
  const rc = G * 0.4;   // radio de la cabeza
  ctx.save();
  ctx.translate(cuello.x + rc * 0.6 + (p.cabAdelante || 0), cuello.y - rc * 0.35);
  ctx.rotate(p.cab * GRADOS);

  // cuello grueso
  linea(ctx, { x: -rc * 0.8, y: rc * 0.4 }, { x: 0, y: 0 }, rc * 1.4, ap.color);

  // Oreja de atrás
  if (ap.orejas === 'caidas') elipse(ctx, -rc * 0.5, -rc * 0.2, rc * 0.35, rc * 0.6, 0.3, tono(ap.color, 0.75));

  // Cráneo ancho (pitbull) + mejillas
  circulo(ctx, 0, 0, rc, ap.color);
  circulo(ctx, rc * 0.35, rc * 0.35, rc * 0.62, ap.color);

  // Hocico (mandíbula de arriba)
  const hoc = ap.hocico || 1;
  ctx.fillStyle = ap.colorHocico || ap.color;
  redondeado(ctx, rc * 0.3, -rc * 0.25, rc * 1.15 * hoc, rc * 0.62, rc * 0.25);
  ctx.fill();
  // Mandíbula de abajo (se abre con p.boca)
  ctx.save();
  ctx.translate(rc * 0.4, rc * 0.35);
  ctx.rotate(p.boca * 35 * GRADOS);
  if (p.boca > 0.15) {
    ctx.fillStyle = '#6b1c25';
    ctx.fillRect(0, -rc * 0.12, rc * 0.95 * hoc, rc * 0.18);
  }
  ctx.fillStyle = ap.colorHocico || ap.color;
  redondeado(ctx, 0, 0, rc * 0.95 * hoc, rc * 0.34, rc * 0.15);
  ctx.fill();
  if (p.boca > 0.15) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(rc * 0.8 * hoc, -rc * 0.08, 1.5, 2);  // colmillo
  }
  if (p.lengua) elipse(ctx, rc * 0.6 * hoc, rc * 0.45, rc * 0.22, rc * 0.4, 0.2, '#e86d8a');
  ctx.restore();

  // Trufa (nariz)
  elipse(ctx, rc * 0.3 + rc * 1.12 * hoc, -rc * 0.12, rc * 0.18, rc * 0.14, 0, ap.nariz || '#111');

  // Ojo y ceja seria
  circulo(ctx, rc * 0.35, -rc * 0.38, rc * 0.14, ap.ojo || '#2a1a0f');
  linea(ctx, { x: rc * 0.05, y: -rc * 0.7 }, { x: rc * 0.6, y: -rc * 0.52 }, 1.2, tono(ap.color, ap.color === '#1b1b20' ? 2 : 0.6));

  // Oreja de adelante
  if (ap.orejas === 'rosa') {
    // orejas de pitbull, chiquitas y dobladas
    ctx.fillStyle = tono(ap.color, 0.8);
    ctx.beginPath();
    ctx.moveTo(-rc * 0.3, -rc * 0.7); ctx.lineTo(rc * 0.1, -rc * 1.15); ctx.lineTo(rc * 0.15, -rc * 0.6);
    ctx.closePath(); ctx.fill();
  } else if (ap.orejas === 'caidas') {
    elipse(ctx, -rc * 0.15, -rc * 0.1, rc * 0.32, rc * 0.62, 0.2, tono(ap.color, 0.8));
  } else if (ap.orejas === 'paradas') {
    ctx.fillStyle = tono(ap.color, 0.85);
    ctx.beginPath();
    ctx.moveTo(-rc * 0.4, -rc * 0.6); ctx.lineTo(-rc * 0.1, -rc * 1.5); ctx.lineTo(rc * 0.2, -rc * 0.7);
    ctx.closePath(); ctx.fill();
  }

  // Anteojos de sol (los de Rocky transformado)
  if (p.anteojos || ap.anteojos) {
    ctx.fillStyle = '#07070a';
    redondeado(ctx, rc * 0.05, -rc * 0.62, rc * 0.75, rc * 0.42, 2);
    ctx.fill();
    ctx.fillRect(-rc * 0.6, -rc * 0.55, rc * 0.7, 1.4);
    ctx.fillStyle = 'rgba(140,200,255,0.6)';
    ctx.fillRect(rc * 0.2, -rc * 0.55, rc * 0.2, 1.2);
  }
  if (ap.detalleCabeza) ap.detalleCabeza(ctx, rc, p);
  ctx.restore();
}
