// ============================================================
//  modos.js  -  menú para elegir el modo de juego
// ============================================================
//
//  Después del título aparece este menú, que va por PASOS:
//
//    1) ¿Contra quién?   Jugador vs Jugador  /  Contra la CPU   (o Combos, u Opciones: volumen y escenario)
//    2) Dificultad       Fácil / Normal / Difícil   (solo contra la CPU)
//    3) Formato          1 contra 1  /  2 contra 2  /  3 contra 3
//
//  Arriba/abajo mueve, GOLPE (o ENTER) confirma, PATADA (o Esc) vuelve
//  un paso para atrás. Al terminar, le pasa a la selección un objeto
//  "modo" con todo lo elegido, por ejemplo:
//
//    { rival: 'cpu', dificultad: 'normal', porEquipo: 2 }
//
//  (porEquipo = cuántos personajes elige cada jugador: 1, 2 o 3)

const PASOS_MENU = {
  rival: {
    titulo: 'MODO DE JUEGO',
    opciones: [
      { texto: 'Jugador vs Jugador', valor: 'jugadores', ayuda: 'Jugador 1 contra Jugador 2, en la misma compu' },
      { texto: 'Contra la CPU', valor: 'cpu', ayuda: 'Jugador 1 contra la computadora' },
      { texto: 'Combos', valor: 'combos', ayuda: 'Los combos de cada personaje' },
      { texto: 'Opciones', valor: 'opciones', ayuda: 'Volumen y escenario' },
    ],
  },
  dificultad: {
    titulo: 'DIFICULTAD',
    // Los textos salen de cpu.js (DIFICULTADES), así si les cambiamos el nombre se cambia en un solo lugar
    opciones: Object.keys(DIFICULTADES).map((clave) => ({
      texto: DIFICULTADES[clave].nombre, valor: clave, ayuda: DIFICULTADES[clave].ayuda,
    })),
  },
  porEquipo: {
    titulo: 'FORMATO',
    opciones: [
      { texto: '1 contra 1', valor: 1, ayuda: 'Cada uno elige un personaje' },
      { texto: '2 contra 2', valor: 2, ayuda: 'Cada uno elige dos. Cuando cae el primero, entra el compañero' },
      { texto: '3 contra 3', valor: 3, ayuda: 'Cada uno elige tres. Van entrando de a uno hasta que un equipo se queda sin nadie' },
    ],
  },
};

const PantallaModos = {
  iniciar(modoAnterior) {
    this.frame = 0;
    this.modo = {};          // lo que se va eligiendo
    this.pasos = ['rival'];  // el camino recorrido (para poder volver)
    this.cursor = 0;
    // Si venimos de una pelea, arrancamos con el cursor en lo último que se eligió
    this.recordado = modoAnterior || null;
    this.ponerCursorRecordado();
    Efectos.limpiar();
  },

  pasoActual() {
    return this.pasos[this.pasos.length - 1];
  },

  ponerCursorRecordado() {
    const paso = this.pasoActual();
    const opciones = PASOS_MENU[paso].opciones;
    const i = this.recordado ? opciones.findIndex((o) => o.valor === this.recordado[paso]) : -1;
    this.cursor = Math.max(0, i);
  },

  actualizar() {
    this.frame++;
    const paso = this.pasoActual();
    const opciones = PASOS_MENU[paso].opciones;

    if (Entrada.algunoApreto('arriba')) { this.cursor = (this.cursor + opciones.length - 1) % opciones.length; Sonido.reproducir('mover'); }
    if (Entrada.algunoApreto('abajo')) { this.cursor = (this.cursor + 1) % opciones.length; Sonido.reproducir('mover'); }

    // Confirmar
    if (this.frame > 10 && (Entrada.algunoApreto('golpe') || Entrada.algunoApreto('start'))) {
      Sonido.reproducir('elegir');
      // "Opciones" no es un modo: abre el menú de opciones (y después vuelve acá)
      if (opciones[this.cursor].valor === 'opciones') { Juego.irA(PantallaOpciones, PantallaModos); return; }
      // "Combos" tampoco: muestra la lista de combos y vuelve acá, con el cursor donde estaba
      if (opciones[this.cursor].valor === 'combos') {
        Juego.irA(PantallaCombos, { personajes: PERSONAJES, alVolver: () => Juego.irA(PantallaModos, { rival: 'combos' }) });
        return;
      }
      this.modo[paso] = opciones[this.cursor].valor;
      if (paso === 'rival') this.pasos.push(this.modo.rival === 'cpu' ? 'dificultad' : 'porEquipo');
      else if (paso === 'dificultad') this.pasos.push('porEquipo');
      else {
        // ¡Listo! Vamos a elegir personajes
        if (this.modo.rival !== 'cpu') delete this.modo.dificultad;
        Juego.irA(PantallaSeleccion, Object.assign({}, this.modo));
        return;
      }
      this.ponerCursorRecordado();
    }

    // Volver un paso (o al título si ya estamos en el primero)
    const volver = Entrada.usarPausa() || Entrada.algunoApreto('patada');
    if (volver) {
      Sonido.reproducir('mover');
      if (this.pasos.length === 1) { Juego.irA(PantallaTitulo); return; }
      this.pasos.pop();
      const anterior = this.pasoActual();
      this.cursor = Math.max(0, PASOS_MENU[anterior].opciones.findIndex((o) => o.valor === this.modo[anterior]));
    }
  },

  dibujar(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    ponerEscala(ctx, CONFIG.ESCALA);
    TaraguiRock.dibujarFondo(ctx, this.frame);
    ponerEscala(ctx, 1);
    ctx.fillStyle = 'rgba(5,3,12,0.7)';
    ctx.fillRect(0, 0, A, H);

    const paso = PASOS_MENU[this.pasoActual()];
    textoConBorde(ctx, paso.titulo, A / 2, 92, 60, '#ffd23a', '#2a0b2e');

    // "Migas de pan": lo que ya se eligió (ej: Contra la CPU · Difícil)
    const elegido = this.pasos.slice(0, -1).map((p) => PASOS_MENU[p].opciones.find((o) => o.valor === this.modo[p]).texto);
    if (elegido.length) textoConBorde(ctx, elegido.join('  ·  '), A / 2, 132, 22, '#9fe6ff', '#000');

    // Las opciones, como botones grandes
    const anchoBoton = 420, altoBoton = 60, sep = 14;
    const y0 = 170;
    paso.opciones.forEach((op, i) => {
      const y = y0 + i * (altoBoton + sep);
      const marcada = i === this.cursor;
      const x = A / 2 - anchoBoton / 2;
      ctx.fillStyle = marcada ? 'rgba(255,210,58,0.22)' : 'rgba(30,20,50,0.9)';
      redondeado(ctx, x, y, anchoBoton, altoBoton, 12);
      ctx.fill();
      ctx.lineWidth = marcada ? 5 : 3;
      ctx.strokeStyle = marcada ? '#ffd23a' : '#4a3d66';
      ctx.stroke();
      const latido = marcada ? Math.sin(this.frame * 0.15) * 2 : 0;
      textoConBorde(ctx, (marcada ? '► ' : '') + op.texto, A / 2, y + altoBoton / 2 + 12 + latido,
                    marcada ? 36 : 30, marcada ? '#ffffff' : '#aaa', '#000');
    });

    // Explicación de la opción marcada
    const ayuda = paso.opciones[this.cursor].ayuda;
    if (ayuda) textoConBorde(ctx, ayuda, A / 2, y0 + paso.opciones.length * (altoBoton + sep) + 30, 22, '#c9c2e6', '#000');

    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9c2e6';
    ctx.fillText('Arriba/Abajo para elegir · GOLPE o ENTER confirma · PATADA o Esc vuelve', A / 2, H - 14);
  },
};
