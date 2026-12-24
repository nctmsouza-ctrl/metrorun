/* Metrorunners · js/config-dialogos.js — las conversaciones con respuestas y las alianzas con los líderes: qué dicen, qué puedes contestar y qué pasa. Reglas en js/juego/dialogos.js
   y lo que se ve en js/juego/dialogos-vista.js. La confianza es la fama de CONFIG.fama; aquí solo se cierran o se rompen tratos. Script clásico: va después de config-comunidades.js. Se carga también en Node.
   Un nodo: {dice, op}. dice: un texto, o [[condición, texto]…] y sale el primero que se cumple ("" es siempre). Sin op, la conversación termina ahí.
   Una respuesta: {t: lo que dices, si: condición, r: lo que contesta, va: nodo que sigue (sin va, termina), haz: [efectos], pide: {cosa: cantidad} que entregas,
     manten: hay que mantener la tecla, voto: lo decide la sala ("va" si gana, "no" si pierde)}. Condiciones: DLG_SI. Efectos: DLG_HAZ. Se muestran a lo más 3.
   {n}: el nombre de quien vendaste */
"use strict";
Object.assign(CONFIG.fama.gana,{charla:3,tijera:20,arreglo:10});CONFIG.fama.topeDia.charla=3; // charla: una buena respuesta · tijera: devolverla · arreglo: pagarle bien a Ximena
CONFIG.dialogo={
  corta:3,              // m de más, sobre CONFIG.fama.habla, para que se corte al alejarse
  calla:90,             // s sin contestar hasta que se corta
  seco:3,               // lo que cuesta una mala respuesta
  sella:75,             // la fama queda al menos en esto al aliarse
  quiebra:-60,          // y en esto al romper o declarar la guerra
  seEnteran:10,         // lo que bajan las otras comunidades cuando rompes con una
  voto:25,              // s para votar
  // la tijera hidráulica: en una carpa del campamento, dentro del estadio. ve: m a los que te pillan de noche; de día, siempre
  tijera:{x:763.5,y:0.15,z:-348.5,de:"estadio",ve:25,robo:25,paga:{medkit:2,cartucho:2,plates:1}},
  // ayuda única de Bomberos: una vez por salida, dos llegan a levantarte. espera: s en el suelo sin que nadie te ayude · sale: m a los que aparecen · queda: s que te cubren después
  socorro:{espera:8,sale:[16,34],queda:25,cuerpos:["soledad","rodrigo"],armas:["subfusil","fusil"],lvl:9},
  gente:{
    osvaldo:{
      // [condición, nivel mínimo de confianza, por dónde parte]: el primero que se cumple. Si ninguno, conversa como cualquiera de los suyos
      entra:[["debe&dos",0,"nunca"],["debe",0,"deuda"],["aliado",1,"casa"],["cerrado",1,"pagado"],["pedido&tengo",1,"vuelve"],["entregada",1,"pacto"],["pedido",1,"espera"],["",1,"hola"]],
      nodos:{
        hola:{dice:[["curo","Tú vendaste a {n}. Siéntate, que parado pareces cobrador."],["noche","De noche no se anda de visita. Pasa rápido y siéntate."],["","Así que tú eres el que anda ayudando. Siéntate, que parado pareces cobrador."]],op:[
          {si:"medica",t:"Sé de heridas. ¿Hay alguien que tenga que ver?",r:"La Mireya, pero no lo va a reconocer. Gracias por preguntar.",va:"pide",haz:["charla"]},
          {si:"curo&!medica",t:"¿Cómo sigue?",r:"Reclamando por todo, así que bien.",va:"pide",haz:["charla"]},
          {si:"!curo&!medica",t:"¿Cómo están ustedes?",r:"Enteros. Hoy eso es harto.",va:"pide",haz:["charla"]},
          {t:"Vengo a hacer un trato.",r:"Directo. Mejor.",va:"pide"},
          {si:"curo",t:"Me deben una por eso.",r:"Aquí eso no se cobra.",va:"pide",haz:["seco"]},
          {si:"!curo",t:"¿Y qué gano yo con ayudarlos?",r:"Aquí esa pregunta se hace al final.",va:"pide",haz:["seco"]}]},
        pide:{dice:[["sabe","¿Entonces? ¿La traes tú?"],["","Nos falta la tijera de rescate. Sin ella, al que queda atrapado lo escuchamos no más. La tiene la Ximena, en el Estadio."]],op:[
          {t:"Se la voy a pedir.",r:"Dile que es para sacar gente. No para mí.",haz:["pedido"]},
          {t:"Se la saco de noche.",r:"Yo no escuché eso. La guardan en una carpa, en la cancha.",haz:["pedido"]},
          {si:"!sabe",t:"¿Por qué no se la piden ustedes?",r:"Porque ella me pidió bencina y le dije que no. Esa semana enterró a dos.",va:"pide",haz:["sabe"]},
          {si:"sabe",t:"¿Y si mejor nos quedamos nosotros con el cuartel?",r:"Dilo de nuevo, mirándolos a todos.",manten:1,voto:"guerra",va:"guerra",no:"mejor"}]},
        espera:{dice:[["noche","A esta hora se hace lo que no se pide de día. ¿La traes o no?"],["","Sin la tijera no tengo nada nuevo que contarte."]],op:[
          {t:"¿Dónde la guardan?",r:"En una carpa del campamento, adentro de la cancha. De día siempre hay alguien mirando.",va:"espera2"},
          {si:"!sabe",t:"¿Por qué no se la piden ustedes?",r:"Porque ella me pidió bencina y le dije que no. Esa semana enterró a dos.",va:"espera2",haz:["sabe"]},
          {t:"¿Cambiamos algo?",haz:["trueque"]}]},
        espera2:{dice:"Anda. Aquí no nos movemos.",op:[
          {t:"Ya vuelvo.",r:"Entero, ojalá."},
          {t:"¿Y si mejor nos quedamos nosotros con el cuartel?",r:"Dilo de nuevo, mirándolos a todos.",manten:1,voto:"guerra",va:"guerra",no:"mejor"}]},
        vuelve:{dice:"Eso que traes ahí lo conozco.",op:[
          {t:"Es de ustedes. Tómala.",r:"Pesa lo mismo que me acordaba. Gracias.",va:"pacto",haz:["entrega"]},
          {t:"Todavía no te la paso.",r:"Cuando quieras. Los que esperan son otros."},
          {t:"La tijera tiene precio.",r:"Págale, Yasna. Y que no se quede.",manten:1,haz:["cobra"]}]},
        pacto:{dice:[["!amigo","Con esto les debo una. Para lo otro me falta verlos más seguido por aquí."],["","Si se pierde uno de los tuyos, salgo a buscarlo. Si se pierde uno mío, ¿vas tú?"]],op:[
          {si:"amigo",t:"Voy.",r:"Eso quería escuchar.",manten:1,voto:"alianza",va:"aliados",no:"mejor"},
          {si:"amigo",t:"Depende de dónde.",r:"Eso es un no con educación. Vuelve cuando lo tengas claro."},
          {si:"amigo&!explico",t:"¿Qué significa eso para nosotros?",r:"Que si caen en la calle, van dos de los míos a levantarlos. Una vez por salida, que no somos tantos.",va:"pacto",haz:["explico"]},
          {si:"!amigo",t:"¿Qué les hace falta?",r:"Pregúntale a cualquiera de los míos. Y si ves que nos atacan, no pases de largo."},
          {si:"!amigo",t:"¿Cambiamos algo?",haz:["trueque"]}]},
        aliados:{dice:"Entonces este cuartel también es de ustedes. Pasen. Aquí el aire está limpio."},
        casa:{dice:[["noche","Entra y cierra. ¿Vienen todos?"],["","Pasa. Hay agua y nadie te va a apurar."]],op:[
          {t:"¿Cómo están los tuyos?",r:"Contando los días. El Kevin ya no se asusta con la sirena, y eso me asusta a mí.",haz:["charla"]},
          {t:"¿Cambiamos algo?",haz:["trueque"]},
          {t:"Se acabó el trato.",r:"Dilo de nuevo, mirándolos a todos.",manten:1,voto:"ruptura",va:"guerra",no:"mejor"}]},
        pagado:{dice:"Ya les pagué. ¿Qué más falta?",op:[
          {t:"¿Cambiamos algo?",haz:["trueque"]},
          {t:"Nada. Pasaba no más.",r:"Entonces pasa."},
          {t:"Queremos el cuartel.",r:"Dilo de nuevo, mirándolos a todos.",manten:1,voto:"guerra",va:"guerra",no:"mejor"}]},
        mejor:{dice:"Veo que ni entre ustedes se ponen de acuerdo. Lo dejamos hasta aquí."},
        guerra:{dice:"Entonces salgan de mi vista. ¡Ahora!"},
        deuda:{dice:"Llegaron caminando. Eso ya es algo. Una vez les creí.",op:[
          {t:"Traje con qué responder.",r:"No arregla nada. Alcanza para empezar de nuevo. Una sola vez.",pide:{medkit:2,bencina:1,conservas:2},manten:1,haz:["perdona"]},
          {t:"Otro día.",r:"Otro día, entonces."}]},
        nunca:{dice:"Contigo ya hablé dos veces de más."}
      }
    },
    ximena:{ // por ahora, solo lo que toca a la tijera
      entra:[["pideOsvaldo&!tengo&!entregada",1,"tijera"],["falta",1,"falta"]],
      nodos:{
        tijera:{dice:"La tijera. ¿Te mandó el Osvaldo, o se te ocurrió solo?",op:[
          {t:"Es para sacar gente atrapada.",r:"Para eso la tengo yo también. Algo me tienen que dejar a cambio.",va:"precio"},
          {si:"sabeOsvaldo",t:"Supe lo de la bencina. Lo siento por los tuyos.",r:"Eran hermanos. Él nunca vino a decírmelo.",va:"arreglo",haz:["charla"]},
          {t:"Me la voy a llevar igual.",r:"Inténtalo de día, para verte la cara.",haz:["seco"]}]},
        arreglo:{dice:"Un bidón, y es tuya. No por él. Por el que quede atrapado.",op:[
          {t:"Aquí está.",r:"Dile que esta vez alguien sí trajo.",pide:{bencina:1},haz:["arregla"]},
          {t:"Vuelvo con él.",r:"Aquí va a estar."}]},
        precio:{dice:"Bencina, comida y algo que brille. Aquí nada se presta.",op:[
          {t:"Trato hecho.",r:"Llévatela. Y que la cuide mejor que a su palabra.",pide:{bencina:2,conservas:2,joyas:1},haz:["compra"]},
          {t:"Es mucho.",r:"Entonces pregúntale a él por qué no vino en persona."}]},
        falta:{dice:"Nos falta una herramienta de la carpa. Qué raro, ¿no?",op:[
          {t:"No sé nada.",r:"Claro. ¿Algo más?"},
          {t:"¿Cambiamos algo?",haz:["trueque"]}]}
      }
    }
  }
};
Object.assign(CONFIG.fama.dice,{
  lider:["Conmigo hablan los que ya conocemos. Parte por los de la entrada."],
  socorro:["¡Aguanta! ¡Nos manda el Osvaldo!","¡Ya te vimos! ¡No te muevas!"],
  bajala:["Baja eso. Aquí se conversa con las manos vacías."]
});
