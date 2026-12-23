/* Metrorunners · js/config-ambiente.js — perillas de la vida del ambiente: viento, ceniza, papeles, cables y charcos.
   Solo dibujo: no cambia reglas ni red. Basta recargar la página. Va después de config.js. */
"use strict";
CONFIG.ambiente = {
  viento: { dir: [0.9, 0.44], brisa: 0.5, rafaga: 5.5, tormenta: 0.4 }, // hacia dónde sopla · m/s en calma y en plena ráfaga · cuánto más fuerte en la tormenta del Templo
  cables: 1,              // cuánto se mecen (0: quietos)
  ceniza: {
    copos: 2600,          // en la caja que rodea a la cámara, en calidad alta
    caja: [34, 15, 34],   // m
    base: 0.6, fuego: 60, // parte de los copos que siempre cae · m: más cerca que esto de un incendio, caen todos
    cae: 0.45,            // m/s
    radio: [0.004, 0.016] // m
  },
  papeles: {
    hojas: 20, diarios: 14, bolsas: 6, // cuántos hay dando vueltas alrededor de la cámara
    lejos: 40,            // m: más lejos vuelven a aparecer en otra parte
    alto: 6,              // m: lo más que suben del suelo
    pasa: 0.9             // m: a esta distancia los levanta alguien que pasa corriendo
  },
  charcos: {
    ve: 45,               // m: hasta dónde salpican los demás
    gotas: 1, sonido: 1,  // cuántas gotas y qué tan fuerte suena
    ondas: 1, lluvia: 1   // fuerza de las ondas de cada pisada y de la lluvia sobre el agua
  }
};
