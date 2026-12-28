/* Metrorunners · js/config-charlas.js — lo que dice la gente de PM-01 cuando se le habla: Eladio, Norma, Sonia, Moisés y Herminia. Los niños y Cristián, en config-charlas-2.js;
   lo que conversan entre ellos, en config-charlas-entre.js. Todo escrito, sin voz grabada. Las reglas, en js/juego/charlas.js.
   quien: de dónde viene y cómo habla, para que lo que se agregue siga siendo suyo
   temas: su historia, en orden y uno por salida: [clave, si, lo que dice, respuestas]. Respuesta: [lo que contestas, lo que te dice, marca que queda guardada]
   suelto: lo demás, [si, frase]: sale lo que calza con el momento, y ninguna se repite mientras quede otra sin decir
   si: condiciones unidas con & (! al revés), en CHA_SI de charlas.js · {o}: o/a según el cuerpo de quien juega. Script clásico: va después de config-vecinos.js. */
"use strict";
CONFIG.charlas={
  // r: m a los que se le puede hablar · lejos: m a los que se corta · letras y piso: s que queda cada frase, por letra y como mínimo · reciente: s que dura lo de «recién llegaste»
  r:1.75,lejos:3.6,letras:17,piso:2.4,reciente:240,peso:3.5, // peso: cuánto más sale lo que calza con el momento que lo de siempre
  // lo que conversan entre ellos: m a los que tienes que estar · m a los que se corta · m entre uno y otro · s entre una conversación y la siguiente [mín, máx]
  oido:5.2,corta:8,junto:3.4,entreT:[16,38],repite:1500, // repite: s antes de volver a oír la misma, cuando ya no quedan nuevas
  // la libreta de Sonia: s en sacarla, s que escribe y tamaño (m)
  libreta:{saca:0.7,escribe:1.6,mide:[0.105,0.15,0.012]},
  gente:{
  eladio:{
    quien:"Manejó micros 41 años y ya casi no ve: conoce a la gente por los pasos. Cría a su nieto Amaro. Habla corto, de usted, y se ríe de sí mismo antes de que lo compadezcan.",
    temas:[
      ["pasos","",["Usted pisa más fuerte con el izquierdo. No es defecto, es costumbre. Todos tenemos un lado que llega primero.","Cuarenta y un años manejando micro. Uno conocía a la gente por cómo subía, antes de verle la cara. Ahora me queda eso no más.","Cuando salieron los cinco conté diez pies. Después sonó la compuerta y conté dos."],
        [["Lo siento, don Eladio.","No lo sienta. Quédese un rato, que la compuerta se oye mejor de a dos."],["¿Cómo pisaba Elisa?","Rápido. Con apuro hasta para ir a tomar agua. Eso es lo que me falta en la mañana: ese apuro."]]],
      ["doctora","medica",["La doctora arrastra un poco el pie derecho cuando está cansada. Hoy lo arrastró todo el día.","Cuando usted llegó con ella, conté sus pasos y conté otros. El Amaro me preguntó de qué me estaba riendo. No me había dado cuenta."],
        [["Hacía falta una buena.","Hacía falta contar para arriba. Llevábamos meses contando para abajo."],["¿Está mejor de la vista?","No, y no va a mejorar. Pero ella me lo dijo mirándome de frente. Eso también se siente."]]],
      ["luz","luz",["Dicen que hay luz. Yo veo una mancha un poco más clara, nada más.","El Amaro me describe las caras de todos. Dice que están más flacos de lo que él pensaba. A oscuras nadie se fija."],
        [["¿Y la mía, cómo la describe?","Dice que tiene cara de no dormir. Le dije que esa es la cara de los que manejan de noche."],["¿No le da pena no verlo?","Pena me da no ver al niño. Lo demás ya lo vi."]]],
      ["hijo","agua",["El papá del Amaro es mi hijo. Era. Todavía no sé cómo se dice.","La primera semana hubo que hacer fila por agua. Le tocaba a uno de los dos. Le dije que fuera él, porque yo no veía bien.","Desde entonces el niño no toma agua sin mirarme primero."],
        [["No fue culpa suya.","Eso les decía yo a los pasajeros cuando chocábamos. Nunca le sirvió a nadie."],["¿El niño lo sabe?","Sabe que fue por agua. Lo otro me lo va a preguntar cuando sea más alto que yo."]]],
      ["recorrido","filtro",["Anoche soñé con el recorrido completo. Los sesenta y dos paraderos, y en todos había gente.","Paraba, abría la puerta y no subía nadie. Me miraban con educación, como cuando la micro va llena.","Desperté y eran los pasos de la Norma. Le tuve que pedir que caminara otra vez, para estar seguro."],
        [["¿Quiénes eran?","Los que dejé en el paradero el último día. Iba lleno. Eso me digo, que iba lleno."],["A mí también me pasa.","Entonces ya sabe. Uno no sueña con los que subieron."]]],
      ["promesa","turno",["Le voy a pedir una cosa y no me conteste rápido.","Si a mí me pasa algo, el Amaro va a querer quedarse cuidando esta compuerta. No lo dejen. Pónganlo a hacer otra cosa, la que sea, pero que mire para adentro."],
        [["Se lo prometo.","Le dije que no contestara rápido. Pero bueno. Lo voy a tomar por dicho."],["Eso tiene que decírselo usted.","Ya sé. Estoy practicando."]]]
    ],
    suelto:[
      ["manana","Buenos días. O eso me dijo la Norma, que es la que decide."],["manana","A esta hora salía la primera micro. Yo la llevaba vacía hasta el tercer paradero, y ese pedazo era mío."],["tarde","Hoy la compuerta ha sonado poco. No sé si eso es bueno."],["noche","De noche el metal se achica y cruje. Los primeros meses me paraba en cada crujido. Ahora me paro cuando no cruje."],
      ["noche","Vaya a acostarse. Yo ya dormí todo lo que tenía que dormir, y fue manejando."],["cartas","La Herminia me dice las cartas. Unas son verdad."],["cartas","No me sople. Si quiere ayudar, dígame si se está riendo."],["herido","Viene cojeando. No me diga que no, que lo oí desde la escalera."],["herido","Está pisando con cuidado. Eso es dolor. Pase a la enfermería antes que a la mesa."],
      ["vuelve","Ya está. L{o} oí bajar los últimos ocho escalones de a dos."],["vuelve","Llegó. El Amaro apostó que hoy traía barro. Yo dije que agua."],["cayo","Se demoró en golpear. Pensé que no iba a golpear."],["hambre","Con hambre se oye mejor. Es lo único bueno que le he encontrado."],["aire","Está pesado aquí abajo. Que alguien le dé a la rueda, aunque sea un rato."],
      ["correa","¿Siente ese chirrido? La correa del ventilador se está cortando. Con un poco de chatarra aguanta."],["grupo","Vienen varios y cada uno pisa distinto. Me gusta. Parece paradero."],["murio","Falta un par de pies en la mañana. No me diga cuál. Ya sé cuál."],["","Si algún día golpea y no le abro, golpee de nuevo. Puede que esté contando."],["","A los conductores nos enseñaban a no mirar hacia atrás. Yo miraba igual, por el espejo."]
    ]
  },
  norma:{
    quien:"Tenía el quiosco en la boca del metro; reparte la comida y el agua. Manuel Molina, el runner, era su hermano chico. Práctica, seca, lleva la cuenta de todo y le pesa cómo la lleva.",
    temas:[
      ["quiosco","",["Treinta años en el quiosco de arriba, al lado de la boca del metro. Toda esta gente me pasó por delante sin mirarme.","Ahora sé cuánto come cada uno y a qué hora le da pena. No sé qué es peor."],
        [["¿A mí me vio alguna vez?","Puede ser. Por cómo mira la comida, le habría fiado."],["¿Qué falta en la cocina?","Conservas. Y alguien que me diga que deje de contarlas."]]],
      ["manuel","medica",["El compresor lo dejó andando el Manuel antes de salir. Suena cada once minutos.","Era mi hermano chico. De otro papá, por eso el apellido. De niños me desarmaba la radio y me la devolvía funcionando peor.","Algún día alguien me va a decir que hay que apagarlo para hacerle mantención. Yo sé que hay que apagarlo."],
        [["Déjelo andando.","Eso hago. Ya sé que no es él. Pero es lo último que tocó y que todavía se mueve."],["Yo puedo estar ahí cuando lo apaguen.","Bueno. Pero no me hable mientras esté apagado."]]],
      ["vuelto","luz",["¿Ve este banano? Adentro hay ocho mil cuatrocientos pesos en monedas.","El último día no alcancé a darle el vuelto a una señora. Salió corriendo. Lo tengo aparte, en este bolsillo."],
        [["Esa plata ya no sirve.","La plata no. Que se la deba, sí."],["¿Cuánto era?","Trescientos pesos. No alcanzaba para nada. Y mire cómo pesa."]]],
      ["medir","agua",["Ayer llené los tazones hasta arriba y la Julieta no quería tomar. Creyó que era de otra persona.","Dos años midiendo. Ahora tengo que enseñarles a tomar sin pedir permiso."],
        [["Se van a acostumbrar.","Ellos sí. Yo sigo despertando de noche para ver si gotea."],["Usted lo hizo bien.","No me diga eso. Yo decidía quién tomaba menos, y siempre elegía a los que no reclamaban."]]],
      ["platos","filtro",["A Elisa le guardé el plato tres noches. A los otros, dos. Al Manuel, una sola.","A mi propio hermano. Pensé que si se lo guardaba más, no iba a poder seguir sirviendo.","No sé para qué se lo cuento. Para que alguien lo sepa, supongo."],
        [["Tenía que darles de comer a diez.","Diez tazones. Los llené derechitos, sin botar una gota. De eso tampoco me perdono."],["Ya no tiene que cargarlo sola.","Páseme ese paño, mejor. Si me quedo quieta me va a ver llorar, y después usted no come."]]],
      ["mesa","turno",["¿Sabe qué hacía mi mamá cuando alguien se iba de viaje? Lo mandaba comido. Si se iba peleado, lo mandaba con doble ración.","Así que, si un día se enoja conmigo, se va a dar cuenta por el plato."],
        [["¿Y con quién está enojada hoy?","Con Rubén. Le serví tres veces y no ha dicho una palabra."],["Yo no me voy a enojar con usted.","Eso mismo decían en el quiosco, hasta que subía el pan."]]]
    ],
    suelto:[
      ["manana","Lávese las manos primero. Después me saluda."],["manana","Amanecimos todos. A mí con eso me alcanza para partir."],["tarde","Si anda por la mesa, no me mueva los tazones. Cada uno sabe cuál es el suyo por la saltadura."],["noche","Ya guardé todo. Si tiene hambre, hay un poco tapado. No haga ruido con la tapa."],["noche","Yo cierro la cocina y me quedo un rato igual. Es el único momento en que nadie me pide nada."],
      ["cocina","No revuelva usted, que se corta. Mentira, no se corta. Es que esto lo hago yo."],["cocina","Pruebe. No, no me diga nada. Con la cara basta."],["nada","No queda qué echarle a la olla. Si encuentran conservas allá afuera, tráiganlas al alijo."],["nada","Hoy no hay almuerzo. A los niños les dije que mañana. Tráigame algo para que sea verdad."],
      ["hambre","Queda poco en la despensa. Estoy sirviendo menos, y los niños ya se dieron cuenta."],["hambre","Al de la guardia le estoy dando menos y le digo que es igual. Él hace como que me cree."],["sed","La cañería no da para todos. Estoy midiendo tazón por tazón."],["sed","Los bidones se vacían más rápido de lo que gotea esa cañería."],["abrio","Abrí una caja de las que trajeron. Hoy comen todos."],["abrio","Se notó en la mesa lo que trajeron. Nadie habló en todo el almuerzo, y eso es lo mejor que le pueden decir a una."],
      ["vuelve","Llegó con vida y con hambre. En ese orden me gusta."],["vuelve","Cuente después. Primero siéntese."],["cayo","Pensé en no servirle. No por castigo. Es que no quería ver el plato lleno."],["herido&medica","Está goteando sangre en mi piso. Eso es de Catalina, no mío. Vaya."],["herido&!medica","Venga, le amarro ese brazo. No sé hacerlo bien, pero sé hacerlo firme."],
      ["murio","Lavé el tazón y lo guardé. Lo volví a sacar. Ahí está, no sé dónde ponerlo."],["","¿Usted come de todo? Pregunto por costumbre. No hay de todo."],["","Mi hermano decía que yo cuento los fideos. No los cuento. Los peso."]
    ]
  },
  sonia:{
    quien:"Sorda de nacimiento, cosía uniformes. Giuliano Donoso, el runner que cantaba por la radio, era su hijo. Escribe en una libreta: frases cortas, exactas, sin pedir perdón por ellas.",
    temas:[
      ["correa","",["No oigo la compuerta. La siento en el piso. Esa noche vibró una sola vez.","Esa correa que trae la cosí yo. Dos puntadas por lado, hilo encerado. Revísela: no se cortó."],
        [["Aguantó todo el camino.","Entonces sirvió para lo que era."],["¿La quiere de vuelta?","No. Una correa se cose para que vuelva puesta en alguien. Volvió."]]],
      ["giuliano","medica",["Giuliano era mi hijo. Todos me dicen lo lindo que cantaba.","Yo le ponía la mano en el pecho y sabía si la canción era triste. Cuando salía, dejaba la mano en la radio.","Esa noche la radio vibró distinto. No cantó. Gritó."],
        [["Aguantó hasta el final.","Ya sé. Siempre fue porfiado. Lo aprendió discutiendo conmigo con las manos."],["No sé qué decirle.","No diga nada. A mí me sirve más que no se vaya."]]],
      ["senas","luz",["Con luz puedo leer labios de lejos. Me entero de más cosas de las que quiero.","Rubén habla solo cuando cree que nadie lo ve. Dice un nombre."],
        [["¿Qué nombre?","El que usted ya sabe."],["Eso es de él.","Sí. Por eso se lo escribo a usted y no lo dejo en la mesa."]]],
      ["uniformes","agua",["Trabajé veintidós años cosiendo uniformes. Miles. Nunca vi a nadie con uno puesto.","Acá sé de quién es cada botón. También cuando no vuelve."],
        [["¿Qué hace con esa ropa?","La achico. Casi todo lo que usan los niños fue de alguien. Amaro anda con las mangas de Ariel."],["Debe ser duro.","Es más dura la ropa guardada."]]],
      ["cristian","filtro",["Cristián me esquiva desde esa noche. Hace turnos dobles y me deja el agua en la puerta, sin tocar.","Cree que no sé que mi hijo fue en su lugar. Le leí los labios esa misma tarde.","No estoy enojada con él. Pero no se lo he escrito."],
        [["Escríbaselo.","Arranqué tres hojas. Todas decían la verdad y ninguna decía eso."],["¿Quiere que se lo diga yo?","No. Tiene que leerlo de mi letra."]]],
      ["hilo","turno",["Le cambié el hilo a su correa mientras dormía. El de antes ya cumplió.","Lo guardé en el costurero, en la cajita de los que volvieron. Es una caja chica."],
        [["Gracias, Sonia.","No me lo diga con la boca. Mire: la mano desde la barbilla, hacia adelante. Eso es gracias."],["Va a haber que buscar una más grande.","Ojalá. Tengo la caja. Es la de los zapatos de Giuliano."]]]
    ],
    suelto:[
      ["manana","Buenos días. Se abotonó mal."],["manana","Soñé con ruido. No sé cómo explicarlo mejor."],["noche","De noche dejo la mano en el muro. Si algo grande camina arriba, lo sé antes que Eladio."],["noche","Apague esa linterna o apúntela al papel."],["costura","Esta manga era de otra persona. Ahora es de Renata. No se lo diga: ella ya sabe."],["costura","No se pare delante de la luz."],["costura","Se me acaba el hilo negro. Si ve un costurero allá afuera, no lo deje."],
      ["herido","Se rajó la ropa. La piel es cosa de Catalina. La ropa, mía."],["vuelve","Sentí la compuerta. Conté sus golpes con el pie."],["vuelve","Trae la correa puesta. Bien."],["cayo","Esa correa la encontré suelta en mi cabeza toda la noche."],["hambre","Norma me sirve igual que siempre y ella no come. Vigílela."],["aire","Los niños están respirando con la boca. Se nota en los hombros."],
      ["ninos","Isidora y Amaro se están peleando con las manos. Van empatados."],["ninos","Les enseñé a hablar en silencio y ahora se dicen garabatos en silencio."],["murio","Hoy nadie movió los labios en la mesa."],["","Si me va a hablar, póngase de frente. Al perfil no le entiendo nada."],["","La gente que oye mira al piso cuando habla. Se pierden la mitad."],["","A veces me dicen «pobrecita» en voz baja. En voz baja se lee igual."]
    ]
  },
  moises:{
    quien:"Panadero. Ayudó a traer a quien juega hasta PM-01 y se quedó sin filtro: desde entonces tose. Papá de Isidora. Habla bajo, para no gastar aire, y con un humor que le tapa el miedo.",
    temas:[
      ["traer","",["No se pare tan lejos, que no se pega. Creo.","Hace un mes l{o} trajimos entre Elisa y yo. Pesaba harto para estar medio muert{o}.","El filtro se me acabó a dos cuadras de aquí. No ponga esa cara: yo iba mirando la aguja."],
        [["Le debo la vida.","Me debe dos cuadras. La vida se la debe a Elisa."],["¿Por qué no me dejaron ahí?","La Isidora me iba a preguntar si había alguien. Y a ella no le sé mentir."]]],
      ["silencio","medica",["Catalina me puso la oreja en la espalda y no dijo nada un buen rato. Cuando un médico se calla, uno empieza a despedirse para adentro.","Iba en la Isidora cuando me dijo que se podía tratar. Tuve que devolverme."],
        [["¿Qué va a hacer cuando se pare?","Pan. No hay levadura, pero la levadura anda en el aire. Hasta en este."],["¿Isidora lo sabe?","Isidora sabe todo. Lo que no sabe es que yo sé que no duerme."]]],
      ["tres","luz",["Me despierto igual a las tres. Veinte años entrando a esa hora a la panadería. El cuerpo no se enteró de nada.","Me quedo quieto y amaso con las manos debajo de la frazada. No se ría."],
        [["No me río.","Un día de estos lo hago con harina, entonces."],["Yo tampoco duermo.","Venga a las tres. No converso mucho, pero acompaño."]]],
      ["mama","agua",["La mamá de la Isidora se fue a trabajar al norte un año antes de todo esto. Mandaba audios los domingos.","La niña me pregunta si está viva. Le digo que no sé, y me mira como si se lo estuviera escondiendo."],
        [["Siga diciéndole la verdad.","Es lo que hago. Todas las noches. Es una verdad bien inútil."],["Quizás esté bien.","Quizás. Con esa palabra la hago dormir hace dos años."]]],
      ["horno","filtro",["El último día dejé el horno prendido. Había cuarenta marraquetas adentro.","Se acabó el mundo y yo corrí tres cuadras con mi hija en brazos pensando en que se me quemaba el pan.","Todavía me da vergüenza que haya sido eso."],
        [["Uno piensa en lo que sabe hacer.","Puede ser. Entonces yo sé hacer pan y correr con ella. No es poco."],["¿Volvió alguna vez?","Una. Estaban todas adentro, negras y paradas en fila. No había nadie que las comprara y seguían en orden."]]],
      ["deuda","turno",["Ya le puedo decir una cosa que no le decía porque estaba en cama y sonaba a despedida.","Si hubiera sabido cómo iba a quedar, l{o} habría traído igual. Lo pensé harto. Tenía tiempo."],
        [["Yo no sé si habría hecho lo mismo.","Ya lo hizo. Fue por Catalina."],["Gracias, Moisés.","De nada. Ahora levántese, que me va a hacer toser."]]]
    ],
    suelto:[
      ["enfermo","Hable usted. Yo escucho, que sale más barato."],["enfermo","Hoy amaneció bien el pecho. Digo bien por no decir igual."],["enfermo","Si la Isidora le pregunta, tosí poco. ¿Estamos?"],["enfermo&noche","De noche se me junta todo aquí. De día se me junta igual, pero hay gente."],["!enfermo","Mire: el aire entra y sale. Uno no lo celebra hasta que le falta."],["!enfermo","Subí los tres escalones de la guardia de una vez. Rubén aplaudió. Me dio rabia y me gustó."],
      ["manana","Huele a algo que casi es pan. Déjeme creerlo un ratito."],["noche","¿Se durmió la Isidora? Mírela usted, que a mí me hace trampa."],["cocina","La masa se trabaja sin apuro. La gente también, dicen. Yo no he visto."],["mesa","Come rápido. Se nota que alguna vez le quitaron el plato."],["vuelve","Volvió. Voy a decirle a la Isidora, que tenía la vista puesta en la compuerta y me decía que no."],["cayo","No haga eso de nuevo. Aquí el que asusta a la gente soy yo."],["herido","Usted está peor que yo. Eso no pasa todos los días."],["hambre","A la Isidora le doy la mitad de lo mío. No me rete, que la Norma ya me retó."],
      ["aire","Cuando afloja la rueda, lo sé antes que nadie. Me avisa el pecho."],["murio","Tenía que haber sido yo. No lo digo de pena, lo digo por orden de llegada."],["","Yo tenía una clienta que siempre pedía el pan más tostado. A veces creo que la oigo pedirlo."],["","Cuarenta y un años. Parezco de sesenta. En la panadería parecía de cincuenta, así que voy en ritmo."]
    ]
  },
  herminia:{
    quien:"Ochenta y un años, de Lumaco. Teje, juega cartas con Eladio y le hace trampa para que él no deje de jugar. Dice cosas duras con voz suave. Marín, el runner, le hacía los mandados.",
    temas:[
      ["trampa","",["Acérquese, que no muerdo. Se me cayeron los dientes con que mordía.","El Eladio no ve las cartas, así que yo se las leo. Le digo tres y es un siete. Él se da cuenta y me deja."],
        [["¿Y por qué lo deja?","Porque si me pilla, tendría que enojarse. Y a esta edad uno no pierde gente por una carta."],["Eso es trampa.","Trampa es que se mueran los de treinta y quede yo. Esto es conversar."]]],
      ["marin","medica",["El Marín me traía el agua. Rubén Marín, no el otro. Me la dejaba al lado y se iba para atrás, sin darme la espalda. Muy raro.","Un día le pregunté. Me dijo que una vez le dio la espalda a su mamá, y que fue la última vez.","Siempre salía al final. Ahora ya sé qué andaba cuidando."],
        [["Se quedó al final esa noche también.","Claro. Si usted lo hubiera conocido, no me lo diría como noticia."],["¿Quién le trae el agua ahora?","El Cristián. Me la deja en la puerta, como si yo mordiera."]]],
      ["chueco","luz",["¿Sabe qué hice con la luz? Vi mi tejido. Dos años tejiendo a oscuras y está todo chueco.","No lo voy a desarmar. Así se va a saber en qué año se hizo."],
        [["Está bonito igual.","Está feo. Pero abriga."],["¿Para quién es?","Partió siendo para mi hermana. Después, para el que llegara. Ahora es para el primero que tenga frío."]]],
      ["pozo","agua",["En Lumaco el agua se sacaba de un pozo, y mi abuela le pedía permiso antes de meter el balde.","Yo encontraba que eran cosas de vieja. Ahora sale agua de la llave y me dan ganas de pedírselo."],
        [["¿Y se lo pide?","Bajito. No le cuente a la Norma, que ya me mide el agua y no quiero que me mida la cabeza."],["¿Qué pasaba si no le pedía?","Nada. Pero uno se quedaba con la sensación de haber entrado a una casa sin golpear."]]],
      ["ruben","filtro",["Rubén viene de noche y se sienta ahí, donde está usted. No dice nada. Yo le doy lana para que me la sujete.","Le he visto las manos. Ese hombre está rezando sin saber que se llama así."],
        [["¿Usted lo perdona?","A mí no me ha hecho nada. Yo no puedo perdonar por otros. Esa fila es de ellos."],["¿Sabe lo que hizo?","Sé que mandó gente y no volvió. Lo demás se lo veo en la espalda."]]],
      ["miedo","turno",["Todos me preguntan si tengo miedo de morirme. No. Me da miedo morirme un día en que falte agua y sobre pena.","Por eso le pregunto a usted cómo están los bidones. No es por copuchenta."],
        [["Ese día no va a llegar luego.","Bueno. Entonces siga trayendo agua, y yo sigo tejiendo."],["Todavía la necesitamos.","No me necesitan. Me quieren, que es más difícil. Vaya, vaya, que se me va un punto."]]]
    ],
    suelto:[
      ["manana","Despertó el día y yo adentro. No me quejo."],["manana","Usted no se peina, ¿cierto?"],["noche","De noche se me pasea la gente por la cabeza. Unos se sientan y otros van de paso."],["noche","Duérmase. El mundo se acaba igual aunque usted esté mirando."],["cartas","No diga qué carta tengo. Hágame así con el ojo, que él no ve."],["cartas","Lleva ganando tres manos. Tuve que esforzarme."],["costura","Páseme la lana. No, esa es la oreja del Eladio, la otra."],["costura","Un punto, y otro punto. No hay más secreto. Pero hay que hacerlos."],
      ["vuelve","Llegó flac{o}. Se fue hace un rato y llegó flac{o}."],["vuelve","Lo primero que hago cuando suena la compuerta es soltar el palillo. Tengo un hoyo por cada vez que salió."],["cayo","Yo ya l{o} tenía conversad{o} con los míos allá arriba. Me hizo quedar mal."],["herido","Eso se cura con tres días de cama. Pero usted no sabe lo que es una cama."],["hambre","Con hambre me acuerdo de los piñones. Mala idea acordarse."],["sed","Se me pega la lengua. Diga algo usted, para que yo no hable."],
      ["aire","Respire por la nariz y despacio. Así se respiraba en la casa cuando se tapaba el fogón."],["murio","Yo iba primero en esa fila. Se me colaron."],["ninos","Esos niños se ríen callados. Es lo más triste y lo más bonito que he visto."],["","¿Cuántos años me echa? No conteste."],["","Yo tuve un marido que hablaba mucho. Desde que se murió, hablo yo."]
    ]
  }
}};
