// ============================================================
//  patio-cardoso.js  -  escenario: el patio de la casa de los Cardoso
// ============================================================
//
//  Se pelea en el pasto, con la pileta atrás. Virgil, el gato de la casa,
//  aparece cada tanto por la pared del fondo, baja por la caja de madera,
//  pasea, se lame, se duerme... se asusta y se escapa por donde vino.
//
//  A diferencia de los otros escenarios, acá el fondo es una IMAGEN
//  (assets/escenarios/patio-cardoso/patio.png, la arma herramientas/preparar-patio.py).
//  Lo que se mueve (el agua y Virgil) se dibuja encima con código, siempre
//  en dibujarFondo(): por eso el gato queda DETRÁS de los luchadores.
//
//  LAS MEDIDAS: el patio está pensado en METROS, para que la pileta y las paredes
//  queden del tamaño correcto al lado de los luchadores (1,78 m = 84 unidades).
//     x = metros a la derecha del centro,  y = altura,  z = qué tan lejos está
//     (z = 0 es la línea donde pelean; la pared del fondo está en z = 7,5)
//  puntoPatio() pasa de metros a la pantalla: cuanto más lejos, más chico y más arriba.

function puntoPatio(x, y, z) {
  const s = 47 * 9 / (9 + z);             // cuántas unidades mide 1 metro a esa distancia
  return { x: 240 + x * s, y: CONFIG.SUELO - 3 * 47 + (3 - y) * s, s };   // cámara a 3 m de alto
}

const CARPETA_PATIO = 'assets/escenarios/patio-cardoso/';

// Pide una imagen de la carpeta del escenario
function imagenPatio(archivo) {
  const img = new Image();
  img.src = CARPETA_PATIO + archivo + '.png';
  return img;
}

// ------------------------------------------------------------
//  Virgil, el gato
// ------------------------------------------------------------
//  Su paseo es una lista de pasos, como un guion. Cada paso dice:
//     pose  -> qué dibujos usa (ver POSES)
//     dura  -> cuántos frames (60 = 1 segundo)
//     a     -> [x, y, z] en metros: a dónde llega. Si no está, se queda quieto.
//     mira  -> 1 derecha, -1 izquierda (si no está, sigue como venía)
//     salto -> cuántos metros sube en el medio del salto
//     giro  -> grados que se inclina el dibujo (en los saltos)
//     detrasDelMuro -> todavía está del otro lado: se ve solo lo que asoma

const Virgil = {
  PIXELES_POR_METRO: 80,   // a qué tamaño están hechos los dibujos (más grande = gato más chico)
  MURO: 2.84,         // alto de la pared del fondo (en metros)

  // pose: { dibujos en orden, cada cuántos frames cambia }
  POSES: {
    camina: { dibujos: ['camina_1', 'camina_2', 'camina_3', 'camina_4'], cada: 9 },
    corre: { dibujos: ['corre_1', 'corre_2'], cada: 6 },
    salta: { dibujos: ['corre_1'], cada: 1 },
    parado: { dibujos: ['parado'], cada: 1 },
    sentado: { dibujos: ['sentado'], cada: 1 },
    lamePata: { dibujos: ['lame_pata', 'sentado'], cada: 16 },
    lamePecho: { dibujos: ['lame_pecho', 'sentado'], cada: 18 },
    acostado: { dibujos: ['acostado'], cada: 1 },
    dormido: { dibujos: ['dormido'], cada: 1 },
    asustado: { dibujos: ['asustado'], cada: 1 },
  },

  INICIO: [-1.2, 2.2, 7.5],
  GUION: [
    { pose: 'parado', dura: 300, oculto: true, mira: -1 },
    // aparece por arriba de la pared y mira qué pasa
    { pose: 'parado', dura: 40, a: [-1.2, 2.84, 7.5], detrasDelMuro: true },
    { pose: 'sentado', dura: 110 },
    { pose: 'camina', dura: 200, a: [-4.0, 2.84, 7.5] },
    // de la pared a la caja, y de la caja al piso
    { pose: 'salta', dura: 20, a: [-4.45, 2.1, 6.7], salto: 0.2, giro: 25 },
    { pose: 'parado', dura: 60, mira: 1 },
    { pose: 'salta', dura: 26, a: [-3.85, 0, 5.6], salto: 0.25, giro: 40 },
    { pose: 'parado', dura: 30 },
    // rodea la pileta y pasea por delante
    { pose: 'camina', dura: 200, a: [-3.75, 0, 1.6] },
    { pose: 'camina', dura: 260, a: [-0.9, 0, 1.6], mira: 1 },
    { pose: 'sentado', dura: 60 },
    { pose: 'lamePata', dura: 224 },
    { pose: 'lamePecho', dura: 180 },
    { pose: 'camina', dura: 230, a: [1.7, 0, 1.6] },
    { pose: 'acostado', dura: 200 },
    { pose: 'dormido', dura: 600 },
    // se despierta de golpe, tiembla del susto y raja por donde vino
    { pose: 'asustado', dura: 55, salto: 0.35 },
    { pose: 'corre', dura: 100, a: [-3.75, 0, 1.6], mira: -1 },
    { pose: 'corre', dura: 55, a: [-3.85, 0, 5.6], mira: 1 },
    { pose: 'salta', dura: 26, a: [-4.45, 2.1, 6.7], salto: 0.3, giro: -55, mira: -1 },
    { pose: 'parado', dura: 14, mira: 1 },
    { pose: 'salta', dura: 20, a: [-4.0, 2.84, 7.5], salto: 0.3, giro: -45 },
    { pose: 'corre', dura: 70, a: [-1.2, 2.84, 7.5] },
    { pose: 'salta', dura: 18, a: [-0.8, 1.9, 7.5], giro: 40, detrasDelMuro: true },
    { pose: 'parado', dura: 420, oculto: true },
  ],

  dibujos: {},
  cargar() {
    for (const pose of Object.values(this.POSES)) {
      for (const d of pose.dibujos) if (!this.dibujos[d]) this.dibujos[d] = imagenPatio('virgil_' + d);
    }
  },

  // En qué parte del guion está en el frame t. El guion se repite siempre:
  // % es el "resto", igual que en Python.
  dondeEsta(t) {
    let f = t % this.GUION.reduce((suma, paso) => suma + paso.dura, 0);
    let desde = this.INICIO, mira = -1;
    for (const paso of this.GUION) {
      mira = paso.mira || mira;
      const hasta = paso.a || desde;
      if (f < paso.dura) {
        const p = f / paso.dura;                       // de 0 a 1: cuánto va de este paso
        const pos = desde.map((v, i) => mezclar(v, hasta[i], p));
        return { paso, f, mira, x: pos[0], y: pos[1], z: pos[2] };
      }
      f -= paso.dura;
      desde = hasta;
    }
  },

  dibujar(ctx, t) {
    const v = this.dondeEsta(t);
    const { paso, f } = v;
    if (paso.oculto) return;
    const pose = this.POSES[paso.pose];
    const img = this.dibujos[pose.dibujos[Math.floor(f / pose.cada) % pose.dibujos.length]];
    if (!img.complete || !img.naturalWidth) return;

    const piso = puntoPatio(v.x, v.y, v.z);
    let alto = 0, temblor = 0;                         // cuánto está en el aire (en metros)
    if (paso.salto && paso.pose === 'asustado') {
      // el susto: un saltito corto y después tiembla
      alto = f < 18 ? Math.sin(f / 18 * Math.PI) * paso.salto : 0;
      temblor = f >= 18 && f % 4 < 2 ? 0.5 : 0;
    } else if (paso.salto) {
      alto = Math.sin(f / paso.dura * Math.PI) * paso.salto;
    }

    ctx.save();
    if (paso.detrasDelMuro) {                          // recortamos lo que tapa la pared
      const borde = puntoPatio(0, this.MURO, 7.5).y;
      ctx.beginPath(); ctx.rect(0, 0, CONFIG.ANCHO, borde); ctx.clip();
    } else if (paso.pose !== 'salta') {
      elipse(ctx, piso.x, piso.y, 0.3 * piso.s, 0.05 * piso.s, 0, 'rgba(20,15,25,0.35)');
    }
    const escala = piso.s / this.PIXELES_POR_METRO;
    ctx.translate(piso.x + temblor, piso.y - alto * piso.s);
    ctx.scale(v.mira * escala, escala);
    if (paso.giro) {                                   // gira alrededor del medio del cuerpo
      ctx.translate(0, -img.height / 2);
      ctx.rotate(paso.giro * GRADOS);
      ctx.translate(0, img.height / 2);
    }
    // respira cuando duerme: se estira apenitas para arriba
    if (paso.pose === 'dormido') ctx.scale(1, 1 + Math.sin(f * 0.05) * 0.03);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, -img.width / 2, -img.height);
    ctx.restore();

    if (paso.pose === 'dormido') this.dibujarZetas(ctx, piso, f);
    if (paso.pose === 'asustado') textoGato(ctx, '!', piso.x + 13, piso.y - 24 - alto * piso.s, 12, 1, '#ffe066');
  },

  // Las "z" que suben mientras duerme
  dibujarZetas(ctx, piso, f) {
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 40) % 120) / 120;
      textoGato(ctx, 'z', piso.x + 9 + p * 8 + Math.sin(p * 7) * 1.5, piso.y - 11 - p * 18, 5 + p * 4, 1 - p, '#fff');
    }
  },
};

// Letrita con borde oscuro (los "z" y el "!")
function textoGato(ctx, texto, x, y, tam, alfa, color) {
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.font = `bold ${tam}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#1a1420';
  ctx.strokeText(texto, x, y);
  ctx.fillStyle = color;
  ctx.fillText(texto, x, y);
  ctx.restore();
}

// ------------------------------------------------------------
//  El escenario
// ------------------------------------------------------------

const PatioCardoso = {
  id: 'patio-cardoso',
  nombre: 'Patio Cardoso - al lado de la pileta',
  nombreCorto: 'Patio Cardoso',
  imagenEstatica: null,
  PIXELES_POR_UNIDAD: 2,   // pixeleado, como la Costanera
  imagen: imagenPatio('patio'),
  // Las 4 esquinas del agua, en coordenadas del mundo
  AGUA: [[158, 182], [322, 182], [347, 207], [132, 207]],

  dibujarFondo(ctx, t) {
    copiarImagenEstatica(ctx, this);
    this.dibujarAgua(ctx, t);
    Virgil.dibujar(ctx, t);
  },

  dibujarFrente() {},

  crearImagenEstatica() {
    const { lienzo, ctx } = lienzoEstatico(this.PIXELES_POR_UNIDAD);
    const copiar = () => ctx.drawImage(this.imagen, 0, 0, CONFIG.ANCHO, CONFIG.ALTO);
    // si la imagen todavía no terminó de cargar, se copia apenas esté
    if (this.imagen.complete) copiar(); else this.imagen.addEventListener('load', copiar);
    return lienzo;
  },

  // El agua se mueve: volvemos a copiar la pileta en franjas finitas, cada una corrida
  // un poquito para el costado. Encima, unos brillos que prenden y apagan.
  dibujarAgua(ctx, t) {
    const [a, b, c, d] = this.AGUA;
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of this.AGUA) ctx.lineTo(x, y);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    const img = imagenEstaticaDe(this);
    for (let y = a[1]; y < c[1]; y++) {
      const cerca = (y - a[1]) / (c[1] - a[1]);        // 0 = borde del fondo, 1 = borde de adelante
      const corre = Math.round(Math.sin(y * 0.9 + t * 0.045) * (1 + cerca * 2)) / 2;   // de a medio píxel del mundo
      ctx.drawImage(img, d[0] * 2, y * 2, (c[0] - d[0]) * 2, 2, d[0] + corre, y, c[0] - d[0], 1);
    }
    ctx.fillStyle = 'rgba(225,250,255,0.7)';
    for (let i = 0; i < 22; i++) {
      const prende = Math.sin(t * 0.04 + i * 2.1);
      if (prende < 0.3) continue;
      const p = azarFijo(40 + i);
      const x = mezclar(mezclar(a[0], d[0], p), mezclar(b[0], c[0], p), azarFijo(80 + i));
      ctx.fillRect(Math.round(x * 2) / 2, Math.round(mezclar(a[1] + 2, c[1] - 1, p)), (2 + p * 5) * prende, 0.5);
    }
    ctx.restore();
  },
};

Virgil.cargar();
ESCENARIOS.push(PatioCardoso);
