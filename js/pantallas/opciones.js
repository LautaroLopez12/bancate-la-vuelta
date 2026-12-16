// ============================================================
//  opciones.js  -  menú de OPCIONES (volumen y escenario)
// ============================================================
//
//  Se entra desde el menú de modos ("Opciones"). Tiene 3 filas:
//
//    Volumen     ◄ ■■■■■□□□□□ ►    de 0 (mudo) a 10
//    Escenario   ◄ Costanera ►      el que aparece marcado al elegir escenario
//    Volver
//
//  Arriba/abajo cambia de fila, izquierda/derecha cambia el valor.
//  Lo elegido se GUARDA en el navegador (localStorage), así la próxima vez
//  que abras el juego sigue igual. localStorage es como un archivo .txt
//  chiquito que el navegador guarda para cada página.

const Opciones = {
  volumen: 5,                    // 0 a 10 (5 = como sonaba antes)
  escenario: 'taragui-rock',     // id del escenario preferido
  CLAVE: 'bancate-la-vuelta-opciones',

  // Escenarios que se pueden elegir (los "especiales" no, como el del agua)
  escenariosElegibles() {
    return ESCENARIOS.filter((e) => !e.especial);
  },

  escenarioPreferido() {
    return this.escenariosElegibles().find((e) => e.id === this.escenario) || TaraguiRock;
  },

  cargar() {
    try {
      // JSON.parse pasa el texto guardado a un objeto (como json.loads en Python)
      const guardado = JSON.parse(localStorage.getItem(this.CLAVE) || '{}');
      if (typeof guardado.volumen === 'number') this.volumen = limitar(Math.round(guardado.volumen), 0, 10);
      if (typeof guardado.escenario === 'string') this.escenario = guardado.escenario;
    } catch (e) { /* si el navegador no deja guardar, seguimos con lo de fábrica */ }
    Sonido.ponerNivel(this.volumen);
  },

  guardar() {
    try {
      localStorage.setItem(this.CLAVE, JSON.stringify({ volumen: this.volumen, escenario: this.escenario }));
    } catch (e) { /* nada */ }
  },
};

const FILAS_OPCIONES = ['volumen', 'escenario', 'volver'];

const PantallaOpciones = {
  iniciar(volverA) {
    this.frame = 0;
    this.fila = 0;
    this.volverA = volverA || PantallaModos;   // a qué pantalla vuelve
    Efectos.limpiar();
  },

  actualizar() {
    this.frame++;
    const n = FILAS_OPCIONES.length;
    if (Entrada.algunoApreto('arriba')) { this.fila = (this.fila + n - 1) % n; Sonido.reproducir('mover'); }
    if (Entrada.algunoApreto('abajo')) { this.fila = (this.fila + 1) % n; Sonido.reproducir('mover'); }

    // izquierda = -1, derecha = +1
    const cambio = (Entrada.algunoApreto('der') ? 1 : 0) - (Entrada.algunoApreto('izq') ? 1 : 0);
    const fila = FILAS_OPCIONES[this.fila];
    if (cambio !== 0 && fila === 'volumen') {
      Opciones.volumen = limitar(Opciones.volumen + cambio, 0, 10);
      Sonido.ponerNivel(Opciones.volumen);
      Sonido.reproducir('elegir');      // suena con el volumen nuevo, para probarlo
      Opciones.guardar();
    }
    if (cambio !== 0 && fila === 'escenario') {
      const lista = Opciones.escenariosElegibles();
      const i = lista.indexOf(Opciones.escenarioPreferido());
      Opciones.escenario = lista[(i + cambio + lista.length) % lista.length].id;
      Sonido.reproducir('mover');
      Opciones.guardar();
    }

    const confirmar = this.frame > 10 && (Entrada.algunoApreto('golpe') || Entrada.algunoApreto('start'));
    const volver = Entrada.usarPausa() || Entrada.algunoApreto('patada');
    if (volver || (confirmar && fila === 'volver')) {
      Sonido.reproducir('elegir');
      Juego.irA(this.volverA);
    }
  },

  dibujar(ctx) {
    const A = ANCHO_PANTALLA, H = ALTO_PANTALLA;
    // De fondo, el escenario elegido (así ves cómo queda al cambiarlo)
    ponerEscala(ctx, CONFIG.ESCALA);
    Opciones.escenarioPreferido().dibujarFondo(ctx, this.frame);
    ponerEscala(ctx, 1);
    ctx.fillStyle = 'rgba(5,3,12,0.66)';
    ctx.fillRect(0, 0, A, H);

    textoConBorde(ctx, 'OPCIONES', A / 2, 92, 60, '#ffd23a', '#2a0b2e');

    const anchoFila = 560, altoFila = 70, sep = 20, y0 = 140;
    FILAS_OPCIONES.forEach((fila, i) => {
      const y = y0 + i * (altoFila + sep);
      const x = A / 2 - anchoFila / 2;
      const marcada = i === this.fila;
      ctx.fillStyle = marcada ? 'rgba(255,210,58,0.22)' : 'rgba(30,20,50,0.9)';
      redondeado(ctx, x, y, anchoFila, altoFila, 12);
      ctx.fill();
      ctx.lineWidth = marcada ? 5 : 3;
      ctx.strokeStyle = marcada ? '#ffd23a' : '#4a3d66';
      ctx.stroke();
      const medio = y + altoFila / 2 + 11;
      const color = marcada ? '#ffffff' : '#aaa';

      if (fila === 'volver') {
        textoConBorde(ctx, (marcada ? '► ' : '') + 'Volver', A / 2, medio, marcada ? 34 : 30, color, '#000');
        return;
      }
      textoConBorde(ctx, fila === 'volumen' ? 'Volumen' : 'Escenario', x + 24, medio, 30, color, '#000', 'left');
      const flechas = marcada ? '#ffd23a' : '#6a5d86';
      textoConBorde(ctx, '◄', x + 250, medio, 28, flechas, '#000');
      textoConBorde(ctx, '►', x + anchoFila - 26, medio, 28, flechas, '#000');

      if (fila === 'volumen') {
        // 10 rayitas: llenas hasta el volumen elegido
        for (let k = 0; k < 10; k++) {
          ctx.fillStyle = k < Opciones.volumen ? (marcada ? '#ffd23a' : '#c9a830') : 'rgba(255,255,255,0.15)';
          const alto = 12 + k * 2.6;
          ctx.fillRect(x + 276 + k * 22, y + altoFila / 2 + 18 - alto, 16, alto);
        }
        textoConBorde(ctx, Opciones.volumen === 0 ? 'MUDO' : String(Opciones.volumen), x + anchoFila - 62, medio, 26, color, '#000');
      } else {
        const nombre = Opciones.escenarioPreferido().nombreCorto || Opciones.escenarioPreferido().nombre;
        textoConBorde(ctx, nombre, x + 395, medio, 26, color, '#000');
      }
    });

    const ayuda = {
      volumen: 'Izquierda/Derecha sube o baja el volumen de todo el juego',
      escenario: 'El escenario que aparece marcado cuando se elige dónde pelear',
      volver: 'Lo que elegiste queda guardado para la próxima',
    }[FILAS_OPCIONES[this.fila]];
    textoConBorde(ctx, ayuda, A / 2, y0 + 3 * (altoFila + sep) + 26, 22, '#c9c2e6', '#000');

    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9c2e6';
    ctx.fillText('Arriba/Abajo elige la fila · Izquierda/Derecha cambia · PATADA o Esc vuelve', A / 2, H - 14);
  },
};
