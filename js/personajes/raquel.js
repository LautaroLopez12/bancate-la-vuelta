// ============================================================
//  RAQUEL  -  la mamá de Lautaro
// ============================================================
//
//  Atlética y marcada, con su vestido rojo largo con tajo y tacos negros.
//  Pelea karate / kung fu: golpes con la mano abierta como una cuchilla ("¡sa!")
//  y patadas a la cabeza (puede meter DOS seguidas). Es la más rápida del juego.
//
//  Especiales:
//   1) Canto: suelta una onda de sonido que cruza medio escenario. Tiene 3 CARGAS
//      (una por apretada) que se van recargando de a una.
//   2) Familia: un tercio para cada uno. O viene Metralleta a tirar fernet, o viene
//      Quirce a dar un pelotazo de básquet, o silba y entra Rocky (el común) con
//      Shulei y Nala.
//
//  Reventada "HORA DE WINDSURF": mira el celular, Rocky batea al rival al río,
//  y ella le pasa por arriba con la tabla de windsurf. El río es SOLO de ella
//  (escenario CostaneraAgua, en escenarios/costanera-corrientes.js).
//
//  Los dibujos se hicieron con IA (Gemini) a partir de sus fotos.
//  Originales en assets/sprites/raquel/_originales-ia/.

// Sus especiales pegan más fuerte que sus golpes (como si tuviera fuerza 4 en vez de 3,25):
// multiplicamos el daño de los especiales por esta cuenta.
const FUERZA_ESPECIALES_RAQUEL = statAFuerza(4) / statAFuerza(3.25);

const Raquel = {
  // ---------- 1) Datos ----------
  id: 'raquel',
  nombre: 'Raquel',
  apodo: null,
  descripcion: 'La mamá. Karate con la mano abierta, patadas a la cabeza y la familia siempre a mano.',
  tipo: 'humano',
  stats: { vida: 3.5, fuerza: 3.25, velocidad: 4.5 },
  salto: 8.8,
  cuerpo: { ancho: 22, alto: 82, altoAgachado: 54 },   // 1,78 m, como Alca

  // ---------- 2) Apariencia (por si falta algún dibujo: el muñeco de código) ----------
  apariencia: {
    escala: 1.12,
    piel: '#d9a37e',
    pelo: '#4a2c1c',
    peloEstilo: 'ondulado',
    remera: '#c4161c',            // el vestido rojo
    mangas: '#d9a37e',            // sin mangas: se ven los brazos
    mangaLarga: false,
    pantalon: '#c4161c',          // la pollera larga del vestido
    zapatillas: '#141414',        // tacos negros
    suela: '#141414',
    detalleZapatillas: '#2a2a2a',
    musculos: true,
    complexion: { hombros: 7.6, pecho: 7.4, cintura: 5.6, cadera: 6.8, brazo: 2.9, antebrazo: 2.5, muslo: 4.4, canilla: 3.2, musculo: 0.8 },
  },
  aparienciaAlternativa: { remera: '#1f3f8f', pantalon: '#1f3f8f' },

  // ---------- 2b) Dibujos ----------
  sprites: {
    carpeta: 'assets/sprites/raquel/',
    ancla: { x: 160, y: 232 },
    // los de la tabla de windsurf son más grandes (480x400, con los pies en 240,392)
    anclas: { fatality_windsurf: { x: 240, y: 392 }, fatality_sonrisa: { x: 240, y: 392 } },
    pixelesPorUnidad: 2,
    // agachado: el dibujo salió con la cabeza más grande que parado; lo achicamos para que mida igual
    escalas: { agachado_1: 0.9 },
    animaciones: {
      guardia:        { cuadros: 2, fps: 2 },
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 6 },
      agachado:       { cuadros: 1 },
      salto:          { cuadros: 1 },
      bloqueo:        { cuadros: 1 },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      golpe1:         { archivos: ['guardia_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },   // cuchillazo con la mano abierta
      golpe2:         { archivos: ['guardia_1', 'golpe2_1', 'golpe2_1', 'golpe2_1'] },   // el cruce
      golpe3:         { archivos: ['golpe2_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },    // remate: vuelve a cortar con todo
      patada:         { archivos: ['guardia_1', 'patada_1', 'patada_1', 'patada_1'] },   // circular a la cabeza
      patada2:        { archivos: ['patada_1', 'patada_1', 'patada_1', 'guardia_1'] },   // ...y otra más, sin bajar la pierna
      golpeAgachado:  { archivos: ['agachado_1', 'golpeAgachado_1', 'golpeAgachado_1', 'golpeAgachado_1'] },
      patadaAgachada: { archivos: ['agachado_1', 'patadaAgachada_1', 'patadaAgachada_1', 'patadaAgachada_1'] },   // barrida con giro
      golpeAire:      { archivos: ['golpe1_1'] },
      patadaAire:     { archivos: ['patadaAire_1'] },    // en diagonal para abajo, a la cabeza
      golpeado:       { cuadros: 1 },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { archivos: ['golpeado_1'], giro: -40, giroExtra: 0 },
      tumbado:        { cuadros: 1 },
      levantarse:     { archivos: ['agachado_1'] },
    },
    extras: ['emote1_1', 'emote1_2', 'emote2_1', 'especial1_1', 'especial2_hijo', 'especial2_silbido',
             'entrada_1', 'entrada_2', 'victoria_1', 'fatality_celular', 'fatality_windsurf', 'fatality_sonrisa', 'seleccion_1'],

    elegir(l) {
      const f = l.frameEstado;
      // Pantalla de selección (ahí es un Actor, no un luchador): cuando la eligen, posa.
      if (!(l instanceof Luchador)) return l.estado === 'victoria' && Sprites.tiene(Raquel, 'seleccion_1') ? 'seleccion_1' : 'guardia_1';
      if (l.estado === 'especial') {
        if (l.especial.def.tipo === 'canto') return f < l.especial.def.preparacion ? 'guardia_1' : 'especial1_1';
        return l.especial.datos.quien === 'perros' ? 'especial2_silbido' : 'especial2_hijo';
      }
      if (l.estado === 'emote') {
        if (l.emoteIndice === 0) return Math.floor(f / 9) % 2 ? 'emote1_2' : 'emote1_1';   // samba: cambia de pierna
        return 'emote2_1';                                                                  // ejem ejem
      }
      // después de la reventada festeja arriba de la tabla, en el río
      if (l.estado === 'victoria' && l.datosAnimacion.enElAgua) return 'fatality_sonrisa';
      // (en la entrada y la victoria, cuando no hay un dibujo especial, en guardia)
      if (l.estado === 'entrada' || l.estado === 'victoria') return Math.floor(f / 30) % 2 ? 'guardia_2' : 'guardia_1';
      return null;
    },
  },

  // ---------- 3) Golpes (karate / kung fu) ----------
  ataques: {
    golpe1: {  // cuchillazo con la mano abierta: "¡sa!"
      startup: 4, active: 3, recovery: 9, danio: 38, hitstun: 14, blockstun: 8, empuje: 1.4, avance: 1.2,
      hitbox: { x: 10, y: -72, w: 28, h: 14 }, siguiente: 'golpe2',
      pose: { lean: 12, bF1: 90, bF2: 0, bA1: 30, bA2: 120, manoF: 'abierta' },
    },
    golpe2: {  // el cruce con la otra mano
      startup: 5, active: 3, recovery: 10, danio: 44, hitstun: 15, blockstun: 9, empuje: 1.6, avance: 1.5,
      hitbox: { x: 8, y: -76, w: 30, h: 16 }, siguiente: 'golpe3',
      pose: { lean: 18, bA1: 90, bA2: 0, bF1: 30, bF2: 120, manoA: 'abierta' },
    },
    golpe3: {  // remate: corta de arriba para abajo y lo hace volar un poco
      startup: 7, active: 4, recovery: 18, danio: 62, hitstun: 22, blockstun: 11, empuje: 2.4, lanza: 4.2, avance: 2,
      hitbox: { x: 8, y: -84, w: 30, h: 26 },
      pose: { lean: 22, bF1: 120, bF2: 10, bA1: 20, bA2: 100, manoF: 'abierta' },
    },
    patada: {  // circular lateral a la cabeza (si aprieta patada otra vez, mete la segunda)
      startup: 7, active: 4, recovery: 12, danio: 52, hitstun: 17, blockstun: 10, empuje: 1.6, altura: 'alto',
      hitbox: { x: 8, y: -88, w: 40, h: 22 }, siguiente: 'patada2', boton: 'patada',
      pose: { lean: -18, pF1: 120, pF2: -10, pA1: -10, pA2: 0, bA1: -40, bA2: 30, bF1: 40, bF2: 40 },
    },
    patada2: {  // la segunda patada a la cabeza, más fuerte
      startup: 6, active: 4, recovery: 18, danio: 58, hitstun: 20, blockstun: 11, empuje: 2.6, altura: 'alto',
      hitbox: { x: 8, y: -90, w: 42, h: 24 },
      pose: { lean: -22, pF1: 130, pF2: -10, pA1: -10, pA2: 0, bA1: -40, bA2: 30, bF1: 40, bF2: 40 },
    },
    golpeAgachado: {
      startup: 4, active: 3, recovery: 9, danio: 34, hitstun: 13, blockstun: 8, empuje: 1.2, agachado: true,
      hitbox: { x: 12, y: -50, w: 26, h: 14 },
      pose: { bF1: 95, bF2: 0, lean: 24, manoF: 'abierta' },
    },
    patadaAgachada: {  // barrida con giro: lo tumba
      startup: 8, active: 5, recovery: 22, danio: 48, hitstun: 20, blockstun: 12, empuje: 1.5, lanza: 2.6, altura: 'bajo', agachado: true,
      hitbox: { x: 6, y: -16, w: 48, h: 16 },
      pose: { lean: -6, pF1: 92, pF2: 0, pA1: 40, pA2: -130 },
    },
    golpeAire: {
      startup: 5, active: 7, recovery: 8, danio: 44, hitstun: 15, blockstun: 9, empuje: 1.8, altura: 'alto', aire: true,
      hitbox: { x: 8, y: -74, w: 28, h: 20 },
      pose: { bF1: 115, bF2: 0, lean: 10, manoF: 'abierta' },
    },
    patadaAire: {  // la suya: cae en diagonal para abajo, con el taco a la cabeza
      startup: 5, active: 9, recovery: 10, danio: 56, hitstun: 18, blockstun: 10, empuje: 2.4, altura: 'alto', aire: true,
      hitbox: { x: 4, y: -46, w: 36, h: 30 },
      pose: { pF1: 130, pF2: 10, pA1: -30, pA2: -60, lean: -10 },
    },
  },

  // ---------- 3b) Combos propios (cómo funcionan: ver metralleta-lopez.js) ----------
  combos: { conPatada: ['golpe1', 'golpe2'], conEspecial: true },
  // Los que se ven en la lista de combos del menú y de la pausa (pantallas/combos.js)
  listaCombos: [
    { nombre: 'Taconeo', pasos: ['golpe', 'patada', 'patada', 'especial1'] },
    { nombre: 'Clase de kung fu', pasos: ['golpe', 'golpe', 'patada', 'patada', 'especial1'] },
    { nombre: 'Nota alta', pasos: ['golpe', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'Entrada triunfal', pasos: ['salto', 'patada', 'golpe', 'patada', 'patada', 'especial1'] },
    { nombre: 'Todos a la mesa', pasos: ['abajo', 'patada', 'especial2'], nota: 'Según quién venga, el rival puede llegar a cubrirse' },
  ],

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Canto',
      descripcion: 'Canta y sale una onda derecho hasta medio escenario. Tiene 3 cargas.',
      tipo: 'canto',
      cargas: 3,               // una por apretada; se recargan de a una
      enfriamiento: 200,       // lo que tarda en recargarse CADA carga (como un especial 1 normal)
      preparacion: 10, recuperacion: 16,
      textoSuelta: '♪ ¡LAAAAA! ♪',
      alto: 76, adelante: 24,
      onda: { velocidad: 4.6, alcance: 240 },
      golpe: { danio: Math.round(46 * FUERZA_ESPECIALES_RAQUEL), hitstun: 16, blockstun: 10, empuje: 2.2 },
    },
    {
      nombre: 'Familia',
      descripcion: 'Llama a la familia: o viene Metralleta a tirar fernet, o Quirce a dar un pelotazo, o silba y vienen Rocky, Shulei y Nala.',
      tipo: 'familia',
      enfriamiento: 600,       // 10 segundos
      gritoHijo: '¡Ayudame pue, hijo!',
      gritoQuirce: '¡Quirce, vení, hijo!',
      // Metralleta: llega en 26 frames y revolea 3 botellas
      metralleta: {
        llega: 26,
        botellas: [{ frame: 4, vx: 6.5, alto: 74 }, { frame: 12, vx: 6.5, alto: 62 }, { frame: 20, vx: 6.5, alto: 74 }],
        golpe: { danio: Math.round(40 * FUERZA_ESPECIALES_RAQUEL), hitstun: 16, blockstun: 10, empuje: 2 },
      },
      // Quirce: llega picando la pelota de básquet, la pica un poquito más y mete un pelotazo que voltea
      quirce: {
        llega: 26, pica: 18,
        pelota: { vx: 7.5, alto: 68, gravedad: 0.03 },
        golpe: { danio: Math.round(80 * FUERZA_ESPECIALES_RAQUEL), hitstun: 20, blockstun: 12, empuje: 3, lanza: 3.4 },
      },
      // los perros: Rocky (el común, chiquito, corriendo en 2 cuadros) adelante y atrás Shulei y Nala (dibujos de Rocky)
      perros: [
        { nombre: 'Rocky', apariencia: { sprite: 'chico_corre_1', sprites: ['chico_corre_1', 'chico_corre_2'], altoDibujo: 42, dibujosDe: 'rocky', velocidad: 5.4,
                                         color: '#1d1b1b', pecho: '#f2f2f2', largo: 54, grosor: 32, alto: 22, escala: 0.62, orejas: 'rosa', nariz: '#000' } },
        { nombre: 'Shulei', apariencia: null },   // (se completan abajo con los de PERROS_ESTAMPIDA)
        { nombre: 'Nala', apariencia: null },
      ],
      golpePerros: { danio: Math.round(28 * FUERZA_ESPECIALES_RAQUEL), hitstun: 14, empuje: 2.5, imbloqueable: true },
      duracionPerros: 50,
    },
  ],

  // ---------- 5) Emotes, entrada, victoria, reventada ----------
  emotes: [
    {
      nombre: 'Samba',   // baila samba de carnaval: después corre el doble de rápido 7 segundos
      duracion: 100,
      alEmpezar(l) { Efectos.texto(l.x, l.y - 110, '♪ ¡Samba! ♪', { tam: 20, vida: 60, color: '#ffe066' }); },
      cadaFrame(l, f) {
        if (f % 10 === 0) Efectos.confeti(l.x, l.y - 100, ['#ffe066', '#3ecf6b', '#ff4fa3', '#4fc3ff'], 3);
        if (f === 90) {
          l.darBoostVelocidad(2, 7 * 60);
          Efectos.texto(l.x, l.y - 118, '¡DOBLE VELOCIDAD!', { tam: 20, color: '#ffe9a8', vida: 60 });
        }
      },
    },
    {
      nombre: 'Ejem ejem',   // calienta la voz con el micrófono
      duracion: 90,
      cadaFrame(l, f) {
        if (f === 10) Efectos.globo(l.x, l.y - 104, 'Ejem, ejem...', 60);
        if (f === 60) Efectos.texto(l.x + l.mira * 20, l.y - 96, '♪ mi mi mi ♪', { tam: 14, vida: 30, color: '#ffd6f2' });
      },
    },
  ],

  // ENTRADA: llega montada en Rocky (transformado, en 4 patas) desde el costado de
  // la pantalla, le da un beso en la cabeza, se baja y se pone en guardia.
  // Rocky se achica y se va corriendo por donde vino.
  entrada: {
    duracion: 160,
    LLEGA: 70,       // frames que tarda en llegar
    alEmpezar(l, mundo) {
      const d = l.datosAnimacion;
      d.mundo = mundo;
      d.xFinal = l.x;
      d.xInicio = l.x - l.mira * 240;   // viene de atrás de ella, de afuera de la pantalla
      l.x = d.xInicio;
      l.spriteForzado = 'entrada_1';
    },
    cadaFrame(l, f) {
      const d = l.datosAnimacion;
      const LLEGA = Raquel.entrada.LLEGA;
      if (f < LLEGA) {
        // suave(): arranca rápido y frena despacito al llegar (ver utilidades)
        l.x = mezclar(d.xInicio, d.xFinal, 1 - Math.pow(1 - f / LLEGA, 2));
        l.y = CONFIG.SUELO - Math.abs(Math.sin(f * 0.45)) * 2;     // el galope de Rocky
        if (f % 4 === 0) Efectos.polvo(l.x - l.mira * 24, CONFIG.SUELO, 2);
        l.spriteForzado = 'entrada_1';
      } else if (f < 112) {
        l.x = d.xFinal;
        l.y = CONFIG.SUELO;
        l.spriteForzado = 'entrada_2';                                // beso en la cabeza
        if (f === 82) Efectos.texto(l.x + l.mira * 26, l.y - 72, '*muac*', { tam: 14, vida: 40, color: '#ffb3c8' });
        if (f === 84) Efectos.corazones(l.x + l.mira * 26, l.y - 62, 4);
      } else if (f === 112) {
        // se baja: Rocky se destransforma y se va corriendo
        l.spriteForzado = null;
        Sonido.reproducir('transformar');
        Efectos.chispas(l.x, l.y - 30, '#ffe066', 14);
        Efectos.polvo(l.x, CONFIG.SUELO, 8);
        const rocky = new Actor('rocky', l.x - l.mira * 10, -l.mira);
        rocky.spriteForzado = 'chico_caminar_1';
        const lado = -l.mira;
        rocky.actualizar = function () {
          this.frameEstado++;
          this.x += lado * 4.5;
          this.y = CONFIG.SUELO - (Math.sin(this.frameEstado * 0.7) > 0 ? 1 : 0);
          if (this.x < -60 || this.x > CONFIG.ANCHO + 60) this.vivo = false;
        };
        d.mundo.entidades.push(rocky);
      } else {
        if (f === 128) Efectos.texto(l.x, l.y - 104, '¡Sa!', { tam: 22, vida: 40, color: '#ffe066' });
      }
    },
    // si la saltean con START (o termina), queda donde tenía que llegar
    alTerminar(l) {
      const d = l.datosAnimacion;
      if (d.xFinal !== undefined) l.x = d.xFinal;
      l.y = CONFIG.SUELO;
    },
  },

  // VICTORIA (sin reventada): cae un trono del cielo y se sienta como una reina.
  // Rocky (el común) se pone al lado y Metralleta, re contento, le trae la corona
  // caminando desde el costado más cercano al trono.
  // (Si ganó con la reventada, se queda festejando arriba de la tabla, en el río.)
  victoria: {
    duracion: 320,
    alEmpezar(l, mundo) {
      const d = l.datosAnimacion;
      d.mundo = mundo;
      if (mundo.fatalityHecha) { d.enElAgua = true; return; }
      // el trono cae justo atrás de ella (se dibuja como un Actor: atrás de los luchadores)
      d.tronoX = limitar(l.x, 60, CONFIG.ANCHO - 60);
      d.trono = new Actor('raquel', d.tronoX, l.mira);
      d.trono.y = -120;
      d.trono.vy = 0;
      d.trono.dibujar = (ctx) => dibujarTrono(ctx, d.trono.x, d.trono.y);
      mundo.entidades.push(d.trono);
    },
    cadaFrame(l, f) {
      const d = l.datosAnimacion;
      if (d.enElAgua) {
        if (f % 20 === 0) Efectos.chispas(l.x + azar(-30, 30), l.y - azar(40, 120), '#fff6a0', 2);
        return;
      }
      const mundo = d.mundo;
      // 1) Cae el trono
      if (d.trono && !d.aterrizo) {
        d.trono.vy += 0.35;
        d.trono.y = Math.min(CONFIG.SUELO, d.trono.y + d.trono.vy);
        if (d.trono.y >= CONFIG.SUELO) {
          d.aterrizo = f;
          Sonido.reproducir('caida');
          Efectos.sacudir(6, 14);
          Efectos.polvo(d.tronoX, CONFIG.SUELO, 14);
        }
      }
      if (!d.aterrizo) return;
      const t = f - d.aterrizo;
      // 2) Se sienta (el dibujo de ella sentada ya trae el trono)
      if (t === 12) {
        d.trono.vivo = false;
        l.mira = 1;
        l.x = d.tronoX - 7;                 // el trono del dibujo está corrido 7 a la derecha de sus pies
        l.spriteForzado = 'victoria_1';
        Efectos.chispas(d.tronoX, CONFIG.SUELO - 60, '#ffe066', 16);
        // del lado más cercano al trono viene Metralleta; del otro, Rocky
        d.lado = d.tronoX < CONFIG.ANCHO / 2 ? -1 : 1;
        const borde = (lado) => (lado === 1 ? Camara.x + Camara.ancho() + 30 : Camara.x - 30);
        d.metra = new Actor('metralleta', borde(d.lado), -d.lado);
        d.metra.estado = 'caminar';
        d.metraX = d.tronoX + d.lado * 38;
        d.rocky = new Actor('rocky', borde(-d.lado), d.lado);
        d.rocky.spriteForzado = 'chico_caminar_1';
        d.rockyX = d.tronoX - d.lado * 44;
        mundo.entidades.push(d.metra, d.rocky);
        d.corona = { x: 0, y: 0, enLaMano: true };
      }
      if (t < 12) return;
      // 3) Rocky llega corriendo y se queda moviendo la cola
      const r = d.rocky;
      if (Math.abs(r.x - d.rockyX) > 3) {
        r.x += Math.sign(d.rockyX - r.x) * 4.5;
        r.y = CONFIG.SUELO - (Math.sin(t * 0.7) > 0 ? 1 : 0);
      } else {
        r.x = d.rockyX; r.y = CONFIG.SUELO;
        r.mira = -d.lado;                     // mira para el trono...
        r.mira = d.lado;
        r.spriteForzado = Math.floor(t / 6) % 2 ? 'chico_feliz_2' : 'chico_feliz_1';
        if (t % 30 === 0) Efectos.corazones(r.x, r.y - 40, 1);
      }
      // 4) Metralleta llega caminando con la corona en las dos manos
      const m = d.metra;
      const conDibujoCorona = Sprites.tiene(MetralletaLopez, 'corona_caminando_1');
      const c = d.corona;
      if (!d.llego) {
        m.x += Math.sign(d.metraX - m.x) * Math.min(2.6, Math.abs(d.metraX - m.x));
        m.mira = -d.lado;
        m.frameEstado++;
        if (conDibujoCorona) {
          m.spriteForzado = 'corona_caminando_1';
          m.y = CONFIG.SUELO - (Math.floor(t / 8) % 2);   // el paso
        }
        // donde tiene la corona en el dibujo (o en las manos del muñeco)
        c.x = m.x + m.mira * (conDibujoCorona ? 12.5 : 12);
        c.y = m.y - 58;
        c.escala = conDibujoCorona ? 1.4 : 0.85;
        c.enElDibujo = conDibujoCorona;         // el dibujo ya la trae en las manos
        if (Math.abs(m.x - d.metraX) < 1) {
          d.llego = t;
          m.estado = 'quieto';
          m.y = CONFIG.SUELO;
          Efectos.globo(m.x, m.y - 100, '¡Para la reina de la casa!', 90);
        }
        return;
      }
      // 5) Se la pone: la corona sube desde sus manos y baja en la cabeza de Raquel
      const k = t - d.llego;
      const cabeza = { x: l.x + 2.5, y: l.y - 67 };   // arriba de la cabeza, en el dibujo sentada
      if (k >= 20 && k <= 44) {
        if (k === 20) {
          c.enElDibujo = false;
          c.desde = { x: c.x, y: c.y, escala: c.escala };
          m.spriteForzado = Sprites.tiene(MetralletaLopez, 'guardia_1') ? 'guardia_1' : null;
        }
        const p = suave((k - 20) / 24);
        c.escala = mezclar(c.desde.escala, 0.85, p);     // en el dibujo de Metralleta la corona se ve más grande
        c.x = mezclar(c.desde.x, cabeza.x, p);
        c.y = mezclar(c.desde.y, cabeza.y, p) - Math.sin(p * Math.PI) * 18;   // en arco
      }
      if (k === 44) {
        c.puesta = true;
        Sonido.reproducir('festejo');
        Efectos.chispas(cabeza.x, cabeza.y, '#ffe066', 20);
        Efectos.confeti(cabeza.x, cabeza.y - 20, ['#ffe066', '#ff4fa3', '#ffffff', '#c4161c'], 30);
        Efectos.texto(l.x, l.y - 120, '¡LA REINA!', { tam: 30, color: '#ffe066', vida: 90 });
        // Metralleta festeja con los brazos abiertos
        m.poseForzada = null;
        if (Sprites.tiene(MetralletaLopez, 'emote2_1')) m.spriteForzado = 'emote2_1';
      }
      if (c.puesta) { c.x = cabeza.x; c.y = cabeza.y; }
    },
  },

  // REVENTADA "¡HORA DE WINDSURF!"
  fatality: {
    nombre: '¡HORA DE WINDSURF!',
    duracion: 640,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      const SUELO = CONFIG.SUELO;
      // 1) Mira el celular (el Samsung rojo)
      if (f === 0) g.spriteForzado = 'fatality_celular';
      if (f < 25 && Math.abs(g.x - p.x) < 80) g.x = limitar(g.x - g.mira * 2, 20, CONFIG.ANCHO - 20);   // un pasito atrás
      if (f === 72) Efectos.globo(g.x, g.y - 106, '¡Hora de windsurf!', 70);

      // 2) Llega Rocky (transformado) corriendo desde atrás de ella y batea al rival con el hueso
      if (f === 100) {
        d.rocky = new Actor('rocky', g.mira === 1 ? Camara.x - 40 : Camara.x + Camara.ancho() + 40, g.mira);
        d.rocky.estado = 'caminar';
        d.rockyX = p.x - g.mira * 46;
        mundo.entidades.push(d.rocky);
        Sonido.reproducir('ladrido');
      }
      const r = d.rocky;
      if (r && !d.cargo) {
        r.x += Math.sign(d.rockyX - r.x) * Math.min(5.5, Math.abs(d.rockyX - r.x));
        r.frameEstado += 2;
        if (Math.abs(r.x - d.rockyX) < 1) { d.cargo = f; r.estado = 'quieto'; r.spriteForzado = 'batazo_cargando_1'; }
      }
      // el batazo completo, igual que en la reventada de Rocky: carga, el hueso barre y sigue de largo
      if (d.cargo && f === d.cargo + 17) r.spriteForzado = 'batazo_terminado_1';   // un poquito antes, así pega justo
      if (d.bateo && f === d.bateo + 5) { r.spriteForzado = 'bateo_1'; r.giroSprite = 8; }
      if (d.bateo && f === d.bateo + 11) { r.spriteForzado = 'batazo_final_1'; r.giroSprite = 0; }
      if (d.cargo && f === d.cargo + 22) {
        d.bateo = f;
        Sonido.reproducir('golpeFuerte');
        Efectos.sacudir(9, 24);
        Efectos.chispas(p.x, p.y - 60, '#fff', 30);
        Efectos.texto(CONFIG.ANCHO / 2, 80, '¡AL RÍO!', { fijo: true, tam: 60, color: '#4fc3ff', vida: 90, sube: 0 });
        d.vx = g.mira * 8; d.vy = -7;
        g.spriteForzado = 'guardia_1';
      }
      // el rival sale volando de la pantalla
      if (d.bateo && !d.cambio) {
        p.x += d.vx; p.y += d.vy; d.vy += 0.12;
        p.poseForzada = poseDe(p, 'volando', { rot: (f - d.bateo) * 18 });
        // 3) Fundido a negro y... ¡al río!
        if (f === d.bateo + 40) {
          d.fundido = new Objeto(0, 0, (ctx, o) => {
            const a = o.frame < 20 ? o.frame / 20 : Math.max(0, 1 - (o.frame - 26) / 20);
            ctx.fillStyle = `rgba(0,0,0,${a})`;
            ctx.fillRect(-100, -100, CONFIG.ANCHO + 200, CONFIG.ALTO + 200);
          }, 48);
          mundo.entidades.push(d.fundido);
        }
        if (f === d.bateo + 62) {
          d.cambio = f;
          d.escenarioAntes = mundo.escenario;
          mundo.escenario = CostaneraAgua;
          mundo.escenarioAntesDelAgua = d.escenarioAntes;    // por si hay que volver (ver pelea.js)
          CostaneraAgua.limpiarEstela();
          if (r) r.vivo = false;
          // el rival cae del cielo en el medio del río
          p.x = CONFIG.ANCHO / 2; p.y = -40; d.vy = 2;
          // Raquel arranca afuera de la pantalla, del lado de donde vino
          g.x = CONFIG.ANCHO / 2 - g.mira * 290;
          g.y = SUELO;
          g.spriteForzado = 'fatality_windsurf';
          g.alFrente = true;          // la tabla pasa POR ENCIMA del rival
        }
      }
      if (!d.cambio) return false;
      const t = f - d.cambio;

      // 4) Cae al agua: ¡SPLASH! y queda flotando del hombro para arriba
      const FLOTA = SUELO + 56;     // así se ve de los hombros para arriba
      if (!d.cayo) {
        d.vy += 0.3;
        p.y += d.vy;
        p.poseForzada = poseDe(p, 'volando', { rot: t * 12 });
        if (p.y >= FLOTA) {
          d.cayo = t;
          p.y = FLOTA;
          p.recorteAgua = SUELO - 2;
          Sonido.reproducir('caida');
          Efectos.sacudir(5, 12);
          Efectos.texto(p.x, SUELO - 50, '¡SPLASH!', { tam: 28, color: '#bfe9ff', vida: 50 });
          for (let i = 0; i < 30; i++) {
            Efectos.particula({ x: p.x + azar(-14, 14), y: SUELO - 2, vx: azar(-2.2, 2.2), vy: -azar(2, 5.5), gravedad: 0.25,
                                vida: azar(20, 40), color: i % 3 ? '#e8fbff' : '#7fc8ef', tam: azar(2, 4) });
          }
        }
        return false;
      }
      // flotando: sube y baja con el agua (si todavía no se hundió)
      if (!d.paso) {
        p.y = FLOTA + Math.sin(t * 0.12) * 1.5;
        p.poseForzada = poseDe(p, 'mareado');
        if (t % 10 === 0) Efectos.particula({ x: p.x + azar(-16, 16), y: SUELO - 2, vx: 0, vy: -0.3, vida: 20, color: '#e8fbff', tam: 2 });
      }

      // 5) Viene Raquel en la tabla de windsurf y le pasa por arriba
      if (t >= d.cayo + 30 && !d.volvio) {
        const yendo = !d.giro;
        const destino = yendo ? p.x + g.mira * 140 : CONFIG.ANCHO / 2;
        const falta = Math.abs(destino - g.x);
        const vel = yendo ? 3.6 : Math.max(0.6, Math.min(3.2, falta * 0.08));    // a la vuelta frena despacito
        g.x += Math.sign(destino - g.x) * Math.min(vel, falta);
        g.y = SUELO - (Math.sin(t * 0.2) > 0.6 ? 1 : 0);                        // las olitas
        CostaneraAgua.dejarEstela(g.x - g.mira * 50, SUELO - 1, mundo.tiempo);
        if (t % 5 === 0) Efectos.particula({ x: g.x - g.mira * 54, y: SUELO - 2, vx: -g.mira * 1.2, vy: -azar(0.5, 1.5), gravedad: 0.1, vida: 18, color: '#e8fbff', tam: 2 });
        // le pasa por arriba
        if (!d.paso && Math.abs(g.x - p.x) < 10) {
          d.paso = t;
          Sonido.reproducir('golpeFuerte');
          Efectos.sacudir(6, 14);
          Efectos.texto(p.x, SUELO - 60, '¡GLUB!', { tam: 26, color: '#bfe9ff', vida: 50 });
        }
        // llegó al final de la ida: pega la vuelta
        if (yendo && falta < 1) {
          d.giro = t;
          g.mira = -g.mira;
          Efectos.chispas(g.x, SUELO - 4, '#e8fbff', 12);
        }
        if (!yendo && falta < 0.5) {
          d.volvio = t;
          g.spriteForzado = 'fatality_sonrisa';     // se saca los anteojos y sonríe a la pantalla
          Efectos.chispas(g.x, g.y - 70, '#fff6a0', 14);
          Efectos.texto(g.x, g.y - 160, '¡Qué lindo día!', { tam: 18, color: '#ffe066', vida: 70 });
        }
      }
      // 6) El rival se hunde y desaparece (burbujitas)
      if (d.paso && !p.oculto) {
        p.y += 0.7;
        if ((t - d.paso) % 4 === 0) Efectos.particula({ x: p.x + azar(-8, 8), y: SUELO - 2, vx: 0, vy: -0.6, vida: 16, color: '#e8fbff', tam: azar(1.5, 3) });
        if (p.y > SUELO + 150) { p.oculto = true; p.recorteAgua = null; }
      }
      return d.volvio && t >= d.volvio + 70;
    },
  },

  // Dibujos extra: la corona (en la victoria)
  dibujarExtra(ctx, l) {
    const d = l.datosAnimacion;
    if (l.estado !== 'victoria' || !d || !d.corona) return;
    if (d.corona.enElDibujo) return;       // la trae Metralleta en su dibujo
    dibujarCorona(ctx, d.corona.x, d.corona.y, d.corona.escala);
  },
};

// Shulei y Nala son los mismos de la Estampida de Rocky (ver rocky.js), con sus dibujos
for (const perro of Raquel.especiales[1].perros) {
  if (perro.apariencia) continue;
  const deRocky = PERROS_ESTAMPIDA.find((p) => p.nombre === perro.nombre);
  perro.apariencia = Object.assign({}, deRocky.apariencia, { dibujosDe: 'rocky' });
}

// La pose de Metralleta trayendo la corona es de él, pero solo la usa la victoria de Raquel
MetralletaLopez.sprites.extras.push('corona_caminando_1');

// ------------------------------------------------------------
//  La corona y el trono (dibujados con código)
// ------------------------------------------------------------

// Corona dorada chiquita. (x, y) = la base de la corona.
// (escala: la corona del tamaño de la cabeza de Raquel en la pelea)
function dibujarCorona(ctx, x, y, escala = 0.85) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.lineTo(-7.5, -7); ctx.lineTo(-4, -3.5); ctx.lineTo(0, -9);
  ctx.lineTo(4, -3.5); ctx.lineTo(7.5, -7); ctx.lineTo(7, 0); ctx.closePath();
  ctx.fillStyle = '#f2c12e'; ctx.fill();
  ctx.lineWidth = 0.9; ctx.strokeStyle = '#5a3b08'; ctx.stroke();
  ctx.fillStyle = '#ffe98a'; ctx.fillRect(-6.5, -2, 13, 1);        // brillo
  ctx.fillStyle = '#c4161c'; circulo(ctx, 0, -2.6, 1.2, '#c4161c');  // rubí
  circulo(ctx, -4.4, -2, 0.8, '#2f7fd6'); circulo(ctx, 4.4, -2, 0.8, '#2f7fd6');
  circulo(ctx, 0, -9, 0.9, '#fff3b0'); circulo(ctx, -7.5, -7, 0.8, '#fff3b0'); circulo(ctx, 7.5, -7, 0.8, '#fff3b0');
  ctx.restore();
}

// Trono dorado con almohadón rojo, como el del dibujo de Raquel sentada.
// (x, y) = el medio de las patas, en el piso. Con la escala mide unas 48 x 86 unidades,
// como el del dibujo (que está a la misma escala que Raquel peleando).
function dibujarTrono(ctx, x, y, escala = 1.27) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);
  const oro = '#c9922c', oroClaro = '#f0c45a', oscuro = '#4a2a08', rojo = '#8f1420';
  ctx.lineWidth = 1.2; ctx.strokeStyle = oscuro;
  const caja = (cx, cy, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(cx, cy, w, h); ctx.strokeRect(cx, cy, w, h); };
  // respaldo
  caja(-15, -62, 30, 36, oro);
  caja(-11, -58, 22, 30, rojo);
  // remate de arriba (la "coronita" del respaldo)
  ctx.beginPath(); ctx.moveTo(-15, -62); ctx.quadraticCurveTo(0, -76, 15, -62); ctx.closePath();
  ctx.fillStyle = oroClaro; ctx.fill(); ctx.stroke();
  // columnitas a los costados con bolitas
  caja(-19, -66, 4, 50, oro); caja(15, -66, 4, 50, oro);
  circulo(ctx, -17, -68, 2.4, oroClaro); circulo(ctx, 17, -68, 2.4, oroClaro);
  // asiento y almohadón
  caja(-19, -28, 38, 8, oro);
  caja(-16, -31, 32, 4, rojo);
  // apoyabrazos
  caja(-22, -40, 6, 4, oroClaro); caja(16, -40, 6, 4, oroClaro);
  // patas
  caja(-17, -20, 5, 20, oro); caja(12, -20, 5, 20, oro);
  caja(-12, -12, 24, 3, oro);
  ctx.restore();
}

PERSONAJES.push(Raquel);
