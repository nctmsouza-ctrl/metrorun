/* Metrorunners · js/config-encargos.js — los encargos de Catalina y Nacho: uno a la vez cada uno, en este orden, y una vez por partida.
   Regla: no se pagan con materiales del alijo. Cada uno es una cosa concreta que está en un lugar real, y se consigue de una forma que ningún otro repite (modo; reglas en js/juego/encargos.js).
     txt: el nombre · pide: lo que dice quien lo encarga · regla: qué hay que hacer, en una frase, ya en el lugar · cuida: lo que hay que cuidar al traerlo · halla: lo que dice por radio al tenerlo · trae: lo que hay que llevarle · fin: al recibirlo · da y xp: el pago, al alijo y para toda la sala
   Los puntos salen del mapa real y cumplen lo mismo que los de config-zonas.js (tests/zonas.js). Script clásico: va después de config-pendientes.js. */
"use strict";
CONFIG.encargos={
  r:2, llega:34, lejos:95,       // m para tomar algo · m a los que aparece lo que hay en el lugar · m a los que se va, si todos se alejaron
  modos:{
    rastro:{ve:24,n:3,zona:36},                        // a cuántos m del final aparece él · cuántas llegan al tomar la caja · m del círculo del mapa
    letras:{traba:3.5,ruido:34,n:2},                   // s que queda trabado el cajón equivocado · a cuántos m chirría · cuántas vienen
    derrama:{desde:2.9,bota:0.02,salto:0.05,pide:0.35,lleno:0.75,avisa:0.5}, // m/s sin que se derrame (caminando y agachado se va por debajo) · parte del bidón por s y por m/s de más · por cada salto · lo mínimo que sirve · con cuánto se gana el extra · bajo cuánto avisa
    corriente:{viva:2.6,chispa:0.6,muerta:1.9,gracia:0.25,dano:22,ruido:30,n:2}, // s con corriente · s de chispas antes de que vuelva · s sin corriente · s de perdón al volver · vida que quita · m a los que suena · cuántas vienen con el segundo y el cuarto
    clavadas:{tipos:["atrasado","atrasado","atrasado"],otras:2,zona:38}  // las que traen un arma clavada · cuántas más andan con ellas · m del círculo del mapa
  },
  lista:{
    medica:[
      {id:"antibioticos",modo:"rastro",txt:"Los antibióticos de la farmacia",trae:"la caja de antibióticos",da:{antidoto:1,medkit:2},xp:180,
        pide:"Quedaba una caja de antibióticos en la farmacia del mall chico, la que da a la calle. Alguien llegó antes. Vean si dejó alguno.",
        regla:"Revisen la caja de remedios. Si está vacía, sigan por el suelo las que se cayeron.",
        halla:"¿Tres menos? Entonces alcanzó a darle tres. Tráiganme el resto.",
        fin:"Siete. Con esto salvo a dos. Él quiso salvar a uno, y no está mal.",
        deja:{nombre:"REVISAR LA CAJA",lugar:"la farmacia del mall chico",puerta:[-11.8,-76.4,"Es el local de la calle donde dice FARMACIA, entre las carpas."],x:-13.08,y:0.15,z:-79,giro:-1.35},
        cajas:[[-13.6,-80.4],[-12.6,-83.4],[-11.4,-88.2],[-11.9,-94],[-10.9,-100.2],[-10.3,-106.4],[-11.2,-112.6],[-11.8,-118.4],[-11.3,-123.2],[-13.4,-125.2]],
        iba:{nombre:"TOMAR LOS ANTIBIÓTICOS",lugar:"la tienda de ropa infantil",prop:"mesita",x:-14.2,y:0.15,z:-121.7,giro:3.14},
        cuna:{x:-15.35,y:0.15,z:-121.95,giro:3.14}},
      {id:"fichas",modo:"letras",txt:"Tres fichas de Urgencias",trae:"las tres fichas",da:{antidoto:2,medkit:2},xp:220,
        pide:"Tengo tres enfermos y no sé a qué son alérgicos. Sus fichas quedaron en Urgencias, al sur. Están por apellido, como siempre.",
        regla:"Ahí sale un apellido: abran el cajón que tiene su letra.",
        halla:"¿Están las tres? No las lean. Eso es de ellos.",
        fin:"Uno era alérgico a lo que le iba a poner mañana. Gracias. De verdad.",
        deja:{nombre:"FICHAS",lugar:"Urgencias, al sur",puerta:[147.2,152,"Es donde dice URGENCIAS, entre los pilares celestes."]},
        muebles:[{id:"0",letras:"A – F",x:146.1,y:0.2,z:163.49,giro:3.14},{id:"1",letras:"G – L",x:145.475,y:0.2,z:163.49,giro:3.14},{id:"2",letras:"M – R",x:144.85,y:0.2,z:163.49,giro:3.14},{id:"3",letras:"S – Z",x:144.225,y:0.2,z:163.49,giro:3.14}],
        nombres:[["ARAYA","CÁRDENAS","ESPINOZA","FUENTES"],["GODOY","HUERTA","JARA","LEIVA"],["MARDONES","NÚÑEZ","PAILLÁN","RIQUELME"],["SEPÚLVEDA","TAPIA","VERGARA","ZÚÑIGA"]]}
    ],
    mecanico:[
      {id:"bencina",modo:"derrama",txt:"El bidón del tío",trae:"el bidón",da:{herram:1,circuit:8},extra:{bencina:1},xp:200,
        pide:"Mi tío dejó un bidón de bencina en el taller del sur. Está lleno y no tiene tapa. O sea, con calma, compadre.",
        regla:"Levanten el bidón y llévenlo caminando: no tiene tapa.",cuida:"Caminando: si corren o saltan, se derrama.",
        halla:"¡Ese es! Tiene su nombre puesto. Camínenlo despacito, que no queda más.",
        fin:"Mira, todavía huele a micro. Con esto echo a andar el compresor.",poca:"¿Y el resto? Con ese conchito no parte ni un encendedor. En el taller queda para rellenarlo.",
        peso:{nombre:"EL BIDÓN",la:"el bidón de bencina",kg:19,vel:0.82,asa:[0.165,0.13],baja:0},
        deja:{nombre:"BIDÓN DE BENCINA",lugar:"el taller del sur",puerta:[39,92,"Es el local de marcos verdes, sin vidrios, en el pasaje de locales."],x:36.35,y:0.2,z:97.6,giro:1.57}},
      {id:"tableros",modo:"corriente",txt:"Los tableros del galpón",trae:"los cuatro circuitos",da:{vest:1,polvora:6},xp:240,
        pide:"En el galpón del sur hay cuatro tableros con los circuitos buenos. Ojo, que les llega corriente. Va y viene. Cuando se apagan, metan la mano.",
        regla:"Saquen cada circuito con el tablero apagado. Si chispea, la corriente está por volver.",
        halla:"¿Los cuatro? ¿Y tienen todos los dedos? Buena.",
        fin:"Están impecables. Yo a esto le tenía más miedo que a las de afuera.",
        deja:{nombre:"TABLEROS",lugar:"el galpón del sur",puerta:[87.4,133.4,"Es el galpón largo de muro descascarado. La puerta está al medio."]},
        tableros:[{id:"0",x:76.45,y:0.2,z:136.6,giro:1.5708},{id:"1",x:76.45,y:0.2,z:142.4,giro:1.5708},{id:"2",x:87.54,y:0.2,z:128.25,giro:-1.5708},{id:"3",x:87.54,y:0.2,z:144.4,giro:-1.5708}]},
      {id:"armas",modo:"clavadas",txt:"Tres armas clavadas",trae:"las tres armas",da:{polvora:8,b9:30},xp:150,
        pide:"A unos runners se les acabaron las balas al sur de la plaza y las usaron de lanza. Las armas quedaron clavadas en ellas. Andan con eso puesto.",
        regla:"Tres Pesadillas llevan un arma clavada. Bótenlas y recojan lo que suelten.",
        halla:"¿Las tres? Tráiganlas como estén. Dobladas también me sirven.",
        fin:"Esta tiene una marca en la culata. Alguien la cuidaba. Yo la voy a cuidar también.",
        deja:{nombre:"ARMAS CLAVADAS",lugar:"la calle de los puestos, al sur de la plaza",x:92,y:0.15,z:57},
        armas:["carabina","bombeo","cerrojo"]}
    ]
  }
};
for(const o in CONFIG.encargos.lista)CONFIG.oficios[o].encargos=CONFIG.encargos.lista[o];
