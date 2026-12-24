"""Texts of the catalogue (Spanish). The status and the facts come from the root README parts table and each part's README.
Each part: family, title, state (ok / new / hold), what the state covers, use, how it works, assembly, data, captions of the views."""
OK, NEW, HOLD = "ok", "new", "hold"
SYSTEM = [("16 mm", "16 mm", "Ø4", "28 mm"), ("30 mm", "30 mm", "Ø6", "44 mm"), ("OptSys 50", "50 mm", "Ø6", "63 mm"),
          ("60 mm", "60 mm", "Ø6", "73 mm"), ("OptSys 70", "70 mm", "Ø6", "83 mm"), ("OptSys 100", "85 mm", "Ø8", "100 mm")]
SEAT = dict(
    title="Un asiento a medida de cada lente",
    use="Las placas de cage, la placa XY y el OPM32 comparten el mismo asiento de lente. Medís la lente, cargás los números en OpenSCAD y la pieza sale hecha para ella.",
    how=["El alojamiento queda 0,2 mm más grande que la lente y la centra. No hacen falta adaptadores ni tornillos contra el vidrio.",
         "El escalón, la rosca y el aro de retención se recalculan solos.",
         "Sirve para lentes recuperadas o de medidas raras. La misma lente puede ir en un cage o en una sola varilla: son los mismos números en otra pieza."],
    build=["Medí con calibre el diámetro y el espesor en el borde.", "Cargá el diámetro en lens_d_set (placas de lente) o lens_d (OPM32 y placa XY), y el espesor en lens_edge_t.",
           "Si la lente es curva, elegí la forma en lens_shape y cargá el espesor en el centro: así el aro apoya bien. Las hojas que siguen muestran cómo.", "Exportá la pieza y su aro, e imprimilos juntos."],
    cap="De izquierda a derecha: placa de 30 mm para una lente de Ø25,4, la misma placa para una de Ø17, y esa misma lente de Ø17 en un OPM32.")
# the two sheets after it: how to measure the lens, and how each shape sits. Each: title, intro, [(view of "portada", caption)]
SEAT_MORE = [
    ("Cómo medir la lente", "Con un calibre alcanza. La distancia focal no hace falta. Si las mordazas son de acero, poné un papel entre ellas y el vidrio.", [
        ("medir_diametro", "Diámetro: medí en tres o cuatro ángulos, sin apretar, y quedate con el valor más grande. Va en lens_d_set o lens_d."),
        ("medir_borde", "Espesor en el borde: solo las puntas de las mordazas, en el último milímetro del vidrio. Va en lens_edge_t."),
        ("medir_centro", "Espesor en el centro, solo si la lente es curva. Va en lens_center_t, nunca en lens_edge_t."),
        ("cotas_plana", "Plana (ventana, filtro): diámetro y borde. lens_shape: disk."),
        ("cotas_planoconvexa", "Plano-convexa: diámetro, borde y centro. lens_shape: planoconvex."),
        ("cotas_biconvexa", "Biconvexa: diámetro, borde y centro. lens_shape: biconvex.")]),
    ("Cómo apoya cada lente", "Cortes de la placa de 30 mm con lentes de Ø25,4. El alojamiento centra la lente, el escalón la frena y el aro roscado la aprieta. Los círculos marcan dónde se toca el vidrio.", [
        ("asiento_plana", "Plana: la cara de atrás apoya entera en el escalón y el aro empuja sobre el borde."),
        ("asiento_planoconvexa", "Plano-convexa: la cara plana va contra el escalón. El aro toca la cara curva con su filo interior, más arriba que el borde de la lente."),
        ("asiento_biconvexa", "Biconvexa: atrás apoya en el filo interior del escalón y adelante la toca el filo del aro. Por eso hace falta el espesor en el centro.")])]
FAMILIES = [
    ("Placas de cage", "Sostienen la óptica sobre cuatro varillas y la mantienen en el eje.",
     ["lens_cage_plate_small", "lens_cage_plate", "xy_cage_plate", "slit_cage_plate", "alignment_target", "cage_adapter_plate"]),
    ("Cubo", "Cruce de dos ejes a 90° y su inserto giratorio.", ["cage_cube", "cage_cube_insert_rotary"]),
    ("Armado del cage", "Llevan el cage a un post, unen dos cages, lo cubren o le agregan un filtro.",
     ["cage_post_mount", "cage_bridge", "cage_cover", "filter_holder_slot"]),
    ("Montaje rápido y varilla única", "Una óptica por adaptador, que se cambia en segundos.", ["qm_adapter", "opm32_mount"]),
    ("Espejos y platinas", "Inclinar, nivelar y girar.", ["mirror_mount_kinematic", "kinematic_platform", "rotation_stage"]),
    ("Accesorios de banco", "Piezas chicas para posts, varillas, pantallas y orden.",
     ["screen_holder", "v_clamp", "cross_clamp", "post_collar", "cable_clip", "thumbscrew", "optics_organizer"]),
]
P = {}
P["lens_cage_plate_small"] = dict(
    title="Placa chica para lente", state=OK, covers="30 mm en PETG-CF: lente con aro, cilindro de Ø20 y Ø25, varillas inferiores a presión",
    use="Sostiene una lente centrada en un cage de 16 o 30 mm. Es la placa base de la serie de 30 mm.",
    how=["Un alojamiento justo centra la lente sobre un escalón plano. El aro de retención solo la empuja contra ese escalón.",
         "Cada varilla entra en un asiento en V. Un prisionero M3, que empuja desde el costado a través de una tuerca cautiva, la traba sin juego.",
         "Las tuercas entran por el frente con una punta hacia abajo, se acuñan y no giran."],
    build=["Poné las tuercas M3 y la M4 en sus ranuras.", "Empezá los prisioneros M3 un par de vueltas.", "Apoyá la lente en su asiento y roscá el aro.",
           "Pasá las varillas y apretá los prisioneros.", "Para usarla en un post, roscá el prisionero M4 desde abajo hasta que haga tope."],
    data=[("Cages", "16 y 30 mm"), ("Óptica", "lente de 1 in (30 mm) o 1/2 in (16 mm), o la medida que cargues"), ("Trabas", "las cuatro varillas o dos en diagonal")],
    cap={"corte": "Corte por el eje: la lente apoya en el escalón y el aro roscado la empuja. Abajo, la tuerca cautiva y el prisionero del post.",
         "variantes": "De izquierda a derecha: lente con aro, agujero con tres lengüetas flexibles para barras de Ø25 (LED), varillas inferiores a presión, y 16 mm."})
P["lens_cage_plate"] = dict(
    title="Placa grande para lente", state=OK, covers="60 mm con receptor QM. Sin imprimir: varillas pasantes o mixtas y bayoneta en las dos caras",
    use="La placa de los cages de 50, 60, 70 y 100 mm. Lleva una lente con aro, un receptor QM o una bayoneta BQ42.",
    how=["Cuatro brazos con bisagra flexible se enganchan en las varillas desde afuera. Un tornillo M3 cierra cada uno contra una V.",
         "La V toca la varilla en dos líneas a lo largo de todo el espesor, así la placa no cabecea.",
         "La placa de 100 mm tiene en cada cara un rebaje con imanes para enganchar un fuelle."],
    build=["Poné las tuercas en sus ranuras y pegá los imanes si la placa lleva fuelle.", "Montá la lente y roscá el aro, o poné el adaptador.",
           "Presioná la placa sobre las cuatro varillas.", "Apretá los cuatro tornillos M3."],
    data=[("Cages", "50, 60, 70 y 100 mm"), ("Óptica", "lente con aro, QM42 / QM42L o BQ42"), ("Varillas", "a presión, pasantes o mixtas")],
    cap={"qm": "Receptor QM42 en la placa de 60 mm: el adaptador entra de frente y el tornillo M4 de arriba lo traba contra la cara de apoyo.",
         "bayoneta": "Bayoneta BQ42 en la placa de 60 mm, con lentes de ampliadora EL-Nikkor. Cada lente queda roscada en su propio adaptador L39: para cambiarla se gira 45°, se saca y se pone otra. El aro de TPU hace de resorte. Es experimental.",
         "bayoneta_puesta": "La de 50 mm puesta en el cage. No hay que desenroscar la lente ni tocar los tornillos de la placa.",
         "varillas": "Tres formas de tomar las varillas en 60 mm: a presión, pasantes con prisioneros, y mixta (se saca el tramo por arriba)."})
P["xy_cage_plate"] = dict(
    title="Placa de centrado XY", state=OK, covers="30 mm, diciembre de 2026",
    use="Mueve el centro ±1 mm en el plano para llevar una óptica al eje, como el condensador de un microscopio.",
    how=["Un émbolo con resorte, arriba, empuja el carro contra dos tornillos de ajuste M4 con perilla.",
         "Cada empuje pasa por un empujador impreso con una bola de acero, que apoya en un cono del carro y lo aprieta contra el fondo. Así el carro no se inclina.",
         "Cada tornillo mueve el carro 1,09 mm por vuelta. Los dos ejes no son perpendiculares."],
    build=["Poné las tuercas en sus ranuras.", "Meté una bola a presión en cada empujador y ponelos en sus canales.", "Colocá el resorte y el tornillo del émbolo.",
           "Poné el carro desde el frente.", "Centrá con las dos perillas."],
    data=[("Cage", "30 mm"), ("Recorrido", "±1 mm"), ("Ajustes", "M4 × 16 con perilla de Ø14 × 9, que le come 5 mm al tornillo. Sin perilla, M4 × 10"), ("Centro", "agujero de Ø18, rosca RMS, rosca a medida, o lente con aro")],
    cap={"corte": "Corte a la altura de las bolas: arriba el émbolo con resorte, abajo los dos ajustes. Las tres fuerzas pasan por el centro.",
         "rms": "Con rosca RMS en el carro, para un objetivo de microscopio."})
P["slit_cage_plate"] = dict(
    title="Rendija ajustable", state=NEW, covers="imprimir primero solo la placa, que sirve de probeta de las láminas flexibles",
    use="Rendija vertical de 10 mm de alto que abre de forma simétrica entre 0 y 1 mm con una sola perilla.",
    how=["Cada mordaza cuelga de dos láminas impresas con la placa. Se doblan en S, así la mordaza se corre sin girar y nada desliza.",
         "La perilla sube una cuña, que separa las mordazas empujando un perno de acero en cada una: 0,2 mm por vuelta.",
         "Los filos son trozos de hoja de cutter sostenidos con imanes. Se corren a mano para fijar el cero."],
    build=["Con la placa apoyada en la mesa, poné imanes, pernos y tuercas.", "Bajá la cuña desde el frente y poné el resorte.", "Roscá la perilla a través del resorte.",
           "Girala hasta que la cuña apenas toque los dos pernos.", "Apoyá los filos en los imanes y juntalos: ese es el cero. Cortan: usá pinza o guantes.", "Enganchá la tapa arriba y poné su tornillo."],
    data=[("Cage", "30 mm"), ("Apertura", "0 a 1 mm"), ("Ajuste", "0,2 mm por vuelta")],
    cap={"mecanismo": "Sin la tapa y con la rendija abierta 1 mm: la cuña naranja separa los pernos y las láminas de los costados se doblan.",
         "corte": "Corte por la perilla: el tornillo gira en su lugar y la tuerca cautiva hace subir la cuña."})
P["alignment_target"] = dict(
    title="Blanco de alineación", state=OK, covers="diciembre de 2026",
    use="Muestra si el haz va por el eje del cage. Se pone y se saca sin desarmar nada.",
    how=["Cuelga de dos varillas vecinas. Unas V invertidas lo centran con su propio peso y unas mordazas flexibles lo retienen.",
         "Un agujero de Ø1 en el eje deja pasar el haz alineado. Por atrás se abre en cono.",
         "La cruz y los anillos de Ø5, Ø10 y Ø20 van embutidos en un segundo color."],
    build=["No lleva tornillería.", "Presionalo desde arriba sobre dos varillas.", "Alineá hasta que el haz pase por el agujero.", "Movelo a otra posición del cage y repetí."],
    data=[("Cage", "30 mm"), ("Agujero", "Ø1 (de 0 a 5)"), ("Espesor", "6 mm")],
    cap={"frente": "De frente en el cage: el agujero queda sobre el eje óptico.", "atras": "Por atrás, el cono que abre el agujero."})
P["cage_adapter_plate"] = dict(
    title="Placa adaptadora entre cages", state=OK, covers="diciembre de 2026",
    use="Une dos cages de distinta medida sobre el mismo eje, por ejemplo uno de 30 mm con uno de 60 mm.",
    how=["Las ocho varillas caen sobre las diagonales, por eso la placa es una X: cada brazo lleva una varilla de cada cage.",
         "Cada varilla se traba en una V con su prisionero M3. Las internas se aprietan desde los costados y las externas desde arriba y abajo.",
         "Las varillas pasan de lado a lado, salvo en 50 / 60 y 60 / 70, donde cada juego entra por su cara."],
    build=["Poné las ocho tuercas M3 y empezá los prisioneros.", "Pasá las varillas del cage chico y trabalas.", "Pasá las del cage grande y trabalas."],
    data=[("Cages", "dos cualesquiera de 16, 30, 50, 60, 70 y 100 mm"), ("Espesor", "10 mm, o 16 mm con varillas ciegas"), ("Post", "opcional")],
    cap={"uso": "En uso: a la izquierda un cage de 30 mm, a la derecha uno de 60 mm, sobre el mismo eje."})
P["cage_cube"] = dict(
    title="Cubo", state=OK, covers="última versión, lado 56, 18/12/2026",
    use="Cruza dos ejes ópticos a 90° dentro del sistema de 30 mm, por ejemplo con un divisor de haz en el centro.",
    how=["Son cuatro piezas iguales, cada una con su cara de cage. Se atornillan a tope, sin pegamento, y un cono las centra.",
         "Cada cara toma cuatro varillas de Ø6 en V y tiene un puerto QM30 para adaptadores.",
         "Arriba y abajo hay un receptor QM39, donde entran y se traban los insertos."],
    build=["Poné las tuercas de cada pieza antes de unirlas.", "Encajá las cuatro piezas, cada una sobre la esquina de la siguiente.", "Apretá los ocho tornillos fresados M3 de a poco y en cruz.",
           "Poné las varillas y trabalas desde arriba y desde abajo.", "Bajá el inserto y trabalo con su prisionero M3 × 12."],
    data=[("Cage", "30 mm"), ("Medidas", "56 × 56 × 52 mm"), ("Puertos", "4 QM30 y 2 QM39")],
    cap={"pieza": "Una de las cuatro piezas con toda su tornillería: prisioneros de las varillas arriba y abajo, y los tornillos fresados que toman a la pieza vecina.",
         "corte": "Corte por el centro: la cavidad por donde se cruzan los haces."})
P["cage_cube_insert_rotary"] = dict(
    title="Inserto rotativo del cubo", state=HOLD, covers="funciona y está en pausa. Falta imprimir el portavidrio nuevo (v2)",
    use="Gira un cubreobjetos dentro del cubo y lo traba en el ángulo elegido, como divisor de haz.",
    how=["El aro fijo entra en el receptor de arriba del cubo y se traba con el prisionero del cubo.",
         "El rotor gira sobre un tubo de PTFE metido en una ranura en V. Un prisionero M3 aprieta el tubo y traba el giro sin marcar el rotor.",
         "Dos resortes impresos sostienen el vidrio con la cara que refleja justo sobre el eje."],
    build=["Bajá el rotor en el aro vacío.", "Metele el tubo de PTFE por el agujero tangencial del aro.", "Atornillá el portavidrio abajo con dos M3 × 8.", "Deslizá el cubreobjetos por la ranura de arriba.",
           "Poné el conjunto en el cubo, girá hasta el ángulo y trabá."],
    data=[("Cubo", "30 mm, receptor QM39"), ("Vidrio", "Ø25 × 0,17"), ("Giro", "360°, con traba")],
    cap={"corte": "Corte dentro del cubo: el tubo blanco de PTFE, entre el aro y el rotor, guía y frena el giro."})
P["cage_post_mount"] = dict(
    title="Montaje de cage a post", state=OK, covers="30 mm, varios en uso. Las otras medidas no están impresas",
    use="Pone un cage ya armado sobre un post, en cualquier punto de su largo, sin desarmar nada.",
    how=["Se engancha desde abajo en las dos varillas inferiores y queda colgado mientras lo ubicás.",
         "Un tornillo M4 por lado cierra la mordaza contra la varilla. Como el tornillo cierra, el agarre no se pierde con el tiempo.",
         "El tornillo del post va en un agujero ovalado que permite correrlo ±2 mm."],
    build=["Poné las tuercas M4 y empezá los tornillos de las mordazas.", "Atornillá la base al post con el M4 × 10 desde arriba.", "Presioná las varillas en los asientos.", "Corré el cage a su lugar y apretá los dos tornillos."],
    data=[("Cages", "16, 30, 50, 60, 70 y 100 mm"), ("Eje sobre la base", "28 mm en 30 mm"), ("Post", "rosca M4")],
    cap={"frente": "De frente: el corte vertical de cada mordaza se cierra con su tornillo.", "variantes": "La misma pieza para 16, 60 y 100 mm."})
P["cage_bridge"] = dict(
    title="Puente entre cages", state=OK, covers="30 + 30 mm, 20/12/2026. Las otras medidas no están impresas",
    use="Une dos cages en paralelo, uno sobre otro o lado a lado, con las placas a 1 mm.",
    how=["Es una barra rígida con cuatro asientos redondos abiertos. La boca es más angosta que la varilla, así que entra a presión y queda.",
         "Los lados cóncavos dejan libre el paso de luz de los dos cages."],
    build=["No lleva tornillería.", "Presioná la barra sobre dos varillas del primer cage.", "Presioná el segundo cage contra la barra.", "En cages largos, usá dos puentes."],
    data=[("Cages", "dos cualesquiera, iguales o distintos"), ("Entre ejes", "45 mm en 30 + 30"), ("Medidas", "39 × 18 × 10 mm")],
    cap={"pieza": "La pieza sola: dos asientos arriba y dos abajo.", "uso": "Dos cages de 30 mm unidos por un puente, que va entre las placas."})
P["cage_cover"] = dict(
    title="Cubierta de cage", state=NEW, covers="alcanza con medio marco para probar el enganche y la ranura",
    use="Tapa un tramo de cage contra la luz del ambiente con cartulina negra, sin imprimir paneles grandes.",
    how=["Cada tapa es una cartulina doblada en U, pegada en las ranuras de dos medios marcos.",
         "Se engancha en dos varillas. Un dedo flexible aprieta cada varilla contra su asiento.",
         "Dos tapas iguales cierran el cage. Para otro largo solo cambia la cartulina."],
    build=["Medí el espacio libre entre placas y cargalo en gap.", "Cortá la cartulina con la medida que da la consola.", "Doblala sobre una varilla, sin quebrarla.", "Pegá las puntas en las ranuras de los marcos.",
           "Presioná cada tapa sobre sus dos varillas."],
    data=[("Cages", "16, 30, 50, 60, 70 y 100 mm"), ("Cartulina", "negra, de unos 0,3 mm"), ("Tornillería", "ninguna")],
    cap={}, note="En las imágenes la cartulina se ve naranja para distinguirla; en la realidad es negra.")
P["filter_holder_slot"] = dict(
    title="Portafiltro de ranura", state=NEW, covers="falta ver la salida del soporte, el apriete y la mordaza M3",
    use="Sostiene un filtro dicroico por su borde inferior, perpendicular al eje.",
    how=["El filtro entra a presión en la ranura. Dos costillas lo empujan contra la pared plana, que es la referencia.",
         "Las mordazas son las del montaje a post, con tornillos M3.", "Baja entre las varillas, por eso en 30 mm el filtro puede medir hasta 23 mm de ancho."],
    build=["Medí el espesor del filtro y cargalo en filter_t antes de imprimir.", "Poné las tuercas y enganchá el soporte en las varillas.", "Apretá los dos tornillos M3.", "Meté el filtro con la cara tratada contra la pared plana."],
    data=[("Cages", "30, 50, 60, 70 y 100 mm"), ("Filtro", "0,5 a 1,8 mm de espesor"), ("Largo sobre el eje", "10 mm")],
    cap={"frente": "De frente, enganchado en las varillas inferiores y sobre un post.", "corte": "Corte por el eje: el filtro en su ranura y, abajo, la tuerca cautiva con el prisionero del post."})
P["qm_adapter"] = dict(
    title="Adaptadores rápidos QM y BQ", state=OK, covers="adaptador M39 en la placa de 60 mm. La bayoneta es experimental",
    use="Cada lente u objetivo queda en su adaptador, y se cambia en segundos sin volver a alinear.",
    how=["El adaptador entra en el receptor y apoya con su pestaña. Un tornillo radial aprieta un cono de la ranura y tira la pestaña contra la cara de apoyo.",
         "La ranura da toda la vuelta: podés girar la lente y dejar la escala de diafragma donde te sirva.",
         "La bayoneta BQ42 no usa tornillo: se empuja y se gira."],
    build=["Roscá la lente en su adaptador y dejalo puesto.", "Poné el adaptador en el receptor de la placa.", "Apretá el tornillo de traba."],
    data=[("QM42", "Ø42 × 7, para placas de 10 mm con rebaje"), ("QM42L", "Ø42 × 10, para placas sin rebaje"), ("QM30", "Ø30 × 7, puertos del cubo de 30 mm"), ("BQ42", "bayoneta con aro de TPU")],
    cap={"corte": "Corte: rosca L39 adentro y, afuera, la ranura con el cono donde aprieta el tornillo.",
         "familia": "La familia. En gris QM42: L39, RMS y M42 macho. En naranja BQ42: L39, cámara C-mount y su aro de TPU. En turquesa QM30: tubo M30 × 1,5 y tubo liso de Ø25."},
    note="QM42, QM42L y BQ42 no son intercambiables entre sí.")
P["opm32_mount"] = dict(
    title="Montaje OPM32 de una varilla", state=NEW, covers="",
    use="Lleva una óptica sobre una sola varilla de Ø6, para armados livianos que se corren rápido.",
    how=["La varilla pasa por un agujero en V. Una perilla M4 la empuja contra los dos flancos y el montaje no se mueve.",
         "Todas las variantes comparten la altura: eje óptico a 32 mm de la varilla y a 44 mm de la base.", "La base también acepta un post M4."],
    build=["Poné las dos tuercas M4 en sus ranuras.", "Enhebrá el montaje por la punta de la varilla.", "Corré hasta la posición y apretá la perilla."],
    data=[("Varilla", "Ø6, a 32 mm del eje"), ("Óptica", "L39, M39, RMS, M42, agujero liso, lente con aro, QM42 o BQ42"), ("Espesor", "10 mm")],
    cap={"atras": "Del lado de la perilla.", "lente": "Variante para lente suelta, con su aro de retención.",
         "variantes": "Rosca L39, agujero para LED de Ø25, objetivo RMS y receptor QM42."})
P["mirror_mount_kinematic"] = dict(
    title="Montaje cinemático compacto", state=OK, covers="15/12/2026",
    use="Inclina un espejo o un divisor de haz en dos ejes, sobre un post.",
    how=["La placa apoya en tres bolas de acero: una de pivote y dos que empujan los tornillos de ajuste.",
         "Las bolas apoyan en un cono, una ranura de dos pernos de acero y un vidrio plano (sistema Kelvin). Así la placa vuelve siempre al mismo lugar.",
         "Cada tornillo pasa por dos tuercas cautivas. Girando una 60° se ajusta la fricción y desaparece el juego. No lleva contratuerca.",
         "Un resorte tira de la placa contra las bolas. Cada vuelta inclina 1,4°."],
    build=["Deslizá los dos pernos de Ø2 y pegá el vidrio en la placa.", "Poné dos tuercas por ajuste y roscá los tornillos hasta que asomen.", "Poné la tuerca M4 y el prisionero, y montá el cuerpo en el post.",
           "Ajustá la fricción girando la segunda tuerca de a 60°.", "Enganchá el resorte en el cuerpo, apoyá las bolas y la placa, y pasá el segundo perno.", "Montá la óptica al final."],
    data=[("Óptica", "Ø12,7 por defecto; escala con el diámetro"), ("Ajuste", "1,4° por vuelta (M3 × 0,5)"), ("Rango", "+9,8° / −3,4°")],
    cap={"atras": "Por atrás: los dos tornillos de ajuste.", "corte": "Corte por un ajuste: el tornillo pasa por dos tuercas y empuja la bola contra los pernos de la placa.",
         "variantes": "Las tres placas: óptica redonda con prisionero, cara plana para un espejo cortado, y en L para un divisor de haz."})
P["kinematic_platform"] = dict(
    title="Plataforma cinemática", state=NEW, covers="la probeta de tuercas M4 sí está probada",
    use="Nivela en dos ejes lo que atornilles encima, sobre un post.",
    how=["Es el montaje cinemático acostado: tres bolas de acero, asientos Kelvin y un resorte que une las dos placas.",
         "Los dos tornillos M4 empujan desde abajo, así las perillas no estorban arriba. Cada una nivela un eje.",
         "Arriba hay una tuerca M6 en el centro y tres M4 en la esquina libre."],
    build=["Poné la tuerca M6, las M4 y los dos pernos en la plataforma, y pegá el vidrio.", "Poné dos tuercas por ajuste en el cuerpo y los tornillos desde abajo.", "Montá el cuerpo en el post y ajustá la fricción.",
           "Apoyá las bolas y la plataforma, y enganchá el resorte con sus pernos.", "Atornillá la carga y nivelá con una burbuja, un eje por vez."],
    data=[("Medida", "56 × 56 mm"), ("Rango", "+5,9° / −1,9°"), ("Arriba", "M6 al centro y tres M4")],
    cap={"abajo": "Desde abajo: los dos ajustes y el post.", "corte": "Corte por un ajuste: tornillo, dos tuercas cautivas y bola."})
P["rotation_stage"] = dict(
    title="Platina rotativa", state=OK, covers="14/12/2026",
    use="Gira un prisma o una red de difracción: 360° a mano y ajuste fino con tornillo.",
    how=["Un rodamiento axial de agujas da la altura y un 608 centra el giro. Ninguna superficie impresa desliza.",
         "Un tornillo con resorte, desde abajo, aprieta la mesa contra los rodamientos y saca el juego.",
         "Con el collar flojo la mesa gira libre. Con el collar apretado queda trabada, y el tornillo fino la mueve ±5°, a 0,84° por vuelta."],
    build=["Meté el 608 a presión desde abajo.", "Poné las tuercas M3 y M6 en la mesa y pasale el collar.", "Apilá arandela, agujas y arandela en la base, y bajá la mesa.",
           "Desde abajo: tornillo M3 × 25, arandela M3, resorte y arandela M5. Apretá unas 3 vueltas desde que toca.", "Armá el tornillo fino con sus dos tuercas, pegá la bola en el brazo y poné el resorte en sus pernos.",
           "Poné el tornillo del collar y atornillá la base a la mesa óptica."],
    data=[("Altura", "39 mm"), ("Giro", "360° libre y ±5° fino"), ("Fijación", "dos M6 a la mesa óptica, M6 arriba")],
    cap={"corte": "Corte por el centro: rodamiento de agujas, 608 y, abajo, el resorte de precarga."})
P["screen_holder"] = dict(
    title="Soporte de pantalla", state=OK, covers="18/12/2026, con tarjeta de 3 mm",
    use="Mantiene parada sobre un post una tarjeta tuya, como pantalla para ver el haz.",
    how=["Dos costillas en la pared de atrás aprietan la tarjeta contra la pared de adelante, que es plana. La cara de la pantalla queda siempre en el mismo plano.",
         "La ranura es abierta en las puntas: la tarjeta puede ser más ancha que la base."],
    build=["Medí la tarjeta y cargá su espesor en card_t antes de imprimir.", "Atornillá la base al post con el M4 × 10, antes de poner la tarjeta.", "Presioná la tarjeta en la ranura."],
    data=[("Tarjeta", "75 × 75 × 3 por defecto"), ("Centro", "46 mm sobre el post"), ("Post", "rosca M4")],
    cap={"corte": "Corte por el tornillo: la cabeza queda debajo de la tarjeta."})
P["v_clamp"] = dict(
    title="Abrazadera en V", state=NEW, covers="",
    use="Sostiene un puntero láser, un módulo de diodo o un tubo sobre un post.",
    how=["La V de la base y la V invertida de la barra tocan el cilindro en cuatro líneas y lo centran.",
         "La misma impresión sirve de Ø10 a Ø20: la separación entre base y barra absorbe la diferencia."],
    build=["Poné las tres tuercas M4 en la base.", "Roscá el prisionero M4 para el post.", "Apoyá el cilindro, poné la barra y apretá los dos tornillos parejo."],
    data=[("Cilindro", "Ø10 a Ø20"), ("Altura del eje", "13,2 a 19,7 mm sobre el post"), ("Post", "rosca M4")],
    cap={"variantes": "Los dos extremos del rango con la misma pieza: Ø10 a la izquierda y Ø20 a la derecha."})
P["cross_clamp"] = dict(
    title="Mordaza en cruz", state=NEW, covers="falta probar el cierre y que la unión no gire con carga",
    use="Sujeta dos varillas o posts cruzados a 90°, por ejemplo una varilla de Ø6 colgada de un post de Ø10.",
    how=["Cada mitad es una mordaza: un tornillo M3 cierra el corte y empuja la barra contra una V.",
         "Las dos mitades encajan a media madera, y ese encastre fija los 90°. Dos tornillos M3 las unen."],
    build=["Poné las dos tuercas de la unión en la mitad A.", "Encajá la mitad B y apretá los dos tornillos de la unión.", "Poné las tuercas de las mordazas y empezá sus tornillos.", "Pasá las barras y apretá de a poco."],
    data=[("Barras", "Ø4, Ø6, Ø8, Ø10 y Ø12,7, en cualquier par"), ("Por defecto", "Ø10 con Ø6, ejes a 20,15 mm"), ("Largo", "42,1 mm")], cap={})
P["post_collar"] = dict(
    title="Collar de post", state=OK, covers="M3, 10 mm de alto, post de Ø10, 21/12/2026",
    use="Guarda la altura de un post: apoya en el portapost, y el post vuelve siempre al mismo nivel.",
    how=["Es un anillo cortado. Un tornillo tangencial lo cierra alrededor del post sin marcarlo.", "La tuerca cautiva se acuña en su ranura y no gira."],
    build=["Bajá la tuerca en su ranura, con una punta hacia abajo.", "Pasá el collar por el post y apoyalo en el portapost.", "Apretá el tornillo con llave Allen."],
    data=[("Post", "Ø10, Ø12,7 u otro"), ("Tornillo", "M3 o M4"), ("Alto", "10 mm")], cap={})
P["cable_clip"] = dict(
    title="Clip para cables", state=NEW, covers="",
    use="Ordena los cables a lo largo de una varilla o de un post.",
    how=["Entra a presión desde el costado y aprieta apenas la varilla para no correrse.", "Cada cable entra a presión en su propio asiento abierto."],
    build=["No lleva tornillería.", "Presionalo sobre la varilla.", "Presioná los cables en sus asientos."],
    data=[("Varilla", "Ø4, Ø6 o posts"), ("Cables", "1 a 6, de Ø4 por defecto"), ("Material", "mejor PETG: flexa más que PETG-CF")],
    cap={"tres": "Con tres asientos para cables."})
P["thumbscrew"] = dict(
    title="Perillas", state=OK, covers="varias en uso, 15/12/2026",
    use="Convierte un tornillo común de M2 a M6 en un tornillo de mano. Es la perilla de los ajustes de casi todo el sistema.",
    how=["La cabeza del tornillo entra al ras por afuera. Una tuerca, del otro lado, aprieta la perilla contra la cabeza y arrastra el tornillo.",
         "El hexágono de la cabeza queda a la vista, así también se puede usar llave Allen.", "Hay otros modos: cabeza hexagonal, solo tuerca, o a presión sobre la cabeza."],
    build=["Poné la tuerca en su alojamiento.", "Pasá el tornillo desde afuera.", "Apretalo con llave hasta que la cabeza y la tuerca muerdan la perilla."],
    data=[("Tornillo", "M2 a M6"), ("Por defecto", "M4, Ø16 × 9"), ("Moleteado", "recto, diamante, ranuras, lóbulos o liso")],
    cap={"corte": "Corte: la cabeza arriba, la tuerca abajo y la perilla apretada entre las dos.", "moleteados": "Moleteados: recto, diamante, ranuras y lóbulos."})
P["optics_organizer"] = dict(
    title="Organizador", state=OK, covers="15/12/2026",
    use="Guarda parados los posts, las varillas y los portaposts, y los tornillos en compartimentos.",
    how=["Sigue el estándar Gridfinity: encaja en sus bases y se reordena como quieras.", "El tamaño de la caja define cuántas piezas entran. La consola lo informa.",
         "Los compartimentos de tornillos tienen el frente curvo para sacarlos con un dedo."],
    build=["No lleva tornillería. Los imanes de Ø6 × 2 son opcionales."],
    data=[("Grilla", "42 mm"), ("Caja 2 × 2", "36 posts, 64 varillas o 4 portaposts"), ("Contenidos", "posts Ø10, varillas Ø6, portaposts Ø25 y tornillos")],
    cap={"contenidos": "Los cuatro contenidos: posts, varillas, portaposts y tornillos."})
