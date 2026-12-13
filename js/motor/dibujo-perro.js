// ============================================================
//  dibujo-perro.js  -  cómo se dibujan los perros (Rocky y la estampida)
// ============================================================
//
//  Mismo sistema que los humanos (ver dibujo.js), con otras partes.
//  Partes de una pose de perro:
//    cuerpoY = cuánto baja el cuerpo     incl = inclinación (+ = la cola baja, la cabeza sube)
//    cab  = cabeza                       boca = 0 cerrada a 1 abierta
//    d1, d2 = patas Delanteras (cercana y lejana)
//    t1, t2 = patas Traseras (cercana y lejana)
//    cola, zarpa (levantar la pata para rasguñar), lengua, anteojos
//
//  La "apariencia" de un perro: color, pecho (mancha), largo, grosor, alto,
//  escala, orejas ('rosa', 'caidas', 'paradas'), hocico, peludo, manchas...

// "sprite" = qué dibujo a mano usar cuando una cinemática fuerza esta pose (ver sprites.js).
const POSES_PERRO = {
  parado:   { sprite: 'guardia', cuerpoY: 0, incl: 0, cab: 0, boca: 0, d1: 8, d2: -6, t1: -10, t2: 6, cola: 40 },
  caminar:  { cuerpoY: 0, incl: 0, cab: 0, boca: 0, d1: 8, d2: -6, t1: -10, t2: 6, cola: 50 },
  agachado: { sprite: 'agachado', cuerpoY: 12, incl: -4, cab: 10, boca: 0, d1: 35, d2: 25, t1: -40, t2: -30, cola: 20 },
  salto:    { sprite: 'salto', cuerpoY: 0, incl: 12, cab: -5, boca: 0.3, d1: 60, d2: 50, t1: -60, t2: -50, cola: 70, aire: true },
  bloqueo:  { sprite: 'bloqueo', cuerpoY: 6, incl: -8, cab: 20, boca: 0, d1: 30, d2: 20, t1: -20, t2: -10, cola: 10 },
  golpeado: { sprite: 'golpeado', cuerpoY: 0, incl: 10, cab: -25, boca: 0.5, d1: -10, d2: -20, t1: -20, t2: 0, cola: 0 },
  mareado:  { sprite: 'mareado', cuerpoY: 4, incl: 0, cab: 15, boca: 0.4, d1: 10, d2: -4, t1: -8, t2: 6, cola: 0, lengua: true, pajaritos: true },
  volando:  { sprite: 'volando', cuerpoY: 0, incl: 30, cab: -20, boca: 0.6, d1: 40, d2: -30, t1: -40, t2: 20, cola: 90, aire: true },
  tumbado:  { sprite: 'tumbado', cuerpoY: 30, incl: 0, cab: 10, boca: 0.3, d1: 80, d2: 80, t1: -80, t2: -80, cola: 0, tumbado: true },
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

  const colorLejos = mezclarColor(ap.color, ESTILO.colorSombra, 0.4);   // patas de atrás, más oscuras
  const anchoPata = ap.anchoPata || G * 0.22;
  const hombroD = { x: L * 0.3, y: G * 0.15 };
  const caderaT = { x: -L * 0.32, y: G * 0.1 };

  // 1) Patas lejanas
  dibujarPataPerro(ctx, caderaT, p.t2, -p.t2 * 0.3 + 10, pata, anchoPata, colorLejos, ap, true);
  dibujarPataPerro(ctx, hombroD, p.d2, 0, pata, anchoPata, colorLejos, ap, false);

  // 2) Cola
  const baseCola = { x: -L * 0.55, y: -G * 0.15 };
  const puntaCola = segmento(baseCola.x, baseCola.y, -90 - (p.cola || 0) * 0.9 + 180 - 90, L * 0.28);
  pintar(ctx, caminoMiembro(baseCola, puntaCola, ap.peludo ? 3.2 : 2.2, ap.peludo ? 2 : 0.8), ap.colaColor || ap.color, { brillo: 0.5 });

  // 3) Cuerpo: pecho profundo, cintura finita y cadera musculosa
  const puntosCuerpo = [
    [-0.5 * L, -0.34 * G], [-0.2 * L, -0.44 * G], [0.15 * L, -0.46 * G], [0.38 * L, -0.64 * G],
    [0.6 * L, -0.26 * G], [0.63 * L, 0.15 * G], [0.46 * L, 0.54 * G], [0.15 * L, 0.46 * G],
    [-0.12 * L, 0.26 * G], [-0.36 * L, 0.44 * G], [-0.61 * L, 0.15 * G], [-0.6 * L, -0.22 * G],
  ];
  const formaCuerpo = ap.peludo
    ? caminoBultos(puntosCuerpo.map(([px, py]) => [px, py, G * 0.12]), { x: 0, y: 0 })
    : caminoSuave(puntosCuerpo);
  pintar(ctx, formaCuerpo, ap.color, {
    sombra: 2.4, brillo: 1.4,
    detalle(ctx, pal) {
      if (ap.manchas) ap.manchas(ctx, L, G);
      // Mancha blanca del pecho (la de Rocky)
      if (ap.pecho) {
        pintar(ctx, caminoSuave([[0.5 * L, -0.2 * G], [0.66 * L, -0.05 * G], [0.6 * L, 0.5 * G], [0.5 * L, 0.42 * G], [0.47 * L, 0.1 * G]]), ap.pecho, { contorno: false, brillo: 0.6, sombra: 1 });
      }
      if (ap.musculoso) {
        // Músculos marcados: hombro, muslo y costillas (con brillo, como pelo corto y lustroso)
        ctx.strokeStyle = pal.brillo; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(0.3 * L, 0.05 * G, G * 0.3, -2.4, -0.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(-0.33 * L, 0.05 * G, G * 0.3, -2.6, -0.7); ctx.stroke();
        ctx.strokeStyle = pal.sombra; ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo((-0.02 + i * 0.07) * L, 0.0 * G); ctx.quadraticCurveTo((0.02 + i * 0.07) * L, 0.2 * G, (0.0 + i * 0.07) * L, 0.36 * G); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(0.3 * L, 0.32 * G); ctx.quadraticCurveTo(0.4 * L, 0.42 * G, 0.5 * L, 0.38 * G); ctx.stroke();
      }
    },
  });

  // 4) Patas cercanas
  dibujarPataPerro(ctx, { x: caderaT.x + 3, y: caderaT.y }, p.t1, -p.t1 * 0.3 + 10, pata, anchoPata, ap.color, ap, true);
  const zarpa = p.zarpa || 0;
  dibujarPataPerro(ctx, { x: hombroD.x + 3, y: hombroD.y }, p.d1 + zarpa * 100, -zarpa * 30, pata, anchoPata, ap.color, ap, false);
  if (zarpa > 0.5) {
    // marcas del rasguño
    const garra = segmento(hombroD.x + 3, hombroD.y, p.d1 + zarpa * 100, pata * 2);
    for (let i = 0; i < 3; i++) linea(ctx, { x: garra.x + 3, y: garra.y - 6 + i * 4 }, { x: garra.x + 10, y: garra.y - 9 + i * 4 }, 1.2, 'rgba(255,255,255,0.85)');
  }

  // 5) Cabeza
  dibujarCabezaPerro(ctx, L, G, p, ap);

  ctx.restore();
}

function dibujarPataPerro(ctx, inicio, ang1, ang2, largo, ancho, color, ap, trasera) {
  const rodilla = segmento(inicio.x, inicio.y, ang1, largo);
  const pie = segmento(rodilla.x, rodilla.y, ang1 + ang2 + (trasera ? -8 : 0), largo);
  const musculo = ap.musculoso ? ancho * 0.25 : 0;
  // parte de abajo primero, el muslo/hombro encima
  pintar(ctx, caminoMiembro(rodilla, pie, ancho * 0.55, ancho * 0.46, 0, 0), color, { brillo: 0.6, sombra: 1 });
  if (trasera) pintar(ctx, caminoMiembro(inicio, rodilla, ancho * 0.95, ancho * 0.5, musculo, musculo * 1.4, 0.35), color, { brillo: 0.8 });
  else pintar(ctx, caminoMiembro(inicio, rodilla, ancho * 0.78, ancho * 0.5, musculo * 1.2, musculo, 0.3), color, { brillo: 0.8 });
  // Patita, con los deditos
  pintar(ctx, caminoElipse(pie.x + ancho * 0.32, pie.y + ancho * 0.02, ancho * 0.82, ancho * 0.46), ap.patas || color, {
    brillo: 0.5, sombra: 0.8,
    detalle(ctx, pal) {
      ctx.strokeStyle = pal.contorno; ctx.lineWidth = 0.6;
      for (const dx of [0.35, 0.75]) { ctx.beginPath(); ctx.moveTo(pie.x + ancho * dx, pie.y - ancho * 0.1); ctx.lineTo(pie.x + ancho * dx, pie.y + ancho * 0.4); ctx.stroke(); }
    },
  });
}

function dibujarCabezaPerro(ctx, L, G, p, ap) {
  const cuello = { x: L * 0.42, y: -G * 0.32 };
  const rc = G * 0.4 * (ap.tamCabeza || 1);   // radio de la cabeza
  const hoc = ap.hocico || 1;
  // las coordenadas de la cara van en "radios de cabeza"; el hocico se estira con hoc
  const H = (pts) => pts.map(([x, y]) => [(x > 0.9 ? 0.9 + (x - 0.9) * hoc : x) * rc, y * rc]);

  ctx.save();
  ctx.translate(cuello.x + rc * 0.6 + (p.cabAdelante || 0), cuello.y - rc * 0.35);
  ctx.rotate(p.cab * GRADOS);

  // Cuello grueso que une la cabeza con el cuerpo
  pintar(ctx, caminoMiembro({ x: -rc * 0.95, y: rc * 0.75 }, { x: -rc * 0.1, y: rc * 0.1 }, rc * 0.78, rc * 0.62), ap.color, { brillo: 1 });
  if (ap.collar) {
    pintar(ctx, caminoMiembro({ x: -rc * 0.75, y: -rc * 0.3 }, { x: -rc * 0.25, y: rc * 1.0 }, rc * 0.16, rc * 0.16), ap.collar, {
      brillo: 0.5,
      detalle(ctx) { circulo(ctx, -rc * 0.4, rc * 0.62, rc * 0.07, '#ffe9a0'); },
    });
    circulo(ctx, -rc * 0.2, rc * 1.12, rc * 0.13, '#e8b84a');   // chapita
  }

  // Oreja de atrás
  if (ap.orejas === 'caidas') pintar(ctx, caminoElipse(-rc * 0.55, -rc * 0.1, rc * 0.32, rc * 0.6, 0.3), tono(ap.color, 0.75));

  // Mandíbula de abajo (gira con p.boca). Va antes que el cráneo, así queda "debajo".
  ctx.save();
  ctx.translate(rc * 0.45, rc * 0.38);
  ctx.rotate(p.boca * 35 * GRADOS);
  if (p.boca > 0.15) {
    // interior de la boca
    pintar(ctx, caminoSuave([[0, -rc * 0.35], [rc * 1.15 * hoc, -rc * 0.6], [rc * 1.15 * hoc, rc * 0.05], [0, rc * 0.2]]), '#6b1c25', { brillo: 0 });
  }
  pintar(ctx, caminoSuave([[-rc * 0.1, -rc * 0.05], [rc * 1.15 * hoc, rc * 0.0], [rc * 1.12 * hoc, rc * 0.28], [rc * 0.2, rc * 0.45], [-rc * 0.15, rc * 0.3]]), ap.colorHocico || ap.color, {
    brillo: 0.5,
    detalle(ctx) {
      if (p.boca > 0.15) { ctx.fillStyle = '#fff'; ctx.fillRect(rc * 0.95 * hoc, -rc * 0.12, 1.4, 2); }
    },
  });
  if (p.lengua) pintar(ctx, caminoElipse(rc * 0.7 * hoc, rc * 0.5, rc * 0.24, rc * 0.42, 0.2), '#e86d8a', { brillo: 0.4 });
  ctx.restore();

  // Cráneo ancho de pitbull, cachetes y hocico, todo en una sola silueta
  const formaCara = caminoSuave(H([
    [-0.9, -0.2], [-0.66, -0.9], [0.1, -1.08], [0.7, -0.82], [0.92, -0.48],
    [1.5, -0.46], [1.78, -0.26], [1.74, 0.16], [1.3, 0.4], [0.78, 0.92], [-0.2, 1.0], [-0.86, 0.5],
  ]));
  pintar(ctx, formaCara, ap.color, {
    sombra: 1.8, brillo: 1,
    detalle(ctx, pal) {
      if (ap.colorHocico && ap.colorHocico !== ap.color) {
        pintar(ctx, caminoSuave(H([[0.9, -0.5], [1.8, -0.4], [1.8, 0.4], [1.0, 0.45], [0.8, 0]])), ap.colorHocico, { contorno: false, brillo: 0 });
      }
      if (ap.detalleCabeza) ap.detalleCabeza(ctx, rc, p);
      // Arruguitas de la frente (cara de concentrado) y línea de la boca
      ctx.strokeStyle = pal.sombra; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(rc * 0.1, -rc * 0.78); ctx.quadraticCurveTo(rc * 0.3, -rc * 0.62, rc * 0.55, -rc * 0.7); ctx.stroke();
      ctx.strokeStyle = pal.contorno; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(rc * 0.55, rc * 0.42); ctx.quadraticCurveTo(rc * (0.9 + 0.5 * hoc), rc * 0.4, rc * (0.9 + 0.8 * hoc), rc * 0.2); ctx.stroke();
      // Cachete marcado
      ctx.strokeStyle = pal.brillo; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(rc * 0.45, rc * 0.2, rc * 0.38, -1.2, 0.4); ctx.stroke();
      // Ojo y ceja seria
      elipse(ctx, rc * 0.5, -rc * 0.42, rc * 0.15, rc * 0.11, -0.2, '#e8dccb');
      circulo(ctx, rc * 0.54, -rc * 0.42, rc * 0.09, ap.ojo || '#2a1a0f');
      circulo(ctx, rc * 0.56, -rc * 0.46, rc * 0.03, '#fff');
      linea(ctx, { x: rc * 0.22, y: -rc * 0.66 }, { x: rc * 0.75, y: -rc * 0.5 }, 1.3, pal.contorno);
    },
  });

  // Trufa (nariz) con brillito
  pintar(ctx, caminoElipse(rc * (0.9 + 0.84 * hoc), -rc * 0.18, rc * 0.2, rc * 0.15), ap.nariz || '#111', {
    brillo: 0.5,
    detalle(ctx) { circulo(ctx, rc * (0.9 + 0.84 * hoc) + 0.6, -rc * 0.24, rc * 0.04, 'rgba(255,255,255,0.7)'); },
  });

  // Oreja de adelante
  if (ap.orejas === 'rosa') {
    // orejas de pitbull: chiquitas y dobladas
    pintar(ctx, caminoSuave([[-rc * 0.5, -rc * 0.62], [-rc * 0.05, -rc * 1.18], [rc * 0.2, -rc * 0.95], [rc * 0.05, -rc * 0.62]]), tono(ap.color, 0.9), { brillo: 0.6 });
  } else if (ap.orejas === 'caidas') {
    pintar(ctx, caminoElipse(-rc * 0.15, -rc * 0.05, rc * 0.32, rc * 0.62, 0.2), tono(ap.color, 0.82));
  } else if (ap.orejas === 'paradas') {
    pintar(ctx, caminoSuave([[-rc * 0.45, -rc * 0.6], [-rc * 0.1, -rc * 1.5], [rc * 0.2, -rc * 0.7]]), tono(ap.color, 0.88));
  }

  // Anteojos de sol (los de Rocky transformado)
  if (p.anteojos || ap.anteojos) {
    pintar(ctx, caminoSuave([[rc * 0.1, -rc * 0.64], [rc * 0.95, -rc * 0.62], [rc * 0.9, -rc * 0.22], [rc * 0.5, -rc * 0.16], [rc * 0.15, -rc * 0.3]]), '#0b0b10', {
      brillo: 0.8,
      detalle(ctx) { linea(ctx, { x: rc * 0.3, y: -rc * 0.52 }, { x: rc * 0.6, y: -rc * 0.56 }, 1.1, 'rgba(140,200,255,0.75)'); },
    });
    linea(ctx, { x: rc * 0.12, y: -rc * 0.52 }, { x: -rc * 0.55, y: -rc * 0.4 }, 1.4, '#0b0b10');
  }
  ctx.restore();
}
