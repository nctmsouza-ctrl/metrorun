/* Metrorunners · js/config-comunidades.js — cómo se acuerdan de ti Bomberos, el Instituto y el Estadio: qué suma, qué resta, qué cambian y qué dicen.
   Las reglas están en js/juego/comunidades.js y lo que se ve en comunidades-vista.js. La fama es de la partida (va con el alijo), no de cada jugador.
   No es una alianza: nadie habla con los líderes ni se decide nada por la campaña. Script clásico: va después de config.js. Se carga también en Node. */
"use strict";
CONFIG.fama={
  // de -100 a 100. Hasta "enemigos" te buscan y te disparan; desde "conocidos" cambian cosas y ya no te disparan de noche; desde "amigos" te ayudan
  enemigos:-30,conocidos:25,amigos:60,
  olvido:6,                       // lo malo se olvida de a poco: puntos por día de juego. Lo bueno no se pierde solo
  // pesadilla, grande y jefe: matarla mientras pelea contra ellos · cura: vendar a un herido · pedido: llevar lo que les falta · cambio: cada trueque
  gana:{pesadilla:2,grande:5,jefe:15,cura:10,pedido:12,cambio:2},
  topeDia:{pesadilla:20,cambio:6},// lo más que se gana por día de juego con eso
  // golpe: empezar a tiros · traicion: además, si ya te conocían · muerte: matar a uno (defensa: si dispararon ellos) · robo: la carga de sus heridos · descuido: un roce perdonado
  pierde:{golpe:12,traicion:25,muerte:15,defensa:6,robo:15,descuido:2},
  descuido:{vida:0.35,cada:60},   // si te conocen, cuánta vida les puedes quitar sin querer (fracción, entre todos) y cada cuántos segundos vuelve a contar
  ira:45,                         // s que siguen peleando desde el último tiro; después cuenta la fama
  ayudaCerca:30,                  // m entre uno de ellos y la Pesadilla que matas, para que cuente
  // el que no conocen, de día: a "ve" m le hablan · a menos de "cerca" m no hay que correr hacia ellos (más de "corre" m/s): avisan y disparan (s) · adentro: lo mismo por quedarse en su refugio, lejos de todos
  desconocido:{ve:28,cerca:12,corre:3.4,corriendo:[0.6,1.8],dentro:0.7,adentro:[8,25],junto:6,calla:75,apunta:6},
  para:[10,4],                    // m a los que se detienen frente a alguien que no van a atacar: desconocido y conocido
  habla:3,                        // m para hablarles o vendarlos
  apoyo:{r:70,junto:25,cada:60},  // amigos: patrulla a esa distancia o menos va a tu pelea; "junto": m de la Pesadilla que te sigue; cada: s entre dos
  levanta:{conocidos:12,amigos:60,veces:1.5}, // m desde los que vienen a levantarte si caes · cuánto más lento que un compañero
  busca:{r:130,cada:45,error:12}, // enemigos: patrulla a esa distancia o menos va hacia donde andas · s entre dos · m de error
  // pide: lo que les falta (uno por día) · cambia: da y por, desde "conocidos"; amigos:1 solo desde "amigos" · regalo: uno por día, desde "amigos"
  gente:{
    bomberos:{nombre:"Bomberos",con:"los Bomberos",pide:[{venda:3},{bencina:1},{conservas:1}],
      cambia:[{da:{medkit:1},por:{venda:2,scrap:4}},{da:{venda:2},por:{abrigo:1}},{da:{cartucho:1},por:{conservas:1}},{da:{hacha:1},por:{scrap:8}},{da:{cartucho:3},por:{bencina:1},amigos:1},{da:{vest:1},por:{abrigo:1,scrap:5},amigos:1}],
      regalo:[{cartucho:1},{medkit:1},{venda:3}]},
    instituto:{nombre:"Instituto",con:"el Instituto",pide:[{libros:1},{antibiot:1},{conservas:1}],
      cambia:[{da:{antibiot:1},por:{libros:2}},{da:{circuit:6},por:{disco:1}},{da:{b556:40},por:{polvora:4}},{da:{circuit:10},por:{portatil:1}},{da:{antidoto:1},por:{antibiot:1,scrap:4},amigos:1},{da:{carabina:1,b22:50},por:{rota:2,libros:1},amigos:1}],
      regalo:[{antibiot:1},{b556:30},{circuit:4}]},
    estadio:{nombre:"Estadio",con:"el Estadio",pide:[{conservas:1},{energy:2},{abrigo:1}],
      cambia:[{da:{energy:2},por:{scrap:6}},{da:{b9:50},por:{polvora:3}},{da:{c12:14},por:{polvora:3}},{da:{conservas:1},por:{joyas:1}},{da:{b308:14},por:{joyas:1},amigos:1},{da:{plates:1},por:{joyas:2,scrap:10},amigos:1}],
      regalo:[{energy:2},{c12:10},{b9:40}]}
  },
  // lo que dicen en voz alta; sale con el nombre de quien habla
  dice:{
    alto:["Hasta ahí. Si quieres hablar, acércate caminando.","Alto. ¿Quién eres? Ven despacio y con las manos quietas."],
    corre:["¡No corras! ¡Para ahí!","¡Más despacio o disparamos!"],
    adentro:["Aquí adentro no. Habla con uno de nosotros o sal.","Esta es nuestra casa. Date la vuelta."],
    ataca:["¡Te lo advertimos!"],
    saluda:["No te conocemos. Trae algo que sirva y conversamos.","Tú otra vez. ¿Qué andas trayendo?","Ahí vas. ¿Cambiamos algo?","Pasa. Lo que tenemos es poco, pero alcanza."], // enemigos, desconocido, conocido, amigo
    gracias:["Esto nos salva la semana. Gracias.","No nos vamos a olvidar."],
    toma:["Toma. Hoy por ti."],
    cura:["Ya puedo caminar. Te debo una.","Pensé que venías a rematarme."],
    curados:["Llévense la caja. Nosotros volvemos a pie."],
    cuidado:["¡Cuidado con esa arma!","¡Oye! ¡Somos nosotros!"],
    traicion:["¡Nos disparó! ¡Después de todo!"],
    agrede:["¡Nos disparan! ¡Al suelo!"],
    roba:["¡Esa carga es nuestra!"],
    apoyo:["¡Aguanta, vamos para allá!","¡Los vemos! ¡Ya llegamos!"],
    levanta:["Arriba. Todavía no te toca."]
  }
};
