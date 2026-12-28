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
    compuerta:[{venda:1},{cartucho:1},{medkit:1},{molotov:2},{cartucho:1,energy:1},{antidoto:1,bengalaMano:2}],
    siempre:[{cartucho:2,medkit:1,molotov:2},{pieza:1,herram:1},{antidoto:1,energy:2,bengalaMano:2}], // con la racha en el máximo: se turnan, para que nunca toque lo mismo dos veces seguidas
    sitio:{x:66.13,y:-6.85,z:-74.43,giro:-2.017,muro:0.385,r:1.6,lejos:3.4,cono:0.88,cartel:{x:-1.1,y:1.1,ancho:0.98,farol:[-1.1,1.5]}}, // el baúl donde lo deja, al pie de la escalera · m del centro al muro de los palotes · a cuántos m se toma sin mirarlo, y mirándolo (cono: coseno) · cartel: el cartón de lo que sigue y el farol colgado encima, en m desde el baúl
    sale:8, cierra:0.7, tapa:0.75, raya:[0.35,0.55,1.6], vuelta:0.95, // s recién afuera en que, de espaldas a la compuerta, no se ofrece entrar · s que la tapa espera a la mano, y lo que tarda en caer · raya: s hasta que se dibuja la nueva en el muro, lo que tarda y lo que dura su luz · vuelta: con la racha en el máximo, lo que tarda la tiza en encerrarlas
    suerte:0.09                 // por cada salida seguida, probabilidad de que un mueble traiga además algo de valor
  },
  // la torre médica de lejos (js/juego/torre-lejos-vista.js): baliza [x, y, z] en el techo · alto del palo · ancho del resplandor · s entre latidos y fuerza · brillo de las ventanas · a cuántos m se apagan las pintadas
  torre:{baliza:[-37,32.4,47],palo:4.5,halo:14,late:2.6,fuerza:0.95,vidrio:0.9,cerca:45},
  // la animita de la escalera (js/juego/animita-vista.js): [x, y de la repisa, z, giro del muro] · tamaño · a cuántos m se agrega la vela nueva
  animita:{sitio:[65.225,-2.95,-62.45,1.772],talla:1.22,lejos:14},
  // la hilera de ampolletas (js/juego/guirnalda-vista.js): nudos [x, z, alto del poste] o, si cuelga de algo, [x, z, , y] · cuánto cae el cable · ampolletas por tramo · tamaño del halo · suelo: [x, z, radio, fuerza, desde qué parte de la hilera prendida se alumbra]
  guirnalda:{nudos:[[66.7,-57.05,0,0.05],[66.724,-49.907,2.35],[66.75,-43.7,2.35],[66.660,-37.371,2.45],[64.505,-32.599,2.55],[62.407,-27.725,2.65]],cae:0.28,por:5,halo:1.15,
    suelo:[[68.6,-53.6,3.6,1.3,0.08],[68.6,-47,3.6,1.1,0.28],[68.6,-40.6,3.6,1.3,0.48],[68.4,-35,3.8,2.1,0.68],[66.4,-30.4,3.8,2.1,0.88]]},
  // el letrero sobre el portón (js/juego/letrero-vista.js): centro [x, y, z] · plancha [ancho, alto] · alto de las letras · m entre ampolletas · cuáles están quemadas · brillo · resplandor · cuánto entibia el portón · ladeo · dónde van las patas · suelo: [x, z, radio, fuerza]
  letrero:{sitio:[67.9,1.3,-58.1],mide:[3,1.06],alto:0.71,paso:0.1,quemadas:[9,31,47],fuerza:1.9,halo:0.42,entibia:1.5,ladeo:-0.014,pata:1.05,suelo:[68.1,-54.6,4.2,0.9]},
  // señas de vida en la escalera (js/juego/patio-vista.js): cordeles con ropa [dónde del cordel, forma, ancho, alto, color, franja] · cuánto se mece · la lona que la tapa: m sobre el cordel, fondo, cuánto se vence · luz al fondo [x, z, radio, fuerza] · la estufa: pie del cañón, alto, y su humo
  patio:{mece:0.09,lona:{alto:0.42,fondo:1.5,cae:0.2},fondo:[64.9,-76.6,3.4,1.8],cordeles:[
      {de:[65.32,0.02,-62.3],a:[68.72,0.1,-61.6],cae:0.12,ropa:[[0.2,"polera",0.62,0.62,"#7c4a3a"],[0.44,"pano",0.5,0.78,"#a89a78","#6b4438"],[0.63,"pantalon",0.4,0.86,"#3e4a5a"],[0.8,"polera",0.46,0.46,"#b08a42"]]},
      {de:[64.75,-0.1,-66.3],a:[67.75,0,-65.7],cae:0.14,ropa:[[0.26,"pano",0.86,0.95,"#5f6b52","#a5956c"],[0.6,"polera",0.6,0.64,"#8d8f8a"],[0.82,"pantalon",0.38,0.8,"#5a4636"]]}],
    estufa:{sitio:[63.7,1.5,-75.4],alto:2.7,nubes:16,dura:11,sube:7,abre:2.7,viento:2.2,fuerza:0.75}},
  // donde se junta agua (js/juego/acopio-vista.js y cierreAcopio): palos [x, z, alto], el tercero es por donde corre · muebles [cuál, x, z, giro] · boca del tambor [x, z, alto] y su radio · farol [x, alto, z] y de qué parte de la lona cuelga · luz en el suelo [x, z, radio, fuerza]
  acopio:{palos:[[72.8,-59.3,3.05],[77,-59.3,2.8],[77,-56.3,1.6],[72.8,-56.3,2]],muebles:[["pallets",73.7,-58.7,0.03],["pallets",75.05,-58.75,-0.05],["bidones",76.3,-58.5,0.2],["tambor",77.22,-56,0],["tambor",77.85,-56.45,1.1],["bidones",76.35,-55.75,1.5],["bidones",75.6,-57.3,0.8],["carretilla",72,-55.4,0.45],["carrete",74.2,-56.9,0.3]],
    boca:[77.22,-56,0.57],radio:0.21,farol:[74.2,0.62,-56.9],cuelga:[0.33,0.8],suelo:[[74.7,-56.6,2.6,2.6],[74.6,-53.9,3.8,1.2]]},
  // el poste de caminos (js/juego/camino-vista.js): dónde [x, z] · piso y alto · tabla [largo, alto] y m entre una y otra · lugares, de arriba abajo · a qué alto dice «CASA» y hacia dónde mira · farol [x, alto, z] desde el palo
  camino:{sitio:[74.1,-49.3],piso:-2.35,alto:2.65,tabla:[1.28,0.18],paso:0.235,lugares:["templo-votivo","estadio","torre-medica","mercado","maestranza"],casa:1.18,brazo:1.42,mira:-0.55,farol:[-0.36,0.84,-0.02]},
  // el último tramo (js/juego/llegada-vista.js): el muro de las manos, su centro, giro y medidas · alto de las letras · tope de manos · m entre una y otra · farol [x, y, z] · rendijas de la compuerta [x, y, z, ancho, alto] · luz en el piso [x, z, radio, fuerza] · el reflector [x, y, z], de ahí nace el haz de PM-01: tamaño, pie del mástil y m de luz que lo unen al haz
  llegada:{muro:{sitio:[64.95,-5.2,-82.07],giro:-0.468,ancho:3.3,alto:2.8,letra:0.42,tope:24,junto:0.34,farol:[66.85,-4.75,-81.08]},
    rendijas:[[63.1,-5.6,-77.2,0.045,2.35],[63.07,-6.825,-77.35,2.7,0.05],[63.135,-5.28,-76.58,0.3,0.05]],piso:[64.1,-77.2,2.2,2.2],reflector:{sitio:[70.3,3.4,-63.5],talla:0.72,pie:-2.4,une:26}},
  // el portón de la escalera (js/juego/porton-vista.js): faroles [[x, y, z], giro del muro, suelo] · postes en el prado [x, z, giro, m hacia adelante que cae su luz] · el cartón por dentro y lo que mide su flecha · la placa por fuera · la lámpara del dintel · guardia: la silla [x, y, z, giro], el farol bajo el techito, y sobre los sacos la radio y el tazón
  porton:{
    faroles:[[[66.42,-0.5,-58.35],Math.PI],[[68.55,-2.32,-62.5],-1.338,-3.85],[[67.35,-3.75,-67.55],-1.338,-5.35]],
    postes:[[66.75,-49.95,2.6,0.8],[66.7,-37.4,2.2,2.4],[64.55,-32.62,2,2.2],[62.45,-27.75,2.1,2.4]],
    carton:{sitio:[66.38,-1.1,-58.39],ancho:0.8,flecha:0.46}, placa:[66.36,-0.62,-58.245], lampara:{sitio:[67.9,0.32,-57.98],suelo:-2.3,halo:1.7,piso:4},
    guardia:{silla:[66.52,-2.33,-57.8,0.12],farol:[66.2,-0.42,-57.62],radio:[66.5,-1.62,-57.36,0.12],tazon:[66.74,-1.62,-57.12]}
  },
  trae:5.5, // s que se ve lo que se tomó del baúl o de la mochila perdida (salToma)
  cierre:{ dura:26, dato:6, marcas:3, cerca:5, casi:0.25, cuenta:1.1 }, // s que queda a la vista al volver · a los cuántos lo ganado deja su lugar al dato, y Rubén lo dice · cuántos lugares marca el mapa para lo que falta · a cuántos niveles se nombra la ropa nueva · con qué parte del nivel por delante se dice que falta poco · s en que la XP sube hasta su número
  // lo primero al volver: cómo está la gente (genteDice, salida.js). pocos: con menos días de comida que estos se avisa · reserva: con menos que estos el dato todavía trae algo de comida · semana: días que se muestran en la cuenta de la comida · ella: para decir «decaída» · lo demás, qué hacer según lo que falta
  gente:{ pocos:2, reserva:4, semana:7, horas:72, ella:["norma","sonia","isidora","renata","julieta","herminia"],
    muere:"Está en su cama, con una vela. Puedes ir a despedirte", mejor:"Lo que haces allá arriba se nota acá",
    hambre:"Falta comida: busca conservas", sed:"Falta agua: la cañería sigue rota", aire:"Falta aire: hay que arreglar el ventilador", pulmones:"Son los pulmones: necesita una médica",
    cuidan:"En tratamiento con Catalina", sana:"Se recupera, si no vuelve a faltar nada" },
  perdida:{ cosas:5, cerca:45, color:"#d9583c", foco:0.35, plano:{aire:34,escala:3,letra:12} }, // la mochila que quedó arriba al morir (perdida-vista.js): cuántas cosas se muestran · a cuántos m se nombra el lugar · su color en el mapa · cuánto queda del foco de PM-01 mientras se busca · plano: px de aire alrededor y máximo de px por metro y px de los nombres de calle
  // quién espera en la compuerta al volver (js/juego/recibe-vista.js): se turnan los que ya viven en la base
  recibe:{
    sitio:[57.95,-75.75], sitio2:[58.45,-74.75], farol:[58.62,-6.85,-75.55], // [x, z] donde se para, a la vista del que llega, y el segundo si se subió de nivel · el farol a su lado, siempre prendido
    espera:13, habla:0.5, saluda:2.4, sonrie:0.7, lejos:5, vel:1.25, // s que se queda · a los cuántos habla · s que dura la mano en alto · cuánto sonríe, de 0 a 1 · si te alejas estos m, vuelve antes a lo suyo · m/s
    // [color, ancho, alto, fuerza, [x, y, z], giro]: frío en la hoja y en el piso de goma; tibio en el muro de las reservas, bajo la mesa del comedor y encima, en el rincón del sillón y alrededor del farol
    luces:[[0x6fa8d6,3.4,4.6,0.7,[61.955,-5.4,-77.2],[0,-1.571,0]],[0x5f97c8,8,7,0.8,[61,-6.82,-77.2],[-1.571,0,0]],[0xff9a3c,8,3.4,1.1,[53.7,-5.9,-69.86],[0,3.1416,0]],[0xff9a3c,8.5,7,1,[51.6,-6.8,-80.7],[-1.571,0,0]],[0xff9a3c,4.6,4.6,0.9,[46.1,-6.82,-77.3],[-1.571,0,0]],[0xffa850,5.4,2.4,1,[51.6,-5.985,-80.6],[-1.571,0,0]],[0xff9a3c,3.6,3.6,0.6,[58.62,-6.8,-75.55],[-1.571,0,0]]],
    // el comedor según la comida (recibe-comida.js). mesa: x de sus luces · luz: cuánta tiene con hambre, de siempre y comiendo lo que trajiste · cara: cuánta pena con hambre y cuánta sonrisa comiendo · cerca: la luz que llega a las caras cuando miras la mesa (m, a cuántos m del jugador sale, fuerza y color con hambre y comiendo) · brinda: qué hace con la mano el más cercano y el que sigue, a cuántos m te ven llegar, s entre uno y otro, en subir el tazón, arriba y mirándote · pizarra: m, dónde cuelga, giro, cuánto se inclina · vapor: [x, y, z, tamaño] de cada uno, nubes, s que dura y m que sube
    comida:{mesa:51.6,cara:[1,1],cerca:{mesa:[51.6,-5.1,-80.6],lejos:5.5,luz:[0.4,0.85],color:[0xc4d0d8,0xffd2a0],alcance:4.5},brinda:{gracias:["saluda","pecho"],cerca:5,sigue:0.55,sube:0.7,queda:1.3,mira:4.2},luz:[0.3,1,1.45],pizarra:{mide:[1.12,0.482],sitio:[53.1,-4.72,-80.7],giro:0.9,cae:0.12,cuelga:2.9,brilla:0.28},
      vapor:{sitios:[[52.55,-5.8,-80.6,1.5],[50,-5.95,-81.02,0.8],[52.3,-5.95,-81.02,0.8],[50.4,-5.95,-80.18,0.8],[51.7,-5.95,-80.18,0.8]],nubes:5,dura:3.2,sube:0.5,fuerza:0.5}},
    haz:{sitio:[61.95,-6.81,-77.2],alto:2.62,sale:3.1,abre:0.62,color:0x9cc8ec,piso:1.6,aire:0.3}, // la luz que se cuela por la junta: m que entra y que se abre, y fuerza en el piso y en el aire
    hoja:{sitio:[61.93,-5.05,-78.2],giro:-1.5708,ancho:1.56,farol:[61.35,-6.84,-78.95]}, // el cartón del dato, pegado en la compuerta, y su farol
    caja:{mide:[0.4,0.17,0.28],cosas:5,iguales:2,mira:[1.1,1.9],muestra:[1.9,4.3],alza:[0.11,0.03,-0.42],lejos:7},
    animo:{cara:0.75,cabeza:0.2,espalda:0.12,mira:0.42,entra:1.6,luz:[0.2,2],
      espera:{sale:{sitio:[60.95,-78.75],mira:[59.1,-77.5],cerca:14,camina:30,sienta:3,habla:4,lata:[0.25,-0.09,1.0],luz:{mesa:[60.95,-5.9,-78.75],desde:[59.9,-5.6,-79.2],luz:0.9,color:0xffb476,alcance:3.2,lejos:7}}, // quien te despide: dónde se para, hacia dónde mira, a cuántos m de la compuerta parte, s que le damos para llegar, s que cuesta pararse de una silla y a cuántos m de su lugar empieza a hablar · lata: dónde lleva la que trajiste, adelante, al lado y arriba · luz: la del farol en su cara, y desde dónde le da (comidaLuz)
        sitio:[59.3,-75.1],mira:[60,-77.2],dura:22,sonrie:1,mano:[0.6,4.2,7,1.31],oye:6,gesto:{trajo:"recibe",comida:"guata",aire:"pecho",mejor:"pecho"},come:{sale:15,va:5,van:2,dura:75,oye:5.5}}}, // oye: a cuántos m se le oye · come: si traes conservas, a los cuántos s se va al comedor, a los cuántos parten otros, cuántos son, s que dura y a cuántos m te habla uno de ellos · gesto: qué hace con las manos al hablar, según el caso · espera, el vecino que sale a recibirte: dónde se para y hacia dónde [x, z] · s que se queda · cuánto sonríe · mano en alto: a los cuántos s, cuántos s, rad/s y altura (1 es su estatura en m entre 1,7)
    // con alguien grave o muerto: cuánta pena en la cara (0 a 1) · rad que bajan la cabeza y la espalda, y lo que más baja la cabeza al lado de la cama · qué tan rápido entra (1/s) · cuánta luz tibia queda en la entrada si alguien murió y si alguien se mejoró
    lleva:{espera:7.5,queda:45,lejos:6.5,aguanta:12,afuera:2.5,luz:[0.62,-0.5,0.42]}, // si alguien murió o está grave no trae el cajón: habla, y te lleva hasta su cama. afuera: si murió, a cuántos m de la cama se queda, a un lado de la entrada: adentro están los que lo querían · luz: el farol que le dejan a quien está grave, m del centro al costado y a lo largo, y fuerza de su resplandor. s que espera en la compuerta y al lado de la cama · a cuántos m se para a esperarte, y cuántos s en total
    mesa:{camino:[[58,-77],[55.1,-78],[55.1,-82.15]],sitios:[[51.5,-81.5],[50.8,-81.5]],antes:-82.15,mira:Math.PI,queda:28,caja:[51.5,-6.02,-81.04],baja:[0.35,1.15],
      latas:{lejos:7,medio:[51.5,-80.55],sep:[0.15,-0.19],otra:[0.1,0,0.035],talla:1.2,color:[0xc23a28,0x3f8a50,0xd99a28,0x3566a8]}, // conservas abiertas (updLatas): m desde los que se ponen aunque mires · [x, z] del centro de la mesa · m desde cada tazón, hacia el centro y al lado · otra: dónde queda la que sigue cerrada
      taza:{sitios:[[51.18,-6.024,-81.08],[50.52,-6.024,-81.08]],boca:[0,-0.005,-0.125],desde:[4.6,1.4],cada:9,va:[0.6,0.85,1.5,0.85],vuelca:0.85}}, // después de saludarte pasan por el comedor (metro-zonas.js): por dónde, detrás de qué lugar de la mesa se para cada uno, de cara a la entrada, z desde donde se arriman y s que se quedan · dónde queda el cajón, y desde qué s y en cuántos lo baja · taza (recibe-mesa.js): la de cada uno, dónde queda la boca respecto de la cabeza, a los cuántos s toma el primer sorbo y cada cuántos · s en estirar la mano, subirla, beber y bajarla · rad que la inclina, // el cajón con lo mejor que trajiste, en manos del que habla (recibe-caja.js): m · cuántas cosas y cuántas de cada una · entre qué s la mira, y después la levanta para que la veas: m arriba, m hacia el cuerpo y rad que la inclina · a cuántos m de ti la guarda
    racha:3,                    // desde cuántas salidas seguidas las cuenta en voz alta
    // camino: [x, z] desde la compuerta hasta su puesto. %: lo mejor que traes, o cuántas salidas van
    quienes:{ // gesto: cómo te recibe (personajes-reposo.js)
      medica:{gesto:"saluda",camino:[[58,-76.6],[49.2,-71.6],[49.2,-66],[51.2,-64],[55.2,-63.2]],
        vuelve:["Te conté al salir y te cuento al volver. Cuadra.","Ya estaba guardando tu cama para otro. Pasa."],
        trae:["Traes %. Bien. Y vienes caminando, que es mejor.","Así que %. Sirve. Al alijo, y después me muestras las manos."],
        cae:["Llegaste sin la mochila. Las cosas se recuperan. Anda por ella.","Perdimos tu señal y ya estaba anotando la hora. Tu mochila sigue arriba."],
        luto:["Deja eso. % murió mientras estabas arriba. Hice lo que pude con lo que había.","Perdimos a %. No hay nada que apurar. Ven, vamos a verle.","Llegué tarde yo también. % ya no respiraba. Acompáñame."],
        grave:["% empeoró. Todavía no lo anoto en la otra lista. Muévete.","% está grave. Ven, quiero que veas por quién sales.","Llevo horas con %. Ven un minuto. Uno, y después sales."],
        mejor:["% se levantó hoy. Sin ayuda. Algo de eso venía en tu mochila.","Taché a % de la lista de cuidado. Mira tú, sirve salir."],
        poca:["Hoy se sirvió medio tazón a cada uno. Si ves conservas, tráelas.","Los niños comieron primero. El resto esperó. Falta comida."],
        caeSin:["Te perdimos un rato. Siéntate, respira, y después sales."],
        racha:["Van % seguidas. No te acostumbres, que ahí es cuando no vuelven.","% veces has vuelto. Yo las anoto todas."]},
      mecanico:{gesto:"celebra",camino:[[58,-76.6],[49.2,-71.6],[49.2,-66],[52,-56],[53.6,-51.6],[53.6,-48.4],[55.2,-41.2]],
        vuelve:["¡Volviste! O sea, obvio que volvíai.","Escuché la compuerta y vine corriendo. Bueno, caminando."],
        trae:["¿Traís %? No botís nada, compadre. Yo sé en qué sirve.","Uh, %. Déjame soñar con eso un rato."],
        cae:["¡Pucha, la mochila! Quedó arriba. Yo que tú voy al tiro.","Se te quedó todo allá arriba. Tranqui, nadie la ha tocado."],
        luto:["Oye... % se murió. Recién. No sabía cómo decírtelo.","No celebrís, compadre. Se nos fue %. Ven.","Ven conmigo. Es %. Ya no... ven no más."],
        grave:["% está mal, mal en serio. Estábamos esperando que volvierai.","Menos mal llegaste. Es %. Ven, apúrate.","Deja eso ahí y ven. % ya no se levanta."],
        mejor:["¡Oye, % anda en pie! Se comió dos platos, el descaro.","% está mejor, compadre. Hoy hasta me retó. ¡Eso!"],
        poca:["¿Trajiste algo pa comer? Norma está raspando la olla.","Yo dije que no tenía hambre. Era mentira. Queda poca comida."],
        caeSin:["Oye, no me asustís así. Ya, de pie."],
        racha:["% al hilo. Esa mochila trae suerte, no la lavís.","¡% seguidas! Ya, la próxima me traís un motor."]}
    }
  },
  // el alijo: casilleros al medio y una repisa de fierro a cada lado (metro-zonas.js), y lo guardado puesto encima, a la vista del que llega (recibe-vista.js)
  reservas:{y:-6.82,z:-70.12,lejos:14, // m a los que se cambia sin que se note
    usa:[53.15,-70.9,3.3],                                // x, z y a cuántos m se abre
    casilleros:{x:53.15,z:-70.02,talla:0.95},
    despensa:{sitio:[53.15,-4.73,-70.24],ancho:3.02,fondo:0.42,patas:0.27,atras:0.4,carton:0.34,talla:1,cae:0.42,brilla:0.34,tibia:0.68,luz:[4.2,1.7,0.42],pone:{lejos:5,dura:1.1,sigue:0.45,alto:0.16}}, // la tabla sobre los casilleros: un cajón por día de comida (recibe-despensa.js). talla: de cada cajón · cae: cuánto se inclina hacia ti · tibia: cuánto les da la ampolleta a los cajones · luz: ancho, alto y fuerza de su resplandor · pone: a cuántos m los subes tú, s que tarda cada uno, s entre uno y el que sigue y cuánto pasa por encima
    repisas:[[50.08,51.62,[0.1,0.86]],[54.68,57.02,[0.1,1.66]]], // [x0, x1, a qué altura va cada tabla]
    // [mueble, x, cuántas cosas de esas lo hacen aparecer, cuáles, altura, tamaño]; "balas": cualquier munición
    hay:[["remedios",56.52,2,["venda","medkit","antidoto","antibiot"],0.1,1],["viveres",55.6,1,["conservas","energy","abrigo"],0.1,1],["electronica",55.6,4,["circuit","portatil","disco","radiomil"],1.66,0.8],["municiones",50.77,20,["balas"],0.86,1],["cajon",50.85,10,["scrap","polvora","herram","rota"],0.1,0.93]]},
  pizarra:{x:49.3,y:-6.85,z:-53.05,giro:Math.PI}, // en PM-01, al lado del tablero de misiones
  dato:{
    xp:60, avisa:50,            // para toda la sala, al encontrarlo · s afuera antes de que Rubén lo diga
    lejos:[60,130], suma:20, tope:330, junto:60, // m desde PM-01: el primero sale entre estos dos, cada uno suma y hasta el tope · m entre uno y el que sigue
    desde:2, sale:34,           // con esta racha trae además lo de "mas" · a cuántos m salen las que lo cuidan (cuida)
    comunidad:40,               // m más allá de cada comunidad donde no sale ninguno
    // si a la gente de PM-01 le falta algo (datoPide), el dato lo trae además de lo suyo y eso es lo que se nombra. n: cuánto · cosa: qué, si no es la clave · t: nombre · va: para quién, en el aviso de la compuerta · para: qué cambia · dice: Rubén
    gente:{
      conservas:{n:2,t:"Conservas",va:"para todos",para:"Dos días más de comida para todos",dice:"Queda poca comida acá abajo. Donde les marqué, alguien guardó conservas y no volvió por ellas. Tráiganlas."},
      scrap:{n:8,t:"Chatarra",va:"para el ventilador",para:"Alcanza para arreglar el ventilador",dice:"El ventilador no aguanta mucho más, y ese es el aire de todos. Donde les marqué hay fierros que sirven. Tráiganlos."},
      reserva:{cosa:"conservas",n:1,t:"Conservas",va:"para todos",para:"Un día más de comida para todos",dice:"Hoy se come. Para la semana no alcanza. Donde les marqué quedó una caja de conservas, y al lado algo para ustedes."}
    },
    // van en este orden y vuelven a empezar, siempre en otro lugar. lugar: clase (CONFIG.botin.lugares)
    // la primera cosa de "da" es el premio que se nombra al volver
    lista:[
      {id:"botica",lugar:"salud",da:{revolver:1,b38:18,medkit:1},mas:{antidoto:1},dice:"Un tipo cobraba por decir dónde había remedios. A mí me lo dijo gratis, porque ya se estaba muriendo. El revólver con que los cuidaba también quedó."},
      {id:"despensa",lugar:"viveres",da:{bombeo:1,c12:10,conservas:1},mas:{cartucho:1},cuida:3,tipos:["apretados","atrasado"],dice:"El dueño atendía con la escopeta debajo del mesón. Quedó la escopeta. Y quedaron los clientes."},
      {id:"caleta",lugar:"taller",da:{pieza:1,polvora:4,herram:1},mas:{pieza:1},dice:"El dueño escondía lo bueno detrás de los tarros de pintura. Decía que era tierra de color. Vayan a buscar tierra de color."},
      {id:"tecnico",lugar:"electro",da:{portatil:1,circuit:8},mas:{disco:1},dice:"Ahí daban garantía de por vida. Ya se venció. Llévense lo que prenda."},
      {id:"deuda",lugar:"casa",da:{carabina:1,b22:40,joyas:1},mas:{joyas:1},cuida:3,tipos:["atrasado","apretados"],dice:"En esa casa se ganaron un juicio y nunca vieron la plata. Compraron una carabina para cobrarla. Está adentro. Los abogados también."},
      {id:"archivo",lugar:"oficina",da:{radiomil:1,disco:2},mas:{portatil:1},dice:"Oficina con caja de respaldo. Respaldaron todo menos a la gente. Hay una radio de milico que nadie alcanzó a usar."},
      {id:"vitrina",lugar:"valores",da:{fusil:1,b556:30,joyas:2},mas:{joyas:2},cuida:4,tipos:["apretados","atrasado","atrasado"],dice:"Tres personas me pidieron que no fuera a esa vitrina. Dos ya no me piden nada. El tercero dejó su fusil."},
      {id:"ropero",lugar:"ropa",da:{vest:1,abrigo:2,venda:2},mas:{antidoto:1},dice:"Liquidación por cierre. Este sí cerró. Dejaron un chaleco apartado y nadie pagó la diferencia."}
    ]
  },
  // dónde suele salir cada cosa, según la clase de lugar (CONFIG.botin.lugares)
  donde:{salud:"farmacias y consultas",viveres:"almacenes y cocinas",casa:"casas",ropa:"tiendas de ropa",oficina:"oficinas",valores:"joyerías y cajas fuertes",electro:"locales de electrónica",taller:"talleres y ferreterías",escuela:"salas de clases",militar:"puestos militares"},
  otros:{scrap:"taller",circuit:"electro"}, // lo que sale de las tablas y no de "valor"
};
