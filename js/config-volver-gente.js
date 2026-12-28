/* Metrorunners · js/config-volver-gente.js — lo que te dice al volver el vecino que salió a esperarte (recibeVecinoDice, js/juego/recibe-animo.js). Una línea por persona y situación, con su manera de hablar (quien, en config-charlas.js).
   grave: % es a quien quiere y está grave · mejor: se mejoró quien habla · trajo: vienen conservas en la mochila · comida y aire: lo que falta y trae el dato de Rubén · vuelve: lo demás · mesa: ya comiendo lo que trajiste
   Sonia no está: es sorda y habla por la libreta; ella saluda y Rubén dice lo suyo. Nada de esto nombra a otro vecino, porque puede haber muerto. Script clásico: va después de config-volver.js. */
"use strict";
CONFIG.volver.recibe.animo.espera.dice={
  eladio:{grave:"A % ya no le oigo los pasos. Apúrese, por favor.",mejor:"Vine caminando solo. Conté los pasos desde la cama: treinta y dos.",trajo:"Trae peso en la espalda, se le oye en el paso. Hoy se come.",
    comida:"Oí la cuchara raspar el fondo de la olla. Si ve conservas, acuérdese de los niños.",aire:"Cuarenta y un años oyendo motores. A ese ventilador le queda poco.",vuelve:"Le conocí el paso antes de que abrieran. Dos pies. Eso es lo que uno espera.",
    mesa:"Hacía tiempo que no oía tantas cucharas juntas. Ojalá suene así mañana."},
  norma:{grave:"Le guardé la ración a %. No la tocó.",mejor:"Ya estoy de pie. Alguien tiene que repartir, y nadie cuenta como yo.",trajo:"Conservas. Al alijo, que yo las anoto. Hoy repiten los niños.",
    comida:"Hice la cuenta tres veces y no alcanza. Necesito conservas, no disculpas.",aire:"El vapor de la olla ya no se va. Si ese ventilador para, paramos todos.",vuelve:"Serví un plato de más, por si volvías. Todavía está tibio.",
    mesa:"Repartí parejo. Si traes otra caja, mañana no tengo que elegir."},
  moises:{grave:"% no me quería soltar la mano. Y yo no tengo nada más que darle.",mejor:"Caminé hasta acá sin parar a toser. Quería que lo vieras.",trajo:"Eso huele a almuerzo. Déjame la cocina y no preguntes.",
    comida:"Con una lata y agua yo alimento a diez. Pero necesito la lata.",aire:"Respiro por turnos con el ventilador. Y se está cansando antes que yo.",vuelve:"Volviste. Ya puedo dejar de mirar la puerta como si fuera un horno.",
    mesa:"Con una caja hago sopa. Con dos hago fiesta. Tú dirás."},
  isidora:{grave:"Le conté las respiraciones a %. Son menos que ayer.",mejor:"Ya no me duele. Dormí nueve horas. ¿Fue por lo que trajiste?",trajo:"¿Eso es comida? ¿Para cuántos días? Dime el número, no digas harto.",
    comida:"Hoy fueron cuatro cucharadas. Las conté. ¿Mañana cuántas?",aire:"El ventilador para y vuelve. Cada vez tarda más en volver. ¿Lo vas a arreglar?",vuelve:"Dijiste que volvías y volviste. Lo anoté. ¿Vas a salir de nuevo?",
    mesa:"Comí seis cucharadas. Ayer fueron cuatro. ¿Mañana pueden ser ocho?"},
  amaro:{grave:"% no quiso jugar hoy. Ni a mirar.",mejor:"¡Ya puedo saltar! Mira. Bueno, todavía no. Mañana.",trajo:"¿Trajiste de las que tienen durazno? Una vez había durazno.",
    comida:"Jugué a que la piedra era pan. Gané yo. Igual quedé con hambre.",aire:"Cuando el ventilador se para, jugamos a no respirar. Hoy duró mucho.",vuelve:"¿Pasaste por mi colegio? Es que ahí quedó mi mochila.",
    mesa:"¡Tenía durazno! Si vuelves a ir, trae de esos."},
  renata:{grave:"% no se levanta. No me digas que va a estar bien. Haz algo.",mejor:"Estoy bien. No me mires así. La próxima vez salgo contigo.",trajo:"Trajiste comida de verdad. Ya. Te ayudo a guardarla.",
    comida:"Vi la caja de la comida. No me digas que alcanza.",aire:"Arriba no se respira y acá tampoco. Si arreglas el ventilador, te debo una.",vuelve:"¿Qué viste arriba? La verdad, no la versión para niños.",
    mesa:"Hoy nadie hizo como que no tenía hambre. Anda por más."},
  julieta:{grave:"% no quiere despertar. Le puse mi frazada.",mejor:"Ya no tengo frío. Te guardé un botón.",trajo:"¿Es para nosotros? ¿Todo?",
    comida:"Me suena la guata. ¿Arriba hay sopa?",aire:"El ventilador está cansado. Yo le dije que no se durmiera.",vuelve:"Volviste. ¿No viste a nadie más?",
    mesa:"Está rico. ¿Mañana también hay?"},
  herminia:{grave:"% no me ha pedido la revancha. Eso sí que es malo.",mejor:"Todavía no me toca. Vine a decírselo yo, antes de que repartieran mis lanas.",trajo:"Mire lo que trajo. Hoy apuesto los fósforos y el postre.",
    comida:"Yo pasé hambre de niña, y se aguanta. Los niños de acá no tienen por qué.",aire:"Este aire ya lo respiramos todos dos veces. Traiga con qué arreglar esa cosa.",vuelve:"Le estoy tejiendo algo. No le digo qué, para que tenga que volver.",
    mesa:"Así se come. Vaya de nuevo, que yo le guardo el puesto."},
  cristian:{mejor:"Ya me paré. No hagai fiesta.",trajo:"Comida. Ya, algo hiciste bien.",
    comida:"No me mirís a mí, yo comí ayer. Trae conservas y después conversamos.",aire:"Le metí mano al ventilador y no dio. Faltan fierros. Te toca a ti.",vuelve:"Volviste. Bien. Otros no.",
    mesa:"Está bueno. Donde había una caja, había dos. Piénsalo."}
};
