// ============================================================
//  sprites.js  -  personajes dibujados a mano, cuadro por cuadro
// ============================================================
//
//  Hasta ahora los personajes se dibujaban con código (el "muñeco" de
//  dibujo-humano.js). Este archivo permite reemplazar ese muñeco por
//  IMÁGENES dibujadas a mano (pixel art), como en los juegos de los 90.
//
//  CÓMO SE USA
//  1) Las imágenes van en una carpeta por personaje, por ejemplo:
//        assets/sprites/metralleta-lopez/guardia_1.png
//        assets/sprites/metralleta-lopez/guardia_2.png ...
//     Nombre = <animación>_<número de cuadro>.png  (el primer cuadro es el 1)
//  2) Todas las imágenes de un personaje miden lo mismo (ancho x alto) y los
//     PIES van siempre en el mismo punto (el "ancla"). Mirando a la DERECHA.
//  3) En el archivo del personaje se agrega:
//        sprites: {
//          carpeta: 'assets/sprites/metralleta-lopez/',
//          ancla: { x: 120, y: 236 },     // dónde están los pies dentro de cada imagen
//          pixelesPorUnidad: 2,          // cuántos píxeles de la imagen = 1 unidad del mundo
//          animaciones: { guardia: { cuadros: 4, fps: 8 }, golpe1: { cuadros: 3 }, ... },
//          extras: ['fatality_grito', ...],   // imágenes sueltas para las cinemáticas
//        }
//     En vez de "cuadros" se puede poner "archivos": la lista de imágenes en orden.
//     Sirve para repetir o reusar dibujos, ej: golpe1: { archivos: ['guardia_1', 'golpe1_1'] }
//  4) En una cinemática (fatality) se puede mostrar una imagen suelta con
//        luchador.spriteForzado = 'fatality_grito';
//
//  LO MEJOR: se puede ir de a poco. Si una animación todavía no tiene
//  imágenes (o falta algún archivo), el juego usa el muñeco de código para
//  esa animación y listo. Así se pueden ir dibujando una por una.
//
//  La lista completa de animaciones, con cuántos cuadros lleva cada una,
//  está en ANIMACIONES_SPRITE (abajo). Las guías para dibujar encima están
//  en assets/sprites/<personaje>/_guias/.

// Todas las animaciones que puede tener un personaje humano.
// cuadros = cuántos dibujos lleva; fps = qué tan rápido se pasan (si se repite).
const ANIMACIONES_SPRITE = {
  guardia:        { cuadros: 4, fps: 7, repite: true,  que: 'Quieto en guardia, respirando' },
  caminar:        { cuadros: 6, fps: 10, repite: true, que: 'Caminando (adelante; para atrás se pasa al revés)' },
  agachado:       { cuadros: 1, que: 'Agachado en guardia' },
  salto:          { cuadros: 3, que: 'Salto: subiendo, arriba, bajando' },
  bloqueo:        { cuadros: 1, que: 'Cubriéndose parado' },
  bloqueoBajo:    { cuadros: 1, que: 'Cubriéndose agachado' },
  golpe1:         { cuadros: 3, que: 'Piña 1 del combo (jab)' },
  golpe2:         { cuadros: 3, que: 'Piña 2 del combo (cross)' },
  golpe3:         { cuadros: 4, que: 'Remate del combo (gancho de abajo)' },
  patada:         { cuadros: 3, que: 'Patada baja de taekwondo' },
  golpeAgachado:  { cuadros: 2, que: 'Piña agachado' },
  patadaAgachada: { cuadros: 3, que: 'Barrida' },
  golpeAire:      { cuadros: 2, que: 'Piña en el aire' },
  patadaAire:     { cuadros: 2, que: 'Patada en el aire' },
  especial1:      { cuadros: 4, que: 'Especial 1 (preparación y ataque)' },
  especial2:      { cuadros: 4, que: 'Especial 2' },
  golpeado:       { cuadros: 2, que: 'Recibe un golpe' },
  mareado:        { cuadros: 2, fps: 4, repite: true, que: 'Mareado' },
  volando:        { cuadros: 2, fps: 6, repite: true, que: 'Sale volando' },
  tumbado:        { cuadros: 1, que: 'En el piso' },
  levantarse:     { cuadros: 2, que: 'Se levanta' },
  emote1:         { cuadros: 3, que: 'Emote 1' },
  emote2:         { cuadros: 3, que: 'Emote 2' },
  entrada:        { cuadros: 4, que: 'Entrada al principio de la pelea' },
  victoria:       { cuadros: 3, que: 'Festejo cuando gana' },
};

const Sprites = {
  // imágenes ya pedidas: clave "carpeta+archivo" -> Image (o null si no existe)
  imagenes: new Map(),

  // Pide todas las imágenes de un personaje (se llama una vez al cargar)
  cargar(pj) {
    const sp = pj.sprites;
    if (!sp) return;
    const archivos = [...(sp.extras || [])];
    for (const [nombre, anim] of Object.entries(sp.animaciones)) {
      archivos.push(...this.archivosDe(nombre, anim));
    }
    for (const archivo of archivos) {
      const ruta = `${sp.carpeta}${archivo}.png`;
      if (this.imagenes.has(ruta)) continue;
      const img = new Image();
      img.onerror = () => this.imagenes.set(ruta, null);   // si no existe, queda el muñeco
      img.src = ruta;
      this.imagenes.set(ruta, img);
    }
  },

  // ¿Este personaje tiene cargada esta imagen? (para no dibujar dos veces lo que ya trae el dibujo)
  tiene(pj, archivo) {
    const img = pj.sprites && this.imagenes.get(`${pj.sprites.carpeta}${archivo}.png`);
    return !!(img && img.complete && img.naturalWidth);
  },

  // Lista de imágenes (sin ".png") de una animación, en orden
  archivosDe(nombre, anim) {
    if (anim.archivos) return anim.archivos;
    const lista = [];
    for (let n = 1; n <= anim.cuadros; n++) lista.push(`${nombre}_${n}`);
    return lista;
  },

  // Dibuja una imagen ya cargada con los pies en (l.x, l.y). false si no está.
  // giro = grados para rotarla, alrededor de un punto "alturaGiro" unidades arriba de los pies.
  // silueta = un color: en vez del dibujo pinta su forma de un solo color (el rastro de los dashes).
  dibujarImagen(ctx, l, archivo, giro = 0, alturaGiro = 0, silueta = null) {
    const sp = l.pj.sprites;
    if (l.serio && this.tiene(l.pj, archivo + '_serio')) archivo += '_serio';   // el mismo dibujo, con cara seria
    const ruta = `${sp.carpeta}${archivo}.png`;
    let img = this.imagenes.get(ruta);
    if (!img || !img.complete || !img.naturalWidth) return false;
    if (silueta) img = this.siluetaDe(ruta, img, silueta);
    else l.ultimoDibujo = { archivo, giro, alturaGiro };   // para saber qué silueta dejar atrás
    // escalaSprite: para crecer al transformarse. sp.escalas: algún dibujo que salió más grande
    // que el resto (ej: agachados donde la cabeza queda más grande que parado)
    const escala = (l.escalaSprite || 1) * ((sp.escalas && sp.escalas[archivo]) || 1) / (sp.pixelesPorUnidad || 1);
    ctx.save();
    ctx.imageSmoothingEnabled = false;               // pixel art: sin suavizar
    ctx.translate(l.x, l.y - alturaGiro);
    if (giro) ctx.rotate(giro * GRADOS * l.mira);
    ctx.translate(0, alturaGiro);
    ctx.scale(l.mira * escala, escala);
    // algunas imágenes son más grandes que el resto (ej: Raquel con la vela de windsurf):
    // para esas, sprites.anclas dice dónde están los pies
    const ancla = (sp.anclas && sp.anclas[archivo]) || sp.ancla;
    const pm = l.parteMovil;
    if (pm && pm.archivo === archivo) {
      // Un pedazo del dibujo se mueve solo (ej: la cabeza que dice que no, la coctelera que sube y baja).
      // pm = { x0, y0, x1, y1 (el rectángulo, en píxeles del dibujo), dx, dy (cuánto se corre) }
      const w = pm.x1 - pm.x0, h = pm.y1 - pm.y0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-ancla.x, -ancla.y, img.width, img.height);
      ctx.rect(pm.x0 - ancla.x, pm.y0 - ancla.y, w, h);
      ctx.clip('evenodd');                           // todo menos el rectángulo
      ctx.drawImage(img, -ancla.x, -ancla.y);
      ctx.restore();
      ctx.drawImage(img, pm.x0, pm.y0, w, h, pm.x0 - ancla.x + Math.round(pm.dx || 0), pm.y0 - ancla.y + Math.round(pm.dy || 0), w, h);
    } else {
      ctx.drawImage(img, -ancla.x, -ancla.y);
    }
    // Algo que va pintado encima del dibujo (ej: el short manchado de Ignasape19):
    // sprites.encima(l, archivo) dice qué imagen, del mismo tamaño y con los pies en el mismo lugar.
    const encima = sp.encima && sp.encima(l, archivo);
    if (encima && this.tiene(l.pj, encima)) ctx.drawImage(this.imagenes.get(`${sp.carpeta}${encima}.png`), -ancla.x, -ancla.y);
    ctx.restore();
    return true;
  },

  // Un objeto suelto de la carpeta del personaje (peluche...), centrado en (0, 0) y con este alto.
  dibujarSuelto(ctx, pj, archivo, alto) {
    const img = this.imagenes.get(`${pj.sprites.carpeta}${archivo}.png`);
    if (!img || !img.complete || !img.naturalWidth) return false;
    const ancho = alto * img.naturalWidth / img.naturalHeight;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, -ancho / 2, -alto / 2, ancho, alto);
    return true;
  },

  // La forma de un dibujo pintada de un solo color. Se hace una vez y se guarda.
  siluetas: new Map(),
  siluetaDe(ruta, img, color) {
    const clave = ruta + color;
    if (!this.siluetas.has(clave)) {
      const lienzo = document.createElement('canvas');
      lienzo.width = img.naturalWidth; lienzo.height = img.naturalHeight;
      const c = lienzo.getContext('2d');
      c.drawImage(img, 0, 0);
      c.globalCompositeOperation = 'source-in';   // pinta solo donde ya había dibujo
      c.fillStyle = color;
      c.fillRect(0, 0, lienzo.width, lienzo.height);
      this.siluetas.set(clave, lienzo);
    }
    return this.siluetas.get(clave);
  },

  // ¿Qué animación y qué cuadro le toca a este luchador ahora?  -> { nombre, cuadro } o null
  queMostrar(l) {
    const f = l.frameEstado;
    const progreso = (total) => limitar(f / Math.max(1, total), 0, 0.999);   // 0 a 1
    switch (l.estado) {
      case 'quieto': return { nombre: 'guardia', tiempo: f };
      case 'caminar': return { nombre: 'caminar', tiempo: f, alReves: l.direccionCaminar < 0 };
      case 'agachado': return { nombre: 'agachado', progreso: 0 };
      case 'salto': return { nombre: 'salto', progreso: limitar(0.5 + l.vy / 16, 0, 0.999) };
      case 'bloqueo': return { nombre: l.agachado ? 'bloqueoBajo' : 'bloqueo', progreso: 0 };
      case 'golpeado': case 'agarrado': case 'tambaleo': return { nombre: 'golpeado', progreso: progreso(14) };
      case 'aturdido': case 'mareado': return { nombre: 'mareado', tiempo: f };
      case 'volando': return { nombre: 'volando', tiempo: f };
      case 'caido': case 'ko': return { nombre: 'tumbado', progreso: 0 };
      case 'levantarse': return { nombre: 'levantarse', progreso: progreso(14) };
      case 'ataque': {
        // preparación -> primer cuadro(s), "pega" -> cuadro del medio, vuelta -> últimos
        // La preparación (startup) ocupa siempre el primer cuarto de los cuadros,
        // así el cuadro que "pega" aparece justo cuando el golpe empieza a pegar.
        const at = l.ataque;
        const p = f < at.startup ? (f / at.startup) * 0.25
                                 : 0.25 + 0.75 * (f - at.startup) / Math.max(1, at.active + at.recovery);
        return { nombre: at.nombre, progreso: limitar(p, 0, 0.999) };
      }
      case 'especial': {
        const def = l.especial.def;
        const total = def.duracion || ((def.preparacion || 0) + (def.activo || 0) + (def.carrera || 0) + (def.recuperacion || 0)) || 60;
        return { nombre: 'especial' + (l.especial.indice + 1), progreso: progreso(total) };
      }
      case 'dash': return { nombre: l.dash.tipo === 'adelante' ? 'dashAdelante' : 'dashAtras', progreso: 0 };
      case 'emote': return { nombre: 'emote' + (l.emoteIndice + 1), progreso: progreso(l.duracionEstado) };
      case 'entrada': return { nombre: 'entrada', progreso: progreso(l.pj.entrada ? l.pj.entrada.duracion : 100) };
      case 'victoria': return { nombre: 'victoria', progreso: progreso(l.pj.victoria ? l.pj.victoria.duracion : 100) };
      // cinemática (reventada) sin dibujo elegido todavía: en guardia, así nunca aparece el muñeco viejo
      case 'cinematica': return { nombre: 'guardia', tiempo: f };
      default: return null;
    }
  },

  // Dibuja el sprite que corresponde. Devuelve false si no hay imagen (y entonces se usa el muñeco).
  dibujar(ctx, l) {
    const sp = l.pj.sprites;
    if (!sp) return false;
    if (l.spriteForzado) return this.dibujarImagen(ctx, l, l.spriteForzado, l.giroSprite || 0);   // cinemáticas
    // El personaje puede elegir el dibujo él mismo para casos especiales (ej: Alca en sus especiales).
    // elegir(l) devuelve el nombre del archivo, o { archivo, giro, alturaGiro }, o null para seguir con lo normal.
    const elegido = sp.elegir ? sp.elegir(l) : null;
    if (elegido) {
      if (typeof elegido === 'string') return this.dibujarImagen(ctx, l, elegido);
      return this.dibujarImagen(ctx, l, elegido.archivo, elegido.giro || 0, elegido.alturaGiro || 0);
    }
    if (l.poseForzada) {
      // Cinemática: si la pose dice qué dibujo usar (sprite: 'volando', etc.), lo usamos
      const nombre = l.poseForzada.sprite;
      const anim = nombre && sp.animaciones[nombre];
      if (!anim) return false;                       // si no, sigue el muñeco
      const archivos = this.archivosDe(nombre, anim);
      const archivo = archivos[Math.floor(l.frameEstado / 10) % archivos.length];
      // volando gira con la pose; giroExtra = cuánto ya viene girado el dibujo (Metralleta: 50)
      if (nombre === 'volando' && l.poseForzada.rot) return this.dibujarImagen(ctx, l, archivo, l.poseForzada.rot + (anim.giroExtra ?? 50), 40);
      if (nombre === 'mareado') return this.dibujarImagen(ctx, l, archivo, Math.sin(l.frameEstado * 0.1) * 6);
      return this.dibujarImagen(ctx, l, archivo);
    }
    const que = this.queMostrar(l);
    if (!que) return false;
    // si el personaje no tiene dibujo para esto (ej: el final de la entrada), queda en guardia
    // en vez de aparecer el muñeco
    const nombreAnim = sp.animaciones[que.nombre] ? que.nombre : 'guardia';
    const anim = sp.animaciones[nombreAnim];
    if (!anim) return false;
    if (nombreAnim !== que.nombre) { que.nombre = nombreAnim; que.tiempo = l.frameEstado; }
    const archivos = this.archivosDe(que.nombre, anim);
    const general = ANIMACIONES_SPRITE[que.nombre] || {};
    const repite = anim.repite !== undefined ? anim.repite : general.repite;
    const fps = anim.fps || general.fps || 8;
    let cuadro;
    if (que.tiempo !== undefined && repite) cuadro = Math.floor(que.tiempo * fps / 60) % archivos.length;
    else cuadro = Math.min(archivos.length - 1, Math.floor((que.progreso || 0) * archivos.length));
    if (que.alReves) cuadro = archivos.length - 1 - cuadro;
    // mareado: se bambolea de un lado al otro (gira un poquito desde los pies).
    // Cualquier animación puede pedir lo mismo con "balanceo: grados" (y "velocidad").
    let giro = que.nombre === 'mareado' ? Math.sin(l.frameEstado * 0.1) * 6 : 0;
    if (anim.balanceo) giro = Math.sin(l.frameEstado * (anim.velocidad || 0.3)) * anim.balanceo;
    if (anim.giro) giro = anim.giro;                 // dibujo girado fijo (ej: volando con el dibujo de golpeado)
    const alturaGiro = anim.giro ? 40 : 0;
    return this.dibujarImagen(ctx, l, archivos[cuadro], giro, alturaGiro);
  },
};
