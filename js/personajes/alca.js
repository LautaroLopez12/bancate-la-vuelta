// ============================================================
//  ALCA  -  el que se cree boxeador
// ============================================================
//
//  Pega fuerte, es rápido... pero tiene la técnica de alguien que vio
//  dos videos de boxeo y ya se cree campeón. Y se cansa enseguida (poca vida).
//
//  Sus poses de golpe están hechas "mal a propósito": se tira para adelante,
//  cierra los ojos, revolea el otro brazo, termina desbalanceado.

const Alca = {
  // ---------- 1) Datos ----------
  id: 'alca',
  nombre: 'Alca',
  apodo: null,   // por ahora sin apodo en la pantalla de selección
  descripcion: 'Boxeador autodidacta con una técnica malísima, pero cuando la embocás duele. Se cansa rápido.',
  tipo: 'humano',
  stats: { vida: 3, fuerza: 4, velocidad: 4 },
  salto: 8.0,
  cuerpo: { ancho: 26, alto: 82, altoAgachado: 55 },

  // ---------- 2) Apariencia (buzo negro con mangas celestes, guantes negros) ----------
  apariencia: {
    escala: 1.15,
    piel: '#ddb08a',              // más clarito que Metralleta
    pelo: '#1d1714',
    peloEstilo: 'ondulado',       // pelo con volumen y flequillo
    remera: '#1c1c21',            // buzo de entrenamiento negro...
    mangas: '#86c9ec',            // ...con mangas celestes
    punos: '#1c1c21',
    mangaLarga: true,
    pantalon: '#18181c',
    rayaPantalon: '#86c9ec',      // rayita celeste al costado del pantalón
    zapatillas: '#24242a',
    suela: '#e4e4e4',
    detalleZapatillas: '#86c9ec',
    guantes: '#141417',           // guantes de box negros
    // Un poco gordito: cintura ancha y pancita
    complexion: { hombros: 7.8, pecho: 7.4, cintura: 7.4, cadera: 7.4, panza: 3.4, brazo: 3.2, antebrazo: 2.8, muslo: 5.1, canilla: 3.6, musculo: 0.3 },
    // Detalle del buzo: letras blancas en el pecho (diseño propio)
    dibujarPecho(ctx, hombro) {
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(hombro.x - 1, hombro.y + 5, 9, 2.2);
      ctx.fillRect(hombro.x + 0.5, hombro.y + 8.4, 7, 1);
      ctx.fillStyle = '#86c9ec';
      ctx.fillRect(hombro.x + 2, hombro.y + 10.2, 4, 0.8);
    },
  },
  aparienciaAlternativa: { remera: '#7a1d1d', mangas: '#f0c040', punos: '#7a1d1d', guantes: '#7a1d1d', rayaPantalon: '#f0c040', detalleZapatillas: '#f0c040' },

  // ---------- 2b) Dibujos hechos con IA (Gemini, a partir de sus fotos) ----------
  // Igual que Metralleta: 320 x 240, mirando a la derecha, pies en el ancla.
  // Los originales están en assets/sprites/alca/_originales-ia/ y los procesa
  // herramientas/preparar-sprites-ia.py.
  sprites: {
    carpeta: 'assets/sprites/alca/',
    ancla: { x: 160, y: 232 },
    // las tres enamoradas juntas no entran en el cuadro normal: van en uno más grande (480x400)
    anclas: { enamoradas_1: { x: 240, y: 392 }, enamoradas_2: { x: 240, y: 392 },
              // la botella de caña suelta (la recortó herramientas/separar-botella-alca.py):
              // su "ancla" es el centro de la botella, así gira sobre sí misma
              fatality_botella: { x: 14, y: 14 } },
    pixelesPorUnidad: 2,
    animaciones: {
      guardia:        { cuadros: 2, fps: 2 },
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 5 },
      agachado:       { cuadros: 1 },
      salto:          { cuadros: 1 },
      bloqueo:        { cuadros: 1 },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      golpe1:         { archivos: ['guardia_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },
      golpe2:         { archivos: ['guardia_1', 'golpe2_1', 'golpe2_1', 'golpe2_1'] },
      golpe3:         { archivos: ['guardia_1', 'golpe3_1', 'golpe3_1', 'golpe3_1'] },
      patada:         { archivos: ['guardia_1', 'patada_1', 'patada_1', 'patada_1'] },
      eructo:         { archivos: ['eructo_aire', 'eructo_1', 'eructo_1', 'eructo_1'] },   // junta aire y lo suelta
      golpeAgachado:  { archivos: ['agachado_1', 'golpeAgachado_1', 'golpeAgachado_1', 'golpeAgachado_1'] },
      golpeAire:      { archivos: ['golpe1_1'] },
      patadaAire:     { archivos: ['patada_1'] },
      patadaAgachada: { archivos: ['agachado_1', 'patadaAgachada_1', 'patadaAgachada_1', 'patadaAgachada_1'] },
      golpeado:       { cuadros: 1 },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { archivos: ['golpeado_1'], giro: -40, giroExtra: 0 },
      tumbado:        { cuadros: 1 },
      levantarse:     { archivos: ['agachado_1'] },
    },
    // Dibujos que se usan "a mano": especiales, emotes, entrada, victoria y la reventada
    extras: ['especial1_1', 'especial1_prepara', 'especial2_1', 'especial2_2', 'entrada_1', 'entrada_2', 'entrada_3', 'victoria_1',
             'peina_1', 'arrodillado_1',                              // la remontada (y las poses con cara seria)
             ...['guardia_1', 'guardia_2', 'caminar_1', 'agachado_1', 'salto_1', 'bloqueo_1', 'golpe1_1', 'golpe2_1', 'golpe3_1',
                 'patada_1', 'golpeAgachado_1', 'patadaAgachada_1', 'especial1_prepara', 'especial1_1', 'eructo_1'].map((n) => n + '_serio'),
             'emote1_1', 'ocupado_1', 'sin_aire_1',                   // la puerta del baño y cuando se queda sin aire
             'meme_grito', 'meme_viejo',                              // emote "Meme" (uno de los dos, 50% y 50%)
             'huye_1', 'huye_2', 'vuelve_1', 'enamoradas_1', 'enamoradas_2',   // especial "Las Enamoradas"
             'fatality_cana', 'fatality_tira', 'fatality_tira_vacia', 'fatality_botella', 'fatality_machete', 'fatality_corte1', 'fatality_corte2',
             'fatality_pina', 'fatality_ahi_tenes'],
    // Elige el dibujo en los momentos que no son un golpe común
    elegir(l) {
      const f = l.frameEstado;
      if (l.estado === 'especial') {
        const def = l.especial.def;
        if (def.tipo === 'embestida') {   // palomita: se prepara (agachado, o directo si viene saltando) y se tira de boca
          const prep = l.especial.datos.desdeAire ? 4 : def.preparacion;
          const preparando = Sprites.tiene(Alca, 'especial1_prepara') ? 'especial1_prepara' : 'agachado_1';   // cara de loco, lengua afuera
          return f < prep ? (l.especial.datos.desdeAire ? 'salto_1' : preparando) : 'especial1_1';
        }
        const d = l.especial.datos;
        if (def.tipo === 'enamoradas') {   // se escapa asustado (corriendo, 2 cuadros) y vuelve aliviado
          if (d.fase === 'vuelve') return Sprites.tiene(Alca, 'vuelve_1') ? 'vuelve_1' : 'caminar_1';
          if (!Sprites.tiene(Alca, 'huye_1')) return 'caminar_1';
          return Math.floor(f / 5) % 2 ? 'huye_2' : 'huye_1';
        }
        if (!d.victima) return 'golpe1_1';                                // estira el brazo para agarrarlo
        if (d.ultimaPinia === 4) return 'especial2_2';                    // el cross final
        const recien = (f - (d.inicio || 0) - (d.frameUltimaPinia || 0)) < 6;
        if (!recien) return 'guardia_1';
        return (d.ultimaPinia || 0) % 2 === 0 ? 'especial2_1' : 'golpe3_1';   // ganchos alternados
      }
      if (l.estado === 'emote') {
        if (l.emoteIndice === 0) {   // meme: se transforma en una de las dos imágenes (la que salió al empezar)
          const meme = l.datosAnimacion.meme;
          return Sprites.tiene(Alca, meme) ? meme : 'emote1_1';
        }
        return f < 95 && Sprites.tiene(Alca, 'ocupado_1') ? 'ocupado_1' : 'vuelve_1';   // la puerta del baño, y sale aliviado
      }
      if (l.estado === 'entrada') {
        // se rasca la cabeza: el cuerpo quieto y las manos van cambiando (se despeina todo)
        const cuadros = Sprites.tiene(Alca, 'entrada_3') ? ['entrada_1', 'entrada_2', 'entrada_3', 'entrada_2'] : ['entrada_1'];
        return cuadros[Math.floor(f / 5) % cuadros.length];
      }
      if (l.estado === 'victoria' && !l.spriteForzado) return f < 40 ? 'guardia_1' : 'victoria_1';
      return null;
    },
  },

  // ---------- 3) Golpes (malísimos, pero pegan) ----------
  ataques: {
    golpe1: {  // jab con el codo abierto y los ojos cerrados
      startup: 6, active: 3, recovery: 12, danio: 45, hitstun: 15, blockstun: 9, empuje: 1.5, avance: 1.5,
      hitbox: { x: 12, y: -76, w: 26, h: 16 }, siguiente: 'golpe2',
      pose: { lean: 26, cab: 12, bF1: 70, bF2: 40, bA1: -50, bA2: 20, pA1: -30, pA2: 0, cara: 'aguante' },
    },
    golpe2: {  // "volea" de abajo, revoleando todo
      startup: 9, active: 4, recovery: 14, danio: 60, hitstun: 18, blockstun: 10, empuje: 2, avance: 2,
      hitbox: { x: 10, y: -80, w: 30, h: 22 }, siguiente: 'golpe3',
      pose: { lean: 32, cab: 16, bA1: 120, bA2: -20, bF1: -50, bF2: 40, pA1: -35, pA2: 0, pF1: 25, cara: 'grito' },
    },
    golpe3: {  // molinete final: si pega lo levanta, si no, queda re vendido
      startup: 12, active: 5, recovery: 26, danio: 85, hitstun: 24, blockstun: 12, empuje: 3, lanza: 4.5, avance: 2.5,
      hitbox: { x: 6, y: -92, w: 32, h: 40 },
      pose: { lean: 36, cab: 20, bF1: 200, bF2: -20, bA1: 150, bA2: 0, pA1: -40, pA2: 5, pF1: 30, pF2: -5, cara: 'grito' },
    },
    patada: {  // patada frontal tirándose para atrás, casi se cae
      startup: 8, active: 4, recovery: 18, danio: 60, hitstun: 18, blockstun: 10, empuje: 2.4,
      hitbox: { x: 10, y: -50, w: 36, h: 18 }, siguiente: 'eructo', boton: 'patada',
      pose: { lean: -26, cab: -10, pF1: 88, pF2: -5, pA1: -8, pA2: 0, bA1: -70, bA2: 20, bF1: 120, bF2: 20, cara: 'aguante' },
    },
    // El eructo: si aprieta PATADA otra vez, se lo suelta en la cara y lo deja mareado medio segundo
    eructo: {
      startup: 12, active: 6, recovery: 14, danio: 60, aturde: 30, blockstun: 12, empuje: 1.5, avance: 1,
      hitbox: { x: 6, y: -92, w: 50, h: 40 },
      distanciaAyuda: 40,       // cuando viene como compañero, cae a esta distancia del rival
      cadaFrame(l, f) {
        const boca = { x: l.x + l.mira * 20, y: l.y - 71 };
        if (f === 12) {
          Sonido.reproducir('golpeFuerte');
          Efectos.sacudir(6, 14);
          Efectos.texto(boca.x + l.mira * 26, l.y - 104, '¡BUUUAAARRP!', { tam: 28, color: '#d6e86a', vida: 45 });
        }
        if (f >= 12 && f < 20) {   // la baranda: sale de la boca y se va abriendo
          Efectos.particula({ x: boca.x + l.mira * 8, y: boca.y + azar(-3, 3), vx: l.mira * azar(2, 4.2), vy: azar(-0.7, 0.5), vida: 28, tam: azar(6, 11),
                              forma: 'humo', angulo: azar(0, 6), giro: 0.03 });
        }
      },
      pose: { lean: 30, cab: 20, bA1: -50, bA2: 20, bF1: 20, bF2: 90, pA1: -30, pA2: 0, pF1: 25, cara: 'grito' },
    },
    golpeAgachado: {
      startup: 5, active: 3, recovery: 11, danio: 40, hitstun: 14, blockstun: 8, empuje: 1.4, agachado: true,
      hitbox: { x: 12, y: -50, w: 26, h: 14 },
      pose: { bF1: 85, bF2: 20, lean: 32, cara: 'aguante' },
    },
    patadaAgachada: {  // pisotón torpe (bajo)
      startup: 9, active: 4, recovery: 20, danio: 55, hitstun: 18, blockstun: 10, empuje: 1.6, altura: 'bajo', agachado: true,
      hitbox: { x: 10, y: -18, w: 36, h: 18 },
      pose: { pF1: 70, pF2: -40, lean: 10 },
    },
    golpeAire: {
      startup: 6, active: 7, recovery: 9, danio: 55, hitstun: 16, blockstun: 9, empuje: 2, altura: 'alto', aire: true,
      hitbox: { x: 6, y: -78, w: 30, h: 26 },
      pose: { bF1: 140, bF2: -10, bA1: 120, bA2: 0, lean: 16, cara: 'grito' },
    },
    patadaAire: {
      startup: 7, active: 6, recovery: 11, danio: 60, hitstun: 18, blockstun: 10, empuje: 2.4, altura: 'alto', aire: true,
      hitbox: { x: 4, y: -46, w: 32, h: 22 },
      pose: { pF1: 95, pF2: 0, pA1: 60, pA2: -80, lean: -16 },
    },
  },

  // ---------- 3b) Combos propios (cómo funcionan: ver metralleta-lopez.js) ----------
  combos: { conPatada: ['golpe1', 'golpe2'], conEspecial: true },
  // Los que se ven en la lista de combos del menú y de la pausa (pantallas/combos.js)
  listaCombos: [
    { nombre: 'De jeta', pasos: ['golpe', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'Palomita de cancha', pasos: ['salto', 'patada', 'especial1'], nota: 'Todo en el aire' },
    { nombre: 'Pelota dividida', pasos: ['golpe', 'golpe', 'patada', 'especial1'] },
    { nombre: 'Gracias, chicas', pasos: ['especial2', 'especial1'], nota: 'El Especial 1, cuando Alca vuelve' },
    { nombre: 'El eructo', pasos: ['golpe', 'patada', 'patada'] },
  ],

  // Cuando lo llaman como compañero, además de sus dos especiales puede venir a hacer estos golpes
  ayudas: ['eructo'],

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Palomita de Boca',
      descripcion: 'Se tira de cabeza contra el rival. Si falla, queda tirado de jeta un buen rato.',
      tipo: 'embestida',
      enElAire: true,   // también se puede tirar de palomita mientras salta
      preparacion: 12, carrera: 26, velocidad: 6, salto: 3.6,
      recuperacion: 22, recuperacionFalla: 50, textoFalla: '¡mi jeta!',
      hitbox: { x: -4, y: -56, w: 52, h: 34 },
      golpe: { danio: 95, empuje: 5, lanza: 3.5, blockstun: 18 },
      // Se cansa: si hace 3 palomitas en 9 segundos, queda un segundo sin aire (no puede ni cubrirse)
      alTerminar(l, rival) {
        l.palomitas = l.palomitas.filter((t) => l.tiempo - t < 540);   // solo las de los últimos 9 segundos
        l.palomitas.push(l.tiempo);
        if (l.palomitas.length < 3 || rival.vida <= 0) return;
        l.palomitas = [];
        l.cambiarEstado('tambaleo', 60);
        if (Sprites.tiene(Alca, 'sin_aire_1')) l.spriteForzado = 'sin_aire_1';
        Efectos.globo(l.x, l.y - 96, 'Pará... pará que no doy más', 60);
      },
    },
    {
      nombre: 'Las Enamoradas',
      descripcion: 'Sale corriendo asustado y sus tres enamoradas pasan por arriba al rival. Hay que saltar justo para esquivarlas.',
      tipo: 'enamoradas',
      enfriamiento: 660,       // 11 segundos
      grito: '¡NO, OTRA VEZ ELLAS NO!',
      alivio: 'Uff... zafé.',
      huida: { velocidad: 4.2 },                 // corre asustado hasta el borde y se esconde
      vuelta: { velocidad: 1.6, distancia: 60 }, // vuelve caminando aliviado
      salenEn: 22,                               // frame en el que aparecen ellas
      maximo: 360,                               // por las dudas: a los 6 segundos vuelve sí o sí
      // Las tres juntas. La caja que pega es más BAJA que ellas: con un salto en el frame
      // justo se pasan por arriba. Cuentas: el salto dura 39 frames y los pies están arriba
      // de 52 de alto unos 23 frames; en ese tiempo ellas corren 138, y tienen que pasar
      // el bloque (90) + el ancho del rival (~30) = 120. Sobran ~3 frames: hay que saltar justo.
      grupo: {
        sprites: ['enamoradas_1', 'enamoradas_2'], cadaCuadro: 6, velocidad: 6, ancho: 90, alto: 52,
        gritos: [{ frame: 10, texto: '¡ALQUITAAA! ♥' }, { frame: 45, texto: '¡Vení, mi amor!' }, { frame: 80, texto: '¡No te escapés, bebé! ♥' }],
      },
      // lo tiran al piso y, cuando se levanta, queda mareado un poco más de segundo y medio (justo para que Alca vuelva y lo remate)
      golpe: { danio: 110, lanza: 3, empuje: 4, imbloqueable: true, aturdeAlLevantarse: 100 },
    },
  ],

  // ---------- 4b) La remontada (cómo funciona: ver motor/remontada.js) ----------
  remontada: {
    fuerza: 1.4, velocidad: 1.35,          // +40% de fuerza y +35% de velocidad
    fraseEquipo: 'Que petes de mierda',    // cuando queda solo contra un equipo entero
    cadaCuanto: 5 * 60,                    // en 3 contra 3: un ayudante cada 5 segundos
    // la segunda oportunidad en 1 contra 1
    duracion: 10 * 60,                     // la vida se le gasta sola en 10 segundos
    fraseCartel: 'Boe, listo',
    fraseGrieta: ['BIENVENIDO A', 'LA GRIETA DEL REMONTADOR'],
    salidasGrieta: [30, 150, 330],         // en qué frame aparecen El Cuervo, Don Brasa y Lavatrón
  },

  // ---------- 5) Emotes, entrada, victoria, fatality ----------
  emotes: [
    {
      nombre: 'Meme',   // se transforma en una imagen de meme: 50% el grito al libro, 50% el viejo gritando en la cama
      duracion: 120,    // vuelve a la normalidad al terminar, o antes si el rival le pega (cambia de estado)
      alEmpezar(l) {
        l.datosAnimacion.meme = Math.random() < 0.5 ? 'meme_grito' : 'meme_viejo';
        Efectos.polvo(l.x, l.y, 10);   // "puf": aparece la imagen
        const texto = l.datosAnimacion.meme === 'meme_grito' ? 'AAAAAAAAHHH' : 'AAARRGH...';
        Efectos.texto(l.x, l.y - 112, texto, { tam: 20, vida: 70, color: '#ffe066' });
      },
    },
    {
      nombre: '¡Ocupado!',  // se encierra en el baño "a estudiar" y sale con más fuerza
      duracion: 125,
      alEmpezar(l) {
        Efectos.polvo(l.x, l.y, 10);
        Efectos.globo(l.x, l.y - 118, '¡Ocupado!', 42);
      },
      cadaFrame(l, f) {
        if (f === 46) Efectos.globo(l.x, l.y - 118, '¡Estoy estudiando!', 46);
        if (f === 95) Efectos.polvo(l.x, l.y, 10);   // desaparece la puerta
        if (f !== 100) return;
        // +25% de fuerza por 5 segundos, una vez cada 12 (como la birra de Metralleta)
        if (l.esperaBirra > 0) { Efectos.globo(l.x, l.y - 106, 'Uff...', 40); return; }
        l.darBoost(0, 1.25, 5 * 60);
        l.esperaBirra = 12 * 60;
        Efectos.texto(l.x, l.y - 112, '¡RELAJADO! +FUERZA', { tam: 22, color: '#ff8a1e', vida: 60 });
      },
    },
  ],

  entrada: {
    duracion: 110,
    cadaFrame(l, f) {
      if (f === 15) Efectos.texto(l.x, l.y - 104, 'AAAAHHH', { tam: 20, vida: 70, color: '#ffb3b3' });
    },
  },

  victoria: {
    duracion: 170,
    // si ganó con la reventada, festeja transformado (en cuero, con sombrero y machete)
    alEmpezar(l, mundo) { if (mundo.fatalityHecha) l.spriteForzado = 'fatality_ahi_tenes'; },
    cadaFrame(l, f) {
      if (f === 70) { Efectos.globo(l.x, l.y - 106, 'Ahí tenés.', 100); Sonido.reproducir('ahi-tenes'); }
    },
  },

  // REVENTADA: "¿Tenés mandioca, amigo?"
  // Se toma una caña con ruda del pico, tira la botella para atrás y se transforma:
  // queda en cuero, short, alpargatas, sombrero de paja y machete. Hace la pose,
  // le pregunta si tiene mandioca, le mete 5 machetazos y una piña que lo borra del mapa.
  // (Si Alca no tiene dibujos, usa el muñeco con piñas, como antes.)
  fatality: {
    nombre: '¿TENÉS MANDIOCA, AMIGO?',
    duracion: 420,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      const conDibujos = Sprites.tiene(Alca, 'fatality_corte1');
      if (f === 0) {
        g.spriteForzado = conDibujos ? 'fatality_cana' : null;
        if (!conDibujos) g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { bF1: 150, bF2: 60, cab: -20 });
        Efectos.texto(g.x, g.y - 120, '*caña con ruda*', { tam: 16, vida: 60, color: '#d8f5b0' });
      }
      // si quedó pegado al rival, da unos pasitos para atrás (para lucirse con la transformación)
      if (f < 25 && Math.abs(g.x - p.x) < 80) g.x = limitar(g.x - g.mira * 2.5, 20, CONFIG.ANCHO - 20);
      if (f === 30) Efectos.texto(g.x, g.y - 110, 'glu glu glu', { tam: 14, vida: 30 });
      // 1) Tira la botella para atrás
      if (f === 62) {
        // Con dibujos: Alca queda con la mano vacía y la botella de Gemini sale volando
        // desde donde estaba en el dibujo (18 unidades atrás y 71 arriba de los pies).
        const separada = conDibujos && Sprites.tiene(Alca, 'fatality_tira_vacia') && Sprites.tiene(Alca, 'fatality_botella');
        if (conDibujos) g.spriteForzado = separada ? 'fatality_tira_vacia' : 'fatality_tira';
        d.botella = separada
          ? { x: g.x - g.mira * 18, y: g.y - 71, vx: -g.mira * 3.5, vy: -4, rot: 0, dibujo: true, mira: g.mira }
          : { x: g.x - g.mira * 10, y: g.y - 100, vx: -g.mira * 3.5, vy: -4, rot: 0 };
        Sonido.reproducir('aire');
      }
      if (d.botella) {
        const b = d.botella;
        b.x += b.vx; b.y += b.vy; b.vy += 0.25; b.rot += 0.35;
        if (b.y > CONFIG.SUELO - 3) {             // se rompe contra el piso
          Efectos.chispas(b.x, CONFIG.SUELO - 4, '#bfe8c8', 10);
          Sonido.reproducir('caida');
          d.botella = null;
        }
      }
      // 2) Se transforma: humo, flash y queda en cuero con el machete
      if (f === 95) {
        Efectos.sacudir(6, 16);
        Efectos.polvo(g.x, CONFIG.SUELO, 16);
        Efectos.chispas(g.x, g.y - 60, '#ffe066', 26);
        Sonido.reproducir('golpeFuerte');
        if (conDibujos) g.spriteForzado = 'fatality_machete';
      }
      if (f > 95 && f < 115 && f % 2 === 0) {
        Efectos.particula({ x: g.x + azar(-22, 22), y: g.y - azar(0, 90), vx: azar(-0.6, 0.6), vy: -azar(0.4, 1.2),
                            vida: 30, color: '#d9d2c3', tam: azar(4, 7), forma: 'circulo' });
      }
      // 3) La pregunta
      if (f === 120) Efectos.globo(g.x, g.y - 118, '¿Tenés mandioca, amigo?', 80);
      // 4) Se acerca al rival
      if (f === 200) d.objetivo = p.x - g.mira * distanciaCuerpos(g, p);
      if (f >= 200 && !d.llego) {
        g.x += Math.sign(d.objetivo - g.x) * Math.min(5, Math.abs(d.objetivo - g.x));
        if (Math.abs(g.x - d.objetivo) < 1) d.llego = f;
      }
      if (!d.llego) return false;
      // 5) Cinco machetazos, alternando para un lado y para el otro
      const t = f - d.llego;
      if (t < 70 && t % 14 === 0) {
        const corte = t / 14;                      // 0, 1, 2, 3, 4
        if (conDibujos) g.spriteForzado = corte % 2 ? 'fatality_corte2' : 'fatality_corte1';
        else g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, corte % 2
          ? { lean: 28, bF1: 85, bF2: 10, bA1: -40, bA2: 30, cara: 'grito' }
          : { lean: 28, bA1: 90, bA2: 5, bF1: -30, bF2: 50, cara: 'grito' });
        d.corte = { t: f, arriba: corte % 2 === 0 };
        Sonido.reproducir('golpe');
        Efectos.sacudir(3, 6);
        Efectos.chispas(p.x - g.mira * 4, p.y - 60 + azar(-12, 12), '#ffffff', 8);
        Efectos.texto(p.x, p.y - 100 - corte * 6, '¡ZAS!', { tam: 18, color: '#e8f6ff', vida: 20 });
        p.poseForzada = poseDe(p, 'golpeado', { lean: -22 + azar(-8, 8), cab: azar(-25, 10) });
      }
      // 6) La piña final: lo hace desaparecer del mapa
      if (t === 80) {
        if (conDibujos) g.spriteForzado = 'fatality_pina';
        else g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { lean: 34, bA1: 96, bA2: 0, bF1: -40, bF2: 40, cara: 'grito', pA1: -40 });
        Sonido.reproducir('golpeFuerte');
        Efectos.sacudir(12, 26);
        Efectos.chispas(p.x, p.y - 60, '#fff', 40);
        Efectos.texto(CONFIG.ANCHO / 2, 80, '¡BORRADO DEL MAPA!', { fijo: true, tam: 46, color: '#ffe066', vida: 120, sube: 0 });
        d.vx = g.mira * 16; d.vy = -3;
      }
      if (t > 80 && !p.oculto) {
        p.x += d.vx; p.y += d.vy;
        p.poseForzada = poseDe(p, 'volando', { rot: (t - 80) * 30 });
        if (p.x > CONFIG.ANCHO + 60 || p.x < -60) {
          p.oculto = true;
          Efectos.particula({ x: limitar(p.x, 20, 460), y: Math.max(30, p.y - 40), vida: 60, color: '#fff', tam: 7, forma: 'estrella' });
        }
      }
      // 7) "Ahí tenés."
      if (t === 130) {
        g.spriteForzado = conDibujos ? 'fatality_ahi_tenes' : null;
        if (!conDibujos) g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { anteojos: true, lean: -2, bA1: 40, bA2: 100, bF1: 50, bF2: 95, cara: 'serio' });
        Efectos.globo(g.x, g.y - 118, 'Ahí tenés.', 80);
        Sonido.reproducir('ahi-tenes');
      }
      return t >= 220;
    },
  },

  // Dibujos extra: la botella de caña volando y el filo de los machetazos
  dibujarExtra(ctx, l) {
    const d = l.datosAnimacion;
    if (l.estado !== 'cinematica' || !d) return;
    if (d.botella && d.botella.dibujo) {
      // la botella dibujada por Gemini, girando mientras vuela (rot está en radianes)
      const b = d.botella;
      Sprites.dibujarImagen(ctx, { x: b.x, y: b.y, mira: b.mira, pj: Alca }, 'fatality_botella', -b.rot / GRADOS);
    } else if (d.botella) {
      const b = d.botella;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = '#1d1410'; ctx.fillRect(-3.5, -9.5, 7, 17); ctx.fillRect(-2, -14, 4, 6);   // contorno
      ctx.fillStyle = '#8fc79a'; ctx.fillRect(-2.5, -8.5, 5, 15); ctx.fillRect(-1, -13, 2, 5);    // vidrio verde
      ctx.fillStyle = '#f2ead2'; ctx.fillRect(-2.5, -3, 5, 5);                                      // etiqueta
      ctx.restore();
    }
    if (d.corte && l.frameEstado - d.corte.t < 8) {
      // estela del machete sobre el rival
      const k = (l.frameEstado - d.corte.t) / 8;
      const x = l.x + l.mira * 40, y = l.y - 60;
      ctx.save();
      ctx.strokeStyle = `rgba(235,248,255,${0.9 - k})`;
      ctx.lineWidth = 6 * (1 - k) + 1;
      ctx.beginPath();
      if (d.corte.arriba) { ctx.moveTo(x - l.mira * 18, y - 30); ctx.lineTo(x + l.mira * 22, y + 26); }
      else { ctx.moveTo(x - l.mira * 18, y + 26); ctx.lineTo(x + l.mira * 22, y - 30); }
      ctx.stroke();
      ctx.restore();
    }
  },

  // ---------- 6) Poses propias ----------
  poseExtra(l) {
    const f = l.frameEstado;
    const G = POSES_HUMANO.guardia;

    if (l.estado === 'especial') {
      const def = l.especial.def;
      if (def.tipo === 'embestida') {
        if (f < def.preparacion) return Object.assign({}, G, { lean: -10, bA1: -60, bA2: 20, bF1: -50, bF2: 20, pA1: 30, pA2: -60, pF1: 40, pF2: -60, cara: 'grito' });
        if (l.enAire || !l.especial.datos.aterrizo) {
          // volando de cabeza, brazos para adelante
          return { lean: 0, cab: 0, rot: 80, aire: true, bA1: 175, bA2: 0, bF1: 170, bF2: 0, pA1: -10, pA2: -20, pF1: 0, pF2: -10, cara: 'grito' };
        }
        // de jeta en el piso
        return { lean: 0, cab: 20, rot: 88, aire: true, dy: 18, bA1: 175, bA2: 0, bF1: 165, bF2: 0, pA1: -5, pA2: 0, pF1: 5, pF2: 0, cara: 'dolor' };
      }
      if (def.tipo === 'agarre') {
        const d = l.especial.datos;
        if (!d.victima) return Object.assign({}, G, { lean: 20, bF1: 80, bF2: 10, bA1: 70, bA2: 20, manoF: 'abierta', cara: 'grito' });
        // alterna los ganchos; el último es el cross
        const final = d.ultimaPinia === 4;
        if (final) return Object.assign({}, G, { lean: 30, bA1: 96, bA2: 0, bF1: -40, bF2: 40, pA1: -40, cara: 'grito' });
        const derecha = (d.ultimaPinia || 0) % 2 === 0;
        const recien = (f - (d.inicio || 0) - (d.frameUltimaPinia || 0)) < 6;
        if (!recien) return Object.assign({}, G, { lean: 18, cara: 'aguante' });
        return Object.assign({}, G, derecha
          ? { lean: 22, bF1: 80, bF2: 70, bA1: 20, bA2: 120, cara: 'grito' }
          : { lean: 22, bA1: 80, bA2: 70, bF1: 30, bF2: 120, cara: 'grito' });
      }
    }

    if (l.estado === 'emote') {
      if (l.emoteIndice === 0) {
        const brazo = Math.floor(f / 6) % 2;
        return Object.assign({}, G, brazo
          ? { lean: 24, bF1: 80, bF2: 30, bA1: -60, bA2: 20, cara: 'aguante' }
          : { lean: 20, bA1: 85, bA2: 25, bF1: -30, bF2: 50, cara: 'aguante' });
      }
      // ¡Ocupado! (muñeco sin dibujos): sale contento
      return Object.assign({}, G, { lean: -2, bF1: 160, bF2: 60, manoF: 'abierta', cara: 'contento' });
    }

    if (l.estado === 'entrada') {
      // se rasca la cabeza con las dos manos, a punto de perder la cordura
      const s = Math.sin(f * 0.9) * 12;
      return Object.assign({}, G, { lean: -4, cab: Math.sin(f * 0.3) * 8, bA1: 160 + s, bA2: 60, bF1: 165 - s, bF2: 50, manoA: 'abierta', manoF: 'abierta',
                                    cara: Math.floor(f / 15) % 2 ? 'grito' : 'mareado' });
    }

    if (l.estado === 'victoria') {
      if (f < 40) return Object.assign({}, G, { lean: 0, bF1: 150, bF2: 40, manoF: 'anteojos', cara: 'serio' });
      // anteojos puestos y brazos cruzados
      return Object.assign({}, G, { lean: -2, cab: -4, anteojos: true, bA1: 40, bA2: 100, bF1: 50, bF2: 95, pA1: -12, pA2: 0, pF1: 12, pF2: 0, cara: 'serio' });
    }
    return null;
  },
};

PERSONAJES.push(Alca);
