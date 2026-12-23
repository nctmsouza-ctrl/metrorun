/* Metrorunners · js/config-primera.js — perillas de la primera persona con cuerpo: lo que se ve de ti al mirar abajo y los gestos de curarte y recargar.
   Solo dibujo: no cambia tiempos de recarga, vida ni red. Basta recargar la página. Va después de config.js. */
"use strict";
CONFIG.primera = {
  cuerpo: {
    corte: 1.23,          // m: desde aquí hacia arriba el cuerpo no se ve (el cuello quedaría pegado al ojo)
    alto: [0.2, 0.12, 0.02], bajo: [-0.1, -0.2, -0.3], // alturas del pecho y del vientre (m desde el pecho) que se cuidan de no quedar delante del ojo
    margen: 0.1,          // m que el pecho queda detrás del ojo
    vientre: 0,           // m que la guata puede pasar del ojo: con más, tapa las piernas
    cuello: 0.04,         // m que la cabeza se adelanta al mirar hacia los pies
    tope: 0.6, arquea: 0.3, // m: lo más que se echan atrás el cuerpo y, además, el pecho
    pies: 0.12,           // m que los pies van adelantados al estar quieto: sin esto solo se ve la punta
    // quieto y girando la vista: con cuánto giro (rad) o distancia (m) el pie da un paso, cuánto dura (s) y cuánto se levanta (m)
    paso: { giro: 0.75, lejos: 0.17, acomoda: 0.4, dura: 0.2, alza: 0.055, maxGiro: 0.95, max: 0.32 }
  }
};
