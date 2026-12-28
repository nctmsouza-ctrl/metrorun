/* Metrorunners · js/config-zonas.js — números, lugares y frases de las zonas de PM-01 y de las misiones que abren sus niveles (reglas en js/juego/zonas.js).
   Regla: la misión de la persona a cargo pide una o dos piezas con nombre; instaladas, la zona sube de nivel y cambia cómo se ve la zona (metro-niveles.js) y qué hace.
   Una misión son pasos en orden, y al final se vuelve donde quien la pidió:
     junta    recoger todos los puntos de "que", en cualquier orden. ola: cuántas Pesadillas despierta ese punto
     aguanta  prender algo con E y quedarse cerca "dura" s mientras llegan oleadas. Si se van todos, se apaga y hay que prenderlo de nuevo
     trae     una pieza con nombre que se carga hasta PM-01 (js/config-piezas.js)
   prop: mueble que se ve (modelos/prop_*.glb) · esc: su tamaño (1: el del modelo). Nunca encima de un mueble de saqueo ni metido en un muro (tests/zonas.js) · sale: por dónde llegan, a pie y sin que se vea desde el lugar (tests/llegadas.js) · olas: en un "aguanta", cuáles trae cada oleada, en vez de n. Todos los puntos están a ras de calle: tests/zonas.js revisa que se llegue a pie.
   Script clásico: va justo después de config.js. */
"use strict";
// vestidor de PM-01 (js/juego/vestidor.js): x, z: el primer gancho · paso: m entre ganchos · alto: el riel · r: desde dónde se usa · carga: m desde donde se piden los trajes
CONFIG.vestidor={x:61.62,y:-6.85,z:-90.1,paso:0.9,alto:2.02,r:2.4,carga:26,suelta:45,orden:["atleta","ingeniero","medica","veterinario","grafitera","cantante"]};
CONFIG.zonas={
  xp:260,                                  // para toda la sala, al terminar una misión
  tipos:["apretados","atrasado"],          // las que llegan. Cada lugar puede traer las suyas (tipos); el Balón, solo donde cabe
  porJugador:1,                            // más por compañero en cada oleada
  cadaOla:14, solo:12, correa:70, oyen:45, // s entre oleadas · s sin nadie cerca para que se apague · m que persiguen · s que buscan a quien recogió algo
  /* qué hace cada zona nueva, un valor por nivel (js/juego/zonas-uso.js). cuesta: null, no se paga: cada nivel sube al traer sus piezas */
  habitaciones:{                           // descansar en una litera: el filtro se gasta más lento afuera. Sin nadie a cargo: las piezas las pide Catalina
    camas:[[48.3,-100.7],[50.9,-100.7],[53.5,-100.7],[56.1,-100.7]],y:-6.85,r:1.3,
    aire:[0.9,0.8,0.7], dura:[600,900,1200], // cuánto se gasta (1: normal) · s que dura, contados afuera
    cuesta:[null,null,null]},
  anden:{                                  // don Washington sale en el tren a buscar suministros y vuelve solo
    pide:{bencina:1}, espera:[360,300,240], // s que se demora
    trae:[{scrap:14,conservas:1,b9:30},{scrap:22,circuit:4,conservas:2,venda:2,c12:12},{scrap:30,circuit:8,conservas:3,antibiot:2,herram:1,polvora:6}],
    cuesta:[null,null,null]},
  /* lo que hay que hacer mientras se defiende (modo de un paso "aguanta"; reglas en js/juego/zonas-modos.js). Sin modo, solo se aguanta */
  modos:{
    mano:{escapa:0.5},                     // hay que mantener E. escapa: s que se pierden por cada s sin nadie, en los pasos que lo piden (baja)
    presion:{sube:11, bota:0.55, pierde:8, ola:2}, // s en llegar al tope · desde qué presión se puede botar · s que se pierden si revienta · cuántas trae el ruido
    fusible:{cortes:[0.3,0.65], baja:0.35, junto:4},  // en qué partes del tiempo se corta la luz · s que se pierden por cada s sin luz · m del tablero desde donde el panel ya dice la tecla
    gira:{rumbos:8, lado:0.35, cambia:[0.45]}  // rumbos de la antena · cuánto avanza con la señal a medias · en qué parte se pierde y hay que buscarla de nuevo
  },
  tic:20,                                  // s entre dos cuentas del tren
  // por zona, índice 0: la que abre el nivel 2; 1: la que abre el 3. Todas piden piezas con nombre: van en config-piezas.js
  misiones:{enfermeria:[],taller:[],anden:[],habitaciones:[]}
};
// el tablero de misiones, al borde del mando y mirando a la mesa del mapa (tablero.js): dónde se usa y dónde está parado
CONFIG.tablero={x:51.6,y:-6.85,z:-54.1,r:1.8,llego:30,pie:{x:51.6,z:-53.05,giro:Math.PI}};
/* Don Washington llega al terminar «Último turno» (conductor.js) y su cuerpo lo pone conductor-vista.js */
Object.assign(CONFIG.oficios,{
  maquinista:{nombre:"Don Washington",oficio:"maquinista",...CONFIG.conductor.don.casa,cuerpo:"washington",traje:1,propio:true,
    saluda:"Buenas. Próxima estación, donde haga falta.",
    ronda:[[3.6,-100,3.14],[2.8,-101.8,1.57],[5.6,-97,-1.57],[4,-95.5,0]],
    dichos:["Treinta y un años manejando la Cinco. Nunca un atraso que fuera mío.","Antes contaba estaciones. Ahora cuento a los que vuelven.",
      "Este tren no corre rápido, pero llega. Como yo.","Mi señora decía que yo hablaba más con el tren que con ella. Tenía razón.",
      "Si oyen la bocina dos veces, apártense de la vía. Una vez, es que llegué."],
    pasa:["Cuidado con la línea amarilla, joven.","Buenas. ¿Todo en orden allá arriba?","Ojo, que el andén está mojado."],
    cambia:[{da:{scrap:20},por:{joyas:1}},{da:{conservas:2},por:{b9:40}}],encargos:[]}
});
