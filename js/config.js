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

  /* ---- Partida en red (el servidor es npm start; ver sim/partidas.js y js/core/red-comun.js) ---- */
  red: {
    envios: 30,        // veces por segundo que el servidor manda el estado (la física va siempre a 60)
    retrasoMax: 0.35,  // s: hasta cuánto puede crecer ese atraso si la conexión por internet es irregular
    retraso: 0.1,      // s: a los demás se los ve con este atraso para que se muevan suave aunque lleguen mensajes tarde
    silencio: 1,       // s sin noticias de un jugador antes de soltarle las teclas en el servidor
    separacion: 1.4,   // m entre jugadores al aparecer
    maxPartidas: 8     // partidas a la vez en un mismo servidor
  },

  /* ---- Habilidades (teclas 1 a 4) ---- */
  habilidades: {
    dardo:   { nivel: 1, energia: 0,  recarga: 0.26, dano: 12 },
    pulso:   { nivel: 2, energia: 25, recarga: 2.5,  dano: 30, radio: 6.8 },
    perro:   { nivel: 3, energia: 30, recarga: 5,    alcance: 28 },
    vinculo: { nivel: 8, energia: 20, recarga: 4 }  // solo profesión veterinario
  },

  /* ---- Oleadas de zombis en Plaza de Maipú (campaña, estación 1) ---- */
  oleadas: {
    primeraEspera: 8,  // segundos desde que equipas un arma hasta la primera oleada
    pausa: 20,         // segundos de descanso entre oleadas
    maxVivos: 16,      // zombis vivos a la vez como máximo (el resto espera su turno)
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
      maxActivos: 72,       // presupuesto global de enemigos con IA activa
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
    radioDetallePC: 380,     // m: más allá, los edificios detallados se ocultan
    calidad: "medio",
    calidades: {
      alto:  { sombras: true,  mapaSombras: 2048, suavizado: true,  bloom: true,  radioDetalle: 440, lluvia: 700 },
      medio: { sombras: true,  mapaSombras: 1024, suavizado: true,  bloom: true,  radioDetalle: 380, lluvia: 520 },
      bajo:  { sombras: false, mapaSombras: 512,  suavizado: false, bloom: false, radioDetalle: 240, lluvia: 260 }
    }
  }
};
