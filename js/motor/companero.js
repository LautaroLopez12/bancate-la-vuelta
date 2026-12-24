// ============================================================
//  companero.js  -  "¡LLAMAR AL COMPAÑERO!" (solo con equipos)
// ============================================================
//
//  En 2 contra 2 y 3 contra 3, el que está peleando puede llamar a un
//  compañero que todavía está esperando en el banco:
//
//    Jugador 1: E      Jugador 2: U (o 6 del teclado numérico)      Joystick: R2
//
//  Qué pasa:
//    1) Si hay DOS compañeros esperando, se elige uno al azar (50% y 50%).
//       Si hay uno solo, viene ese. Si ya no queda nadie en el banco, no se puede.
//    2) El compañero cae desde arriba, a la distancia justa para que su
//       especial le pegue al rival (ver DISTANCIA_AYUDA).
//    3) Hace UNO de sus dos especiales, también al azar (50% y 50%). Algunos tienen además
//       golpes para ayudar (pj.ayudas: el eructo de Alca, el tackle de Ignasape19) y entran en el sorteo.
//    4) Pega un salto y se va. Mientras ayuda, al compañero NO le pueden
//       pegar (no está "en la pelea", solo vino a dar una mano).
//    5) Después hay que esperar un rato para volver a llamar (ver config.js).
//
//  Truco de programación: el compañero que viene es el MISMO luchador que
//  está en el banco (el mismo objeto de la lista del equipo). Lo movemos
//  nosotros desde acá, sin leer los controles, y cuando le toca entrar de
//  verdad (relevo) se "reinicia" y queda como nuevo.

// ¿A qué distancia del rival cae el compañero? Depende del TIPO de especial:
// los de cerca (estornudo, palomita, pedo) caen pegados al rival, y los que
// llegan lejos (botellas, canto, perros...) caen por detrás del que lo llamó.
// Un especial puede pedir otra distancia con  distanciaAyuda  (ej: la mancuerna de Ignasape19).
const DISTANCIA_AYUDA = {
  rafaga: 45,
  nube: 55,
  embestida: 110,
  comboDash: 90,
};

const Companero = {

  // El mundo (la pelea) guarda acá:
  //   mundo.ayudantes      = lista de compañeros que están ayudando ahora
  //   mundo.esperaCompanero = { 1: frames, 2: frames } que faltan para poder llamar
  empezar(mundo) {
    mundo.ayudantes = [];
    mundo.esperaCompanero = { 1: CONFIG.ESPERA_INICIAL_COMPANERO, 2: CONFIG.ESPERA_INICIAL_COMPANERO };
  },

  // Saca a todos los que estaban ayudando (al terminar el round, en un relevo, etc.)
  limpiar(mundo) {
    for (const a of mundo.ayudantes || []) {
      a.l.alfa = 1;
      a.l.oculto = false;
      a.l.cambiarEstado('quieto');
    }
    mundo.ayudantes = [];
  },

  // Los compañeros que están esperando en el banco (los que vienen después del que pelea)
  enElBanco(mundo, jugador) {
    const equipo = mundo.equipos[jugador];
    const activo = jugador === 1 ? mundo.l1 : mundo.l2;
    return equipo.slice(equipo.indexOf(activo) + 1);   // slice = como equipo[i+1:] en Python
  },

  // ¿Este jugador puede llamar a un compañero ahora mismo?
  puedeLlamar(mundo, jugador) {
    if (!mundo.porEquipos || mundo.fase !== 'pelea') return false;
    if (mundo.esperaCompanero[jugador] > 0) return false;
    if (mundo.ayudantes.some((a) => a.l.jugador === jugador)) return false;   // ya hay uno ayudando
    const activo = jugador === 1 ? mundo.l1 : mundo.l2;
    if (activo.vida <= 0 || !activo.estaLibre()) return false;
    return this.enElBanco(mundo, jugador).length > 0;
  },

  llamar(mundo, jugador) {
    if (!this.puedeLlamar(mundo, jugador)) return;
    const activo = jugador === 1 ? mundo.l1 : mundo.l2;
    const rival = mundo.rivalDe(activo);

    // 1) ¿Quién viene? Al azar entre los del banco (con dos: 50% y 50%)
    const ayudante = elegirAlAzar(this.enElBanco(mundo, jugador));
    // 2) ¿Qué hace? Al azar entre sus especiales (0 y 1) y sus golpes de ayuda (nombres), todos con la misma chance
    const indice = elegirAlAzar([...ayudante.pj.especiales.keys(), ...(ayudante.pj.ayudas || [])]);

    // ¿Dónde cae? Del lado del que lo llamó, a la distancia que necesita su especial
    const def = ayudante.pj.especiales[indice] || ayudante.pj.ataques[indice];
    const lado = Math.sign(activo.x - rival.x) || -activo.mira;   // de qué lado del rival está el que lo llamó
    const distancia = def.distanciaAyuda || DISTANCIA_AYUDA[def.tipo];
    const xIdeal = distancia ? rival.x + lado * distancia : activo.x + lado * 45;
    const x = limitar(xIdeal, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);

    // Lo dejamos listo: vida llena, especiales cargados y sin leer los controles
    ayudante.reiniciar(x, rival.x > x ? 1 : -1);
    ayudante.apariencia = mundo.aparienciaOriginal(ayudante);
    ayudante.sinControl = true;
    ayudante.y = CONFIG.SUELO - 130;
    ayudante.enAire = true;
    ayudante.cambiarEstado('salto');

    mundo.ayudantes.push({ l: ayudante, indice, fase: 'cae', frame: 0 });
    mundo.esperaCompanero[jugador] = CONFIG.ENFRIAMIENTO_COMPANERO;
    Sonido.reproducir('anuncio');
    Efectos.texto(CONFIG.ANCHO / 2, 150, `¡VENÍ, ${ayudante.pj.nombre.toUpperCase()}!`,
                  { tam: 40, vida: 70, fijo: true, color: jugador === 1 ? '#ff7a7a' : '#7ab8ff', sube: 0 });
  },

  // Cada frame de la pelea
  actualizar(mundo) {
    for (const j of [1, 2]) if (mundo.esperaCompanero[j] > 0) mundo.esperaCompanero[j]--;

    for (const a of mundo.ayudantes) {
      const l = a.l;
      a.frame++;
      l.actualizar(mundo);   // física, animación y el especial (sin controles: sinControl = true)

      if (a.fase === 'cae') {
        // Cuando toca el piso, mira al rival y tira el especial
        if (!l.enAire) {
          const rival = mundo.rivalDe(l);
          l.mira = rival.x > l.x ? 1 : -1;
          l.vx = 0;
          if (typeof a.indice === 'string') l.iniciarAtaque(a.indice); else l.iniciarEspecial(a.indice, mundo);
          a.fase = 'especial';
          a.frame = 0;
        }
      } else if (a.fase === 'especial') {
        // Cuando termina el especial (o por las dudas, si tarda demasiado), se va
        if ((!['especial', 'ataque'].includes(l.estado) && a.frame > 5) || a.frame > 360) {
          l.oculto = false;
          l.cambiarEstado('salto');
          l.enAire = true;
          l.vy = -9;
          l.vx = -l.mira * 3;
          a.fase = 'se va';
          a.frame = 0;
        }
      } else if (a.fase === 'se va') {
        // salta para atrás y se va desvaneciendo
        if (!l.enAire) { l.enAire = true; l.vy = -6; }
        l.alfa = Math.max(0, 1 - a.frame / 30);
        if (a.frame >= 30) a.terminado = true;
      }
    }
    // Los que ya se fueron, afuera de la lista (como una list comprehension con if)
    for (const a of mundo.ayudantes) if (a.terminado) { a.l.alfa = 1; a.l.cambiarEstado('quieto'); }
    mundo.ayudantes = mundo.ayudantes.filter((a) => !a.terminado);
  },

  // Los luchadores que están ayudando (para los golpes y el dibujo)
  luchadoresAyudando(mundo) {
    return (mundo.ayudantes || []).map((a) => a.l);
  },
};
