// ============================================================
//  entidades.js  -  cosas que existen en la pelea aparte de los luchadores
// ============================================================
//
//  Botellas de fernet volando, los perros de la estampida, y "actores"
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
    const falso = { x: this.x, y: CONFIG.SUELO - (Math.sin(this.frame * 0.6) > 0 ? 1 : 0), mira: this.direccion, pj: this.dueno.pj };
    if (this.ap.sprite && Sprites.dibujarImagen(ctx, falso, this.ap.sprite)) {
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
