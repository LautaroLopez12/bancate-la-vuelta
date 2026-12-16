// ============================================================
//  sonido.js  -  efectos de sonido
// ============================================================
//
//  Por ahora no hay audios grabados, así que los sonidos se "sintetizan"
//  (se generan con el navegador, estilo consola vieja).
//
//  CÓMO SUMAR TUS AUDIOS (cuando los tengas):
//   1) Guardá el archivo en  assets/sonidos/  (mp3, ogg o wav).
//   2) Agregá una línea en ARCHIVOS_DE_SONIDO, por ejemplo:
//        'y-este': 'assets/sonidos/y-este.mp3',
//   3) Listo: cuando el juego pida Sonido.reproducir('y-este') va a sonar tu audio.
//      Si el archivo no está, suena el efecto sintetizado (o nada).

const ARCHIVOS_DE_SONIDO = {
  // 'y-este':      'assets/sonidos/y-este.mp3',       // entrada de Metralleta López
  // 'dale-boca':   'assets/sonidos/dale-boca.mp3',    // fatality de Metralleta
  // 'ahi-tenes':   'assets/sonidos/ahi-tenes.mp3',    // victoria de Alca
  // 'ladrido':     'assets/sonidos/ladrido.mp3',      // Rocky
};

const Sonido = {
  contexto: null,       // el "motor de audio" del navegador
  audios: {},           // audios grabados que sí se pudieron cargar
  volumen: 0.25,        // volumen de los sonidos sintetizados (lo cambia ponerNivel)
  nivel: 5,             // el volumen de Opciones, de 0 a 10

  // Lo llama el menú de Opciones. 5 = como sonaba siempre; 0 = mudo; 10 = el doble.
  ponerNivel(nivel) {
    this.nivel = nivel;
    this.volumen = 0.05 * nivel;
  },

  // Los navegadores no dejan reproducir sonido hasta que el usuario toca algo.
  despertar() {
    if (this.contexto) {
      if (this.contexto.state === 'suspended') this.contexto.resume();
      return;
    }
    const Clase = window.AudioContext || window.webkitAudioContext;
    if (!Clase) return;
    this.contexto = new Clase();
    // Intentamos cargar los audios grabados (si alguno falla, no pasa nada)
    for (const nombre in ARCHIVOS_DE_SONIDO) {
      const audio = new Audio(ARCHIVOS_DE_SONIDO[nombre]);
      audio.addEventListener('canplaythrough', () => { this.audios[nombre] = audio; });
    }
  },

  reproducir(nombre) {
    if (this.nivel === 0) return;   // mudo
    if (this.audios[nombre]) {
      const copia = this.audios[nombre].cloneNode();
      copia.volume = Math.min(1, 0.18 * this.nivel);
      copia.play().catch(() => {});
      return;
    }
    if (!this.contexto) return;
    const sintetizado = SONIDOS_SINTETIZADOS[nombre];
    if (sintetizado) sintetizado(this);
  },

  // Un "pip" simple: una onda que cambia de tono de 'desde' a 'hasta' en 'duracion' segundos
  tono(desde, hasta, duracion, forma = 'square', volumen = 1) {
    const ctx = this.contexto;
    const osc = ctx.createOscillator();
    const gan = ctx.createGain();
    osc.type = forma;
    osc.frequency.setValueAtTime(desde, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, hasta), ctx.currentTime + duracion);
    gan.gain.setValueAtTime(this.volumen * volumen, ctx.currentTime);
    gan.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duracion);
    osc.connect(gan).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duracion);
  },

  // Ruido (para golpes, vidrio, viento)
  ruido(duracion, volumen = 1, filtroHz = 1200) {
    const ctx = this.contexto;
    const largo = Math.floor(ctx.sampleRate * duracion);
    const buffer = ctx.createBuffer(1, largo, ctx.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo);
    const fuente = ctx.createBufferSource();
    fuente.buffer = buffer;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = filtroHz;
    const gan = ctx.createGain();
    gan.gain.value = this.volumen * volumen;
    fuente.connect(filtro).connect(gan).connect(ctx.destination);
    fuente.start();
  },
};

// Cada sonido es una función chiquita. (s) => ... recibe el objeto Sonido.
const SONIDOS_SINTETIZADOS = {
  golpe:       (s) => { s.ruido(0.08, 1.2, 900); s.tono(180, 60, 0.08); },
  golpeFuerte: (s) => { s.ruido(0.16, 1.6, 700); s.tono(140, 40, 0.18); },
  bloqueo:     (s) => { s.tono(900, 500, 0.06, 'triangle', 0.7); },
  aire:        (s) => { s.ruido(0.07, 0.35, 3000); },
  salto:       (s) => { s.tono(220, 440, 0.09, 'triangle', 0.4); },
  estornudo:   (s) => { s.ruido(0.35, 1.4, 4000); s.tono(500, 120, 0.2, 'sawtooth', 0.4); },
  vidrio:      (s) => { s.ruido(0.18, 0.9, 7000); s.tono(2400, 1800, 0.12, 'triangle', 0.5); },
  ladrido:     (s) => { s.tono(320, 180, 0.09, 'sawtooth', 0.7); setTimeout(() => s.tono(340, 170, 0.09, 'sawtooth', 0.7), 140); },
  chiflido:    (s) => { s.tono(1800, 2600, 0.18, 'sine', 0.6); setTimeout(() => s.tono(2600, 1700, 0.28, 'sine', 0.6), 220); },
  tacle:       (s) => { s.ruido(0.25, 1.5, 500); },
  caida:       (s) => { s.ruido(0.2, 1.3, 300); },
  ko:          (s) => { s.tono(400, 50, 0.9, 'sawtooth', 0.8); },
  anuncio:     (s) => { s.tono(330, 660, 0.25, 'square', 0.6); },
  pelea:       (s) => { s.tono(440, 880, 0.15); setTimeout(() => s.tono(660, 1320, 0.3), 150); },
  mover:       (s) => { s.tono(600, 600, 0.04, 'square', 0.4); },
  elegir:      (s) => { s.tono(500, 1000, 0.12, 'square', 0.6); },
  transformar: (s) => { s.tono(120, 900, 0.6, 'sawtooth', 0.5); },
  cargar:      (s) => { s.tono(200, 700, 0.6, 'triangle', 0.4); },
  rayo:        (s) => { s.ruido(1.2, 1.2, 2500); s.tono(90, 60, 1.2, 'sawtooth', 0.7); },
  fatality:    (s) => { s.tono(110, 55, 1.2, 'sawtooth', 0.9); },
  festejo:     (s) => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => s.tono(f, f, 0.12), i * 110)); },
};
