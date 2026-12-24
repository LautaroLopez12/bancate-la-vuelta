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
//    rafaga       -> golpe de área adelante; manteniendo el botón se carga hasta 3 niveles (estornudo)
//    lanzamiento  -> tira proyectiles al rival (botellas de fernet derecho, mancuerna en arco)
//    nube         -> suelta una nube que le va sacando vida al rival (el pedo de Ignasape19)
//    embestida    -> sale disparado hacia adelante (tacle de Rocky, palomita de Alca)
//    estampida    -> llama perros que entran por detrás del rival
//    agarre       -> agarra al rival y le mete una serie de golpes (Alca)
//    canto        -> canta y suelta una onda que va derecho hasta medio escenario (Raquel)
//    familia      -> llama a la familia: viene Metralleta a tirar fernet, Quirce con sus peluches o sus dashes, o Rocky con dos perros (Raquel)
//    enamoradas   -> Alca sale corriendo asustado y tres enamoradas pasan por arriba al rival (Alca)
//    peluches     -> saca la mano del bolsillo y tira un peluche; tiene 2 cargas (Quirce)
//    comboDash    -> hasta 3 dashes seguidos, si se aprieta a tiempo (Quirce)
//    tijeras      -> salta derecho al rival tirando tijeretazos en el aire (Charlie)
//    leroy        -> entra Leroy corriendo y arrastra a Charlie de la correa (Charlie)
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
  //  Mientras mantiene apretado el botón, se va cargando. Al soltarlo (o al llegar a
  //  def.cargaMaxima frames) sale la ráfaga del nivel al que llegó.
  //  def.niveles = lista de niveles, del más flojo al más fuerte. Cada uno tiene:
  //    desde    -> frames de carga que necesita (el primero es lo mínimo que tarda en salir)
  //    hitbox, golpe, activo, recuperacion, textos, color
  //    devuelve -> true: lo que le tiraron (botella, mancuerna, peluche...) vuelve al que lo tiró
  //    risa     -> si pega, se ríe esta cantidad de frames y dice "textoRisa"
  //    enfriamiento -> recarga propia de este nivel (si no dice, la normal del especial 1)
  //  def.preparacionCombo = lo que tarda en salir dentro de un combo (datos.deCombo): ahí va siempre en nivel 1, sin cargar
  //  En l.especial.datos: nivel (0, 1 o 2), suelta (frame en que la soltó) y risa (frame en que empezó a reírse)
  rafaga: {
    iniciar(l, def) {
      Object.assign(l.especial.datos, { nivel: 0, suelta: null, risa: null });
      Efectos.texto(l.x + l.mira * 6, l.y - 100, def.niveles[0].textoCarga, { tam: 18, vida: def.niveles[0].desde, sube: 0.2 });
    },
    actualizar(l, def, f, mundo) {
      const d = l.especial.datos;
      l.vx = 0;
      l.golpeEspecial = null;

      // 1) Cargando
      if (d.suelta === null) {
        const siguiente = d.deCombo ? null : def.niveles[d.nivel + 1];
        if (siguiente && f >= siguiente.desde) {
          d.nivel++;
          Sonido.reproducir('cargar');
          Efectos.chispas(l.x + l.mira * 6, l.y - 72, siguiente.color, 12);
          Efectos.texto(l.x + l.mira * 6, l.y - 100, siguiente.textoCarga, { tam: 18 + d.nivel * 5, vida: 40, sube: 0.2, color: siguiente.color });
        }
        // aire que se le mete por la nariz (más cuanto más cargado está)
        if (f % (4 - d.nivel) === 0) {
          const lejos = azar(18, 34), alto = azar(-14, 14);
          Efectos.particula({ x: l.x + l.mira * (8 + lejos), y: l.y - 72 + alto, vx: -l.mira * lejos / 12, vy: -alto / 12,
                              vida: 12, color: def.niveles[d.nivel].color, tam: 2 });
        }
        // (el compañero que viene a ayudar no tiene quien le mantenga el botón: tira el nivel 1)
        const mantiene = !d.deCombo && !l.sinControl && mundo.controlesActivos && Entrada.mantiene(l.jugador, 'especial' + (l.especial.indice + 1));
        const minimo = d.deCombo ? def.preparacionCombo : def.niveles[0].desde;
        if (f < minimo || (mantiene && f < def.cargaMaxima)) return false;
        this.soltar(l, def, f);
      }

      // 2) ¡Achís!
      const n = def.niveles[d.nivel];
      const g = f - d.suelta;
      if (g < n.activo) {
        l.golpeEspecial = {
          hitbox: n.hitbox, golpe: golpeConFuerza(l, n.golpe),
          alConectar: (victima) => { if (n.risa && victima.estado === 'volando') d.pego = true; },   // (si se lo cubrió, no se ríe)
        };
        if (n.devuelve) this.devolver(l, n, mundo);
      }

      // 3) Se ríe del que quedó tirado
      if (d.pego && d.risa === null && g >= n.activo) {
        d.risa = f;
        Efectos.globo(l.x, l.y - 104, n.textoRisa, n.risa);
      }
      if (d.risa !== null) return f >= d.risa + n.risa;
      return g >= n.activo + n.recuperacion;
    },

    soltar(l, def, f) {
      const d = l.especial.datos;
      const n = def.niveles[d.nivel];
      d.suelta = f;
      if (n.enfriamiento) l.recargarEspecial(l.especial.indice, n.enfriamiento);
      Sonido.reproducir('estornudo');
      Efectos.sacudir(4 + d.nivel * 2, 12 + d.nivel * 5);
      Efectos.texto(l.x + l.mira * 40, l.y - 95, n.textoSuelta, { tam: 34 + d.nivel * 7, color: n.color, vida: 45 });
      // ráfaga de viento: rayitas que llegan justo hasta donde pega
      const alcance = n.hitbox.x + n.hitbox.w;
      for (let i = 0; i < 22 + d.nivel * 16; i++) {
        const vida = azar(10, 20);
        Efectos.particula({ x: l.x + l.mira * 14, y: l.y - 66 + azar(-12, 12), vx: l.mira * alcance * azar(0.6, 1) / vida,
                            vy: azar(-1, 1) * (1 + d.nivel * 0.4), vida, color: i % 2 ? '#e8fbff' : n.color, tam: azar(2, 4 + d.nivel) });
      }
    },

    // Los proyectiles del rival que toca la ráfaga pegan la vuelta
    devolver(l, n, mundo) {
      const caja = { x: l.mira === 1 ? l.x + n.hitbox.x : l.x - n.hitbox.x - n.hitbox.w, y: l.y + n.hitbox.y, w: n.hitbox.w, h: n.hitbox.h };
      for (const e of mundo.entidades) {
        if (!e.esProyectil || e.dueno.jugador === l.jugador) continue;
        const suCaja = e.hitbox();
        if (!suCaja || !rectsSeTocan(caja, suCaja)) continue;
        devolverProyectil(e, l);
        Sonido.reproducir('bloqueo');
        Efectos.chispas(e.x, e.y, n.color, 12);
        Efectos.texto(e.x, e.y - 18, '¡TOMÁ, TE LA DEVUELVO!', { tam: 18, color: n.color, vida: 40 });
      }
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
        l.especial.datos.accidente = !!def.accidente && !l.manchado && l.usosEspecial[l.especial.indice] > def.accidente.masDe;
        Efectos.texto(l.x + l.mira * 26, l.y - 70, def.textoSuelta || '¡PRRRT!', { tam: 24, color: '#b6f26a', vida: 40 });
        mundo.entidades.push(new NubeToxica(l, l.x + l.mira * 26, l.y - 46, l.mira, def.nube));
        // el chorro: bocanadas verdes que salen disparadas para atrás
        for (let i = 0; i < 9; i++) {
          Efectos.particula({ x: l.x + l.mira * 12, y: l.y - 42 + azar(-3, 3), vx: l.mira * azar(1, 3.4), vy: azar(-0.7, 0.4),
                              vida: azar(16, 30), tam: azar(7, 13), forma: 'humo', imagen: IMG_PEDO, giro: azar(-0.05, 0.05) });
        }
      }
      // EASTER EGG: demasiados pedos en un round... y se le escapó algo más.
      // Queda manchado hasta el final de la pelea (l.manchado no se borra entre rounds).
      if (l.especial.datos.accidente) {
        const g = f - def.preparacion - def.accidente.espera;
        if (g === 0) {
          l.manchado = true;
          Sonido.reproducir('vidrio');
          Efectos.sacudir(3, 10);
          Efectos.globo(l.x, l.y - 104, def.accidente.frase, 75);
        }
        return g >= def.accidente.duracion;
      }
      return f >= def.preparacion + def.recuperacion;
    },
  },

  // ---------------------------------------------------------- EMBESTIDA
  embestida: {
    iniciar(l, def) {
      if (def.grito) Efectos.texto(l.x, l.y - 110, def.grito, { tam: 20, color: def.colorGrito || '#ffe066', vida: 50 });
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

  // ---------------------------------------------------------- CANTO
  //  Raquel canta y sale una onda de sonido derecho para adelante.
  //  def.onda = { velocidad, alcance }: alcance = cuántas unidades recorre antes de apagarse
  canto: {
    iniciar(l, def) {
      if (def.textoCarga) Efectos.texto(l.x, l.y - 104, def.textoCarga, { tam: 16, vida: def.preparacion });
    },
    actualizar(l, def, f, mundo) {
      l.vx = 0;
      if (f === def.preparacion) {
        Sonido.reproducir(def.sonido || 'aire');
        Efectos.texto(l.x + l.mira * 30, l.y - 100, def.textoSuelta || '♪ ¡AAAH! ♪', { tam: 22, color: '#ffd6f2', vida: 40 });
        mundo.entidades.push(new OndaCanto(l, l.x + l.mira * (def.adelante || 26), l.y - (def.alto || 76), l.mira,
                                           def.onda, golpeConFuerza(l, def.golpe)));
      }
      return f >= def.preparacion + def.recuperacion;
    },
  },

  // ---------------------------------------------------------- FAMILIA
  //  Raquel llama a la familia. Un tercio para cada uno (como tirar un dado de 3):
  //   - "¡Ayudame pue, hijo!": entra Metralleta corriendo y revolea fernet
  //   - "¡Quirce, vení, hijo!": entra Quirce y hace uno de sus dos especiales (50% y 50%):
  //     tira los dos peluches seguidos, o el Triple Dash entero (si se lo bloquean, se corta)
  //   - silba: Rocky (el común) entra por detrás del rival con dos perros
  //  def.metralleta = { botellas: [{ frame, vx, alto }], golpe }
  //  def.quirce     = { llega, distanciaDash }   (los golpes son los de quirce.js)
  //  def.perros     = lista de perros como los de la Estampida de Rocky
  familia: {
    iniciar(l, def) {
      const d = l.especial.datos;
      d.quien = elegirAlAzar(['metralleta', 'quirce', 'perros']);
      if (d.quien === 'metralleta') Efectos.globo(l.x, l.y - 108, def.gritoHijo || '¡Ayudame pue, hijo!', 60);
      else if (d.quien === 'quirce') Efectos.globo(l.x, l.y - 108, def.gritoQuirce || '¡Vení, hijo!', 60);
      else Efectos.texto(l.x + l.mira * 10, l.y - 104, def.textoSilbido || '¡FIIIUUU!', { tam: 20, color: '#e8fbff', vida: 40 });
    },
    actualizar(l, def, f, mundo) {
      const d = l.especial.datos;
      l.vx = 0;
      const rival = mundo.rivalDe(l);
      if (d.quien === 'perros') {
        if (f === 8) Sonido.reproducir('ladrido');
        // entran desde atrás del rival y corren hacia Raquel (como la Estampida de Rocky)
        def.perros.forEach((perro, i) => {
          if (f === 14 + i * 12) {
            const direccion = rival.x > l.x ? -1 : 1;
            const xInicio = direccion === -1 ? CONFIG.ANCHO + 40 : -40;
            mundo.entidades.push(new PerroEstampida(l, xInicio, direccion, perro.apariencia, perro.nombre, golpeConFuerza(l, def.golpePerros)));
          }
        });
        return f >= def.duracionPerros;
      }
      // Quirce viene como un compañero (ver companero.js) y hace un especial suyo de verdad.
      // Raquel queda libre cuando él ya arrancó.
      if (d.quien === 'quirce') {
        // (no preguntamos por f === 0: si el especial sale cortando un golpe, arranca en el frame 1)
        if (!d.invitado) d.invitado = Companero.invitarAQuirce(mundo, l, def.quirce);
        return d.invitado.fase !== 'llega';
      }
      // Metralleta: entra corriendo desde atrás de Raquel, se para a su lado y revolea las
      // botellas. Es un Actor (no pelea, no le pueden pegar); lo que tira es de Raquel.
      const m = def.metralleta;
      if (!d.metra) {
        d.metra = new Actor(d.quien, l.x - l.mira * 150, l.mira);
        d.metra.estado = 'caminar';
        d.metraX = limitar(l.x - l.mira * 34, 15, CONFIG.ANCHO - 15);   // se pone atrás de ella
        mundo.entidades.push(d.metra);
        // Si a Raquel le pegan antes de que termine (o cuando ya tiró todo), el hijo
        // se va solo caminando por donde vino: le cambiamos el "actualizar" al Actor.
        const metra = d.metra;
        const lado = -l.mira;
        metra.actualizar = function () {
          this.frameEstado++;
          const sigue = l.estado === 'especial' && l.especial && l.especial.datos === d && !d.termino;
          if (sigue) return;
          this.frameEstado++;
          this.spriteForzado = null;
          this.estado = 'caminar';
          this.mira = lado;
          this.x += lado * 5;
          if (this.x < -60 || this.x > CONFIG.ANCHO + 60) this.vivo = false;
        };
      }
      const metra = d.metra;
      if (!metra) return true;
      metra.mira = rival.x > metra.x ? 1 : -1;
      if (f < m.llega) {
        metra.x = mezclar(l.x - l.mira * 150, d.metraX, suave(f / m.llega));
        metra.frameEstado += 2;
        return false;
      } else {
        metra.estado = 'quieto';
        const g = f - m.llega;
        // un dibujo por botella: derecha, izquierda, derecha (especial2_tira1, _tira2 y _tira3)
        const i = m.botellas.findIndex((b) => g >= b.frame && g < b.frame + 6);
        metra.spriteForzado = i >= 0 ? 'especial2_tira' + (i + 1) : null;
        m.botellas.forEach((b) => {
          if (g === b.frame) {
            Sonido.reproducir('aire');
            mundo.entidades.push(new Botella(l, metra.x + metra.mira * 14, CONFIG.SUELO - b.alto, b.vx * metra.mira, 0, golpeConFuerza(l, m.golpe), 0));
          }
        });
      }
      // Raquel queda libre apenas Metralleta tira la última; él se despide y se va solo
      if (f >= m.llega + m.botellas[m.botellas.length - 1].frame + 6) {
        Efectos.globo(metra.x, metra.y - 104, '¡Tomá, vieja!', 40);
        d.termino = true;
        return true;
      }
      return false;
    },
  },

  // ---------------------------------------------------------- ENAMORADAS
  //  Alca ve venir a sus tres enamoradas y sale corriendo asustado para el lado
  //  contrario al rival. Ellas entran juntas desde atrás del rival (persiguiendo a
  //  Alca), lo pasan por arriba y se van. Cuando ya no están, Alca vuelve aliviado
  //  por el mismo lado por el que se fue.
  //  Fases (en l.especial.datos.fase): 'huye' -> 'escondido' -> 'vuelve'
  //  def.huida = { velocidad }, def.vuelta = { velocidad, distancia }
  //  def.grupo = datos de las Enamoradas (ver entidades.js), def.golpe, def.salenEn
  enamoradas: {
    iniciar(l, def, mundo) {
      const d = l.especial.datos;
      const rival = mundo.rivalDe(l);
      d.fase = 'huye';
      d.lado = rival.x > l.x ? -1 : 1;     // se escapa para el lado contrario al rival
      d.borde = d.lado === -1 ? CONFIG.BORDE_IZQ : CONFIG.BORDE_DER;
      l.mira = d.lado;                      // le da la espalda al rival
      l.libreDeCamara = true;               // la cámara no lo frena: se puede ir de la pantalla
      Efectos.globo(l.x, l.y - 108, def.grito || '¡NO, OTRA VEZ ELLAS NO!', 50);
    },
    actualizar(l, def, f, mundo) {
      const d = l.especial.datos;
      const rival = mundo.rivalDe(l);
      // 1) Salen las tres desde atrás del rival, corriendo hacia donde se fue Alca
      if (f === def.salenEn) {
        const xInicio = d.lado === -1 ? CONFIG.ANCHO + 90 : -90;
        d.grupo = new Enamoradas(l, xInicio, d.lado, def.grupo, golpeConFuerza(l, def.golpe));
        mundo.entidades.push(d.grupo);
        Sonido.reproducir('aire');
      }
      if (d.fase === 'huye') {
        l.mira = d.lado;
        l.vx = d.lado * def.huida.velocidad;
        if (f % 6 === 0) Efectos.polvo(l.x - d.lado * 8, CONFIG.SUELO, 1);
        // Se esconde (no se ve y no le pueden pegar) cuando sale de lo que muestra la
        // cámara o llega a la punta del escenario.
        // (mientras huye la cámara no lo frena ni lo sigue: así se sale de la pantalla)
        const bordeCamara = d.lado === -1 ? Camara.x - 14 : Camara.x + Camara.ancho() + 14;
        const llegoCamara = d.lado === -1 ? l.x <= bordeCamara : l.x >= bordeCamara;
        if (Math.abs(l.x - d.borde) < 2 || llegoCamara) {
          d.fase = 'escondido';
          l.vx = 0;
          l.oculto = true;
        }
      } else if (d.fase === 'escondido') {
        l.vx = 0;
        // cuando ya se fueron (o por las dudas, si tardan mucho), vuelve
        const yaSeFueron = d.grupo && !d.grupo.vivo;
        if (yaSeFueron || f > def.maximo) {
          d.fase = 'vuelve';
          d.inicioVuelta = f;
          l.oculto = false;
          l.mira = -d.lado;                 // ahora mira para el medio
          // reaparece justo afuera de lo que se ve (por su lado) y entra caminando
          const afuera = d.lado === -1 ? Camara.x - 12 : Camara.x + Camara.ancho() + 12;
          l.x = limitar(afuera, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);
          l.libreDeCamara = true;           // mientras entra, la cámara no lo empuja
          Efectos.globo(l.x, l.y - 104, def.alivio || 'Uff... zafé.', 60);
        }
      } else {
        // 3) vuelve caminando aliviado hasta un poco adentro del escenario
        l.mira = -d.lado;
        l.vx = -d.lado * def.vuelta.velocidad;
        // camina hasta estar bien adentro de lo que se ve (o la distancia mínima)
        const adentro = d.lado === -1 ? l.x >= Camara.x + Camara.MARGEN + 30 : l.x <= Camara.x + Camara.ancho() - Camara.MARGEN - 30;
        if (f - d.inicioVuelta >= def.vuelta.distancia / def.vuelta.velocidad && (adentro || f - d.inicioVuelta > 240)) {
          l.vx = 0;
          l.libreDeCamara = false;
          l.mira = rival.x > l.x ? 1 : -1;
          return true;
        }
      }
      return false;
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

  // ---------------------------------------------------------- PELUCHES
  //  Quirce tiene las dos manos en los bolsillos y un peluche en cada una (2 cargas).
  //  El primero lo tira con una mano mientras la otra sigue guardada; el segundo, con la otra.
  //  def.peluche = { dibujo, alto, vx, vy, gravedad }
  peluches: {
    iniciar(l) {
      // la carga ya se gastó: si le queda una es el primer tiro, si no le queda ninguna es el segundo
      l.especial.datos.tiro = l.cargas[l.especial.indice] > 0 ? 1 : 2;
    },
    actualizar(l, def, f, mundo) {
      l.vx = 0;
      if (f === def.preparacion) {
        const p = def.peluche;
        Sonido.reproducir('aire');
        mundo.entidades.push(new Peluche(l, l.x + l.mira * 24, l.y - 66, p.vx * l.mira, p.vy, p.gravedad, golpeConFuerza(l, def.golpe), p));
      }
      return f >= def.preparacion + def.recuperacion;
    },
  },

  // ---------------------------------------------------------- COMBO DE DASHES
  //  1) Dash contra el rival. Si pega, el rival sale para arriba y se abre una VENTANA:
  //     def.ventana frames para volver a apretar el botón.
  //  2) Si apretó a tiempo: sube con otro dash y lo baja de un remate con las dos manos.
  //     Se abre otra ventana.
  //  3) Si apretó a tiempo de nuevo: baja con un dash de rodilla y termina el combo.
  //  Si arranca en el AIRE (def.enElAire), el primer dash sale en diagonal hacia donde esté el rival, y
  //  cuando pega agrega solo una patada que lo manda para arriba (fase 'patada'). Después sigue igual.
  //  Fases (en l.especial.datos.fase): 'dash1' -> 'espera' -> 'dash2' -> 'espera' -> 'dash3' -> 'fin'
  //  Los golpes 2 y 3 no se pueden bloquear: el premio es apretar a tiempo.
  comboDash: {
    iniciar(l, def, mundo) {
      Object.assign(l.especial.datos, { fase: 'dash1', paso: 1, desde: 0, ventana: null, porAire: l.enAire, giro: 0 });
      if (l.enAire) l.mira = mundo.rivalDe(l).x >= l.x ? 1 : -1;   // en el aire no se da vuelta solo
      Sonido.reproducir('aire');
    },
    actualizar(l, def, f, mundo) {
      const d = l.especial.datos;
      const rival = mundo.rivalDe(l);
      const g = f - d.desde;             // frames que lleva esta fase
      const pasarA = (fase) => { d.fase = fase; d.desde = f; };
      // quieto en el aire: esta velocidad para arriba es justo lo que le saca la gravedad en este frame
      const flotar = () => { l.vx = 0; if (l.enAire) l.vy = -CONFIG.GRAVEDAD; };
      const abrirVentana = () => { pasarA('espera'); d.ventana = d.paso; };
      l.golpeEspecial = null;

      if (d.fase === 'dash1') {
        if (g < def.preparacion) { flotar(); return false; }
        if (g === def.preparacion && l.enAire) {
          // apunta a donde está el rival en este momento (atan2 = el ángulo de esa diagonal)
          const angulo = Math.atan2(rival.y - l.y, Math.max(1, Math.abs(rival.x - l.x)));
          d.vx = Math.cos(angulo) * def.dash.velocidad;
          d.vy = Math.sin(angulo) * def.dash.velocidad;
          d.giro = limitar(angulo / GRADOS, -45, 45);              // para inclinar el dibujo
        }
        if (g < def.preparacion + def.dash.duracion) {
          l.vx = l.mira * (l.enAire ? d.vx : def.dash.velocidad);
          if (l.enAire) l.vy = d.vy - CONFIG.GRAVEDAD;             // (la física le suma la gravedad después)
          else d.giro = 0;                                         // tocó el piso: sigue derecho
          l.dejaRastro = true;
          l.golpeEspecial = {
            hitbox: def.hitbox,
            golpe: golpeConFuerza(l, d.porAire ? def.aire.dash : def.golpes[0]),
            alConectar: (victima) => {
              l.vx = 0;
              if (victima.estado !== 'volando' || victima.vida <= 0) pasarA('fin');   // se lo cubrió (o ya cayó)
              else if (d.porAire) { d.xInicio = l.x; d.yInicio = l.y; pasarA('patada'); }
              else abrirVentana();
            },
          };
          return false;
        }
        l.vx *= 0.7;
        if (l.enAire) { d.toco = g; return false; }                // si falló en el aire, se recupera recién en el piso
        return g >= (d.toco || def.preparacion + def.dash.duracion) + def.recuperacionFalla;
      }

      // Solo en el aire: se le pone abajo y lo patea para arriba (sale sola, no hay que apretar nada)
      if (d.fase === 'patada') {
        const k = Math.min(1, g / def.aire.viaje);
        l.x = mezclar(d.xInicio, limitar(rival.x - l.mira * 24, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER), k);
        l.y = mezclar(d.yInicio, Math.min(CONFIG.SUELO - 1, rival.y + 8), k);
        l.enAire = true;
        flotar();
        if (k < 1) return false;
        // sube hasta def.aire.altura, sin importar a qué altura le pegó (así no se va de la pantalla)
        const sube = Math.max(30, rival.y - (CONFIG.SUELO - def.aire.altura));
        const golpe = golpeConFuerza(l, Object.assign({}, def.aire.patada, { lanza: Math.sqrt(2 * CONFIG.GRAVEDAD * sube) }));
        const caja = { x: rival.x - 10, y: rival.y - 40, w: 20, h: 30 };
        const resultado = rival.recibirGolpe(golpe, l);
        mundo.efectosDeGolpe(resultado, golpe, caja, caja);
        if (resultado !== 'nada') Efectos.texto(rival.x, rival.y - 90, golpe.texto, { tam: 24, color: '#bff3ff', vida: 30 });
        if (resultado !== 'nada' && rival.vida > 0) abrirVentana();
        else pasarA('fin');
        return false;
      }

      if (d.fase === 'espera') {
        flotar();
        if (g % 6 === 0) Efectos.particula({ x: l.x + azar(-12, 12), y: l.y - azar(20, 80), vx: 0, vy: -0.6, vida: 16, color: '#bff3ff', tam: 3, forma: 'estrella' });
        // (el compañero que viene a ayudar no tiene quien le apriete los botones: lo encadena solo)
        const apreto = l.sinControl ? g === 8 : mundo.controlesActivos && Entrada.apreto(l.jugador, 'especial' + (l.especial.indice + 1));
        if (apreto && rival.vida > 0) {
          d.paso++;
          d.ventana = null;
          d.xInicio = l.x; d.yInicio = l.y;
          if (rival.estado === 'caido') rival.frameEstado = 0;   // que no se levante justo antes del rodillazo
          pasarA('dash' + d.paso);
          Sonido.reproducir('aire');
        } else if (g >= def.ventana) {
          d.ventana = null;
          pasarA('fin');                 // se le pasó: hasta acá llegó el combo
        }
        return false;
      }

      if (d.fase === 'dash2' || d.fase === 'dash3') {
        // va derechito hasta donde está el rival (que se sigue moviendo) en pocos frames
        const k = Math.min(1, g / def.viaje);
        const xFin = limitar(rival.x - l.mira * 20, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);
        // el remate, desde un poco más arriba (con tope, para que no se vaya de la pantalla)
        const yFin = d.fase === 'dash2' ? Math.max(CONFIG.SUELO - 74, rival.y - 14) : CONFIG.SUELO - 1;
        l.x = mezclar(d.xInicio, xFin, k);
        l.y = mezclar(d.yInicio, yFin, k);
        l.enAire = true;
        flotar();
        l.dejaRastro = true;
        if (k < 1) return false;
        const golpe = golpeConFuerza(l, def.golpes[d.paso - 1]);
        const caja = { x: rival.x - 10, y: rival.y - 50, w: 20, h: 40 };
        const resultado = rival.recibirGolpe(golpe, l);
        mundo.efectosDeGolpe(resultado, golpe, caja, caja);
        if (resultado !== 'nada') Efectos.texto(rival.x, rival.y - 90, golpe.texto, { tam: 28, color: '#bff3ff', vida: 40 });
        if (d.paso === 2 && resultado !== 'nada' && rival.vida > 0) abrirVentana();
        else pasarA('fin');
        return false;
      }

      // 'fin': cae (si estaba en el aire) y se recupera
      if (l.enAire) { l.vx = 0; d.desde = f; return false; }
      l.vx *= 0.7;
      return g >= def.recuperacion;
    },
  },

  // ---------------------------------------------------------- TIJERAS
  //  Charlie salta derecho hacia el rival con una tijera en cada mano y, en el aire,
  //  tira def.cortes tijeretazos cruzando los brazos (cada corte puede pegar una vez).
  tijeras: {
    iniciar(l) { l.especial.datos.cortes = 0; },
    actualizar(l, def, f) {
      const d = l.especial.datos;
      l.golpeEspecial = null;
      if (f < def.preparacion) { l.vx = 0; return false; }
      if (f === def.preparacion) {
        Sonido.reproducir('salto');
        l.vx = l.mira * def.vx;
        l.vy = -def.salto;
        l.enAire = true;
      }
      if (l.enAire) {
        // cada "cadaCorte" frames, un tijeretazo nuevo (que puede volver a pegar)
        const g = f - def.preparacion;
        const corte = Math.floor(g / def.cadaCorte);
        if (corte < def.cortes && corte !== d.ultimo) {
          d.ultimo = corte;
          l.conecto = false;
          Sonido.reproducir('aire');
          Efectos.texto(l.x + l.mira * 26, l.y - 70 - corte * 6, '¡TIC!', { tam: 14, color: '#e8f6ff', vida: 18 });
        }
        // cuando pega, frena en el aire para que los demás cortes también le lleguen
        if (corte < def.cortes) l.golpeEspecial = { hitbox: def.hitbox, golpe: golpeConFuerza(l, def.golpe), alConectar: () => { l.vx *= 0.15; } };
        return false;
      }
      if (!d.aterrizo) { d.aterrizo = f; l.vx = 0; Efectos.polvo(l.x, CONFIG.SUELO, 5); }
      return f >= d.aterrizo + def.recuperacion;
    },
  },

  // ---------------------------------------------------------- LEROY
  //  Entra Leroy (el perro de Charlie) corriendo desde atrás de Charlie. Charlie lo
  //  quiere frenar de la correa y sale volando atrás, asustado. Leroy tira al rival
  //  y sigue de largo; Charlie se suelta y cae de pie, secándose el sudor.
  //  Fases: 'llega' (viene Leroy) -> 'vuela' (Charlie colgado de la correa) -> 'cae'
  //  def.perro = apariencia del perro, def.golpe, def.velocidad, def.sueltaDespues
  leroy: {
    iniciar(l, def, mundo) {
      const d = l.especial.datos;
      d.fase = 'llega';
      d.lado = l.mira;                                     // Leroy corre hacia el rival
      const xInicio = d.lado === 1 ? Camara.x - 40 : Camara.x + Camara.ancho() + 40;
      d.perro = new PerroEstampida(l, xInicio, d.lado, Object.assign({}, def.perro, { velocidad: def.velocidad }), 'Leroy', golpeConFuerza(l, def.golpe));
      mundo.entidades.push(d.perro);
      Sonido.reproducir('ladrido');
      Efectos.globo(l.x, l.y - 104, def.grito || '¡LEROY, NO!', 50);
    },
    actualizar(l, def, f, mundo) {
      const d = l.especial.datos;
      const perro = d.perro;
      const rival = mundo.rivalDe(l);
      l.vx = 0;
      if (d.fase === 'llega') {
        // cuando Leroy lo alcanza, agarra la correa y sale volando
        if ((perro.x - l.x) * d.lado >= 0) {
          d.fase = 'vuela';
          d.inicioVuelo = f;
          l.libreDeCamara = true;
          l.mira = d.lado;
          Efectos.texto(l.x, l.y - 96, '¡AAAAAH!', { tam: 20, color: '#ffe066', vida: 40 });
        }
        return f > 240;            // por las dudas
      }
      if (d.fase === 'vuela') {
        // va colgado atrás del perro, en el aire
        l.x = limitar(perro.x - d.lado * def.largoCorrea, CONFIG.BORDE_IZQ, CONFIG.BORDE_DER);
        l.y = CONFIG.SUELO - def.altoVuelo - Math.sin(f * 0.5) * 2;
        if (f % 4 === 0) Efectos.particula({ x: l.x - d.lado * 20, y: l.y + 6, vx: -d.lado, vy: 0, vida: 12, color: '#e8fbff', tam: 2 });
        // se suelta cuando Leroy ya pasó al rival (o llegó al borde)
        const pasoRival = (perro.x - rival.x) * d.lado > def.sueltaDespues;
        const borde = d.lado === 1 ? perro.x > CONFIG.BORDE_DER - 10 : perro.x < CONFIG.BORDE_IZQ + 10;
        if (pasoRival || borde || f - d.inicioVuelo > 120) {
          d.fase = 'cae';
          d.vy = 0;
        }
        return false;
      }
      // cae de pie
      if (!d.aterrizo) {
        d.vy += CONFIG.GRAVEDAD;
        l.y = Math.min(CONFIG.SUELO, l.y + d.vy);
        if (l.y >= CONFIG.SUELO) {
          d.aterrizo = f;
          l.libreDeCamara = false;
          Efectos.polvo(l.x, CONFIG.SUELO, 6);
          Efectos.globo(l.x, l.y - 100, def.alivio || 'Uff...', 50);
        }
        return false;
      }
      return f >= d.aterrizo + def.recuperacion;
    },
  },
};
