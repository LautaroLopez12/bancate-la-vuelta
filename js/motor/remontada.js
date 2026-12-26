// ============================================================
//  remontada.js  -  LA REMONTADA: cuando un luchador perdido se pone serio
// ============================================================
//
//  Por ahora la tiene solo Alca (los números y las frases están en
//  personajes/alca.js, en "remontada"). Son dos cosas distintas:
//
//  1) CON EQUIPOS (2 contra 2 y 3 contra 3): si queda solo contra un equipo
//     entero, entra enojado y con boost hasta el final de la pelea.
//     En 3 contra 3, además, viene un ayudante cada 5 segundos.
//
//  2) EN 1 CONTRA 1: si lo voltean cuando iba a perder 2 a 0, no pierde:
//     se levanta con una vida que se gasta sola en 10 segundos. 50% y 50%:
//       'cartel' -> rompe el cartel de ¡TERMINALO! y pelea solo, con boost
//       'grieta' -> se oscurece todo y lo ayudan El Cuervo, Don Brasa y Lavatrón
//     Pasa una sola vez por pelea.
//
//  La animación de levantarse es una FASE más de la pelea ('remontada',
//  ver pantallas/pelea.js), así que en el medio nadie puede hacer nada.

const Remontada = {

  // ----------------------------------------------------------
  //  1) Con equipos: ¿entra remontando?
  // ----------------------------------------------------------
  // Se llama cuando entra "l" en un relevo, con todos ya en su lugar.
  alEntrar(mundo, l) {
    const datos = l.pj.remontada;
    if (!datos || mundo.siguienteDe(l)) return false;            // todavía le quedan compañeros
    if (mundo.relevos.length > 1) return false;                  // cayeron los dos a la vez
    const rival = mundo.rivalDe(l);
    const equipoRival = mundo.equipos[rival.jugador];
    if (equipoRival[0] !== rival) return false;                  // al rival ya le falta alguno
    if (equipoRival.length === 2 && rival.vida < rival.vidaMax / 2) return false;   // en 2v2: el primero, de media vida para arriba
    this.darBoost(l, datos);
    l.serio = true;
    if (equipoRival.length >= 3) mundo.refuerzos[l.jugador] = { falta: datos.cadaCuanto, turno: 0 };
    return true;
  },

  // El boost de la remontada no se vence (los otros, como "¡Ocupado!", se multiplican encima)
  darBoost(l, datos) {
    l.extraFuerza = datos.fuerza;
    l.extraVelocidad = datos.velocidad;
    l.fuerza = l.fuerzaBase * l.extraFuerza;
    l.velocidad = l.velocidadBase * l.extraVelocidad;
  },

  // Se pone serio: explota el aura, se peina para atrás y dice algo. frames = cuánto dura el globito
  peinarse(l, frase, frames) {
    l.cambiarEstado('quieto');
    l.vx = 0;
    l.spriteForzado = this.dibujo(l, 'peina_1', 'guardia_1');
    Sonido.reproducir('golpeFuerte');
    Efectos.sacudir(8, 26);
    Efectos.polvo(l.x, CONFIG.SUELO, 18);
    for (let i = 0; i < 40; i++) {                     // la explosión del aura, para todos lados
      const angulo = i / 40 * Math.PI * 2, v = azar(2, 4.5);
      Efectos.particula({ x: l.x, y: l.y - 42, vx: Math.cos(angulo) * v, vy: Math.sin(angulo) * v, vida: 32,
                          color: i % 2 ? '#ff3b1e' : '#ffb02e', tam: azar(3, 5) });
    }
    if (frase) Efectos.globo(l.x, l.y - 104, frase, frames);
  },

  // El peinado tiene 2 cuadros: se tira el pelo para atrás y, a los 30 frames, se lo termina de acomodar
  acomodarPelo(l) {
    if (l.spriteForzado === 'peina_1' && l.frameEstado >= 30) l.spriteForzado = this.dibujo(l, 'peina_2', 'peina_1');
  },

  // EL AURA: mientras está serio lo envuelve un fuego rojo y naranja.
  // Es su propia silueta, un poco más grande, dibujada detrás de él y temblando.
  dibujarAura(ctx, l) {
    if (!l.serio || !l.ultimoDibujo || ['volando', 'caido', 'ko', 'mareado', 'agarrado'].includes(l.estado)) return;
    const { archivo, giro, alturaGiro } = l.ultimoDibujo;
    const t = l.tiempo;
    for (const [escala, color, alfa] of [[1.2, '#ff2a12', 0.35], [1.12, '#ff7a1e', 0.55], [1.05, '#ffd23a', 0.8]]) {
      const copia = { x: l.x + Math.sin(t * 0.5 + escala * 40) * 1.5, y: l.y + 2, mira: l.mira, pj: l.pj,
                      escalaSprite: escala + Math.sin(t * 0.35 + escala * 20) * 0.02 };
      ctx.globalAlpha = alfa;
      Sprites.dibujarImagen(ctx, copia, archivo, giro, alturaGiro, color);
    }
    ctx.globalAlpha = 1;
  },

  // Las llamitas que le suben (cada frame, mientras está serio)
  chispasDeAura(l) {
    if (l.tiempo % 2) return;
    Efectos.particula({ x: l.x + azar(-20, 20), y: l.y - azar(0, 70), vx: azar(-0.2, 0.2), vy: -azar(1, 2.2), vida: 26,
                        color: elegirAlAzar(['#ff3b1e', '#ff7a1e', '#ffd23a']), tam: azar(2, 4) });
  },

  // El dibujo que queremos, o el de repuesto si todavía no está
  dibujo(l, ideal, repuesto) {
    return Sprites.tiene(l.pj, ideal) ? ideal : repuesto;
  },

  // ----------------------------------------------------------
  //  2) En 1 contra 1: la segunda oportunidad
  // ----------------------------------------------------------
  puedeSalir(mundo, caido) {
    return !!caido.pj.remontada && !mundo.porEquipos && !mundo.remontadaUsada[caido.jugador] &&
           mundo.rondas[caido.jugador] === 0 &&
           mundo.rondas[mundo.rivalDe(caido).jugador] === mundo.roundsParaGanar - 1;
  },

  empezar(mundo, caido) {
    mundo.remontadaUsada[caido.jugador] = true;
    mundo.controlesActivos = false;
    Companero.limpiar(mundo);      // si Raquel había llamado a Quirce, se va
    const rival = mundo.rivalDe(caido);
    if (rival.estado === 'caminar') { rival.vx = 0; rival.cambiarEstado('quieto'); }
    // el cartel está en coordenadas del mundo (x = el medio, y = la línea de abajo de las letras)
    mundo.remontada = {
      l: caido, rival, tipo: Math.random() < 0.5 ? 'cartel' : 'grieta',
      oscuro: 0, preguntas: 0, frase: false,
      cartel: { x: 0, y: 132, vx: 0, vy: 0, giro: 0, roto: false, visible: true },
    };
    Sonido.reproducir('ko');
    mundo.cambiarFase('remontada');
  },

  // Un frame de la animación. Cuando termina, vuelve a la fase 'pelea'.
  actualizarFase(mundo, f) {
    const r = mundo.remontada, { l, rival, cartel } = r;
    const datos = l.pj.remontada;
    for (const uno of [l, rival]) uno.actualizar(mundo);
    if (f < 60) {
      cartel.x = Camara.x + Camara.ancho() / 2;        // todavía es un cartel común: sigue a la cámara
      Camara.limitarLuchadores(mundo.l1, mundo.l2);    // que el golpe no lo deje fuera de la pantalla
      mundo.moverEntidades();
      return;
    }
    if (f === 60) {
      mundo.entidades = [];
      // lo que estuviera haciendo el rival, se corta
      if (!rival.estaLibre()) { rival.oculto = false; rival.cambiarEstado(rival.enAire ? 'salto' : 'quieto'); }
      rival.vx = 0;
    }
    if (r.tipo === 'cartel') this.escenaCartel(r, f, datos);
    else this.escenaGrieta(r, f, datos);
    if (f >= 260) this.volverAPelear(mundo);
  },

  // Se arrodilla, salta al cartel, lo baja de un pisotón, lo patea afuera y se peina
  escenaCartel(r, f, datos) {
    const { l, rival, cartel } = r;
    const haciaRival = rival.x > l.x ? 1 : -1;
    const ARRIBA = 31;                                 // lo que miden las letras: ahí se para
    if (f === 70) { this.prepararCuerpo(l); l.mira = haciaRival; l.spriteForzado = this.dibujo(l, 'arrodillado_1', 'agachado_1'); }
    if (f === 96) { r.xSalto = l.x; l.spriteForzado = 'salto_1'; Sonido.reproducir('salto'); Efectos.polvo(l.x, CONFIG.SUELO, 8); }
    if (f >= 96 && f < 124) {
      const t = (f - 95) / 28;                         // de 0 a 1: cuánto del salto lleva
      l.x = mezclar(r.xSalto, cartel.x, t);
      l.y = mezclar(CONFIG.SUELO, cartel.y - ARRIBA, t) - Math.sin(t * Math.PI) * 45;
    }
    if (f >= 124 && !cartel.roto) {                    // los dos para abajo, cada vez más rápido
      cartel.vy += 1.6;
      cartel.y = Math.min(CONFIG.SUELO, cartel.y + cartel.vy);
      l.y = cartel.y - ARRIBA;
      if (cartel.y >= CONFIG.SUELO) {
        cartel.roto = true;
        l.spriteForzado = 'agachado_1';
        Sonido.reproducir('golpeFuerte');
        Efectos.sacudir(10, 24);
        Efectos.polvo(cartel.x, CONFIG.SUELO, 20);
        Efectos.chispas(cartel.x, CONFIG.SUELO - 14, '#ff3b3b', 26);
      }
    }
    if (f === 160) { l.y = CONFIG.SUELO; l.mira = -haciaRival; l.spriteForzado = 'guardia_1'; }
    if (f === 172) {                                   // la patada: el cartel se va por el lado contrario al rival
      l.spriteForzado = 'patada_1';
      cartel.vx = l.mira * 11; cartel.vy = -4;
      Sonido.reproducir('golpeFuerte');
      Efectos.sacudir(5, 12);
    }
    if (f > 172) { cartel.x += cartel.vx; cartel.y += cartel.vy; cartel.vy += 0.2; cartel.giro += l.mira * 0.09; }
    if (f === 200) { cartel.visible = false; l.mira = haciaRival; this.peinarse(l, datos.fraseCartel, 58); }
    // si cayó pegado al rival, se corre un poco para arrancar parejo
    if (f > 172 && Math.abs(l.x - rival.x) < 60) l.x = limitar(l.x - haciaRival * 2, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);
  },

  // Signos de pregunta, se apaga la luz, la bienvenida, y se peina
  escenaGrieta(r, f, datos) {
    const { l, rival, cartel } = r;
    if (f === 60 || f === 72 || f === 84) { r.preguntas++; Sonido.reproducir('mover'); }
    if (f >= 135) { r.oscuro = Math.min(1, r.oscuro + 1 / 30); cartel.visible = f < 150; }
    if (f === 160) { r.frase = true; Sonido.reproducir('anuncio'); }
    if (f === 170) { this.prepararCuerpo(l); l.mira = rival.x > l.x ? 1 : -1; l.spriteForzado = this.dibujo(l, 'arrodillado_1', 'agachado_1'); }
    if (f === 190) this.peinarse(l, null, 0);
    if (f === 255) r.frase = false;
  },

  // Del piso a poder moverlo nosotros a mano
  prepararCuerpo(l) {
    l.cambiarEstado('cinematica');
    l.serio = true;
    l.oculto = false;
    l.vx = 0; l.vy = 0; l.y = CONFIG.SUELO; l.enAire = false;
  },

  volverAPelear(mundo) {
    const r = mundo.remontada, l = r.l, datos = l.pj.remontada;
    l.cambiarEstado('quieto');
    l.y = CONFIG.SUELO;
    l.vida = l.vidaMostrada = l.vidaMax;
    l.vidaPorFrame = l.vidaMax / datos.duracion;       // desde acá la vida es el tiempo que le queda
    if (r.tipo === 'cartel') this.darBoost(l, datos);
    else r.salidas = datos.salidasGrieta.slice();
    r.frame = 0;
    CPU.reiniciar();
    Sonido.reproducir('pelea');
    Efectos.texto(CONFIG.ANCHO / 2, 130, '¡10 SEGUNDOS!', { tam: 64, vida: 45, fijo: true, color: '#ffd23a', sube: 0 });
    mundo.cambiarFase('pelea');
  },

  // ----------------------------------------------------------
  //  Cada frame de la pelea
  // ----------------------------------------------------------
  actualizar(mundo) {
    // La vida que se gasta sola
    for (const l of mundo.luchadores) {
      if (!l.vidaPorFrame || l.vida <= 0) continue;
      l.vida = Math.max(0, l.vida - l.vidaPorFrame);
      if (l.vida === 0) { l.vx = 0; l.vy = -3; l.enAire = true; l.cambiarEstado('volando'); }   // se le acabó el tiempo
    }
    // La grieta: los tres ayudantes, cada uno en su momento
    const r = mundo.remontada;
    if (r && r.salidas) {
      r.frame++;
      r.salidas.forEach((cuando, i) => { if (r.frame === cuando) this.llamarAyudante(mundo, r.l, i); });
    }
    // 3 contra 3: uno cada 5 segundos, rotando
    for (const j of [1, 2]) {
      const ref = mundo.refuerzos[j];
      if (!ref || --ref.falta > 0) continue;
      const l = j === 1 ? mundo.l1 : mundo.l2;
      ref.falta = l.pj.remontada.cadaCuanto;
      this.llamarAyudante(mundo, l, ref.turno++ % 3);
    }
  },

  llamarAyudante(mundo, l, cual) {
    if (l.vida <= 0) return;
    const Clase = [ElCuervo, DonBrasa, Lavatron][cual];   // en JS una clase se puede guardar en una lista, como en Python
    mundo.entidades.push(new Clase(l, mundo.rivalDe(l)));
    Sonido.reproducir('anuncio');
  },

  // Segundos que le quedan al que está remontando (o null si no hay nadie)
  segundos(mundo) {
    const l = mundo.luchadores.find((uno) => uno.vidaPorFrame);
    return l ? Math.ceil(l.vida / l.vidaPorFrame / CONFIG.FPS) : null;
  },

  // ----------------------------------------------------------
  //  Dibujo
  // ----------------------------------------------------------
  // La oscuridad de la grieta: tapa el escenario pero no a los luchadores
  dibujarFondo(ctx, mundo) {
    const r = mundo.remontada;
    if (!r || !r.oscuro) return;
    ctx.fillStyle = `rgba(10, 6, 34, ${0.72 * r.oscuro})`;
    ctx.fillRect(-20, -20, CONFIG.ANCHO + 40, CONFIG.ALTO + 40);
  },

  // Los carteles de la animación (en coordenadas de pantalla, 960x540)
  dibujarCarteles(ctx, mundo) {
    const r = mundo.remontada, c = r.cartel, f = mundo.frameFase;
    if (c.visible && (f >= 60 || Math.floor(f / 20) % 2 === 0)) {
      const p = Camara.aPantalla(c.x, c.y);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(c.giro);
      if (!c.roto) textoConBorde(ctx, '¡TERMINALO!', 0, 0, 100, '#ff3b3b', '#000');
      else {
        // roto al medio: cada mitad recortada e inclinada para su lado
        for (const lado of [-1, 1]) {
          ctx.save();
          ctx.translate(lado * 12, 0);
          ctx.rotate(lado * -0.09);
          ctx.beginPath(); ctx.rect(lado < 0 ? -400 : 0, -120, 400, 160); ctx.clip();
          textoConBorde(ctx, '¡TERMINALO!', 0, 0, 100, '#d42b2b', '#000');
          ctx.restore();
        }
      }
      ctx.restore();
      if (r.preguntas) textoConBorde(ctx, '?'.repeat(r.preguntas), p.x + 235, p.y, 100, '#ffd23a', '#000', 'left');
    }
    if (r.frase) {
      textoConBorde(ctx, r.l.pj.remontada.fraseGrieta[0], ANCHO_PANTALLA / 2, 170, 48, '#cfe6ff', '#14103a');
      textoConBorde(ctx, r.l.pj.remontada.fraseGrieta[1], ANCHO_PANTALLA / 2, 238, 66, '#7ab8ff', '#14103a');
    }
  },
};
