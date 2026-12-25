/* Metrorunners · js/config-zonas.js — números, lugares y frases de las zonas de PM-01 y de las misiones que abren sus niveles (reglas en js/juego/zonas.js).
   Regla: la misión de la persona a cargo abre el nivel que sigue, el alijo lo paga y cada nivel cambia cómo se ve la zona (metro-niveles.js) y qué hace.
   Una misión son pasos en orden, y al final se vuelve donde quien la pidió:
     junta    recoger todos los puntos de "que", en cualquier orden. ola: cuántas Pesadillas despierta ese punto
     aguanta  prender algo con E y quedarse cerca "dura" s mientras llegan oleadas. Si se van todos, se apaga y hay que prenderlo de nuevo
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
  /* qué hace cada zona nueva, un valor por nivel (js/juego/zonas-uso.js). cuesta: lo que se gasta del alijo para llegar a ese nivel */
  habitaciones:{                           // descansar en una litera: el filtro se gasta más lento afuera. Sin nadie a cargo: sube pagando, como el almacén
    camas:[[48.3,-100.7],[50.9,-100.7],[53.5,-100.7],[56.1,-100.7]],y:-6.85,r:1.3,
    aire:[0.9,0.8,0.7], dura:[600,900,1200], // cuánto se gasta (1: normal) · s que dura, contados afuera
    cuesta:[null,{abrigo:2,scrap:15},{abrigo:3,herram:1,scrap:25}]},
  anden:{                                  // don Washington sale en el tren a buscar suministros y vuelve solo
    pide:{bencina:1}, espera:[360,300,240], // s que se demora
    trae:[{scrap:14,conservas:1,b9:30},{scrap:22,circuit:4,conservas:2,venda:2,c12:12},{scrap:30,circuit:8,conservas:3,antibiot:2,herram:1,polvora:6}],
    cuesta:[null,{herram:1,circuit:4,scrap:20},{portatil:1,circuit:10,scrap:30}]},
  tic:20,                                  // s entre dos cuentas del tren
  // índice 0: la que abre el nivel 2; 1: la que abre el 3
  misiones:{
    enfermeria:[
      {de:"medica",nombre:"Turno de noche",
        pide:"Con una camilla y vendas no hago milagros. En la clínica de urgencia de 5 de Abril quedó un esterilizador. Tráiganme lo que falta para echarlo a andar.",
        pasos:[
          {t:"junta",dice:"Eso es. Ahora el esterilizador, en Procedimientos. Hace ruido: que alguien cuide la puerta.",que:[
            {id:"instrumental",nombre:"INSTRUMENTAL",prop:"botiquin",x:97.45,y:0.2,z:45.4,giro:-1.57,ola:2,sale:[[97.8,23.4],[90.6,27],[115.4,27.4]]},
            {id:"bateria",nombre:"BATERÍA DEL EQUIPO DE RAYOS",prop:"bateria",x:96.4,y:0.2,z:42,giro:-1.57},
            {id:"agua",nombre:"AGUA DESTILADA",prop:"bidones",x:96.4,y:0.2,z:30.3,giro:0,ola:3,sale:[[110.6,39.4],[72.6,11.4],[97.8,47.4]]}]},
          {t:"aguanta",nombre:"PRENDER EL ESTERILIZADOR",prop:"compresor",x:97.85,y:0.2,z:38.45,giro:-1.57,r:14,dura:45,n:4,sale:[[99.4,18.2],[85.4,27.4],[109.8,28.2]],
            dice:"Está subiendo la presión. No lo dejen solo.",listo:"Listo, ya está frío. Tráiganmelo, y vuelvan enteros."}],
        fin:"Mira qué brillo. Con esto coso sin pedir perdón. Denme los materiales y armo la sala.",da:{antibiot:2,venda:3}},
      {de:"medica",nombre:"Cadena de frío",
        pide:"La infección se cura con suero, y el suero vive en frío. En el centro médico de Chacabuco, donde yo trabajaba, quedó todo guardado. El refrigerador está en la urgencia de City Point.",
        pasos:[
          {t:"junta",dice:"No los agiten. Falta el refrigerador: la urgencia de City Point. Hay que dejarlo enfriar antes de moverlo.",que:[
            {id:"suero",nombre:"SUERO DE LA FARMACIA",prop:"suero",x:-14.2,y:0.15,z:-163.6,giro:0,ola:3,sale:[[5.4,-168.6],[-7,-135.8],[-20.6,-176.2]],tipos:["apretados","atrasado","balon"]},
            {id:"ampollas",nombre:"AMPOLLAS",prop:"remedios",x:-32.5,y:0.15,z:-164.4,giro:0,ola:2,sale:[[-7.4,-163],[-63.4,-164.6],[-12.6,-183]]},
            {id:"fichas",nombre:"FICHAS DE PACIENTES",prop:"archivador",x:-47.6,y:0.15,z:-131.65,giro:1.57,ola:3,sale:[[-51.4,-165.8],[-59.4,-166.2],[-60.6,-141]]}]},
          {t:"aguanta",nombre:"PRENDER EL REFRIGERADOR",prop:"generador",x:-58,y:0.15,z:-90,giro:0,esc:0.5,r:14,dura:60,n:5,sale:[[-88.2,-93],[-87.8,-100.6],[-98.2,-95]],tipos:["apretados","atrasado","balon"],
            dice:"Tiene que llegar a cuatro grados. Aguanten.",listo:"Cuatro grados. Tráiganlo cerrado, por lo que más quieran."}],
        fin:"Perdí a mucha gente por no tener esto. Hoy no. Denme los materiales y lo conecto.",da:{antibiot:4,antidoto:2}}
    ],
    taller:[
      {de:"mecanico",nombre:"Fuerza bruta",
        pide:"¿Querí balas? Necesito prensa, y la prensa quiere motor: quedó uno en los talleres donde me encontraron. Las matrices, en el local de teléfonos del mall chico. Los fusibles, en las cajas de la oficina del agua. Con eso despertamos el generador del teatro, ¡ese es una joya!",
        pasos:[
          {t:"junta",dice:"¡Buena! Ahora el generador: está en la boletería del teatro, al fondo del pasillo blanco que da a Chacabuco. Pruébenlo ahí mismo, no me traigan un cacho.",que:[
            {id:"motor",nombre:"MOTOR DE PRENSA",prop:"compresor",x:44.05,y:0.2,z:95.55,giro:1.57,ola:5,tipos:["apretados","atrasado","atrasado"],sale:[[66.2,93.4],[13.8,90.6],[61.8,101.4]]},
            {id:"matrices",nombre:"MATRICES",prop:"herramientas",x:-51.33,y:0.15,z:-77.08,giro:-1.57,ola:4,tipos:["atrasado","apretados","manoteo"],sale:[[-73.4,-75.4],[-39.4,-67.4],[-58.6,-63.8]]},
            {id:"fusibles",nombre:"FUSIBLES",prop:"fusibles",x:192.22,y:0.15,z:-52.71,giro:1.57,ola:4,tipos:["apretados","atrasado"],sale:[[187,-28.6],[179,-29],[204.2,-29]]}]},
          {t:"aguanta",nombre:"PRENDER EL GENERADOR",prop:"generador",x:47.4,y:0.2,z:-186.15,giro:0,esc:0.5,r:14,dura:50,olas:[["apretados","atrasado","atrasado","apretados","atrasado"],["atrasado","apretados","manoteo","atrasado","apretados","atrasado"],["apretados","atrasado","atrasado","apretados","manoteo","atrasado","apretados","atrasado"]],sale:[[31.8,-191.4],[55.8,-198.6],[31.8,-202.2]],
            dice:"¡Escúchalo, escúchalo! Ya, pero que no se lo coman.",listo:"¡Parejito! Tráiganlo, que yo despejo el banco."}],
        fin:"Con esto la chatarra sale con punta. Pásenme los materiales y lo dejo andando.",da:{polvora:6,scrap:10}},
      {de:"mecanico",nombre:"Medio milímetro",
        pide:"Para miras y silenciadores hay que medir fino. En la bóveda del banco hay un torno chico, y en el juzgado guardan armas de evidencia. Yo no dije nada.",
        pasos:[
          {t:"junta",dice:"Falta la caja del juzgado. Hay que cortarla, y el corte se escucha en todo Maipú.",que:[
            {id:"torno",nombre:"TORNO CHICO",prop:"taller",x:212.04,y:0.15,z:-131.53,giro:3.14,ola:3,sale:[[203,-151.4],[222.2,-143],[197.4,-147]]},
            {id:"lentes",nombre:"LENTES",prop:"cajon",x:308.5,y:0.3,z:-90.7,giro:1.57,ola:2,sale:[[293,-75.8],[297,-101.4],[322.6,-98.2]]},
            {id:"acero",nombre:"ACERO BUENO",prop:"carrete",x:257.5,y:0.2,z:-93.5,giro:1.57,ola:3,sale:[[251.4,-112.2],[251,-71],[236.2,-99.4]],tipos:["apretados","atrasado","balon"]}]},
          {t:"aguanta",nombre:"CORTAR LA CAJA DE EVIDENCIAS",prop:"cajafuerte",x:370.95,y:0.2,z:-179.02,giro:3.14,r:14,dura:60,n:6,sale:[[391.4,-170.6],[391,-163],[405,-181.8]],
            dice:"Despacio con el disco. ¡Despacio! Ya, dale no más.",listo:"¡Se abrió! Saquen todo y vuelvan calladitos."}],
        fin:"Mi tío lloraría si viera esto. Pásenme los materiales y armo la mesa fina.",da:{polvora:8,plates:1}}
    ],
    anden:[
      {de:"maquinista",nombre:"Vía libre",
        pide:"El tren anda, pero anda a ciegas. Necesito aceite, los planos de la línea y un cambio de vía. Y bencina: cerca de la Plaza hay un estanque con bomba.",
        pasos:[
          {t:"junta",dice:"Muy bien, jóvenes. Ahora la bomba de bencina. Es ruidosa, así que uno llena y los demás miran.",que:[
            {id:"aceite",nombre:"ACEITE",prop:"bidones",x:194.41,y:0.15,z:-62.57,giro:3.14,ola:2,sale:[[183,-48.6],[181.8,-69],[189.4,-45.4]]},
            {id:"planos",nombre:"PLANOS DE LA LÍNEA",prop:"bitacora",x:306.05,y:0.3,z:-93.6,giro:0,ola:3,sale:[[326.2,-83.8],[295.4,-105.8],[296.2,-79]]},
            {id:"cambio",nombre:"PALANCA DE CAMBIO",prop:"palanca",x:232.74,y:0.2,z:-92.3,giro:1.57,ola:2,sale:[[251.8,-77.8],[231.4,-70.6],[231.8,-107]]}]},
          {t:"aguanta",nombre:"BOMBEAR LA BENCINA",prop:"combustible",x:190.19,y:0.2,z:-111.66,giro:-1.57,r:14,dura:50,n:5,sale:[[171.8,-119],[180.2,-97.4],[203,-117.8]],
            dice:"Va subiendo. Treinta años esperando pasajeros, puedo esperar esto.",listo:"Estanque lleno. Vuelvan con cuidado, por favor."}],
        fin:"Con esto llego hasta la otra estación. Denme los materiales y engancho el carro.",da:{bencina:2}},
      {de:"maquinista",nombre:"Voz en el túnel",
        pide:"Más allá de Del Sol hay gente que comercia, pero no abren si uno no avisa. Necesito una radio que atraviese la tierra. En el juzgado y en el Mercado quedan piezas.",
        pasos:[
          {t:"junta",dice:"Falta probarla. Arriba, en el Mercado, donde la señal es limpia. Hagan una llamada larga.",que:[
            {id:"radio",nombre:"RADIO DEL JUZGADO",prop:"radio",x:386.64,y:0.2,z:-182.15,giro:0,ola:3,sale:[[398.2,-165.4],[371,-168.2],[399.4,-173.8]]},
            {id:"baterias",nombre:"BATERÍAS",prop:"bateria",x:365,y:0.2,z:-225.91,giro:0,ola:3,sale:[[385,-212.2],[347.4,-214.2],[362.6,-200.6]]},
            {id:"antena",nombre:"CABLE DE ANTENA",prop:"carrete",x:301.75,y:0.2,z:-136.6,giro:3.14,ola:2,sale:[[310.2,-117],[315.4,-154.6],[325.4,-129.8]],tipos:["apretados","atrasado","balon"]}]},
          {t:"aguanta",nombre:"LLAMAR A LA OTRA ESTACIÓN",prop:"electronica",x:331.27,y:0.2,z:-272.71,giro:1.57,r:14,dura:60,n:6,sale:[[350.6,-287],[309.4,-267.4],[337,-286.6]],
            dice:"Aquí Plaza de Maipú. Aquí Plaza de Maipú. Sigan llamando.",listo:"Contestaron. Contestaron, jóvenes. Bajen a contarme."}],
        fin:"Creí que éramos los únicos. Denme los materiales y salgo con el carro grande.",da:{bencina:2,circuit:6}}
    ]
  }
};
// el tablero de misiones, al borde del mando y mirando a la mesa del mapa (tablero.js): dónde se usa y dónde está parado
CONFIG.tablero={x:51.6,y:-6.85,z:-54.1,r:1.8,pie:{x:51.6,z:-53.05,giro:Math.PI}};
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
