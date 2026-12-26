/* Metrorunners · js/juego/caceria-jefes.js — las cacerías de los demás jefes: dónde se rastrean, por dónde escapan, dónde tienen la guarida, qué sueltan y cómo hace todo eso su cuerpo.
   Se abren con la torre médica ganada. Las reglas comunes están en caceria.js; los ganchos en cada cuerpo, en su jefe-*.js; lo que se ve, en caceria-jefes-vista.js.
     El Ariete   avenida Pajaritos, al poniente de la torre médica. Escapa corriendo, rompe el pavimento y se hunde. En la guarida no llama a la horda
     El Tendido  de noche, entre la torre médica y la plaza. Escapa de techo en techo y se apaga. En la guarida, a campo abierto, ya no tiene a dónde subirse: pelea en la calle
     El Sudario  de noche, por la plaza. Escapa deshaciéndose en su niebla
   Los lugares están revisados con el mapa real en tests/caceria-jefes.js: suelo abierto, a menos de 330 m a pie de PM-01 y lejos de focos y comunidades.
   Script clásico: va después de caceria.js y de los jefes. */
"use strict";
Object.assign(CAZ_.jefes,{
  ariete:{
    nombre:"Cacería del Ariete",restos:"Restos del Ariete",id:"caceria-ariete",
    pide:"El de la torre no quedó muerto. Anda herido por Pajaritos, al poniente, abriendo muros a cabezazos. Ese hueso para los golpes: a Nacho le sirve.",
    donde:"por Pajaritos, al poniente de la torre médica",rompe:"los dos sacos de la espalda",sigue:"Sigan el pavimento roto hasta donde se esconde.",final:"Empujen la puerta con él, justo después del tercer golpe.",
    suelta:{comun:["hueso",6],rara:["saco",3]},
    huellas:[[[-44,-18],[36,4],[10,6],[-66,2],[60,-2],[-101,73]],[[-108,28],[-98,-2],[-132,48],[-172,26],[-182,4]],[[-138,-18],[-120,32],[-156,-14],[-154,26],[-128,14]]],
    sale:[[-136,6],[-118,6],[-154,6],[-172,6],[-142,21],[-184,-4]], // donde aparece y hacia donde corre al escapar
    corre:{vel:9.5,seg:6,hunde:1.7},  // m/s, s como máximo, y s que tarda en hundirse
    guaridas:[
      {x:-64,z:109,camino:[[-136,8],[-134,20],[-133,31],[-125,41],[-119,51],[-109,57],[-103,67],[-102,79],[-92,86],[-81,90],[-73,100]]},
      {x:-82,z:178,camino:[[-136,11],[-134,22],[-131,33],[-125,43],[-117,51],[-108,59],[-102,69],[-100,81],[-90,86],[-80,91],[-80,103],[-80,115],[-74,125],[-67,135],[-67,147],[-67,159],[-73,169]]},
      {x:-131,z:104,camino:[[-136,8],[-134,20],[-135,32],[-134,44],[-133,56],[-133,68],[-133,80],[-133,92]]}
    ]},
  tendido:{
    nombre:"Cacería del Tendido",restos:"Restos del Tendido",id:"caceria-tendido",
    pide:"Hay uno que anda por los techos entre la torre médica y la plaza, y donde pisa quema. El cobre que trae encima, Nacho lo hace resorte.",
    donde:"de noche, entre la torre médica y la plaza",rompe:"los tres aisladores de arriba",sigue:"Sigan la quemadura y los cables hasta donde cayó.",final:"Él sostiene los cables y cuenta. Bajen la palanca justo en el tres.",
    suelta:{comun:["cobre",6],rara:["aislador",3]},
    huellas:[[[16,-80],[-110,-162],[8,-200],[-97,-94],[14,-150],[-119,-204]],[[-10,-190],[-34,-204],[-109,-160],[10,-170],[-101,-120]],[[-67,-133],[-28,-170],[-61,-169],[-45,-168],[-79,-153]]],
    corre:{saltos:2,seg:14,apaga:1.6}, // saltos de techo en techo, s como máximo, y s que tarda en apagarse
    guaridas:[
      {x:12,z:-180,camino:[[-29,-168],[-20,-168],[-8,-168],[3,-171]]},
      {x:4,z:-250,camino:[[-29,-168],[-19,-174],[-13,-184],[-13,-196],[-13,-208],[-13,-220],[-13,-232],[-5,-241]]},
      {x:-72,z:-270,camino:[[-23,-168],[-14,-177],[-11,-188],[-11,-200],[-12,-212],[-24,-212],[-36,-212],[-48,-213],[-52,-224],[-54,-235],[-65,-236],[-66,-248],[-66,-260]]}
    ]},
  sudario:{
    nombre:"Cacería del Sudario",restos:"Restos del Sudario",id:"caceria-sudario",
    pide:"Botaron máscaras cerca de la plaza, y nadie bota una máscara. Es él, que las junta. Ese plástico no deja pasar ni el olor: a Nacho le sirve.",
    donde:"de noche, por la plaza",rompe:"todas las máscaras de la cabeza",sigue:"Sigan las tiras de plástico hasta donde se junta de nuevo.",final:"Quédense con él y léanle su lista, nombre por nombre.",
    suelta:{comun:["plastico",6],rara:["careta",3]},
    huellas:[[[101,-100],[59,-89],[133,-165],[149,-119],[84,-212],[108,-198]],[[250,-90],[235,-104],[240,-160],[219,-192],[213,-128]],[[262,-170],[256,-140],[293,-152],[270,-190],[262,-108]]],
    lejos:[24,46], // m de los jugadores a los que aparece
    guaridas:[
      {x:328,z:-58,camino:[[262,-143],[262,-131],[267,-121],[276,-112],[285,-103],[294,-94],[303,-86],[311,-76],[319,-67]]},
      {x:366,z:-104,camino:[[262,-145],[262,-133],[266,-122],[275,-113],[284,-104],[293,-95],[302,-86],[313,-82],[325,-81],[337,-82],[346,-91],[356,-98]]},
      {x:224,z:-222,camino:[[262,-150],[262,-162],[262,-174],[260,-186],[251,-195],[242,-204],[233,-213]]}
    ]}
});
if(CAZ_.chico)for(const q in CAZ_.jefes)if(q!=="ahogado")Object.assign(CAZ_.jefes[q],CAZ_.chico,{sale:CAZ_.chico.huellas.flat()}); // en el mapa de prueba, los mismos lugares que El Ahogado
const cazTorre=m=>avzGanada(m.torre),CAZ_TORRE="Primero, la torre médica.";
// de una lista de lugares, el que caiga más cerca sin quedar encima de nadie. null si no cabe en ninguno
function cazSitioSale(L,cuerpo,min=22){
  const A=L.filter(([x,z])=>!ariTopa(cuerpo,x,z)).map(q=>[q,distJugadores(q[0],q[1])]).sort((a,b)=>(a[1]<min)-(b[1]<min)||(a[1]<min?b[1]-a[1]:a[1]-b[1]));
  return A.length?A[0][0]:null;
}
// de una lista de lugares cerca de e, el más lejos de los jugadores
function cazSitioHuye(L,e,max=60){
  const A=L.filter(q=>{const d=Math.hypot(q[0]-e.x,q[1]-e.z);return d>8&&d<max&&!ariTopa(e,q[0],q[1]);}).sort((a,b)=>distJugadores(b[0],b[1])-distJugadores(a[0],a[1]));
  return A[0]||null;
}

// los demás jefes que anden sueltos se van cuando aparece el que cazan: no se pelea contra dos
function cazDespeja(q){
  for(const e of enemies.slice()){
    if(!(e.hp>0)||e.intro||e.sen||cazQuien(e)===q)continue;
    if(e.aho)CAZ_JEFE.ahogado.echa(e);else if(e.sud&&e.sud.acc!=="seva")sudSuelta(e,"seva");else if(e.ten&&e.ten.acc!=="seva")tenSuelta(e,"seva");else if(e.jx==="horapunta"&&!e.pes.turno)CAZ_JEFE.horapunta.echa(e);
  }
}

/* ---- El Ariete ---- */
CAZ_JEFE.ariete={
  abre:cazTorre,antes:CAZ_TORRE,
  echa(){}, // solo sale en la torre, y ya la ganaron
  sale(p){const q=cazSitioSale(CAZ_.jefes.ariete.sale,{r:ARI.radio,h:ARI.alto,pisa:ARI.pisa});return q&&this.nace({x:q[0],z:q[1]});},
  nace(G){const e=arieteNace(G,jefGente());e.g.rotation.y=simRnd()*6.283;arietePoner(e,"entra");return e;},
  guarda:e=>({tq:[...e.ari.tq],tqMax:e.ari.tqMax}),
  guarida(e,pie){const j=pie[0];if(j)e.g.rotation.y=-Math.atan2(j.st.z-e.z,j.st.x-e.x)-Math.PI/2;},
  espera(){},
  corre(e,dt){
    const a=e.ari,C=CAZ_.jefes.ariete.corre;
    if(!a.va){a.va=true;a.tm=0;arietePoner(e,"anda");a.meta=cazSitioHuye(CAZ_.jefes.ariete.sale,e);}
    a.tm+=dt;
    if(a.acc!=="hunde"){
      if(a.meta&&a.tm<C.seg&&Math.hypot(a.meta[0]-e.x,a.meta[1]-e.z)>2)return ariCamina(e,a.meta[0],a.meta[1],C.vel,dt);
      arietePoner(e,"hunde");
    }
    if(a.t>=C.hunde)cazHuyo(e);
    return 0;
  }
};

/* ---- El Tendido ---- */
const TEN_TRANSITO=["nace","agacha","vuela","aterriza","desciende","baja","pie","trepa","sube","corona","cae","derriba"]; // a medio salto o a media fachada: se termina antes de hacer otra cosa
CAZ_JEFE.tendido={
  abre:m=>cazTorre(m)&&(!LIN_ON||!!m.linea&&m.linea.fase===LIN_F.hecha&&m.linea.destino!=="baja"),get antes(){return LIN_ON?linDescansa()?"Lo bajaron del cable. Descansa.":"Primero, «La línea».":CAZ_TORRE;},noche:TEN.noche,deja:25,
  echa(e){if(e.ten.acc!=="seva")tenSuelta(e,"seva");},
  sale:()=>tendidoLlega(true),
  nace(G){const e=tendidoNace(G.x,G.z),a=e.ten;Object.assign(a.B,{x:G.x,y:34,z:G.z});a.arriba=1;tenTramo(e,"cae",{a:{x:G.x,y:groundYAt(G.x,G.z),z:G.z},T:1.3,sup:0});tenPoner(e,"cae");tenCuerpo(e);return e;}, // se deja caer desde la oscuridad
  guarda:e=>({bornes:e.ten.bornes,bv:[...e.ten.bv],mocho:e.ten.mocho}),
  guarida(e,pie){const j=pie[0];if(j)e.g.rotation.y=-Math.atan2(j.st.z-e.z,j.st.x-e.x)-Math.PI/2;},
  espera(){(redMundo?redMundo.ten||(redMundo.ten={}):TEN_SOLO).ya=true;}, // esta noche no vuelve
  // al pie del edificio donde se apagó, o donde iba a caer
  pie(e){
    const a=e.ten,B=a.tr&&a.tr.sup===0?a.tr.a:a.B,t=a.sup===0||a.tr&&a.tr.sup===0?null:tenTechos()[a.k];if(!t)return[B.x,B.z];
    const G=cazCasa(cazDe()),l=tenLadoLibre(e,t,G.x,G.z),w=tenEnMuro(t,l,B.x,B.z,0),n=TEN_N[l],q=tenLibre(e,w.x+n[0]*(TEN.radio+1.2),w.z+n[1]*(TEN.radio+1.2))||{x:w.x+n[0]*3,z:w.z+n[1]*3};return[q.x,q.z];
  },
  // true: ya se movió; false: que siga con el salto que traía
  corre(e,dt){
    const a=e.ten,C=CAZ_.jefes.tendido.corre,T=tenTechos();a.huT=(a.huT||0)+dt;
    if(!a.va){a.va=true;a.brinca=C.saltos;a.ruta=[];tenSuelta(e,null);if(!TEN_TRANSITO.includes(a.acc))tenPoner(e,"anda");}
    if(a.acc==="seva"){if(a.t>=C.apaga)cazHuyo(e);return true;}
    if(TEN_TRANSITO.includes(a.acc))return false;
    if(a.sup===2){a.arriba=1;a.ruta=[];tenPoner(e,"sube");return false;} // colgado de una fachada: primero termina de subir
    if(a.acc!=="anda")tenPoner(e,"anda");
    if(a.huT<C.seg&&a.ruta.length){tenSigue(e,dt);return true;}
    if(a.huT<C.seg&&a.brinca-->0){
      const lejos=t=>distJugadores((t.x0+t.x1)/2,(t.z0+t.z1)/2);
      if(a.sup===0){const j=players.reduce((m,q)=>!m||Math.hypot(q.st.x-a.B.x,q.st.z-a.B.z)<Math.hypot(m.st.x-a.B.x,m.st.z-a.B.z)?q:m,null),u=j&&tenTechoSalto(e,a.B.x*4-j.st.x*3,a.B.z*4-j.st.z*3);if(u)a.ruta=[{salta:u.i}];}
      else{const t=T[a.k],u=t.v.map(i=>T[i]).sort((p,q)=>lejos(q)-lejos(p))[0];if(u&&lejos(u)>lejos(t))tenRutaA(e,u.i);}
      if(a.ruta.length)return true;
    }
    tenPoner(e,"seva");return true;
  }
};

/* ---- El Sudario ---- */
CAZ_JEFE.sudario={
  abre:m=>cazTorre(m)&&(!TUNEL.on||!!m.filtro&&m.filtro.pl===FIL_P.pasa),get antes(){return TUNEL.on?"Primero, enfrentarlo en «El filtro prestado».":CAZ_TORRE;},noche:SUD.noche,deja:25,
  echa(e){if(e.sud.acc!=="seva")sudSuelta(e,"seva");},
  sale(){const {lejos:[a,b],sale:L}=CAZ_.jefes.sudario,s=L&&cazSitioSale(L,_sudCuerpo);if(L)return s&&sudarioNace({x:s[0],z:s[1]}); // L: solo el mapa de prueba, que no tiene la plaza real
    const q=sudLugar(_sudCuerpo,(x,z)=>{const d=distJugadores(x,z);return d>a&&d<b;});return q&&sudarioNace(q);}, // null: prueba de nuevo en el paso que sigue
  nace:G=>sudarioNace(G),
  guarda:e=>({masc:e.sud.masc,mv:[...e.sud.mv]}),
  guarida(e,pie){const j=pie[0];if(j)e.g.rotation.y=-Math.atan2(j.st.z-e.z,j.st.x-e.x)-Math.PI/2;},
  espera(){(redMundo?redMundo.sud:SUD_SOLO).ya=true;}, // esta noche no vuelve
  corre(e){const a=e.sud;if(!a.va){a.va=true;sudSuelta(e,"disuelve");}else if(a.t>=SUD.salta.disuelve)cazHuyo(e);return true;}
};

/* ---- atajos ---- ?mision=caceria-ariete, -pelea, -guarida y -final */
function cazAtajos(quien){
  const con={fase:7,trato:"cambio"},seca={fase:3,destino:"grieta"},D=CAZ_.jefes[quien],en=(q,dx=0)=>()=>[q[0]+dx,groundYAt(q[0]+dx,q[1])+0.05,q[1],Math.PI/2],C=D.guaridas[0].camino;
  Object.assign(CON_PRUEBA,{[D.id]:[con,en(D.huellas[0][0],-4),seca,,,,{quien}],[D.id+"-pelea"]:[con,en(D.huellas[2][0]),seca,,,,{quien,fase:CAZ_F.pelea,n:3}],
    [D.id+"-guarida"]:[con,en(C[Math.max(0,C.length-4)]),seca,,,,{quien,fase:CAZ_F.huye,n:3,sale:C[0]}],[D.id+"-final"]:[con,en(C[Math.max(0,C.length-3)]),seca,,,,{quien,fase:CAZ_F.huye,n:3,sale:C[0],vida:0.02}]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
for(const q in CAZ_.jefes)if(q!=="ahogado")cazAtajos(q);
