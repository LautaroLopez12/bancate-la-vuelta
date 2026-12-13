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
      hitbox: { x: 10, y: -50, w: 36, h: 18 },
      pose: { lean: -26, cab: -10, pF1: 88, pF2: -5, pA1: -8, pA2: 0, bA1: -70, bA2: 20, bF1: 120, bF2: 20, cara: 'aguante' },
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

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Palomita de Boca',
      descripcion: 'Se tira de cabeza contra el rival. Si falla, queda tirado de jeta un buen rato.',
      tipo: 'embestida',
      preparacion: 12, carrera: 26, velocidad: 6, salto: 3.6,
      recuperacion: 22, recuperacionFalla: 50, textoFalla: '¡mi jeta!',
      hitbox: { x: -4, y: -56, w: 52, h: 34 },
      golpe: { danio: 95, empuje: 5, lanza: 3.5, blockstun: 18 },
    },
    {
      nombre: 'Ráfaga de Ganchos',
      descripcion: 'Lo agarra, le mete cuatro ganchos y un cross que lo hace volar. No se puede cubrir.',
      tipo: 'agarre',
      preparacion: 6, alcance: 10, recuperacionFalla: 24, distancia: 24, recuperacion: 24,
      textoAgarre: '¡VENÍ ACÁ!',
      hitbox: { x: 8, y: -78, w: 24, h: 56 },
      serie: [
        { frame: 12, danio: 22 },
        { frame: 24, danio: 22 },
        { frame: 36, danio: 22 },
        { frame: 48, danio: 26 },
        { frame: 68, danio: 60, final: true, lanza: 6.5, empuje: 6, texto: '¡AHÍ VA!' },
      ],
    },
  ],

  // ---------- 5) Emotes, entrada, victoria, fatality ----------
  emotes: [
    {
      nombre: 'Sombra',   // boxeo de sombra, malísimo
      duracion: 100,
      alEmpezar(l) { Efectos.texto(l.x, l.y - 104, '¡fiu fiu fiu!', { tam: 16, vida: 60 }); },
    },
    {
      nombre: 'Sin aire',  // se cansa (está fuera de forma)
      duracion: 120,
      cadaFrame(l, f) {
        if (f % 30 === 0) Efectos.texto(l.x, l.y - 80, 'uf... uf...', { tam: 14, vida: 30 });
        if (f % 12 === 0) Efectos.particula({ x: l.x + azar(-6, 8) * l.mira, y: l.y - 78, vx: azar(-0.5, 0.5), vy: -0.5, gravedad: 0.15, vida: 25, color: '#9fd8ff', tam: 2, forma: 'circulo' });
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
    cadaFrame(l, f) {
      if (f === 70) { Efectos.globo(l.x, l.y - 106, 'Ahí tenés.', 100); Sonido.reproducir('ahi-tenes'); }
    },
  },

  // FATALITY (provisoria, inventada: avisale a Lautaro para cambiarla)
  // "Ráfaga eterna": le mete un montón de piñas malas y un cross que lo manda a las estrellas.
  fatality: {
    nombre: 'RÁFAGA ETERNA',
    duracion: 260,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      if (f === 0) {
        Efectos.globo(g.x, g.y - 106, 'Ahora vas a ver...', 50);
        d.objetivo = p.x - g.mira * distanciaCuerpos(g, p);
      }
      // Camina hasta el rival
      if (f > 30 && !d.llego) {
        g.estado = 'caminar';
        g.direccionCaminar = 1;
        g.x += Math.sign(d.objetivo - g.x) * 2.5;
        if (Math.abs(g.x - d.objetivo) < 3) { d.llego = f; g.estado = 'cinematica'; }
      }
      // Ráfaga: 14 piñas, cada vez más rápido
      if (d.llego) {
        const g2 = f - d.llego;
        if (g2 < 100) {
          const brazo = Math.floor(g2 / 7) % 2;
          g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, brazo
            ? { lean: 28, bF1: 85, bF2: 10, bA1: -40, bA2: 30, cara: 'grito' }
            : { lean: 28, bA1: 90, bA2: 5, bF1: -30, bF2: 50, cara: 'grito' });
          if (g2 % 7 === 3) {
            Sonido.reproducir('golpe');
            Efectos.chispas(p.x - g.mira * 4, p.y - 64 + azar(-8, 8), '#fff6a0', 6);
            Efectos.sacudir(2, 4);
            p.poseForzada = poseDe(p, 'golpeado', { lean: -22 + azar(-8, 8), cab: azar(-25, 10) });
          }
        } else if (g2 === 100) {
          // Cross final
          g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { lean: 34, bA1: 96, bA2: 0, bF1: -40, bF2: 40, cara: 'grito', pA1: -40 });
          Sonido.reproducir('golpeFuerte');
          Efectos.sacudir(10, 24);
          Efectos.chispas(p.x, p.y - 60, '#fff', 34);
          Efectos.texto(CONFIG.ANCHO / 2, 80, '¡A LAS ESTRELLAS!', { tam: 52, color: '#9fe6ff', vida: 110, sube: 0 });
          d.vx = g.mira * 5; d.vy = -9;
        } else {
          // El rival sale volando para arriba y se ve una estrellita
          p.x += d.vx; p.y += d.vy; d.vy += 0.05;
          p.poseForzada = poseDe(p, 'volando', { rot: g2 * 16 });
          if (p.y < -40 && !d.estrella) {
            d.estrella = true;
            Efectos.particula({ x: limitar(p.x, 30, 450), y: 20, vida: 70, color: '#fff', tam: 7, forma: 'estrella' });
          }
          if (g2 === 130) {
            g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { anteojos: true, lean: -2, bA1: 40, bA2: 100, bF1: 50, bF2: 95, cara: 'serio' });
            Efectos.globo(g.x, g.y - 106, 'Ahí tenés.', 80);
            Sonido.reproducir('ahi-tenes');
          }
        }
      }
      return d.llego && f >= d.llego + 200;
    },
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
      // manos en las rodillas, agitado
      return Object.assign({}, G, { lean: 48 + Math.sin(f * 0.3) * 3, cab: -30, bA1: 40, bA2: -10, bF1: 50, bF2: -15, pA1: -15, pA2: 0, pF1: 20, pF2: -10, cara: 'dolor' });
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
