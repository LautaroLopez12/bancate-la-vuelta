// ============================================================
//  QUIRCE  -  Mariano, el hermano de Lautaro
// ============================================================
//
//  Mide como Metralleta (1,80) pero es el más flaco de todos. Basquetbolista,
//  inteligente y estratégico. Anteojos, pelo ondulado con un mechón celeste flúor,
//  remera verde oliva con su estrella, jean y zapatillas de lona negras.
//  Pelea como una persona común con buena técnica: patada lateral al hígado,
//  pisotón de karate en el aire y patada lateral baja a la pantorrilla.
//
//  Especiales:
//   1) Química: mezcla químicos y le sale una poción al azar:
//        roja    -> se la toma y recupera 20% de vida
//        verde   -> la rompe en el piso y queda un charco verde que envenena 5 segundos
//        violeta -> la revolea en arco hasta medio escenario
//   2) Setup Gamer: sale disparado contra el rival como si tuviera rueditas,
//      con los brazos arriba y la lengua afuera: "¡UUUUUUUHH!"
//
//  Reventada "MEDIA VIDA DEDICADA AL ARTE DE RIMAR": se toma un trago de la coctelera,
//  se le prende la marca del cuello, saca la espada gigante de un portal rojo del piso,
//  salta, mete cuatro cortes a dos manos y un último golpe que manda al rival a volar.
//  Termina con la espada al hombro y la pelota bajo el brazo.
//  (La marca y la espada son diseños propios del juego.)
//
//  Los dibujos se hicieron con IA (Gemini) a partir de sus fotos.
//  Originales en assets/sprites/quirce/_originales-ia/.

const Quirce = {
  // ---------- 1) Datos ----------
  id: 'quirce',
  nombre: 'Quirce',
  apodo: null,
  descripcion: 'Basquetbolista y estratega. Química casera, setup gamer y media vida dedicada al arte de rimar.',
  tipo: 'humano',
  stats: { vida: 3.75, fuerza: 3.5, velocidad: 4.5 },
  salto: 8.8,                                           // basquetbolista: salta bien
  cuerpo: { ancho: 20, alto: 84, altoAgachado: 56 },     // alto como Metralleta, pero flaquito

  // ---------- 2) Apariencia (por si falta algún dibujo: el muñeco de código) ----------
  apariencia: {
    escala: 1.15,
    piel: '#e0b089',
    pelo: '#1d1714',
    peloEstilo: 'ondulado',
    remera: '#5e6b2c',            // verde oliva
    mangas: '#5e6b2c',
    mangaLarga: false,
    pantalon: '#1f2738',          // jean oscuro
    zapatillas: '#151515',        // lona negra...
    suela: '#f2f2f2',             // ...con suela blanca
    detalleZapatillas: '#f2f2f2',
    musculos: false,
    complexion: { hombros: 7.4, pecho: 7, cintura: 5.4, cadera: 5.8, brazo: 2.6, antebrazo: 2.3, muslo: 4, canilla: 3, musculo: 0.4 },
  },
  aparienciaAlternativa: { remera: '#8a2d2d', mangas: '#8a2d2d' },

  // ---------- 2b) Dibujos ----------
  sprites: {
    carpeta: 'assets/sprites/quirce/',
    ancla: { x: 160, y: 232 },
    // con la espada gigante no entran en 320x240: van en un cuadro de 480x400 con los pies en 240,392
    anclas: Object.fromEntries(['fatality_portal1', 'fatality_portal2', 'fatality_salto', 'fatality_corte1',
                                'fatality_corte2', 'fatality_final', 'fatality_pose'].map((n) => [n, { x: 240, y: 392 }])),
    pixelesPorUnidad: 2,
    // agachado: el dibujo salió con la cabeza más grande que parado; lo achicamos para que mida igual
    // dibujos que salieron de otro tamaño: se agrandan/achican para que Quirce mida siempre lo mismo
    escalas: { agachado_1: 0.8, especial2_silla: 0.92, entrada_1: 0.94, entrada_3: 0.94, fatality_coctelera: 1.1, fatality_toma: 1.1, fatality_portal1: 0.94, fatality_portal2: 0.94,
               fatality_salto: 0.94, fatality_corte1: 0.94, fatality_corte2: 0.94, fatality_final: 0.94,
               fatality_runa: 0.9, fatality_pose: 0.94, seleccion_1: 1.05 },
    animaciones: {
      guardia:        { cuadros: 2, fps: 2 },
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 6 },
      agachado:       { cuadros: 1 },
      salto:          { cuadros: 1 },
      bloqueo:        { cuadros: 1 },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      golpe1:         { archivos: ['guardia_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },
      golpe2:         { archivos: ['guardia_1', 'golpe2_1', 'golpe2_1', 'golpe2_1'] },
      golpe3:         { archivos: ['golpe2_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },
      patada:         { archivos: ['guardia_1', 'patada_1', 'patada_1', 'patada_1'] },     // lateral al hígado
      golpeAgachado:  { archivos: ['agachado_1', 'golpeAgachado_1', 'golpeAgachado_1', 'golpeAgachado_1'] },
      patadaAgachada: { archivos: ['agachado_1', 'patadaAgachada_1', 'patadaAgachada_1', 'patadaAgachada_1'] },   // a la pantorrilla
      golpeAire:      { archivos: ['golpe1_1'] },
      patadaAire:     { archivos: ['patadaAire_1'] },    // pisotón de karate
      golpeado:       { cuadros: 1 },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { archivos: ['golpeado_1'], giro: -40, giroExtra: 0 },
      tumbado:        { cuadros: 1 },
      levantarse:     { archivos: ['agachado_1'] },
    },
    extras: ['entrada_1', 'entrada_2', 'entrada_3', 'emote1_1', 'emote1_2', 'emote2_1',
             'especial1_mezcla', 'especial1_roja', 'especial1_verde', 'especial1_violeta', 'especial2_1', 'especial2_silla',
             'fatality_coctelera', 'fatality_toma', 'fatality_runa', 'fatality_portal1', 'fatality_portal2', 'fatality_salto',
             'fatality_corte1', 'fatality_corte2', 'fatality_final', 'fatality_pose', 'seleccion_1'],

    elegir(l) {
      const f = l.frameEstado;
      // Pantalla de selección: cuando lo eligen, posa con la pelota bajo el brazo
      if (!(l instanceof Luchador)) return l.estado === 'victoria' ? 'seleccion_1' : null;
      if (l.estado === 'especial') {
        const def = l.especial.def;
        if (def.tipo === 'quimica') return f < def.preparacion ? 'especial1_mezcla' : 'especial1_' + l.especial.datos.cual;
        return 'especial2_silla';                                       // Setup Gamer: en su silla gamer con rueditas
      }
      if (l.estado === 'emote') {
        if (l.emoteIndice === 0) return Math.floor(f / 8) % 2 ? 'emote1_2' : 'emote1_1';   // pelota entre las piernas
        return 'emote2_1';                                                                 // dab
      }
      if (l.estado === 'victoria') return 'fatality_pose';
      return null;
    },
  },

  // ---------- 3) Golpes (persona común con buena técnica) ----------
  ataques: {
    golpe1: {  // jab
      startup: 4, active: 3, recovery: 9, danio: 36, hitstun: 14, blockstun: 8, empuje: 1.3, avance: 1,
      hitbox: { x: 10, y: -74, w: 28, h: 14 }, siguiente: 'golpe2',
      pose: { lean: 10, bF1: 90, bF2: 0, bA1: 30, bA2: 120 },
    },
    golpe2: {  // cross con la otra mano
      startup: 5, active: 3, recovery: 10, danio: 42, hitstun: 15, blockstun: 9, empuje: 1.6, avance: 1.4,
      hitbox: { x: 8, y: -76, w: 30, h: 16 }, siguiente: 'golpe3',
      pose: { lean: 16, bA1: 90, bA2: 0, bF1: 30, bF2: 120 },
    },
    golpe3: {  // remate
      startup: 7, active: 4, recovery: 17, danio: 56, hitstun: 20, blockstun: 11, empuje: 2.4, lanza: 3.8, avance: 2,
      hitbox: { x: 8, y: -80, w: 30, h: 22 },
      pose: { lean: 20, bF1: 120, bF2: 10, bA1: 20, bA2: 100 },
    },
    patada: {  // patada lateral al hígado
      startup: 7, active: 4, recovery: 13, danio: 50, hitstun: 17, blockstun: 10, empuje: 2,
      hitbox: { x: 8, y: -58, w: 44, h: 18 },
      pose: { lean: -18, pF1: 95, pF2: 0, pA1: -10, pA2: 0, bA1: -40, bA2: 30, bF1: 40, bF2: 40 },
    },
    golpeAgachado: {
      startup: 4, active: 3, recovery: 9, danio: 32, hitstun: 13, blockstun: 8, empuje: 1.2, agachado: true,
      hitbox: { x: 12, y: -50, w: 26, h: 14 },
      pose: { bF1: 95, bF2: 0, lean: 24 },
    },
    patadaAgachada: {  // lateral baja a la pantorrilla
      startup: 7, active: 4, recovery: 18, danio: 40, hitstun: 17, blockstun: 10, empuje: 1.4, altura: 'bajo', agachado: true,
      hitbox: { x: 8, y: -20, w: 46, h: 16 },
      pose: { lean: -8, pF1: 92, pF2: 0, pA1: 40, pA2: -130 },
    },
    golpeAire: {
      startup: 5, active: 7, recovery: 8, danio: 40, hitstun: 15, blockstun: 9, empuje: 1.8, altura: 'alto', aire: true,
      hitbox: { x: 8, y: -74, w: 28, h: 20 },
      pose: { bF1: 115, bF2: 0, lean: 10 },
    },
    patadaAire: {  // pisotón de karate saltando: cae con el talón
      startup: 5, active: 9, recovery: 10, danio: 54, hitstun: 18, blockstun: 10, empuje: 2.2, altura: 'alto', aire: true,
      hitbox: { x: 6, y: -34, w: 34, h: 30 },
      pose: { pF1: 120, pF2: 10, pA1: -30, pA2: -60, lean: -10 },
    },
  },

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Química',
      descripcion: 'Mezcla químicos: roja = +20% de vida, verde = charco venenoso en el piso, violeta = la revolea hasta medio escenario.',
      tipo: 'quimica',
      enfriamiento: 260,
      preparacion: 34, recuperacion: 26,
      roja: { vida: 0.2, texto: '¡+20% VIDA!' },
      verde: {
        adelante: 46,
        texto: '¡CRASH!',
        charco: { duracion: 300, cada: 15, danio: 5, radio: 30, texto: '¡VENENO!' },   // 5 segundos
      },
      violeta: { vx: 4.2, vy: -3.4, gravedad: 0.18, golpe: { danio: 52, hitstun: 18, blockstun: 10, empuje: 2.2 } },
    },
    {
      nombre: 'Setup Gamer',
      descripcion: 'Sale disparado contra el rival en su silla gamer con rueditas y su escritorio gamer, con los brazos arriba: ¡UUUUUUUHH!',
      tipo: 'embestida',
      grito: '¡UUUUUUUHH!', colorGrito: '#7df9ff',
      enfriamiento: 330,
      preparacion: 10, carrera: 30, velocidad: 7, recuperacion: 18, recuperacionFalla: 28,
      hitbox: { x: 6, y: -84, w: 32, h: 76 },
      golpe: { danio: 66, empuje: 6, lanza: 4.4, blockstun: 14 },
    },
  ],

  // ---------- 5) Emotes, entrada, victoria, reventada ----------
  emotes: [
    {
      nombre: 'Jueguito con la pelota',   // la pasa entre las piernas: después corre x1,5 por 5 segundos
      duracion: 96,
      alEmpezar(l) { Efectos.texto(l.x, l.y - 108, '*bote bote*', { tam: 14, vida: 40, color: '#ffb35c' }); },
      cadaFrame(l, f) {
        if (f % 16 === 4) Sonido.reproducir('caida');
        if (f === 86) {
          l.darBoostVelocidad(1.5, 5 * 60);
          Efectos.texto(l.x, l.y - 118, '¡VELOCIDAD x1,5!', { tam: 18, color: '#ffe9a8', vida: 60 });
        }
      },
    },
    {
      nombre: 'Dab',
      duracion: 80,
      alEmpezar(l) { Sonido.reproducir('festejo'); },
    },
  ],

  // ENTRADA: sacude la cabeza y se peina el pelo para atrás con la mano.
  entrada: {
    duracion: 130,
    cadaFrame(l, f) {
      if (f === 0) l.spriteForzado = 'entrada_1';
      if (f === 10) Efectos.texto(l.x, l.y - 104, '*sacude*', { tam: 14, vida: 30 });
      // sacude la cabeza rápido como diciendo que no: dos dibujos (mirando a un lado y al otro,
      // con líneas de velocidad) que se van alternando
      if (f > 0 && f < 50) {
        l.spriteForzado = Math.floor(f / 6) % 2 ? 'entrada_3' : 'entrada_1';
        if (f % 6 === 0) Efectos.particula({ x: l.x + azar(-10, 10), y: l.y - 82 + azar(-4, 4), vx: azar(-0.6, 0.6), vy: -azar(0.2, 0.6),
                                              vida: 18, color: '#2a1d17', tam: 1.5 });
      }
      if (f === 50) l.spriteForzado = 'entrada_2';   // y se acomoda el pelo
      if (f === 105) l.spriteForzado = null;
    },
  },

  // VICTORIA: la pose con la espada al hombro y la pelota bajo el brazo, y la frase
  victoria: {
    duracion: 170,
    cadaFrame(l, f) {
      if (f === 30) Efectos.globo(l.x, l.y - 120, 'Media vida dedicada al arte de rimar.', 120);
    },
  },

  // REVENTADA
  fatality: {
    nombre: 'EL PORTAL ROJO',
    duracion: 560,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      // 1) La coctelera: la sacude y se toma un trago
      if (f === 0) g.spriteForzado = 'fatality_coctelera';
      if (f < 25 && Math.abs(g.x - p.x) < 90) g.x = limitar(g.x - g.mira * 2.5, 20, CONFIG.ANCHO - 20);   // un pasito atrás
      // sacude la coctelera: el cuerpo quieto, las manos con la coctelera bajan, suben, bajan y suben
      // (dos veces, mientras la agita rapidito) y recién ahí se la toma
      if (f > 30 && f < 110) {
        const t = (f - 30) / 80;                                         // 0 a 1
        const baja = Math.sin(t * Math.PI * 4 - Math.PI / 2) * 0.5 + 0.5;  // 0 arriba, 1 abajo (2 veces)
        g.parteMovil = { archivo: 'fatality_coctelera', x0: 160, y0: 70, x1: 212, y1: 132, dx: Math.sin(f * 1.6) * 1, dy: baja * 12 };
      }
      if (f === 34) Efectos.texto(g.x, g.y - 110, '*chiqui chiqui*', { tam: 14, vida: 70 });
      if (f === 110) { g.parteMovil = null; g.spriteForzado = 'fatality_toma'; }
      if (f === 120) Efectos.texto(g.x, g.y - 110, 'glu glu', { tam: 14, vida: 30 });
      // 2) Se agacha y se le prende la marca del cuello
      if (f === 150) {
        g.spriteForzado = 'fatality_runa';
        Sonido.reproducir('golpeFuerte');
        Efectos.sacudir(6, 30);
        Efectos.chispas(g.x + g.mira * 6, g.y - 76, '#ff2a2a', 20);
      }
      if (f >= 150 && f < 215 && f % 3 === 0) {   // aura roja oscura
        Efectos.particula({ x: g.x + azar(-22, 22), y: g.y - azar(0, 80), vx: azar(-0.4, 0.4), vy: -azar(0.6, 1.6),
                            vida: 24, color: azar(0, 1) < 0.5 ? '#a0101a' : '#ff3a2a', tam: azar(2, 4) });
      }
      // 3) El portal rojo del piso y la espada (en 2 cuadros)
      if (f === 215) {
        g.spriteForzado = 'fatality_portal1';
        Sonido.reproducir('transformar');
        Efectos.chispas(g.x - g.mira * 20, CONFIG.SUELO - 4, '#ff2a2a', 16);
      }
      if (f === 250) {
        g.spriteForzado = 'fatality_portal2';
        Sonido.reproducir('aire');
        Efectos.sacudir(5, 14);
        Efectos.chispas(g.x - g.mira * 10, g.y - 150, '#ffd0d0', 18);
      }
      // 4) Salto cargando la espada hacia el rival
      if (f === 300) {
        d.salto = { desde: g.x, hasta: p.x - g.mira * 44, inicio: f };
        g.spriteForzado = 'fatality_salto';
        Sonido.reproducir('salto');
      }
      if (d.salto && !d.cayo) {
        const k = Math.min(1, (f - d.salto.inicio) / 30);
        g.x = mezclar(d.salto.desde, d.salto.hasta, k);
        g.y = CONFIG.SUELO - Math.sin(k * Math.PI) * 60;
        if (k >= 1) { d.cayo = f; g.y = CONFIG.SUELO; Efectos.polvo(g.x, CONFIG.SUELO, 10); Efectos.sacudir(5, 10); }
      }
      if (!d.cayo) return false;
      // 5) Cuatro cortes a dos manos (alternando los dos dibujos)
      const t = f - d.cayo;
      if (t < 64 && t % 16 === 0) {
        const corte = t / 16;                      // 0, 1, 2, 3
        g.spriteForzado = corte % 2 ? 'fatality_corte2' : 'fatality_corte1';
        Sonido.reproducir('golpe');
        Efectos.sacudir(4, 8);
        Efectos.chispas(p.x - g.mira * 4, p.y - 60 + azar(-14, 14), '#ff3a3a', 10);
        Efectos.texto(p.x, p.y - 100 - corte * 6, '¡ZAS!', { tam: 20, color: '#ffd0d0', vida: 20 });
        p.poseForzada = poseDe(p, 'golpeado', { lean: -22 + azar(-8, 8), cab: azar(-25, 10) });
      }
      // 6) El golpe final: lo manda a volar
      if (t === 76) {
        g.spriteForzado = 'fatality_final';
        Sonido.reproducir('golpeFuerte');
        Efectos.sacudir(12, 26);
        Efectos.chispas(p.x, p.y - 60, '#ff2a2a', 40);
        Efectos.texto(CONFIG.ANCHO / 2, 80, '¡A VOLAR!', { fijo: true, tam: 50, color: '#ff4a3a', vida: 110, sube: 0 });
        d.vx = g.mira * 13; d.vy = -7;
      }
      if (t > 76 && !p.oculto) {
        p.x += d.vx; p.y += d.vy; d.vy += 0.12;
        p.poseForzada = poseDe(p, 'volando', { rot: (t - 76) * 20 });
        if (p.x < Camara.x - 60 || p.x > Camara.x + Camara.ancho() + 60 || p.y < -80) p.oculto = true;
      }
      // 7) Pose final: espada al hombro, pelota bajo el brazo y la frase
      if (t === 150) {
        g.spriteForzado = 'fatality_pose';
        Efectos.globo(g.x, g.y - 124, 'Media vida dedicada al arte de rimar.', 120);
      }
      return t >= 270;
    },
  },
};

PERSONAJES.push(Quirce);
