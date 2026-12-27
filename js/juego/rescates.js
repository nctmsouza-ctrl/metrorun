/* Metrorunners · js/juego/rescates.js — reglas de los rescates: la médica y el mecánico esperan escondidos en el Maipú real.
     espera  hablarle despierta a las Pesadillas del lugar (con Catalina, recién cuando su herido grita: hernan.js)
     ola     hay que botarlas (con Nacho, también distraerlas y encerrarlas: rescates-maquinas.js); si todos se van, se esconde de nuevo
     adios   solo Catalina: antes de irse, la sala decide si se llevan a Hernán en brazos o lo dejan (C.adios). Lo que se decide queda en r.trato y cambia lo que ella trae y cómo camina
     sigue   camina sobre las pisadas de quien lo guía, así pasa por donde pasó su guía. Con una Pesadilla encima se agacha y no avanza
     casa    al llegar al portón entra a PM-01 y abre su tienda (taller.js). Queda para toda la sala y se guarda con el alijo
   Nadie lo puede matar. Aquí no hay pantalla ni sonido: corre igual jugando solo y en el servidor (red-misiones.js). Lo que se ve, en
   rescates-vista.js; números y lugares, en CONFIG.rescates. Script clásico: el orden de carga de index.html importa. */
"use strict";
const RSC_=CONFIG.rescates,RESC_FASE={espera:0,ola:1,sigue:2,casa:3,adios:4},RESC_TRATOS=["carga","deja"],RESC_GUARDA=[...RESC_TRATOS,"tarde"],RESC_PM=MAIPU_MAP.metroEntrance();
const rescNuevo=o=>{const q=RSC_.quienes[o];return{f:0,x:q.x,y:q.y,z:q.z,g:q.giro,de:null,rastro:[],ola:[],nOla:0,t:0,solo:0,miedo:0,calma:0,agacha:false,trato:"",votos:new Map(),votoT:0,...(q.maq?{maq:maqNueva()}:{}),...(q.hernan?{h:herNuevo()}:{})};};
// on: solo en el Maipú real, y no en un duelo · de: id de quien lo guía
// r: el rastro de quien ya no está donde dice Rubén (rescates-rastro.js) · g: lo guardado
const nuevoRescate=g=>rescRetoma({on:MAIPU_REAL_ON,q:Object.fromEntries(Object.keys(RSC_.quienes).map(o=>[o,rescNuevo(o)])),r:nuevosRastros(g)},g);
// los jefes que rondan de noche (Tendido, Sudario) no salen por su cuenta mientras Catalina no esté en casa (y, recién llegada, hasta que todos entren con ella) y nadie pase de principiante. Sus cacerías y pruebas no pasan por aquí
// ni mientras la torre médica está despierta: con su horda y El Ariete basta. El que andaba suelto se va, y esa noche (o esa hora punta) ya no viene otro: recién ganada la torre toca respirar (torreEnVela)
const torreEnVela=()=>{const t=MISR.torre;return !!t&&(t.fase===1||t.fase===2&&!!t.jefe);};
const jefesEsperan=()=>{if(torreEnVela())return true;const p=redMundo?redMundo.mis&&redMundo.mis.resc:typeof RESCV!=="undefined"&&RESCV.p;return !!p&&p.on&&(p.q.medica.f!==RESC_FASE.casa||p.q.medica.recien>0)&&!players.some(j=>j.prog.lvl>=RSC_.jefesDesde);};
const rescSola=q=>q.f===RESC_FASE.sigue&&q.de===null&&(!q.h||q.h.e!==HER_E.brazos); // libre, pero nadie la está llevando: la partida se cerró a medias, o le pidieron esperar
const rescArriba=p=>{const q=p.q.medica,C=RSC_.quienes.medica;return(q.f===RESC_FASE.adios||rescSola(q))&&Math.hypot(q.x-C.x,q.y-C.y,q.z-C.z)<3;}; // sigue donde la encontraron
const rescVale=j=>!j.st.pm&&!j.st.inmovil&&j.st.hp>0;
// dónde hay que estar para hablarle; null si ahora no se puede
function rescLugar(p,que,o){
  if(que==="pista"){const L=rescPista(p,o);return L&&{x:L[1].x,y:L[1].y,z:L[1].z,r:2.1};}
  if(que==="adios"){const k=RESC_TRATOS.includes(o)&&rescAdios(p),q=k&&p.q[k];return q?{x:q.x,y:q.y,z:q.z,r:3.2}:null;}
  if(que==="maquina")return p.on?maqLugar(p.q.mecanico,o):null;
  if(que==="hernan")return herLugar(p,o);
  const q=que==="habla"&&p.on&&typeof o==="string"&&Object.hasOwn(p.q,o)?p.q[o]:null;
  return q&&(q.f===RESC_FASE.espera||q.f===RESC_FASE.sigue&&!herVa(q))?{x:q.x,y:q.y,z:q.z,r:2.4}:null;
}
// quién espera que decidan, o undefined
const rescAdios=p=>p.on?Object.keys(p.q).find(o=>p.q[o].f===RESC_FASE.adios&&!p.q[o].trato):undefined;
function rescGuia(q,j){q.de=j.id;q.rastro=[[j.st.x,j.st.y,j.st.z]];}
// j ya está al lado (lo revisa quien llama). Devuelve lo que pasó, o null
function rescUsar(p,j,que,o){
  if(!rescLugar(p,que,o))return null;
  if(que==="pista")return rescLee(p,j,o);
  if(que==="maquina")return maqUsar(p.q.mecanico,j,o);
  if(que==="hernan")return herUsar(p,j,o);
  if(que==="adios"){
    const k=rescAdios(p),q=p.q[k],primero=!q.votos.size;if(q.votos.get(j.id)===o)return null;
    if(primero)q.votoT=RSC_.quienes[k].adios.voto;q.votos.set(j.id,o);return{t:"voto",j,o:k,id:o,primero};
  }
  const q=p.q[o],C=RSC_.quienes[o];
  if(q.f===RESC_FASE.sigue){
    if(q.de===j.id){q.de=null;q.rastro=[];return{t:"queda",j,o,pide:true};}
    rescGuia(q,j);return{t:"sigue",j,o};
  }
  q.f=RESC_FASE.ola;q.solo=q.nOla=0;q.ola=[];if(!q.h)rescLanza(q,C);
  return{t:"encuentra",j,o};
}
// C.olas: varias, cada una con sus tipos y sus entradas (por: cuáles de C.sale); sin olas, una sola con C.n y C.tipos
function rescLanza(q,C){
  const O=C.olas?C.olas[q.nOla]:C,n=(O.n||O.tipos.length)+(C.porJugador??RSC_.porJugador)*(players.length-1),lvl=Math.max(...players.map(k=>k.prog.lvl));
  q.t=0;q.nOla++;q.ola.push(...llegaOla(llegaTipos(O.tipos,n),O.por?O.por.map(i=>C.sale[i]):C.sale,{lvl,leash:C.oyen||RSC_.oyen,m:C.disp}));rescLlama(q);
}
// las de la oleada saben dónde está
function rescLlama(q){for(const e of q.ola){e.prov=Math.max(e.prov,4);e.alert=Math.max(e.alert,4);if(!e.obj||!rescVale(e.obj)){e.lastX=q.x;e.lastZ=q.z;}}}
function rescOla(q,o,dt,js,ev){
  const antes=Math.floor(q.t),C=RSC_.quienes[o],oyen=C.oyen||RSC_.oyen;q.t+=dt;
  q.ola=q.ola.filter(e=>e.hp>0&&enemies.includes(e));
  const cerca=js.filter(j=>rescVale(j)&&Math.hypot(j.st.x-q.x,j.st.z-q.z)<oyen);
  q.solo=cerca.length?0:q.solo+dt;
  if(q.solo>RSC_.solo){if(q.maq)maqApaga(q);for(const e of q.ola)removeEnemy(e);Object.assign(q,rescNuevo(o));ev.push({t:"vuelve",o});return;}
  if(!cerca.length)return;
  if(q.maq)maqPaso(q,dt,js,ev);
  if(herAntes(q,o,dt,ev))return;
  if(q.h&&Math.floor(q.t)!==antes&&Math.floor(q.t)===HER_.tabla)ev.push({t:"tabla",o});
  if(C.olas&&q.nOla<C.olas.length){ // viene otra: cuando quedan pocas o ya pasó su rato
    if(q.ola.length<=C.quedan||q.t>C.cada){ev.push({t:"otra",o,n:q.nOla});rescLanza(q,C);}
    else if(Math.floor(q.t)!==antes)rescLlama(q);
    return;
  }
  if(!q.ola.length&&q.t>=(q.h?HER_.ata:0)||q.t>(C.tope||RSC_.topeOla)){ // el tope es por si alguna quedó atascada
    q.ola=[];if(q.maq)maqApaga(q);
    if(RSC_.quienes[o].adios){q.f=RESC_FASE.adios;q.t=q.votoT=0;q.trato="";q.votos.clear();ev.push({t:"adios",o});}
    else rescLibre(q,o,cerca,ev);
  }else if(Math.floor(q.t)!==antes)rescLlama(q);
}
function rescLibre(q,o,js,ev){
  const d=j=>Math.hypot(j.st.x-q.x,j.st.z-q.z),j=js.filter(rescVale).sort((a,b)=>d(a)-d(b))[0];
  q.f=RESC_FASE.sigue;if(!herVa(q)&&j&&d(j)<6&&Math.abs(j.st.y-q.y)<2)rescGuia(q,j);
  ev.push({t:"libre",o,j:q.de===null?undefined:j});
}
// deciden los que están con ella: más de la mitad, al tiro; si no, cuando se acaba el tiempo. Después la escena dura lo suyo y ella parte
function rescDecide(p,q,o,dt,js,ev){
  const A=RSC_.quienes[o].adios;
  if(q.trato){if((q.t+=dt)>=A[q.trato].dura)rescLibre(q,o,js,ev);return;}
  const fin=!!q.h&&q.h.aire<=0;if(!q.votos.size&&!fin)return; // se acabó el cilindro discutiendo: ya no alcanza para llevarlo
  const L=js.filter(j=>rescVale(j)&&Math.hypot(j.st.x-q.x,j.st.z-q.z)<A.r&&Math.abs(j.st.y-q.y)<3);
  for(const id of [...q.votos.keys()])if(!L.some(j=>j.id===id))q.votos.delete(id);
  const g=fin?"deja":votoGana(q.votos,L,(q.votoT-=dt)<=0,RESC_TRATOS);if(!g)return;
  q.trato=g;q.t=0;q.votos.clear();if(p.r[o])p.r[o].trato=g;ev.push({t:"trato",o,id:g});
}
// lo que trae al llegar, siempre (C.da) o según lo que decidieron: va al alijo. Devuelve qué fue, o null
function rescTrae(p,A,o){
  const D=RSC_.quienes[o].da||RSC_.quienes[o].adios?.[p.r[o]?.trato]?.da;if(!D)return null;
  for(const id in D)A.stock[id]=(A.stock[id]||0)+D[id];return D;
}
const rescLejos=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function rescSigue(q,o,dt,js,ev){
  const casa=Math.abs(q.y)<3?Math.hypot(q.x-RESC_PM.x,q.z-RESC_PM.z):Infinity,j=js.find(k=>k.id===q.de);
  const queda=()=>{q.de=null;q.rastro=[];ev.push({t:"queda",o,j});};
  q.agacha=false;
  const lleva=herVa(q);if(lleva&&!j)q.de=null; // se fue de la partida
  if(lleva?q.h.pm:casa<RSC_.llega||casa<RSC_.cerca&&j&&j.st.pm){q.f=RESC_FASE.casa;q.de=null;q.rastro=[];q.recien=RSC_.jefesTras;ev.push({t:"llega",o,j});return;}
  if(lleva&&herEscolta(q,dt,js)||q.de===null)return;
  if(!j||j.st.pm){queda();return;}
  const s=j.st,yo=[q.x,q.y,q.z],el=[s.x,s.y,s.z],u=q.rastro.at(-1)||yo,d=rescLejos(el,u);
  if(d>RSC_.salto||q.rastro.length>RSC_.rastro){if(!lleva){queda();return;}[q.x,q.y,q.z]=el;q.rastro=[];return;} // con Hernán no se queda atrás
  if(d>0.7&&s.onGround&&!s.inmovil)q.rastro.push(el);
  // con una Pesadilla encima se queda agachado; si dura mucho, se anima y corre
  q.calma=Math.max(0,q.calma-dt);
  if(!q.calma&&enemies.some(e=>e.hp>0&&Math.abs(e.y-q.y)<3&&Math.hypot(e.x-q.x,e.z-q.z)<RSC_.miedo)){
    if((q.miedo+=dt)<RSC_.miedoDura*(RSC_.quienes[o]?.adios?.[q.trato]?.miedo??1)){q.agacha=true;return;}
    q.calma=RSC_.calma;
  }
  q.miedo=0;
  const falta=rescFalta(q,el)-RSC_.sep;
  rescAnda(q,Math.min(falta,clamp(falta*1.1,...RSC_.vel)*dt));
}
// m que le quedan por el rastro, y de ahí hasta el
function rescFalta(q,el){let n=0,a=[q.x,q.y,q.z];for(const b of q.rastro){n+=rescLejos(a,b);a=b;}return el?n+rescLejos(a,el):n;}
// avanza por el rastro
function rescAnda(q,paso){
  while(paso>1e-4&&q.rastro.length){
    const b=q.rastro[0],dx=b[0]-q.x,dy=b[1]-q.y,dz=b[2]-q.z,l=Math.hypot(dx,dy,dz);
    if(Math.hypot(dx,dz)>0.05)q.g=Math.atan2(-dx,-dz);
    if(l<=paso){[q.x,q.y,q.z]=b;q.rastro.shift();paso-=l;}
    else{const k=paso/l;q.x+=dx*k;q.y+=dy*k;q.z+=dz*k;paso=0;}
  }
}
// un paso; gente: los que ya viven en PM-01. Devuelve lo que pasó: libre, vuelve, queda, llega, vista, atasco
function rescPaso(p,dt,js,gente){
  const ev=[];if(!p.on)return ev;
  herPaso(p,dt,js,ev);
  for(const o in p.q){
    const q=p.q[o];
    if(q.recien>0)q.recien=js.every(j=>j.st.pm)?0:q.recien-dt;
    if(gente.includes(o)){q.f=RESC_FASE.casa;continue;}
    if(p.r[o])rescRastro(p,o,dt,js,ev);
    if(q.f===RESC_FASE.ola)rescOla(q,o,dt,js,ev);
    else if(q.f===RESC_FASE.adios)rescDecide(p,q,o,dt,js,ev);
    else if(q.f===RESC_FASE.sigue)rescSigue(q,o,dt,js,ev);
  }
  return ev;
}
// lo que viaja por la red: {oficio: [fase, x, y, z, giro, quién lo guía (0: nadie), agachado, y si dejó rastro: sus pistas halladas, si ya la vieron, lo decidido con Hernán, los votos, los s que quedan y cómo está él (herFoto); y si hay máquinas, cómo están (maqFoto)]}
const rescFoto=p=>p.on?Object.fromEntries(Object.entries(p.q).map(([o,q])=>[o,[q.f,...[q.x,q.y,q.z,q.g].map(v=>Math.round(v*100)/100),q.de||0,q.agacha?1:0,...(p.r[o]?[p.r[o].pistas,p.r[o].vista?1:0,q.trato,[...q.votos],Math.ceil(q.votoT),herFoto(q.h)]:[]),...(q.maq?[maqFoto(q.maq)]:[])]])):{};
