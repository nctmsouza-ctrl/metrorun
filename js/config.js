/* Cyber-Vet · js/config.js — PERILLAS del juego, editables a mano.
   Cambia un número, guarda y recarga la página. No hace falta tocar nada más.
   Va primero en index.html: los demás scripts leen de CONFIG al cargar.
   Ojo: los ajustes de movimiento que el jugador cambió en el panel (tecla T) quedan guardados
   en el navegador y pisan estos valores; el botón "restablecer" del panel vuelve a los de aquí. */
"use strict";
const CONFIG = {
  /* ---- Movimiento del jugador (los mismos que el panel de ajustes, tecla T) ---- */
  movimiento: {
    runSpeed: 6.5,     // velocidad al trotar (m/s)
    sprintSpeed: 10.5, // velocidad con Shift (m/s)
    staDrain: 16,      // stamina que gasta el sprint por segundo
    staRegen: 22,      // stamina que se recupera por segundo
    accel: 26,         // aceleración en el suelo
    friction: 34,      // frenado en el suelo
    turnSlow: 11,      // giro a baja velocidad
    turnFast: 2.6,     // giro a máxima velocidad
    turnLoss: 0.45,    // velocidad que se pierde al girar (0 a 1)
    sprint: 0.3,       // bono de sprint por impulso
    skidMin: 7.5,      // velocidad mínima para derrapar
    skidDecel: 30,     // fuerza del derrape
    airAccel: 28,      // control en el aire
    gravity: 32,       // gravedad
    jumpVel: 11.5,     // fuerza del salto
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

  /* ---- Jugador y progreso ---- */
  jugador: {
    maxJugadores: 6,               // personas por partida como máximo (lista players[] en js/juego/estado.js)
    inicio: { x: 24, y: 0.01, z: 12 }, // donde apareces (y reapareces) en Plaza de Maipú
    nivelMax: 60,
    xpBase: 30, xpPorNivel: 15,    // XP para subir de nivel = xpBase + xpPorNivel × nivel
    vidaBase: 100, vidaPorNivel: 8,
    energiaBase: 100, energiaPorNivel: 3,
    danoPorNivel: 0.07             // +7 % de daño por cada nivel
  },

  /* ---- Simulación (lo que en red decidirá el servidor) ---- */
  simulacion: {
    semilla: 0   // azar de enemigos, daño y botín: 0 = partida distinta cada vez; otro número = siempre la misma secuencia
  },

  /* ---- Aire y contaminación de la superficie (Fase C.2; reglas en js/juego/aire.js) ----
     El gasto por zona (filterDrain) está en js/mundo/maipu-datos.js */
  aire: {
    cartuchos: { basico: 240, reforzado: 330, militar: 420 }, // segundos a gasto 1,0 (solo se saquean)
    teclaCartucho: "KeyF",    // tecla que se mantiene para cambiar el cartucho y para el segundo aliento (código: "KeyF", "KeyG", "Digit5"…)
    tiempoCambio: 2.5,        // s quieto, manteniendo esa tecla, para cambiar el propio cartucho
    radioLimpio: 150,         // m alrededor de la escotilla sin gasto por distancia
    distanciaPor100m: 0.08,   // +8 % de gasto por cada 100 m fuera del radio limpio
    distanciaTope: 1.4,
    esfuerzo: { quieto: 0.8, trote: 1.0, sprint: 1.25, dash: 1, dobleSalto: 0.5 }, // dash y doble salto: s fijos
    altura: { techoDesde: 8, techo: 0.85, calle: -0.3, bajoCalle: 1.3 }, // metros y multiplicadores
    interior: 0.6,
    templo: 0.4,              // refugio dañado: reduce, no elimina
    ahogo: { duracion: 10, radioTos: 12, cadaTos: 2, estamina: 0.5 }, // filtro en 0 antes del desmayo
    velocidadRetorno: 6.5,    // m/s con que se calcula el costo de volver (trote)
    factorRuta: 1.3,          // las calles no son línea recta
    margenRetorno: 1.2,       // margen del costo de volver
    promedio: 20,             // s: qué tan lento cambia el gasto medio con que se calcula la vuelta
    ambar: 1.5,               // barra ámbar si aire < costo de volver × 1,5
    avisos: [0.5, 0.25, 0.1], // la radio avisa en estas fracciones del aire con que saliste
    radioVoz: true,           // la radio habla con la voz del navegador (false = solo texto)
    // aún sin usar:
    tiempoCambioMedico: 1,    // s para que el médico cambie el de otro
    tormenta: { exterior: 2.5, interior: 0.8, aviso: 60 },
    interferencia: 300        // m sin baliza ni repetidora: el minimapa falla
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
    caidoCombate: 40,         // s caído con vida 0 antes de morir
    vidaAlRevivir: 0.3,
    aireCompartido: 60,       // s de aire que recibe quien se levanta sin cartucho
    reaparecer: 30,           // s tras morir
    bolsaVisible: 80,         // m
    segundoAliento: 8,        // s manteniendo R, una vez por salida (jugando solo)
    // aún sin usar:
    desmayoClinica3: 75, arrastre: 1.5, revivir: 4, revivirMedico: 2, revivirClinica2: 3,
    perroTraeBolsa: { alcance: 150, fraccion: 0.5 }
  },

  /* ---- Base PM-01: regreso y alijo (Fase C.3; js/juego/ciclo-base.js) ---- */
  base: {
    xpPorKilo: 4,             // XP por kilo descargado en el alijo
    bonoRegreso: { aireMinimo: 0.2, xp: 0.15 }, // volver con 20 % de aire o más: +15 % de la XP de la salida
    alijo: [60, 120, 240],    // kg por nivel del almacén (por ahora siempre nivel 1)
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
    verEnemigos: 100,  // m: a cada jugador solo le llegan los enemigos a esta distancia
    maxEnemigos: 140,  // y como máximo estos, los más cercanos
    alcanceGolpe: 135, // m: más lejos que esto el servidor no acepta un disparo
    golpesPorSegundo: 90, // impactos que acepta por jugador (una escopeta suma sus perdigones en uno)
    xpCompartida: 70,  // m: todos los que estén a esta distancia de un enemigo que muere reciben XP
    silencio: 1,       // s sin noticias de un jugador antes de soltarle las teclas en el servidor
    separacion: 1.4,   // m entre jugadores al aparecer
    maxPartidas: 8     // partidas a la vez en un mismo servidor
  },

  /* ---- Habilidades (teclas 2 a 4; la 1 y el clic disparan el arma, ver "armas") ---- */
  habilidades: {
    pulso:   { nivel: 2, energia: 25, recarga: 2.5,  dano: 30, radio: 6.8 },
    perro:   { nivel: 3, energia: 30, recarga: 5,    alcance: 28 },
    vinculo: { nivel: 8, energia: 20, recarga: 4 }  // solo profesión veterinario
  },

  /* ---- Armas (js/juego/armas.js) ----
     ranura: principal · secundaria · cuerpo | mun: munición que gasta (ver "municion") | cap: balas por carga; mas1: cabe una más en la recámara
     dano: por bala o perdigón | cad: s entre disparos | auto: dispara mientras se mantiene apretado
     modo de recarga: cargador (todo de una vez) · uno (de a uno; se corta disparando) · solo (una sola bala, se recarga al tiro)
     disp: abanico desde la cadera (radianes) | apunta: abanico con clic derecho
     mov: cuánto empeora al moverse (0 nada · 0.1 mucho; los que piden estar quieto) | retro: patada de la cámara
     vel: proyectil que vuela, en m/s (sin vel: bala instantánea) | caida: gravedad del proyectil | alcance: m
     ruido: m hasta donde la oyen los enemigos | peso: kg | voc: vocaciones afines, parten con ella */
  armas: {
    tubo:      { nombre: "Tubo de fierro", corto: "TUBO", ranura: "cuerpo", dano: 20, cad: 0.55, alcance: 1.9, golpe: 0.17, empuje: 7, aturde: 0.35, ruido: 8, peso: 1.5 },
    pistol:    { nombre: "Pistola 9 mm", corto: "PISTOLA", ranura: "secundaria", mun: "b9", cap: 15, mas1: true, modo: "cargador", recarga: 1.25, dano: 16, cad: 0.15, disp: 0.018, apunta: 0.004, mov: 0.008, retro: 0.012, alcance: 45, empuje: 4, ruido: 60, peso: 0.8 },
    subfusil:  { nombre: "Subfusil 9 mm", corto: "SUBFUSIL", ranura: "principal", mun: "b9", cap: 30, modo: "cargador", recarga: 1.7, dano: 10, cad: 0.08, auto: true, disp: 0.032, apunta: 0.012, mov: 0.01, retro: 0.007, alcance: 42, empuje: 2.5, ruido: 60, peso: 2.9, voc: ["atleta"] },
    arco:      { nombre: "Arco compuesto", corto: "ARCO", ranura: "principal", mun: "flechas", cap: 1, modo: "solo", recarga: 0.55, tensar: 0.6, dano: 58, cad: 0.2, disp: 0.02, apunta: 0.002, mov: 0.07, retro: 0.004, vel: 58, caida: 9, alcance: 80, empuje: 6, ruido: 4, peso: 1.9, recupera: 0.7, voc: ["atleta"] },
    bombeo:    { nombre: "Escopeta de bombeo cal. 12", corto: "BOMBEO", ranura: "principal", mun: "c12", cap: 5, mas1: true, modo: "uno", recarga: 0.55, perdigones: 8, dano: 9, cad: 0.85, disp: 0.06, apunta: 0.045, mov: 0.006, retro: 0.05, alcance: 24, empuje: 9, aturde: 0.4, ruido: 90, peso: 3.4, voc: ["ingeniero"] },
    clavadora: { nombre: "Clavadora a gas", corto: "CLAVADORA", ranura: "principal", mun: "clavos", cap: 40, modo: "cargador", recarga: 2, dano: 13, cad: 0.16, auto: true, disp: 0.022, apunta: 0.01, mov: 0.008, retro: 0.008, vel: 52, caida: 4, alcance: 32, empuje: 2, aturde: 0.3, ruido: 20, peso: 3.4, voc: ["ingeniero"] },
    fusil:     { nombre: "Fusil de asalto 5,56 mm", corto: "FUSIL", ranura: "principal", mun: "b556", cap: 30, mas1: true, modo: "cargador", recarga: 2.1, dano: 18, cad: 0.1, auto: true, disp: 0.026, apunta: 0.005, mov: 0.05, retro: 0.014, alcance: 75, empuje: 4, ruido: 120, peso: 3.6, voc: ["medica"] },
    dardosCorta: { nombre: "Pistola de dardos de CO2", corto: "DARDOS", ranura: "secundaria", mun: "dardos", cap: 1, modo: "solo", recarga: 1.1, dano: 14, cad: 0.2, disp: 0.014, apunta: 0.003, mov: 0.008, retro: 0.005, vel: 46, caida: 5, alcance: 30, empuje: 0, duerme: 2.5, cura: 25, ruido: 4, peso: 0.9, voc: ["medica"] },
    cerrojo:   { nombre: "Rifle de cerrojo .308 con mira", corto: "CERROJO", ranura: "principal", mun: "b308", cap: 5, modo: "uno", recarga: 0.6, dano: 95, cad: 1.25, disp: 0.05, apunta: 0.0008, mov: 0.1, retro: 0.06, alcance: 120, empuje: 10, aturde: 0.5, mira: 20, ruido: 130, peso: 4.5, voc: ["veterinario"] },
    dardosLarga: { nombre: "Rifle de dardos de CO2", corto: "RIFLE DARDOS", ranura: "principal", mun: "dardos", cap: 1, modo: "solo", recarga: 1.5, dano: 18, cad: 0.2, disp: 0.02, apunta: 0.002, mov: 0.02, retro: 0.008, vel: 60, caida: 4, alcance: 55, empuje: 0, duerme: 3, ruido: 4, peso: 3, voc: ["veterinario"] },
    recortada: { nombre: "Escopeta recortada de dos caños", corto: "RECORTADA", ranura: "principal", mun: "c12", cap: 2, modo: "cargador", recarga: 1.6, quieto: true, perdigones: 9, dano: 9, cad: 0.22, disp: 0.1, apunta: 0.075, mov: 0.004, retro: 0.065, alcance: 17, empuje: 11, aturde: 0.45, ruido: 90, peso: 2.4, voc: ["grafitera", "cantante"] },
    marcadora: { nombre: "Marcadora de aire comprimido", corto: "MARCADORA", ranura: "principal", mun: "pintura", cap: 200, modo: "cargador", recarga: 2.4, dano: 5, cad: 0.1, auto: true, disp: 0.03, apunta: 0.014, mov: 0.008, retro: 0.003, vel: 44, caida: 8, alcance: 32, empuje: 1, marca: 8, ruido: 15, peso: 1.5, voc: ["grafitera", "cantante"] }
  },
  // inicio: con cuánta partes si tienes un arma que la usa · suelta: cuánta deja un enemigo · limite: cuánta cabe · peso: kg por unidad
  municion: {
    b9:      { nombre: "Balas 9 mm", inicio: 90, suelta: 12, limite: 180, peso: 0.012 },
    c12:     { nombre: "Cartuchos cal. 12", inicio: 24, suelta: 4, limite: 48, peso: 0.045 },
    b556:    { nombre: "Balas 5,56 mm", inicio: 90, suelta: 10, limite: 150, peso: 0.012 },
    b308:    { nombre: "Balas .308", inicio: 20, suelta: 3, limite: 40, peso: 0.025 },
    flechas: { nombre: "Flechas", inicio: 16, suelta: 2, limite: 24, peso: 0.03 },
    clavos:  { nombre: "Clavos", inicio: 120, suelta: 16, limite: 240, peso: 0.006 },
    dardos:  { nombre: "Dardos y CO2", inicio: 14, suelta: 2, limite: 24, peso: 0.03 },
    pintura: { nombre: "Bolas de pintura", inicio: 200, suelta: 30, limite: 400, peso: 0.003 }
  },
  combate: {
    cabeza: 2,          // multiplicador de daño en la cabeza
    pinturaDano: 1.1,   // daño que recibe un enemigo marcado con pintura
    sueltaProb: 0.45,   // probabilidad de que un enemigo deje munición (los jefes, siempre)
    ayudaPunteria: 0.1, // radianes: disparando sin apuntar, cuánto ayuda a acertar al enemigo más cercano a la mira
    derribo: 1.3        // s en el suelo si lo golpeas con el tubo justo después de un sprint
  },

  /* ---- Oleadas de zombis en Plaza de Maipú (campaña, estación 1) ---- */
  oleadas: {
    primeraEspera: 8,  // segundos desde que equipas un arma hasta la primera oleada
    pausa: 20,         // segundos de descanso entre oleadas
    multiplicador: 5,  // como el de los campamentos, para las oleadas (hoy ninguna misión las usa: js/campaign.js no está cargado)
    maxVivos: 80,      // zombis vivos a la vez como máximo (el resto espera su turno)
    distancia: [26, 44], // metros desde el jugador donde aparecen (siempre en calles)
    minijefeVida: 520, // "El Capataz", bruto gigante que golpea el suelo
    jefeVida: 1600,    // "La Amalgama"
    abominacionVida: 900, // vida base de las abominaciones (cada una la multiplica: El Cosido ×1,5, El Tejedor ×0,9…)
    prueba: false,     // PRUEBA: poner en true para probar todos los tipos + jefes juntos en la oleada 1
    // grupos: en las oleadas, cada walker/runner/heavy sale como uno de estos al azar (mismo andar, distinto aspecto y vida)
    variantes: {
      walker: ["walker", "guardia", "feriante", "abuela", "metrero", "quemado", "cloaquero", "enfermera", "reptante"],
      runner: ["runner", "escolar", "delivery", "punk"],
      heavy: ["heavy", "antimotin", "bombero", "cyborg"]
    },
    // tipos: walker caminante · runner corredor · heavy bruto · spitter escupidor · bloater hinchado · screamer gritón
    //        guardia · escolar · feriante · abuela · metrero (trabajador del metro) · delivery (repartidor) · punk
    //        antimotin · bombero · quemado · cloaquero (de la alcantarilla) · reptante (se arrastra) · cyborg · enfermera
    // abominaciones (jefes, en "abominaciones: [...]"): coro (El Coro, llama a la horda) · madre (La Madre, ácido y revienta)
    //        tejedor (El Tejedor, araña que salta) · cosido (El Cosido, golpes al suelo seguidos) · boca (La Boca, escupe ácido)
    //        cableado (El Cableado, descarga en círculo azul más grande) · colmena (La Colmena, suelta crías) · desollado (El Desollado, salta)
    lista: [
      { nombre: "Los primeros",  tipos: { walker: 6 } },
      { nombre: "Vienen corriendo", tipos: { walker: 8, runner: 3 }, abominaciones: ["desollado"] },
      { nombre: "El Capataz",    tipos: { walker: 6, runner: 2, spitter: 2 }, minijefe: true, abominaciones: ["madre", "tejedor"] },
      {
        nombre: "La podredumbre", tipos: { walker: 8, runner: 3, heavy: 2, spitter: 2, bloater: 2,
        screamer: 1 }, abominaciones: ["cosido", "colmena", "boca"]
      },
      { nombre: "La Amalgama",   tipos: { walker: 6, runner: 2, bloater: 2 }, jefe: true, abominaciones: ["coro", "cableado"] }
    ]
  },

  /* ---- Campamentos MMORPG de zombis y abominaciones en Maipú ---- */
  campamentos: {
    multiplicador: 5,     // CUÁNTOS ZOMBIS SALEN: 1 = como antes, 5 = cinco veces más (los jefes siguen siendo uno por campamento)
    radioActivar: 118,    // m: distancia para despertar un campamento
    radioDormir: 175,     // m: distancia para desactivar y liberar enemigos lejanos
    maxActivos: 44,       // límite legado por campamentos; el Director usa su propio presupuesto
    respawnNormal: 34,    // s: tiempo de reaparición de zombis comunes
    respawnJefe: 95,      // s: tiempo de reaparición de jefes y abominaciones
    vidaBaseZombi: 32,    // vida base nivel 1 (escala por nivel y tipo en zInfo)
    vidaEscalaNivel: 0.22,// +22 % de vida por nivel del campamento
    danoBaseZombi: 5,     // daño cuerpo a cuerpo base nivel 1
    danoEscalaNivel: 0.95,// daño adicional por nivel
    vidaJefeMult: 5.4,    // multiplicador de vida para abominaciones de campamento
    vidaAmalgamaMult: 8.5,// multiplicador de vida para el jefe principal del Templo
    aggroBase: 22,        // m: radio de detección de zombis comunes
    aggroJefe: 30,        // m: radio de detección de jefes y abominaciones
    cambioObjetivo: 0.7,  // coop: un enemigo cambia de jugador solo si otro está a menos del 70 % de la distancia del actual
    leashExtra: 32,       // m extra fuera del campamento antes de regresar
    ataqueJefeCd: 4.4,    // s base entre ataques especiales de abominaciones
    xpBaseZombi: 18,      // XP base al matar un zombi
    xpMultJefe: 4.5,       // multiplicador de XP al derrotar un jefe/abominación
    director: {
      maxActivos: 360,      // tope de enemigos vivos a la vez (72 × 5); si no alcanza para todos, se llena primero el foco más cercano
      radioActivar: 145,    // m: despierta focos cercanos para evitar calles vacías
      radioDormir: 220,     // m: libera focos lejanos
      multiplicadorCampamento: 1.34,
      maxExtraCampamento: 8,
      densidadPorPeligro: [0.55, 0.72, 0.9, 1.08, 1.28, 1.5],
      respawnPorPeligro: [1.15, 1.05, 0.96, 0.86, 0.76, 0.66],
      intervaloDirector: 0.8,
      visionNormal: 24,
      visionScreamer: 34,
      visionBoss: 42,
      fovNormal: 1.75,
      fovBoss: 2.4,
      alertaGrupo: 4.5,
      esperaPatrulla: 2.2,
      distanciaFlanqueo: 3.2,
      anticipacionBloqueo: 0.8,
      screamerMin: 13,
      screamerMax: 20,
      spitterMin: 8.5,
      spitterMax: 14
    }
  },

  /* ---- Mundo y gráficos ---- */
  mundo: {
    // piloto Blender: los 6 montones de la plaza usan el modelo .glb (false = escombros procedurales; también index.html?procedural)
    modelosPiloto: true,
    colorNiebla: 0x0b1622,
    densidadNiebla: 0.0075,  // más alto = niebla más espesa y se ve menos lejos
    campoVision: 62,         // grados
    campoVisionInterior: 70, // grados en tercera persona dentro de edificios
    camDistInterior: 3.1,    // distancia de cámara en interiores (m)
    distanciaMaxCamara: 900, // m
    gotasLluvia: 700,
    letreroNivel: 9,         // m: hasta dónde se lee el "Nv" sobre un enemigo común (más lejos, una horda es un borrón de letras)
    radioDetallePC: 380,     // m: más allá, los edificios detallados se ocultan
    calidad: "medio",
    calidades: {
      alto:  { sombras: true,  mapaSombras: 2048, suavizado: true,  bloom: true,  radioDetalle: 440, lluvia: 700 },
      medio: { sombras: true,  mapaSombras: 1024, suavizado: true,  bloom: true,  radioDetalle: 380, lluvia: 520 },
      bajo:  { sombras: false, mapaSombras: 512,  suavizado: false, bloom: false, radioDetalle: 240, lluvia: 260 }
    }
  }
};
