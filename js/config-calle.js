/* Metrorunners · js/config-calle.js — los eventos al azar de la calle: cuándo salen, cuánto duran, qué dan y qué se dice. Reglas en js/juego/calle.js y lo que se ve en
   js/juego/calle-vista.js. Los lugares son los de js/mundo/maipu-calle.js. Script clásico: va después de config-comunidades.js. Se carga también en Node. */
"use strict";
CONFIG.calle={
  primero:[70,140],cada:[170,300],  // s en la calle hasta el primero, y entre que termina uno y sale el siguiente (en PM-01 no corre)
  a:[75,170],otros:45,              // m del jugador al lugar · m mínimos a cualquier compañero
  recuerda:8,                       // cuántos lugares pasan antes de repetir uno
  tranquilo:{jefe:110,pelea:22},    // no sale nada con un jefe a menos de esos m, ni con alguien peleando a esa distancia
  demas:8,                          // Pesadillas que puede sumar por encima del tope de la ciudad
  porJugador:2,                     // de más por compañero
  olvida:75,                        // m sin nadie cerca para que se recoja lo que quedó
  mandan:["osvaldo","marcela","ximena"], // los líderes no salen aquí: están en su refugio
  pared:14,                         // m hasta donde busca un muro para arrimarse el que espera ayuda
  // el que ya ayudaron se va: m/s tranquilo y perseguido · m a los que una criatura lo apura · s que se queda dando las gracias, y si hay alguna encima · m a los que desaparece si nadie lo ve, y aunque lo vean
  va:{trota:3.8,corre:6,amenaza:16,saluda:3.2,apuro:0.7,perdido:35,lejos:95},
  // rescate: uno de una comunidad, lejos de los suyos y rodeado. vida: la de él · llega: m a los que aparecen las que lo cercan · espera: s que aguanta si nadie va
  auxilio:{vida:190,llega:62,espera:230,n:5,tipos:["apretados","atrasado","atrasado","apretados","balon"],sale:[10,20],dura:110,libre:24,calma:4,solo:25, // libre: m sin ninguna, "calma" s seguidos, para que baje la guardia
    cae:45,levanta:0.45,quieto:30,xp:120,xpLleva:150},
  // rescate: uno sin filtro. aguanta: s desde que alguien llega a "ve" m · cambia: s tendido antes de levantarse como Pesadilla
  sinaire:{espera:260,ve:45,aguanta:75,ahogo:30,cambia:4,criatura:"atrasado",xp:130},
  // emboscada: una voz pide ayuda, pero es una radio puesta de carnada. salta: m a los que se cierra · tiro: m a los que un disparo la hace saltar antes, con ellos lejos
  trampa:{salta:9,tiro:22,espera:320,sale:[17,32],lejos:14,dura:120,xp:110,
    // de día, la jauría sale como atrasados
    grupos:[["jauria","atrasado","atrasado","atrasado"],["apretados","apretados","sirena","apretados","atrasado"],["atrasado","atrasado","manoteo","atrasado","atrasado"],["balon","apretados","balon","apretados","atrasado"]]},
  // emboscada: golpes de fierro a los dos lados de la calle, y salen por delante y por detrás. aviso: s para acomodarse
  cerco:{aviso:6,golpes:4,n:3,tipos:["atrasado","apretados","atrasado"],sale:[30,52],abre:0.7,dura:90,lejos:85,xp:100}, // n: por lado · abre: rad a cada lado del eje
  // llamado: la grabación de alguien que dejó cosas. zona: radio del círculo del mapa
  grabacion:{zona:32,corre:16,n:2,tipos:["apretados","atrasado"],espera:420},
  // llamado: un grupo grande cruza. pasa: m a los que pasa del jugador · inicio y fin: a cuántos m parte y termina · llega: m para darlo por cruzado
  manada:{n:9,tipos:["apretados","apretados","balon","apretados","apretados"],inicio:[42,105],fin:[30,100],pasa:[12,34],largo:55,llega:9,dura:170,cerca:70,xp:90},
  // lo que trae cada caja, para cada jugador
  caja:{trampa:{tabla:"commercial",tiradas:4,da:{venda:1}},grabacion:{tabla:"military",tiradas:3,da:{cartucho:1}}},
  // {n}: su nombre · {g}: "de los Bomberos". Rubén dice después de dónde sale la señal
  dice:{
    auxilio:["¿Alguien me copia? Soy {n}, {g}. Me tienen contra la pared. No me quedan balas.","Aquí {n}, {g}. Son varias y ya saben dónde estoy. Si alguien anda cerca, que corra.","Me separé de los míos. Soy {n}. Las oigo respirar al otro lado. Vengan luego."],
    sinaire:["Soy {n}, {g}. Se me acabó el filtro. Me senté para gastar menos. Si a alguien le sobra un cartucho…","Aquí {n}. No me siguen, no me pasó nada. Es el aire. Me queda poco.","Soy {n}, {g}. Tengo el filtro en rojo hace rato. No alcanzo a llegar. ¿Alguien tiene un cartucho de repuesto?"],
    trampa:["Ayuda. Estoy aquí. Ayuda. Estoy aquí.","No me dejen solo. Apúrense. No me dejen solo. Apúrense.","Ya casi no puedo. Es por aquí. Ya casi no puedo. Es por aquí."],
    grabacion:["Si escuchan esto, no llegué. Dejé el bolso donde siempre paro a descansar. Úsenlo.","Prueba, prueba. Escondí lo bueno y no pienso volver por él. El que lo encuentre, que lo gaste bien.","Le dejo esto grabado a mi hermano: el bolso quedó en la calle, a la vista. Nadie mira lo que está a la vista."],
    // Rubén. {d}: "en la Plaza, al norte, a 90 metros"
    r_auxilio:["Eso sale {d}. Todavía respira, que ya es harto."],
    r_sinaire:["Lo tengo {d}. Lleven un cartucho de repuesto o no vayan a mirar.","La señal está {d}. Sin un cartucho de repuesto no hay nada que hacer."],
    r_trampa:["Sale {d}. Dice lo mismo, igualito, desde hace rato. Vean ustedes.","La señal está {d}. No me contesta lo que le pregunto. Con cuidado."],
    r_grabacion:["Esa grabación sale {d}, más o menos. El que la dejó ya no la va a necesitar."],
    manada:["Viene un montón junto {d}. Apaguen la linterna, agáchense y déjenlas pasar. Hoy no somos el almuerzo.","Un grupo grande {d}, y camina para acá. No disparen. Si no las miran, a lo mejor tampoco."],
    // en persona
    gracias:["Pensé que la radio no la escuchaba nadie. ¿Me acompañan hasta el metro? De ahí me sé el camino.","Llegaron justo. Vamos al metro, y de ahí sigo por mi cuenta."],
    levanta:["Todavía no. Todavía no. Ya, estoy de pie."],
    vamos:["Vayan adelante. Yo piso donde pisen."],
    llega:["Desde aquí conozco el camino. Mi gente va a saber quiénes fueron."],
    solo:["Bueno, aquí no me quedo. Yo sigo. Gracias, de verdad.","Me muevo, que aquí no se puede estar. No me olvido de esto."],
    aire:["Era el tuyo, ¿cierto? No se me va a olvidar. Toma, es lo que andaba trayendo. Me voy, antes de que vuelvan."],
    ahogo:["Ya no… me entra. Háblenme de cualquier cosa."],
    salta:["Gracias por venir."],
    // Rubén, cómo terminó
    f_muere:["Se cortó. No la pudimos hacer. Vuelvan, y vuelvan enteros."],
    f_calla:["Ya no transmite. A veces no se alcanza."],
    f_cambia:["No le disparen a la cara. Hace un minuto tenía nombre."],
    f_trampa:["Una radio y una cinta. Alguna aprendió que siempre va alguien. Revisen lo que dejaron los de antes."],
    f_cerco:["Los estaban esperando. A los dos lados. Cambien de calle, que esa ya se la saben."],
    f_manada:["Pasaron de largo. Respiren. Bajito."]
  }
};
Object.assign(CONFIG.fama.gana,{auxilio:8,lleva:10,aire:15}); // lo que suma con su comunidad salvarlo, llevarlo hasta el metro y darle un filtro
