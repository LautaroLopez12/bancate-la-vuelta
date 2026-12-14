// ============================================================
//  especiales.js  -  los TIPOS de habilidad especial
// ============================================================
//
//  Cada personaje tiene 2 especiales. En vez de programar cada uno desde
//  cero, acá hay "tipos" reutilizables, y el archivo de cada personaje
//  solo elige el tipo y pone sus números. Ejemplo (en metralleta-lopez.js):
//
//     { nombre: 'Estornudo', tipo: 'rafaga', preparacion: 24, golpe: { danio: 25, aturde: 150 } }
//
//  Tipos disponibles:
//    rafaga       -> se carga y suelta un golpe de área adelante (estornudo)
//    lanzamiento  -> tira proyectiles al rival (botellas de fernet derecho, mancuerna en arco)
//    nube         -> suelta una nube que le va sacando vida al rival (el pedo de Ignasape19)
//    embestida    -> sale disparado hacia adelante (tacle de Rocky, palomita de Alca)
//    estampida    -> llama perros que entran por detrás del rival
//    agarre       -> agarra al rival y le mete una serie de golpes (Alca)
//
//  Cada tipo tiene:
//    iniciar(l, def, mundo)            -> se llama una vez al empezar
//    actualizar(l, def, f, mundo)      -> se llama cada frame. f = frame del especial.
//                                         Devuelve true cuando terminó.
//  Mientras el especial "pega", se guarda el golpe en  l.golpeEspecial.

// Copia de los datos de un golpe, con el daño multiplicado por la fuerza del luchador
function golpeConFuerza(l, golpe) {
  return Object.assign({}, golpe, { danio: Math.round(golpe.danio * l.fuerza) });
}

const TIPOS_ESPECIAL = {

  // ---------------------------------------------------------- RÁFAGA
  rafaga: {
    iniciar(l, def) {
      Efectos.texto(l.x + l.mira * 6, l.y - 100, def.textoCarga || '...', { tam: 18, vida: def.preparacion, sube: 0.2 });
    },
    actualizar(l, def, f) {
      l.vx = 0;
      l.golpeEspecial = null;
      if (f === def.preparacion) {
        Sonido.reproducir(def.sonido || 'estornudo');
        Efectos.sacudir(4, 12);
        Efectos.texto(l.x + l.mira * 40, l.y - 95, def.textoSuelta || '¡FUAH!', { tam: 34, color: '#bff6ff', vida: 45 });
        // ráfaga de viento: rayitas que salen para adelante
        for (let i = 0; i < 22; i++) {
          Efectos.particula({ x: l.x + l.mira * 14, y: l.y - 66 + azar(-12, 12), vx: l.mira * azar(4, 8), vy: azar(-1, 1),
                              vida: azar(10, 20), color: i % 2 ? '#e8fbff' : '#a7e3f5', tam: azar(2, 4) });
        }
      }
      if (f >= def.preparacion && f < def.preparacion + def.activo) {
        l.golpeEspecial = { hitbox: def.hitbox, golpe: golpeConFuerza(l, def.golpe) };
      }
      return f >= def.preparacion + def.activo + def.recuperacion;
    },
  },

  // ---------------------------------------------------------- LANZAMIENTO
  lanzamiento: {
    iniciar() {},
    actualizar(l, def, f, mundo) {
      l.vx = 0;
      // def.proyectiles = [{ frame, vx, alto }, ...]  -> un proyectil por cada uno
      // "alto" = a qué altura sale (desde los pies). vy y gravedad son opcionales.
      // def.objeto = qué se tira: 'botella' (si no dice nada) o 'mancuerna'
      const Clase = def.objeto === 'mancuerna' ? Mancuerna : Botella;
      for (const pr of def.proyectiles) {
        if (f === pr.frame) {
          Sonido.reproducir('aire');
          // "adelante" = qué tan adelante del cuerpo sale (donde está la mano en el dibujo)
          mundo.entidades.push(new Clase(l, l.x + l.mira * (pr.adelante || 14), l.y - (pr.alto || 70), pr.vx * l.mira, pr.vy || 0,
                                         golpeConFuerza(l, def.golpe), pr.gravedad || 0));
        }
      }
      return f >= def.duracion;
    },
  },

  // ---------------------------------------------------------- NUBE
  nube: {
    iniciar(l, def) {
      if (def.textoCarga) Efectos.texto(l.x, l.y - 100, def.textoCarga, { tam: 16, vida: def.preparacion });
    },
    actualizar(l, def, f, mundo) {
      l.vx = 0;
      if (f === def.preparacion) {
        // la nube sale del lado al que mira (en su pose, se da vuelta y apunta la cola al rival)
        Sonido.reproducir(def.sonido || 'aire');
        Efectos.texto(l.x + l.mira * 26, l.y - 70, def.textoSuelta || '¡PRRRT!', { tam: 24, color: '#b6f26a', vida: 40 });
        mundo.entidades.push(new NubeToxica(l, l.x + l.mira * 26, l.y - 46, l.mira, def.nube));
      }
      return f >= def.preparacion + def.recuperacion;
    },
  },

  // ---------------------------------------------------------- EMBESTIDA
  embestida: {
    iniciar(l) {
      l.especial.datos.pego = false;
      l.especial.datos.desdeAire = l.enAire;     // si arrancó en el aire, casi no se prepara
    },
    actualizar(l, def, f) {
      const d = l.especial.datos;
      l.golpeEspecial = null;
      const preparacion = d.desdeAire ? Math.min(4, def.preparacion) : def.preparacion;
      const finCarrera = preparacion + def.carrera;

      if (f < preparacion) {
        l.vx = d.desdeAire ? l.vx * 0.8 : -l.mira * 0.4;   // toma impulso para atrás (en el aire: frena)
      } else if (f === preparacion) {
        Sonido.reproducir(def.sonido || 'tacle');
        l.vx = l.mira * def.velocidad;
        if (def.salto) { l.vy = -def.salto; l.enAire = true; }
      } else if (f < finCarrera && !d.pego) {
        if (!def.salto) l.vx = l.mira * def.velocidad;
        if (f % 3 === 0) Efectos.polvo(l.x - l.mira * 14, CONFIG.SUELO, 1);
        l.golpeEspecial = { hitbox: def.hitbox, golpe: golpeConFuerza(l, def.golpe), alConectar: () => { d.pego = true; } };
      } else {
        l.vx *= 0.8;
        if (def.salto && l.enAire) return false;  // la palomita espera a caer al piso
        if (def.salto && !d.aterrizo) {
          d.aterrizo = f;
          Efectos.polvo(l.x + l.mira * 10, CONFIG.SUELO, 10);
          Sonido.reproducir('caida');
          if (!d.pego) Efectos.texto(l.x, l.y - 40, def.textoFalla || '¡AU!', { tam: 18, color: '#ffd0d0' });
        }
      }
      const recuperacion = d.pego ? def.recuperacion : (def.recuperacionFalla || def.recuperacion);
      const inicioRecuperacion = def.salto ? (d.aterrizo || 9999) : finCarrera;
      return f >= inicioRecuperacion + recuperacion;
    },
  },

  // ---------------------------------------------------------- ESTAMPIDA
  estampida: {
    iniciar(l, def) {
      Efectos.globo(l.x, l.y - 108, def.grito || '¡Vengan!', 50);
    },
    actualizar(l, def, f, mundo) {
      l.vx = 0;
      if (f === 10) Sonido.reproducir('ladrido');
      const rival = mundo.rivalDe(l);
      // Los perros entran desde atrás del rival: del lado contrario a donde está Rocky
      def.perros.forEach((perro, i) => {
        if (f === 20 + i * 12) {
          const direccion = rival.x > l.x ? -1 : 1;          // corren hacia Rocky
          const xInicio = direccion === -1 ? CONFIG.ANCHO + 40 : -40;
          mundo.entidades.push(new PerroEstampida(l, xInicio, direccion, perro.apariencia, perro.nombre, golpeConFuerza(l, def.golpe)));
        }
      });
      return f >= def.duracion;
    },
  },

  // ---------------------------------------------------------- AGARRE
  agarre: {
    iniciar(l) { l.especial.datos.victima = null; },
    actualizar(l, def, f, mundo) {
      const d = l.especial.datos;
      l.golpeEspecial = null;

      // 1) Intento de agarre
      if (!d.victima) {
        if (f >= def.preparacion && f < def.preparacion + def.alcance) {
          l.vx = l.mira * 2.2;
          l.golpeEspecial = {
            hitbox: def.hitbox,
            golpe: { danio: 0, imbloqueable: true, agarre: true, hitstun: 1, empuje: 0 },
            alConectar: (victima) => {
              d.victima = victima;
              d.inicio = f;
              victima.cambiarEstado('agarrado');
              victima.vx = 0; victima.vy = 0;
              Efectos.texto(l.x, l.y - 100, def.textoAgarre || '¡VENÍ!', { tam: 22, color: '#ffe066' });
            },
          };
        } else {
          l.vx *= 0.7;
        }
        return f >= def.preparacion + def.alcance + def.recuperacionFalla;
      }

      // 2) Ya lo agarró: serie de piñas
      l.vx = 0;
      const v = d.victima;
      const g = f - d.inicio;
      v.x = l.x + l.mira * def.distancia;
      v.mira = -l.mira;
      d.pinia = -1;
      def.serie.forEach((pinia, i) => {
        if (g === pinia.frame) {
          d.ultimaPinia = i;
          d.frameUltimaPinia = g;
          const golpe = golpeConFuerza(l, pinia);
          if (pinia.final) {
            // El cross final: lo hace volar
            v.recibirGolpe(Object.assign(golpe, { imbloqueable: true, lanza: pinia.lanza, empuje: pinia.empuje }), l);
            Efectos.sacudir(7, 18);
            Sonido.reproducir('golpeFuerte');
            Efectos.chispas(v.x, v.y - 60, '#fff2a8', 18);
            Efectos.texto(v.x, v.y - 100, pinia.texto || '¡PUM!', { tam: 34, color: '#ffcc33' });
          } else {
            v.vida = Math.max(1, v.vida - golpe.danio);     // las piñas de la serie nunca matan
            v.frameEstado = 0;
            Efectos.sacudir(3, 6);
            Sonido.reproducir('golpe');
            Efectos.chispas(v.x - l.mira * 6, v.y - 62 + azar(-6, 6), '#fff6a0', 7);
          }
        }
      });
      const ultima = def.serie[def.serie.length - 1];
      return g >= ultima.frame + def.recuperacion;
    },
  },
};
