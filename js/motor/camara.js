// ============================================================
//  camara.js  -  la cámara que sigue a los luchadores
// ============================================================
//
//  El "mundo" es el escenario entero del Taragüí Rock (480 x 270).
//  La cámara muestra solo un pedazo, agrandado (ZOOM), así los
//  luchadores se ven más cerca. Ese pedazo sigue el punto medio
//  entre los dos luchadores y frena cuando llega a un borde del escenario.
//
//  Con dibujo:  un punto del mundo (wx, wy) aparece en la pantalla en
//     ((wx - Camara.x) * ZOOM,  (wy - Camara.y) * ZOOM)
//  O sea: primero le restamos dónde está la cámara y después agrandamos.

const Camara = {
  ZOOM: 1.3,       // zoom normal: 1 = se ve el escenario entero; 1.3 = 30% más cerca
  zoom: 1.3,       // zoom de ahora (en la reventada se aleja para que entren todos)
  MARGEN: 16,      // los luchadores no pueden pegarse al borde de la cámara
  SUAVE: 0.12,     // qué tan rápido alcanza al objetivo (1 = de golpe)
  x: 0,            // borde izquierdo de lo que se ve (en coordenadas del mundo)
  y: 0,            // borde de arriba de lo que se ve

  // Tamaño de lo que se ve, en coordenadas del mundo
  ancho() { return CONFIG.ANCHO / this.zoom; },
  alto() { return CONFIG.ALTO / this.zoom; },

  // Dónde tendría que estar la cámara para que el punto medio quede en el centro.
  // limitar() la frena en los bordes del escenario.
  objetivo(l1, l2) {
    // si uno salió volando fuera del escenario, desapareció o se está escapando, seguimos al otro
    const visible = (l) => !l.oculto && !l.libreDeCamara && l.x > -20 && l.x < CONFIG.ANCHO + 20;
    let medio;
    if (visible(l1) && visible(l2)) medio = (l1.x + l2.x) / 2;
    else medio = visible(l1) ? l1.x : (visible(l2) ? l2.x : this.x + this.ancho() / 2);
    return limitar(medio - this.ancho() / 2, 0, CONFIG.ANCHO - this.ancho());
  },

  // Se llama cada frame. "deGolpe" = sin suavizado (al empezar un round)
  seguir(l1, l2, deGolpe = false) {
    this.acercarZoom(this.ZOOM, deGolpe);
    const destino = this.objetivo(l1, l2);
    this.x = deGolpe ? destino : this.x + (destino - this.x) * this.SUAVE;
    this.y = CONFIG.ALTO - this.alto();   // el piso siempre abajo: se corta un poco del cielo
  },

  // Va cambiando el zoom de a poco hasta llegar a "destino"
  acercarZoom(destino, deGolpe = false) {
    this.zoom = deGolpe ? destino : this.zoom + (destino - this.zoom) * 0.08;
    if (Math.abs(this.zoom - destino) < 0.002) this.zoom = destino;
  },

  // Reventada: que entren TODOS los que participan (el ganador, el rival aunque esté en
  // el aire, y los que vienen a ayudar). Si no entran, la cámara se aleja (hasta mostrar
  // el escenario entero). cosas = lista de { x, y } (los pies) de cada uno.
  encuadrar(cosas) {
    const ALTO_CUERPO = 105, MARGEN = 40;          // lo que mide un luchador (más o menos) y un aire alrededor
    const dentro = (x) => limitar(x, 0, CONFIG.ANCHO);   // el que todavía no entró cuenta desde el borde
    const xs = cosas.map((c) => dentro(c.x));
    const izq = Math.min(...xs) - MARGEN, der = Math.max(...xs) + MARGEN;
    const arriba = Math.min(...cosas.map((c) => c.y - ALTO_CUERPO)) - 20;
    // el zoom más grande con el que entra todo a lo ancho y a lo alto (el piso queda siempre abajo)
    const zoomAncho = CONFIG.ANCHO / (der - izq);
    const zoomAlto = CONFIG.ALTO / Math.max(1, CONFIG.ALTO - arriba);
    // (nunca menos de 1.05: con el temblor de los golpes se vería el borde negro del escenario)
    this.acercarZoom(limitar(Math.min(zoomAncho, zoomAlto), 1.05, this.ZOOM));
    const destino = limitar((izq + der) / 2 - this.ancho() / 2, 0, CONFIG.ANCHO - this.ancho());
    this.x += (destino - this.x) * this.SUAVE;
    this.x = limitar(this.x, 0, CONFIG.ANCHO - this.ancho());
    this.y = CONFIG.ALTO - this.alto();
  },

  // Los luchadores no se pueden separar más de lo que entra en la cámara.
  // Si se pasan, frenamos al que se está yendo (como si chocara contra una pared).
  limitarLuchadores(l1, l2) {
    // uno escondido o volviendo de esconderse (Alca y Las Enamoradas): no los juntamos a la fuerza
    if (l1.oculto || l2.oculto || l1.libreDeCamara || l2.libreDeCamara) return;
    const maximo = this.ancho() - this.MARGEN * 2;
    const dx = l2.x - l1.x;
    const exceso = Math.abs(dx) - maximo;
    if (exceso <= 0) return;
    const s = Math.sign(dx);                          // 1 si l2 está a la derecha de l1
    const seVa1 = l1.vx * -s > 0, seVa2 = l2.vx * s > 0;   // ¿se está alejando cada uno?
    if (seVa1 && !seVa2) l1.x += s * exceso;
    else if (seVa2 && !seVa1) l2.x -= s * exceso;
    else { l1.x += s * exceso / 2; l2.x -= s * exceso / 2; }
  },

  // Pasa de coordenadas del mundo a la pantalla de 960x540 (para los textos)
  aPantalla(wx, wy) {
    const E = CONFIG.ESCALA;
    return { x: (wx - this.x) * this.zoom * E, y: (wy - this.y) * this.zoom * E };
  },
};
