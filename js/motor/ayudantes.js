// ============================================================
//  ayudantes.js  -  los tres que vienen a ayudar en la remontada
// ============================================================
//
//    El Cuervo  -> gaucho ninja: entra derrapando, se prepara, salta y tira una estrella de facones que busca al rival
//    Don Brasa  -> herrero gigante: cae del cielo y llama a su carpincho de brasas, que pasa dos veces
//    Lavatrón   -> robot lavarropas: cae del cielo, estira la manguera, trae al rival y lo deja mareado
//
//  Son entidades como las botellas o los perros (ver entidades.js), con el
//  luchador al que ayudan como "dueno". A ellos no se les puede pegar.
//  Cuándo aparecen lo decide remontada.js.

// Sus dibujos: una carpeta como la de cualquier personaje (ver sprites.js).
// Si falta alguno, se dibuja una figura simple con código.
const AYUDANTES = {
  sprites: {
    carpeta: 'assets/sprites/ayudantes/',
    ancla: { x: 160, y: 232 },
    pixelesPorUnidad: 2,
    animaciones: {},
    extras: ['cuervo_derrapa', 'cuervo_guardia', 'cuervo_carga', 'cuervo_tira', 'estrella',
             'brasa_llama', 'brasa_senala', 'carpincho_1', 'carpincho_2', 'lavatron_parado', 'lavatron_agarra', 'guante',
             'brasa_cae', 'brasa_aterriza', 'lavatron_cae', 'lavatron_aterriza'],
  },
};

// Lo que tienen en común los tres. "extends" = heredar, como class ElCuervo(Ayudante) en Python
class Ayudante {
  constructor(dueno, rival, nombre, atras) {
    this.dueno = dueno;
    this.nombre = nombre;
    this.mira = rival.x > dueno.x ? 1 : -1;             // mira para el lado del rival
    // aparece por detrás del que ayuda, pero siempre dentro de lo que ve la cámara
    this.x = limitar(dueno.x - this.mira * atras, Camara.x + 52, Camara.x + Camara.ancho() - 52);
    this.y = CONFIG.SUELO;
    this.frame = 0;
    this.vivo = true;
    this.atras = true;                                  // se dibuja detrás de los que pelean
    this.pj = AYUDANTES;
    this.llegar();
  }

  // Polvo en el piso y su nombre
  llegar() {
    Efectos.polvo(this.x, CONFIG.SUELO, 12);
    Efectos.texto(this.x, CONFIG.SUELO - 112, this.nombre, { tam: 20, color: '#8fe3d4', vida: 50, sube: 0.2 });
  }

  // Devuelve false si ya se tiene que ir (terminó el round, o cayó alguno)
  sigue(mundo) {
    this.frame++;
    if (mundo.fase !== 'pelea') this.vivo = false;
    return this.vivo;
  }

  irse() {
    this.vivo = false;
    Efectos.polvo(this.x, CONFIG.SUELO, 12);
  }

  hitbox() { return null; }

  dibujarSprite(ctx, archivo) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(this.x, CONFIG.SUELO + 1, 22, 3, 0, 0, Math.PI * 2); ctx.fill();
    return Sprites.dibujarImagen(ctx, this, archivo);
  }
}

// El medio del cuerpo del rival, esté parado, agachado, saltando o tirado en el piso
function centroDe(rival) {
  if (rival.estado === 'caido') return { x: rival.x, y: rival.y - 9 };
  const caja = rival.hurtbox();
  return { x: rival.x, y: rival.y - (caja ? caja.h / 2 : 40) };
}

// Los dos pesados (Don Brasa y Lavatrón) caen del cielo: aterrizan en pose y después se acomodan.
// Mientras tanto "frame" no avanza, así cada uno arranca su ataque recién cuando está parado.
// Sus dibujos son <prefijo>_cae y <prefijo>_aterriza.
class CaeDelCielo extends Ayudante {
  constructor(dueno, rival, nombre, atras, prefijo, colores) {
    super(dueno, rival, nombre, atras);
    this.prefijo = prefijo;
    this.colores = colores;                             // de la estela que deja al caer
    this.entrada = 0;                                   // frames desde que apareció
    this.y = CONFIG.SUELO - 270;                        // arranca arriba de todo, fuera de la pantalla
  }

  llegar() {}                                           // el polvo y el nombre van cuando toca el piso

  entrando() { return this.entrada < CaeDelCielo.PARADO; }

  sigue(mundo) {
    if (!this.entrando()) return super.sigue(mundo);    // super.sigue = el de Ayudante
    const { PISO } = CaeDelCielo;
    this.entrada++;
    if (this.entrada <= PISO) {
      this.y = CONFIG.SUELO - 270 * (1 - (this.entrada / PISO) ** 2);   // cada vez más rápido
      for (let i = 0; i < 2; i++) {
        Efectos.particula({ x: this.x + azar(-22, 22), y: this.y - azar(40, 100), vx: 0, vy: -azar(0.5, 1.5), vida: 18,
                            color: elegirAlAzar(this.colores), tam: azar(2, 4) });
      }
    }
    if (this.entrada === PISO) {
      super.llegar();
      Efectos.polvo(this.x - 24, CONFIG.SUELO, 10);
      Efectos.polvo(this.x + 24, CONFIG.SUELO, 10);
      Efectos.chispas(this.x, CONFIG.SUELO - 6, this.colores[0], 18);
      Efectos.sacudir(9, 20);
      Sonido.reproducir('golpeFuerte');
    }
    if (mundo.fase !== 'pelea') this.vivo = false;
    return false;                                       // todavía no puede atacar
  }

  // Dibuja la caída o el aterrizaje. false = ya está parado (o falta el dibujo)
  dibujarEntrada(ctx) {
    if (!this.entrando()) return false;
    const { PISO } = CaeDelCielo;
    const pasaron = this.entrada - PISO;
    if (pasaron >= 0 && pasaron < 16) {                 // la onda del golpe, que se abre por el piso
      ctx.strokeStyle = `rgba(255, 240, 200, ${0.7 * (1 - pasaron / 16)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(this.x, CONFIG.SUELO + 1, 24 + pasaron * 4, 4 + pasaron * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    return this.dibujarSprite(ctx, this.prefijo + (pasaron < 0 ? '_cae' : '_aterriza'));
  }
}
CaeDelCielo.PISO = 18;        // en qué frame toca el piso
CaeDelCielo.PARADO = 44;      // y en cuál termina de acomodarse

// ------------------------------------------------------------
//  El Cuervo
// ------------------------------------------------------------
class ElCuervo extends Ayudante {
  constructor(dueno, rival) {
    super(dueno, rival, 'El Cuervo', 45);               // super = el constructor de Ayudante
    this.destino = this.x;
    this.x -= this.mira * 110;                          // entra desde más atrás, derrapando
  }

  // Qué está haciendo: derrapa -> se prepara -> salta cargando los cuchillos -> los tira
  archivo() {
    const f = this.frame;
    if (f < 22) return 'cuervo_derrapa';
    if (f < 42) return 'cuervo_guardia';
    return f < 64 ? 'cuervo_carga' : 'cuervo_tira';
  }

  actualizar(mundo) {
    if (!this.sigue(mundo)) return;
    const SALTA = 42, TIRA = 64;
    if (this.frame < 22) {                              // el derrape: rápido y frenando de a poco
      this.x += (this.destino - this.x) * 0.16;
      if (this.frame % 2 === 0) Efectos.polvo(this.x + this.mira * 14, CONFIG.SUELO, 2);
    }
    if (this.frame === SALTA) { this.vy = -7; Sonido.reproducir('salto'); }
    if (this.frame >= SALTA) {
      this.y = Math.min(CONFIG.SUELO, this.y + this.vy);
      this.vy += CONFIG.GRAVEDAD;
      if (this.frame > TIRA && this.y >= CONFIG.SUELO) { this.irse(); return; }
    }
    if (this.frame === TIRA) {
      // apunta al cuerpo del rival, esté donde esté (y en el camino dobla un poco: ver EstrellaDeFacones)
      const rival = mundo.rivalDe(this.dueno), blanco = centroDe(rival);
      this.mira = rival.x > this.x ? 1 : -1;
      const desdeX = this.x + this.mira * 24, desdeY = this.y - 50;
      const angulo = Math.atan2(blanco.y - desdeY, blanco.x - desdeX), velocidad = 8;
      mundo.entidades.push(new EstrellaDeFacones(this.dueno, desdeX, desdeY, Math.cos(angulo) * velocidad, Math.sin(angulo) * velocidad,
                                                 golpeConFuerza(this.dueno, { danio: 80, hitstun: 24, blockstun: 14, empuje: 3, pegaEnElPiso: true })));
      Sonido.reproducir('aire');
    }
  }

  dibujar(ctx) {
    const ideal = this.archivo();
    const cargaSinDibujo = ideal === 'cuervo_carga' && !Sprites.tiene(AYUDANTES, ideal);
    // si falta un dibujo, usa otro parecido: en el aire el de rodillas flexionadas, en el piso la guardia
    const archivo = cargaSinDibujo ? 'cuervo_tira' : (Sprites.tiene(AYUDANTES, ideal) ? ideal : 'cuervo_guardia');
    if (this.dibujarSprite(ctx, archivo)) {
      // carga los cuchillos en la mano de atrás: giran cada vez más rápido hasta que los tira
      if (cargaSinDibujo) {
        const t = this.frame - 42;
        ctx.save();
        ctx.translate(this.x - this.mira * 38, this.y - 48);
        ctx.rotate(this.mira * t * t * 0.02);
        Sprites.dibujarSuelto(ctx, AYUDANTES, 'estrella', 36);
        ctx.restore();
      }
      return;
    }
    const { x, y } = this;
    linea(ctx, { x: x - 5, y: y - 34 }, { x: x - 8, y }, 7, '#1b1b20');
    linea(ctx, { x: x + 5, y: y - 34 }, { x: x + 8, y }, 7, '#1b1b20');
    elipse(ctx, x, y - 46, 17, 19, 0, '#1f7a70');       // poncho
    elipse(ctx, x, y - 70, 8, 9, 0, '#2a2a30');
    elipse(ctx, x, y - 76, 17, 3, 0, '#111');           // sombrero
  }
}

class EstrellaDeFacones {
  constructor(dueno, x, y, vx, vy, golpe) {
    this.esProyectil = true;                            // el estornudo cargado la puede devolver
    this.dueno = dueno;
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.golpe = golpe;
    this.angulo = 0;
    this.vivo = true;
  }

  actualizar(mundo) {
    this.seguir(mundo.rivalDe(this.dueno));
    this.x += this.vx; this.y += this.vy;
    this.angulo += 0.5 * Math.sign(this.vx);
    if (this.y >= CONFIG.SUELO - 5) { this.vivo = false; Efectos.chispas(this.x, CONFIG.SUELO - 4, '#dfe7ee', 10); }
    if (this.x < -30 || this.x > CONFIG.ANCHO + 30 || mundo.fase !== 'pelea') this.vivo = false;
  }

  // Dobla de a poquito hacia el rival mientras lo tenga adelante. Si ya lo pasó, sigue de largo.
  seguir(rival) {
    this.golpe.lanza = rival.estado === 'caido' ? 3 : 0;   // al que está tirado lo hace rebotar del piso
    const blanco = centroDe(rival);
    const dx = blanco.x - this.x, dy = blanco.y - this.y;
    if (rival.oculto || dx * this.vx <= 0) return;
    const DOBLA = 5 * GRADOS;                              // lo máximo que gira por frame: más chico = más fácil de esquivar
    const actual = Math.atan2(this.vy, this.vx);
    let falta = Math.atan2(dy, dx) - actual;
    if (falta > Math.PI) falta -= 2 * Math.PI;             // siempre por el lado más corto
    if (falta < -Math.PI) falta += 2 * Math.PI;
    const angulo = actual + limitar(falta, -DOBLA, DOBLA);
    const velocidad = Math.hypot(this.vx, this.vy);
    this.vx = Math.cos(angulo) * velocidad;
    this.vy = Math.sin(angulo) * velocidad;
  }

  hitbox() { return { x: this.x - 11, y: this.y - 11, w: 22, h: 22 }; }

  alPegar() { this.vivo = false; }

  dibujar(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);
    if (!Sprites.dibujarSuelto(ctx, AYUDANTES, 'estrella', 34)) {
      for (let i = 0; i < 4; i++) {                     // cuatro facones en cruz
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#20262c'; ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(18, 0); ctx.lineTo(4, 4); ctx.fill();
        ctx.fillStyle = '#dfe7ee'; ctx.beginPath(); ctx.moveTo(4, -2.6); ctx.lineTo(16, 0); ctx.lineTo(4, 2.6); ctx.fill();
        ctx.fillStyle = '#7a4a22'; ctx.fillRect(0, -2, 5, 4);
      }
    }
    ctx.restore();
  }
}

// ------------------------------------------------------------
//  Don Brasa y su carpincho
// ------------------------------------------------------------
class DonBrasa extends CaeDelCielo {
  constructor(dueno, rival) { super(dueno, rival, 'Don Brasa', 60, 'brasa', ['#ff8a1e', '#ffd23a']); }

  actualizar(mundo) {
    if (!this.sigue(mundo)) return;
    if (this.frame === 14) { Efectos.globo(this.x, CONFIG.SUELO - 108, '¡Fiuuu! ¡Vení, Chamuscado!', 50); Sonido.reproducir('aire'); }
    if (this.frame === 34) { this.carpincho = new CarpinchoDeBrasas(this); mundo.entidades.push(this.carpincho); }
    if (this.carpincho && !this.carpincho.vivo) this.irse();
  }

  dibujar(ctx) {
    if (this.dibujarEntrada(ctx)) return;
    const vuelve = this.carpincho && this.carpincho.grande;   // en la segunda pasada le señala al rival
    if (this.dibujarSprite(ctx, vuelve && Sprites.tiene(AYUDANTES, 'brasa_senala') ? 'brasa_senala' : 'brasa_llama')) return;
    const { x, y } = this;
    linea(ctx, { x: x - 11, y: y - 30 }, { x: x - 11, y }, 11, '#4a5f80');
    linea(ctx, { x: x + 11, y: y - 30 }, { x: x + 11, y }, 11, '#4a5f80');
    elipse(ctx, x, y - 54, 28, 32, 0, '#5a3a26');       // panza con delantal de cuero
    elipse(ctx, x, y - 92, 12, 12, 0, '#d99a72');
    elipse(ctx, x + this.mira * 5, y - 88, 9, 3, 0, '#fff');   // bigote
  }
}

class CarpinchoDeBrasas {
  // Primera pasada: entra por atrás del rival y corre hasta Don Brasa.
  // Segunda: vuelve por donde vino, más grande y más rápida, y deja mareado.
  // Las dos se pueden saltar (la caja es bajita), pero la segunda cuesta más.
  constructor(brasa) {
    this.brasa = brasa;
    this.dueno = brasa.dueno;
    this.direccion = -brasa.mira;
    this.x = brasa.mira === 1 ? CONFIG.ANCHO + 40 : -40;
    this.frame = 0;
    this.vivo = true;
    this.yaPego = false;
    this.grande = false;
    this.golpe = golpeConFuerza(this.dueno, { danio: 45, hitstun: 20, blockstun: 12, empuje: 2.5 });
  }

  actualizar(mundo) {
    this.frame++;
    this.x += this.direccion * (this.grande ? 7.5 : 5);
    Efectos.particula({ x: this.x - this.direccion * azar(8, 26), y: CONFIG.SUELO - azar(2, this.grande ? 46 : 28), vx: -this.direccion * 0.6, vy: -azar(0.3, 1),
                        vida: 22, color: elegirAlAzar(['#ff8a1e', '#5aa9ff', '#3a2a24']), tam: this.grande ? 5 : 3 });
    if (!this.grande && (this.x - this.brasa.x) * this.brasa.mira <= 20) {   // llegó a Don Brasa: crece y se da vuelta
      this.grande = true;
      this.direccion = this.brasa.mira;
      this.yaPego = false;
      this.golpe = golpeConFuerza(this.dueno, { danio: 85, aturde: 60, blockstun: 18, empuje: 3 });
      Efectos.sacudir(7, 18);
      Efectos.chispas(this.x, CONFIG.SUELO - 30, '#ff8a1e', 30);
      Efectos.texto(this.x, CONFIG.SUELO - 90, '¡GRRRUUU!', { tam: 30, color: '#ff8a1e', vida: 45 });
      Sonido.reproducir('golpeFuerte');
    }
    if (this.x < -60 || this.x > CONFIG.ANCHO + 60 || mundo.fase !== 'pelea') this.vivo = false;
  }

  hitbox() {
    if (this.yaPego) return null;
    const w = this.grande ? 62 : 40, h = this.grande ? 46 : 28;
    return { x: this.x - w / 2, y: CONFIG.SUELO - h, w, h };
  }

  alPegar() { this.yaPego = true; }

  dibujar(ctx) {
    const cuadro = Math.floor(this.frame / 5) % 2 + 1;
    const falso = { x: this.x, y: CONFIG.SUELO, mira: this.direccion, pj: AYUDANTES, escalaSprite: this.grande ? 1.6 : 1 };
    if (Sprites.dibujarImagen(ctx, falso, Sprites.tiene(AYUDANTES, 'carpincho_2') ? 'carpincho_' + cuadro : 'carpincho_1')) return;
    const k = this.grande ? 1.6 : 1, d = this.direccion, y = CONFIG.SUELO, paso = cuadro === 1 ? 6 : -4;
    for (const lado of [-12, 12]) linea(ctx, { x: this.x + lado * k, y: y - 14 * k }, { x: this.x + (lado + paso) * k, y }, 4 * k, '#2a2422');
    elipse(ctx, this.x, y - 20 * k, 20 * k, 10 * k, 0, '#2a211e');
    elipse(ctx, this.x + d * 22 * k, y - 30 * k, 8 * k, 6 * k, 0, '#ff8a1e');
  }
}

// ------------------------------------------------------------
//  Lavatrón
// ------------------------------------------------------------
class Lavatron extends CaeDelCielo {
  constructor(dueno, rival) {
    super(dueno, rival, 'Lavatrón', 40, 'lavatron', ['#7ad0ff', '#ffffff']);
    this.fase = 'apunta';                               // apunta -> estira -> trae -> listo
    this.guante = null;                                 // { x, y } mientras está estirado
  }

  // De dónde sale la manguera
  hombro() { return { x: this.x + this.mira * 34, y: this.y - 52 }; }

  actualizar(mundo) {
    const rival = mundo.rivalDe(this.dueno);
    if (!this.sigue(mundo)) { this.soltar(rival, 0); return; }
    if (this.fase === 'apunta' && this.frame >= 26) {
      this.fase = 'estira';
      this.guante = this.hombro();
      Sonido.reproducir('aire');
    }
    if (this.fase === 'estira') {
      // persigue al rival esté donde esté: parado, tirado en el piso o en el aire
      const tirado = ['caido', 'levantarse'].includes(rival.estado);
      const sePuede = (tirado || rival.hurtbox()) && rival.vida > 0 && rival.estado !== 'agarrado';
      const blanco = centroDe(rival);
      this.mira = rival.x > this.x ? 1 : -1;
      const dx = blanco.x - this.guante.x, dy = blanco.y - this.guante.y;
      const lejos = Math.hypot(dx, dy);
      const paso = Math.min(lejos, 15);
      if (lejos > 0) { this.guante.x += dx / lejos * paso; this.guante.y += dy / lejos * paso; }
      if (lejos <= 15 && sePuede) {
        const acostado = rival.estado === 'caido';
        rival.cambiarEstado('agarrado');
        rival.vx = 0; rival.vy = 0;
        rival.aturdirAlLevantarse = 0;                  // ya lo levanta él
        // el viaje: desde dónde sale, cuánto lo levanta en el camino y cuántos frames tarda
        this.viaje = { x: rival.x, y: rival.y, acostado, alza: tirado ? 34 : 0, frame: 0,
                       dura: Math.max(tirado ? 24 : 12, Math.abs(this.destino() - rival.x) / 12) };
        // al que estaba acostado lo levanta todavía acostado, y en el camino se endereza
        if (acostado) rival.spriteForzado = Sprites.archivosDe('tumbado', rival.pj.sprites.animaciones.tumbado)[0];
        rival.vida = Math.max(1, rival.vida - 30);
        this.fase = 'trae';
        Sonido.reproducir('golpe');
        Efectos.sacudir(4, 10);
        Efectos.texto(rival.x, rival.y - 100, '¡VENÍ PARA ACÁ!', { tam: 24, color: '#ffe066', vida: 40 });
      } else if (this.frame > 260) { this.irse(); return; }
    }
    if (this.fase === 'trae') {
      if (rival.estado !== 'agarrado') { this.irse(); return; }   // le pegaron en el camino: se le soltó
      const v = this.viaje;
      v.frame++;
      const k = Math.min(1, v.frame / v.dura);          // de 0 a 1: cuánto del viaje lleva
      rival.x = mezclar(v.x, this.destino(), k);
      rival.y = mezclar(v.y, CONFIG.SUELO, k) - Math.sin(k * Math.PI) * v.alza;
      if (v.acostado && k >= 0.4) rival.spriteForzado = null;
      this.guante = { x: rival.x, y: rival.y - (rival.spriteForzado ? 9 : 45) };
      if (k >= 1) {
        this.soltar(rival, 30);                         // 30 frames = medio segundo mareado
        this.fase = 'listo';
        this.hasta = this.frame + 20;
      }
    }
    if (this.fase === 'listo' && this.frame >= this.hasta) this.irse();
  }

  // Adónde lo lleva: enfrente del que ayuda (o del robot, si el otro está escondido)
  destino() {
    const quien = this.dueno.oculto ? this : this.dueno;
    return limitar(quien.x + this.mira * 34, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);
  }

  soltar(rival, frames) {
    if (this.fase !== 'trae' || rival.estado !== 'agarrado') return;
    rival.aterrizar();
    if (frames) {
      rival.cambiarEstado('aturdido', frames);
      Efectos.texto(rival.x, rival.y - 90, '¡MAREADO!', { tam: 20, color: '#ffe066' });
    } else rival.cambiarEstado('quieto');
    this.guante = null;
  }

  dibujar(ctx) {
    if (this.dibujarEntrada(ctx)) return;
    if (this.guante) {
      // la manguera: una línea gruesa oscura y arriba una gris con anillos
      const a = this.hombro(), g = this.guante;
      linea(ctx, a, g, 8, '#1c1c20');
      linea(ctx, a, g, 5.5, '#8d949c');
      const largo = Math.hypot(g.x - a.x, g.y - a.y);
      for (let s = 4; s < largo; s += 6) elipse(ctx, mezclar(a.x, g.x, s / largo), mezclar(a.y, g.y, s / largo), 1, 2.8, 0, '#565c63');
    }
    const archivo = this.fase === 'apunta' || this.fase === 'listo' ? 'lavatron_parado' : 'lavatron_agarra';
    if (!this.dibujarSprite(ctx, archivo)) {
      const { x, y } = this;
      linea(ctx, { x: x - 12, y: y - 22 }, { x: x - 14, y }, 7, '#9aa3ab');
      linea(ctx, { x: x + 12, y: y - 22 }, { x: x + 14, y }, 7, '#9aa3ab');
      ctx.fillStyle = '#1c1c20'; ctx.fillRect(x - 25, y - 84, 50, 64);
      ctx.fillStyle = '#e9ecee'; ctx.fillRect(x - 23, y - 82, 46, 60);
      elipse(ctx, x, y - 46, 16, 16, 0, '#7d868e');     // la puerta redonda, con el agua
      elipse(ctx, x, y - 46, 12, 12, 0, '#4fa3d8');
      ctx.fillStyle = '#3fd17a'; ctx.fillRect(x - 9, y - 76, 5, 5); ctx.fillRect(x + 4, y - 76, 5, 5);
    }
    if (this.guante) {
      ctx.save();
      ctx.translate(this.guante.x, this.guante.y);
      ctx.scale(this.mira, 1);
      if (!Sprites.dibujarSuelto(ctx, AYUDANTES, 'guante', 24)) {
        elipse(ctx, 0, 0, 9, 8, 0, '#1c1c20'); elipse(ctx, 0, 0, 7.5, 6.5, 0, '#ffcf2e');
        for (const dy of [-5, 0, 5]) linea(ctx, { x: 4, y: dy }, { x: 13, y: dy * 1.4 }, 4, '#ffcf2e');
      }
      ctx.restore();
    }
  }
}
