// ============================================================
//  pelea.js  -  la pelea: rounds, golpes, K.O., fatality y victoria
// ============================================================
//
//  La pelea pasa por FASES (otra máquina de estados, pero de la pelea entera):
//
//   entrada   -> animación de entrada de cada personaje (solo en el round 1)
//   anuncio   -> "ROUND 1" ... "¡A PELEAR!"
//   pelea     -> se pelea de verdad
//   relevo    -> (2 contra 2 y 3 contra 3) cayó uno y entra su compañero
//   (con equipos, en la pelea también se puede LLAMAR a un compañero del
//    banco para que tire un especial: ver motor/companero.js)
//   remontada -> (1 contra 1) Alca iba a perder 2 a 0 y se levanta: ver motor/remontada.js
//   ko        -> alguien ganó el round (cámara lenta)
//   terminalo -> último round: el perdedor queda mareado y el ganador
//                puede hacer la FATALITY (Especial 1 + Especial 2 juntos)
//   fatality  -> la animación de la fatality
//   victoria  -> festejo del ganador
//   resultado -> menú: revancha / elegir personajes
//
//  Este objeto también es el "mundo" que reciben los luchadores:
//  ahí encuentran a su rival y la lista de entidades (botellas, perros...).
//
//  EQUIPOS: cada lado es una lista de luchadores (1 en "1 contra 1", 2 en
//  "2 contra 2", 3 en "3 contra 3"). l1 y l2 son siempre los que están
//  peleando AHORA. Con equipos es por relevos: cuando uno cae, entra el
//  siguiente de su lista con la vida llena, y el que ganó sigue con la vida
//  que le quedó. Pierde el equipo que se queda sin luchadores.
//
//  REVENTADA CON EQUIPOS: la hace el que voltea al ÚLTIMO rival, sea el
//  primero, el segundo o el tercero de su equipo (el que esté peleando en
//  ese momento). Ver terminarRound: el ganador es siempre l1 o l2.

// Menú del final de la pelea
const OPCIONES_RESULTADO = ['Revancha', 'Elegir personajes', 'Cambiar modo'];

const OPCIONES_PAUSA = ['Seguir', 'Combos', 'Elegir personajes', 'Menú principal'];

const PantallaPelea = {

  // ----------------------------------------------------------
  //  Arranque
  // ----------------------------------------------------------
  iniciar(datos) {
    this.datos = datos;   // lo guardamos para la revancha
    // datos = { equipo1: [personajes], equipo2: [personajes], modo, escenario }
    // (también acepta el formato viejo { pj1, pj2 })
    const equipo1 = datos.equipo1 || [datos.pj1];
    const equipo2 = datos.equipo2 || [datos.pj2];
    this.modo = datos.modo || { rival: 'jugadores', porEquipo: equipo1.length };
    // Si el equipo 2 tiene un personaje que también está en el equipo 1, usa otros colores
    const repetido = (pj) => equipo1.some((otro) => otro.id === pj.id);
    this.equipos = {
      1: equipo1.map((pj) => new Luchador(1, pj, 150, 1, false)),
      2: equipo2.map((pj) => new Luchador(2, pj, 330, -1, repetido(pj))),
    };
    this.porEquipos = equipo1.length > 1 || equipo2.length > 1;
    // Con equipos se juega UN round largo (ver config.js)
    this.roundsParaGanar = this.porEquipos ? CONFIG.ROUNDS_2V2 : CONFIG.ROUNDS_PARA_GANAR;
    this.rondas = { 1: 0, 2: 0 };   // rounds ganados por cada lado
    // La CPU maneja al jugador 2 si se eligió "Contra la CPU"
    if (this.modo.rival === 'cpu') CPU.empezar(this.modo.dificultad); else CPU.apagar();
    this.escenario = datos.escenario || Opciones.escenarioPreferido();
    this.escenarioAntesDelAgua = null;   // se eligió en pantallas/escenario.js
    this.remontadaUsada = { 1: false, 2: false };   // la segunda oportunidad es una sola por pelea
    this.round = 1;
    this.tiempo = 0;
    this.pausa = false;
    this.viendoCombos = false;   // la lista de combos abierta desde la pausa
    this.opcionMenu = 0;
    this.iniciarRound(true);
  },

  iniciarRound(conEntrada) {
    Efectos.limpiar();
    // la reventada de Raquel cambia al río: si quedó cambiado, volvemos al escenario de la pelea
    if (this.escenarioAntesDelAgua) { this.escenario = this.escenarioAntesDelAgua; this.escenarioAntesDelAgua = null; }
    this.entidades = [];
    this.remontada = null;                  // la segunda oportunidad que está en marcha (motor/remontada.js)
    this.refuerzos = { 1: null, 2: null };  // los ayudantes del 3 contra 3
    Companero.empezar(this);   // nadie ayudando y la espera para llamar al compañero desde cero
    // Cada round arranca con todos los del equipo sanos y el primero de cada lista peleando
    for (const l of this.equipos[1]) l.reiniciar(150, 1);
    for (const l of this.equipos[2]) l.reiniciar(330, -1);
    this.l1 = this.equipos[1][0];
    this.l2 = this.equipos[2][0];
    this.luchadores = [this.l1, this.l2];
    CPU.reiniciar();
    Camara.seguir(this.l1, this.l2, true);   // la cámara arranca centrada entre los dos
    for (const l of this.luchadores) l.apariencia = this.aparienciaOriginal(l);
    this.reloj = this.tiempoDeRound() * CONFIG.FPS;
    this.congelar = 0;
    this.ganadorRound = null;
    this.fatalityHecha = false;
    this.controlesActivos = false;
    if (conEntrada) {
      this.cambiarFase('entrada');
      for (const l of this.luchadores) {
        l.cambiarEstado('entrada');
        if (l.pj.entrada && l.pj.entrada.alEmpezar) l.pj.entrada.alEmpezar(l, this);
      }
    } else {
      this.cambiarFase('anuncio');
    }
  },

  // Segundos que dura el round: más luchadores, más tiempo
  tiempoDeRound() {
    const cantidad = Math.max(this.equipos[1].length, this.equipos[2].length);
    if (cantidad >= 3) return CONFIG.TIEMPO_ROUND_3V3;
    if (cantidad === 2) return CONFIG.TIEMPO_ROUND_2V2;
    return CONFIG.TIEMPO_ROUND;
  },

  aparienciaOriginal(l) {
    const alternativo = l.jugador === 2 && this.equipos[1].some((otro) => otro.pj.id === l.pj.id);
    return Object.assign({}, l.pj.apariencia, alternativo ? l.pj.aparienciaAlternativa : {});
  },

  cambiarFase(fase) {
    this.fase = fase;
    this.frameFase = 0;
  },

  // Lo usan los luchadores y especiales para encontrar al otro
  // (miramos el número de jugador y no el luchador, porque en 2 contra 2
  //  una botella puede ser de un compañero que ya cayó)
  rivalDe(l) {
    return l.jugador === 1 ? this.l2 : this.l1;
  },

  esRoundFinal() {
    const ultimo = this.roundsParaGanar - 1;
    return this.rondas[1] === ultimo && this.rondas[2] === ultimo;
  },

  // ¿Al equipo de este luchador le queda alguien para entrar?
  siguienteDe(l) {
    const equipo = this.equipos[l.jugador];
    return equipo[equipo.indexOf(l) + 1] || null;
  },

  // Vida que le queda a todo un equipo (de 0 a 1), para cuando se acaba el tiempo
  vidaDeEquipo(j) {
    const equipo = this.equipos[j];
    const desde = equipo.indexOf(j === 1 ? this.l1 : this.l2);
    let vida = 0, total = 0;
    equipo.forEach((l, i) => { total += l.vidaMax; if (i >= desde) vida += l.vida; });
    return vida / total;
  },

  // ----------------------------------------------------------
  //  Cada frame
  // ----------------------------------------------------------
  actualizar() {
    this.tiempo++;

    // Lista de combos abierta (va antes que la pausa: ahí Esc cierra la lista, no la pausa)
    if (this.viendoCombos) { PantallaCombos.actualizar(); return; }

    // Pausa (Esc o Share del joystick)
    if (Entrada.usarPausa() && ['pelea', 'anuncio', 'terminalo'].includes(this.fase)) {
      this.pausa = !this.pausa;
      this.opcionMenu = 0;
    }
    if (this.pausa) { this.actualizarMenuPausa(); return; }

    // Contra la CPU: la computadora "aprieta" los botones del jugador 2 (ver motor/cpu.js)
    CPU.pensar(this);

    Efectos.actualizar();

    // "Hitstop": al pegar, todo se congela unos frames para que el golpe se sienta
    if (this.congelar > 0) {
      // (pero si justo ahí apretaron para seguir el combo, lo anotamos: si no, se perdería)
      if (this.fase === 'pelea') for (const l of this.luchadores) if (!l.sinControl) l.anotarCorte();
      this.congelar--;
      return;
    }

    this.frameFase++;
    const f = this.frameFase;

    switch (this.fase) {
      case 'entrada': this.faseEntrada(f); break;
      case 'anuncio': this.faseAnuncio(f); break;
      case 'pelea': this.fasePelea(); break;
      case 'relevo': this.faseRelevo(f); break;
      case 'remontada': Remontada.actualizarFase(this, f); break;
      case 'ko': this.faseKO(f); break;
      case 'terminalo': this.faseTerminalo(f); break;
      case 'fatality': this.faseFatality(f); break;
      case 'victoria': this.faseVictoria(f); break;
      case 'resultado': this.faseResultado(); break;
    }
    this.moverCamara();
  },

  // La cámara va siguiendo el punto medio entre los dos que pelean.
  // En la reventada se aleja para que se vea todo (ganador, rival y ayudantes), y
  // recién cuando terminó (festejo) se acerca solo al que ganó.
  moverCamara() {
    if (this.fase === 'fatality') {
      const ganador = this.ganadorRound, perdedor = this.rivalDe(ganador);
      const cosas = [ganador];
      if (!perdedor.oculto) cosas.push(perdedor);
      for (const e of this.entidades) if ((e instanceof Actor || e.enCamara) && !e.oculto) cosas.push(e);
      for (const l of Companero.luchadoresAyudando(this)) if (!l.oculto) cosas.push(l);
      Camara.encuadrar(cosas);
    } else if ((this.fase === 'victoria' || this.fase === 'resultado') && this.ganadorRound) {
      // festejo: solo el ganador (y los que festejan con él, ej: Metralleta acariciando a Rocky)
      const cosas = [this.ganadorRound];
      for (const e of this.entidades) if (e instanceof Actor && !e.oculto) cosas.push(e);
      Camara.encuadrar(cosas);
    } else {
      Camara.seguir(this.l1, this.l2);
    }
  },

  faseEntrada(f) {
    let terminaron = true;
    for (const l of this.luchadores) {
      const entrada = l.pj.entrada;
      if (entrada && l.frameEstado < entrada.duracion) {
        if (entrada.cadaFrame) entrada.cadaFrame(l, l.frameEstado);
        l.frameEstado++;
        terminaron = false;
      }
    }
    this.moverEntidades();
    // Se puede saltear con START
    const saltear = f > 20 && Entrada.algunoApreto('start');
    if (terminaron || saltear) {
      for (const l of this.luchadores) {
        // si la entrada lo movió (ej: Raquel llega montada en Rocky), lo deja en su lugar
        if (l.pj.entrada && l.pj.entrada.alTerminar) l.pj.entrada.alTerminar(l);
        l.apariencia = this.aparienciaOriginal(l);
        l.cambiarEstado('quieto');
      }
      Efectos.limpiar();
      this.entidades = [];
      this.cambiarFase('anuncio');
    }
  },

  faseAnuncio(f) {
    if (f === 1) Sonido.reproducir('anuncio');
    if (f === 75) Sonido.reproducir('pelea');
    this.controlesActivos = false;
    for (const l of this.luchadores) l.actualizar(this);
    if (f >= 110) this.cambiarFase('pelea');
  },

  fasePelea() {
    this.controlesActivos = true;
    for (const l of this.luchadores) l.actualizar(this);
    // Con equipos: ¿alguno llamó a un compañero? (E / U / R2)
    for (const j of [1, 2]) if (Entrada.apreto(j, 'companero')) Companero.llamar(this, j);
    Companero.actualizar(this);
    Remontada.actualizar(this);
    this.moverEntidades();
    this.resolverGolpes();
    this.separarCuerpos();
    Camara.limitarLuchadores(this.l1, this.l2);   // no se pueden ir más lejos de lo que ve la cámara

    const remontando = this.l1.vidaPorFrame || this.l2.vidaPorFrame;
    if (this.reloj > 0 && !remontando) this.reloj--;   // en la remontada el tiempo es la vida: el reloj se para

    // ¿Cayó alguno? Con equipos, si le queda compañero, entra el compañero
    // y la pelea sigue. "Afuera" = cayó y no le queda nadie.
    const muerto1 = this.l1.vida <= 0, muerto2 = this.l2.vida <= 0;
    const afuera1 = muerto1 && !this.siguienteDe(this.l1);
    const afuera2 = muerto2 && !this.siguienteDe(this.l2);
    if ((muerto1 || muerto2) && !afuera1 && !afuera2) {
      this.empezarRelevo(muerto1, muerto2);
      return;
    }

    // ¿Terminó el round?
    if (afuera1 || afuera2 || this.reloj <= 0) {
      let ganador = null;
      if (afuera1 && !afuera2) ganador = this.l2;
      else if (afuera2 && !afuera1) ganador = this.l1;
      else if (!afuera1 && !afuera2) {
        // se acabó el tiempo: gana el que tiene más vida (en porcentaje, sumando a todo el equipo)
        const p1 = this.vidaDeEquipo(1), p2 = this.vidaDeEquipo(2);
        if (p1 > p2) ganador = this.l1; else if (p2 > p1) ganador = this.l2;
      }
      const porTiempo = this.reloj <= 0 && !afuera1 && !afuera2;
      // ¿El que cayó tiene una segunda oportunidad?
      if (ganador && !porTiempo && Remontada.puedeSalir(this, this.rivalDe(ganador))) {
        Remontada.empezar(this, this.rivalDe(ganador));
        return;
      }
      this.terminarRound(ganador, porTiempo);
    }
  },

  // ----------------------------------------------------------
  //  Relevo (2 contra 2 y 3 contra 3): cayó uno y entra su compañero
  // ----------------------------------------------------------
  empezarRelevo(muerto1, muerto2) {
    this.controlesActivos = false;
    Companero.limpiar(this);   // si había un compañero ayudando, se va (capaz es el que entra ahora)
    this.relevos = [];   // los que tienen que salir
    if (muerto1) this.relevos.push(this.l1);
    if (muerto2) this.relevos.push(this.l2);
    Sonido.reproducir('ko');
    Efectos.sacudir(5, 20);
    this.cambiarFase('relevo');
  },

  faseRelevo(f) {
    // Primero cámara lenta mientras el que perdió sale volando (como en el K.O.)
    if (f < 50 && f % 2 === 0) return;
    if (f < 100) {
      for (const l of this.luchadores) l.actualizar(this);
      this.moverEntidades();
      return;
    }
    if (f === 100) {
      // Sale el que cayó y entra el compañero, cayendo desde arriba por su lado
      this.entidades = [];
      for (const caido of this.relevos) {
        const nuevo = this.siguienteDe(caido);
        const rival = this.rivalDe(caido);
        const lado = Math.sign(caido.x - rival.x) || (caido.jugador === 1 ? -1 : 1);
        const x = limitar(rival.x + lado * 120, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);
        nuevo.reiniciar(x, x < rival.x ? 1 : -1);
        nuevo.apariencia = this.aparienciaOriginal(nuevo);
        nuevo.y = CONFIG.SUELO - 120;
        nuevo.enAire = true;
        nuevo.cambiarEstado('salto');
        if (caido.jugador === 1) this.l1 = nuevo; else this.l2 = nuevo;
        Efectos.texto(CONFIG.ANCHO / 2, 90, `¡ENTRA ${nuevo.pj.nombre.toUpperCase()}!`, { tam: 56, vida: 90, fijo: true, color: '#ffd23a', sube: 0 });
      }
      this.luchadores = [this.l1, this.l2];
      // ¿Quedó solo contra un equipo entero? (Alca entra serio y con boost)
      this.entraSerio = this.relevos.map((caido) => (caido.jugador === 1 ? this.l1 : this.l2)).find((l) => Remontada.alEntrar(this, l));
      // el que se quedó vuelve a su guardia
      for (const l of this.luchadores) {
        if (!this.relevos.includes(l) && !l.enAire && l.vida > 0) { l.vx = 0; l.cambiarEstado('quieto'); }
      }
      CPU.reiniciar();
      Sonido.reproducir('anuncio');
    }
    for (const l of this.luchadores) l.actualizar(this);
    this.separarCuerpos();
    const serio = this.entraSerio;
    if (serio && f === 135) Remontada.peinarse(serio, serio.pj.remontada.fraseEquipo, 85);
    if (f >= (serio ? 220 : 150) && !this.l1.enAire && !this.l2.enAire) {
      if (serio) serio.cambiarEstado('quieto');
      Efectos.texto(CONFIG.ANCHO / 2, 130, '¡A PELEAR!', { tam: 64, vida: 45, fijo: true, color: '#ffd23a', sube: 0 });
      Sonido.reproducir('pelea');
      this.cambiarFase('pelea');
    }
  },

  terminarRound(ganador, porTiempo) {
    this.controlesActivos = false;
    Companero.limpiar(this);
    this.remontada = null;
    this.ganadorRound = ganador;
    this.porTiempo = porTiempo;
    if (ganador) this.rondas[ganador.jugador]++;
    const perdedor = ganador ? this.rivalDe(ganador) : null;
    const terminaPartido = ganador && this.rondas[ganador.jugador] >= this.roundsParaGanar;

    if (terminaPartido && perdedor.vida <= 0 && perdedor.pj) {
      // Último round: el perdedor queda mareado esperando la fatality
      perdedor.vida = 0;
      perdedor.vx = 0;
      perdedor.cambiarEstado('mareado');
      perdedor.sinControl = true;
      Sonido.reproducir('ko');
      this.cambiarFase('terminalo');
    } else {
      Sonido.reproducir('ko');
      Efectos.sacudir(5, 20);
      this.cambiarFase('ko');
    }
  },

  faseKO(f) {
    // cámara lenta: actualiza 1 de cada 2 frames al principio
    if (f < 60 && f % 2 === 0) return;
    for (const l of this.luchadores) l.actualizar(this);
    this.moverEntidades();
    if (f >= 170) {
      const ganador = this.ganadorRound;
      if (ganador && this.rondas[ganador.jugador] >= this.roundsParaGanar) {
        this.empezarVictoria(ganador);
      } else {
        this.round++;
        this.iniciarRound(false);
      }
    }
  },

  faseTerminalo(f) {
    const ganador = this.ganadorRound;
    const perdedor = this.rivalDe(ganador);

    // ¿Hizo la fatality? (Especial 1 + Especial 2 apretados a la vez)
    const j = ganador.jugador;
    const combinacion = Entrada.mantiene(j, 'especial1') && Entrada.mantiene(j, 'especial2');
    if (combinacion && ganador.estaLibre() && perdedor.estado === 'mareado' && !perdedor.enAire) {
      this.empezarFatality(ganador, perdedor);
      return;
    }

    this.controlesActivos = true;
    ganador.sinEspeciales = true;
    ganador.actualizar(this);
    perdedor.actualizar(this);
    this.moverEntidades();
    // el primer segundo no cuentan los golpes (así un golpe o una botella que ya venía
    // en camino no le arruina la reventada a nadie, ni a la CPU)
    if (f > 60) this.resolverGolpes();
    this.separarCuerpos();
    Camara.limitarLuchadores(this.l1, this.l2);   // no se pueden ir más lejos de lo que ve la cámara
    // Si le pegó normal, o se acabó el tiempo, se cae y listo
    if (perdedor.estado !== 'mareado' || f > 300) {
      if (perdedor.estado === 'mareado') { perdedor.vy = -3; perdedor.enAire = true; perdedor.cambiarEstado('volando'); }
      this.cambiarFase('ko');
      this.frameFase = 60;
    }
  },

  empezarFatality(ganador, perdedor) {
    this.controlesActivos = false;
    Efectos.limpiar();
    this.entidades = [];
    Sonido.reproducir('fatality');
    for (const l of [ganador, perdedor]) {
      l.cambiarEstado('cinematica');
      l.vx = 0; l.vy = 0;
      l.poseForzada = null;
      l.spriteForzado = null;
      l.datosAnimacion = {};
      l.enfriamientos = [0, 0];
      l.recorteAgua = null;
    }
    perdedor.y = CONFIG.SUELO;
    perdedor.poseForzada = Object.assign({}, perdedor.pj.tipo === 'perro' ? POSES_PERRO.mareado : POSES_HUMANO.mareado);
    this.fatalityHecha = true;
    this.cambiarFase('fatality');
  },

  faseFatality(f) {
    const ganador = this.ganadorRound;
    const perdedor = this.rivalDe(ganador);
    const fatality = ganador.pj.fatality;
    ganador.frameEstado++;
    perdedor.frameEstado++;
    this.moverEntidades();
    const termino = fatality.actualizar(ganador, perdedor, f - 1, this);
    if (termino || f > 700) {
      this.empezarVictoria(ganador);
    }
  },

  empezarVictoria(ganador) {
    const perdedor = this.rivalDe(ganador);
    this.entidades = this.entidades.filter((e) => !(e instanceof Actor || e.soloReventada));
    if (!this.fatalityHecha && perdedor.estado !== 'ko') {
      perdedor.cambiarEstado('ko');
      perdedor.y = CONFIG.SUELO;
    }
    ganador.poseForzada = null;
    ganador.spriteForzado = null;
    ganador.vx = 0;
    ganador.y = CONFIG.SUELO;
    ganador.enAire = false;
    ganador.datosAnimacion = {};
    ganador.cambiarEstado('victoria');
    if (ganador.pj.victoria && ganador.pj.victoria.alEmpezar) ganador.pj.victoria.alEmpezar(ganador, this);
    Sonido.reproducir('festejo');
    this.cambiarFase('victoria');
  },

  faseVictoria(f) {
    const ganador = this.ganadorRound;
    const v = ganador.pj.victoria;
    if (v && v.cadaFrame && ganador.frameEstado < v.duracion) v.cadaFrame(ganador, ganador.frameEstado, this);
    ganador.frameEstado++;
    this.moverEntidades();
    if (f > ((v && v.duracion) || 120) + 30 || (f > 40 && Entrada.algunoApreto('start'))) {
      this.opcionMenu = 0;
      this.cambiarFase('resultado');
    }
  },

  faseResultado() {
    const ganador = this.ganadorRound;
    if (ganador.pj.victoria) ganador.frameEstado = Math.min(ganador.frameEstado + 1, ganador.pj.victoria.duracion - 1);
    this.moverEntidades();
    const cantidad = OPCIONES_RESULTADO.length;
    if (Entrada.algunoApreto('arriba')) { this.opcionMenu = (this.opcionMenu + cantidad - 1) % cantidad; Sonido.reproducir('mover'); }
    if (Entrada.algunoApreto('abajo')) { this.opcionMenu = (this.opcionMenu + 1) % cantidad; Sonido.reproducir('mover'); }
    if (Entrada.algunoApreto('golpe') || Entrada.algunoApreto('start')) {
      Sonido.reproducir('elegir');
      if (this.opcionMenu === 0) this.iniciar(this.datos);                 // revancha: mismos personajes y modo
      else if (this.opcionMenu === 1) Juego.irA(PantallaSeleccion, this.modo);
      else Juego.irA(PantallaModos, this.modo);
    }
  },

  actualizarMenuPausa() {
    const n = OPCIONES_PAUSA.length;
    if (Entrada.algunoApreto('arriba')) { this.opcionMenu = (this.opcionMenu + n - 1) % n; Sonido.reproducir('mover'); }
    if (Entrada.algunoApreto('abajo')) { this.opcionMenu = (this.opcionMenu + 1) % n; Sonido.reproducir('mover'); }
    if (Entrada.algunoApreto('golpe') || Entrada.algunoApreto('start')) {
      if (this.opcionMenu === 0) this.pausa = false;
      else if (this.opcionMenu === 1) this.abrirCombos();
      else if (this.opcionMenu === 2) Juego.irA(PantallaSeleccion, this.modo);
      else Juego.irA(PantallaTitulo);
    }
  },

  // Combos del equipo del que apretó el botón (contra la CPU, siempre el jugador 1).
  // No usamos Juego.irA porque al volver arrancaría la pelea de cero: la lista se
  // dibuja encima de la pelea, que sigue en pausa abajo.
  abrirCombos() {
    const apreto2 = Entrada.apreto(2, 'golpe') || Entrada.apreto(2, 'start');
    const j = apreto2 && this.modo.rival !== 'cpu' ? 2 : 1;
    // Set saca los repetidos (como set() de Python), por si eligió dos veces al mismo
    const personajes = [...new Set(this.equipos[j].map((l) => l.pj))];
    Sonido.reproducir('elegir');
    this.viendoCombos = true;
    PantallaCombos.iniciar({
      personajes,
      cursor: personajes.indexOf((j === 1 ? this.l1 : this.l2).pj),   // arranca en el que está peleando
      enPausa: true,
      alVolver: () => { this.viendoCombos = false; },
    });
  },

  // ----------------------------------------------------------
  //  Choques
  // ----------------------------------------------------------
  moverEntidades() {
    for (const e of this.entidades) e.actualizar(this);
    this.entidades = this.entidades.filter((e) => e.vivo);
  },

  resolverGolpes() {
    // 1) Golpes de los luchadores (y de los compañeros que vinieron a ayudar)
    for (const atacante of [...this.luchadores, ...Companero.luchadoresAyudando(this)]) {
      const victima = this.rivalDe(atacante);
      const hb = atacante.hitboxActiva();
      const hurt = victima.hurtbox();
      if (!hb || !hurt || !rectsSeTocan(hb.rect, hurt)) continue;

      atacante.conecto = true;
      if (hb.golpe.agarre) {
        // Un agarre solo funciona si el rival está parado en el piso
        if (!victima.enAire && !['agarrado', 'volando'].includes(victima.estado)) hb.alConectar(victima);
        else atacante.conecto = false;
        continue;
      }
      const resultado = victima.recibirGolpe(hb.golpe, atacante);
      atacante.entro = resultado === 'golpe';
      if (resultado !== 'nada' && hb.alConectar) hb.alConectar(victima);
      if (resultado === 'golpe' && hb.golpe.garra) Efectos.rasguno(victima, atacante.mira, hb.golpe.garra);   // le quedan marcadas las garras
      if (resultado === 'bloqueo' && hb.golpe.rebote) atacante.rebotar(hb.golpe.rebote);   // chocó contra el bloqueo
      this.efectosDeGolpe(resultado, hb.golpe, hb.rect, hurt);
    }

    // 2) Golpes de las entidades (botellas, perros)
    for (const e of this.entidades) {
      const caja = e.hitbox();
      if (!caja || !e.golpe) continue;
      const victima = this.rivalDe(e.dueno);
      // pegaEnElPiso: también le da al que está tirado (la estrella de El Cuervo). Ahí la caja es la del cuerpo acostado
      const tirado = e.golpe.pegaEnElPiso && victima.estado === 'caido';
      const hurt = tirado ? { x: victima.x - 30, y: victima.y - 18, w: 60, h: 18 } : victima.hurtbox();
      if (!hurt || !rectsSeTocan(caja, hurt)) continue;
      // Empuja en la dirección en la que viaja la entidad
      const sentido = e.direccion || Math.sign(e.vx) || 1;
      const resultado = victima.recibirGolpe(e.golpe, e.dueno, victima.x - sentido * 10);
      e.alPegar(victima);
      this.efectosDeGolpe(resultado, e.golpe, caja, hurt);
    }
  },

  efectosDeGolpe(resultado, golpe, caja, hurt) {
    if (resultado === 'nada') return;
    // El punto del choque: el medio de la zona donde se tocan las dos cajas
    const x = (Math.max(caja.x, hurt.x) + Math.min(caja.x + caja.w, hurt.x + hurt.w)) / 2;
    const y = (Math.max(caja.y, hurt.y) + Math.min(caja.y + caja.h, hurt.y + hurt.h)) / 2;
    if (resultado === 'bloqueo') {
      Sonido.reproducir('bloqueo');
      Efectos.chispas(x, y, '#9fd8ff', 6);
      this.congelar = 3;
    } else {
      const fuerte = golpe.danio >= 60;
      Sonido.reproducir(fuerte ? 'golpeFuerte' : 'golpe');
      Efectos.chispas(x, y, fuerte ? '#ffcc33' : '#fff6a0', fuerte ? 14 : 8);
      this.congelar = fuerte ? 7 : 4;
      if (fuerte) Efectos.sacudir(3, 8);
      if (golpe.aturde) Efectos.texto(x, y - 20, '¡MAREADO!', { tam: 20, color: '#ffe066' });
    }
  },

  // Los cuerpos no se atraviesan: si se pisan, se empujan
  separarCuerpos() {
    const a = this.l1, b = this.l2;
    const quietos = ['caido', 'ko', 'cinematica', 'agarrado', 'levantarse'];
    if (quietos.includes(a.estado) || quietos.includes(b.estado)) return;
    const ha = a.hurtbox(), hb = b.hurtbox();
    if (!ha || !hb) return;
    const seTocanEnAltura = ha.y < hb.y + hb.h && ha.y + ha.h > hb.y;
    const distanciaMinima = (a.pj.cuerpo.ancho + b.pj.cuerpo.ancho) / 2 * 0.95;
    const dx = b.x - a.x;
    if (seTocanEnAltura && Math.abs(dx) < distanciaMinima) {
      const empuje = (distanciaMinima - Math.abs(dx)) / 2;
      const s = dx === 0 ? (a.mira === 1 ? 1 : -1) : Math.sign(dx);
      a.x -= s * empuje;
      b.x += s * empuje;
      // Si uno está contra la pared, empujamos todo al otro
      for (const [l, otro, signo] of [[a, b, -s], [b, a, s]]) {
        if (l.x < CONFIG.BORDE_IZQ || l.x > CONFIG.BORDE_DER) {
          const exceso = l.x < CONFIG.BORDE_IZQ ? CONFIG.BORDE_IZQ - l.x : CONFIG.BORDE_DER - l.x;
          l.x += exceso;
          otro.x += exceso;
        }
      }
    }
  },

  // ----------------------------------------------------------
  //  Dibujo
  // ----------------------------------------------------------
  dibujar(ctx) {
    const E = CONFIG.ESCALA;
    const temblor = Efectos.desplazamientoTemblor();

    // ---- El mundo (en coordenadas de 480x270, agrandadas x2 y con el zoom de la cámara) ----
    // Movemos todo para que el borde de la cámara quede en el borde de la pantalla
    // y agrandamos con el zoom (ver motor/camara.js).
    const Z = Camara.zoom;
    ponerEscala(ctx, E * Z, (temblor.x - Camara.x * Z) * E, (temblor.y - Camara.y * Z) * E);
    this.escenario.dibujarFondo(ctx, this.tiempo);
    Remontada.dibujarFondo(ctx, this);

    // El que está atacando se dibuja adelante
    // (alFrente: una cinemática puede pedir que alguien vaya adelante, ej: la tabla de Raquel)
    const adelante = (l) => (l.alFrente || ['ataque', 'especial', 'dash'].includes(l.estado) ? 1 : 0);
    const orden = [this.l1, this.l2].sort((a, b) => adelante(a) - adelante(b));
    const atras = (e) => e instanceof Actor || e.atras;   // van detrás de los luchadores (ej: Miku en la reventada de Quirce)
    for (const e of this.entidades) if (atras(e)) e.dibujar(ctx);
    for (const l of Companero.luchadoresAyudando(this)) if (!l.oculto) dibujarLuchador(ctx, l);   // atrás de los que pelean
    for (const l of orden) {
      if (l.x < -100 || l.x > CONFIG.ANCHO + 100) continue;
      dibujarLuchador(ctx, l);
    }
    for (const e of this.entidades) if (!atras(e)) e.dibujar(ctx);
    Efectos.dibujarParticulas(ctx);
    this.escenario.dibujarFrente(ctx, this.tiempo);
    if (CONFIG.DEBUG) this.dibujarCajas(ctx);

    // ---- Interfaz (en coordenadas de pantalla 960x540) ----
    ponerEscala(ctx, 1);
    Efectos.dibujarTextos(ctx, E, Camara);
    if (!['fatality', 'victoria', 'resultado'].includes(this.fase)) this.dibujarHUD(ctx);
    this.dibujarAnuncios(ctx);
    if (this.viendoCombos) PantallaCombos.dibujar(ctx);
    else if (this.pausa) this.dibujarPausa(ctx);
  },

  dibujarHUD(ctx) {
    const A = ANCHO_PANTALLA;
    if (this.fase === 'entrada') return;
    this.dibujarBarra(ctx, this.l1, 40, 26, 380, false);
    this.dibujarBarra(ctx, this.l2, A - 40 - 380, 26, 380, true);

    // Reloj
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    redondeado(ctx, A / 2 - 40, 14, 80, 56, 10);
    ctx.fill();
    // si alguien está remontando, el reloj muestra los segundos que le quedan
    const segundos = Remontada.segundos(this) ?? Math.ceil(this.reloj / CONFIG.FPS);
    textoConBorde(ctx, String(segundos), A / 2, 60, 46, segundos <= 10 ? '#ff5d5d' : '#ffffff', '#000');
  },

  dibujarBarra(ctx, l, x, y, ancho, alReves) {
    const alto = 22;
    const pct = l.vida / l.vidaMax;
    const pctFantasma = l.vidaMostrada / l.vidaMax;
    // Fondo
    ctx.fillStyle = '#111';
    ctx.fillRect(x - 3, y - 3, ancho + 6, alto + 6);
    ctx.fillStyle = '#3a0d14';
    ctx.fillRect(x, y, ancho, alto);
    // Parte "fantasma" (lo que acaba de perder) y la vida real
    const dibujar = (p, color) => {
      const w = ancho * p;
      ctx.fillStyle = color;
      ctx.fillRect(alReves ? x + ancho - w : x, y, w, alto);
    };
    if (l.vidaPorFrame) {
      // los 10 segundos de la remontada: barra roja que late (lo que acaba de perder va en blanco, para que se note)
      dibujar(pctFantasma, '#ffffff');
      dibujar(pct, Math.floor(this.tiempo / 8) % 2 ? '#ff3b1e' : '#e0200e');
    } else {
      dibujar(pctFantasma, '#ff3b3b');
      dibujar(pct, pct > 0.3 ? '#ffd23a' : '#ff8a2a');
    }
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x, y + 2, ancho, 4);

    // Nombre
    textoConBorde(ctx, l.pj.nombre.toUpperCase(), alReves ? x + ancho : x, y + 50, 26, '#fff', '#000', alReves ? 'right' : 'left');

    // Rounds ganados (estrellitas)
    for (let i = 0; i < this.roundsParaGanar; i++) {
      const cx = alReves ? x - 22 - i * 22 : x + ancho + 22 + i * 22;
      ctx.save();
      ctx.translate(0, 0);
      dibujarEstrella(ctx, cx, y + 40, 9, i < this.rondas[l.jugador] ? '#ffd23a' : 'rgba(255,255,255,0.18)');
      ctx.restore();
    }

    // Con equipos: los del equipo, en chiquito (amarillo = peleando, blanco = espera, tachado = cayó)
    if (this.porEquipos) this.dibujarEquipo(ctx, l, alReves ? x + ancho : x, y + 96, alReves);

    // Especiales: cuánto falta para poder usarlos
    const teclas = l.jugador === 1 ? ['R', 'T'] : (CPU.activa ? ['CPU', 'CPU'] : ['4/I', '5/O']);
    l.pj.especiales.forEach((esp, i) => {
      const anchoCaja = 150;
      const bx = alReves ? x + ancho - anchoCaja - i * (anchoCaja + 8) : x + i * (anchoCaja + 8);
      const by = y + 60;
      const total = l.enfriamientoDe(i);
      // con cargas (el canto de Raquel): la barra llena si tiene todas; si no, lo que falta para la próxima
      const llena = esp.cargas ? l.cargas[i] >= esp.cargas : l.enfriamientos[i] === 0;
      const listo = llena ? 1 : 1 - l.enfriamientos[i] / total;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(bx, by, anchoCaja, 18);
      ctx.fillStyle = listo >= 1 || (esp.cargas && l.cargas[i] > 0) ? '#3fd17a' : '#3a6b8f';
      ctx.fillRect(bx, by, anchoCaja * listo, 18);
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff';
      ctx.fillText(`[${teclas[i]}] ${esp.nombre}` + (esp.cargas ? ` x${l.cargas[i]}` : ''), bx + 5, by + 13);
    });
  },

  dibujarEquipo(ctx, activo, x, y, alReves) {
    const equipo = this.equipos[activo.jugador];
    const indiceActivo = equipo.indexOf(activo);
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = alReves ? 'right' : 'left';
    let cx = x;
    equipo.forEach((l, i) => {
      const cayo = i < indiceActivo || (i === indiceActivo && l.vida <= 0);
      const texto = (i === indiceActivo ? '► ' : '') + l.pj.nombre + (cayo ? ' ✖' : '');
      ctx.fillStyle = cayo ? '#777' : (i === indiceActivo ? '#ffd23a' : '#fff');
      ctx.fillText(texto, cx, y);
      const w = ctx.measureText(texto).width + 18;
      cx += alReves ? -w : w;
    });

    // Abajo: si puede llamar a un compañero (y cuánto falta)
    const j = activo.jugador;
    if (Companero.enElBanco(this, j).length === 0) return;   // ya no queda nadie en el banco
    const tecla = j === 1 ? 'E' : (CPU.activa ? 'CPU' : 'U/6');
    const falta = Math.ceil(this.esperaCompanero[j] / CONFIG.FPS);
    const texto = `[${tecla} · R2] Llamar compañero` + (falta > 0 ? ` (${falta}s)` : ' ¡LISTO!');
    textoConBorde(ctx, texto, x, y + 20, 14, falta > 0 ? '#c9c2e6' : '#3fd17a', '#000', alReves ? 'right' : 'left');
  },

  dibujarAnuncios(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    const f = this.frameFase;
    if (this.fase === 'entrada') {
      const nombres = (j) => this.equipos[j].map((l) => l.pj.nombre).join(' & ');
      // con 3 por lado son 6 nombres: más chiquito para que entre
      const tam = !this.porEquipos ? 46 : (this.equipos[1].length >= 3 || this.equipos[2].length >= 3 ? 22 : 30);
      textoConBorde(ctx, `${nombres(1)}  VS  ${nombres(2)}`, A / 2, 60, tam, '#ffd23a', '#2a0b2e');
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ddd';
      ctx.textAlign = 'center';
      ctx.fillText('ENTER / Options para saltear', A / 2, H - 16);
    }
    if (this.fase === 'anuncio') {
      if (f < 75) {
        const texto = this.esRoundFinal() ? 'ROUND FINAL' : `ROUND ${this.round}`;
        const escala = 1 + Math.max(0, (15 - f) / 15);
        textoConBorde(ctx, texto, A / 2, H / 2 - 20, 90 * escala, '#ffffff', '#2a0b2e');
      } else {
        textoConBorde(ctx, '¡A PELEAR!', A / 2, H / 2 - 20, 100, '#ffd23a', '#c0204a');
      }
    }
    if (this.fase === 'remontada') Remontada.dibujarCarteles(ctx, this);
    if (this.fase === 'ko') {
      const texto = this.ganadorRound ? (this.porTiempo ? '¡TIEMPO!' : 'K.O.') : 'EMPATE';
      textoConBorde(ctx, texto, A / 2, H / 2 - 20, 130, '#ff3b3b', '#000');
    }
    if (this.fase === 'terminalo') {
      if (Math.floor(f / 20) % 2 === 0) textoConBorde(ctx, '¡TERMINALO!', A / 2, H / 2 - 50, 100, '#ff3b3b', '#000');
      const teclas = this.ganadorRound.jugador === 1 ? 'R + T' : '4 + 5  (o I + O)';
      const deLaCPU = CPU.activa && this.ganadorRound.jugador === 2;
      if (!deLaCPU) textoConBorde(ctx, `Reventada: ESPECIAL 1 + ESPECIAL 2 juntos  (${teclas} · Círculo + Triángulo)`, A / 2, H / 2, 24, '#fff', '#000');
    }
    if (this.fase === 'fatality' && f < 70) {
      textoConBorde(ctx, 'REVENTADA', A / 2, H / 2 - 40, 100, '#ff2a2a', '#000');
    }
    if (this.fase === 'fatality' && f >= 70) {
      textoConBorde(ctx, this.ganadorRound.pj.fatality.nombre, A / 2, H - 40, 34, '#ff2a2a', '#000');
    }
    if (this.fase === 'victoria' || this.fase === 'resultado') {
      textoConBorde(ctx, `¡GANA ${this.ganadorRound.pj.nombre.toUpperCase()}!`, A / 2, 70, 66, '#ffd23a', '#2a0b2e');
      if (this.fatalityHecha) textoConBorde(ctx, 'con REVENTADA', A / 2, 108, 30, '#ff3b3b', '#000');
    }
    if (this.fase === 'resultado') {
      OPCIONES_RESULTADO.forEach((op, i) => {
        const y = H / 2 + 50 + i * 44;
        const elegida = this.opcionMenu === i;
        textoConBorde(ctx, (elegida ? '► ' : '') + op, A / 2, y, elegida ? 40 : 32, elegida ? '#ffd23a' : '#aaa', '#000');
      });
    }
  },

  dibujarPausa(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, A, H);
    textoConBorde(ctx, 'PAUSA', A / 2, 74, 66, '#ffd23a', '#000');
    OPCIONES_PAUSA.forEach((op, i) => {
      const elegida = this.opcionMenu === i;
      textoConBorde(ctx, (elegida ? '► ' : '') + op, A / 2, 128 + i * 38, elegida ? 34 : 28, elegida ? '#ffd23a' : '#aaa', '#000');
    });
    dibujarControles(ctx, A / 2, 270);
  },

  // F1: muestra hurtboxes (verde) y hitboxes (rojo)
  dibujarCajas(ctx) {
    ctx.lineWidth = 1;
    for (const l of this.luchadores) {
      const h = l.hurtbox();
      if (h) { ctx.strokeStyle = '#3f3'; ctx.strokeRect(h.x, h.y, h.w, h.h); }
      const hb = l.hitboxActiva();
      if (hb) { ctx.fillStyle = 'rgba(255,0,0,0.4)'; ctx.fillRect(hb.rect.x, hb.rect.y, hb.rect.w, hb.rect.h); }
      ctx.fillStyle = '#fff';
      ctx.font = '6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${l.estado} ${l.frameEstado}`, l.x, l.y + 8);
    }
    for (const e of this.entidades) {
      const c = e.hitbox();
      if (c) { ctx.fillStyle = 'rgba(255,0,0,0.4)'; ctx.fillRect(c.x, c.y, c.w, c.h); }
    }
  },
};
