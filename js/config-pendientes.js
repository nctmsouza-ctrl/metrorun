/* Metrorunners · js/config-pendientes.js — «Lo pendiente»: gente que murió con algo a medias y se levanta a seguirlo. Uno a la vez, en este orden: se recoge lo suyo (deja) y se lleva donde iba (iba).
   Regla: ninguno se juega como otro. Cada uno trae su "modo", que sale de lo que esa persona dejó a medias (reglas en js/juego/pendientes-modos.js), y quien lo entiende puede cerrarlo sin pelear o peleando mucho menos.
     la: la cosa, con su artículo · sinLugar: la regla ya dice adónde ir
     puerta: [x, z, cómo se ve la entrada desde afuera], a pie y mirada en capturas; se dice al llegar (tabPuerta, tablero.js). Lo usan también los encargos y las misiones de la base
     regla: qué hay que hacer, en una frase (el aviso al recogerlo y el tablero) · cosa: lo que se ve y se lleva (pendientes-cosas.js) · prop: el mueble donde está o donde queda · al: otro mueble al lado, corrido x m · junto: lo que hay al lado y choca, como en config-piezas.js (el maniquí de Marta) · an: medio ancho, para dejar el farol al lado · en: [x, alto (null: encima), z, inclinación, tamaño] de la cosa en el mueble
   Los puntos salen del mapa real: que se llegue a pie, se vean y no estén metidos en un muro lo revisa tests/zonas.js. Script clásico: va después de config-volver.js. */
"use strict";
CONFIG.volver.pendiente={
    xp:170, avisa:25,           // para toda la sala, al cerrar uno · s afuera antes de que Rubén lo nombre
    persona:"atrasado", tipos:["apretados","atrasado"], correa:80, oyen:25,
    toma:2, llega:34, cuida:3, porJugador:1, // cuántas despierta lo que dejó · a cuántos m del destino sale quien murió · cuántas salen con él · más por compañero
    hito:[{pieza:1,scrap:15},{portatil:1,antibiot:2,circuit:8},{radiomil:1,pieza:1},{pieza:2,herram:1,antidoto:1}], // regalo cada "racha.tramo" cerrados
    // números de cada modo
    modos:{
      ronda:{},                                                    // marcar los puntos en orden, y volver a uno
      suena:{cada:[16,26],gracia:2.5,ruido:48,cadaRuido:1.4,dura:11,quieto:1.5,vel:0.6,n:2}, // s entre llamadas · s antes de que lo oigan · m a los que se oye · s que suena si nadie lo corta · s sin moverse para cortarlo, y a qué m/s cuenta como quieto · cuántas llegan si suena entero
      cuenta:{oye:13,cuenta:[2.6,4.2],mira:2.1,gracia:0.45,vel:0.7,ve:15}, // m a los que empieza · s contando de espaldas · s mirando · s de gracia al darse vuelta · m/s que ya nota
      silencio:{cuantas:4,oye:12,vel:0.9,llena:1.3,baja:0.5,tiro:45}, // cuántas velan · m a los que oyen los pasos · m/s de pie que ya se oyen · s de pasos para despertarlas · cuánto baja por s agachado o quieto · m a los que oyen un tiro
      carga:{ola:[0.3,0.65],n:3},                                  // en qué partes del camino salen, y cuántas
      limpio:{manchas:3,dano:1,entre:1.2,cerca:6,ola:[0.45],n:3},  // golpes que aguanta · vida que hay que perder · s entre dos manchas · m a los que tiene que estar quien golpeó
      cual:{n:2,ruido:35},                                         // cuántas despierta el espejo equivocado
      oido:{cada:4.2,llega:62,zona:42,cuida:2,oye:75},             // s entre golpes a la puerta · m a los que aparece · m del círculo del mapa · cuántas andan cerca · m a los que se le oye
      junta:{n:1},                                                 // cuántas despierta cada fajo
      arma:{dura:22,ola:8,n:2},                                    // s con las manos puestas · s de ruido entre dos llegadas · cuántas
      escucha:{dura:38,r:9,oyen:5.5,olas:[1,13,24],n:3,tiro:32,rompe:6}, // s que dura el capítulo · m a los que hay que quedarse · m a los que ellas se paran a escuchar · a los cuántos s llegan · m a los que un tiro las saca de eso, y por cuántos s
      carrera:{seg:110}                                            // s para llegar a tiempo
    },
    lista:[
      {id:"luis",nombre:"Luis Catrileo",oficio:"guardia",da:{herram:1,scrap:6},
        modo:"ronda",la:"el libro de rondas",cosa:"rondas",puntos:[{x:183.45,y:0.15,z:-70.53,giro:0},{x:195.98,y:0.15,z:-51.28,giro:1.57},{x:176.65,y:0.15,z:-36.08,giro:-1.57}],vuelve:1,
        sinLugar:1,regla:"Con el libro, marquen los tres puntos de ronda en orden, vuelvan al segundo y firmen en la caseta. El mapa muestra el que toca.",alFinal:"Firmen la salida.",
        pide:"Luis Catrileo, guardia de noche. Cerraba con llave, volvía y revisaba. Murió en ronda, y la ronda no se ha terminado.",
        deja:{nombre:"LIBRO DE RONDAS",lugar:"la atención de público",puerta:[181.9,-94,"Es la casa larga y blanca, con la reja azul abierta."],prop:"silla",al:{prop:"archivador",x:-1.25},x:186.66,y:0.15,z:-96.84,giro:1.57},
        halla:"Treinta años sin una hoja en blanco. Falta la última ronda: tres puntos camino al sur, y el segundo lo revisaba dos veces. Se firma en la caseta.",
        iba:{nombre:"FIRMAR LA SALIDA",lugar:"la caseta",prop:"mesita",x:186.65,y:0.15,z:-14.08,giro:3.14},
        fin:"Firmado. Puede irse a su casa."},
      {id:"ivan",nombre:"Iván Toro",oficio:"técnico",da:{portatil:1,circuit:5},
        modo:"suena",la:"el teléfono",cosa:"telefono",
        regla:"Si suena, no se muevan: así se corta y no llegan Pesadillas.",
        pide:"Iván Toro arreglaba teléfonos. Se quedó hasta tarde por uno que no era de nadie importante. Era de él.",
        deja:{nombre:"TELÉFONO ARREGLADO",lugar:"el servicio técnico",puerta:[-11.9,-68,"Se entra al mall chico desde la calle, entre las carpas azules."],prop:"tecnico",an:0.62,en:[0.02,0.786,0.05,0],x:-50.4,y:0.15,z:-68.84,giro:3.14},
        halla:"Prende. Hay un mensaje sin escuchar, de cuatro segundos. Y sigue sonando. Ella atendía frente a la plaza, al sur.",
        iba:{nombre:"DEJAR EL TELÉFONO",lugar:"la oficina de atención",puerta:[56.8,25.9,"Es el local de marco verde, donde dice ATENCION."],prop:"escritorio",al:{prop:"silla",x:0.92},junto:{a:0.92,b:0,caja:[0.42,0.8,0.42]},x:60.4,y:0.5,z:28.8,giro:-1.57},
        fin:"El mensaje decía: «No me esperes, voy yo». Se cruzaron en el camino."},
      {id:"rosa",nombre:"Rosa Quilodrán",oficio:"parvularia",da:{abrigo:2,scrap:8},
        modo:"cuenta",la:"la lista del curso",cosa:"lista",
        regla:"Rosa cuenta de espaldas: avancen mientras cuenta y no se muevan cuando mire.",
        pide:"Rosa Quilodrán, parvularia. Contaba a los niños dos veces antes de salir. Ese día le faltó uno y se devolvió. Todavía anda contando.",
        deja:{nombre:"LISTA DEL CURSO",lugar:"la sala infantil",puerta:[202.6,-161.4,"Es la puerta de madera en arco, frente a la cancha."],prop:"parvulo",an:0.5,x:211.05,y:0.15,z:-171.95,giro:-1.57},
        halla:"Hay una firma al margen: a ese niño lo retiraron a las doce. No faltaba nadie. Ella sigue contando en el jardín, al oriente, de cara a la pared.",
        iba:{nombre:"DEJAR LA LISTA",lugar:"el jardín infantil",puerta:[244,-86.3,"Es la casa larga de techo rojo. La puerta café está abierta, en el muro descascarado."],prop:"mesita",junto:{a:0.72,b:0.08,caja:[0.32,0.6,0.32]},x:236.7,y:0.15,z:-90.76,giro:3.14},
        fin:"Dejó de contar. Eran veintidós, y salieron los veintidós."},
      {id:"elena",nombre:"Elena Vidal",oficio:"relojera",da:{joyas:3,antibiot:1},
        modo:"silencio",la:"el reloj de pulsera",cosa:"reloj",
        regla:"Hay Pesadillas velando: entren agachados y sin disparar.",
        pide:"Elena Vidal, relojera. Se le murió el marido y pidió un día para arreglarle el reloj. El día se le hizo corto.",
        deja:{nombre:"RELOJ DE PULSERA",lugar:"la relojería del mall chico",puerta:[-11.9,-68,"Se entra al mall chico desde la calle, entre las carpas azules."],prop:"escritorio",an:0.52,x:-91.6,y:0.15,z:-65.6,giro:3.14},
        halla:"Anda. Lo dejó en hora con el velorio, y el velorio era al sur de la plaza. Ahí todavía velan. Entren con respeto.",
        iba:{nombre:"PONERLE EL RELOJ",lugar:"el velatorio",puerta:[17.2,95.4,"Es donde dice FUNERARIA."],prop:"banca",x:23.73,y:0.15,z:94.59,giro:-1.57},
        fin:"Llegó tarde, pero llegó. Ya no se oye andar a nadie ahí adentro."},
      {id:"jorge",nombre:"Jorge Sanhueza",oficio:"cocinero",da:{conservas:3,cartucho:1},
        modo:"carga",la:"el cajón de comida",cosa:"comida",peso:{nombre:"CAJÓN DE COMIDA",la:"el cajón de comida",kg:26,vel:0.7,asa:[0.31,0.19],baja:0.1},
        regla:"Pesa: uno lo carga con las dos manos y los demás lo cuidan.",
        pide:"Jorge Sanhueza les prometió almuerzo a los que quedaron encerrados. Salió a buscar qué cocinar. Eso fue hace meses.",
        deja:{nombre:"CAJÓN DE COMIDA",lugar:"la bodega del supermercado",puerta:[-14.6,83,"Es el portón de metal, en el muro blanco y alto."],prop:"carro",an:0.6,x:-72.6,y:0.15,z:76.35,giro:1.57},
        halla:"Contó las porciones con lápiz: cuarenta. Tachó la suya. La cocina está al oriente de la plaza.",
        iba:{nombre:"DEJAR LA COMIDA",lugar:"la cocina",puerta:[193.4,-30.2,"Es el edificio alto cubierto de listones grises. La puerta es de vidrio."],prop:"mesa",x:194.63,y:0.15,z:-61.35,giro:0},
        fin:"Él puso la mesa antes de salir. Cuarenta puestos. Ahora está servida."},
      {id:"marta",nombre:"Marta Ibáñez",oficio:"costurera",da:{abrigo:2,venda:3},
        modo:"limpio",la:"el vestido terminado",cosa:"vestido",
        regla:"Que no golpeen a quien lo lleva: con tres manchas hay que ir por otro.",
        pide:"Marta Ibáñez cosía por encargo. Le quedaba un vestido por entregar, y nunca entregó tarde.",
        deja:{nombre:"VESTIDO TERMINADO",lugar:"la lavandería",puerta:[85.9,102.2,"Es la casita de muro descascarado, con la puerta café."],prop:"planchar",an:0.75,x:86.84,y:0.15,z:102.5,giro:0},
        halla:"Está planchado y con el nombre prendido. Era para un sábado. Lo esperaban en la tienda de ropa, al poniente de la plaza.",
        iba:{nombre:"ENTREGAR EL VESTIDO",lugar:"la tienda de ropa",puerta:[-24.6,-110.8,"Es el local donde dice ROPA, frente a la baranda."],prop:"silla",junto:{a:-0.62,b:0.1,caja:[0.38,1.5,0.38]},x:-25.14,y:0.15,z:-115.04,giro:-1.57},
        fin:"Entregado. En el papel decía: pagado, no cobrar de nuevo."},
      {id:"camilo",nombre:"Camilo Rojas",oficio:"fotógrafo",da:{disco:2,circuit:6},
        modo:"cual",la:"la foto del elenco",cosa:"foto",espejos:[{x:60.76,y:0.2,z:-187.04,giro:3.14},{x:57.96,y:0.2,z:-187.04,giro:3.14},{x:55.16,y:0.2,z:-187.04,giro:3.14}],
        regla:"Cuélguenla en el espejo que tiene la marca de la foto que sacaron.",
        pide:"Camilo Rojas sacó la última foto de la compañía de teatro. Prometió llevarla antes de la función.",
        deja:{nombre:"FOTO DEL ELENCO",lugar:"el estudio fotográfico",puerta:[-24.6,-117.7,"Es el local del rincón, donde termina la baranda."],prop:"mesita",junto:{a:-0.78,b:0.12,caja:[0.4,1.4,0.4]},an:0.42,x:-25.34,y:0.15,z:-123.5,giro:-1.57},
        halla:"Son once en la foto, y uno sale movido porque se estaba riendo. Estuvo pegada en su espejo, en el teatro, al norte: quedó la marca de la cinta.",
        iba:{nombre:"COLGAR LA FOTO",lugar:"el camarín del teatro",puerta:[33.4,-190.8,"Es el teatro. La puerta está entre los paneles de madera."],prop:"",x:61.16,y:0.15,z:-187.3,giro:3.14},
        fin:"Quedó en el espejo. Por atrás decía: para que no se nos olvide que estuvimos."},
      {id:"raul",nombre:"Raúl Muñoz",oficio:"cartero",da:{libros:2,abrigo:1,b9:40},
        modo:"oido",la:"la carta certificada",cosa:"carta",
        sinLugar:1,regla:"La carta no trae número. En la zona del mapa él golpea su puerta: síganlo de oído y no lo toquen.",
        pide:"Raúl Muñoz repartía cartas donde ya no llegaba nada. Le quedó una. Sigue tocando puertas.",
        deja:{nombre:"CARTA CERTIFICADA",lugar:"el quiosco",puerta:[190.5,-19.6,"Es el cuarto blanco abierto, al lado de la caseta de lata."],prop:"saca",an:0.36,x:191.21,y:0.15,z:-20.83,giro:0},
        halla:"Es para una pensión, al sur oriente, y no dice el número. Tiene tres intentos anotados, y al lado: volver mañana.",
        iba:{nombre:"DEJAR LA CARTA",lugar:"la pensión",prop:"buzones",en:[0.222,1.43,-0.12,1.36,0.75],x:192.57,y:0.15,z:118.22,giro:3.14},
        fin:"No la abran. Era para otra persona, y ahora está donde tenía que estar."},
      {id:"gladys",nombre:"Gladys Araya",oficio:"cajera",da:{joyas:2,pieza:1},
        modo:"junta",la:"la caja de ventas",cosa:"caja",puntos:[{id:"a",x:-27.1,y:0.15,z:-76.4},{id:"b",x:-32.2,y:0.15,z:-70.4},{id:"c",x:-34.5,y:0.15,z:-78},{id:"d",x:-33,y:0.15,z:-66}],
        sinLugar:1,regla:"Junten los cuatro fajos botados en el mall chico y después lleven la caja a la bóveda del banco.",alFinal:"Déjenla en el escritorio.",
        pide:"A Gladys Araya la culparon de una caja que no cuadraba. Volvió de noche a contarla de nuevo.",
        deja:{nombre:"CAJA DE VENTAS",lugar:"la joyería",puerta:[-11.9,-68,"Se entra al mall chico desde la calle, entre las carpas azules."],prop:"mostrador",an:0.58,x:-29.1,y:0.15,z:-78,giro:1.57},
        halla:"La cuenta está bien hecha. Falta juntar la plata que se cayó. El que la acusó trabajaba en la bóveda del banco, al nororiente de la plaza.",
        iba:{nombre:"DEJAR LA CUENTA",lugar:"la bóveda del banco",puerta:[209.6,-145.4,"Es la puerta en arco del edificio blanco, junto al toro negro."],prop:"escritorio",x:213.75,y:0.15,z:-133.95,giro:-1.57},
        fin:"La cuenta quedó arriba del escritorio, a la vista. No faltaba un peso."},
      {id:"patricio",nombre:"Patricio Leiva",oficio:"carpintero",da:{herram:1,scrap:14},
        modo:"arma",la:"los barrotes de la cuna",cosa:"barrotes",
        regla:"Armarla hace ruido y llama Pesadillas. Si paran, dejan de venir.",
        pide:"Patricio Leiva hacía una cuna. Le faltaba lijar un lado. Los vecinos oyeron la lija tres noches después de que murió.",
        deja:{nombre:"BARROTES DE LA CUNA",lugar:"la carpintería",puerta:[20,122.7,"Se entra por el pasaje angosto, entre el quincho de techo rojo y el local azul."],prop:"bancocarp",en:[0,null,0.055,0],an:0.7,x:48.98,y:0.15,z:117.56,giro:-1.57},
        halla:"Están lijados. Todos. La casa queda al nororiente de la plaza.",
        iba:{nombre:"ARMAR LA CUNA",lugar:"la casa de Patricio",puerta:[222.1,-187.5,"Es la casa chica de techo rojo. La puerta de marco azul está entre dos ventanas."],prop:"cuna",x:217.94,y:0.15,z:-183.05,giro:3.14},
        fin:"Hay un nombre tallado por dentro, donde nadie lo iba a ver."},
      {id:"adela",nombre:"Adela Fuentes",oficio:"bibliotecaria",da:{radiomil:1,libros:2},
        modo:"escucha",la:"la grabadora",cosa:"grabadora",
        regla:"Pongan la cinta y quédense cerca. Si nadie dispara, las Pesadillas se paran a escuchar.",
        pide:"Adela Fuentes grababa libros para un hombre que no veía. Le faltó el último capítulo, y se la oye leer.",
        deja:{nombre:"GRABADORA",lugar:"el local de teléfonos del mall chico",puerta:[-11.9,-68,"Se entra al mall chico desde la calle, entre las carpas azules."],prop:"radio",en:[0.55,null,0.12,0],x:-33.28,y:0.15,z:-73.78,giro:0},
        halla:"Alcanzó a grabarlo entero. Al final se despide de él por su nombre. Él la esperaba en la biblioteca, al nororiente, y hay que ponérsela entera.",
        iba:{nombre:"PONER LA GRABACIÓN",lugar:"la biblioteca",junto:{a:0.6,b:0.05,caja:[0.4,0.56,0.4]},puerta:[213.5,-211.8,"Es la casa blanca del árbol grande. La puerta café está al costado."],prop:"silla",x:210.54,y:0.15,z:-208.78,giro:1.57},
        fin:"La silla estaba gastada del lado de la ventana. Ya no se oye leer a nadie."},
      {id:"teresa",nombre:"Teresa Huenchul",oficio:"paramédica",da:{antidoto:1,antibiot:3,medkit:2},
        modo:"carrera",la:"el desfibrilador",cosa:"desfibrilador",extra:{antidoto:1,medkit:1,cartucho:1},tarde:"No alcanzaron, y ella tampoco había alcanzado. En la camilla había una nota: «Me fui caminando. Gracias por ir».",
        regla:"Corre el tiempo: lleguen antes de que se acabe.",
        pide:"Teresa Huenchul fue a buscar un desfibrilador a cuatro cuadras. Había alguien en el suelo, y ella dijo: no me demoro.",
        deja:{nombre:"DESFIBRILADOR",lugar:"la urgencia",puerta:[96,28,"Es la puerta bajo el letrero rojo que dice SALUD."],prop:"poste",en:[0,1.06,-0.02,1],x:94.25,y:0.2,z:28.7,giro:0},
        halla:"Está cargado. Ella estaba en la piscina, al nororiente. Son más de cuatro cuadras. Corran.",
        iba:{nombre:"DEJAR EL DESFIBRILADOR",lugar:"los primeros auxilios de la piscina",puerta:[250.4,-249.2,"Es el edificio rojo y blanco de la piscina. Se entra por el muro rojo, sin puerta."],prop:"camilla",x:249.95,y:0.15,z:-249.17,giro:1.57},
        fin:"Llegaron a tiempo. En la camilla había una nota: «Me fui caminando. Gracias por ir». Ella nunca supo."}
    ]
};
