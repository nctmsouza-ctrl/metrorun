/* Metrorunners · js/juego/ruben-radio.js — Rubén Balacera por radio: lo que dice, cuándo lo dice y su holograma verde, justo arriba de la ventanita de radio.
   Única entrada: rubenDice(evento). La frase sale en la ventanita (radio.js), que pone el turno y los subtítulos; aquí va solo la imagen y la voz.
   Voz grabada: modelos/radio/ruben-<evento>.webm. Esos videos NO van al repositorio, que es público: viven en el PC de Matías. Hoy la voz está apagada (CONFIG.radio.vozRuben): se usan las copias sin pista
   de audio de modelos/radio/mudo/ (ffmpeg -i X.webm -an -c:v copy mudo/X.webm), que se repiten mientras está el texto. Donde no hay video, su retrato.
   Solo del lado del cliente: en red cada uno lo ve en su PC, con los sucesos que ya manda el servidor. Script clásico: el orden de carga de index.html importa. */
"use strict";
// voz: tiene video grabado (el texto es lo que se oye). Las demás esperan su audio: son las que faltan por grabar
const RUBEN_GUION={
  // la vocación, en PM-01 (vocacion-ruben.js). Solo escritas
  oficio_aqui:{txt:"Y tú andái con el filtro de Elisa puesto. Mira: ahí hay trajes esperando, y falta quien se los ponga. Escoge uno."},
  oficio_ven:{txt:"Tú, con el filtro de Elisa. Acércate, estoy en la guardia, al lado de la radio. Hay trajes esperando, y falta quien se los ponga."},
  oficio_listo:{txt:"Te queda. Ese traje ya sabe volver a la casa: hazle caso."},
  oficio_afuera:{txt:"Oye, sin oficio ahí afuera no durái ni una cuadra. Baja a PM-01 y habla conmigo: te paso un traje."},
  tablero:{txt:"Y ahora qué, me vai a decir. Al otro lado de la mesa está el tablero, con todo lo que falta por hacer. Elige una y te la marco en el mapa."},
  notas:{txt:"Cada uno dejó algo a medias. Aquí nadie se muere con todo listo, fíjate."},
  // primero Catalina (rescates.js), después la torre médica
  asigna_catalina:{txt:CONFIG.rescates.quienes.medica.pide+" Tráiganla."},
  asigna_torre:{txt:"Ahora falta la luz. La torre médica del mall grande tiene un generador parado. Busquen los fusibles y las baterías, y tiren la palanca del estacionamiento."},
  entra_torre:{voz:1,txt:"El primer piso es la última defensa. Si ahora está calmado, aprovechen, porque arriba, la verdad, no lo va a estar tanto. Los estoy viendo en el radar. Vayan informándome cómo van."},
  piso6:{voz:1,txt:"Aunque no lo creái, esas cosas son como polillas: van a estar sí o sí persiguiendo la luz. Así que apaga la linterna si no querí fiesta."},
  torre_lista:{txt:"Se ve la luz desde acá. Esa torre ya es de ustedes. Oigan... esos tres golpes, antes de que entrara. No, nada. Después."},
  // la puerta que afirmaba El Ariete (torre-puerta-vista.js)
  pt_aguanta1:{txt:"Aguanta un poco más."},
  pt_aguanta2:{txt:"Aguanta un poco más."},
  pt_aguanta3:{txt:"Aguanta un poco más."},
  voto_luz:{txt:"Alcanza para un solo lado. Decidan ustedes, que yo después reclamo igual."},
  luz_vuelve:{txt:"Y algo de esa corriente llega hasta la casa. Vuelvan, que esto hay que verlo."},
  luz_vuelta:{txt:"Mira cómo quedó. Ahora se ve toda la mugre que teníamos."},
  // misión 5, «Último turno»: La Hora Punta y Rubén (conductor-boca-vista.js), el conductor (conductor-vista.js). Solo escritas
  asigna_aire:{txt:"Catalina dice que el aire de acá abajo está pesado. Entra por la boca del metro, la de la plaza, y hay algo parado encima. Vayan a destaparla, que aquí se respira por turnos."},
  bt_jefa:{urge:1,txt:"¡Es la Hora Punta! La corriente llega al timbre de la entrada, el del cierre de puertas. Tóquenlo: cuando lo oye, abre el pecho."},
  bt_cede:{txt:"Paró... Se está devolviendo a la entrada."},
  bt_sujeta:{txt:"Está sujetando la entrada, y esa canción... Es la Vivi. La tocaba ahí mismo, para que la gente encontrara el metro a oscuras. No le disparen. Tóquenle el timbre."},
  bt_golpes:{txt:"¿Oyeron?... Con ella encima no se oía nada. Eso viene del túnel poniente, y no es una cañería. Bajen a PM-01 y entren por el final del andén, o por la vía."},
  bt_calle:{txt:"Un cabro mecánico... Nacho está acá al lado, mirando el suelo. Siga, don Washington."},
  bt_vengan:{txt:"Antes de que prendan esa cosa, vengan a verme. Vengan todos."},
  asigna_conductor:{txt:"Alguien golpea los rieles en código, en el túnel poniente. O es un conductor, o es un ratón muy educado. Bajen a PM-01 y entren al túnel poniente, por la vía o por el final del andén."},
  co_entra:{txt:"Ese golpeteo viene del tren varado, 150 metros adentro. Todavía le parpadea una baliza: síganla con la linterna. El derrumbe se pasa por la derecha."},
  co_sitio:{urge:1,txt:"Los Topos. Vienen avanzando por la línea desde San Pablo, y quieren quedarse con esta estación. Tienen cercada la cabina. Cúbranse."},
  co_ola:{urge:1,txt:"Con ese ruido despertaron al túnel. ¡Vienen por los dos lados!"},
  co_limpio:{txt:"No se mueve nadie más. Abran la cabina, con cariño."},
  co_escolta:{txt:"Tráiganlo a PM-01. Camina a paso de domingo y no se mueve si lo dejan solo, así que péguensele."},
  co_muere:{urge:1,txt:"Lo perdimos... No, esperen: sigue golpeando. Se volvió a encerrar en la cabina."},
  co_pide:{txt:"Dice que el tren anda. Le faltan dos cosas: sacar el derrumbe que tapa la vía, al final del andén, y una zapata colectora. Hay una en la subestación del fondo, donde se meten Los Topos."},
  co_campo:{urge:1,txt:"Esa es la subestación, y no está vacía. La zapata tiene que estar por ahí. Miren bien antes de entrar."},
  co_zapata:{txt:"Esa es. Llévensela a don Washington. Pesa como mi suegra, así que no la boten."},
  co_trato:{txt:"Trato hecho, entonces. Hay familias ahí. Pero no se confíen: siguen queriendo esta estación."},
  co_quita:{txt:"La tienen. Y se les apagó todo, ¿cierto? Hay familias ahí... Ya. Tráiganla."},
  asigna_bombeo:{txt:"Nos queda agua para un día. La saca la Cámara 3, en La Colonia. Marín andaba en eso: su nota está en el tablero, la bomba a medio armar."},
  ag_aguanta2:{txt:"Aguanta un poco más."},
  ag_motor:{txt:"Es el agua. Las cañerías hablan."},
  bo_fin:{txt:"Ese silbido... Así llamaba a su perro don Mario. Veterinario. De los míos. Y el de la torre era el Nano, que golpeaba tres veces antes de entrar. A los dos los mandé al Templo por mi hija, y no volvieron. Ya está. Ya lo dije."},
  via_bengalas:{txt:"Más bengalas de ella. También andaba por aquí."},
  // misión 4, «El filtro prestado»: Elisa (filtro-vista.js). Solo escritas
  // misión 3, «La línea» (linea-vista.js). Solo escritas
  asigna_nacho:{txt:"Se paró la bomba. La luz de la torre no le alcanza. El que sabe de cables es Nacho, el que tiene luz abajo del Mercado. Tráiganlo."},
  asigna_linea:{txt:"Se paró la bomba. La luz de la torre no le alcanza. Nacho dice que hay otra línea, por los techos, y ya partió para allá. No lo hagan esperar: solo, se pone a hablar."},
  li_parte:{txt:"Nacho corta abajo y tú unes arriba. Si te cae bien el Nacho, mejor."},
  li_mira:{urge:1,txt:"Eso que está en el tramo largo... Eso no es un poste. ¡Muévete!"},
  li_calla:{txt:"Déjenlo. No... no le disparen más."},
  li_aguanta1:{txt:"Te veo por el dron. Las dos puntas, juntas. Aguanta un poco más."},
  li_aguanta2:{txt:"Aguanta un poco más."},
  li_aguanta3:{txt:"Ya casi. Un poco más."},
  li_radio:{txt:"Al Flaco... Después. Bajen al interruptor y decidan."},
  kim_casillero:{txt:"Ese no. Ese no se toca."},
  li_fin:{txt:"Uno, dos, tres. Así contaba el Flaco Orellana antes de conectar. Quería devolverle la luz a su villa. También lo mandé yo. Vuelvan."},
  asigna_filtro:{txt:"Hay bengalas prendidas frente al portón, y nadie de acá las puso. Cada una nos trae visitas, y Catalina tiene gente en camilla. Apáguenlas, y vean de dónde vienen."},
  el_porton:{urge:1,txt:"Ya las vieron. ¡Písenlas antes de que lleguen más!"},
  el_sigan:{txt:"Hay otras, para el norte, y cruzan la plaza. Así las ponía Elisa. Síganlas... y miren bien alrededor, por si hay alguien más."},
  el_dueno:{urge:1,txt:"¡Esa plaza tiene dueño! ¡A la luz, péguense a la luz!"},
  el_quieto:{txt:"¿Por qué se quedó quieto?... ¿Qué tiene en la mano?"},
  el_lista:{txt:"...Esa letra es de la Pame. Era doctora. Se quedaba con los que se iban, para que no se fueran solos. También fue por mí al Templo. Sigan las bengalas."},
  el_llave:{txt:"Esa llave... Déjenla ahí, yo la guardo. ¿Comieron algo?"},
  el_rastro:{txt:"Así las ponía ella, una cada media cuadra. Pasó por la puerta y no golpeó. Sigan."},
  el_baja:{txt:"Eso es el estacionamiento del Mercado. Hay varias ahí abajo, y casi no ven: van donde hay ruido. Caminen."},
  el_ve:{txt:"¿La encontraron?... Contesten. ¿Es ella?"},
  el_llegan:{urge:1,txt:"Van más para allá. Frénenlas lejos de ella, y sin armar escándalo."},
  el_pregunta:{txt:"Volvieron. ¿Qué encontraron?"},
  el_verdad:{txt:"Gracias por decírmelo de frente. Sacó a once de la calle. Esta vez alguien fue por ella."},
  el_no:{txt:"No la hallaron. Ya. Entonces la dejo anotada en la lista de salida, como si volviera."},
  el_nada:{txt:"Traen una llave y no traen a Elisa. No hace falta que digan nada."},
  // misión 6, «Señal» (senal-vista.js). Solo escritas. Lo que dice al final, al lado de él, está en senal-final.js
  asigna_senal:{txt:"Hay tren, hay vía y la reja está abierta. Lo que no hay es a dónde ir. Ariel andaba terminando una antena en lo alto del Templo. Terminémosla."},
  se_cable:{txt:"Ese cable naranjo es de Ariel, y llega hasta arriba del Templo. Pero no anda nadie más ahí... Es por ella. Los oyó. Viene derecho a ustedes."},
  se_nota:{txt:"Espera. Eso que le brilla en la mano... ¿Es un anillo?"},
  se_novia:{txt:"Se está deshaciendo. Ya descansa... Dejó algo en el suelo, cerca tuyo."},
  se_anillo:{txt:"Es el que me contaste. El de Millaray... Yo te dije que por el Templo habían visto gente. Lo dije para que fueras. Perdóname. Tómate el tiempo que querái. Después sigan el cable, y callados: en el techo hay algo tirado, y es más grande que ella."},
  se_despierta:{urge:1,txt:"¡Se está moviendo! ¡Despertó! ¡Sepárense, que no los agarre juntos!"},
  se_porton:{txt:"Cayó... Cayó de verdad. Nunca había visto una cosa así. La antena está ahí mismo. Terminemos esto."},
  se_enciende:{txt:"¡Está andando! No la suelten."},
  // la señal ya salió, y él pide más
  se_salio:{urge:1,txt:"Hay alguien. ¡Hay alguien!... No, espera. No la sueltes. Aguanta un poco más."},
  se_mas0:{txt:"Kim se llevó una radio. Si la tiene prendida, está oyendo esto. Un poco más."},
  se_mas2:{txt:"Esa es mi voz. Todavía anda dando vueltas... Aguanta, que puede venir otra detrás."},
  se_mas3:{txt:"Aguanta un poco más."},
  se_mas4:{txt:"Un poco más. Un poquito más."},
  se_suelta:{txt:"...La soltaste. Y sigue andando sola. Ya. Estuvo bien. A ninguno de ellos le dije que podía... Vuelvan tranquilos, que en la calle no queda nadie. Voy a apagar esto un rato. Hace cuatro meses que no lo apago."},
  se_agota:{txt:"Se quemó... No contestó nadie más. Y yo te iba a seguir pidiendo. Vuelvan, por favor. Voy a apagar esto un rato. Hace cuatro meses que no lo apago."},
  se_manada:{urge:1,txt:"¡Perros! Vienen por detrás. ¡No se paren!"},
  se_alguien:{urge:1,txt:"Hay una bengala prendida en medio de la calle, y alguien al lado. Cuidado."},
  se_marca:{txt:"Es ella. Sigue mostrando la salida. Pasen por su bengala."},
  se_agua:{urge:1,txt:"Esa es el agua de la Cámara 3. Y no viene sola. ¡No paren!"},
  se_llegan:{txt:"Cierren. ¿Están todos?... Don Washington dice que el tren tiene poco espacio. Vayan al andén y decidan qué se sube."},
  se_cuelga:{txt:"Queda un gancho vacío en el tablero de los runners. Vengan a colgar la suya."},
  se_colgo:{txt:"Ese gancho lo guardé harto tiempo. Queda bien ahí... Oye, ven un momento. Te quedaste harto rato arriba, después de que apagué la radio."},
  se_colgo_agota:{txt:"Queda bien ahí. Te quedaste hasta que se quemó, igual que los míos. No lo hagái de nuevo, ni aunque te lo pida yo... Oye, ven un momento."},
  co_listo:{txt:"Vía libre y zapata puesta. Háblenle en el andén: quiere probarlo."},
  co_vence:{txt:"Un tren andando en la Línea 5. Yo no lloro, es el polvo. Don Washington se queda con nosotros."},
  // la cacería del Ahogado (caceria.js). Solo escritas
  cz_huella1:{txt:"Ese pelo es de él. No anda lejos."},
  cz_huella2:{txt:"Está fresco. Van bien."},
  cz_huella3:{urge:1,txt:"Eso está tibio. Aléjense de las tapas."},
  cz_huye:{txt:"Se fue por abajo, herido. Va dejando agua: síganla."},
  cz_guarida:{urge:1,txt:"Ahí duerme. Que no vuelva a salir."},
  cz_muere:{txt:"Ya está, don Mario. Descanse."},
  cz_pieza:{txt:"Cuando puedan, saquen lo que sirva. Nacho hace sellos con esa goma."},
  cz_vuelve:{txt:"Se les fue, y abajo se repone. Queda en el tablero."},
  cz_ariete_huella1:{txt:"Eso lo hizo un cuerno. Es el mismo de la torre: no quedó muerto."},
  cz_ariete_huella2:{txt:"Todavía cae polvo. Van detrás de él."},
  cz_ariete_huella3:{urge:1,txt:"Lo tienen encima. De frente es puro hueso: rómpanle los dos sacos de la espalda."},
  cz_ariete_huye:{txt:"Rompió el pavimento y se metió abajo. Va levantando la calle: síganla."},
  cz_ariete_guarida:{urge:1,txt:"Ahí está. Que no vuelva a hundirse."},
  cz_ariete_muere:{txt:"Ya, Nano. Esa era la última puerta. Descansa."},
  cz_ariete_pieza:{txt:"Llévense ese hueso. Nacho refuerza fierros y hombros con eso."},
  cz_ariete_vuelve:{txt:"Se les fue, y se repone. Queda en el tablero."},
  cz_tendido_huella1:{txt:"Eso lo quemó él. El que anda por los techos."},
  cz_tendido_huella2:{txt:"Todavía está tibio. Miren para arriba."},
  cz_tendido_huella3:{urge:1,txt:"Está encima de ustedes. Revienten los tres aisladores y se viene abajo."},
  cz_tendido_huye:{txt:"Se fue por los techos y se apagó. Dejó quemado hasta donde cayó: síganlo."},
  cz_tendido_guarida:{urge:1,txt:"Ahí no tiene a dónde subirse. Termínenlo."},
  cz_tendido_muere:{txt:"Uno, dos... tres. Buenas noches, Flaco."},
  cz_tendido_pieza:{txt:"Ese cobre le sirve a Nacho, para resortes y suelas. Tráiganlo."},
  cz_tendido_vuelve:{txt:"Se les fue, y se carga de nuevo. Queda en el tablero."},
  cz_sudario_huella1:{txt:"Eso se le cae a él. No se saquen la máscara por nada."},
  cz_sudario_huella2:{txt:"Está fresco. No se separen: busca al que anda solo."},
  cz_sudario_huella3:{urge:1,txt:"Está ahí con ustedes. Sáquenle las máscaras: sin ellas, la niebla se le achica."},
  cz_sudario_huye:{txt:"Se deshizo. Va botando plástico: síganlo antes de que se junte."},
  cz_sudario_guarida:{urge:1,txt:"Ahí se está juntando. Que no termine."},
  cz_sudario_muere:{txt:"Pame... Esta vez no estuviste sola."},
  cz_sudario_pieza:{txt:"Traigan ese plástico. Nacho lo usa para forrar culatas, y Catalina para tapar gente."},
  cz_sudario_vuelve:{txt:"Se les fue, y se arma de nuevo. Queda en el tablero."},
  // los jefes: al verlo, a 66 % y a 33 % de vida (rubenJefes). Solo escritas
  jefe_ariete1:{txt:"Ese es el Ariete. De frente es puro hueso: esperen a que abra la cara, o búsquenle los sacos de la espalda."},
  jefe_ariete2:{urge:1,txt:"Ahora electrifica el suelo. Cuando se marque, salgan o súbanse a algo. Y no peleen pegados."},
  jefe_ariete3:{urge:1,txt:"Está furioso: pega dos o tres veces seguidas. Guarden el impulso para el último golpe."},
  jefe_sudario1:{txt:"El Sudario. Cuando inhala se le abre el pecho: ahí. Grito alto, deslícense; grito bajo, salten."},
  jefe_sudario2:{urge:1,txt:"Va a hundirse y salir al lado de uno. Donde sale, el suelo quema. Y si llora sobre ustedes, sepárense."},
  jefe_sudario3:{urge:1,txt:"Ahora grita dos veces: una alta y una baja. No se confíen con la primera."},
  jefe_ahogado1:{txt:"El Ahogado. La tapa lo protege; cuando la abre, denle en la cara. Y la bomba de la espalda se rompe."},
  jefe_ahogado2:{urge:1,txt:"Está subiendo el agua. Cuando se marque el suelo, arriba de algo. Y cada uno por su lado."},
  jefe_ahogado3:{urge:1,txt:"No los va a dejar respirar. Columna tras columna: no paren de moverse."},
  jefe_tendido1:{txt:"El Tendido. Cuando junta corriente se le levanta el pelo: en la cara, ahí mismo, y pierde el ataque."},
  jefe_tendido2:{urge:1,txt:"Se recargó. Electrifica lo que pisa: salgan o súbanse. Y si se juntan, los rayos les pegan a todos."},
  jefe_tendido3:{urge:1,txt:"Viene rabioso y cambia de blanco. Al que no está mirando, que le apunte a la cara."},
  jefe_horapunta1:{txt:"La Hora Punta. Las tres luces del pecho son lo que duele. Si suena el tren, arriba de algo."},
  jefe_horapunta2:{urge:1,txt:"Despertó. Después de la mano viene la ola. Y bota gente encima: sepárense."},
  jefe_horapunta3:{urge:1,txt:"Le queda poco y lo sabe. Encadena todo. Aguanten hasta que se rinda y denle a las luces."}
};
const RUBEN_RADIO={el:null,foto:null,vids:{},va:null,dichas:new Set(),inicio:0};
// dónde está Rubén para mí. 0: lejos, habla por radio · 1: a su lado · 2: en PM-01, pero no junto a él
const rubenAqui=()=>!started||!enMetro(players[0])?0:Math.hypot(st.x-CONFIG.ruben.x,st.z-CONFIG.ruben.z)<CONFIG.ruben.cerca?1:2;
// cada evento sale con holograma una vez por partida. repite: si la misión se hace de nuevo, la instrucción vuelve, pero solo escrita
function rubenDice(ev,repite){
  const R=RUBEN_RADIO,g=RUBEN_GUION[ev],ya=R.dichas.has(ev);
  if(!g||ya&&!repite)return;
  R.dichas.add(ev);radio(g.txt,g.txt,g.urge?"#ff5060":"#ffcf8a","RUBÉN",ya?"":ev);
}
/* ---- el holograma: lo abre y lo cierra la ventanita (radioAbrir) ---- */
function rubenRadioArmar(){
  const R=RUBEN_RADIO;
  R.el=document.createElement("div");R.el.id="rubenHolo";R.el.hidden=true;
  R.foto=document.createElement("img");R.foto.src="img/radio/ruben.webp";R.foto.alt="";
  R.el.append(R.foto,document.createElement("i"));$("stage").appendChild(R.el);
}
// m: el mensaje que se abre, o null si la ventanita se cierra
function rubenHolo(m){
  const R=RUBEN_RADIO,va=m&&m.voz||null;if(!R.el)return;
  if(R.va&&R.vids[R.va])R.vids[R.va].pause();
  R.va=va;clearTimeout(R.cierra);
  if(!va){R.el.classList.remove("on");R.cierra=setTimeout(()=>R.el.hidden=true,400);return;}
  const v=rubenVoz(va);
  for(const k in R.vids)R.vids[k].style.display=R.vids[k]===v?"":"none";
  R.foto.style.display=v?"none":"";
  R.el.style.bottom=$("stage").clientHeight-RADIO.el.offsetTop+6+"px"; // pegado arriba de la ventanita, mida lo que mida
  R.el.hidden=false;void R.el.offsetWidth;R.el.classList.add("on");
  if(!v)return;
  if(v.currentTime)v.currentTime=0;v.muted=!CONFIG.radio.vozRuben||typeof AUD_MUTED!=="undefined"&&AUD_MUTED;v.volume=1;
  v.play().catch(()=>{if(R.va===va){v.muted=true;v.play().catch(()=>{});}});
}
// el video de ese evento, si está y ya se puede ver
function rubenVoz(ev){const v=RUBEN_RADIO.vids[ev];return v&&!v.falla&&v.readyState>=2?v:null;}
const rubenDura=ev=>{const v=RUBEN_RADIO.vids[ev];return CONFIG.radio.vozRuben&&v&&!v.falla&&isFinite(v.duration)?v.duration+0.4:0;}; // s que la ventanita tiene que esperar a la voz

// partida nueva (startGame): puede volver a decir todo. Los videos se piden aquí, para que cada transmisión parta al instante
function rubenRadioNueva(){
  const R=RUBEN_RADIO;R.dichas.clear();R.inicio=5;rubenAtentoNuevo();
  RADIO.cola=RADIO.cola.filter(m=>!m.voz);if(RADIO.va?.voz)radioAbrir(RADIO.cola.shift()||null);
  const voz=CONFIG.radio.vozRuben;
  for(const ev in RUBEN_GUION){
    if(!RUBEN_GUION[ev].voz||R.vids[ev])continue;
    const v=R.vids[ev]=document.createElement("video");
    v.playsInline=true;v.preload="auto";v.style.display="none";
    v.addEventListener("error",()=>{v.falla=true;});
    v.muted=v.loop=!voz;v.src="modelos/radio/"+(voz?"":"mudo/")+"ruben-"+ev+".webm";v.load();R.el.insertBefore(v,R.el.lastChild);
  }
}

/* ---- las primeras misiones las da él, por radio ---- */
const rubenCampana=()=>AVZ.on&&!AVZ.prueba&&AVZ.C.guarda==="torreMedica"&&!(pesPide()||ariPide()||jefePide()||conPide())&&!(enRed&&red.duelo); // solo en el mapa real, y no en las pruebas de jefes ni en el duelo
const rubenTorreGanada=()=>avzGanada(AVZ.a);
function rubenSalida(){if(rubenCampana()){if(esSobreviviente(prog.voc)){rubenDice("oficio_afuera");return;}rubenAsigna();}}
const rubenEmpezo=()=>AVZ.a.fase>0||Object.keys(AVZ.a.hechos).length>0; // ya fueron directo a la torre: no los devuelve por Catalina
function rubenAsigna(){ // la que toca ahora: Catalina, la torre, volver a ver la enfermería con luz, la Cámara de Bombeo, Elisa, «Último turno» y la señal
  if(!rubenCampana())return;
  if(!rubenTorreGanada()){
    if(RESCV.p.on&&!oficioEsta("medica")&&!rubenEmpezo()){if(RESCV.p.q.medica.f===RESC_FASE.espera){if(RESCV.p.r.medica.vista||rescEtapa(RESCV.p,"medica"))rescRepite("medica");else rubenDice("asigna_catalina");RESCV.dicho=true;}return;}
    if(!AVZ.a.fase)rubenDice("asigna_torre"); // con el generador andando o El Ariete encima ya no hay fusibles que buscar
  }else if(avzVota(AVZ.a))rubenDice("voto_luz"); // primero eligen: los mandaba a volver mientras decidían
  else if(!pmLuz())rubenDice("luz_vuelve");
  else if(EV.on&&EV.e.fase!==3)rubenDice("asigna_bombeo");
  else if(LIN_ON&&LIN.p.fase<LIN_F.hecha&&!FIL.p.fase&&!FIL.p.vista){if(!LIN.p.fase)rubenDice(oficioEsta("mecanico")?"asigna_linea":"asigna_nacho");}
  else if(FIL.p.fase<FIL_F.hecha){if(FIL.p.fase===FIL_F.rastro&&!FIL.p.vista)rubenDice("asigna_filtro");}
  else if(CON.p.fase<CON_FASE.refugio)rubenDice(CON.p.bo===CON_B.pasa?"asigna_conductor":"asigna_aire");
  else if(SEN.p.abierta&&SEN.p.fase===SEN_F.novia&&!SEN.p.vista)rubenDice("asigna_senal");
}
function rubenTorreLista(){if(rubenCampana()){rubenDice("torre_lista");rubenAsigna();}}
// en qué piso de la torre médica está: 0 es la entrada y la escala; null, afuera o en la azotea
function rubenPiso(s){
  const y=ptSuelo(s.x,s.z,s.y),e=s.x-25,n=12-s.z,[e0,n0,e1,n1]=PJ_NUCLEO;
  if(y!==null){const k=Math.round((y-PJ_PAR)/PT.H)+1;return k>PT.NF?null:k;}
  return s.y<PJ_PAR&&e>e0&&e<e1&&n>n0&&n<n1?0:null;
}
// jefes: al acercarse y en cada cambio de fase. La vida ya viaja por la red, así que cada PC lo nota solo
const rubenJefe=e=>e.ari?"ariete":e.sud?"sudario":["ahogado","tendido","horapunta"].includes(e.jx)?e.jx:"";
function rubenJefes(){
  if(introActiva(INT.p)||senViva())return;
  for(const e of enemies){
    if(!e.isBoss||!(e.hp>0)||Math.hypot(e.x-st.x,e.z-st.z)>JEF.cerca||JEFX[e.jx]?.quieto?.(e))continue;
    const k=rubenJefe(e),f=jefFase(e);if(!k||(e.avisada||0)>=f||f===1&&rubenVino(k)<RUBEN_AT.tregua)continue; // si recién avisó que venía, espera
    e.avisada=f;rubenDice("jefe_"+k+f,true);
  }
}
function rubenPaso(dt){ // en cada cuadro en la superficie, desde updAvanzadas
  const R=RUBEN_RADIO;rubenJefes();rubenAtento(dt);
  if(R.inicio>0&&(R.inicio-=dt)<=0)rubenSalida(); // la partida empieza en la calle: ahí da la primera misión
  if(R.dichas.has("entra_torre")&&R.dichas.has("piso6")||!rubenCampana()||rubenTorreGanada())return;
  const k=rubenPiso(st);
  if(k===null)return;
  rubenDice("entra_torre");
  if(k===6)rubenDice("piso6");
}
rubenRadioArmar();
