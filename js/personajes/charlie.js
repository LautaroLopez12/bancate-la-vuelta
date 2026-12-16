// ============================================================
//  CHARLIE  -  el barbero de Lautaro
// ============================================================
//
//  Petiso (entre Raquel y Alca), flaco pero con buen físico. Remera negra oversize
//  con una estampita dorada, pantalón negro, zapatillas blancas, reloj negro y
//  tatuajes en el brazo. Barbero, fumanchero, tranquilo e inteligente emocionalmente.
//  Pelea como alguien que nunca peleó: piñas rectas de novato y patadas rectas al pecho.
//
//  Especiales:
//   1) Tijeretazo: salta derecho al rival con una tijera en cada mano (colgada de
//      un dedo) y mete cuatro cortes cruzados: corta con una mientras carga la otra,
//      después al revés, y otra vez las dos.
//   2) ¡Leroy!: entra corriendo Leroy, su perro. Charlie lo quiere frenar de la
//      correa y sale volando atrás, asustado. Leroy tira al rival; Charlie cae de
//      pie secándose el sudor.
//
//  Emotes: se fuma uno (contento, +25% de vida) y revolea la tijera en el dedo:
//  "Tenés el pelo largo, mono".
//  EASTER EGG: si se fuma MÁS de 3 en la pelea, queda con los ojos rojos y achinados
//  el resto de la pelea: el emote ya solo cura 10% y pega un 20% menos.
//
//  Reventada "EL GIGANTE": con anteojos de sol, fuma; del humo sale un porro gigante
//  con ojos rojos que hace fuerza para consumirse. Charlie y el porro soplan JUNTOS una
//  nube de humo que hace desaparecer al rival, y queda de brazos cruzados al lado del gigante.
//
//  Los dibujos se hicieron con IA (Gemini) a partir de sus fotos.
//  Originales en assets/sprites/charlie/_originales-ia/.

const Charlie = {
  // ---------- 1) Datos ----------
  id: 'charlie',
  nombre: 'Charlie',
  apodo: null,
  descripcion: 'El barbero. Tijera en mano, Leroy de la correa y siempre relajado.',
  tipo: 'humano',
  stats: { vida: 3, fuerza: 3.5, velocidad: 3.5 },
  salto: 8.2,
  cuerpo: { ancho: 21, alto: 78, altoAgachado: 52 },     // el petiso

  // ---------- 2) Apariencia (por si falta algún dibujo: el muñeco de código) ----------
  apariencia: {
    escala: 1.07,
    piel: '#d8a57f',
    pelo: '#1d1714',
    peloEstilo: 'ondulado',
    remera: '#141414',
    mangas: '#141414',
    mangaLarga: false,
    pantalon: '#141414',
    zapatillas: '#f2f2f2',
    suela: '#f2f2f2',
    detalleZapatillas: '#d0d0d0',
    musculos: true,
    complexion: { hombros: 7.6, pecho: 7.2, cintura: 5.8, cadera: 6, brazo: 2.8, antebrazo: 2.5, muslo: 4.2, canilla: 3.1, musculo: 0.6 },
  },
  aparienciaAlternativa: { remera: '#e6e6e6', mangas: '#e6e6e6' },

  // ---------- 2b) Dibujos ----------
  sprites: {
    carpeta: 'assets/sprites/charlie/',
    ancla: { x: 160, y: 232 },
    // la moto, el porro gigante y el soplido van en un cuadro de 480x400 con los pies en 240,392
    anclas: Object.fromEntries(['entrada_1', 'moto_1', 'porro_1', 'porro_2', 'porro_sopla', 'fatality_sopla'].map((n) => [n, { x: 240, y: 392 }])),
    pixelesPorUnidad: 2,
    animaciones: {
      guardia:        { cuadros: 2, fps: 2 },
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 5 },
      agachado:       { cuadros: 1 },
      salto:          { cuadros: 1 },
      bloqueo:        { cuadros: 1 },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      golpe1:         { archivos: ['guardia_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },   // piña recta de novato
      golpe2:         { archivos: ['guardia_1', 'golpe2_1', 'golpe2_1', 'golpe2_1'] },
      golpe3:         { archivos: ['golpe2_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },
      patada:         { archivos: ['guardia_1', 'patada_1', 'patada_1', 'patada_1'] },   // recta al pecho
      golpeAgachado:  { archivos: ['agachado_1', 'golpeAgachado_1', 'golpeAgachado_1', 'golpeAgachado_1'] },
      patadaAgachada: { archivos: ['agachado_1', 'patadaAgachada_1', 'patadaAgachada_1', 'patadaAgachada_1'] },
      golpeAire:      { archivos: ['golpe1_1'] },
      patadaAire:     { archivos: ['patadaAire_1'] },
      golpeado:       { cuadros: 1 },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { archivos: ['golpeado_1'], giro: -40, giroExtra: 0 },
      tumbado:        { cuadros: 1 },
      levantarse:     { archivos: ['agachado_1'] },
    },
    extras: ['entrada_1', 'entrada_2', 'moto_1', 'emote1_1', 'emote2_1', 'especial1_A', 'especial1_B',
             'especial2_vuela', 'especial2_aterriza', 'leroy_corre_1', 'fatality_fuma', 'fatality_sopla',
             'fatality_brazos', 'porro_1', 'porro_2', 'porro_sopla', 'guardia_fumado', 'seleccion_1'],

    elegir(l) {
      const f = l.frameEstado;
      if (!(l instanceof Luchador)) return l.estado === 'victoria' ? 'seleccion_1' : null;
      if (l.estado === 'especial') {
        const def = l.especial.def;
        const d = l.especial.datos;
        if (def.tipo === 'tijeras') {
          if (f < def.preparacion) return 'guardia_1';
          // juego de tijeras: corta con una mano mientras carga la otra, y al revés (2 veces cada una)
          const corte = Math.min(def.cortes - 1, Math.floor((f - def.preparacion) / def.cadaCorte));
          return corte % 2 ? 'especial1_B' : 'especial1_A';
        }
        if (d.fase === 'vuela' || (d.fase === 'cae' && !d.aterrizo)) return 'especial2_vuela';
        if (d.fase === 'cae') return 'especial2_aterriza';
        return 'bloqueo_1';                        // ve venir a Leroy y se asusta
      }
      if (l.estado === 'emote') return l.emoteIndice === 0 ? 'emote1_1' : 'emote2_1';
      if (l.estado === 'victoria') return 'fatality_brazos';
      // easter egg: muy fumado, en guardia con los ojos rojos
      if (l.fumado && (l.estado === 'quieto' || l.estado === 'entrada')) return 'guardia_fumado';
      return null;
    },
  },

  // ---------- 3) Golpes (novato que nunca peleó) ----------
  ataques: {
    golpe1: {  // piña recta, torpe
      startup: 5, active: 3, recovery: 11, danio: 36, hitstun: 14, blockstun: 8, empuje: 1.3, avance: 1.4,
      hitbox: { x: 10, y: -70, w: 30, h: 14 }, siguiente: 'golpe2',
      pose: { lean: 14, bF1: 90, bF2: 0, bA1: -10, bA2: 20 },
    },
    golpe2: {  // la otra recta
      startup: 6, active: 3, recovery: 12, danio: 42, hitstun: 15, blockstun: 9, empuje: 1.6, avance: 1.6,
      hitbox: { x: 8, y: -72, w: 32, h: 16 }, siguiente: 'golpe3',
      pose: { lean: 18, bA1: 90, bA2: 0, bF1: 30, bF2: 120 },
    },
    golpe3: {  // otra más, con todo el cuerpo
      startup: 8, active: 4, recovery: 20, danio: 54, hitstun: 20, blockstun: 11, empuje: 2.4, lanza: 3.6, avance: 2.4,
      hitbox: { x: 8, y: -74, w: 32, h: 20 },
      pose: { lean: 24, bF1: 95, bF2: 0, bA1: 20, bA2: 100 },
    },
    patada: {  // recta al pecho
      startup: 8, active: 4, recovery: 14, danio: 50, hitstun: 17, blockstun: 10, empuje: 2.2,
      hitbox: { x: 8, y: -66, w: 42, h: 18 },
      pose: { lean: -16, pF1: 95, pF2: 0, pA1: -10, pA2: 0, bA1: -40, bA2: 30, bF1: 40, bF2: 40 },
    },
    golpeAgachado: {
      startup: 5, active: 3, recovery: 10, danio: 32, hitstun: 13, blockstun: 8, empuje: 1.2, agachado: true,
      hitbox: { x: 12, y: -46, w: 28, h: 14 },
      pose: { bF1: 95, bF2: 0, lean: 24 },
    },
    patadaAgachada: {
      startup: 8, active: 4, recovery: 18, danio: 40, hitstun: 17, blockstun: 10, empuje: 1.4, altura: 'bajo', agachado: true,
      hitbox: { x: 8, y: -16, w: 44, h: 14 },
      pose: { lean: -8, pF1: 92, pF2: 0, pA1: 40, pA2: -130 },
    },
    golpeAire: {
      startup: 5, active: 7, recovery: 8, danio: 40, hitstun: 15, blockstun: 9, empuje: 1.8, altura: 'alto', aire: true,
      hitbox: { x: 8, y: -70, w: 28, h: 20 },
      pose: { bF1: 115, bF2: 0, lean: 10 },
    },
    patadaAire: {
      startup: 5, active: 9, recovery: 10, danio: 50, hitstun: 18, blockstun: 10, empuje: 2.2, altura: 'alto', aire: true,
      hitbox: { x: 6, y: -40, w: 36, h: 26 },
      pose: { pF1: 120, pF2: 10, pA1: -30, pA2: -60, lean: -10 },
    },
  },

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Tijeretazo',
      descripcion: 'Salta derecho al rival con una tijera en cada mano y mete cuatro cortes cruzando los brazos.',
      tipo: 'tijeras',
      enfriamiento: 220,
      preparacion: 8, salto: 6.2, vx: 4.6, cortes: 4, cadaCorte: 7, recuperacion: 14,
      hitbox: { x: 4, y: -78, w: 34, h: 50 },
      golpe: { danio: 20, hitstun: 12, blockstun: 6, empuje: 0.6 },
    },
    {
      nombre: '¡Leroy!',
      descripcion: 'Entra Leroy corriendo y arrastra a Charlie de la correa. Leroy tira al rival.',
      tipo: 'leroy',
      enfriamiento: 540,
      velocidad: 6.5,
      largoCorrea: 46, altoVuelo: 26, sueltaDespues: 40, recuperacion: 40,
      grito: '¡LEROY, NO! ¡QUIETO!',
      alivio: 'Uff... *se seca el sudor*',
      perro: { sprite: 'leroy_corre_1', altoDibujo: 42, color: '#d9a85b', pecho: '#d9a85b', largo: 60, grosor: 30, alto: 26, escala: 0.8, orejas: 'caidas', nariz: '#2a1a12' },
      golpe: { danio: 58, hitstun: 20, empuje: 3, lanza: 4.6, imbloqueable: true },
    },
  ],

  // ---------- 5) Emotes, entrada, victoria, reventada ----------
  emotes: [
    {
      nombre: 'Uno tranqui',   // se fuma uno: +25% de vida (o 10% si ya está muy fumado)
      duracion: 120,
      alEmpezar(l) { Efectos.texto(l.x, l.y - 108, '*fuma*', { tam: 14, vida: 40, color: '#d8d2c3' }); },
      cadaFrame(l, f) {
        if (f % 10 === 0) {
          Efectos.particula({ x: l.x + l.mira * 12, y: l.y - 82, vx: azar(-0.3, 0.3), vy: -azar(0.4, 0.9),
                              vida: 40, color: '#d9d4cc', tam: azar(3, 5), forma: 'circulo' });
        }
        if (f !== 100) return;
        // Para que no se pueda abusar, cura una vez cada 12 segundos (como la birra de Metralleta).
        l.porrosFumados = (l.porrosFumados || 0) + 1;
        if (l.porrosFumados > 3 && !l.fumado) {
          // EASTER EGG: el cuarto ya es demasiado
          l.fumado = true;
          l.fuerzaBase *= 0.8;
          l.fuerza = Math.min(l.fuerza, l.fuerzaBase);
          Efectos.texto(l.x, l.y - 124, '*ojos rojos*', { tam: 18, color: '#ff6b6b', vida: 70 });
        }
        if (l.esperaBirra > 0) { Efectos.texto(l.x, l.y - 110, 'ahh...', { tam: 14, vida: 30 }); return; }
        const cura = l.fumado ? 0.1 : 0.25;
        l.vida = Math.min(l.vidaMax, l.vida + Math.round(l.vidaMax * cura));
        l.esperaBirra = 12 * 60;
        Efectos.texto(l.x, l.y - 116, l.fumado ? '+10% VIDA' : '¡+25% VIDA!', { tam: 20, color: '#9df26a', vida: 50 });
      },
    },
    {
      nombre: 'Tijera en el dedo',
      duracion: 100,
      alEmpezar(l) { Efectos.globo(l.x, l.y - 104, 'Tenés el pelo largo, mono.', 80); },
      cadaFrame(l, f) {
        if (f % 12 === 0) Efectos.chispas(l.x + l.mira * 14, l.y - 82, '#e8f6ff', 2);
      },
    },
  ],

  // ENTRADA: llega en la moto desde el costado, derrapa, se baja con estilo y se pone en guardia.
  entrada: {
    duracion: 170,
    LLEGA: 60,
    alEmpezar(l, mundo) {
      const d = l.datosAnimacion;
      d.mundo = mundo;
      d.xFinal = l.x;
      d.xInicio = l.x - l.mira * 260;      // viene de atrás suyo, de afuera de la pantalla
      l.x = d.xInicio;
      l.spriteForzado = 'entrada_1';
      Sonido.reproducir('aire');
    },
    cadaFrame(l, f) {
      const d = l.datosAnimacion;
      const LLEGA = Charlie.entrada.LLEGA;
      if (f < LLEGA) {
        l.x = mezclar(d.xInicio, d.xFinal, 1 - Math.pow(1 - f / LLEGA, 2));
        l.spriteForzado = 'entrada_1';
        if (f % 3 === 0) Efectos.polvo(l.x - l.mira * 44, CONFIG.SUELO, 2);
        if (f > LLEGA - 20) l.giroSprite = -6 * Math.sin(((f - (LLEGA - 20)) / 20) * Math.PI);   // el derrape
      } else if (f === LLEGA) {
        l.x = d.xFinal;
        l.giroSprite = 0;
        Efectos.polvo(l.x - l.mira * 30, CONFIG.SUELO, 14);
        Efectos.sacudir(3, 8);
        Efectos.texto(l.x, l.y - 80, '¡SKRRR!', { tam: 18, color: '#e8e8e8', vida: 40 });
      } else if (f === LLEGA + 30) {
        // se baja: la moto queda estacionada atrás suyo (es un Actor: se dibuja atrás de los luchadores).
        // Dura 5 segundos y se va desvaneciendo, para no molestar en la pelea.
        const moto = new Actor('charlie', l.x - l.mira * 30, l.mira);
        moto.spriteForzado = 'moto_1';
        moto.actualizar = function () {
          this.frameEstado++;
          if (this.frameEstado > 260) this.alfa = Math.max(0, 1 - (this.frameEstado - 260) / 40);
          if (this.frameEstado > 300) this.vivo = false;
        };
        d.mundo.entidades.push(moto);
        l.spriteForzado = 'entrada_2';
      } else if (f === LLEGA + 80) {
        l.spriteForzado = null;
        Efectos.texto(l.x, l.y - 100, 'Tranqui...', { tam: 16, vida: 40 });
      }
    },
    alTerminar(l) {
      const d = l.datosAnimacion;
      if (d.xFinal !== undefined) l.x = d.xFinal;
      l.giroSprite = 0;
    },
  },

  // VICTORIA: de brazos cruzados con los anteojos de sol
  victoria: {
    duracion: 150,
    cadaFrame(l, f) {
      if (f === 30) Efectos.globo(l.x, l.y - 104, '¿Te emparejo los costados?', 100);
    },
  },

  // REVENTADA
  fatality: {
    nombre: 'EL GIGANTE',
    duracion: 520,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      // si quedó pegado al rival, unos pasitos para atrás
      if (f < 25 && Math.abs(g.x - p.x) < 100) g.x = limitar(g.x - g.mira * 3, 30, CONFIG.ANCHO - 30);
      // 1) Anteojos de sol y fuma
      if (f === 0) g.spriteForzado = 'fatality_fuma';
      if (f > 60 && f < 170 && f % 5 === 0) {
        Efectos.particula({ x: g.x + g.mira * 10 + azar(-4, 4), y: g.y - 86, vx: azar(-0.4, 0.4), vy: -azar(0.5, 1),
                            vida: 50, color: '#d9d4cc', tam: azar(3, 6), forma: 'circulo' });
      }
      // 2) Del humo sale el porro gigante (atrás de Charlie), que hace fuerza para consumirse
      if (f === 120) {
        d.porro = { x: limitar(g.x - g.mira * 52, 24, CONFIG.ANCHO - 24) };
        // es un Actor con su dibujo: así queda atrás de los luchadores
        d.objPorro = new Actor('charlie', d.porro.x, g.mira);
        d.objPorro.spriteForzado = 'porro_1';
        mundo.entidades.push(d.objPorro);
        Sonido.reproducir('transformar');
        Efectos.polvo(d.porro.x, CONFIG.SUELO, 12);
        for (let i = 0; i < 24; i++) {
          Efectos.particula({ x: d.porro.x + azar(-26, 26), y: CONFIG.SUELO - azar(0, 90), vx: azar(-0.8, 0.8), vy: -azar(0.2, 1),
                              vida: azar(30, 50), color: '#e3ded6', tam: azar(5, 9), forma: 'circulo' });
        }
      }
      if (d.porro) {
        // hace fuerza: tiembla
        d.objPorro.x = d.porro.x + (f > 150 && f < 240 ? azar(-1, 1) : 0);
        if (f === 160) Efectos.texto(d.porro.x, CONFIG.SUELO - 110, '¡NGGGHHH!', { tam: 18, color: '#ff8a5a', vida: 50 });
        if (f === 200) { d.objPorro.spriteForzado = 'porro_2'; Efectos.chispas(d.porro.x, CONFIG.SUELO - 90, '#ff8a1e', 12); }
        if (f % 6 === 0 && f < 400) {
          Efectos.particula({ x: d.porro.x + azar(-8, 8), y: CONFIG.SUELO - 100, vx: azar(-0.3, 0.3), vy: -azar(0.4, 1),
                              vida: 40, color: '#d9d4cc', tam: azar(4, 7), forma: 'circulo' });
        }
      }
      // 3) Charlie y el porro soplan JUNTOS la nube de humo hacia el rival
      if (f === 250) {
        g.spriteForzado = 'fatality_sopla';
        d.objPorro.spriteForzado = 'porro_sopla';
        Efectos.texto(d.porro.x, CONFIG.SUELO - 120, '¡FUUUUH!', { tam: 20, color: '#f2efe9', vida: 50 });
        Sonido.reproducir('aire');
        d.nube = { x: g.x + g.mira * 34, r: 8 };
      }
      if (d.nube && !d.borro) {
        d.nube.x += g.mira * 3.2;
        d.nube.r = Math.min(40, d.nube.r + 1);
        // el chorro del porro, que sale por arriba de Charlie
        if (f % 2 === 0) {
          Efectos.particula({ x: d.porro.x + g.mira * 40, y: CONFIG.SUELO - 62 + azar(-4, 4), vx: g.mira * azar(2.5, 3.5), vy: azar(0, 0.5),
                              vida: 45, color: '#ece8e1', tam: azar(5, 9), forma: 'circulo' });
        }
        if (f % 2 === 0) {
          Efectos.particula({ x: d.nube.x + azar(-d.nube.r, d.nube.r) * 0.6, y: g.y - 70 + azar(-d.nube.r, d.nube.r) * 0.5,
                              vx: g.mira * 1.2, vy: azar(-0.3, 0.3), vida: 40, color: azar(0, 1) < 0.5 ? '#e3ded6' : '#c9c3b8',
                              tam: azar(6, 11), forma: 'circulo' });
        }
        // la nube llega al rival: lo envuelve y desaparece
        if ((d.nube.x - p.x) * g.mira >= -10) {
          d.borro = f;
          Efectos.texto(p.x, p.y - 100, '*puf*', { tam: 22, color: '#f2efe9', vida: 50 });
        }
      }
      if (d.borro && !p.oculto) {
        p.poseForzada = poseDe(p, 'mareado');
        p.alfa = Math.max(0, 1 - (f - d.borro) / 40);
        if (f % 2 === 0) {
          Efectos.particula({ x: p.x + azar(-20, 20), y: p.y - azar(10, 90), vx: azar(-0.5, 0.5), vy: -azar(0.2, 0.8),
                              vida: 40, color: '#e3ded6', tam: azar(6, 10), forma: 'circulo' });
        }
        if (p.alfa <= 0) { p.oculto = true; p.alfa = 1; }
      }
      // 4) De brazos cruzados, sonriendo al lado del gigante
      if (d.borro && f === d.borro + 60) {
        g.spriteForzado = 'fatality_brazos';
        d.objPorro.spriteForzado = 'porro_2';
        Efectos.texto(CONFIG.ANCHO / 2, 80, '¡SE HIZO HUMO!', { fijo: true, tam: 50, color: '#cfe8c0', vida: 110, sube: 0 });
      }
      const fin = d.borro && f >= d.borro + 170;
      if (fin && d.objPorro) d.objPorro.vivo = false;
      return fin;
    },
  },

  // La correa de Leroy mientras Charlie vuela (del puño de Charlie al arnés del perro)
  dibujarExtra(ctx, l) {
    if (l.estado !== 'especial' || !l.especial || l.especial.def.tipo !== 'leroy') return;
    const d = l.especial.datos;
    if (d.fase !== 'vuela' || !d.perro || !d.perro.vivo) return;
    ctx.save();
    ctx.strokeStyle = '#2f5fd6';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(l.x + l.mira * 44, l.y - 12);
    ctx.quadraticCurveTo((l.x + d.perro.x) / 2, CONFIG.SUELO - 30, d.perro.x - d.perro.direccion * 10, CONFIG.SUELO - 28);
    ctx.stroke();
    ctx.restore();
  },
};

PERSONAJES.push(Charlie);
