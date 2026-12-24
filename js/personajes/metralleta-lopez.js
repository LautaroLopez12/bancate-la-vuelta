// ============================================================
//  METRALLETA LÓPEZ  -  el dueño del juego
// ============================================================
//
//  Cada personaje es UN archivo con sus datos. El motor es el mismo para todos.
//  Para sumar un amigo nuevo: copiá este archivo, cambiale los datos,
//  y agregalo en index.html.
//
//  Partes de este archivo:
//    1) Datos generales y stats
//    2) Apariencia (colores, pelo, ropa)
//    3) Golpes normales (con sus frames)
//    4) Especiales
//    5) Emotes, entrada, victoria y fatality
//    6) Poses propias (cómo se ve en cada animación)
//
//  Recordatorio de los frames de un golpe:
//    startup  = preparación (todavía no pega)
//    active   = los frames en que SÍ pega
//    recovery = lo que tarda en volver a la guardia (quedás "vendido")
//  hitbox = rectángulo que pega, medido desde los pies, mirando a la derecha.
//           (y negativo = para arriba)

const MetralletaLopez = {
  // ---------- 1) Datos ----------
  id: 'metralleta',
  nombre: 'Metralleta López',
  apodo: 'El dueño del juego',
  descripcion: 'Deportista, inteligente y estratégico. Boxeo de base y patadas bajas de taekwondo.',
  tipo: 'humano',
  stats: { vida: 4, fuerza: 4, velocidad: 3 },   // escala 1 a 5
  salto: 8.2,
  cuerpo: { ancho: 24, alto: 84, altoAgachado: 56 },   // tamaño de su hurtbox

  // ---------- 2) Apariencia ----------
  apariencia: {
    pixelArt: true,               // se dibuja en pixel art (ver "MODO PIXEL ART" en motor/dibujo.js)
    tamPixel: 1,                  // pixelitos más chicos = más detalle
    detallado: true,              // sombras en más capas, músculos y pliegues marcados
    cejasGruesas: true,
    escala: 1.17,
    piel: '#c68a5e',
    pelo: '#1c1511',
    peloEstilo: 'rulos',          // rulos cortos
    barba: 'rgba(40,24,18,0.22)', // sombrita de barba
    remera: '#26262c',            // remera negra
    mangas: '#26262c',
    mangaLarga: false,
    pantalon: '#4a4b52',          // jean gris oscuro, como el dibujo oficial
    zapatillas: '#ecebe6',        // zapatillas blancas
    suela: '#b9b9b9',
    detalleZapatillas: '#cfcfcf',
    coloresExtra: ['#9a6644', '#7a4c32'],   // tonos de piel con barba (para el pixel art)
    musculos: true,               // se le marcan los pectorales
    // Robusto y deportista: hombros anchos, brazos gruesos, sin panza
    complexion: { hombros: 8.8, pecho: 8.4, cintura: 6.6, cadera: 6.8, brazo: 3.3, antebrazo: 2.8, muslo: 4.9, canilla: 3.5, musculo: 0.9 },
    // Estampa chiquita en la remera (como la de la foto). Se dibuja con el torso
    // "derecho": los hombros están en (hombro.x, hombro.y) y adelante es +x.
    dibujarPecho(ctx, hombro) {
      pintar(ctx, (c) => c.rect(hombro.x + 1.5, hombro.y + 5, 5, 6), '#d8402f', {
        brillo: 0, sombra: 0.6,
        detalle(ctx) {
          ctx.fillStyle = '#f2c94c';
          ctx.fillRect(hombro.x + 2.5, hombro.y + 6.2, 3, 2);
          ctx.fillRect(hombro.x + 3.2, hombro.y + 8.6, 1.6, 1.2);
        },
      });
    },
  },
  // Colores si los dos eligen a Metralleta (el J2 usa estos)
  aparienciaAlternativa: {
    remera: '#e6e6e6', mangas: '#e6e6e6', pantalon: '#2b2b33', zapatillas: '#2b2b33', suela: '#e6e6e6', detalleZapatillas: '#2b6fd6',
    dibujarPecho(ctx, hombro) { pintar(ctx, (c) => c.rect(hombro.x + 1.5, hombro.y + 5, 5, 6), '#2b6fd6', { brillo: 0 }); },
  },

  // ---------- 2b) Dibujos a mano (pixel art cuadro por cuadro) ----------
  // Las imágenes van en esta carpeta con nombres tipo guardia_1.png, golpe1_2.png...
  // Cada imagen: 320 x 240 píxeles, mirando a la derecha, con los pies en el ancla.
  // Mientras falte una animación, se usa el muñeco de código. Guías para dibujar
  // encima: assets/sprites/metralleta-lopez/_guias/
  sprites: {
    carpeta: 'assets/sprites/metralleta-lopez/',
    ancla: { x: 160, y: 232 },
    pixelesPorUnidad: 2,
    // Cada animación que ya esté dibujada se anota acá, con cuántos cuadros tiene.
    // Ejemplo:  guardia: { cuadros: 4 },  golpe1: { cuadros: 3 },
    // (la lista de todas las posibles está en ANIMACIONES_SPRITE, en motor/sprites.js)
    // Dibujos hechos con IA a partir de las fotos de Lautaro (ver _originales-ia/).
    // Las animaciones que no están acá usan el muñeco de código hasta que tengan dibujo.
    // Cada animación: "cuadros" (archivos <nombre>_1.png, _2.png...) o "archivos" (lista en orden).
    // En los golpes, el primer cuarto es la preparación -> se muestra la guardia.
    animaciones: {
      guardia:        { cuadros: 2, fps: 2 },                       // respira: baja 1 píxel y vuelve
      caminar:        { archivos: ['caminar_1', 'guardia_1'], fps: 5 },
      agachado:       { cuadros: 1 },
      salto:          { cuadros: 1 },
      bloqueo:        { cuadros: 1 },
      bloqueoBajo:    { archivos: ['agachado_1'] },
      golpe1:         { archivos: ['guardia_1', 'golpe1_1', 'golpe1_1', 'golpe1_1'] },
      golpe2:         { archivos: ['guardia_1', 'golpe2_1', 'golpe2_1', 'golpe2_1'] },
      golpe3:         { archivos: ['guardia_1', 'golpe3_1', 'golpe3_1', 'golpe3_1'] },
      patada:         { archivos: ['guardia_1', 'patada_1', 'patada_1', 'patada_1'] },
      culazo:         { archivos: ['culazo_giro_1', 'culazo_1', 'culazo_1', 'culazo_giro_1'] },   // gira, pega y vuelve girando
      golpeAgachado:  { archivos: ['agachado_1', 'golpeAgachado_1', 'golpeAgachado_1', 'golpeAgachado_1'] },
      golpeAire:      { archivos: ['golpe1_1'] },
      patadaAire:     { archivos: ['patada_1'] },
      patadaAgachada: { archivos: ['agachado_1', 'patadaAgachada_1', 'patadaAgachada_1', 'patadaAgachada_1'] },  // barrida
      especial1:      { archivos: ['especial1_1'] },                // el estornudo cargado: ver elegir()
      // agarra, tira con un brazo (la otra botella ya en la otra mano), tira con el otro, y otra vez:
      // cada botella sale justo cuando cambia el dibujo (frames 4, 12 y 20)
      especial2:      { archivos: ['especial2_1', 'especial2_tira1', 'especial2_tira1', 'especial2_tira2', 'especial2_tira2', 'especial2_tira3', 'especial2_tira3', 'guardia_1'] },
      golpeado:       { cuadros: 1 },
      mareado:        { archivos: ['golpeado_1'] },
      volando:        { cuadros: 2, fps: 6 },                       // el golpeado girado (combinar-sprites.py)
      tumbado:        { cuadros: 1 },
      levantarse:     { archivos: ['agachado_1'] },
      emote1:         { cuadros: 1 },
      emote2:         { cuadros: 1 },
      entrada:        { archivos: ['guardia_1', 'entrada_1', 'entrada_1', 'entrada_1'] },  // a los 30 frames: pulgar
      victoria:       { cuadros: 1 },
    },
    // El estornudo dura distinto según la carga, así que acá elegimos el dibujo según en qué parte está
    elegir(l) {
      if (l.estado !== 'especial' || l.especial.def.tipo !== 'rafaga') return null;
      const d = l.especial.datos, f = l.frameEstado;
      if (d.risa !== null && f >= d.risa) {
        // primero se ríe con los ojos cerrados y enseguida los abre
        return f - d.risa < 14 ? 'estornudo_risa1' : 'estornudo_risa2';
      }
      if (d.suelta !== null) return 'especial1_2';
      return { archivo: 'especial1_1', giro: Math.sin(f * 1.3) * d.nivel };   // cuanto más cargado, más tiembla
    },
    // Imágenes sueltas para la fatality (casi todas con la camiseta de Boca)
    //   fatality_chiflido     -> chifla con la remera negra, ANTES de que aparezca Rocky
    //   fatality_limpia_nariz -> al final del mega estornudo se pasa la mano por la nariz, canchero
    extras: ['fatality_chiflido', 'fatality_senia', 'fatality_grito', 'fatality_carga', 'fatality_achu',
             'fatality_limpia_nariz',
             'especial1_2', 'estornudo_risa1', 'estornudo_risa2',   // el estornudo y la risa del nivel 3
             'botella_fernet',   // la botella suelta (la dibuja dibujarBotellaFernet)
             'acariciando_1'],   // acariciando a Rocky en su victoria
  },

  // ---------- 3) Golpes normales ----------
  ataques: {
    // Combo de boxeo: jab -> cross -> gancho de abajo (apretando GOLPE 3 veces)
    golpe1: {
      startup: 4, active: 3, recovery: 9, danio: 40, hitstun: 15, blockstun: 9, empuje: 1.4, avance: 1,
      hitbox: { x: 12, y: -72, w: 26, h: 14 }, siguiente: 'golpe2',
      pose: { lean: 12, bF1: 92, bF2: 0, bA1: 30, bA2: 120 },
    },
    golpe2: {
      startup: 5, active: 3, recovery: 11, danio: 50, hitstun: 17, blockstun: 10, empuje: 1.8, avance: 1.5,
      hitbox: { x: 12, y: -72, w: 28, h: 14 }, siguiente: 'golpe3',
      pose: { lean: 18, bA1: 96, bA2: 0, bF1: 30, bF2: 125, pA1: -30, pA2: 0 },
    },
    golpe3: {
      startup: 7, active: 4, recovery: 20, danio: 70, hitstun: 24, blockstun: 12, empuje: 2.5, lanza: 5.5,
      hitbox: { x: 6, y: -96, w: 24, h: 40 },
      pose: { lean: 6, cab: -10, bF1: 150, bF2: 25, bA1: 20, bA2: 120, pF1: 25, pF2: -10 },
    },
    // Patada baja de taekwondo: hay que cubrirse AGACHADO
    patada: {
      startup: 7, active: 4, recovery: 15, danio: 60, hitstun: 18, blockstun: 10, empuje: 2, altura: 'bajo',
      hitbox: { x: 10, y: -30, w: 38, h: 18 }, siguiente: 'culazo', boton: 'patada',
      pose: { lean: -14, cab: 6, pF1: 78, pF2: 0, pA1: -10, pA2: -5, bF1: 40, bF2: 110, bA1: -20, bA2: 90 },
    },
    // El culazo: si aprieta PATADA otra vez, se da vuelta y lo manda lejos de un golpe de cadera
    culazo: {
      startup: 8, active: 5, recovery: 22, danio: 75, hitstun: 24, blockstun: 12, empuje: 6, lanza: 4, avance: 3,
      hitbox: { x: 4, y: -66, w: 40, h: 36 },
      pose: { lean: -30, cab: 10, pF1: 30, pF2: -40, pA1: -10, pA2: -30, bF1: 40, bF2: 110, bA1: 20, bA2: 110 },
    },
    golpeAgachado: {
      startup: 4, active: 3, recovery: 9, danio: 35, hitstun: 14, blockstun: 8, empuje: 1.2, agachado: true,
      hitbox: { x: 12, y: -50, w: 26, h: 12 },
      pose: { bF1: 95, bF2: 0, lean: 26 },
    },
    // Barrida: lo tira al piso
    patadaAgachada: {
      startup: 8, active: 4, recovery: 22, danio: 55, hitstun: 20, blockstun: 12, empuje: 1.5, lanza: 2.5, altura: 'bajo', agachado: true,
      hitbox: { x: 8, y: -16, w: 44, h: 16 },
      pose: { lean: -6, pF1: 92, pF2: 0, pA1: 40, pA2: -130 },
    },
    golpeAire: {
      startup: 5, active: 7, recovery: 8, danio: 50, hitstun: 16, blockstun: 9, empuje: 2, altura: 'alto', aire: true,
      hitbox: { x: 8, y: -74, w: 28, h: 22 },
      pose: { bF1: 115, bF2: 0, lean: 10 },
    },
    patadaAire: {
      startup: 6, active: 7, recovery: 10, danio: 60, hitstun: 18, blockstun: 10, empuje: 2.4, altura: 'alto', aire: true,
      hitbox: { x: 6, y: -50, w: 32, h: 20 },
      pose: { pF1: 100, pF2: -10, pA1: -30, pA2: -60, lean: -10 },
    },
  },

  // ---------- 3b) Combos propios ----------
  // Si el golpe entró (no si lo bloquearon), se puede "cortar" para seguir sin esperar:
  // El freno (cada vez sacan menos) está en frenarCombo(), en motor/luchador.js.
  combos: {
    conPatada: ['golpe1', 'golpe2'],   // golpes que se pueden cortar con Patada
    conEspecial: true,                 // cualquier golpe en el piso se puede cortar con un especial
  },
  // Los que se ven en la lista de combos del menú y de la pausa (pantallas/combos.js)
  listaCombos: [
    { nombre: 'Uno, dos y abajo', pasos: ['golpe', 'golpe', 'patada'] },
    { nombre: 'El culazo', pasos: ['golpe', 'patada', 'patada'] },
    { nombre: 'La vuelta de fernet', pasos: ['golpe', 'golpe', 'golpe', 'especial2'] },
    { nombre: 'Salud, maestro', pasos: ['golpe', 'golpe', 'especial1', 'acercarse', 'golpe', 'golpe', 'golpe', 'especial2'] },
    { nombre: '¡Buisss!', pasos: ['especial1', 'acercarse', 'emote1', 'golpe', 'golpe', 'golpe', 'especial2'], nota: 'El primer Especial 1 va cargado al máximo' },
  ],

  // ---------- 4) Especiales ----------
  especiales: [
    {
      nombre: 'Estornudo Metralla',
      descripcion: 'Un estornudo tan fuerte que marea al rival. Manteniendo el botón se carga hasta 3 niveles.',
      tipo: 'rafaga',
      preparacionCombo: 10,      // dentro de un combo sale rápido y siempre en nivel 1
      cargaMaxima: 150,          // aunque siga apretando, a los 2,5 segundos estornuda solo
      niveles: [
        { // 1) El común: lo deja mareado
          desde: 26, activo: 10, recuperacion: 22, color: '#bff6ff',
          textoCarga: 'A... aaa...', textoSuelta: '¡ACHÍS!',
          hitbox: { x: 8, y: -92, w: 72, h: 60 },
          golpe: { danio: 25, aturde: 150, empuje: 1.5, blockstun: 14 },
        },
        { // 2) Llega más lejos y devuelve lo que le tiren
          desde: 60, activo: 14, recuperacion: 24, color: '#ffe066', enfriamiento: 300,
          textoCarga: '¡Aaah... AAAH...!', textoSuelta: '¡¡ACHÚÚS!!',
          hitbox: { x: 8, y: -96, w: 120, h: 72 },
          golpe: { danio: 35, aturde: 150, empuje: 2, blockstun: 16 },
          devuelve: true,
        },
        { // 3) Más lejos todavía: lo tira al piso y se levanta mareado el doble de tiempo
          desde: 105, activo: 16, recuperacion: 30, color: '#ff8a3c', enfriamiento: 540,
          textoCarga: '¡¡AAAH... CHAAA...!!', textoSuelta: '¡¡¡AAACHÚÚÚS!!!',
          hitbox: { x: 8, y: -100, w: 180, h: 88 },
          golpe: { danio: 50, lanza: 4.5, empuje: 5.5, aturdeAlLevantarse: 300, blockstun: 20 },
          risa: 48, textoRisa: '¡Buisss!',
        },
      ],
    },
    {
      nombre: 'Lluvia de Fernet',
      descripcion: 'Revolea tres botellas de fernet que salen derecho hacia el rival.',
      tipo: 'lanzamiento',
      duracion: 32,                         // 8 dibujos de 4 frames cada uno
      proyectiles: [
        { frame: 4, vx: 6.5, alto: 74 },    // altura de la cara
        { frame: 12, vx: 6.5, alto: 62 },   // altura del pecho
        { frame: 20, vx: 6.5, alto: 74 },
      ],
      golpe: { danio: 40, hitstun: 16, blockstun: 10, empuje: 2 },
    },
  ],

  // ---------- 5) Emotes, entrada, victoria, fatality ----------
  emotes: [
    {
      nombre: 'Una birrita',
      duracion: 110,
      alEmpezar(l) { Efectos.globo(l.x, l.y - 104, '¡Salud!', 50); },
      cadaFrame(l, f) {
        if (f !== 90) return;
        Efectos.texto(l.x, l.y - 100, 'ahh...', { tam: 16, vida: 30 });
        // La birra da un poquito de vida (6%) y un boost de fuerza (+25%) por 6 segundos.
        // Para que no se pueda abusar, hace efecto una vez cada 12 segundos.
        if (l.esperaBirra > 0) return;
        l.darBoost(Math.round(l.vidaMax * 0.06), 1.25, 6 * 60);
        l.esperaBirra = 12 * 60;
        Efectos.texto(l.x, l.y - 120, '¡+FUERZA!', { tam: 22, color: '#ff8a1e', vida: 50 });
      },
    },
    {
      nombre: 'Festejo brazos abiertos',
      duracion: 100,
      alEmpezar(l) { Sonido.reproducir('festejo'); },
    },
  ],

  entrada: {
    duracion: 120,
    cadaFrame(l, f) {
      if (f === 40) {
        Efectos.globo(l.x - l.mira * 4, l.y - 104, '¿Y este?', 75);
        Sonido.reproducir('y-este');
      }
    },
  },

  victoria: {
    duracion: 150,
    // si ganó con fatality, festeja con la camiseta de Boca puesta
    alEmpezar(l, mundo) { if (mundo.fatalityHecha) l.spriteForzado = 'fatality_grito'; },
    cadaFrame(l, f) {
      if (f === 20) Efectos.globo(l.x, l.y - 108, '¡Bancate la vuelta!', 110);
    },
  },

  // FATALITY: "¡Dale Boca!"
  fatality: {
    nombre: '¡DALE BOCA!',
    duracion: 400,
    actualizar(g, p, f, mundo) {
      const d = g.datosAnimacion;
      // 1) Primero chifla para llamar a Rocky (todavía con la remera negra)...
      if (f === 0) {
        g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { mirarCamara: true, bF1: 150, bF2: 20, manoF: 'abierta' });
        g.spriteForzado = 'fatality_chiflido';
        Efectos.globo(g.x, g.y - 106, '¡Fiuuu fiu!', 45);
        Sonido.reproducir('chiflido');
      }
      // 2) ...y recién ahí aparece Rocky corriendo desde atrás de Metralleta
      if (f === ESPERA_CHIFLIDO) {
        Efectos.globo(g.x, g.y - 106, '¡Rocky, dale!', 50);
        d.rocky = new Actor('rocky', g.mira === 1 ? -40 : CONFIG.ANCHO + 40, g.mira);
        d.rocky.estado = 'caminar';
        d.rocky.spriteForzado = 'tacle_hombro_1';   // con dibujos: viene cargando con el hombro
        mundo.entidades.push(d.rocky);
        Sonido.reproducir('ladrido');
      }
      // Rocky corre hacia el rival
      if (d.rocky && !d.taclo) {
        d.rocky.x += g.mira * 5.5;
        d.rocky.frameEstado += 1;
        if (Math.abs(d.rocky.x - p.x) < distanciaCuerpos(d.rocky, p)) {
          d.taclo = f;
          d.rocky.estado = 'quieto';
          d.rocky.poseForzada = Object.assign({}, POSES_PERRO.parado, { incl: -12, cab: 25 });
          d.rocky.spriteForzado = 'victoria_1';
          Sonido.reproducir('tacle');
          Efectos.sacudir(6, 16);
          Efectos.chispas(p.x, p.y - 50, '#fff', 16);
        }
      }
      // El rival sube y queda flotando en el aire (hasta que lo desintegra el rayo)
      if (d.taclo && !p.oculto) {
        const t = f - d.taclo;
        p.poseForzada = poseDe(p, 'volando', { rot: t * 8 });
        p.y = mezclar(CONFIG.SUELO, p.pj.tipo === 'perro' && !p.pj.sprites ? 160 : 125, suave(t / 30)) + (t > 30 ? Math.sin(t * 0.1) * 3 : 0);
        p.x += g.mira * (t < 30 ? 1 : 0.1);
      }
      // Metralleta se cambia la ropa: azul y amarillo
      if (d.taclo && f === d.taclo + 25) {
        Efectos.chispas(g.x, g.y - 45, '#ffd200', 30);
        Efectos.chispas(g.x, g.y - 45, '#1a3fa0', 30);
        Sonido.reproducir('transformar');
        g.spriteForzado = 'fatality_grito';     // ya con la camiseta de Boca
        g.apariencia = Object.assign({}, g.apariencia, {
          remera: '#123c9c', mangas: '#123c9c', pantalon: '#123c9c',
          // la franja amarilla de la camiseta, de lado a lado
          dibujarPecho(ctx, hombro) {
            ctx.fillStyle = '#ffd200';
            ctx.fillRect(hombro.x - 15, hombro.y + 8, 30, 6);
          },
        });
      }
      if (d.taclo && f === d.taclo + 45) {
        g.poseForzada = Object.assign({}, POSES_HUMANO.victoria, { cara: 'grito', mirarCamara: false, lean: -8, cab: -14 });
        g.spriteForzado = 'fatality_grito';
        Sonido.reproducir('dale-boca');
        Efectos.texto(CONFIG.ANCHO / 2, 70, '¡DALE BOCA!', { fijo: true, tam: 64, color: '#ffd200', borde: '#123c9c', vida: 130, sube: 0 });
      }
      if (d.taclo && f >= d.taclo + 70 && f % 20 === 0 && f < d.taclo + 150) {
        Efectos.confeti(azar(100, 380), 40, ['#ffd200', '#123c9c', '#ffd200', '#2a5fd6'], 30);
      }

      // ---- El final: el estornudo-rayo que desintegra al rival ----
      // Línea de tiempo (frames contados desde el tacle de Rocky):
      //   +160  "¡¡CHAQUE!!"  -> toma aire, se le junta energía en la cara
      //   +200  "¡ACHÁ!"      -> sale el rayo azul y amarillo hacia el rival
      //   +200..+255          -> el rival se va desarmando en partículas
      //   +255                -> el rival desaparece
      //   +290                -> se apaga el rayo
      //   +292                -> se limpia la nariz, canchero
      //   +350                -> termina
      const T = d.taclo ? f - d.taclo : -1;
      if (T === 160) {
        Efectos.globo(g.x, g.y - 106, '¡¡CHAQUE!!', 40);
        Efectos.texto(CONFIG.ANCHO / 2, 60, '¡¡CHAQUE!!', { fijo: true, tam: 56, color: '#ffd200', borde: '#123c9c', vida: 40, sube: 0 });
        g.spriteForzado = 'fatality_carga';
        Sonido.reproducir('cargar');
      }
      if (T >= 160 && T < 200) {
        // se tira para atrás tomando aire (cada vez más)
        const t = suave((T - 160) / 40);
        g.poseForzada = mezclarPoses(POSES_HUMANO.guardia,
          { lean: -20, cab: -28, bA1: 60, bA2: 90, bF1: 70, bF2: 80, cara: 'dolor' }, t);
        // chispitas de energía que se juntan en la nariz
        const nariz = narizDe(g);
        if (T % 2 === 0) {
          const ang = azar(0, Math.PI * 2), r = azar(18, 30);
          Efectos.particula({ x: nariz.x + Math.cos(ang) * r, y: nariz.y + Math.sin(ang) * r,
                              vx: -Math.cos(ang) * r / 14, vy: -Math.sin(ang) * r / 14, vida: 14,
                              color: T % 4 === 0 ? '#ffd200' : '#5d8bff', tam: 2, forma: 'circulo' });
        }
      }
      if (T === 200) {
        g.poseForzada = Object.assign({}, POSES_HUMANO.guardia,
          { lean: 26, cab: -14, bA1: -40, bA2: 20, bF1: -30, bF2: 30, manoA: 'abierta', manoF: 'abierta', cara: 'grito' });
        Efectos.globo(g.x, g.y - 106, '¡ACHÁ!', 50);
        g.spriteForzado = 'fatality_achu';
        Efectos.texto(CONFIG.ANCHO / 2, 60, '¡ACHÁ!', { fijo: true, tam: 72, color: '#ffffff', borde: '#123c9c', vida: 70, sube: 0 });
        Sonido.reproducir('estornudo');
        Sonido.reproducir('rayo');
        Efectos.sacudir(9, 60);
        d.rayo = new Objeto(0, 0, dibujarRayoEstornudo, 90);
        d.rayo.desde = () => narizDe(g);
        d.rayo.hasta = () => ({ x: p.x, y: p.y - 40 });
        mundo.entidades.push(d.rayo);
      }
      // El rival se desintegra: se pone transparente y suelta pedacitos
      if (T >= 200 && T < 255) {
        p.alfa = 1 - (T - 200) / 55;
        p.x += g.mira * 0.4;   // el rayo lo empuja un poquito
        for (let i = 0; i < 3; i++) {
          Efectos.particula({ x: p.x + azar(-14, 14), y: p.y - azar(5, 80), vx: g.mira * azar(1, 3.5), vy: azar(-1.5, 0.5),
                              vida: azar(20, 40), color: ['#ffd200', '#2a5fd6', '#ffffff', '#3a2a22'][i % 4 + (T % 2)] || '#ffd200',
                              tam: azar(1.5, 3) });
        }
      }
      if (T === 255) {
        p.oculto = true;
        Efectos.chispas(p.x, p.y - 40, '#ffd200', 40);
        Efectos.chispas(p.x, p.y - 40, '#2a5fd6', 40);
        Efectos.chispas(p.x, p.y - 40, '#ffffff', 20);
        Efectos.sacudir(6, 14);
        Sonido.reproducir('caida');
      }
      // Terminó el estornudo: se pasa la mano por la nariz, sonriendo canchero ("¿viste el estornudo que metí?")
      if (T === 292) {
        g.poseForzada = Object.assign({}, POSES_HUMANO.guardia, { cara: 'contento', mirarCamara: true, bF1: 120, bF2: 60, manoF: 'abierta' });
        // si todavía no está el dibujo nuevo, festeja con los puños arriba
        g.spriteForzado = Sprites.tiene(MetralletaLopez, 'fatality_limpia_nariz') ? 'fatality_limpia_nariz' : 'fatality_grito';
        Efectos.globo(g.x, g.y - 106, '*snif*', 45);
      }
      return f >= (d.taclo || 999) + 350;
    },
  },

  // ---------- 6) Poses propias ----------
  // Devuelve una pose para los estados "especiales" de este personaje,
  // o null para que use la pose base del motor.
  poseExtra(l) {
    const f = l.frameEstado;
    const G = POSES_HUMANO.guardia;

    if (l.estado === 'especial') {
      const def = l.especial.def;
      if (def.tipo === 'rafaga') {
        if (l.especial.datos.suelta === null) {
          // toma aire: se tira para atrás
          const t = suave(f / def.niveles[0].desde);
          return mezclarPoses(G, { lean: -18, cab: -25, bA1: 60, bA2: 90, bF1: 70, bF2: 80, cara: 'dolor' }, t);
        }
        return Object.assign({}, G, { lean: 28, cab: 18, bA1: -30, bA2: 30, bF1: -20, bF2: 40, cara: 'grito' });
      }
      if (def.tipo === 'lanzamiento') {
        // brazo atrás con la botella -> revolea -> otra
        const ciclo = (f % 8) / 8;
        const atras = { lean: -6, bF1: -120, bF2: 30, manoF: 'botella' };
        const adelante = { lean: 16, bF1: 120, bF2: 0, manoF: 'puno' };
        return Object.assign({}, G, ciclo < 0.6 ? mezclarPoses(atras, adelante, 0) : mezclarPoses(atras, adelante, 1));
      }
    }

    if (l.estado === 'emote') {
      if (l.emoteIndice === 0) {
        // tomar una birra
        const tomando = f > 25 && f < 85;
        return Object.assign({}, G, {
          lean: -4, cab: tomando ? -22 : 0, bF1: tomando ? 70 : 40, bF2: tomando ? 105 : 70,
          manoF: 'birra', cara: tomando ? 'normal' : 'contento',
        });
      }
      // brazos abiertos, pecho afuera (festejo)
      return Object.assign({}, POSES_HUMANO.guardia, {
        lean: -10, cab: -12, bA1: -100, bA2: -5, bF1: 100, bF2: 5, manoA: 'abierta', manoF: 'abierta',
        pA1: -14, pA2: 0, pF1: 14, pF2: 0, cara: 'contento', mirarCamara: f > 20,
      });
    }

    if (l.estado === 'entrada') {
      if (f < 30) return G;
      // Mira a la cámara y señala al rival con el pulgar
      return Object.assign({}, G, { lean: 0, bF1: 55, bF2: 25, manoF: 'pulgar', bA1: 5, bA2: 10, mirarCamara: true });
    }

    if (l.estado === 'victoria') {
      return Object.assign({}, POSES_HUMANO.guardia, {
        lean: -10, cab: -12, bA1: -100, bA2: -5, bF1: 100, bF2: 5, manoA: 'abierta', manoF: 'abierta',
        pA1: -14, pA2: 0, pF1: 14, pF2: 0, cara: 'contento', mirarCamara: true,
      });
    }
    return null;
  },
};

// ------------------------------------------------------------
//  Ayudas para la fatality
// ------------------------------------------------------------

// Cuántos frames chifla antes de que aparezca Rocky (60 frames = 1 segundo)
const ESPERA_CHIFLIDO = 40;

// Dónde está (más o menos) la nariz de Metralleta, en coordenadas del mundo.
// Si está mostrando un dibujo, la nariz está donde la puso el dibujante (medida a mano).
const NARIZ_EN_DIBUJO = { fatality_carga: { x: 8, y: -75 }, fatality_achu: { x: 21, y: -67 } };   // dónde está la nariz en cada dibujo
function narizDe(l) {
  const n = NARIZ_EN_DIBUJO[l.spriteForzado];
  if (n && Sprites.imagenes.get(l.pj.sprites.carpeta + l.spriteForzado + '.png')) return { x: l.x + l.mira * n.x, y: l.y + n.y };
  const esc = l.apariencia.escala || 1;
  return { x: l.x + l.mira * 9 * esc, y: l.y - 76 * esc };
}

// El rayo del estornudo: diseño propio, con los colores de la camiseta (azul,
// celeste y amarillo). Es ENORME: sale fino de la nariz, se abre como un cono
// gigante que tapa media pantalla y sigue de largo hasta el borde del escenario.
// Capas (de afuera para adentro): bruma celeste, azul, celeste, amarillo y un
// centro blanco. Los bordes ondulan, adentro viajan rayitas de energía y en la
// nariz hay una bola que chisporrotea. Al arrancar, un flash ilumina todo.
function dibujarRayoEstornudo(ctx, o) {
  const a = o.desde(), b = o.hasta();
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const vida = o.frame;
  const fuerza = Math.min(1, vida / 8) * Math.min(1, (90 - vida) / 22);   // crece y al final se apaga
  if (fuerza <= 0) return;
  const largoTotal = 560;                                  // hasta fuera de la pantalla
  const alcance = Math.min(1, vida / 7) * largoTotal;      // el rayo "viaja"

  // Flash: todo el escenario se ilumina un toque al salir el rayo
  if (vida < 14) {
    ctx.fillStyle = `rgba(220, 240, 255, ${0.5 * (1 - vida / 14)})`;
    ctx.fillRect(-100, -100, CONFIG.ANCHO + 200, CONFIG.ALTO + 200);
  }

  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);

  // Ancho del rayo a una distancia x: fino en la nariz y se abre muchísimo
  const anchoEn = (x, base) => (base * 0.18 + base * Math.min(1, x / 120)) * fuerza;
  const capas = [
    { base: 124, color: 'rgba(120, 205, 255, 0.28)', onda: 8 },  // bruma celeste
    { base: 100, color: 'rgba(28, 72, 200, 0.85)', onda: 6 },    // azul
    { base: 76,  color: 'rgba(95, 195, 250, 0.9)', onda: 5 },    // celeste
    { base: 50,  color: 'rgba(255, 208, 0, 0.95)', onda: 4 },    // amarillo
    { base: 16,  color: 'rgba(255, 252, 225, 0.95)', onda: 2 },  // centro blanco
  ];
  for (const [k, c] of capas.entries()) {
    ctx.fillStyle = c.color;
    ctx.beginPath();
    const paso = 12;
    // borde de arriba (ondulado) y después el de abajo, de vuelta
    for (let x = 0; x <= alcance; x += paso) {
      const w = anchoEn(x, c.base) / 2 + Math.sin(x * 0.07 - vida * 0.9 + k) * c.onda * fuerza;
      if (x === 0) ctx.moveTo(x, -w); else ctx.lineTo(x, -w);
    }
    for (let x = Math.floor(alcance / paso) * paso; x >= 0; x -= paso) {
      const w = anchoEn(x, c.base) / 2 + Math.sin(x * 0.06 + vida * 0.8 + k * 2) * c.onda * fuerza;
      ctx.lineTo(x, w);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Rayitas de energía que viajan rápido por adentro (amarillas y blancas)
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = (vida * 14 + i * 47) % Math.max(1, alcance);
    const y = Math.sin(i * 2.3 + vida * 0.2) * anchoEn(x, 70) * 0.4;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 240, 120, 0.9)' : 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22, y); ctx.stroke();
  }
  // Anillos de onda que salen de la nariz
  ctx.strokeStyle = 'rgba(200, 235, 255, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const x = (vida * 8 + i * 70) % Math.max(1, alcance);
    ctx.beginPath(); ctx.ellipse(x, 0, 5, anchoEn(x, 100) / 2, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Bola de energía en la nariz, con chispas que saltan
  const r = (16 + Math.sin(vida * 1.3) * 3) * fuerza;
  const brillo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2);
  brillo.addColorStop(0, 'rgba(255, 255, 255, 1)');
  brillo.addColorStop(0.35, 'rgba(255, 220, 40, 0.9)');
  brillo.addColorStop(0.7, 'rgba(60, 140, 255, 0.5)');
  brillo.addColorStop(1, 'rgba(60, 140, 255, 0)');
  ctx.fillStyle = brillo;
  ctx.beginPath(); ctx.arc(0, 0, r * 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 245, 160, 0.9)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    const an = i * 0.8 + vida * 0.5;
    const l1 = r * 1.1, l2 = r * (1.6 + (i % 2) * 0.6);
    ctx.beginPath(); ctx.moveTo(Math.cos(an) * l1, Math.sin(an) * l1); ctx.lineTo(Math.cos(an) * l2, Math.sin(an) * l2); ctx.stroke();
  }
  ctx.restore();
}

PERSONAJES.push(MetralletaLopez);
