// ============================================================
//  ROCKY  -  el pitbull de Metralleta
// ============================================================
//
//  Petizo y robusto en la vida real; en el juego, cuando come de su plato
//  se transforma en un perrazo gigante, musculoso, con anteojos de sol y
//  cara seria de concentrado. Siempre carismático.
//
//  Transformado pelea PARADO EN 2 PATAS (dibujos hechos con IA, ver "sprites").
//  El Rocky común (chiquito, en 4 patas) aparece en la entrada y en el final.
//  Si falta algún dibujo, usa el muñeco de perro de dibujo-perro.js.
//  Sus "poses" tienen otras partes: incl (inclinación del cuerpo),
//  cab (cabeza), boca (0 cerrada a 1 abierta), zarpa (levantar la pata),
//  d1/d2 (patas delanteras), t1/t2 (patas traseras), cola.

// ---------- Los perros de la estampida ----------
// sprite  = su dibujo principal; sprites = los 2 cuadros de la carrera, que se van alternando
const PERROS_ESTAMPIDA = [
  // salen en este orden: Shulei, la China y Nala
  {
    nombre: 'Shulei',  // peludito casi negro, cara de sabio (más chico y flaco que Rocky común)
    apariencia: {
      sprite: 'jauria_shulei', sprites: ['jauria_shulei', 'jauria_shulei_2'], altoDibujo: 45,   // su dibujo (sprites de Rocky)
      color: '#27221f', largo: 46, grosor: 30, alto: 18, escala: 0.62, orejas: 'caidas', peludo: true,
      hocico: 0.8, velocidad: 4.6, nariz: '#000',
      detalleCabeza(ctx, rc) {
        // cejas y barba grises de sabio
        linea(ctx, { x: rc * 0.05, y: -rc * 0.6 }, { x: rc * 0.7, y: -rc * 0.75 }, 2.5, '#8a847c');
        elipse(ctx, rc * 0.9, rc * 0.55, rc * 0.4, rc * 0.35, 0, '#6a645c');
      },
    },
  },
  {
    nombre: 'la China',  // pitbull marroncita (un poco más grande y ancha que Rocky común)
    apariencia: {
      sprite: 'jauria_china', sprites: ['jauria_china', 'jauria_china_2'], altoDibujo: 56,   // su dibujo (sprites de Rocky)
      color: '#c9905a', pecho: '#f1dcc0', largo: 56, grosor: 32, alto: 26, escala: 0.64, orejas: 'rosa',
      colorHocico: '#d7a578', velocidad: 5.6, nariz: '#6d4a3a',
    },
  },
  {
    nombre: 'Nala',   // tipo galgo, blanca con manchas marrones (apenas más alta que la China, pero más flaca)
    apariencia: {
      sprite: 'jauria_nala', sprites: ['jauria_nala', 'jauria_nala_2'], altoDibujo: 60,   // su dibujo (sprites de Rocky)
      color: '#f3efe6', largo: 62, grosor: 22, alto: 38, escala: 0.62, orejas: 'caidas', hocico: 1.45,
      colaColor: '#f3efe6', anchoPata: 5, velocidad: 6.5, nariz: '#5a3a2a',
      manchas(ctx, L, G) {
        elipse(ctx, -L * 0.15, -G * 0.15, L * 0.16, G * 0.3, 0.3, '#a8652f');
        elipse(ctx, L * 0.2, G * 0.05, L * 0.1, G * 0.22, 0, '#a8652f');
        elipse(ctx, -L * 0.38, 0, L * 0.08, G * 0.25, 0, '#a8652f');
      },
      detalleCabeza(ctx, rc) { elipse(ctx, -rc * 0.1, -rc * 0.1, rc * 0.5, rc * 0.6, 0, '#a8652f'); },
    },
  },
];

const Rocky = {
  // ---------- 1) Datos ----------
  id: 'rocky',
  nombre: 'Rocky',
  apodo: 'Angelito de cuatro patas',
  descripcion: 'Pitbull de pura cepa. Cara de serio, corazón enorme. Te pega un tacle y no la contás.',
  tipo: 'perro',
  stats: { vida: 5, fuerza: 4, velocidad: 4 },
  salto: 7.8,
  cuerpo: { ancho: 36, alto: 98, altoAgachado: 72 },   // parado en 2 patas, más alto que Metralleta

  // ---------- 2) Apariencia ----------
  apariencia: {
    escala: 1.12,
    color: '#1b1b20',           // negro
    pecho: '#f4f1ea',           // la mancha blanca del pecho
    colorHocico: '#202026',
    nariz: '#3a3a42',
    ojo: '#000',
    largo: 70, grosor: 36, alto: 40,
    orejas: 'rosa',
    collar: null,               // Rocky nunca usó collar
    tamCabeza: 1.18,            // cabezón, como buen pitbull
    hocico: 0.85,               // hocico corto y cuadrado
    musculoso: true,
    anteojos: true,
    escalaSombra: 0.9,
  },
  aparienciaAlternativa: { color: '#5b4636', colorHocico: '#634c3b', pecho: '#e8d9c0' },

  // ---------- 2b) Dibujos (hechos con IA, procesados con herramientas/preparar-sprites-ia.py) ----------
  // Mismo sistema que Metralleta: ver motor/sprites.js.
  sprites: {
    carpeta: 'assets/sprites/rocky/',
    ancla: { x: 160, y: 232 },
    pixelesPorUnidad: 2,
    animaciones: {
      guardia:        { archivos: ['guardia_1'] },
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 5 },
      agachado:       { archivos: ['agachado_1'] },
      salto:          { archivos: ['salto_1'] },
      bloqueo:        { archivos: ['bloqueo_1'] },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      // Rasguños: levanta la zarpa, la baja con todo y termina abajo (la estela de las garras: "garra" en cada golpe)
      golpe1:         { archivos: ['rasguno_arriba_1', 'rasguno1_1', 'agachado_rasguno_1', 'agachado_rasguno_1'] },
      golpe2:         { archivos: ['agachado_rasguno_1', 'rasguno2_1', 'rasguno2_1', 'guardia_1'] },
      // 3er golpe: zarpazo de abajo para arriba (arranca agachado y termina con la garra arriba)
      golpe3:         { archivos: ['agachado_rasguno_1', 'rasguno_arriba_1', 'rasguno_arriba_1', 'rasguno_arriba_1'] },
      patada:         { archivos: ['guardia_1', 'patada_1', 'patada_1', 'patada_1'] },
      golpeAgachado:  { archivos: ['agachado_1', 'agachado_rasguno_1', 'agachado_rasguno_1', 'agachado_rasguno_1'] },
      patadaAgachada: { archivos: ['agachado_1', 'barrida_1', 'barrida_1', 'barrida_1'] },
      golpeAire:      { archivos: ['rasguno_arriba_1', 'rasguno1_1', 'agachado_rasguno_1'] },
      patadaAire:     { archivos: ['patada_1'] },
      // tacle: se agacha para tomar impulso, carga con el hombro y vuelve a la guardia
      especial1:      { archivos: ['agachado_1', 'agachado_1', 'tacle_hombro_1', 'tacle_hombro_1', 'tacle_hombro_1', 'tacle_hombro_1', 'tacle_hombro_1', 'guardia_1'] },
      especial2:      { archivos: ['aullido_1'] },                    // aúlla para llamar a la jauría
      golpeado:       { archivos: ['golpeado_1'] },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { archivos: ['golpeado_1'], giro: -40, giroExtra: 0 },
      tumbado:        { archivos: ['tumbado_1'] },
      levantarse:     { archivos: ['agachado_1'] },
      emote1:         { archivos: ['perreo_1'], balanceo: 7, velocidad: 0.45 },   // ¡perreo! (con los 2 dibujos lo elige elegir())
      emote2:         { archivos: ['jueguitos_1'] },
    },
    // Imágenes sueltas para entrada, victoria y fatality (las elige el código de abajo)
    // Jueguitos: toca con la rodilla (dibujo con la pelota en la rodilla), baja el pie
    // (guardia) y la pelota sube y baja dibujada por código. 3 toques de 30 frames.
    elegir(l) {
      // Tacle saltando: ya va con el hombro adelante, sin agacharse a tomar impulso
      if (l.estado === 'especial' && l.especial.datos.desdeAire) return 'tacle_hombro_1';
      // Perreo: saca cola (perreo_1) y mete pelvis (perreo2_1), 1-2, 1-2
      if (l.estado === 'emote' && l.emoteIndice === 0 && Sprites.tiene(Rocky, 'perreo2_1')) {
        return Math.floor(l.frameEstado / 8) % 2 ? 'perreo2_1' : 'perreo_1';
      }
      if (l.estado === 'emote' && l.emoteIndice === 1 && Sprites.tiene(Rocky, 'jueguitos_1')) {
        const t = l.frameEstado;
        const conPies = Sprites.tiene(Rocky, 'jueguitos_rodilla_1');   // dibujos sin pelota (la pone el código)
        if (t < 90 && t % 30 < 8) return conPies ? 'jueguitos_rodilla_1' : 'jueguitos_1';
        return conPies ? 'jueguitos_pies_1' : 'guardia_1';
      }
      return null;
    },
    extras: ['recien_transformado_1', 'poniendose_anteojos_1', 'victoria_1', 'bateo_1', 'batazo_cargando_1', 'batazo_terminado_1', 'batazo_final_1',
             'jueguitos_pies_1', 'jueguitos_rodilla_1', 'perreo2_1',
             'chico_feliz_1', 'chico_feliz_2', 'chico_caminar_1', 'chico_comiendo_1',
             'jauria_nala', 'jauria_shulei', 'jauria_china',
             // 2do cuadro de la carrera de cada perro, y Rocky común corriendo (estampida de Raquel)
             'jauria_nala_2', 'jauria_shulei_2', 'jauria_china_2', 'chico_corre_1', 'chico_corre_2'],
  },

  // ---------- 3) Golpes: rasguños y mordiscos ----------
  ataques: {
    golpe1: {
      startup: 5, active: 3, recovery: 10, danio: 45, hitstun: 15, blockstun: 9, empuje: 1.5,
      hitbox: { x: 14, y: -86, w: 34, h: 24 }, siguiente: 'golpe2',
      garra: [[20, -108], [66, -78], [30, -36]],    // de arriba para abajo
      pose: { zarpa: 1, incl: 14, cab: -6 },
    },
    golpe2: {
      startup: 6, active: 3, recovery: 12, danio: 50, hitstun: 17, blockstun: 10, empuje: 2, avance: 1.5,
      hitbox: { x: 14, y: -82, w: 36, h: 24 }, siguiente: 'golpe3',
      garra: [[2, -50], [46, -62], [58, -96]],      // cruzado, de atrás para adelante
      pose: { zarpa: 1, incl: 22, d2: 40, cab: -4 },
    },
    golpe3: {  // zarpazo de abajo para arriba (mordiscón en el muñeco)
      startup: 9, active: 4, recovery: 20, danio: 75, hitstun: 22, blockstun: 12, empuje: 4.5, avance: 2,
      hitbox: { x: 8, y: -112, w: 34, h: 90 },
      garra: [[18, -20], [78, -62], [30, -122]],    // de abajo para arriba
      pose: { cabAdelante: 10, boca: 1, cab: -10, incl: 6, d1: 30, t1: -30 },
    },
    patada: {  // patada (mordisco rápido en el muñeco)
      startup: 6, active: 4, recovery: 14, danio: 58, hitstun: 18, blockstun: 10, empuje: 2.2,
      hitbox: { x: 14, y: -62, w: 42, h: 20 },
      pose: { cabAdelante: 8, boca: 1, cab: -4, incl: 4 },
    },
    golpeAgachado: {
      startup: 5, active: 3, recovery: 10, danio: 40, hitstun: 14, blockstun: 8, empuje: 1.4, agachado: true,
      hitbox: { x: 14, y: -52, w: 36, h: 20 },
      garra: [[8, -62], [54, -52], [44, -18]],
      pose: { zarpa: 0.7, incl: 4 },
    },
    patadaAgachada: {  // barrida (mordida a los tobillos en el muñeco)
      startup: 8, active: 4, recovery: 20, danio: 55, hitstun: 18, blockstun: 10, empuje: 1.5, lanza: 2.5, altura: 'bajo', agachado: true,
      hitbox: { x: 10, y: -18, w: 48, h: 18 },
      pose: { boca: 1, cab: 30, cabAdelante: 8 },
    },
    golpeAire: {
      startup: 5, active: 7, recovery: 8, danio: 50, hitstun: 16, blockstun: 9, empuje: 2, altura: 'alto', aire: true,
      hitbox: { x: 12, y: -84, w: 36, h: 30 },
      garra: [[20, -108], [66, -78], [30, -36]],
      pose: { zarpa: 1, incl: 10 },
    },
    patadaAire: {
      startup: 6, active: 7, recovery: 10, danio: 60, hitstun: 18, blockstun: 10, empuje: 2.4, altura: 'alto', aire: true,
      hitbox: { x: 12, y: -62, w: 40, h: 24 },
      pose: { boca: 1, cabAdelante: 8, incl: -6 },
    },
  },

  // ---------- 3b) Combos propios (cómo funcionan: ver metralleta-lopez.js) ----------
  combos: { conPatada: ['golpe1', 'golpe2'], conEspecial: true },
  // Los que se ven en la lista de combos del menú y de la pausa (pantallas/combos.js)
  listaCombos: [
    { nombre: 'Rasguño y topetazo', pasos: ['golpe', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'No te vas', pasos: ['golpe', 'golpe', 'golpe', 'especial1', 'acercarse', 'golpe', 'golpe', 'golpe'] },
    { nombre: 'Te llevo puesto', pasos: ['salto', 'patada', 'especial1'], nota: 'Todo en el aire' },
    { nombre: 'Pase y gol', pasos: ['golpe', 'golpe', 'patada', 'especial1'] },
    { nombre: 'Con los pibes', pasos: ['especial2', 'acercarse', 'golpe', 'golpe', 'golpe', 'especial1'] },
  ],

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Tacle de Hombro',
      descripcion: 'Corre medio escenario con el hombro adelante; si choca, lo empuja lejos y lo deja mareado.',
      tipo: 'embestida',
      enElAire: true,   // también saltando: te lleva puesto
      preparacion: 14, carrera: 30, velocidad: 8, recuperacion: 18, recuperacionFalla: 26,   // 30 x 8 = medio escenario
      hitbox: { x: 8, y: -92, w: 38, h: 82 },
      golpe: { danio: 85, empuje: 9, aturde: 80, blockstun: 16 },
    },
    {
      nombre: 'Estampida',
      descripcion: 'Llama a Shulei, la China y Nala, que entran corriendo por detrás del rival.',
      tipo: 'estampida',
      duracion: 46,
      grito: '¡GUAU!',
      perros: PERROS_ESTAMPIDA,
      golpe: { danio: 26, hitstun: 14, empuje: 2.5, imbloqueable: true },
    },
  ],

  // ---------- 5) Emotes, entrada, victoria, fatality ----------
  emotes: [
    { nombre: 'Perreo', duracion: 110, alEmpezar(l) { Efectos.texto(l.x, l.y - 100, '♪ ♫', { tam: 22, vida: 90 }); } },
    {
      nombre: 'Jueguitos', duracion: 110,   // 3 toques y listo (si dura mucho, le pegan)
      alEmpezar(l) { Efectos.texto(l.x, l.y - 110, '¡Ole!', { tam: 18, vida: 40 }); },
    },
  ],

  entrada: {
    duracion: 175,
    alEmpezar(l) {
      l.apariencia.escala = 0.5;
      l.apariencia.anteojos = false;
      l.apariencia.musculoso = false;
    },
    cadaFrame(l, f) {
      if (f > 15 && f < 80 && f % 8 === 0) {
        Efectos.particula({ x: l.x + l.mira * 22, y: l.y - 4, vx: azar(-0.6, 0.6), vy: -1.2, gravedad: 0.12, vida: 20, color: '#b07a40', tam: 2 });
      }
      if (f === 80) {
        Sonido.reproducir('transformar');
        Efectos.sacudir(6, 30);
      }
      if (f >= 80 && f <= 115) {
        const t = suave((f - 80) / 35);
        l.apariencia.escala = mezclar(0.5, Rocky.apariencia.escala, t);
        l.apariencia.musculoso = t > 0.4;
        if (f % 3 === 0) Efectos.chispas(l.x + azar(-30, 30), l.y - azar(10, 80), '#ffe066', 3);
      }
      const conDibujos = Sprites.tiene(Rocky, 'chico_comiendo_1');
      if (f === (conDibujos ? 132 : 118)) {
        l.apariencia.anteojos = true;
        Efectos.texto(l.x, l.y - 120, '*se pone los lentes*', { tam: 14, vida: 50 });
      }
      // Con dibujos: perro común comiendo -> crece parado en 2 patas -> flexiona -> se pone los lentes
      if (conDibujos) {
        l.escalaSprite = 1;
        if (f < 80) l.spriteForzado = 'chico_comiendo_1';
        else if (f <= 115) {
          l.spriteForzado = 'recien_transformado_1';
          l.escalaSprite = mezclar(0.42, 1, suave((f - 80) / 35));   // va creciendo
        } else if (f < 130) l.spriteForzado = 'recien_transformado_1';
        else if (f < 162) l.spriteForzado = 'poniendose_anteojos_1';
        else l.spriteForzado = 'guardia_1';
      }
    },
  },

  victoria: {
    duracion: 220,
    alEmpezar(l, mundo) {
      const d = l.datosAnimacion;
      // entra por el lado al que mira Rocky, así llega de frente a su cabeza
      d.metra = new Actor('metralleta', l.mira === 1 ? CONFIG.ANCHO + 30 : -30, -l.mira);
      d.metra.estado = 'caminar';
      mundo.entidades.push(d.metra);
    },
    cadaFrame(l, f) {
      const d = l.datosAnimacion;
      const conDibujos = Sprites.tiene(Rocky, 'chico_feliz_1');
      // Se destransforma
      if (f <= 30) {
        const t = suave(f / 30);
        l.apariencia.escala = mezclar(Rocky.apariencia.escala, 0.5, t);
        l.apariencia.musculoso = t < 0.5;
        if (f === 30) l.apariencia.anteojos = false;
      }
      // Con dibujos: festeja en 2 patas, se achica y queda el Rocky común moviendo la cola
      if (conDibujos) {
        l.escalaSprite = 1;
        if (f < 16) l.spriteForzado = 'victoria_1';
        else if (f < 34) {
          l.spriteForzado = 'recien_transformado_1';
          l.escalaSprite = mezclar(1, 0.42, suave((f - 16) / 18));   // se achica
          if (f % 3 === 0) Efectos.chispas(l.x + azar(-20, 20), l.y - azar(10, 60), '#ffe066', 3);
        } else {
          // mueve la cola: rapidísimo si lo están acariciando
          const cada = d.llego ? 4 : 10;
          l.spriteForzado = Math.floor(f / cada) % 2 ? 'chico_feliz_2' : 'chico_feliz_1';
        }
      }
      // Llega Metralleta, va directo a Rocky, le acaricia la cabeza y se ríe
      if (d.metra) {
        // la cabeza de Rocky (chiquito) está adelante: Metralleta se para enfrente, mirándolo
        const cabezaX = l.x + l.mira * (conDibujos ? 16 : 14);
        const objetivo = cabezaX + l.mira * (Sprites.tiene(MetralletaLopez, 'acariciando_1') ? 26 : 24);
        if (!d.llego && Math.abs(d.metra.x - objetivo) > 2) {
          d.metra.x += Math.sign(objetivo - d.metra.x) * Math.min(3.2, Math.abs(objetivo - d.metra.x));
          d.metra.mira = Math.sign(cabezaX - d.metra.x) || 1;
          d.metra.frameEstado++;
        } else {
          if (!d.llego) {
            d.llego = f;
            d.metra.estado = 'quieto';
            d.metra.mira = -l.mira;
            Efectos.globo(d.metra.x, d.metra.y - 70, '¡Jajaja! ¡Buen chico, Rocky!', 110);
          }
          // agachado, con la mano en la cabeza de Rocky: sube y baja (lo acaricia)
          const t = f - d.llego;
          d.metra.poseForzada = Object.assign({}, POSES_HUMANO.agachado, {
            lean: 30, cab: 10, bF1: 70 + Math.sin(t * 0.3) * 12, bF2: 20, manoF: 'abierta', cara: 'contento',
          });
          if (Sprites.tiene(MetralletaLopez, 'acariciando_1')) {
            d.metra.spriteForzado = 'acariciando_1';     // arrodillado, con la mano abierta en la cabeza de Rocky
            d.metra.giroSprite = Math.sin(t * 0.3) * 2;  // la mano va y viene: lo acaricia
          } else {
            d.metra.spriteForzado = 'golpeAgachado_1';
            d.metra.giroSprite = 14 + Math.sin(t * 0.3) * 3;
          }
          d.metra.y = CONFIG.SUELO + (Math.sin(t * 0.3) > 0 ? 1 : 0);
          if (t % 24 === 12) Efectos.texto(d.metra.x - d.metra.mira * 4, d.metra.y - 72, 'jaja', { tam: 14, color: '#ffe066', vida: 30 });
          if (t % 14 === 0) Efectos.corazones(l.x + l.mira * 10, l.y - 34, 2);   // Rocky feliz
        }
      }
    },
  },

  // FATALITY: "Home run de hueso"
  fatality: {
    nombre: 'HOME RUN DE HUESO',
    duracion: 300,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      if (f === 0) {
        Efectos.globo(g.x, g.y - 116, '¡GUAU! (vení, Metra)', 60);
        g.spriteForzado = 'aullido_1';            // con dibujos: lo llama aullando
        Sonido.reproducir('ladrido');
        // Metralleta llega corriendo y se pone al lado del rival
        d.metra = new Actor('metralleta', g.mira === 1 ? CONFIG.ANCHO + 30 : -30, -g.mira);
        d.metra.estado = 'caminar';
        mundo.entidades.push(d.metra);
        d.objetivo = p.x + g.mira * distanciaCuerpos(d.metra, p);
      }
      // 1) Metralleta corre hasta el rival
      if (!d.lanzo) {
        if (Math.abs(d.metra.x - d.objetivo) > 4) {
          d.metra.x += Math.sign(d.objetivo - d.metra.x) * 4.5;
          d.metra.frameEstado += 2;
        } else if (!d.preparo) {
          d.preparo = f;
          g.spriteForzado = 'guardia_1';
          d.metra.estado = 'quieto';
          d.metra.poseForzada = Object.assign({}, POSES_HUMANO.agachado, { bF1: -40, bF2: 30 });
        } else if (f === d.preparo + 15) {
          // Gancho de abajo: el rival sale para arriba
          d.lanzo = f;
          d.metra.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { bF1: 165, bF2: 10, lean: -4, cab: -15, cara: 'grito' });
          d.metra.spriteForzado = 'golpe3_1';     // si Metralleta tiene dibujo, usa su gancho
          Efectos.sacudir(6, 14);
          Sonido.reproducir('golpeFuerte');
          Efectos.chispas(p.x, p.y - 60, '#fff2a8', 20);
          // Vuelo calculado para que el rival suba y caiga JUSTO sobre el hueso de Rocky:
          // sale de donde está y termina VUELO_BATAZO frames después delante de Rocky.
          d.desde = { x: p.x, y: p.y };
          d.hasta = { x: g.x + g.mira * ALCANCE_HUESO, y: CONFIG.SUELO - ALTURA_BATAZO };
          // Rocky agarra el hueso gigante (el dibujo ya lo trae; el muñeco lo dibuja aparte)
          d.hueso = true;
          g.spriteForzado = Sprites.tiene(Rocky, 'batazo_cargando_1') ? 'batazo_cargando_1' : 'bateo_1';
        }
      }
      // 2) El rival sube con el gancho y cae hacia Rocky, que espera con el hueso atrás.
      //    El vuelo es una parábola (como un tiro en física): en x avanza parejo y en y
      //    sube rápido, frena y cae. Elegimos la "gravedad" para que llegue a Rocky
      //    justo en el frame VUELO_BATAZO.
      if (d.lanzo && !d.bateo) {
        const t = f - d.lanzo, T = VUELO_BATAZO, v0 = -8.5;
        const gravedad = 2 * ((d.hasta.y - d.desde.y) - v0 * T) / (T * T);
        p.x = mezclar(d.desde.x, d.hasta.x, t / T);
        p.y = d.desde.y + v0 * t + 0.5 * gravedad * t * t;
        p.poseForzada = poseDe(p, 'volando', { rot: t * 10 });
        g.poseForzada = Object.assign({}, POSES_PERRO.parado, { incl: 40, d1: 70, d2: 60, cab: -10, cola: 80 });
        d.anguloHueso = -2.2;
        // con dibujos: lleva el hueso para atrás (se inclina hacia atrás, cargando el batazo)
        g.giroSprite = -Math.min(10, t * 0.5);
        // Empieza el swing un poquito antes de que llegue, así el hueso pega justo
        if (t === T - 5 && Sprites.tiene(Rocky, 'batazo_terminado_1')) {
          g.spriteForzado = 'batazo_terminado_1';   // el hueso barre para adelante
          g.giroSprite = 0;
        }
        if (t >= T) {
          d.bateo = f;
          Sonido.reproducir('golpeFuerte');
          Efectos.sacudir(9, 24);
          Efectos.chispas(p.x, p.y - 30, '#fff', 30);
          Efectos.texto(CONFIG.ANCHO / 2, 80, '¡HOME RUN!', { fijo: true, tam: 60, color: '#ffe066', vida: 120, sube: 0 });
          d.vx = g.mira * 9;
          d.vy = -5;
        }
      }
      // 2b) Termina el swing: el hueso sigue de largo hasta quedar del otro lado
      if (d.bateo) {
        const t = f - d.bateo;
        if (t === 5 && Sprites.tiene(Rocky, 'bateo_1')) { g.spriteForzado = 'bateo_1'; g.giroSprite = 8; }
        if (t === 11 && Sprites.tiene(Rocky, 'batazo_final_1')) { g.spriteForzado = 'batazo_final_1'; g.giroSprite = 0; }
      }
      // 3) Sale volando de la pantalla
      if (d.bateo) {
        d.anguloHueso = Math.min(g.spriteForzado === 'rasguno1_1' ? 0.5 : 1.4, d.anguloHueso + 0.5);   // ...y barre para adelante
        if (f - d.bateo > 11) g.giroSprite = Math.max(0, (g.giroSprite || 0) - 0.5);
        p.x += d.vx;
        p.y += d.vy;
        d.vy += 0.05;
        p.poseForzada = poseDe(p, 'volando', { rot: (f - d.lanzo) * 18 });
        if ((p.x > CONFIG.ANCHO + 60 || p.x < -60) && !d.estrella) {
          d.estrella = true;
          Efectos.particula({ x: limitar(p.x, 20, 460), y: Math.max(30, p.y), vida: 60, color: '#fff', tam: 6, forma: 'estrella' });
        }
        if (f === d.bateo + 40) { Efectos.globo(g.x, g.y - 116, '...', 60); g.spriteForzado = 'victoria_1'; g.giroSprite = 0; }
      }
      return d.bateo && f >= d.bateo + 110;
    },
  },

  // Dibujos extra: plato de comida (entrada), hueso gigante (fatality), pelota (emote)
  dibujarExtra(ctx, l) {
    if (l.estado === 'ataque' && l.ataque.garra) dibujarZarpazo(ctx, l);
    if (l.spriteForzado === 'chico_comiendo_1') { /* el dibujo ya trae el plato */ }
    else if (l.estado === 'entrada' && l.frameEstado < 80) {
      const x = l.x + l.mira * 26;
      elipse(ctx, x, CONFIG.SUELO - 2, 10, 3, 0, '#c0392b');
      elipse(ctx, x, CONFIG.SUELO - 4, 8, 2, 0, '#8a5a2b');
    }
    if (l.estado === 'emote' && l.emoteIndice === 1 && Sprites.tiene(Rocky, 'jueguitos_1')) {
      // la pelota: sube desde la rodilla y vuelve a caer justo para el próximo toque
      const t = l.frameEstado, enCiclo = t % 30;
      let px = 18, py = -52;                                   // arriba de la rodilla levantada
      if (t >= 90) {                                           // después del 3er toque cae al piso y rueda
        const k = t - 90;
        px = 18 + k * 1.6;
        py = Math.min(-6, -52 - 30 * Math.sin(Math.PI * Math.min(1, k / 16)) + k * k * 0.12);
      } else if (enCiclo >= 8) {
        py = -52 - 42 * Math.sin(Math.PI * (enCiclo - 8) / 22);   // sube y baja
      } else if (!Sprites.tiene(Rocky, 'jueguitos_rodilla_1')) return;   // el dibujo viejo ya trae la pelota en la rodilla
      dibujarPelota(ctx, l.x + l.mira * px, l.y + py, t);
    }
    if (l.estado === 'emote' && l.emoteIndice === 1 && !Sprites.tiene(Rocky, 'jueguitos_1')) {
      const f = l.frameEstado;
      const altura = Math.abs(Math.sin(f * 0.12)) * 26;
      const x = l.x + l.mira * 42;
      const y = l.y - 80 * l.apariencia.escala - altura;
      circulo(ctx, x, y, 5, '#fff');
      circulo(ctx, x + 1, y - 1, 1.6, '#222');
      circulo(ctx, x - 2.5, y + 2, 1.2, '#222');
    }
    const d = l.datosAnimacion;
    if (l.estado === 'cinematica' && d.hueso && d.bateo && ['batazo_terminado_1', 'bateo_1', 'batazo_final_1'].includes(l.spriteForzado)) {
      // estela del batazo (el hueso ya viene en el dibujo)
      const t = l.frameEstado - (d.bateo || 0);
      if (t < 10) {
        ctx.save();
        ctx.strokeStyle = `rgba(255,255,255,${0.7 - t * 0.07})`;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(l.x + l.mira * 10, l.y - 70, 60, l.mira > 0 ? -2.0 : Math.PI - 0.6, l.mira > 0 ? 0.6 : Math.PI + 2.0);
        ctx.stroke();
        ctx.restore();
      }
    }
    const conDibujoDeHueso = ['bateo_1', 'victoria_1', 'batazo_cargando_1', 'batazo_terminado_1', 'batazo_final_1'].includes(l.spriteForzado);
    if (l.estado === 'cinematica' && d.hueso && !conDibujoDeHueso) {
      // hueso-churro gigante (con dibujos: en la mano estirada del swing)
      const enMano = l.spriteForzado === 'rasguno1_1';
      ctx.save();
      if (enMano) {
        // estela del batazo
        const t = l.frameEstado - (d.bateo || 0);
        if (t < 10) {
          ctx.strokeStyle = `rgba(255,255,255,${0.7 - t * 0.07})`;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(l.x + l.mira * 26, l.y - 70, 64, l.mira > 0 ? -2.0 : Math.PI - 0.6, l.mira > 0 ? 0.6 : Math.PI + 2.0);
          ctx.stroke();
        }
        ctx.translate(l.x + l.mira * 34, l.y - 71);
        ctx.scale(l.mira, 1);
        ctx.rotate(d.anguloHueso || 0);
        dibujarHuesoPintado(ctx);
        ctx.restore();
        return;
      }
      ctx.translate(l.x + l.mira * 30, l.y - 92);
      ctx.scale(l.mira, 1);
      ctx.rotate(d.anguloHueso || -2.2);
      ctx.fillStyle = '#e9d3a7';
      ctx.fillRect(0, -5, 62, 10);
      circulo(ctx, 62, -6, 7, '#e9d3a7');
      circulo(ctx, 62, 6, 7, '#e9d3a7');
      ctx.strokeStyle = '#b89a66';
      ctx.lineWidth = 1;
      for (let i = 8; i < 56; i += 8) { ctx.beginPath(); ctx.moveTo(i, -5); ctx.lineTo(i + 5, 5); ctx.stroke(); }
      ctx.restore();
    }
  },

  // ---------- 6) Poses propias ----------
  poseExtra(l) {
    const f = l.frameEstado;
    const P = POSES_PERRO.parado;

    if (l.estado === 'especial') {
      const def = l.especial.def;
      if (def.tipo === 'embestida') {
        if (f < def.preparacion) return Object.assign({}, P, { incl: -8, cab: 25, cuerpoY: 6, d1: 30, t1: -35 });
        const s = Math.sin(f * 0.8);
        return Object.assign({}, P, { incl: -10, cab: 30, cuerpoY: 4, d1: 40 + s * 30, d2: -20 - s * 30, t1: -40 - s * 25, t2: 20 + s * 25, cola: 0 });
      }
      if (def.tipo === 'estampida') {
        // aúlla para llamar a sus amigos
        return Object.assign({}, P, { incl: 18, cab: -40, boca: f % 20 < 12 ? 1 : 0.3 });
      }
    }

    if (l.estado === 'emote') {
      if (l.emoteIndice === 0) {
        // "perreo": se para en dos patas y mueve la cola y la cadera
        const s = Math.sin(f * 0.45);
        return Object.assign({}, P, { incl: 38, cuerpoY: -2, d1: 60 + s * 10, d2: 50 - s * 10, t1: -5 + s * 12, t2: 10 - s * 12, cola: 70 + s * 30, cab: -20 });
      }
      // jueguitos con la pelota
      return Object.assign({}, P, { incl: 10, cab: -30 + Math.abs(Math.sin(f * 0.12)) * -10, d1: 20 + Math.max(0, Math.sin(f * 0.24)) * 40 });
    }

    if (l.estado === 'entrada') {
      if (f < 80) {
        // come del plato
        return Object.assign({}, P, { cab: 38, cabAdelante: 3, boca: f % 10 < 5 ? 0.6 : 0, cola: 40 + Math.sin(f * 0.5) * 30 });
      }
      if (f < 118) return Object.assign({}, P, { incl: 10, cab: -20, boca: 0.8 });
      return Object.assign({}, P, { cab: 4 });
    }

    if (l.estado === 'victoria') {
      const d = l.datosAnimacion;
      if (d.llego) {
        // lo están acariciando: levanta la cabeza hacia Metralleta, lengua afuera,
        // mueve la cola rapidísimo y le tiembla la cola hasta el cuerpo de la alegría
        const t = f - d.llego;
        return Object.assign({}, POSES_PERRO.parado, {
          cola: 55 + Math.sin(t * 1.1) * 45, cab: -22 + Math.sin(t * 0.3) * 4, incl: -4,
          cuerpoY: Math.sin(t * 1.1) > 0 ? -0.5 : 0, lengua: true, boca: 0.5,
        });
      }
      return Object.assign({}, POSES_PERRO.parado, { cola: 40 + Math.sin(f * 0.6) * 40, cab: -10, lengua: f > 30, boca: f > 30 ? 0.4 : 0 });
    }
    return null;
  },
};

PERSONAJES.push(Rocky);

// Batazo de la reventada: cuánto tarda el rival en caer sobre el hueso (frames),
// a qué distancia de Rocky le pega y a qué altura (desde el piso hasta los pies del rival)
const VUELO_BATAZO = 62;
const ALCANCE_HUESO = 44;
const ALTURA_BATAZO = 70;

// La estela del rasguño: cuatro tajos, uno por garra. Crecen mientras la zarpa pasa y después se borran.
function dibujarZarpazo(ctx, l) {
  const { garra, startup, active } = l.ataque;
  const t = l.frameEstado - startup + 2;            // arranca justo antes de pegar
  const dura = active + 8;
  if (t < 0 || t > dura) return;
  const avance = Math.min(1, (t + 1) / 4);          // en 4 frames ya recorrió todo
  const [a, b, c] = garra;
  // punto de la curva por donde va la zarpa ahora (t de 0 a 1, como mezclar dos veces)
  const medio = [mezclar(a[0], b[0], avance), mezclar(a[1], b[1], avance)];
  const punta = [0, 1].map((i) => mezclar(medio[i], mezclar(b[i], c[i], avance), avance));
  ctx.save();
  ctx.translate(l.x, l.y);
  ctx.scale(l.mira, 1);
  ctx.globalAlpha = l.alfa * Math.min(1, (dura - t) / 6);
  for (const [ancho, color] of [[5, '#1a1420'], [3.4, '#cfe4ff'], [1.6, '#ffffff']]) {
    for (let i = 0; i < 4; i++) {
      const dx = -i * 7, dy = (b[1] < a[1] ? 1 : -1) * i * 1.5;   // las garras van una al lado de la otra
      dibujarTajo(ctx, [a[0] + dx, a[1] + dy], [medio[0] + dx, medio[1] + dy], [punta[0] + dx, punta[1] + dy], ancho, color);
    }
  }
  ctx.restore();
}

// Hueso gigante con contorno y sombra, del tamaño del que trae el dibujo del batazo.
// Se dibuja acostado sobre el eje x: la mano agarra en x = 0 y la punta queda en x = 44.
function dibujarHuesoPintado(ctx) {
  const borde = '#2a1d12', claro = '#f3e6c8', sombra = '#c9ad7f';
  const forma = (ancho, extra) => {
    ctx.fillRect(-8 - extra, -ancho / 2, 52 + extra * 2, ancho);
    for (const [x, y] of [[-9, -3.5], [-9, 3.5], [45, -3.5], [45, 3.5]]) {
      ctx.beginPath(); ctx.arc(x, y, 4.6 + extra, 0, Math.PI * 2); ctx.fill();
    }
  };
  ctx.fillStyle = borde; forma(6.5, 1.2);      // contorno oscuro
  ctx.fillStyle = sombra; forma(6.5, 0);       // base (sombra)
  ctx.save();                                   // brillo en la mitad de arriba
  ctx.beginPath(); ctx.rect(-20, -12, 80, 11.5); ctx.clip();
  ctx.fillStyle = claro; forma(5, -0.6);
  ctx.restore();
}

// Pelota de fútbol (blanca con parches negros y contorno), girando de a poquito
function dibujarPelota(ctx, x, y, t) {
  const r = 6.5;
  circulo(ctx, x, y, r + 1, '#1a1a1a');
  circulo(ctx, x, y, r, '#f4f4f4');
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const giro = t * 0.25;
  circulo(ctx, x, y, 2.2, '#1a1a1a');
  for (let i = 0; i < 5; i++) {
    const a = giro + i * Math.PI * 2 / 5;
    circulo(ctx, x + Math.cos(a) * 6.2, y + Math.sin(a) * 6.2, 1.9, '#1a1a1a');
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';                     // sombrita abajo
  ctx.beginPath(); ctx.arc(x + 2, y + 3, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
