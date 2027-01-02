/* Metrorunners · js/config.js — PERILLAS del juego, editables a mano.
   Cambia un número, guarda y recarga la página. No hace falta tocar nada más.
   Va primero en index.html: los demás scripts leen de CONFIG al cargar.
   Ojo: los ajustes de movimiento que el jugador cambió en el panel (tecla T) quedan guardados
   en el navegador y pisan estos valores; el botón "restablecer" del panel vuelve a los de aquí. */
"use strict";
const CONFIG = {
  /* ---- Mira (la cruz del centro). Medidas en píxeles de pantalla ---- */
  mira: {
    color: "#ffffff",           // color de la cruz (p. ej. "#22ff66" verde, "#22e8ff" cian)
    borde: "rgba(0,0,0,.75)",   // contorno de 1 px para que se vea sobre cualquier fondo
    largo: 4,                   // largo de cada línea
    grosor: 2,                  // grosor de cada línea
    hueco: 3,                   // espacio del centro a cada línea, con el arma quieta
    punto: false,               // true: agrega un punto al centro (con largo: 0 queda solo el punto)
    apertura: 100,              // cuánto se abre con la dispersión del tiro (píxeles por radián)
    aperturaMax: 14             // tope de la apertura
  },

  /* ---- Movimiento del jugador (los mismos que el panel de ajustes, tecla T) ---- */
  movimiento: {
    runSpeed: 6.5,     // velocidad al trotar (m/s)
    sprintSpeed: 10.5, // velocidad con Shift (m/s)
    staDrain: 16,      // stamina que gasta el sprint por segundo
    staRegen: 22,      // stamina que se recupera por segundo
    accel: 32,         // aceleración en el suelo
    friction: 40,      // frenado en el suelo
    accelSprint: 9,    // con Shift, empuje al pasar del trote (m/s²): baja a un cuarto al acercarse al tope. Más alto: llega antes
    frenoSprint: 24,   // frenado mientras va más rápido que el trote (m/s²)
    turnSlow: 11,      // giro a baja velocidad
    turnFast: 3.4,     // giro a máxima velocidad
    turnFP: 9,         // en primera persona, giro sobre el trote (rad/s): dobla sin perder la carrera
    turnLoss: 0.35,    // velocidad que se pierde al girar (0 a 1)
    sprint: 0.3,       // bono de sprint por impulso
    skidMin: 7.5,      // velocidad mínima para derrapar
    skidDecel: 38,     // fuerza del derrape
    airAccel: 28,      // control en el aire
    airDrag: 0.8,      // velocidad que se pierde en el aire sobre el trote (m/s²)
    airBrake: 14,      // frenado en el aire al apretar hacia atrás (m/s²)
    airStop: 10,       // frenado en el aire al soltar todo (m/s²). Más bajo: el salto sigue de largo
    gravity: 32,       // gravedad
    fallGravity: 1.15, // cuánto más pesa al caer que al subir (1: igual)
    jumpVel: 11.5,     // fuerza del salto
    jumpPush: 0.8,     // empujón hacia donde se corre al saltar (m/s)
    jumpCut: 0.45,     // cuánto se corta el salto al soltar la tecla
    coyote: 0.12,      // segundos para saltar después de dejar el borde
    buffer: 0.12,      // segundos que se recuerda un salto apretado antes de aterrizar
    slideBoost: 1.35,  // impulso al deslizarse
    slideFric: 5,      // frenado al deslizarse
    dashSpeed: 22,     // velocidad del dash
    wallSlide: 3.5,    // velocidad al resbalar por una pared
    camDist: 6.5,      // distancia de la cámara (m)
    sens: 1            // sensibilidad del mouse
  },

  deltoides: { // el hombro de la manga (personajes-deltoides.js). Solo dibujo
    gira: { atleta: 0.6, ingeniero: 0.6, grafitera: 0.6, cantante: 0.6, medica: 0.99 }, // por vocación: cuánto de lo que gira el brazo acompaña el hombro. El veterinario queda con la manga de siempre: girando a medias se le hacía una bola. La de la médica es una pieza suelta: sube entera con el brazo (0,99) y no se da vuelta con él
    hombrera: 0.6,       // cuánto acompañan al brazo las láminas de la hombrera, todas juntas (1: giran con él, y al apuntar la de arriba mira hacia atrás)
    sueltas: ["atleta"], // en cuáles cada lámina gira según su altura: las suyas son chicas y abrazan el hombro, y juntas quedaban un poco más caídas
    correa: -0.09,       // m respecto de la articulación: una pieza dura que no llega hasta aquí es la correa que abraza el brazo
    enteras: ["medica"], // en cuáles toda pieza rígida del brazo (manga de la túnica, brazal) sigue al hueso de ayuda completa: con el brazo cruzado, la manga mostraba su cara de adentro, que es oscura
    tuerce: 0.15,        // cuánto lo acompaña cuando el brazo gira sobre sí mismo (al cruzarlo por delante)
    pieza: -0.15,        // m respecto de la articulación: una pieza suelta que no baja de aquí (una lámina de la hombrera) gira entera, sin torcerse
    alto: [-0.12, 0.02],  // m respecto de la articulación: desde dónde empieza a ser hombro y desde dónde lo es entero
    tope: [2.3, 3]       // rad del brazo: entre estos, el hombro pasa a girar con él
  },

  /* ---- Cómo se siente correr (solo dibujo, cámara y sonido; la velocidad y el impulso están en "movimiento") ---- */
  carrera: {
    cadenciaTrote: 3.9,    // pasos por segundo al trotar
    cadenciaSprint: 4.7,   // pasos por segundo a velocidad tope (lo que falta lo pone el largo de la zancada)
    inclina: 0.08,         // cuánto más se echa adelante el tronco en sprint (rad)
    cadera: 0.76,          // m: altura de la cadera en sprint (de pie son 0,79). Más baja: corre más agachado
    nivel: { cuanto: 0.65, corre: -0.6, tope: 0.55, sube: 0.35 }, // el arma larga compensa lo que se inclina el tronco: qué parte · rad que ya trae inclinados corriendo a fondo · rad de tope · qué tan de a poco sube al partir a fondo (1 = de golpe)
    caderaTrote: 0.766,    // m: lo mismo al trotar. Bajo 0,75 trota sentado, con las rodillas siempre dobladas
    talon: 1.22,           // rad: cuánto gira el pie sobre la punta al despegar
    peso: 1,               // cuánto se hunden la cadera y el tronco en cada pisada (0: nada)
    brazos: [5, 6.8],      // m/s a los que la mano izquierda empieza a soltar el arma larga y a los que ya bracea del todo
    caderaLado: [1.2, 0.9], // rad: cuánto gira como mucho la cadera hacia donde se corre al apuntar a otro lado (lo demás lo cruzan las piernas) · qué parte del giro sigue
    juntaLado: 0.35,       // cuánto se acerca al cuerpo la pierna que va en el aire al correr de lado (0: abre como corriendo de frente)
    ladeaLado: 0.16,       // rad que el tronco se echa hacia donde corre, apuntando a un lado y a toda carrera
    camaraGolpe: 1,        // golpe de la cámara al caer de un salto o de altura (0: nada)
    camaraCaida: 0.6,      // cuánto acompaña la cámara al cuerpo al caer corriendo (tercera persona)
    camaraTira: 0.6,       // m que se queda atrás la cámara al arrancar fuerte
    camara1P: 1,           // cuánto se mece la vista con los pasos en primera persona (0: nada)
    camara3P: 1,           // lo mismo en tercera persona, más suave; crece en sprint
    ladeo: 0.12,           // cuánto se ladea la cámara al girar corriendo en tercera persona
    ladeo1P: 0.05,         // lo mismo en primera persona
    fov3P: 13, fov1P: 9,   // grados que se abre la vista a velocidad tope
    fovImpulso: 4,         // grados de más mientras se acelera a fondo
    viento: 0.05,          // volumen del viento en los oídos a velocidad tope (0: sin viento)
    pisada: 1              // cuánto más fuerte y grave suena la pisada en sprint (0: igual que al trotar)
  },

  /* ---- La carrera propia, por vocación (solo dibujo). Qué es cada número, en la atleta ---- */
  vacio: { // caer desde un borde o de más alto que un salto (personajes-vacio.js). Solo dibujo
    alto: 1.2, salto: 13, // m que tiene que quedar por caer · si venía de un salto, m/s de bajada desde los que ya es una caída
    entra: 12, suelta: 14, estira: 0.16, // qué tan rápido entra y sale (1/s) · s antes de tocar en que estira las piernas
    ritmo: 11, patea: [0.22, 0.8, 0.32], cansa: 0.7, // rad/s del pataleo · rad si cayó quieto, si venía corriendo, y lo que nunca se apaga · s en que se cansa
    muslo: 0.75, rodilla: 1.2, tronco: [0.3, -0.32], susto: 0.18, mira: -0.4, ladea: 0.2, // rad · el tronco: al sobresaltarse y después · s que dura el susto · la cara, hacia el piso · cuánto se va de lado
    brazo: { sube: 1.2, abre: 1.45, vuelta: 0.7, codo: 0.4 }, // rad: el brazo libre y el tamaño de las vueltas
    piso: { muslo: [0.95, 0.5], rodilla: [1.05, 0.95], pie: -0.2, tronco: [-0.14, -0.38] } // rad justo antes de tocar · tronco: si va a caer de pie, y si viene corriendo y va a rodar
  },
  muro: { // tocar una pared en el aire y saltar desde ella (personajes-muro.js). Solo dibujo
    radio: 0.26, aparta: 0.34, // m del centro del jugador a la pared (fisica.js), y lo que el dibujo se separa más para que quepan las piernas
    pies: [-0.32, -0.6], separa: 0.1, sube: 0.2, ritmo: 9, // m bajo la cadera: el pie de apoyo alto y el bajo · m a cada lado · m que sube el pie que se acomoda, y qué tan seguido (rad/s)
    choca: 0.2, dura: 0.16, // m que se recogen las piernas al chocar, y en cuántos s
    tronco: [-0.05, -0.12, 0.3], palma: [0.2, 0.2, 0.05], // rad: espalda, pecho y cara · m de la mano al lado del hombro, sobre él, y de la muñeca a la pared
    gira: 13, empuja: [0.95, 0.76], dobla: 0.2, echa: 0.12 // al saltar: rad/s con que se da vuelta · rad de los muslos (izquierda y derecha) y de las rodillas, casi estiradas contra el muro · rad que el tronco se lanza lejos del muro
  },
  quiebre: { // doblar en seco corriendo y el quiebre de la atleta (personajes-quiebre.js). Solo dibujo
    yaPisa: 0.7, apura: [400, 125], // rad de fase: si el pie de afuera recién pisó, sirve ese · rad/s con que se adelanta el paso para pisar con él, doblando y devolviéndose
    // dura: s del pisotón, doblando y devolviéndose · aguanta: cuánto espera el paso ahí · rad: abre, clava: cuánto se abre la pierna de afuera, doblando y en el pisotón · cruza, recoge, rodilla: la de adentro · tronco: hacia adelante · mira: el pecho hacia donde dobla · ladea: en el pisotón · tope: lo más que se ladea la cadera · m: baja, y hondo: lo más que baja en total; frena: y cuánto más al devolverse
    dobla: { dura: [0.26, 0.34], aguanta: 0.55, abre: 0.18, clava: 0.3, cruza: 0.05, recoge: 0.3, rodilla: 0.25, tronco: 0.1, mira: 0.28, ladea: 0.12, tope: 0.36, baja: 0.03, hondo: 0.13, frena: 0.09,
      toca: [0.08, 0.18, 0.8, 0.09], pisa: [0.2, 0.35, 0.16] }, // toca: s en que el pie de afuera baja a pisar y en que se suelta, cuánto manda, y m que baja la cadera para alcanzar · pisa: muslo y rodilla de esa pierna, y lo más que se abre
    // media vuelta corriendo · dura: s del derrape · gira: rad que ya giró al detenerse · rapido: rad/s con que termina la vuelta · estira, dobla: rad de la pierna que frena, y muslo y rodilla de la otra · echa: tronco contra el envión · mira: el pecho hacia donde va a salir · sale: fase del paso con que parte · asienta: s que demora en quedar corriendo, y carga: m que sale agachado
    media: { dura: 0.28, gira: 1.45, rapido: 15, estira: 0.78, dobla: [0.95, 1.75], echa: 0.34, mira: 0.35, sale: 0.7, asienta: 0.3, carga: 0.16, retro: [[0.75, 1], [0.35, 1.05]], vuelve: [0.6, 32, 9] }, // vuelve: apuntando hacia otro lado, desde cuántos rad de golpe gira en vez de aparecer, qué tan rápido, y rad/s al final · retro: muslo y rodilla de la pierna de adelante y de la de atrás cuando, apuntando, ya se detuvo y va a retroceder
    // saltar de lado · desde: momento del salto en que empieza a darse vuelta, y gira: cuánto de la vuelta alcanza a dar en el aire · diagonal: cuánto de esta postura lleva el salto en diagonal
    // pose, por momento: pierna que va adelante y la que empuja (muslo, rodilla, tobillo, abierta hacia donde salta) · ladeo hacia allá · tronco (+ atrás)
    lado: { desde: 0.5, gira: 0.7, diagonal: 0.6, pose: [[0, 0.5, 1, -0.2, 0.15, -0.05, 0.1, -0.8, -0.35, 0.3, -0.2], [0.16, 1.2, 1.7, -0.4, 0.4, -0.1, 0.12, -0.85, -0.42, 0.36, -0.1], [0.4, 1.25, 1.75, -0.4, 0.3, 0.7, 1.7, -0.5, -0.05, 0.14, -0.5], [0.64, 0.95, 0.95, -0.1, 0.5, 1, 1.9, -0.4, 0.05, -0.02, -0.55], [0.9, 0.5, 0.25, 0.15, 0.6, 0.55, 1.4, -0.3, -0.05, -0.16, -0.2], [1.15, 0.4, 0.4, 0.15, 0.4, 0.3, 1.1, -0.2, -0.05, -0.08, -0.15]] },
    // [momento de 0 a 1, valor]. va: rad que se abre hacia donde salta la pierna que recibe · empuja: la otra (el ladeo de la cadera ya la abre) · Alza: rodilla que sube al empujar · Rod: rodillas · ladea: tronco hacia donde va, y al recibir se echa atrás · alto: m de los pies al suelo
    salta: { agacha: 0.45, tronco: 0.2, sale: 0.62, resbala: [0.17, 0.22], // sale: s después de caer en que, si no camina, se detiene resbalando · resbala: m que sigue agachado, y rad que se echa contra el envión
      va: [[0, 0.15], [0.4, 0.55], [0.72, 0.72], [1, 0.45]], vaAlza: [[0, 0.3], [0.28, 0.5], [0.7, 0], [1, 0]], vaRod: [[0, 1.2], [0.25, 1.35], [0.7, 0.3], [0.88, 1.2], [1, 1.25]],
      empuja: [[0, 0.05], [0.28, -0.08], [0.6, -0.35], [1, 0]], empujaRod: [[0, 1], [0.28, 0.12], [0.6, 1.3], [1, 1.5]],
      ladea: [[0, 0.3], [0.25, 0.68], [0.62, 0.34], [0.85, -0.24], [1, -0.05]], alto: [[0, 0], [0.28, 0], [0.5, 0.04], [0.74, 0], [1, 0]] }
  },
  parkour: {
    atleta: {
      tronco: 0.85,        // rad: lo más que se echa adelante el tronco, en el arranque más fuerte
      inclina: 0.1,        // rad: cuánto más echado adelante va el tronco al correr
      punta: 0.2,          // rad: cuánto levanta el talón al pisar (cae en la punta del pie)
      zancada: 0.09,       // en sprint, cuánto menos seguidos son los pasos: más largos y con más vuelo
      brazos: 0.2,         // cuánto más bracea
      hombros: 0.3,        // cuánto más giran los hombros contra la cadera
      arranque: 0.4,       // s que dura el arranque
      pasosArranque: 0.22, // cuánto más seguidos son los pasos al arrancar
      bajaArranque: 0.07,  // m que baja la cadera al arrancar
      bajaGiro: 0.06,      // m que baja al doblar fuerte
      bajaFreno: 0.08,     // m que baja al frenar
      ladea: 0.22,         // rad: cuánto más se ladea entero al doblar fuerte
      frena: 0.22,         // rad: cuánto se echa atrás el tronco al frenar
      resorte: 13,         // qué tan rápido se asienta el tronco (más bajo: más suelto)
      caida: 0.14          // m que se hunde al caer corriendo desde un salto normal
    },
    // pesado: pisa plano, arranca empujando con el cuerpo, frena y cae hundiéndose
    ingeniero: { tronco: 0.8, inclina: 0.03, punta: 0, zancada: 0.02, brazos: 0.05, hombros: 0.4, arranque: 0.6, pasosArranque: 0.08, bajaArranque: 0.09, bajaGiro: 0.07, bajaFreno: 0.12, ladea: 0.12, frena: 0.3, resorte: 9, caida: 0.18 },
    // precisa: poco gasto, tronco firme y pasos seguidos
    medica: { tronco: 0.75, inclina: 0.05, punta: 0.12, zancada: 0.03, brazos: 0.05, hombros: 0.1, arranque: 0.35, pasosArranque: 0.2, bajaArranque: 0.05, bajaGiro: 0.05, bajaFreno: 0.06, ladea: 0.15, frena: 0.16, resorte: 15, caida: 0.11 },
    // de campo: zancada pareja y larga, sin apuro al arrancar
    veterinario: { tronco: 0.75, inclina: 0.06, punta: 0.06, zancada: 0.07, brazos: 0.1, hombros: 0.2, arranque: 0.5, pasosArranque: 0.12, bajaArranque: 0.06, bajaGiro: 0.06, bajaFreno: 0.09, ladea: 0.16, frena: 0.2, resorte: 11, caida: 0.14 },
    // todavía sin oficio: corren como cualquiera que arranca, gastando de más
    vecina: { tronco: 0.75, inclina: 0.06, punta: 0.08, zancada: 0.03, brazos: 0.16, hombros: 0.25, arranque: 0.42, pasosArranque: 0.18, bajaArranque: 0.06, bajaGiro: 0.06, bajaFreno: 0.08, ladea: 0.16, frena: 0.2, resorte: 11, caida: 0.14 },
    trabajador: { tronco: 0.78, inclina: 0.05, punta: 0.03, zancada: 0.05, brazos: 0.12, hombros: 0.32, arranque: 0.5, pasosArranque: 0.12, bajaArranque: 0.07, bajaGiro: 0.06, bajaFreno: 0.1, ladea: 0.14, frena: 0.24, resorte: 10, caida: 0.16 },
    // suelta y baja, como escapando: brazos grandes y dobla muy ladeada
    grafitera: { tronco: 0.85, inclina: 0.08, punta: 0.18, zancada: 0.05, brazos: 0.28, hombros: 0.35, arranque: 0.38, pasosArranque: 0.24, bajaArranque: 0.09, bajaGiro: 0.09, bajaFreno: 0.07, ladea: 0.26, frena: 0.2, resorte: 10, caida: 0.15 },
    // con ritmo: hombros que giran, talón liviano y tronco que rebota
    cantante: { tronco: 0.78, inclina: 0.04, punta: 0.15, zancada: 0.06, brazos: 0.22, hombros: 0.45, arranque: 0.45, pasosArranque: 0.15, bajaArranque: 0.05, bajaGiro: 0.05, bajaFreno: 0.07, ladea: 0.18, frena: 0.18, resorte: 9.5, caida: 0.13 }
  },

  /* ---- De pie (solo dibujo; js/juego/personajes-reposo.js). [mín, máx] en segundos ---- */
  /* ---- Acciones con todo el cuerpo: cambiar de arma, recargar, curarse, saltar y caer (js/juego/personajes-acciones.js, solo dibujo) ---- */
  acciones: {
    espalda: { alto: -0.03, giros: [0.3, 0.45, 0.6, 0.75], x: [-0.05, 0, 0.06, 0.12], apega: [-0.25, -0.12, 0, 0.12, 0.25], nuca: [0.38, 0.8] }, // nuca: a cuánto del centro (m) tiene que quedar la culata para no tocar la cabeza, y cuánto pesa eso · el arma larga: alto del centro (m, desde el pecho); inclinaciones (rad), corrimientos (m) y ángulos contra la espalda que prueba: queda la más pegada
    correa: { ancho: 0.036, alto: 0.004, color: "#4a4636", culata: 0.8, guarda: 0.3, cae: 0.13, sube: 0.27, baja: -0.27, tensa: 0.12, hombro: { x: 0.12, desde: -0.05, alto: 0.24, sube: 0.36, atras: 0.07 } }, // hombro: por dónde pasa arriba: a cuánto del centro, desde qué altura se va acercando, a cuál llega hasta dónde busca ropa y qué tan atrás puede estar (m, desde el pecho) · ancho y separación de la ropa (m) · cae: cuánto se comba donde va en el aire, en partes del tramo · en qué parte del arma se engancha (de la empuñadura a cada punta) · entre qué alturas va (m, desde el pecho) · cuánto se tensa por cuadro
    cadera: { p: [0.02, 0.03], giro: 0.12 },   // la corta, en la cadera derecha: alto y atrás de la empuñadura (m), y cuánto va echada atrás (rad)
    // el arma larga cuelga de la correa (personajes-fusil.js) · cae: qué parte de lo que se ladea la espalda corrige para seguir hacia el suelo (negativo: se acuesta, y la culata se aleja de la cabeza) · atrasa: cuánto le cuesta seguir un giro · resorte: [rapidez, cuánto se pasa: menos es más] · tope: rad de cada giro · separa: cuánto se despega de la ropa al atrasarse · baja: m que resbala hacia el cañón cuando el tronco se dobla, para que la culata no llegue a la cara
    fusil: { cae: -0.12, atrasa: 5, resorte: [9, 0.5], tope: [0.4, 0.1], separa: 0.08, baja: 0.17,
      piso: { vuelve: 0.2, cae: [0.4, 0.35], rastra: [0.4, -0.34], sube: 0.9, lado: 0.33, baja: 0.08, alto: 0.045, pasa: 0.3, giro: 11, rapidez: 4.5 } }, // tendido de espaldas queda a su lado, y demora «pasa» s en llegar o volver (rastra: «lado» y «baja» cuando se arrastra; sube: s en volver a la espalda al pararse desde ahí), sin pasar de «giro» rad/s ni «rapidez» m/s: qué tan de costado vuelve a la espalda · m del pecho hacia afuera y hacia la cabeza · m sobre el suelo
    fierro: { p: [0.05, -0.04], giro: 1.05,    // el fierro, en la cadera izquierda; se mece y la pierna lo empuja (personajes-fierro.js)
      radio: [0.1, 0.1, 0.11, 0.11], abre: 0.5, sale: 40, vuelve: 7, // m que ocupan rodilla, canilla, tobillo y pie · rad que se abre como mucho · qué tan rápido lo empuja la pierna y qué tan rápido vuelve
      piso: 0.04, // m que deja entre la punta y el suelo
      pesa: 0.45, aparta: 0.25, // caído el cuerpo: s en que la punta baja hasta el suelo y cuánto se abre hacia afuera (0 = pegado a la pierna)
      mece: [1.2, 8, 0.3] }, // cuánto acusa cada paso · rad/s del vaivén · rad de tope
    bolso: { p: { x: 0.2, y: 0.02, z: 0.05 }, q: { x: 0.7, y: 0, z: 0, w: 0.71 } }, // lo demás (lanzables) sale del costado derecho
    // s: llevarla a su lugar, pasar a la otra y traerla · cuerpo, con la mano en cada lugar: baja (m) y pecho adelante, giro, ladeo, cabeza abajo y a los lados (rad); peso a la derecha (m) y giro de la cadera (rad) · tiron: al soltar y al recibir el arma [baja, dobla, baja, dobla] · espera: hombro y codo de la izquierda mientras espera el arma (rad) · rodea: por dónde pasa el arma camino a cada lugar (m, desde el pecho) · apunta: hacia dónde mira el cañón a medio camino · codo: lo más rápido que gira (rad/s)
    // calma: con qué rapidez la saca al pararse o al bajar de una escala (1: como al cambiar)
    cambio: { rodea: { principal: [0.56, 0.58, -0.06], secundaria: [0.42, -0.12, -0.05], cuerpo: [0.05, -0.05, -0.5], entre: [0.5, -0.05, -0.1] }, apunta: { principal: [0.3, -0.9, -0.2] }, codo: 14, calma: 0.7, guarda: 0.19, pasa: 0.11, saca: 0.42, espera: [0.3, 0.95], cuerpo: { principal: [0.075, 0.04, -0.52, 0.2, -0.16, 0.26, -0.085, -0.36], secundaria: [0.04, -0.12, -0.16, 0.08, -0.28, -0.14, -0.03, -0.1], cuerpo: [0.045, -0.12, 0.34, -0.06, -0.24, 0.1, 0.04, 0.16] }, tiron: [0.025, 0.07, 0.05, 0.1] },
    subeArma: { sube: 30, dispara: 50, baja: 13 }, // qué tan rápido llega el arma a la mira, si ya está disparando y al bajarla (más alto: más rápido). Solo se ve: el tiro sale igual
    apunta: [[0.032, 0.08, 0.06], [0.014, 0.03, -0.035]], // al subir el arma a la mira y al bajarla, de pie: ceden las rodillas (m), dobla el tronco (rad) y el arma pasa de largo (m)
    // recargando: remata: s que sigue arriba al terminar · busca: rad que sube el cañón mientras la mano trae lo nuevo · muestra: rad que la ladea para ver por dónde carga · arma: cuánto acusa cada tirón · cuánto baja, se inclina y mira el arma; ladea y gira hacia la mano que busca. hunde, dobla, tuerce: tirón de cada paso [saca, mete, cierra]
    recarga: { remata: 0.36, busca: 0.16, muestra: 0.3, arma: 0.9, baja: 0.03, inclina: 0.14, mira: 0.34, ladea: 0.1, gira: 0.16, hunde: [0.008, 0.028, 0.012], dobla: [0.02, 0.05, 0.02], tuerce: [0.05, -0.05, -0.1] },
    // curándose: baja (m); se inclina, baja la cara, la ladea, gira y ladea el tronco (rad). pierna: se clava el inyector en el muslo izquierdo · tiron: lo que acusa el pinchazo [baja, dobla]
    cura: { brazo: [0.08, 0.24, 0.42, -0.2, -0.08, 0.03], vuelta: [0.17, 0.07, 0.05, 0.02], aprieta: [0.03, 0.1], pierna: [0.07, 0.34, 0.55, 0.3, 0.1, 0.12], tiron: [0.045, 0.09] },
    // lanzar, por momento (0 a 1: queda en 0,27 mientras apunta y la mano se abre en 0,59). vuelve: desde cuándo se relaja
    // brazos: [momento, derecho: alza, codo, abre · izquierdo: alza, codo, abre · pecho: giro, dobla · cara] · cadera: [momento, giro, adelante (m), baja (m)]
    lanza: { vuelve: 0.76, carga: [0.34, 0.5, 3.6], mece: [0.13, 0.05, 0.025, 0.07], // apuntando: hasta qué momento sigue cargando, en cuántos s y qué tan seguido se mece · mece: cadera (giro en rad, adelante y abajo en m) y tronco (rad)
      brazos: [[0, 1.2, 1.4, 0.6, 0.8, 0.8, -0.1, -0.2, 0, 0], [0.24, 2.0, 1.75, 1.25, 1.12, 0.3, -0.25, -0.6, 0.14, 0], [0.4, 2.15, 1.95, 1.3, 1.18, 0.2, -0.3, -0.75, 0.2, 0], [0.52, 2.5, 1.5, 0.9, 0.9, 0.9, 0, -0.05, 0, 0], [0.6, 2.05, 0.3, 0.2, 0.2, 1.5, -0.25, 0.4, -0.2, 0], [0.74, 0.75, 0.35, -0.5, -0.3, 1.4, -0.35, 0.65, -0.38, 0.1], [1, 0.5, 0.6, -0.3, 0, 0.9, -0.15, 0.3, -0.15, 0]],
      cadera: [[0, 0, 0, 0], [0.24, -0.3, -0.07, 0.03], [0.4, -0.4, -0.1, 0.05], [0.52, 0.25, 0.13, 0.05], [0.6, 0.4, 0.2, 0.05], [0.74, 0.45, 0.22, 0.07], [1, 0.1, 0.05, 0.01]] },
    // arma: m que se queda atrás el arma al despegar; m por cada m/s, y topes subiendo y cayendo · ladea: rad que levanta el cañón por cada m · v: rapidez con que se despega (m/s). El vuelo va de 0 (despega) a 1 (vuelve a la misma altura); 0,5 es lo más alto y pasado 1 es una caída larga
    // por momento: pierna que guía (muslo, rodilla, tobillo) · la otra (lo mismo) · brazos: adelante, codo, abiertos · tronco (+ atrás) · cara (+ arriba) · cuánto se tuerce hacia la rodilla que guía. Nunca queda quieto: cada parte cambia todo el vuelo
    /* salto.impulso (parado): junta, empuja, alcanza: s en que se agacha, termina de empujar y alcanza a la física · tope: m que puede ir detrás · arma: cuántas veces más se hunde el arma · hondo, estira: muslo, rodilla, tobillo, cintura, pecho, cabeza */
    salto: { impulso: { junta: 0.05, empuja: 0.12, alcanza: 0.26, tope: 0.9, arma: 1.8, hondo: [1.0, 1.75, 0.6, -0.3, -0.3, 0.42], estira: [-0.08, 0.05, -0.75, 0.1, 0.14, -0.12] },
      arma: [0.07, 0.016, 0.1, 0.17], ladea: 1.7, v: 11.5, patalea: 0.35,
      parado: [[0, 0.6, 1.1, -0.2, 0.55, 1.05, -0.2, 0.2, 0.35, 0.08, -0.5, 0.1, 0], [0.14, 0.0, 0.12, -0.78, -0.05, 0.1, -0.78, 1.35, 0.6, 0.12, 0.24, 0.16, 0.06], [0.32, 1.15, 1.6, -0.4, 0.75, 1.2, -0.5, 0.85, 1.0, 0.3, -0.5, 0.1, 0.14], [0.5, 1.65, 2.15, -0.1, 1.35, 2.0, -0.2, 0.5, 0.85, 0.65, -1.0, 0.1, 0.08], [0.7, 0.95, 1.3, 0.1, 0.85, 1.4, 0, 0.45, 0.6, 1.0, -0.45, -0.12, -0.06], [0.88, 0.45, 0.6, 0.16, 0.35, 0.65, 0.1, 0.4, 0.5, 0.85, -0.02, -0.28, -0.04], [1, 0.36, 0.45, 0.1, 0.24, 0.4, 0.06, 0.3, 0.6, 0.6, -0.22, -0.3, 0], [1.5, 0.5, 0.65, 0.12, 0.2, 0.5, 0.08, 0.5, 0.5, 1.3, -0.1, -0.36, 0.05]],
      corre: [[0, 0.95, 1.35, -0.2, -0.6, 0.12, -0.8, 0, 0.7, 0.08, 0.1, 0, 0.3], [0.14, 1.3, 1.75, -0.3, -0.75, 0.4, -0.75, 0, 0.9, 0.12, -0.15, 0.05, 0.32], [0.32, 1.45, 1.6, -0.3, -0.5, 1.0, -0.5, 0, 1.0, 0.25, -0.48, 0.1, 0.2], [0.5, 1.3, 1.15, -0.1, -0.1, 1.4, -0.3, 0.15, 0.8, 0.5, -0.42, 0.05, 0], [0.7, 1.0, 0.65, 0.16, 0.15, 1.35, -0.1, 0.35, 0.55, 0.8, -0.02, -0.14, -0.18], [0.88, 0.68, 0.35, 0.2, 0.05, 1.0, 0, 0.35, 0.5, 0.75, -0.14, -0.26, -0.2], [1, 0.52, 0.36, 0.12, -0.12, 0.7, 0, 0.3, 0.6, 0.55, -0.4, -0.28, -0.1], [1.5, 0.6, 0.6, 0.12, 0.1, 0.6, 0.05, 0.5, 0.5, 1.2, -0.1, -0.36, 0.05]],
      largo: [[0, 0.95, 1.35, -0.2, -0.6, 0.1, -0.8, 0.2, 0.7, 0.1, 0.16, 0.05, 0.3], [0.14, 1.5, 1.45, -0.2, -0.85, 0.2, -0.85, 0.9, 0.8, 0.2, 0.08, 0.08, 0.42], [0.3, 1.5, 0.75, 0.1, -0.85, 1.0, -0.7, 1.1, 0.7, 0.45, -0.28, 0.1, 0.32], [0.5, 1.3, 0.6, 0.25, -0.1, 1.8, -0.5, 0.8, 0.6, 0.7, -0.5, 0.05, 0.02], [0.7, 1.1, 0.35, 0.25, 0.6, 1.75, -0.3, 0.5, 0.5, 0.85, -0.6, -0.1, -0.2], [0.88, 0.7, 0.5, 0.15, 0.4, 1.25, 0, 0.7, 0.5, 0.75, -0.95, -0.15, -0.12], [1, 0.5, 0.75, 0.1, 0.25, 0.95, 0, 0.9, 0.7, 0.5, -1.2, -0.1, 0], [1.5, 0.6, 0.6, 0.12, 0.1, 0.6, 0.05, 0.5, 0.5, 1.2, -0.1, -0.36, 0.05]] },
    /* deslizarse. entra, sale: s que demora en tirarse y en pararse · apoya: s hasta buscar el suelo con la palma · alto, sube: cadera sobre el suelo (m) y cuánto sube al frenarse · endereza: rad que se levanta el tronco al
       frenarse · remece, vaiven: rad que lo sacude el suelo y que se mece buscando el equilibrio · baja, agacha: cuánto sale agachado corriendo (m) y parado · empuja: el tronco se va adelante al pararse · palma: dónde apoya (m, desde los pies: + derecha, alto, + atrás)
       pose, por momento (s): pierna de adelante (muslo, rodilla, tobillo) · la doblada (muslo, rodilla, tobillo, abierta) · tronco (+ atrás) · cadera: atrás, ladeo, giro · cara · brazo izquierdo: adelante, codo, abierto */
    /* trepar por una escala (personajes-escala.js). peldanos, por escala (la de City Point y la del mall chico): y0 y paso, altura del primero y separación · sobra: m de escala sobre el techo · lados: m del centro a cada larguero · lejos: m del punto de la
       escala a los peldaños · mano, pie: altura media sobre los pies (m) · agarra: parte del camino que se queda tomado (0 a 0,5) · separa: m que se aleja el cuerpo · ancho: manos y pies al centro (m)
       suela, punta: tobillo sobre y detrás del peldaño · palma, muneca: lo mismo en la mano · toma: s en agarrarse · borde: al pasar arriba, por momento: muslo y rodilla izq y der, tronco (2), brazos, cara */
    escala: { fp: { ojo: 0.24, hombro: [0.19, -0.27, 0.02], sube: 0.5, guarda: 0.18 }, // en primera persona: cuánto se aleja el ojo · hombro respecto del ojo (al lado, alto, atrás) · desde cuánto más abajo llegan las manos (m) · s en guardar el arma
      peldanos: [{ y0: 0.325, paso: 0.4, lejos: 0.45, sobra: 1.2, lados: 0.33 }, { y0: 0.367, paso: 0.36, lejos: 0.42, sobra: 1, lados: 0.3 }], mano: 1.3, pie: 0.32, salta: 2, agarra: 0.252, pisa: 0.16, separa: 0.16, ancho: [0.17, 0.12],
      suela: 0.09, punta: 0.11, palma: 0.045, muneca: 0.07, toma: 0.18, guarda: 0.6, porta: [0.5, 1.25], llega: 0.3, rodea: [0.55, 0, -0.02], vive: { cadera: 0.17, pecho: 0.3, ladea: 0.1, corre: 0.05, tira: 0.14, hombro: 0.06 }, // salta: de a cuántos peldaños · agarra, pisa: parte de la brazada, a cada lado, en que la mano y la bota no se mueven de su peldaño · vive: trepando, rad que giran cadera y pecho hacia la mano que sube, que se ladean, m que el peso pasa a la bota que empuja, m que sube el hombro de la mano que busca y rad que el tronco se pega al tirar
      // guarda: qué tan rápido guarda el arma al tomarla (1: como al cambiar) · porta: hombro y codo de la mano que la lleva (rad) · llega: s de la espalda al peldaño · rodea: por dónde pasa (m, desde el pecho)
      cruza: { gira: 0.64, agacha: 0.72, asa: [0.78, 0.92], pasa: 0.42, suelta: [0.38, 0.6], toma: [0.62, 0.86], pisa: [0.04, 0.38, 0.52], sigue: [0.4, 0.78], junta: [0.78, 1], alza: 0.2, estira: 0.985, cede: 1.3 }, // pasar el borde (0 en la escala, 1 en el techo) · gira: desde cuándo, al bajar, ya está de cara a la escala y pisa hacia ella · agacha: m que el cuerpo queda más abajo que la física al llegar arriba, con las rodillas dobladas · asa: m sobre el techo donde toma los largueros, al empezar y al soltarlos · pasa: en qué parte la mano llega ahí desde donde trepaba · cede: m/s que baja o sube como mucho la cadera por la pierna de apoyo · suelta: cuándo los deja al subir · toma: cuándo los toma al bajar · pisa, sigue, junta: cuándo pasa la primera bota (y hasta qué parte del camino), la segunda, y la primera otra vez · alza: m que se levanta · estira: parte de la pierna que alcanza a estirar
      borde: [[0, 0.6, 1.2, 1.1, 1.7, -0.1, -0.1, 1.9, 0.9, 1.9, 0.9, 0.2], [0.25, 0.5, 0.9, 1.6, 2, -0.45, -0.35, 0.5, 0.3, 0.5, 0.3, 0.45], [0.5, 1.5, 1.9, 1.4, 1.1, -0.5, -0.35, 0.2, 0.3, 0.6, 0.5, 0.4],
        [0.8, 0.7, 0.8, 0.3, 0.3, -0.25, -0.15, 0.5, 0.6, 0.6, 0.7, 0.1], [1, 0.75, 1.1, 0.5, 0.95, -0.35, -0.2, 0.3, 0.7, 0.4, 0.8, 0.2]] },
    /* pararse del suelo. dura: s · vuelve, junta: parte de eso en que la cadera y los miembros dejan la postura de tendido · mano: dónde apoya la izquierda (al lado, y adelante según si estaba de espaldas o boca abajo) · pose, por momento: pierna izq (muslo, rodilla, tobillo, punta), der (muslo, rodilla, tobillo), tronco,
       giro del pecho, brazo izq (hombro, codo, abierto), der (hombro, codo), cara */
    // parte: qué tan lento se despega del suelo (parte de la rapidez, y hasta cuándo; parteEspalda: rapidez, desde y hasta cuándo se apura) · recoge: el arma larga del suelo. En qué parte de lo que dura sale la mano a buscarla, la toma, cuánto tarda en subirla, y sus topes (m/s y rad/s)
    /* si la postura cambia de golpe, el cuerpo llega a la nueva en vez de aparecer en ella (personajes-inercia.js). gira: rad y corre: m por cuadro (a 60) desde los que es un salto · punta: lo mismo para manos y pies · sigue: cuántas veces lo que se movió en el cuadro anterior se perdona · saca: m/s a los que sale del suelo lo que quede enterrado en el camino · rueda: rad/s a los que termina una voltereta que tocó el suelo a medias · dura: s, de poco a mucho salto */
    inercia: { gira: 0.6, corre: 0.14, punta: [0.16, 0.09], sigue: 2, saca: 3, rueda: 13, dura: [0.1, 0.22] },
    // vira: si se paró mirando hacia otro lado, desde qué parte se da vuelta, a qué rapidez (rad/s), a cuál si corre o apunta, y cuánto acelera
    alza: { vira: { desde: 0.8, gira: 4.2, corre: 14, parte: 16 }, parte: [0.5, 0.32], parteEspalda: [0.5, 0.28, 0.5], recoge: { parte: 0.04, toma: 0.18, sube: 0.38, rapidez: 5, giro: 12 }, dura: 1.35, vuelve: 0.5, junta: 0.32, mano: [0.36, -0.12, 0.34], pierna: 14, toma: 0.16, corre: 0.24,
      prisa: { tope: 2, pasa: [0.5, 0.8], vuelve: 0.42, suelta: 0.1, tronco: 0.4, antes: 0.14, firme: 0.66 }, // tope: cuántas veces más rápido que tranquilo, como mucho · si corre: desde y hasta cuándo pasa a la carrera, hasta qué parte endereza la cadera, y cuánto menos se dobla (la carrera ya lo echa adelante) · antes: si apunta, cuánto antes toma el arma la izquierda, y desde cuándo afirma los pies en guardia · cuánto más tarde suelta la rodilla
      rodilla: { va: [0.5, 0.61, 0.71, 0.82], espalda: [0.3, 0.37], sube: 0.07, alto: 0.1 }, // la izquierda empuja en la rodilla: en qué parte de lo que dura llega y suelta · m sobre la rótula, hacia la cadera, y desde el hueso a la muñeca
      paso: { va: [0.66, 0.7, 0.96], alza: 0.055 }, // la pierna de atrás: desde cuándo la lleva, cuándo parte y cuándo llega · alza: m
      // toma: en qué parte de lo que dura lleva la izquierda al arma · corre: m que la puede tomar más atrás · pierna: rad/s que gira como mucho
      espalda: { vuelve: 0.64, suelta: 0.48, brazo: 0.42, ladea: 0.42 }, punta: 0.24, cae: 0.64, frente: 0.45, quiebra: 1.15, // cae: lo más que apunta al suelo (1: vertical) · frente: cuánto se endereza hacia adelante · desde de espaldas: hasta qué parte endereza la cadera y se apoya en la mano · m a los que el brazo ya carga · rad que se ladea la cintura para cargarlo · punta, quiebra: m sobre el suelo a los que queda la punta del arma, y rad que dobla la muñeca para eso
      // con la ayuda de otro (personajes-levanta.js), en partes de lo que dura: sienta: ya sentado · recoge: lo que demora cada pie en plantarse · sube, pasa: cuándo la cadera sube y avanza sobre los pies · fin: desde cuándo manda la postura de pie · m: pies (de la cadera a los pies, sentado), asiento (alto de la cadera), paso y ancho (de cada pie), lejos (lo más que se corre del lugar) · cadera: [parte, rad], + atrás
      // lento: cuántas veces más demora que solo · da: cuándo estira la mano, la tiene estirada, y desde y hasta cuándo la suelta · pasaA: cuándo el otro pasa adelante · frente: a cuántos m de sus pies se pone, rad hacia el costado (por la izquierda y por la derecha, donde va el arma), y qué tan rápido y hasta cuántos m se acerca o retrocede para tener los brazos estirados (tenso: m de hombro a hombro) · tira: desde cuándo, cuándo ya va echado atrás y hasta cuándo · echa: rad del tronco al tomarlo y al tirar · cuelga: m que la cadera se va atrás al tirar · dobla: rad de las rodillas · tuerce: rad que gira el pecho para llegar con la otra mano · cae, brazos, muneca: m que cuelgan las manos sin tirar, de hombro a hombro con los brazos estirados, y de cada muñeca al centro
      // fusil: parte, toma, sube: como en recoge · suelta: desde cuándo pasa a la postura de pie · p: m del hombro a la empuñadura (afuera, alto, adelante) · piso: lo más bajo que va · baja, abre: cuánto apunta al suelo y rad hacia afuera (si el otro viene por la izquierda, y por la derecha: ahí más, para no cruzarle las botas)
      // pisa: va, deja: desde y hasta cuándo afirma los pies · largo: m del de adelante y del de atrás · ancho · lejos: m que el cuerpo se le va antes de dar el paso · dura: s · alza: m
      ayuda: { fusil: { parte: 0.06, toma: 0.18, sube: 0.24, rapidez: 5, giro: 12, suelta: 0.84, p: [0.1, -0.3, 0.12], piso: 0.2, baja: 0.45, abre: [0.6, 0.8] }, pisa: { va: 0.34, deja: 0.93, largo: [0.16, 0.24], ancho: 0.1, lejos: 0.1, dura: 0.2, alza: 0.06 }, lento: 1.4, da: [0.34, 0.46, 0.88, 0.96], pasaA: 0.24, frente: { lejos: 0.76, gira: [0.55, 0.08], sigue: 6, corre: [-0.1, 0.32] }, tenso: 0.9, tira: [0.5, 0.7, 0.87], echa: [-1.1, 0.4], cuelga: 0.13, dobla: 0.8, tuerce: 0.4, cae: 0.3, brazos: 0.94, muneca: 0.04,
        pies: 0.42, asiento: 0.15, paso: 0.05, ancho: 0.12, lejos: 1.3, sienta: 0.3, recoge: 0.22, sube: [0.52, 0.94], pasa: [0.48, 0.74], fin: 0.8, cadera: [[0, 0.5], [0.26, 0.2], [0.48, -0.2], [0.7, -0.34], [1, 0]],
        pose: [[0, 1.6, 2.45, 0.3, 0.3, 1.9, 2.45, 0.35, -0.2, 0.2, 0.9, 0.3, -0.45, 0.9, 0.9, 0.3], [0.2, 1.6, 2.4, 0.2, 0.3, 1.85, 2.35, 0.35, -0.6, 0.3, 1, 0.3, -0.4, 0.95, 0.8, -0.1],
          [0.42, 1.6, 2.2, 0, 0, 1.6, 2.2, 0, -0.62, 0.1, 0.9, 0.5, -0.25, 0.9, 0.75, 0.2], [0.6, 1.3, 1.9, 0, 0, 1.3, 1.9, 0, -0.7, 0, 0.8, 0.5, -0.1, 0.85, 0.75, 0.5], [0.8, 0.5, 0.8, 0, 0, 0.5, 0.8, 0, -0.45, 0, 0.5, 0.45, -0.12, 0.6, 0.6, 0.35], [1, 0, 0.05, 0, 0, 0.05, 0.1, 0, 0, 0, 0.1, 0.3, -0.1, 0.1, 0.3, 0]] },
      pose: [[0, 1.6, 2.45, 0.3, 0.3, 1.9, 2.45, 0.35, -0.75, 0.45, 1.15, 0.3, -0.45, 0.9, 0.9, 0.35], [0.22, 1.45, 2.4, 0.2, 0.4, 1.85, 2.35, 0.35, -0.85, 0.4, 1.3, 0.15, -0.4, 0.95, 0.8, 0.5],
        [0.36, 0.1, 1.62, -0.4, 0.6, 1.5, 1.6, 0.1, -0.95, 0.2, 1.15, 0.15, -0.25, 1.0, 0.7, 0.6], [0.47, 0.4, 1.4, -0.3, 0.7, 1.4, 1.42, 0, -1.12, 0, 0.75, 0.5, -0.2, 0.85, 0.75, 0.55],
        [0.61, 0.12, 0.92, -0.15, 0.6, 1.3, 1.3, 0.05, -1.05, 0.08, 0.85, 0.5, -0.05, 0.85, 0.75, 0.6], [0.8, 0.02, 0.6, 0, 0.45, 0.85, 0.85, 0.08, -0.72, 0.04, 0.5, 0.45, -0.12, 0.6, 0.6, 0.45], [1, 0, 0.05, 0, 0, 0.05, 0.1, 0, 0, 0, 0.1, 0.3, -0.1, 0.1, 0.3, 0]] },
    // desliza · al pararse de la barrida: sale: s que demora · echa: rad que el pecho se va adelante al empujarse · pesa: cuánto más lento parte el cuerpo (0 a 1)
    desliza: { entra: 0.16, sale: 0.36, echa: 0.5, pesa: 0.76, apoya: 0.07, alto: 0.25, sube: 0.07, endereza: 0.4, remece: 0.03, vaiven: 0.09, baja: 0.3, agacha: 0.9, empuja: 0.2, palma: [-0.36, 0.035, 0.24],
      pose: [[0, 0.7, 0.9, 0, 0.1, 1.2, -0.3, 0.05, -0.35, 0, 0, 0, 0, -0.4, 0.5, 0.2], [0.1, 1.35, 0.35, 0.2, 0.7, 2.6, -1.1, 0.345, 0.25, 0.1, 0.1, 0.15, 0.05, -0.9, 0.3, 0.45], [0.24, 1.42, 0.06, 0.35, 0.92, 2.6, -1.1, 0.632, 0.85, 0.16, 0.2, 0.3, 0.1, -1.0, 0.2, 0.5], [0.45, 1.36, 0.14, 0.4, 0.92, 2.6, -1.1, 0.575, 0.66, 0.12, 0.16, 0.26, 0.05, -1.0, 0.25, 0.5], [0.75, 1.32, 0.24, 0.3, 0.9, 2.6, -1.1, 0.517, 0.6, 0.1, 0.13, 0.2, 0.02, -0.9, 0.3, 0.45], [1, 1.2, 0.6, 0.1, 0.7, 2.6, -1.1, 0.345, 0.3, 0.05, 0.06, 0.1, 0, -0.6, 0.5, 0.35]],
    // voltereta estirada (rad: muslo izquierdo y derecho, rodilla izquierda y derecha): al partir y justo antes de caer. Al medio va hecho un ovillo
      voltea: { llega: { gira: 0.6, ovillo: 0.5, junta: 0.24, mano: [0.34, 0.5, 0.62] }, // al caer de alto · gira: cuánto demora en partir la vuelta (0 a 1) · ovillo, junta: qué tan recogido toca el piso, y en qué parte termina de juntarse · mano: cuándo apoya la izquierda, hasta cuándo carga y cuándo la suelta
        parte: [0.1, -0.15, 0.25, 0.35], cae: [0.55, 0.35, 0.7, 0.75], ovillo: [1.95, 1.75, 2.35, 2.2],
        // en el piso: ovillo y cae, como arriba · tronco: rad que va echado al salir · mano: parte de la voltereta en que la izquierda llega al suelo, desde y hasta cuándo lo suelta · va: m adelante y hacia afuera donde la pone · agacha: cuánto sigue agachado al salir (0 a 1)
        piso: { ovillo: [2.1, 1.5, 2.45, 1.95], cae: [1.35, 0.1, 1.6, 1.1], tronco: -0.75, mano: [0.27, 0.42, 0.56], va: [0.24, 0.1], agacha: 0.45 }, hombro: [0.9, 0.6, 0, 0.4] } },
    // caída: desde qué rapidez (m/s) cuenta y cuánto más es la más fuerte · dobla: rad que se va adelante el tronco por cada unidad de hondo · hondo, sube y arma: de la suave a la fuerte
    /* reanima: anda, corre: m/s hasta el caído, y lejos: m desde donde corre · mira: m desde donde va mirando el camino · parte, frena: m/s² · gira: qué tan rápido se da vuelta */
    reanima: { mira: 0.9, anda: 2.2, corre: 3.6, lejos: 1.2, parte: 14, frena: 7, gira: 9, tronco: [0.3, 0.12], baja: 0.6, hunde: [0.085, 0.09], brazo: 0.482,
      // sube: mientras el otro se para, desde y hasta qué parte se levanta quien ayuda, cuándo lo suelta, a cuántos m se pone, y cuánto más se aparta cuando ya está casi de pie
      sube: { va: [0.18, 0.4, 0.98], lado: 0.48, aparta: 0.32 },
      // vuelta: s que el caído espera a que lleguen a tocarlo · empuja: s arrodillado antes de la primera compresión · abre, tira: m que separa las manos (hombro y cadera) y que lo trae hacia él · sobre: m de la muñeca sobre el hombro · echa: rad que se echa encima para alcanzarlo, adónde llega al tirar, y cuánto lo acompaña hasta dejarlo de espaldas · toma: s arrodillado hasta que lo tiene agarrado; espera es lo más que el caído aguarda · tarde: cuánto se atrasa cada hueso al rodar (cadera, espalda, pecho, cuello, cabeza, brazos y piernas)
      vuelta: { espera: 1.4, toma: 0.46, empuja: 1.2, abre: 0.2, tira: 0.12, sobre: 0.04, echa: [0.42, -0.08, 0.34], tarde: [0, 0.02, 0.04, 0.08, 0.12, 0.06, 0.1, 0.1, 0.06, 0.1, 0.1, 0.05, 0.1, 0.1, 0.1, 0.07, 0.13, 0.13, 0.13] },
      escucha: { cada: 2.9, dura: 0.95, pasa: 0.26, cuello: 0.27, apoya: 0.42, alza: 0.3, dobla: 0.2, gira: 0.4, ladea: 0.3, cara: 0.75 } }, // tronco: rad doblado y cuánto más en cada empujón · hunde: m que bajan las manos y el pecho del otro · brazo: m del hombro a la muñeca al empujar · baja: lo que baja la cadera (en 1/22 de pierna) · escucha: cada cuántos s deja de empujar para buscarle el pulso y ver si respira, cuánto dura, m de la mano al cuello y cuánto baja por cada uno, y rad del tronco y la cara (alza: la levanta, para que el pelo no le caiga encima)
    cae: { canon: 1, desde: 5, hasta: 11, hondo: [0.75, 1.35], dobla: 0.58, baja: 0.08, queda: 0.12, sube: [0.26, 0.6], arma: [0.05, 0.14],
      brazos: { resorte: [9, 0.42], flota: 0.045, golpe: [0.45, 0.85], abre: 0.75, codo: 0.9, libre: [0.55, 0.75], fierro: 0.75, suelta: 1.6 }, // los brazos que no sostienen un arma larga: en el aire se abren solos (rad por m/s de caída) y al llegar siguen de largo (rad, caída suave y fuerte) · cuánto de eso los abre y les estira el codo · la mano vacía además se va adelante y afuera, para equilibrar · fierro: rad que se cae el tubo hacia adelante · suelta: qué tan rápido lo deja la izquierda
      corriendo: { caida: 1.5, hondo: 0.085, dobla: 3, sinRodar: [3, 0.17] } } // cuánto más hunde que la caída de su vocación, tope (m) y rad que se dobla por m que baja · sinRodar: los dos primeros, cuando cae fuerte apuntando y por eso no rueda
  },

  reposo: {
    peso: [5, 11],         // cada cuánto pasa el peso a la otra pierna
    pasa: 2.6,             // qué tan rápido lo pasa
    mira: [0.9, 3.6],      // cuánto deja la vista en un punto antes de mirar a otro
    gira: 0.65,            // rad: hasta dónde mira a cada lado
    cabeza: 7,             // qué tan rápido gira la cabeza
    atiende: 0.42,         // parte del tiempo que la gente mira al jugador si lo tiene cerca
    cerca: 4,              // m: desde qué distancia lo mira
    gesto: [6, 15],        // cada cuánto hace un gesto (mirar atrás, soltar el cuello, suspirar…)
    dura: [1.6, 2.8],      // cuánto dura
    respira: 0.028,        // rad: cuánto se mueve el pecho al respirar
    hondo: 0.085,            // m que baja como mucho la cadera al frenar de una carrera (después, lo que ceden las rodillas al plantarse)
    frena: 9,              // m/s: frenando, desde qué velocidad los pies ya buscan dónde quedar
    // al frenar corriendo: m/s desde los que clava un pie adelante (nada y del todo) · m que lo adelanta y que deja atrás el otro · m que baja la cadera · s que aguanta ya detenido y que tarda en soltar · m de más que levanta el pie al juntarlos
    clava: { desde: [2.5, 4.5], largo: 0.3, atras: 0.13, baja: 0.02, queda: 0.12, sale: 0.14, alza: 0.05, pelea: 0.85, // pelea: cuánto menos lejos lo clava si viene pegando
      cae: { k: [0.55, 0.85], abre: 0.09, mas: 0.12 } }, // al caer de un salto parado: cuánto de lo anterior, de la caída suave a la fuerte · m que abre cada pie · s que aguanta de más
    asienta: 0.09,         // cuánto se mece el cuerpo al terminar de frenar (0: queda tieso)
    // un paso para acomodarse: con cuánto giro (rad) o distancia (m) lo da, cuánto espera quieto para acomodarse por menos (acomoda), cuánto dura (s; frena: mientras frena fuerte) y cuánto se levanta (m)
    paso: { giro: 0.6, lejos: 0.16, acomoda: 0.35, espera: 0.25, dura: 0.24, frena: 0.13, alza: 0.06, maxGiro: 0.95, max: 0.5, rapido: 0.36 } // max, rapido: m que se aleja un pie de la cadera, casi detenido y frenando a toda carrera
  },

  /* ---- Sigilo: la tecla va por toques: caminar → agachado → normal. Sprint, salto y deslizar lo cancelan (mando: B, quieto o a paso lento) ---- */
  sigilo: {
    tecla: "KeyZ",         // no usar Control: Ctrl+W cierra la pestaña del navegador
    camina: {              // 1.er toque: erguido y lento
      vel: 2.5,            // m/s. Sobre 2,6 las piernas ya no alcanzan a caminar: tendrían que trotar
      cadencia: 3.4,       // pasos por segundo a esa velocidad
      rodilla: [0.12, 0.3, 0.12, 0.55], // rad: cuánto va doblada la rodilla que carga: al pisar, al recibir el peso, a mitad del paso y al despegar. La altura de la cadera sale de aquí
      delante: 0.6,        // qué parte del paso queda delante de la cadera al pisar
      cuelga: 0.12,        // cuánto tarda el pie en levantar la punta después de despegar (0 a 1 del tramo en el aire)
      levanta: 0.035,      // m: cuánto sube el pie en cada paso
      brazos: 0.36,        // rad: cuánto bracean
      sonido: 0.45         // volumen de la pisada (1: como al trotar)
    },
    vel: 1.8,              // m/s agachado (2.º toque); lo que sigue es todo del agachado
    cadencia: 3.2,         // pasos por segundo a esa velocidad
    cadera: 0.47,          // m: altura de la cadera quieto
    caderaAnda: 0.525,     // m: lo mismo al moverse (más baja, la rodilla de atrás arrastra por el suelo)
    tronco: 0.62,          // rad: cuánto se echa adelante el tronco
    levanta: 0.06,         // m: cuánto sube el pie en cada paso
    vive: { pisa: [0.022, 0.075], cadera: 0.11, pecho: 0.12, ladea: 0.07, corre: 0.03 }, // cuánto acompaña el tronco · pisa: rad que cede en cada pisada, caminando y agachado · agachado: rad que giran cadera y pecho, rad que se ladea y m que pasa el peso de un pie al otro
    sonido: 0.2,           // volumen de la pisada
    alto: 1.2,             // m: lo que ocupa el cuerpo agachado (de pie, 1,56): pasa bajo cosas, y no se para si no cabe
    altura: 0.6,           // m: a qué altura te buscan los ojos de los enemigos (de pie, 1). Más baja que el muro: no te ven
    tiro: 0.85,            // m: altura desde donde sale el disparo (de pie, 1,38)
    ojos: 0.95,            // m: altura de la vista en primera persona (de pie, 1,48)
    camara: 0.34,          // m que baja la cámara en tercera persona
    cuerpo: { dobla: [0.12, 0.2], llega: [0.16, 0.27], hunde: [0.05, 0.04], arma: 0.04 } // al agacharse y al pararse: rad que el tronco se echa adelante al partir · a los cuántos s llega el peso y m que se hunden las rodillas · m que baja el arma
  },

  /* ---- Jugador y progreso ---- */
  jugador: {
    maxJugadores: 6,               // personas por partida como máximo (lista players[] en js/juego/estado.js)
    inicio: { x: 24, y: 0.01, z: 12 }, // donde apareces (y reapareces) en Plaza de Maipú
    nivelMax: 80,                  // el último traje se gana aquí
    maxPersonajes: 6,              // cuántos guarda cada persona en su navegador (personajes-guardados.js)
    xpBase: 30, xpPorNivel: 15,    // XP para subir de nivel = (xpBase + xpPorNivel × nivel) × (xpPeso[0] + xpPeso[1] × nivel)
    xpPeso: [1.6, 0.12],           // cada nivel cuesta más que el anterior: unas 5 criaturas al principio, 8 en el 10, 15 en el 30 y 33 en el 80 (antes, 3 siempre)
    vidaBase: 100, vidaPorNivel: 8,
    energiaBase: 100, energiaPorNivel: 3,
    danoPorNivel: 0.07             // +7 % de daño por cada nivel
  },

  /* ---- Quién eres antes de elegir vocación con Rubén en PM-01 (js/juego/sobrevivientes.js) ---- */
  sobrevivientes: [
    { id: "vecina", sexo: "f", opcion: "Mujer", nombre: "Sobreviviente", color: "#9db0c9", icono: "img/retratos/vecina.jpg", rol: "Vecina de Maipú", desc: "Salió con lo puesto: polerón, chaqueta de mezclilla y la mochila del liceo." },
    { id: "trabajador", sexo: "m", opcion: "Hombre", nombre: "Sobreviviente", color: "#a9a878", icono: "img/retratos/trabajador.jpg", rol: "Trabajador de turno", desc: "Lo pilló volviendo del turno: gorro de lana, chaqueta de trabajo y bototos." }
  ],

  /* ---- Trajes: cada personaje cambia de ropa al llegar a estos niveles; el primero es con el que se empieza ---- */
  trajes: {
    niveles: [1, 30, 50, 80],      // Básico (inicial), Robusto, Chatarra, Élite
    nombres: {                     // el primero es el nombre de la vocación; los demás, sus cuatro trajes
      atleta: ["Atleta", "Corredor", "Mensajero", "Rompefilas", "Relámpago"],
      ingeniero: ["Ingeniero", "Maestro", "Capataz", "Soldador", "Exo-Grúa"],
      medica: ["Médica", "Paramédica", "Rescatista", "Trauma", "Cirujana de campo"],
      veterinario: ["Veterinario", "Arriero", "Baqueano", "Domador", "Jefe de jauría"],
      grafitera: ["Grafitera", "Rayadora", "Brigadista", "Muralista", "Leyenda"],
      cantante: ["Música", "Telonera", "Solista", "Gira", "Estelar"]
    },
    nombresOtro: {                 // los mismos, cuando el traje lo lleva el otro cuerpo (config-figura.js: hace)
      ingeniero: ["Ingeniera", "Maestra", "Capataz", "Soldadora", "Exo-Grúa"],
      medica: ["Médico", "Paramédico", "Rescatista", "Trauma", "Cirujano de campo"],
      veterinario: ["Veterinaria", "Arriera", "Baqueana", "Domadora", "Jefa de jauría"],
      grafitera: ["Grafitero", "Rayador", "Brigadista", "Muralista", "Leyenda"],
      cantante: ["Músico", "Telonero", "Solista", "Gira", "Estelar"]
    },
    // el arma de bajo calibre que trae cada traje: se va con él al colgarlo. Las otras de "voc" (más abajo, en armas) son del personaje
    arma: { atleta: "subfusil", ingeniero: "clavadora", medica: "pistol", veterinario: "carabina", grafitera: "revolver", cantante: "revolver" },
    viento: 3.2,                   // m/s: viento de la calle en una ráfaga fuerte (bajo techo casi no hay)
    /* Telas que flotan, por el comienzo del nombre de su cadena de huesos (ESTANDAR.md, sección 3). aire: cuánto la arrastra el aire (1/s; liviana = alto) ·
       sube: parte del aire que la levanta (sin esto, 1) · peso: cuántas veces pesa · roce: cuánto frena sola (0 a 1 por paso; bajo = gelatina) · forma: cuánto vuelve a como fue modelada · tope: doblez máximo (rad) · pano: el paño entre cadenas también choca con las piernas, a esta distancia de más (m) · onda: ondulación del ruedo (m) */
    telas: {
      capa:     { aire: 1.5, roce: 0.035, forma: 0.010, tope: 1.5, onda: 0.012 },
      abrigo:   { aire: 1.0, roce: 0.055, forma: 0.022, tope: 1.1, dobla: 0.45, pano: 0.022, onda: 0.006 },
      poncho:   { aire: 1.1, roce: 0.050, forma: 0.020, tope: 1.0, onda: 0.008 },
      cinta:    { aire: 3.2, sube: 0.2, peso: 1.8, roce: 0.020, forma: 0.008, tope: 2.2, dobla: 0.45, calma: 0.85, onda: 0.006 }, // dobla: rad entre un tramo y el siguiente · calma: al empujarla fuera del cuerpo, qué parte de ese empujón no se vuelve velocidad
      lazo:     { aire: 1.6, sube: 0.4, peso: 1.6, roce: 0.060, forma: 0.002, tope: 3.1, dobla: 0.9, calma: 0.9, suelta: true, onda: 0.004 }, // puntas de una cinta atada al brazo: con el brazo en alto quedaban tiesas, como una garra
      panuelo:  { aire: 2.4, roce: 0.035, forma: 0.015, tope: 1.7, onda: 0.006 },
      coleta:   { aire: 1.3, sube: 0.6, peso: 1.2, roce: 0.045, forma: 0.022, tope: 0.9, onda: 0 },
      delantal: { aire: 0.6, roce: 0.070, forma: 0.030, tope: 1.2, onda: 0.003 }
    },
    // lo que se lleva a la espalda y las cintas no atraviesan, en m y con el cuerpo en reposo: caja [esquina, esquina] y tubo [punta, punta, radio]
    bultos: { atleta: { caja: [[-0.102, 0.979, 0.10], [0.102, 1.222, 0.18]], tubo: [0.099, 0.893, 0.165, 0.167, 1.258, 0.185, 0.045] } },
    camProbador: 3.6,              // m: cámara al entrar al probador
    horaProbador: 10,              // hora del día en el probador de la pantalla de inicio
    lejos: 28                      // a más metros que esto, lo que cuelga de los demás jugadores va quieto
  },

  /* ---- Simulación (lo que en red decidirá el servidor) ---- */
  simulacion: {
    semilla: 0   // azar de enemigos, daño y botín: 0 = partida distinta cada vez; otro número = siempre la misma secuencia
  },

  /* ---- Aire y contaminación de la superficie (Fase C.2; reglas en js/juego/aire.js) ----
     El gasto por zona (filterDrain) está en js/mundo/maipu-datos.js */
  aire: {
    // filtro de oxígeno de PM-01: con cuánto aire se sale, en minutos a gasto 1,0 (caminar por el centro), según su nivel
    filtro: { nivel: 1, minutos: [10, 15, 20], recarga: 8 }, // nivel fijo por ahora · recarga: s que tarda PM-01 en llenarlo desde cero
    // compresores en la calle: cada jugador usa cada uno una vez por salida. da: fracción del filtro lleno · r: m para usarlo · giro: hacia dónde mira, con el muro detrás
    compresores: { da: 0.4, r: 2.2, puntos: [
      { id: "norte", x: 194, y: 0.15, z: -304.39, giro: 3.14 },     // a 290 m del refugio
      { id: "sur", x: 97.98, y: 0.15, z: 320.13, giro: 3.12 },      // 375 m
      { id: "oeste", x: -428.25, y: 0.15, z: 40.27, giro: 2.94 },   // 480 m, camino al Templo
      { id: "oriente", x: 559.76, y: 0.15, z: -5, giro: 4.71 }      // 520 m
    ] },
    cartuchos: { basico: 240, reforzado: 330, militar: 420 }, // segundos a gasto 1,0 (solo se saquean)
    teclaCartucho: "KeyF",    // tecla que se mantiene para cambiar el cartucho y para el segundo aliento (código: "KeyF", "KeyG", "Digit5"…)
    tiempoCambio: 2.5,        // s quieto, manteniendo esa tecla, para cambiar el propio cartucho
    radioLimpio: 150,         // m alrededor del portón de PM-01 sin gasto por distancia
    distanciaPor100m: 0.08,   // +8 % de gasto por cada 100 m fuera del radio limpio
    distanciaTope: 1.4,
    esfuerzo: { quieto: 0.8, trote: 1.0, sprint: 1.25, dash: 1, dobleSalto: 0.5 }, // dash y doble salto: s fijos
    altura: { techoDesde: 8, techo: 0.85, calle: -0.3, bajoCalle: 1.3 }, // metros y multiplicadores
    interior: 0.7,            // bajo techo: con 0,6 una misión en un edificio daba para 16 min y el aire no apuraba
    tunel: 0.6,               // el túnel de la Línea 5: ese viaje es largo y no hay dónde llenar
    templo: 0.4,              // refugio dañado: reduce, no elimina
    ahogo: { duracion: 10, radioTos: 12, cadaTos: 2, estamina: 0.5 }, // filtro en 0 antes del desmayo
    velocidadRetorno: 6.5,    // m/s con que se calcula el costo de volver (trote)
    factorRuta: 1.3,          // las calles no son línea recta
    margenRetorno: 1.2,       // margen del costo de volver
    promedio: 20,             // s: qué tan lento cambia el gasto medio con que se calcula la vuelta
    ambar: 1.5,               // barra ámbar si aire < costo de volver × 1,5
    avisos: [0.5, 0.25, 0.1], // la radio avisa en estas fracciones del aire con que saliste
    // aún sin usar:
    tiempoCambioMedico: 1,    // s para que el médico cambie el de otro
    tormenta: { exterior: 2.5, interior: 0.8, aviso: 60 },
    interferencia: 300        // m sin baliza ni repetidora: el minimapa falla
  },

  /* ---- Cuadrícula de la mochila (js/juego/cuadricula.js) ----
     piezas: [casillas de ancho, de alto, cuántas unidades caben juntas en un montón]. Lo que va en las ranuras no ocupa casillas */
  inventario: {
    ancho: 10,
    // se parte con la primera; las otras se consiguen en el alijo de PM-01 con lo que pide "cuesta"
    mochilas: [
      { alto: 4, kg: 26 },
      { alto: 5, kg: 30, cuesta: { abrigo: 2, scrap: 10 } },
      { alto: 6, kg: 34, cuesta: { abrigo: 3, herram: 1, joyas: 2 } }
    ],
    bolsillo: [3, 2],         // casillas de la esquina de abajo a la derecha: lo que está entero ahí es lo único que se conserva al morir
    chalecoSobra: 6,          // chatarra que queda por cada chaleco de más en una mochila guardada cuando había dos tipos
    bandeja: 6,               // casillas de ancho de lo que se abre al lado (mueble, bulto o alijo)
    corre: 6,                 // filas por segundo que se corre esa parte al arrastrar algo cerca de su borde
    avisoMs: 2600,            // cuánto dura el aviso de por qué no se pudo, si nadie hace nada
    // lo que solo sirve en PM-01: vale = XP al guardarlo en el alijo. Cuáles pide cada mejora: "mochilas" aquí y "alijoCuesta" en base
    valor: {
      conservas: { nombre: "Caja de conservas", peso: 5, vale: 45 },
      abrigo:    { nombre: "Ropa de abrigo", peso: 2.2, vale: 30 },
      libros:    { nombre: "Manuales técnicos", peso: 1.6, vale: 30 },
      antibiot:  { nombre: "Antibióticos", peso: 0.2, vale: 70 },
      joyas:     { nombre: "Joyas", peso: 0.3, vale: 60 },
      disco:     { nombre: "Disco duro", peso: 0.5, vale: 55 },
      portatil:  { nombre: "Computador portátil", peso: 2, vale: 80 },
      herram:    { nombre: "Caja de herramientas", peso: 6, vale: 90 },
      bencina:   { nombre: "Bidón de bencina", peso: 9, vale: 130 },
      radiomil:  { nombre: "Radio militar", peso: 5.5, vale: 160 },
      pieza:     { nombre: "Pieza de refuerzo", peso: 4, vale: 120 }, // solo de noche, en las zonas peligrosas y los eventos (CONFIG.noche)
      goma:      { nombre: "Goma del Ahogado", peso: 1.5, vale: 25 },    // las suelta en su cacería (js/juego/caceria.js)
      valvula:   { nombre: "Válvula de la bomba", peso: 3, vale: 90 },
      hueso:     { nombre: "Placa de hueso", peso: 2, vale: 25 }, // del Ariete
      saco:      { nombre: "Cuero de saco", peso: 2.5, vale: 90 },
      cobre:     { nombre: "Rollo de cobre", peso: 2, vale: 25 }, // del Tendido
      aislador:  { nombre: "Aislador de porcelana", peso: 2.5, vale: 90 },
      plastico:  { nombre: "Tira de plástico", peso: 1.5, vale: 25 }, // del Sudario
      careta:    { nombre: "Máscara del Sudario", peso: 2, vale: 90 }
    },
    // 1 = bueno, 2 = raro (lo que no está es común): color del borde y cuánto tarda en descubrirse al saquear
    rareza: { antidoto: 2, medkit: 1, cartucho: 1, kit: 1, polvora: 1, rota: 1, vest: 1, conservas: 1, abrigo: 1, libros: 1, antibiot: 2, joyas: 2, disco: 1, portatil: 2, herram: 1, bencina: 2, radiomil: 2, pieza: 2, goma: 0, valvula: 2, hueso: 0, saco: 2, cobre: 0, aislador: 2, plastico: 0, careta: 2 },
    buscar: [0.35, 0.7, 1.5], // s por cosa, según su rareza (las armas cuentan como raras)
    piezas: {
      subfusil: [3, 2, 1], bombeo: [5, 2, 1], clavadora: [3, 2, 1], fusil: [5, 2, 1], cerrojo: [6, 2, 1],
      carabina: [5, 1, 1], ballesta: [4, 3, 1],
      pistol: [2, 1, 1], revolver: [2, 1, 1],
      tubo: [3, 1, 1], machete: [3, 1, 1], hacha: [4, 2, 1],
      molotov: [1, 1, 2], bengalaMano: [1, 1, 5],
      vest: [2, 2, 1], medkit: [1, 1, 1], venda: [1, 1, 3], antidoto: [1, 1, 1], energy: [1, 1, 2], kit: [1, 1, 1], cartucho: [1, 1, 1], scrap: [1, 1, 15], circuit: [1, 1, 11], polvora: [1, 1, 10], rota: [2, 1, 1],
      b9: [1, 1, 100], c12: [1, 1, 25], b556: [1, 1, 75], b308: [1, 1, 24], clavos: [1, 1, 150],
      b38: [1, 1, 40], b22: [1, 1, 100], virotes: [1, 2, 14],
      conservas: [2, 2, 1], abrigo: [2, 2, 1], libros: [2, 1, 1], antibiot: [1, 1, 3], joyas: [1, 1, 3], disco: [1, 1, 2], portatil: [2, 1, 1], herram: [3, 2, 1], bencina: [2, 3, 1], radiomil: [2, 3, 1], pieza: [2, 2, 1], goma: [1, 1, 4], valvula: [2, 1, 1], hueso: [2, 1, 4], saco: [2, 2, 1], cobre: [2, 1, 4], aislador: [1, 2, 1], plastico: [2, 1, 4], careta: [2, 2, 1]
    }
  },

  /* ---- Peso de la mochila (frena movilidad y gasta aire) ---- */
  peso: {
    libre: 0.5,               // fracción de carga sin efecto
    velocidadMin: 0.8,        // velocidad con la mochila llena
    estaminaMax: 1.3,         // gasto de estamina con la mochila llena
    aireMax: 0.2,             // +20 % de gasto de aire con la mochila llena
    sinDobleSalto: 0.9,       // desde 90 % de carga no hay doble salto
    libreAtleta: 0.65         // aún sin usar: el atleta siente el peso más tarde
  },

  /* ---- Desmayo, caída, muerte y mochila perdida (Fase C.4) ---- */
  caida: {
    desmayo: 60,              // s desmayado sin aire antes de morir
    caidoCombate: 60,         // s caído con vida 0 antes de morir
    vidaAlRevivir: 0.3,
    aireCompartido: 60,       // s de aire que recibe quien se levanta sin cartucho
    reaparecer: 30,           // s tras morir
    volver: 0.8,              // s manteniendo ESPACIO para volver ya a PM-01, muerto o tirado: solo si no hay compañeros
    bolsaVisible: 240, bolsaLuz: 26, // m desde donde se ve la mochila perdida · alto de su luz
    segundoAliento: 8,        // s manteniendo la tecla, una vez por salida (jugando solo)
    arrastre: 1.1,            // m/s arrastrándose en el suelo
    revivir: 4, revivirMedico: 2, // s que tarda un compañero en levantarte
    alcanza: 2,               // m desde cualquier parte del cuerpo caído para levantarlo
    // aún sin usar:
    desmayoClinica3: 75, revivirClinica2: 3,
    perroTraeBolsa: { alcance: 150, fraccion: 0.5 }
  },

  /* ---- Infección por mordida (js/juego/infeccion.js) y enfermería de PM-01 (js/juego/enfermeria.js) ---- */
  infeccion: {
    // probabilidad de que un golpe que entró infecte: golpe de una Pesadilla, mordida (te tiene agarrado), enjambre (polillas, pican seguido) y mordida de jefe
    prob: { golpe: 0.05, mordida: 0.15, enjambre: 0.02, jefe: 0.2 },
    etapas: [180, 420],       // s de avance para pasar a la etapa 2 y a la 3 (en PM-01 no avanza)
    aire: 1.35,               // desde la etapa 2: multiplicador del gasto de aire
    quita: 2, cada: 6,        // etapa 3: vida que se pierde y cada cuántos s
    frena: 240,               // s que el antídoto detiene el avance
    vista: [0, 0.45, 0.7, 1], vistaFrenada: 0.6 // distorsión de la vista por etapa (0 a 1) y cuánto queda de ella con el antídoto
  },
  enfermeria: {
    nivel: 1,                 // con el que parte una partida nueva; se mejora desde el alijo
    x: 52.4, y: -6.85, z: -64.1, r: 2.4, // desde dónde se usa, al lado de la camilla (metro-real.js)
    cura: [0.7, 1, 1],        // hasta qué fracción de la vida cura cada nivel
    cuesta: [null, null, null], // no se paga: cada nivel sube al traer sus piezas (js/config-piezas.js)
    fabrica: { nivel: 2, cuesta: { scrap: 5, circuit: 1 }, da: { medkit: 1, venda: 2 } },
    curaInfeccion: 3,         // nivel que cura la infección
    revive: { nivel: 3, vida: 0.2, espera: 300 }, // trae a un compañero caído: con cuánta vida y s hasta poder hacerlo de nuevo
    filtro: [1, 0.95, 0.9],   // cuánto se gasta el filtro afuera con cada nivel (1: normal)
    venda: 15,                // vida que da una venda
    // si la sala subió los remedios al tren (senal.js): cuánto más cura, s que atenderse frena la infección que todavía no puede curar, vendas de más al fabricar, y con cuánta vida y cada cuántos s trae a un caído
    remedios: { cura: 0.15, frena: 120, venda: 1, revive: { vida: 0.4, espera: 200 } }
  },

  /* ---- Taller de PM-01 (js/juego/taller.js): repara, fabrica y modifica armas con lo del alijo. Recetas y trueques: {id: cantidad} ---- */
  taller: {
    x: 55, y: -6.45, z: -44.6, r: 2.4, // el banco de trabajo (metro-real.js)
    cuesta: [null, null, null], // no se paga: cada nivel sube al traer sus piezas (js/config-piezas.js)
    // tiros o golpes que aguanta cada arma antes de quedar inservible. La que no está (el tubo, los lanzables) no se gasta
    // Aguantan unas tres salidas con toda su munición, y desde que avisa queda más de media (tests/municion.js, «desgaste»)
    dura: { pistol: 1200, subfusil: 2400, bombeo: 750, clavadora: 2400, fusil: 2100, cerrojo: 600,
      machete: 1200, hacha: 900, revolver: 750, carabina: 1500, ballesta: 480 },
    avisa: 0.8,               // con esta fracción gastada avisa una vez
    repara: { igual: 1, rota: 0.5 }, // se repara desarmando otra del alijo: cuánto arregla una del mismo tipo y cuánto un arma rota cualquiera (el botín «rota»)
    apuro: 0.5,               // arma de fuego rota o ya avisada, y sin otra que desarmar: el banco la deja gratis con este gasto, para que nadie quede solo con el tubo
    reparaTren: 1.5,          // por cuánto se multiplica lo que rinde un arma rota si la sala subió las herramientas al tren (senal.js); se suma a lo de Nacho
    rotaDano: 0.5,            // un arma cuerpo a cuerpo rota pega esto; una de fuego no dispara
    rotaTope: 0.25,           // en red, cuánto del daño máximo creíble acepta el servidor de quien tiene un arma rota en la mano
    // modificaciones, desde el nivel que dice: multiplican el dato del arma. sordo: volumen del tiro
    mods: {
      mira:        { nombre: "Mira", nivel: 3, cambia: { disp: 0.8, apunta: 0.5 }, cuesta: { circuit: 4, scrap: 4 }, en: ["pistol", "subfusil", "bombeo", "fusil", "revolver", "carabina", "clavadora", "ballesta"] },
      cargador:    { nombre: "Cargador ampliado", nivel: 3, cambia: { cap: 1.5 }, cuesta: { scrap: 10, rota: 1 }, en: ["pistol", "subfusil", "bombeo", "fusil", "cerrojo", "carabina", "clavadora"] },
      silenciador: { nombre: "Silenciador", nivel: 3, cambia: { ruido: 0.35 }, sordo: 0.35, cuesta: { scrap: 12, circuit: 2 }, en: ["pistol", "subfusil", "fusil", "cerrojo", "carabina"] },
      sellos:      { nombre: "Sellos de goma: se gasta la mitad", nivel: 2, cambia: {}, cuesta: { goma: 2, valvula: 1 }, en: ["pistol", "subfusil", "bombeo", "clavadora", "fusil", "cerrojo", "revolver", "carabina", "ballesta"] },
      hueso:       { nombre: "Refuerzo de hueso: empuja y aturde más", nivel: 2, cambia: { empuje: 1.4, aturde: 1.4 }, cuesta: { hueso: 2, saco: 1 }, en: ["machete", "hacha"] },
      cobre:       { nombre: "Resorte de cobre: recarga 20 % más rápido", nivel: 2, cambia: { recarga: 0.8 }, cuesta: { cobre: 2, aislador: 1 }, en: ["pistol", "subfusil", "bombeo", "clavadora", "fusil", "cerrojo", "revolver", "carabina", "ballesta"] },
      culata:      { nombre: "Culata forrada: patea 30 % menos", nivel: 2, patea: 0.7, cuesta: { plastico: 2, careta: 1 }, en: ["pistol", "subfusil", "bombeo", "clavadora", "fusil", "cerrojo", "revolver", "carabina", "ballesta"] }
    },
    // mejoras del traje con piezas de jefe. bit: con qué número se guarda (no cambiarlo) · filtro: cuánto más dura
    trajes: {
      tela: { bit: 1, nombre: "Tela encerada", dice: "el filtro dura 10 % más", nivel: 2, filtro: 1.1, cuesta: { goma: 4, valvula: 2 } },
      hombreras: { bit: 2, nombre: "Hombreras de hueso", dice: "las embestidas de los jefes te botan la mitad", nivel: 2, empuje: 0.5, cuesta: { hueso: 4, saco: 2 } },
      suela: { bit: 4, nombre: "Suela aislante", dice: "el piso peligroso de los jefes te quita la mitad", nivel: 2, piso: 0.5, cuesta: { cobre: 4, aislador: 2 } },
      velo: { bit: 8, nombre: "Velo de plástico", dice: "las Pesadillas te ven recién de más cerca", nivel: 2, ve: 0.7, cuesta: { plastico: 4, careta: 2 } }
    },
    // recetas: n unidades de id desde ese nivel del taller
    hace: [
      { id: "vest", n: 1, nivel: 1, cuesta: { abrigo: 1, scrap: 8 } },
      { id: "machete", n: 1, nivel: 1, cuesta: { scrap: 6 } },
      { id: "hacha", n: 1, nivel: 1, cuesta: { scrap: 10 } },
      { id: "herram", n: 1, nivel: 1, cuesta: { scrap: 18, circuit: 2 } },
      { id: "molotov", n: 1, nivel: 1, cuesta: { scrap: 2 } },
      { id: "clavos", n: 40, nivel: 1, cuesta: { scrap: 1 } },
      { id: "virotes", n: 3, nivel: 1, cuesta: { scrap: 1 } },
      { id: "b9", n: 50, nivel: 2, cuesta: { scrap: 2, polvora: 2 } },
      { id: "b38", n: 30, nivel: 2, cuesta: { scrap: 2, polvora: 2 } },
      { id: "b22", n: 85, nivel: 2, cuesta: { scrap: 1, polvora: 1 } },
      { id: "b556", n: 50, nivel: 2, cuesta: { scrap: 3, polvora: 3 } },
      { id: "b308", n: 16, nivel: 2, cuesta: { scrap: 3, polvora: 3 } },
      { id: "c12", n: 20, nivel: 2, cuesta: { scrap: 2, polvora: 3 } },
      { id: "clavadora", n: 1, nivel: 2, cuesta: { scrap: 10, circuit: 3 } },
      { id: "revolver", n: 1, nivel: 2, cuesta: { rota: 2, scrap: 8 } },
      { id: "carabina", n: 1, nivel: 3, cuesta: { rota: 3, scrap: 12 } }
    ]
  },
  /* ---- Sobrevivientes de PM-01: cada uno abre su tienda por trueque (sin dinero) y pide encargos, de a uno. Llegan
     cuando los rescatan (rescates.js): al principio en PM-01 solo está Rubén. da y por salen y entran del alijo; cada encargo es una vez por partida y su XP es para todos.
     Para agregar uno basta sumarlo aquí: lugar, giro (hacia dónde mira, radianes), cuerpo (vocación) y traje ---- */
  oficios: {
    // Catalina Desrosiers, 46: llegó de Haití hace diez años y era la doctora de turno en Chacabuco. Seca para hablar, se ríe de noche. Con ella la enfermería rinde un nivel más, y se encarga del aire
    medica: { nombre: "Catalina", oficio: "médica", x: 55.2, y: -6.85, z: -63.2, giro: 1.57, cuerpo: "catalina", traje: 1,
      saluda: "Siéntate. Primero te miro y después me cuentas.",
      ronda: [[55.2, -63.2, 1.57], [55.2, -65.9, -1.57], [54.6, -64.6, 1.57], [55.1, -67.6, 1.57]], // [x, z, giro]: su puesto (el primero) y adónde va de su zona
      // la enfermería todavía sin corriente (AVZ.a.enf) y lo que dice cuando se enciende
      sinLuz: ["Con esta linterna coso a ciegas. Tráiganme luz.", "Acércate a la linterna. Más. Ahí.", "Hay una torre médica en Pajaritos con un generador. Con eso yo veo lo que corto."],
      conLuz: "Ah. Ahora veo la cara que traen. Siéntense todos.",
      agua: "Hay agua en la llave. Los filtros los lavaba con un vaso; ahora sí quedan limpios.", // si El Ahogado se quedó tapando
      dichos: ["Si te duele, me dices. Si no te duele, igual te miro.", "En Chacabuco atendía cuarenta por turno. Aquí son pocos y se portan peor.",
        "El filtro no se lava con saliva. Me lo traes a mí.", "No me traigas héroes. Tráeme vendas.", "De noche me río sola. No es nada, es el cansancio.",
        "Respira por la nariz. El aire de aquí abajo está limpio, aprovéchalo.", "Mi mamá decía que el miedo se cura comiendo. No hay comida, así que cuídense."],
      pasa: ["¿Volvieron todos? Cuéntamelos.", "No corran en mi enfermería.", "Lávate las manos antes de tocar algo."],
      herido: "Siéntate. Esa herida no se cierra mirándola.", infectado: "Tienes los ojos amarillos. Antídoto, ahora, no mañana.", sinAire: "Ese cartucho ya no da más. Cámbialo antes de subir.",
      limpia: { por: { venda: 1 }, da: 120 }, // cartucho gastado del alijo: qué cuesta limpiarlo y con cuántos s vuelve. Solo recibe los que traen menos que eso
      cambia: [{ da: { medkit: 1 }, por: { venda: 3 } }, { da: { antidoto: 1 }, por: { antibiot: 2 } }, { da: { venda: 3 }, por: { abrigo: 1 } }],
      encargos: [] }, // en config-encargos.js
    // Ignacio Painemal, 24, de familia mapuche y criado en El Carmen: arreglaba micros con su tío. Habla rápido y no bota nada. Con él, un arma rota rinde más al reparar
    mecanico: { nombre: "Nacho", oficio: "mecánico", x: 55.6, y: -6.85, z: -41, giro: 1.57, cuerpo: "nacho", traje: 1, repara: 1.5,
      saluda: "Si suena, tiene arreglo. Si no suena, también, pero sale más chatarra.",
      ronda: [[55.6, -41, 1.57], [54.9, -44, -1.57], [55.2, -48.3, 0], [52.6, -41.3, 1.57]],
      dichos: ["Mi tío arreglaba micros con alambre y fe. Yo tengo alambre.", "No boten nada. Ni el tornillo chueco, ese también sirve.",
        "En El Carmen la micro pasaba cuando quería. Igual que ahora las Pesadillas.", "Tráiganme chatarra y les devuelvo milagros. Chicos, eso sí.",
        "Un día armo una moto con todo esto. Una moto, compadre.", "Esa arma suena raro. ¿No la escuchái? Yo sí."],
      pasa: ["¡Ojo con el cable!", "Déjenlo en el banco, después lo ordeno.", "¿Escucharon eso? Era el compresor. Creo."],
      gastada: "Pásame eso. Con ese cañón vai a matar a alguien, y no al que querí.",
      cambia: [{ da: { vest: 1 }, por: { scrap: 14 } }, { da: { clavadora: 1, clavos: 60 }, por: { scrap: 24 } }, { da: { herram: 1 }, por: { libros: 2, scrap: 8 } }, { da: { circuit: 6 }, por: { disco: 1 } }, { da: { scrap: 25 }, por: { bencina: 1 } },
        { da: { polvora: 4 }, por: { scrap: 8 } }, { da: { b9: 50 }, por: { rota: 1 } }, { da: { c12: 16 }, por: { rota: 1, scrap: 2 } }, { da: { revolver: 1, b38: 12 }, por: { rota: 3 } }, { da: { bombeo: 1, c12: 6 }, por: { rota: 4, herram: 1 } }],
      encargos: [] } // en config-encargos.js
  },
  /* ---- Rescates de sobrevivientes (js/juego/rescates.js): dónde está cada uno en el Maipú real, qué sale al encontrarlo y cómo camina hasta PM-01 ---- */
  // cómo se mueven por su zona (taller-vista.js): sale de la hora, así se ven igual en todas las pantallas. Los pares van a su puesto y los impares a otro punto
  oficiosRonda: { para: 16, anda: 6, vel: 1.1, mira: 2.5, // s quieto en cada punto · s del tramo caminando · m/s · m a los que se da vuelta a mirarte
    calla: 25, pasaCada: 90, pasaR: 3.5 },                  // s entre dos frases al hablarle · s entre dos frases al pasar · a cuántos m
  rescates: {
    porJugador: 2, topeOla: 90, solo: 20, oyen: 60, // Pesadillas de más por compañero · s máximos de la oleada · s sin nadie a menos de "oyen" m para que se esconda de nuevo
    sep: 2.6, vel: [2.5, 9.5], atraso: 0.25, // m a los que sigue al que lo guía · m/s, más lento o más rápido según cuánto se atrase · s de atraso con que se dibuja en red (el servidor avisa cada 0,17)
    miedo: 6, miedoDura: 10, calma: 4, // m a los que una Pesadilla lo hace agacharse y quedarse · s que aguanta así antes de correr, y cuántos corre
    rastro: 160, salto: 25,          // pisadas que recuerda (una cada 0,7 m) · m de un golpe (ascensor, reaparecer) con que pierde a su guía
    llega: 7, cerca: 30,             // m del portón en que entra solo · a cuántos entra si su guía ya bajó
    jefesDesde: 25,                  // (en la primera salida ya se llega al 10) nivel desde el que El Tendido y El Sudario rondan de noche aunque Catalina no esté en casa: antes matan a quien sale por primera vez
    jefesTras: 150,                  // s que esperan todavía desde que Catalina llega, si nadie entra a PM-01: así no le cortan la palabra en la puerta
    ve: 14, atasco: 240,             // m a los que se la ve por primera vez · s buscando sin avanzar hasta que Rubén repite la última pista con otras palabras
    guardia: { sale: 34, alto: 6, lejos: 30, vuelven: 600 }, // las del camino: m y m de altura a los que aparecen (el piso vecino) · s sin nadie cerca para irse · s que tardan en volver las que caen
    aviso: 25, xp: 220, xpPresa: 14,              // s en la calle hasta que Rubén habla del que falta · XP para los que estén cerca de PM-01
    // sale: por dónde llegan las Pesadillas
    quienes: {
      // Catalina ya no está en la farmacia: hay que seguirle el rastro (rescates-rastro.js) hasta el último piso de City Point. La escala está trancada en la calle y caída al final
      medica: { x: -39.5, y: 19.9, z: -124.2, giro: -1.57, n: 7, tipos: ["apretados", "atrasado"], sale: [[-66, -119.5, 19.9], [-27.2, -111, 19.9], [-53, -103, 19.9]], disp: 1.2,
        // Hernán, el que ella encontró malherido arriba (hernan.js): la pierna rota y un cilindro casi vacío
        hernan: { cuerpo: "herido", x: -38.65, z: -124.2,
          cuenta: 14, grita: 17, tabla: 14, ata: 24, // s desde que le hablan hasta que cuenta, y hasta que le endereza la pierna y él grita: ahí vienen · s de oleada en que pide un poco más, y en que la pierna queda lista
          ruido: 70,                      // m a los que se oye el grito
          aire: 480, avisa: [0.5, 0.2],   // s que le quedan desde que se decide (la bajada cargándolo toma 2 a 4 min peleando) · con qué parte del aire lo dice Catalina
          peso: { nombre: "HERNÁN", la: "a Hernán", kg: 0, vel: 0.62 }, // en brazos: sin arma, sin correr
          r: 2.2, cama: { x: 53.2, y: -6.85, z: -68.1, alto: 0.62, r: 2.4 }, // la segunda camilla de la enfermería
          grito: "¡Aaaah! ¡La pierna, la pierna!",
          alza: "Con las dos manos. Una bajo la espalda, la otra bajo las rodillas.",
          suelo: ["Yo me quedo con él. Usted encárguese.", "Déjemelo aquí. Vaya.", "Aquí estoy con él. Rápido."],
          aguja: ["Va respirando más corto. No se detengan.", "La aguja está en cero. ¡Falta poco, Hernán, aguante!"],
          muere: "Paren... Paren. Ya no está. Déjenmelo aquí un momento.",
          cama_dice: "Ya. Respire, Hernán. Esto es aire de verdad, no de tarro.",
          dichos: ["No me acuerdo de la bajada. Me acuerdo de que no me soltaron.", "Subí a buscar tornillos y se vino el piso abajo. Tornillos, imagínese.", "La doctora dice que en dos meses camino. Yo le digo que en uno, y se enoja."] },
        zona: [-5, -150, 95],               // x, z y radio de lo que muestra el mapa mientras no la vean
        // titulo y dice: lo que lee quien la encuentra · papel: lo que se alcanza a leer en la hoja, sin tocarla (hasta 6 renglones de 14 letras) · ruben: lo que les cuenta por radio a los que andan lejos · muro: pegada en una pared · sangre: por dónde gotearon los heridos, de la calle a la pista
        pistas: [
          { id: "farmacia", x: -16.6, y: 1.18, z: -160, giro: 1.57, papel: ["Aquí no queda", "ni una venda.", "Hay heridos", "en el TEATRO.", "Voy sola.", "     C.D."], sangre: [[-15.7, 0.15, -160], [-11, 0.15, -159.2], [4, 0.15, -159.4], [20, 0.15, -175]], txt: "LEER LA RECETA", titulo: "RECETA, LETRA DE DOCTORA",
            dice: "Aquí ya no queda ni una venda. Me vinieron a buscar del Teatro: hay heridos en los camarines. Voy sola, por el costado. C. Desrosiers.",
            ruben: "Encontraron una receta de la doctora. Se fue al Teatro, a ver a unos heridos en los camarines. Se entra por el costado, por Chacabuco." },
          { id: "teatro", x: 60.8, y: 0.99, z: -186.4, giro: 0, papel: ["faltan vendas", "CITY POINT", "consultas", "arriba"], sangre: [[67.2, 0.2, -177.3], [67, 0.2, -179.3], [60.1, 0.2, -179.6], [60.2, 0.2, -181.6], [60.7, 0.2, -185.4]], txt: "MIRAR LAS VENDAS", titulo: "SU CREDENCIAL, ESCRITA POR ATRÁS",
            dice: "Alcancé a vendar a los que pude y se me acabó todo. Me dicen que quedan insumos en City Point, en las consultas que están encima de las tiendas. Voy y vuelvo.",
            ruben: "La doctora pasó por los camarines y se quedó sin vendas. Iba a City Point a buscar más, a las consultas de arriba de las tiendas." },
          { id: "escala", x: -31.31, y: 1.5, z: -99.6, giro: 1.57, muro: 1, papel: ["HAY UN HERIDO.", "Sola no puedo", "bajarlo. Suba", "por el patio", "de comidas.", "Último piso."], sangre: [[-13.7, 0.15, -116], [-13.7, 0.15, -106], [-16.5, 0.15, -102.8], [-24.5, 0.15, -102.4], [-27.7, 0.15, -99.6], [-30.9, 0.15, -99.6]], txt: "LEER EL PAPEL", titulo: "PAPEL PEGADO CON CINTA",
            dice: "Arriba hay un hombre malherido y yo sola no lo puedo bajar. Tranqué esta escala por dentro. Dé la vuelta por el patio de comidas. Estamos en el último piso, donde guardan los insumos. Golpee despacio.",
            ruben: "La doctora trancó la escala de City Point. Está arriba con un herido y no lo puede bajar sola. Suban por las comidas, hasta el último piso, donde guardan los insumos." }],
        // lo mismo con otras palabras, si llevan rato sin avanzar: [sin pistas, con la primera, con la segunda, con la tercera]
        otra: [["La doctora atendía donde se compran los remedios, en Chacabuco. Miren los mesones: algo habrá dejado escrito.", "Al norponiente, la farmacia que da a la calle. Los doctores escriben hasta en las servilletas."],
          ["Se fue a donde hay telón. Busquen atrás, donde se arreglan los artistas.", "La vinieron a buscar por unos heridos. ¿Ya vieron los camarines del Teatro?"],
          ["Andaba buscando vendas, en las consultas que están encima de las tiendas. City Point, el que tiene la torre.", "City Point. Si una puerta no abre, lean lo que tenga pegado."],
          ["Arriba del todo, donde guardan los insumos. Por las comidas se llega a la otra parte de la escala.", "Si la escala se corta antes del final, busquen en ese piso por dónde se cayó el techo. Por ahí se sube."]],
        yaVista: ["Ya saben dónde está la doctora: en lo alto de City Point. Vuelvan por ella."],
        busca: ["Pregunten por ella en la farmacia de Chacabuco, al norponiente.", "Se fue a ver a unos heridos al Teatro, a los camarines.", "Buscaba vendas en City Point, en las consultas de encima de las tiendas.", "Está en el último piso de City Point con un herido, donde guardan los insumos."],
        // por dónde se entra a cada lugar de los de arriba: [x, y, z], ahí lo marca el mapa · cerca: lo que se dice estando a menos de 32 m
        hacia: [[-9.6, 0.15, -161.6], [66, 0.2, -175.8], [-13.2, 0.15, -107.5], [-20, 0.15, -111.5]],
        cerca: ["Entren a la farmacia y miren el mesón. La doctora dejó algo escrito.", "Entren al Teatro por el costado, hasta los camarines.", "Busquen la escala que sube a las consultas. Tiene un papel pegado.", "Suban por el patio de comidas hasta el último piso."],
        // las que viven en el camino: [criatura, x, y, z, desde cuántos jugadores]
        guardia: [["atrasado", -9, 0.15, -156.5], ["apretados", -2, 0.15, -166], ["atrasado", 52, 0.2, -188], ["apretados", 66, 0.2, -188.4], ["atrasado", 62, 0.2, -194.4, 2],
          // City Point: su propio escuadrón (js/juego/pesadillas-citypoint.js), de a poco y cada vez más junto mientras se sube
          ["cortina", -50, 0.15, -119], ["pliegue", -62, 0.15, -105], ["abrazo", -46, 4.9, -116], ["ovillo", -60, 4.9, -101], ["pliegue", -53, 9.4, -119.5], ["pliegue", -40, 12.9, -102.5], ["abrazo", -28, 12.9, -112, 3],
          ["tabique", -53, 16.4, -111], ["cortina", -38, 16.4, -119], ["pliegue", -62, 16.4, -119.5], ["ovillo", -46, 16.4, -102.5, 2],
          ["ovillo", -56, 19.9, -119.5], ["cortina", -70, 19.9, -112], ["pliegue", -53, 19.9, -106], ["tabique", -46, 19.9, -119.5, 2], ["pliegue", -34, 19.9, -119.5, 3]],
        // las que atrajo el grito y esperan en la vuelta, con ella detrás: salen cuando ya los sigue, una sola vez. Mismo formato
        vuelta: [["pliegue", -62, 16.4, -119.5], ["ovillo", -38, 16.4, -119], ["abrazo", -28, 12.9, -112], ["pliegue", -46, 4.9, -116], ["tabique", -53, 9.4, -119.5], ["cortina", -46, 16.4, -102.5],
          ["ovillo", -50, 0.15, -119], ["apretados", -9, 0.15, -156.5], ["atrasado", -2, 0.15, -166, 2], ["pliegue", -40, 12.9, -102.5, 3]],
        pide: "Catalina salió hace dos días a ver a un enfermo, al centro médico de Chacabuco, al norponiente. Partan por la farmacia, que da a la calle. No sabe lo de Elisa. Eran amigas.",
        ve: "Llegaron. Él es Hernán, lo encontré con la pierna quebrada. Antes de moverlo tengo que enderezársela, y va a gritar. Cuiden esa entrada, que lo van a oír todas.", cuenta: "A la cuenta de tres, Hernán. Uno... dos...", tabla: "¡Ya tengo la tabla puesta! ¡Aguanten un poco más!",
        va: "Ese filtro es de Elisa. ¿Dónde está ella?... Ya. No me lo digan aquí. Caminen ustedes adelante, yo los sigo.",
        // botada la oleada, los que están con ella deciden. voto: s para decidir desde el primero · r: m de ella para que cuente
        // dura: s hasta que parte · miedo: cuánto aguanta agachada con una Pesadilla encima, de lo normal · da: lo que deja en el alijo al llegar (cargándolo, su maletín se gasta en él) · casa: lo que dice en PM-01 · elisa: lo que dice de ella, ya en casa · tarde: lo cargaron y no alcanzó
        adios: { voto: 20, r: 15, titulo: "¿QUÉ HACEMOS CON HERNÁN?", ahora: "Catalina no puede bajar sola a Hernán. Decidan al lado de ella.",
          dice: "La pierna quedó firme. Pero miren la aguja. Respiró aire de afuera y el pecho ya no le da para un filtro. Le queda para un rato. Después de eso, no hay nada que yo pueda hacer. Y sola no lo bajo.",
          carga: { dura: 6, op: "LLEVARLO EN BRAZOS", que: "Uno lo carga hasta la enfermería, sin arma y sin correr. Si se le acaba el aire en el camino, muere.", dice: "Entonces rápido. Le dejo puesta la mascarilla. Uno lo carga y los otros lo cuidan.", casa: "Acuéstenlo en la camilla del fondo. Aquí el aire está limpio.", elisa: "Elisa me habría retado por subir sola. Y después lo habría cargado ella. Gracias por hacerlo ustedes." },
          deja: { dura: 13, miedo: 0.35, da: { medkit: 2, venda: 3, antibiot: 1 }, op: "DEJARLO AQUÍ", que: "Catalina lo duerme para que no sufra y se despide. Bajan livianos, con los insumos que juntó.", dice: "Hernán, míreme. Le voy a poner algo para que descanse. No le va a doler. No, todavía no nos vamos... Yo me quedo hasta que se duerma.", casa: "Ahí están los insumos que junté. Ordénenlos ustedes. Yo necesito un minuto.", elisa: "Elisa habría cargado a ese hombre por las escalas. Usted y yo lo sabemos. Yo también me fui, no crea que se me olvida." },
          tarde: { casa: "Se llamaba Hernán. Anótenlo en alguna parte, por favor.", elisa: "Elisa decía que uno carga igual, aunque no alcance. Ustedes lo cargaron. Eso yo lo vi." } } },
      // Nacho se les escapó a Los Topos, que lo querían para echar a andar el tren, y se escondió en la sala de máquinas del Mercado: deja el generador andando para que la bulla junte Pesadillas y nadie baje a buscarlo. No lo cuenta: lo calla hasta «Último turno»
      // sale: al pie de las dos rampas, oriente y poniente. Más arriba no: el camino se calcula en planta y se iban por la nave · oyen: m de él en que todavía se está con él (el estacionamiento mide 80)
      mecanico: { x: 387.25, y: -4.25, z: -224.8, giro: 1, sale: [[371.4, -291.81, -4.25], [324.76, -290.09, -4.25]], disp: 1.2, porJugador: 1, oyen: 110,
        // el ruido del generador las trae de a tandas: primero por la rampa del oriente, después por la otra, al final por las dos. quedan, cada: la que sigue sale cuando quedan tantas o a esos s · por: entradas de sale
        quedan: 2, cada: 40, tope: 130, olas: [
          { por: [0], tipos: ["apretados", "atrasado", "atrasado", "apretados", "atrasado"] },
          { por: [1], tipos: ["atrasado", "apretados", "atrasado", "manoteo", "apretados", "atrasado", "atrasado", "apretados"], dice: "¡Por la otra rampa! ¡Prendan la cámara de frío y, cuando entren, ciérrenles la puerta!" },
          { tipos: ["apretados", "atrasado", "atrasado", "apretados", "atrasado", "manoteo", "atrasado", "apretados", "atrasado", "apretados"], dice: "¡Vienen por todos lados! ¡Una máquina a la vez, que el generador no da para dos!" }],
        // las máquinas que prende el jugador (rescates-maquinas.js), en metros del mercado. boton: dónde se prende · ruido: hasta dónde van · dura: s que suena · cada: s para prenderla de nuevo
        // r: m del botón · oye: m a los que la oye la que todavía no baja · junto, suelta: m a los que la gente les importa más que el ruido, y a los que se olvidan de él · pica: s que no se distrae la que recibió un golpe · camara: por dentro, de esquina a esquina
        maq: { r: 2, oye: 60, junto: 4.5, suelta: 3, pica: 4, camara: [13.4, 49, 19.75, 57], golpes: 45, lista: {
          bombas: { nombre: "LAS BOMBAS", boton: [60.3, 48.6], ruido: [58.7, 54.2], dura: 14, cada: 24 },
          frio: { nombre: "LA CÁMARA DE FRÍO", boton: [18.2, 48.6], ruido: [16.6, 54.6], dura: 34, cada: 12 } } },
        pide: "Abajo del Mercado hay luz, y no debería. Es Nacho, el mecánico: tiene andando un generador que se oye hasta aquí. Bajen por las rampas, antes que lo oigan otros.",
        ve: "¿Vienen del túnel? ¿No? Uf. Dejé esto andando para que se llenara de Pesadillas y no bajara nadie. ¡Y ahora bajan todas! Prendan las bombas: van donde hay bulla.",
        va: "Ya. Lo corto yo... Escuchen. Se me había olvidado el silencio. Caminen, yo los sigo. Pero por arriba: por el túnel yo no voy.",
        da: { scrap: 12, circuit: 2 }, casa: "Oye, si alguien pregunta por un mecánico, aquí no hay ninguno. Les arreglo lo que quieran, pero esos escombros del andén déjenlos donde están." }
    }
  },

  // las oleadas de rescates y misiones (js/juego/llegadas.js): m que se reparten alrededor de su entrada · no salen por una con alguien a menos de "cerca" m, ni a menos de "ve" m y a la vista
  llegadas: { reparte: 2, cerca: 10, ve: 45 },

  /* ---- Base PM-01: regreso y alijo (Fase C.3; js/juego/ciclo-base.js) ---- */
  base: {
    xpPorKilo: 4,             // XP por kilo descargado en el alijo
    bonoRegreso: { aireMinimo: 0.2, xp: 0.15 }, // volver con 20 % de aire o más: +15 % de la XP de la salida
    dotacion: 4,              // al salir con menos que esto entre la mochila y el alijo, Rubén completa: munición de cada arma puesta (veces "suelta") y una venda
    alijo: [60, 120, 240, 360], // kg por nivel del almacén
    alijoCuesta: [null, { herram: 1, conservas: 2, scrap: 20 }, { bencina: 2, radiomil: 1, circuit: 12, scrap: 30 }, { pieza: 3, herram: 1, scrap: 30 }], // qué se gasta del alijo para llegar a cada nivel
    // aún sin usar (mejoras de la base):
    costoNivel: [
      { chatarra: 10, circuitos: 2,  propio: 6 },
      { chatarra: 20, circuitos: 6,  propio: 12, segundo: 6 },
      { chatarra: 30, circuitos: 12, propio: 20, segundo: 12 }
    ],
    botinPorJugadores:    [1.0, 1.2, 1.4, 1.6, 1.8, 2.0], // índice = jugadores − 1
    costoPorJugadores:    [0.5, 0.7, 0.85, 1.0, 1.15, 1.3],
    enemigosPorJugadores: [0.6, 0.8, 0.9, 1.0, 1.15, 1.3],
    nivelRefugio: [0, 6, 13],
    repetidora: { chatarra: 6, circuitos: 3, celdas: 10, max: 3 },
    descuentoConstructor: 0.2,
    encargosPorDia: 3
  },

  /* ---- Partida en red (el servidor es npm start; ver sim/partidas.js y js/core/red-comun.js) ---- */
  red: {
    envios: 30,        // veces por segundo que el servidor manda el estado (la física va siempre a 60)
    retrasoMax: 0.35,  // s: hasta cuánto puede crecer ese atraso si la conexión por internet es irregular
    retraso: 0.1,      // s: a los demás se los ve con este atraso para que se muevan suave aunque lleguen mensajes tarde
    cadaEnemigos: 3,   // el servidor piensa los enemigos 1 de cada tantos pasos (3 = 20 veces por segundo)
    enviosEnemigos: 10,// veces por segundo que se mandan las posiciones de los enemigos
    verColoso: 240,    // m: La Hora Punta se ve desde más lejos
    verEnemigos: 100,  // m: a cada jugador solo le llegan los enemigos a esta distancia
    maxEnemigos: 140,  // y como máximo estos, los más cercanos
    alcanceGolpe: 135, // m: más lejos que esto el servidor no acepta un disparo
    golpesPorSegundo: 90, // impactos que acepta por jugador (una escopeta suma sus perdigones en uno)
    xpCompartida: 70,  // m: todos los que estén a esta distancia de un enemigo que muere reciben XP
    tapado: 45,        // s que, como mucho, nadie golpea a quien entró y todavía ve «Preparando la ciudad…»
    silencio: 1,       // s sin noticias de un jugador antes de soltarle las teclas en el servidor
    vuelve: 60,        // s que se le guarda el lugar a quien se le cortó la conexión, y que su juego pasa intentando volver
    curaMs: 900,            // ms entre dos curas que acepta el servidor: la que se usa antes espera su turno, no se pierde
    sinNoticias: 8,    // s sin noticias del servidor antes de dar la conexión por cortada
    separacion: 1.4,   // m entre jugadores al aparecer
    maxPartidas: 8     // partidas a la vez en un mismo servidor
  },

  /* ---- Duelo 1v1 (js/core/red-duelo.js): Duelo en el menú de inicio, o ?duelo=1 ---- */
  duelo: {
    jugadores: 2,
    dano: 1,           // multiplicador del daño de las armas contra el otro jugador
    cabeza: 1.5,
    radio: 0.34,       // m: grosor del cuerpo como blanco
    sobreTiro: 0.37,   // m de cuerpo por encima de la altura desde donde dispara
    atrasoMax: 0.3,    // s: hasta cuánto se retrocede al rival para compensar la conexión
    adelanto: 0.25,    // s que se le perdona a un tiro que llega antes de lo que da la cadencia
    reaparecer: 3,     // s entre que uno muere y parte la ronda siguiente
    proteccion: 1,     // s sin recibir daño del rival al aparecer
    arena: { x: 1500, z: -200 }, // dónde está Techos de Pajaritos (js/mundo/duelo-arena.js): lejos del mapa, no se ve desde él
    gana: 3,           // rondas para ganar: al mejor de 5
    espera: 3,         // s desde que entra el segundo hasta la primera ronda
    descanso: 6,       // s entre que termina un duelo y parte otro
    aire: { desde: 45, hasta: 90, alto: 24, dano: 9, cada: 0.5 }, // aire contaminado: s en que empieza a subir y en que llega a "alto" m. Quita "dano" cada tantos s
    zombis: { count: 4, mult: 1, radius: 7, lvl: 2, pool: ["apretados", "atrasado", "manoteo"] } // por foco; hay dos, en la calle
  },

  /* ---- Habilidades: tres por vocación (js/juego/habilidades.js; lo que se ve, en habilidades-vista.js) ----
     tactica: gasta el recurso propio (costo, de 100) y espera "recarga" s · comodidad: solo espera · definitiva: se carga peleando (con "sinCarga" también solo espera)
     zona: lo que deja en el mundo. dura: s (0: queda puesto) · max: cuántas por jugador; al poner otra se va la más vieja · radio y alcance: m
     aturde: s · dano: a nivel 1, sube con el nivel · atrae y distrae: como en "efectos" · espera: s de vuelo antes de empezar
     Para probarlas sin gastar ni esperar: ?habilidades en la dirección */
  // el perro del veterinario (js/juego/perro.js): lo mueve el servidor y lo ven todos
  perro: {
    lado: [1.5, 0.95], // m adelante y al lado de su dueño
    vel: 15, trote: 9, // m/s yendo a una orden y, a lo menos, siguiendo
    lejos: 45,         // m: más lejos que eso, o sin camino, aparece junto a su dueño
    salto: 3,          // m: si su dueño cambia de lugar así de lejos de una vez (la compuerta de PM-01), aparece con él apenas pisa
    ruta: 6000,        // celdas que revisa al buscar un camino
    olfato: { cada: 34, dura: 14, lejos: 12, busca: 3500 }, // en una cacería guía solo hacia la huella o la guarida. cada: s entre una vez y otra · dura: s que va adelante · lejos: más cerca que esto ya no guía · busca: cuadros de calle que revisa
    guardia: { cada: 12, cerca: 3.4, dano: 10, aturde: 1.3 } // frena solo a la que entra por la espalda. cada: s entre una y otra
  },
  habilidades: {
    teclas: { tactica: "KeyQ", comodidad: "Digit2", definitiva: "Digit3", extra: "KeyB" }, // junto a un ascensor, Q sigue siendo BAJAR. Mando: LB · cruceta izquierda · Y
    nivel: { tactica: 1, comodidad: 3, extra: 5, definitiva: 8 }, // nivel DEL TRAJE en que se gana cada una: 0, 187, 521 y 1.359 XP con él puesto
    carga: { porDano: 0.04, porMuerte: 4, porSegundo: 0 }, // definitiva, de 100
    atleta: {
      recurso: { nombre: "Impulso", regen: 4, sprint: 8, muerte: 5 }, // por segundo · de más corriendo a fondo · por cada enemigo
      tactica:    { nombre: "Carga de hombro", costo: 30, recarga: 2.5, vel: 24, dura: 0.32, ancho: 1.5, dano: 26, empuje: 13, aturde: 1.7 },
      comodidad:  { nombre: "Tirolesa", recarga: 12, zona: "cuerda", dura: 0, max: 2, alcance: 42, alto: 2.1, vel: 15 }, // alto: m de la cuerda sobre el piso
      definitiva: { nombre: "No me botan", recarga: 10, dura: 8, vuelve: 0.35 }, // mientras dura, los golpes no lo dejan bajo 1 de vida · vuelve: parte de la vida que recupera al terminar
      extra:      { nombre: "Quiebre", recarga: 3.2, vel: 15, dura: 0.3, sale: 5.5 } // sale: velocidad con que termina. La cuarta, a prueba: esquive corto hacia donde se camina; quieto, hacia atrás
    },
    ingeniero: {
      recurso: { nombre: "Chatarra", regen: 3, muerte: 10 },
      tactica:    { nombre: "Torreta de clavos", costo: 45, recarga: 6, zona: "torreta", dura: 16, max: 1, alcance: 1.6, radio: 16, cada: 0.22, dano: 7 },
      comodidad:  { nombre: "Arma a punto", recarga: 45, dura: 8, radio: 10, solo: 1.6 }, // a él y a los que estén a menos de radio m: el cargador se llena solo desde la mochila · solo: la ballesta carga de a uno, así que recarga tantas veces más rápido
      definitiva: { nombre: "Gancho", recarga: 9, sinCarga: true, alcance: 28, minimo: 4, vel: 21, borde: 3.5, suelta: 0.45 }, // borde: m bajo el borde de un techo desde donde todavía sube a él · suelta: parte de la velocidad con que sale al soltarse o llegar a un muro
      extra:      { nombre: "Placa", recarga: 40, golpes: 3, dura: 25, alcance: 10, punteria: 0.2, minimo: 4 } // golpes: cuántos anula · minimo: un daño menor que eso (picadas) no la gasta ni lo frena
    },
    medica: {
      recurso: { nombre: "Dosis", regen: 5, muerte: 5 },
      tactica:    { nombre: "Dardo curativo", costo: 30, recarga: 1.2, // al compañero lo cura y al enemigo lo duerme. Sin nadie en la mira, se lo pone ella
        dardo: { cura: 25, duerme: 2.5, dano: 14, cad: 0.9, vel: 46, caida: 5, alcance: 30, empuje: 0, ruido: 4, voc: ["medica"] } }, // vuela como los tiros (armas.js: DARDO)
      comodidad:  { nombre: "Purificador", recarga: 40, zona: "purificador", dura: 45, max: 1, alcance: 1.6, radio: 7, cura: 2 }, // cura: vida por segundo a los que están adentro
      definitiva: { nombre: "Adrenalina", recarga: 10, radio: 14, vida: 0.5, aire: 60 }, // vida: fracción que da. También caída, a sí misma
      extra:      { nombre: "Urgencia", recarga: 40, dura: 7, vel: 1.2, toca: 1.7 } // vel: cuánto más rápido corre, sin cansarse y sin que la agarren · toca: m a los que levanta al pasar
    },
    veterinario: {
      recurso: { nombre: "Confianza", regen: 6, muerte: 5 },
      tactica:    { nombre: "Marcar y atacar", costo: 30, recarga: 3.5, alcance: 28, punteria: 0.22, dano: 45, marca: 6 },
      definitiva: { nombre: "Jauría", recarga: 10, zona: "jauria", sigue: true, dura: 10, alcance: 1, radio: 15, cada: 0.6, perros: 3, dano: 24, aturde: 0.6 },
      extra:      { nombre: "A la orden", recarga: 75, alcance: 40, levanta: 3, distrae: 7, espera: 20, punteria: 0.22 } // levanta: s que el perro tarda en levantar a un caído · distrae: s que se lleva a una criatura, y espera: la recarga en ese caso
    },
    grafitera: {
      recurso: { nombre: "Pintura", regen: 5, golpe: 0.4, muerte: 3 },
      tactica:    { nombre: "Bomba de pintura", costo: 35, recarga: 4, zona: "pintura", espera: 0.45, dura: 6, alcance: 22, radio: 4, dano: 4, frena: 0.35, ciega: 3 }, // frena: a qué parte de su velocidad
      comodidad:  { nombre: "Balas de pintura", recarga: 30, dura: 6, pausa: 1.5, marca: 2 }, // pausa: s que no vuelve a atacar la criatura a la que le da (a los jefes solo los marca) · marca: s que queda pintada
      definitiva: { nombre: "Mural", recarga: 10, zona: "mural", dura: 0, max: 1, alcance: 8, activo: 10, radio: 9, aturde: 4, atrae: 45, distrae: 3, refugio: 5, cobija: 25 }, // activo: s que distrae · refugio: m donde no te persiguen · cobija: s que dura eso; después queda solo la pintura
      extra:      { nombre: "Camuflaje", recarga: 32, dura: 6 } // se corta al atacar. No engaña a los jefes
    },
    cantante: {
      recurso: { nombre: "Volumen", regen: 5, golpe: 0.4, muerte: 3 },
      tactica:    { nombre: "Golpe de bajo", costo: 30, recarga: 3, radio: 8.5, abre: 1.25, dano: 12, empuje: 22, aturde: 0.9, ruido: 30 }, // abre: medio ángulo, en radianes
      comodidad:  { nombre: "Parlante señuelo", recarga: 22, zona: "parlante", espera: 0.5, dura: 14, max: 1, alcance: 26, radio: 1, atrae: 70, distrae: 5 },
      definitiva: { nombre: "Canción de guerra", recarga: 10, zona: "cancion", sigue: true, dura: 12, alcance: 1, radio: 14, recargaArma: 2, aguanta: 0.5 }, // recarga el arma tantas veces más rápido; adentro nadie gasta filtro · aguanta: parte del daño que recibe el equipo adentro
      extra:      { nombre: "Marcha", recarga: 28, dura: 8, radio: 14, vel: 1.15 } // él y los que estén cerca al apretarla corren más y sin cansarse
    }
  },

  /* ---- Armas (js/juego/armas.js) ----
     ranura: principal · secundaria · cuerpo | mun: munición que gasta (ver "municion") | cap: balas por carga; mas1: cabe una más en la recámara
     dano: por bala o perdigón | cad: s entre disparos | auto: dispara mientras se mantiene apretado
     modo de recarga: cargador (todo de una vez) · uno (de a uno; se corta disparando) · solo (una sola bala, se recarga al tiro)
     disp: abanico desde la cadera (radianes) | apunta: abanico con clic derecho
     mov: cuánto empeora al moverse (0 nada · 0.1 mucho; los que piden estar quieto). El retroceso sale de "retroceso", más abajo
     vel: proyectil que vuela, en m/s (sin vel: bala instantánea) | caida: gravedad del proyectil | alcance: m
     ruido: m hasta donde la oyen los enemigos | peso: kg | voc: vocaciones afines, parten con ella | afin: afines, pero no parten con ella
     danoDuelo: el que hace contra otro jugador, si es distinto (tools/tester/armas.js dice cuántos tiros y segundos pide cada una por criatura)
     contraJefe: cuánto de su daño hace contra los cinco jefes, si no es entero: la bala liviana se queda en el cuero, el virote entra hasta el fondo (tools/tester/jefes.js dice cuánto dura cada pelea)
     pasos: s de la recarga en que saca lo vacío, mete lo nuevo y cierra: ahí suena y se mueve el arma. Si cambias "recarga", córrelos igual
     LÓGICA: el daño sale del cartucho (.22 14 · 9 mm 14 a 16 · 5,56 21 · .38 38, de a un clic · .308 120 · cal. 12: 9 perdigones de 13, para matar de un tiro de cerca) y lo equilibran la cadencia, la recarga y el ruido.
     Con recarga incluida, las de fuego rinden 35 a 130 de daño por segundo; las silenciosas menos, porque no llaman a nadie. La prueba armasPulidas (tests/regresion.js) revisa que ninguna se salga */
  armas: {
    tubo:      { nombre: "Tubo de fierro", corto: "TUBO", ranura: "cuerpo", serie: ["derecha", "reves", "remate"], dano: 24, danoDuelo: 20, cad: 0.55, alcance: 2.1, golpe: 0.17, empuje: 7, aturde: 0.35, ruido: 8, peso: 1.5 },
    pistol:    { nombre: "Pistola 9 mm", corto: "PISTOLA", ranura: "secundaria", mun: "b9", cap: 15, mas1: true, modo: "cargador", recarga: 1.25, pasos: [0.2, 0.68, 0.98], dano: 16, cad: 0.15, disp: 0.018, apunta: 0.004, mov: 0.008, alcance: 45, empuje: 4, ruido: 60, peso: 0.8 },
    subfusil:  { nombre: "Subfusil 9 mm", corto: "SUBFUSIL", ranura: "principal", mun: "b9", cap: 30, modo: "cargador", recarga: 1.7, pasos: [0.22, 0.92, 1.32], dano: 14, danoDuelo: 13, cad: 0.09, auto: true, disp: 0.032, apunta: 0.012, mov: 0.01, alcance: 42, empuje: 2.5, ruido: 60, peso: 2.9, voc: ["atleta"] },
    bombeo:    { nombre: "Escopeta de bombeo cal. 12", corto: "BOMBEO", ranura: "principal", mun: "c12", cap: 5, mas1: true, modo: "uno", recarga: 0.55, pasos: [0, 0.25], perdigones: 9, dano: 13, danoDuelo: 9, cad: 0.75, disp: 0.05, apunta: 0.03, mov: 0.006, alcance: 30, empuje: 14, aturde: 0.7, ruido: 90, peso: 3.4, voc: ["ingeniero", "grafitera", "cantante"] },
    clavadora: { nombre: "Clavadora a gas", corto: "CLAVADORA", ranura: "principal", mun: "clavos", cap: 40, modo: "cargador", recarga: 2, pasos: [0.3, 1, 1.55], dano: 15, danoDuelo: 13, cad: 0.14, auto: true, disp: 0.022, apunta: 0.01, mov: 0.008, vel: 52, caida: 4, alcance: 32, empuje: 2, aturde: 0.3, ruido: 20, peso: 3.4, voc: ["ingeniero"] },
    fusil:     { nombre: "Fusil de asalto 5,56 mm", corto: "FUSIL", ranura: "principal", mun: "b556", cap: 30, mas1: true, modo: "cargador", recarga: 2.1, pasos: [0.28, 1.1, 1.64], dano: 21, cad: 0.1, auto: true, disp: 0.026, apunta: 0.005, mov: 0.05, alcance: 75, empuje: 4, ruido: 120, peso: 3.6, contraJefe: 0.8, voc: ["medica"] },
    cerrojo:   { nombre: "Rifle de cerrojo .308 con mira", corto: "CERROJO", ranura: "principal", mun: "b308", cap: 5, modo: "uno", recarga: 0.6, pasos: [0, 0.28], dano: 120, danoDuelo: 95, cad: 1.25, disp: 0.05, apunta: 0.0008, mov: 0.1, alcance: 120, empuje: 10, aturde: 0.5, mira: 20, ruido: 130, peso: 4.5, cadAfin: 0.7, marcaAfin: 6, voc: ["veterinario"] },
    // cuerpo a cuerpo: golpe = s hasta que el golpe llega
    machete:   { nombre: "Machete", corto: "MACHETE", ranura: "cuerpo", serie: ["derecha", "reves", "derecha", "reves", "remate"], dano: 24, cad: 0.36, alcance: 2, golpe: 0.1, empuje: 3, aturde: 0.2, ruido: 5, peso: 0.6 },
    hacha:     { nombre: "Hacha de bombero", corto: "HACHA", ranura: "cuerpo", serie: ["derecha", "remate"], dano: 58, danoDuelo: 52, cad: 0.95, alcance: 2.2, golpe: 0.33, empuje: 8, aturde: 0.45, ruido: 10, peso: 2.7 },
    revolver:  { nombre: "Revólver .38", corto: "REVÓLVER", ranura: "secundaria", mun: "b38", cap: 6, modo: "uno", recarga: 0.42, pasos: [0, 0.16], dano: 38, danoDuelo: 30, cad: 0.3, disp: 0.016, apunta: 0.003, mov: 0.008, alcance: 45, empuje: 6, aturde: 0.2, ruido: 55, peso: 0.9, contraJefe: 1.35 },
    carabina:  { nombre: "Carabina semiautomática .22", corto: "CARABINA .22", ranura: "principal", mun: "b22", cap: 10, modo: "cargador", recarga: 1.5, pasos: [0.2, 0.86, 1.2], dano: 14, danoDuelo: 11, cad: 0.13, disp: 0.02, apunta: 0.002, mov: 0.02, alcance: 65, empuje: 2, ruido: 15, peso: 2.3, contraJefe: 1.25 },
    ballesta:  { nombre: "Ballesta de caza", corto: "BALLESTA", ranura: "principal", mun: "virotes", cap: 1, modo: "solo", recarga: 2.6, pasos: [0.2, 1.9, 2.3], dano: 125, danoDuelo: 92, cad: 0.3, disp: 0.03, apunta: 0.001, mov: 0.08, vel: 72, caida: 6, alcance: 85, empuje: 9, aturde: 0.4, ruido: 4, peso: 3.3, recupera: 0.7, contraJefe: 1.7, voc: ["atleta"] },
    // lanzables: lleva = cuántos caben en la mochila | vel y caida: el vuelo | zona: lo que dejan donde caen (ver "efectos")
    molotov:   { nombre: "Molotov", corto: "MOLOTOV", ranura: "lanzable", lanza: true, lleva: 4, dano: 8, cad: 0.75, golpe: 0.24, vel: 17, caida: 13, alcance: 26, empuje: 2, ruido: 30, peso: 0.5, zona: "fuego", afin: ["grafitera", "cantante"], duraAfin: 1.5 },
    bengalaMano: { nombre: "Bengala de mano", corto: "BENGALA", ranura: "lanzable", lanza: true, lleva: 5, dano: 4, cad: 0.6, golpe: 0.2, vel: 18, caida: 13, alcance: 30, empuje: 1, ruido: 10, peso: 0.2, zona: "bengala" }
  },
  // armas, municiones y otras cosas que ya no existen → en qué se convierten las que alguien tenga guardadas en la mochila, en el alijo o en la bolsa perdida. null: desaparecen
  cosasViejas: { plates: "vest", carbine: "fusil", nailer: "clavadora", coil: "cerrojo", arco: "ballesta", flechas: "virotes", recortada: "bombeo", dardosLarga: "carabina", baston: "machete", barra: "hacha", almadena: "hacha",
    pistBengala: "bengalaMano", beng12: "bengalaMano", fuegos: "bengalaMano", humo: "bengalaMano", dardosCorta: null, marcadora: null, dardos: null, pintura: null },
  /* ---- Retroceso (js/juego/retroceso.js) ----
     PERILLAS: camara, modelo, dispersion y balanceo valen 1; 0 lo apaga, 1.5 es una vez y media. Se pueden cambiar jugando, en la consola (F12): CONFIG.retroceso.camara = 1.3
     Cómo se calcula: impulso = bala x velocidad + pólvora x velocidad de los gases; energía = impulso² / (2 x peso del arma). De esa energía sale todo lo demás,
     así que cambiar el peso de un arma o su cartucho cambia su retroceso, y el orden entre armas se mantiene solo. */
  // el fogonazo de cada arma, para que se distingan de un vistazo y no tapen a la criatura. tam: m de la bola · largo: m de la lengua hacia adelante · dura: s, apagándose · ancho: cuánto se abre hacia los lados (la escopeta) · brillo: menos de 1 y no se quema el centro · lados: si además salen gases por los costados · humo: cuánto se ve el humo del arma propia · apuntando: tam, brillo, humo y luz sobre lo de alrededor que queda del propio con el arma en la cara, donde el cañón está justo delante de la criatura · lejos: m delante del cañón desde donde alumbra (siempre)
  fogonazo: {
    apuntando: { tam: 0.9, brillo: 0.8, luz: 0.7, lejos: 0.8, humo: 0.35 },
    propio: { nube: 1.7, hebra: 1.1, grosor: 0.3, cada: 0.07 }, // el humo del arma de uno: cuánto se ve la nube del tiro y el hilo que sale después del cañón, m de ese hilo, y s entre cada bocanada. hebra, en cada arma: s que sigue saliendo
    pistol: { tam: 0.42, largo: 0.45, dura: 0.042, humo: 0.3, hebra: 0.1 }, revolver: { tam: 0.5, largo: 0.7, dura: 0.06, lados: true, brillo: 0.88, humo: 0.7, hebra: 0.4 },
    bombeo: { tam: 1, largo: 1.2, dura: 0.08, ancho: 1.45, brillo: 0.85, humo: 1, hebra: 0.45 }, cerrojo: { tam: 0.66, largo: 2, dura: 0.07, lados: true, brillo: 0.9, humo: 0.8, hebra: 0.5 },
    subfusil: { tam: 0.42, largo: 0.5, dura: 0.036, humo: 0.2 }, carabina: { tam: 0.28, largo: 0.32, dura: 0.034, humo: 0.2 }, fusil: { tam: 0.5, largo: 0.8, dura: 0.042, lados: true, humo: 0.3 },
    otra: { tam: 0.5, largo: 0.6, dura: 0.045, humo: 0.4 }
  },
  retroceso: {
    camara: 1,       // cuánto sube la mira y se mueve la vista
    golpe: { ladea: 0.013, cabecea: 0.013, tercera: 0.45 }, // cuerpo a cuerpo: rad que la vista acompaña al brazo (por raíz de los kilos del arma), y qué parte en tercera persona
    modelo: 1,       // cuánto se mueven el arma, los brazos y el hombro
    dispersion: 1,   // cuánto se abre el tiro al disparar seguido
    balanceo: 1,     // vaivén del arma al caminar, girar y caer
    // cartuchos: [gramos que salen, m/s, gramos de pólvora]. Clavadora: la masa del pistón cuenta como bala
    cartuchos: { b22: [2.6, 330, 0.1], b9: [8, 360, 0.4], b38: [10.2, 300, 0.35], b556: [4, 940, 1.7], b308: [9.7, 850, 3], c12: [35, 400, 1.6],
      clavos: [30, 85, 0], virotes: [27, 100, 0] },
    gases: 1200,     // m/s a los que salen los gases de la pólvora
    // pega: cuánto de la energía llega a la mano (una corredera o un pistón de gas se comen parte; un arma rígida no se come nada)
    mecanismos: { corredera: { pega: 0.7 }, cierre: { pega: 0.85 }, gas: { pega: 1 }, bombeo: { pega: 1 }, rigido: { pega: 1.25 }, cuerda: { pega: 0.5, cuerda: true } },
    armas: { pistol: "corredera", subfusil: "cierre", carabina: "cierre", fusil: "gas", bombeo: "bombeo", cerrojo: "rigido", revolver: "rigido",
      clavadora: "cierre", ballesta: "cuerda" },
    afin: { fusil: 0.55 },   // quien tiene el arma como propia la controla mejor (la Médica, con el fusil)
    mira: 0.0042, curva: 0.7, // la mira sube: mira x energía ^ curva (radianes)
    lado: 0.34,      // desvío hacia los lados, como parte de lo que sube
    subida: 0.016,   // s: qué tan seco es el golpe (en tres veces esto ya subió casi todo)
    vuelve: 9,       // 1/s: rapidez con que la mira vuelve; las armas fuertes vuelven más lento
    rafaga: 0.05,    // en ráfaga larga cada tiro sube un poco menos que el anterior
    alApuntar: 0.2,  // apuntando, el hombro se come esta parte
    agachado: 0.25,  // agachado patea esta parte menos
    /* hacia dónde se va cada tiro seguido (+ izquierda, - derecha; 1 = "lado" entero). Es siempre igual, así se aprende; al terminar la lista, se repite la segunda mitad */
    patron: {
      pistol: [0.15, 0.4, 0.2, -0.3, -0.45, 0.1], revolver: [0.35, 0.5, -0.4], carabina: [0.1, -0.2, 0.25, -0.15],
      subfusil: [0.1, -0.2, -0.5, -0.8, -0.6, -0.1, 0.5, 0.9, 0.7, 0.1, -0.6, -0.9, -0.3, 0.4], clavadora: [0.1, 0.3, 0, -0.3, -0.1, 0.2],
      fusil: [0, 0.1, 0.3, 0.6, 0.9, 1, 0.7, 0.1, -0.5, -1, -1.1, -0.7, 0, 0.6, 0.9, 0.4, -0.4, -0.8], bombeo: [0.4, -0.3], cerrojo: [0.35]
    },
    sinCulata: 2.1,  // las de una mano levantan más la boca
    arma: { atras: 0.017, alza: 0.026, cuerpo: 0.022, seco: 0.4, apuntando: 0.35, agacha: 0.36 }, // m, rad y rad por cada raíz de J · apuntando: parte de alza que queda con el arma en la cara, y agacha: m que baja por cada m hacia atrás, para que no tape a la criatura; el culatazo hacia atrás queda igual · seco: parte del golpe que llega en el mismo cuadro del tiro, el resto lo pone el resorte
    vista: { clavadora: 2.4, subfusil: 1.9, carabina: 5, ballesta: 2.7 }, // cuánto más se mueve el arma en las manos de lo que da su energía: no cambia la mira ni el abanico
    cuerda: 5, // la cuerda de la ballesta tirita al soltarse: m por cada m del arma
    abre: { tiro: 0.0021, tope: 0.035, cierra: 3.2, apuntando: 0.55, deslizar: 0.006 }, // dispersión por tiro, máximo, 1/s en que se cierra, cuánto menos apuntando, castigo al deslizarse
    respira: { fuerza: 1, sinMira: 0.001, conMira: 0.0021, cansado: 1.3, andando: 1.5 }, // radianes; cansado: recién esprintado
    vaiven: { giro: 0.011, caer: 0.0062, cansa: 6, descansa: 4.5 }
  },
  // pasar munición a un compañero: a cuántos m · cuánta por vez (veces lo que suelta un enemigo)
  pasar: { alcance: 3, veces: 2 },
  // inicio: con cuánta partes si tienes un arma que la usa · suelta: cuánta deja un enemigo · limite: cuánta cabe · peso: kg por unidad
  municion: {
    b9:      { nombre: "Balas 9 mm", inicio: 120, suelta: 16, limite: 480, peso: 0.008 },
    c12:     { nombre: "Cartuchos cal. 12", inicio: 32, suelta: 5, limite: 120, peso: 0.03 },
    b556:    { nombre: "Balas 5,56 mm", inicio: 120, suelta: 14, limite: 360, peso: 0.008 },
    b308:    { nombre: "Balas .308", inicio: 28, suelta: 4, limite: 80, peso: 0.018 },
    clavos:  { nombre: "Clavos", inicio: 160, suelta: 20, limite: 400, peso: 0.005 },
    b38:     { nombre: "Balas .38", inicio: 42, suelta: 8, limite: 100, peso: 0.011 },
    b22:     { nombre: "Balas .22", inicio: 80, suelta: 20, limite: 300, peso: 0.0035 },
    virotes: { nombre: "Virotes", inicio: 14, suelta: 3, limite: 27, peso: 0.03 },
  },
  /* ---- Lo que dejan los lanzables donde caen (js/juego/lanzables.js; en red lo lleva el servidor) ----
     dura: s | espera: s antes de empezar | radio: m | dano: por segundo | quema: s que sigue ardiendo quien sale del fuego
     atrae: m desde donde los enemigos van a mirar | distrae: si el jugador está más lejos que esto, lo sueltan para ir a la luz o al ruido */
  efectos: {
    fuego:       { ver: "fuego", dura: 9, radio: 3.2, dano: 18, quema: 2.5 },
    bengala:     { ver: "bengala", dura: 60, radio: 0.4, atrae: 28, distrae: 14 },
    maximo: 10       // a la vez, por partida
  },
  /* ---- De dónde salen las armas que no son iniciales (js/juego/arsenal.js) ----
     cajas: un armario por lugar; al abrirlo da la primera arma de la lista que no tengas y te quepa, más lo de "da".
     Cada uno está dentro de un edificio, de espaldas a un muro (giro 0 mira a +z). Vuelven a llenarse como los muebles (botin.reponer) */
  arsenal: {
    cajas: [
      { id: "bomberos", botin: "industrial", rotulo: "BOMBEROS", x: -314.4, y: 0.15, z: 66.03, giro: 0, armas: ["hacha", "machete"], da: { bengalaMano: 3 } },
      { id: "ferreteria", botin: "industrial", rotulo: "FERRETERÍA", x: 420.35, y: 0.15, z: -193.77, giro: 0, armas: ["machete", "clavadora", "hacha"], da: { molotov: 2, clavos: 40 } },
      { id: "reten", botin: "military", rotulo: "RETÉN", x: -223.35, y: 0.15, z: -276.51, giro: 0, armas: ["revolver", "bombeo", "subfusil"], da: { bengalaMano: 2, b38: 12, b9: 20, polvora: 3 } },
      { id: "armeria", botin: "military", rotulo: "ARMERÍA", x: 590.17, y: 0.15, z: -82.43, giro: 0, armas: ["carabina", "ballesta", "revolver", "cerrojo"], da: { b22: 40, virotes: 4, polvora: 4 } },
      { id: "deportes", botin: "civilian", rotulo: "DEPORTES", x: 229.4, y: 0.15, z: -242.27, giro: 0, armas: ["ballesta", "carabina"], da: { virotes: 6, b22: 20 } },
      { id: "clinica", botin: "medical", rotulo: "CLÍNICA", x: -47.59, y: 0.15, z: -132.97, giro: 1.5708, armas: [], da: { medkit: 1, venda: 3 } },
      { id: "bodega", botin: "industrial", rotulo: "BODEGA", x: -708.01, y: 0.15, z: 182.1, giro: 1.5708, armas: ["hacha", "machete"], da: { molotov: 2, bengalaMano: 1 } }
    ],
    // además, algunos enemigos sueltan lo que llevaban: prob de que pase y, por tipo, qué puede ser (jefes: siempre, de "jefe")
    sueltaProb: 0.07,
    suelta: {
      apretados: ["bengalaMano", "machete"], atrasado: ["revolver", "machete"], balon: ["molotov", "hacha"], manoteo: ["bengalaMano", "machete"], otros: ["molotov", "bengalaMano"],
      jefe: ["ballesta", "carabina", "revolver", "hacha"]
    }
  },
  /* ---- De dónde salen chatarra, circuitos, cartuchos y energía (js/juego/saqueo.js; tablas en js/juego/botin.js) ----
     da: fijo en cada apertura | tiradas: además, al azar de la tabla del lugar. Cuándo vuelve a tener cosas lo revisado: "reponer" */
  botin: {
    enemigoProb: 0.3,   // probabilidad de que un enemigo deje material (los jefes, siempre)
    jefeTiradas: 3,
    halla: 0.8,         // parte de las balas que se encuentran en muebles, armarios y criaturas (Matías: «sobran, un 20 % menos»). No toca con cuántas partes, lo que da la base ni lo que suelta un jefe
    armarioTiradas: 2,  // lo que suma cada armario de armas
    // además, cada armario trae balas para un arma que lleves (la que tenga menos): veces lo que suelta un enemigo (municion.suelta)
    armarioMunicion: 7,
    armarioFiltro: 0.5, // y a veces un cartucho de filtro: probabilidad
    /* Qué es cada punto de saqueo (la clase sale de su rótulo: js/juego/saqueo-lugares.js).
       Su mueble está en CONFIG.botin.suelo.muebles (js/config-suelo.js) · tabla: de botin.js · tiradas: al azar de la tabla
       botiquin y filtro: probabilidad de uno asegurado aparte (1 = siempre) · balas: veces lo que suelta un enemigo, para el arma que tenga menos
       valor: probabilidad de cada cosa que solo sirve en PM-01 (inventario.valor) y del antídoto */
    lugares: {
      salud:   { tabla: "medical",    tiradas: 2, botiquin: 1,    filtro: 0.4,  balas: 0, valor: { antibiot: 0.3, antidoto: 0.06 } },
      viveres: { tabla: "food",       tiradas: 2, botiquin: 0.1,  filtro: 0.1,  balas: 3, valor: { conservas: 0.4 } },
      casa:    { tabla: "civilian",   tiradas: 2, botiquin: 0.35, filtro: 0.15, balas: 4, valor: { abrigo: 0.22, joyas: 0.08, portatil: 0.06 } },
      ropa:    { tabla: "clothes",    tiradas: 2, botiquin: 0.1,  filtro: 0.1,  balas: 3, valor: { abrigo: 0.45 } },
      oficina: { tabla: "civic",      tiradas: 2, botiquin: 0.2,  filtro: 0.1,  balas: 3, valor: { libros: 0.22, disco: 0.2, portatil: 0.1 } },
      valores: { tabla: "valuables",  tiradas: 2, botiquin: 0,    filtro: 0,    balas: 6, valor: { joyas: 0.6, disco: 0.15 } },
      electro: { tabla: "lab",        tiradas: 3, botiquin: 0,    filtro: 0.2,  balas: 2, valor: { disco: 0.35, portatil: 0.3 } },
      taller:  { tabla: "industrial", tiradas: 3, botiquin: 0.1,  filtro: 0.4,  balas: 4, valor: { herram: 0.35, bencina: 0.14 } },
      escuela: { tabla: "school",     tiradas: 2, botiquin: 0.25, filtro: 0.1,  balas: 2, valor: { libros: 0.45, portatil: 0.08 } },
      militar: { tabla: "military",   tiradas: 2, botiquin: 0.5,  filtro: 0.5,  balas: 9, valor: { radiomil: 0.16, conservas: 0.25, bencina: 0.08, antidoto: 0.04 } }
    },
    reponer: { prob: 0.5, maxDias: 4 }, // muebles y armarios: cada día del juego que pasa, probabilidad de que vuelva a tener cosas; a los maxDias, seguro
    cajas: [
      // las tres primeras quedan a menos de 250 m de PM-01: con ellas una salida corta trae chatarra, circuitos y un cartucho
      { id: "posta", rotulo: "PUESTO CAÍDO", x: 66, z: -66, tabla: "civic", da: { scrap: 4 } },
      { id: "mall", rotulo: "BODEGA DE LA MULTITIENDA", x: -78.6, y: 0.15, z: -23.8, tabla: "commercial", da: { scrap: 3, circuit: 1, energy: 1 } },
      { id: "urgencias", rotulo: "URGENCIAS", x: 134.3, y: 0.2, z: 137.7, tabla: "medical", da: { cartucho: 1, medkit: 1 } },
      { id: "consistorial", rotulo: "MUNICIPALIDAD", x: -154.85, y: 0.15, z: -250.9, tabla: "civic", da: { scrap: 3, circuit: 2 } },
      { id: "torre", rotulo: "COMPUTACIÓN", x: -77.4, y: 0.15, z: -186.85, tabla: "lab", da: { circuit: 3 } },
      { id: "mercado", rotulo: "MERCADO", x: 341.2, y: 0.15, z: -225.4, tabla: "commercial", da: { scrap: 3, energy: 2 } },
      { id: "mando", rotulo: "PUESTO DE MANDO", x: 302.75, y: 0.15, z: -136.3, tabla: "military", da: { cartucho: 1, scrap: 3 } },
      { id: "bomberos", rotulo: "COMPAÑÍA", x: -316.9, y: 0.15, z: 45.55, tabla: "industrial", da: { scrap: 6, circuit: 1 } },
      { id: "campus", rotulo: "CAMPUS", x: 731.7, y: 0.15, z: -44.6, tabla: "lab", da: { circuit: 4, cartucho: 1 } },
      { id: "estadio", rotulo: "ESTADIO", x: 783.7, y: 0.15, z: -344, tabla: "military", da: { cartucho: 1, scrap: 5 } },
      { id: "templo", rotulo: "TEMPLO", x: -780.7, y: 4.05, z: 23, tabla: "military", da: { cartucho: 2, medkit: 1 } },
      { id: "ferro", rotulo: "GALPÓN DE LA MAESTRANZA", x: -701.6, y: 0.15, z: 183.2, tabla: "industrial", da: { scrap: 10, circuit: 3 } }
    ]
  },
  combate: {
    cabeza: 2,          // multiplicador de daño en la cabeza
    pinturaDano: 1.1,   // daño que recibe un enemigo marcado con pintura
    sueltaProb: 0.6,    // probabilidad de que un enemigo deje munición (los jefes, siempre)
    sinBalas: 0.45,     // s después del último tiro sin reserva en que el arma cambia sola
    ayudaPunteria: 0.1, // radianes: disparando sin apuntar, cuánto ayuda a acertar al enemigo más cercano a la mira
    derribo: 1.3        // s en el suelo si lo golpeas con el tubo justo después de un sprint
  },

  /* ---- Campamentos: dónde salen las Pesadillas y cuántas (cada una, en js/juego/pesadillas.js) ---- */
  campamentos: {
    multiplicador: 2.2,   // CUÁNTAS SALEN: 1 = unas 8 por campamento. Con los zombis era 5: estas son más grandes y cada una pega distinto
    radioActivar: 118,    // m: distancia para despertar un campamento
    radioDormir: 175,     // m: distancia para desactivar y liberar enemigos lejanos
    maxActivos: 44,       // límite legado por campamentos; el Director usa su propio presupuesto
    respawnNormal: 34,    // s: tiempo de reaparición de zombis comunes
    respawnJefe: 95,      // s: tiempo de reaparición de jefes y abominaciones
    vidaBaseZombi: 32,    // vida base nivel 1; cada Pesadilla la multiplica por su "vida"
    vidaEscalaNivel: 0.22,// +22 % de vida por nivel del campamento
    danoBaseZombi: 5,     // daño cuerpo a cuerpo base nivel 1
    danoEscalaNivel: 0.95,// daño adicional por nivel
    aggroBase: 22,        // m: radio de detección de zombis comunes
    aggroJefe: 30,        // m: radio de detección de jefes y abominaciones
    cambioObjetivo: 0.7,  // coop: un enemigo cambia de jugador solo si otro está a menos del 70 % de la distancia del actual
    leashExtra: 32,       // m extra fuera del campamento antes de regresar
    xpBaseZombi: 18,      // XP base al matar un zombi
    xpMultJefe: 4.5,       // multiplicador de XP al derrotar un jefe/abominación
    director: {
      maxActivos: 64,       // tope de enemigos vivos a la vez; si no alcanza para todos, se llena primero el foco más cercano
      radioActivar: 145,    // m: despierta focos cercanos para evitar calles vacías
      radioDormir: 220,     // m: libera focos lejanos
      multiplicadorCampamento: 1.34,
      maxExtraCampamento: 8,
      densidadPorPeligro: [0.55, 0.72, 0.9, 1.08, 1.28, 1.5],
      respawnPorPeligro: [1.15, 1.05, 0.96, 0.86, 0.76, 0.66],
      intervaloDirector: 0.8,
      visionNormal: 24,
      visionBoss: 42,
      fovNormal: 1.75,
      fovBoss: 2.4,
      alertaGrupo: 4.5,
      esperaPatrulla: 2.2
    }
  },

  /* ---- La noche vuelve todo más difícil (js/juego/noche.js) ----
     Los multiplicadores valen de noche cerrada; al anochecer y al amanecer suben y bajan de a poco. ?hora=noche la deja fija */
  noche: {
    luzPes: { cerca: 0.9, lejos: 0.3, de: 4, a: 13, modera: 0.8, pareja: 0.6, contorno: 0.16, mojada: 0.4 }, // cuánta luz les llega a las Pesadillas de noche: a «de» metros y a «a» metros · cuánto se modera la muy fuerte, para que la linterna no las queme · luz pareja · luz fría del contorno de lejos · aspereza que les queda con la piel mojada
    pantalla: 0.78,       // brillo del minimapa y las barras de noche (1: como de día)
    ciega: 0.5,           // desde qué parte de la noche (0 a 1) el minimapa no muestra a las Pesadillas y Rubén no dice a cuántos metros están
    cantidad: 1.6,        // Pesadillas por foco
    tope: 1.4,            // enemigos vivos a la vez (director.maxActivos)
    ritmo: 1.6,           // qué tan rápido reaparecen
    vision: 1.25,         // a cuántos metros ven
    oido: 1.4,            // desde cuánto más lejos oyen un tiro
    // un escuadrón veterano por comunidad, más lejos del refugio que las patrullas. ronda: m más allá de la patrulla normal, sin pasar de maxRonda (hasta ahí llega su mapa de caminos)
    escuadron: { gente: [4, 6], nivel: 3, vida: 1.5, punteria: 1.3, xp: 1.5, ronda: 12, maxRonda: 186, armas: ["fusil", "fusil", "cerrojo", "bombeo", "subfusil"] },
    // zonas peligrosas: mejor botín (no más) y más guardia. y: desde qué altura · guardia: los que salen donde no hay un foco de Pesadillas
    zonas: [
      { id: "templo", nombre: "el Templo", x: -774, z: 20, r: 85 },
      { id: "bombeo", nombre: "la Cámara de Bombeo", x: -78, z: 175, r: 34, guardia: { n: 5, nivel: 8, tipos: ["apretados", "atrasado", "balon"] } },
      { id: "torreMedica", nombre: "la torre médica", x: -32, z: 52, r: 45, y: 9 }, // sus vecinos de más están en torre-vecinos.js
      { id: "estadio", nombre: "el Estadio", x: 490, z: -360, r: 70 },
      { id: "maestranza", nombre: "la Maestranza", x: -760, z: 220, r: 60 }
    ],
    guardiaZona: 1.25,    // además de "cantidad", en los focos de esas zonas
    tiradasExtra: 2,      // por cada cosa que sale, cuántas veces más se prueba suerte: queda la más rara
    pieza: 0.35,          // probabilidad de una pieza de refuerzo por mueble de esas zonas; ocupa el lugar de otra cosa
    eventos: {
      max: 3, primero: [60, 150], cada: [150, 260], dura: 240, // por noche · s
      horda: { n: 8, tipos: ["apretados", "atrasado", "balon"], a: [45, 70], sale: [24, 38], suena: 25, oye: 90 }, // a: m del jugador · sale: m de la alarma
      suministro: { n: 5, tipos: ["apretados", "atrasado", "sirena"], lejos: 380 },
      herido: { gente: 3, vida: 0.45 },
      caja: { tabla: "military", tiradas: 4, da: { pieza: 1, medkit: 1 } } // lo que trae el bulto, para cada jugador
    }
  },
  /* ---- Focos que se vacían: cada muerte deja menos Pesadillas en ese lugar y se repone lento ---- */
  // Pesadillas sueltas por la calle, entre un foco y otro (js/juego/sueltas.js). Los pares son [de día, de noche]
  sueltas: { cada: 1, paso: [55, 32], cuantas: [1, 3], mira: 55, // cada: s entre revisiones · paso: m que hay que caminar para que salga otra · cuantas: tope a "mira" m de la persona, contando las de los focos
    r: [30, 52], intentos: 8, noVe: [70, 42], olvida: 95, correa: 60, vaga: 0.06, // r: m a los que aparece · noVe: m desde los que no se nota aparecer
    tipos: ["apretados", "atrasado", "apretados", "manoteo", "atrasado", "sirena"] },
  vaciado: { porMuerte: 0.04, max: 0.7, demora: 2, dias: 1 }, // max: cuánto baja · demora: reaparición más lenta (+200 % vacío) · dias: del juego hasta reponerse entero

  /* ---- Puertas (js/mundo/puertas.js) ---- */
  puertas: {
    alcance: 1.9,        // m: desde dónde se usa con E
    holgura: 0.06,       // m: con alguien más cerca que esto del umbral, no se cierra
    // cómo amanecen (fracción de cada tipo; el azar es fijo, siempre las mismas casas)
    inicio: { llave: 0.16, tablones: 0.06, casaAbierta: 0.35, danadaRota: 0.4, persiana: 0.16, localAbierto: 0.55, deptoAbierto: 0.35, interiorAbierta: 0.6 },
    repuesto: 0.6,       // prob. de que el buzón de una casa con llave guarde la de repuesto
    llaveRadio: 45,      // m: un zombi que muere a menos de esto de una casa con llave...
    llaveProb: 0.3,      // ...la lleva encima con esta probabilidad (llave principal)
    zombiCada: 1.1,      // s entre empujones de los zombis a la puerta que los frena
    // cuánto quita cada golpe, de 100 que aguanta
    dano: {
      hoja:     { hacha: 50, otros: 17, zombi: 7 },
      tablones: { hacha: 50, otros: 20 },
      persiana: { hacha: 50, otros: 12, zombi: 4 }
    }
  },

  /* ---- Avanzadas: zonas que se levantan entre varios (reglas en js/juego/avanzadas.js) ----
     Cada una tiene tres puestos abiertos a la vez: arriba (fusibles), adentro (baterías) y afuera (accesos).
     Posiciones en metros del mapa; seg: lo que dura el trabajo, parado cerca (no hay que mantener la tecla) */
  avanzadas: {
    // al ganar la torre médica la sala vota a dónde va la luz. seg: s para votar desde el primer voto · vuelve: m de la enfermería a los que se enciende
    // avenida: r: m en que los focos de Pesadillas tienen de noche solo "quedan" de lo normal · calma: m sin hordas ni bultos de la noche · faroles: z de cada uno, en los pilares del mall
    luz: { seg: 90, vuelve: 12, avenida: { x: -6, z: 62, r: 100, calma: 40, quedan: 0.4, faroles: [43.65, 51.5, 65.45, 79.4, 91.2] } },
    // el ascensor de la torre médica: al volver la corriente baja solo, lleno. parte: s de corriente hasta que se mueve · cada: s por piso · trae: cuántas, y cuántas más por compañero
    // calma: s sin oleada nueva cuando se abre · da: lo que queda en la cabina, para cada uno, si no lo trancaron. despierta: las que se levantan en ese piso al desenchufar la primera y la segunda batería
    ascensor: { parte: 8, cada: 3, trae: 3, porJugador: 1, tipos: ["apretados"], calma: 14, golpes: [1.3, 0.9, 1.6, 2.4, 3.6], // golpes: s entre los que dan al quedar trancados
      da: { cartucho: 1, medkit: 1 },
      altavoz: "Números del cuarenta y uno al sesenta: bajen a la planta baja. El doctor los va a recibir.", // la grabación de la torre, que nunca se apagó
      baja: "El ascensor viene bajando y nadie lo llamó. Se quedaron esperando su número ahí adentro. Tráncale la puerta antes de que llegue, o recíbelos.",
      abre: "Llegaron. Todavía creen que los van a atender.", tranca: "Trancado. Los que venían ahí se quedan ahí. Para subir vai a tener que trepar por el hueco." },
    // las cortinas metálicas con que se cierran las tres entradas (torre-cortina.js). alto: m del cajón al suelo · arriba, abajo: alto de la barra abierta y cerrada · reja: entre qué alturas es calada (se ve y se dispara al otro lado)
    // jala: qué parte de lo que falta baja por segundo en cada tirón · golpe: lo mismo en el último, el que la bota al suelo · suelta: lo que sube por segundo cuando nadie la tiene · levanta: al levantarla a mano
    // anda: m/s al acomodarse frente a ella · cerca, lejos: m de la cortina a sus pies, al tomarla y al terminar · toma: s en alcanzar el tirador
    cortina: { alto: 2.8, arriba: 2.1, abajo: 0.19, reja: [0.95, 2.05], jala: 5.5, golpe: 2.4, suelta: 1.6, levanta: 1.25, anda: 2, toma: 0.42, cerca: 0.36, lejos: 0.64 },
    radio: { x: -19.67, y: 0.17, z: 30.95, r: 1.4 }, // la radio rota de El Ariete, en el suelo de la esquina, con la torre ganada
    despierta: { n: [2, 3], tipo: "atrasado", lejos: 8, sube: { n: [0, 1], porJugador: 1, tipo: "manoteo", x: -28.2, z: 63 }, // sube: las que vienen por la escala desde el piso de abajo, y cuántas más por compañero
      dice: "Lo que esa batería tenía andando se apagó. Alguien en ese piso lo notó." },
    trepar: { otros: 12, atleta: 6, bajar: 5, entra: 0.3, borde: 0.7 }, // s en la fachada
    hueco: { sube: 2, baja: 1.1, conCarga: 1.5 }, // s por piso trepando por el hueco del ascensor sin corriente (con batería, por 1,5)
    // minijuegos: segundos, largo y a qué vocaciones se les da mejor (más tiempo y un error más; nadie se lo salta)
    juegos: {
      perdona: 1, castigo: 0.6,   // errores que aguanta, y los segundos que cuesta cada uno
      afinTiempo: 1.35,
      cables: { seg: 7, largo: 4, afin: ["ingeniero"] },
      diales: { seg: 8, largo: 3, ancho: 0.13, vel: 0.5, acelera: 0.2, afin: ["medica", "veterinario"] }, // ancho de la marca y vueltas por segundo
      letras: { seg: 5, largo: 5, afin: ["atleta", "cantante", "grafitera"] }
    },
    torre: {
      // lugares, nombre y medidas de la torre médica: los suma js/mundo/maipu-pajaritos-mision.js
      radio: 110,          // m: con alguien más cerca que esto, la zona sigue despierta
      olvido: 20,          // s sin nadie cerca antes de calmarse (se levantan las cortinas; fusibles y baterías quedan)
      zumbido: 24, bateriaPeso: 8,     // m a los que se oye, en su mismo piso; kg mientras se carga
      accesoVida: 100,
      golpeZombi: 1.3, golpeTope: 6,   // vida por segundo que quita cada zombi pegado, y cuántos cuentan
      olaPrimera: 14, olaCada: 38, olaBase: 3, olaSuma: 1, olaMax: 6, olaVivos: 8,
      fallaOla: 8, fallaRuido: 35, // fallar un minijuego adelanta la oleada (s) y se oye a esa distancia (m)
      palanca: 8,                  // letras de la secuencia final
      olaNivel: 3, olaTipos: ["apretados", "atrasado", "manoteo"],
      arranque: 40,        // s que tarda en volver la corriente; se detiene con dos accesos abiertos
      jefeSolo: 0.55, jefeBalas: 5, jefeCargadores: 3, // vida del Ariete si se juega solo (de a dos o más, entera) · lo que suelta en cada cambio de fase y cada vez que vuelve, en veces lo que deja una criatura, y como mínimo estos cargadores del arma principal
      luzGana: 6.5,              // luz blanca de la sala del generador cuando vuelve la corriente
      arranqueOla: 17, arranqueGolpe: 1.7, // mientras vuelve la corriente: s entre oleadas, y cuánto más rápido ceden los accesos
      rotosMax: 1,
      premio: { tabla: "military", tiradas: 7, da: { cartucho: 1 }, armas: ["carabina", "revolver", "ballesta"] },
      xp: 120
    }
  },

  /* ---- El Ariete, jefe de la Torre (js/juego/jefe-ariete.js). Segundos, metros y radianes; los daños son a nivel 1 y suben con él ---- */
  jefeAriete: { nombre: "EL ARIETE", zona: 78, vuelve: 62, despeja: 34, olvido: 20, nivelMin: 3, // sin nadie a "zona" por "olvido" s, se retira
    vida: 7200, vidaPorJugador: 0.75, tanqueVida: 0.11, xpMul: 2.5, radio: 1.6, alto: 5.75, pisa: 1.4, alcanzaAlto: 3.2, // pisa: alto de lo que aplasta al pasar
    frente: 0.61, dano: { frente: 0.15, visor: 3, tanque: 3, rota: 1.5, fuego: 0.5, cuerpo: 0.8 }, duro: 0.8, // duro: cuánto entra de cada golpe cuando pierde la piel (última fase) · mitad del cono blindado · cuánto entra según dónde le den
    fases: [0.66, 0.33], media: 1.08, furia: 1.15, sinTanques: 0.75, vel: 3.4, giro: 2.2, terco: 2.5, entra: 3.2, ruge: 1.6, tambalea: 2, recupera: 0.65, arranque: 4.5, // arranque: m/s² al echarse a andar
    tras: { martinete: 1, piston: 0.8, carga: 0.9, barrido: 0.9, vuela: 1.2, sostiene: 0.8, agarre: 0.75, cornea: 1, remata: 1.1, rieles: 0.8, puertas: 1 }, // s que queda expuesto después de cada ataque (el resto: recupera)
    adelanta: 0.75, pausa: [0.25, 0.75],
    embestida: { largo: 22, ancho: 1.9, vel: 20, apunta: 0.55, aviso: 0.54, dano: 34, empuje: 17, aturde: 3, cadena: 3, frena: 4.5 }, martinete: { radio: 3.8, aviso: 0.84, dano: 30 }, onda: { max: 15, v: 10, dano: 16, segunda: 0.75 }, piston: { largo: 8, ancho: 1.35, aviso: 0.62, dano: 28 }, escombro: { alcance: 62, aviso: 0.7, vuelo: 1.15, radio: 2.6, adelanta: 0.85, abre: 4.6, dano: 24 }, muro: { dura: 4, vel: 4.2, giro: 0.75, cubre: 1.15, dano: 14, empuje: 14 }, nube: { radio: 6, crece: 9, aire: 2, danoRed: 3 }, ola: { base: 3, porJugador: 2 },
    agarre: { llega: 4.6, ancho: 1.25, aviso: 0.7, sostiene: 1.2, dano: 26, lanza: 17, sube: 8, suelta: 1.1 }, // tras el muro de escudos, a quien quede delante
    salto: { aviso: 0.85, alto: 4.5, gravedad: 45, radio: 3.6, dano: 28, cada: 14, trozos: 5, danoTrozo: 14, onda: { max: 18, v: 11, dano: 16 } }, // desde la fase 2
    combo: { cerca: 4.6, pegado: 0.6, avisos: [0.52, 0.44, 0.55], llega: [2.9, 3, 3.4], radios: [1.9, 1.9, 2.4], danos: [14, 14, 20], empuje: 15, abierto: 1.5, espera: 0.45 }, // espera: lo que a veces se demora de más el tercer golpe
    barrido: { radio: 6, aviso: 0.75, dura: 0.45, dano: 24, salta: 0.9, empuje: 11 }, // salta: con los pies más arriba que esto, pasa por debajo
    cornada: { llega: 2.6, radio: 3, aviso: 0.46, dano: 24, sube: 11, pasa: 1 }, // remate de la embestida: frena "pasa" m antes y levanta los cuernos
    amago: { largo: 5.5, apunta: 0.45 }, // embestida falsa: m que corre antes de plantarse, y qué parte del tiempo de apuntar usa para la de verdad
    grietas: { carga: 1.3, n: 6, desde: 2.6, paso: 2.5, cada: 0.13, radio: 1.7, dano: 24 }, remata: { aviso: 0.58 }, // martinete cargado (cuánto más demora) y doble
    rieles: { abre: 0.3, largo: 13, ancho: 0.95, aviso: 1.02, entre: 0.6, dano: 22 }, puertas: { largo: 7, sep: 4.2, aviso: 0.86, cierra: 0.45, adelanta: 0.35, dano: 28 },
    prueba: { cartucho: 2, medkit: 4 } }, // ?jefe=ariete: con qué se parte. Dónde aparece, en maipu-pajaritos-mision.js

  linterna: { alcance: 34, abertura: 0.56, orilla: 0.4, fuerza: 5.4, cerca: 16 }, // m, radianes, qué parte del haz es orilla suave, intensidad (tecla L) y m bajo los que se modera para no quemar lo que está al lado

  /* ---- Lo que se dibuja encima del juego (true = vuelve a verse) ---- */
  ahora: {                 // qué toca hacer, dicho en la calle (js/juego/ahora-vista.js)
    espera: 1.5,           // s de calma (sin radio, panel ni pelea) antes de salir
    dura: 4, lee: 16,      // s en pantalla, más uno por cada tantas letras
    repite: 150,           // s sin que cambie el paso para decirlo de nuevo
    pelea: 25,             // m: con una criatura encima no sale
    aqui: 60,              // m: una misión grande así de cerca se dice aunque se siga otra
    farol: { ve: 45, n: 3, k: 2.9, alto: 1.5 } // el farol al lado de lo que se usa (farol-mision-vista.js): a cuántos m se pone · cuántos a la vez · cuánto alumbra y a qué alto
  },
  radio: {                 // ventanita de avisos por radio (js/juego/radio.js)
    letras: 40,            // letras por segundo al escribirse
    lectura: 22,           // letras por segundo que se dan para leer, ya escrito
    minimo: 3.5,           // s que queda a la vista como mínimo
    maximo: 11,            // s como máximo (bitácoras largas)
    vozRuben: false,       // voz grabada de Rubén. Apagada por decisión de Matías (2026-12-20): se ve el holograma y el texto, sin sonido. true la reactiva
    cola: 4,               // cuántos avisos esperan su turno
    atento: {              // lo que Rubén dice por lo que pasa (js/juego/ruben-atento.js)
      viene: 130, vieneCada: 600, tregua: 10,    // m a los que avisa de un jefe (más cerca que jefes.cerca habla la otra pista) · s hasta volver a avisar del mismo · s entre ese aviso y la pista de cerca
      aireCada: 50, aireCasa: 60, aireAvance: 40, // con poco filtro: s entre retos · m del refugio en que ya no reta · m que hay que acercarse entre uno y otro para que se calle
      caidoCada: 20, alLado: 12, cerca: 60,      // s sin repetir al mismo caído · m para decir «al lado tuyo», y «cerca» de noche
      ambiente: 270, primero: 90, calla: 40, quieto: 6, // comentarios: s entre uno y otro · s del primero · s de radio callada antes · s en el lugar
      susto: 15, pelea: 40                       // m: con una criatura así de cerca, o peleando así de cerca, no comenta
    }
  },
  pantalla: {
    barrasEnemigos: false,  // barra de vida sobre cada enemigo herido
    nombresEnemigos: false, // "Nv 3" o "★ NOMBRE" flotando sobre los enemigos
    barraJefe: true,        // línea fina con la vida y el nombre del jefe, solo mientras pelea
    textosFlotantes: false, // números de daño, CABEZA, +XP, +balas y el resto de los textos en el mundo
    marcasGolpe: false,     // "inflado" del enemigo al pegarle (la sangre va en CONFIG.sangre)
    aparece: { vidaBaja: 0.5, arma: 5, lugar: 5 }, // s que el arma y el letrero del lugar siguen a la vista · bajo qué fracción la vida se pone roja
    inicio: { // el andén detrás del menú (js/juego/inicio-escena.js), en metros de la estación
      portada: { desde: [3.2, -19.6, -49], mira: [6.6, -19.9, -70], fov: 34, lado: 0.14, abre: 1.2 }, // lado: cuánto se corre la imagen a la derecha, para el menú · abre: desenfoque de lo que está fuera de foco
      elige: { desde: [0.15, 1.15, 4.5], mira: 0.95, fov: 32, lado: -0.03, abre: 4 }, // desde: respecto del elegido · mira: altura
      tren: { desde: -128, z: -74, dura: 9 }, // entra desde el túnel y frena
      luz: { tren: 0xffe0ae, haz: 6, contra: { color: 0xffd39a, portada: 0.85, elige: 0.2, largo: 12 }, frente: { color: 0xa9c4e8, portada: 2.3, elige: 1.3, largo: 30 } },
      cine: 1 // cuánto del acabado de la cinemática lleva
    },
    botinDura: 4,           // s que se ve cada línea de lo que recoges, a la derecha
    avisoLetra: 0.065,      // s por letra que dura un aviso largo (los cortos, 2,2 s)
    todosLosAvisos: false   // false: solo aire, caída, la Torre y por qué algo no se pudo
  },

  ruben: { x: 56.2, y: -6.85, z: -53.75, r: 2.4, cerca: 12 }, // cerca: m a los que habla en persona · dónde se le habla a Rubén en PM-01 (metros del refugio)

  /* «El filtro prestado»: la llave de la reja la tiene Elisa, en el subterráneo del Mercado (filtro.js, filtro-vista.js). Solo en el mapa real.
     Los lugares de abajo van en metros del mercado (msMer: a hacia el oriente, b hacia el sur) */
  filtro: {
    cada: 40, desde: 14,        // rastro en la calle: m entre bengalas por la ruta de la intro · a cuántos m de donde cayó parte
    calle: [[52, -67], [49, -86], [50, -106], [45, -124], [47, -139], [64, -147], [84, -148], [99, -163], [118, -168], [138, -169], [156, -174], [175, -177], [195, -177], [213, -182], [226, -196], [239, -210], [249, -226], [264, -241], [279, -256], [294, -271], [297, -290], [302, -301]], // de la puerta de PM-01 a la rampa
    pisa: 7,                    // m: a esta distancia de cualquiera, la sala ya encontró el rastro
    salida: [[74.3, 5.2], [70.8, 6.1], [66.5, 3.4], [61, 3.4], [57, 1.6], [54, -3.5], [48, -6], [42, -5.8], [36, -6], [30, -8.2], [24, -9.2], [18, -9.4]], ronda: 6, // sus bengalas, del rincón a la rampa · cuántas repasa
    malos: [["apretados", 44, -13], ["apretados", 27, 7], ["manoteo", 62, 13], ["atrasado", 50, 11], ["atrasado", 33, 20], ["apretados", 66, 24]],
    llegan: [["atrasado", 9, 31], ["apretados", 31, 45], ["manoteo", 58, 45], ["apretados", 18, 20]], olas: [[0.3, 2], [0.65, 3]], lejos: 18, // en grupo: [parte de la calma, cuántas llegan] · a cuántos m de cualquiera, al menos
    miope: { trote: 0.5, camina: 0.3, agachado: 0.2, caza: 0.75 }, // cuánto ven ahí abajo, según cómo ande el más cercano
    pasos: { cada: 0.45, trota: [3.2, 11], corre: [7.6, 20] },     // s entre pisadas · [desde qué m/s, m a los que se oye]. Caminando (Z) no se oye
    calma: { seg: 20, r: 6.8, toca: 1.35, margen: 2, deja: 0.3, quieto: 2.6, baja: 0.35, traba: 10, corre: 4.5, asusta: 0.25 }, // s hasta que se deja tocar · m: desde dónde escucha, y a cuánto entrega la llave · m que se le puede ganar antes de que se eche atrás · cuánto de más se deja sin que se le acerquen · m/s de tope · qué tan rápido se pierde · m a los que una Pesadilla despierta la traba · correr cerca la baja, por s
    susto: { oye: 0.35, baja: 0.3, tope: 3, olvida: 9, rafaga: 0.5 }, // parte del ruido del tiro a la que lo siente cerca · cuánta calma quita · tiros seguidos que aguanta · s en que olvida uno · s que una ráfaga cuenta como un tiro
    furia: { aviso: 1.3, dura: 10 }, mira: 7,                      // s · m a los que se queda mirando a alguien
    elisa: { vida: 7, anda: 0.75, vel: 3.7, giro: 4, llega: 1.8, dano: 1.4, zarpa: 0.75, pausa: 1.5, prende: 3.4 },
    voto: 45, para: 4.5, abandona: 20, xp: 450,                    // s para votar desde el primero · s hasta que se deja caer · s sin nadie abajo
    lejana: { min: 60, max: 190, noches: 0.45 }                    // si la dejaron ir: m a los que se ve su bengala · en qué parte de las horas de la noche
  },
  /* «Señal»: La Prometida, El Portón, la antena de Ariel en lo alto del Templo y la vuelta (senal.js, senal-vista.js, senal-final.js; la pelea de arriba, en bestia-techo.js). u: m de la ruta de la intro; lado: de -1 (norte) a 1 (sur) del ancho de la calle */
  senal: {
    // jefes que se quieran sumar al Templo, en orden. quien: "" = no hay; con el nombre de un jefe (como en spawnZombieAt) sale al acercarse a r m y hay que vencerlo para que despierte El Portón
    jefes: [{ id: "explanada", quien: "", x: -738, y: -0.9, z: 30, r: 24 }, { id: "nave", quien: "", x: -806, y: 3.5, z: 30, r: 18 }, { id: "torre", quien: "", x: -788, y: 59.4, z: 30, r: 12 }],
    zona: { x0: -838, x1: -704, z0: -8, z1: 68 }, abandona: 40, calla: 130, // el Templo y su explanada · s sin nadie ahí para que se deshaga · m alrededor donde no hay más Pesadillas que las de la misión
    novia: { frente: [-672, 24], nota: 0.5, toma: 2, ceniza: 15 }, // a dónde sale a buscarlos · con qué parte de su vida se le nota el anillo · m para recogerlo · s hasta que se le ve en el suelo
    rehace: 0.04, despierta: 5, duerme: 25, kim: 27,            // parte de su vida que recupera la bestia cuando alguien cae · s con alguien arriba para que despierte El Portón · s sin nadie para que se vuelva a echar · s después de la señal en que se oye a Kim
    antena: { x: -783.2, y: 59.35, z: 31.5, r: 2.4, seg: 18 }, guarda: 0.6, // s sosteniendo la conexión · con cuánta se parte si hay que volver
    portal: { x: -777, y: 2.8, z: 30, giro: -1.571 }, vuelve: { x: -780.6, y: 59.4, z: 18.4, giro: 1.571 }, // dónde sigue el que cae abajo · y arriba: donde termina el caracol
    malos: [["apretados", -800, 3.7, 35], ["atrasado", -789, 3.7, 35], ["atrasado", -781.5, 13.8, 35], ["manoteo", -782, 13.8, 25]],
    quienes: ["apretados", "atrasado", "manoteo", "apretados"],  // en la calle, solo en la carrera
    // con la señal ya afuera: s que dura en sus manos antes de quemarse · antes: s en que todavía no cuenta soltarla (se oye la voz y a Rubén pedir más) · suelta: s sin nadie para que valga como soltada · frases: en qué s pide otra vez
    aguanta: { dura: 58, antes: 9, suelta: 1.6, frases: [13, 22, 31, 40, 49] },
    vuelta: { corre: false },                                    // true: la vuelta es una carrera, con Pesadillas al paso y La Jauría por detrás
    manada: { atras: 24, cada: 16, fin: 150 },                   // en la carrera: a cuántos m por detrás sale La Jauría, s entre una y otra, m antes del final en que ya no viene
    ataca: { espera: 6, cada: [5.5, 4] }, tope: 900, cura: 10,   // s antes del primer ataque · s entre uno y otro, al partir y al llegar · s para llegar · vida que devuelve cada flecha
    grupos: { delante: 60, porJugador: 0.7, conLuz: 1, lista: [[95, 3], [185, 4, "elisa"], [275, 3], [365, 3], [475, 3, "agua"], [600, 3], [690, 3, "avenida"]] }, // [m de la ruta, cuántas, tramo]
    elisa: { u: 185, ve: 45, marca: 24, lado: 0.8 },              // m antes en que se la ve · en que se corre a marcar el paso
    topos: { entra: 332, sale: 408, lado: 0.85, r: 2.6, cura: 35, respiro: 6 }, // la salida de Los Topos: baja en una y sale en la otra
    agua: { de: 428, a: 522 }, aire: { u: 560, lado: 0.85, r: 3.2 }, luz: { de: 625, a: 735, cada: 22 }, // por dónde corre el agua · el compresor que prende la torre médica · el tramo con luz
    tren: { x: 6.2, y: -21.3, z: -88, r: 3 }, cuenta: { r: 3.2 }, voto: 45, credenciales: 6, xp: 700
  },
  /* «Último turno»: rescatar al conductor (tunel-l5.js, conductor.js, conductor-vista.js). En el túnel, lado = m desde el eje (+ oriente) y d = m desde la boca */
  conductor: {
    x: 1500, z0: 560, medio: 6, alto: 5.4, largo: 236,          // el túnel va aparte del mapa, como la arena del duelo; se entra por el andén de PM-01
    camara: { medio: 13, largo: 34, alto: 7 },                  // la subestación del fondo: el campamento de Los Topos
    anden: { x: 4.2, y: -21.3, z: -120.5, r: 2.4 },             // por dónde se entra, en el andén poniente
    boca: { x: 10.3, y: -22.4, z: -160, r: 30, desde: -131, sur: 0, x0: 6.2, x1: 14.4 }, // o caminando por la vía: pasado "desde" se entra solo · sur: pasado esto, es la boca equivocada
    tren: { lado: -2.9, d: 150, ancho: 2.6, coche: 17, coches: 2, alto: 3.5 },
    cabina: { lado: -0.6, d: 151.5, r: 2.2 },
    ve: 78, abandona: 40, espera: 25,   // m antes del tren en que aparecen los del sitio · s sin nadie en el túnel para que se deshaga · s que se esperan las últimas Pesadillas
    quienes: ["apretados", "atrasado"], olaSitio: 4, porJugador: 0.6, // Pesadillas de más por cada compañero
    topos: { r: 20, nivel: [3, 14], armas: ["subfusil", "pistol", "bombeo", "subfusil", "fusil"] },
    // puestos: [lado, d, 1 si tiene sacos]. Miran hacia la boca
    sitio: [[4.9, 141, 1], [0.2, 144, 1], [-4.6, 141, 1], [5, 158, 0], [1, 166, 0], [4.6, 175, 1]],
    campo: { ve: 168, puestos: [[-8, 241, 1], [8, 241, 1], [0, 246, 1], [-5, 252, 1], [6, 253, 1], [-10, 261, 0], [3, 262, 0]] },
    don: { vida: 110, vel: 1.9, sigue: 15, aguanta: 45, levanta: 3, revive: 0.5, pausa: 0.45, // s caído antes de morir · s para levantarlo · parte de la vida con que vuelve · s entre dos golpes
      ruta: [[0.2, 148], [2.6, 146], [2.6, 138], [3.4, 126], [3.4, 2.5]], olas: [[112, 4], [58, 5]],          // olas: [al pasar por d, cuántas]
      casa: { x: 3.6, y: -21.3, z: -100, r: 2.4, giro: 3.14 } },                                 // dónde queda en el andén
    derrumbes: [40], // uno solo, pegado al andén de PM-01
    derrumbe: { lado: [-6, 1.4], fondo: 4, alto: 2.3, seg: 62, ayuda: 0.6, cerca: 7, cuadrilla: 1.6, r: 4.2, olas: [4] }, // seg: uno solo · ayuda: por cada compañero cerca · cuadrilla: jugando solo
    // al sacar el derrumbe, Los Topos entran por el andén (anden.js). hueco: con cuánto despejado se ven · antes: s entre que cae y que atacan · gente: cuántos, más uno por compañero · quedan: con cuántos se rinden · sale: d donde ya se fueron
    // carro: viene por su vía (lado) desde d hasta llega, a vel m/s · trae: los que se bajan si llega · cambio: seg manteniendo E; pasa: d donde se desvía; cae: d donde se vuelca
    pelea: { hueco: 0.6, antes: 3, gente: 6, quedan: 2, sale: 78, seVan: 25, puestos: [[-4.7, 82], [0.3, 86], [4.6, 80], [2.4, 90], [-1.2, 92], [4.8, 94], [-4.8, 95], [2, 99], [3, 103], [-1.4, 104]],
      carro: { d: 76, lado: -2.9, vel: 0.85, llega: 10, trae: 3, ancho: 2.1, largo: 3, alto: 1.9, dano: 8, revienta: 6 }, cambio: { lado: -0.2, d: 28, r: 2, seg: 7, pasa: 24, cae: 13 } },
    puntaAnden: { x0: 4.4, desde: 4.4, hasta: 34, alto: 1.05 }, // el final del andén de PM-01, que se mete en el túnel
    zapata: { lado: 9, d: 263, r: 2.2 },
    // la zapata les da luz a Los Topos: quitársela o cambiarla (topos.js). d y r: dónde se conversa · linea: d desde donde ya no dejan pasar sin trato
    // calma: s sin tiros cerca para que conversen · oye: m a los que un tiro cuenta · seg: s para votar desde el primer voto · pide: lo que sale del alijo
    trato: { d: 232.5, r: 3, linea: 237, alto: 214, calma: 6, oye: 40, seg: 90, pide: { conservas: 3, abrigo: 2, circuit: 8 } },
    prueba: 18,                         // s que dura la prueba del tren
    // el tramo que sigue: inundado y cerrado hasta que la Cámara de Bombeo saca el agua; al fondo, la reja. reja: m antes del final · bengalas: [lado, m desde la entrada], todas mirando igual
    via: { lado: 0.4, medio: 2.4, alto: 4.2, largo: 46, agua: 1.25, reja: 5, avisa: 9, bengalas: [[1.5, 8.5], [-0.9, 13], [1.1, 18.4], [1.7, 22.1], [-1.2, 28], [0.7, 33.2], [1.3, 38.4]] },
    xp: 420, da: { medkit: 2, cartucho: 2 }, tabla: "military", tiradas: 5
  },

  /* «El filtro»: la intro de una partida nueva (intro.js, intro-jefes.js, intro-vista.js). Despiertan en la explanada del Templo y huyen 780 m hasta PM-01 */
  intro: {
    despierta: { x: -715, y: -0.75, z: 30, giro: -1.735, paso: 2.4 }, // giro: hacia dónde miran (el primer punto de la ruta) · paso: m entre compañeros
    // por dónde se huye: [x, z, m a cada lado que pueden abrirse los jefes]
    ruta: [[-715, 30, 7], [-637, 43, 7], [-561, 35, 3], [-548, 28, 1], [-470, 11, 6], [-391, 9, 6], [-312, 7, 6], [-232, 7, 6], [-152, 7, 6], [-72, 7, 6], [-3, -14, 4], [10, -32, 1], [34, -54, 1], [48, -53.5, 1], [61, -51.2, 1], [68.4, -51.2, 1], [67.9, -57.4, 1]],
    tramo: 39,                   // m entre un punto y otro de los que se vuelve al caer; al pasar cada uno se recupera algo de vida y salen Pesadillas al paso
    ensayo: 330, // m alrededor que quedan subidos a la tarjeta antes de partir, en negro (introEnsaya)
    esperaTope: 25, // s que puede durar, como mucho, la espera en negro
    esperaMas: 10, // s más, si a lo que mira la cámara todavía le falta su programa: partía sin suelo
    cine: 64,                  // s de la escena en que termina la cinemática (la hora de la escena; en el reloj dura más, por el prólogo y los tiempos lentos)
    // reloj: de: a qué hora de la escena parte el prólogo · lentos: [desde, hasta, velocidad]: los runners llegando, la aguja con el mundo congelado, cada golpe de las cuatro muertes (el agarre, los tiros, los dos azotes, el apretón y el vuelo de Manuel; la corriente y la caída de Marín; los dos de Ariel; la mirada y el apretón de Giuliano), el silencio antes de la bengala y el plano del título
    reloj: { de: -10.5, lentos: [[-4.6, -2.9, 0.55], [19.17, 19.27, 0.025], [31.9, 32.15, 0.6], [32.28, 32.56, 0.42], [33.02, 33.14, 0.3], [33.72, 33.86, 0.28], [34.45, 34.8, 0.6], [35.04, 35.6, 0.42], [40.3, 40.75, 0.5], [42.17, 42.3, 0.3], [44.29, 44.39, 0.35], [46.02, 46.16, 0.28], [48.1, 48.4, 0.5], [49.48, 49.72, 0.4], [51.85, 52.1, 0.156], [61.05, 61.45, 0.167]] },
    // cielo: la tormenta de noche de la escena (intro-cielo.js). niebla, ambiente, suelo, luz: colores · densidad: de la niebla · pareja: luz pareja y del cielo · contra: la que viene de atrás de los jefes; lado y alto: por dónde (rad) · rayo: cuánto suma un relámpago
    // vitral: brillo de los vitrales · queda: m corridos en que empieza a quedar atrás y en que ya no está
    cielo: { niebla: [0.215, 0.235, 0.262], ambiente: [0.40, 0.46, 0.55], suelo: [0.16, 0.13, 0.11], luz: [0.66, 0.80, 1], densidad: 0.0085, pareja: [0.42, 0.42], contra: 1.5, lado: 0.45, alto: 0.6, rayo: 1.6, vitral: 1.5, queda: [15, 170] },
    elias: [[27.4, 1.1, 0.95], [29.2, -1.2, 0.8], [52.1, -1.5, 0.8], [53, -1.9, 0.8], [55.1, -7, 0.7], [57.7, -7, 0.7], [60.1, -9.6, 0.4]], // por dónde anda Elisa desde que se para: [s, m hacia la ruta, m al lado]
    // a quién mata cada jefe: s en que lo agarra (cómo muere cada uno: intro-muertes.js) · ang: en qué parte del arco está parado ese runner · r: a cuántos m de quien despierta. A Elisa, La Hora Punta (sin ang)
    caen: { ariete: { t: 31.8, ang: -0.5, r: 7 }, tendido: { t: 38.5, ang: 0.95, r: 8 }, ahogado: { t: 43.9, ang: 0.4, r: 7.5 }, sudario: { t: 48.5, ang: -0.98, r: 7.5 }, horapunta: { t: 55.5 } },
guia: { mira: 14, giro: 1.15, tarda: 1.6, quieto: 3, calla: 9 }, // Rubén corrige: m de ruta que mira adelante · rad de desvío · s desviado o quieto antes de hablar · s entre avisos
    comen: { de: 54.5, vel: 7.5, cada: 0.85, junto: 1.15, quedan: 130 }, // s en que se le tiran encima · m/s · s entre mordiscos · m del ruedo · m que uno se aleja antes de que se vayan
    aire: { de: 210, trote: 125, vuelta: 200, gracia: 4 }, cura: 22, // el filtro de Elisa alcanza para toda la huida, al trote y con tropiezos. cura: vida que se recupera en cada tramo · aire: s con que se parte · lo que toma la ruta entera al trote (la marca de la barra) · al levantarse, lo mínimo si faltara la ruta entera · s que se aguanta en cero
    // el dron de Rubén (intro-dron.js). talla: 1 es 1,07 m de punta a punta · delante: m por la ruta, quieto y por cada m/s · alto: m sobre el suelo · cerca: m a los que se pone de quien se para · espera: s quieto o desviado antes de volver por él
    // porton: en estos últimos m espera sobre la reja · luz: m más adelante que él donde apunta · reojo: [s mirando el camino, s mirando al jugador] · haz: largo y ancho · charco: fuerza y alcance de la luz en el suelo · tono: Hz de los motores · pegado: m de un jefe para que Rubén avise
    dron: { talla: 1.35, delante: [4.5, 0.55], alto: 2.8, cerca: 4.4, espera: 0.9, porton: 16, luz: 6, reojo: [5.2, 1.1], haz: [11, 2.1], charco: [2.7, 15], resorte: 7, empuje: 26, vel: 21, tono: 172, vol: 0.05, pegado: 6 },
    cerco: { de: 30, a: 10, vel: 2.2, quienes: ["apretados", "balon", "atrasado", "manoteo", "sirena", "apretados", "atrasado", "manoteo", "apretados", "balon"] }, // m de las Pesadillas al partir y al terminar la cinemática
    // los cinco jefes: ang, en qué parte del arco esperan (0: justo atrás) · atras: m a los que persiguen · lado: por qué costado (-1 a 1) · desde: a qué parte de la ruta empiezan a atacar
    // m: metros al costado · lejos: m de más en la escena · techo: entre qué metros de la ruta va por las azoteas, a cuántos del eje (- norte, + sur) y cuántos atrás (negativo: adelante)
    // r: m que ocupa de verdad, para que no se metan uno dentro de otro · para: a cuántos m rodea a quien se detiene o ya llegó al portón
    jefes: { horapunta: { ang: 0, r: 6, para: 17, lejos: 8, atras: 30, m: 0, desde: 0.3 }, tendido: { ang: 0.84, r: 5.5, para: 11, lejos: 5, atras: 19, m: -9, desde: 0.14, techo: { de: 224, a: 670, m: 33, atras: -7 } }, ariete: { ang: -0.42, r: 2.5, para: 4.5, lejos: 1, atras: 8, m: -8, desde: 0 }, ahogado: { ang: 0.42, r: 3, para: 5, lejos: 0, atras: 10, m: 8, desde: 0.04 },
      sudario: { ang: -0.84, r: 3.2, para: 8, lejos: 4, atras: 13, m: -2, desde: 0.08, techo: { de: 249, a: 738, m: -29, atras: -3 } } },
    azotea: { alto: 18, largo: 9, junta: 22, vuela: 3.6, salta: 1.05, rapido: 21, cerca: 17 }, // m: más alto que esto no · largo de techo que vale la pena pisar · hueco que cruzan de un salto (si es más largo, bajan a la calle) · vuela: más alto, saltos más cortos en el tiempo · s (mínimo), m/s y m del salto de las Pesadillas a la calle
    caza: { de: 27, a: 15, max: 15, rodea: 9, fin: 55 }, // m del arco de los jefes al partir y al terminar la escena · m/s de tope · m/s al rodear · fin: en estos últimos m, rodean en vez de seguir la ruta
    zarpa: { llega: 3.4, aviso: 0.8, radio: 2.6, dano: 19, cada: 1.6 }, // el que lo tiene al alcance pega: m más allá de su cuerpo · s · m · daño · s entre uno y otro
    ataques: { espera: 5, cada: [2.5, 1.7], respiro: 4 }, // s antes del primero · s entre uno y otro, al partir y al llegar · s sin ataques al volver a intentarlo
    onda: { delante: 15, aviso: 1.6, radio: 2.8, dano: 17, max: 20, v: 9 }, rayo: { delante: 23, aviso: 1.5, dura: 1.3, largo: 24, abre: 2.4, dano: 19 },
    rayos: { n: 3, cada: 0.45, aviso: 1.2, radio: 2.6, dano: 15 }, fila: { aviso: 1.5, radio: 2.5, paso: 4.4, lados: 3, dano: 19 }, manotazo: { aviso: 1.7, radio: 5, dano: 28 },
    grupos: { n: 4, porJugador: 1, delante: 56, atras: 40, tope: 16, separa: 5, techo: ["manoteo", "atrasado", "apretados"], quienes: ["apretados", "atrasado", "manoteo", "balon", "apretados", "sirena", "atrasado"] }, // los que salen al paso en cada tramo
    ayuda: 3,                    // caídas desde las que se puede saltar la huida
    tope: 900,                   // s: si nadie llega, la ciudad vuelve a lo normal
    tablero: { x: 50.6, y: -6.85, z: -58.6, giro: -0.4 }, // el de las credenciales de los runners que murieron, en PM-01
    // antes de la primera salida (introLlegaPaso, recibe-pm01.js). habla: s antes de poder colgar la primera · gira: s con la rueda en la mano · queda: s que se quedan mirándote con el traje puesto
    // gente: dónde está cada uno mientras se cuelgan las credenciales, en el turno y con el traje: [lugar, sitio] de CONFIG.vecinos.sitios · repisa: [ancho, alto, hondo] m y cuánto delante del tablero
    llega: { habla: 45, gira: 24, queda: 26, repisa: [1.62, 0.36, 0.24, 0.17], gente: [
      { eladio: ["reunion", 0], amaro: ["reunion", 1], norma: ["reunion", 2], moises: ["reunion", 8], isidora: ["reunion", 9], herminia: ["reunion", 3], sonia: ["reunion", 4], renata: ["reunion", 5], julieta: ["reunion", 6], cristian: ["reunion", 7] },
      { eladio: ["compuerta", 0], amaro: ["luche", 0], norma: ["cocina", 0], moises: ["reunion", 8], isidora: ["reunion", 9], herminia: ["costura", 1], sonia: ["costura", 0], renata: ["tablero", 0], julieta: ["luche", 1], cristian: ["reunion", 10] },
      { sonia: ["reunion", 11], cristian: ["reunion", 12], norma: ["reunion", 13], isidora: ["reunion", 14], moises: ["reunion", 15], renata: ["reunion", 16], julieta: ["reunion", 17], herminia: ["reunion", 18], eladio: ["reunion", 19], amaro: ["reunion", 20] }] }
  },

  /* Cómo se mueve el cuerpo de cada criatura (cuerpos.js): por tamaño. paso: m de escalón que sube caminando · baja: m de caída que se tira sin dudar ·
     salta: m de hueco que cruza de un salto entre techos · pesa: cuánto resiste que las demás la empujen al apretarse (0 a 1) */
  cuerpos: {
    gravedad: 24, sube: 7, esquiva: 1.1, // m/s² · m/s con que sube un escalón · m antes de tocar a otra en que empieza a rodearla
    clases: {
      chica:  { paso: 0.45, baja: 4,  salta: 3.2, pesa: 0.2, trepa: 11, sube: 3.6 },  // perros, manos, lo que anda a ras del suelo
      humana: { paso: 0.5,  baja: 3.5, salta: 2.6, pesa: 0.5, trepa: 14, sube: 2.4 },
      grande: { paso: 0.9,  baja: 6.5, salta: 4.5, pesa: 0.85, trepa: 3.2, sube: 1.8 }, // trepa: m de muro que suben tras alguien · sube: a qué m/s
      jefe:   { paso: 1.2,  baja: 9,  salta: 7, pesa: 1 }
    },
    bajan: ["dearriba", "manoteo"], descuelga: 7, // estas, además, se descuelgan por la fachada desde cualquier altura, a esos m/s
    trepan: { espera: 1.8, aLaVez: 4, noSaben: ["sirena", "polillas", "horapunta"], bota: 6.5, aturde: 0.45 } // s que miran para arriba antes de trepar · cuántas a la vez · empujón o aturdimiento que las bota del muro
  },

  /* ---- Mundo y gráficos ---- */
  cielo: {
    horaInicio: 18.6,   // hora a la que parte cada juego (0 a 24). En la dirección, ?hora=12 la deja fija
    diaMinutos: 30,     // minutos reales que dura un día completo (30 = una hora del juego cada 75 s)
    amanece: 6.5,
    atardece: 19.75,
    rayo: { dura: 1, luz: 1.1, demora: [1.6, 4.5] }, // relámpago lejano: s que parpadea · cuánto alumbra las nubes · s hasta que se oye su trueno
    toxico: 1,          // cuánto se ve la contaminación verde-amarilla del cielo (0 = nada)
    nubes: { ancho: 46, borde: [0.42, 0.57], tapa: 0.85, viento: [2.6, 1.1] }, // sombras de nubes en la calle: m de cada mancha · cuán suave es su orilla · cuánto sol quitan (0: nada) · m/s
    luz: {
      ambienteDia: 0.7, cieloDia: 0.8, solDia: 2.05, // de noche valen 0,95 · 0,5 · 0,72 (más lunaExtra)
      lunaExtra: -0.25,        // cuánto cambia la luna en plena noche
      brumaNoche: 0.0045,      // niebla de más en plena noche, afuera: lo que está a más de una cuadra se pierde
      nocheAdentro: 0.8,       // de noche, lo que entra por ventanales y lucarnas: sin esto un piso quemado se ve negro entero
      ambienteNoche: -0.3,     // cuánto cambia la luz pareja en plena noche: menos, para que manden la linterna y los fuegos
      farolNoche: 1.15,        // cuánto más calientan faroles y fuegos en plena noche
      ambienteAdentro: 0.78, cieloAdentro: 0.45, // de más, bajo techo con lucarna o ventanales
      nieblaDia: 0.0010,       // de noche se usa mundo.densidadNiebla
      brumaAmanecer: 0.001     // niebla de más al amanecer
    },
    color: { // rojo, verde, azul (0 a 1)
      nieblaDia: [0.42, 0.42, 0.405], nieblaTarde: [0.33, 0.20, 0.14], nieblaNoche: [0.030, 0.046, 0.072],
      ambienteDia: [0.54, 0.60, 0.67], ambienteTarde: [0.52, 0.38, 0.40], ambienteNoche: [0.36, 0.45, 0.57],
      hemiCieloDia: [0.68, 0.76, 0.85], hemiSueloDia: [0.24, 0.22, 0.185],
      solDia: [1.0, 0.91, 0.76], solTarde: [1.0, 0.52, 0.22], luna: [0.60, 0.75, 1.0]
    }
  },

  /* ---- Sangre de los golpes y balazos, y señal de tiro a la cabeza (js/juego/efectos-sangre.js). Solo dibujo ---- */
  // la bala que da en un muro o en el suelo (efectos-impacto.js). tam: m del desconche según el cartucho · polvo: cuánto sale, m/s, tamaño y s · linterna: cuánto lo aclara la linterna · lascas: pedacitos que saltan · calle: cuánto más oscuro es el polvo del asfalto · tono: qué tan claro queda el desconche en un muro, en la vereda y en la calle
  impacto: { max: 64, dura: 45, tam: { b22: 0.1, b9: 0.14, b38: 0.17, b556: 0.18, b308: 0.27, c12: 0.105 }, polvo: { n: 9, color: 0xb8b1a3, vel: [0.5, 2.6], tam: [0.05, 0.115], vida: [0.55, 1.2] }, linterna: 0.6, lascas: 7, calle: 0.62, tono: [0.88, 0.7, 0.36] },
  sangre: {
    activa: true,
    color: 0x6d0d10, oscura: 0x3a0a0c, // personas · infectados y jefes
    gotas: 9, cabeza: 2.2, // gotas por balazo, y cuánto más en la cabeza
    rocio: [0x7a1418, 0x5e1114], // el reventón en el punto del golpe, más claro que las gotas para que se vea de noche: personas · infectados y jefes
    pegado: [0.12, 0.7], // parte de su velocidad que lleva el chorro antes y después de cortarse en gotas: con 1, se despega entero de la herida
    vive: [0.45, 0.65], vivo: 1.7, chico: 1, // s que dura cada chorro, cuánto más claro va que el rocío, y cuánto más grande sale en las criaturas de porte humano
    forma: { bala: { abre: 0.22, largo: 1.2, ancho: 0.62, junto: 0 }, perdigones: { abre: 1.3, largo: 0.7, ancho: 0.75, junto: 0.13 }, fuerza: [0.85, 0.22] }, // fuerza: cuánto más lejos llega según el golpe · el chorro según lo que entró. abre: rad entre chorros · largo y ancho: cuánto se estira y se angosta el dibujo · junto: m a la redonda en que se reparten
    rompe: 0.38, trozos: 18, // a qué parte de su vida (0 a 1) el chorro se corta en gotas que caen, y cuántas por cada uno
    cae: { dura: [0.35, 0.9], jefe: 1.9 }, // s que siguen cayendo esas gotas, y cuánto más gruesas en un chorro grande: en un jefe no se veían
    estira: 2.2,      // cuánto se alarga una gota que va rápido: con 5 parecían palitos
    fuerte: 3,        // cuánta más saca un golpe de escopeta entera o de rifle (1: la misma que uno de pistola)
    jefe: 2.2,        // cuánto más grande sale en los jefes y las grandes
    jefeArma: [0.8, 0.25, 1.5], // y según el arma: base, cuánto suma la fuerza del golpe y el tope. La escopeta dejaba la misma marca que el revólver
    gota: [0.07, 0.3], piso: 0.7, // m de cada gota que cae al suelo, y cuánto más oscura se ve ahí
    reguero: { desde: 0.95, largo: 1.25 }, // desde qué fuerza de golpe queda en el suelo un abanico hacia donde cruzó, y sus m
    muro: 3.2,        // m detrás del herido a los que todavía mancha un muro
    dura: 30,         // s que queda una mancha
    charco: { tam: 2.3, tarda: 5, color: 0x2a0406 }, // m del charco bajo un muerto y s que demora en crecer
    lejos: 90,        // m: más lejos no se dibuja
    marca: 0.28       // s que se ve la señal en la mira
  },

  /* ---- Música que sube con el peligro (js/core/musica.js). caza: m desde donde pesa quien te persigue · encima: m en que pesa entero · uno, jefe: cuánto suma cada uno · ronda, acecho: m y peligro de lo que
     anda cerca sin verte · golpe, golpeMax, pocaVida: lo que suman · aviso: a cuánto baja mientras suena el aviso de un ataque · sube, baja: s · aguanta: s antes de empezar a bajar · entra, queda: peligro para subir a acecho, pulso y choque, y bajo el que se sale · nivelVol: volumen de cada nivel · funde: s que demora en irse al bajar, en cambiar al subir y en pasar de un tema al siguiente · agacha: cuánto baja la canción de fondo ---- */
  musica: {
    vol: 0.85, caza: 34, encima: 5, uno: 0.42, jefe: 0.85, ronda: 24, acecho: 0.22, golpe: 0.16, golpeMax: 0.3, pocaVida: 0.15, aviso: 0.45, sube: 0.7, baja: 3.5, aguanta: 3,
    entra: [0.05, 0.3, 0.62], queda: [0.02, 0.2, 0.45], nivelVol: [0.75, 0.85, 1.05], funde: [6, 1.2, 5], agacha: 0.85
  },

  /* ---- De dónde viene cada sonido y qué se oye por encima de qué (js/core/audio-lugar.js) ---- */
  oido: {
    lado: 0.8,         // cuánto se va al parlante de ese lado (1 = todo)
    agudos: 18000, aire: 38, piso: 500, // Hz que llegan de cerca · m en que el aire se come los agudos · Hz que siempre quedan
    atras: 0.6,        // cuánto se opaca lo que está a la espalda
    muro: 0.22, muroVol: 0.7, // agudos y volumen que pasan un muro
    /* pasos según el piso (js/core/audio-pasos.js): volumen, cuánto va al eco y ajuste de cada piso */
    pasos: { vol: 0.34, eco: 0.3, de: { asfalto: 1, baldosa: 1.05, hormigon: 1, pasto: 0.9, tierra: 0.95, madera: 1.1, metal: 1.1, alfombra: 0.85, balasto: 1.05 } },
    /* eco del lugar (js/core/audio-eco.js). cada: s entre medidas · lejos: m que se mira · techo: más alto no encierra · pieza, sala: m promedio a los muros · angosto: ancho máximo de un pasillo
       alargado: cuánto más largo que ancho · criatura: cuánto de su voz va al eco, de cerca y de lejos · vol: fuerza de cada eco */
    eco: { cada: 0.35, lejos: 40, techo: 9, pieza: 3.2, sala: 6.5, angosto: 4.2, alargado: 2.4, criatura: [0.15, 0.6], vol: { calle: 0.7, abierto: 0.25, interior: 0.8, pasillo: 1.1, sala: 1.1, tunel: 1.2 } },
    /* voz de cada criatura (js/juego/pesadillas-vista.js): m a que se oyen, volumen de ronda y al verte, al atacar y al recibir (golpe multiplica), cuánto cambia el tono de una a otra, s entre dos voces de la misma y entre dos cualquiera */
    voz: { lejos: 32, ronda: 0.36, caza: 0.42, ataca: 0.42, golpe: { dolor: 0.85, muere: 1.5 }, tono: 0.09, cada: [6, 13], entre: 1.1, otraVez: 9 },
    canales: 28, sigue: 4,  // lugares a la vez · s que un sonido sigue a su criatura
    aviso: 1.6, avisoCerca: 28, avisoBaja: 0.35, // aviso de ataque: cuánto más fuerte, desde cuántos m y a cuánto baja el ambiente mientras
    avisoCodigo: { ruge: 2, grunido: 3.2, plastico: 4, frenazo: 2.2, skid: 4.5, cruje: 4.5, valvula: 3, inhalan: 2.2, aleteo: 4, monedas: 3, cut: 3.5, queja: 2.5 } // lo mismo sin grabación: los hechos por código salen muy bajos
  },

  /* ---- Cómo se siente pegar y que te peguen (js/juego/pegada-vista.js y dano-vista.js). Solo dibujo y sonido ---- */
  pelea: {
    /* cuerpo a cuerpo (js/juego/cuerpo-cuerpo.js). Cada arma encadena los suyos en "serie". dano, cad, empuje, aturde: por los del arma · abre: coseno del ángulo que barre (0.35 ancho, 0.8 angosto)
       largo: m extra de alcance · pesa: cuánto se queda clavado y suena · lado: hacia dónde cruza (-1 izquierda) · da: parte del recorrido en que toca el cuerpo · fp: el arma en primera persona [giro x, y, z, corrimiento x, y, z] · tp: el cuerpo [hombro, codo, brazo afuera, giro del pecho, pecho atrás] · cp: la cadera [giro, m adelante, m que baja] */
    golpes: {
      derecha: { dano: 1, lado: -1, da: 0.52, cad: 0.95, empuje: 1, aturde: 1, abre: 0.35, fp: { alza: [0.3, -0.7, -0.35, 0.08, 0.06, 0.04], pega: [-0.92, 1.05, 0.35, -0.2, -0.07, -0.26] }, tp: { alza: [2.5, 1.1, 0.45, -0.5, 0], pega: [0.5, 0.15, -0.6, 0.55, -0.2] }, cp: { alza: [-0.5, -0.07, 0.03], pega: [0.45, 0.15, 0.07] } },
      reves:   { dano: 1, lado: 1, da: 0.52, cad: 0.9, empuje: 1, aturde: 1, abre: 0.35, fp: { alza: [-0.3, 1.1, 0.6, -0.26, 0.06, 0], pega: [-0.85, -1.05, -0.45, 0, -0.07, -0.24] }, tp: { alza: [1.85, 1.75, -0.6, 0.65, -0.1], pega: [1.05, 0.15, 0.85, -0.8, -0.3] }, cp: { alza: [0.75, -0.1, 0.07], pega: [-0.72, 0.17, 0.11] } },
      punta:   { dano: 1.25, lado: 0, da: 0.95, cad: 1, empuje: 1.4, aturde: 1.5, abre: 0.7, largo: 0.4, pesa: 1.3, fp: { alza: [-0.65, 0.05, -0.1, 0.03, 0, 0.14], pega: [-0.6, 0.12, -0.1, -0.12, 0.02, -0.32] }, tp: { alza: [0.2, 2, 0.15, -0.45, 0.05], pega: [1.4, 0.1, -0.15, 0.35, -0.22] }, cp: { alza: [-0.4, -0.09, 0.05], pega: [0.3, 0.22, 0.08] } },
      remate:  { dano: 1.6, lado: 0, da: 0.72, cad: 1.25, empuje: 1.4, aturde: 1.6, abre: 0.5, pesa: 1.6, fp: { alza: [0.6, -0.15, 0.05, -0.08, 0.16, 0.04], pega: [-1.12, 0.5, 0.1, -0.1, 0.06, -0.2] }, tp: { alza: [2.95, 1.35, 0.1, -0.15, 0.22], pega: [0.75, 0.1, -0.2, 0.12, -0.42] }, cp: { alza: [-0.25, -0.08, -0.01], pega: [0.2, 0.2, 0.14] } }
    },
    carga: { tarda: 0.7, minimo: 0.3, cae: 0.09, dano: [1.3, 2.8] }, // golpe cargado: s hasta el tope con el tubo (las pesadas, más) · lo mínimo que se levanta · s en caer · daño del mínimo al tope
    // golpes a dos manos (personajes-dosmanos.js) · z: m del mango donde toma la izquierda, detrás de la derecha · remate: solo en el golpe fuerte · tp: en el brazo derecho, al alzar y al pegar: cuánto cierra hacia el centro, cuánto lleva las manos adelante (para que el otro brazo no tape la cara ni se quiebre) y cuánto estira el codo (rad) · rebota: rad que devuelve el golpe
    dosManos: { armas: { hacha: { z: 0.17, rebota: 0.1, muneca: [1, 1], tp: [[0.4, -0.45, -0.45], [0, 0.42, 0.1]] }, tubo: { z: 0.11, remate: true, muneca: [1, 1], tp: [[0.3, -0.35, -0.3], [0.05, 0.25, 0.05]] } }, rebota: 0.3, entra: 0.07, sale: 0.14, estira: 0.05 }, // s en tomarla y en soltarla · m que se perdona antes de soltar
    planta: {          // de pie, apuntando o pegando (personajes-pelea.js). Solo dibujo
      quiebra: [-0.42, 0.62, 25], // rad que se quiebra la muñeca (giro, lado) cuando el golpe lo pide con muneca: [al alzar, al pegar] · qué tan rápido
      queda: 1.4,      // s que sigue plantado después de apuntar o pegar
      entra: 13, sale: 4, // qué tan rápido se planta y se relaja
      lado: 0.4,       // rad: cuánto pone la cadera de lado
      baja: 0.045,     // m que baja la cadera
      inclina: 0.1,    // rad: tronco hacia adelante
      avanza: 0.34,    // rad: lo más que se dobla el tronco al avanzar apuntando (sin apuntar llega a 0,7)
      pisada: [0.1, 0.022, -0.8], // avanzando apuntando, en cada pisada: rad que cede el tronco · m que baja el arma · parte del vaivén de la cadera que los hombros llevan al revés
      mira: [0.5, 0.26, 0.45], // rad: cuánto baja y ladea la cara hacia la mira de un arma larga · parte de eso que baja, sin ladear, con la pistola
      // la cadera y las piernas siguen al arma: resorte [rapidez, cuánto se pasa: menos es más] · con el arma abajo, qué parte queda de lado, baja e inclina · m que el peso va adelante en la mira · m que descansa en la pierna derecha con el arma abajo · qué parte de la separación de los pies queda
      remata: { dura: 0.26, brazo: [-0.12, -0.5, 0.6], tronco: [0.3, 0.05, 0.1], libre: [-0.25, 0.15, -0.4], cadera: 0.95, pasa: 0.1, cruzado: 0.25, antes: 0.12 }, // cadera: cuánto siguen la cadera y las rodillas (como con un arma pesada) · pasa: m que se va el peso a la pierna derecha · antes: cuánto antes empieza a volver, para no quedar congelado · cruzado: cuánto en el que va hacia el otro lado, que ya se dobla solo · golpe de lado con una mano, después de pasar: hasta cuándo sigue · rad del brazo (abre, baja, dobla el codo), del tronco (gira, ladea, se dobla) y de la mano libre
      arrastra: { dura: 0.36, tarda: 0.03, carga: 0.7, cadera: [0.35, 0.3, 0.55], brazo: [0.05, -0.22], cruza: 0.35, muneca: [-0.45, -0.6], tronco: 0.16, brazoTarda: 0.1 }, // un arma pesada se lleva el cuerpo después de pegar: parte del golpe que dura · cuánto más tarde se para la cadera · cuánto más carga atrás · cuánto más gira, avanza y baja · rad que sigue cayendo el brazo en un golpe de lado y en el de arriba · rad que un golpe de lado sigue girando, para pasar junto a la pierna · muneca: rad que la quiebra el arma al caer, de lado y de arriba · rad que se dobla el tronco · cuánto más tarde vuelve el brazo
      libre: [-0.55, 1.3, -0.5], // la mano izquierda al pegar con un arma de una mano: rad del hombro adelante, del codo y hacia afuera
      pivota: { lleno: 0.16, gira: 0.35, talon: 0.22 }, // el pie de atrás empuja el golpe: con cuántos m de cadera adelante es completo · rad que gira sobre la punta · rad que levanta el talón
      respira: { ritmo: 2.1, pecho: 0.035, sube: 0.007, mece: 0.013, gira: 0.03, cansa: 1.3, baja: 2.5 }, // plantado sigue vivo: rad/s · rad que se llena el pecho · m que suben los hombros con la cadera · m y rad que el peso va de un pie al otro · cuánto más respira recién peleado o corrido, y s en calmarse
      acompana: { resorte: [11, 0.45], abajo: [0.35, 0.1, 0.1], adelante: 0.04, descansa: 0.035, pies: 0.5 },
      paso: 0.14,      // s que demora un pie en acomodarse
      sigue: 0.55,     // en qué parte del paso del primer pie parte el segundo: así los dos terminan junto con el arma
      pies: [[-0.13, -0.2, 0.05], [0.15, 0.17, -0.6]] // izquierdo y derecho: [al lado, atrás (- adelante), giro]
    },
    olvida: 0.5,     // s sin pegar para que la serie parta de nuevo
    paso: { lejos: 1.5, hasta: 0.8, abre: 0.8, alto: 0.7 }, // entrar con el golpe: a cuántos m más allá del alcance todavía da el paso · a qué parte del alcance se detiene · qué tan al centro de la vista (1: justo) · m de diferencia de altura
    recibe: {
      golpazo: 0.4,    // parte de la vida que quita un golpe para sentirse al máximo: más abajo, un maletinazo se sentía igual que el martillo del Ariete
      tiembla: 0.8, cabeceo: 0.115, giro: 0.1, ladeo: 0.12, alto: 0.16, // en el máximo: sacudida, giros de la vista (rad) y m que sube o baja
      lento: 0.4,      // cuánto más demora en volver la vista con el golpe más grande
      apuntando: 0.6,  // cuánto menos se mueve la vista al apuntar
      sordo: 0.56,     // desde qué fuerza (0 a 1) se tapan los oídos un momento
      encima: 0.8,     // m: más cerca que esto, el golpe no vino de un lado
      seOye: 25,       // m hasta donde se oye el golpe que recibe un compañero
      recuerda: 2.5,   // s que vale lo último que hizo, para lo que llega cuando ya terminó
      // cómo se mueve la vista con cada clase de golpe: partes de [cabeceo, giro, ladeo, alto, tiembla]. cabeceo + la echa atrás, - la agacha · alto + la levanta
      gestos: { empuja: [1, 1, 1, 0, 1], corta: [0.3, 1, 1.1, 0, 1], tira: [-1, -1, 0.7, -0.5, 0.7], aplasta: [-1.1, 0.4, 0.6, -1.4, 1.1], levanta: [1.4, 0.3, 0.4, 1.7, 1.1], grito: [0.6, 0.3, 0.5, 0, 1.5] },
      // con qué acción de la criatura va cada una; las que no están, empujan · «criatura.acción» si otra usa el mismo nombre
      modos: {
        corta: ["zarpa", "zarpazo", "manotea", "azote", "barre", "maletin", "jauria.salta"], tira: ["jalon", "arrastra", "iza", "vomita", "abraza"],
        aplasta: ["martinete", "remata", "aplasta", "golpe", "brinca", "salta"], levanta: ["geiser", "brota", "descarga"], grito: ["grita", "llora", "arco"]
      }
    },
    cuerpo: {          // cómo lo acusa el cuerpo en tercera persona (personajes-golpe.js)
      dobla: 0.55,     // rad: cuánto cede el tronco con el golpe más fuerte
      apuntando: 0.5,  // cuánto queda de eso al apuntar
      corre: 0.16,     // m que se corre la cadera por cada rad que cede el tronco
      hunde: 0.09,     // m que aflojan las rodillas
      nuca: 1.1,       // cuánto se queda atrás la cabeza, por cada rad que cede el tronco: después lo alcanza de un latigazo
      vuela: 0.75,     // rad que se tiende por el aire cuando lo botan
      lento: 0.42,     // cuánto más lento vuelve a cuadrarse con el golpe más fuerte
      atras: 1.45, lado: 1.4, // cuánto más se quiebra el tronco si lo tiran de espaldas o hacia un lado
      // con un golpe fuerte se le va la mano izquierda del arma. desde: qué tan fuerte (0 a 1) · entra, queda, sale: s · hacia dónde lo tiran: hombro adelante, abierto y codo (rad) · mece: rapidez del braceo
      // abre, abreLado: rad de las piernas, y cuánto más si lo tiran de lado · gira: rad del pecho · afirma: m que baja la cadera, muslo y rodilla izquierdos, muslo y rodilla derechos (rad)
      tambalea: { desde: 0.4, entra: 0.07, queda: 0.3, sale: 0.38, atras: [0.35, -1.0, 0.9], adelante: [0.95, -0.35, 0.5], derecha: [0.05, -1.15, 1], izquierda: [0.6, -0.45, 1.3], mece: 11, abre: 0.1, abreLado: 0.24, gira: 0.12,
        afirma: [0.09, 0.62, 0.7, -0.22, 0.45] },
      // al caer después de volar frena con un paso. entra, queda, sale: s · largo: m que da el pie que frena, y queda2 lo que se adelanta el otro · abre: m de cada pie hacia afuera · cadera: m que va hacia ese pie · firme: cuánto menos se hunde, con las piernas ya separadas · tronco: rad contra el envión
      paso: { entra: 0.05, queda: 0.3, sale: 0.3, largo: 0.4, queda2: 0.08, abre: 0.05, cadera: 0.03, firme: 0.6, tronco: 0.22 },
      levanta: 3,      // m/s hacia arriba desde los que se considera que lo botaron
      cae: 0.17,       // m que se hunde al caer después de que lo botaron
      tiron: 5         // m/s: cambio brusco de velocidad con que se nota que le pegaron a otro jugador
    },
    preso: {           // agarrado por una criatura o botado al suelo (personajes-preso.js); solo se ve
      busca: 5,        // m: hasta dónde busca a quien lo tiene, para volverse hacia él
      entra: 0.14, sale: 0.22, // s en que empieza y deja de forcejear
      alto: 0.35,      // m sobre el suelo desde los que patalea en el aire
      rastra: 0.5,     // m/s desde los que va a la rastra
      toca: { alcanza: 0.52, entra: 0.16, suelta: 0.12, grueso: 0.07, palma: 0.07 }, // la mano libre se aferra al brazo que lo aprieta. m a los que llega · s en que agarra y suelta · m de grueso de ese brazo · m de la muñeca a la palma
      cuelga: 0.35, tope: 0.6, // cuánto se queda atrás el cuerpo cuando lo mueven, y hasta dónde (rad)
      canon: [0.3, 0.22, 0.25], // rad que se le cae el cañón, cuánto cabecea y cuánto gira
      sacude: [0.09, 0.3], // m que baja el arma y rad que se tuerce con cada tirón
      fuerza: { base: 0.6, cada: 2.1, patea: 8.2, tira: 7.4, pisa: 5.2, mece: 5.3, pega: 11 }, // cuánto forcejea cuando está cansado (0 a 1) · rapidez con que junta fuerzas, patalea, tironea, cambia de pie, se mece y golpea con la mano libre (rad/s)
      bota: {
        desde: 0.3,    // s que lo dejan en el suelo desde los que cae
        alza: 0.44, rapido: 1.3, // s antes de poder moverse en que empieza a pararse · cuánto más rápido que cuando lo levantan
        cruza: 0.6,    // hasta qué parte de pararse lleva el arma atravesada
        corre: [0.28, -0.22], // m que se corre la cadera al caer de espaldas y de boca
        /* por momento (s): cadera, cintura, pecho y cabeza (+ atrás), pierna izq (muslo, rodilla, tobillo), der, brazo izq (hombro, abierto, codo), der (hombro, codo), giro del pecho */
        espalda: [[0, 0.05, 0.05, 0.05, -0.1, 0.2, 0.3, 0, 0.2, 0.3, 0, 0.4, -0.4, 0.6, 0.5, 0.8, 0], [0.12, 0.3, 0.1, 0.12, -0.3, 0.8, 1.25, 0.1, 0.4, 1, 0, 0.9, -1, 0.5, 0.7, 0.8, 0.2], [0.27, 0.7, 0.05, 0, -0.3, 0.8, 0.95, 0.1, 0.65, 1.15, 0, -0.8, -0.5, 0.25, 0.7, 0.9, 0.25],
          [0.42, 1.32, 0, -0.06, -0.38, 0.75, 0.8, -0.2, 0.4, 0.75, -0.2, -0.3, -0.9, 0.3, 0.6, 0.9, 0.05], [0.6, 1.42, 0, 0, -0.12, 0.3, 0.95, 0, 0.02, 0.2, -0.3, 0.1, -0.9, 0.5, 0.45, 1, 0], [0.95, 1.36, -0.06, -0.12, -0.4, 0.45, 1.15, 0, 0.1, 0.4, -0.2, -0.2, -0.7, 0.6, 0.5, 1, 0.1]],
        boca: [[0, -0.05, -0.05, -0.05, 0.1, 0.2, 0.3, 0, 0.2, 0.3, 0, 0.5, -0.4, 0.6, 0.5, 0.8, 0], [0.12, -0.35, -0.15, -0.15, 0.3, 0.95, 1.2, 0.2, 0.35, 1.2, -0.2, 1.3, -0.4, 0.4, 0.7, 0.8, -0.15], [0.27, -0.65, -0.15, -0.15, 0.4, 0.6, 1.6, -0.6, 0.4, 1.5, -0.6, 1.6, -0.3, 0.4, 0.9, 0.9, -0.1],
          [0.42, -1.25, -0.02, 0.05, 0.45, 0, 0.5, -0.7, 0.05, 0.75, -0.7, 1.7, -0.5, 1.1, 0.9, 1, 0], [0.6, -1.42, 0.02, 0.06, 0.15, 0, 0.12, -0.8, 0.12, 0.5, -0.7, 1.6, -0.6, 1.4, 0.9, 1, 0], [0.95, -1.38, 0.12, 0.16, 0.4, 0.02, 0.15, -0.8, 0.3, 0.8, -0.6, 1.4, -0.5, 1.7, 0.9, 1, 0.05]]
      }
    },
    pega: {
      fuerte: 0.3, danoFuerte: 55, // golpe fuerte: parte de su vida, o daño
      queja: 0.4,      // probabilidad de que se queje con un golpe chico
      frena: 0.06, frenaMata: 0.05, clava: 0.075, // s que se quedan clavados la criatura herida, la que muere y el fierro en la mano
      voz: { apretados: 0.92, atrasado: 1.05, balon: 0.72, sirena: 0.98, dearriba: 1.1, jauria: 1.18, manoteo: 1.18, camilla: 0.85, horapunta: 0.5 } // tono de cada una: más bajo, más grave
    }
  },

  /* ---- Cómo acusan los golpes las Pesadillas y los jefes (js/juego/golpes-vista.js). Solo dibujo, menos "tropieza", que también detiene ---- */
  golpes: {
    activo: true,
    lejos: 80,        // m: más lejos no se dibuja
    tropieza: { vida: 0.3, baja: 0.25, para: 0.5, cada: 2.5 }, // parte de su vida que hay que quitarle de una vez · cuánto se olvida por s · s detenida · s hasta que pueda volver a tropezar
    salta: 1.1,       // m/s hacia arriba con que salta una cabeza o un brazo cortado: más, y se quedaba flotando un segundo entero
    vuela: 0.75,      // cuánto del empuje del último tiro se lleva el cuerpo al caer (la escopeta de cerca lo bota de espaldas)
    cae: { todo: 0.12, mole: { ovillo: 1.1, abrazo: 0.45, tabique: 0.5, cortina: 0.5 }, punto: 0.75, ancho: 0.26, sube: -0.5, solo: 2.2, suelta: 1.6, cede: 1.5, bota: 6, gatea: { atrasado: 1.5, manoteo: 1.5, ovillo: 5, abrazo: 5, tabique: 4, cortina: 4 }, zancudos: ["atrasado", "abrazo", "tabique"], abre: 3.5, resbala: 0.06, velo: { tronco: 0.25, cuello: 0.17, piso: 0.029 }, pliega: { atrasado: 0.55, abrazo: 0.55 } }, // velo: a cuántos metros del cuerpo de La Cortina y del piso se para su tela · mole: lo mismo que todo, en las grandes (caían donde estaban, o hacia quien les disparó) · zancudos: los que, muertos, quedaban parados sobre los brazos o sentados · abre: m/s con que se les abren los codos y las rodillas · resbala: cuánto los frena el suelo (0,35 a los demás) · pliega: cuánto más se les doblan brazos y piernas · gatea: lo mismo que cede en los que andan en cuatro patas y en las grandes (estas reciben la mitad: pesCae las llama con fuerza 0,5), con cualquier arma (el empujón los paraba de rodillas) · cede: m/s con que se le vienen abajo las piernas al muerto de un tiro · bota: con un empuje así (m/s) ya no se desploma, sale despedido · solo: cuánto se voltea el Apretado del medio al soltarse · suelta: m/s con que se viene abajo · el muerto: cuánto del golpe se lleva el cuerpo entero, cuánto más el lugar donde le pegaron y qué parte del alto abarca · m/s hacia arriba (negativo: se desploma, que si no quedaba flotando)
    jefeCede: { remate: { fuerza: 5, leve: 0.5, llena: 5, cuerpo: 0.35 }, // el tiro que lo mata: cuánto lo remece · lo menos, con un arma chica · empujón del arma con que va entero · cuánto se le va el cuerpo entero
      bala: [0.95, 0.57], // El Tendido y El Ahogado, con cuánta fuerza acusan una bala: fijo + parte de la suya. Más fijo: el revólver los mueve más; el escopetazo no cambia
      rafaga: { piso: 0.4, aguanta: 1.4, tiron: 0.35, tope: 1.3 }, // los mismos dos, con tiros seguidos: lo menos que mueve cada tiro, aunque ya lleve muchos · s que se quedan vencidos mientras les siguen disparando · tirón de cada tiro (1: como si se vencieran enteros) y lo más que suman entre varios que disparan
      fuerza: 1.3, cansa: 0.6, olvida: 1.6, enAtaque: 0.45, hunde: 0.25, cuerpo: 0.5, tope: 0.12, parte: 1.3, giro: 0.24, pesa: { ahogado: 0.75 }, frente: { fuerza: 0.45, cuerpo: 0.1, ladea: 1.6, gira: 1.3, pesa: { ahogado: 2.6, tendido: 2.8 } },
      vence: { fierro: 1.5, pierna: { ariete: { baja: 0.045, corre: 0.11, ladea: 0.09, pecho: -0.06, dobla: 0.1, gira: 0.2 }, sudario: { baja: 0.05, corre: 0.1, ladea: 0.08, pecho: -0.05, dobla: 0.1, gira: 0.18 } }, fuerte: 1.8, leve: 0.9, poco: 0.8, pocoFierro: 1, cae: 0.09, dura: 0.38, corto: 0.3, vuelve: 0.75, espera: 3, tendido: { baja: 0.24, corre: 0.1, ladea: 0.09, clava: 0.1, hombro: 0.16, gira: 0.12, cabeza: 0.1, abre: 0.15 }, ahogado: { baja: 0.2, corre: 0.06, ladea: 0.13, gira: 0.16, cabeza: 0.05 } } }, // corto: parte de «dura» con un tiro corriente · vence: a los dos que andan parados (Ariete y Sudario) se les dobla la pierna, solo con fierro (cuánto más pesa el fierro; cuánto bajan, se corren, se ladean, ladean el pecho, lo doblan y lo giran); los dos que se apoyan en los brazos ceden con un tiro fuerte o con harto daño seguido, solo si no atacan: desde qué fuerza entero, desde cuál un poco y cuánto es ese poco (con un tiro y con un fierro) · s que caen, quedan abajo y se demoran en volver · s mínimos entre uno y otro · cuánto bajan, se corren, se ladean, giran y tiran la cabeza (Tendido: clava el pecho hacia adelante, ladea el hombro y abre la mano que iba en el aire). // cómo acusan los jefes: fuerza del remezón · cuánto menos se mueven con cada golpe seguido, y cuánto se les olvida por s · qué parte queda mientras atacan · cuánto se hunden · cuánto se va el cuerpo entero y hasta dónde (rad) · parte y giro: lo mismo para el hueso golpeado · pesa: el que por su cuerpo ancho se tiene que mover menos · frente: lo que se ve desde donde se dispara (cuánto en total, del cuerpo entero, y cuánto se ladea y gira la parte golpeada; pesa: los que, apoyados en los brazos, lo muestran menos)
    empapa: [0.7, 1.25, 1.2], // la herida nueva de un jefe: tamaño con que parte, con que termina, y s que tarda en empaparse
    mana: { dura: 0.9, tope: 4, desde: 0.6, pes: 0.6, cada: 0.5, grueso: 1.9 }, // cada y grueso: en un jefe, cuánto más seguidas y más gruesas las gotas · // s que sigue botando sangre la herida de un jefe por cada golpe, y lo más que junta
    jefe: 0.04,       // parte de la vida del jefe, seguida, para que se le vaya el cuerpo y suelte pedazos
    corta: 45,        // daño del golpe mortal desde el que se suelta la parte que lo recibió
    cabeza: 40,       // lo mismo, en la cabeza
    suerte: 0.85,     // probabilidad de que se suelte (0 = nunca se despedazan)
    brazo: 0.25,      // parte de su vida que aguanta un brazo antes de soltarse, estando viva
    vuelve: { dura: 1.1, k: 34, c: 11.5, pisa: 0.3, bala: 0.9 }, // bala: s con un tiro fuerte · enderezarse después de un fierrazo: s que dura el efecto · fuerza y freno con que vuelve (menos fuerza: más lento) · s en que los pies se quedan plantados
    pesaFierro: { tubo: 1.3, machete: 0.95, hacha: 1.2 }, // de eso, cuánto se lo lleva cada arma: el tubo no corta, empuja; el machete pasa de largo
    fierro: 1.7,      // cuánto más se dobla la criatura con un fierro que con una bala de la misma fuerza
    apoya: 0.1,       // parte del golpe que el tubo queda apoyado en el cuerpo antes de rebotar (0,1 son unos 3 cuadros)
    fuerte: 0.46, // rad que alcanza a doblarse un hueso con un tiro fuerte o un fierro
    chica: { cabeza: 0.36, cuerpo: 0.27, sigue: 0.12, gira: 0.8, tope: 0.4, topeCabeza: 0.3, enAtaque: 0.35, parte: 0.03, baja: 0.25, pierna: 0.13, brazo: 0.13, hunde: 0.1, ladea: 0.12 }, // bala que no la hace tropezar: rad que salta la cabeza o el cuerpo en el primer cuadro, y los huesos de más abajo · cuánto gira si entra por un hombro · lo más que se dobla el cuerpo y la cabeza · parte que queda si ataca · cuánto se le va el brazo o la pierna en el primer cuadro · rad que el tronco acusa por la pierna y por el brazo · m que se hunde y rad que se ladea sobre la pierna herida
    frente: { fierro: 1.2, pesado: { balon: 0.45 }, brazos: { horapunta: 0.5 }, gira: 0.26, ladea: 0.2, sigue: 5.5, cabeza: 2.4, cuerpo: 1.4, cede: 1, recto: 0.5, empuja: 0.8, muslo: 0.75, brazo: 0.8, abre: 2.4, alza: 2.6, tope: 1.5, enAtaque: 0.25 }, // lo que se ve desde donde uno dispara: cuánto más con un fierro que con una bala, y qué parte de eso en los pesados · rad que el tronco gira y se ladea · con cuánto impulso sigue · latigazo de la cabeza · del cuerpo entero · m/s con que ceden las rodillas · parte del quiebre hacia atrás que le queda al del trío, y cuánto empuja al de al lado · parte que llega al tronco si le dan en el muslo, y con un fierro en un brazo o la canilla · m/s con que se le abren y se le levantan los brazos · fuerza máxima · parte que queda si ataca
    gente: { radio: 3.6, llega: 0.04, dura: 1, fuerza: 2.4, empuja: 0.03, dobla: 0.1 }, // los que La Hora Punta lleva pegados y el golpe que ella recibe: m hasta donde se siente, s de demora por metro, s que dura, cuánto se encogen, m que se apartan y rad que doblan la cintura
    lento: { balon: 8, horapunta: 7 }, // qué tan rápido sigue el cuerpo al golpe en los muy pesados (menos es más lento; los que no están, al tiro)
    cara: { boca: 0.72, tope: 0.8, dedos: 0.6, abre: 0.16, cierra: 0.5, tirita: 75, enAtaque: 0.35 }, // la cara de las chicas al recibir: rad que se abre la boca y lo más que llega (con más se le rompe la mejilla) · rad que se le estiran los dedos · s abierta y s en cerrarse · rapidez con que tirita · parte que queda si ataca
    alzaFierro: 1.2, // m: más arriba de la mano que esto, un fierro no hiere a una criatura grande
    alcanzaFierro: 5, // m: más lejos que esto un fierro no hiere a un jefe
    // el muerto. pliega y estira: cuánto se cierra y se abre una rodilla o un codo (parte del largo del brazo o la pierna) · cadera: cuánto sube la rodilla hacia el pecho · tuerce: entre hombros y cadera · cruza y junta: que una pierna no atraviese a la otra
    // sombra de contacto de las vivas · tronco: qué tan oscura bajo el cuerpo · ancho: cuánto del ancho de la criatura toma · pie: m de la mancha de cada pie o mano · mano: m del suelo a la muñeca de un brazo libre que se apoya · punta: cuánto hacia adelante del tobillo, en partes de su altura · alto: m que se levanta el pie para que la mancha se pierda
    sombra: { tronco: 0.42, ancho: 0.8, pie: 0.26, mano: 0.1, punta: 0.5, alto: 0.22 },
    // entra: s en que los topes toman fuerza · vuelca: m/s² con que cae una rodilla parada en punta · sombra: fuerza de cada mancha, ancho por grosor del hueso, m de borde y cuántas caben
    muerto: { pliega: 0.55, estira: 0.985, cadera: 0.78, tuerce: [0.85, 1.12], cruza: 0.8, junta: 0.14, entra: 0.5, vuelca: 2.5, sombra: { fuerza: 0.42, ancho: 1.5, borde: 0.1, max: 600 } },
    // qué hoyo deja cada arma (1: el que toca por su daño). abre: m alrededor en que se reparten los perdigones · perdigon: m de cada uno, y cuántos se dibujan como mucho · jefe: lo mismo en un cuerpo de ocho metros
    herida: { clavadora: 0.42, ballesta: 0.5, subfusil: 0.66, carabina: 0.5, pistol: 0.75, fusil: 0.85, revolver: 1, cerrojo: 1.1, bombeo: 0.62, perdigones: { abre: [0.06, 0.24], perdigon: [0.03, 0.05], max: 5, jefe: { abre: [0.45, 1.3], perdigon: [0.2, 0.32], max: 3 } } },
    // lo que queda clavado en el cuerpo. sale: m que asoman · chueco: cuánto se tuerce al entrar · grosor y largo: agrandado, para que se vea a diez metros · quiebra: largo del virote que no se recupera · tirita: rad · sujeta: s antes de soltarse de una viva
    clavado: { ballesta: { sale: 0.36, grosor: 1.8, largo: 1.35, quiebra: 0.75, tirita: 0.16, chueco: 0.3 }, clavadora: { sale: 0.065, grosor: 0.95, largo: 2.1, tirita: 0.1, chueco: 0.5 }, porCuerpo: 18, total: 90, sujeta: 8 },
    heridaJefe: [0.1, 1.2], // en un jefe, cuánto cambia el hoyo según el arma (fijo + parte de «herida»): el revólver y el cerrojo abren uno grande, la pistola uno mediano
    entrePatas: 0.4, // parte del alto de un jefe a la que un tiro que pasó de largo todavía encuentra carne: la herida y la sangre van a la pata o la panza más cercana
    canilla: 0.2, // y en ese caso, cuánto más arriba se busca, en partes de su alto: a ras de suelo quedaba en la punta de un dedo; así va a la canilla o al bajo vientre
    alLado: 3, // cuánto pesa que un pedazo quede al costado de la punta del fierro: más alto, la herida cae más justo donde pega, aunque ese pedazo esté más atrás
    panzon: { balon: { atras: 0.3, vuelve: 0.35, lado: 1.35, hunde: 1.1, gas: 0.6 } }, // el que es pura panza: parte que se echa para atrás y parte del vaivén hacia adelante, cuánto más se va de lado, con cuánta fuerza se le hunde la panza y rebota, y s que bota gas si le dan en la válvula
    plantada: { horapunta: 0.2, camilla: 0.2 }, // cuánto se inclina desde el suelo una criatura grande: La Hora Punta poco, para que la base no se le levante. A La Camilla se le probó 1.8 y se iba entera como una tabla
    grande: { horapunta: 0.3, camilla: 0.3, abrazo: 0.85, tabique: 0.8 }, // cuánto del golpe acusa cada grande. Antes todas 0.3, pensado para La Hora Punta (13 m): El Abrazo y El Tabique son del porte de uno y no se movían
    duro: 0.8, // m: si detrás de una baranda o una manguera hay carne así de cerca, el golpe entra en la carne; si no, chispas y nada de sangre
    sale: { horapunta: 0.4 }, // m hacia quien pega desde donde salta la sangre: con menos, sus raíces la tapaban
    raices: { dura: 1.2, entra: 0.06, vuelve: 2.6, radio: 4, gira: 0.24, tirita: 0.1, recoge: 0.1, empuja: 0.38, tiembla: 0.1 }, // La Hora Punta: s, m a la redonda, rad que se recogen y tiritan, cuánto se achican, y m que la falda se corre y tiembla
    catre: { dura: 1.6, entra: 0.16, rapido: 13, vuelve: 3, tarde: 0.09, otros: 0.45, todos: 0.85, arquea: 0.34, cabeza: 0.6, tirita: 0.09, cuelga: 11 }, // los tres de La Camilla: s, y rad que se arquean, se les va la cabeza y tiritan · rapido: con cuánta brusquedad se arquean · todos: si el golpe dio en el colchón, lo acusan los tres · cuelga: qué tan rápido se menean las bolsas
    // las dos moles con una bala (golpes-motor.js). fuerza: menos y más que empuja un tiro · calibre: cuánto se separan las armas (1 parejo) · fierro: cuánto empuja un fierro al lado de una bala · w, z: qué tan rápido y qué tan amortiguado · tope · sube: hueso, rad que se echa atrás y rad que se tuerce · lag: qué tan rápido sube el golpe · tiembla: rad de las puertas y el halo · recula, baja: m
    mole: {
      horapunta: { fuerza: [0.6, 2], calibre: 1.7, fierro: 0.42, enAtaque: 0.25, w: 9, z: 0.42, tope: 2.6, dura: 2.6, lag: 16, tiembla: 0.16, brazo: 0.16, sube: [["tr1", 0.06, 0.05], ["tr2", 0.09, 0.09], ["tr3", 0.08, 0.09], ["cr1", 0.07, 0.06], ["cr2", 0.2, 0.17]] },
      camilla: { fuerza: [0.9, 2], calibre: 1, fierro: 1.1, enAtaque: 0.3, w: 11, z: 0.5, tope: 1.5, dura: 2, recula: 0.5, baja: 0.1, pit: 0.12, rol: 0.13, giro: 0.2 }
    },
    // la bala en el metal de La Hora Punta (golpes-metal.js). piezas: huesos con plancha · lamina: qué parte de su dibujo es metal (desde u, y entre v y v) · tam: m del hoyo, fijo + parte según el arma · perdigones: a cuántos m se reparten · canto: de cuán de frente tiene que estar la plancha (0 a 1) · fondo: m más adentro que ya no es la puerta · vidrio: qué parte del dibujo es vidrio, y triza: cuánto más grande que un hoyo queda ahí · chispa: cuántas, m/s, grosor y s
    metal: { max: 24, piezas: ["cab", "puL", "puR"], lamina: [0.75, 0.5, 0.75], tam: [-0.1, 1], color: 0xffb45e, luz: 1.1, canto: 0.6, fondo: 0.9, vidrio: [0.772, 0.802, 0.553, 0.58], triza: 2.2, perdigones: { max: 7, abre: 0.55, tam: [0.34, 0.5] }, chispa: { bala: { n: 26, vel: 7, grueso: 1.3, vida: 0.32 }, perdigon: { n: 7, vel: 4.5, grueso: 1.1, vida: 0.26 } } },
    motor: { // las cinco de City Point (golpes-motor.js) · fierro: lo mínimo que empuja un fierro · dura y vuelve: s doblada y s que tarda en enderezarse · pose: grados, y en largo 40 = 1 m
      fierro: 1.1, tope: 1.8, enAtaque: 0.35, entra: 0.03, dura: 0.2, bala: 0.5, vuelve: 0.6, cabezaTarde: 0.05, pesa: { tabique: 0.85, cortina: 1.3 }, cabeza: { ovillo: 0.4, pliegue: 0.6, tabique: 0.6 }, hunde: { tabique: -0.6 }, cuelloBala: { pliegue: 0.35 }, // cabeza y hunde: qué parte de esa pose le toca a cada una · cuelloBala: con una bala, cuánto se les va el cuello hacia atrás (enteras, se les perdía la cara)
      pose: { pit: 13, rol: 9, lado: 5, lar: 5, agacha: 4, tuerce: 9, pecho: 6, cuello: 16, cabR: 12 },
      tiro: { fuerza: [0.65, 1.7], hasta: { tabique: 1.3 }, grueso: [1.2, 1.75], pesado: 0.7, entra: 0.034, vuelve: 6.5, junta: 0.35, tope: 2, enAtaque: 0.3, pesa: { ovillo: 1.1, abrazo: 1.2, cortina: 0.95, pliegue: 0.9 }, pie: { largo: 0.36, abre: 0.6, cada: 0.35, tope: 1.6, dura: 0.12, otros: 0.55, falda: 0.12, solo: { abrazo: "T" }, cede: { abrazo: 0.17, otra: 0.09, cortina: 0.05 }, baja: 0.11, sube: 4.5, ladea: 22 }, velo: { abre: 0.95, queda: 0.2, vuelve: 4, rap: 34, mano: [0.74, 1.5, 0.12] }, cabeza: { ovillo: 0.5, tabique: 0.15, cortina: -0.2, abrazo: 0.7, pliegue: 0.15 }, hombro: { tabique: 2.4 }, pose: { pit: 9, rol: 7, lado: 5, lar: 7, agacha: 3, tuerce: 15, cuello: 18, cabR: 12 } } }, // el tirón de cada bala, encima de lo anterior · fuerza: menos y más que tira un tiro · hasta: tope propio, sin lo del grueso (a El Tabique, con más se le perdía la cabeza) · grueso: desde y hasta qué fuerza cuenta como escopetazo o tiro de cerrojo; pesado: cuánto más rato la deja echada · pie: m que patina hacia atrás y qué parte de eso hacia afuera el pie de ese lado (con el grueso también los otros, en parte), s que demora, cuánto se corre la falda de La Cortina, qué patas pisan de verdad en la que usa las otras como brazos, cada: s entre patinadas en una ráfaga, cede: m que se le doblan las rodillas (baja: en cuántos s, sube: qué tan rápido se endereza, ladea: grados por m hacia ese lado) · velo: a La Cortina se le suelta la mano del lado herido (con el grueso, las dos) y el velo se le abre · entra: s · vuelve: qué tan rápido se endereza (más = antes) · junta: cuánto queda del tiro anterior en una ráfaga · cabeza: parte del latigazo (menos de 0 = al revés: La Cortina lo escribe con el signo cambiado) · hombro: cuánto más se le vence el lado herido a la que se apoya en los brazos
    acusa: { atras: 0.16, lado: 0.26, espera: 0.04, paso: 0.16, aguanta: 0.2, dura: 1.5, baja: 0.05, dobla: 0.22, ladea: 0.16, cabeza: 0.24, tumbo: 0.08, enAtaque: 0.1, panza: { balon: 0 } }, // el tiro llega a los pies y deja huella: m que da para atrás y para el lado · s hasta el paso, s que demora, s apoyada ahí · s que camina doblada · m que baja, rad del tronco, de lado y de la cabeza · cuánto se tambalea al andar · parte que queda si ataca · panza: el que por su panza no se puede doblar hacia adelante sin que se le despegue lo que lleva en el pecho
    cojea: { dura: 5, tope: 11, sana: 1.5, baja: 0.15, ladea: 0.2, dobla: 0.2, enAtaque: 0.3, apoyo: 0.45, arrastra: 0.75, cuatro: 1.7 }, // herida en la pierna: s que cojea por golpe y lo más que junta · s en que se le pasa · parte del largo de la pierna que se hunde al pisar · rad que se ladea y que se agacha · parte que queda si ataca · cuánto menos la apoya y cuánto menos la levanta · cuánto más se nota en las que corren en cuatro patas
    duele: { quiebra: 0.034, parte: 0.016, encoge: 0.4, baja: 0.09, dura: 0.6, vuelve: 0.7, enAtaque: 0.2, alcanza: 0.75 }, // tras un tiro que la hace tropezar: cuánto se quiebra por la herida y cuánto se le va el cuerpo entero en el primer cuadro · rad que se encoge · m que baja · s encogida · s en enderezarse · parte que queda si ataca · m hasta donde la mano llega a la herida
    tres: { junto: 0.45, quiebra: 3, cabeza: 6, otros: 9, leve: 0.45, cadera: 0.16, desgarra: 5 }, // desgarra: rad/s con que se va hacia afuera cada mitad al partirse · cadera: rad que se ladean los tres juntos, a lo más · Apretados: cuánto se mueve el grupo entero (1 = como un bloque) · cuánto se quiebra el golpeado · latigazo de su cabeza · tirón de los otros dos con un fierro o un tiro fuerte · parte de ese tirón con un tiro chico
    // el fierro manchado (fierro-sangre.js). punta: m desde la punta que se manchan · golpe: cuánto sube con uno normal (1 = del todo) · nivel: desde qué valor se mancha cada una de las tres capas (menos = más tapado) · cada: s entre lavadas · lluvia, seco: cuánto se va en cada una
    mancha: { activa: true, punta: { hacha: 0.22, machete: 0.42, tubo: 0.3 }, golpe: 0.2, nivel: [0.9, 0.78, 0.67], cada: 3, lluvia: 0.03, seco: 0.006 },
    filo: ["machete", "hacha"], // cortan aunque peguen menos
    trozos: 10,       // cuántos quedan a la vez
    dura: 14          // s que quedan en el suelo
  },

  /* ---- Peso y atención de las Pesadillas (js/juego/pesadillas-peso.js). Solo dibujo ---- */
  pesadillaPeso: {
    dobla: 0.03,      // rad que se inclina hacia adentro por cada m/s y rad/s de curva
    arranca: 0.02,    // rad que se echa adelante al acelerar, o atrás al frenar, por cada m/s²
    tope: 0.24,       // rad: lo más que se inclina
    tuerce: 0.1,      // cuánto entra el pecho a la curva antes que la cadera
    enAtaque: 0.35,   // cuánto queda de todo esto mientras ataca: el aviso se tiene que leer igual
    ve: 30, nota: 14, // m: hasta dónde sigue con la vista a quien persigue · y desde cuándo mira aunque no lo persiga
    gira: 1.1,        // rad: lo más que da vuelta la cabeza
    rapida: 6         // qué tan rápido la mueve
  },

  /* ---- Cuerpo suelto al morir o caer (js/juego/personajes-ragdoll.js). Solo dibujo ---- */
  ragdoll: {
    activo: true,
    gravedad: 12, aire: 0.5, // m/s² y freno del aire (1/s)
    roce: 0.45,       // cuánto sigue resbalando un punto que toca el suelo (0 = se pega)
    empuje: 1.5,      // m/s que recibe el tronco al caer estando parado
    paso: 1/90,       // s de cada paso del cálculo
    quieto: 0.09,     // m/s: más lento que esto durante 0,3 s, queda quieto del todo
    maximo: 5,        // s: de todas formas se detiene aquí
    correa: 1,        // m: cuánto se puede alejar el cuerpo de la posición del jugador
    volver: 0.55,     // s en pasar a arrastrarse o pararse
    vuelta: 1.4,      // s en darse vuelta en el suelo si quedó de espaldas o mirando al otro lado
    estira: 0.27,     // m más que se separa el tobillo de la cadera, ya caído
    tiende: 0.42, tiendeDesde: 0.42, tiendeDura: 0.7, // m más que se separa la rodilla del cuello, y s en que empieza y que tarda: el cuerpo se abre en vez de quedar plegado
    // el herido que espera ayuda. desde, cada: s en que empieza y que dura cada encogida · recoge, suelta: en qué parte de ella termina de recoger la pierna y empieza a estirarla · pierna: cuánto la recoge · mano: m a los que la mano queda del vientre · cabeza, pecho: rad que la levanta y que respira · jadeo: rad/s
    vive: { desde: 1.1, cada: 3.6, recoge: 0.35, suelta: 0.55, pierna: 0.3, fuerza: 0.05, mano: 0.21, cabeza: 0.75, pecho: 0.035, jadeo: 4.2 },
    // lo abaten corriendo. desde: m/s en que empieza y en que es entero · cadera, rodilla: m/s con que se hunden · gira: m/s que un hombro se adelanta al otro · vuelca: m/s de más del tronco: se va de cabeza · adelante, pie: m/s de más de la rodilla y de menos del pie · roce, resbala: como roce, al principio, y s en que vuelve al normal · estira: s más con las piernas recogidas · correa: m más · dura: s antes de poder pasar a arrastrarse, si todavía no se detiene · sube: m/s a los que rebota, como mucho: si no, quedaba parado de cabeza
    corre: { desde: [2, 6], cadera: 0.9, rodilla: 0.6, gira: 1.2, vuelca: 1.6, adelante: 1.4, pie: 1.2, roce: 0.93, resbala: 0.9, estira: 0.3, correa: 0.5, dura: 0.9, sube: 0.6 },
    suelta: { cae: 0.8, pica: 3, roce: 6, correa: 0.75, acuesta: 0.3, dura: 0.8 }, // el arma larga que se le va de las manos: m/s con que parte hacia abajo · rad/s que baja la punta · freno en el suelo (1/s) · m del pecho, lo que da la correa · s en acostarse, y en quedar a su lado
    arma: 0.42, armaCae: 0.2, armaLado: 0.28 // las cortas: s en que el arma pasa de la mano a colgar de la correa · m que baja y se aparta del cuerpo en el camino
  },

  /* ---- Tormenta de arena alrededor del Templo Votivo (js/mundo/tormenta.js) ---- */
  tormenta: {
    zona: { x0: -960, x1: -560, z0: -170, z1: 200 }, // m: rectángulo del recinto y sus calles
    borde: 90,          // m: afuera de la zona, la tormenta se va apagando en esta distancia
    densidad: 0.011,    // niebla en el centro de la tormenta (afuera: mundo.densidadNiebla)
    colorDia: [0.62, 0.50, 0.33], colorNoche: [0.15, 0.11, 0.075],
    granos: 1400, velos: 46, // arena fina que vuela y velos grandes de polvo
    velGranos: 11, velVelos: 7, viento: [1, 0, 0.32] // m/s y dirección (sopla del poniente)
  },

  mundo: {
    plazaSegura: { x0: 16, x1: 171, z0: -164, z1: -20 }, // m: la plaza sobre PM-01, donde las Pesadillas no persiguen a nadie. Más allá, en todas partes sí
    // piloto Blender: los 6 montones de la plaza usan el modelo .glb (false = escombros procedurales; también index.html?procedural)
    modelosPiloto: true,
    // versiones livianas de personajes y objetos: se usan cuando el modelo ocupa menos que esta fracción de la pantalla (una persona: unos 12 m y 30 m)
    lodPantalla: [0.13, 0.05],
    entradaMs: [8000, 3000], // tope del fundido negro al entrar antes de que la calle esté preparada (puertaEntrada), y cuánto más si a lo que se mira le falta algo
    entradaPaso: 40, // ms por cuadro para estrenar piezas detrás de ese fundido: ahí nada se mueve
    turnoMs: [5, 30], // ms por cuadro para armar gente por pedazos (turno_, js/core/preparar.js): jugando y en negro
    estrenoMs: 8, // ms por cuadro para estrenar piezas en la tarjeta mientras el menú o el negro tapan la calle (js/core/puerta.js)
    // cuántos programas arma la tarjeta a la vez: jugando (en el PC de Matías, entrada a la calle: con 3, 6 s detenidos en total; con 6, 7,3; con 12, 15), en el menú, en el negro al entrar a la calle y en el de antes de la cinemática. genteMs: cuánto se espera a que esté entera la gente (js/core/preparar.js)
    programas: { enFila: 3, menu: 6, entrada: 8, negro: 16, topeMs: 3000, genteMs: 60000 },
    // luz en espacio lineal (tools/three/luz.js). 1 = la misma claridad con que se escribió cada luz. relleno: luz pareja de la sombra · sol: sol y luna · punto: faroles, fuegos y ampolletas (puntoMetro: bajo tierra, donde se juntan muchas) · foco: linterna y haces · inicio: los de la pantalla de inicio · aire: más alto, lo lejano se lava menos
    destelloSol: 1.6, // cuánto se frena el destello del sol y la luna en lo mojado (0 = nada)
    luzLineal: { aire: 1.5, luces: { relleno: 0.75, sol: 1, punto: 1, foco: 0.3 }, puntoMetro: 3.8 },
    colorNiebla: 0x0b1622,
    densidadNiebla: 0.0025,  // bruma azul de noche adentro del mapa: da profundidad (a 100 m vela un 6 %; a 300 m, un 43 %)
    // muro de niebla tóxica en los límites del mapa (js/core/niebla.js): afuera de estos rectángulos se espesa rápido
    nieblaBorde: {
      real:  { x0: -935, x1: 875, z0: -395, z1: 362 },
      viejo: { x0: -1005, x1: 860, z0: -570, z1: 435 },
      espesor: 0.045,                             // por metro: con 50 m de muro ya no se ve nada
      velo: 1.8,                                  // cuántas veces más rápido tapa la bruma al muro que a lo demás: a 300 m del borde ya casi no se ve verde
      lejos: 300,                                 // m: más afuera que esto (arena del duelo) no hay muro
      tinte: [0.94, 1.1, 0.64], suma: [0.006, 0.012, 0] // verde-amarillo sobre el color de la niebla
    },
    campoVision: 62,         // grados
    campoVisionInterior: 70, // grados en tercera persona dentro de edificios
    camDistInterior: 3.1,    // distancia de cámara en interiores (m)
    camArriba: { piso: 0.28, min: 1.15, cabeza: 1.6, asoma: 0.45 }, // tercera persona mirando hacia arriba. piso: lo más bajo que va la cámara sobre los pies (m) · min: lo más que se acerca (m) · cabeza: alto de la cabeza sobre la cámara (m) · asoma: cuánto bajo la mira se deja la cabeza (rad)
    camPegada: { min: 0.15, esconde: 0.75, muestra: 0.9 }, // m: lo más que se acerca la cámara con un muro detrás, y bajo cuánto se deja de dibujar el cuerpo propio (vuelve un poco más lejos, para que no parpadee)
    rellenoCuerpo: 0.3,      // luz suave en la espalda de quien juega bajo techo: que no sea una silueta negra contra su linterna
    distanciaMaxCamara: 2400, // m: el mapa entero
    lluvia: false,           // Matías la sacó el 2026-12-31: sin gotas, salpicaduras, ondas en los charcos, sonido ni truenos. Los charcos y la neblina baja quedan
    gotasLluvia: 700,
    color: { viveza: 1.0, apagados: 0.3 }, // acabado final (postproceso.js). viveza: 1 = el color como sale de la escena, menos = más gris (antes 0.76) · apagados: cuánto más suben los colores débiles; los ya fuertes casi no cambian, para no llegar al neón
    letreroNivel: 9,         // m: hasta dónde se lee el "Nv" sobre un enemigo común (más lejos, una horda es un borrón de letras)
    veredas: { ancho: 3.4, franja: 1.1, bandejon: 8, maleza: 5, matas: 0.35 }, // m de vereda, de pasto junto a la solera y medio ancho de un bandejón; cada cuántos m hay maleza; matas por celda (veredas-acabado.js)
    reflejo: { fuerza: 1, largo: 70, charcos: 0.6, vereda: 0.68 }, // agua de la calle: cuánto refleja · hasta qué distancia (m) · umbral del agua en calzada y en vereda: más alto, menos charcos (reflejo.js, veredas-acabado.js)
    // escenas de calle (escenas-calle.js): una cada tantos m por lado de calle · intentos por cada una · m mínimos entre dos · m libres junto a cada lugar con nombre, en cada guarida de jefe y a cada lado de la ruta de la huida
    // zonas: donde se tantea por cuadros [x0,x1,z0,z1] · lejosDe: [x, z, m] · quita: igual, pero solo saca lo que caiga ahí, sin mover las demás escenas (el paso oriente a una guarida de La Hora Punta) · ve: m hasta donde se dibujan
    escenas: { caidos: { cada: 22, intentos: 20, cuadro: 14, tantea: 26 }, cada: 58, intentos: 12, separa: 10, libre: 3.5, guarida: 27, paso: 7.5, ve: 130, cuadro: 10, tantea: 30, zonas: [[-12, 24, -164, -9], [-34, 164, -10, 26], [-12, 24, 24, 58], [-10, 26, 58, 150], [24, 160, -160, -20]], lejosDe: [[0.5, 5, 12], [67, -57, 9], [145, -15, 9], [-2, 60, 25]], quita: [[24, -30, 9], [32, -38, 9]] },
    calle: { basura: 13, charco: 24, ve: 110, celda: 60 }, // cada cuántos m de calle hay un montón de basura y un charco · m hasta donde se dibuja la basura · m del cuadro en que se junta (calle-detalle.js)
    arboles: { detalle: [26, 85], trasluz: 0.9 }, // m hasta donde un árbol va con todo el detalle y con la mitad · cuánta luz deja pasar la hoja a contraluz (arboles.js, follaje.js)
    pasto: { cada: 0.2, lejos: 30, cuadro: 12, claro: 1.15 }, // m² por mata (0: sin pasto con altura) · m hasta donde se ve · m del cuadro en que se planta · claridad (pasto.js)
    fondo:{boca:0.45,queda:0.55,cae:1.1,largo:6.5,cielo:0.25,merca:0.8}, // locales vistos desde la vereda (interior-fondo.js): boca, cuánta luz de más le entra al borde de la calle; merca, montones de mercadería botada por metro de frente; cuánta luz queda al fondo, qué tan pronto cae, en cuántos metros, y cuánto más oscuro es el cielo
    vidrioRoto: false, // grietas finas y rectas en las ventanas rotas (vidrio-roto.js). Apagado hasta pasar la cinemática en el PC con ?vidrio
    radier: false, // veredas de hormigón gastadas (veredas-radier.js). Apagado hasta pasar la cinemática en el PC con ?radier
    calzadaQuebrada:{cada:26,lejos:4,color:0x4e5054}, // baches y grietas de la calzada (calzada-quebrada.js): metros de calle entre uno y otro, cuántas veces más ralos fuera del centro, y color de las costras
    veredasQuebradas:{cada:45,tono:1}, // hormigón corrido partido y levantado (veredas-quebradas.js): m² de vereda por quiebre, y claridad de los pedazos
    veredasRotas:{arboles:0.8,alto:0.07,cada:42,taza:1.12}, // pastelones levantados (veredas-rotas.js): parte de los árboles que los empujan con sus raíces, m que suben junto al tronco, m² de vereda por cada grupo que cedió, y medio lado de la taza del árbol, que queda despejada
    pieMuros:{paso:0.22,vacio:0.2,ancho:0.85,alto:0.12,hojas:0.75,maleza:0.4}, // tierra junta contra los muros (pie-muros.js): m entre puntos, cuánto muro queda limpio (0 a 1), m que se mete en la vereda, m de alto, y cuántas hojas y maleza
    remates:{falta:0.06}, // tapas de muro y zócalos: parte de las piezas que se perdió
    fachadas:{ ve: [75, 190] }, // m a los que se dejan de ver las cosas de los muros y las de los techos (fachadas.js)
    utileria: { ve: 46 }, // m a los que se ven los objetos escaneados de los locales (utileria.js); sin esta línea vuelven los de antes
    hojarasca: { cada: 2.6, minimo: 0.3, lejos: 14, llena: 12 }, // cada cuántos m de solera puede haber hojas · probabilidad sin árboles cerca · m del cuadro en que se buscan árboles · láminas de árbol que llenan la cuneta (hojarasca.js)
    pasillo: { cada: 3.2, faltan: 1.35, luz: 0.95, hall: 1.3 }, // m entre las cosas colgadas en los muros · más bajo: faltan más placas del cielo · fuerza de cada luz de emergencia, en pasillos y en el hall del mall (pasillo-acabado.js)
    cruce: { centro: [0.5, 5], fuegos: [[-1.1, 3.6], [3.4, -2.4]], luz: 1.15 }, // el puesto de control abandonado del cruce (cruce-control.js): dónde va · tambores con fuego · fuerza de su luz
    explanada: { filas: [[-706, -668, 42, 57], [-700, -672, 14, 27.5]], fila: [1.7, 0.8], faltan: 0.3, libre: 5.5, arena: { n: 46, zona: [-716, -590, 16, 62] }, panos: 90 }, // la misa abandonada del comienzo de la huida (huida-explanada.js): [x0, x1, z0, z1] de cada grupo de sillas · m entre filas y entre sillas · parte que falta · m libres a cada lado del camino · lenguas de arena y dónde · pañuelos
    interior: { bloque: 2, piso: 0.62, mesa: 0.5, tope: 200000, huella: [1.25, 0.35] }, // huella: m sin nada botado alrededor de donde estuvo una pieza de misión, y cuánto corrido hacia el frente · m del cuadro de piso que se mira · parte de los cuadros vacíos y de las cubiertas despejadas que reciben algo · triángulos por edificio (interior-detalle.js)
    radioMenudo: 420,        // m: fierros, marcos y piezas de menos de 30 cm; más lejos miden menos de un punto de pantalla. Lo demás de un edificio se dibuja siempre
    radioTemplo: 220,        // m: el interior del Templo se dibuja hasta aquí; por fuera se ve entero desde cualquier parte
    radioArmar: 85,          // m: a esta distancia se empieza a armar el interior de un edificio
    loteChico: [6000, 800],  // triángulos y m: lotes de edificio más chicos que esto se juntan con los del mismo material en ese cuadro
    edificioPesado: 1500,    // triángulos: el lote de un edificio que pasa de esto aparta sus piezas menudas, que de lejos no se ven
    lotePesado: [9000, 300], // triángulos y m: un lote más pesado se parte en cuadros de ese lado
    radioFinoMall: 9,        // m: adentro de un mall, los fierros y plásticos de cada sector (miden unos 24 m) se dibujan hasta aquí
    radioOtroPiso: 12,       // m: en el mall chico, los muebles del piso en que no se está
    radioInteriorVer: 70,    // m: más lejos, un interior no se dibuja y la ventana muestra uno simulado
    radioInterior: 40,       // m: los fierros y plásticos de un interior se dibujan hasta esta distancia del edificio
    calidad: "alto",         // calidad con que parte quien nunca la cambió en el panel (tecla T)
    resolucion: "nativa",    // "nativa" = un punto de imagen por cada punto del monitor (nítido en 2K); o el alto en puntos: 1080, 720, 540, 270
    resolucionMax: 2560*1440, // tope de puntos en "nativa": en un monitor 4K se dibuja como 2K y se agranda
    sombraLejos: { lado: 340, cada: 50 }, // m: hasta dónde llega la sombra de la ciudad (la fina, con personas y objetos, llega a unos 60) · cada cuántos m de camino se rehace
    reflejoDifuso: 0.3, // cuánto del cielo reflejado cuenta como luz pareja (la mayor parte ya la ponen cielo.luz y el relleno)
    // sombra de contacto (js/core/contacto.js): rincones, bases de muebles y el suelo bajo cada persona
    contacto: {
      radio: 1.4,           // m: hasta dónde oscurece un objeto a lo que tiene al lado
      fuerza: 1.15,         // 1 = la oclusión medida; más alto, rincones más hondos
      lejos: [60, 130],     // m: entre estas distancias se apaga
      cerca: [0.6, 1.2, 3.5, 0.5], // qué parte de la fuerza queda pegado a la cámara, y entre qué distancias (m) llega a la entera: que no tizne las caras · el cuarto: a menos de 1 m (la distancia de una cara), lo que está menos tapado que esto queda limpio
      cuerpos: 12, verCuerpos: 30, cuerpo: 0.9, // cuántas personas a la vez, hasta qué distancia (m) y cuánto oscurecen el piso
      radios: [0.12, 0.12, 0.19, 0.21, 0.13],     // m: pie, pie, cadera, pecho y cabeza
      lampara: 0.55, lamparaPlena: 0.12         // sombra que cada persona le hace a la lámpara más fuerte: cuánto oscurece y con qué fuerza de luz llega a eso
    },
    // aire con volumen (js/core/haces.js): el polvo y la niebla se ven donde los cruza la luz. Se multiplica por la perilla del panel (T)
    aire: {
      alcance: 80,          // m: hasta dónde se siguen los rayos del sol y la luna
      calle: 1, interior: 0.8, metro: 0.5, // cuánto polvo hay en cada lugar
      sol: 0.0022, luna: 0.0018, ventana: 2,  // sol de día, luna de noche y cuánto del sol de afuera entra por las ventanas
      linterna: 0.008, linternaNoche: 0.0025, linternaLargo: 24, // fuerza del haz (de noche, menos: que se vea lo alumbrado y no el polvo) y largo (m)
      punto: 0.014, halo: 14, tapada: 0.2   // faroles, fuegos y ampolletas: fuerza, radio del halo (m) y cuánto queda cuando un muro tapa la luz
    },
    // reflector de PM-01 (ciclo-aire.js): m, opacidad de noche y de día, cuánto se inclina (radianes) y qué tan rápido · engorda: m desde donde se ensancha para no perderse de lejos · nace: en qué parte del alto termina de aparecer (de cerca no se le ve el corte de abajo)
    foco: { ancho: 26, alto: 200, color: 0xe8dcc0, noche: 0.8, dia: 0.45, barre: 0.16, vel: 0.22, engorda: 110, nace: 0.09 },
    // luz que rebota (js/core/rebote.js). curva: qué tan rápido oscurece al alejarse de ventanas y puertas (1 real; menos, más claro) · piso: luz pareja que queda en el rincón más hondo
    // fuerza: cuánto alumbra lo rebotado · abierto: cuánto se apaga el rebote al aire libre, que ya tiene su luz · pareja: lo que queda de la luz pareja del metro
    rebote: {
      calle: { curva: 0.45, piso: 0.75, fuerza: 2, abierto: 0.85 },
      metro: { curva: 1, piso: 0.42, fuerza: 2.2, abierto: 0, pareja: 0.6 },
      claridad: 0.75,         // de día, en recintos con ventanales o lucarna: cuánta de esa claridad llega hasta el rincón más hondo
      tinte: 0.8, abre: 7,    // color del muro en la luz de cielo que rebota · bajo tierra: a cuántos m un muro deja de encerrar
      linterna: 1.15,         // lo que alumbra alrededor el muro donde pega la linterna
      sol: 0.8,               // de día, cuánto del sol que entra por la ventana queda cuando se está adentro
      ms: 1.2, msInicio: 5    // ms por cuadro para leer el lugar: jugando y al aparecer
    },
    // imágenes de criaturas que dejan la tarjeta (js/core/duerme.js) · seg: sin verse ninguna · lado: el de la copia chica que queda · desde: las de menos de ese lado no se tocan
    duerme: { seg: 90, pausa: 1.5, lado: 256, desde: 1024 },
    calidades: { // muestras: suavizado de bordes por hardware · ao: sombra de contacto · aire: aire con volumen (2 fino, 1 liviano, 0 nada) · rebote: luz que rebota
      alto:  { sombras: true,  mapaSombras: 2048, sombraLejos: 4096, muestras: 4, suavizado: true,  bloom: true,  lluvia: 700, ao: 2, aire: 2, reflejo: 1, rebote: 1 },
      medio: { sombras: true,  mapaSombras: 1024, sombraLejos: 2048, muestras: 2, suavizado: true,  bloom: true,  lluvia: 520, ao: 1, aire: 1, reflejo: 1, rebote: 1 },
      bajo:  { sombras: false, mapaSombras: 512,  sombraLejos: 1024, muestras: 0, suavizado: false, bloom: false, lluvia: 260, ao: 0, aire: 0, reflejo: 0, rebote: 0 }
    }
  },

  /* ---- Cámara de Bombeo 3: pozo hundido en la plaza de La Colonia (reglas en js/juego/estanque.js).
     El agua que queda está en la piscina A; la B está seca porque El Ahogado le tapa el desagüe. Metros y segundos ---- */
  estanque: {
    hoyo: { x0: -100, x1: -56, z0: 163, z1: 187 }, fondo: -9, pasillo: -4,
    // dónde va en el Maipú real (nivel.js lo pone): la explanada despejada de La Colonia. Para moverlo basta cambiar esto: necesita 44 × 24 m libres y 4 m al norte para la salida.
    // jefe: por dónde anda El Ahogado mientras dura esa misión (después, jefe-ahogado.js). tapas: alcantarillas, en lugares abiertos alrededor del pozo
    real: { hoyo: { x0: 36, x1: 80, z0: 190, z1: 214 },
      jefe: { centro: { x: 58, z: 202 }, despierta: 105, suelta: 150, zona: { x0: -20, x1: 118, z0: 140, z1: 252 }, tapas: [[24, 202], [94, 203], [28, 179], [66, 177], [92, 181], [28, 224], [58, 225], [90, 223]] } },
    balsa: [-8.6, -6.2, -3.85], // alto de la balsa con la piscina vacía, a medias y llena; el agua va 0,25 m más abajo
    nivelFinal: 1,              // cómo quedan al terminar: a medias las dos (antes, toda en la A)
    velAgua: 0.55,              // m/s con que se reparte
    ruido: 42,                  // m: hasta dónde se oye partir la bomba
    rodete: [40.3, 17.6], rodetePeso: 14, // u, v: en el fondo de la B, a tres pasos de él · kg
    tira: 2.4,                  // s entre tirar la palanca y que la presión lo arranque
    traga: { hondo: 1.3, seg: 2.5 }, // la criatura con más de hondo m de agua encima: a los seg s se la lleva
    // El Ahogado duerme atascado de espaldas en la boca del desagüe, por donde se va el agua: es el tapón. u, v: dónde (v 23,5 es el muro) · alto: m del fondo al centro de la boca · suelta: s que tarda en salir disparado
    desague: { u: 38, v: 21.9, alto: 1.4, suelta: 1.5 },
    // dormido, oye: correr abajo, en la B (a menos de r m, más rápido que corre m/s), lo despierta en seg s; un tiro o un golpe, altiro · calma: s en olvidarlo
    oye: { r: 22, corre: 3.4, seg: 1.3, calma: 4 },
    // Nadie queda bajo el agua: hasta hondo (m) se camina; más allá se flota con la cabeza afuera y la corriente (vel, m/s) lo lleva a la escalera más cercana
    // lento: cuánto frena por segundo el agua en las piernas · dano: por cada golpe, y cada cuántos s · sube: m/s por los peldaños · hoyo: a cuántos m del desagüe abierto lo estrella contra el muro, con cuánto daño
    corriente: { hondo: 1.15, vel: 3.2, lento: 1.6, dano: 7, primero: 0.5, cada: 3.5, sube: 3.3, hoyo: { r: 1.9, desde: 35.6, dano: 14, bota: 9 } },
    // la pelea, en la cámara. El agua es una sola: la bomba la sube (sube, m/s) hasta alta mientras él tapa, y con el desagüe abierto se va: drena m/s arriba y rapido bajo honda. seca: el fondo
    // valvula: cuántas veces más rápido baja si alguien sostiene el volante de la sala · rinde: con esta parte de la vida ya no se aguanta agarrado · abandona: s sin nadie
    camara: { alta: -3.4, honda: -6.1, seca: -8.75, sube: 0.62, drena: 0.17, rapido: 0.5, valvula: 2.2, rinde: 0.4, abandona: 20 },
    // después: la tapa de él, colgada de la grúa, contra el desagüe. va: m/s con que baja el agua, hasta piso · calma: cuántas veces más rápido va la grúa si un compañero sostiene el volante
    // engancha: s · baja: s · azota: en qué parte de la bajada la corriente se la quita, cuánto se pierde y daño a los que estén abajo a r m · asienta: s que hay que sostenerla hasta que la presión la pega · frase: en qué parte habla Rubén
    tapon: { empieza: -3.6, va: 0.06, piso: -5.6, calma: 1.6, engancha: 1.8, baja: 6, azota: { en: 0.55, pierde: 0.25, dano: 9, r: 4 }, asienta: 6.5, frase: 0.3 },
    // grua: u, v, y del gancho en reposo · tapa: dónde cae la tapa, en la sala del medio · alza, sobre: alto al que viaja y el punto donde queda frente al desagüe · m/s de cada eje
    grua: { u: 23.5, v: 9, y: -1, tapa: [23.5, 16.4], alza: -0.7, sobre: [38, 22.95], vel: [3.4, 2.2, 1.3] },
    // qué pasa después. grieta (así se llama en las partidas guardadas): el desagüe quedó cerrado, PM-01 tiene agua todos los días (limpia: s de aire con que Catalina devuelve un cartucho) y él anda herido por las alcantarillas: vuelve a salir cada tantos s y desde tantos m más lejos
    // cierra: solo en partidas viejas. Él no vuelve y Los Topos piden más por la zapata (topos: por cuánto)
    destino: { grieta: { vuelve: 110, mas: 35, limpia: 240 }, cierra: { topos: 2, da: { goma: 4, valvula: 2 } } },
    premio: { armas: ["bombeo", "cerrojo", "ballesta"], da: { cartucho: 3, medkit: 2 }, tabla: "lab", tiradas: 6 },
    xp: 700
  },
  /* ---- Plaza Mayor real (maipu-plaza-metro.js): el rectángulo donde va la explanada hundida ---- */
  plazaMetro: { hoyo: { x0: 34, x1: 150, z0: -140, z1: -27 } },
  /* ---- City Point real (maipu-citypoint.js): el rectángulo del supermercado subterráneo y su bajada ---- */
  piscinaReal: { hoyo: { x0: 165, x1: 191, z0: -294, z1: -244 } }, // vaso de la piscina municipal (Maipú real); bordes impares en x y pares en z, como la grilla de maipu-lejos.js
  cityPoint: { hoyo: { x0: -78, x1: -15.1, z0: -126.8, z1: -95.4 } },
  /* ---- Desniveles del Maipú real (maipu-relieve.js): rectángulos que bajan con todo lo que tienen encima; calle: si se ve asfalto ahí ---- */
  relieve: {
    piscina: { x0: 114, x1: 208, z0: -230, z1: -164, calle: true }, // el parque al sur de la Piscina, 3 m más abajo
    templo: { x0: -1250, x1: -548, z0: -812, z1: 678, calle: true }, // del acceso del Templo hacia el poniente el terreno cae 4 m
    mercado: { x0: 300, x1: 400, z0: -308, z1: -270, calle: true } // no baja: aquí se abren las rampas y la escalera del subterráneo
  },
  mercadoSub: { zona: { x0: 303, x1: 397, z0: -307, z1: -219 }, piso: -4.25 } // subterráneo del Mercado (maipu-mercado-sub.js)
};
