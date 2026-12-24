/* Metrorunners · js/config-volver.js — números, lugares y frases de lo que da ganas de volver a salir:
     racha      salidas seguidas volviendo con vida (js/juego/pendientes.js y salida.js)
     cierre     lo que se ve al volver a PM-01 (js/juego/salida.js)
     pendiente  «Lo pendiente»: gente que murió con algo a medias y se levanta a seguirlo. Uno a la vez, en este orden: se recoge lo suyo (deja) y se lleva donde iba (iba)
   Los puntos salen del mapa real: que se llegue a pie, se vean y no estén metidos en un muro lo revisa tests/zonas.js. Script clásico: va después de config-zonas.js. */
"use strict";
CONFIG.volver={
  racha:{
    minSeg:60, xp:40, kg:2,     // para que una salida cuente: s afuera, y esta XP o estos kilos traídos
    tope:3, tramo:3, topeMax:7, // hasta cuánto sube · cada cuántos pendientes cerrados sube uno más · y el máximo
    paga:0.08,                  // XP de más al volver por cada salida seguida, sobre lo ganado en esa salida
    suerte:0.09                 // por cada salida seguida, probabilidad de que un mueble traiga además algo de valor
  },
  cierre:{ dura:20, marcas:3 }, // s que queda a la vista al volver · cuántos lugares marca el mapa para lo que falta
  pizarra:{x:49.3,y:-6.85,z:-53.05,giro:Math.PI}, // en PM-01, al lado del tablero de misiones
  // dónde suele salir cada cosa, según la clase de lugar (CONFIG.botin.lugares)
  donde:{salud:"farmacias y consultas",viveres:"almacenes y cocinas",casa:"casas",ropa:"tiendas de ropa",oficina:"oficinas",valores:"joyerías y cajas fuertes",electro:"locales de electrónica",taller:"talleres y ferreterías",escuela:"salas de clases",militar:"puestos militares"},
  otros:{scrap:"taller",circuit:"electro"}, // lo que sale de las tablas y no de "valor"
  pendiente:{
    xp:170, avisa:25,           // para toda la sala, al cerrar uno · s afuera antes de que Rubén lo nombre
    persona:"atrasado", tipos:["apretados","atrasado"], correa:80, oyen:25,
    toma:2, llega:34, cuida:3, porJugador:1, // cuántas despierta lo que dejó · a cuántos m del destino sale quien murió · cuántas salen con él · más por compañero
    hito:[{pieza:1,scrap:15},{portatil:1,antibiot:2,circuit:8},{radiomil:1,pieza:1},{pieza:2,herram:1,antidoto:1}], // regalo cada "racha.tramo" cerrados
    lista:[
      {id:"luis",nombre:"Luis Catrileo",oficio:"guardia",da:{herram:1,scrap:6},
        pide:"Luis Catrileo, guardia de noche. Cerraba con llave, volvía y revisaba. Murió en ronda, y la ronda no se ha terminado.",
        deja:{nombre:"LIBRO DE RONDAS",lugar:"la atención de público",prop:"archivador",x:186.66,y:0.15,z:-96.84,giro:1.57},
        halla:"Treinta años sin una hoja en blanco. Falta la firma de salida. Se firma en la caseta.",
        iba:{nombre:"FIRMAR LA SALIDA",lugar:"la caseta",prop:"silla",x:186.65,y:0.15,z:-14.08,giro:3.14},
        fin:"Firmado. Puede irse a su casa."},
      {id:"ivan",nombre:"Iván Toro",oficio:"técnico",da:{portatil:1,circuit:5},
        pide:"Iván Toro arreglaba teléfonos. Se quedó hasta tarde por uno que no era de nadie importante. Era de él.",
        deja:{nombre:"TELÉFONO ARREGLADO",lugar:"el servicio técnico",prop:"electronica",x:-50.4,y:0.15,z:-68.84,giro:3.14},
        halla:"Prende. Hay un mensaje sin escuchar, de cuatro segundos. Ella atendía frente a la plaza, al sur.",
        iba:{nombre:"DEJAR EL TELÉFONO",lugar:"la atención, al sur de la plaza",prop:"silla",x:56.77,y:0.5,z:26.38,giro:3.14},
        fin:"El mensaje decía: «No me esperes, voy yo». Se cruzaron en el camino."},
      {id:"rosa",nombre:"Rosa Quilodrán",oficio:"parvularia",da:{abrigo:2,scrap:8},
        pide:"Rosa Quilodrán, parvularia. Contaba a los niños dos veces antes de salir. Ese día le faltó uno y se devolvió. Todavía anda contando.",
        deja:{nombre:"LISTA DEL CURSO",lugar:"la sala infantil",prop:"bitacora",x:211.38,y:0.15,z:-171.95,giro:-1.57},
        halla:"Hay una firma al margen: a ese niño lo retiraron a las doce. No faltaba nadie. Llévenla al jardín.",
        iba:{nombre:"DEJAR LA LISTA",lugar:"el jardín infantil",prop:"silla",x:234.23,y:0.15,z:-90.76,giro:3.14},
        fin:"Dejó de contar. Eran veintidós, y salieron los veintidós."},
      {id:"elena",nombre:"Elena Vidal",oficio:"relojera",da:{joyas:3,antibiot:1},
        pide:"Elena Vidal, relojera. Se le murió el marido y pidió un día para arreglarle el reloj. El día se le hizo corto.",
        deja:{nombre:"RELOJ DE PULSERA",lugar:"la relojería",prop:"cajon",x:-91.92,y:0.15,z:-68.62,giro:0},
        halla:"Anda. Lo dejó en hora con el velorio, y el velorio era al sur de la plaza.",
        iba:{nombre:"PONERLE EL RELOJ",lugar:"el velatorio",prop:"banca",x:23.73,y:0.15,z:94.59,giro:-1.57},
        fin:"Llegó tarde, pero llegó. Ya no se oye andar a nadie ahí adentro."},
      {id:"jorge",nombre:"Jorge Sanhueza",oficio:"cocinero",da:{conservas:3,cartucho:1},
        pide:"Jorge Sanhueza les prometió almuerzo a los que quedaron encerrados. Salió a buscar qué cocinar. Eso fue hace meses.",
        deja:{nombre:"CAJÓN DE COMIDA",lugar:"la bodega del supermercado",prop:"cajon",x:-72.6,y:0.15,z:76.5,giro:1.57},
        halla:"Contó las porciones con lápiz: cuarenta. Tachó la suya. La cocina está al oriente de la plaza.",
        iba:{nombre:"DEJAR LA COMIDA",lugar:"la cocina, al oriente",prop:"mesa",x:194.63,y:0.15,z:-61.35,giro:0},
        fin:"Él puso la mesa antes de salir. Cuarenta puestos. Ahora está servida."},
      {id:"marta",nombre:"Marta Ibáñez",oficio:"costurera",da:{abrigo:2,venda:3},
        pide:"Marta Ibáñez cosía por encargo. Le quedaba un vestido por entregar, y nunca entregó tarde.",
        deja:{nombre:"VESTIDO TERMINADO",lugar:"la lavandería",prop:"maletas",x:86.69,y:0.15,z:102.49,giro:0},
        halla:"Está planchado y con el nombre prendido. Era para un sábado. Lo esperaban en la tienda de ropa, al poniente de la plaza.",
        iba:{nombre:"ENTREGAR EL VESTIDO",lugar:"la tienda de ropa",prop:"silla",x:-25.14,y:0.15,z:-115.04,giro:-1.57},
        fin:"Entregado. En el papel decía: pagado, no cobrar de nuevo."},
      {id:"camilo",nombre:"Camilo Rojas",oficio:"fotógrafo",da:{disco:2,circuit:6},
        pide:"Camilo Rojas sacó la última foto de la compañía de teatro. Prometió llevarla antes de la función.",
        deja:{nombre:"FOTO DEL ELENCO",lugar:"el estudio fotográfico",prop:"maletas",x:-25.34,y:0.15,z:-123.5,giro:-1.57},
        halla:"Son once en la foto, y uno sale movido porque se estaba riendo. El camarín es el del teatro.",
        iba:{nombre:"COLGAR LA FOTO",lugar:"el camarín del teatro",prop:"silla",x:61.16,y:0.15,z:-187.3,giro:3.14},
        fin:"Quedó en el espejo. Por atrás decía: para que no se nos olvide que estuvimos."},
      {id:"raul",nombre:"Raúl Muñoz",oficio:"cartero",da:{libros:2,abrigo:1,b9:40},
        pide:"Raúl Muñoz repartía cartas donde ya no llegaba nada. Le quedó una. Sigue tocando puertas.",
        deja:{nombre:"CARTA CERTIFICADA",lugar:"el quiosco",prop:"bolso",x:191.21,y:0.15,z:-20.83,giro:0},
        halla:"Es para una pensión, al sur oriente. Tiene tres intentos anotados, y al lado: volver mañana.",
        iba:{nombre:"DEJAR LA CARTA",lugar:"la pensión",prop:"buzones",x:192.57,y:0.15,z:118.22,giro:3.14},
        fin:"No la abran. Era para otra persona, y ahora está donde tenía que estar."},
      {id:"gladys",nombre:"Gladys Araya",oficio:"cajera",da:{joyas:2,pieza:1},
        pide:"A Gladys Araya la culparon de una caja que no cuadraba. Volvió de noche a contarla de nuevo.",
        deja:{nombre:"CAJA DE VENTAS",lugar:"la joyería",prop:"cajon",x:-26.51,y:0.15,z:-73.76,giro:0},
        halla:"Cuadra. Cuadró siempre. El que la acusó trabajaba en el banco, en la bóveda.",
        iba:{nombre:"DEJAR LA CUENTA",lugar:"la bóveda del banco",prop:"silla",x:213.49,y:0.15,z:-130.47,giro:0},
        fin:"La cuenta quedó arriba del escritorio, a la vista. No faltaba un peso."},
      {id:"patricio",nombre:"Patricio Leiva",oficio:"carpintero",da:{herram:1,scrap:14},
        pide:"Patricio Leiva hacía una cuna. Le faltaba lijar un lado. Los vecinos oyeron la lija tres noches después de que murió.",
        deja:{nombre:"BARROTES DE LA CUNA",lugar:"la carpintería",prop:"baul",x:48.98,y:0.15,z:117.56,giro:-1.57},
        halla:"Están lijados. Todos. La casa queda al norte de la plaza.",
        iba:{nombre:"ARMAR LA CUNA",lugar:"la casa de Patricio",prop:"comoda",x:217.94,y:0.15,z:-183.05,giro:3.14},
        fin:"Hay un nombre tallado por dentro, donde nadie lo iba a ver."},
      {id:"adela",nombre:"Adela Fuentes",oficio:"bibliotecaria",da:{radiomil:1,libros:2},
        pide:"Adela Fuentes grababa libros para un hombre que no veía. Le faltó el último capítulo, y se la oye leer.",
        deja:{nombre:"GRABADORA",lugar:"el local de teléfonos del mall chico",prop:"radio",x:-33.28,y:0.15,z:-73.78,giro:0},
        halla:"Alcanzó a grabarlo entero. Al final se despide de él por su nombre. Él la esperaba en la biblioteca.",
        iba:{nombre:"DEJAR LA GRABACIÓN",lugar:"la biblioteca",prop:"silla",x:210.54,y:0.15,z:-208.78,giro:1.57},
        fin:"La silla estaba gastada del lado de la ventana. Ya no se oye leer a nadie."},
      {id:"teresa",nombre:"Teresa Huenchul",oficio:"paramédica",da:{antidoto:1,antibiot:3,medkit:2},
        pide:"Teresa Huenchul fue a buscar un desfibrilador a cuatro cuadras. Había alguien en el suelo, y ella dijo: no me demoro.",
        deja:{nombre:"DESFIBRILADOR",lugar:"la urgencia",prop:"botiquin",x:95.49,y:0.2,z:28.51,giro:0},
        halla:"Está cargado. Ella estaba en la piscina, al norte. Son más de cuatro cuadras.",
        iba:{nombre:"DEJAR EL DESFIBRILADOR",lugar:"los primeros auxilios de la piscina",prop:"camilla",x:249.95,y:0.15,z:-249.17,giro:1.57},
        fin:"En la camilla había una nota: «Me fui caminando. Gracias por ir». Ella nunca supo."}
    ]
  }
};
