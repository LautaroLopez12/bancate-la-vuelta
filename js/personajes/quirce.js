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
//  Dashes (cada vez que hace uno se le da vuelta el color del pelo: lo negro blanco y el
//  mechón celeste negro, y deja un rastro de siluetas claritas):
//   - dos toques para atrás:            esquive largo
//   - dos toques para adelante:         ataque sorpresa (y de ahí puede salir pegando)
//   - en el aire, dos veces patada:     patada voladora con dash
//  Ojo: si le bloquean un dash que pega, choca, casi se cae para atrás y queda regalado medio segundo.
//
//  Especiales:
//   1) Peluches de Miku: tiene uno en cada bolsillo (2 cargas, como el canto de Raquel).
//   2) Triple Dash: el primero levanta al rival; si apretás de nuevo a tiempo lo remata para
//      abajo con las dos manos; y si apretás a tiempo otra vez, termina con un rodillazo.
//      También sale saltando: va en diagonal hacia el rival y, si le pega, lo patea para arriba.
//
//  Reventada "CONCIERTO SORPRESA": señala el cielo y se abre un portal celeste, Hatsune Miku
//  baja planeando, hacen la pose juntos y al rival le cae encima un peluche gigante de Teto.
//
//  Los dibujos se hicieron con IA (Gemini) a partir de sus fotos.
//  Originales en assets/sprites/quirce/_originales-ia/.

// Frames que queda tambaleando si le bloquean un dash. El rival tarda 6 en salir del bloqueo
// (blockstun), así que le quedan 30 libres = medio segundo para contraatacar.
const REBOTE_QUIRCE = 36;

const Quirce = {
  // ---------- 1) Datos ----------
  id: 'quirce',
  nombre: 'Quirce',
  apodo: null,
  descripcion: 'Basquetbolista y estratega. Dashes, pociones caseras y un peluche en cada bolsillo.',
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
    // Miku no entra en 320x240 (las coletas ocupan mucho lugar): va en un cuadro de 480x400 con los pies en 240,392
    anclas: Object.fromEntries(['miku_cae1', 'miku_cae2', 'miku_aterriza', 'miku_pose']
      .map((n) => [n, { x: 240, y: 392 }])),
    pixelesPorUnidad: 2,
    // agachado: el dibujo salió con la cabeza más grande que parado; lo achicamos para que mida igual
    // dibujos que salieron de otro tamaño: se agrandan/achican para que Quirce mida siempre lo mismo
    escalas: { agachado_1: 0.8, entrada_1: 0.94, entrada_3: 0.94, seleccion_1: 1.05 },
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
      patadaDash:     { archivos: ['patadaDash_1'] },    // la patada voladora con dash
      dashAdelante:   { archivos: ['dashAdelante_1'] },
      dashAtras:      { archivos: ['dashAtras_1'] },
      golpeado:       { cuadros: 1 },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { archivos: ['golpeado_1'], giro: -40, giroExtra: 0 },
      tumbado:        { cuadros: 1 },
      levantarse:     { archivos: ['agachado_1'] },
    },
    extras: ['entrada_1', 'entrada_2', 'entrada_3', 'emote1_1', 'emote1_2',
             'especial1_mezcla', 'especial1_roja', 'pocion_velocidad', 'pocion_fuerza',
             'peluche_bolsillos', 'peluche_tira1', 'peluche_tira2', 'peluche_miku', 'peluche_teto',
             'dash_remate', 'dash_rodilla',
             'fatality_senala', 'fatality_prepara', 'fatality_miku', 'miku_cae1', 'miku_cae2', 'miku_aterriza', 'miku_pose',
             'seleccion_1'],

    elegir(l) {
      const f = l.frameEstado;
      // Pantalla de selección: cuando lo eligen, posa con la pelota bajo el brazo
      if (!(l instanceof Luchador)) return l.estado === 'victoria' ? 'seleccion_1' : null;
      if (l.estado === 'especial') {
        const def = l.especial.def, d = l.especial.datos;
        if (def.tipo === 'peluches') return f < def.preparacion ? (d.tiro === 1 ? 'peluche_bolsillos' : 'peluche_tira1') : 'peluche_tira' + d.tiro;
        // Triple Dash: cada golpe tiene su dibujo, y lo mantiene mientras espera el próximo
        if (d.fase === 'fin') return l.enAire ? 'salto_1' : 'guardia_1';
        if (d.paso === 1 && d.porAire) {
          // en el aire: el dash inclinado hacia el rival, y después la patada para arriba
          if (d.fase === 'dash1') return { archivo: 'dashAdelante_1', giro: d.giro, alturaGiro: 40 };
          return { archivo: 'patadaDash_1', giro: -50, alturaGiro: 40 };
        }
        return ['dashAdelante_1', 'dash_remate', 'dash_rodilla'][d.paso - 1];
      }
      if (l.estado === 'emote') {
        if (l.emoteIndice === 0) return Math.floor(f / 8) % 2 ? 'emote1_2' : 'emote1_1';   // pelota entre las piernas
        if (f < POCIONES_QUIRCE.mezcla) return 'especial1_mezcla';
        return { vida: 'especial1_roja', velocidad: 'pocion_velocidad', fuerza: 'pocion_fuerza' }[l.pocion];
      }
      if (l.estado === 'victoria') return 'seleccion_1';      // con la pelota de básquet bajo el brazo
      if (l.estado === 'tambaleo') {
        // tirado para atrás con una pierna colgando, haciendo equilibrio; al final apoya el pie
        if (!l.enAire && l.duracionEstado - f < 7) return 'golpeado_1';
        return { archivo: 'dashAtras_1', giro: -17 - 9 * Math.sin(f * 0.3) };
      }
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
    patadaDash: {  // en el aire, dos veces patada: sale en diagonal con la patada (una por salto)
      startup: 3, active: 12, recovery: 10, danio: 60, hitstun: 20, blockstun: 6, empuje: 3.4, altura: 'alto', aire: true, rebote: REBOTE_QUIRCE,
      dash: { velocidad: 7, baja: 2.6 },
      hitbox: { x: 4, y: -48, w: 42, h: 44 },
      pose: { pF1: 100, pF2: 0, pA1: -30, pA2: -60, lean: -20 },
    },
  },

  // ---------- 3b) Dashes de movimiento (dos toques; ver iniciarDash en luchador.js) ----------
  dash: {
    espera: 34,                    // frames entre un dash y otro
    atras: { velocidad: 8, duracion: 14, recuperacion: 6, invulnerable: 9 },    // esquive: se aleja unas 90 unidades
    adelante: {                    // ataque sorpresa: pega poquito, lo bueno es salir pegando de ahí
      velocidad: 8, duracion: 14, recuperacion: 8,
      hitbox: { x: 4, y: -70, w: 26, h: 40 },
      golpe: { danio: 26, hitstun: 17, blockstun: 6, empuje: 1, rebote: REBOTE_QUIRCE },
    },
  },

  // ---------- 3b) Combos propios (cómo funcionan: ver metralleta-lopez.js) ----------
  combos: { conPatada: ['golpe1', 'golpe2'], conEspecial: true },
  // Los que se ven en la lista de combos del menú y de la pausa (pantallas/combos.js)
  listaCombos: [
    { nombre: 'Bandeja', pasos: ['adelante2', 'golpe', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'Alley-oop', pasos: ['golpe', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'Volcada', pasos: ['salto', 'patada', 'patada', 'golpe', 'golpe', 'especial1'], nota: 'Las dos patadas, en el aire' },
    { nombre: 'Triple doble', pasos: ['golpe', 'golpe', 'especial2', 'especial2', 'especial2'], nota: 'Los últimos dos, apretando a tiempo' },
  ],

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Peluches de Miku',
      descripcion: 'Tiene un peluche de Miku en cada bolsillo y te los tira. Tiene 2 cargas.',
      tipo: 'peluches',
      cargas: 2,               // uno por apretada; se recargan de a uno
      enfriamiento: 230,       // lo que tarda en recargarse CADA uno
      preparacion: 9, recuperacion: 15,
      peluche: { dibujo: 'peluche_miku', alto: 30, vx: 5.6, vy: -1.5, gravedad: 0.09 },
      golpe: { danio: 48, hitstun: 17, blockstun: 10, empuje: 2.4 },
    },
    {
      nombre: 'Triple Dash',
      descripcion: 'Dash que levanta al rival. Apretá de nuevo a tiempo para rematarlo en el aire, y otra vez para el rodillazo.',
      tipo: 'comboDash',
      enElAire: true,          // también saltando: ver "aire" más abajo
      enfriamiento: 540,       // 9 segundos
      preparacion: 6, recuperacion: 12, recuperacionFalla: 20,
      dash: { velocidad: 9, duracion: 16 },
      ventana: 30,             // frames para apretar de nuevo (30 = medio segundo). Más chico = más difícil.
      viaje: 7,                // frames que tarda en llegar hasta el rival en los dashes 2 y 3
      hitbox: { x: 4, y: -76, w: 30, h: 60 },
      golpes: [
        { danio: 72, empuje: 0.4, lanza: 8.6, blockstun: 6, rebote: REBOTE_QUIRCE },                                      // el doble que una piña; lo levanta
        { danio: 44, empuje: 0.6, lanza: -9, imbloqueable: true, texto: '¡PA\' ABAJO!' },            // lanza negativo = para abajo
        { danio: 58, empuje: 4, lanza: 3.6, imbloqueable: true, pegaEnElPiso: true, texto: '¡RODILLAZO!' },
      ],
      // Si lo hace saltando, el primer golpe se parte en dos: el dash y una patada para arriba.
      // Entre los dos sacan lo mismo que el dash de tierra (26 + 46 = 72).
      aire: {
        dash: { danio: 26, empuje: 0.4, lanza: 3, blockstun: 6, rebote: REBOTE_QUIRCE },
        patada: { danio: 46, empuje: 0.4, imbloqueable: true, texto: '¡PA\' ARRIBA!' },
        viaje: 7,              // frames entre el dash y la patada
        altura: 110,           // hasta qué altura lo manda la patada
      },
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
      nombre: 'Química',   // mezcla y se toma una poción al azar (como tirar un dado de 3)
      duracion: 90,
      alEmpezar(l) {
        l.pocion = elegirAlAzar(['vida', 'velocidad', 'fuerza']);
        Efectos.texto(l.x, l.y - 104, '*mezcla*', { tam: 14, vida: 34, color: '#d8f5ff' });
      },
      cadaFrame(l, f) {
        if (f !== 70) return;                 // recién hace efecto si llega a tomarla entera
        const P = POCIONES_QUIRCE;
        // esperaBirra: lo mismo que la birra de Metralleta, para que no se pueda abusar
        if (l.esperaBirra > 0) { Efectos.texto(l.x, l.y - 112, 'todavía no hace efecto...', { tam: 14, vida: 40 }); return; }
        l.esperaBirra = P.espera;
        const { texto, color } = P[l.pocion];
        if (l.pocion === 'vida') l.vida = Math.min(l.vidaMax, l.vida + Math.round(l.vidaMax * P.vida.cuanto));
        if (l.pocion === 'velocidad') l.darBoostVelocidad(P.velocidad.cuanto, P.velocidad.frames);
        if (l.pocion === 'fuerza') l.darBoost(0, P.fuerza.cuanto, P.fuerza.frames);
        Sonido.reproducir('festejo');
        Efectos.texto(l.x, l.y - 116, texto, { tam: 22, color, vida: 55 });
        Efectos.chispas(l.x, l.y - 60, color, 14);
      },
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

  // VICTORIA: parado con la pelota de básquet bajo el brazo, y la frase
  victoria: {
    duracion: 170,
    cadaFrame(l, f) {
      if (f === 30) Efectos.globo(l.x, l.y - 120, 'Media vida dedicada al arte de rimar.', 120);
    },
  },

  // REVENTADA: el concierto sorpresa
  fatality: {
    nombre: 'CONCIERTO SORPRESA',
    duracion: 450,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      // Tiempos (en frames): se cambian acá y se acomoda todo
      const PORTAL = 25, SALE = 60, ATERRIZA = 150, POSE = 200, CAE = 262, APLASTA = 278, FIN = 430;

      // Se acomoda: necesita lugar para Miku atrás y para el Teto gigante adelante
      if (f === 0) {
        g.spriteForzado = 'fatality_senala';
        d.xRival = limitar(g.x + g.mira * 125, 82, CONFIG.ANCHO - 82);
        d.xQuirce = limitar(d.xRival - g.mira * 125, 82, CONFIG.ANCHO - 82);
        d.x0 = g.x; d.xp0 = p.x;
      }
      if (f <= 24) {
        g.x = mezclar(d.x0, d.xQuirce, suave(f / 24));
        p.x = mezclar(d.xp0, d.xRival, suave(f / 24));
      }
      // 1) El portal celeste en el cielo
      if (f === PORTAL) {
        Sonido.reproducir('transformar');
        const portal = new Objeto(g.x - g.mira * 34, CONFIG.SUELO - 165, dibujarPortalCeleste, ATERRIZA - PORTAL);
        portal.duracion = ATERRIZA - PORTAL;
        portal.atras = true;
        portal.soloReventada = true;
        mundo.entidades.push(portal);
        d.portal = portal;
      }
      // 2) Miku baja planeando (de un lado al otro, como una hoja) y aterriza agachada
      if (f === SALE) {
        d.miku = new Miku(d.portal.x, d.portal.y + 40, g.mira);
        mundo.entidades.push(d.miku);
      }
      if (f > SALE && f <= ATERRIZA) {
        const k = (f - SALE) / (ATERRIZA - SALE);
        d.miku.y = mezclar(d.portal.y + 40, CONFIG.SUELO, k);
        d.miku.x = d.portal.x + Math.sin(k * Math.PI * 3) * 9;
        d.miku.alfa = Math.min(1, k * 5);
        d.miku.archivo = Math.floor(f / 9) % 2 ? 'miku_cae1' : 'miku_cae2';
        if (f % 4 === 0) Efectos.particula({ x: d.miku.x + azar(-20, 20), y: d.miku.y - azar(20, 90), vx: 0, vy: -0.5, vida: 24, color: '#7df3ea', tam: 3, forma: 'estrella' });
      }
      if (f === ATERRIZA) {
        d.miku.archivo = 'miku_aterriza';
        g.spriteForzado = 'fatality_prepara';      // él se prepara a la vez
        Sonido.reproducir('caida');
        Efectos.polvo(d.miku.x, CONFIG.SUELO, 10);
      }
      // 3) Los dos la misma pose, al mismo tiempo
      if (f === POSE) {
        d.miku.archivo = 'miku_pose';
        g.spriteForzado = 'fatality_miku';
        Sonido.reproducir('festejo');
        Efectos.sacudir(3, 10);
        Efectos.confeti(g.x, CONFIG.SUELO - 120, ['#39c5bb', '#ffffff', '#ff5d8f'], 36);
        // 4) y sobre el rival se va marcando una sombra
        d.teto = new TetoGigante(p.x, g.mira, APLASTA - POSE, APLASTA - CAE);
        mundo.entidades.push(d.teto);
      }
      if (f === POSE + 26) Efectos.texto(p.x, p.y - 104, '¿?', { tam: 26, vida: 34 });
      if (f === APLASTA) {
        p.oculto = true;
        Sonido.reproducir('golpeFuerte');
        Efectos.sacudir(13, 28);
        Efectos.polvo(p.x - 40, CONFIG.SUELO, 14);
        Efectos.polvo(p.x + 40, CONFIG.SUELO, 14);
        Efectos.chispas(p.x, CONFIG.SUELO - 10, '#ff8fa8', 30);
        Efectos.texto(CONFIG.ANCHO / 2, 80, '¡PLOF!', { fijo: true, tam: 60, color: '#ff8fa8', vida: 100, sube: 0 });
      }
      return f >= FIN;
    },
  },
};

// ------------------------------------------------------------
//  Las pociones del emote "Química"
// ------------------------------------------------------------
const POCIONES_QUIRCE = {
  mezcla: 34,                      // frames mezclando antes de tomarla
  espera: 12 * 60,                 // hace efecto una vez cada 12 segundos (como la birra)
  vida:      { cuanto: 0.2, texto: '¡+20% VIDA!', color: '#ff5a5a' },
  velocidad: { cuanto: 1.25, frames: 5 * 60, texto: '¡VELOCIDAD x1,25!', color: '#7df9ff' },   // la pelota de básquet da x1,5
  fuerza:    { cuanto: 1.25, frames: 5 * 60, texto: '¡+FUERZA!', color: '#ff8a1e' },
};

// ------------------------------------------------------------
//  Los invitados de la reventada
// ------------------------------------------------------------
class Miku {
  // Se dibuja con los sprites de la carpeta de Quirce ("archivo" dice cuál) y va detrás de él
  constructor(x, y, mira) {
    this.pj = Quirce;
    this.x = x; this.y = y;
    this.mira = mira;
    this.archivo = 'miku_cae1';
    this.alfa = 0;
    this.vivo = true;
    this.atras = true;               // detrás de los luchadores
    this.enCamara = true;            // la cámara la tiene en cuenta
    this.soloReventada = true;       // se va cuando empieza el festejo
  }
  actualizar() {}
  hitbox() { return null; }
  dibujar(ctx) {
    ctx.globalAlpha = this.alfa;
    Sprites.dibujarImagen(ctx, this, this.archivo);
    ctx.globalAlpha = 1;
  }
}

class TetoGigante {
  // El peluche gigante de Teto, siempre de costado. Primero solo su sombra, que crece en el
  // piso; después cae, se aplasta un poco (es de peluche) y vuelve a su forma.
  //   llega = frames hasta que toca el piso, caida = cuántos de esos se lo ve cayendo
  constructor(x, mira, llega, caida) {
    this.x = x;
    this.mira = mira;
    this.llega = llega;
    this.caida = caida;
    this.frame = 0;
    this.vivo = true;
  }
  actualizar() { this.frame++; }
  hitbox() { return null; }
  dibujar(ctx) {
    const ALTO = 124;                                         // más grande que cualquier luchador
    const k = Math.min(1, this.frame / this.llega);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.15 + 0.4 * k})`;
    ctx.beginPath();
    ctx.ellipse(this.x, CONFIG.SUELO + 2, 8 + 46 * k, 2 + 5 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    const falta = this.llega - this.frame;                    // frames para tocar el piso
    if (falta < this.caida) {
      const altura = falta > 0 ? 260 * (falta / this.caida) ** 0.8 : 0;
      const despues = Math.max(0, -falta);
      const rebote = falta > 0 ? 0 : 0.32 * Math.exp(-despues / 9) * Math.cos(despues * 0.42);   // resorte que se frena
      ctx.translate(this.x, CONFIG.SUELO + 3 - altura);
      ctx.scale(this.mira * (1 + rebote), 1 - rebote);        // se ensancha cuando se aplasta (el dibujo mira a la izquierda: a Quirce)
      ctx.translate(0, -ALTO / 2);
      Sprites.dibujarSuelto(ctx, Quirce, 'peluche_teto', ALTO);
    }
    ctx.restore();
  }
}

// El portal: óvalos celestes que laten, con chispitas girando. "o" es el Objeto que lo contiene.
function dibujarPortalCeleste(ctx, o) {
  const abre = suave(Math.min(1, o.frame / 20, (o.duracion - o.frame) / 20));   // se abre y al final se cierra
  if (abre <= 0) return;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(abre, abre);
  const capas = [[40, 'rgba(57,197,187,0.25)'], [34, '#1b8f96'], [29, '#39c5bb'], [22, '#a8fff6'], [14, '#ffffff']];
  capas.forEach(([radio, color], i) => {
    const r = radio + Math.sin(o.frame * 0.2 + i) * 1.6;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  for (let i = 0; i < 10; i++) {
    const a = o.frame * 0.09 + i * Math.PI / 5;
    ctx.fillStyle = i % 2 ? '#ffffff' : '#7df3ea';
    ctx.fillRect(Math.round(Math.cos(a) * 38) - 1, Math.round(Math.sin(a) * 16) - 1, 3, 3);
  }
  ctx.restore();
}

PERSONAJES.push(Quirce);
