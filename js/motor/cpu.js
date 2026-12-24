// ============================================================
//  cpu.js  -  la computadora como jugador 2
// ============================================================
//
//  Truco: la CPU NO mueve al luchador directamente. Hace de "joystick
//  invisible": cada frame decide qué botones apretar y los escribe en
//  Entrada.actual[2], como si fueran del jugador 2. Así el luchador de la
//  CPU usa exactamente el mismo código que uno manejado por una persona
//  (mismos golpes, mismos especiales, mismas reglas).
//
//  Cómo piensa:
//   - Cada tanto (según la dificultad) elige un PLAN: acercarse, alejarse,
//     quedarse, pegar, tirar un especial, saltar...
//   - Si el rival le tira un golpe, tira una "moneda" para ver si se cubre.
//   - Si el golpe entró, a veces sigue el combo.
//   - Si gana la pelea, hace la REVENTADA.
//
//  La dificultad cambia qué tan rápido reacciona y qué tan seguido se cubre,
//  ataca y encadena combos.

// Para cambiarle el nombre a una dificultad, basta con tocar "nombre" acá.
const DIFICULTADES = {
  facil: {
    nombre: 'Fácil', ayuda: 'Reacciona lento y casi no se cubre',
    reaccion: 34,       // cada cuántos frames piensa un plan nuevo (más = más lento)
    bloqueo: 0.12,      // probabilidad de cubrirse cuando le pegan (0 a 1)
    agresion: 0.35,     // probabilidad de atacar cuando está cerca
    combo: 0.2,         // probabilidad de seguir el combo
    especiales: 0.25,   // probabilidad de usar un especial cuando le conviene
  },
  normal: {
    nombre: 'Normal', ayuda: 'Pelea parejo',
    reaccion: 18, bloqueo: 0.45, agresion: 0.6, combo: 0.55, especiales: 0.45,
  },
  dificil: {
    nombre: 'Difícil', ayuda: 'Rápido, se cubre mucho y no perdona',
    reaccion: 8, bloqueo: 0.8, agresion: 0.85, combo: 0.9, especiales: 0.7,
  },
};

const CPU = {
  activa: false,
  jugador: 2,

  empezar(dificultad) {
    this.activa = true;
    this.nivel = DIFICULTADES[dificultad] || DIFICULTADES.normal;
    this.reiniciar();
  },

  apagar() {
    this.activa = false;
  },

  // Olvida el plan que tenía (al empezar un round o cuando entra un compañero)
  reiniciar() {
    this.plan = 'quieto';
    this.espera = 20;
    this.ataqueVisto = null;     // el golpe del rival que ya "vio" (para decidir una sola vez si se cubre)
    this.seCubre = false;
    this.esperaCubrirse = 0;
    this.comboVisto = null;
    this.sigueCombo = false;
    this.sigueDash = false;
    this.ventanaVista = null;    // la última ventana del combo de dashes que ya "vio"
    this.nivelBuscado = null;    // hasta qué nivel quiere cargar el estornudo
  },

  // Se llama cada frame desde la pelea, DESPUÉS de leer teclado/joysticks.
  //   mundo = la pelea (ahí están los dos luchadores, las entidades y la fase)
  pensar(mundo) {
    if (!this.activa) return;
    const boton = {};
    for (const accion of ACCIONES) boton[accion] = false;

    const yo = mundo.l2, rival = mundo.l1;
    if (mundo.fase === 'terminalo') this.pensarReventada(mundo, yo, boton);
    else if (mundo.fase === 'pelea') this.pensarPelea(mundo, yo, rival, boton);

    Entrada.actual[this.jugador] = boton;
  },

  // "Apretar" un botón: para que cuente como apretón nuevo, el frame anterior
  // tiene que haber estado suelto. Si estaba apretado, lo soltamos este frame.
  tocar(boton, accion) {
    boton[accion] = !Entrada.anterior[this.jugador][accion];
  },

  pensarReventada(mundo, yo, boton) {
    // Si ganó la CPU: espera un toque (para que se vea el "¡TERMINALO!") y aprieta Especial 1 + 2
    if (mundo.ganadorRound !== yo) return;
    if (mundo.frameFase > 50) { boton.especial1 = true; boton.especial2 = true; }
  },

  pensarPelea(mundo, yo, rival, boton) {
    const n = this.nivel;
    // Con equipos, de vez en cuando llama a un compañero del banco (ver motor/companero.js)
    if (Companero.puedeLlamar(mundo, this.jugador) && azar(0, 1) < 0.006) this.tocar(boton, 'companero');
    const dx = rival.x - yo.x;
    const distancia = Math.abs(dx);
    const haciaRival = dx > 0 ? 'der' : 'izq';
    const atras = dx > 0 ? 'izq' : 'der';

    // ---- 0) Estornudo de Metralleta: ¿hasta qué nivel lo carga? (lo decide una vez, al empezar) ----
    if (yo.estado === 'especial' && yo.especial.def.tipo === 'rafaga') {
      const d = yo.especial.datos, def = yo.especial.def;
      if (this.nivelBuscado === null) {
        const elegido = azar(0, 1) < n.combo ? elegirAlAzar([1, 2]) : 0;
        this.nivelBuscado = distancia < 70 ? 0 : elegido;      // con el rival encima no hay tiempo
      }
      // mantiene el botón hasta llegar al nivel, o hasta que el rival entra en la ráfaga
      const llega = distancia < def.niveles[d.nivel].hitbox.w;
      boton['especial' + (yo.especial.indice + 1)] = d.suelta === null && (d.nivel < this.nivelBuscado || !llega);
      return;
    }
    this.nivelBuscado = null;

    // ---- 1) ¿Me están por pegar? ----
    const rivalAtaca = ['ataque', 'especial', 'dash'].includes(rival.estado) && distancia < 150;
    const proyectil = mundo.entidades.find((e) => e.dueno === rival && e.hitbox() && Math.abs(e.x - yo.x) < 110);
    // un "nombre" para el peligro, así se da cuenta cuando empieza uno nuevo
    const amenaza = rivalAtaca ? rival.estado + ':' + (rival.ataque ? rival.ataque.nombre : 'especial') : (proyectil ? 'proyectil' : Companero.invitadoAtaca(mundo, yo) ? 'invitado' : null);
    if (amenaza) {
      // La primera vez que ve este golpe decide si se va a cubrir (y cuánto tarda en reaccionar)
      if (amenaza !== this.ataqueVisto) {
        this.ataqueVisto = amenaza;
        this.seCubre = azar(0, 1) < n.bloqueo;
        this.esperaCubrirse = Math.round(n.reaccion * 0.35);
      }
      if (this.seCubre && this.esperaCubrirse-- <= 0) {
        boton[atras] = true;
        // golpes bajos: se cubre agachado (en difícil siempre, en el resto a veces)
        const bajo = rival.ataque && rival.ataque.altura === 'bajo';
        if (bajo && azar(0, 1) < n.bloqueo) boton.abajo = true;
        return;
      }
    } else {
      this.ataqueVisto = null;
    }

    // ---- 2) Si está en medio de un combo y pegó, ¿sigue? ----
    if (yo.estado === 'ataque' && yo.ataque && yo.ataque.siguiente) {
      if (this.comboVisto !== yo.ataque.nombre) {
        this.comboVisto = yo.ataque.nombre;
        this.sigueCombo = azar(0, 1) < n.combo;
      }
      if (this.sigueCombo && yo.frameEstado % 2 === 0) this.tocar(boton, yo.ataque.boton || 'golpe');
      return;
    }
    this.comboVisto = null;

    // ---- 2b) Combo de dashes de Quirce: ¿aprieta a tiempo para seguirlo? (una "moneda" por ventana) ----
    if (yo.estado === 'especial' && yo.especial.def.tipo === 'comboDash') {
      const d = yo.especial.datos;
      if (d.ventana && d.ventana !== this.ventanaVista) {
        this.ventanaVista = d.ventana;
        this.sigueDash = azar(0, 1) < n.combo;
      }
      // espera unos frames: al pegar todo se congela un toque, y lo que aprieta ahí no cuenta
      if (d.ventana && this.sigueDash && yo.frameEstado - d.desde >= 6) this.tocar(boton, 'especial2');
      return;
    }

    // ---- 3) Plan nuevo cada tanto ----
    if (--this.espera <= 0) {
      this.elegirPlan(yo, rival, distancia);
      this.espera = Math.round(n.reaccion * azar(0.7, 1.3));
    }

    // ---- 4) Hacer el plan ----
    switch (this.plan) {
      case 'acercarse': boton[haciaRival] = true; break;
      case 'alejarse': boton[atras] = true; break;
      case 'agacharse': boton.abajo = true; break;
      case 'saltar': boton.arriba = true; boton[haciaRival] = true; this.plan = 'quieto'; break;
      case 'golpe': case 'patada': case 'golpeAgachado': case 'patadaAgachada': {
        const abajo = this.plan === 'golpeAgachado' || this.plan === 'patadaAgachada';
        if (abajo) boton.abajo = true;
        this.tocar(boton, this.plan.startsWith('golpe') ? 'golpe' : 'patada');
        this.plan = 'quieto';
        break;
      }
      case 'especial1': case 'especial2': case 'emote1':
        this.tocar(boton, this.plan);
        this.plan = 'quieto';
        break;
    }
    // si está cerca y quiere acercarse, no se queda empujando: pega
    if (this.plan === 'acercarse' && distancia < this.alcance(yo, rival) - 6) this.espera = Math.min(this.espera, 2);
  },

  // Distancia desde la que le llegan sus golpes (más o menos)
  alcance(yo, rival) {
    return (yo.pj.cuerpo.ancho + rival.pj.cuerpo.ancho) / 2 + 26;
  },

  elegirPlan(yo, rival, distancia) {
    const n = this.nivel;
    const cerca = distancia < this.alcance(yo, rival);
    const r = azar(0, 1);

    // El rival chocó contra el bloqueo y quedó regalado: contraataca (los niveles fáciles a veces no se avivan)
    if (rival.estado === 'tambaleo' && azar(0, 1) < n.combo) { this.plan = cerca ? 'golpe' : 'acercarse'; return; }

    // ¿Algún especial que convenga a esta distancia y esté cargado?
    const especial = this.especialQueConviene(yo, distancia);
    if (especial !== null && azar(0, 1) < n.especiales * 0.5) { this.plan = 'especial' + (especial + 1); return; }

    if (cerca) {
      if (r < n.agresion) {
        // elige un golpe al azar (a veces bajo, para sorprender)
        this.plan = elegirAlAzar(['golpe', 'golpe', 'patada', 'golpeAgachado', 'patadaAgachada']);
      } else if (r < n.agresion + 0.15) this.plan = 'alejarse';
      else if (r < n.agresion + 0.22) this.plan = 'saltar';
      else this.plan = 'quieto';
    } else {
      // lejos: casi siempre se acerca; a veces salta encima o espera
      if (r < 0.7) this.plan = 'acercarse';
      else if (r < 0.8) this.plan = 'saltar';
      else if (r < 0.83 && distancia > 200) this.plan = 'emote1';   // de vez en cuando se agranda
      else this.plan = 'quieto';
    }
  },

  // Devuelve 0 o 1 (qué especial usar) o null si ninguno sirve ahora.
  // Cada tipo de especial sirve a cierta distancia.
  especialQueConviene(yo, distancia) {
    const sirve = {
      lanzamiento: distancia > 110,              // botellas de fernet: de lejos
      estampida: distancia > 90,                 // la jauría entra por detrás del rival
      embestida: distancia > 50 && distancia < 230,  // tacle / palomita
      rafaga: distancia < 190,                   // estornudo: de cerca, o cargado desde media distancia
      agarre: distancia < 55,                    // agarre: pegadito
      enamoradas: distancia > 70,                // las enamoradas entran por detrás del rival
      nube: distancia < 130,                     // pedo: tiene que quedar adentro de la nube
      canto: distancia > 70 && distancia < 230,  // la onda del canto llega a medio escenario
      familia: distancia > 60,                   // Metralleta, Quirce o los perros vienen a ayudar
      peluches: distancia > 70,                  // los peluches de Quirce: de lejos
      comboDash: distancia > 30 && distancia < 150,  // el dash de Quirce llega a esta distancia
      tijeras: distancia > 40 && distancia < 140,   // el salto con tijeretazos de Charlie
      leroy: distancia > 50,                     // Leroy arrastra a Charlie hasta el rival
    };
    const opciones = [];
    yo.pj.especiales.forEach((esp, i) => {
      if (yo.especialListo(i) && sirve[esp.tipo]) opciones.push(i);
    });
    return opciones.length ? elegirAlAzar(opciones) : null;
  },
};

function elegirAlAzar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}
