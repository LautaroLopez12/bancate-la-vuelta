// ============================================================
//  titulo.js  -  pantalla de inicio (con los controles)
// ============================================================
//
//  Cada "pantalla" del juego es un objeto con 3 funciones:
//    iniciar(datos)  -> cuando se entra a la pantalla
//    actualizar()    -> lógica, 60 veces por segundo
//    dibujar(ctx)    -> dibuja

const PantallaTitulo = {
  frame: 0,

  iniciar() {
    this.frame = 0;
    Efectos.limpiar();
  },

  actualizar() {
    this.frame++;
    if (this.frame > 20 && (Entrada.algunoApreto('start') || Entrada.algunoApreto('golpe') || Entrada.algunoApreto('patada'))) {
      Sonido.reproducir('elegir');
      Juego.irA(PantallaModos);   // primero se elige el modo de juego
    }
    Entrada.usarPausa();
  },

  dibujar(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    // Fondo: el escenario, oscurecido
    ponerEscala(ctx, CONFIG.ESCALA);
    TaraguiRock.dibujarFondo(ctx, this.frame);
    ponerEscala(ctx, 1);
    ctx.fillStyle = 'rgba(5,3,12,0.62)';
    ctx.fillRect(0, 0, A, H);

    // Título
    const rebote = Math.sin(this.frame * 0.05) * 4;
    ctx.save();
    ctx.translate(A / 2, 120 + rebote);
    ctx.rotate(-0.04);
    textoConBorde(ctx, 'BANCATE', 0, 0, 96, '#ffd23a', '#2a0b2e');
    textoConBorde(ctx, 'LA VUELTA', 0, 82, 96, '#ff4fa3', '#2a0b2e');
    ctx.restore();
    textoConBorde(ctx, 'Edición Taragüí Rock · Corrientes', A / 2, 250, 26, '#9fe6ff', '#000');

    // "Apretá para empezar" titilando
    if (Math.floor(this.frame / 30) % 2 === 0) {
      textoConBorde(ctx, 'Apretá ENTER, GOLPE o X del joystick para empezar', A / 2, 296, 28, '#ffffff', '#000');
    }

    dibujarControles(ctx, A / 2, 326);
  },
};

// Cuadro con los controles de los dos jugadores (se usa en el título y en la pausa)
function dibujarControles(ctx, centroX, y) {
  const filas = [
    ['', 'JUGADOR 1', 'JUGADOR 2', 'JOYSTICK PS4'],
    ['Moverse / saltar / agacharse', 'W A S D', 'Flechas', 'Palanca o cruceta'],
    ['Golpe (apretá 3 veces = combo)', 'F', 'Num 1  ·  K', 'Cuadrado'],
    ['Patada', 'G', 'Num 2  ·  L', 'X'],
    ['Especial 1', 'R', 'Num 4  ·  I', 'Círculo'],
    ['Especial 2', 'T', 'Num 5  ·  O', 'Triángulo'],
    ['Emotes', '1  2', 'Num 7 8  ·  8 9', 'L1  R1'],
    ['Llamar compañero (con equipos)', 'E', 'Num 6  ·  U', 'R2'],
    ['Cubrirse', 'mantener ATRÁS (agachado para golpes bajos)', '', ''],
  ];
  const anchos = [240, 150, 150, 150];
  const total = anchos.reduce((a, b) => a + b, 0);   // reduce = sumar todo (como sum())
  const x0 = centroX - total / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  redondeado(ctx, x0 - 14, y - 6, total + 28, filas.length * 22 + 12, 10);
  ctx.fill();

  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'top';
  filas.forEach((fila, i) => {
    let x = x0;
    fila.forEach((celda, k) => {
      ctx.textAlign = k === 0 ? 'left' : 'center';
      ctx.fillStyle = i === 0 ? '#ffd23a' : (k === 0 ? '#c9c2e6' : '#ffffff');
      const cx = k === 0 ? x : x + anchos[k] / 2;
      if (i === filas.length - 1 && k === 1) { ctx.textAlign = 'left'; ctx.fillText(celda, x + 10, y + i * 22); }
      else ctx.fillText(celda, cx, y + i * 22);
      x += anchos[k];
    });
  });
  ctx.textBaseline = 'alphabetic';
}
