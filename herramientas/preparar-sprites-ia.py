# ============================================================
#  preparar-sprites-ia.py  -  convierte dibujos de la IA en cuadros de sprite
# ============================================================
#  La IA nos da a Metralleta sobre un fondo MAGENTA liso. Este script:
#    1) borra el fondo magenta (lo hace transparente)
#    2) recorta al personaje
#    3) lo achica al tamaño del juego (unos 168 px de alto = 2 px por unidad)
#    4) lo pega en un cuadro de 320x240 con los PIES en (160, 232)
#       (en x se centra el TORSO, así una piña no "corre" al personaje)
#    5) le pone un contorno oscuro de 1 px (estilo pixel art)
#  Uso:  python herramientas/preparar-sprites-ia.py assets/sprites/metralleta-lopez/
#  Lee las imágenes de <carpeta>/_originales-ia/ y escribe los .png en <carpeta>.
#  Para sumar una pose nueva: guardala en _originales-ia/ y agregala a la tabla POSES.
import sys, os
import numpy as np
from PIL import Image

CARPETA = sys.argv[1]
ORIG = os.path.join(CARPETA, '_originales-ia')
PERSONAJE = os.path.basename(os.path.normpath(CARPETA))   # 'metralleta-lopez', 'rocky'...

# Tabla de cada personaje: archivo original -> (nombre de salida, cómo escalarlo)
#   'alto'  = que mida ALTO de alto
#   número  = alto que tenía el personaje PARADO en esa tanda de imágenes
#             (así todas las poses de la tanda quedan a la misma escala)
#   ('ancho', n) = que mida n de ancho (para cuando está acostado)
#   ('altoFijo', n) = que mida n de alto (para los perros chicos)
#   ('cuadro', n) = una imagen CON su fondo (no se borra el magenta), de n de ancho, con
#             borde blanco, como una foto pegada (el emote "Meme" de Alca)
#   ('suelto', n) = un objeto recortado justo, sin cuadro ni pies, de n de alto (los peluches)
#   ('escalaDe', 'otra_pose') = la misma escala que otra pose ya hecha
#             (para el 2do cuadro de una carrera: así el perro no cambia de tamaño)
ALTO_MIKU = 560      # alto de Miku parada en los originales de la reventada de Quirce (más número = más chiquita)
PARADO_V2 = 554      # alto de Metralleta parado en los originales v2 (416x624)
AJUSTE_ROCKY = {'rasguno_arriba': 1.15, 'salto': 1.16, 'golpeado': 1.08, 'bateo': 1.08,
                'batazo_cargando': 1.13, 'batazo_final': 1.08, 'batazo_terminado': 1.08,
                'patada': 1.05, 'victoria': 1.09, 'perreo': 1.05, 'perreo2': 1.05}
# En algunas poses Gemini le dibujó la cabeza más chica o la mancha del pecho más grande que en la
# guardia. Lupa: (x, y del centro en el original, cuánto agranda, radio de la lupa, radio donde termina)
LUPAS_ROCKY = {
    'batazo_cargando': [(200, 145, 1.10, 62, 110)],
    'batazo_final': [(155, 115, 1.12, 62, 110)],
    'batazo_terminado': [(150, 115, 1.12, 62, 110)],
    'bateo': [(150, 115, 1.10, 62, 110)],
    'golpeado': [(182, 190, 0.75, 28, 48), (130, 95, 1.15, 62, 110)],
    'patada': [(185, 95, 1.14, 62, 110)],
    'rasguno_arriba': [(217, 245, 0.72, 34, 58), (203, 148, 1.18, 55, 100)],
    'salto': [(235, 238, 0.75, 30, 46), (240, 143, 1.09, 60, 100)],
    'tacle_hombro': [(273, 243, 0.72, 32, 55)],
    'victoria': [(243, 230, 0.75, 32, 55), (220, 125, 1.13, 60, 105)],
}

PERSONAJES = {
    'metralleta-lopez': {
        'alto': 168,      # alto del personaje parado, en píxeles del sprite
        'poses': [
            # Tanda del 22/12 (archivos v2_*): Metralleta redibujado con la cara más parecida a Lautaro.
            # La tanda vieja sigue guardada en _originales-ia/, con los nombres sin "v2_".
            ('v2_guardia.png', 'guardia_1', 'alto'),
        ] + [('v2_' + archivo + '.png', nombre, PARADO_V2) for archivo, nombre in [
            ('caminar', 'caminar_1'), ('agachado', 'agachado_1'), ('salto', 'salto_1'), ('bloqueo', 'bloqueo_1'),
            ('golpe1', 'golpe1_1'), ('golpe2', 'golpe2_1'), ('golpe3', 'golpe3_1'), ('patada', 'patada_1'),
            ('golpeAgachado', 'golpeAgachado_1'), ('barrida', 'patadaAgachada_1'), ('golpeado', 'golpeado_1'),
            ('estornudo_carga', 'especial1_1'), ('estornudo_suelta', 'especial1_2'),
            ('estornudo_risa1', 'estornudo_risa1'), ('estornudo_risa2', 'estornudo_risa2'),
            # fernet: tira con la derecha (y ya tiene otra en la izquierda), con la izquierda y otra vez con la derecha
            ('agarra', 'especial2_1'), ('tira2_izquierda', 'especial2_tira1'), ('tira1', 'especial2_tira2'), ('tira3', 'especial2_tira3'),
            ('entrada', 'entrada_1'), ('birra', 'emote1_1'), ('brazos', 'emote2_1'), ('victoria', 'victoria_1'),
            ('corona', 'corona_caminando_1'),   # le lleva la corona a Raquel
            # reventada: chifla con la remera negra y después sigue con la azul y amarilla
            ('chiflido', 'fatality_chiflido'), ('senia', 'fatality_senia'), ('grito', 'fatality_grito'),
            ('fcarga', 'fatality_carga'), ('fachu', 'fatality_achu'), ('nariz', 'fatality_limpia_nariz'),
        ]] + [
            ('v2_culazo_giro.png', 'culazo_giro_1', 520), ('v2_culazo.png', 'culazo_1', 520),   # se da vuelta y pega
            ('v2_acariciando.png', 'acariciando_1', 680),   # Gemini lo dibujó más grande que a los demás
            ('v2_tumbado.png', 'tumbado_1', ('ancho', 160)),
            ('v2_botella.png', 'botella_fernet', ('suelto', 112)),   # la que vuela (con él guiñando el ojo en la etiqueta)
        ],
        # Versiones con la camiseta azul y amarilla (se pintan solas a partir de otra pose)
        'boca': [],   # (antes: pintaba la camiseta azul y amarilla por código; ver camiseta_boca)
    },
    'rocky': {
        'alto': 192,      # un 15% más alto que Metralleta
        # Gemini dibujó algunas poses con el cuerpo más chico: las agrandamos para que
        # Rocky tenga el mismo tamaño en todos los movimientos (1.0 = igual que la guardia)
        'poses': [(n + '.png', n + '_1', round(508 / AJUSTE_ROCKY.get(n, 1.0))) for n in [
            'guardia', 'caminar', 'agachado', 'salto', 'bloqueo', 'rasguno1', 'rasguno2', 'rasguno_arriba',
            'patada', 'tacle_hombro', 'aullido', 'golpeado', 'tumbado', 'perreo', 'jueguitos', 'bateo',
            'victoria', 'agachado_rasguno', 'barrida', 'recien_transformado', 'poniendose_anteojos',
            'batazo_cargando', 'batazo_terminado', 'batazo_final', 'perreo2', 'jueguitos_pies', 'jueguitos_rodilla']] + [
            # Rocky común (chiquito, en 4 patas) y los perros de la estampida
            ('rocky_chico_feliz1.png', 'chico_feliz_1', ('altoFijo', 80)),
            ('rocky_chico_feliz2.png', 'chico_feliz_2', ('altoFijo', 80)),
            ('rocky_chico_caminar.png', 'chico_caminar_1', ('altoFijo', 80)),
            ('rocky_chico_comiendo.png', 'chico_comiendo_1', ('altoFijo', 71)),
            ('perro_nala.png', 'jauria_nala', ('altoFijo', 96, 0.9)),   # apenas más alta que la China y más flaca
            ('perro_shulei.png', 'jauria_shulei', ('altoFijo', 66)),
            ('perro_china.png', 'jauria_china', ('altoFijo', 88)),
            # 2do cuadro de la carrera de cada perro (misma escala que el 1ro) y Rocky común corriendo
            ('perro_nala2.png', 'jauria_nala_2', ('escalaDe', 'jauria_nala', 0.9)),
            ('perro_shulei2.png', 'jauria_shulei_2', ('escalaDe', 'jauria_shulei')),
            ('perro_china2.png', 'jauria_china_2', ('escalaDe', 'jauria_china')),
            ('rocky_chico_corre1.png', 'chico_corre_1', ('altoFijo', 72)),
            ('rocky_chico_corre2.png', 'chico_corre_2', ('escalaDe', 'chico_corre_1')),
        ],
        'boca': [],
        'lupas': {n + '_1': lupas for n, lupas in LUPAS_ROCKY.items()},
        # todas estas quedan con la misma luz y el mismo negro que la guardia (la primera de la lista)
        'igualar': [n + '_1' for n in [
            'guardia', 'caminar', 'agachado', 'salto', 'bloqueo', 'rasguno1', 'rasguno2', 'rasguno_arriba',
            'patada', 'tacle_hombro', 'aullido', 'golpeado', 'tumbado', 'perreo', 'jueguitos', 'bateo',
            'victoria', 'agachado_rasguno', 'barrida', 'recien_transformado', 'poniendose_anteojos',
            'batazo_cargando', 'batazo_terminado', 'batazo_final', 'perreo2', 'jueguitos_pies', 'jueguitos_rodilla']],
    },
    'alca': {
        'alto': 164,      # un poquito más bajo que Metralleta (y menos atlético)
        'poses': [
            ('guardia.png', 'guardia_1', 'alto'),
        ] + [(archivo + '.png', nombre, 507) for archivo, nombre in [
            ('caminar', 'caminar_1'), ('agachado', 'agachado_1'), ('salto', 'salto_1'), ('bloqueo', 'bloqueo_1'),
            ('golpe1_jab', 'golpe1_1'), ('golpe2_revoleo', 'golpe2_1'), ('golpe3_gancho', 'golpe3_1'),
            ('patada', 'patada_1'), ('golpe_agachado', 'golpeAgachado_1'), ('golpeado', 'golpeado_1'),
            ('especial2_agarre_gancho', 'especial2_1'), ('especial2_cross_final', 'especial2_2'),
            ('entrada_rascandose', 'entrada_1'), ('victoria_ahi_tenes', 'victoria_1'),
            # reventada: caña con ruda, se transforma y saca el machete
            ('fatality_toma_cana', 'fatality_cana'), ('fatality_tira_botella', 'fatality_tira'),
            ('fatality_transformado_machete', 'fatality_machete'), ('fatality_machetazo1', 'fatality_corte1'),
            ('fatality_machetazo2', 'fatality_corte2'), ('fatality_pina_final', 'fatality_pina'),
            ('fatality_ahi_tenes', 'fatality_ahi_tenes'),
            # emotes, entrada y la preparación de la palomita
            ('palomazo_preparando', 'especial1_prepara'), ('sombra_ush', 'emote1_1'),
            ('peluca_guino', 'emote2_1'), ('peluca_sacando', 'emote2_2'),   # (el emote viejo: ya no se usa)
            ('eructo_aire', 'eructo_aire'), ('eructo', 'eructo_1'), ('sin_aire', 'sin_aire_1'),
            ('entrada_rasca_a', 'entrada_2'), ('entrada_rasca_b', 'entrada_3'),
        ]] + [
            # la remontada: guardia con cara seria, peinándose con las dos manos (2 cuadros) y arrodillado (parado mide 665 px).
            # Los v2_* (26/12) tienen la cara según las fotos de Alca; los viejos siguen en _originales-ia/ sin el "v2_".
            ('v2_serio_guardia.png', 'guardia_1_serio', 665), ('v2_peina.png', 'peina_1', 665), ('peina2.png', 'peina_2', 665),
            ('v2_arrodillado.png', 'arrodillado_1', 665),
            ('barrida.png', 'patadaAgachada_1', ('altoFijo', 96)),
            ('ko_tumbado.png', 'tumbado_1', ('ancho', 158)),
            ('especial1_palomazo.png', 'especial1_1', ('ancho', 176)),
            # emote "Meme" (una de las dos, 50% y 50%): sentado gritándole al libro / consumido en la cama
            ('meme_libro.png', 'meme_grito', ('altoFijo', 120)),
            ('puerta_ocupado.png', 'ocupado_1', ('altoFijo', 196)),   # la puerta del baño del emote "¡Ocupado!"
            ('meme_cama.png', 'meme_viejo', ('ancho', 190)),
            # especial "Las Enamoradas": huye asustado (2 cuadros), vuelve aliviado, y ellas tres juntas
            ('huye1.png', 'huye_1', 507), ('huye2.png', 'huye_2', ('escalaDe', 'huye_1')),
            ('vuelve_aliviado.png', 'vuelve_1', 507),
            ('enamoradas1.png', 'enamoradas_1', ('altoFijo', 150)),
            ('enamoradas2.png', 'enamoradas_2', ('escalaDe', 'enamoradas_1')),
        ],
        'grandes': ['enamoradas_1', 'enamoradas_2'],   # las tres juntas no entran en el cuadro normal
        'boca': [],
    },
    'ignasape19': {
        'alto': 166,      # 2 cm más bajo que Metralleta (y más marcado)
        # originales a la mitad: parado mide ~512 px. Las apaisadas (acostado, barrida, choque) aparte.
        'poses': [(archivo + '.png', nombre, 512) for archivo, nombre in [
            ('guardia_base', 'guardia_1'), ('caminar', 'caminar_1'),
            ('salto', 'salto_1'), ('bloqueo', 'bloqueo_1'), ('golpe1', 'golpe1_1'), ('golpe2_gancho', 'golpe2_1'),
            ('patada_futbol', 'patada_1'), ('golpe_agachado', 'golpeAgachado_1'), ('golpeado', 'golpeado_1'),
            ('emote_67_A', 'emote1_1'), ('emote_67_B', 'emote1_2'),
            ('mancuerna_suelta', 'especial1_1'), ('especial_pedo', 'especial2_1'),
            ('seleccion_musculo', 'seleccion_1'), ('entrada_insulina', 'entrada_1'),
            # Los v3_* de la reventada (26/12): cara de enojado según sus fotos, colorado y con la vena hinchada.
            # Los anteriores siguen guardados en _originales-ia/: los "v2_" (23/12) y los que no tienen "v".
            ('v3_reventada_bue_furioso', 'fatality_bue'), ('v3_reventada_insulinas', 'fatality_insulinas'),
            ('victoria_glucosa', 'victoria_1'),
            # poses nuevas (mano vacía al tirar): si todavía no están, el juego usa las de arriba
            ('boe_no', 'boe_no_1'),        # easter egg: se agarra la cola con las dos manos
            ('mortal_bolita', 'mortal_1'), ('mortal_patada', 'mortal_2'),   # la patada en el aire
            ('vertical_arriba', 'vertical_1'),   # flexiones parado de manos
            ('pedo_triste', 'pedo_triste_1'),   # los pedos después del easter egg: triste y avergonzado
            ('mancuerna_carga', 'especial1_carga'),
            ('v3_insulina_tiro1', 'fatality_insulina1'), ('v3_insulina_tiro2', 'fatality_insulina2'), ('v3_insulina_tiro3', 'fatality_insulina3'),
            ('v3_barra_sobre_cabeza', 'fatality_barra_arriba'), ('v3_barra_lanzada', 'fatality_barra_lanzada'),
        ]] + [
            ('agachado.png', 'agachado_1', round(512 * 1.2)),   # Gemini lo dibujó un 20% más grande que parado
            # en el press militar Gemini lo dibujó más chico (para que entre la barra): lo agrandamos un 17%
            ('press_militar_pecho.png', 'emote2_1', round(512 / 1.17)),
            ('press_militar_arriba.png', 'emote2_2', round(512 / 1.17)),
            ('v3_barra_agarra_piso.png', 'fatality_barra_piso', round(512 * 1.28)),   # Gemini lo dibujó más grande
            ('barrida.png', 'patadaAgachada_1', ('altoFijo', 90)),
            ('tackle.png', 'tackle_1', ('altoFijo', 104)),
            ('vertical_abajo.png', 'vertical_2', round(512 * 1.12)),   # Gemini le estiró el torso: achicado queda más abajo que el otro
            ('ko_tumbado.png', 'tumbado_1', ('ancho', 160)),
            ('v3_reventada_super_choque.png', 'fatality_choque', ('altoFijo', 124)),
        ],
        'boca': [],
        # Borrar lo que ya viene "volando" en el dibujo (la mancuerna, las insulinas): eso lo dibuja
        # el juego, así no se ven dos. Rectángulo (x1, y1, x2, y2) en el cuadro de 320x240;
        # adentro se borra todo lo que no sea piel (así la mano queda).
        'borrar': {'fatality_insulinas': (197, 78, 228, 114)},
    },
    'raquel': {
        'alto': 164,      # 1,78 m, como Alca
        # originales de Gemini a 864x1152: parada mide ~1022 px. Todas a la misma escala.
        'poses': [(archivo + '.png', nombre, 1022) for archivo, nombre in [
            ('guardia_base', 'guardia_1'), ('caminar', 'caminar_1'), ('agachada', 'agachado_1'),
            ('salto', 'salto_1'), ('bloqueo', 'bloqueo_1'), ('golpe1_cuchillazo', 'golpe1_1'),
            ('golpe2_cruce', 'golpe2_1'), ('patada', 'patada_1'), ('patada_aerea_diagonal', 'patadaAire_1'),
            ('golpe_agachada', 'golpeAgachado_1'), ('golpeada', 'golpeado_1'),
            ('emote_samba_A', 'emote1_1'), ('emote_samba_B', 'emote1_2'), ('emote_ejem', 'emote2_1'),
            ('especial_canto', 'especial1_1'), ('especial_ayudame_hijo', 'especial2_hijo'),
            ('especial_silbido', 'especial2_silbido'), ('reventada_celular', 'fatality_celular'),
            ('seleccion', 'seleccion_1'),   # posa cuando la eligen
        ]] + [
            ('barrida.png', 'patadaAgachada_1', ('altoFijo', 97)),
            ('ko_tumbada.png', 'tumbado_1', ('altoFijo', 58)),
            # sentada en el trono: a la misma escala que las de pelea
            ('victoria_trono.png', 'victoria_1', 1022),
            # la entrada montada en Rocky gigante (en 4 patas): ella del mismo tamaño que en la pelea
            ('entrada_rocky_llegando.png', 'entrada_1', ('altoFijo', 160)),
            ('entrada_rocky_beso.png', 'entrada_2', ('altoFijo', 148)),
            # windsurf: con la vela no entra en el cuadro de 320x240 -> cuadro GRANDE (ver 'grandes')
            ('reventada_windsurf.png', 'fatality_windsurf', ('altoFijo', 333)),
            ('reventada_sonrisa_final.png', 'fatality_sonrisa', ('altoFijo', 333)),
        ],
        'boca': [],
        # Estas van en un cuadro más grande (480x400, pies en 240,392). En el .js: sprites.anclas
        'grandes': ['fatality_windsurf', 'fatality_sonrisa'],
    },
    'quirce': {
        'alto': 168,      # mide como Metralleta (1,80), pero es el más flaco
        # originales de Gemini a la mitad (432x576): parado mide ~505 px. Todas a la misma escala.
        'poses': [(archivo + '.png', nombre, 505) for archivo, nombre in [
            ('guardia', 'guardia_1'), ('caminar', 'caminar_1'), ('agachado', 'agachado_1'),
            ('salto', 'salto_1'), ('bloqueo', 'bloqueo_1'), ('golpeado', 'golpeado_1'),
            ('golpe1', 'golpe1_1'), ('golpe2', 'golpe2_1'), ('golpeAgachado', 'golpeAgachado_1'),
            ('patada', 'patada_1'), ('patadaAire', 'patadaAire_1'), ('patadaAgachada', 'patadaAgachada_1'),
            ('entrada_sacude', 'entrada_1'), ('entrada_sacude_2', 'entrada_3'), ('entrada_peina', 'entrada_2'),
            ('emote_pelota_1', 'emote1_1'), ('emote_pelota_2', 'emote1_2'), ('emote_dab', 'emote2_1'),
            ('especial_mezcla', 'especial1_mezcla'), ('especial_roja', 'especial1_roja'),
            ('especial_verde', 'especial1_verde'), ('especial_violeta', 'especial1_violeta'),
            ('especial_setup', 'especial2_1'),
            ('reventada_coctelera', 'fatality_coctelera'), ('reventada_coctelera_2', 'fatality_coctelera2'),
            ('reventada_coctelera_3', 'fatality_coctelera3'), ('reventada_toma', 'fatality_toma'),
            ('reventada_runa', 'fatality_runa'),
            ('reventada_portal_1', 'fatality_portal1'), ('reventada_portal_2', 'fatality_portal2'),
            ('reventada_salto', 'fatality_salto'), ('reventada_corte_1', 'fatality_corte1'),
            ('reventada_corte_2', 'fatality_corte2'), ('reventada_golpe_final', 'fatality_final'),
            ('pose_final', 'fatality_pose'), ('seleccion', 'seleccion_1'),
            # rework (21/12): dashes con el pelo invertido, peluches y la reventada con Miku
            ('dash_adelante', 'dashAdelante_1'), ('dash_atras', 'dashAtras_1'), ('patada_dash', 'patadaDash_1'),
            ('dash_remate', 'dash_remate'), ('dash_rodilla', 'dash_rodilla'),
            ('peluche_bolsillos', 'peluche_bolsillos'), ('peluche_tira1', 'peluche_tira1'), ('peluche_tira2', 'peluche_tira2'),
            ('fatality_senala', 'fatality_senala'), ('fatality_prepara', 'fatality_prepara'), ('fatality_miku', 'fatality_miku'),
        ]] + [
            # Miku (todas a la misma escala) y los peluches (sueltos: los dibuja Sprites.dibujarSuelto)
            ('miku_pose.png', 'miku_pose', ALTO_MIKU), ('miku_cae1.png', 'miku_cae1', ALTO_MIKU),
            ('miku_cae2.png', 'miku_cae2', ALTO_MIKU), ('miku_aterriza.png', 'miku_aterriza', ALTO_MIKU),
            ('peluche_miku.png', 'peluche_miku', ('suelto', 60)), ('peluche_teto.png', 'peluche_teto', ('suelto', 248)),
            ('tumbado.png', 'tumbado_1', ('ancho', 160)),
            # silla gamer + escritorio con rueditas: apaisada (672x378), ahí Quirce sale más chico
            ('especial_setup_silla.png', 'especial2_silla', 326),
        ],
        'boca': [],
        # con la espada gigante no entran en 320x240 -> cuadro grande (480x400, pies en 240,392)
        'grandes': ['fatality_portal1', 'fatality_portal2', 'fatality_salto', 'fatality_corte1',
                    'fatality_corte2', 'fatality_final', 'fatality_pose',
                    'miku_pose', 'miku_cae1', 'miku_cae2', 'miku_aterriza'],
        # la poción de la vida (aura roja) pintada de otros colores: (de, a, vuelta en la rueda de colores)
        'tenir': [('especial1_roja', 'pocion_velocidad', 0.53), ('especial1_roja', 'pocion_fuerza', 0.11)],
    },
    'ayudantes': {        # los tres de la remontada de Alca (js/motor/ayudantes.js)
        'alto': 168,
        # número = alto en el original para que quede bien (los originales miden ~448x504)
        'poses': [
            ('cuervo_guardia.png', 'cuervo_guardia', ('altoFijo', 190)),   # (con los cuchillos arriba de la cabeza)
            ('cuervo_tira.png', 'cuervo_tira', ('escalaDe', 'cuervo_guardia')),
            ('cuervo_derrapa.png', 'cuervo_derrapa', ('escalaDe', 'cuervo_guardia')),
            ('cuervo_carga.png', 'cuervo_carga', ('escalaDe', 'cuervo_guardia')),
            ('brasa_llama.png', 'brasa_llama', ('altoFijo', 200)), ('brasa_senala.png', 'brasa_senala', ('escalaDe', 'brasa_llama')),
            ('carpincho_1.png', 'carpincho_1', ('altoFijo', 78)), ('carpincho_2.png', 'carpincho_2', ('escalaDe', 'carpincho_1')),
            ('lavatron_parado.png', 'lavatron_parado', ('altoFijo', 160)),
            ('lavatron_agarra.png', 'lavatron_agarra', ('escalaDe', 'lavatron_parado')),
            # cayendo del cielo (número = alto que tendría parado, a la escala de estos originales)
            ('brasa_cae.png', 'brasa_cae', 349), ('brasa_aterriza.png', 'brasa_aterriza', 349),
            ('lavatron_cae.png', 'lavatron_cae', 363), ('lavatron_aterriza.png', 'lavatron_aterriza', 363),
            ('guante.png', 'guante', ('suelto', 48)), ('estrella.png', 'estrella', ('suelto', 72)),
        ],
        'boca': [],
    },
    'charlie': {
        'alto': 156,      # el petiso: entre Raquel y Alca
        # originales de Gemini a la mitad (432x576): parado mide ~507 px. Todas a la misma escala.
        'poses': [(archivo + '.png', nombre, 507) for archivo, nombre in [
            ('guardia', 'guardia_1'), ('caminar', 'caminar_1'), ('agachado', 'agachado_1'),
            ('salto', 'salto_1'), ('bloqueo', 'bloqueo_1'), ('golpeado', 'golpeado_1'),
            ('golpe1', 'golpe1_1'), ('golpe2', 'golpe2_1'), ('golpeAgachado', 'golpeAgachado_1'),
            ('patada', 'patada_1'), ('patadaAire', 'patadaAire_1'), ('patadaAgachada', 'patadaAgachada_1'),
            ('entrada_baja', 'entrada_2'), ('emote_porro', 'emote1_1'), ('emote_tijeras', 'emote2_1'),
            ('emote_tijeras_2', 'emote2_2'), ('emote_tijeras_3', 'emote2_3'),
            ('especial_tijeras_1', 'especial1_1'), ('especial_tijeras_2', 'especial1_2'),
            # el juego de tijeras: corta con una mientras carga con la otra
            ('especial1_A', 'especial1_A'), ('especial1_B', 'especial1_B'),
            ('especial_aterriza', 'especial2_aterriza'),
            ('reventada_fuma', 'fatality_fuma'), ('reventada_sopla', 'fatality_sopla'),
            ('reventada_final', 'fatality_brazos'), ('guardia_fumado', 'guardia_fumado'),
            ('seleccion', 'seleccion_1'),
        ]] + [
            ('tumbado.png', 'tumbado_1', ('ancho', 150)),
            ('especial_vuela.png', 'especial2_vuela', ('ancho', 185)),
            # la moto: con él arriba (derrapando) y sola (cuando se baja)
            # (con el ancho elegido para que Charlie arriba de la moto mida lo mismo que peleando)
            ('entrada_moto.png', 'entrada_1', ('ancho', 262)),
            ('moto.png', 'moto_1', ('ancho', 238)),
            # el porro gigante de la reventada (del alto de una persona, con el humo)
            ('porro_gigante.png', 'porro_1', ('altoFijo', 196)),
            ('porro_gigante_2.png', 'porro_2', ('escalaDe', 'porro_1')),
            ('porro_sopla.png', 'porro_sopla', ('escalaDe', 'porro_1')),   # el porro también sopla
            ('porro_brazos.png', 'porro_brazos', ('escalaDe', 'porro_1')),  # y festeja de brazos cruzados
            # Leroy, el perro: 2 cuadros de carrera (patas estiradas / patas juntas)
            ('v2_leroy_1.png', 'leroy_corre_1', ('altoFijo', 74)),
            ('v2_leroy_2.png', 'leroy_corre_2', ('escalaDe', 'leroy_corre_1')),
            # la nube de humo de la reventada (el juego la agranda según el rival)
            ('humo_nube.png', 'humo_nube', ('altoFijo', 230)),
        ],
        'boca': [],
        'grandes': ['entrada_1', 'moto_1', 'porro_1', 'porro_2', 'porro_sopla', 'porro_brazos', 'fatality_sopla'],
    },
}
DATOS = PERSONAJES[PERSONAJE]
ALTO = DATOS['alto']
POSES = DATOS['poses']
BOCA = DATOS['boca']


def es_verde(a):
    # algunos dibujos van sobre fondo VERDE (el peluche rosa de Teto se confundiría con el magenta)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (g > 120) & (g - r > 60) & (g - b > 60)


def es_fondo(a):
    if es_verde(a[2, 2]):
        return es_verde(a)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 140) & (b > 90) & (g < 110) & (r - g > 80) & (b - g > 40)


def lupa(a, cx, cy, zoom, r1, r2):
    # Agranda (zoom > 1) o achica (zoom < 1) lo que está cerca de (cx, cy). Hasta r1 va el zoom
    # completo y de r1 a r2 se va apagando, así no se nota dónde empieza.
    alto, ancho = a.shape[:2]
    ys, xs = np.mgrid[0:alto, 0:ancho].astype(float)
    dist = np.hypot(xs - cx, ys - cy)
    t = np.clip((r2 - dist) / (r2 - r1), 0, 1)
    z = 1 + (zoom - 1) * t * t * (3 - 2 * t)
    # de qué punto del original sale cada píxel (mezclando los 4 vecinos)
    x = np.clip(cx + (xs - cx) / z, 0, ancho - 1.001)
    y = np.clip(cy + (ys - cy) / z, 0, alto - 1.001)
    x0, y0 = x.astype(int), y.astype(int)
    fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    arriba = a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx
    abajo = a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx
    return np.rint(arriba * (1 - fy) + abajo * fy).astype(int)


def luz(rgb):
    return rgb @ np.array([0.299, 0.587, 0.114])


def igualar_pelaje(img, ref):
    # Le pone a un dibujo la misma luz y el mismo negro que a otro (ref).
    # 1) Luz: ordena los grises del pelaje de los dos y los empareja (el más oscuro con el más
    #    oscuro, el del medio con el del medio...). Lo blanco (mancha, hueso, dientes) no cambia.
    # 2) Color: cada nivel de gris toma el tono que tiene en ref. Lo rosado y el hueso quedan igual.
    def pelaje(im):
        a = np.asarray(im)
        c = a[..., :3][a[..., 3] > 0].astype(float)
        return c, c[luz(c) < 95]
    a = np.asarray(img).copy()
    dentro = a[..., 3] > 0
    c, pelo = pelaje(img)
    _, pelo_ref = pelaje(ref)
    puntos = np.linspace(0, 100, 41)
    desde, hasta = np.percentile(luz(pelo), puntos), np.percentile(luz(pelo_ref), puntos)
    desde, unicos = np.unique(desde, return_index=True)
    hasta = hasta[unicos]
    # los reflejos más fuertes (hasta 135) también son pelaje; de 190 para arriba ya es blanco de verdad
    brillo = np.percentile(luz(pelo_ref), 99.5)
    nueva = np.interp(luz(c), np.r_[0, desde[:-1], 135, 190, 255], np.r_[0, hasta[:-1], brillo, 190, 255])
    # tono promedio de ref para cada nivel de gris (color menos su luz)
    lr = luz(pelo_ref)
    niveles = np.arange(4, 72, 4)
    tonos = np.array([np.mean((pelo_ref - lr[:, None])[np.abs(lr - n) < 4], axis=0) for n in niveles])
    tono = np.stack([np.interp(nueva, niveles, tonos[:, i]) for i in range(3)], axis=1)
    propio = c - luz(c)[:, None]
    comun = np.median((pelo - luz(pelo)[:, None])[luz(pelo) > 25], axis=0)   # el tinte de todo el dibujo
    rojizo = (propio - comun)[:, 0] - (propio - comun)[:, 2]
    es_pelo = np.clip((26 - rojizo) / 12, 0, 1) * np.clip((165 - luz(c)) / 30, 0, 1)
    final = nueva[:, None] + tono
    a[dentro, :3] = np.clip(np.rint(c + (final - c) * es_pelo[:, None]), 0, 255).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def recortar(path, lupas=()):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int)
    for datos in lupas:
        a = lupa(a, *datos)
    alfa = np.where(es_fondo(a), 0, 255).astype(np.uint8)
    img = Image.fromarray(np.dstack([a.astype(np.uint8), alfa]), 'RGBA')
    ys, xs = np.where(alfa > 0)
    return img.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def sacar_verde(a):
    # lo mismo que sacar_magenta, para los de fondo verde: el verde nunca más alto que el rojo o el azul
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]))
    return a


def sacar_magenta(a):
    # los bordes quedan rosados: les bajamos el rojo y el azul
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    m = (r > g + 40) & (b > g + 40)
    a[..., 0] = np.where(m, np.minimum(r, g + 40), r)
    a[..., 2] = np.where(m, np.minimum(b, g + 40), b)
    return a


def escalar(img, k, limpiar=sacar_magenta):
    w, h = img.size
    im = img.convert('RGBa').resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS).convert('RGBA')
    a = np.asarray(im).copy()
    a[..., 3] = np.where(a[..., 3] >= 110, 255, 0)
    return Image.fromarray(limpiar(a), 'RGBA')


def centro_torso(img):
    # promedio de x de las filas del pecho (entre el 22% y el 45% del alto)
    a = np.asarray(img)[..., 3] > 0
    h = a.shape[0]
    ys, xs = np.where(a[int(h * 0.22):int(h * 0.45)])
    return int(round(xs.mean())) if len(xs) else img.size[0] // 2


def contorno(c):
    a = np.asarray(c).copy()
    al = a[..., 3] > 0
    vec = np.zeros_like(al)
    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        vec |= np.roll(np.roll(al, dy, 0), dx, 1)
    a[vec & ~al] = [18, 12, 16, 255]
    return Image.fromarray(a, 'RGBA')


def poner_en_cuadro(img, cx, grande=False):
    # cuadro normal: 320x240 con los pies en (160, 232)
    # cuadro grande: 480x400 con los pies en (240, 392) (para el windsurf con la vela)
    ancho, alto, px, py = (480, 400, 240, 392) if grande else (320, 240, 160, 232)
    c = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    w, h = img.size
    c.paste(img, (px - cx, py - h), img)
    return c


def camiseta_boca(img):
    # Pinta la remera negra de azul con una franja amarilla en el medio.
    # "Remera" = píxeles oscuros y grises entre el 17% y el 52% del alto (abajo del pelo).
    a = np.asarray(img).astype(float).copy()
    al = a[..., 3] > 0
    ys, xs = np.where(al)
    arriba, alto = ys.min(), ys.max() - ys.min()
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = (r + g + b) / 3
    gris = (np.max(a[..., :3], axis=2) - np.min(a[..., :3], axis=2)) < 28
    fila = (np.arange(a.shape[0])[:, None] - arriba) / alto
    remera = al & gris & (lum < 70) & (fila > 0.17) & (fila < 0.50)
    luz = np.clip(lum / 55, 0, 1)[..., None]
    azul = np.array([18, 60, 156]) * (0.55 + 0.9 * luz)
    amarillo = np.array([255, 210, 0]) * (0.6 + 0.6 * luz)
    franja = (fila > 0.30) & (fila < 0.37)
    color = np.where(franja[..., None], amarillo, azul)
    a[..., :3] = np.where(remera[..., None], np.clip(color, 0, 255), a[..., :3])
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def borrar_no_piel(c, rect):
    a = np.asarray(c).copy()
    x1, y1, x2, y2 = rect
    zona = a[y1:y2, x1:x2]
    r, g, b = zona[..., 0].astype(int), zona[..., 1].astype(int), zona[..., 2].astype(int)
    piel = (r > g + 12) & (g > b) & (r > 90)
    zona[..., 3] = np.where(piel, zona[..., 3], 0)
    return Image.fromarray(a, 'RGBA')


def cuadro_foto(path, ancho):
    # foto con su fondo: la achicamos, le ponemos un borde blanco y la paramos en el piso
    foto = Image.open(path).convert('RGB')
    alto = round(foto.size[1] * ancho / foto.size[0])
    foto = foto.resize((ancho, alto), Image.LANCZOS)
    b = 3
    marco = Image.new('RGBA', (ancho + 2 * b, alto + 2 * b), (250, 250, 245, 255))
    marco.paste(foto, (b, b))
    return marco


def tenir(img, vuelta):
    # cambia el color solo de lo rojo fuerte (el aura y la poción), no de la piel ni la ropa
    a = np.asarray(img).copy()
    hsv = np.asarray(img.convert('RGB').convert('HSV')).copy()
    h, sat, val = hsv[..., 0].astype(int), hsv[..., 1], hsv[..., 2]
    rojo = ((h < 10) | (h > 215)) & (sat > 135) & (val > 90)
    hsv[..., 0] = np.where(rojo, (h + round(vuelta * 255)) % 256, h).astype(np.uint8)
    a[..., :3] = np.where(rojo[..., None], np.asarray(Image.fromarray(hsv, 'HSV').convert('RGB')), a[..., :3])
    return Image.fromarray(a, 'RGBA')


hechos = {}
escalas = {}     # nombre de la pose -> cuánto la achicamos (para 'escalaDe')
for archivo, nombre, modo in POSES:
    ruta = os.path.join(ORIG, archivo)
    if not os.path.exists(ruta):
        print('falta', archivo); continue
    if isinstance(modo, tuple) and modo[0] == 'cuadro':
        marco = cuadro_foto(ruta, modo[1])
        contorno(poner_en_cuadro(marco, marco.size[0] // 2)).save(os.path.join(CARPETA, nombre + '.png'), optimize=True)
        print(nombre, marco.size, '(foto)')
        continue
    fig = recortar(ruta, DATOS.get('lupas', {}).get(nombre, ()))
    if isinstance(modo, tuple) and modo[0] == 'suelto':
        verde = es_verde(np.asarray(Image.open(ruta).convert('RGB')).astype(int)[2, 2])
        chico = escalar(fig, modo[1] / fig.size[1], sacar_verde if verde else sacar_magenta)
        borde = Image.new('RGBA', (chico.size[0] + 2, chico.size[1] + 2), (0, 0, 0, 0))   # lugar para el contorno
        borde.paste(chico, (1, 1), chico)
        contorno(borde).save(os.path.join(CARPETA, nombre + '.png'), optimize=True)
        print(nombre, chico.size, '(suelto)')
        continue
    if modo == 'alto':
        k = ALTO / fig.size[1]
    elif isinstance(modo, tuple) and modo[0] == 'ancho':
        k = modo[1] / fig.size[0]
    elif isinstance(modo, tuple) and modo[0] == 'escalaDe':
        k = escalas[modo[1]]
    elif isinstance(modo, tuple):
        k = modo[1] / fig.size[1]
    else:
        k = ALTO / modo
    escalas[nombre] = k
    verde = es_verde(np.asarray(Image.open(ruta).convert('RGB')).astype(int)[2, 2])
    chico = escalar(fig, k, sacar_verde if verde else sacar_magenta)
    if isinstance(modo, tuple) and len(modo) > 2:   # 3er valor: estirar/achicar solo el ancho (ej: Nala más flaca)
        chico = chico.resize((round(chico.size[0] * modo[2]), chico.size[1]), Image.NEAREST)
    igualar = DATOS.get('igualar', [])
    if nombre in igualar[1:]:
        chico = igualar_pelaje(chico, hechos[igualar[0]][0])
    cx = chico.size[0] // 2 if isinstance(modo, tuple) else centro_torso(chico)   # acostados y perros: al medio
    hechos[nombre] = (chico, cx)
    cuadro = poner_en_cuadro(chico, cx, nombre in DATOS.get('grandes', []))
    if nombre in DATOS.get('borrar', {}):
        cuadro = borrar_no_piel(cuadro, DATOS['borrar'][nombre])
    contorno(cuadro).save(os.path.join(CARPETA, nombre + '.png'), optimize=True)
    print(nombre, chico.size)

# respiración de la guardia: 1 px más bajito
if 'guardia_1' in hechos:
    g, cx = hechos['guardia_1']
    contorno(poner_en_cuadro(g.resize((g.size[0], g.size[1] - 1), Image.NEAREST), cx)).save(os.path.join(CARPETA, 'guardia_2.png'), optimize=True)
for desde, nombre in BOCA:
    if desde in hechos:
        chico, cx = hechos[desde]
        contorno(poner_en_cuadro(camiseta_boca(chico), cx)).save(os.path.join(CARPETA, nombre + '.png'), optimize=True)
        print(nombre, '(camiseta de Boca)')
for desde, nombre, vuelta in DATOS.get('tenir', []):
    ruta = os.path.join(CARPETA, desde + '.png')
    if os.path.exists(ruta):
        tenir(Image.open(ruta).convert('RGBA'), vuelta).save(os.path.join(CARPETA, nombre + '.png'), optimize=True)
        print(nombre, '(teñido)')
