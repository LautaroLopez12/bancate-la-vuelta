// ============================================================
//  luchador.js  -  un luchador en la pelea (el corazón del motor)
// ============================================================
//
//  Un Luchador junta:
//    - los DATOS de su personaje (this.pj: vida, golpes, especiales, dibujo)
//    - su ESTADO en la pelea (posición, vida que le queda, qué está haciendo)
//
//  MÁQUINA DE ESTADOS: en cada momento el luchador está en UN estado,
//  y ese estado decide qué puede hacer. Así se evitan bugs tipo
//  "pegar mientras te estás cayendo".
//
//    quieto, caminar, agachado, salto  -> lo controla el jugador
//    ataque                             -> está tirando un golpe normal
//    especial                           -> está haciendo una habilidad especial
//    dash                               -> se desliza a toda velocidad (dos toques adelante o atrás; por ahora solo Quirce)
//    bloqueo                            -> está cubriéndose de un golpe
//    tambaleo                           -> le bloquearon un golpe con "rebote" (los dashes de Quirce): casi se cae y queda regalado
//    golpeado                           -> le pegaron, no puede hacer nada un ratito
//    aturdido                           -> mareado por el estornudo
//    volando, caido, levantarse         -> lo tiraron
//    agarrado                           -> lo tiene agarrado el rival
//    ko, mareado                        -> perdió (mareado = esperando la fatality)
//    entrada, victoria, emote, cinematica -> animaciones
//
//  Todo se cuenta en FRAMES (1 frame = 1/60 de segundo), como los juegos de pelea de verdad.

// Lista de todos los personajes. Cada archivo de personajes/ se agrega solo con PERSONAJES.push(...)
const PERSONAJES = [];

// Estados en los que el jugador tiene el control
const ESTADOS_LIBRES = ['quieto', 'caminar', 'agachado', 'bloqueo'];

// "Doble toque": cuántos frames pueden pasar entre un toque y el otro para que cuente
const VENTANA_DOBLE_TOQUE = 15;   // un cuarto de segundo

// FRENO DE LOS COMBOS (lo usa recibirGolpe, para los personajes que tienen "combos" en su archivo)
const FRENO_COMBO = {
  golpesEnteros: 3,   // los primeros 3 golpes sacan todo...
  baja: 0.15,         // ...y desde el cuarto, cada uno saca un 15% menos que el anterior
  minimo: 0.4,        // pero nunca menos del 40%
  tope: 1 / 3,        // un combo entero no saca más de un tercio de la vida
};
// Si le pegan estando en uno de estos estados, el golpe es parte del mismo combo
const ESTADOS_EN_COMBO = ['golpeado', 'aturdido', 'volando', 'caido', 'levantarse', 'agarrado'];

class Luchador {
  constructor(jugador, pj, x, mira, colorAlternativo) {
    this.jugador = jugador;          // 1 o 2
    this.pj = pj;                    // datos del personaje (de la carpeta personajes/)
    this.x = x;                      // posición: x = centro, y = pies
    this.y = CONFIG.SUELO;
    this.vx = 0;
    this.vy = 0;
    this.mira = mira;                // 1 = mira a la derecha, -1 = a la izquierda

    // Stats convertidos a números del juego (ver config.js)
    this.vidaMax = statAVida(pj.stats.vida);
    this.fuerzaBase = statAFuerza(pj.stats.fuerza);
    this.fuerza = this.fuerzaBase;
    this.velocidadBase = statAVelocidad(pj.stats.velocidad);
    this.velocidad = this.velocidadBase;

    // Apariencia: si los dos eligen el mismo personaje, el J2 usa otros colores
    this.apariencia = Object.assign({}, pj.apariencia, colorAlternativo ? pj.aparienciaAlternativa : {});

    // Cuántas veces tiró cada especial en TODA la pelea (el "boe no" de Ignasape19). Va acá y no en
    // reiniciar(), porque reiniciar() se llama en cada round y lo volvería a poner en 0.
    this.usosEspecial = [0, 0];
    this.pressHechos = 0;              // press militares de Ignasape19 en toda la pelea (al tercero, easter egg)

    this.reiniciar(x, mira);
  }

  // Deja todo como al empezar un round
  reiniciar(x, mira) {
    this.x = x;
    this.y = CONFIG.SUELO;
    this.vx = 0; this.vy = 0;
    this.mira = mira;
    this.vida = this.vidaMax;
    this.vidaMostrada = this.vidaMax;  // la barra roja que baja despacito
    this.fuerza = this.fuerzaBase;     // sin boost al empezar el round
    this.extraFuerza = 1;              // boost que no se vence (la remontada de Alca). 1 = nada
    this.extraVelocidad = 1;
    this.vidaPorFrame = 0;             // cuánta vida se le gasta sola por frame (los 10 segundos de la remontada)
    this.serio = false;                // pelea con cara seria (dibujos "_serio", ver sprites.js)
    this.boostFuerza = 0;              // frames que le quedan de "boost de fuerza" (ej: la birra de Metralleta)
    this.esperaBirra = 0;              // frames hasta que la birra vuelva a hacer efecto
    this.velocidad = this.velocidadBase;
    this.boostVelocidad = 0;           // frames que le quedan de "boost de velocidad" (la samba de Raquel)
    this.enfriamientos = [0, 0];       // frames que faltan para poder usar cada especial
    this.enfriamientosPropios = [0, 0]; // si esta vez la recarga es más larga (estornudo cargado), cuánto es
    // Especiales con CARGAS (el canto de Raquel): cuántas le quedan. Mientras le falte
    // alguna, el enfriamiento cuenta lo que falta para recuperar la próxima.
    this.cargas = this.pj.especiales.map((e) => e.cargas || 0);
    this.estado = 'quieto';
    this.frameEstado = 0;
    this.ataque = null;
    this.especial = null;
    this.golpeEspecial = null;
    this.conecto = false;              // ¿el golpe actual ya pegó? (un golpe pega una sola vez)
    this.comboPedido = false;
    this.entro = false;                // ¿el golpe actual pegó de verdad? (si se lo bloquearon, no)
    this.cortePedido = null;           // con qué quiere cortar el golpe: 'patada', 'especial1' o 'especial2'
    this.comboRecibido = { golpes: 0, danio: 0, mareado: false };   // el combo que le están haciendo
    this.agachado = false;
    this.enAire = false;
    this.duracionEstado = 0;           // cuánto dura golpeado/bloqueo/aturdido
    this.direccionCaminar = 1;
    this.poseForzada = null;           // pose que imponen las animaciones
    this.spriteForzado = null;         // imagen suelta que imponen las animaciones (ver sprites.js)
    this.alfa = 1;                     // 1 = se ve entero, 0 = invisible (para desintegrarse)
    this.alFrente = false;             // true = se dibuja delante del otro (cinemáticas)
    this.recorteAgua = null;           // y de la línea del agua: abajo de eso no se dibuja (reventada de Raquel)
    this.oculto = false;               // true = no se dibuja ni le pueden pegar (ej: lo desintegró una fatality, o Alca escondido)
    this.libreDeCamara = false;        // true = la cámara no lo frena (Alca volviendo de esconderse)
    this.aturdirAlLevantarse = 0;      // frames que queda aturdido cuando se levanta (lo pasaron por arriba las enamoradas de Alca)
    this.dash = null;                  // el dash que está haciendo: { tipo, datos, dir }
    this.esperaDash = 0;               // frames hasta poder hacer otro dash
    this.dashAereoUsado = false;       // la patada con dash: una sola por salto
    this.tiempo = 0;                   // frames que lleva (para medir el doble toque)
    this.ultimoToque = null;           // { accion, tiempo } del último toque que miramos
    this.dejaRastro = false;           // true = este frame va dejando su silueta atrás
    this.rastro = [];                  // las siluetas que quedaron: { x, y, mira, archivo, vida, ... }
    this.palomitas = [];               // en qué frame terminó cada palomita de Alca (si hace muchas, se queda sin aire)
    this.emoteIndice = 0;
    this.datosAnimacion = {};
    this.sinControl = false;
    this.sinEspeciales = false;
  }

  cambiarEstado(nuevo, duracion = 0) {
    // Si estaba escondido en un especial (Alca escapándose de las enamoradas) y lo cortan
    // (le ganaron el round, terminó la pelea...), vuelve a aparecer.
    if (this.estado === 'especial' && this.especial && this.especial.datos.fase === 'escondido') this.oculto = false;
    this.libreDeCamara = false;
    this.estado = nuevo;
    this.frameEstado = 0;
    this.spriteForzado = null;         // las imágenes forzadas son de un estado (entrada, victoria...)
    this.escalaSprite = 1; this.giroSprite = 0;
    this.duracionEstado = duracion;
    if (nuevo !== 'ataque') this.ataque = null;
    if (nuevo !== 'dash') this.dash = null;
    if (nuevo !== 'especial') { this.especial = null; this.golpeEspecial = null; }
  }

  // ------------------------------------------------------------
  //  Cada frame
  // ------------------------------------------------------------
  // Le da un poco de vida y un boost de fuerza por un rato.
  //   vida   = cuánta vida recupera (en puntos)
  //   extra  = cuánto multiplica la fuerza (1.25 = pega un 25% más)
  //   frames = cuánto dura (el juego corre a 60 frames por segundo)
  darBoost(vida, extra, frames) {
    this.vida = Math.min(this.vidaMax, this.vida + vida);
    this.fuerza = this.fuerzaBase * this.extraFuerza * extra;
    this.boostFuerza = frames;
  }

  // Boost de velocidad: camina (y salta para los costados) "extra" veces más rápido por un rato
  darBoostVelocidad(extra, frames) {
    this.velocidad = this.velocidadBase * this.extraVelocidad * extra;
    this.boostVelocidad = frames;
  }

  actualizar(mundo) {
    const rival = mundo.rivalDe(this);
    for (let i = 0; i < 2; i++) {
      if (this.enfriamientos[i] > 0) this.enfriamientos[i]--;
      // especial con cargas: cuando termina de recargarse una, si todavía falta otra, sigue recargando
      const def = this.pj.especiales[i];
      if (def && def.cargas && this.enfriamientos[i] === 0 && this.cargas[i] < def.cargas) {
        this.cargas[i]++;
        if (this.cargas[i] < def.cargas) this.enfriamientos[i] = this.enfriamientoDe(i);
      }
    }
    if (this.boostVelocidad > 0) {
      this.boostVelocidad--;
      if (this.boostVelocidad % 4 === 0) {   // rayitas de viento en los pies
        Efectos.particula({ x: this.x - this.mira * azar(6, 16), y: this.y - azar(2, 20), vx: -this.mira * 1.5, vy: 0,
                            vida: 14, color: '#ffe9a8', tam: 2 });
      }
      if (this.boostVelocidad === 0) this.velocidad = this.velocidadBase * this.extraVelocidad;
    }
    if (this.esperaBirra > 0) this.esperaBirra--;
    // Boost de fuerza: mientras dura pega más fuerte y le salen chispitas naranjas
    if (this.boostFuerza > 0) {
      this.boostFuerza--;
      if (this.boostFuerza % 3 === 0) {
        Efectos.particula({ x: this.x + azar(-16, 16), y: this.y - azar(10, 80), vx: 0, vy: -azar(0.6, 1.4),
                            vida: 26, color: azar(0, 1) < 0.5 ? '#ff8a1e' : '#ffd23a', tam: 4 });
      }
      if (this.boostFuerza === 0) this.fuerza = this.fuerzaBase * this.extraFuerza;   // se terminó: vuelve a la normalidad
    }

    this.tiempo++;
    if (this.esperaDash > 0) this.esperaDash--;
    if (this.serio) { Remontada.chispasDeAura(this); Remontada.acomodarPelo(this); }
    this.dejaRastro = false;           // lo prende el estado si hace falta (dash, patada con dash...)

    if (mundo.controlesActivos && !this.sinControl) this.leerControles(rival, mundo);
    this.actualizarEstado(rival, mundo);
    this.actualizarRastro();
    this.aplicarFisica();
    this.frameEstado++;

    // La barra de vida "fantasma" baja despacito hasta la vida real
    if (this.vidaMostrada > this.vida) this.vidaMostrada = Math.max(this.vida, this.vidaMostrada - 6);
    else this.vidaMostrada = this.vida;
  }

  // ¿Es el SEGUNDO toque seguido de esta acción? Guarda siempre el último toque, así
  // izquierda-derecha-izquierda no cuenta como doble izquierda.
  dobleToque(accion) {
    if (!Entrada.apreto(this.jugador, accion)) return false;
    const antes = this.ultimoToque;
    const doble = !!antes && antes.accion === accion && this.tiempo - antes.tiempo <= VENTANA_DOBLE_TOQUE;
    this.ultimoToque = doble ? null : { accion, tiempo: this.tiempo };   // null: el tercero empieza de cero
    return doble;
  }

  // tipo = 'adelante' o 'atras'. Los números salen de pj.dash (ver quirce.js)
  iniciarDash(tipo) {
    this.cambiarEstado('dash');
    this.dash = { tipo, datos: this.pj.dash[tipo], dir: tipo === 'adelante' ? this.mira : -this.mira };
    this.conecto = false;
    this.agachado = false;
    this.esperaDash = this.pj.dash.espera;
    Sonido.reproducir('aire');
    Efectos.polvo(this.x, CONFIG.SUELO, 5);
  }

  // Chocó contra un bloqueo: rebota un poquito para atrás y queda "frames" sin poder hacer nada
  // (ni cubrirse). Es la oportunidad del rival para contraatacar. Lo pide el golpe con  rebote.
  rebotar(frames) {
    this.cambiarEstado('tambaleo', frames);
    this.vx = -this.mira * (this.enAire ? 0.3 : 1.2);
    if (this.enAire) this.vy = -1;
    Efectos.texto(this.x, this.y - 104, '¡uh!', { tam: 18, vida: 30, color: '#d8f5ff' });
  }

  // La silueta que queda atrás cuando va a toda velocidad
  actualizarRastro() {
    for (const r of this.rastro) r.vida--;
    this.rastro = this.rastro.filter((r) => r.vida > 0);
    if (!this.dejaRastro || this.tiempo % 2 || !this.ultimoDibujo) return;
    this.rastro.push(Object.assign({ pj: this.pj, x: this.x, y: this.y, mira: this.mira, vida: 14, vidaMax: 14 }, this.ultimoDibujo));
  }

  leerControles(rival, mundo) {
    const j = this.jugador;

    // --- Dashes (solo los personajes que tienen "dash" en su archivo) ---
    if (this.pj.dash) {
      // miramos los tres siempre, aunque ahora no pueda hacer el dash, para no perder el primer toque
      const dobleIzq = this.dobleToque('izq');
      const dobleDer = this.dobleToque('der');
      const doblePatada = this.dobleToque('patada');
      const pegandoEnElAire = this.estado === 'ataque' && this.ataque.aire && !this.ataque.dash;
      if (doblePatada && this.enAire && !this.dashAereoUsado && (this.estado === 'salto' || pegandoEnElAire)) {
        this.dashAereoUsado = true;
        this.iniciarAtaque('patadaDash');
        return;
      }
      if ((dobleIzq || dobleDer) && ESTADOS_LIBRES.includes(this.estado) && this.esperaDash === 0 &&
          !(this.estado === 'bloqueo' && this.duracionEstado > 0)) {
        if (Math.abs(rival.x - this.x) > 4) this.mira = rival.x > this.x ? 1 : -1;
        const dir = dobleDer ? 1 : -1;
        this.iniciarDash(dir === this.mira ? 'adelante' : 'atras');
        return;
      }
      // del dash para adelante puede salir pegando (el ataque sorpresa)
      if (this.estado === 'dash' && this.dash.tipo === 'adelante' && this.frameEstado >= 5) {
        if (Entrada.apreto(j, 'golpe')) { this.iniciarAtaque('golpe1'); return; }
        if (Entrada.apreto(j, 'patada')) { this.iniciarAtaque('patada'); return; }
      }
    }

    const adelante = this.mira === 1 ? 'der' : 'izq';
    const atras = this.mira === 1 ? 'izq' : 'der';

    if (this.anotarCorte()) return;

    // --- En el aire: solo puede pegar ---
    if (this.estado === 'salto') {
      if (Entrada.apreto(j, 'golpe')) this.iniciarAtaque('golpeAire');
      else if (Entrada.apreto(j, 'patada')) this.iniciarAtaque('patadaAire');
      // algunos especiales también se pueden hacer en el aire (ej: la palomita de Alca)
      else if (!this.sinEspeciales) {
        for (const i of [0, 1]) {
          const def = this.pj.especiales[i];
          if (def && def.enElAire && Entrada.apreto(j, 'especial' + (i + 1))) { this.iniciarEspecial(i, mundo); break; }
        }
      }
      return;
    }

    // --- Encadenar combos: si aprieta golpe durante un golpe que tiene "siguiente" ---
    if (this.estado === 'ataque' && this.ataque.siguiente && Entrada.apreto(j, this.ataque.boton || 'golpe')) {
      this.comboPedido = true;
      return;
    }

    if (!ESTADOS_LIBRES.includes(this.estado)) return;

    // Mirar siempre al rival
    if (Math.abs(rival.x - this.x) > 4) this.mira = rival.x > this.x ? 1 : -1;

    const abajo = Entrada.mantiene(j, 'abajo');
    this.agachado = abajo;

    if (!this.sinEspeciales) {   // (en el "¡TERMINALO!" los especiales se guardan para la fatality)
      if (Entrada.apreto(j, 'especial1')) { if (this.iniciarEspecial(0, mundo)) return; }
      if (Entrada.apreto(j, 'especial2')) { if (this.iniciarEspecial(1, mundo)) return; }
    }
    if (Entrada.apreto(j, 'golpe')) { this.iniciarAtaque(abajo ? 'golpeAgachado' : 'golpe1'); return; }
    if (Entrada.apreto(j, 'patada')) { this.iniciarAtaque(abajo ? 'patadaAgachada' : 'patada'); return; }
    if (Entrada.apreto(j, 'emote1') && !abajo) { this.iniciarEmote(0); return; }
    if (Entrada.apreto(j, 'emote2') && !abajo) { this.iniciarEmote(1); return; }

    // ¿Se está cubriendo? (mantener atrás mientras el rival ataca cerca)
    const rivalAmenaza = ['ataque', 'especial', 'dash'].includes(rival.estado) && Math.abs(rival.x - this.x) < 140;
    const hayProyectil = mundo.entidades.some((e) => e.dueno === rival && e.hitbox() && Math.abs(e.x - this.x) < 90);
    if (Entrada.mantiene(j, atras) && (rivalAmenaza || hayProyectil || Companero.invitadoAtaca(mundo, this))) {
      if (this.estado !== 'bloqueo') this.cambiarEstado('bloqueo', 0);
      this.vx = 0;
      return;
    }
    if (this.estado === 'bloqueo' && this.duracionEstado > 0) return;   // todavía en bloqueo por un golpe

    if (Entrada.mantiene(j, 'arriba')) {
      // Saltar (para adelante, atrás o derecho)
      let dir = 0;
      if (Entrada.mantiene(j, 'izq')) dir = -1;
      if (Entrada.mantiene(j, 'der')) dir = 1;
      this.vy = -(this.pj.salto || 8.2);
      this.vx = dir * this.velocidad * 1.15;
      this.enAire = true;
      this.agachado = false;
      this.cambiarEstado('salto');
      Sonido.reproducir('salto');
      return;
    }

    if (abajo) {
      if (this.estado !== 'agachado') this.cambiarEstado('agachado');
      this.vx = 0;
      return;
    }

    const izq = Entrada.mantiene(j, 'izq');
    const der = Entrada.mantiene(j, 'der');
    if (izq !== der) {
      const dir = izq ? -1 : 1;
      const yendoAtras = (dir === -1 && atras === 'izq') || (dir === 1 && atras === 'der');
      this.vx = dir * this.velocidad * (yendoAtras ? 0.8 : 1);
      this.direccionCaminar = yendoAtras ? -1 : 1;
      if (this.estado !== 'caminar') this.cambiarEstado('caminar');
    } else {
      this.vx = 0;
      if (this.estado !== 'quieto') this.cambiarEstado('quieto');
    }
  }

  // COMBOS PROPIOS: durante un golpe, anota si el jugador pide el golpe que sigue o quiere
  // "cortarlo" (no esperar a que el brazo vuelva) con una patada o un especial. Se hace en cortarGolpe(), si el golpe entró.
  // Los permisos salen de pj.combos (ver metralleta-lopez.js). Devuelve true si anotó algo.
  anotarCorte() {
    const combos = this.pj.combos;
    if (!combos || this.estado !== 'ataque') return false;
    const j = this.jugador;
    if (this.enAire) {
      // en el aire solo se corta con los especiales que se pueden hacer en el aire (Alca, Rocky y Quirce)
      if (this.sinEspeciales) return false;
      const i = [0, 1].find((n) => this.pj.especiales[n].enElAire && Entrada.apreto(j, 'especial' + (n + 1)));
      if (i === undefined) return false;
      this.cortePedido = 'especial' + (i + 1);
      return true;
    }
    if (this.ataque.siguiente && Entrada.apreto(j, this.ataque.boton || 'golpe')) {
      this.comboPedido = true;         // el golpe que sigue, como en el combo de siempre
      this.cortePedido = null;
      return true;
    }
    let pedido = null;
    if (Entrada.apreto(j, 'patada') && combos.conPatada.includes(this.ataque.nombre)) pedido = 'patada';
    if (combos.conEspecial && !this.sinEspeciales) {
      if (Entrada.apreto(j, 'especial1')) pedido = 'especial1';
      if (Entrada.apreto(j, 'especial2')) pedido = 'especial2';
    }
    if (!pedido) return false;
    this.cortePedido = pedido;
    return true;
  }

  // Corta el golpe con lo que pidió. Devuelve true si lo cortó.
  cortarGolpe(f, mundo) {
    // (si antes había pedido otro golpe del combo, primero sale ese y el corte viene después)
    if (!this.cortePedido || !this.entro || this.comboPedido) return false;
    if (this.cortePedido === 'patada') {
      if (f < this.ataque.startup + this.ataque.active) return false;   // espera a que termine de pegar
      this.iniciarAtaque('patada');
      return true;
    }
    const indice = this.cortePedido === 'especial1' ? 0 : 1;
    this.cortePedido = null;
    return this.iniciarEspecial(indice, mundo, true);    // false si todavía se está recargando
  }

  iniciarAtaque(nombre) {
    const datos = this.pj.ataques[nombre];
    if (!datos) return;
    this.cambiarEstado('ataque');
    this.ataque = Object.assign({ nombre }, datos);
    this.conecto = false;
    this.entro = false;
    this.comboPedido = false;
    this.cortePedido = null;
    if (!this.enAire) this.vx = 0;
    Sonido.reproducir('aire');
  }

  // Cuántos frames tarda en recargarse un especial
  enfriamientoDe(indice) {
    if (this.enfriamientosPropios[indice]) return this.enfriamientosPropios[indice];
    const def = this.pj.especiales[indice];
    if (def && def.enfriamiento) return def.enfriamiento;
    return indice === 0 ? CONFIG.ENFRIAMIENTO_1 : CONFIG.ENFRIAMIENTO_2;
  }

  // Empieza a recargar un especial de nuevo, con otra duración (el estornudo cargado tarda más)
  recargarEspecial(indice, frames) {
    this.enfriamientosPropios[indice] = frames;
    this.enfriamientos[indice] = frames;
  }

  // ¿Puede usar este especial ahora?
  especialListo(indice) {
    const def = this.pj.especiales[indice];
    if (!def) return false;
    if (def.cargas) return this.cargas[indice] > 0;   // con cargas: alcanza con que le quede una
    return this.enfriamientos[indice] === 0;
  }

  // deCombo = true si sale cortando un golpe (algunos especiales ahí se preparan más rápido)
  iniciarEspecial(indice, mundo, deCombo = false) {
    let def = this.pj.especiales[indice];
    if (!this.especialListo(indice)) return false;
    this.cambiarEstado('especial');
    // una copia con la preparación corta, para no cambiarle los números al personaje (como dict(def, ...) en Python)
    if (deCombo && def.preparacionCombo) def = Object.assign({}, def, { preparacion: def.preparacionCombo });
    this.especial = { def, indice, datos: { deCombo } };
    this.usosEspecial[indice]++;
    this.enfriamientosPropios[indice] = 0;   // arranca con la recarga normal
    this.conecto = false;
    if (def.cargas) {
      // gasta una carga; si no se estaba recargando ninguna, empieza a recargar
      this.cargas[indice]--;
      if (this.enfriamientos[indice] === 0) this.enfriamientos[indice] = this.enfriamientoDe(indice);
    } else {
      this.enfriamientos[indice] = this.enfriamientoDe(indice);
    }
    TIPOS_ESPECIAL[def.tipo].iniciar(this, def, mundo);
    Efectos.texto(this.x, this.y - 118, def.nombre, { tam: 16, color: '#ffe066', vida: 45, sube: 0.3 });
    return true;
  }

  iniciarEmote(indice) {
    const emote = this.pj.emotes && this.pj.emotes[indice];
    if (!emote) return;
    this.emoteIndice = indice;
    this.vx = 0;
    this.cambiarEstado('emote', emote.duracion);
    if (emote.alEmpezar) emote.alEmpezar(this);
  }

  // Lo que pasa con el tiempo en cada estado
  actualizarEstado(rival, mundo) {
    const f = this.frameEstado;
    switch (this.estado) {
      case 'ataque': {
        const at = this.ataque;
        if (at.cadaFrame) at.cadaFrame(this, f);   // efectos propios del golpe (el eructo de Alca)
        // Algunos golpes avanzan un poquito
        if (at.avance && f >= at.startup - 2 && f < at.startup + at.active) this.vx = this.mira * at.avance;
        else if (!this.enAire) this.vx *= 0.7;
        // Patada con dash: va en línea recta, en diagonal para abajo, hasta que pega o se le termina el envión
        if (at.dash) {
          if (f < at.startup + at.active) {
            this.vx = this.mira * at.dash.velocidad * (this.conecto ? 0.25 : 1);
            this.vy = at.dash.baja - CONFIG.GRAVEDAD;    // (la física le suma la gravedad después)
            this.dejaRastro = true;
          } else {
            this.vx *= 0.8;
          }
        }
        if (this.cortarGolpe(f, mundo)) return;
        // Combo: al terminar la parte activa, si pidió el siguiente y el golpe pegó (o lo bloquearon)
        if (this.comboPedido && this.conecto && f >= at.startup + at.active) {
          const corte = this.cortePedido;     // si ya apretó lo que viene después, no se pierde
          this.iniciarAtaque(at.siguiente);
          if (corte && (corte !== 'patada' || this.pj.combos.conPatada.includes(at.siguiente))) this.cortePedido = corte;
          return;
        }
        if (f >= at.startup + at.active + at.recovery) {
          this.cambiarEstado(this.enAire ? 'salto' : 'quieto');
        }
        break;
      }
      case 'especial': {
        const def = this.especial.def;
        const termino = TIPOS_ESPECIAL[def.tipo].actualizar(this, def, f, mundo);
        if (termino) {
          this.cambiarEstado(this.enAire ? 'salto' : 'quieto');
          if (def.alTerminar) def.alTerminar(this, rival);
        }
        break;
      }
      case 'dash': {
        const d = this.dash, datos = d.datos;
        this.golpeEspecial = null;
        if (f < datos.duracion && !this.conecto) {
          this.vx = d.dir * datos.velocidad * (1 - 0.4 * f / datos.duracion);   // arranca con todo y va frenando
          this.dejaRastro = true;
          if (datos.golpe) this.golpeEspecial = { hitbox: datos.hitbox, golpe: golpeConFuerza(this, datos.golpe) };
        } else {
          this.vx *= 0.6;
        }
        if (f >= datos.duracion + datos.recuperacion) { this.vx = 0; this.cambiarEstado('quieto'); }
        break;
      }
      case 'golpeado':
      case 'bloqueo':
        if (this.duracionEstado > 0 && f >= this.duracionEstado) this.cambiarEstado(this.agachado ? 'agachado' : 'quieto');
        break;
      case 'tambaleo':
        // si lo bloquearon en el aire, primero cae (aterrizar vuelve a poner frameEstado en 0)
        if (!this.enAire && f >= this.duracionEstado) this.cambiarEstado('quieto');
        break;
      case 'aturdido':
        this.vx *= 0.8;
        if (f % 14 === 0) Efectos.particula({ x: this.x + azar(-10, 10), y: this.y - 98, vx: azar(-0.4, 0.4), vy: -0.2, vida: 30, color: '#ffe066', tam: 3, forma: 'estrella' });
        if (f >= this.duracionEstado) this.cambiarEstado('quieto');
        break;
      case 'mareado':
        this.vx *= 0.8;
        if (f % 18 === 0) Efectos.particula({ x: this.x + azar(-10, 10), y: this.y - 98, vx: azar(-0.4, 0.4), vy: -0.2, vida: 36, color: '#ffe066', tam: 3, forma: 'estrella' });
        break;
      case 'caido':
        this.vx *= 0.8;
        if (f >= 40 && this.vida > 0) this.cambiarEstado('levantarse');
        break;
      case 'levantarse':
        if (f >= 14) {
          if (this.aturdirAlLevantarse > 0) {
            // se levanta todo mareado (estrellitas)
            this.cambiarEstado('aturdido', this.aturdirAlLevantarse);
            this.aturdirAlLevantarse = 0;
          } else {
            this.cambiarEstado('quieto');
          }
        }
        break;
      case 'agarrado':
        if (f > 240) this.cambiarEstado('quieto');   // por las dudas, nunca queda trabado
        break;
      case 'emote': {
        const emote = this.pj.emotes[this.emoteIndice];
        if (emote.cadaFrame) emote.cadaFrame(this, f);
        if (f >= this.duracionEstado) this.cambiarEstado('quieto');
        break;
      }
    }
  }

  aplicarFisica() {
    if (this.estado === 'agarrado' || this.estado === 'cinematica') return;
    // ¿Quedó flotando? Algunos especiales mueven al luchador a mano sin avisar que está en el
    // aire (Charlie colgado de la correa de Leroy). Si se lo cortan a mitad de camino, tiene
    // que caer: si no, se quedaba parado en el aire como arriba de un escalón.
    if (!this.enAire && this.y < CONFIG.SUELO && this.estado !== 'especial') this.enAire = true;
    if (this.enAire) {
      this.vy += CONFIG.GRAVEDAD;
      this.x += this.vx;
      this.y += this.vy;
      if (this.y >= CONFIG.SUELO) this.aterrizar();
    } else {
      this.x += this.vx;
      if (['golpeado', 'bloqueo', 'caido', 'aturdido', 'tambaleo'].includes(this.estado)) this.vx *= 0.86;
    }
    this.x = limitar(this.x, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);
  }

  aterrizar() {
    this.y = CONFIG.SUELO;
    this.vy = 0;
    this.enAire = false;
    this.dashAereoUsado = false;
    if (this.estado === 'volando') {
      Efectos.polvo(this.x, CONFIG.SUELO, 12);
      Efectos.sacudir(3, 8);
      Sonido.reproducir('caida');
      this.cambiarEstado(this.vida <= 0 ? 'ko' : 'caido');
    } else if (this.estado === 'salto' || (this.estado === 'ataque' && this.ataque.aire)) {
      Efectos.polvo(this.x, CONFIG.SUELO, 3);
      this.vx = 0;
      this.cambiarEstado('quieto');
    } else if (this.estado === 'tambaleo') {
      Efectos.polvo(this.x, CONFIG.SUELO, 3);
      this.vx = 0;
      this.frameEstado = 0;            // el tambaleo se cuenta entero desde que toca el piso
    }
  }

  // ------------------------------------------------------------
  //  Cajas de choque
  // ------------------------------------------------------------

  // HURTBOX: donde le pueden pegar. null = no se le puede pegar (está en el piso, etc.)
  hurtbox() {
    if (this.oculto) return null;
    // el dash para atrás es un esquive: los primeros frames no le pueden pegar
    if (this.estado === 'dash' && this.frameEstado < (this.dash.datos.invulnerable || 0)) return null;
    if (['caido', 'levantarse', 'ko', 'cinematica', 'entrada', 'victoria'].includes(this.estado)) return null;
    const c = this.pj.cuerpo;
    const bajo = this.estado === 'agachado' || (this.estado === 'bloqueo' && this.agachado) ||
                 (this.estado === 'ataque' && this.ataque.agachado);
    const alto = bajo ? c.altoAgachado : c.alto;
    return { x: this.x - c.ancho / 2, y: this.y - alto, w: c.ancho, h: alto };
  }

  // HITBOX: la parte que pega ahora mismo (o null)
  hitboxActiva() {
    let caja = null, golpe = null, alConectar = null;
    if (this.estado === 'ataque') {
      const at = this.ataque;
      const f = this.frameEstado;
      if (f >= at.startup && f < at.startup + at.active && !this.conecto) {
        caja = at.hitbox;
        golpe = Object.assign({}, at, { danio: Math.round(at.danio * this.fuerza) });
      }
    } else if ((this.estado === 'especial' || this.estado === 'dash') && this.golpeEspecial && !this.conecto) {
      caja = this.golpeEspecial.hitbox;
      golpe = this.golpeEspecial.golpe;
      alConectar = this.golpeEspecial.alConectar;
    }
    if (!caja) return null;
    // La caja está escrita "mirando a la derecha"; si mira a la izquierda, se da vuelta
    const x = this.mira === 1 ? this.x + caja.x : this.x - caja.x - caja.w;
    return { rect: { x, y: this.y + caja.y, w: caja.w, h: caja.h }, golpe, alConectar };
  }

  // ------------------------------------------------------------
  //  Recibir un golpe
  // ------------------------------------------------------------
  // FRENO: cuenta los golpes del combo y devuelve el golpe con el daño que corresponde.
  frenarCombo(golpe) {
    if (!ESTADOS_EN_COMBO.includes(this.estado)) this.comboRecibido = { golpes: 0, danio: 0, mareado: false };
    const c = this.comboRecibido;
    c.golpes++;
    const deMas = Math.max(0, c.golpes - FRENO_COMBO.golpesEnteros);
    const parte = Math.max(FRENO_COMBO.minimo, 1 - FRENO_COMBO.baja * deMas);
    const queda = Math.max(0, Math.floor(this.vidaMax * FRENO_COMBO.tope) - c.danio);
    const frenado = Object.assign({}, golpe, { danio: Math.min(queda, Math.round(golpe.danio * parte)) });
    c.danio += frenado.danio;
    // una sola mareada por combo: la segunda pega, pero no marea
    if (golpe.aturde || golpe.aturdeAlLevantarse) {
      if (c.mareado) { frenado.aturde = 0; frenado.aturdeAlLevantarse = 0; }
      c.mareado = true;
    }
    return frenado;
  }

  // Devuelve 'golpe', 'bloqueo' o 'nada'
  recibirGolpe(golpe, atacante, desdeX = atacante.x) {
    // pegaEnElPiso: golpes que rematan al que ya está tirado (el rodillazo de Quirce)
    const enElPiso = golpe.pegaEnElPiso && this.estado === 'caido';
    if (!this.hurtbox() && this.estado !== 'agarrado' && !enElPiso) return 'nada';
    const dir = desdeX < this.x ? 1 : -1;               // para dónde lo empuja
    const atras = dir === 1 ? 'der' : 'izq';             // "atrás" = alejarse de quien pega

    // ¿Puede bloquear?
    const puedeBloquear = ESTADOS_LIBRES.includes(this.estado) && !golpe.imbloqueable &&
                          Entrada.mantiene(this.jugador, atras) && !this.enAire;
    const alturaOk = (golpe.altura === 'bajo' && this.agachado) ||
                     (golpe.altura === 'alto' && !this.agachado) ||
                     (golpe.altura !== 'bajo' && golpe.altura !== 'alto');
    if (puedeBloquear && alturaOk && this.estado !== 'agarrado') {
      this.vida = Math.max(1, this.vida - Math.round(golpe.danio * 0.12));   // "daño de rasguño"
      this.cambiarEstado('bloqueo', golpe.blockstun || 10);
      this.vx = dir * (golpe.empuje || 2) * 0.7;
      return 'bloqueo';
    }

    // Le pegaron
    if (atacante.pj.combos) golpe = this.frenarCombo(golpe);
    // (si estaba en el aire por un especial, ej: Charlie colgado de la correa, cuenta como
    //  un golpe en el aire: sale volando y cae al piso)
    if (this.y < CONFIG.SUELO) this.enAire = true;
    this.vida = Math.max(0, this.vida - golpe.danio);
    if (golpe.aturdeAlLevantarse) this.aturdirAlLevantarse = golpe.aturdeAlLevantarse;
    this.mira = -dir;
    if (this.vida <= 0) {
      this.vy = -5; this.vx = dir * 3; this.enAire = true;
      this.cambiarEstado('volando');
    } else if (golpe.lanza || this.enAire) {
      this.vy = -(golpe.lanza || 4);
      this.vx = dir * (golpe.empuje || 2.5);
      this.enAire = true;
      this.cambiarEstado('volando');
    } else if (golpe.aturde) {
      this.vx = dir * (golpe.empuje || 1);
      this.cambiarEstado('aturdido', golpe.aturde);
    } else {
      this.vx = dir * (golpe.empuje || 2);
      this.cambiarEstado('golpeado', golpe.hitstun || 16);
    }
    return 'golpe';
  }

  // ¿Puede hacer algo distinto el jugador? (para la pantalla de "TERMINALO")
  estaLibre() {
    return ESTADOS_LIBRES.includes(this.estado);
  }
}

// ------------------------------------------------------------
//  Ayudas para las animaciones (fatalities, festejos)
// ------------------------------------------------------------

// Pose con nombre ('golpeado', 'volando', 'tumbado', 'mareado') que sirve
// tanto para humanos como para perros, más algunos cambios.
function poseDe(l, nombre, cambios = {}) {
  const tabla = l.pj.tipo === 'perro' ? POSES_PERRO : POSES_HUMANO;
  return Object.assign({}, tabla[nombre], cambios);
}

// Distancia "cómoda" entre los centros de dos personajes (para que no se encimen)
function distanciaCuerpos(a, b) {
  return (a.pj.cuerpo.ancho + b.pj.cuerpo.ancho) / 2;
}

// ------------------------------------------------------------
//  Dibujar un luchador (o un "actor" que se le parezca)
// ------------------------------------------------------------
function dibujarLuchador(ctx, l) {
  const pj = l.pj;
  // 1) ¿Qué pose? Primero la forzada por una animación, después la del personaje, y si no la base
  let pose = l.poseForzada;
  if (!pose && pj.poseExtra) pose = pj.poseExtra(l);
  if (!pose) pose = pj.tipo === 'perro' ? posePerroBase(l) : poseHumanaBase(l);
  if (l.oculto) return;                // lo desintegraron: no se dibuja nada

  // "Recorte": si está metido en el agua (reventada de Raquel), solo se ve de la
  // línea del agua para arriba. ctx.clip() hace que todo lo que se dibuje después
  // quede adentro del rectángulo (lo de abajo no aparece).
  if (l.recorteAgua !== undefined && l.recorteAgua !== null) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(l.x - 200, -1000, 400, 1000 + l.recorteAgua);
    ctx.clip();
  } else {
    // Sombra en el piso
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    const anchoSombra = pj.cuerpo.ancho * (l.apariencia.escalaSombra || 1) * 0.9;
    ctx.beginPath();
    ctx.ellipse(l.x, CONFIG.SUELO + 1, anchoSombra, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1b) El rastro del dash: siluetas claritas que se van borrando (van atrás del cuerpo)
  for (const r of l.rastro || []) {
    ctx.globalAlpha = 0.45 * r.vida / r.vidaMax;
    Sprites.dibujarImagen(ctx, r, r.archivo, r.giro, r.alturaGiro, '#bff3ff');
  }
  ctx.globalAlpha = 1;

  // 2) Dibujar con su rig
  const ap = l.apariencia;
  const dibujarCuerpo = (c) => {
    if (pj.tipo === 'perro') dibujarPerro(c, l.x, l.y, l.mira, pose, ap);
    else dibujarHumano(c, l.x, l.y, l.mira, pose, ap);
  };
  Remontada.dibujarAura(ctx, l);       // el fuego del que está remontando (va detrás del cuerpo)
  ctx.globalAlpha = l.alfa ?? 1;       // "??" = si no tiene alfa, usá 1
  if (Sprites.dibujar(ctx, l)) { /* tiene dibujo a mano para esta animación (ver sprites.js) */ }
  else if (ap.pixelArt) dibujarPixelado(ctx, l.x, l.y, 200, 150, ap, dibujarCuerpo);   // ver "MODO PIXEL ART" en dibujo.js
  else dibujarCuerpo(ctx);

  // 3) Cosas extra del personaje (plato de comida, etc.)
  if (pj.dibujarExtra) pj.dibujarExtra(ctx, l, pose);
  ctx.globalAlpha = 1;
  if (l.recorteAgua !== undefined && l.recorteAgua !== null) ctx.restore();

  // 4) Mareado: pajaritos pitogüé dando vueltas sobre la cabeza
  if (pose.pajaritos) dibujarPajaritos(ctx, l);
}

// ------------------------------------------------------------
//  Pajaritos del mareo: tres pitogüés (benteveos) que dan vueltas
// ------------------------------------------------------------
function dibujarPajaritos(ctx, l) {
  const pj = l.pj;
  const esPerro = pj.tipo === 'perro' && !pj.sprites;   // Rocky con dibujos está parado en 2 patas
  // centro de la cabeza (el perro tiene la cabeza adelante, no arriba del centro)
  const cx = l.x + (esPerro ? l.mira * pj.cuerpo.ancho * 0.38 : l.mira * 3);
  const cy = l.y - pj.cuerpo.alto * (esPerro ? 1.05 : 1) - 6;
  const t = (l.frameEstado || 0) * 0.07;
  // primero los de atrás (más chiquitos), después los de adelante
  const pajaros = [0, 1, 2].map((i) => {
    const ang = t + i * (Math.PI * 2 / 3);
    return { x: cx + Math.cos(ang) * 18, y: cy + Math.sin(ang) * 5, adelante: Math.sin(ang), dir: -Math.sin(ang) >= 0 ? 1 : -1 };
  }).sort((a, b) => a.adelante - b.adelante);
  for (const p of pajaros) dibujarPitogue(ctx, p.x, p.y, p.dir, 1.4 + p.adelante * 0.25, (l.frameEstado || 0) + p.x);
}

// Un pitogüé: panza amarilla, lomo marrón, cabeza negra con la ceja blanca.
// dir = 1 vuela a la derecha, -1 a la izquierda. aleteo cambia con el tiempo.
function dibujarPitogue(ctx, x, y, dir, tam, tiempo) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * tam, tam);
  const ala = Math.sin(tiempo * 0.6) > 0;          // ala arriba / abajo
  const tinta = '#1a120c';
  // cola
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-7, -1.5); ctx.lineTo(-7, 1.5); ctx.closePath(); ctx.fill();
  // cuerpo: lomo marrón arriba, panza amarilla abajo
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.6, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffd21f';
  ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.6, 0, 0, Math.PI); ctx.fill();
  // cabeza: negra, con la ceja blanca y la garganta blanca
  ctx.fillStyle = tinta;
  ctx.beginPath(); ctx.arc(3.6, -1.8, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2.2, -2.4, 3.2, 0.7);                 // ceja blanca
  ctx.fillRect(3.4, -0.6, 1.6, 0.8);                 // garganta blanca
  // pico
  ctx.fillStyle = tinta;
  ctx.beginPath(); ctx.moveTo(5.4, -2); ctx.lineTo(7.4, -1.6); ctx.lineTo(5.4, -1.1); ctx.closePath(); ctx.fill();
  // ala (marrón rojiza) que aletea
  ctx.fillStyle = '#a0642c';
  ctx.beginPath();
  ctx.moveTo(-1.5, -0.5);
  ctx.lineTo(1.5, -0.5);
  ctx.lineTo(-0.5, ala ? -4.5 : 2.5);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
