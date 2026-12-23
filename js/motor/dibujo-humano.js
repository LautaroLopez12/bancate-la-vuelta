// ============================================================
//  dibujo-humano.js  -  cómo se dibujan los luchadores humanos
// ============================================================
//
//  Cada parte del cuerpo tiene un ÁNGULO. Una POSE es un diccionario
//  con esos ángulos, por ejemplo:
//
//     { lean: 6, bF1: 90, bF2: 0 }   ->  "inclinate un poco y estirá el brazo de adelante"
//
//  Nombres de las partes de una pose:
//    lean = inclinación del torso (+ hacia adelante, - hacia atrás)
//    cab  = cabeza (+ hacia adelante/abajo, - hacia atrás/arriba)
//    bA1, bA2 = brazo de Atrás (hombro y codo)     bF1, bF2 = brazo de adelante (Frente)
//    pA1, pA2 = pierna de Atrás (cadera y rodilla) pF1, pF2 = pierna de adelante
//    manoA / manoF = qué hace cada mano: 'puno', 'abierta', 'pulgar', 'birra', 'botella', 'anteojos'
//    cara = 'normal', 'serio', 'grito', 'dolor', 'aguante', 'contento', 'mareado'
//
//  Para animar, el juego va mezclando de una pose a otra frame a frame.
//
//  CÓMO SE VE CADA UNO: todo sale del objeto "apariencia" del personaje
//  (colores de piel, pelo, ropa) y de su "complexion" (qué tan ancho,
//  musculoso o panzón es). Así, el mismo código dibuja a Metralleta
//  robusto y a Alca con pancita: cambian los números, no el código.

// Medidas del cuerpo (antes de escalar). Proporciones más "realistas":
// cabeza chica, piernas largas (como los juegos de pelea de los 90).
const CUERPO = { muslo: 15.5, canilla: 15, torso: 24, brazo: 12.5, antebrazo: 12, cabeza: 6.6, cuello: 3.2 };

// Complexión por defecto (cada personaje pisa lo que quiera en apariencia.complexion)
const COMPLEXION_BASE = {
  hombros: 8,      // medio ancho del torso arriba
  pecho: 7.5,      // cuánto sale el pecho para adelante
  cintura: 6.2,
  cadera: 6.6,
  panza: 0,        // cuánto sale la panza (Alca tiene)
  brazo: 3.0,      // grosor del brazo (radio)
  antebrazo: 2.6,
  muslo: 4.6,
  canilla: 3.3,
  musculo: 0.6,    // cuánto se marcan bíceps y gemelos
};

// Poses base que comparten todos los humanos. Cada personaje puede pisar las que quiera.
// "sprite" = qué dibujo a mano usar cuando una cinemática fuerza esta pose (ver sprites.js).
// "pajaritos" = le dan vueltas pajaritos en la cabeza (ver luchador.js).
const POSES_HUMANO = {
  guardia:      { sprite: 'guardia', lean: 6, cab: -4, bA1: 25, bA2: 125, bF1: 40, bF2: 110, pA1: -18, pA2: -4, pF1: 18, pF2: -14 },
  salto:        { sprite: 'salto', lean: 4, cab: 0, bA1: 30, bA2: 110, bF1: 50, bF2: 100, pA1: -10, pA2: -70, pF1: 55, pF2: -85, aire: true },
  agachado:     { sprite: 'agachado', lean: 20, cab: -10, bA1: 40, bA2: 120, bF1: 55, bF2: 105, pA1: 50, pA2: -125, pF1: 85, pF2: -120 },
  bloqueo:      { sprite: 'bloqueo', lean: -4, cab: 6, bA1: 60, bA2: 115, bF1: 70, bF2: 105, pA1: -22, pA2: -4, pF1: 14, pF2: -10, manoA: 'puno', cara: 'aguante' },
  bloqueoBajo:  { sprite: 'bloqueoBajo', lean: 12, cab: 0, bA1: 70, bA2: 105, bF1: 80, bF2: 95, pA1: 50, pA2: -125, pF1: 85, pF2: -120, cara: 'aguante' },
  golpeado:     { sprite: 'golpeado', lean: -22, cab: -18, bA1: -40, bA2: 50, bF1: 20, bF2: 70, pA1: -25, pA2: -2, pF1: 22, pF2: -10, cara: 'dolor' },
  mareado:      { sprite: 'mareado', lean: 0, cab: -16, bA1: 8, bA2: 15, bF1: 12, bF2: 15, pA1: -10, pA2: 0, pF1: 10, pF2: 0, cara: 'mareado', pajaritos: true },
  volando:      { sprite: 'volando', lean: -10, cab: -20, bA1: -120, bA2: 40, bF1: 150, bF2: 30, pA1: -30, pA2: -40, pF1: 40, pF2: -60, aire: true, rot: -50, cara: 'dolor' },
  tumbado:      { sprite: 'tumbado', lean: 0, cab: 0, bA1: -160, bA2: 10, bF1: 170, bF2: 10, pA1: -5, pA2: 0, pF1: 8, pF2: 0, tumbado: true, cara: 'mareado' },
  victoria:     { sprite: 'victoria', lean: -2, cab: -6, bA1: 160, bA2: 10, bF1: 175, bF2: 5, pA1: -14, pA2: 0, pF1: 14, pF2: 0, cara: 'contento' },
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
    case 'tambaleo': return Object.assign({}, P.golpeado, { lean: -20 + Math.sin(f * 0.3) * 8 });
    case 'golpeado': return l.agachado ? Object.assign({}, P.agachado, { lean: 5, cara: 'dolor' }) : P.golpeado;
    case 'aturdido':
    case 'mareado': {
      const s = Math.sin(f * 0.1);
      // se bambolea mirando al cielo (y le dan vueltas los pajaritos, ver luchador.js)
      return Object.assign({}, P.mareado, { lean: s * 12, cab: -16 - Math.cos(f * 0.1) * 8 });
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

// Dibuja una curvita a lo largo de un hueso: t0/t1 = de dónde a dónde (0 = inicio, 1 = fin),
// lado = cuánto se corre hacia un costado (+ = atrás cuando cuelga), curva = cuánto se dobla.
// Sirve para marcar músculos y pliegues de la ropa.
function trazoEnHueso(ctx, a, b, t0, t1, lado, curva, grosor, color) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const largo = Math.hypot(dx, dy) || 1;
  const nx = -dy / largo, ny = dx / largo;
  const p0 = { x: a.x + dx * t0 + nx * lado, y: a.y + dy * t0 + ny * lado };
  const p1 = { x: a.x + dx * t1 + nx * lado, y: a.y + dy * t1 + ny * lado };
  const tm = (t0 + t1) / 2;
  ctx.strokeStyle = color; ctx.lineWidth = grosor; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
  ctx.quadraticCurveTo(a.x + dx * tm + nx * (lado + curva), a.y + dy * tm + ny * (lado + curva), p1.x, p1.y);
  ctx.stroke();
}

// Las partes de ATRÁS (brazo y pierna lejanos) van más oscuras: da profundidad.
function aparienciaDeAtras(ap) {
  const r = Object.assign({}, ap);
  for (const clave of ['piel', 'pantalon', 'remera', 'mangas', 'zapatillas', 'suela', 'guantes', 'detalleZapatillas', 'punos']) {
    if (ap[clave]) r[clave] = mezclarColor(ap[clave], ESTILO.colorSombra, 0.38);
  }
  return r;
}

// ============================================================
//  dibujarHumano: arma el muñeco entero. (x, y) = el punto entre los pies, en el piso.
// ============================================================
function dibujarHumano(ctx, x, y, mira, pose, ap) {
  const p = Object.assign({ lean: 0, cab: 0, bA1: 0, bA2: 0, bF1: 0, bF2: 0, pA1: 0, pA2: 0, pF1: 0, pF2: 0, rot: 0 }, pose);
  const esc = ap.escala || 1.15;
  const cx = Object.assign({}, COMPLEXION_BASE, ap.complexion);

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
  //    (el 2.6 es el alto de la suela de la zapatilla)
  let alturaCadera;
  if (p.tumbado) {
    ctx.translate(0, -6);
    ctx.rotate(-90 * GRADOS);
    alturaCadera = 0;
  } else if (p.aire) {
    alturaCadera = -(CUERPO.muslo + CUERPO.canilla) * 0.95;
  } else {
    alturaCadera = -Math.max(pieA.y, pieF.y, 4) - 2.6;
  }
  if (!p.tumbado) ctx.translate(0, alturaCadera + (p.dy || 0));
  if (p.rot) ctx.rotate(p.rot * GRADOS);

  // 3) Torso, cabeza y brazos
  const anguloTorso = 180 - p.lean;
  const hombro = segmento(0, 0, anguloTorso, CUERPO.torso);
  const articulacionHombro = segmento(0, 0, anguloTorso, CUERPO.torso - 2.6);
  const anguloCuello = 180 - p.lean - p.cab * 0.6;
  const centroCabeza = segmento(hombro.x, hombro.y, anguloCuello, CUERPO.cuello + CUERPO.cabeza);
  const codoA = segmento(articulacionHombro.x, articulacionHombro.y, p.bA1, CUERPO.brazo);
  const manoA = segmento(codoA.x, codoA.y, p.bA1 + p.bA2, CUERPO.antebrazo);
  const codoF = segmento(articulacionHombro.x, articulacionHombro.y, p.bF1, CUERPO.brazo);
  const manoF = segmento(codoF.x, codoF.y, p.bF1 + p.bF2, CUERPO.antebrazo);

  const apAtras = aparienciaDeAtras(ap);
  const pisando = !p.aire && !p.tumbado;

  // Orden de dibujo: de atrás hacia adelante (como capas de una foto)
  dibujarBrazo(ctx, articulacionHombro, codoA, manoA, apAtras, cx, p.manoA || 'puno');
  dibujarPierna(ctx, cadera, rodillaA, pieA, p.pA1 + p.pA2, apAtras, cx, pisando);
  dibujarPierna(ctx, cadera, rodillaF, pieF, p.pF1 + p.pF2, ap, cx, pisando);
  dibujarCuello(ctx, hombro, centroCabeza, ap);
  dibujarTorso(ctx, p, ap, cx);
  dibujarCabeza(ctx, centroCabeza, p, ap);
  dibujarBrazo(ctx, articulacionHombro, codoF, manoF, ap, cx, p.manoF || 'puno');

  ctx.restore();
}

// ------------------------------------------------------------
//  Piernas y zapatillas
// ------------------------------------------------------------
function dibujarPierna(ctx, cadera, rodilla, pie, anguloCanilla, ap, cx, pisando) {
  const radioRodilla = cx.muslo * 0.74;
  // Canilla (con el gemelo atrás) y después el muslo encima
  pintar(ctx, caminoMiembro(rodilla, pie, radioRodilla, cx.canilla * 0.8, 0, cx.musculo * 1.1, 0.3), ap.pantalon, {
    detalle(ctx, pal) {
      if (ap.rayaPantalon) linea(ctx, { x: rodilla.x - 2.2, y: rodilla.y }, { x: pie.x - 1.8, y: pie.y }, 0.9, ap.rayaPantalon);
      // Botamanga (el borde del pantalón)
      const dir = { x: pie.x - rodilla.x, y: pie.y - rodilla.y };
      const largo = Math.hypot(dir.x, dir.y) || 1;
      const borde = { x: pie.x - dir.x / largo * 1.6, y: pie.y - dir.y / largo * 1.6 };
      linea(ctx, { x: borde.x - 4, y: borde.y }, { x: borde.x + 4, y: borde.y }, 0.8, pal.contorno);
      if (ESTILO.detallado) {
        // el jean se "amontona" arriba de la zapatilla y se arruga en la rodilla
        trazoEnHueso(ctx, rodilla, pie, 0.72, 0.86, -1.5, 1.2, 0.7, pal.sombraProfunda);
        trazoEnHueso(ctx, rodilla, pie, 0.55, 0.7, 1.2, -1, 0.6, pal.sombraProfunda);
        trazoEnHueso(ctx, rodilla, pie, 0.05, 0.3, -2, 0.6, 0.6, pal.sombra);
        trazoEnHueso(ctx, rodilla, pie, 0.15, 0.6, -0.4, 0.3, 0.7, pal.brillo);
      }
    },
  });
  pintar(ctx, caminoMiembro(cadera, rodilla, cx.muslo, radioRodilla, cx.musculo * 0.6, 0.3), ap.pantalon, {
    detalle(ctx, pal) {
      // Arruga de la rodilla y costura del costado
      circulo(ctx, rodilla.x + 1.2, rodilla.y - 1.2, 0.8, pal.sombra);
      if (ap.rayaPantalon) linea(ctx, { x: cadera.x - 2.6, y: cadera.y }, { x: rodilla.x - 2.2, y: rodilla.y }, 0.9, ap.rayaPantalon);
      else linea(ctx, { x: cadera.x - 1.5, y: cadera.y + 1 }, { x: rodilla.x - 1.6, y: rodilla.y }, 0.5, pal.sombra);
      if (ESTILO.detallado) {
        // pliegues del pantalón: entrepierna, mitad del muslo y arriba de la rodilla
        trazoEnHueso(ctx, cadera, rodilla, 0.15, 0.4, 1.8, -1.4, 0.7, pal.sombraProfunda);
        trazoEnHueso(ctx, cadera, rodilla, 0.5, 0.75, -2.2, 1, 0.6, pal.sombraProfunda);
        trazoEnHueso(ctx, cadera, rodilla, 0.78, 0.95, 1.6, -0.8, 0.6, pal.sombra);
        trazoEnHueso(ctx, cadera, rodilla, 0.2, 0.8, -1.2, 0.5, 0.8, pal.brillo);
      }
    },
  });
  dibujarZapatilla(ctx, pie, anguloCanilla, ap, pisando);
}

function dibujarZapatilla(ctx, pie, anguloCanilla, ap, pisando) {
  // La zapatilla apunta "perpendicular" a la canilla; si está parado, casi plana.
  let anguloPie = anguloCanilla + 90;
  if (pisando && Math.abs(anguloCanilla) < 45) anguloPie = 90 + anguloCanilla * 0.25;
  const a = anguloPie * GRADOS;
  ctx.save();
  ctx.translate(pie.x, pie.y);
  ctx.rotate(Math.atan2(Math.cos(a), Math.sin(a)));   // ahora +x = la punta del pie
  const forma = caminoSuave([[-3.2, -2.4], [-3.6, 1.2], [-2.6, 2.7], [6.6, 2.7], [7.6, 1.3], [6.2, -0.8], [2.6, -2], [0.6, -3.4]]);
  pintar(ctx, forma, ap.zapatillas, {
    sombra: 1,
    detalle(ctx, pal) {
      // Suela
      ctx.fillStyle = ap.suela || '#ddd';
      ctx.fillRect(-5, 1.3, 14, 2);
      // Cordones
      linea(ctx, { x: 1.2, y: -2.2 }, { x: 2.4, y: -1.2 }, 0.6, pal.sombra);
      linea(ctx, { x: 2.8, y: -1.6 }, { x: 4, y: -0.6 }, 0.6, pal.sombra);
      // Una franja de color al costado (diseño propio)
      if (ap.detalleZapatillas) linea(ctx, { x: -1.6, y: 0.4 }, { x: 3.6, y: 0.2 }, 0.9, ap.detalleZapatillas);
    },
  });
  ctx.restore();
}

// ------------------------------------------------------------
//  Torso, cuello y cadera
// ------------------------------------------------------------
function dibujarCuello(ctx, hombro, centroCabeza, ap) {
  const base = { x: mezclar(hombro.x, centroCabeza.x, -0.15), y: mezclar(hombro.y, centroCabeza.y, -0.15) };
  const arriba = { x: mezclar(hombro.x, centroCabeza.x, 0.6), y: mezclar(hombro.y, centroCabeza.y, 0.6) };
  pintar(ctx, caminoMiembro(base, arriba, 2.8, 2.5), ap.piel, { brillo: 0.6 });
}

function dibujarTorso(ctx, p, ap, cx) {
  const T = CUERPO.torso;
  ctx.save();
  ctx.rotate(p.lean * GRADOS);   // dibujamos el torso "derecho" y lo giramos entero
  // A partir de acá: la cadera está en (0, 0), los hombros en (0, -T) y adelante es +x

  // Cadera (la parte de arriba del pantalón)
  pintar(ctx, caminoSuave([[-cx.cadera - 0.4, -4], [cx.cadera + cx.panza * 0.3 + 0.4, -4], [cx.cadera + 1, 3.5], [-cx.cadera - 0.6, 3.8]]), ap.pantalon);

  // La remera / el buzo: una silueta con hombros, pecho, cintura y (si hay) panza
  const hb = cx.hombros, pe = cx.pecho, ci = cx.cintura, ca = cx.cadera, pz = cx.panza;
  const silueta = caminoSuave([
    [-ca, 1.2], [-ci - 0.4, -T * 0.42], [-hb * 0.98, -T * 0.8], [-hb * 0.72, -T - 1.2],
    [hb * 0.25, -T - 1.8], [hb * 0.9, -T * 0.93], [pe, -T * 0.7],
    [ci + pz * 0.55, -T * 0.45], [ci + pz, -T * 0.2], [ca + pz * 0.45, 1.4], [0, 2.6],
  ]);
  pintar(ctx, silueta, ap.remera, {
    sombra: 1.8, brillo: 1.1,
    detalle(ctx, pal) {
      // Cuello de la remera
      ctx.strokeStyle = pal.contorno; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(hb * 0.1, -T - 0.6, 3.4, 1.6, -0.15, 0, Math.PI); ctx.stroke();
      // Pecho y abdominales marcados (si es musculoso)
      if (ap.musculos) {
        ctx.strokeStyle = pal.sombra; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(hb * 0.1, -T * 0.66); ctx.quadraticCurveTo(pe * 0.7, -T * 0.6, pe + 0.5, -T * 0.7); ctx.stroke();
      }
      // Arrugas de la tela en la cintura y el ruedo de abajo
      ctx.strokeStyle = pal.sombra; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(-ci * 0.4, -T * 0.25); ctx.quadraticCurveTo(0, -T * 0.18, ci * 0.6, -T * 0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-ci * 0.2, -T * 0.08); ctx.quadraticCurveTo(ci * 0.3, -T * 0.02, ci * 0.8 + pz * 0.5, -T * 0.12); ctx.stroke();
      linea(ctx, { x: -ca - 1, y: 0.4 }, { x: ca + pz * 0.5 + 1, y: 0.6 }, 0.9, pal.contorno);
      if (ESTILO.detallado) {
        // más pliegues: debajo del pecho, la espalda y tirones de la tela hacia la cadera
        ctx.strokeStyle = pal.sombraProfunda; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(-hb * 0.6, -T * 0.55); ctx.quadraticCurveTo(-hb * 0.2, -T * 0.42, -ci * 0.1, -T * 0.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pe * 0.2, -T * 0.52); ctx.quadraticCurveTo(pe * 0.5, -T * 0.4, pe * 0.95, -T * 0.45); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-ci * 0.7, -T * 0.12); ctx.lineTo(-ci * 0.2, -T * 0.32); ctx.stroke();
        ctx.strokeStyle = pal.brillo; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(hb * 0.3, -T * 0.88); ctx.quadraticCurveTo(pe * 0.8, -T * 0.82, pe * 0.9, -T * 0.66); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-hb * 0.75, -T * 0.7); ctx.lineTo(-hb * 0.8, -T * 0.4); ctx.stroke();
      }
      // Estampa, letras, rayas... (lo define cada personaje)
      if (ap.dibujarPecho) ap.dibujarPecho(ctx, { x: 0, y: -T }, p);
    },
  });
  ctx.restore();
}

// ------------------------------------------------------------
//  Brazos y manos
// ------------------------------------------------------------
function dibujarBrazo(ctx, hombro, codo, mano, ap, cx, tipoMano) {
  const radioCodo = cx.antebrazo * 0.95;
  if (ap.mangaLarga) {
    // Buzo de manga larga: todo el brazo es tela (un poco más ancho)
    pintar(ctx, caminoMiembro(hombro, codo, cx.brazo + 0.9, radioCodo + 0.7, cx.musculo * 0.6, 0.3), ap.mangas);
    pintar(ctx, caminoMiembro(codo, mano, radioCodo + 0.6, cx.antebrazo * 0.8 + 0.5, cx.musculo * 0.4, 0.2, 0.3), ap.mangas, {
      detalle(ctx, pal) {
        // Puño elastizado del buzo
        const t = 0.82;
        const pu = { x: mezclar(codo.x, mano.x, t), y: mezclar(codo.y, mano.y, t) };
        linea(ctx, pu, mano, 4.5, ap.punos || pal.sombra);
      },
    });
  } else {
    pintar(ctx, caminoMiembro(hombro, codo, cx.brazo, radioCodo, cx.musculo, cx.musculo * 0.5), ap.piel, {
      detalle(ctx, pal) {
        if (!ESTILO.detallado) return;
        // separación entre bíceps y tríceps, y el bíceps con brillo
        trazoEnHueso(ctx, hombro, codo, 0.45, 0.95, 0.3, 0.4, 0.6, pal.sombraProfunda);
        trazoEnHueso(ctx, hombro, codo, 0.5, 0.85, -cx.brazo * 0.55, -0.4, 0.8, pal.brillo);
      },
    });
    pintar(ctx, caminoMiembro(codo, mano, radioCodo, cx.antebrazo * 0.72, cx.musculo * 0.7, 0.2, 0.3), ap.piel, {
      detalle(ctx, pal) {
        if (!ESTILO.detallado) return;
        // músculo del antebrazo y el hueso de la muñeca
        trazoEnHueso(ctx, codo, mano, 0.1, 0.6, -0.4, -0.8, 0.6, pal.sombraProfunda);
        trazoEnHueso(ctx, codo, mano, 0.15, 0.5, -cx.antebrazo * 0.5, -0.3, 0.7, pal.brillo);
        trazoEnHueso(ctx, codo, mano, 0.02, 0.12, 0.6, 0.3, 0.6, pal.sombraProfunda);   // pliegue del codo
      },
    });
    // Manga corta: tapa la mitad de arriba del brazo
    const mitad = { x: mezclar(hombro.x, codo.x, 0.5), y: mezclar(hombro.y, codo.y, 0.5) };
    pintar(ctx, caminoMiembro(hombro, mitad, cx.brazo + 1.3, cx.brazo + 1.0), ap.mangas, {
      sombra: 1.2,
      detalle(ctx, pal) {
        if (!ESTILO.detallado) return;
        trazoEnHueso(ctx, hombro, mitad, 0.35, 0.8, 1, -0.6, 0.7, pal.sombraProfunda);
        trazoEnHueso(ctx, hombro, mitad, 0.2, 0.7, -1.4, 0.4, 0.8, pal.brillo);
      },
    });
  }
  dibujarMano(ctx, mano, codo, ap, tipoMano);
}

function dibujarMano(ctx, mano, codo, ap, tipo) {
  ctx.save();
  ctx.translate(mano.x, mano.y);
  // Giramos para que +x apunte "para donde sigue" el antebrazo
  ctx.rotate(Math.atan2(mano.y - codo.y, mano.x - codo.x));

  if (ap.guantes) {
    // Guante de box: grande y redondo, con su puño
    pintar(ctx, caminoMiembro({ x: -3.6, y: 0 }, { x: -1, y: 0 }, 3.2, 3.2), ap.punos || ap.guantes, { brillo: 0.6 });
    pintar(ctx, caminoSuave([[-1.6, -4], [3.4, -4.6], [5.6, -1.4], [5, 3.2], [1.2, 4.4], [-2, 3]]), ap.guantes, {
      brillo: 1.1,
      detalle(ctx, pal) {
        // costura del pulgar
        ctx.strokeStyle = pal.contorno; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(0, 1.8); ctx.quadraticCurveTo(2.2, 1.2, 3.4, 2.8); ctx.stroke();
      },
    });
  } else if (tipo === 'abierta') {
    // Mano abierta: palma y dedos
    pintar(ctx, (c) => {
      caminoCirculo(0.6, 0, 2.3)(c);
      for (const [a, l] of [[-0.55, 3.6], [-0.18, 4.2], [0.18, 4], [0.55, 3.4]]) {
        caminoMiembro({ x: 1.6, y: 0 }, { x: 1.6 + Math.cos(a) * l, y: Math.sin(a) * l }, 0.75, 0.6)(c);
      }
      caminoMiembro({ x: 0, y: -1.4 }, { x: 1.6, y: -3.6 }, 0.8, 0.7)(c);
    }, ap.piel, { brillo: 0 });
  } else {
    // Puño cerrado, con los nudillos marcados
    pintar(ctx, caminoSuave([[-1.6, -2.5], [2.2, -2.8], [3.4, -0.6], [3, 2.4], [-0.6, 2.8], [-2.2, 1]]), ap.piel, {
      brillo: 0.7,
      detalle(ctx, pal) {
        ctx.strokeStyle = pal.sombra; ctx.lineWidth = 0.5;
        for (const yy of [-1.2, 0.3, 1.7]) { ctx.beginPath(); ctx.moveTo(1.6, yy); ctx.lineTo(3, yy); ctx.stroke(); }
      },
    });
  }
  ctx.restore();

  // Cosas en la mano (estas no giran con el brazo)
  if (tipo === 'pulgar') {
    pintar(ctx, caminoMiembro({ x: mano.x + 1, y: mano.y - 1 }, { x: mano.x + 5.5, y: mano.y - 2.5 }, 1.1, 0.9), ap.piel, { brillo: 0 });
  } else if (tipo === 'birra') {
    // latita de cerveza (sin marca)
    pintar(ctx, (c) => c.rect(mano.x - 2.5, mano.y - 8, 5, 9.5), '#c8342a', {
      detalle(ctx) {
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(mano.x - 3, mano.y - 8.5, 6, 1.6);
        ctx.fillRect(mano.x - 3, mano.y + 0.6, 6, 1.4);
        ctx.fillStyle = '#f2c94c';
        ctx.fillRect(mano.x - 1, mano.y - 5, 2, 3);
      },
    });
  } else if (tipo === 'botella') {
    dibujarBotellaFernet(ctx, mano.x, mano.y - 5, 0);
  } else if (tipo === 'anteojos') {
    pintar(ctx, (c) => c.rect(mano.x - 1, mano.y - 3.5, 9, 3), '#15151c', { brillo: 0.5 });
  }
}

// ------------------------------------------------------------
//  Cabeza, cara y pelo
// ------------------------------------------------------------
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

  // Pelo de atrás (si es largo, va detrás de la cabeza)
  if (ap.peloEstilo === 'ondulado') pintar(ctx, caminoBultos(PELO.onduladoAtras.map(([x, y, b]) => [x * r, y * r, b * r]), { x: -0.3 * r, y: 0 }), ap.pelo);

  // La cabeza de perfil: cráneo, frente, nariz, boca, mentón y mandíbula
  const R = (pts) => pts.map(([x, y]) => [x * r, y * r]);
  const formaCabeza = caminoSuave(R([
    [-1.0, -0.1], [-0.95, -0.8], [-0.3, -1.1], [0.5, -1.02], [0.95, -0.55], [1.02, -0.18],
    [1.36, 0.16], [1.04, 0.34], [1.1, 0.55], [1.0, 0.98], [0.42, 1.14], [-0.15, 0.88], [-0.78, 0.62],
  ]));
  pintar(ctx, formaCabeza, ap.piel, {
    sombra: 1.2, brillo: 0.7,
    detalle(ctx, pal) {
      // Sombra de barba (opcional)
      if (ap.barba) {
        ctx.fillStyle = ap.barba;
        ctx.beginPath(); ctx.ellipse(0.55 * r, 0.85 * r, 0.75 * r, 0.42 * r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(1.0 * r, 0.42 * r, 0.22 * r, 0.08 * r, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Pómulo
      ctx.fillStyle = 'rgba(200,80,70,0.18)';
      ctx.beginPath(); ctx.ellipse(0.55 * r, 0.35 * r, 0.25 * r, 0.16 * r, 0, 0, Math.PI * 2); ctx.fill();
      if (ESTILO.detallado) {
        // sombra debajo de la ceja, aleta de la nariz, surco de la sonrisa y la mandíbula
        ctx.fillStyle = pal.sombra;
        ctx.beginPath(); ctx.ellipse(0.62 * r, -0.28 * r, 0.32 * r, 0.12 * r, 0.1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = pal.sombraProfunda; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(1.0 * r, 0.08 * r); ctx.quadraticCurveTo(0.9 * r, 0.3 * r, 1.08 * r, 0.32 * r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.82 * r, 0.32 * r); ctx.quadraticCurveTo(0.72 * r, 0.52 * r, 0.8 * r, 0.7 * r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.2 * r, 0.75 * r); ctx.quadraticCurveTo(0.3 * r, 1.05 * r, 0.8 * r, 1.0 * r); ctx.stroke();
        ctx.strokeStyle = pal.brillo; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(0.85 * r, -0.7 * r); ctx.quadraticCurveTo(1.0 * r, -0.45 * r, 0.98 * r, -0.25 * r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.45 * r, 0.15 * r); ctx.lineTo(0.7 * r, 0.12 * r); ctx.stroke();
      }
      dibujarGesto(ctx, r, p.cara || 'normal', ap, pal);
    },
  });

  // Pelo de arriba (encima de la cabeza)
  dibujarPelo(ctx, r, ap);

  // Oreja (encima del pelo)
  pintar(ctx, caminoElipse(-0.24 * r, 0.16 * r, 0.16 * r, 0.25 * r, 0.2), ap.piel, {
    brillo: 0, sombra: 0.6,
    detalle(ctx, pal) {
      ctx.strokeStyle = pal.sombra; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.arc(-0.2 * r, 0.16 * r, 0.08 * r, -1.4, 1.4); ctx.stroke();
    },
  });

  // Anteojos de sol
  if (p.anteojos) {
    pintar(ctx, caminoSuave(R([[0.22, -0.42], [1.02, -0.42], [1.0, -0.05], [0.6, 0.05], [0.25, -0.08]])), '#121218', {
      brillo: 0.6,
      detalle(ctx) { linea(ctx, { x: 0.45 * r, y: -0.3 * r }, { x: 0.7 * r, y: -0.33 * r }, 0.7, 'rgba(140,200,255,0.8)'); },
    });
    linea(ctx, { x: 0.25 * r, y: -0.3 * r }, { x: -0.25 * r, y: -0.15 * r }, 0.8, '#121218');
  }
  ctx.restore();
}

// Ojos, cejas y boca según la cara que pone
function dibujarGesto(ctx, r, cara, ap, pal) {
  const tinta = '#1a0f12';
  const ojo = { x: 0.6 * r, y: -0.14 * r };
  const ceja = ap.pelo;

  if (cara === 'dolor' || cara === 'aguante') {
    // ojo apretado
    ctx.strokeStyle = tinta; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(ojo.x - 1.4, ojo.y - 0.4); ctx.lineTo(ojo.x + 0.4, ojo.y + 0.3); ctx.lineTo(ojo.x + 1.4, ojo.y - 0.2); ctx.stroke();
    linea(ctx, { x: 0.28 * r, y: -0.42 * r }, { x: 0.95 * r, y: -0.26 * r }, 1.2, ceja);
  } else if (cara === 'mareado') {
    ctx.strokeStyle = tinta; ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let a = 0; a < 12; a += 0.4) ctx.lineTo(ojo.x + Math.cos(a) * a * 0.12, ojo.y + Math.sin(a) * a * 0.12);
    ctx.stroke();
    linea(ctx, { x: 0.3 * r, y: -0.5 * r }, { x: 0.9 * r, y: -0.46 * r }, 1.1, ceja);
  } else if (cara === 'contento') {
    ctx.strokeStyle = tinta; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(ojo.x, ojo.y + 0.6, 1.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    linea(ctx, { x: 0.3 * r, y: -0.52 * r }, { x: 0.92 * r, y: -0.5 * r }, 1.1, ceja);
  } else {
    // ojo abierto: blanco, iris y párpado
    elipse(ctx, ojo.x, ojo.y, 1.35, 0.85, 0, '#f4ede4');
    circulo(ctx, ojo.x + 0.55, ojo.y + 0.05, 0.62, '#3a2416');
    circulo(ctx, ojo.x + 0.7, ojo.y - 0.15, 0.2, '#fff');
    linea(ctx, { x: ojo.x - 1.4, y: ojo.y - 0.6 }, { x: ojo.x + 1.4, y: ojo.y - 0.7 }, 0.7, tinta);
    // ceja: enojada si está serio o gritando
    const enojado = cara === 'serio' || cara === 'grito';
    linea(ctx, { x: 0.28 * r, y: -0.5 * r }, { x: 0.95 * r, y: (enojado ? -0.3 : -0.45) * r }, ap.cejasGruesas ? 1.8 : 1.3, ceja);
  }

  // Boca (de perfil, cerca del borde de la cara)
  const boca = { x: 0.95 * r, y: 0.6 * r };
  if (cara === 'grito' || cara === 'dolor') {
    pintar(ctx, caminoSuave([[boca.x - 1.6, boca.y - 0.9], [boca.x + 1.4, boca.y - 1], [boca.x + 1.3, boca.y + 1.8], [boca.x - 1.2, boca.y + 1.3]]), '#5a1620', {
      brillo: 0, sombra: 0.4,
      detalle(ctx) { ctx.fillStyle = '#f4ede4'; ctx.fillRect(boca.x - 1.4, boca.y - 1.1, 2.8, 0.8); },
    });
  } else if (cara === 'aguante') {
    // dientes apretados
    ctx.fillStyle = '#f4ede4'; ctx.fillRect(boca.x - 1.6, boca.y - 0.5, 2.6, 1.2);
    linea(ctx, { x: boca.x - 1.6, y: boca.y + 0.1 }, { x: boca.x + 1, y: boca.y + 0.1 }, 0.3, tinta);
  } else if (cara === 'contento') {
    ctx.strokeStyle = tinta; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(boca.x - 0.6, boca.y - 0.8, 1.6, 0.2 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  } else {
    linea(ctx, { x: boca.x - 1.6, y: boca.y + 0.1 }, { x: boca.x + 0.6, y: boca.y - (cara === 'serio' ? 0.1 : 0.3) }, 0.7, tinta);
  }
}

// Formas de pelo (en "radios de cabeza": 1 = el radio de la cabeza).
// Cada punto es [x, y, bulto]: el bulto hace los rulos u ondas.
const PELO = {
  // Rulos cortos (Metralleta)
  rulos: [
    [-0.72, 0.46, 0], [-1.04, 0.22, 0.17], [-1.16, -0.1, 0.17], [-1.14, -0.46, 0.17], [-0.98, -0.8, 0.17],
    [-0.7, -1.08, 0.17], [-0.34, -1.24, 0.17], [0.06, -1.28, 0.17], [0.44, -1.2, 0.17], [0.78, -0.98, 0.17],
    [0.98, -0.7, 0.15], [1.02, -0.46, 0.1],
    [0.74, -0.5, 0], [0.3, -0.6, 0], [-0.04, -0.42, 0], [-0.08, 0.06, 0], [-0.4, 0.3, 0],
  ],
  // Pelo ondulado con volumen y flequillo (Alca)
  ondulado: [
    [-0.62, 0.42, 0], [-1.3, 0.1, 0.2], [-1.4, -0.7, 0.32], [-0.85, -1.42, 0.36],
    [0.15, -1.62, 0.36], [1.0, -1.3, 0.34], [1.3, -0.8, 0.22], [1.12, -0.4, 0.12],
    [0.88, -0.6, -0.05], [0.66, -0.44, 0.05], [0.44, -0.68, -0.05], [0.12, -0.6, 0], [-0.12, -0.2, 0], [-0.12, 0.24, 0], [-0.36, 0.44, 0],
  ],
  // La parte de atrás del pelo ondulado, que llega a la nuca
  onduladoAtras: [
    [-0.4, 0.2, 0], [-1.2, -0.2, 0], [-1.42, 0.4, 0.3], [-1.18, 0.98, 0.3], [-0.62, 1.0, 0.25],
  ],
};

function dibujarPelo(ctx, r, ap) {
  const forma = PELO[ap.peloEstilo] || PELO.rulos;
  const puntos = forma.map(([x, y, b]) => [x * r, y * r, b * r]);
  pintar(ctx, caminoBultos(puntos, { x: -0.1 * r, y: -0.4 * r }), ap.pelo, {
    sombra: 1.3, brillo: 1,
    detalle(ctx, pal) {
      // Textura: rulitos o mechones dibujados adentro
      ctx.lineWidth = 0.6;
      if (ap.peloEstilo === 'ondulado') {
        // mechones largos en "S", con brillo arriba
        for (const [x, y, c] of [[-1.05, -0.75, 'sombra'], [-0.5, -1.25, 'brillo'], [0.15, -1.35, 'brillo'], [0.7, -1.05, 'sombra'], [-1.15, -0.1, 'sombra']]) {
          ctx.strokeStyle = pal[c]; ctx.lineWidth = c === 'brillo' ? 0.9 : 0.6;
          ctx.beginPath(); ctx.moveTo(x * r, y * r);
          ctx.bezierCurveTo((x + 0.3) * r, (y - 0.1) * r, (x + 0.2) * r, (y + 0.3) * r, (x + 0.55) * r, (y + 0.45) * r);
          ctx.stroke();
        }
      } else {
        // muchos rulitos chiquitos
        for (const [x, y] of [[-0.85, -0.6], [-0.5, -0.95], [-0.1, -1.08], [0.3, -1.02], [0.65, -0.82], [-0.85, -0.15], [-0.5, -0.5], [-0.1, -0.7], [0.3, -0.75], [-0.55, 0.05]]) {
          ctx.strokeStyle = pal.sombra;
          ctx.beginPath(); ctx.arc(x * r, y * r, 0.13 * r, 0.3, 4.6); ctx.stroke();
          circulo(ctx, (x + 0.04) * r, (y - 0.08) * r, 0.05 * r, pal.brillo);
        }
      }
    },
  });
}

// Cara mirando de frente (para romper la cuarta pared)
function dibujarCaraDeFrente(ctx, r, p, ap) {
  const tinta = '#1a0f12';
  if (ap.peloEstilo === 'ondulado') pintar(ctx, caminoElipse(0, 0.1 * r, 1.35 * r, 1.25 * r), ap.pelo);
  // orejas
  for (const s of [-1, 1]) pintar(ctx, caminoElipse(s * 0.98 * r, 0.15 * r, 0.24 * r, 0.34 * r), ap.piel, { brillo: 0.4 });
  // cara (óvalo con mandíbula)
  pintar(ctx, caminoSuave([[-0.95, -0.4], [-0.9, -1.0], [0, -1.15], [0.9, -1.0], [0.95, -0.4], [0.85, 0.6], [0.35, 1.12], [-0.35, 1.12], [-0.85, 0.6]].map(([x, y]) => [x * r, y * r])), ap.piel, {
    sombra: 1, brillo: 0.6,
    detalle(ctx) {
      if (ap.barba) { ctx.fillStyle = ap.barba; ctx.beginPath(); ctx.ellipse(0, 0.95 * r, 0.8 * r, 0.35 * r, 0, 0, Math.PI * 2); ctx.fill(); }
      // ojos
      for (const s of [-1, 1]) {
        elipse(ctx, s * 0.38 * r, -0.12 * r, 1.25, 0.85, 0, '#f4ede4');
        circulo(ctx, s * 0.38 * r, -0.1 * r, 0.6, '#3a2416');
        circulo(ctx, s * 0.38 * r + 0.2, -0.3 * r, 0.18, '#fff');
      }
      // cejas: una levantada (cara de "¿y este?")
      linea(ctx, { x: -0.62 * r, y: -0.45 * r }, { x: -0.18 * r, y: -0.42 * r }, 1.2, ap.pelo);
      linea(ctx, { x: 0.18 * r, y: -0.5 * r }, { x: 0.62 * r, y: -0.62 * r }, 1.2, ap.pelo);
      // nariz
      ctx.strokeStyle = 'rgba(80,40,30,0.6)'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(0.05 * r, -0.05 * r); ctx.lineTo(0.15 * r, 0.3 * r); ctx.lineTo(-0.05 * r, 0.34 * r); ctx.stroke();
      // media sonrisa canchera
      ctx.strokeStyle = tinta; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(-0.35 * r, 0.58 * r); ctx.quadraticCurveTo(0.05 * r, 0.7 * r, 0.42 * r, 0.48 * r); ctx.stroke();
    },
  });
  // pelo de arriba (casquete con rulos u ondas)
  const b = ap.peloEstilo === 'ondulado' ? 0.38 : 0.26;
  const alto = ap.peloEstilo === 'ondulado' ? 1.55 : 1.32;
  pintar(ctx, caminoBultos([
    [-1.0, -0.15, 0], [-1.1, -0.7, b], [-0.75, -alto + 0.15, b], [-0.2, -alto, b], [0.35, -alto, b], [0.85, -alto + 0.2, b],
    [1.1, -0.7, b], [1.0, -0.15, b * 0.5], [0.7, -0.6, 0], [0.1, -0.75, ap.peloEstilo === 'ondulado' ? -0.15 : 0], [-0.6, -0.65, 0],
  ].map(([x, y, bb]) => [x * r, y * r, bb * r]), { x: 0, y: -0.9 * r }), ap.pelo, { sombra: 1.2 });
  if (p.anteojos) {
    for (const s of [-1, 1]) pintar(ctx, caminoElipse(s * 0.38 * r, -0.12 * r, 0.34 * r, 0.22 * r), '#121218', { brillo: 0.5 });
    linea(ctx, { x: -0.1 * r, y: -0.15 * r }, { x: 0.1 * r, y: -0.15 * r }, 0.6, '#121218');
  }
}

const ALTO_BOTELLA = 28;   // en unidades del mundo (Metralleta mide 84)

// Botella de fernet (la usa Metralleta). (x, y) es el centro. Marca inventada: en la etiqueta
// está él guiñando un ojo. Si el dibujo no cargó, queda la botellita de código de abajo.
function dibujarBotellaFernet(ctx, x, y, angulo) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo);
  if (Sprites.dibujarSuelto(ctx, MetralletaLopez, 'botella_fernet', ALTO_BOTELLA)) { ctx.restore(); return; }
  pintar(ctx, caminoSuave([[-2.6, -3], [-1.2, -4], [-1.2, -7.5], [1.2, -7.5], [1.2, -4], [2.6, -3], [2.6, 6.2], [-2.6, 6.2]]), '#1f4a2a', {
    brillo: 0.6,
    detalle(ctx) {
      ctx.fillStyle = '#e9e2c9';            // etiqueta
      ctx.fillRect(-3, -0.5, 6, 3.5);
      ctx.fillStyle = '#b8222c';
      ctx.fillRect(-3, 0.8, 6, 1);
      ctx.fillStyle = '#d9b44a';            // tapita
      ctx.fillRect(-1.5, -8, 3, 1.6);
    },
  });
  ctx.restore();
}
