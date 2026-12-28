/* Metrorunners · js/config-piezas.js — las piezas con nombre que suben de nivel una zona de PM-01 y las misiones que las piden (reglas en js/juego/piezas.js).
   Regla: la mejora no pide montones de material, pide una o dos cosas concretas. Se encuentran, se cargan con las dos manos y quedan puestas a la vista en la zona.
   Las cuatro zonas suben así. Con materiales se pagan solo el almacén y la mochila (config.js), y lo que se fabrica.
   lista: kg (van al peso de quien la lleva) · vel: a cuánto se camina con ella, sin correr ni deslizarse · asa: [medio ancho, alto, fondo, radio de la barra] de sus agarraderas, en m · baja: m que cuelga más abajo que un bulto normal ·
     puesta: dónde queda en PM-01 [x,y,z,giro] · mesa: m de alto de la mesita que trae debajo · cuelga: m de fierro hasta el techo · lugares: dónde puede estar; se sortea uno por partida (puerta: por dónde se entra [x,z] y cómo se ve desde la calle). pista: lo que dice el papel que se encuentra en cualquiera de los otros
   fria: {seg, da} s que aguanta fuera del frío desde que se levanta, y lo que se suma al alijo si llega antes · aire: m a la redonda donde no se gasta filtro mientras ande fuera de PM-01 · ruido: a cuántos m suena, aunque nadie camine · oye: a cuántos m se le meten las Pesadillas en el parlante
   Los lugares cumplen lo mismo que los puntos de config-zonas.js (tests/zonas.js). Script clásico: va justo después de config-zonas.js. */
"use strict";
CONFIG.piezas={
  r:2,                                     // m para tomarla
  ruido:16, cadaRuido:5,                   // al caminar con una pieza algo suena: a cuántos m se oye y cada cuántos s
  pone:{r:1.35,baja:0.7,suelta:0.4,echa:[0.35,0.7],ojo:[0.62,0.65]}, // al instalar: a cuántos m de su lugar hay que estar · s que tarda en bajarla y s que las manos tardan en soltarla · rad que el cuerpo se echa encima, si va en alto y si va en el suelo · en primera persona: a cuántos m queda la vista y cuánto se adelanta como mucho
  alza:{llega:0.9,camina:0.7,toma:0.4,sube:0.6,kilo:0.012,baja:0.55,suelta:0.35,delante:[0.75,0.6],prisa:2.5}, // al levantarla o dejarla en el suelo: a cuántos m hay que estar y cuántos s se camina hacia ella · s en que las manos llegan, en que sube (y cuánto más por cada kilo), en que baja y en que se sueltan · m delante de los pies donde se deja (el primero que tenga piso libre) · si se va caminando, cuántas veces más rápido
  // lo que dejó escrito el que se la llevó, en el cartón que hay donde ya no está
  nota:{prensa:"No rompan más: aquí ya no hay nada.",torno:"Era del maestro. Cuídenlo.",lampara:"Aquí ya no se opera.",sueros:"Sin luz, aquí no aguantaban.",cambio:"Si vuelve el metro, búsquenla allá.",radiobase:"Desde aquí nadie contestó nunca.",estufa:"Aquí ya no queda quién tenga frío.",purificador:"Aquí se acabó el aire limpio."},
  // en qué zona se instala cada una, y cómo se dice. El punto justo es su puesta (pzDonde)
  donde:{taller:{...CONFIG.taller,en:"el banco del taller",a:"AL TALLER"},enfermeria:{...CONFIG.enfermeria,en:"la enfermería",a:"A LA ENFERMERÍA"},
    anden:{x:3.2,y:-21.3,z:-99,r:3,en:"el andén de don Washington",a:"AL ANDÉN"},habitaciones:{x:52,y:-6.85,z:-98.5,r:3,en:"las habitaciones",a:"A LAS HABITACIONES"}},
  lista:{
    prensa:{nombre:"PRENSA",la:"la prensa",prop:"prensa",kg:38,vel:0.62,asa:[0.21,0.3,-0.03],baja:0.2,cinta:0.026,puesta:[56,-5.95,-45.45,-Math.PI/2],lugares:[
      {nombre:"TALLER DEL SUR",en:"el taller del sur, donde trabajaba Nacho",puerta:[39,92,"Es el local de marcos verdes, sin vidrios, en el pasaje de locales."],x:44.05,y:0.2,z:95.55,giro:1.57,ola:5,tipos:["apretados","atrasado","atrasado"],sale:[[66.2,93.4],[13.8,90.6],[61.8,101.4]]},
      {nombre:"FERRETERÍA DEL PONIENTE",en:"la ferretería del poniente",puerta:[-121.5,-87.5,"Es el local abierto donde dice PINTURA, al lado de la farmacia."],x:-118.4,y:0.2,z:-86,giro:3.14,ola:5,tipos:["atrasado","apretados","atrasado"],sale:[[-136.5,-80.6],[-127.3,-71.4],[-130.1,-90.2]]},
      {nombre:"FERRETERÍA DEL ORIENTE",en:"la ferretería del oriente",puerta:[200.5,-101.8,"Es la cortina a medio subir, en la casa de techo rojo, frente al resbalín."],x:198.2,y:0.2,z:-103.5,giro:0,ola:5,tipos:["apretados","atrasado","atrasado"],sale:[[211,-98.5],[206,-88],[207,-117]]}]},
    generador:{nombre:"GENERADOR",la:"el generador",prop:"genchico",kg:32,vel:0.66,asa:[0.306,0.509,0,0.016],baja:0.33,cinta:0.034,puesta:[51.35,-6.85,-45.1,Math.PI/2],lugares:[
      {nombre:"TEATRO",en:"la boletería del teatro",puerta:[33.4,-190.8,"Es el teatro. La puerta está entre los paneles de madera."],x:47.4,y:0.2,z:-186.15,giro:0,ola:0}]},
    torno:{nombre:"TORNO",la:"el torno",prop:"torno",kg:35,vel:0.64,asa:[0.35,0.1],baja:0,cinta:0.026,puesta:[56.05,-5.95,-44.72,-Math.PI/2],lugares:[
      {nombre:"BANCO",en:"la bóveda del banco: lo tenían embargado",puerta:[209.6,-145.4,"Es la puerta en arco del edificio blanco, junto al toro negro."],x:212.04,y:0.15,z:-131.53,giro:3.14,ola:4,sale:[[203,-151.4],[222.2,-143],[197.4,-147]]},
      {nombre:"FERRETERÍA DEL NORPONIENTE",en:"la ferretería del norponiente",puerta:[-153.6,-158.6,"Es la cortina abierta, donde dice PINTURA."],x:-155.3,y:0.2,z:-154.6,giro:1.57,ola:5,sale:[[-138.8,-159.4],[-146.8,-167.4],[-170,-159.4]]},
      {nombre:"FERRETERÍA DEL SURPONIENTE",en:"la ferretería del surponiente",puerta:[-83.1,65.2,"Es el galpón con la cortina a medio subir y tarros de pintura en la entrada."],x:-83.1,y:0.2,z:64.7,giro:0,ola:5,sale:[[-77.9,80.8],[-102.7,66.4],[-89.1,52]]}]},
    miras:{nombre:"CAJA DE MIRAS",la:"la caja de miras",prop:"miras",kg:18,vel:0.78,asa:[0.29,0.17],baja:0,cinta:0.026,puesta:[55.95,-5.95,-43.39,Math.PI],lugares:[
      {nombre:"JUZGADO",en:"el juzgado",puerta:[390,-172.3,"Es la casona de techo rojo, con reja al frente."],x:370.95,y:0.2,z:-179.05,giro:3.14,sobre:0.11,an:0.62,ola:0,ahi:"La caja quedó abierta. Saquen la caja de miras"}]},
    // enfermería
    lampara:{nombre:"LÁMPARA DE PABELLÓN",la:"la lámpara de pabellón",prop:"quirofano",kg:22,vel:0.74,asa:[0.31,0.12],baja:0.05,cuelga:0.8,puesta:[52.4,-4.9,-65.2,0],lugares:[
      {nombre:"CLÍNICA DE 5 DE ABRIL",en:"la clínica de 5 de Abril",puerta:[96,28,"Es la puerta bajo el letrero rojo que dice SALUD."],x:91,y:0.2,z:41.2,giro:0,ola:4,sale:[[96.6,27.3],[85.4,27.3],[107.8,27.3]]},
      {nombre:"CENTRO MÉDICO DE CHACABUCO",en:"el centro médico de Chacabuco, donde trabajaba Catalina",puerta:[-50.6,-166,"Se entra por el estacionamiento, con la cortina a medio subir. Sigan hasta el fondo."],x:-47.6,y:0.15,z:-131.65,giro:1.57,ola:4,sale:[[-51.4,-165.8],[-59.4,-166.2],[-60.6,-141]]},
      {nombre:"URGENCIAS DEL SUR",en:"las urgencias del sur",puerta:[147.2,152,"Es donde dice URGENCIAS, entre los pilares celestes."],x:121,y:0.2,z:140.5,giro:1.57,ola:4,sale:[[136.7,146.1],[128.7,154.1],[113.9,152.9]]}]},
    autoclave:{nombre:"ESTERILIZADOR",la:"el esterilizador",prop:"autoclave",kg:34,vel:0.65,asa:[0.31,0.24],baja:0.15,mesa:0.78,puesta:[56.55,-6.07,-64.25,-Math.PI/2],lugares:[
      {nombre:"PROCEDIMIENTOS",en:"la sala de Procedimientos, en la clínica de 5 de Abril",puerta:[96,28,"Es la puerta bajo el letrero rojo que dice SALUD."],x:97.47,y:0.2,z:38.45,giro:-1.57,sobre:0.78,ola:0}]},
    sueros:{nombre:"CAJA DE SUEROS",la:"la caja de sueros",prop:"hielera",kg:16,vel:0.8,fria:{seg:110,da:{antidoto:1,antibiot:2}},asa:[0.29,0.2],baja:0.1,puesta:[56.1,-6.25,-61.9,Math.PI],lugares:[
      {nombre:"FARMACIA DE CHACABUCO",en:"la farmacia de Chacabuco",puerta:[-9.6,-161.6,"Es el local vidriado de la esquina, bajo el letrero azul que dice FARMACIA."],x:-14.2,y:0.15,z:-163.6,giro:0,papel:0.45,ola:4,sale:[[5.4,-168.6],[-7,-135.8],[-20.6,-176.2]]},
      {nombre:"BODEGA DE REMEDIOS",en:"la bodega de remedios, al poniente de Chacabuco",puerta:[-71,-158.2,"Es la puerta abierta detrás del mesón de toldo rojo."],x:-64.4,y:0.2,z:-149.2,giro:0,ola:5,sale:[[-64.2,-158.7],[-62.8,-166.6],[-83.2,-162.2]]},
      {nombre:"CLÍNICA DE 5 DE ABRIL",en:"la clínica de 5 de Abril",puerta:[96,28,"Es la puerta bajo el letrero rojo que dice SALUD."],x:96.4,y:0.2,z:30.3,giro:0,ola:4,sale:[[115.4,27.4],[72.6,11.4],[97.8,47.4]]}]},
    refrigerador:{nombre:"REFRIGERADOR",la:"el refrigerador",prop:"friosuero",kg:36,vel:0.63,asa:[0.29,0.34,-0.02],baja:0.25,puesta:[56.6,-6.85,-63.35,-Math.PI/2],lugares:[
      {nombre:"ENFERMERÍA DEL SUR",en:"la enfermería de las urgencias del sur",puerta:[147.2,152,"Es donde dice URGENCIAS, entre los pilares celestes."],x:135.9,y:0.2,z:156.6,giro:-1.57,ola:0}]},
    // el tren
    cambio:{nombre:"PALANCA DE CAMBIO",la:"la palanca de cambio",prop:"cambiovia",kg:30,vel:0.67,asa:[0.335,0.13],baja:0.05,puesta:[2.25,-21.3,-98.6,Math.PI/2],lugares:[
      {nombre:"BODEGA MUNICIPAL",en:"la bodega municipal",puerta:[306.1,-137.3,"Es la casa larga de techo rojo. La cortina está a medio subir."],x:300.8,y:0.2,z:-140,giro:1.57,ola:5,sale:[[320.5,-138.4],[314.1,-148],[312.5,-130.4]]},
      {nombre:"FERRETERÍA DEL SUR",en:"la ferretería del sur",puerta:[23,61.8,"Es la cortina a medio subir, con tarros de pintura en la entrada."],x:25.1,y:0.2,z:62.2,giro:1.57,ola:5,sale:[[8,64.6],[17.2,73.8],[13.2,54.6]]},
      {nombre:"FERRETERÍA DEL PONIENTE",en:"la ferretería del poniente",puerta:[-121.5,-87.5,"Es el local abierto donde dice PINTURA, al lado de la farmacia."],x:-118.4,y:0.2,z:-86,giro:3.14,ola:5,tipos:["atrasado","apretados","atrasado"],sale:[[-136.5,-80.6],[-127.3,-71.4],[-130.1,-90.2]]}]},
    tambor:{nombre:"TAMBOR DE BENCINA",la:"el tambor de bencina",prop:"tambor",kg:34,vel:0.65,asa:[0.24,0.24],baja:0.2,puesta:[2.2,-21.3,-97.7,Math.PI/2],lugares:[
      {nombre:"BOMBA DE BENCINA",en:"la bodega de la bencina",puerta:[200.4,-79.6,"Es el cuarto blanco de techo plano, con la cortina a medio subir, en el patio."],x:196.6,y:0.2,z:-77.9,giro:3.14,ola:0}]},
    radiobase:{nombre:"RADIO DE LARGO ALCANCE",la:"la radio de largo alcance",prop:"radiobase",kg:20,vel:0.76,oye:32,asa:[0.32,0.2],baja:0.1,mesa:0.7,puesta:[2.2,-20.6,-104.95,Math.PI/2],lugares:[
      {nombre:"JUZGADO",en:"la custodia del juzgado",puerta:[390,-172.3,"Es la casona de techo rojo, con reja al frente."],x:386.64,y:0.2,z:-182.15,giro:0,ola:4,sale:[[398.2,-165.4],[371,-168.2],[399.4,-173.8]]},
      {nombre:"PUESTO DE MANDO",en:"el puesto de mando de los militares",puerta:[306.1,-137.3,"Es la casa larga de techo rojo. La cortina está a medio subir."],x:305.3,y:0.2,z:-137.3,giro:3.14,ola:5,sale:[[324.9,-139],[312.9,-125.4],[312.9,-151]]},
      {nombre:"CENTRO DE ACOPIO",en:"el centro de acopio",puerta:[339.6,-159.2,"Es la cortina a medio subir, en el pasaje de tierra entre las dos casas."],x:336.7,y:0.2,z:-163.5,giro:1.57,ola:4,sale:[[352.8,-158.3],[336,-149.5],[351.2,-173.5]]}]},
    repetidora:{nombre:"REPETIDORA",la:"la repetidora",prop:"repetidor",kg:26,vel:0.7,asa:[0.32,0.22,-0.02],baja:0.15,puesta:[2.2,-21.3,-104,Math.PI/2],lugares:[
      {nombre:"MERCADO",en:"los altos del Mercado",puerta:[344,-279,"Es el edificio de tablas color ladrillo."],x:331.27,y:0.2,z:-272.71,giro:1.57,ola:0}]},
    // habitaciones
    estufa:{nombre:"ESTUFA A PARAFINA",la:"la estufa",prop:"estufapar",kg:20,vel:0.76,asa:[0.29,0.3],baja:0.2,cinta:0.036,puesta:[47.05,-6.85,-97.6,Math.PI/2],lugares:[
      {nombre:"JARDÍN INFANTIL",en:"el jardín infantil",puerta:[244,-86.3,"Es la casa larga de techo rojo. La puerta café está abierta, en el muro descascarado."],x:232.2,y:0.2,z:-88.4,giro:1.57,ola:4,sale:[[251.1,-86],[243.1,-78],[224.3,-76.8]]},
      {nombre:"PENSIÓN",en:"la pensión del sur",puerta:[200.9,120.3,"Es la puerta clara al lado de la ventana, en la casa larga de muro descascarado."],x:189.9,y:0.2,z:121.8,giro:3.14,ola:4,sale:[[207.1,120.1],[200.3,131.3],[201.5,110.5]]},
      {nombre:"SEDE VECINAL",en:"la sede vecinal",puerta:[-43.8,113,"Es la entrada sin puerta en la esquina de la casa baja, junto al árbol."],x:-46.3,y:0.2,z:104,giro:1.57,ola:4,sale:[[-35.4,114.4],[-49.8,117.6],[-60.2,114]]}]},
    purificador:{nombre:"PURIFICADOR DE AIRE",la:"el purificador de aire",prop:"purificador",kg:28,vel:0.69,aire:7,ruido:24,asa:[0.27,0.3],baja:0.2,cinta:0.036,puesta:[57.2,-6.85,-95.8,-Math.PI/2],lugares:[
      {nombre:"LABORATORIO",en:"el laboratorio, cerca de las urgencias del sur",puerta:[147.2,152,"Se entra por donde dice URGENCIAS, entre los pilares celestes."],x:96.3,y:0.2,z:141.9,giro:0,ola:5,sale:[[111.5,148],[103.5,156],[109.9,136.4]]},
      {nombre:"OFICINAS MUNICIPALES",en:"las oficinas municipales",puerta:[258,-92.9,"Es la cortina a medio subir del rincón, entre las dos casas."],x:257.5,y:0.2,z:-93.5,giro:1.57,ola:5,sale:[[251.4,-112.2],[251,-71],[236.2,-99.4]]},
      {nombre:"BODEGA DE REMEDIOS",en:"la bodega de remedios, al poniente de Chacabuco",puerta:[-71,-158.2,"Es la puerta abierta detrás del mesón de toldo rojo."],x:-71,y:0.2,z:-144.2,giro:3.14,ola:5,sale:[[-64.2,-158.7],[-75,-161.9],[-86.2,-161.9]]}]}
  }
};
/* pasos nuevos de una misión:  trae: encontrar la pieza, cargarla hasta PM-01 e instalarla en su zona (donde). Con la última, la zona sube sola (sube): no se paga nada más
   modo: lo que hay que hacer mientras se defiende (CONFIG.zonas.modos): mano, presion, fusible (tablero: dónde se sube) o gira · baja: con mano, si nadie sigue se pierde lo hecho · calla: con mano, solo llegan mientras se hace ruido
   como: cómo se hace, en una frase (el tablero y el cuadro de «Ahora»)
   dice: al levantarla · nada: al llegar donde no está (se le agrega dónde) · puesta: al instalarla */
Object.assign(CONFIG.zonas.misiones,{
taller:[
  {de:"mecanico",nombre:"Fuerza bruta",sube:true,
    pide:"¿Querí balas? Necesito una prensa. Vi una en tres partes, pero queda una sola: el taller donde me encontraron, o una de las dos ferreterías. Y luz propia: hay un generador en el teatro. Pesan, así que uno carga y los demás cuidan.",
    pasos:[
      {t:"trae",pieza:"prensa",dice:"¡Esa misma! Con las dos manos y sin correr. Si se pone fea la cosa, déjenla en el suelo y disparen.",nada:"Ahí no era. Lean el papel: se la llevaron a ",puesta:"¡Mira qué preciosura! Ya, falta el generador. Está en la boletería del teatro. Pruébenlo allá mismo, no me traigan un cacho."},
      {t:"aguanta",nombre:"PRENDER EL GENERADOR",puerta:[33.4,-200.4,"Es el teatro. La puerta está entre los paneles de madera."],como:"Prendan el generador con E y no se alejen: si queda solo, se apaga.",titulo:"Generador prendido",anda:"No se alejen del generador: si queda solo, se apaga.",prop:"genchico",x:47.4,y:0.2,z:-186.15,giro:0,r:14,dura:50,olas:[["apretados","atrasado","atrasado","apretados","atrasado"],["atrasado","apretados","manoteo","atrasado","apretados","atrasado"],["apretados","atrasado","atrasado","apretados","manoteo","atrasado","apretados","atrasado"]],sale:[[31.8,-191.4],[55.8,-198.6],[31.8,-202.2]],
        dice:"¡Escúchalo, escúchalo! Ya, pero que no se lo coman.",listo:"¡Parejito! Apáguenlo y tráiganlo, que yo despejo el banco."},
      {t:"trae",pieza:"generador",dice:"Despacio con la escalera del metro. Si se cae, lloro."}],
    fin:"Prensa y corriente propia. Ahora sí: tráiganme pólvora y salen balas todo el día.",da:{polvora:6,scrap:10}},
  {de:"mecanico",nombre:"Medio milímetro",sube:true,
    pide:"Para miras y silenciadores hay que medir fino. Necesito un torno chico: o está embargado en el banco, o en una de las ferreterías del poniente. Y en el juzgado guardan una caja con miras. Yo no dije nada.",
    pasos:[
      {t:"trae",pieza:"torno",dice:"¡Un torno! Mi tío vendió el suyo para operarse. No me lo golpeen.",nada:"Ahí no era. Lean el papel: el torno quedó en ",puesta:"Quedó nivelado. Falta la caja del juzgado: hay que cortarla, y el corte se escucha en todo Maipú."},
      {t:"aguanta",nombre:"CORTAR LA CAJA DE EVIDENCIAS",puerta:[390,-172.3,"Es la casona de techo rojo, con reja al frente."],como:"Mantengan E para cortar la caja de evidencias. Si vienen Pesadillas, suelten y escóndanse.",prop:"cajaevidencias",queda:true,x:370.95,y:0.2,z:-179.02,giro:3.14,r:14,dura:38,modo:"mano",mide:["Corte",0,100," %"],calla:true,hace:"CORTAR LA CAJA",n:6,sale:[[391.4,-170.6],[391,-163],[405,-181.8]],
        dice:"Corten de a poco. Mientras suena el disco vienen; si lo sueltan y se esconden, se les olvida.",listo:"¡Se abrió! Saquen la caja de las miras y vuelvan calladitos."},
      {t:"trae",pieza:"miras",dice:"Eso es vidrio del bueno. Si suena a roto, no quiero saber."}],
    fin:"Mi tío lloraría si viera esto. Pásenme sus fierros y les pongo mira.",da:{polvora:8,vest:1}}
],
enfermeria:[
  {de:"medica",nombre:"Turno de noche",sube:true,
    pide:"Con una camilla y una linterna no hago milagros. Necesito una lámpara de pabellón: puede quedar una en la clínica de 5 de Abril, en mi centro médico o en las urgencias del sur. Y el esterilizador de la clínica. Pesan. Que uno cargue y los demás cuiden.",
    pasos:[
      {t:"trae",pieza:"lampara",dice:"Esa misma. Con las dos manos, y no corran. Si se les vienen encima, déjenla en el suelo.",nada:"Ahí no quedó ninguna. El papel dice que se la llevaron a ",puesta:"Mira. Ahora sí veo lo que estoy cosiendo. Falta el esterilizador, en Procedimientos, en la clínica de 5 de Abril."},
      {t:"aguanta",nombre:"PROBAR EL ESTERILIZADOR",puerta:[96,28,"Es la puerta bajo el letrero rojo que dice SALUD."],como:"Prendan el esterilizador con E y miren la aguja: al llegar al rojo, boten la presión.",anda:"Miren la aguja del esterilizador: al llegar al rojo, boten la presión con E.",prop:"autoclave",x:97.47,y:0.2,z:38.45,giro:-1.57,sobre:0.78,junto:{que:"mesa",a:0,b:0,caja:[0.8,0.78,0.6]},r:14,dura:45,modo:"presion",hace:"BOTAR PRESIÓN",n:4,sale:[[99.4,18.2],[85.4,27.4],[109.8,28.2]],
        dice:"Miren la aguja. Cuando llegue al rojo, boten presión. Si revienta, hay que empezar de nuevo.",listo:"Funciona. Tráiganmelo así, tibio, y vuelvan enteros."},
      {t:"trae",pieza:"autoclave",dice:"Derecho, por favor. Si pierde el sello no sirve de nada."}],
    fin:"Mira qué brillo. Con esto coso sin pedir perdón.",da:{antibiot:2,venda:3}},
  {de:"medica",nombre:"Cadena de frío",sube:true,
    pide:"La infección se cura con suero, y el suero vive en frío. Debe quedar una caja: en la farmacia de Chacabuco, en la bodega de remedios o en la clínica de 5 de Abril. Y para guardarla, el refrigerador de la enfermería, en las urgencias del sur.",
    pasos:[
      {t:"trae",pieza:"sueros",dice:"Fuera del frío dura menos de dos minutos. Si llega fría, salva a más gente. Si llega tibia, algo sirve.",nada:"Vacío. Según el papel, la caja quedó en ",puesta:"Están buenos. Me aguantan unas horas así. Falta el refrigerador, en la enfermería de las urgencias del sur."},
      {t:"aguanta",nombre:"PRENDER EL REFRIGERADOR",puerta:[147.2,152,"Es donde dice URGENCIAS, entre los pilares celestes."],como:"Prendan el refrigerador con E y no se alejen. Si se corta la luz, suban el automático en el tablero de luz.",titulo:"Enfriar el refrigerador",anda:"No se alejen del refrigerador hasta que enfríe. Si se corta la luz, suban el automático en el tablero de luz.",prop:"friosuero",x:135.9,y:0.2,z:156.6,giro:-1.57,r:14,dura:50,modo:"fusible",mide:["Adentro",18,4," grados"],tablero:{prop:"fusibles",nombre:"TABLERO DE LUZ",donde:"cruza el pasillo, en la sala de la izquierda",x:129.05,y:0.2,z:150.2,giro:1.57},hace:"SUBIR EL AUTOMÁTICO",n:5,sale:[[113.9,152.9],[111.5,148],[149,152.1]],tipos:["apretados","atrasado","manoteo"],
        dice:"Tiene que llegar a cuatro grados. La instalación está mala: si se corta, suban el automático en el tablero de luz.",listo:"Cuatro grados. Tráiganlo cerrado, por lo que más quieran."},
      {t:"trae",pieza:"refrigerador",dice:"Es lo más pesado que les voy a pedir. Descansen si hace falta."}],
    fin:"Perdí a mucha gente por no tener esto. Hoy no.",da:{antibiot:4,antidoto:2}}
],
anden:[
  {de:"maquinista",nombre:"Vía libre",sube:true,
    pide:"El tren anda, jóvenes, pero no puede cambiar de vía. Necesito una palanca de cambio: la municipalidad guardaba una en su bodega, y a veces llegaban a las ferreterías del sur y del poniente. Y un tambor de bencina: al oriente de la Plaza hay una bodega con bomba.",
    pasos:[
      {t:"trae",pieza:"cambio",dice:"Fierro del bueno. Con calma, que la vía no se va a ninguna parte.",nada:"Ahí no estaba. Lean el papel: la mandaron a ",puesta:"Calza justo. Ahora la bencina. La bomba es ruidosa, así que uno llena y los demás miran."},
      {t:"aguanta",nombre:"LLENAR EL TAMBOR",puerta:[200.4,-79.6,"Es el cuarto blanco de techo plano, con la cortina a medio subir, en el patio."],como:"Mantengan E en la bomba para llenar el tambor: si la sueltan, se devuelve.",prop:"tambor",x:196.6,y:0.2,z:-77.9,giro:3.14,junto:{que:"bomba",a:0.66,b:0,caja:[0.56,1.1,0.56]},r:14,dura:36,modo:"mano",mide:["Tambor",0,60," litros"],baja:true,hace:"DARLE A LA BOMBA",n:5,sale:[[214,-80],[207,-92],[206,-66]],
        dice:"Denle a la manivela sin parar, que si la sueltan se devuelve. Uno bombea y los demás miran.",listo:"Lleno. Tráiganlo lejos del fuego, por favor."},
      {t:"trae",pieza:"tambor",dice:"Despacio en la escalera, que eso arde."}],
    fin:"Con esto llego hasta la otra estación. Engancho el carro y salgo cuando me digan.",da:{bencina:2}},
  {de:"maquinista",nombre:"Voz en el túnel",sube:true,
    pide:"Más allá de Del Sol hay gente que comercia, pero no abren si uno no avisa. Necesito una radio de largo alcance: en el juzgado, en el puesto de mando de los militares o en el centro de acopio. Y la repetidora de los altos del Mercado.",
    pasos:[
      {t:"trae",pieza:"radiobase",dice:"Déjenla prendida. Cuando anda una de esas cosas cerca, el parlante se ensucia.",nada:"Se la llevaron. El papel dice que está en ",puesta:"Prende. Pero la tierra se come la señal. Falta la repetidora, en los altos del Mercado. Pruébenla allá, donde está limpio."},
      {t:"aguanta",nombre:"LLAMAR A LA OTRA ESTACIÓN",puerta:[344,-279,"Es el edificio de tablas color ladrillo."],como:"Giren la antena con E, de a poco, hasta que se oiga limpio. Después, cuídenla.",prop:"repetidor",x:331.27,y:0.2,z:-272.71,giro:1.57,junto:{que:"antena",a:0.72,b:0.05,caja:[0.4,1.2,0.4]},r:14,dura:45,modo:"gira",hace:"GIRAR LA ANTENA",n:6,sale:[[350.6,-287],[309.4,-267.4],[337,-286.6]],
        dice:"Aquí Plaza de Maipú. Giren la antena de a poco, hasta que se oiga limpio. Si se pierde, búsquenla de nuevo.",listo:"Contestaron. Contestaron, jóvenes. Bájenla con cuidado."},
      {t:"trae",pieza:"repetidora",dice:"Las baterías pesan más que uno. Túrnense."}],
    fin:"Creí que éramos los únicos. Ahora salgo con el carro grande.",da:{bencina:2,circuit:6}}
],
// las pide Catalina: a las habitaciones no las cuida nadie
habitaciones:[
  {de:"medica",nombre:"Dormir sin tiritar",sube:true,
    pide:"Nadie se mejora durmiendo con frío. Vi estufas en tres partes, y creo que queda una sola: en el jardín infantil, en la pensión del sur o en la sede vecinal.",
    pasos:[{t:"trae",pieza:"estufa",dice:"Tiene hasta la tetera encima. Tráiganla parada, que gotea parafina.",nada:"Ya no está. Dejaron escrito que la movieron a "}],
    fin:"Esta noche se duerme. Eso también es medicina.",da:{abrigo:1,conservas:2}},
  {de:"medica",nombre:"Aire limpio",sube:true,
    pide:"De día gastan el filtro, y de noche respiran lo mismo que trajeron en la ropa. Necesito un purificador de aire: tenían en el laboratorio del sur, en las oficinas municipales y en la bodega de remedios.",
    pasos:[{t:"trae",pieza:"purificador",dice:"Déjenlo andando: al lado de él no gastan filtro. Pero suena, y lo van a oír de lejos.",nada:"Ahí queda solo la marca en el piso. Se lo llevaron a "}],
    fin:"Escuchen. Ese ruido es gente respirando bien.",da:{antidoto:1,venda:3}}
]});
