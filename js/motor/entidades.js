// ============================================================
//  entidades.js  -  cosas que existen en la pelea aparte de los luchadores
// ============================================================
//
//  Botellas de fernet volando, los perros de la estampida, las enamoradas de Alca, y "actores"
//  que aparecen solo en las animaciones (ej: Rocky en la fatality de Metralleta).
//
//  Acá usamos CLASES. Es lo mismo que en Python:
//
//     class Botella:                         class Botella {
//         def __init__(self, x, y):            constructor(x, y) {
//             self.x = x                          this.x = x;
//                                               }
//         def actualizar(self):                actualizar() { ... }
//                                             }
//
//  "this" en JS es el "self" de Python (pero no hace falta ponerlo como parámetro).
//
//  Toda entidad tiene:
//    vivo        -> cuando es false, se borra de la lista
//    dueno       -> el luchador que la creó (para no pegarse a sí mismo)
//    actualizar(mundo), dibujar(ctx)
//    hitbox()    -> rectángulo que pega, o null si no pega
//    golpe       -> datos del golpe (daño, empuje, etc.)

class Botella {
  // Botella de fernet que Metralleta revolea. Vuela derecho hacia el rival
  // (gravedad 0). Si algún día queremos que haga arco, le pasamos gravedad > 0.
  constructor(dueno, x, y, vx, vy, golpe, gravedad = 0) {
    this.dueno = dueno;
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.gravedad = gravedad;
    this.golpe = golpe;
    this.angulo = 0;
    this.vivo = true;
  }

  actualizar() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravedad;        // 0 = vuela en línea recta
    this.angulo += 0.35 * Math.sign(this.vx);
    if (this.y >= CONFIG.SUELO - 3) this.romper();
    if (this.x < -20 || this.x > CONFIG.ANCHO + 20) this.vivo = false;
  }

  hitbox() {
    return { x: this.x - 5, y: this.y - 6, w: 10, h: 12 };
  }

  // Se llama cuando pega a alguien (o cuando toca el piso)
  alPegar() { this.romper(); }

  romper() {
    if (!this.vivo) return;
    this.vivo = false;
    Sonido.reproducir('vidrio');
    for (let i = 0; i < 10; i++) {
      Efectos.particula({ x: this.x, y: this.y, vx: azar(-2.5, 2.5), vy: azar(-3.5, -0.5), gravedad: 0.25,
                          vida: azar(15, 30), color: i % 3 === 0 ? '#4b2a1a' : '#2f6b3a', tam: azar(1.5, 2.5) });
    }
  }

  dibujar(ctx) {
    dibujarBotellaFernet(ctx, this.x, this.y, this.angulo);
  }
}

class PelotaBasquet {
  // El pelotazo de Quirce cuando Raquel llama a la familia. Va casi derecha, girando.
  // Al pegar (o al tocar el piso) rebota y se va picando.
  constructor(dueno, x, y, vx, golpe, gravedad = 0) {
    this.dueno = dueno;
    this.x = x; this.y = y;
    this.vx = vx; this.vy = 0;
    this.gravedad = gravedad;
    this.golpe = golpe;
    this.angulo = 0;
    this.vivo = true;
    this.suelta = 0;                 // frames desde que rebotó (ya no pega más)
  }

  actualizar() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.suelta ? 0.3 : this.gravedad;
    this.angulo += this.vx * 0.06;
    if (this.y >= CONFIG.SUELO - 7) {
      this.y = CONFIG.SUELO - 7;
      this.vy = -Math.abs(this.vy) * 0.65;
      if (!this.suelta) this.suelta = 1;
    }
    if (this.suelta && ++this.suelta > 60) this.vivo = false;
    if (this.x < -20 || this.x > CONFIG.ANCHO + 20) this.vivo = false;
  }

  hitbox() {
    if (this.suelta) return null;
    return { x: this.x - 7, y: this.y - 7, w: 14, h: 14 };
  }

  alPegar() {
    this.suelta = 1;
    this.vx *= -0.35;                // rebota para el otro lado
    this.vy = -3.5;
    Efectos.texto(this.x, this.y - 16, '¡PUM!', { tam: 18, color: '#ffb35c', vida: 30 });
  }

  dibujar(ctx) {
    ctx.save();
    ctx.globalAlpha = this.suelta > 45 ? (60 - this.suelta) / 15 : 1;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);
    circulo(ctx, 0, 0, 7.4, '#2a120a');
    circulo(ctx, 0, 0, 6.6, '#c8501c');
    circulo(ctx, -1.6, -1.8, 3.6, '#e2702c');
    ctx.strokeStyle = '#3a170b'; ctx.lineWidth = 0.9;      // las costuras
    ctx.beginPath();
    ctx.moveTo(-6.6, 0); ctx.lineTo(6.6, 0);
    ctx.moveTo(0, -6.6); ctx.lineTo(0, 6.6);
    ctx.moveTo(-4.6, -4.6); ctx.quadraticCurveTo(-1.6, 0, -4.6, 4.6);
    ctx.moveTo(4.6, -4.6); ctx.quadraticCurveTo(1.6, 0, 4.6, 4.6);
    ctx.stroke();
    ctx.restore();
  }
}

class Mancuerna {
  // La mancuerna que tira Ignasape19. A diferencia de la botella, hace un ARCO:
  // sale para arriba y la gravedad la va bajando (vy crece cada frame).
  // Así le puede pegar a alguien que salta cerca, y cae a cierta distancia.
  constructor(dueno, x, y, vx, vy, golpe, gravedad = 0.24) {
    this.dueno = dueno;
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.gravedad = gravedad;
    this.golpe = golpe;
    this.angulo = 0;
    this.vivo = true;
    this.enElPiso = 0;               // frames que lleva tirada en el piso (después de caer)
  }

  actualizar() {
    if (this.enElPiso) {             // ya cayó: queda un ratito y desaparece
      if (++this.enElPiso > 40) this.vivo = false;
      return;
    }
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravedad;
    this.angulo += 0.28 * Math.sign(this.vx);
    if (this.y >= CONFIG.SUELO - 4) this.caer();
    if (this.x < -20 || this.x > CONFIG.ANCHO + 20) this.vivo = false;
  }

  hitbox() {
    if (this.enElPiso) return null;  // en el piso ya no pega
    return { x: this.x - 8, y: this.y - 6, w: 16, h: 12 };
  }

  alPegar() {
    this.vivo = false;
    Efectos.texto(this.x, this.y - 14, '¡TONC!', { tam: 18, color: '#d8dde6', vida: 30 });
  }

  caer() {
    this.y = CONFIG.SUELO - 4;
    this.enElPiso = 1;
    this.angulo = 0;
    Sonido.reproducir('caida');
    Efectos.polvo(this.x, CONFIG.SUELO, 6);
    Efectos.sacudir(2, 5);
  }

  dibujar(ctx) {
    ctx.save();
    ctx.globalAlpha = this.enElPiso > 25 ? 1 - (this.enElPiso - 25) / 15 : 1;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);
    // barra
    ctx.fillStyle = '#111';  ctx.fillRect(-7, -1.6, 14, 3.2);
    ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-6.5, -0.9, 13, 1.8);
    // discos de cada lado (contorno oscuro + gris)
    for (const lado of [-1, 1]) {
      ctx.fillStyle = '#111'; ctx.fillRect(lado * 6.5 - 2.6, -5.2, 5.2, 10.4);
      ctx.fillStyle = '#3b3f46'; ctx.fillRect(lado * 6.5 - 1.9, -4.5, 3.8, 9);
      ctx.fillStyle = '#5c626b'; ctx.fillRect(lado * 6.5 - 1.9, -4.5, 3.8, 2);
    }
    ctx.restore();
  }
}

class Pocion {
  // La poción violeta de Quirce: la revolea en ARCO (como la mancuerna) y
  // revienta con un chapuzón violeta cuando pega o toca el piso.
  constructor(dueno, x, y, vx, vy, golpe, gravedad = 0.18) {
    this.dueno = dueno;
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.gravedad = gravedad;
    this.golpe = golpe;
    this.angulo = 0;
    this.vivo = true;
  }

  actualizar() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravedad;
    this.angulo += 0.3 * Math.sign(this.vx);
    if (this.y >= CONFIG.SUELO - 3) this.romper();
    if (this.x < -20 || this.x > CONFIG.ANCHO + 20) this.vivo = false;
  }

  hitbox() { return { x: this.x - 5, y: this.y - 6, w: 10, h: 12 }; }

  alPegar() { this.romper(); }

  romper() {
    if (!this.vivo) return;
    this.vivo = false;
    Sonido.reproducir('vidrio');
    for (let i = 0; i < 16; i++) {
      Efectos.particula({ x: this.x, y: this.y, vx: azar(-2.5, 2.5), vy: azar(-3.5, -0.5), gravedad: 0.22,
                          vida: azar(15, 30), color: i % 3 === 0 ? '#f0d6ff' : '#9b3fe0', tam: azar(1.5, 3) });
    }
  }

  dibujar(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);
    // frasco redondo con cuello y corcho
    circulo(ctx, 0, 1.5, 4.4, '#1c0f24');
    circulo(ctx, 0, 1.5, 3.6, '#9b3fe0');
    circulo(ctx, -1.2, 0.3, 1.1, '#e6c8ff');
    ctx.fillStyle = '#1c0f24'; ctx.fillRect(-1.8, -6, 3.6, 4);
    ctx.fillStyle = '#c7a6e8'; ctx.fillRect(-1.2, -5.4, 2.4, 3);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-1.5, -7.6, 3, 2);
    ctx.restore();
  }
}

// El dibujo de la nube del pedo de Ignasape19 (lo arma herramientas/preparar-pedo-igna.py)
const IMG_PEDO = 'assets/sprites/ignasape19/pedo_nube.png';

class NubeToxica {
  // El "pedo" de Ignasape19: una nube verde que avanza despacito, se agranda
  // y le va sacando vida al rival mientras esté adentro (dura 5 segundos).
  // No usa hitbox() porque no es un golpe: no lo empuja ni lo frena, solo lo "envenena".
  constructor(dueno, x, y, direccion, datos) {
    this.dueno = dueno;
    this.x = x; this.y = y;
    this.direccion = direccion;
    this.datos = datos;              // { duracion, cada, danio, velocidad, radio }
    this.frame = 0;
    this.vivo = true;
    this.avisado = false;
    // La nube son varias bocanadas del mismo dibujo, unas atrás y otras adelante.
    // dx, dy = dónde va cada una (en "radios"), alto = su tamaño, fase = para que no se muevan todas igual
    this.bocanadas = [
      { dx: -0.62, dy: 0.12, alto: 1.05, fase: 0, vuelta: 1 },
      { dx: 0.66, dy: 0.1, alto: 1.1, fase: 40, vuelta: -1 },
      { dx: 0.18, dy: -0.32, alto: 1.0, fase: 90, vuelta: -1 },
      { dx: 0, dy: 0.16, alto: 1.3, fase: 140, vuelta: 1 },
    ];
  }

  radio() {
    // crece rápido al principio y después se queda
    return this.datos.radio * Math.min(1, 0.35 + this.frame / 40);
  }

  actualizar(mundo) {
    this.frame++;
    this.x += this.direccion * this.datos.velocidad * Math.max(0, 1 - this.frame / 120);   // se va frenando
    if (this.frame >= this.datos.duracion) { this.vivo = false; return; }

    // ¿El rival está adentro de la nube?
    const rival = mundo.rivalDe(this.dueno);
    const caja = rival.hurtbox();
    if (!caja) return;
    const r = this.radio();
    const adentro = caja.x < this.x + r && caja.x + caja.w > this.x - r && caja.y < this.y + r * 0.7 && caja.y + caja.h > this.y - r * 0.7;
    if (!adentro) return;
    if (!this.avisado) {
      this.avisado = true;
      Efectos.texto(rival.x, rival.y - 100, this.datos.texto || '¡QUÉ OLOR!', { tam: 20, color: '#b6f26a', vida: 50 });
    }
    // cada tantos frames le saca un poquito (nunca lo mata: lo deja con 1)
    if (this.frame % this.datos.cada === 0) {
      rival.vida = Math.max(1, rival.vida - Math.round(this.datos.danio * this.dueno.fuerza));
      Efectos.particula({ x: rival.x + azar(-8, 8), y: rival.y - azar(60, 90), vx: 0, vy: -0.8, vida: 24, color: '#b6f26a', tam: 3 });
    }
  }

  hitbox() { return null; }

  dibujar(ctx) {
    const img = Sprites.imagenes.get(IMG_PEDO);
    const hayDibujo = img && img.complete && img.naturalWidth;
    const r = this.radio();
    const desvanecer = Math.min(1, (this.datos.duracion - this.frame) / 40);
    const t = this.frame;
    // 1) las bocanadas (un poco transparentes, así se ve al que está adentro)
    for (const b of this.bocanadas) {
      const x = this.x + this.direccion * b.dx * r + Math.sin(t * 0.04 + b.fase) * 2;
      const y = this.y + b.dy * r + Math.cos(t * 0.05 + b.fase) * 1.5;
      const alto = b.alto * r * (1 + Math.sin(t * 0.06 + b.fase) * 0.05);
      if (hayDibujo) dibujarNubeEnTiras(ctx, img, x, y, alto, b.vuelta, t + b.fase, 0.7 * desvanecer);
      else { ctx.globalAlpha = 0.35 * desvanecer; circulo(ctx, x, y, alto / 2, '#8fcf3c'); }
    }
    ctx.save();
    // 2) olorcito: tres hilitos que suben haciendo eses, de a píxeles gordos
    const P = 2;
    ctx.fillStyle = '#d3f28a';
    for (let i = 0; i < 3; i++) {
      const base = this.x + (i - 1) * r * 0.62;
      const ciclo = (t + i * 25) % 75;
      ctx.globalAlpha = 0.8 * desvanecer * Math.sin((ciclo / 75) * Math.PI);
      for (let k = 0; k < 8; k++) {
        const y = this.y - r * 0.55 - ciclo * 0.18 - k * P;
        const x = base + Math.sin(k * 0.8 + t * 0.12 + i) * 3;
        ctx.fillRect(Math.round(x / P) * P, Math.round(y / P) * P, P, P);
      }
    }
    // 3) moscas que dan vueltas
    ctx.globalAlpha = desvanecer * Math.min(1, t / 40);
    for (let i = 0; i < 4; i++) {
      const a = t * (0.05 + i * 0.012) + i * 1.7;
      const x = Math.round(this.x + Math.cos(a) * r * 1.05 + Math.sin(t * 0.3 + i) * 2);
      const y = Math.round(this.y - r * 0.3 + Math.sin(a * 1.6) * r * 0.55);
      ctx.fillStyle = '#e9f5d0';                                    // alitas (aletean)
      if ((t >> 1) % 2) { ctx.fillRect(x - 2, y - 1.5, 1.5, 1); ctx.fillRect(x + 1.5, y - 1.5, 1.5, 1); }
      else { ctx.fillRect(x - 1, y - 2, 1, 1.5); ctx.fillRect(x + 1, y - 2, 1, 1.5); }
      ctx.fillStyle = '#16180f'; ctx.fillRect(x - 1, y - 1, 2.5, 2);   // el cuerpito
    }
    ctx.restore();
  }
}

class CharcoVeneno {
  // La poción verde de Quirce: se rompe contra el piso y queda un charco verde que burbujea.
  // Se dibuja en una grilla de "píxeles gordos" (de a 2 unidades), así se ve pixelado:
  // el borde ondula de a cuadraditos, hay burbujas que suben y revientan, y vapor verde arriba.
  // Mientras el rival esté parado adentro, le va sacando vida (como la nube de Ignasape19).
  constructor(dueno, x, y, direccion, datos) {
    this.dueno = dueno;
    this.x = x; this.y = y;          // y = el piso
    this.datos = datos;              // { duracion, cada, danio, radio, texto }
    this.frame = 0;
    this.vivo = true;
    this.avisado = false;
    this.burbujas = [];
    this.fase = azar(0, 6);
  }

  // medio ancho del charco: se desparrama rápido al romperse y después se queda
  radio() { return this.datos.radio * Math.min(1, 0.25 + this.frame / 18); }

  actualizar(mundo) {
    this.frame++;
    if (this.frame >= this.datos.duracion) { this.vivo = false; return; }
    // burbujas nuevas
    if (this.frame % 7 === 0) this.burbujas.push({ dx: azar(-0.8, 0.8), alto: 0, max: azar(2, 6), vida: 0 });
    for (const b of this.burbujas) { b.vida++; b.alto += 0.25; }
    this.burbujas = this.burbujas.filter((b) => b.alto < b.max);

    const rival = mundo.rivalDe(this.dueno);
    const caja = rival.hurtbox();
    if (!caja) return;
    const r = this.radio();
    // solo si tiene los pies en el charco (si salta por arriba, no le hace nada)
    const pisa = caja.x < this.x + r && caja.x + caja.w > this.x - r && caja.y + caja.h >= this.y - 4;
    if (!pisa) return;
    if (!this.avisado) {
      this.avisado = true;
      Efectos.texto(rival.x, rival.y - 100, this.datos.texto || '¡VENENO!', { tam: 20, color: '#b6f26a', vida: 50 });
    }
    if (this.frame % this.datos.cada === 0) {
      rival.vida = Math.max(1, rival.vida - Math.round(this.datos.danio * this.dueno.fuerza));
      Efectos.particula({ x: rival.x + azar(-8, 8), y: rival.y - azar(10, 40), vx: 0, vy: -0.6, vida: 24, color: '#9df26a', tam: 2 });
    }
  }

  hitbox() { return null; }

  dibujar(ctx) {
    const r = this.radio();
    const P = 2;                                    // tamaño del "pixel gordo"
    const desvanecer = Math.min(1, (this.datos.duracion - this.frame) / 40);
    const t = this.frame;
    ctx.save();
    ctx.globalAlpha = desvanecer;
    // el charco: columnas de píxeles; el grosor de cada columna sube y baja con una onda
    for (let px = -r; px <= r; px += P) {
      const u = px / r;                             // -1 a 1
      const forma = Math.sqrt(Math.max(0, 1 - u * u));               // más gordo en el medio
      const onda = Math.sin(t * 0.12 + px * 0.35 + this.fase) * 0.8 + Math.sin(t * 0.07 - px * 0.2) * 0.6;
      const alto = Math.max(0, Math.round((forma * 4 + onda * forma) / P)) * P;
      if (alto <= 0) continue;
      const x = Math.round((this.x + px) / P) * P;
      ctx.fillStyle = '#2f6b12';                    // borde oscuro
      ctx.fillRect(x, this.y - alto - P, P, alto + P);
      ctx.fillStyle = '#5fbf1f';                    // el líquido
      ctx.fillRect(x, this.y - alto, P, alto);
      // brillitos que se mueven por arriba
      if ((Math.floor(px / P) + Math.floor(t / 6)) % 9 === 0) { ctx.fillStyle = '#c8ff7a'; ctx.fillRect(x, this.y - alto, P, P); }
    }
    // burbujas: suben un poquito y revientan
    for (const b of this.burbujas) {
      const x = Math.round((this.x + b.dx * r) / P) * P;
      const y = Math.round((this.y - 4 - b.alto) / P) * P;
      ctx.fillStyle = b.alto > b.max - 1 ? '#e6ffb8' : '#8ee03a';
      ctx.fillRect(x, y, P, P);
      if (b.alto > b.max - 1) { ctx.fillRect(x - P, y - P, P, P); ctx.fillRect(x + P, y - P, P, P); }
    }
    // vapor verde que sube (cuadraditos transparentes)
    for (let i = 0; i < 6; i++) {
      const ciclo = (t * 0.6 + i * 23) % 40;
      const x = Math.round((this.x + Math.sin(i * 2.1 + this.fase) * r * 0.7 + Math.sin(t * 0.05 + i) * 2) / P) * P;
      const y = Math.round((this.y - 6 - ciclo) / P) * P;
      ctx.globalAlpha = desvanecer * 0.35 * (1 - ciclo / 40);
      ctx.fillStyle = '#9df26a';
      ctx.fillRect(x, y, P * 2, P * 2);
    }
    ctx.restore();
  }
}

class OndaCanto {
  // La onda de sonido del canto de Raquel: va derecho y se apaga a medio escenario.
  // Se dibuja como tres arcos ")))" que laten, con notitas musicales.
  constructor(dueno, x, y, direccion, datos, golpe) {
    this.dueno = dueno;
    this.x = x; this.y = y;
    this.xInicio = x;
    this.direccion = direccion;
    this.vx = direccion * datos.velocidad;
    this.alcance = datos.alcance;
    this.golpe = golpe;
    this.frame = 0;
    this.vivo = true;
  }

  // 0 = recién sale, 1 = llegó al final del recorrido
  recorrido() { return Math.abs(this.x - this.xInicio) / this.alcance; }

  actualizar() {
    this.frame++;
    this.x += this.vx;
    if (this.frame % 5 === 0) {
      Efectos.particula({ x: this.x - this.direccion * 6, y: this.y + azar(-14, 14), vx: this.vx * 0.2, vy: -azar(0.3, 0.9),
                          vida: 26, color: this.frame % 10 ? '#ffb3e6' : '#fff0fa', tam: 2.5, forma: 'estrella' });
    }
    if (this.recorrido() >= 1 || this.x < -30 || this.x > CONFIG.ANCHO + 30) this.vivo = false;
  }

  hitbox() { return { x: this.x - 10, y: this.y - 18, w: 20, h: 36 }; }

  alPegar() {
    this.vivo = false;
    Efectos.texto(this.x, this.y - 26, '♪', { tam: 22, color: '#ffb3e6', vida: 30 });
  }

  dibujar(ctx) {
    const se_apaga = 1 - Math.max(0, this.recorrido() - 0.7) / 0.3;   // el último tramo se va borrando
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.direccion, 1);
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const late = Math.sin(this.frame * 0.4 - k) * 1.5;
      const r = 8 + k * 6 + late;
      ctx.globalAlpha = (0.9 - k * 0.22) * se_apaga;
      ctx.strokeStyle = '#2a0f24';                       // contorno oscuro
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-k * 5, 0, r, -0.9, 0.9); ctx.stroke();
      ctx.strokeStyle = k === 0 ? '#fff0fa' : '#ff8ad4';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-k * 5, 0, r, -0.9, 0.9); ctx.stroke();
    }
    ctx.restore();
  }
}

class PerroEstampida {
  // Uno de los perros que Rocky llama. Entra corriendo desde atrás del rival.
  constructor(dueno, x, direccion, apariencia, nombre, golpe) {
    this.dueno = dueno;
    this.x = x;
    this.direccion = direccion;      // 1 = corre a la derecha, -1 = a la izquierda
    this.ap = apariencia;
    this.nombre = nombre;
    this.golpe = golpe;
    this.frame = 0;
    this.vivo = true;
    this.yaPego = false;
  }

  actualizar() {
    this.frame++;
    this.x += this.direccion * (this.ap.velocidad || 5);
    if (this.frame % 6 === 0) Efectos.polvo(this.x - this.direccion * 10, CONFIG.SUELO, 1);
    if (this.x < -80 || this.x > CONFIG.ANCHO + 80) this.vivo = false;
  }

  hitbox() {
    if (this.yaPego) return null;    // cada perro pega una sola vez
    return { x: this.x - 16, y: CONFIG.SUELO - 30, w: 32, h: 30 };
  }

  alPegar() {
    this.yaPego = true;
    Efectos.texto(this.x, CONFIG.SUELO - 50, this.nombre + '!', { tam: 18, color: '#ffe066', vida: 40 });
  }

  dibujar(ctx) {
    // Si el dueño tiene el dibujo de este perro (ej: jauria_nala.png), usamos el dibujo
    // (ap.dibujosDe: de qué personaje son los dibujos; ej: Raquel llama a los perros de Rocky)
    const pjDibujos = this.ap.dibujosDe ? PERSONAJES.find((p) => p.id === this.ap.dibujosDe) : this.dueno.pj;
    const falso = { x: this.x, y: CONFIG.SUELO - (Math.sin(this.frame * 0.6) > 0 ? 1 : 0), mira: this.direccion, pj: pjDibujos };
    // Si tiene 2 dibujos de carrera (ap.sprites), los va alternando: patas estiradas / patas juntas.
    // Cada cuántos frames cambia: ap.cadaCuadro (si no dice nada, cada 6 = 10 veces por segundo).
    let dibujo = this.ap.sprite;
    if (this.ap.sprites) {
      const cuadro = Math.floor(this.frame / (this.ap.cadaCuadro || 6)) % this.ap.sprites.length;
      if (Sprites.tiene(pjDibujos, this.ap.sprites[cuadro])) dibujo = this.ap.sprites[cuadro];
    }
    if (dibujo && Sprites.dibujarImagen(ctx, falso, dibujo)) {
      this.dibujarNombre(ctx, this.ap.altoDibujo || 34);
      return;
    }
    const s = Math.sin(this.frame * 0.6);
    const pose = { cuerpoY: Math.abs(s) * -2, incl: s * 4, d1: 30 + s * 40, d2: -10 - s * 40, t1: -30 - s * 40, t2: 20 + s * 40,
                   cola: 70, boca: 0.4, lengua: true };
    dibujarPerro(ctx, this.x, CONFIG.SUELO, this.direccion, pose, this.ap);
    this.dibujarNombre(ctx, (this.ap.alto + this.ap.grosor) * (this.ap.escala || 1) + 14);
  }

  // nombre arriba del perro
  dibujarNombre(ctx, altura) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.nombre, this.x, CONFIG.SUELO - altura);
  }
}

class Enamoradas {
  // Las tres enamoradas de Alca (su especial). Entran corriendo JUNTAS, como un bloque,
  // desde atrás del rival, re contentas y con corazones en los ojos, persiguiendo a Alca.
  // Al rival lo pasan por arriba: lo tiran al piso y se levanta mareado.
  // Esquivarlas se puede, pero hay que saltar en el frame justo (ver hitbox()).
  //   datos = { sprites: [cuadro1, cuadro2], cadaCuadro, velocidad, gritos: [{ frame, texto }],
  //             ancho, alto }  (ancho/alto = tamaño de la caja que pega)
  constructor(dueno, x, direccion, datos, golpe) {
    this.dueno = dueno;          // Alca
    this.x = x;                  // el medio del grupo
    this.direccion = direccion;  // 1 = corren a la derecha, -1 = a la izquierda
    this.datos = datos;
    this.golpe = golpe;
    this.frame = 0;
    this.vivo = true;
    this.yaPego = false;
  }

  actualizar() {
    this.frame++;
    this.x += this.direccion * this.datos.velocidad;
    if (this.frame % 5 === 0) Efectos.polvo(this.x - this.direccion * 30 + azar(-10, 10), CONFIG.SUELO, 1);
    // corazoncitos que les salen mientras corren
    if (this.frame % 8 === 0) {
      Efectos.particula({ x: this.x + azar(-30, 30), y: CONFIG.SUELO - 90, vx: azar(-0.3, 0.3), vy: -0.6, vida: 34,
                          color: '#ff4f8b', tam: 4, forma: 'corazon' });
    }
    // lo llaman a los gritos
    for (const g of this.datos.gritos) {
      if (this.frame === g.frame) Efectos.texto(this.x + azar(-20, 20), CONFIG.SUELO - 104, g.texto, { tam: 14, color: '#ff9cc6', vida: 45 });
    }
    if (this.x < -120 || this.x > CONFIG.ANCHO + 120) this.vivo = false;
  }

  hitbox() {
    // La caja es más baja que ellas (las piernas y la panza) para que un salto
    // justo, en el frame exacto, las pueda pasar por arriba. Pegan una sola vez.
    if (this.yaPego) return null;
    const { ancho, alto } = this.datos;
    return { x: this.x - ancho / 2, y: CONFIG.SUELO - alto, w: ancho, h: alto };
  }

  alPegar() {
    this.yaPego = true;
    Efectos.texto(this.x, CONFIG.SUELO - 96, '¡PERMISO, QUERIDO!', { tam: 15, color: '#ffe066', vida: 45 });
  }

  dibujar(ctx) {
    // Los dibujos son de Alca (assets/sprites/alca/enamoradas_1.png y _2): las tres juntas.
    // Alternando los 2 cuadros se ve pie izquierdo adelante, pie derecho adelante...
    const cuadro = Math.floor(this.frame / this.datos.cadaCuadro) % 2;
    const falso = { x: this.x, y: CONFIG.SUELO - (cuadro ? 1 : 0), mira: this.direccion, pj: this.dueno.pj };
    if (Sprites.dibujarImagen(ctx, falso, this.datos.sprites[cuadro])) return;
    // Por si todavía no están los dibujos: tres señoras redonditas hechas con formas
    [['#c0392b', '#e8833a', -22], ['#2c2320', '#5b8def', 0], ['#ff8c2a', '#d9467a', 22]].forEach(([pelo, vestido, dx], i) => {
      this.dibujarSimple(ctx, this.x + dx * this.direccion, (cuadro + i) % 2, pelo, vestido);
    });
  }

  dibujarSimple(ctx, x, cuadro, pelo, vestido) {
    const y = CONFIG.SUELO, d = this.direccion;
    const paso = cuadro ? 7 : -7;
    linea(ctx, { x: x - 6, y: y - 26 }, { x: x - 6 + paso, y }, 7, '#e9b48f');      // piernas
    linea(ctx, { x: x + 6, y: y - 26 }, { x: x + 6 - paso, y }, 7, '#e9b48f');
    elipse(ctx, x, y - 44, 20, 25, 0, vestido);                                       // cuerpo redondo
    linea(ctx, { x: x + d * 12, y: y - 56 }, { x: x + d * 28, y: y - 70 }, 6, '#e9b48f');   // brazos estirados
    elipse(ctx, x + d * 2, y - 80, 12, 12, 0, '#efc29f');                            // cabeza
    elipse(ctx, x - d * 3, y - 88, 13, 8, 0, pelo);                                   // pelo
    dibujarCorazon(ctx, x + d * 5, y - 81, 3, '#ff2d6f');                             // ojos de corazón
    dibujarCorazon(ctx, x + d * 11, y - 81, 3, '#ff2d6f');
  }
}

// Corazoncito (para los ojos de las enamoradas). (x, y) = el medio.
function dibujarCorazon(ctx, x, y, tam, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + tam);
  ctx.bezierCurveTo(x - tam * 1.6, y - tam * 0.2, x - tam * 0.8, y - tam * 1.4, x, y - tam * 0.5);
  ctx.bezierCurveTo(x + tam * 0.8, y - tam * 1.4, x + tam * 1.6, y - tam * 0.2, x, y + tam);
  ctx.fill();
  ctx.restore();
}

class Actor {
  // Un personaje "de visita" que aparece solo en animaciones (entradas, fatalities, festejos).
  // Se dibuja igual que un luchador, pero no pelea: su pose la decide quien lo usa.
  constructor(idPersonaje, x, mira, opciones = {}) {
    this.pj = PERSONAJES.find((p) => p.id === idPersonaje);
    this.x = x;
    this.y = CONFIG.SUELO;
    this.mira = mira;
    this.estado = 'quieto';
    this.frameEstado = 0;
    this.direccionCaminar = 1;
    this.apariencia = Object.assign({}, this.pj.apariencia, opciones.apariencia || {});
    this.poseForzada = null;
    this.spriteForzado = null;
    this.vivo = true;
    this.alfa = 1;
  }

  actualizar() { this.frameEstado++; }

  hitbox() { return null; }

  dibujar(ctx) {
    dibujarLuchador(ctx, this);     // usa this.alfa para la transparencia
  }
}

class Objeto {
  // Cualquier cosita que se dibuja con una función (plato de comida, hueso gigante, pelota...)
  constructor(x, y, dibujo, vida = Infinity) {
    this.x = x; this.y = y;
    this.dibujo = dibujo;     // función (ctx, objeto) que lo dibuja
    this.vida = vida;
    this.frame = 0;
    this.vivo = true;
    this.angulo = 0;
    this.vx = 0; this.vy = 0;
  }
  actualizar() {
    this.frame++;
    this.x += this.vx; this.y += this.vy;
    if (--this.vida <= 0) this.vivo = false;
  }
  hitbox() { return null; }
  dibujar(ctx) { this.dibujo(ctx, this); }
}
