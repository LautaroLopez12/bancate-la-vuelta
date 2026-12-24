// ============================================================
//  IGNASAPE19  -  el del gimnasio (Ignacio)
// ============================================================
//
//  Vago pero re luchador: gimnasio y calistenia (antes hizo boxeo,
//  taekwondo y básquet). Tiene diabetes y una fortaleza mental enorme.
//  Pega como boxeador amateur (entre gancho y recto) y patea como si
//  estuviera jugando al fútbol, a las piernas.
//
//  Especiales:
//   1) Revolea una mancuerna que hace un ARCO (no va derecho como el fernet).
//   2) Se da vuelta y suelta un pedo: una nube que le saca vida al rival 5 segundos.
//      EASTER EGG: si se tira MÁS de 6 en toda la pelea (sumando los rounds), "boe... no": se le escapó algo más
//      y queda con el short manchado (se ve cuando se da vuelta). Los pedos que siguen
//      en esa pelea los tira triste y avergonzado.
//
//  Los dibujos se hicieron con IA (Gemini) a partir de sus fotos.
//  Originales en assets/sprites/ignasape19/_originales-ia/.

// Los dibujos donde se le ve la cola (ahí va la mancha del easter egg)
const DE_ESPALDAS = ['especial2_1', 'boe_no_1', 'pedo_triste_1'];

const Ignasape19 = {
  // ---------- 1) Datos ----------
  id: 'ignasape19',
  nombre: 'Ignasape19',
  apodo: null,
  descripcion: 'Gimnasio, calistenia y fortaleza mental. Pega como boxeador amateur y patea como en el fútbol.',
  tipo: 'humano',
  stats: { vida: 4, fuerza: 4, velocidad: 3.5 },
  salto: 8.2,
  cuerpo: { ancho: 24, alto: 83, altoAgachado: 56 },   // 2 cm más bajo que Metralleta

  // Pantalla de selección: cuando lo eligen, marca músculo (sin decir nada).
  // (si algún personaje quiere decir algo ahí: seleccion: { frase: '...' })

  // ---------- 2) Apariencia (por si falta algún dibujo: el muñeco de código) ----------
  apariencia: {
    escala: 1.15,
    piel: '#c99470',
    pelo: '#1c1511',
    peloEstilo: 'rulos',
    remera: '#1e2332',            // remera azul marino oscura
    mangas: '#1e2332',
    mangaLarga: false,
    pantalon: '#4f5a3a',          // short verde musgo
    zapatillas: '#2c2f33',        // alpargatas oscuras
    suela: '#c9c2b0',
    detalleZapatillas: '#3a3d42',
    musculos: true,
    // más marcado que Metralleta: misma espalda, cintura más finita
    complexion: { hombros: 8.6, pecho: 8.2, cintura: 6.2, cadera: 6.5, brazo: 3.4, antebrazo: 2.9, muslo: 4.9, canilla: 3.6, musculo: 1.0 },
  },
  aparienciaAlternativa: { remera: '#e6e6e6', mangas: '#e6e6e6', pantalon: '#2b2b33' },

  // ---------- 2b) Dibujos ----------
  sprites: {
    carpeta: 'assets/sprites/ignasape19/',
    ancla: { x: 160, y: 232 },
    // la insulina que vuela en la reventada: su "ancla" es cerca de la aguja (la punta que se clava)
    anclas: { fatality_jeringa: { x: 26, y: 4 } },
    pixelesPorUnidad: 2,
    animaciones: {
      guardia:        { cuadros: 2, fps: 2 },
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 5 },
      agachado:       { cuadros: 1 },
      salto:          { cuadros: 1 },
      bloqueo:        { cuadros: 1 },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      golpe1:         { archivos: ['guardia_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },   // recto
      golpe2:         { archivos: ['guardia_1', 'golpe2_1', 'golpe2_1', 'golpe2_1'] },   // gancho
      golpe3:         { archivos: ['guardia_1', 'golpe1_1', 'golpe2_1', 'golpe2_1'] },   // recto + gancho revoleado
      patada:         { archivos: ['guardia_1', 'patada_1', 'patada_1', 'patada_1'] },   // patada de fútbol a las piernas
      tackle:         { archivos: ['agachado_1', 'tackle_1', 'tackle_1', 'agachado_1'] },   // tackle de rugby
      golpeAgachado:  { archivos: ['agachado_1', 'golpeAgachado_1', 'golpeAgachado_1', 'golpeAgachado_1'] },
      patadaAgachada: { archivos: ['agachado_1', 'patadaAgachada_1', 'patadaAgachada_1', 'patadaAgachada_1'] },   // barrida
      golpeAire:      { archivos: ['golpe1_1'] },
      patadaAire:     { archivos: ['mortal_2'] },   // el mortal: mientras gira lo dibuja elegir()
      golpeado:       { cuadros: 1 },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { archivos: ['golpeado_1'], giro: -40, giroExtra: 0 },
      tumbado:        { cuadros: 1 },
      levantarse:     { archivos: ['agachado_1'] },
    },
    extras: ['pedo_nube', 'boe_no_1', 'pedo_triste_1', ...DE_ESPALDAS.map((d) => 'mancha_' + d), 'especial1_1', 'especial1_carga', 'fatality_barra_piso', 'fatality_barra_arriba', 'fatality_barra_lanzada', 'fatality_insulina1', 'fatality_insulina2', 'fatality_insulina3', 'fatality_jeringa', 'especial2_1', 'emote1_1', 'emote1_2', 'emote2_1', 'emote2_2', 'mortal_1', 'vertical_1', 'vertical_2',
             'seleccion_1', 'entrada_1', 'victoria_1', 'fatality_bue', 'fatality_insulinas', 'fatality_choque'],

    // Easter egg: la mancha del short va encima del dibujo (mancha_<dibujo>.png). Solo se ve de
    // espaldas: los dibujos de costado no tienen mancha.
    encima(l, archivo) { return l.manchado && DE_ESPALDAS.includes(archivo) ? 'mancha_' + archivo : null; },

    elegir(l) {
      const f = l.frameEstado;
      // En la pantalla de selección (ahí es un Actor, no un luchador): marca músculo cuando lo eligen
      if (!(l instanceof Luchador)) return l.estado === 'victoria' ? 'seleccion_1' : null;
      // Mortal: hecho una bolita da una vuelta entera antes de pegar (gira desde la panza, no desde los pies)
      if (l.estado === 'ataque' && l.ataque.nombre === 'patadaAire' && f < l.ataque.startup) {
        return { archivo: 'mortal_1', giro: 360 * f / l.ataque.startup, alturaGiro: 38 };
      }
      if (l.estado === 'especial') {
        if (l.especial.def.tipo === 'lanzamiento') {
          // la carga (mancuerna atrás de la cabeza) y después la mano estirada, ya VACÍA:
          // la mancuerna que vuela la dibuja el juego (ver Mancuerna en entidades.js)
          const carga = Sprites.tiene(Ignasape19, 'especial1_carga') ? 'especial1_carga' : 'guardia_1';
          return f < 10 ? carga : 'especial1_1';
        }
        // easter egg: se agarra la cola con las dos manos, sorprendido y asqueado
        const def = l.especial.def;
        if (l.especial.datos.accidente && f >= def.preparacion + def.accidente.espera && Sprites.tiene(Ignasape19, 'boe_no_1')) return 'boe_no_1';
        // si ya le pasó, los pedos que siguen los tira triste y muerto de vergüenza
        if (l.manchado && Sprites.tiene(Ignasape19, 'pedo_triste_1')) return 'pedo_triste_1';
        return 'especial2_1';                                                                  // de espaldas: pedo
      }
      if (l.estado === 'emote') {
        if (l.emoteIndice === 0) return Math.floor(f / 8) % 2 ? 'emote1_2' : 'emote1_1';      // "6-7": una mano sube, la otra baja
        if (l.datosAnimacion.vertical) return Math.floor(f / 14) % 2 ? 'vertical_2' : 'vertical_1';   // easter egg: flexiones en vertical
        return Math.floor(f / 14) % 2 ? 'emote2_2' : 'emote2_1';                               // press militar: pecho / arriba
      }
      if (l.estado === 'entrada') return 'entrada_1';                                         // se pincha la insulina
      if (l.estado === 'victoria' && !l.spriteForzado) return f < 30 ? 'guardia_1' : 'victoria_1';   // se mide la glucosa
      return null;
    },
  },

  // ---------- 3) Golpes (boxeo amateur + patada de fútbol) ----------
  ataques: {
    golpe1: {  // recto medio cruzado
      startup: 5, active: 3, recovery: 10, danio: 42, hitstun: 15, blockstun: 9, empuje: 1.5, avance: 1,
      hitbox: { x: 12, y: -74, w: 26, h: 14 }, siguiente: 'golpe2',
      pose: { lean: 14, bF1: 90, bF2: 5, bA1: 30, bA2: 120 },
    },
    golpe2: {  // ni gancho ni recto: un "gancho largo" de novato
      startup: 6, active: 3, recovery: 12, danio: 52, hitstun: 17, blockstun: 10, empuje: 1.8, avance: 1.5,
      hitbox: { x: 10, y: -78, w: 28, h: 18 }, siguiente: 'golpe3',
      pose: { lean: 20, bA1: 80, bA2: 60, bF1: 30, bF2: 125 },
    },
    golpe3: {  // el remate: lo revolea con todo y lo levanta
      startup: 9, active: 4, recovery: 22, danio: 75, hitstun: 24, blockstun: 12, empuje: 2.6, lanza: 4.8, avance: 2,
      hitbox: { x: 8, y: -86, w: 30, h: 30 },
      pose: { lean: 26, bA1: 100, bA2: 40, bF1: 20, bF2: 120 },
    },
    patada: {  // patada de fútbol a las piernas: hay que cubrirse agachado
      startup: 8, active: 4, recovery: 16, danio: 58, hitstun: 18, blockstun: 10, empuje: 2, altura: 'bajo',
      hitbox: { x: 10, y: -30, w: 40, h: 20 }, siguiente: 'tackle', boton: 'patada',
      pose: { lean: -10, pF1: 70, pF2: -10, pA1: -10, pA2: 0, bA1: -40, bA2: 30, bF1: 40, bF2: 40 },
    },
    // Tackle de rugby: si aprieta PATADA otra vez, se tira a la cintura, lo lleva y lo tira al piso
    tackle: {
      startup: 9, active: 8, recovery: 20, danio: 78, blockstun: 14, empuje: 4, lanza: 2.4, avance: 5,
      hitbox: { x: 4, y: -56, w: 40, h: 40 },
      distanciaAyuda: 62,       // cuando viene como compañero, cae a esta distancia del rival
      cadaFrame(l, f) {
        if (f === 7) { Sonido.reproducir('tacle'); Efectos.texto(l.x, l.y - 84, '¡TACKLE!', { tam: 24, color: '#ffe066', vida: 40 }); }
        if (f >= 7 && f < 20 && f % 2 === 0) Efectos.polvo(l.x - l.mira * 20, CONFIG.SUELO, 2);
      },
      pose: { lean: 70, bF1: 100, bF2: 0, bA1: 90, bA2: 0, pA1: -60, pA2: 0, pF1: 30, pF2: -50, cara: 'aguante' },
    },
    golpeAgachado: {
      startup: 4, active: 3, recovery: 10, danio: 38, hitstun: 14, blockstun: 8, empuje: 1.3, agachado: true,
      hitbox: { x: 12, y: -52, w: 26, h: 14 },
      pose: { bF1: 95, bF2: 0, lean: 26 },
    },
    patadaAgachada: {  // barrida: lo tira al piso
      startup: 8, active: 4, recovery: 22, danio: 55, hitstun: 20, blockstun: 12, empuje: 1.5, lanza: 2.5, altura: 'bajo', agachado: true,
      hitbox: { x: 8, y: -16, w: 46, h: 16 },
      pose: { lean: -6, pF1: 92, pF2: 0, pA1: 40, pA2: -130 },
    },
    golpeAire: {
      startup: 5, active: 7, recovery: 8, danio: 50, hitstun: 16, blockstun: 9, empuje: 2, altura: 'alto', aire: true,
      hitbox: { x: 8, y: -76, w: 28, h: 22 },
      pose: { bF1: 115, bF2: 0, lean: 10 },
    },
    patadaAire: {  // mortal: da la vuelta en el aire y baja el talón
      startup: 8, active: 7, recovery: 10, danio: 58, hitstun: 18, blockstun: 10, empuje: 2.4, altura: 'alto', aire: true,
      hitbox: { x: 6, y: -50, w: 34, h: 20 },
      pose: { pF1: 100, pF2: -10, pA1: -30, pA2: -60, lean: -10 },
    },
  },

  // ---------- 3b) Combos propios (cómo funcionan: ver metralleta-lopez.js) ----------
  combos: { conPatada: ['golpe1', 'golpe2'], conEspecial: true },
  // Los que se ven en la lista de combos del menú y de la pausa (pantallas/combos.js)
  listaCombos: [
    { nombre: 'Serie corta', pasos: ['golpe', 'golpe', 'especial1'] },
    { nombre: 'Se lo tomó personal', pasos: ['golpe', 'golpe', 'patada', 'especial1'] },
    { nombre: 'Serie completa', pasos: ['salto', 'patada', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'Cámara de gas', pasos: ['abajo', 'patada', 'especial2'] },
    { nombre: 'Descanso entre series', pasos: ['especial1', 'emote2'], nota: 'De lejos. El emote, mientras está en el piso (+fuerza)' },
    { nombre: 'El tackle', pasos: ['golpe', 'patada', 'patada'] },
  ],

  // Cuando lo llaman como compañero, además de sus dos especiales puede venir a hacer estos golpes
  ayudas: ['tackle'],

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Mancuernazo',
      descripcion: 'Revolea una mancuerna que sube y cae en arco. Le pega hasta al que salta.',
      tipo: 'lanzamiento',
      objeto: 'mancuerna',
      duracion: 30,
      // sale para arriba (vy negativo) y la gravedad la baja: pega entre ~110 y ~160 de distancia
      // sale de donde queda su mano al soltarla (arriba y adelante de la cabeza)
      proyectiles: [{ frame: 10, vx: 3.4, vy: -4.2, gravedad: 0.25, alto: 78, adelante: 32 }],
      distanciaAyuda: 130,        // cuando viene como compañero, cae a esta distancia del rival (ver motor/companero.js)
      golpe: { danio: 80, hitstun: 22, blockstun: 12, empuje: 2.6, lanza: 3 },
    },
    {
      nombre: 'Pedo Tóxico',
      descripcion: 'Se da vuelta y suelta una nube que le va sacando vida al rival durante 5 segundos.',
      tipo: 'nube',
      enfriamiento: 540,          // 9 segundos (la nube dura 5)
      preparacion: 18, recuperacion: 24,
      textoCarga: '*se da vuelta*', textoSuelta: '¡PRRRT!',
      nube: { duracion: 300, cada: 15, danio: 12, velocidad: 1.1, radio: 30 },
      // easter egg: al séptimo pedo de la pelea, sumando todos los rounds (más de 6)
      accidente: { masDe: 6, espera: 16, duracion: 80, frase: 'Boe... no.' },
    },
  ],

  // ---------- 5) Emotes, entrada, victoria, reventada ----------
  emotes: [
    {
      nombre: '6-7',   // manos abiertas, una sube y la otra baja
      duracion: 80,
      alEmpezar(l) { Efectos.texto(l.x, l.y - 108, '6... 7...', { tam: 22, vida: 60, color: '#ffe066' }); },
    },
    {
      nombre: 'Press militar',   // levanta la barra unas veces y queda bombeado
      duracion: 112,
      // EASTER EGG de calistenia: el tercero de la pelea (sumando los rounds) lo hace sin barra,
      // con flexiones parado de manos, y le da más fuerza.
      alEmpezar(l) {
        l.datosAnimacion.vertical = l.pressHechos === 2 && l.esperaBirra === 0 && Sprites.tiene(Ignasape19, 'vertical_1');
        if (l.datosAnimacion.vertical) Efectos.globo(l.x, l.y - 122, 'Sin barra también.', 60);
      },
      cadaFrame(l, f) {
        if (f !== 100) return;
        // le sube la fuerza (+20%) por 5 segundos, una vez cada 12 (como la birra de Metralleta)
        if (l.esperaBirra > 0) return;
        const vertical = l.datosAnimacion.vertical;
        l.pressHechos++;           // cuentan solo los que terminó y le dieron fuerza
        l.darBoost(0, vertical ? 1.3 : 1.2, 5 * 60);
        l.esperaBirra = 12 * 60;
        Efectos.texto(l.x, l.y - 118, vertical ? '¡CALISTENIA! ++FUERZA' : '¡BOMBEADO! +FUERZA', { tam: 22, color: '#ff8a1e', vida: 60 });
      },
    },
  ],

  entrada: {
    duracion: 120,
    cadaFrame(l, f) {
      if (f === 30) Efectos.globo(l.x, l.y - 106, 'Boe... cagaste.', 80);
      if (f === 60) Efectos.texto(l.x + l.mira * 14, l.y - 80, '*click*', { tam: 14, vida: 30, color: '#cfe8ff' });   // la lapicera de insulina
    },
  },

  victoria: {
    duracion: 160,
    cadaFrame(l, f) {
      if (f === 45) Efectos.texto(l.x + l.mira * 14, l.y - 84, '*pic*', { tam: 14, vida: 30, color: '#ffd0d0' });   // se pincha el dedo
      if (f === 70) Efectos.globo(l.x, l.y - 108, 'Chupame la pija.', 90);
    },
  },

  // REVENTADA "¡SÚPER CHOQUE!": dice "bue", se pone rojo de bronca, le clava
  // tres insulinas como dardos (alternando las manos), levanta del piso la barra del
  // press militar, se la revolea por encima de la cabeza y sale corriendo a darle
  // un hombrazo que lo manda a volar.
  fatality: {
    nombre: '¡SÚPER CHOQUE!',
    duracion: 460,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      // si quedó pegado al rival, da unos pasos para atrás (para poder tirar los dardos y correr)
      if (f < 25 && Math.abs(g.x - p.x) < 110) g.x = limitar(g.x - g.mira * 3, 20, CONFIG.ANCHO - 20);
      // 1) "Bue..." y se pone rojo
      if (f === 0) g.spriteForzado = 'fatality_bue';
      // (esperamos a que se vaya el cartel de REVENTADA)
      if (f === 72) Efectos.globo(g.x, g.y - 110, 'Bue...', 60);
      if (f > 72 && f < 125 && f % 4 === 0) {   // vapor de bronca
        Efectos.particula({ x: g.x + azar(-8, 8), y: g.y - 92, vx: azar(-0.5, 0.5), vy: -azar(0.8, 1.6), vida: 24, color: '#ff6b5b', tam: 3 });
      }
      // 2) Tres insulinas como dardos
      // (con los dibujos nuevos alterna las manos: tira con una mientras la otra ya tiene la siguiente)
      const alternando = Sprites.tiene(Ignasape19, 'fatality_insulina3');
      if (f === 125 && !alternando) g.spriteForzado = 'fatality_insulinas';
      if (!d.dardos) d.dardos = [];
      for (const k of [0, 1, 2]) {
        if (f === 125 + k * 12) {
          if (alternando) g.spriteForzado = 'fatality_insulina' + (k + 1);
          d.dardos.push({ x: g.x + g.mira * 30, y: g.y - 77 + k * 4, vx: g.mira * 9, clavado: false });   // sale de la mano
          Sonido.reproducir('aire');
        }
      }
      for (const dardo of d.dardos) {
        if (dardo.clavado) continue;
        dardo.x += dardo.vx;
        if ((dardo.vx > 0 && dardo.x >= p.x - 6) || (dardo.vx < 0 && dardo.x <= p.x + 6)) {
          dardo.clavado = true;
          dardo.x = p.x - g.mira * 4;
          Sonido.reproducir('golpe');
          Efectos.chispas(dardo.x, dardo.y, '#cfe8ff', 6);
          Efectos.texto(p.x, p.y - 104 - d.dardos.indexOf(dardo) * 8, '¡PIC!', { tam: 16, color: '#cfe8ff', vida: 25 });
          p.poseForzada = poseDe(p, 'golpeado', { lean: -16 + azar(-6, 6) });
        }
      }
      // 3) La barra: se agacha, la levanta del piso, se la pone sobre la cabeza y se la revolea.
      //    En los dibujos del piso y de arriba la barra ya está dibujada; cuando la suelta
      //    (fatality_barra_lanzada, manos vacías) la barra que vuela la dibuja el juego.
      const barraPropia = Sprites.tiene(Ignasape19, 'fatality_barra_arriba');
      const conDibujoPiso = Sprites.tiene(Ignasape19, 'fatality_barra_piso');
      if (f === 175) {
        g.spriteForzado = conDibujoPiso ? 'fatality_barra_piso' : 'agachado_1';
        // (sin el dibujo del piso, la barra en el piso la dibuja el juego)
        d.barra = { x: g.x + g.mira * 10, y: CONFIG.SUELO - 5, rot: 0, enLaMano: false, enElDibujo: conDibujoPiso };
        Efectos.polvo(d.barra.x, CONFIG.SUELO, 5);
      }
      if (f === 200) {
        g.spriteForzado = barraPropia ? 'fatality_barra_arriba' : 'emote2_2';
        d.barra.enLaMano = true;
        d.barra.enElDibujo = true;   // el press militar y el dibujo de arriba ya traen la barra
        Efectos.texto(g.x, g.y - 140, 'UUUH...', { tam: 18, vida: 40, color: '#ffb3a7' });
      }
      if (f === 235) {
        g.spriteForzado = Sprites.tiene(Ignasape19, 'fatality_barra_lanzada') ? 'fatality_barra_lanzada' : 'especial1_1';
        Object.assign(d.barra, { enLaMano: false, enElDibujo: false, volando: true, x: g.x + g.mira * 28, y: g.y - 72, vx: g.mira * 7, vy: -2.5 });
        Sonido.reproducir('aire');
      }
      const b = d.barra;
      if (b && b.volando) {
        b.x += b.vx; b.y += b.vy; b.vy += 0.16; b.rot += 0.3 * Math.sign(b.vx);
        if (!b.pego && Math.abs(b.x - p.x) < 18) {
          b.pego = true;
          b.vx = -b.vx * 0.3; b.vy = -3;                       // rebota en el rival
          Sonido.reproducir('golpeFuerte');
          Efectos.sacudir(8, 14);
          Efectos.chispas(p.x, p.y - 70, '#ffffff', 18);
          Efectos.texto(p.x, p.y - 110, '¡TOMÁ!', { tam: 26, color: '#ffe066', vida: 40 });
          p.poseForzada = poseDe(p, 'golpeado', { lean: -26 });
        }
        if (b.y >= CONFIG.SUELO - 5) { d.barra = null; Sonido.reproducir('caida'); Efectos.polvo(b.x, CONFIG.SUELO, 8); }
      }
      // 4) Toma carrera y ¡SÚPER CHOQUE!
      if (f === 280) { g.spriteForzado = 'fatality_choque'; Sonido.reproducir('tacle'); }
      if (f >= 280 && !d.choco) {
        g.x += g.mira * 8;
        if (f % 3 === 0) Efectos.polvo(g.x - g.mira * 14, CONFIG.SUELO, 2);
        if (Math.abs(p.x - g.x) < distanciaCuerpos(g, p) + 4) {
          d.choco = f;
          d.dardos = [];
          Sonido.reproducir('golpeFuerte');
          Efectos.sacudir(14, 28);
          Efectos.chispas(p.x, p.y - 60, '#ffcc33', 40);
          Efectos.texto(CONFIG.ANCHO / 2, 80, '¡SÚPER CHOQUE!', { fijo: true, tam: 60, color: '#ffe066', vida: 120, sube: 0 });
          d.vx = g.mira * 13; d.vy = -7;
        }
      }
      if (!d.choco) return f > 430;   // (por las dudas, si nunca llega)
      const t = f - d.choco;
      if (t === 12) g.spriteForzado = 'fatality_bue';
      // el rival sale volando y se pierde de vista
      if (!p.oculto) {
        p.x += d.vx; p.y += d.vy; d.vy += 0.12;
        p.poseForzada = poseDe(p, 'volando', { rot: t * 24 });
        if (p.x > CONFIG.ANCHO + 60 || p.x < -60 || p.y < -60) {
          p.oculto = true;
          Efectos.particula({ x: limitar(p.x, 20, 460), y: limitar(p.y - 40, 30, 200), vida: 60, color: '#fff', tam: 7, forma: 'estrella' });
        }
      }
      return t >= 110;
    },
  },

  // Dibujos extra: las insulinas volando (y clavadas) en la reventada
  dibujarExtra(ctx, l) {
    const d = l.datosAnimacion;
    if (l.estado !== 'cinematica' || !d) return;
    const conDibujo = Sprites.tiene(Ignasape19, 'fatality_jeringa');
    for (const dardo of d.dardos || []) {
      const s = Math.sign(dardo.vx) || 1;
      // la insulina dibujada por Gemini (recortada con herramientas/recortar-insulina-igna.py)
      if (conDibujo && Sprites.dibujarImagen(ctx, { x: dardo.x, y: dardo.y, mira: s, pj: Ignasape19 }, 'fatality_jeringa')) continue;
      ctx.save();
      ctx.translate(dardo.x, dardo.y);
      ctx.scale(s, 1);
      ctx.fillStyle = '#16181c'; ctx.fillRect(-10.5, -2, 15, 4);       // contorno
      ctx.fillStyle = '#e9eef5'; ctx.fillRect(-10, -1.4, 10, 2.8);      // cuerpo de la lapicera
      ctx.fillStyle = '#3f8de0'; ctx.fillRect(-10, -1.4, 3, 2.8);       // botón azul
      ctx.fillStyle = '#ff9c3a'; ctx.fillRect(-1, -1.4, 2.6, 2.8);      // ventanita naranja
      ctx.fillStyle = '#cfd6df'; ctx.fillRect(1.6, -0.4, 4, 0.8);       // aguja
      ctx.restore();
    }
    // la barra del press militar (en el piso, sobre la cabeza o volando)
    const b = d.barra;
    if (b && !b.enElDibujo) {   // (si el dibujo de Igna ya la trae, no la dibujamos dos veces)
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot || 0);
      ctx.fillStyle = '#111'; ctx.fillRect(-29, -1.6, 58, 3.2);
      ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-28.5, -0.8, 57, 1.6);
      for (const lado of [-1, 1]) {
        ctx.fillStyle = '#111'; ctx.fillRect(lado * 22 - 3.5, -9, 7, 18);
        ctx.fillStyle = '#2f3237'; ctx.fillRect(lado * 22 - 2.7, -8.2, 5.4, 16.4);
        ctx.fillStyle = '#4d5259'; ctx.fillRect(lado * 22 - 2.7, -8.2, 5.4, 3);
      }
      ctx.restore();
    }
  },
};

PERSONAJES.push(Ignasape19);
