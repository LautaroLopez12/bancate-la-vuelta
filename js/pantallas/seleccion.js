// ============================================================
//  seleccion.js  -  elegir personaje (o personajes, en 2 contra 2 y 3 contra 3)
// ============================================================
//
//  Cada jugador mueve su cursor con izquierda/derecha, confirma con GOLPE
//  y cancela con PATADA. En "2 contra 2" cada uno confirma DOS veces, y en
//  "3 contra 3" TRES (el orden en que confirmás es el orden en que entran a pelear).
//  Con ABAJO se va al botón chiquito "Al azar": GOLPE ahí te da uno cualquiera.
//  Contra la CPU, el jugador 2 lo elige la computadora, al azar, con una
//  "ruleta" que gira un ratito.
//
//  Recibe el "modo" que se armó en modos.js: { rival, dificultad, porEquipo }

const PantallaSeleccion = {
  iniciar(modo) {
    this.modo = modo || { rival: 'jugadores', porEquipo: 1 };
    this.porEquipo = this.modo.porEquipo || 1;
    this.contraCPU = this.modo.rival === 'cpu';
    this.frame = 0;
    this.cursor = { 1: 0, 2: Math.min(1, PERSONAJES.length - 1) };
    this.enAzar = { 1: false, 2: false };   // ¿el cursor está en el botón "Al azar"?
    this.elegidos = { 1: [], 2: [] };   // listas de personajes ya confirmados por cada jugador
    this.ruleta = 0;                    // frames que le faltan a la ruleta de la CPU
    this.cuentaFinal = -1;
    // "Muñequitos" que se dibujan en las tarjetas (usamos un Actor de cada personaje)
    this.retratos = PERSONAJES.map((pj) => new Actor(pj.id, 0, 1));
    Efectos.limpiar();
  },

  // ¿Ya eligió todos los que le tocan?
  listo(j) {
    return this.elegidos[j].length >= this.porEquipo;
  },

  actualizar() {
    this.frame++;
    this.retratos.forEach((r) => r.actualizar());

    for (const j of [1, 2]) {
      if (j === 2 && this.contraCPU) continue;   // el jugador 2 lo maneja la CPU
      if (!this.listo(j)) {
        if (Entrada.apreto(j, 'izq')) { this.enAzar[j] = false; this.cursor[j] = (this.cursor[j] + PERSONAJES.length - 1) % PERSONAJES.length; Sonido.reproducir('mover'); }
        if (Entrada.apreto(j, 'der')) { this.enAzar[j] = false; this.cursor[j] = (this.cursor[j] + 1) % PERSONAJES.length; Sonido.reproducir('mover'); }
        if (Entrada.apreto(j, 'abajo') && !this.enAzar[j]) { this.enAzar[j] = true; Sonido.reproducir('mover'); }
        if (Entrada.apreto(j, 'arriba') && this.enAzar[j]) { this.enAzar[j] = false; Sonido.reproducir('mover'); }
        if (Entrada.apreto(j, 'golpe') || Entrada.apreto(j, 'start')) {
          if (this.enAzar[j]) this.cursor[j] = PERSONAJES.indexOf(this.unoAlAzar(j));
          this.elegidos[j].push(PERSONAJES[this.cursor[j]]);   // push = append de Python
          Sonido.reproducir('elegir');
        }
      }
      // PATADA saca el último que eligió (contra la CPU, también lo que eligió la CPU)
      if (Entrada.apreto(j, 'patada') && this.cuentaFinal < 0 && this.elegidos[j].length > 0) {
        this.elegidos[j].pop();
        if (this.contraCPU) { this.elegidos[2] = []; this.ruleta = 0; }
      }
    }
    if (this.contraCPU) this.actualizarCPU();
    if (Entrada.usarPausa()) Juego.irA(PantallaModos, this.modo);

    if (this.listo(1) && this.listo(2) && this.cuentaFinal < 0) this.cuentaFinal = 50;
    if (this.cuentaFinal > 0 && --this.cuentaFinal === 0) {
      // Ahora se elige el escenario (pantallas/escenario.js)
      Juego.irA(PantallaEscenario, { equipo1: this.elegidos[1], equipo2: this.elegidos[2], modo: this.modo });
    }
  },

  // Un personaje al azar, pero sin repetir uno que ya esté en el equipo (si se puede)
  unoAlAzar(j) {
    const libres = PERSONAJES.filter((pj) => !this.elegidos[j].includes(pj));
    return elegirAlAzar(libres.length ? libres : PERSONAJES);
  },

  // La CPU elige cuando el jugador 1 ya terminó: la ruleta gira y frena en uno al azar
  actualizarCPU() {
    if (!this.listo(1) || this.listo(2)) return;
    if (this.ruleta === 0) this.ruleta = 46;
    this.ruleta--;
    if (this.ruleta % 4 === 0) { this.cursor[2] = (this.cursor[2] + 1) % PERSONAJES.length; Sonido.reproducir('mover'); }
    if (this.ruleta === 0) {
      this.cursor[2] = PERSONAJES.indexOf(this.unoAlAzar(2));
      this.elegidos[2].push(PERSONAJES[this.cursor[2]]);
      Sonido.reproducir('elegir');
    }
  },

  nombreJugador(j) {
    if (j === 2 && this.contraCPU) return 'CPU · ' + DIFICULTADES[this.modo.dificultad || 'normal'].nombre.toUpperCase();
    return 'JUGADOR ' + j;
  },

  dibujar(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    ponerEscala(ctx, CONFIG.ESCALA);
    TaraguiRock.dibujarFondo(ctx, this.frame);
    ponerEscala(ctx, 1);
    ctx.fillStyle = 'rgba(5,3,12,0.7)';
    ctx.fillRect(0, 0, A, H);

    textoConBorde(ctx, this.porEquipo > 1 ? 'ELEGÍ TU EQUIPO' : 'ELEGÍ TU LUCHADOR', A / 2, 60, 52, '#ffd23a', '#2a0b2e');

    // Tarjetas
    // con muchos personajes las tarjetas se achican para que entren todas en la pantalla
    const separacion = PERSONAJES.length > 4 ? 14 : 26;
    const anchoTarjeta = Math.min(170, Math.floor((A - 30 - (PERSONAJES.length - 1) * separacion) / PERSONAJES.length));
    const altoTarjeta = 196;
    const total = PERSONAJES.length * anchoTarjeta + (PERSONAJES.length - 1) * separacion;
    const x0 = A / 2 - total / 2;
    const y0 = 90;

    PERSONAJES.forEach((pj, i) => {
      const x = x0 + i * (anchoTarjeta + separacion);
      // ¿Está el cursor acá (y todavía eligiendo)? ¿Cuántas veces lo eligió cada uno?
      const veces1 = this.elegidos[1].filter((e) => e === pj).length;
      const veces2 = this.elegidos[2].filter((e) => e === pj).length;
      const elegido1 = (this.cursor[1] === i && !this.listo(1) && !this.enAzar[1]) || veces1 > 0;
      const elegido2 = (this.cursor[2] === i && !this.listo(2) && !this.enAzar[2]) || veces2 > 0;

      ctx.fillStyle = 'rgba(30,20,50,0.9)';
      redondeado(ctx, x, y0, anchoTarjeta, altoTarjeta, 12);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = this.colorBorde(ctx, x, anchoTarjeta, elegido1, elegido2);
      ctx.stroke();

      // Muñeco
      const r = this.retratos[i];
      r.estado = veces1 + veces2 > 0 ? 'victoria' : 'quieto';
      if (pj.tipo === 'perro') r.estado = 'quieto';
      dibujarMunecoEnTarjeta(ctx, r, x, y0, anchoTarjeta, altoTarjeta);
      dibujarNombreEnTarjeta(ctx, pj, x, y0, anchoTarjeta, altoTarjeta);
      // Algunos dicen algo cuando los eligen (globito arriba del muñeco)
      if (pj.seleccion && pj.seleccion.frase && veces1 + veces2 > 0) this.dibujarGlobo(ctx, pj.seleccion.frase, x + anchoTarjeta / 2, y0 - 4);
      const marca2 = this.contraCPU ? 'CPU' : '2P';
      if (elegido1) textoConBorde(ctx, '1P' + ' ✔'.repeat(veces1), x + 10, y0 + 30, 24, '#ff4a4a', '#000', 'left');
      if (elegido2) textoConBorde(ctx, marca2 + ' ✔'.repeat(veces2), x + anchoTarjeta - 10, y0 + 30, 24, '#3fa0ff', '#000', 'right');
    });

    this.dibujarBotonAzar(ctx, A / 2 - 55, 291, 110, 22);

    // Fichas con info de lo que eligió cada uno
    // (si ya terminó de elegir, muestra el último que eligió)
    for (const j of [1, 2]) {
      const pj = this.listo(j) ? this.elegidos[j][this.elegidos[j].length - 1] : PERSONAJES[this.cursor[j]];
      const x = j === 1 ? 30 : A - 30 - 440;
      if (this.enAzar[j] && !this.listo(j)) { this.dibujarFichaAzar(ctx, x, 318, j); continue; }
      this.dibujarFicha(ctx, pj, x, 318, j === 1 ? '#ff4a4a' : '#3fa0ff', this.nombreJugador(j), this.textoEquipo(j));
    }

    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9c2e6';
    ctx.fillText('Izquierda/Derecha para elegir · Abajo: al azar · GOLPE confirma · PATADA cancela · Esc vuelve', A / 2, H - 14);

    if (this.cuentaFinal > 0) textoConBorde(ctx, '¡VAMOS!', A / 2, 300, 70, '#ffd23a', '#2a0b2e');
  },

  // Rojo si lo marca el J1, azul si lo marca el J2, mitad y mitad si lo marcan los dos
  colorBorde(ctx, x, ancho, marca1, marca2) {
    if (marca1 && marca2) {
      const grad = ctx.createLinearGradient(x, 0, x + ancho, 0);
      grad.addColorStop(0.5, '#ff4a4a'); grad.addColorStop(0.5, '#3fa0ff');
      return grad;
    }
    return marca1 ? '#ff4a4a' : (marca2 ? '#3fa0ff' : '#4a3d66');
  },

  // El botón chiquito de abajo de los personajes
  dibujarBotonAzar(ctx, x, y, w, h) {
    const marca1 = this.enAzar[1] && !this.listo(1), marca2 = this.enAzar[2] && !this.listo(2);
    ctx.fillStyle = 'rgba(30,20,50,0.9)';
    redondeado(ctx, x, y, w, h, 7);
    ctx.fill();
    ctx.lineWidth = marca1 || marca2 ? 4 : 2;
    ctx.strokeStyle = this.colorBorde(ctx, x, w, marca1, marca2);
    ctx.stroke();
    textoConBorde(ctx, '? AL AZAR', x + w / 2, y + 17, 17, marca1 || marca2 ? '#ffffff' : '#c9c2e6', '#000');
  },

  // La ficha de abajo cuando el cursor está en "Al azar" (todavía no se sabe quién sale)
  dibujarFichaAzar(ctx, x, y, j) {
    const w = 440, h = 196, color = j === 1 ? '#ff4a4a' : '#3fa0ff';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    redondeado(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(this.nombreJugador(j), x + 14, y + 22);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'right';
    ctx.fillText(this.textoEquipo(j), x + w - 14, y + 22);
    textoConBorde(ctx, '?', x + w / 2, y + 120, 90, color, '#000');
    textoConBorde(ctx, 'El que toque, toca', x + w / 2, y + 166, 26, '#fff', '#000');
  },

  dibujarGlobo(ctx, texto, x, y) {
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(texto).width + 16;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    redondeado(ctx, x - w / 2, y - 14, w, 24, 8);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 5, y + 10); ctx.lineTo(x + 2, y + 18); ctx.lineTo(x + 6, y + 10); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.textAlign = 'center';
    ctx.fillText(texto, x, y + 3);
  },

  // En 2 contra 2 (o 3 contra 3): "Metralleta López + ?" (los que ya eligió y los que faltan)
  textoEquipo(j) {
    if (this.porEquipo === 1) return '';
    const nombres = this.elegidos[j].map((pj) => pj.nombre);
    while (nombres.length < this.porEquipo) nombres.push('?');
    return 'Equipo: ' + nombres.join(' + ');
  },

  dibujarFicha(ctx, pj, x, y, color, titulo, equipo) {
    const w = 440, h = 196;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    redondeado(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(titulo, x + 14, y + 22);
    if (equipo) {
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      ctx.fillText(equipo, x + w - 14, y + 22);
      ctx.textAlign = 'left';
    }
    textoConBorde(ctx, pj.nombre, x + 14, y + 52, 30, '#fff', '#000', 'left');
    ctx.font = 'italic 14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd23a';
    ctx.textAlign = 'left';
    if (pj.apodo) ctx.fillText('"' + pj.apodo + '"', x + 14, y + 72);   // algunos no tienen apodo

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

    // Especiales: solo el nombre (lo que hace cada uno queda como sorpresa)
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd23a';
    pj.especiales.forEach((esp, i) => {
      ctx.fillText(`Especial ${i + 1}:`, x + 205, y + 100 + i * 42);
      ctx.fillStyle = '#fff';
      ctx.fillText(esp.nombre, x + 205, y + 117 + i * 42);
      ctx.fillStyle = '#ffd23a';
    });
  },
};

// Estas dos las usan la selección y la lista de combos (combos.js).
// El muñeco adentro de una tarjeta, recortado para que no se salga
function dibujarMunecoEnTarjeta(ctx, r, x, y, ancho, alto) {
  const pj = r.pj;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, ancho, alto); ctx.clip();
  // con dibujos, el tamaño depende de su altura (Rocky es más alto que Metralleta)
  const perroMuñeco = pj.tipo === 'perro' && !pj.sprites;
  const escalaRetrato = pj.sprites ? 1.62 * 84 / pj.cuerpo.alto : (perroMuñeco ? 1.25 : 1.62);
  ctx.translate(x + ancho / 2 - (perroMuñeco ? 12 : 0), y + alto - 50);
  ctx.scale(escalaRetrato, escalaRetrato);
  r.x = 0; r.y = 0;
  dibujarLuchadorEnRetrato(ctx, r);
  ctx.restore();
}

// El nombre abajo de la tarjeta: se achica si no entra (ej: METRALLETA LÓPEZ)
function dibujarNombreEnTarjeta(ctx, pj, x, y, ancho, alto) {
  const nombre = pj.nombre.toUpperCase();
  ctx.font = '26px Bangers, Impact, "Arial Black", sans-serif';
  const tam = Math.min(26, Math.floor(26 * (ancho - 12) / ctx.measureText(nombre).width));
  textoConBorde(ctx, nombre, x + ancho / 2, y + alto - 16, tam, '#ffffff', '#000');
}

// Dibuja el muñeco en una tarjeta (sin sombra de piso y sin plato)
function dibujarLuchadorEnRetrato(ctx, r) {
  let pose = r.pj.poseExtra ? r.pj.poseExtra(r) : null;
  if (!pose) pose = r.pj.tipo === 'perro' ? posePerroBase(r) : poseHumanaBase(r);
  const dibujarCuerpo = (c) => {
    if (r.pj.tipo === 'perro') dibujarPerro(c, 0, 0, 1, pose, r.apariencia);
    else dibujarHumano(c, 0, 0, 1, pose, r.apariencia);
  };
  if (Sprites.dibujar(ctx, r)) return;   // si tiene dibujo a mano, usamos ese
  // si la pose de cuando lo eligen todavía no cargó, mostramos la guardia (nunca el muñeco)
  if (r.pj.sprites && Sprites.dibujarImagen(ctx, r, 'guardia_1')) return;
  if (r.apariencia.pixelArt) dibujarPixelado(ctx, 0, 0, 140, 130, r.apariencia, dibujarCuerpo);
  else dibujarCuerpo(ctx);
}
