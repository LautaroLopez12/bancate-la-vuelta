// ============================================================
//  combos.js  -  la lista de combos de cada personaje
// ============================================================
//
//  Se abre desde dos lugares:
//    - el menú de modos ("Combos"): primero elegís entre todos los personajes.
//    - la pausa de la pelea: muestra los de TU equipo. Si es 1 contra 1 hay un
//      solo personaje, así que va directo a sus combos.
//
//  Los combos NO se escriben acá: cada personaje tiene su `listaCombos` en su
//  archivo. Es una lista de objetos (en Python sería una lista de diccionarios):
//    { nombre: 'El culazo', pasos: ['golpe', 'patada', 'patada'], nota: 'opcional' }
//
//  Recibe  { personajes: [...], cursor, alVolver }.  alVolver es una FUNCIÓN: la
//  llamamos cuando el jugador quiere salir (en JS, como en Python, una función
//  se puede guardar en una variable y pasarla como dato).

// Cómo se muestra cada paso: [texto, color]. Los que no tienen color son movimientos.
const PASOS_COMBO = {
  golpe: ['Golpe', '#c23b4e'],
  patada: ['Patada', '#2f6fc4'],
  especial1: ['Especial 1', '#b5661a'],
  especial2: ['Especial 2', '#2f8a55'],
  emote1: ['Emote 1', '#7a48b0'],
  emote2: ['Emote 2', '#7a48b0'],
  salto: ['Salto'],
  abajo: ['Abajo +'],
  adelante2: ['Adelante x2'],
  acercarse: ['acercate'],
};

const PantallaCombos = {
  iniciar(datos) {
    this.personajes = datos.personajes;
    this.alVolver = datos.alVolver;
    this.cursor = datos.cursor || 0;
    this.enPausa = !!datos.enPausa;                // en la pausa, de fondo queda la pelea
    this.viendo = this.personajes.length === 1;    // false = eligiendo personaje, true = viendo sus combos
    this.frame = 0;
    this.retratos = this.personajes.map((pj) => new Actor(pj.id, 0, 1));
  },

  actualizar() {
    this.frame++;
    this.retratos.forEach((r) => r.actualizar());

    // Izquierda/derecha cambia de personaje (también mientras ves los combos)
    const n = this.personajes.length;
    const cambio = (Entrada.algunoApreto('der') ? 1 : 0) - (Entrada.algunoApreto('izq') ? 1 : 0);
    if (cambio !== 0 && n > 1) { this.cursor = (this.cursor + cambio + n) % n; Sonido.reproducir('mover'); }

    if (!this.viendo && (Entrada.algunoApreto('golpe') || Entrada.algunoApreto('start'))) {
      this.viendo = true;
      Sonido.reproducir('elegir');
      return;
    }
    if (Entrada.usarPausa() || Entrada.algunoApreto('patada')) {
      Sonido.reproducir('mover');
      if (this.viendo && n > 1) this.viendo = false;   // de los combos a elegir personaje
      else this.alVolver();
    }
  },

  dibujar(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    if (!this.enPausa) {
      ponerEscala(ctx, CONFIG.ESCALA);
      TaraguiRock.dibujarFondo(ctx, this.frame);
    }
    ponerEscala(ctx, 1);
    ctx.fillStyle = 'rgba(5,3,12,0.8)';
    ctx.fillRect(0, 0, A, H);

    if (this.viendo) this.dibujarCombos(ctx); else this.dibujarPersonajes(ctx);

    const ayuda = !this.viendo ? 'Izquierda/Derecha para elegir · GOLPE o ENTER ve los combos · PATADA o Esc vuelve'
      : (this.personajes.length > 1 ? 'Izquierda/Derecha cambia de personaje · ' : '') + 'PATADA o Esc vuelve';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9c2e6';
    ctx.fillText(ayuda, A / 2, H - 14);
  },

  // Paso 1: las tarjetas para elegir de quién ver los combos
  dibujarPersonajes(ctx) {
    const A = ANCHO_PANTALLA;
    textoConBorde(ctx, '¿DE QUIÉN QUERÉS VER LOS COMBOS?', A / 2, 100, 48, '#ffd23a', '#2a0b2e');
    const n = this.personajes.length, sep = 14, alto = 230, y = 160;
    const ancho = Math.min(170, Math.floor((A - 30 - (n - 1) * sep) / n));
    const x0 = A / 2 - (n * ancho + (n - 1) * sep) / 2;
    this.personajes.forEach((pj, i) => {
      this.dibujarTarjeta(ctx, i, x0 + i * (ancho + sep), y, ancho, alto, i === this.cursor);
    });
  },

  dibujarTarjeta(ctx, i, x, y, ancho, alto, marcada) {
    ctx.fillStyle = marcada ? 'rgba(90,70,40,0.9)' : 'rgba(30,20,50,0.9)';
    redondeado(ctx, x, y, ancho, alto, 12);
    ctx.fill();
    ctx.lineWidth = marcada ? 5 : 3;
    ctx.strokeStyle = marcada ? '#ffd23a' : '#4a3d66';
    ctx.stroke();
    dibujarMunecoEnTarjeta(ctx, this.retratos[i], x, y, ancho, alto);
    dibujarNombreEnTarjeta(ctx, this.personajes[i], x, y, ancho, alto);
  },

  // Paso 2: los combos del personaje elegido, uno por renglón
  dibujarCombos(ctx) {
    const pj = this.personajes[this.cursor];
    textoConBorde(ctx, 'COMBOS DE ' + pj.nombre.toUpperCase(), ANCHO_PANTALLA / 2, 56, 46, '#ffd23a', '#2a0b2e');
    this.dibujarTarjeta(ctx, this.cursor, 24, 84, 160, 230, false);
    this.dibujarBotones(ctx, 24, 330, 160);

    const x = 204, ancho = ANCHO_PANTALLA - x - 24, alto = 62, sep = 7;
    pj.listaCombos.forEach((combo, i) => {
      const y = 84 + i * (alto + sep);
      ctx.fillStyle = 'rgba(30,20,50,0.9)';
      redondeado(ctx, x, y, ancho, alto, 10);
      ctx.fill();
      textoConBorde(ctx, combo.nombre, x + 14, y + 23, 22, '#ffffff', '#000', 'left');
      if (combo.nota) {
        ctx.font = 'italic 13px "Trebuchet MS", sans-serif';
        ctx.fillStyle = '#ffd23a';
        ctx.textAlign = 'right';
        ctx.fillText(combo.nota, x + ancho - 14, y + 21);
      }
      this.dibujarPasos(ctx, combo.pasos, x + 14, y + 32);
    });
  },

  // Los botones de un combo, uno al lado del otro
  dibujarPasos(ctx, pasos, x, y) {
    ctx.textAlign = 'left';
    for (const paso of pasos) {
      const [texto, color] = PASOS_COMBO[paso];   // "desempaquetar", como a, b = lista en Python
      ctx.font = (color ? 'bold' : 'italic') + ' 13px "Trebuchet MS", sans-serif';
      const w = ctx.measureText(texto).width + (color ? 18 : 6);
      if (color) {
        ctx.fillStyle = color;
        redondeado(ctx, x, y, w, 22, 6);
        ctx.fill();
      }
      ctx.fillStyle = color ? '#fff' : '#9fe6ff';
      ctx.fillText(texto, x + (color ? 9 : 3), y + 16);
      x += w + 7;
    }
  },

  // Recordatorio de qué tecla es cada botón: J1, J2 y joystick
  dibujarBotones(ctx, x, y, ancho) {
    const filas = [
      ['', 'J1', 'J2', 'PS4'],
      ['Golpe', 'F', '1·K', '□'],
      ['Patada', 'G', '2·L', '✕'],
      ['Esp. 1', 'R', '4·I', '○'],
      ['Esp. 2', 'T', '5·O', '△'],
      ['Emote 1', '1', '7·8', 'L1'],
      ['Emote 2', '2', '8·9', 'R1'],
    ];
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    redondeado(ctx, x, y, ancho, filas.length * 23 + 8, 10);
    ctx.fill();
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    filas.forEach((fila, i) => {
      fila.forEach((celda, k) => {
        ctx.textAlign = k === 0 ? 'left' : 'center';
        ctx.fillStyle = i === 0 ? '#ffd23a' : (k === 0 ? '#c9c2e6' : '#fff');
        ctx.fillText(celda, x + [8, 74, 105, 141][k], y + 20 + i * 23);
      });
    });
  },
};
