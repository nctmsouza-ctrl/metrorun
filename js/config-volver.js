/* Metrorunners · js/config-volver.js — números, lugares y frases de lo que da ganas de volver a salir:
     dato       «El dato de Rubén»: un mueble con algo bueno adentro, uno nuevo cada vez que se encuentra el anterior (js/juego/dato.js)
     racha      salidas seguidas volviendo con vida (js/juego/pendientes.js y salida.js)
     cierre     lo que se ve al volver a PM-01 (js/juego/salida.js)
   «Lo pendiente» va aparte, en config-pendientes.js. Script clásico: va después de config-zonas.js. */
"use strict";
CONFIG.volver={
  racha:{
    minSeg:60, xp:40, kg:2,     // para que una salida cuente: s afuera, y esta XP o estos kilos traídos
    tope:3, tramo:3, topeMax:7, // hasta cuánto sube · cada cuántos pendientes cerrados sube uno más · y el máximo
    paga:0.08,                  // XP de más al volver por cada salida seguida, sobre lo ganado en esa salida
    // lo que espera en la compuerta al volver a salir, por racha (1, 2, 3…). Una vez por cada salida que contó
    compuerta:[{venda:1},{cartucho:1},{medkit:1},{molotov:2},{cartucho:1,energy:1},{antidoto:1},{cartucho:2,medkit:1}],
    sitio:{x:66.13,y:-6.85,z:-74.43,giro:-2.017,muro:0.385,r:1.6,lejos:3.4,cono:0.88}, // el baúl donde lo deja, al pie de la escalera · m del centro al muro de los palotes · a cuántos m se toma sin mirarlo, y mirándolo (cono: coseno)
    suerte:0.09                 // por cada salida seguida, probabilidad de que un mueble traiga además algo de valor
  },
  cierre:{ dura:24, dato:4.6, marcas:3, cerca:5 }, // s que queda a la vista al volver · a los cuántos lo ganado deja su lugar al dato, y Rubén lo dice · cuántos lugares marca el mapa para lo que falta · a cuántos niveles se nombra la ropa nueva
  pizarra:{x:49.3,y:-6.85,z:-53.05,giro:Math.PI}, // en PM-01, al lado del tablero de misiones
  dato:{
    xp:60, avisa:50,            // para toda la sala, al encontrarlo · s afuera antes de que Rubén lo diga
    lejos:[60,130], suma:20, tope:330, junto:60, // m desde PM-01: el primero sale entre estos dos, cada uno suma y hasta el tope · m entre uno y el que sigue
    desde:2, sale:34,           // con esta racha trae además lo de "mas" · a cuántos m salen las que lo cuidan (cuida)
    comunidad:40,               // m más allá de cada comunidad donde no sale ninguno
    // van en este orden y vuelven a empezar, siempre en otro lugar. lugar: clase (CONFIG.botin.lugares)
    lista:[
      {id:"botica",lugar:"salud",da:{medkit:1,antibiot:1},mas:{antidoto:1},dice:"Un tipo cobraba por decir dónde había remedios. A mí me lo dijo gratis, porque ya se estaba muriendo. Se lo marqué."},
      {id:"despensa",lugar:"viveres",da:{conservas:2,energy:1},mas:{cartucho:1},cuida:3,tipos:["apretados","atrasado"],dice:"En ese local quedó comida buena. Y clientes. Los clientes no se han ido."},
      {id:"caleta",lugar:"taller",da:{polvora:4,herram:1},mas:{pieza:1},dice:"El dueño escondía pólvora detrás de los tarros de pintura. Decía que era tierra de color. Vayan a buscar tierra de color."},
      {id:"tecnico",lugar:"electro",da:{portatil:1,circuit:4},mas:{disco:1},dice:"Ahí daban garantía de por vida. Ya se venció. Llévense lo que prenda."},
      {id:"deuda",lugar:"casa",da:{joyas:2,cartucho:1},mas:{joyas:1},cuida:3,tipos:["atrasado","apretados"],dice:"En esa casa se ganaron un juicio y nunca vieron la plata. Está adentro. Los abogados también."},
      {id:"archivo",lugar:"oficina",da:{disco:2,libros:1},mas:{portatil:1},dice:"Oficina con caja de respaldo. Respaldaron todo menos a la gente. Tráiganme los discos."},
      {id:"vitrina",lugar:"valores",da:{joyas:2},mas:{joyas:2},cuida:4,tipos:["apretados","atrasado","atrasado"],dice:"Tres personas me pidieron que no fuera a esa vitrina. Dos ya no me piden nada."},
      {id:"ropero",lugar:"ropa",da:{abrigo:2,venda:2},mas:{vest:1},dice:"Liquidación por cierre. Este sí cerró. Dejaron un bulto apartado y nadie pagó la diferencia."}
    ]
  },
  // dónde suele salir cada cosa, según la clase de lugar (CONFIG.botin.lugares)
  donde:{salud:"farmacias y consultas",viveres:"almacenes y cocinas",casa:"casas",ropa:"tiendas de ropa",oficina:"oficinas",valores:"joyerías y cajas fuertes",electro:"locales de electrónica",taller:"talleres y ferreterías",escuela:"salas de clases",militar:"puestos militares"},
  otros:{scrap:"taller",circuit:"electro"}, // lo que sale de las tablas y no de "valor"
};
