// ============================================================
//  seleccion.js  -  elegir personaje
// ============================================================
//
//  Cada jugador mueve su cursor con izquierda/derecha, confirma con GOLPE
//  y cancela con PATADA. Cuando los dos eligieron, arranca la pelea.

const PantallaSeleccion = {
  iniciar() {
    this.frame = 0;
    this.cursor = { 1: 0, 2: Math.min(1, PERSONAJES.length - 1) };
    this.listo = { 1: false, 2: false };
    this.cuentaFinal = -1;
    // "Muñequitos" que se dibujan en las tarjetas (usamos un Actor de cada personaje)
    this.retratos = PERSONAJES.map((pj) => new Actor(pj.id, 0, 1));
    Efectos.limpiar();
  },

  actualizar() {
    this.frame++;
    this.retratos.forEach((r) => r.actualizar());

    for (const j of [1, 2]) {
      if (!this.listo[j]) {
        if (Entrada.apreto(j, 'izq')) { this.cursor[j] = (this.cursor[j] + PERSONAJES.length - 1) % PERSONAJES.length; Sonido.reproducir('mover'); }
        if (Entrada.apreto(j, 'der')) { this.cursor[j] = (this.cursor[j] + 1) % PERSONAJES.length; Sonido.reproducir('mover'); }
        if (Entrada.apreto(j, 'golpe') || Entrada.apreto(j, 'start')) { this.listo[j] = true; Sonido.reproducir('elegir'); }
      } else if (Entrada.apreto(j, 'patada') && this.cuentaFinal < 0) {
        this.listo[j] = false;
      }
    }
    if (Entrada.usarPausa()) Juego.irA(PantallaTitulo);

    if (this.listo[1] && this.listo[2] && this.cuentaFinal < 0) this.cuentaFinal = 50;
    if (this.cuentaFinal > 0 && --this.cuentaFinal === 0) {
      Juego.irA(PantallaPelea, { pj1: PERSONAJES[this.cursor[1]], pj2: PERSONAJES[this.cursor[2]] });
    }
  },

  dibujar(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    ponerEscala(ctx, CONFIG.ESCALA);
    TaraguiRock.dibujarFondo(ctx, this.frame);
    ponerEscala(ctx, 1);
    ctx.fillStyle = 'rgba(5,3,12,0.7)';
    ctx.fillRect(0, 0, A, H);

    textoConBorde(ctx, 'ELEGÍ TU LUCHADOR', A / 2, 60, 52, '#ffd23a', '#2a0b2e');

    // Tarjetas
    const anchoTarjeta = 170, altoTarjeta = 210, separacion = 26;
    const total = PERSONAJES.length * anchoTarjeta + (PERSONAJES.length - 1) * separacion;
    const x0 = A / 2 - total / 2;
    const y0 = 90;

    PERSONAJES.forEach((pj, i) => {
      const x = x0 + i * (anchoTarjeta + separacion);
      const elegido1 = this.cursor[1] === i, elegido2 = this.cursor[2] === i;

      ctx.fillStyle = 'rgba(30,20,50,0.9)';
      redondeado(ctx, x, y0, anchoTarjeta, altoTarjeta, 12);
      ctx.fill();
      ctx.lineWidth = 5;
      if (elegido1 && elegido2) {
        const grad = ctx.createLinearGradient(x, 0, x + anchoTarjeta, 0);
        grad.addColorStop(0.5, '#ff4a4a'); grad.addColorStop(0.5, '#3fa0ff');
        ctx.strokeStyle = grad;
      } else ctx.strokeStyle = elegido1 ? '#ff4a4a' : (elegido2 ? '#3fa0ff' : '#4a3d66');
      ctx.stroke();

      // Muñeco
      const r = this.retratos[i];
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y0, anchoTarjeta, altoTarjeta); ctx.clip();
      // con dibujos, el tamaño depende de su altura (Rocky es más alto que Metralleta)
      const perroMuñeco = pj.tipo === 'perro' && !pj.sprites;
      const escalaRetrato = pj.sprites ? 1.62 * 84 / pj.cuerpo.alto : (perroMuñeco ? 1.25 : 1.62);
      ctx.translate(x + anchoTarjeta / 2 - (perroMuñeco ? 12 : 0), y0 + altoTarjeta - 50);
      ctx.scale(escalaRetrato, escalaRetrato);
      r.x = 0; r.y = 0;
      r.estado = (elegido1 && this.listo[1]) || (elegido2 && this.listo[2]) ? 'victoria' : 'quieto';
      if (pj.tipo === 'perro') r.estado = 'quieto';
      dibujarLuchadorEnRetrato(ctx, r);
      ctx.restore();

      textoConBorde(ctx, pj.nombre.toUpperCase(), x + anchoTarjeta / 2, y0 + altoTarjeta - 16, 26, '#ffffff', '#000');
      if (elegido1) textoConBorde(ctx, this.listo[1] ? '1P ✔' : '1P', x + 28, y0 + 30, 26, '#ff4a4a', '#000');
      if (elegido2) textoConBorde(ctx, this.listo[2] ? '2P ✔' : '2P', x + anchoTarjeta - 28, y0 + 30, 26, '#3fa0ff', '#000');
    });

    // Fichas con info de lo que eligió cada uno
    this.dibujarFicha(ctx, PERSONAJES[this.cursor[1]], 30, 318, '#ff4a4a', 'JUGADOR 1');
    this.dibujarFicha(ctx, PERSONAJES[this.cursor[2]], A - 30 - 440, 318, '#3fa0ff', 'JUGADOR 2');

    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9c2e6';
    ctx.fillText('Izquierda/Derecha para elegir · GOLPE confirma · PATADA cancela · Esc vuelve', A / 2, H - 14);

    if (this.cuentaFinal > 0) textoConBorde(ctx, '¡VAMOS!', A / 2, 300, 70, '#ffd23a', '#2a0b2e');
  },

  dibujarFicha(ctx, pj, x, y, color, titulo) {
    const w = 440, h = 196;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    redondeado(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(titulo, x + 14, y + 22);
    textoConBorde(ctx, pj.nombre, x + 14, y + 52, 30, '#fff', '#000', 'left');
    ctx.font = 'italic 14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd23a';
    ctx.textAlign = 'left';
    ctx.fillText('"' + pj.apodo + '"', x + 14, y + 72);

    // Stats con cuadraditos (1 a 5)
    const stats = [['VIDA', pj.stats.vida], ['FUERZA', pj.stats.fuerza], ['VELOCIDAD', pj.stats.velocidad]];
    stats.forEach(([nombre, valor], i) => {
      const yy = y + 96 + i * 20;
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#c9c2e6';
      ctx.fillText(nombre, x + 14, yy + 10);
      for (let k = 0; k < 5; k++) {
        const lleno = valor - k;  // puede ser 0.5 (ej: fuerza 3.5)
        ctx.fillStyle = '#2a2240';
        ctx.fillRect(x + 92 + k * 20, yy, 17, 12);
        if (lleno > 0) {
          ctx.fillStyle = color;
          ctx.fillRect(x + 92 + k * 20, yy, 17 * Math.min(1, lleno), 12);
        }
      }
    });

    // Especiales
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    pj.especiales.forEach((esp, i) => {
      const yy = y + 100 + i * 42;
      ctx.fillStyle = '#ffd23a';
      ctx.fillText(`Especial ${i + 1}: ${esp.nombre}`, x + 205, yy);
      ctx.fillStyle = '#ddd';
      ctx.font = '12px "Trebuchet MS", sans-serif';
      envolverTexto(ctx, esp.descripcion, x + 205, yy + 15, 225, 14);
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    });
  },
};

// Dibuja el muñeco en una tarjeta (sin sombra de piso y sin plato)
function dibujarLuchadorEnRetrato(ctx, r) {
  let pose = r.pj.poseExtra ? r.pj.poseExtra(r) : null;
  if (!pose) pose = r.pj.tipo === 'perro' ? posePerroBase(r) : poseHumanaBase(r);
  const dibujarCuerpo = (c) => {
    if (r.pj.tipo === 'perro') dibujarPerro(c, 0, 0, 1, pose, r.apariencia);
    else dibujarHumano(c, 0, 0, 1, pose, r.apariencia);
  };
  if (Sprites.dibujar(ctx, r)) return;   // si tiene dibujo a mano, usamos ese
  if (r.apariencia.pixelArt) dibujarPixelado(ctx, 0, 0, 140, 130, r.apariencia, dibujarCuerpo);
  else dibujarCuerpo(ctx);
}

// Escribe un texto largo en varias líneas (corta por palabras)
function envolverTexto(ctx, texto, x, y, anchoMax, altoLinea) {
  const palabras = texto.split(' ');
  let linea = '';
  for (const palabra of palabras) {
    const prueba = linea ? linea + ' ' + palabra : palabra;
    if (ctx.measureText(prueba).width > anchoMax && linea) {
      ctx.fillText(linea, x, y);
      linea = palabra;
      y += altoLinea;
    } else linea = prueba;
  }
  ctx.fillText(linea, x, y);
}
