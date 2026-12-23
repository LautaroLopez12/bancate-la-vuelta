// ============================================================
//  efectos.js  -  partículas, textos flotantes y temblor de pantalla
// ============================================================
//
//  Una "partícula" es un puntito que vive unos frames: chispas de golpe,
//  vidrios de fernet, papelitos, estrellitas de mareo...
//  Todas viven en una lista. Cada frame se mueven y las que se
//  quedan sin vida se borran. Igual que una lista de Python que vas filtrando.

const Efectos = {
  particulas: [],
  textos: [],
  temblor: 0,          // cuántos frames más tiembla la pantalla
  fuerzaTemblor: 0,

  limpiar() {
    this.particulas = [];
    this.textos = [];
    this.temblor = 0;
  },

  // ---------- Crear cosas ----------

  // "opciones = {}" es un parámetro con valor por defecto, como en Python.
  particula(opciones) {
    // Object.assign mezcla diccionarios: primero los valores por defecto, después los que pasaste
    this.particulas.push(Object.assign({
      x: 0, y: 0, vx: 0, vy: 0, vida: 30, vidaMax: 30,
      color: '#fff', tam: 2, gravedad: 0, forma: 'cuadrado', giro: 0, angulo: 0,
    }, opciones, { vidaMax: opciones.vida || 30 }));
  },

  chispas(x, y, color = '#fff6a0', cantidad = 8) {
    for (let i = 0; i < cantidad; i++) {
      const ang = azar(0, Math.PI * 2);
      const vel = azar(1.5, 4);
      this.particula({ x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
                       vida: azar(8, 16), color, tam: azar(1.5, 3) });
    }
  },

  polvo(x, y, cantidad = 6) {
    for (let i = 0; i < cantidad; i++) {
      this.particula({ x: x + azar(-10, 10), y, vx: azar(-1.2, 1.2), vy: azar(-1.2, -0.2),
                       vida: azar(14, 26), color: 'rgba(200,190,170,0.7)', tam: azar(2, 4), forma: 'circulo' });
    }
  },

  // Los tajos que le quedan marcados un ratito al que rasguñaron (lo siguen mientras se mueve).
  // garra = [desde, medio, hasta]: el recorrido de la zarpa (ver golpe1 en rocky.js)
  rasguno(victima, mira, garra) {
    const [desde, medio, hasta] = garra;
    this.particula({ forma: 'rasguno', vida: 26, pegadoA: victima, dy: Math.max(medio[1], -60), mira,
                     inclinacion: Math.atan2(hasta[1] - desde[1], hasta[0] - desde[0]) });
  },

  confeti(x, y, colores, cantidad = 40) {
    for (let i = 0; i < cantidad; i++) {
      this.particula({ x: x + azar(-30, 30), y: y + azar(-10, 10), vx: azar(-2.5, 2.5), vy: azar(-5, -1),
                       vida: azar(60, 110), color: colores[i % colores.length], tam: azar(2, 3.5),
                       gravedad: 0.08, giro: azar(-0.3, 0.3), forma: 'papelito' });
    }
  },

  corazones(x, y, cantidad = 5) {
    for (let i = 0; i < cantidad; i++) {
      this.particula({ x: x + azar(-12, 12), y: y + azar(-6, 6), vx: azar(-0.3, 0.3), vy: azar(-0.9, -0.4),
                       vida: azar(50, 80), color: '#ff5d8f', tam: 3, forma: 'corazon' });
    }
  },

  // Texto que aparece en el mundo y sube despacito (ej: "¡ACHÍS!")
  texto(x, y, texto, opciones = {}) {
    this.textos.push(Object.assign({
      x, y, texto, vida: 50, vidaMax: 50, color: '#fff', borde: '#000', tam: 22, sube: 0.4, globo: false,
    }, opciones, { vidaMax: opciones.vida || 50 }));
  },

  // Globito de diálogo (ej: "¿Y este?", "Ahí tenés")
  globo(x, y, texto, vida = 90) {
    this.texto(x, y, texto, { vida, sube: 0, globo: true, color: '#111', tam: 16 });
  },

  sacudir(fuerza = 3, frames = 10) {
    this.fuerzaTemblor = Math.max(this.fuerzaTemblor, fuerza);
    this.temblor = Math.max(this.temblor, frames);
  },

  // ---------- Cada frame ----------

  actualizar() {
    for (const p of this.particulas) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravedad;
      p.angulo += p.giro;
      p.vida--;
    }
    // filter = quedarse solo con las que siguen vivas
    this.particulas = this.particulas.filter((p) => p.vida > 0);

    for (const t of this.textos) { t.y -= t.sube; t.vida--; }
    this.textos = this.textos.filter((t) => t.vida > 0);

    if (this.temblor > 0) this.temblor--;
    else this.fuerzaTemblor = 0;
  },

  // Cuánto correr la cámara este frame por el temblor
  desplazamientoTemblor() {
    if (this.temblor <= 0) return { x: 0, y: 0 };
    const f = this.fuerzaTemblor * (this.temblor / 10 + 0.3);
    return { x: azar(-f, f), y: azar(-f, f) };
  },

  // Las partículas se dibujan en el mundo chiquito (pixeladas)
  dibujarParticulas(ctx) {
    for (const p of this.particulas) {
      ctx.globalAlpha = Math.min(1, p.vida / (p.vidaMax * 0.4));
      ctx.fillStyle = p.color;
      if (p.forma === 'circulo') {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2); ctx.fill();
      } else if (p.forma === 'papelito') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angulo);
        ctx.fillRect(-p.tam, -p.tam / 2, p.tam * 2, p.tam); ctx.restore();
      } else if (p.forma === 'corazon') {
        dibujarCorazon(ctx, p.x, p.y, p.tam, p.color);
      } else if (p.forma === 'humo') {
        // una bocanada de humo de verdad (el dibujo de humo de Gemini, chiquito y pixelado):
        // crece y se abre mientras sube, y se va haciendo transparente
        const img = Sprites.imagenes.get(p.imagen || 'assets/sprites/charlie/humo_nube.png');
        if (img && img.complete && img.naturalWidth) {
          const edad = 1 - p.vida / p.vidaMax;
          const lado = p.tam * (1 + edad * 1.8);
          ctx.globalAlpha *= 0.85;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.translate(Math.round(p.x), Math.round(p.y));
          ctx.rotate(p.angulo || 0);
          ctx.drawImage(img, -lado * 0.67, -lado * 0.5, lado * 1.33, lado);
          ctx.restore();
        }
      } else if (p.forma === 'rasguno') {
        ctx.save();
        ctx.translate(p.pegadoA.x, p.pegadoA.y + p.dy);
        ctx.scale(p.mira, 1);
        ctx.rotate(p.inclinacion);
        const abre = Math.min(1, (p.vidaMax - p.vida + 2) / 5);   // los tajos se abren en 5 frames
        for (const [k, color] of [[4.4, '#3a0a0a'], [2.6, '#ff4a3a'], [1, '#ffe3d0']]) {
          for (let i = -1; i <= 1; i++) dibujarTajo(ctx, [-15, i * 6], [0, i * 6 - 3], [-15 + 30 * abre, i * 6], k, color);
        }
        ctx.restore();
      } else if (p.forma === 'estrella') {
        dibujarEstrella(ctx, p.x, p.y, p.tam, p.color);
      } else {
        ctx.fillRect(p.x - p.tam / 2, p.y - p.tam / 2, p.tam, p.tam);
      }
    }
    ctx.globalAlpha = 1;
  },

  // Los textos se dibujan en la pantalla grande (para que se lean bien).
  // Si hay cámara, los textos del mundo siguen a la cámara; los "fijo" (carteles
  // grandes como ¡HOME RUN!) quedan siempre en el mismo lugar de la pantalla.
  dibujarTextos(ctx, escala, camara = null) {
    for (const t of this.textos) {
      const alfa = Math.min(1, t.vida / 12);
      ctx.globalAlpha = alfa;
      const p = camara && !t.fijo ? camara.aPantalla(t.x, t.y) : { x: t.x * escala, y: t.y * escala };
      const x = p.x, y = p.y;
      if (t.globo) {
        ctx.font = `bold ${t.tam}px "Trebuchet MS", sans-serif`;
        const ancho = ctx.measureText(t.texto).width + 20;
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 3;
        redondeado(ctx, x - ancho / 2, y - 30, ancho, 30, 10);
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 6, y - 1); ctx.lineTo(x + 6, y - 1); ctx.lineTo(x, y + 9); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillRect(x - 5, y - 4, 10, 4);
        ctx.fillStyle = t.color;
        ctx.textAlign = 'center';
        ctx.fillText(t.texto, x, y - 10);
      } else {
        textoConBorde(ctx, t.texto, x, y, t.tam, t.color, t.borde);
      }
    }
    ctx.globalAlpha = 1;
  },
};

// ---------- Dibujitos que usan varios archivos ----------

function dibujarCorazon(ctx, x, y, tam, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x - tam / 2, y, tam / 2, 0, Math.PI * 2);
  ctx.arc(x + tam / 2, y, tam / 2, 0, Math.PI * 2);
  ctx.moveTo(x - tam, y + 0.5); ctx.lineTo(x, y + tam * 1.3); ctx.lineTo(x + tam, y + 0.5);
  ctx.fill();
}

// Un tajo: una línea curva que arranca y termina en punta (a, b y c son [x, y]; b es por donde se curva)
function dibujarTajo(ctx, a, b, c, ancho, color) {
  // las dos orillas del tajo: la misma curva, corrida un poco para cada lado
  const dx = c[0] - a[0], dy = c[1] - a[1], largo = Math.hypot(dx, dy) || 1;
  const nx = -dy / largo * ancho, ny = dx / largo * ancho;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.quadraticCurveTo(b[0] + nx, b[1] + ny, c[0], c[1]);
  ctx.quadraticCurveTo(b[0] - nx, b[1] - ny, a[0], a[1]);
  ctx.fill();
}

function dibujarEstrella(ctx, x, y, tam, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? tam : tam * 0.45;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}

// Rectángulo con esquinas redondeadas (solo arma el camino; después va fill/stroke)
function redondeado(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Texto grande con borde negro, estilo cartel de juego de pelea
function textoConBorde(ctx, texto, x, y, tam, color = '#fff', borde = '#000', alineado = 'center') {
  ctx.font = `${tam}px Bangers, Impact, "Arial Black", sans-serif`;
  ctx.textAlign = alineado;
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, tam / 7);
  ctx.strokeStyle = borde;
  ctx.strokeText(texto, x, y);
  ctx.fillStyle = color;
  ctx.fillText(texto, x, y);
}
