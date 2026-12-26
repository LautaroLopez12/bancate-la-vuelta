// ============================================================
//  escenario.js  -  elegir dónde se pelea (después de los personajes)
// ============================================================
//
//  Aparece cuando los dos jugadores ya eligieron personaje.
//  Izquierda/derecha cambia de escenario (y el fondo cambia al toque,
//  así se ve cómo queda), GOLPE confirma y PATADA vuelve a los personajes.
//  Arranca marcado el escenario que está en Opciones.
//
//  Recibe los mismos datos que después le pasa a la pelea:
//    { equipo1, equipo2, modo }  ->  le suma  escenario
//
//  Al confirmar, la pantalla se oscurece, cambia a la pelea y se aclara
//  (Juego.irConFundido, en main.js). Es lo más barato que hay: un
//  rectángulo negro un poco transparente encima de todo.

const PantallaEscenario = {
  iniciar(datos) {
    this.datos = datos;
    this.frame = 0;
    this.lista = Opciones.escenariosElegibles();
    this.cursor = Math.max(0, this.lista.indexOf(Opciones.escenarioPreferido()));
    this.elegido = false;
    Efectos.limpiar();
  },

  actualizar() {
    this.frame++;
    if (this.elegido) return;   // ya se eligió: esperamos que termine el fundido
    const n = this.lista.length;
    if (Entrada.algunoApreto('izq')) { this.cursor = (this.cursor + n - 1) % n; Sonido.reproducir('mover'); }
    if (Entrada.algunoApreto('der')) { this.cursor = (this.cursor + 1) % n; Sonido.reproducir('mover'); }

    if (this.frame > 10 && (Entrada.algunoApreto('golpe') || Entrada.algunoApreto('start'))) {
      Sonido.reproducir('elegir');
      this.elegido = true;
      const datos = Object.assign({}, this.datos, { escenario: this.lista[this.cursor] });
      Juego.irConFundido(PantallaPelea, datos);
      return;
    }
    if (Entrada.usarPausa() || Entrada.algunoApreto('patada')) {
      Sonido.reproducir('mover');
      Juego.irA(PantallaSeleccion, this.datos.modo);
    }
  },

  dibujar(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    const esc = this.lista[this.cursor];
    // De fondo, el escenario marcado, entero
    ponerEscala(ctx, CONFIG.ESCALA);
    esc.dibujarFondo(ctx, this.frame);
    ponerEscala(ctx, 1);
    ctx.fillStyle = 'rgba(5,3,12,0.45)';
    ctx.fillRect(0, 0, A, H);

    textoConBorde(ctx, 'ELEGÍ EL ESCENARIO', A / 2, 64, 52, '#ffd23a', '#2a0b2e');

    // Tarjetas con una miniatura de cada escenario
    // (con muchos escenarios se achican, así entran todas)
    const n = this.lista.length, sep = n > 2 ? 24 : 40;
    const w = Math.min(300, (A - 60 - (n - 1) * sep) / n), h = w * 190 / 300;
    const total = n * w + (n - 1) * sep;
    const x0 = A / 2 - total / 2, y0 = 150;
    this.lista.forEach((e, i) => {
      const x = x0 + i * (w + sep);
      const marcada = i === this.cursor;
      const sube = marcada ? Math.sin(this.frame * 0.1) * 3 - 6 : 0;
      ctx.fillStyle = 'rgba(20,14,36,0.95)';
      redondeado(ctx, x - 6, y0 - 6 + sube, w + 12, h + 52, 12);
      ctx.fill();
      ctx.lineWidth = marcada ? 5 : 3;
      ctx.strokeStyle = marcada ? '#ffd23a' : '#4a3d66';
      ctx.stroke();
      // Miniatura: usamos la imagen estática que el escenario ya tiene dibujada
      ctx.save();
      ponerEscala(ctx, 1);
      // recortamos la parte de abajo (donde se pelea), que es la que se ve en la pelea
      const img = imagenEstaticaDe(e);
      const recorteAlto = img.height * 0.77;
      ctx.drawImage(img, 0, img.height - recorteAlto, img.width, recorteAlto, x, y0 + sube, w, h);
      if (!marcada) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y0 + sube, w, h); }
      ctx.restore();
      textoConBorde(ctx, e.nombreCorto || e.nombre, x + w / 2, y0 + h + 34 + sube, 28, marcada ? '#fff' : '#aaa', '#000');
    });

    textoConBorde(ctx, esc.nombre, A / 2, y0 + h + 110, 24, '#9fe6ff', '#000');

    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9c2e6';
    ctx.fillText('Izquierda/Derecha para elegir · GOLPE o ENTER confirma · PATADA o Esc vuelve a los personajes', A / 2, H - 14);
  },
};
