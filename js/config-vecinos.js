/* Metrorunners · js/config-vecinos.js — las diez personas que viven en PM-01: cómo es cada una, dónde hace su vida y qué necesita la comunidad para seguir viva.
   Todo el tiempo va en días del juego (CONFIG.cielo.diaMinutos) y solo corre mientras alguien juega. Reglas en js/juego/vecinos.js.
   Script clásico: va después de config-gente.js. Se carga también en Node. */
"use strict";
CONFIG.vecinos={
  // cama: cuál es la suya (sitios.cama) · edad: nino, adulto, mayor · fragil: cuánto más rápido le hace mal [hambre, sed, aire] · de: a quién quiere (lo llora y lo busca) · gusta: lo que más hace · enfermo: con cuánto daño en los pulmones empieza
  gente:{
    eladio:  {cama:0,nombre:"Eladio Fuenzalida",edad:"mayor", fragil:[1.1,1.2,1.2],de:["amaro","herminia"],gusta:{compuerta:2,cartas:1.5}},
    norma:   {cama:3,nombre:"Norma Huerta",     edad:"adulto",fragil:[1,1,1],      de:["sonia"],gusta:{cocina:2.2}},
    sonia:   {cama:8,nombre:"Sonia Llanquileo", edad:"adulto",fragil:[1,1,1],      de:["norma","isidora"],gusta:{costura:2.2}},
    moises:  {cama:1,nombre:"Moisés Aravena",   edad:"adulto",fragil:[1,1,1.6],    de:["isidora"],gusta:{cocina:1.6},enfermo:0.5},
    isidora: {cama:5,nombre:"Isidora Aravena",  edad:"nino",  fragil:[1.15,1.2,1.2],de:["moises","amaro"],gusta:{luche:1.3}},
    amaro:   {cama:4,nombre:"Amaro Fuenzalida", edad:"nino",  fragil:[1.15,1.2,1.2],de:["eladio","isidora"],gusta:{luche:2}},
    renata:  {cama:7,nombre:"Renata Ibarra",    edad:"nino",  fragil:[1.05,1.1,1.1],de:["julieta"],gusta:{tablero:2.2}},
    julieta: {cama:6,nombre:"Julieta Ibarra",   edad:"nino",  fragil:[1.2,1.3,1.3],de:["renata"],gusta:{luche:1.2}},
    herminia:{cama:2,nombre:"Herminia Catril",  edad:"mayor", fragil:[1.15,1.2,1.3],de:["eladio"],gusta:{cartas:1.6,costura:1.2}},
    cristian:{cama:9,nombre:"Cristián Sandoval",edad:"adulto",fragil:[1,1,1],      de:[],gusta:{tablero:1.2,manivela:1.5}}
  },
  // lugares: cupo (tantos como sitios tenga, más abajo) · da: qué necesidad calma y cuánto por hora · quien: edades que lo usan (todas si falta) · hora: [desde, hasta] · dura: [mín, máx] en horas del juego
  lugares:{
    cama:     {cupo:10,da:{sueno:0.13},dura:[3,6]},
    mesa:     {cupo:6, da:{hambre:0.9,gente:0.05},hora:[6.5,22.5],dura:[0.4,0.8]},
    cocina:   {cupo:2, da:{oficio:0.5,gente:0.1},quien:["adulto","mayor"],hora:[7,21],dura:[1,2]},
    costura:  {cupo:2, da:{oficio:0.5},quien:["adulto","mayor"],hora:[8,22],dura:[1,2.5]},
    cartas:   {cupo:4, da:{gente:0.6,oficio:0.15},hora:[9,23],dura:[0.8,1.8]},
    luche:    {cupo:4, da:{gente:0.4,oficio:0.7},quien:["nino"],hora:[7,21],dura:[0.6,1.5]},
    compuerta:{cupo:1, da:{oficio:0.45},quien:["adulto","mayor"],dura:[1,2.5]},
    tablero:  {cupo:3, da:{oficio:0.4},hora:[6.5,23],dura:[0.4,1]},
    rincon:   {cupo:10,da:{gente:0.15,oficio:0.1},hora:[6.5,24],dura:[0.3,0.8]}, // sentarse a mirar pasar el rato
    manivela: {cupo:1, da:{oficio:0.4},quien:["adulto","mayor"],dura:[0.8,1.5]},
    velar:    {cupo:20,da:{gente:0.15},dura:[0.5,1.2]}, // de pie junto a la cama de quien murió
    reunion:  {cupo:0, da:{},dura:[0.3,0.8]} // la llegada (CONFIG.intro.llega): aquí nadie va por su cuenta
  },
  sube:{sueno:0.052,hambre:0.075,gente:0.09,oficio:0.14}, // cuánto crece cada necesidad por hora
  elige:3,        // elige al azar, con peso, entre las tantas mejores opciones: así no parecen relojes
  empieza:{comida:30,agua:20,aire:1},
  caja:10,        // raciones que trae una caja de conservas (una ración: una persona, un día)
  goteo:7,        // personas que alcanza a dar de beber por día la cañería rota, hasta que se hace «Agua»
  agua:40,        // cuánto cabe guardado
  ventilador:{gasta:0.12,arregla:0.35,gira:0.6}, // cuánto se gasta por día · cuánto devuelve un arreglo · parte del día que hay que girarlo para que el aire no baje
  mal:{hambre:0.26,sed:0.45,aire:0.24}, // daño por día sin nada de eso
  sana:0.55,      // lo que se recupera por día, si no le falta nada
  medica:2.2,     // con Catalina en la base se recupera así de más rápido
  sola:0.17,      // lo que empeora por día quien llegó enfermo, mientras no hay médica
  etapas:[0.3,0.6,0.85,1], // decaído, enfermo, grave, muere
  mueren:true,    // en false, lo peor que les pasa es quedar graves, en cama
  abre:6,         // Norma saca una caja de conservas del alijo cuando quedan menos raciones que estas
  correa:{scrap:8}, // lo que se gasta del alijo en arreglar el ventilador, y hasta cuánto de gastado no hace falta
  gastada:0.7,
  entre:0.7,      // días, por lo menos, entre una muerte y la siguiente: siempre queda tiempo de hacer algo
  duelo:2,        // días que dura la pena
  vela:1,         // días que queda en su cama, tapado, mientras los demás se despiden
  acompana:[0.3,1.1], // cuánto tira ir a acompañarlo: a cualquiera y a quien lo quería
  sillas:3        // las de la mesa que quedan vacías, a lo más
};
/* Dónde se pone cada uno en cada lugar: [x, z, giro, postura, alto del asiento]. El piso es CONFIG.vecinosVista.piso. El giro es hacia dónde mira: 0 es -z y pi/2 es -x.
   Los muebles son de js/mundo/metro-zonas.js: si uno se mueve, se mueve aquí. En las camas, x y z son el centro del colchón y el giro es hacia dónde queda uno sentado en el borde; el sexto número, hacia qué lado de z va la cabeza. */
CONFIG.vecinos.sitios=(()=>{
  const P=Math.PI,Q=P/2,pieza=i=>46.9+i*2.6;
  const S={
    cama:[...[0,1,2,3].map(i=>[pieza(i)+0.62,-101.12,-Q,"cama",0.49,1]),...[0,1,2,3].map(i=>[pieza(i)+2.12,-100.55,Q,"cama",0.13,-1]),[61.32,-97.7,Q,"cama",0.13,-1],[61.32,-95.4,Q,"cama",0.13,-1]],
    mesa:[[50,-81.62,P+0.15,"come",0.46],[52.3,-81.62,P+0.2,"come",0.46],[50.4,-79.53,0.2,"come",0.46],[51.7,-79.58,-0.15,"come",0.46],[53,-79.4,-0.35,"come",0.46],[48.98,-80.6,-Q+0.08,"come",0.46]],
    cocina:[[53.3,-81.44,Math.PI-0.05,"revuelve"],[52.05,-82.7,0.05,"cuenta"]],
    costura:[[52.7,-94.7,-0.3,"cose",0.46],[53.6,-95.9,Q,"cose",0.46]],
    cartas:[[47.25,-77.85,1.27,"naipes",0.46],[46.5,-76.15,0.2,"naipes",0.46],[45.2,-77.3,-Q,"naipes",0.48],[45.2,-76.55,-Q-0.35,"naipes",0.48]],
    luche:[[55.05,-74.05,Q,"luche"],[53.75,-73.3,0.1,"luche"],[52.35,-73.35,-0.15,"luche"],[54.2,-75.5,P-0.1,"luche"]],
    compuerta:[[60.95,-75.3,Q+0.35,"vigila"]],
    tablero:[[52.95,-54.35,P-0.55,"mira"],[50.4,-54.5,P+0.2,"mira"],[49.35,-54.3,P,"mira"]],
    rincon:[[47.85,-95.95,-Q,"sentado",0.48],[47.85,-94.45,-Q,"sentado",0.48],[54.35,-80.7,1.37,"sentado",0.46],[48.72,-64.75,-Q,"sentado",0.45],[48.72,-63.65,-Q,"sentado",0.45],[51.4,-96.9,P+0.2,"sentado",0.46],[45.2,-78.05,-Q,"sentado",0.48],[47.85,-95.2,-Q,"sentado",0.48],[50.2,-85.1,0.7,"mira"],[56.2,-79.3,1.2,"mira"]],
    manivela:[[56.05,-85.18,0.05,"gira"]],
    // de pie a los lados de las credenciales (0 a 7; al medio, libre: ahí va la cámara de quien las cuelga), junto al ventilador (8 a 10) y entre el vestidor y la compuerta (11 a 20), cada uno mirando a [x, z]
    reunion:[...[[48.15,-58.1],[48.2,-57.35],[48.6,-56.6],[51.85,-55.15],[51.95,-55.95],[51.95,-56.75],[52.0,-57.45],[47.35,-57.0]].map(q=>[...q,50.6,-58.6,"vela"]),
      ...[[58.35,-85.15],[57.35,-84.45],[55.7,-83.95]].map(q=>[...q,56.3,-86,"mira"]),
      ...[[59.55,-88.75],[59.35,-83.5],[59.45,-82.2],[59.3,-84.9],[58.85,-85.75],[59.6,-81.0],[60.05,-80.45],[58.9,-79.2],[59.7,-79.15],[59.3,-79.75]].map(q=>[...q,61,-88,"mira"])].map(([x,z,X,Z,como])=>[x,z,Math.atan2(x-X,z-Z),como])
  };
  S.velar=S.cama.flatMap(([x,z,g,,al,d])=>[0.42,-0.2].map(m=>[x-Math.sin(g)*(al>0.3?0.83:0.7),z+d*m,g+P,"vela"])); // dos por cama, en el mismo orden
  return S;
})();
// lo que se ve (js/juego/vecinos-vista.js y vecinos-poses.js)
CONFIG.vecinosVista={
  piso:-6.85,
  region:[45.9,-102.6,61.9,-52.6],celda:0.2,radio:0.25, // por dónde caminan: [x0, z0, x1, z1], m por casilla y m que se separan de las cosas
  anda:{nino:1.2,adulto:1.05,mayor:0.8},gira:3.4,        // m/s · rad/s
  sienta:{nino:0.9,adulto:1.15,mayor:1.7},acuesta:2.6,   // s en sentarse o pararse, y en acostarse o levantarse
  cede:0.75,          // m: si te paras en su camino, espera; después busca por dónde pasar
  mira:2.6,           // m: a esta distancia te mira
  miraTodos:9,        // y a esta, recién llegado de la calle o con el traje puesto
  lejos:13,           // m: más allá se mueven a menos cuadros por segundo
  detalle:0.5,        // hasta el doble de lejos se ven con su cara completa: con la liviana, un niño parecía un adulto chico
  almohada:-0.36,   // rad que le levanta la cabeza al acostado
  colchon:[0.72,1.86,0.13],ventilador:[57.2,-86.2], // [ancho, largo, alto] · [x, z]
  elastico:{en:[-0.224,0.742,-0.0055],mide:[1.05,0.02,0.0245],color:0x4a1c1e}, // el del alfiletero de Sonia, en la muñeca izquierda (m): dónde · ovalado, alto y radio
  cuello:{eladio:1.7,norma:1.2,sonia:1.8,moises:1.3,herminia:2,cristian:1.5,renata:3,isidora:3.1,amaro:3.7,julieta:3.5}, // cuánto se les acorta (en unidades del cuerpo): con el de un adulto parecían muñecos
  luche:{inicio:[54.6,-74.23],cuadros:[[54.06,-74.23,1],[53.65,-74.28,1],[53.23,-74.33,1],[52.81,-74.38,2],[52.4,-74.43,1],[51.98,-74.48,2],[51.55,-74.53,2]],salto:0.52,alto:0.15,pausa:1.4}, // los cuadros dibujados en el piso (metro-zonas.js) y con cuántos pies se pisan · s por salto · m · s entre turnos
  olla:[53.32,-6.024,-80.97],lata:[52.1,-6.24,-83.1],rueda:[56.15,-5.97,-85.76], // la olla abierta sobre la mesa, la conserva que revisan y el centro de la rueda del ventilador
  mesaOlla:[52.55,-80.6], // la olla grande, al medio de la mesa
  platos:[[50,-81.02],[52.3,-81.02],[50.4,-80.18],[51.7,-80.18],[53,-80.18],[49.58,-80.6]], // dónde está el tazón de cada puesto de la mesa
  costura:[[52.55,-95.42],[52.87,-95.95]],         // y la prenda de cada silla en que se cose
  niega:0.13,         // m que se separan de un colchón en el piso, para no pisarlo
  // cuando alguien muere (js/juego/vecinos-duelo.js)
  duelo:{
    lejos:9,                    // m: más cerca que esto y a la vista, nada cambia
    vela:[0.16,0.78],           // m desde el borde de la cama, y del centro hacia la cabecera
    charco:[1.3,0.55],           // lo que alumbra la vela en el suelo: [ancho en m, fuerza]
    pena:0.1,                   // rad que se les cae la espalda mientras dura la pena
    repite:1.5,                 // días antes de volver a avisar por la misma persona
    habla:["norma","eladio","herminia","cristian","moises","renata","isidora"], // quién avisa: el primero que pueda
    grave:{
      hambre:"{N} ya no se levanta. Es hambre. Si encuentran conservas, vuelvan hoy con ellas.",
      sed:"{N} ya no se levanta. Es sed. Lo que gotea esa cañería no alcanza para todos.",
      aire:"{N} ya no se levanta. Le falta el aire. Hay que arreglar el ventilador, y pronto.",
      pulmones:"{N} ya no se levanta. Son los pulmones, y aquí nadie sabe de eso. Traigan a alguien que sepa, y pronto."
    },
    muere:{
      nino:"{N} se nos fue. Todavía no sé cómo decírselo a los otros niños. Vengan a despedirse.",
      otro:"{N} se nos fue. Está en su cama. Si quieren despedirse, los esperamos."
    }
  },
  // lo que se nota cuando falta algo (js/juego/vecinos-falta.js)
  falta:{
    cajon:[51.03,-83.24],latas:45,             // [x, z] del cajón de conservas (metro-zonas.js) y las que caben: una por ración
    bidones:[[54.38,-83.42],[54.38,-83.14],[54.38,-82.86]], // [x, z] de cada bidón, sobre su tarima
    sobra:14,poco:0.3,                         // con menos raciones que estas el caldo baja, hasta esta parte
    seca:9,                                    // con menos agua que esta, Norma mide los tazones
    lento:[1,0.84,0.66,0.55],encorva:0.3,     // cuánto camina de rápido según la etapa · rad que se le cae la espalda estando grave
    hambre:0.2,guata:{cada:15,dura:6,alto:-0.24,saca:-0.17}, // rad de espalda caída con hambre · cada cuántos s se lleva la mano a la guata, cuántos la deja, y dónde respecto del pecho (m)
    tos:[0,24,13,9],sube:0.42,cada:0.44,       // s entre un acceso y otro según cómo están los pulmones · s en llevarse la mano a la boca · s entre toses
    voz:{nino:980,adulto:600,mayor:520},oye:13,chirrido:9, // tono de la tos, y a cuántos m se oyen la tos y la correa
    usa:[56.75,-85.35],                        // desde dónde se arregla el ventilador
    oido:3.2,entre:22,repite:0.5,              // m a los que te hablan · s entre una frase y otra · días antes de repetir la misma
    // de: quién · si: qué pasa (vefDice) · una: se dice una sola vez
    frases:[
      {de:"renata",si:"murio:julieta",una:true,dice:["No me hable. Usted sabía que estaba enferma.","Le guardé su comida todos los días. No bastaba con eso."]},
      {de:"julieta",si:"murio:renata",una:true,dice:["La Renata dijo que no se iba a ir sin mí."]},
      {de:"isidora",si:"murio:moises",una:true,dice:["Mi papá me hacía contar con él hasta que se le pasaba la tos. Anoche conté sola."]},
      {de:"moises",si:"murio:isidora",una:true,dice:["El enfermo era yo. Tenía que ser yo."]},
      {de:"amaro",si:"murio:eladio",una:true,dice:["Mi tata me enseñó a escuchar la compuerta. Ahora escucho yo."]},
      {de:"eladio",si:"murio:amaro",una:true,dice:["Yo ya viví harto. A mi nieto le quedaba todo."]},
      {de:"eladio",si:"murio:herminia",una:true,dice:["Nadie más me ganaba a las cartas."]},
      {de:"herminia",si:"murio:eladio",una:true,dice:["Eladio sabía quién venía por cómo pisaba. Ahora la compuerta está sola."]},
      {de:"norma",si:"murio:sonia",una:true,dice:["Con Sonia no hacía falta hablar. Bastaba sentarse al lado."]},
      {de:"norma",si:"silla",una:true,dice:["Serví un tazón de más. Lo di vuelta y lo dejé ahí."]},
      {de:"isidora",si:"papa",dice:["Mi papá tose toda la noche. Yo me hago la dormida para que no se preocupe.","¿Usted conoce a alguien que sepa de pulmones? Es por mi papá."]},
      {de:"isidora",si:"alivio",una:true,dice:["Mi papá ya no tose. Anoche dormí de corrido."]},
      {de:"norma",si:"nada",dice:["No queda qué echarle a la olla. Si encuentran conservas allá afuera, tráiganlas al alijo.","Hoy no hay almuerzo. A los niños les dije que mañana. Tráiganme algo para que sea verdad."]},
      {de:"norma",si:"poco",dice:["Queda poco en la despensa. Estoy sirviendo menos, y los niños ya se dieron cuenta.","Hoy sirvo un tazón chico por cabeza. Mañana no sé."]},
      {de:"norma",si:"agua",dice:["La cañería no da para todos. Estoy midiendo el agua tazón por tazón.","Los bidones se están vaciando más rápido de lo que gotea esa cañería."]},
      {de:"norma",si:"abrio",dice:["Abrí una caja de las que trajeron. Hoy comen todos.","Saqué conservas del alijo. Se notó en la mesa, gracias."]},
      {de:"eladio",si:"correa",dice:["¿Siente ese chirrido? La correa del ventilador se está cortando. Con un poco de chatarra aguanta.","Ese ventilador es el aire de todos. Hay que arreglarlo antes de que se pare."]},
      {de:"eladio",si:"aire",dice:["Está pesado el aire aquí abajo. Que alguien le dé a la rueda, aunque sea un rato.","Cuesta respirar. Yo ya no tengo fuerza para la rueda."]}
    ]
  }
};
