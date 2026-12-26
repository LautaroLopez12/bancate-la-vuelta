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
//  en TODOS sus movimientos el resto de la pelea (aunque cambie el round): el emote ya solo cura 10% y pega un 20% menos.
//
//  Reventada "EL GIGANTE": con anteojos de sol, fuma; del humo sale un porro gigante
//  con ojos rojos que hace fuerza para consumirse. Charlie y el porro soplan JUNTOS una
//  nube de humo que viaja hasta el rival y se queda encima tapándolo; la cámara enfoca a
//  Charlie y al porro, los dos de brazos cruzados tirando facha.
//
//  Los dibujos se hicieron con IA (Gemini) a partir de sus fotos.
//  Originales en assets/sprites/charlie/_originales-ia/.

// ---------- La marca del derrape de la moto (entrada) ----------
// Una raya negra en el piso, de donde arrancó la rueda de atrás hasta donde está ahora.
// Al final, cuando derrapa, la raya se hace más gruesa. Dura unos segundos y se borra.
// Es un Actor para que se dibuje atrás de los luchadores (como el piso).
class MarcaDerrape extends Actor {
  constructor(x) {
    super('charlie', x, 1);
    this.puntos = [{ x, grueso: 1 }];
    this.oculto = false;
  }
  hasta(x, derrapando) {
    const ultimo = this.puntos[this.puntos.length - 1];
    if (Math.abs(x - ultimo.x) >= 2) this.puntos.push({ x, grueso: derrapando ? 4 : 2 });
  }
  actualizar() {
    this.frameEstado++;
    if (this.frameEstado > 280) this.alfa = Math.max(0, 1 - (this.frameEstado - 280) / 60);
    if (this.frameEstado > 340) this.vivo = false;
  }
  dibujar(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.9 * this.alfa;
    ctx.fillStyle = '#050406';
    // de a "píxeles gordos" de 2 unidades, así se ve pixelado como el resto
    for (let i = 1; i < this.puntos.length; i++) {
      const a = this.puntos[i - 1], b = this.puntos[i];
      const x0 = Math.round(Math.min(a.x, b.x) / 2) * 2, x1 = Math.round(Math.max(a.x, b.x) / 2) * 2;
      const g = Math.round(b.grueso);
      ctx.fillRect(x0, CONFIG.SUELO - g, Math.max(2, x1 - x0), g + 1);
    }
    ctx.restore();
  }
}

// ---------- La nube de humo de la reventada ----------
// Es el dibujo de humo de Gemini (humo_nube.png). Para que parezca que se mueve "por
// píxeles", se dibuja en tiritas horizontales y cada tirita se corre un poquito para
// los costados con una onda (como el humo cuando hierve). El chorro que sale de las bocas
// son bocanadas del mismo humo, chiquitas al salir, que se agrandan y viajan hasta meterse
// en la nube: así es UN solo humo, sin cortes.
const IMG_HUMO = 'assets/sprites/charlie/humo_nube.png';
// dónde está la brasa en cada dibujo del porro gigante: [adelante, altura] (en unidades, desde sus pies)
const BRASA_PORRO = { porro_1: [1, 76], porro_2: [6, 60], porro_sopla: [-8, 76], porro_brazos: [5, 76] };

class NubeHumo {
  constructor(x, y, mira, altoFinal) {
    this.x = x; this.y = y;
    this.mira = mira;
    this.altoFinal = altoFinal;   // lo que tiene que medir para tapar al rival entero
    this.distancia = 0;           // se calcula en el primer frame (lo que tiene que viajar)
    this.altoInicial = Math.min(altoFinal, 60);   // arranca del tamaño de la nube del dibujo
    this.alto = this.altoInicial;
    this.frame = 0;
    this.vivo = true;
    this.rastro = [];             // las bocanadas del chorro: { x, y, vx, vy, alto, crece, edad, vida }
    this.adelante = null;         // algo que se dibuja ENCIMA del humo (el porro, que está adelante de Charlie)
  }

  // avance = 0 en la boca, 1 cuando llegó al rival
  crecer(avance) {
    this.alto = this.altoInicial + (this.altoFinal - this.altoInicial) * avance;
  }

  // Una bocanada que sale de una boca en (x, y) y viaja derecho hasta la nube.
  // Sale chiquita y llega casi del tamaño de la nube, así el chorro se va abriendo.
  soplarDesde(x, y, velocidad) {
    const dx = this.x - x, dy = this.y - y;
    const vida = Math.max(6, Math.abs(dx) / velocidad);
    const inicial = azar(7, 10), final = this.alto * azar(0.55, 0.75);
    this.rastro.push({ x, y: y + azar(-1.5, 1.5), vx: dx / vida, vy: dy / vida + azar(-0.05, 0.05),
                       alto: inicial, crece: (final - inicial) / vida, edad: 0, vida: vida + 8,
                       vuelta: Math.random() < 0.5 ? -1 : 1 });
  }

  actualizar() {
    this.frame++;
    for (const r of this.rastro) { r.edad++; r.x += r.vx; r.y += r.vy; r.alto += r.crece; }
    this.rastro = this.rastro.filter((r) => r.edad < r.vida);
  }

  hitbox() { return null; }

  dibujar(ctx) {
    const img = Sprites.imagenes.get(IMG_HUMO);
    if (!img || !img.complete || !img.naturalWidth) return;
    for (const r of this.rastro) {
      const alfa = 0.95 * Math.min(1, (r.vida - r.edad) / 8) * Math.min(1, r.edad / 2 + 0.4);
      dibujarNubeEnTiras(ctx, img, r.x, r.y, r.alto, this.mira * r.vuelta, this.frame + r.edad * 7, alfa);
    }
    // la nube de adelante "respira" un poquito
    const respira = 1 + Math.sin(this.frame * 0.08) * 0.03;
    dibujarNubeEnTiras(ctx, img, this.x, this.y, this.alto * respira, this.mira, this.frame, 1);
    // el porro va adelante del humo: el chorro de Charlie pasa por atrás de él
    if (this.adelante) {
      this.adelante.oculto = false;
      this.adelante.dibujar(ctx);
      this.adelante.oculto = true;   // así no se dibuja dos veces (los Actores se dibujan antes)
    }
  }
}

// Los dibujos que tienen su versión "re fumado" (los ojos los hace herramientas/ojos-fumado.py)
const CHARLIE_FUMADO = [
  'guardia_1', 'guardia_2', 'caminar_1', 'agachado_1', 'salto_1', 'bloqueo_1',
  'golpe1_1', 'golpe2_1', 'golpeAgachado_1', 'patada_1', 'patadaAgachada_1', 'patadaAire_1',
  'golpeado_1', 'tumbado_1', 'emote1_1', 'emote2_1', 'emote2_2', 'emote2_3',
  'especial1_A', 'especial1_B', 'especial2_vuela', 'especial2_aterriza', 'fatality_brazos',
];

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
    anclas: Object.fromEntries(['entrada_1', 'moto_1', 'porro_1', 'porro_2', 'porro_sopla', 'porro_brazos', 'fatality_sopla'].map((n) => [n, { x: 240, y: 392 }])),
    pixelesPorUnidad: 2,
    // agachado: el dibujo salió con la cabeza más grande que parado; lo achicamos para que mida igual
    escalas: { agachado_1: 0.8 },
    animaciones: {
      guardia:        { cuadros: 2, fps: 2 },
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 5 },
      agachado:       { cuadros: 1 },
      salto:          { cuadros: 1 },
      bloqueo:        { cuadros: 1 },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      golpe1:         { archivos: ['guardia_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },   // piña recta de novato, pero segura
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
    extras: ['entrada_1', 'entrada_2', 'moto_1', 'emote1_1', 'emote2_1', 'emote2_2', 'emote2_3', 'especial1_A', 'especial1_B',
             'especial2_vuela', 'especial2_aterriza', 'leroy_corre_1', 'leroy_corre_2', 'fatality_fuma', 'fatality_sopla',
             'fatality_brazos', 'porro_1', 'porro_2', 'porro_sopla', 'seleccion_1',
             'humo_nube', 'porro_brazos',
             ...CHARLIE_FUMADO.map((n) => n + '_fumado')],

    // EASTER EGG: si está re fumado, arriba de cada dibujo se pinta su "_fumado.png": una imagen
    // transparente que solo tiene los ojos rojos y achinados. El cuerpo es siempre el mismo dibujo.
    encima(l, archivo) {
      if (!l.fumado || !CHARLIE_FUMADO.includes(archivo)) return null;
      // el dibujo de brazos cruzados tiene anteojos de sol: en la reventada se los deja puestos
      if (archivo === 'fatality_brazos' && l.conAnteojos) return null;
      return archivo + '_fumado';
    },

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
      if (l.estado === 'emote') {
        if (l.emoteIndice === 0) return 'emote1_1';
        // tijera: la gira en el dedo, la tira para arriba (truco 1) y hace el truco 2
        const f = l.frameEstado;
        return f < 40 ? 'emote2_1' : f < 75 ? 'emote2_2' : 'emote2_3';
      }
      if (l.estado === 'victoria') return 'fatality_brazos';
      return null;
    },
  },

  // ---------- 3) Golpes (novato que nunca peleó) ----------
  ataques: {
    golpe1: {  // piña recta: sin técnica, pero firme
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

  // ---------- 3b) Combos propios (cómo funcionan: ver metralleta-lopez.js) ----------
  combos: { conPatada: ['golpe1', 'golpe2'], conEspecial: true },
  // Los que se ven en la lista de combos del menú y de la pausa (pantallas/combos.js)
  listaCombos: [
    { nombre: 'Corte y barba', pasos: ['golpe', 'patada', 'especial1'] },
    { nombre: 'Al ras', pasos: ['golpe', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'Servicio completo', pasos: ['salto', 'patada', 'golpe', 'golpe', 'especial1'] },
    { nombre: 'Paseo de Leroy', pasos: ['especial2', 'acercarse', 'golpe', 'golpe', 'especial1'] },
  ],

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
      perro: { sprite: 'leroy_corre_1', sprites: ['leroy_corre_1', 'leroy_corre_2'], altoDibujo: 42, color: '#d9a85b', pecho: '#d9a85b', largo: 60, grosor: 30, alto: 26, escala: 0.8, orejas: 'caidas', nariz: '#2a1a12' },
      golpe: { danio: 58, hitstun: 20, empuje: 3, lanza: 4.6, imbloqueable: true, aturdeAlLevantarse: 30 },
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
          Efectos.particula({ x: l.x + l.mira * 12, y: l.y - 82, vx: azar(-0.2, 0.2) + l.mira * 0.1, vy: -azar(0.35, 0.6),
                              vida: 60, color: '#d9d4cc', tam: azar(7, 10), forma: 'humo', giro: azar(-0.02, 0.02) });
        }
        if (f !== 100) return;
        // Para que no se pueda abusar, cura una vez cada 12 segundos (como la birra de Metralleta).
        l.porrosFumados = (l.porrosFumados || 0) + 1;
        if (l.porrosFumados > 3 && !l.fumado) {
          // EASTER EGG: el cuarto ya es demasiado
          l.fumado = true;   // no se borra al cambiar de round (reiniciar() no lo toca): dura toda la pelea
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
      duracion: 115,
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
        // la rueda de atrás va dejando la marca negra del derrape en el piso
        if (!d.marca) { d.marca = new MarcaDerrape(l.x - l.mira * 48); d.mundo.entidades.push(d.marca); }
        d.marca.hasta(l.x - l.mira * 48, f > LLEGA - 20);
        // al derrapar salta un poquito de goma/tierra (cuadraditos, nada de nubes)
        if (f > LLEGA - 20 && f % 2 === 0) {
          Efectos.particula({ x: l.x - l.mira * 48 + azar(-3, 3), y: CONFIG.SUELO - 1, vx: -l.mira * azar(0.4, 1.4), vy: -azar(0.3, 1.2),
                              gravedad: 0.08, vida: azar(14, 24), color: azar(0, 1) < 0.5 ? '#3a3036' : '#6b5f63', tam: 2 });
        }
        if (f > LLEGA - 20) l.giroSprite = -6 * Math.sin(((f - (LLEGA - 20)) / 20) * Math.PI);   // el derrape
      } else if (f === LLEGA) {
        l.x = d.xFinal;
        l.giroSprite = 0;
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
      if (f === 0) { g.spriteForzado = 'fatality_fuma'; g.conAnteojos = true; }
      if (f > 60 && f < 170 && f % 5 === 0) {
        // sale de la punta del porro que tiene en la mano
        Efectos.particula({ x: g.x + g.mira * 12 + azar(-1, 1), y: g.y - 66, vx: azar(-0.25, 0.25), vy: -azar(0.4, 0.7),
                            vida: 60, color: '#d9d4cc', tam: azar(6, 9), forma: 'humo', giro: azar(-0.02, 0.02) });
      }
      // 2) Del humo sale el porro gigante (atrás de Charlie), que hace fuerza para consumirse
      if (f === 120) {
        // el porro sale al lado de Charlie, un poquito adelante, como un amigo (dibujado atrás de él)
        d.porro = { x: limitar(g.x + g.mira * 40, 24, CONFIG.ANCHO - 24) };
        // es un Actor con su dibujo: así queda atrás de los luchadores
        d.objPorro = new Actor('charlie', d.porro.x, g.mira);
        d.objPorro.spriteForzado = 'porro_1';
        mundo.entidades.push(d.objPorro);
        Sonido.reproducir('transformar');
        Efectos.polvo(d.porro.x, CONFIG.SUELO, 12);
        for (let i = 0; i < 24; i++) {
          Efectos.particula({ x: d.porro.x + azar(-26, 26), y: CONFIG.SUELO - azar(0, 90), vx: azar(-0.8, 0.8), vy: -azar(0.2, 1),
                              vida: azar(30, 50), color: '#e3ded6', tam: azar(10, 16), forma: 'humo', giro: azar(-0.02, 0.02) });
        }
      }
      if (d.porro) {
        // hace fuerza: tiembla
        d.objPorro.x = d.porro.x + (f > 150 && f < 240 ? azar(-1, 1) : 0);
        if (f === 160) Efectos.texto(d.porro.x, CONFIG.SUELO - 110, '¡NGGGHHH!', { tam: 18, color: '#ff8a5a', vida: 50 });
        if (f === 200) { d.objPorro.spriteForzado = 'porro_2'; Efectos.chispas(d.porro.x, CONFIG.SUELO - 90, '#ff8a1e', 12); }
        // el humito que sale de la brasa (cada dibujo del porro tiene la punta en otro lugar)
        if (f % 5 === 0) {
          const [bx, by] = BRASA_PORRO[d.objPorro.spriteForzado] || [0, 76];
          Efectos.particula({ x: d.porro.x + g.mira * bx + azar(-3, 3), y: CONFIG.SUELO - by, vx: azar(-0.25, 0.25), vy: -azar(0.4, 0.8),
                              vida: 55, color: '#d9d4cc', tam: azar(8, 12), forma: 'humo', giro: azar(-0.02, 0.02) });
        }
      }
      // 3) Charlie y el porro soplan JUNTOS: sale UNA sola nube de humo (el dibujo de Gemini)
      //    que viaja hasta el rival y se queda encima tapándolo, moviéndose.
      if (f === 250) {
        g.spriteForzado = 'fatality_sopla';
        d.objPorro.spriteForzado = 'porro_sopla';
        Efectos.texto(g.x + g.mira * 20, CONFIG.SUELO - 130, '¡FUUUUH!', { tam: 20, color: '#f2efe9', vida: 50 });
        Sonido.reproducir('aire');
        // la nube arranca justo donde terminan los dos chorros (tapa la punta de los dos) y crece hasta tapar al rival
        const altoRival = (p.pj.cuerpo ? p.pj.cuerpo.alto : 80) + 42;
        d.nube = new NubeHumo(d.porro.x + g.mira * 52, CONFIG.SUELO - 52, g.mira, altoRival);
        d.nube.distancia = Math.abs(p.x - d.nube.x);
        d.nube.adelante = d.objPorro;
        d.objPorro.oculto = true;
        mundo.entidades.push(d.nube);
      }
      if (d.nube && !d.tapo) {
        const n = d.nube;
        const dx = p.x - n.x;
        // va hacia el rival (y baja hasta quedar centrada en su cuerpo)
        n.x += Math.sign(dx) * Math.min(Math.abs(dx), 2.8);
        n.y += ((p.y - n.altoFinal * 0.42) - n.y) * 0.04;
        n.crecer(1 - Math.min(1, Math.abs(dx) / Math.max(1, n.distancia)));
        if (Math.abs(dx) < 3) { d.tapo = f; n.crecer(1); Efectos.texto(p.x, p.y - 120, '*cof cof*', { tam: 16, color: '#f2efe9', vida: 50 }); }
      }
      // los dos chorros: bocanadas que salen de la boca de Charlie y de la del porro y se meten en la nube
      // (siguen soplando un ratito más después de taparlo)
      if (d.nube && (!d.tapo || f < d.tapo + 55)) {
        d.nube.soplarDesde(g.x + g.mira * 7, CONFIG.SUELO - 62, 3.4);
        d.nube.soplarDesde(d.porro.x + g.mira * 3, CONFIG.SUELO - 44, 3.4);
      }
      if (d.tapo) {
        const n = d.nube;
        n.y += ((p.y - n.altoFinal * 0.42) - n.y) * 0.08;
        // atrás de la nube el rival se queda mareado y se va borrando sin que se vea
        p.poseForzada = poseDe(p, 'mareado');
        if (f >= d.tapo + 30) p.alfa = Math.max(0, 1 - (f - d.tapo - 30) / 30);
        // ya tapado del todo: la cámara se olvida de él y enfoca a Charlie y al porro
        if (f === d.tapo + 60) { p.oculto = true; p.alfa = 1; }
      }
      // 4) Los dos de brazos cruzados tirando facha
      if (d.tapo && f === d.tapo + 70) {
        g.spriteForzado = 'fatality_brazos';
        d.objPorro.spriteForzado = Sprites.tiene(g.pj, 'porro_brazos') ? 'porro_brazos' : 'porro_2';
        Efectos.texto(CONFIG.ANCHO / 2, 80, '¡SE HIZO HUMO!', { fijo: true, tam: 50, color: '#cfe8c0', vida: 110, sube: 0 });
      }
      const fin = d.tapo && f >= d.tapo + 200;
      if (fin) { if (d.objPorro) d.objPorro.vivo = false; if (d.nube) { d.nube.vivo = false; d.nube.adelante = null; } }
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
