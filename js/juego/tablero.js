/* Metrorunners · js/juego/tablero.js — reglas del tablero de misiones de PM-01: junta las misiones que ya existen, dice en qué va cada una y cuál toca ahora.
     hay     se puede hacer ya · va: en curso · falta: todavía no, y dice qué hacer antes · hecha: cumplida
   La que se sigue es de toda la sala: va con el alijo (A.sigue) y así se guarda y viaja sola. Sin elegir, o si la elegida ya no se puede, toca la primera de la lista.
   No inventa estado propio: todo sale de las misiones (m) y del alijo (A). Los textos son funciones porque solo los pide el navegador.
   Corre igual jugando solo y en el servidor (red-ciclo.js). Lo que se ve, en tablero-vista.js; el lugar, en CONFIG.tablero. Script clásico: el orden de carga importa. */
"use strict";
const TAB_=CONFIG.tablero,TAB_EV={x:(EQ_.hoyo.x0+EQ_.hoyo.x1)/2,z:(EQ_.hoyo.z0+EQ_.hoyo.z1)/2};
const tabFaltan=(c,A)=>Object.fromEntries(Object.entries(c).map(([id,n])=>[id,n-(A.stock[id]||0)]).filter(([,n])=>n>0));
// aca(j): la misma línea cuando quien la lee ya está en el lugar, para no mandarlo a donde ya llegó (ahora-vista.js). Vacía si no cambia nada
const tabJunto=(j,q,r)=>Math.hypot(j.x-q.x,j.z-q.z)<r;
const tabA=l=>("a "+l).replace(/^a el /,"al "); // «al taller», «a la farmacia»
// hacia qué lado de la plaza queda algo, sacado de su punto para que la orden no mienta. Vacío si está en la plaza o si el nombre ya lo dice. Con j, desde donde está parado: calza con la flecha del minimapa
const TAB_RUMBO=["norte","nororiente","oriente","suroriente","sur","surponiente","poniente","norponiente"],TAB_PLAZA=CONFIG.plazaMetro.hoyo;
const tabRumbo=(q,j)=>{const x=q.x-(j?j.x:(TAB_PLAZA.x0+TAB_PLAZA.x1)/2),z=q.z-(j?j.z:(TAB_PLAZA.z0+TAB_PLAZA.z1)/2);return !j&&Math.hypot(x,z)<60||/\b(sur|norte|oriente|poniente)/.test(q.lugar)?"":", al "+TAB_RUMBO[(Math.round(Math.atan2(x,-z)/Math.PI*4)+8)%8]+(j?"":" de la plaza");};
// afuera y cerca de la entrada (puerta: [x, z, cómo se ve]), cuál es; ya adentro, nada: ahí toca decir qué hacer
const tabPuerta=(j,q)=>q&&q.puerta&&!tabJunto(j,q,7)&&(tabJunto(j,{x:q.puerta[0],z:q.puerta[1]},TAB_.llego)||tabJunto(j,q,TAB_.llego))&&!MAIPU_MAP.interiorAt(j.x,(j.y||0)+0.5,j.z)?q.puerta[2]:"";
// con el nombre del lugar delante, para quien no leyó la orden de antes: «La bóveda del banco: es el edificio blanco…»
const tabLlega=(j,q)=>{const t=tabPuerta(j,q);return t&&q.lugar[0].toUpperCase()+q.lugar.slice(1)+": "+t[0].toLowerCase()+t.slice(1);};
// lo mismo en una línea, para el cuadro del pendiente que queda a la vista todo el camino: hacia dónde, cómo es la entrada al llegar, y adentro lo que toca hacer
const tabRuta=(j,q,va,ahi)=>tabLlega(j,q)||(tabJunto(j,q,TAB_.llego)?ahi:tabA(q.lugar).replace("a","A")+tabRumbo(q,j)+". "+va);
const tabPm=()=>({x:RESC_PM.x,z:RESC_PM.z}); // lo que se hace en el refugio se marca en su entrada
function tabTorre(A,m){
  const a=m.torre,C=AVZ_.torre,f=C.fusibles.length-avzHechos(a,C.fusibles),b=C.baterias.length-avzHechos(a,C.baterias),n=f+b,llevan=a.cargas?a.cargas.size:0,
    botadas=Object.values(a.sueltas||{}),lejos=botadas.find(q=>!avzEnTorre(C,q)),botada=lejos||botadas[0],
    // lo que falta sin contar k baterías
    resto=k=>n>k?" Después falta"+(n-k>1?"n ":" ")+[f&&f+(f>1?" fusibles":" fusible"),b>k&&(b-k)+(b-k>1?" baterías":" batería")].filter(Boolean).join(" y ")+".":""
  return{id:"torre",de:"Rubén",nombre:"La torre médica",donde:a.fase<2&&lejos&&!llevan?{x:lejos.x,z:lejos.z}:{x:C.x,z:C.z},
    pide:"La torre médica del mall grande está sin corriente. Con luz, esa torre es nuestra.",
    estado:avzGanada(a)?"hecha":a.fase||n<C.fusibles.length+C.baterias.length?"va":"hay",
    ahora:()=>a.fase===2?"Volvió la luz, pero queda el Ariete. Vénzanlo.":llevan?"Lleven la batería al tablero de la torre, en el estacionamiento."+resto(llevan):a.arranque>0?"La corriente viene volviendo. Vuelvan a la torre y aguanten con los accesos cerrados.":lejos?"Una batería de la torre quedó en la calle, en el lugar marcado. Llévenla al tablero de la torre."+resto(1):botada?"Una batería quedó en el suelo de la torre, en "+avzLugar(C,botada)+". Llévenla al tablero, en el estacionamiento."+resto(1):n?"Busquen "+[f&&f+(f>1?" fusibles":" fusible"),b&&b+(b>1?" baterías":" batería")].filter(Boolean).join(" y ")+" dentro de la torre.":"Está todo puesto. Tiren la palanca del estacionamiento y aguanten.",
    paga:()=>"+"+C.xp+" XP y una zona segura"};
}
function tabConductor(A,m){
  const p=m.conductor,F=CON_FASE,D=p.derr.filter(v=>v>=1).length;
  return{id:"conductor",de:"Rubén",nombre:tramoNombre("conductor",m,"Último turno"),donde:p.bo<CON_B.pasa?{x:BTU.lugar.x,z:BTU.lugar.z}:tabPm(),
    pide:p.fase>=F.refugio&&TRM_.on?TRM_.de.conductor.pide:p.bo<CON_B.pasa?"El aire de PM-01 entra por la boca del metro de la plaza, y algo la está tapando.":"Alguien golpea los rieles en código, en el túnel poniente. O es un conductor, o es un ratón muy educado.",
    estado:p.fase===F.hecha?"hecha":p.fase||p.bo&&p.abierta?"va":p.abierta?"hay":"falta",antes:"Primero, «El filtro prestado».",
    ahora:()=>tramoDice("conductor",m)?tramoDice("conductor",m):p.bo<CON_B.porton?"Vayan a la boca del metro, en la plaza, y destápenla. El timbre de la entrada le abre el pecho.":p.bo<CON_B.pasa?"Está sujetando la entrada. Tóquenle el timbre de cierre de puertas.":p.fase<=F.tunel?"En PM-01, entren al túnel poniente por la vía o por el final del andén. El tren está 150 m adentro; el derrumbe se pasa por la derecha.":p.fase===F.sitio?"Saquen a Los Topos que tienen cercada la cabina."
      :p.fase===F.cabina?"Abran la cabina del tren.":p.fase===F.escolta?"Traigan a don Washington a PM-01 sin dejarlo solo.":p.fase===F.prueba?"Don Washington está probando el tren."
      :conListo(p)&&!p.ver?"Rubén pidió que vayan a verlo antes de prender el tren.":conListo(p)?"Hablen con don Washington en el andén: quiere probar el tren.":p.an===AND.pelea||p.an===AND.van?"Los Topos quieren tomarse el andén. Desvíen su carro con el cambio de vía, y a los que se rindan pueden dejarlos ir.":D<1||p.an!==AND.listo?"Despejen el derrumbe que tapa la vía, al final del andén de PM-01. La zapata viene después.":"En el túnel: "+[!p.puesta&&(p.trato==="cambio"?"saquen la zapata del mesón de Los Topos, que ya es de ustedes":"traigan la zapata colectora")].filter(Boolean).join(" y ")+".",
    aca:j=>p.bo>=CON_B.pasa&&p.fase<=F.tunel&&conDentro(j)?"El tren está 150 m adentro. El derrumbe se pasa por la derecha.":"",
    paga:()=>"+"+CN_.xp+" XP, y don Washington se queda en el refugio"};
}
function tabRescate(A,m,o){
  const q=m.resc.q[o],N=OFI_[o].nombre,F=RESC_FASE,busca=m.resc.r[o]&&!m.resc.r[o].vista,hacia=busca?RSC_.quienes[o].hacia[rescEtapa(m.resc,o)]:null,caido=q.f===F.sigue&&herVa(q)&&q.h.e===HER_E.suelo&&!q.h.pm?q.h:null; // caido: Hernán quedó tirado en la calle, hay que volver por él
  return{id:"r:"+o,de:"Rubén",nombre:"Rescatar a "+N,donde:caido?{x:caido.x,z:caido.z}:q.f===F.sigue&&!rescSola(q)?tabPm():hacia?{x:hacia[0],z:hacia[2]}:{x:q.x,z:q.z},pide:RSC_.quienes[o].pide,
    estado:hayOficio(A,o)?"hecha":q.f===F.ola||q.f===F.sigue||q.f===F.adios?"va":"hay",
    ahora:()=>q.f===F.ola?(o==="mecanico"?"Defiendan el generador. Las Pesadillas van donde hay ruido: prendan las bombas para alejarlas, y enciérrenlas en la cámara de frío.":"Boten a las Pesadillas que llegaron por el ruido."):q.f===F.adios?RSC_.quienes[o].adios.ahora:caido?"Hernán quedó en el suelo y le corre el aire. Vuelvan a levantarlo y llévenlo a la enfermería de PM-01.":q.f===F.sigue&&herVa(q)?"Lleven a Hernán a la enfermería de PM-01. Uno lo carga y los demás lo cubren.":q.f===F.sigue?(rescSola(q)?N+" espera en su lugar. Háblenle y caminen hasta PM-01: sigue a quien le hable.":"Caminen con "+N+" hasta PM-01: sigue a quien le hable."):busca?RSC_.quienes[o].busca[rescEtapa(m.resc,o)]:o==="mecanico"?"Nacho está debajo del Mercado, en la sala de máquinas. Se baja por las dos rampas de autos o por la escalera de la nave.":"Vayan a buscar a "+N+". Está en el mapa.",
    aca:j=>hacia?tabJunto(j,{x:hacia[0],z:hacia[2]},32)?RSC_.quienes[o].cerca[rescEtapa(m.resc,o)]:"":o==="mecanico"&&q.f===F.espera&&tabJunto(j,q,120)?"Bajen por la rampa. Nacho está abajo, en la sala de máquinas.":"",
    paga:()=>"+"+RSC_.xp+" XP, y "+N+" atiende en el refugio"};
}
const TAB_ZONA={enfermeria:"la enfermería",taller:"el taller",anden:"el tren",habitaciones:"las habitaciones"};
function tabZona(A,m,z){
  const L=ZON_.misiones[z],n=zonaNivel(A,z),M=zonaFalta(A,z,n),o=L[0].de,p=m.zona,va=p.m===z+":"+n,s=va?zonaPasoDe(p):null,N=OFI_[o].nombre,en=s&&s.t==="aguanta"&&PZA_.lista[zonaMis(p.m).pasos[p.paso+1]?.pieza]?.lugares[0].en; // se prueba donde está la pieza que se trae después
  return{id:"z:"+z,de:N,nombre:M?M.nombre:"Mejorar "+TAB_ZONA[z],pide:M?M.pide:L[Math.min(n,L.length)-1]?.fin||L[0].fin,
    estado:!M?"hecha":!hayOficio(A,o)?"falta":va?"va":"hay",antes:o==="maquinista"?"Primero, «Último turno».":"Primero, rescatar a "+N+".",
    acepta:M&&!va?z+":"+n:"",donde:s?null:tabPm(), // con un paso en curso, sus puntos ya salen en el mapa (zonaMapa)
    ahora:()=>{
      if(!va)return"Acéptenla en el tablero de PM-01, o hablando con "+N+".";
      return!s?"Vuelvan donde "+N+", en PM-01.":s.t==="trae"?pzAhora(p):s.t==="junta"?"Junten lo que falta: "+s.que.filter(q=>!p.h[q.id]).map(q=>q.nombre.toLowerCase()).join(", ")+".":p.on?s.anda||s.como:"Vayan "+tabA(en)+". "+s.como;
    },
    aca:j=>s&&s.t==="trae"?pzAca(p,j):s&&s.t==="aguanta"?!p.on&&tabPuerta(j,s)||(tabJunto(j,s,TAB_.llego)?p.on&&s.anda||s.como:""):"",
    paga:()=>M?"+"+ZON_.xp+" XP y "+TAB_ZONA[z]+" de nivel "+(n+2)+": "+nombreDe(M.da):""};
}
// los encargos: cada uno en su lugar y a su manera (encargos.js)
function tabEncargo(A,m,o){
  const N=OFI_[o].nombre,hay=hayOficio(A,o),q=hay?encDe(A,o):ENC_.lista[o][0],p=m.enca[o],va=!!(hay&&q&&p.k&&p.n===(A.enc[o]||0)),M=va?encMetas(p,q,o)[0]:hay&&q&&q.deja,listo=va&&(p.f===1||p.k.e===1);
  return{id:"e:"+o,de:N,nombre:q?q.txt:"Encargos de "+N,pide:hay&&q?q.pide:"",donde:M&&M.x!==undefined?{x:M.x,z:M.z,r:M.r}:null,estado:!hay?"falta":!q?"hecha":va&&encVa(p)?"va":"hay",antes:"Primero, rescatar a "+N+".",
    ahora:()=>!q?"":listo?"Llévenle "+q.trae+" a "+N+", en PM-01."+(q.cuida?" "+q.cuida:""):"Vayan "+tabA(q.deja.lugar)+". "+q.regla,aca:j=>va&&!listo?!p.k.v&&!Object.keys(p.k.h||{}).length&&tabPuerta(j,q.deja)||(p.k.v||M&&M.x!==undefined&&tabJunto(j,M,TAB_.llego)?q.regla:""):"",paga:()=>q?"+"+q.xp+" XP y "+nombreDe(q.da):""};
}
function tabEstanque(A,m){
  const e=m.estanque;
  return{id:"estanque",de:"Catalina",nombre:tramoNombre("estanque",m,"Agua"),donde:tramoOfrece("estanque",m)?tabPm():TAB_EV,pide:tramoPide("estanque",m,"Queda agua para un día. Marín dejó la bomba de la Cámara 3 a medio armar, en La Colonia."),
    estado:e.fase===3?"hecha":e.fase||e.sello||e.leida?"va":"hay",
    ahora:()=>tramoDice("estanque",m)?tramoDice("estanque",m):e.fase===4?"Cierren el desagüe con la tapa: cuélguenla de la grúa y calmen la corriente con los volantes.":e.fase===2?"Con el agua alta casi no se le ve. Cuando la cámara se seca queda tirado: denle en la cara.":e.fase===1?"La bomba está armada. Lleguen a la palanca sin correr ni disparar.":!e.leida?"Bajen a la Cámara 3 y lean la bitácora de Marisol.":(e.sello?"Falta el rodete, en el fondo de la piscina B":"Busquen el sello en la A y el rodete en el fondo de la B")+", y armen la bomba.",
    paga:()=>"+"+EQ_.xp+" XP y agua en la llave"};
}
function tabLinea(A,m){
  const p=m.linea,F=LIN_F,I=LIN_.interruptor,H=LIN_.hueco,q=LIN_.empalmes[Math.min(p.n,1)];
  return{id:"linea",de:"Nacho",nombre:"La línea",donde:p.fase===F.une?{x:q.x,z:q.z}:p.fase===F.pelea||p.fase===F.cuelga?{x:H.x,z:H.z}:p.fase===F.decide&&!p.oida?{x:LIN_.radio.x,z:LIN_.radio.z}:{x:I.x,z:I.z},
    pide:"Con la pura luz de la torre, la bomba se para. Hay otra línea: va por los techos del mall chico, y está cortada en tres partes. Uno sube y otro la corta abajo.",
    estado:p.fase===F.hecha?"hecha":p.fase?"va":p.abierta?"hay":"falta",antes:hayOficio(A,"mecanico")?"Primero, «Agua».":"Primero, rescatar a Nacho: sabe por dónde va el cable.",
    ahora:()=>p.fase===F.une?"Suban por la escala del mall chico y unan el cable, solo cuando la línea esté cortada. Van "+p.n+" de 3.":p.fase===F.pelea?"Con la línea viva casi no le duele. Péguenle cuando esté cortada."
      :p.fase===F.cuelga?"Volvió al tramo roto y sostiene las dos puntas. Amárrenlas a los postes y empálmenlas.":p.fase===F.decide?p.oida?"Vuelvan al interruptor de la calle y decidan.":"Se soltó. Al lado de él quedó algo.":"Nacho espera en el interruptor de Pajaritos, frente al mall chico.",
    aca:j=>p.fase===F.espera&&tabJunto(j,I,20)?"Háblenle a Nacho, al lado del interruptor.":"",
    paga:()=>"+"+LIN_.xp+" XP y la bomba andando"};
}
function tabFiltro(m){
  const p=m.filtro,F=FIL_F;
  const S=FIL_P,B=FPZ.porton.beng[0],L=FPZ.lee;
  return{id:"filtro",de:"Rubén",nombre:"El filtro prestado",donde:p.fase===F.vuelve?tabPm():p.pl===S.porton?{x:B[0],z:B[1]}:p.pl<S.pasa?{x:L.x,z:L.z}:filBoca(),
    pide:"Alguien prende bengalas frente al portón, y cada una atrae criaturas. Hay que apagarlas y saber de dónde vienen.",
    estado:p.fase===F.hecha?"hecha":p.fase||p.vista||p.pl?"va":"hay",
    ahora:()=>p.fase===F.vuelve?"Vuelvan donde Rubén, en PM-01.":p.fase===F.decide?"Decidan qué hacer, al lado de ella.":p.fase===F.abajo?"Sigan las bengalas, sin hacer ruido.":p.pl===S.porton?"Pisen las tres bengalas del portón.":p.pl===S.rastro?"Sigan las bengalas hasta la plaza."
      :p.pl===S.pelea?"Péguense a las bengalas: ahí no llega su niebla, y a él se le ve el cuerpo.":p.pl===S.lista?"Se quedó quieto, con un papel en la mano.":"Sigan las bengalas hasta el estacionamiento del Mercado.",
    aca:j=>p.fase===F.rastro&&p.pl>=S.pasa&&tabJunto(j,filBoca(),40)?"Bajen por la rampa: ahí sigue el rastro de bengalas.":"",
    paga:()=>"+"+FIL_.xp+" XP y el portón tranquilo de noche"};
}
function tabSenal(m){
  const p=m.senal,F=SEN_F,T={x:SEN_.portal.x,z:SEN_.portal.z};
  return{id:"senal",de:"Rubén",nombre:tramoNombre("senal",m,"Señal"),donde:tramoOfrece("senal",m)?tabPm():p.fase>F.novia&&Array.isArray(p.ani)?{x:p.ani[0],z:p.ani[2]}:p.fase<F.corre?T:tabPm(),
    pide:tramoPide("senal",m,"El tren tiene corriente, vía y la reja abierta, y nadie sabe a dónde ir. Ariel estaba terminando una antena en lo alto del Templo. Hay que terminarla."),
    estado:p.fase===F.hecha?"hecha":p.fase||p.vista?"va":p.abierta?"hay":"falta",antes:"Primero, «Último turno».",
    ahora:()=>tramoDice("senal",m)?tramoDice("senal",m):p.fase===F.cuenta?"Rubén quiere saber qué pasó arriba. Decidan si se lo cuentan.":p.fase===F.cuelga?"Cuelguen su credencial en el tablero de los runners.":p.fase===F.carga?"El tren tiene poco espacio. Decidan en el andén qué se sube.":p.fase===F.corre?"Vuelvan a PM-01. Las flechas de Ariel marcan el camino.":p.fase===F.conecta?"Sostengan la conexión de la antena, en el mirador."
      :p.fase===F.porton?"Peleen en el mirador. Las terrazas se le ponen a tiro; la sala, no tanto.":p.fase===F.sube?Array.isArray(p.ani)?"Quedó algo en el suelo, donde cayó.":"Suban al mirador del Templo. Sigan el cable de Ariel.":"Una criatura cuida la entrada del Templo. Enfréntenla en la explanada, frente a la puerta.",
    paga:()=>"+"+SEN_.xp+" XP y el tren cargado"};
}
// repetible: va al final y no toca sola (libre); hay que elegirla en el tablero, y ahí empieza (cazEmpieza, caceria.js)
function tabCaceria(m,q){
  const p=m.caceria,D=CAZ_.jefes[q],F=CAZ_F,f=p.quien===q?p.fase:F.no,no=f?"":cazFalta(m,q),{comun,rara}=D.suelta,N=id=>CONFIG.inventario.valor[id].nombre.toLowerCase();
  return{id:D.id,caza:q,de:"Rubén",nombre:D.nombre,donde:null,libre:true, // su zona la dibuja cazMapa
    pide:D.pide,estado:f?"va":cazCayo(p,q)?"hecha":no?"falta":"hay",antes:no||CAZ_JEFE[q].antes,
    ahora:()=>f===F.rastro?"Busquen su rastro "+D.donde+". Huellas: "+p.n+" de 3.":f===F.pelea?"Peleen con él. Su punto flaco: "+D.rompe+".":f===F.huye?"Se escapó herido. "+D.sigue:f===F.guarida?"Está en su guarida. Que no se vuelva a ir.":f===F.final?D.final:"Salgan a buscar su rastro "+D.donde+".",
    paga:()=>"Por cazador: "+comun[1]+" de "+N(comun[0])+" y "+rara[1]+" de "+N(rara[0])};
}
// «Lo pendiente»: uno a la vez (pendientes.js). Su marca en el mapa es propia (pendMapa): se puede hacer sin elegirlo
function tabPend(A,m){
  const q=pendCual(A),n=A.pend?.length||0,va=!!q&&m.pend.id===q.id&&m.pend.f===1,L=q&&pendMetas(m.pend,q)[0],
    solo=!!q&&(!q.sinLugar||!!q.alFinal&&L===q.iba),regla=q&&(q.sinLugar&&q.alFinal||q.regla); // con los puntos de ronda o los fajos listos, la orden ya es una sola: a dónde llevarlo
  return{id:"pend",de:"Rubén",nombre:q?"Lo pendiente de "+q.nombre:"Lo pendiente",donde:L&&{x:L.x,z:L.z,r:L.r},pide:q?q.pide:"",
    estado:q?va?"va":"hay":n>=PEN_.lista.length?"hecha":"falta",antes:"Primero, rescatar a "+OFI_.medica.nombre+".",
    ahora:()=>!q?"":!va?"Busquen "+q.la+" en "+q.deja.lugar+tabRumbo(q.deja)+".":!solo?q.regla:"Lleven "+q.la+" "+tabA(q.iba.lugar)+tabRumbo(q.iba)+". "+regla,aca:j=>!q||va&&!solo?"":va?tabLlega(j,q.iba)||(tabJunto(j,q.iba,TAB_.llego)?"Es por aquí. "+regla:""):tabLlega(j,q.deja),paga:()=>q?"+"+PEN_.xp+" XP y "+nombreDe(q.da):""};
}
// en el orden en que conviene hacerlas, que es el mismo en que las pide Rubén por radio (ruben-radio.js): primero Catalina y después la torre. Con la torre ganada siguen «Agua», «La línea», «El filtro prestado», «Último turno» y «Señal», y cada una aparece al cumplir la anterior: del tren no se sabe nada antes
const tabPrimeras=(A,m)=>{const T=tabTorre(A,m),R=Object.keys(RSC_.quienes).map(o=>tabRescate(A,m,o)),L=[T];if(T.estado!=="hecha")return[R[0],T,...R.slice(1)];
  for(const f of [tabEstanque,...(LIN_ON?[tabLinea]:[]),(A,m)=>tabFiltro(m),tabConductor,(A,m)=>tabSenal(m)]){const q=f(A,m);if(q.estado==="hecha"||L.at(-1).estado==="hecha"||q.estado==="va")L.push(q);}if(L.at(-1).id==="linea"&&!hayOficio(A,"mecanico"))R.sort((a,b)=>(b.id==="r:mecanico")-(a.id==="r:mecanico"));return[...L,...R];}; // «La línea» necesita a Nacho: pasa primero
const tableroLista=(A,m)=>{const P=tabPrimeras(A,m),tren=hayOficio(A,"maquinista")||P.some(q=>q.id==="conductor");return[...P,...Object.keys(ZON_.misiones).filter(z=>tren||z!=="anden").map(z=>tabZona(A,m,z)),
  ...Object.keys(OFI_).filter(o=>OFI_[o].encargos.length&&(tren||o!=="maquinista")).map(o=>tabEncargo(A,m,o)),tabPend(A,m),...(P.some(q=>q.id==="estanque")?[]:[tabEstanque(A,m)]),...Object.keys(CAZ_.jefes).map(q=>tabCaceria(m,q))];};
// lo que se muestra: lo que se puede hacer, lo hecho y, de lo que todavía no, solo lo primero. La bomba no aparece hasta ganar la torre, salvo que ya la hayan empezado o elegido
const tableroMuestra=(A,L)=>{const no=L.find(q=>q.estado==="falta"),torre=L.some(q=>q.id==="torre"&&q.estado==="hecha");return L.filter(q=>q.id===A.sigue||(q.estado==="falta"?q===no:q.id!=="estanque"||q.estado!=="hay"||torre));};
const tabSePuede=q=>q.estado==="hay"||q.estado==="va";
// la que toca: la elegida, o la primera que se pueda
const tabToca=q=>tabSePuede(q)&&(!q.libre||q.estado==="va");
const tableroSigue=(A,L)=>L.find(q=>q.id===A.sigue&&tabToca(q))||L.find(q=>!q.libre&&tabSePuede(q))||L.find(tabToca);
const tableroVale=id=>typeof id==="string"&&(["torre","conductor","estanque","filtro","linea","senal","pend"].includes(id)||Object.values(CAZ_.jefes).some(D=>D.id===id)||/^[rze]:/.test(id)&&Object.hasOwn({r:RSC_.quienes,z:ZON_.misiones,e:OFI_}[id[0]],id.slice(2)));
// j elige una en el tablero. Las de una zona quedan aceptadas de una vez. Devuelve lo que pasó, o null
function tableroUsar(A,m,j,id){
  if(j.st.hp<=0||j.st.inmovil||!zonaCerca(j,{...TAB_,pm:true}))return null;
  const q=tableroLista(A,m).find(q=>q.id===id);if(!q||!tabSePuede(q))return null;
  A.sigue=id;if(q.libre&&q.estado==="hay")cazEmpieza(m.caceria,undefined,q.caza);
  if(q.acepta)Object.assign(m.zona,nuevaZona(),{m:q.acepta});
  return{t:"sigue",j,id,zona:q.acepta||undefined};
}
