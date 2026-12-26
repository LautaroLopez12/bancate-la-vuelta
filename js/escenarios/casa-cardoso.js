// ============================================================
//  casa-cardoso.js  -  escenario: enfrente de Casa Cardoso
// ============================================================
//
//  Se pelea en la calle de tierra, con la casa ocre atrás, al sol de la tarde.
//  Cada tanto se abre la puerta negra y sale Alca (de musculosa gris y short
//  blanco) a alentar: festeja, señala a los que pelean y se agarra la cabeza.
//  Después se vuelve a meter y cierra.
//
//  Está armado igual que la Costanera (ver costanera-corrientes.js, de ahí
//  salen azarFijo, lienzoEstatico y copiarImagenEstatica):
//   - crearImagenEstatica(): la casa y la calle, dibujadas UNA sola vez.
//   - dibujarFondo(): cada frame, esa imagen + lo que se mueve (Alca, polvo).
//  Como todo va en el fondo, Alca nunca tapa a los luchadores.

// Las imágenes de Alca: 160x170, con los pies en (80, 164) y 2 píxeles por unidad.
const ALCA_VEREDA = {
  carpeta: 'assets/sprites/casa-cardoso/',
  ancla: { x: 80, y: 164 },
  imagenes: {},          // nombre -> Image (como un diccionario de Python)
};
for (const nombre of ['parado', 'paso_1', 'paso_2', 'festeja_1', 'festeja_2',
  'senala_1', 'senala_2', 'cabeza_1', 'cabeza_2']) {
  const img = new Image();
  img.src = `${ALCA_VEREDA.carpeta}alca_${nombre}.png`;
  ALCA_VEREDA.imagenes[nombre] = img;
}

// Lo que hace Alca cada vez que sale, en orden. Es como una lista de tuplas:
//   dura = frames (60 = 1 segundo), cuadros = dibujos que se van alternando,
//   cada = frames que queda cada dibujo, salta = cuánto brinca (en unidades).
const RUTINA_ALCA = [
  { que: 'abre',   dura: 30 },
  { que: 'sale',   dura: 60,  cuadros: ['paso_1', 'parado', 'paso_2', 'parado'], cada: 8 },
  { que: 'gesto',  dura: 45,  cuadros: ['parado'], cada: 60 },
  { que: 'gesto',  dura: 190, cuadros: ['festeja_1', 'festeja_2'], cada: 14, salta: 3 },
  { que: 'gesto',  dura: 160, cuadros: ['senala_1', 'senala_2'], cada: 12 },
  { que: 'gesto',  dura: 160, cuadros: ['cabeza_1', 'cabeza_2'], cada: 26 },
  { que: 'gesto',  dura: 130, cuadros: ['festeja_1', 'festeja_2'], cada: 14, salta: 3 },
  { que: 'gesto',  dura: 35,  cuadros: ['parado'], cada: 60 },
  { que: 'entra',  dura: 60,  cuadros: ['paso_1', 'parado', 'paso_2', 'parado'], cada: 8 },
  { que: 'cierra', dura: 30 },
];

const CasaCardoso = {
  id: 'casa-cardoso',
  nombre: 'Enfrente de Casa Cardoso - la calle de tierra',
  nombreCorto: 'Casa Cardoso',
  imagenEstatica: null,

  PIXELES_POR_UNIDAD: 2,   // pixeleado, igual que la Costanera
  TECHO: 80,               // borde de arriba de la casa
  VEREDA: 188,             // donde la pared toca la vereda
  CALLE: 208,              // donde termina la vereda y empieza la tierra
  PUERTA: { x: 199, y: 120, ancho: 29, alto: 68 },   // la puerta negra
  PRIMERA_SALIDA: 480,     // Alca sale a los 8 segundos de pelea...
  CADA_CUANTO: 1800,       // ...y después cada 30 segundos

  dibujarFondo(ctx, t) {
    copiarImagenEstatica(ctx, this);
    this.dibujarAlca(ctx, t);
    this.dibujarPolvo(ctx, t);
  },

  dibujarFrente() {},

  // ----------------------------------------------------------
  //  Alca sale por la puerta negra
  // ----------------------------------------------------------
  // Dado el tiempo, busca qué paso de la rutina toca. Devuelve null si está adentro.
  pasoDeAlca(t) {
    if (t < this.PRIMERA_SALIDA) return null;
    let resto = (t - this.PRIMERA_SALIDA) % this.CADA_CUANTO;   // % es el mismo resto de Python
    for (const paso of RUTINA_ALCA) {
      if (resto < paso.dura) return { paso, frame: resto, avance: resto / paso.dura };
      resto -= paso.dura;
    }
    return null;
  },

  dibujarAlca(ctx, t) {
    const ahora = this.pasoDeAlca(t);
    if (!ahora) return;                      // puerta cerrada: ya está en la imagen estática
    const { paso, frame, avance } = ahora;
    let abierta = 1;                         // 0 = cerrada, 1 = abierta del todo
    if (paso.que === 'abre') abierta = avance;
    if (paso.que === 'cierra') abierta = 1 - avance;
    this.dibujarPuertaAbierta(ctx, abierta);
    if (!paso.cuadros) return;

    // "afuera" va de 0 (adentro, a oscuras) a 1 (parado en la vereda)
    let afuera = 1;
    if (paso.que === 'sale') afuera = avance;
    if (paso.que === 'entra') afuera = 1 - avance;

    const nombre = paso.cuadros[Math.floor(frame / paso.cada) % paso.cuadros.length];
    const img = ALCA_VEREDA.imagenes[nombre];
    if (!img.complete || !img.naturalWidth) return;   // todavía no cargó
    const enGrilla = (v) => Math.round(v * 2) / 2;    // que se mueva de a un pixel
    const x = this.PUERTA.x + this.PUERTA.ancho / 2;
    const piso = this.VEREDA - 2 + afuera * 8;
    const salto = paso.salta ? Math.abs(Math.sin(frame / paso.cada * Math.PI)) * paso.salta : 0;

    ctx.save();
    // la sombra en la vereda, para que se lo vea apoyado
    elipse(ctx, x - 5, piso, 15 - salto, 2, 0, `rgba(40,28,30,${0.4 * afuera})`);
    // adentro está oscuro: aparece de a poco
    ctx.globalAlpha = limitar(afuera * 2.5, 0, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, enGrilla(x - ALCA_VEREDA.ancla.x / 2),
      enGrilla(piso - salto - ALCA_VEREDA.ancla.y / 2), img.width / 2, img.height / 2);
    ctx.restore();
  },

  // El hueco oscuro y la hoja de la puerta, que gira para adentro (bisagra a la derecha)
  dibujarPuertaAbierta(ctx, abierta) {
    const { x, y, ancho, alto } = this.PUERTA;
    const hoja = Math.round(ancho * (1 - abierta * 0.8) * 2) / 2;   // al girar se ve más angosta
    const xHoja = x + ancho - hoja;
    ctx.fillStyle = '#120e12';
    ctx.fillRect(x, y, ancho, alto);
    ctx.fillStyle = '#241c1e';                                      // piso de adentro
    ctx.fillRect(x, y + alto - 6, ancho - hoja, 6);
    ctx.fillStyle = '#332a2a';
    ctx.fillRect(xHoja, y, hoja, alto - abierta * 3);
    ctx.fillStyle = '#4c403d';                                      // canto de la hoja
    ctx.fillRect(xHoja, y, 1, alto - abierta * 3);
  },

  // Polvito de la calle que se lleva el viento
  dibujarPolvo(ctx, t) {
    for (let i = 0; i < 22; i++) {
      const y = this.CALLE + 2 + azarFijo(150 + i) * 50;
      const x = (azarFijo(170 + i) * 520 + t * (0.15 + azarFijo(190 + i) * 0.25)) % 520 - 20;
      const luz = Math.sin(t * 0.02 + i * 1.9);
      if (luz < 0) continue;
      ctx.fillStyle = `rgba(245,215,170,${0.4 * luz})`;
      ctx.fillRect(Math.round(x * 2) / 2, Math.round((y + Math.sin(t * 0.03 + i) * 2) * 2) / 2, 1.5, 0.5);
    }
  },

  // ----------------------------------------------------------
  //  Lo que no se mueve
  // ----------------------------------------------------------
  crearImagenEstatica() {
    const { lienzo, ctx } = lienzoEstatico(this.PIXELES_POR_UNIDAD);
    this.dibujarCielo(ctx);
    this.dibujarVecinos(ctx);
    this.dibujarFachada(ctx);
    this.dibujarVereda(ctx);
    this.dibujarCalle(ctx);
    this.dibujarArbolito(ctx, 40, 199);
    this.dibujarPostes(ctx);
    this.dibujarBolsas(ctx);
    return lienzo;
  },

  // Textura de revoque: puntitos claros y oscuros al azar (siempre los mismos)
  salpicar(ctx, x, y, ancho, alto, cantidad, semilla, claro, oscuro) {
    for (let i = 0; i < cantidad; i++) {
      ctx.fillStyle = i % 2 ? claro : oscuro;
      ctx.fillRect(Math.round((x + azarFijo(semilla + i) * ancho) * 2) / 2,
        Math.round((y + azarFijo(semilla + i * 1.37 + 9) * alto) * 2) / 2, i % 5 ? 0.5 : 1.5, 0.5);
    }
  },

  // Rellena una figura a partir de una lista de puntos [[x, y], ...]
  poligono(ctx, puntos, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of puntos) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  },

  dibujarCielo(ctx) {
    dibujarCieloAtardecer(ctx, 190, [[0, '#4f8fd0'], [0.35, '#86b8e4'], [0.7, '#c9dfee'], [1, '#f0e6d2']]);
    dibujarNubes(ctx, 12, 74, 'rgba(255,255,255,0.18)', 30, 33);
  },

  // Lo que asoma a los costados: la torrecita, las palmeras, el techo de tejas y la reja
  dibujarVecinos(ctx) {
    // torrecita gris con techo de chapa
    ctx.fillStyle = '#b3aba6'; ctx.fillRect(48, 68, 30, 20);
    ctx.fillStyle = '#938b88'; ctx.fillRect(70, 68, 8, 20);
    this.poligono(ctx, [[44, 69], [56, 61], [68, 61], [82, 69]], '#3d4346');

    for (const [x, y, alto, r] of [[372, 86, 30, 15], [418, 78, 110, 18], [452, 98, 92, 16]]) this.dibujarPalmera(ctx, x, y, alto, r);
    // casa de tejas al fondo
    this.poligono(ctx, [[408, 140], [440, 122], [480, 130], [480, 152], [408, 152]], '#a8483a');
    ctx.strokeStyle = 'rgba(70,20,20,0.35)'; ctx.lineWidth = 0.5;
    for (let y = 126; y < 150; y += 3) { ctx.beginPath(); ctx.moveTo(408, y + 4); ctx.lineTo(480, y); ctx.stroke(); }
    ctx.fillStyle = '#d3c6b6'; ctx.fillRect(400, 148, 80, 42);
    // enredadera
    for (let i = 0; i < 260; i++) {
      const x = 398 + azarFijo(300 + i) * 34, y = 128 + azarFijo(340 + i * 1.7) * 52;
      elipse(ctx, x, y, 2.4, 1.6, i, ['#2c5a2c', '#3f7a35', '#5f9a42'][i % 3]);
    }
    // cerco de tablas y zócalo de ladrillo
    ctx.fillStyle = '#2a2224'; ctx.fillRect(402, 146, 78, 40);
    for (let y = 148; y < 180; y += 5) {
      ctx.fillStyle = '#b4562f'; ctx.fillRect(402, y, 78, 3);
      ctx.fillStyle = '#d3743f'; ctx.fillRect(402, y, 78, 1);
    }
    ctx.fillStyle = '#26262c';
    for (let x = 404; x < 480; x += 5) ctx.fillRect(x, 141, 1, 45);
    ctx.fillStyle = '#8c4a36'; ctx.fillRect(400, 181, 80, 9);
    ctx.fillStyle = 'rgba(50,20,18,0.4)'; ctx.fillRect(400, 185, 80, 0.5);
  },

  dibujarPalmera(ctx, x, y, alto, r) {
    ctx.strokeStyle = '#8a7258'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 4, y + alto / 2, x - 2, y + alto); ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (1.08 + i * 0.084) + (azarFijo(x + i) - 0.5) * 0.2;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.7 + Math.abs(Math.cos(a)) * r * 0.55;
      ctx.strokeStyle = ['#2f6233', '#4a8240', '#7ba552'][i % 3];
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.8, px, py); ctx.stroke();
      // hojitas que cuelgan de cada rama
      ctx.lineWidth = 0.5;
      for (let k = 0.4; k <= 1; k += 0.12) {
        const hx = mezclar(x, px, k), hy = mezclar(y, py, k) - r * 0.18 * (1 - k);
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * 2, hy + 4); ctx.stroke();
      }
    }
  },

  dibujarFachada(ctx) {
    const V = this.VEREDA, T = this.TECHO;

    // --- Pared gris del vecino ---
    let g = ctx.createLinearGradient(0, T, 0, V);
    g.addColorStop(0, '#aa9d98'); g.addColorStop(1, '#90827f');
    ctx.fillStyle = g; ctx.fillRect(0, T + 6, 94, V - T - 6);
    ctx.fillStyle = '#c4b8b0'; ctx.fillRect(0, T + 6, 94, 1.5);
    this.salpicar(ctx, 0, T + 9, 94, V - T - 10, 380, 500, 'rgba(225,212,204,0.4)', 'rgba(70,58,62,0.3)');

    // --- Pared ocre ---
    g = ctx.createLinearGradient(92, 0, 400, 0);
    g.addColorStop(0, '#d3a452'); g.addColorStop(0.6, '#c79748'); g.addColorStop(1, '#b98a42');
    ctx.fillStyle = g; ctx.fillRect(92, T, 308, V - T);
    this.salpicar(ctx, 92, T + 5, 308, V - T - 6, 1500, 900, 'rgba(240,200,120,0.45)', 'rgba(120,78,35,0.35)');
    // cornisa de arriba y columna de la izquierda
    ctx.fillStyle = '#a9854c'; ctx.fillRect(90, T - 3, 312, 5);
    ctx.fillStyle = '#dcb676'; ctx.fillRect(90, T - 3, 312, 1);
    ctx.fillStyle = 'rgba(70,42,25,0.55)'; ctx.fillRect(92, T + 2, 308, 1.5);
    ctx.fillStyle = '#b98b42'; ctx.fillRect(92, T + 2, 10, V - T - 2);
    ctx.fillStyle = '#e6bd6c'; ctx.fillRect(101, T + 3, 1, V - T - 3);

    // --- Sombras largas del sol de la tarde (cables y un árbol de enfrente) ---
    ctx.save();
    ctx.beginPath(); ctx.rect(0, T + 3, 400, V - T - 3); ctx.clip();
    this.poligono(ctx, [[318, T], [350, T], [330, 128], [322, 190], [286, 190], [300, 128]], 'rgba(80,45,40,0.28)');
    for (let i = 0; i < 34; i++) {
      elipse(ctx, 300 + azarFijo(610 + i) * 60, T + azarFijo(650 + i) * 46, 7, 2.5, -0.5, 'rgba(80,45,40,0.09)');
    }
    ctx.strokeStyle = 'rgba(80,48,45,0.28)'; ctx.lineWidth = 1.5;
    for (const [a, b] of [[116, 86], [130, 95]]) {
      ctx.beginPath(); ctx.moveTo(0, a); ctx.quadraticCurveTo(170, a - 4, 400, b - 14); ctx.stroke();
    }
    this.poligono(ctx, [[14, 190], [48, 132], [80, 128], [94, 146], [94, 190]], 'rgba(60,45,55,0.16)');
    ctx.restore();

    // --- Portones ---
    this.dibujarPorton(ctx, 107, 121, 82, V - 121);
    this.dibujarPorton(ctx, 238, 121, 78, V - 121);

    // --- Marco y puerta negra ---
    const p = this.PUERTA;
    ctx.fillStyle = 'rgba(70,42,25,0.5)'; ctx.fillRect(188, 113, 49, V - 113);     // sombra del marco
    ctx.fillStyle = '#cc9c4b'; ctx.fillRect(190, 112, 47, V - 112);
    ctx.fillStyle = '#ecc678'; ctx.fillRect(190, 112, 47, 1);
    this.salpicar(ctx, 190, 113, 47, V - 114, 170, 1400, 'rgba(240,200,120,0.5)', 'rgba(120,78,35,0.35)');
    ctx.fillStyle = '#8d6430'; ctx.fillRect(p.x - 2, p.y - 2, p.ancho + 4, p.alto + 2);
    ctx.fillStyle = '#f0cb7c'; ctx.fillRect(p.x - 2.5, p.y, 1, p.alto);             // filo iluminado
    ctx.fillStyle = '#1d1719'; ctx.fillRect(p.x, p.y, p.ancho, p.alto);
    ctx.fillStyle = '#3a3030'; ctx.fillRect(p.x + 1.5, p.y + 1.5, p.ancho - 3, p.alto - 1.5);
    for (let y = p.y + 14; y < V - 4; y += 13) {
      ctx.fillStyle = '#231c1e'; ctx.fillRect(p.x + 1.5, y, p.ancho - 3, 0.5);
      ctx.fillStyle = '#544744'; ctx.fillRect(p.x + 1.5, y + 0.5, p.ancho - 3, 0.5);
    }
    ctx.fillStyle = '#b9aea2'; ctx.fillRect(p.x + 3, p.y + 36, 1, 4);                // picaporte
    ctx.fillStyle = '#28242a'; ctx.fillRect(231.5, 146, 3, 6);                       // portero eléctrico
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(232.5, 147, 1, 1);

    // --- Ventanita angosta de la derecha ---
    ctx.fillStyle = 'rgba(70,42,25,0.45)'; ctx.fillRect(343, 118, 24, 58);
    ctx.fillStyle = '#cfa04e'; ctx.fillRect(345, 117, 23, 58);
    ctx.fillStyle = '#ecc678'; ctx.fillRect(345, 117, 23, 1);
    ctx.fillStyle = '#1f1a1f'; ctx.fillRect(352, 123, 8, 46);
    ctx.fillStyle = '#453d42';
    for (let y = 126; y < 168; y += 4) ctx.fillRect(352, y, 8, 0.5);

    // --- Apliques de luz, cada uno con su sombra larga en diagonal ---
    for (const x of [147, 212, 276, 356]) {
      this.poligono(ctx, [[x, 97], [x, 101], [x - 24, 107], [x - 24, 103]], 'rgba(75,45,38,0.5)');
      ctx.fillStyle = '#26222a'; ctx.fillRect(x - 1, 95, 5, 6);
      ctx.fillStyle = '#5a5560'; ctx.fillRect(x + 3, 95, 1, 6);
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x, 101, 3, 0.5);
    }
  },

  // Portón de garaje de chapa marrón oscuro, con paneles horizontales
  dibujarPorton(ctx, x, y, ancho, alto) {
    ctx.fillStyle = '#1d1719'; ctx.fillRect(x - 1.5, y - 1.5, ancho + 3, alto + 1.5);
    const g = ctx.createLinearGradient(x, y, x + ancho, y + alto);
    g.addColorStop(0, '#514544'); g.addColorStop(0.5, '#625452'); g.addColorStop(1, '#4a3f3f');
    ctx.fillStyle = g; ctx.fillRect(x, y, ancho, alto);
    // sombra diagonal
    this.poligono(ctx, [[x, y + alto * 0.75], [x + ancho * 0.55, y + alto * 0.42], [x + ancho * 0.5, y + alto], [x, y + alto]], 'rgba(20,14,20,0.25)');
    const panel = alto / 5;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = 'rgba(255,225,195,0.18)'; ctx.fillRect(x, Math.round(y + i * panel) + 0.5, ancho, 0.5);
      ctx.fillStyle = '#2b2325'; ctx.fillRect(x, Math.round(y + i * panel), ancho, 0.5);
    }
    ctx.fillStyle = 'rgba(15,10,14,0.5)'; ctx.fillRect(x, y, ancho, 2);
  },

  dibujarVereda(ctx) {
    const V = this.VEREDA, C = this.CALLE;
    const g = ctx.createLinearGradient(0, V, 0, C + 4);
    g.addColorStop(0, '#93847c'); g.addColorStop(0.5, '#b39f8c'); g.addColorStop(1, '#cbb192');
    ctx.fillStyle = g; ctx.fillRect(0, V, CONFIG.ANCHO, C - V + 6);
    ctx.fillStyle = 'rgba(40,28,32,0.45)'; ctx.fillRect(0, V, 400, 1.5);       // sombra al pie de la pared
    // baldosas frente a la casa: las líneas se abren hacia adelante (perspectiva)
    ctx.strokeStyle = 'rgba(70,56,56,0.45)'; ctx.lineWidth = 0.5;
    for (let x = 100; x <= 400; x += 4) {
      ctx.beginPath(); ctx.moveTo(x, V + 1); ctx.lineTo(213 + (x - 213) * 1.08, V + 12); ctx.stroke();
    }
    for (const y of [191, 194, 197.5]) { ctx.beginPath(); ctx.moveTo(100, y); ctx.lineTo(404, y); ctx.stroke(); }
    // baldosones del vecino
    for (let x = -4; x < 96; x += 16) { ctx.beginPath(); ctx.moveTo(x, V + 1); ctx.lineTo(x - 5, C); ctx.stroke(); }
    // rejillas
    for (const [x, y] of [[112, 196], [330, 196], [206, 203]]) {
      ctx.fillStyle = '#3a3234'; ctx.fillRect(x, y, 13, 2.5);
      ctx.fillStyle = '#8d8078'; for (let k = 1; k < 13; k += 2) ctx.fillRect(x + k, y + 0.5, 0.5, 1.5);
    }
    this.salpicar(ctx, 0, V + 2, CONFIG.ANCHO, C - V, 420, 1700, 'rgba(235,215,185,0.5)', 'rgba(80,62,55,0.35)');
  },

  dibujarCalle(ctx) {
    const C = this.CALLE, A = CONFIG.ANCHO, H = CONFIG.ALTO;
    const g = ctx.createLinearGradient(0, C, 0, H);
    g.addColorStop(0, '#cda981'); g.addColorStop(0.3, '#b8926f'); g.addColorStop(1, '#8d6c57');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= A; x += 6) ctx.lineTo(x, C + Math.sin(x * 0.05) * 1.2 + azarFijo(x) * 1.2);
    ctx.lineTo(A, H); ctx.fill();

    // manchas de sol y de sombra, y huellas de autos
    for (let i = 0; i < 26; i++) {
      elipse(ctx, azarFijo(1900 + i) * A, C + 6 + azarFijo(1930 + i) * 54, 26 + azarFijo(1960 + i) * 46, 1.5 + azarFijo(1990 + i) * 3.5, 0,
        i % 2 ? 'rgba(255,218,160,0.16)' : 'rgba(75,48,48,0.15)');
    }
    for (const y of [222, 227, 250, 257]) {
      for (let x = 0; x < A; x += 3) {
        ctx.fillStyle = `rgba(85,58,48,${azarFijo(x + y * 3) * 0.22})`;
        ctx.fillRect(x, Math.round((y + Math.sin(x * 0.012 + y) * 2.5) * 2) / 2, 3, 1);
      }
    }
    // tierra suelta y piedritas (más grandes cuanto más cerca)
    this.salpicar(ctx, 0, C + 3, A, H - C - 3, 1700, 2100, 'rgba(240,205,155,0.45)', 'rgba(70,45,40,0.4)');
    for (let i = 0; i < 150; i++) {
      const p = azarFijo(2500 + i), x = azarFijo(2700 + i) * A, y = C + 5 + p * (H - C - 5);
      const r = 0.5 + p * azarFijo(2900 + i) * 2;
      elipse(ctx, x + 0.5, y + 0.6, r * 1.6, r * 0.7, 0, 'rgba(55,36,36,0.5)');
      elipse(ctx, x, y, r * 1.3, r * 0.7, 0, i % 3 ? '#8b7a72' : '#a8958a');
    }
    // matas de pasto en el borde
    for (const [x0, x1] of [[0, 96], [172, 224], [246, 288], [330, 480]]) {
      for (let x = x0; x < x1; x += 0.5) {
        const borde = Math.min(1, (x - x0) / 10 + (x0 === 0 ? 1 : 0), (x1 - x) / 10 + (x1 === A ? 1 : 0));
        const alto = (1 + azarFijo(x * 7) * 3) * borde;
        const y = C + 1 + azarFijo(x * 11) * 3;
        ctx.fillStyle = ['#5c7c34', '#7c9a44', '#46642c', '#9cb258'][Math.floor(azarFijo(x * 3) * 4)];
        ctx.fillRect(x, y - alto, 0.5, alto + 0.5);
      }
    }
  },

  // El arbolito de la vereda, con su cantero de plantas rojas
  dibujarArbolito(ctx, x, y) {
    elipse(ctx, x - 8, y + 2, 26, 2.5, 0, 'rgba(50,35,40,0.35)');
    ctx.strokeStyle = '#8b6f54'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.quadraticCurveTo(x + 3, y - 24, x - 3, y - 46); ctx.stroke();
    ctx.strokeStyle = '#b89873'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(x + 2.5, y); ctx.quadraticCurveTo(x + 3.5, y - 24, x - 2.5, y - 46); ctx.stroke();
    // copa: hojas oscuras abajo y claras arriba
    for (let i = 0; i < 330; i++) {
      const a = azarFijo(3100 + i) * Math.PI * 2, r = Math.sqrt(azarFijo(3500 + i));
      const hx = x - 4 + Math.cos(a) * r * 23, hy = y - 57 + Math.sin(a) * r * 15;
      const luz = (hy - (y - 72)) / 30 + azarFijo(3900 + i) * 0.4;
      elipse(ctx, hx, hy, 2.6, 1, a * 0.4, luz > 0.9 ? '#1f4028' : luz > 0.55 ? '#2f5c33' : '#4d8040');
    }
    for (let i = 0; i < 170; i++) {
      const a = azarFijo(4100 + i) * Math.PI, r = Math.sqrt(azarFijo(4300 + i));
      elipse(ctx, x + 2 + Math.cos(a) * r * 17, y + 3 - Math.sin(a) * r * 9, 1.6, 1, a, ['#6d1f36', '#96304a', '#4a1628', '#bb4a5e'][i % 4]);
    }
  },

  // Bolsones de escombro (lisos, sin marcas)
  dibujarBolsas(ctx) {
    for (const [x, y, w, h] of [[368, 200, 38, 28], [344, 204, 32, 19], [386, 206, 32, 21]]) {
      elipse(ctx, x - 4, y, w * 0.6, 2.5, 0, 'rgba(45,30,34,0.4)');
      const borde = [[x - w * 0.36, y - h * 0.82], [x - w * 0.46, y - h * 0.6], [x - w * 0.5, y - h * 0.3], [x - w * 0.45, y - h * 0.06], [x - w * 0.36, y],
        [x + w * 0.36, y], [x + w * 0.45, y - h * 0.06], [x + w * 0.5, y - h * 0.3], [x + w * 0.46, y - h * 0.6], [x + w * 0.36, y - h * 0.82]];
      this.poligono(ctx, borde, '#d9d2c8');
      ctx.save();
      ctx.beginPath(); for (const [a, b] of borde) ctx.lineTo(a, b); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#3f7f86'; ctx.fillRect(x - w, y - h * 0.38, w * 2, h * 0.38);
      ctx.fillStyle = 'rgba(60,45,60,0.25)'; ctx.fillRect(x - w * 0.5, y - h, w * 0.3, h);   // lado en sombra
      ctx.strokeStyle = 'rgba(70,60,66,0.35)'; ctx.lineWidth = 0.5;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * w * 0.16, y - h * 0.8); ctx.lineTo(x + k * w * 0.22, y); ctx.stroke(); }
      ctx.restore();
      // cascotes que asoman
      for (let i = 0; i < 26; i++) {
        const dx = (azarFijo(x + i) - 0.5) * w * 0.8;
        const dy = azarFijo(x * 2 + i) * h * 0.24 * (1 - Math.abs(dx) / (w * 0.45));
        elipse(ctx, x + dx, y - h * 0.8 - dy, 2.2, 1.5, i, ['#8f8a88', '#b5aca4', '#6c6668'][i % 3]);
      }
    }
  },

  dibujarPostes(ctx) {
    for (const [x, ancho, claro, oscuro, pie] of [[392, 4, '#b3ab98', '#7d7668', 198], [425, 5, '#6d6459', '#453e3a', 206], [464, 3.5, '#8b949c', '#58616a', 207]]) {
      ctx.fillStyle = oscuro; ctx.fillRect(x, 0, ancho, pie);
      ctx.fillStyle = claro; ctx.fillRect(x + ancho - 1.5, 0, 1.5, pie);
      elipse(ctx, x - 6, pie, 11, 1.2, 0, 'rgba(45,30,34,0.35)');
    }
    // cables
    ctx.strokeStyle = '#26222c';
    for (const [y0, medio, y1, grosor] of [[66, 72, 42, 1.2], [48, 52, 40, 0.8], [22, 30, 20, 0.6]]) {
      ctx.lineWidth = grosor;
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.quadraticCurveTo(210, medio + 12, 394, y1);
      ctx.quadraticCurveTo(440, y1 + 8, 480, y1 + 5); ctx.stroke();
    }
  },
};

ESCENARIOS.push(CasaCardoso);
