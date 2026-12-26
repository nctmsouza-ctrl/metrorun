/* Metrorunners · js/config-suelo.js — el botín que se ve y se toma con la mano (reglas en js/juego/botin-suelo.js, dibujo en botin-vista.js).
   Son así todos los puntos de CONFIG.botin.cajas. Los armarios de armas (arsenal.js) siguen con la bandeja, porque cada jugador saca la suya.
   muebles: uno por clase de lugar (modelos/botin/o_m_<clase>.glb); "suelto" es la lona y el jabón que van donde no hay muro. mide: [izquierda, derecha, espalda, hasta dónde sale un cajón abierto] en m.
     rep: sus repisas [alto, x0, x1, z0, z1, cuánto cabe hacia arriba], en m, con el frente hacia +z; van de la que más se ve a la que menos.
   Script clásico: va después de config.js. */
"use strict";
CONFIG.botin.suelo={
  sin:["b520-n5","b535-w3","b11779-s12","b11804-n10","b11853-s13"], // casas cuyo punto quedó dentro de la masa del edificio vecino: ahí no se entra
  llega:35,piso:9,      // m a los que se llena un punto cuando alguien se acerca, y cuánto más arriba o abajo cuenta
  avisa:110,            // m: en red, a cada uno le llega solo lo que tiene más cerca que esto
  repone:25,            // m: no se vuelve a llenar con alguien más cerca que esto
  alcance:4.4,          // m desde el punto hasta donde el servidor deja tomar (el mueble se arrima hasta 1,7 m a su muro)
  mano:2.3,desvio:0.42, // m: hasta dónde se toma algo, y cuánto puede quedar corrido de la mira
  pies:1.25,            // m: lo que está así de cerca se ofrece aunque no se mire
  seguido:0.24,         // s entre una cosa y otra al mantener la tecla
  ve:26,vePiso:4.5,     // m a los que se dibujan los objetos sueltos, de lejos y de alto
  vuela:0.24,           // s que tarda en llegar a la mano
  monton:{scrap:3,circuit:2,polvora:2}, // cuántas van juntas en un mismo objeto; las balas, todas en su caja; lo demás, de a una
  tenue:0.05,           // cuánto se alcanza a ver un objeto sin nada de luz encima
  escala:[0.24,1.22],   // lo que mide menos de esto (m) se agranda un poco: a 2 m una caja de balas de verdad casi no se ve
  tope:11,              // objetos por punto; lo que sobra se suma a uno igual
  muebles:{
    salud:  {mide:[0.42,0.42,0.2], rep:[[0.866,-0.36,0.36,-0.14,0.15,0.33],[1.226,-0.36,0.36,-0.14,0.15,0.28],[0.506,-0.36,0.36,-0.14,0.15,0.33],[0.119,-0.36,0.36,-0.14,0.15,0.35]]},
    viveres:{mide:[0.3,0.74,0.22], rep:[[0.86,-0.24,0.68,-0.16,0.15,0.32],[1.22,-0.24,0.68,-0.16,0.11,0.32],[0.5,-0.24,0.68,-0.16,0.19,0.32],[0.141,-0.24,0.68,-0.18,0.18,0.33]]},
    ropa:   {mide:[0.58,0.7,0.24], rep:[[0.878,-0.52,0.64,-0.2,0.2,0.7],[0.373,-0.48,0.6,-0.17,0.15,0.42]]},
    oficina:{mide:[0.48,0.48,0.25,0.45],rep:[[0.773,-0.42,0.42,-0.19,0.21,0.33],[0.398,0.05,0.42,-0.18,0.2,0.32],[1.161,-0.42,0.42,-0.22,-0.01,0.5],[0.42,-0.4,-0.06,0.26,0.45,0.3]]},
    electro:{mide:[0.52,0.52,0.27],rep:[[0.818,-0.46,0.46,-0.12,0.22,0.36],[1.248,-0.44,0.44,-0.22,-0.08,0.36],[0.35,-0.42,0.42,-0.18,0.16,0.38]]},
    taller: {mide:[0.42,0.48,0.23],rep:[[0.971,-0.36,0.42,-0.18,0.18,0.38],[0.571,-0.36,0.42,-0.18,0.18,0.36],[1.411,-0.36,0.42,-0.18,0.18,0.5],[0.171,-0.36,0.42,-0.18,0.18,0.36]]},
    casa:   {mide:[0.5,0.5,0.23,0.48],  rep:[[0.855,-0.45,0.45,-0.19,0.19,0.7],[0.608,-0.4,0.4,0.25,0.49,0.3]]},
    valores:{mide:[0.42,0.42,0.28],rep:[[0.697,-0.32,0.32,-0.15,0.16,0.26],[1.02,-0.36,0.36,-0.22,0.22,0.6],[0.407,-0.32,0.32,-0.15,0.16,0.26],[0.118,-0.32,0.32,-0.17,0.18,0.25]]},
    escuela:{mide:[0.52,0.52,0.21],rep:[[0.831,-0.44,0.44,-0.15,0.16,0.35],[1.225,-0.47,0.47,-0.17,0.17,0.6],[0.451,-0.44,0.44,-0.15,0.16,0.35],[0.082,-0.44,0.44,-0.15,0.17,0.34]]},
    militar:{mide:[0.64,0.64,0.22],rep:[[0.71,-0.58,0.58,-0.17,0.17,0.7],[0.355,-0.25,0.25,-0.17,0.17,0.32],[0.005,-0.25,0.25,-0.17,0.17,0.32]]},
    suelto: {mide:[0.66,0.66,0.42],rep:[[0.3,-0.58,-0.08,-0.29,0.05,0.7],[0.016,0.02,0.56,-0.32,0,0.7],[0.016,-0.52,0.56,0.12,0.36,0.7]]}
  }
};
