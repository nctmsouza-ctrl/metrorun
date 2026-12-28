/* Metrorunners · js/config-primera.js — perillas de la primera persona con cuerpo: lo que se ve de ti al mirar abajo y los gestos de curarte y recargar.
   Solo dibujo: no cambia tiempos de recarga, vida ni red. Basta recargar la página. Va después de config.js. */
"use strict";
CONFIG.primera = {
  refugio: { pasa: 5, arma: [-0.01, -0.1, 0.03, -0.42, 0.24], cierre: 0.17 }, // donde no se pelea, el arma baja: qué tan rápido · m [x, y, z] y rad [cañón al suelo, hacia adentro] · m más abajo mientras se muestra lo ganado al volver, y frente al regalo del baúl
  reanima: { ojo: [0.36, 0.88], sobre: 0.06, codo: -0.6, hombro: [0.17, -0.2, 0], hunde: 1.15, cruza: 0.45, cuello: 0.16, vuelve: 9, baja: 0.75 }, // levantando a otro (hunde: cuánto más hondo se ve el empuje · cruza: cuánto se cruzan las dos manos · cuello: cuánto baja la que le busca el pulso, por m que se corre): el ojo a cuánto de su pecho y a qué altura del suelo (m) · sobre: la muñeca sobre su pecho (m) · vuelve, baja: qué tan rápido mira hacia el pecho, y cuánto agacha la vista (rad) · hombro respecto del ojo
  abatido: { lejos: 0.44, dispar: 0.07, brazada: 0.13, ancho: 0.2, alza: 0.06, palma: 0.05, codo: 0.15, dedos: -0.25, hombro: [0.18, -0.12, 0.02] }, // en el suelo: a cuánto se apoyan las manos por delante del ojo, cuánto va más lejos la derecha si está quieto, cuánto avanza cada brazada, al lado, cuánto se levanta, y la muñeca sobre el suelo (m) · codo: cuánto baja (negativo) · dedos: hacia adentro (positivo) o afuera · hombro respecto del ojo
  cuerpo: {
    corte: 1.23,          // m: desde aquí hacia arriba el cuerpo no se ve (el cuello quedaría pegado al ojo)
    alto: [0.2, 0.12, 0.02], bajo: [-0.1, -0.2, -0.3], // alturas del pecho y del vientre (m desde el pecho) que se cuidan de no quedar delante del ojo
    margen: 0.1,          // m que el pecho queda detrás del ojo
    vientre: 0,           // m que la guata puede pasar del ojo: con más, tapa las piernas
    cuello: 0.1,          // m que la cabeza se adelanta al mirar hacia los pies
    alzaArma: 0.08,        // m que sube el arma de la vista al mirar hacia los pies
    ladeaArma: 0.35,       // rad que levanta el cañón al mirar casi recto al suelo (si no, el codo y la muñeca no dan)
    tope: 0.6, arquea: 0.3, // m: lo más que se echan atrás el cuerpo y, además, el pecho
    pies: 0.12,           // m que los pies van adelantados al estar quieto: sin esto solo se ve la punta
    // quieto y girando la vista: con cuánto giro (rad) o distancia (m) el pie da un paso, cuánto dura (s) y cuánto se levanta (m)
    paso: { giro: 0.75, lejos: 0.17, acomoda: 0.4, dura: 0.2, alza: 0.055, maxGiro: 0.95, max: 0.32 }
  },
  gestos: {
    espera: 3,            // s que el gesto espera a que las manos se desocupen; si no, no se hace
    donde: 0.6,           // en qué parte del antebrazo (0 codo, 1 muñeca)
    ancho: 0.095, dura: 25, // venda puesta: ancho (m) y cuánto se queda (s)
    tira: 0.042, capas: 3, // ancho de la tira (m) y vueltas que se ven
    // s: saca del cinto, llega al brazo, lo suelta y termina
    inyector: { saca: 0.22, llega: 0.62, suelta: 1.12, fin: 1.6 },
    venda: { saca: 0.22, llega: 0.6, suelta: 1.75, fin: 2.2, vueltas: 2 },
    // en el marco del pecho (m; x derecha, y arriba, z atrás). lado: por dónde llega la mano al antebrazo · dedos: hacia dónde apuntan · arma: cuánto se aparta la de la vista
    fp: { cinto: [-0.2, -0.2, -0.12], cintoDedos: [0.25, -0.95, -0.15], lado: [-0.45, 0.85, 0.2], dedos: [0.9, -0.1, -0.4], ancho: 1, sigue: 0.4, arma: { p: [0.02, 0.05, -0.12], r: [0.15, 0.6, -1.15] } },
    // va: por dónde da la vuelta la mano, por delante del brazo (centro y vaivén): si pasa por detrás, el brazo cruza el pecho
    cuerpo: { cinto: [-0.2, -0.27, -0.1], cintoDedos: [0.2, -0.95, -0.2], lado: [-0.6, 0.25, -0.75], dedos: [0.9, -0.2, -0.3], ancho: 1, tira: 0.12, sigue: 0.4, codo: [-0.4, -0.92, 0.2], va: [0.8, 0.25], der: [0.06, -0.13, -0.3], derDedos: [-0.55, 0.1, -0.8],
      // la venda con un arma larga: la derecha la deja colgar con el cañón hacia abajo, y así no tapa la cara (hacia dónde apunta y dónde queda la empuñadura)
      larga: { p: [0.09, -0.18, -0.41], mira: [0.05, -0.88, -0.46] },
      // el inyector va al muslo izquierdo. larga: la derecha aparta el arma hacia su lado · alza: hasta dónde lo levanta · sube, baja: s en que está arriba y en que clava · sale, bota: s después de "suelta" en que lo retira y lo deja caer
      pierna: { larga: { p: [0.2, -0.13, -0.3], mira: [0.12, -0.2, -1] }, alza: [-0.36, 0.2, -0.24], sube: 0.44, espera: 0.5, alto: 0.42, lado: [-0.75, 0, -0.66], dedos: [0.35, -0.15, -0.9], fuera: [-0.46, -0.2, -0.22], sale: 0.16, bota: 0.2 } }
  },
  // la mano que va a la manilla o al botín (js/juego/manos-toca.js)
  toca: {
    va: 0.17, sigue: 0.13, queda: 0.3, toma: 0.05, lleva: 0.26, vuelve: 0.28, // s: en llegar (y de una cosa a otra), con la mano en la manilla, en cerrar los dedos, hasta el cinto y de vuelta al arma
    palma: 0.035,         // m que la palma queda detrás de lo que toma, para que lo rodeen los dedos
    lejos: 2.35, vista: 0.72, // m: desde dónde se estira la mano, y lo más lejos del ojo que llega en primera persona
    brazo: 0.45, inclina: 0.62, bajo: 0.95, agacha: 0.46, // más lejos que esto (m) se inclina, hasta esto (rad); más abajo que esto (m) se agacha, hasta esto (m)
    hombro: 0.4, gira: 14, escapa: 0.2, manilla: 0.07, arma: [0.03, -0.035, 0.02, -0.1], // rad que adelanta el hombro · con cuánta prisa se da vuelta · m que se aleja la manilla y la suelta · s que la baja antes de que parta la hoja · cuánto se corre el arma de la vista
    adelanta: [0.55, 0.2], // desde cuántos m la cadera se va hacia adelante, y cuánto (m)
    aparta: [0.13, -0.12], // m que se corre además el arma de la vista cuando la mano va hacia su lado
    aparato: 1.05, junto: 1, apoya: 0.26, mira: 1, // máquinas y tableros: m a los que llega la mano, m entre lo que toca y lo que se usa, s apoyada (más si se mantiene la tecla), rad hacia el lado que se ve
    hueco: 0.03, talon: 0.07, abarca: 0.035, lata: 0.048, // m del centro del agarre a la palma, cuánto se separa el talón de la mano recostada, y hasta qué fondo abarca una cosa · lata: radio de lo que toma de costado, como un vaso
    piel: 0.004, recuesta: 0.75, pared: 1.33, dedo: 0.1, // m de la palma a la superficie, rad que se recuesta en una pared, y de la palma al botón que aprieta el índice
    chica: 0.42, alturas: [1.12, 1.33, 1.42, 1.22, 0.95, 0.75, 0.5, 0.3], abanico: [0, 0.22, -0.22, 0.45, -0.45], puntos: 240000 // m y rad de los rayos que buscan dónde apoyarse; más vértices que esto no se revisa · chica: radio (m) de lo que se puede llevar en una mano
  },
  // recargar no dura ni más ni menos (eso está en CONFIG.armas): cambia cómo se ve
  recarga: {
    quedan: 6, dura: 40,  // cargadores vacíos en el suelo: cuántos a la vez y s que se quedan
    // por vocación. ladeo: cuánto se acuesta el arma · alza: m que sube · lanza: m/s con que bota lo vacío hacia la izquierda · palmada: golpe al cargador nuevo · remate: giro del arma al terminar (rad)
    voc: {
      otra: { ladeo: 1, alza: 0, lanza: 0.3, palmada: 0.7, remate: 0 },
      atleta: { ladeo: 0.85, alza: 0.01, lanza: 1.5, palmada: 1, remate: 0.12 },         // bota lejos y sigue
      ingeniero: { ladeo: 1.35, alza: 0.025, lanza: 0.2, palmada: 1.3, remate: 0 },      // mira por dónde entra y lo asegura de un golpe
      medica: { ladeo: 0.8, alza: 0.015, lanza: 0.1, palmada: 0, remate: 0 },            // sin golpes
      veterinario: { ladeo: 1.05, alza: 0, lanza: 0.4, palmada: 0.9, remate: -0.08 },
      grafitera: { ladeo: 0.6, alza: 0.02, lanza: 1.1, palmada: 0.8, remate: 0.3 },      // la agita como un tarro
      cantante: { ladeo: 1.15, alza: 0.01, lanza: 0.8, palmada: 1.1, remate: -0.22 }
    }
  }
};
