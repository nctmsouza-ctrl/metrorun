/* Metrorunners · js/config-charlas-entre.js — lo que la gente de PM-01 conversa entre ella, para quien pase cerca. [si, dónde, [[quién, qué dice], ...]]
   dónde: el lugar en que tienen que estar todos (CONFIG.vecinos.lugares), o "" si basta con que estén juntos. Ninguna se repite mientras quede otra sin oír. Las condiciones, en CHA_SI de charlas.js. */
"use strict";
CONFIG.charlas.entre=[
  // las cartas
  ["","cartas",[["herminia","Le tocó un tres, Eladio."],["eladio","¿Un tres?"],["herminia","Un tres."],["eladio","Qué raro. Lo siento como siete."],["herminia","Es que lo tomó al revés."]]],
  ["","cartas",[["eladio","¿Quién va ganando?"],["herminia","Usted."],["eladio","¿Y por qué se ríe?"],["herminia","Por usted, que se alegra tanto."]]],
  ["noche","cartas",[["herminia","Juegue luego, que me va a pillar la muerte con la mano mala."],["eladio","Que espere. Yo la hago pasar cuando termine la partida."]]],
  ["medica","cartas",[["eladio","La doctora camina distinto desde que llegó."],["herminia","Camina como quien tiene dónde ir."],["eladio","Hacía rato que no oía eso."]]],
  ["murio","cartas",[["herminia","Repartí para uno más."],["eladio","Déjelas ahí. Que jueguen solas."]]],
  // la mesa y la cocina
  ["","mesa",[["norma","Come, Isidora. No cuentes las cucharadas."],["isidora","No las cuento. Son catorce."],["norma","¿Ves?"]]],
  ["","mesa",[["amaro","Tata, ¿qué está comiendo?"],["eladio","Lo mismo que tú."],["amaro","¿Y de qué color es?"],["eladio","Dime tú."],["amaro","...Bueno. Verde."]]],
  ["","mesa",[["cristian","Está bueno."],["norma","¿Qué dijiste?"],["cristian","Nada."],["norma","Repítelo mañana."]]],
  ["hambre","mesa",[["renata","Yo no quiero más. Dale lo mío a la Julieta."],["norma","Las dos comen lo que les serví. Y me miran a mí mientras comen."]]],
  ["abrio","mesa",[["moises","Está espesa."],["norma","Abrí una caja."],["moises","¿De las que trajeron?"],["norma","De las que trajeron. Come callado, que se te enfría la suerte."]]],
  ["","cocina",[["norma","Le estás echando mucha agua."],["moises","Así alcanza."],["norma","Así alcanza para que se den cuenta."]]],
  ["medica","cocina",[["moises","Dame tres días y un frasco con tapa. Hago masa madre."],["norma","¿Con qué harina?"],["moises","Con la que no tenemos. Pero el frasco ya puede ir esperando."]]],
  ["luz","cocina",[["norma","Con luz se ve lo que cocino."],["cristian","¿Y?"],["norma","Estábamos mejor antes."]]],
  // los niños
  ["","luche",[["isidora","Pisaste."],["amaro","No pisé."],["isidora","Media raya."],["amaro","Media raya es media no raya."]]],
  ["","luche",[["amaro","¿Qué hay después del cielo?"],["isidora","Te devuelves."],["amaro","Qué fome el cielo."]]],
  ["","luche",[["renata","Más despacio, Amaro. Sonó."],["amaro","Sonó poquito."],["renata","Afuera poquito es harto."]]],
  ["luz","luche",[["isidora","Con luz se ven las rayas."],["amaro","Ya no puedo hacer trampa."],["isidora","Nunca pudiste."]]],
  ["","",[["renata","¿Te lavaste?"],["julieta","Un poco."],["renata","¿Qué parte?"],["julieta","La que se ve."]]],
  ["noche","",[["julieta","¿Hoy es el tercer día?"],["renata","No, Juli."],["julieta","¿Mañana?"],["renata","Duérmete."]]],
  ["","",[["julieta","¿Ese es bueno?"],["renata","Todavía no sé."],["julieta","Yo tampoco. Pero mira triste."]]],
  ["","",[["isidora","Papá, respira normal."],["moises","Estoy respirando normal."],["isidora","Estás respirando para mí."],["moises","...¿Y así?"],["isidora","Así sí."]]],
  ["sano","",[["moises","¿Cuántas van?"],["isidora","No sé."],["moises","¿Cómo que no sabes?"],["isidora","Se me olvidó contar."],["moises","Ven acá."]]],
  ["","",[["amaro","Tata, ¿usted se acuerda de mi cara?"],["eladio","De los cuatro años para atrás, entera."],["amaro","¿Y de ahora?"],["eladio","De ahora tengo la voz. La voz no se arruga."]]],
  ["","",[["amaro","¿Mi papá pisaba fuerte?"],["eladio","No. Entraba y uno no se daba cuenta. Como tú."],["amaro","Por eso no lo oímos."],["eladio","...Por eso, sí."]]],
  // los grandes
  ["","",[["norma","¿Dormiste?"],["cristian","Un rato."],["norma","¿Cuánto es un rato?"],["cristian","Menos de lo que dura esta conversación."]]],
  ["","",[["norma","Le dejas el agua en la puerta a la Sonia y sales arrancando."],["cristian","Tengo que hacer."],["norma","Ella siente los pasos, Cristián. En el piso."],["cristian","..."]]],
  ["","",[["renata","¿Por dónde se devolvían cuando había gente en Pajaritos?"],["cristian","Por atrás. Pegado al muro, sin linterna."],["renata","¿Y si el muro está cortado?"],["cristian","Entonces no te devolvís. Esperái."]]],
  ["","",[["cristian","Sal de ahí, Renata, que ya es tarde."],["renata","Usted está aquí todas las noches."],["cristian","Yo no estoy mirando el tablero."],["renata","Yo tampoco."]]],
  ["","",[["herminia","Hijo, estás flaco."],["cristian","Siempre he sido flaco, señora Herminia."],["herminia","Antes eras flaco de contento."]]],
  ["","",[["norma","Anoche llovió. Se oía en la escalera."],["eladio","No era lluvia."],["norma","¿Y qué era?"],["eladio","Era mucha gente caminando despacio. Pero diga que era lluvia."]]],
  ["","",[["herminia","¿Se acuerda del olor a pan de la esquina?"],["norma","No me haga eso a esta hora."],["herminia","Yo me como el recuerdo. Es lo único que no me mide."]]],
  ["","",[["moises","Cuando me pare voy a hacer pan."],["eladio","Cuando se pare lo voy a oír yo primero."],["moises","¿Y qué va a hacer?"],["eladio","Llorar, supongo. Tengo los ojos para eso no más."]]],
  ["","",[["norma","El compresor sonó raro hoy."],["cristian","Sonó igual."],["norma","Un poco más lento."],["cristian","Sonó igual, Norma. Lo limpié anoche."]]],
  // Sonia, con quien le lee las manos
  ["","",[["isidora","Dice la tía Sonia que le quedó chueco."],["norma","Dile que se come igual."],["isidora","Dice que ya se lo dijo usted misma, con la cara."]]],
  ["","",[["amaro","La tía Sonia me enseñó a decir «tengo hambre» sin hablar."],["norma","¿Y cómo es?"],["amaro","Así. Pero mejor no lo use, que da más."]]],
  ["","costura",[["herminia","No me oye, pero le converso igual. Me contesta con la aguja."],["herminia","Mire. Eso fue un sí."]]],
  // según lo que se hizo afuera
  ["vuelve","",[["norma","¿Lo contaste?"],["eladio","Bajó la escalera entera sin parar."],["norma","Entonces voy sirviendo."]]],
  ["cayo","",[["cristian","¿Cuánto llevaba afuera?"],["eladio","Mucho. Dejé de decirlo en voz alta por los niños."],["cristian","Yo iba a salir."],["eladio","Ya sé. Le oí las botas."]]],
  ["luz","",[["norma","Hay que barrer. No sabía que hubiera que barrer tanto."],["herminia","A oscuras éramos ordenados."]]],
  ["agua","",[["norma","Tomé un vaso entero. De una vez."],["eladio","¿Y?"],["norma","Me dio culpa a la mitad. Después se me pasó."]]],
  ["agua","",[["isidora","Hoy me lavé el pelo."],["moises","Hueles a jabón."],["isidora","¿Es bueno?"],["moises","Es domingo. Hueles a domingo."]]],
  ["filtro","",[["cristian","La encontraron a Elisa."],["norma","Ya supe."],["cristian","¿Le digo a los cabros?"],["norma","Los cabros te van a decir a ti."]]],
  ["turno","",[["eladio","Hay un riel que está cantando."],["moises","¿Eso es bueno?"],["eladio","Es un riel. Pero hacía dos años que no cantaba."]]],
  ["sed","",[["renata","Yo ya tomé."],["norma","No te vi."],["renata","Tomé cuando no miraba."],["norma","Yo siempre miro. Toma."]]],
  ["aire","",[["isidora","Papá, todos están en veinticuatro."],["moises","¿Todos?"],["isidora","Usted, en veintinueve. No quería decirlo primero."]]],
  ["murio","",[["amaro","¿Dónde se fue?"],["norma","Está descansando."],["renata","Se murió, Amaro."],["norma","Renata."],["amaro","Prefiero cuando me lo dice ella."]]],
  ["murio","",[["cristian","Yo cavo."],["moises","Te acompaño."],["cristian","Tú no podís ni con la pala."],["moises","Te acompaño igual."]]]
];
