// ============================================================
//  entrada.js  -  teclado y joysticks de PS4
// ============================================================
//
//  Idea: el resto del juego NO pregunta "¿apretaron la tecla F?".
//  Pregunta "¿el jugador 1 apretó GOLPE?". Este archivo traduce
//  teclas y botones del joystick a ACCIONES. Así, cambiar un control
//  es tocar una sola tabla de acá abajo.
//
//  Acciones posibles:
//   izq, der, arriba, abajo, golpe, patada, especial1, especial2,
//   emote1, emote2, companero (llamar al compañero, con equipos), start

// ---------- Teclado ----------
// e.code es el nombre "físico" de la tecla (no cambia si el teclado está en español o inglés).
const TECLAS = {
  1: {
    KeyA: 'izq', KeyD: 'der', KeyW: 'arriba', KeyS: 'abajo',
    KeyF: 'golpe', KeyG: 'patada', KeyR: 'especial1', KeyT: 'especial2',
    Digit1: 'emote1', Digit2: 'emote2', KeyE: 'companero', Enter: 'start', Space: 'start',
  },
  2: {
    ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arriba', ArrowDown: 'abajo',
    // Con teclado numérico...
    Numpad1: 'golpe', Numpad2: 'patada', Numpad4: 'especial1', Numpad5: 'especial2',
    Numpad7: 'emote1', Numpad8: 'emote2', Numpad6: 'companero', NumpadEnter: 'start',
    // ...y alternativa para notebooks sin teclado numérico
    KeyK: 'golpe', KeyL: 'patada', KeyI: 'especial1', KeyO: 'especial2',
    Digit8: 'emote1', Digit9: 'emote2', KeyU: 'companero',
  },
};

// ---------- Joystick PS4 (Gamepad API, "mapeo estándar") ----------
// El número es la posición del botón en la lista que da el navegador.
const BOTONES_JOYSTICK = {
  2: 'golpe',      // Cuadrado
  0: 'patada',     // X
  1: 'especial1',  // Círculo
  3: 'especial2',  // Triángulo
  4: 'emote1',     // L1
  5: 'emote2',     // R1
  7: 'companero',  // R2 (llamar al compañero)
  9: 'start',      // Options
  12: 'arriba', 13: 'abajo', 14: 'izq', 15: 'der',  // cruceta
};

const ACCIONES = ['izq', 'der', 'arriba', 'abajo', 'golpe', 'patada',
                  'especial1', 'especial2', 'emote1', 'emote2', 'companero', 'start'];

// Un "objeto con funciones adentro". Es parecido a un módulo de Python:
// Entrada.actualizar(), Entrada.mantiene(1, 'golpe'), etc.
const Entrada = {
  teclasApretadas: new Set(),   // Set = como un set() de Python
  teclasNuevas: new Set(),      // teclas que se apretaron desde el último frame (para no perder toques muy rápidos)
  pausaApretada: false,
  debugApretado: false,
  joysticksConectados: 0,
  shareAntes: { 1: false, 2: false },   // ¿Share ya venía apretado? (para que pause una sola vez por apretón)

  // estado[jugador][accion] = true/false  (este frame y el anterior)
  actual: { 1: {}, 2: {} },
  anterior: { 1: {}, 2: {} },

  iniciar() {
    // addEventListener = "cuando pase tal cosa, ejecutá esta función".
    // La función flecha (e) => { ... } es como un lambda de Python, pero puede tener varias líneas.
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') this.pausaApretada = true;
      if (e.code === 'F1') { this.debugApretado = true; e.preventDefault(); }
      // Evita que las flechas o la barra muevan la página
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      this.teclasApretadas.add(e.code);
      if (!e.repeat) this.teclasNuevas.add(e.code);
      Sonido.despertar();  // los navegadores solo dejan sonar audio después de una tecla
    });
    window.addEventListener('keyup', (e) => this.teclasApretadas.delete(e.code));
    // Si la ventana pierde el foco, soltamos todo (si no, un personaje queda caminando solo)
    window.addEventListener('blur', () => this.teclasApretadas.clear());
  },

  // Se llama UNA vez por frame, antes de mover a los personajes.
  actualizar() {
    const joysticks = this.leerJoysticks();
    this.joysticksConectados = joysticks.length;

    for (const jugador of [1, 2]) {
      this.anterior[jugador] = this.actual[jugador];
      const nuevo = {};
      for (const accion of ACCIONES) nuevo[accion] = false;

      // Teclado (las que están apretadas + las que se apretaron y soltaron entre dos frames)
      for (const codigo of [...this.teclasApretadas, ...this.teclasNuevas]) {
        const accion = TECLAS[jugador][codigo];
        if (accion) nuevo[accion] = true;
      }

      // Joystick: el primero conectado es del J1, el segundo del J2
      const pad = joysticks[jugador - 1];
      if (pad) {
        pad.buttons.forEach((boton, indice) => {
          const accion = BOTONES_JOYSTICK[indice];
          if (accion && boton.pressed) nuevo[accion] = true;
        });
        // Palanca izquierda
        const ejeX = pad.axes[0] || 0;
        const ejeY = pad.axes[1] || 0;
        if (ejeX < -0.5) nuevo.izq = true;
        if (ejeX > 0.5) nuevo.der = true;
        if (ejeY < -0.6) nuevo.arriba = true;
        if (ejeY > 0.6) nuevo.abajo = true;
        const share = !!(pad.buttons[8] && pad.buttons[8].pressed);              // Share = pausa
        if (share && !this.shareAntes[jugador]) this.pausaApretada = true;
        this.shareAntes[jugador] = share;
        // con el mando también se prende el sonido (si no, jugando sin tocar el teclado no se oía nada)
        if (ACCIONES.some((a) => nuevo[a] && !this.anterior[jugador][a])) Sonido.despertar();
      }
      this.actual[jugador] = nuevo;
    }
    this.teclasNuevas.clear();
  },

  leerJoysticks() {
    if (!navigator.getGamepads) return [];
    // getGamepads() puede traer huecos (null); filter los saca, como una list comprehension
    return Array.from(navigator.getGamepads()).filter((p) => p && p.connected);
  },

  // ¿Está apretada ahora?
  mantiene(jugador, accion) {
    return !!this.actual[jugador][accion];
  },

  // ¿Se apretó JUSTO este frame? (estaba suelta el frame anterior)
  apreto(jugador, accion) {
    return !!this.actual[jugador][accion] && !this.anterior[jugador][accion];
  },

  // ¿Cualquiera de los dos jugadores apretó esta acción?
  algunoApreto(accion) {
    return this.apreto(1, accion) || this.apreto(2, accion);
  },

  // Pausa y debug se "consumen": devuelven true una sola vez
  usarPausa() { const v = this.pausaApretada; this.pausaApretada = false; return v; },
  usarDebug() { const v = this.debugApretado; this.debugApretado = false; return v; },
};
