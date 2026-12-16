// ============================================================
//  costanera-corrientes.js  -  escenarios: la Costanera de Corrientes
// ============================================================
//
//  Dos escenarios en el mismo lugar, al atardecer:
//
//   CostaneraCorrientes  ->  se pelea en la arena, a la orilla del río Paraná.
//                            Atrás: el puente General Belgrano en diagonal,
//                            la costa del Chaco como una sombra lejana y un
//                            barco quieto. En la arena, sombrillas de paja.
//
//   CostaneraAgua        ->  escenario ESPECIAL, exclusivo de Raquel (no se elige
//                            en el menú y no se pelea ahí): el mismo lugar pero
//                            adentro del río, con el puente más cerca y al lado
//                            del barco. Es para su reventada (windsurf: manda al
//                            rival al agua, que queda flotando del hombro para arriba).
//
//  Están armados igual que el Taragüí Rock (ver taragui-rock.js):
//   - crearImagenEstatica(): lo que no se mueve, dibujado UNA vez en una imagen.
//   - dibujarFondo(): cada frame, la imagen + lo que se mueve (brillos del agua, pájaros).
//   - dibujarFrente(): lo que va delante de los luchadores.
//
//  Todo está dibujado con código (líneas, curvas y degradés), no hay fotos.

// ------------------------------------------------------------
//  Herramientas que usan los dos escenarios
// ------------------------------------------------------------

// "Azar fijo": siempre da el mismo número para el mismo n (entre 0 y 1).
// Sirve para repartir granitos de arena o nubes y que no cambien de lugar.
function azarFijo(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Crea un lienzo aparte del tamaño del mundo.
//   pixelesPorUnidad = null  -> con buena resolución (se ve liso, sin pixeles)
//   pixelesPorUnidad = 2     -> 2 pixeles por cada unidad del mundo: se ve "pixeleado",
//                               con pixeles del mismo tamaño que los de los personajes
function lienzoEstatico(pixelesPorUnidad) {
  const lienzo = document.createElement('canvas');
  const escala = pixelesPorUnidad || Math.ceil(CONFIG.ESCALA * CONFIG.NITIDEZ * Camara.ZOOM);
  lienzo.width = CONFIG.ANCHO * escala;
  lienzo.height = CONFIG.ALTO * escala;
  const ctx = lienzo.getContext('2d');
  ctx.scale(escala, escala);
  return { lienzo, ctx };
}

// Copia la imagen estática a la pantalla. Si el escenario es pixeleado, apagamos el
// "suavizado" para que los pixeles se vean como cuadraditos y no borrosos.
function copiarImagenEstatica(ctx, escenario) {
  const antes = ctx.imageSmoothingEnabled;
  if (escenario.PIXELES_POR_UNIDAD) ctx.imageSmoothingEnabled = false;
  ctx.drawImage(escenario.imagenEstatica, 0, 0, CONFIG.ANCHO, CONFIG.ALTO);
  ctx.imageSmoothingEnabled = antes;
}

// Cielo del atardecer: arriba gris azulado, abajo naranja fuerte.
// "colores" es una lista de [posición, color] de arriba (0) a abajo (1).
function dibujarCieloAtardecer(ctx, horizonte, colores) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonte);
  for (const [pos, color] of colores) g.addColorStop(pos, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.ANCHO, horizonte + 2);
}

// Nubes estiradas (franjas finitas, como en las fotos)
function dibujarNubes(ctx, desdeY, hastaY, color, cantidad, semilla) {
  ctx.fillStyle = color;
  for (let i = 0; i < cantidad; i++) {
    const x = azarFijo(semilla + i) * (CONFIG.ANCHO + 80) - 40;
    const y = desdeY + azarFijo(semilla + i * 3.1) * (hastaY - desdeY);
    const largo = 30 + azarFijo(semilla + i * 7.7) * 90;
    const alto = 1.5 + azarFijo(semilla + i * 5.3) * 4;
    ctx.beginPath();
    ctx.ellipse(x, y, largo / 2, alto / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// El sol, con su resplandor
function dibujarSol(ctx, x, y, r) {
  const brillo = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 9);
  brillo.addColorStop(0, 'rgba(255,230,140,0.85)');
  brillo.addColorStop(0.25, 'rgba(255,170,60,0.35)');
  brillo.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = brillo;
  ctx.fillRect(x - r * 9, y - r * 9, r * 18, r * 18);
  circulo(ctx, x, y, r, '#fff3c4');
  circulo(ctx, x, y, r * 0.8, '#fffbe8');
}

// La costa del Chaco a lo lejos: una franja oscura, con lomitas de árboles
function dibujarCostaChaco(ctx, y, alto, color, semilla) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y + alto);
  for (let x = 0; x <= CONFIG.ANCHO; x += 4) {
    const loma = Math.sin(x * 0.05 + semilla) * 0.6 + azarFijo(semilla + x) * 1.2;
    ctx.lineTo(x, y - loma);
  }
  ctx.lineTo(CONFIG.ANCHO, y + alto);
  ctx.closePath();
  ctx.fill();
  // algún edificio o tanque de agua chiquito (Barranqueras / Resistencia)
  for (const [x, w, h] of [[300, 3, 4], [318, 2, 6], [332, 4, 3], [420, 2, 5], [60, 3, 3]]) {
    ctx.fillRect(x, y - h, w, h + 1);
  }
}

// Agua: degradé + rayitas horizontales que imitan las olitas
function dibujarAgua(ctx, desdeY, hastaY, arriba, abajo, colorOlas) {
  const g = ctx.createLinearGradient(0, desdeY, 0, hastaY);
  g.addColorStop(0, arriba);
  g.addColorStop(1, abajo);
  ctx.fillStyle = g;
  ctx.fillRect(0, desdeY, CONFIG.ANCHO, hastaY - desdeY);
  ctx.fillStyle = colorOlas;
  for (let i = 0; i < 160; i++) {
    const p = azarFijo(900 + i);
    const y = desdeY + p * p * (hastaY - desdeY);         // más olitas cerca (abajo)
    const x = azarFijo(1200 + i) * CONFIG.ANCHO;
    const largo = 4 + p * 26;
    ctx.fillRect(x, y, largo, p > 0.6 ? 1 : 0.6);
  }
}

// Reflejo del sol en el agua: rayitas horizontales que se abren hacia abajo
function dibujarReflejoSol(ctx, x, desdeY, hastaY, ancho) {
  for (let i = 0; i < 90; i++) {
    const p = i / 90;
    const y = mezclar(desdeY, hastaY, p);
    const abre = mezclar(ancho * 0.25, ancho, p);
    const largo = abre * (0.3 + azarFijo(700 + i) * 0.9);
    const dx = (azarFijo(800 + i) - 0.5) * abre;
    ctx.fillStyle = `rgba(255,${(225 - p * 40) | 0},${(140 - p * 50) | 0},${0.55 * (1 - p * 0.75)})`;
    ctx.fillRect(x + dx - largo / 2, y, largo, 0.6 + p * 1.2);
  }
}

// Reflejo oscuro de algo (pilón, barco) en el agua: rayitas que se cortan
function dibujarReflejo(ctx, x, y, ancho, alto, color) {
  ctx.fillStyle = color;
  for (let k = 0; k < alto; k += 1.6) {
    const p = k / alto;
    const w = ancho * (1 - p * 0.5) * (0.6 + azarFijo(x + k) * 0.4);
    const dx = (azarFijo(x * 2 + k) - 0.5) * 3;
    ctx.globalAlpha = 1 - p;
    ctx.fillRect(x - w / 2 + dx, y + k, w, 0.9);
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------
//  El puente General Belgrano (dibujo propio)
// ------------------------------------------------------------
//  El puente se ve EN DIAGONAL: la punta de la izquierda está más cerca
//  (más grande y más abajo en la pantalla) y la de la derecha más lejos.
//  Para eso usamos "u", que va de 0 (punta cercana) a 1 (punta lejana):
//    - x, y del tablero (la ruta): se mezclan entre las dos puntas.
//    - "s" (tamaño): más chico cuanto más lejos.
//
//  Cada pilón tiene la forma típica del Belgrano: arriba del tablero
//  una "A" (dos patas que se juntan en la punta) y abajo dos "V" cruzadas
//  que bajan hasta una base que flota en el agua. De la punta salen los
//  tirantes (cables) en abanico, para los dos lados.

function dibujarPuente(ctx, p) {
  // p = { cerca: {x, y, s}, lejos: {x, y, s}, aguaCerca, aguaLejos, pilones: [u, u], color, colorCables }
  const punto = (u) => ({
    x: mezclar(p.cerca.x, p.lejos.x, u),
    y: mezclar(p.cerca.y, p.lejos.y, u),
    s: mezclar(p.cerca.s, p.lejos.s, u),
    agua: mezclar(p.aguaCerca, p.aguaLejos, u),
  });
  const linea = (x1, y1, x2, y2, grosor) => {
    ctx.lineWidth = grosor;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  ctx.lineCap = 'round';

  // 1) Tirantes (van primero, así quedan detrás de los pilones)
  ctx.strokeStyle = p.colorCables;
  for (const u of p.pilones) {
    const c = punto(u);
    const alto = 50 * c.s;
    const punta = { x: c.x, y: c.y - alto };
    for (let k = 1; k <= 7; k++) {
      for (const lado of [-1, 1]) {
        // cuánto se aleja el cable sobre el tablero (en "u")
        const d = lado * k * 0.032 * (p.largoCables || 1);
        const destino = punto(u + d);
        linea(punta.x, punta.y + k * 0.8 * c.s, destino.x, destino.y, 0.35 * c.s);
      }
    }
  }

  // 2) Pilones de abajo del tablero (las V cruzadas) y su base en el agua
  ctx.strokeStyle = p.color;
  ctx.fillStyle = p.color;
  for (const u of p.pilones) {
    const c = punto(u);
    const s = c.s;
    const abajo = c.agua;                 // donde toca el agua
    const a = 10 * s;                     // media apertura de la A en el tablero
    // V de afuera y de adentro (las patas se cruzan como en las fotos)
    linea(c.x - a * 1.9, c.y, c.x - a * 0.6, abajo, 2.2 * s);
    linea(c.x - a * 0.6, c.y, c.x - a * 1.5, abajo, 1.3 * s);
    linea(c.x + a * 0.6, c.y, c.x + a * 1.5, abajo, 1.3 * s);
    linea(c.x + a * 1.9, c.y, c.x + a * 0.6, abajo, 2.2 * s);
    linea(c.x - a * 0.4, c.y, c.x + a * 0.4, abajo, 1.0 * s);
    // base (balsa de hormigón) sobre el agua
    ctx.fillRect(c.x - a * 2.6, abajo - 1.4 * s, a * 5.2, 2.6 * s);
  }

  // 3) Tablero: una franja que se va afinando con la distancia
  const pasos = 24;
  ctx.beginPath();
  for (let i = 0; i <= pasos; i++) {
    const c = punto(-0.2 + i * 1.4 / pasos);
    ctx.lineTo(c.x, c.y - 1.2 * c.s);
  }
  for (let i = pasos; i >= 0; i--) {
    const c = punto(-0.2 + i * 1.4 / pasos);
    ctx.lineTo(c.x, c.y + 1.4 * c.s);
  }
  ctx.closePath();
  ctx.fill();
  // barandas: rayitas finitas arriba del tablero
  ctx.lineWidth = 0.3;
  for (let i = 0; i < 70; i++) {
    const c = punto(-0.1 + i * 0.018);
    linea(c.x, c.y - 1.2 * c.s, c.x, c.y - 2.3 * c.s, 0.25 * c.s);
  }

  // 4) La A de arriba del tablero
  for (const u of p.pilones) {
    const c = punto(u);
    const s = c.s;
    const alto = 50 * s;
    const a = 10 * s;
    linea(c.x - a, c.y, c.x - 0.8 * s, c.y - alto, 2.6 * s);
    linea(c.x + a, c.y, c.x + 0.8 * s, c.y - alto, 2.6 * s);
    linea(c.x - a * 0.55, c.y - alto * 0.45, c.x + a * 0.55, c.y - alto * 0.45, 0.9 * s);   // travesaño
    ctx.fillRect(c.x - 1.4 * s, c.y - alto - 2 * s, 2.8 * s, 3 * s);                     // capitel
    // lucecita roja de arriba (para los aviones)
    circulo(ctx, c.x, c.y - alto - 2.4 * s, 0.6 * s, '#ff5a3a');
  }

  // 5) Las columnas de los accesos (fuera de los pilones grandes)
  for (const u of [-0.1, 1.08, 1.16]) {
    const c = punto(u);
    linea(c.x - 1.2 * c.s, c.y, c.x - 1.2 * c.s, c.agua, 1.2 * c.s);
    linea(c.x + 1.2 * c.s, c.y, c.x + 1.2 * c.s, c.agua, 1.2 * c.s);
  }
}

// Un barco de carga (barcaza con cabina), en silueta. (x, y) = línea de flotación.
function dibujarBarco(ctx, x, y, s, color, colorLuz) {
  ctx.fillStyle = color;
  // casco
  ctx.beginPath();
  ctx.moveTo(x - 40 * s, y - 5 * s);
  ctx.lineTo(x + 34 * s, y - 5 * s);
  ctx.lineTo(x + 42 * s, y - 9 * s);
  ctx.lineTo(x + 38 * s, y);
  ctx.lineTo(x - 37 * s, y);
  ctx.closePath();
  ctx.fill();
  // carga (contenedores)
  ctx.fillRect(x - 30 * s, y - 10 * s, 18 * s, 5 * s);
  ctx.fillRect(x - 10 * s, y - 9 * s, 16 * s, 4 * s);
  ctx.fillRect(x + 8 * s, y - 11 * s, 14 * s, 6 * s);
  // cabina atrás
  ctx.fillRect(x - 40 * s, y - 17 * s, 9 * s, 12 * s);
  ctx.fillRect(x - 38 * s, y - 21 * s, 5 * s, 4 * s);
  ctx.fillRect(x - 36 * s, y - 27 * s, 1 * s, 6 * s);   // mástil
  // ventanitas con luz
  ctx.fillStyle = colorLuz;
  for (let i = 0; i < 3; i++) ctx.fillRect(x - 39 * s + i * 2.6 * s, y - 15 * s, 1.4 * s, 1.2 * s);
}

// Sombrilla de playa con techito de paja (un tronco con un "sombrero" de paja).
// (x, y) = pie del tronco en la arena, alto = hasta la punta del techo.
function dibujarSombrillaPaja(ctx, x, y, alto) {
  const r = alto * 0.55;              // radio del techo
  const techoY = y - alto * 0.72;     // donde termina el techo (el borde de abajo)
  // sombra en la arena
  elipse(ctx, x + 6, y + 1, r * 0.9, 2.2, 0, 'rgba(80,40,20,0.3)');
  // tronco
  ctx.fillStyle = '#5a3824';
  ctx.fillRect(x - 1.6, techoY, 3.2, y - techoY);
  ctx.fillStyle = '#7a5034';
  ctx.fillRect(x - 1.6, techoY, 1.2, y - techoY);
  // techo de paja: un cono bajito
  ctx.fillStyle = '#a77a3e';
  ctx.beginPath();
  ctx.moveTo(x, y - alto);
  ctx.lineTo(x + r, techoY);
  ctx.lineTo(x - r, techoY);
  ctx.closePath();
  ctx.fill();
  // lado iluminado por el sol (del lado del medio del río)
  ctx.fillStyle = 'rgba(255,200,120,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y - alto);
  ctx.lineTo(x + r * (x < 240 ? 1 : -1), techoY);
  ctx.lineTo(x, techoY);
  ctx.closePath();
  ctx.fill();
  // flecos de paja colgando del borde
  ctx.strokeStyle = '#7d5728';
  ctx.lineWidth = 0.7;
  for (let i = 0; i <= 16; i++) {
    const fx = x - r + (i / 16) * r * 2;
    const largo = 2 + azarFijo(i + x) * 2.5;
    ctx.beginPath(); ctx.moveTo(fx, techoY - 0.5); ctx.lineTo(fx + 0.4, techoY + largo); ctx.stroke();
  }
  // rayitas de la paja
  ctx.strokeStyle = 'rgba(90,60,25,0.6)';
  ctx.lineWidth = 0.5;
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    ctx.beginPath(); ctx.moveTo(x, y - alto); ctx.lineTo(x - r + t * r * 2, techoY); ctx.stroke();
  }
}

// Pájaros chiquitos volando (una "v" que aletea)
function dibujarPajaros(ctx, t, color, cantidad) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.7;
  for (let i = 0; i < cantidad; i++) {
    const x = ((t * (0.12 + i * 0.03) + i * 160) % (CONFIG.ANCHO + 60)) - 30;
    const y = 82 + i * 9 + Math.sin(t * 0.02 + i) * 3;
    const ala = Math.sin(t * 0.15 + i * 2) * 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 2.5, y - ala);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 2.5, y - ala);
    ctx.stroke();
  }
}

// Destellos del sol que titilan sobre el agua (lo único que se mueve en el río)
function dibujarDestellos(ctx, t, x, desdeY, hastaY, ancho) {
  ctx.fillStyle = 'rgba(255,240,190,0.75)';
  for (let i = 0; i < 26; i++) {
    const p = azarFijo(500 + i);
    const y = desdeY + p * (hastaY - desdeY);
    const abre = mezclar(ancho * 0.3, ancho, p);
    const dx = (azarFijo(600 + i) - 0.5) * 2 * abre;
    const prende = Math.sin(t * 0.05 + i * 1.7);
    if (prende < 0.2) continue;
    ctx.fillRect(x + dx + Math.sin(t * 0.01 + i) * 2, y, (2 + p * 6) * prende, 0.8);
  }
}

// ============================================================
//  Escenario 1: en la arena
// ============================================================

const CostaneraCorrientes = {
  id: 'costanera-corrientes',
  nombre: 'Costanera de Corrientes - a orillas del Paraná',
  nombreCorto: 'Costanera',
  imagenEstatica: null,

  PIXELES_POR_UNIDAD: 2,   // pixeleado (ver lienzoEstatico). null = liso
  HORIZONTE: 152,   // donde el río se junta con el cielo
  ORILLA: 194,      // donde termina el agua y empieza la arena
  SOL: { x: 262, y: 149, r: 8 },

  dibujarFondo(ctx, t) {
    if (!this.imagenEstatica) this.imagenEstatica = this.crearImagenEstatica();
    copiarImagenEstatica(ctx, this);
    dibujarDestellos(ctx, t, this.SOL.x, this.HORIZONTE + 3, this.ORILLA - 4, 30);
    dibujarPajaros(ctx, t, 'rgba(40,20,30,0.8)', 3);
    this.dibujarOrilla(ctx, t);
  },

  dibujarFrente() {},

  crearImagenEstatica() {
    const { lienzo, ctx } = lienzoEstatico(this.PIXELES_POR_UNIDAD);
    const H = this.HORIZONTE;

    // Cielo: gris azulado arriba (nubes cargadas), naranja y amarillo en el horizonte
    dibujarCieloAtardecer(ctx, H, [
      [0, '#3e4a63'], [0.35, '#6b6474'], [0.62, '#c9714a'], [0.82, '#f08a2c'], [1, '#ffc457'],
    ]);
    dibujarNubes(ctx, 50, 105, 'rgba(70,68,92,0.55)', 26, 10);
    dibujarNubes(ctx, 108, 135, 'rgba(190,80,60,0.45)', 14, 40);
    dibujarSol(ctx, this.SOL.x, this.SOL.y, this.SOL.r);

    // Chaco a lo lejos y el río
    dibujarCostaChaco(ctx, H, 3, '#3a2230', 2);
    dibujarAgua(ctx, H + 3, this.ORILLA, '#d9853e', '#8a4a3a', 'rgba(255,200,130,0.35)');
    dibujarReflejoSol(ctx, this.SOL.x, H + 3, this.ORILLA, 34);

    // El puente, en diagonal (la punta izquierda más cerca)
    dibujarPuente(ctx, {
      cerca: { x: -30, y: 116, s: 1.25 },
      lejos: { x: 520, y: 142, s: 0.42 },
      aguaCerca: 171, aguaLejos: 154,
      pilones: [0.24, 0.72],
      color: '#26141c',
      colorCables: 'rgba(38,20,28,0.85)',
    });

    // Reflejo oscuro de los pilones en el agua
    dibujarReflejo(ctx, 101, 172, 40, 16, 'rgba(50,22,30,0.45)');
    dibujarReflejo(ctx, 366, 156, 18, 8, 'rgba(50,22,30,0.4)');

    // El barco, quieto en el medio del río
    dibujarBarco(ctx, 318, 166, 0.55, '#2a1820', '#ffd27a');
    dibujarReflejo(ctx, 318, 166, 44, 7, 'rgba(50,22,30,0.4)');

    this.dibujarArena(ctx);
    // Sombrillas con techito de paja, como las de la costanera
    dibujarSombrillaPaja(ctx, 104, 207, 40);
    dibujarSombrillaPaja(ctx, 384, 205, 36);
    return lienzo;
  },

  dibujarArena(ctx) {
    const O = this.ORILLA;
    // Arena mojada (más oscura) pegada al agua
    ctx.fillStyle = '#7c5236';
    ctx.beginPath();
    ctx.moveTo(0, O + 2);
    for (let x = 0; x <= CONFIG.ANCHO; x += 10) ctx.lineTo(x, O - 1 + Math.sin(x * 0.04) * 1.5);
    ctx.lineTo(CONFIG.ANCHO, O + 8);
    ctx.lineTo(0, O + 8);
    ctx.fill();

    // Arena seca: el atardecer la tiñe de dorado
    const g = ctx.createLinearGradient(0, O + 4, 0, CONFIG.ALTO);
    g.addColorStop(0, '#a8744a');
    g.addColorStop(0.35, '#c99460');
    g.addColorStop(1, '#b07a4c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, O + 7);
    for (let x = 0; x <= CONFIG.ANCHO; x += 12) ctx.lineTo(x, O + 5 + Math.sin(x * 0.03 + 1) * 1.4);
    ctx.lineTo(CONFIG.ANCHO, CONFIG.ALTO);
    ctx.lineTo(0, CONFIG.ALTO);
    ctx.fill();

    // Lomitas suaves (luz y sombra) para que no sea un color liso
    for (let i = 0; i < 14; i++) {
      const x = azarFijo(70 + i) * CONFIG.ANCHO;
      const y = O + 14 + azarFijo(80 + i) * (CONFIG.ALTO - O - 14);
      elipse(ctx, x, y, 30 + azarFijo(90 + i) * 40, 2 + azarFijo(95 + i) * 3, 0,
        i % 2 ? 'rgba(255,210,150,0.18)' : 'rgba(110,60,35,0.16)');
    }
    // Granitos
    for (let i = 0; i < 700; i++) {
      const x = azarFijo(2000 + i) * CONFIG.ANCHO;
      const y = O + 6 + azarFijo(3000 + i) * (CONFIG.ALTO - O - 6);
      ctx.fillStyle = i % 3 ? 'rgba(95,55,30,0.35)' : 'rgba(255,225,170,0.4)';
      ctx.fillRect(x, y, 0.6, 0.6);
    }
    // Pisadas y alguna piedrita
    for (let i = 0; i < 10; i++) {
      const x = 40 + azarFijo(400 + i) * 400;
      const y = O + 16 + azarFijo(410 + i) * 50;
      elipse(ctx, x, y, 1.8, 0.8, 0.2, 'rgba(90,50,28,0.35)');
      elipse(ctx, x + 5, y + 2, 1.8, 0.8, 0.2, 'rgba(90,50,28,0.35)');
    }
    for (const [x, y, r] of [[120, 205, 2.2], [360, 212, 1.6], [430, 250, 2.6], [60, 258, 1.8]]) {
      elipse(ctx, x, y, r * 1.4, r * 0.7, 0, '#5a3a2c');
      elipse(ctx, x - 0.4, y - 0.4, r * 0.8, r * 0.35, 0, '#8a6450');
    }
  },

  // La espuma de la orilla, que va y viene
  dibujarOrilla(ctx, t) {
    const O = this.ORILLA;
    const vaiven = Math.sin(t * 0.025) * 1.6;
    ctx.strokeStyle = 'rgba(255,235,200,0.55)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = 0; x <= CONFIG.ANCHO; x += 8) {
      const y = O - 1 + vaiven + Math.sin(x * 0.04) * 1.5 + Math.sin(x * 0.13 + t * 0.03) * 0.6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  },
};

// ============================================================
//  Escenario 2 (especial): en el agua, para la reventada del windsurf
// ============================================================
//  Más tarde que el otro: el sol ya casi se fue, Chaco queda a oscuras.
//  El puente está más cerca y el barco al lado.

const CostaneraAgua = {
  id: 'costanera-agua',
  nombre: 'Costanera de Corrientes - en el agua',
  especial: true,          // no aparece en el menú de escenarios
  imagenEstatica: null,

  PIXELES_POR_UNIDAD: 1,   // más pixeleado que la Costanera, para que se note el agua corriendo
  HORIZONTE: 150,
  SOL: { x: 205, y: 151, r: 7 },

  // El río está hecho de "pixeles" de 1 unidad (el doble que los de los personajes).
  // pix() redondea una posición a esa grilla, así todo lo que se mueve
  // salta de a un pixel, como en los juegos viejos.
  PIXEL: 1,
  pix(v) { return Math.round(v / this.PIXEL) * this.PIXEL; },

  dibujarFondo(ctx, t) {
    if (!this.imagenEstatica) this.imagenEstatica = this.crearImagenEstatica();
    copiarImagenEstatica(ctx, this);
    this.dibujarCorriente(ctx, t);
    this.dibujarBrilloSol(ctx, t);
    this.dibujarEstela(ctx, t);
  },

  // La corriente: rayitas de luz que van corriendo despacio para la derecha
  // (el Paraná baja hacia ese lado). Las de cerca (abajo) son más largas y
  // van más rápido; las de lejos (arriba, cerca del horizonte) más chiquitas y lentas.
  dibujarCorriente(ctx, t) {
    const desde = this.HORIZONTE + 4;
    for (let y = desde; y < CONFIG.ALTO; y += 1.5) {
      const cerca = (y - desde) / (CONFIG.ALTO - desde);       // 0 = lejos, 1 = cerca
      const velocidad = 0.03 + cerca * 0.18;
      const largo = this.pix(1 + cerca * 6);
      const cuantas = 3 + Math.floor(cerca * 4);
      for (let k = 0; k < cuantas; k++) {
        const semilla = y * 13 + k * 7;
        const x = (azarFijo(semilla) * (CONFIG.ANCHO + 40) + t * velocidad) % (CONFIG.ANCHO + 40) - 20;
        // cada rayita se prende y se apaga despacio
        const luz = Math.sin(t * 0.03 + azarFijo(semilla + 1) * 6.3);
        if (luz < 0) continue;
        ctx.fillStyle = k % 3 === 0 ? `rgba(40,20,45,${0.35 * luz})` : `rgba(255,${(190 - cerca * 50) | 0},150,${0.35 * luz})`;
        ctx.fillRect(this.pix(x), this.pix(y), largo, this.PIXEL);
      }
    }
  },

  // Brillos del sol en el agua, también en pixeles
  dibujarBrilloSol(ctx, t) {
    const desde = this.HORIZONTE + 4;
    ctx.fillStyle = 'rgba(255,235,170,0.8)';
    for (let i = 0; i < 40; i++) {
      const p = azarFijo(500 + i);
      const y = desde + p * (CONFIG.ALTO - desde);
      const abre = mezclar(12, 60, p);
      const x = this.SOL.x + (azarFijo(600 + i) - 0.5) * 2 * abre + ((t * 0.08 * (0.5 + p)) % 6);
      if (Math.sin(t * 0.06 + i * 1.7) < 0.3) continue;
      ctx.fillRect(this.pix(x), this.pix(y), this.pix(1 + p * 4), this.PIXEL);
    }
  },

  // ----------------------------------------------------------
  //  ESTELA: el rastro de agua que deja la tabla de windsurf
  // ----------------------------------------------------------
  //  La reventada de Raquel llama, cada frame mientras navega:
  //      CostaneraAgua.dejarEstela(x, y, t)
  //  con la posición de la tabla. Se guarda una lista de puntos y cada
  //  uno, con el tiempo, se abre para arriba y abajo y se va borrando,
  //  como la espuma que queda atrás de una lancha.
  estela: [],
  VIDA_ESTELA: 140,     // frames que tarda en desaparecer cada pedacito

  dejarEstela(x, y, t) {
    const ultimo = this.estela[this.estela.length - 1];
    if (ultimo && Math.abs(ultimo.x - x) < 1.5) return;   // no hace falta un punto por frame
    this.estela.push({ x, y, nace: t });
  },

  limpiarEstela() { this.estela = []; },

  dibujarEstela(ctx, t) {
    // sacamos los que ya se borraron (filter = quedarse con los que cumplen, como una lista por comprensión)
    this.estela = this.estela.filter((e) => t - e.nace < this.VIDA_ESTELA);
    const P = this.PIXEL;
    for (const e of this.estela) {
      const edad = (t - e.nace) / this.VIDA_ESTELA;          // 0 recién hecho, 1 a punto de borrarse
      const abre = 1 + edad * 10;                             // cuánto se abrió la espuma
      const fuerza = 1 - edad;
      // agua removida (más oscura) en el medio
      ctx.fillStyle = `rgba(40,18,40,${0.35 * fuerza})`;
      ctx.fillRect(this.pix(e.x), this.pix(e.y - abre * 0.4), 2 * P, this.pix(abre * 0.9) + P);
      // espuma blanca: pixeles sueltos que se van desparramando
      ctx.fillStyle = `rgba(255,245,230,${0.9 * fuerza})`;
      for (let k = 0; k < 4; k++) {
        const dy = (azarFijo(e.x * 3 + k) - 0.5) * abre;
        const dx = (azarFijo(e.x * 5 + k) - 0.5) * 2;
        ctx.fillRect(this.pix(e.x + dx), this.pix(e.y + dy), fuerza > 0.5 ? 2 * P : P, P);
      }
      // las dos olitas que se separan (la "V" que queda atrás de la tabla)
      ctx.fillStyle = `rgba(255,215,180,${0.7 * fuerza})`;
      ctx.fillRect(this.pix(e.x), this.pix(e.y - abre), 2 * P, P);
      ctx.fillRect(this.pix(e.x), this.pix(e.y + abre * 0.7), 2 * P, P);
    }
  },

  // Línea del agua por delante (para el que queda flotando del hombro para arriba)
  dibujarFrente(ctx, t) {
    const base = CONFIG.SUELO - 2;
    for (let x = 0; x < CONFIG.ANCHO; x += 1) {
      const y = this.pix(base + Math.sin(x * 0.06 + t * 0.06) * 1.8 + Math.sin(x * 0.17 - t * 0.04));
      ctx.fillStyle = 'rgba(70,40,70,0.45)';
      ctx.fillRect(x, y, 1, CONFIG.ALTO - y);
      ctx.fillStyle = 'rgba(255,210,170,0.55)';
      ctx.fillRect(x, y, 1, this.PIXEL);
    }
  },

  crearImagenEstatica() {
    const { lienzo, ctx } = lienzoEstatico(this.PIXELES_POR_UNIDAD);
    const H = this.HORIZONTE;

    // Cielo más tardecito: violeta arriba, naranja rojizo abajo
    dibujarCieloAtardecer(ctx, H, [
      [0, '#24203f'], [0.4, '#4b3557'], [0.68, '#a8475a'], [0.88, '#e86a32'], [1, '#ffab48'],
    ]);
    dibujarNubes(ctx, 50, 110, 'rgba(40,30,60,0.6)', 24, 70);
    dibujarNubes(ctx, 112, 140, 'rgba(160,50,70,0.45)', 12, 99);
    dibujarSol(ctx, this.SOL.x, this.SOL.y, this.SOL.r);

    // Chaco bien oscuro, casi negro
    dibujarCostaChaco(ctx, H, 3, '#120b16', 5);

    // Todo el resto es río
    dibujarAgua(ctx, H + 3, CONFIG.ALTO, '#c0603a', '#3c2440', 'rgba(255,190,140,0.3)');
    dibujarReflejoSol(ctx, this.SOL.x, H + 3, CONFIG.ALTO, 70);

    // El puente mucho más cerca: los pilones grandes
    dibujarPuente(ctx, {
      cerca: { x: -80, y: 102, s: 1.75 },
      lejos: { x: 560, y: 136, s: 0.62 },
      aguaCerca: 196, aguaLejos: 157,
      pilones: [0.3, 0.86],
      largoCables: 0.8,
      color: '#1a0d16',
      colorCables: 'rgba(26,13,22,0.85)',
    });
    // reflejo del pilón cercano
    dibujarReflejo(ctx, 82, 197, 70, 34, 'rgba(25,10,22,0.5)');

    // El barco, grande y cerca (estamos casi al lado)
    dibujarBarco(ctx, 380, 200, 1.6, '#1c1020', '#ffcf6e');
    dibujarReflejo(ctx, 378, 200, 125, 22, 'rgba(25,10,22,0.5)');
    return lienzo;
  },
};

ESCENARIOS.push(CostaneraCorrientes);
ESCENARIOS.push(CostaneraAgua);
