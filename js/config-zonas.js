/* Metrorunners · js/config-zonas.js — números, lugares y frases de las zonas de PM-01 y de las misiones que abren sus niveles (reglas en js/juego/zonas.js).
   Regla: la misión de la persona a cargo abre el nivel que sigue, el alijo lo paga y cada nivel cambia cómo se ve la zona (metro-niveles.js) y qué hace.
   Una misión son pasos en orden, y al final se vuelve donde quien la pidió:
     junta    recoger todos los puntos de "que", en cualquier orden. ola: cuántas Pesadillas despierta ese punto
     aguanta  prender algo con E y quedarse cerca "dura" s mientras llegan oleadas. Si se van todos, se apaga y hay que prenderlo de nuevo
   prop: mueble que se ve (modelos/prop_*.glb) · sale: por dónde llegan. Todos los puntos están a ras de calle: tests/zonas.js revisa que se llegue a pie.
   Script clásico: va justo después de config.js. */
"use strict";
CONFIG.zonas={
  xp:260,                                  // para toda la sala, al terminar una misión
  tipos:["apretados","atrasado","balon"],  // las que llegan
  porJugador:1,                            // más por compañero en cada oleada
  cadaOla:14, solo:12, correa:70,          // s entre oleadas · s sin nadie cerca para que se apague · m que persiguen
  /* qué hace cada zona nueva, un valor por nivel (js/juego/zonas-uso.js). cuesta: lo que se gasta del alijo para llegar a ese nivel */
  habitaciones:{                           // descansar en una litera: el filtro se gasta más lento afuera
    camas:[[48.3,-100.7],[50.9,-100.7],[53.5,-100.7],[56.1,-100.7]],y:-6.85,r:1.3,
    aire:[0.9,0.8,0.7], dura:[600,900,1200], // cuánto se gasta (1: normal) · s que dura, contados afuera
    cuesta:[null,{abrigo:2,scrap:15},{abrigo:3,herram:1,scrap:25}]},
  anden:{                                  // don Washington sale en el tren a buscar suministros y vuelve solo
    pide:{bencina:1}, espera:[360,300,240], // s que se demora
    trae:[{scrap:14,conservas:1,b9:30},{scrap:22,circuit:4,conservas:2,venda:2,c12:12},{scrap:30,circuit:8,conservas:3,antibiot:2,herram:1,polvora:6}],
    cuesta:[null,{herram:1,circuit:4,scrap:20},{portatil:1,circuit:10,scrap:30}]},
  huerto:{                                 // crece solo mientras se juega, y se cosecha con E
    x:52.9,y:-6.85,z:-33.2,r:2, madura:[600,540,480],
    trae:[{conservas:2},{conservas:3,venda:2},{conservas:4,venda:3,antibiot:1}],
    cuesta:[null,{circuit:4,scrap:15},{herram:1,circuit:8,scrap:25}]},
  tic:20,                                  // s entre dos cuentas del tren y del huerto
  // índice 0: la que abre el nivel 2; 1: la que abre el 3
  misiones:{
    enfermeria:[
      {de:"medica",nombre:"Turno de noche",
        pide:"Con una camilla y vendas no hago milagros. En la clínica de urgencia de 5 de Abril quedó un esterilizador. Tráiganme lo que falta para echarlo a andar.",
        pasos:[
          {t:"junta",dice:"Eso es. Ahora el esterilizador, en Procedimientos. Hace ruido: que alguien cuide la puerta.",que:[
            {id:"instrumental",nombre:"INSTRUMENTAL",prop:"botiquin",x:97,y:0.2,z:46,giro:-1.57,ola:2},
            {id:"bateria",nombre:"BATERÍA DEL EQUIPO DE RAYOS",prop:"bateria",x:97,y:0.2,z:42,giro:-1.57},
            {id:"agua",nombre:"AGUA DESTILADA",prop:"bidones",x:96.4,y:0.2,z:30.3,giro:0,ola:3}]},
          {t:"aguanta",nombre:"PRENDER EL ESTERILIZADOR",prop:"compresor",x:97.1,y:0.2,z:38,giro:-1.57,r:14,dura:45,n:4,sale:[[97,21],[85,24],[109,24]],
            dice:"Está subiendo la presión. No lo dejen solo.",listo:"Listo, ya está frío. Tráiganmelo, y vuelvan enteros."}],
        fin:"Mira qué brillo. Con esto coso sin pedir perdón. Denme los materiales y armo la sala.",da:{antibiot:2,venda:3}},
      {de:"medica",nombre:"Cadena de frío",
        pide:"La infección se cura con suero, y el suero vive en frío. En el centro médico de Chacabuco, donde yo trabajaba, quedó todo guardado. El refrigerador está en la urgencia de City Point.",
        pasos:[
          {t:"junta",dice:"No los agiten. Falta el refrigerador: la urgencia de City Point. Hay que dejarlo enfriar antes de moverlo.",que:[
            {id:"suero",nombre:"SUERO DE LA FARMACIA",prop:"suero",x:-12.7,y:0.15,z:-163.9,giro:0,ola:3},
            {id:"ampollas",nombre:"AMPOLLAS",prop:"remedios",x:-32.8,y:0.15,z:-162.9,giro:0,ola:2},
            {id:"fichas",nombre:"FICHAS DE PACIENTES",prop:"archivador",x:-46.4,y:0.15,z:-131.2,giro:0,ola:3}]},
          {t:"aguanta",nombre:"PRENDER EL REFRIGERADOR",prop:"generador",x:-58,y:0.15,z:-90,giro:0,r:14,dura:60,n:5,sale:[[-46,-98],[-70,-98],[-58,-104]],
            dice:"Tiene que llegar a cuatro grados. Aguanten.",listo:"Cuatro grados. Tráiganlo cerrado, por lo que más quieran."}],
        fin:"Perdí a mucha gente por no tener esto. Hoy no. Denme los materiales y lo conecto.",da:{antibiot:4,antidoto:2}}
    ],
    taller:[
      {de:"mecanico",nombre:"Fuerza bruta",
        pide:"¿Quieres balas? Necesito prensa, y la prensa quiere motor. Quedó uno en los talleres donde me encontraron. ¡Y el generador del teatro, ese es una joya!",
        pasos:[
          {t:"junta",dice:"¡Buena! Ahora el generador, en la boletería del teatro. Pruébenlo ahí mismo, no me traigan un cacho.",que:[
            {id:"motor",nombre:"MOTOR DE PRENSA",prop:"compresor",x:46,y:0.2,z:96,giro:0.4,ola:3},
            {id:"matrices",nombre:"MATRICES",prop:"herramientas",x:-50.88,y:0.15,z:-75.58,giro:0,ola:2},
            {id:"fusibles",nombre:"FUSIBLES",prop:"fusibles",x:193.57,y:0.15,z:-53.16,giro:0,ola:2}]},
          {t:"aguanta",nombre:"PRENDER EL GENERADOR",prop:"generador",x:48.9,y:0.2,z:-186.3,giro:0,r:14,dura:50,n:5,sale:[[31,-191],[67,-175],[30,-179]],
            dice:"¡Escúchalo, escúchalo! Ya, pero que no se lo coman.",listo:"¡Parejito! Tráiganlo, que yo despejo el banco."}],
        fin:"Con esto la chatarra sale con punta. Pásenme los materiales y lo dejo andando.",da:{polvora:6,scrap:10}},
      {de:"mecanico",nombre:"Medio milímetro",
        pide:"Para miras y silenciadores hay que medir fino. En la bóveda del banco hay un torno chico, y en el juzgado guardan armas de evidencia. Yo no dije nada.",
        pasos:[
          {t:"junta",dice:"Falta la caja del juzgado. Hay que cortarla, y el corte se escucha en todo Maipú.",que:[
            {id:"torno",nombre:"TORNO CHICO",prop:"taller",x:212.94,y:0.15,z:-132.13,giro:0,ola:3},
            {id:"lentes",nombre:"LENTES",prop:"cajon",x:308.2,y:0.3,z:-90.7,giro:0,ola:2},
            {id:"acero",nombre:"ACERO BUENO",prop:"carrete",x:257.58,y:0.2,z:-95.98,giro:0,ola:3}]},
          {t:"aguanta",nombre:"CORTAR LA CAJA DE EVIDENCIAS",prop:"cajafuerte",x:369.15,y:0.2,z:-178.27,giro:0,r:14,dura:60,n:6,sale:[[380,-159],[367,-159],[354,-186]],
            dice:"Despacio con el disco. ¡Despacio! Ya, dale no más.",listo:"¡Se abrió! Saquen todo y vuelvan calladitos."}],
        fin:"Mi tío lloraría si viera esto. Pásenme los materiales y armo la mesa fina.",da:{polvora:8,plates:1}}
    ],
    habitaciones:[
      {de:"cocinera",nombre:"Ropa de cama",
        pide:"Aquí duermen con los zapatos puestos, como perros. Tráiganme género, frazadas y una cocina para temperar. Lo demás lo pongo yo.",
        pasos:[
          {t:"junta",dice:"Qué lindas frazadas. Ahora la cocina de mi local, en el Mercado. Pruébenla antes de cargarla.",que:[
            {id:"telon",nombre:"GÉNERO DEL TEATRO",prop:"bolso",x:62.6,y:0.2,z:-186.3,giro:0,ola:2},
            {id:"frazadas",nombre:"FRAZADAS",prop:"maletas",x:234.85,y:0.2,z:-281.3,giro:0,ola:2},
            {id:"toallas",nombre:"TOALLAS DE LA PISCINA",prop:"baul",x:247.9,y:0.2,z:-242,giro:0,ola:3}]},
          {t:"aguanta",nombre:"PRENDER LA COCINA DE ROSA",prop:"estufa",x:319.11,y:0.2,z:-228.09,giro:0,r:14,dura:45,n:5,sale:[[304,-221],[303,-233]],
            dice:"Se demora en agarrar. Ténganle paciencia, y ojo con la puerta.",listo:"Ahí está, tira parejo. Vuelvan con ella, que hace frío."}],
        fin:"Ahora sí parece casa. Denme los materiales y hago las camas.",da:{conservas:2,energy:2}},
      {de:"cocinera",nombre:"Una cama para cada uno",
        pide:"El que no duerme se equivoca, y aquí equivocarse es morirse. Quiero colchones de verdad, y el calefactor de la biblioteca.",
        pasos:[
          {t:"junta",dice:"Falta el calefactor, en la biblioteca. Déjenlo andar un rato, que esos aparatos engañan.",que:[
            {id:"abrigos",nombre:"ROPA GRUESA",prop:"bolso",x:-12.7,y:0.15,z:-143.4,giro:0,ola:3},
            {id:"colchones",nombre:"COLCHONES",prop:"camaperro",x:-51.42,y:0.15,z:-67.12,giro:0,ola:3},
            {id:"cortinas",nombre:"CORTINAS",prop:"maletas",x:182.56,y:0.15,z:-145.16,giro:0,ola:2}]},
          {t:"aguanta",nombre:"PROBAR EL CALEFACTOR",prop:"clima",x:194.37,y:0.15,z:-174.73,giro:0,r:14,dura:55,n:6,sale:[[202,-160],[190,-158],[176,-164]],
            dice:"Suena feo, pero calienta. No se me vayan.",listo:"Calentito. Vengan, que les tengo un plato servido."}],
        fin:"Yo crié a cuatro en una pieza. Esto es un palacio. Denme los materiales.",da:{conservas:3,medkit:1}}
    ],
    anden:[
      {de:"maquinista",nombre:"Vía libre",
        pide:"El tren anda, pero anda a ciegas. Necesito aceite, los planos de la línea y un cambio de vía. Y bencina: cerca de la Plaza hay un estanque con bomba.",
        pasos:[
          {t:"junta",dice:"Muy bien, jóvenes. Ahora la bomba de bencina. Es ruidosa, así que uno llena y los demás miran.",que:[
            {id:"aceite",nombre:"ACEITE",prop:"bidones",x:195.46,y:0.15,z:-63.17,giro:0,ola:2},
            {id:"planos",nombre:"PLANOS DE LA LÍNEA",prop:"bitacora",x:304.1,y:0.3,z:-93,giro:0,ola:3},
            {id:"cambio",nombre:"PALANCA DE CAMBIO",prop:"palanca",x:234.09,y:0.2,z:-92.75,giro:0,ola:2}]},
          {t:"aguanta",nombre:"BOMBEAR LA BENCINA",prop:"combustible",x:188.69,y:0.2,z:-112.11,giro:0,r:14,dura:50,n:5,sale:[[171,-111],[175,-99],[175,-123]],
            dice:"Va subiendo. Treinta años esperando pasajeros, puedo esperar esto.",listo:"Estanque lleno. Vuelvan con cuidado, por favor."}],
        fin:"Con esto llego hasta la otra estación. Denme los materiales y engancho el carro.",da:{bencina:2}},
      {de:"maquinista",nombre:"Voz en el túnel",
        pide:"Más allá de Del Sol hay gente que comercia, pero no abren si uno no avisa. Necesito una radio que atraviese la tierra. En el juzgado y en el Mercado quedan piezas.",
        pasos:[
          {t:"junta",dice:"Falta probarla. Arriba, en el Mercado, donde la señal es limpia. Hagan una llamada larga.",que:[
            {id:"radio",nombre:"RADIO DEL JUZGADO",prop:"radio",x:384.84,y:0.2,z:-181.85,giro:0,ola:3},
            {id:"baterias",nombre:"BATERÍAS",prop:"bateria",x:364.7,y:0.2,z:-226.96,giro:0,ola:3},
            {id:"antena",nombre:"CABLE DE ANTENA",prop:"carrete",x:301.75,y:0.2,z:-138.1,giro:0,ola:2}]},
          {t:"aguanta",nombre:"LLAMAR A LA OTRA ESTACIÓN",prop:"electronica",x:332.77,y:0.2,z:-271.66,giro:0,r:14,dura:60,n:6,sale:[[344,-288],[353,-280],[332,-289]],
            dice:"Aquí Plaza de Maipú. Aquí Plaza de Maipú. Sigan llamando.",listo:"Contestaron. Contestaron, jóvenes. Bajen a contarme."}],
        fin:"Creí que éramos los únicos. Denme los materiales y salgo con el carro grande.",da:{bencina:2,circuit:6}}
    ],
    huerto:[
      {de:"hortelana",nombre:"Tierra buena",
        pide:"Estas bandejas están muertas de sed. Tráiganme tierra, abono y una manguera. Y el agua: la bomba de la piscina todavía sirve.",
        pasos:[
          {t:"junta",dice:"Huele bien esa tierra. Ahora la bomba, en la piscina. Ceba lento, no la apuren.",que:[
            {id:"tierra",nombre:"TIERRA DE HOJA",prop:"sacos",x:231.4,y:0.2,z:-241,giro:0,ola:3},
            {id:"abono",nombre:"ABONO",prop:"cajon",x:-91.82,y:0.15,z:-54.98,giro:0,ola:2},
            {id:"manguera",nombre:"MANGUERA",prop:"redhumeda",x:-12.81,y:0.15,z:-52.18,giro:0,ola:2}]},
          {t:"aguanta",nombre:"CEBAR LA BOMBA",prop:"estanque",x:248.3,y:0.2,z:-250.7,giro:0,r:14,dura:50,n:5,sale:[[246,-231],[231,-256],[257,-236]],
            dice:"Ya viene el agua. Cuídenla como a una guagua.",listo:"¡Salió clarita! Llenen lo que puedan y vuelvan."}],
        fin:"Mañana ya van a ver verde. Denme los materiales y pongo el riego.",da:{conservas:2,venda:2}},
      {de:"hortelana",nombre:"Semilla vieja",
        pide:"La semilla de sobre da una vez y se muere. Yo quiero de la antigua, y hierbas de remedio. En el Mercado y en Chacabuco había. Y luz, que aquí abajo no hay sol.",
        pasos:[
          {t:"junta",dice:"Eso vale más que el oro. Faltan las lámparas. Prueben que aguanten encendidas.",que:[
            {id:"semillas",nombre:"SEMILLA ANTIGUA",prop:"viveres",x:341.91,y:0.2,z:-227.52,giro:0,ola:3},
            {id:"hierbas",nombre:"HIERBAS DE REMEDIO",prop:"despensa",x:-12.7,y:0.15,z:-163.9,giro:0,ola:3},
            {id:"libro",nombre:"LIBRO DE CULTIVOS",prop:"bitacora",x:210.83,y:0.15,z:-173.61,giro:0,ola:2}]},
          {t:"aguanta",nombre:"PROBAR LAS LÁMPARAS",prop:"foco",x:257.58,y:0.2,z:-95.98,giro:0,r:14,dura:60,n:6,sale:[[256,-79],[256,-113],[243,-104]],
            dice:"Con esa luz crece hasta la pena. No las dejen solas.",listo:"Aguantaron. Traíganlas envueltas."}],
        fin:"Mi mamá sembraba en tarros de leche. Esto le habría gustado. Denme los materiales.",da:{antibiot:2,conservas:3}}
    ]
  }
};
/* las dos personas que faltaban. Don Washington llega al terminar «Último turno» (conductor.js) y su cuerpo lo pone conductor-vista.js */
Object.assign(CONFIG.oficios,{
  maquinista:{nombre:"Don Washington",oficio:"maquinista",...CONFIG.conductor.don.casa,cuerpo:"ingeniero",traje:1,propio:true,
    saluda:"Buenas. Próxima estación, donde haga falta.",
    cambia:[{da:{scrap:20},por:{joyas:1}},{da:{conservas:2},por:{b9:40}}],encargos:[]},
  // Elba Tapia, 59: tenía una parcela en Rinconada y vendía verdura en la feria. Le habla a las matas más que a la gente
  hortelana:{nombre:"Elba",oficio:"hortelana",x:54.6,y:-6.85,z:-36.2,giro:1.57,cuerpo:"medica",traje:1,
    saluda:"No pisen ahí, que está sembrado. Bueno, casi.",
    cambia:[{da:{venda:2},por:{conservas:1}},{da:{antibiot:1},por:{conservas:3}},{da:{conservas:2},por:{bencina:1}}],
    encargos:[{txt:"Libros y circuitos para el riego",pide:{libros:2,circuit:4},da:{conservas:3,antibiot:1},xp:180},
      {txt:"Abrigo para las noches abajo",pide:{abrigo:2,scrap:10},da:{antidoto:1,conservas:3},xp:200}]}
});
CONFIG.rescates.quienes.hortelana={x:45.85,y:0.3,z:-354.1,giro:0,n:6,tipos:["apretados","atrasado","balon"],sale:[[30,-348],[65,-365],[29,-360]],
  pide:"Al norte, pasado el teatro, alguien riega un patio todas las mañanas. Se llama Elba y sabe hacer crecer cosas. La necesitamos.",
  ve:"Shhh. Las matas se asustan. ¡Uy, y ellos también!", va:"Déjenme llevar la semilla. Ya, los sigo."};
