// ============================================================
//  taragui-rock.js  -  escenario: el escenario del Taragüí Rock
// ============================================================
//
//  Un escenario de rock en el estadio Cocomarola (Corrientes), de noche,
//  sin público. Atrás, una pantalla gigante con un cartel del festival
//  (dibujado por nosotros, inspirado en el real, no es el logo oficial).
//
//  Cómo está armado:
//   - dibujarEstatico(): lo que nunca se mueve (cielo, estructura, piso).
//     Se dibuja UNA sola vez en una imagen aparte y después se copia
//     cada frame. Así el juego anda rápido.
//   - dibujarFondo(): cada frame, encima de lo estático: luces que se
//     mueven y lo que pasa en la pantalla.
//   - dibujarFrente(): cosas que van DELANTE de los luchadores (humo).
//
//  Más adelante: banda tocando atrás (hay lugar al lado de la batería).

const ESCENARIOS = [];

const TaraguiRock = {
  id: 'taragui-rock',
  nombre: 'Taragüí Rock - Estadio Cocomarola',
  nombreCorto: 'Taragüí Rock',
  imagenEstatica: null,

  // ----------------------------------------------------------
  dibujarFondo(ctx, t) {
    if (!this.imagenEstatica) this.imagenEstatica = this.crearImagenEstatica();
    ctx.drawImage(this.imagenEstatica, 0, 0, CONFIG.ANCHO, CONFIG.ALTO);
    this.dibujarPantallaGrande(ctx, t);
    this.dibujarPantallasCostado(ctx, t);
    this.dibujarHaces(ctx, t);
  },

  dibujarFrente(ctx, t) {
    // Humo bajito que pasa por delante
    for (let i = 0; i < 6; i++) {
      const x = ((t * 0.25 + i * 97) % (CONFIG.ANCHO + 160)) - 80;
      const g = ctx.createRadialGradient(x, 262, 2, x, 262, 60);
      g.addColorStop(0, 'rgba(200,190,255,0.10)');
      g.addColorStop(1, 'rgba(200,190,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 60, 205, 120, 65);
    }
  },

  // ----------------------------------------------------------
  //  Parte estática (se dibuja una vez, en una imagen grande para que quede nítida)
  // ----------------------------------------------------------
  crearImagenEstatica() {
    const lienzo = document.createElement('canvas');
    const escala = Math.ceil(CONFIG.ESCALA * CONFIG.NITIDEZ * Camara.ZOOM);   // con zoom, más resolución
    lienzo.width = CONFIG.ANCHO * escala;
    lienzo.height = CONFIG.ALTO * escala;
    const ctx = lienzo.getContext('2d');
    ctx.scale(escala, escala);

    this.dibujarCielo(ctx);
    this.dibujarEstadio(ctx);
    this.dibujarEstructura(ctx);
    this.dibujarEquipos(ctx);
    this.dibujarPiso(ctx);
    return lienzo;
  },

  dibujarCielo(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 190);
    g.addColorStop(0, '#07061a');
    g.addColorStop(0.6, '#1c1238');
    g.addColorStop(1, '#3a1d4f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CONFIG.ANCHO, CONFIG.ALTO);
    // estrellitas (siempre en el mismo lugar: usamos una cuenta en vez de azar)
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 137) % CONFIG.ANCHO;
      const y = (i * 71) % 110;
      ctx.fillRect(x, y, 1, 1);
    }
  },

  dibujarEstadio(ctx) {
    // Tribunas del Cocomarola a lo lejos (vacías, en sombra)
    ctx.fillStyle = '#140f24';
    ctx.beginPath();
    ctx.moveTo(0, 120); ctx.lineTo(120, 140); ctx.lineTo(120, 200); ctx.lineTo(0, 200);
    ctx.moveTo(480, 120); ctx.lineTo(360, 140); ctx.lineTo(360, 200); ctx.lineTo(480, 200);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,60,120,0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(0, 130 + i * 11); ctx.lineTo(120, 146 + i * 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(480, 130 + i * 11); ctx.lineTo(360, 146 + i * 9); ctx.stroke();
    }
    // Torres de iluminación del estadio
    for (const x of [22, 458]) {
      ctx.fillStyle = '#1d1a2c';
      ctx.fillRect(x - 2, 22, 4, 110);
      ctx.fillStyle = '#2b2740';
      ctx.fillRect(x - 13, 12, 26, 12);
      for (let i = 0; i < 4; i++) {
        for (let k = 0; k < 2; k++) {
          ctx.fillStyle = '#fffbe0';
          ctx.fillRect(x - 11 + i * 6, 14 + k * 5, 4, 3);
        }
      }
      const glow = ctx.createRadialGradient(x, 18, 2, x, 18, 40);
      glow.addColorStop(0, 'rgba(255,250,220,0.45)');
      glow.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 40, -20, 80, 80);
    }
  },

  // Estructura metálica del escenario (el "techo" de caños)
  dibujarEstructura(ctx) {
    const truss = (x, y, w, h, vertical) => {
      ctx.fillStyle = '#2c2a36';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#5a5768';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      ctx.beginPath();
      if (vertical) {
        for (let yy = y; yy < y + h; yy += w) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy + w); ctx.moveTo(x + w, yy); ctx.lineTo(x, yy + w); }
      } else {
        for (let xx = x; xx < x + w; xx += h) { ctx.moveTo(xx, y); ctx.lineTo(xx + h, y + h); ctx.moveTo(xx + h, y); ctx.lineTo(xx, y + h); }
      }
      ctx.stroke();
    };
    // fondo negro del escenario (telón)
    ctx.fillStyle = '#0c0a14';
    ctx.fillRect(48, 30, 384, 165);
    truss(40, 18, 400, 12, false);       // techo
    truss(40, 30, 10, 165, true);        // columna izq
    truss(430, 30, 10, 165, true);       // columna der
    // Tachos de luces colgados del techo
    for (let i = 0; i < 9; i++) {
      const x = 62 + i * 45;
      ctx.fillStyle = '#18161f';
      ctx.fillRect(x - 4, 30, 8, 7);
      ctx.fillStyle = '#3d3a4a';
      ctx.fillRect(x - 1, 28, 2, 3);
    }
  },

  // Batería, equipos y parlantes (el lugar de la banda queda listo para después)
  dibujarEquipos(ctx) {
    // Tarima de la batería
    ctx.fillStyle = '#1b1824';
    ctx.fillRect(195, 172, 90, 18);
    ctx.fillStyle = '#2a2636';
    ctx.fillRect(195, 172, 90, 3);
    // Batería
    const tambor = (x, y, rx, ry, color) => {
      elipse(ctx, x, y, rx, ry, 0, color);
      elipse(ctx, x, y - ry * 0.5, rx, ry * 0.45, 0, '#d9d6e0');
    };
    tambor(240, 164, 12, 9, '#8b1d3b');    // bombo
    ctx.fillStyle = '#f2e9c9';
    ctx.font = 'bold 5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BLV', 240, 166);
    tambor(224, 158, 5, 4, '#8b1d3b');
    tambor(256, 158, 5, 4, '#8b1d3b');
    tambor(266, 165, 6, 5, '#8b1d3b');
    ctx.strokeStyle = '#b8b39a';
    ctx.lineWidth = 1;
    for (const [x, y] of [[212, 146], [270, 144]]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, 172); ctx.stroke();
      elipse(ctx, x, y, 8, 1.5, 0, '#d8b84a');
    }
    // Equipos (amplificadores) a los costados
    for (const x of [70, 372]) {
      for (let k = 0; k < 2; k++) {
        const y = 140 + k * 26;
        ctx.fillStyle = '#121016';
        ctx.fillRect(x, y, 38, 25);
        ctx.fillStyle = '#26232d';
        ctx.fillRect(x + 2, y + 2, 34, 21);
        ctx.strokeStyle = '#3a3644';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 3, y + 5 + i * 5); ctx.lineTo(x + 35, y + 5 + i * 5); ctx.stroke(); }
      }
      ctx.fillStyle = '#1a1820';
      ctx.fillRect(x, 130, 38, 10);
      ctx.fillStyle = '#c9a54a';
      for (let i = 0; i < 6; i++) ctx.fillRect(x + 4 + i * 5, 134, 2, 2);
    }
    // Pies de micrófono (para la banda del futuro)
    ctx.strokeStyle = '#6d6a7a';
    for (const x of [150, 330]) {
      ctx.beginPath(); ctx.moveTo(x, 190); ctx.lineTo(x, 150); ctx.lineTo(x + 6, 146); ctx.stroke();
      circulo(ctx, x + 7, 145, 1.6, '#222');
    }
  },

  dibujarPiso(ctx) {
    // Piso del escenario (madera negra) con perspectiva
    const g = ctx.createLinearGradient(0, 190, 0, 252);
    g.addColorStop(0, '#1d1822');
    g.addColorStop(1, '#2f2633');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(40, 190); ctx.lineTo(440, 190); ctx.lineTo(480, 252); ctx.lineTo(0, 252);
    ctx.closePath();
    ctx.fill();
    // tablas
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 16; i++) {
      const xArriba = 40 + i * 25;
      const xAbajo = i * 30;
      ctx.beginPath(); ctx.moveTo(xArriba, 190); ctx.lineTo(xAbajo, 252); ctx.stroke();
    }
    for (const y of [200, 214, 232]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(480, y); ctx.stroke();
    }
    // Cinta de "no pisar" en el borde
    ctx.fillStyle = '#d8b02a';
    ctx.fillRect(0, 250, 480, 2);
    // Frente del escenario
    ctx.fillStyle = '#09080d';
    ctx.fillRect(0, 252, 480, 18);
    // Monitores (retornos) en el borde
    for (const x of [100, 220, 340]) {
      ctx.fillStyle = '#141219';
      ctx.beginPath();
      ctx.moveTo(x, 252); ctx.lineTo(x + 6, 244); ctx.lineTo(x + 34, 244); ctx.lineTo(x + 40, 252);
      ctx.fill();
      ctx.fillStyle = '#2a2632';
      ctx.fillRect(x + 9, 246, 22, 4);
    }
  },

  // ----------------------------------------------------------
  //  Parte animada
  // ----------------------------------------------------------
  dibujarPantallaGrande(ctx, t) {
    const x = 130, y = 40, w = 220, h = 118;
    ctx.fillStyle = '#05040a';
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();       // lo que se dibuje ahora queda adentro de la pantalla

    // Fondo de la pantalla: colores que se mueven
    const fase = t * 0.01;
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, `hsl(${(300 + Math.sin(fase) * 30) | 0}, 70%, 28%)`);
    g.addColorStop(1, `hsl(${(200 + Math.cos(fase) * 30) | 0}, 70%, 24%)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Cada ~10 segundos alterna entre el logo y un ecualizador
    const momento = Math.floor(t / 600) % 3;
    if (momento === 2) this.dibujarEcualizador(ctx, x, y, w, h, t);
    else dibujarLogoTaragui(ctx, x + w / 2, y + h / 2 + 2, 50, t);

    // Líneas de pantalla LED
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let yy = y; yy < y + h; yy += 2) ctx.fillRect(x, yy, w, 1);
    ctx.restore();
  },

  dibujarEcualizador(ctx, x, y, w, h, t) {
    const barras = 22;
    for (let i = 0; i < barras; i++) {
      const alto = (Math.sin(t * 0.09 + i * 0.7) * 0.5 + 0.5) * (h - 30) * (0.5 + 0.5 * Math.sin(i * 1.3 + t * 0.02));
      ctx.fillStyle = `hsl(${(i * 14 + t) % 360}, 90%, 60%)`;
      ctx.fillRect(x + 6 + i * (w - 12) / barras, y + h - 10 - alto, (w - 12) / barras - 2, alto);
    }
    ctx.font = '20px Bangers, Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText('BANCATE LA VUELTA', x + w / 2, y + 26);
  },

  dibujarPantallasCostado(ctx, t) {
    for (const x of [58, 366]) {
      const y = 56, w = 56, h = 74;
      ctx.fillStyle = '#05040a';
      ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      const g = ctx.createLinearGradient(x, y, x, y + h);
      const tonoBase = (t * 0.5 + (x > 200 ? 60 : 0)) % 360;
      g.addColorStop(0, `hsl(${(tonoBase + 300) % 360}, 80%, 45%)`);
      g.addColorStop(1, `hsl(${(tonoBase + 260) % 360}, 80%, 25%)`);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      dibujarLogoTaragui(ctx, x + w / 2, y + h / 2, 20, t);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      for (let yy = y; yy < y + h; yy += 2) ctx.fillRect(x, yy, w, 1);
    }
  },

  // Haces de luz que se mueven desde el techo
  dibujarHaces(ctx, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';   // los colores se suman, como la luz real
    const colores = ['255,60,170', '60,200,255', '255,200,60', '140,90,255'];
    for (let i = 0; i < 9; i++) {
      const x = 62 + i * 45;
      const ang = Math.sin(t * 0.012 + i * 0.9) * 0.45;
      const largo = 230;
      const xFin = x + Math.sin(ang) * largo;
      const yFin = 37 + Math.cos(ang) * largo;
      const g = ctx.createLinearGradient(x, 37, xFin, yFin);
      const c = colores[i % colores.length];
      g.addColorStop(0, `rgba(${c},0.22)`);
      g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 2, 37);
      ctx.lineTo(xFin - 26, yFin);
      ctx.lineTo(xFin + 26, yFin);
      ctx.lineTo(x + 2, 37);
      ctx.closePath();
      ctx.fill();
      circulo(ctx, x, 36, 2.5, `rgba(${c},0.9)`);
    }
    ctx.restore();
  },
};

// El cartel del festival (diseño propio inspirado en el Taragüí Rock).
// (cx, cy) = centro, r = radio del círculo.
function dibujarLogoTaragui(ctx, cx, cy, r, t) {
  const pulso = 1 + Math.sin(t * 0.06) * 0.03;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulso, pulso);

  // Llamas atrás del círculo
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.28;
    const largo = r * (1.25 + 0.12 * Math.sin(t * 0.2 + i));
    ctx.fillStyle = i % 2 ? '#ff4fa3' : '#ff8a2a';
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.2) * r * 0.8, Math.sin(a - 0.2) * r * 0.8);
    ctx.quadraticCurveTo(Math.cos(a) * largo * 0.9, Math.sin(a) * largo * 0.9 + 4, Math.cos(a) * largo, Math.sin(a) * largo);
    ctx.quadraticCurveTo(Math.cos(a) * largo * 0.8, Math.sin(a) * largo * 0.8, Math.cos(a + 0.2) * r * 0.8, Math.sin(a + 0.2) * r * 0.8);
    ctx.fill();
  }

  // Anillo celeste/azul
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, '#5fe0ff');
  g.addColorStop(1, '#1c5fd0');
  circulo(ctx, 0, 0, r, '#0b1840');
  circulo(ctx, 0, 0, r * 0.94, g);
  circulo(ctx, 0, 0, r * 0.78, '#102a6b');
  // brillito
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();

  // Textos
  const texto = (txt, y, tam, color) => {
    ctx.font = `${tam}px Bangers, Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = tam * 0.22;
    ctx.strokeStyle = '#3a0d2e';
    ctx.strokeText(txt, 0, y);
    ctx.fillStyle = color;
    ctx.fillText(txt, 0, y);
  };
  texto('16°', -r * 0.42, r * 0.26, '#ffffff');
  texto('TARAGÜÍ', -r * 0.05, r * 0.36, '#ffd23a');
  texto('ROCK', r * 0.45, r * 0.6, '#ffb11f');
  if (r > 30) texto('CORRIENTES', r * 0.68, r * 0.14, '#9fe6ff');
  ctx.restore();
}

ESCENARIOS.push(TaraguiRock);
