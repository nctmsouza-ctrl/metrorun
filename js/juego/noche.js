/* Metrorunners · js/juego/noche.js — la noche vuelve todo más difícil: más Pesadillas, escuadrones veteranos, eventos y mejor botín en las zonas
   peligrosas. También los focos que se vacían al matar mucho en ellos. Números: CONFIG.noche y CONFIG.vaciado.
   Corre igual jugando solo y en el servidor (dentro de redEnMundo); lo que se ve y se oye está en noche-vista.js. El botín lo saca el PC de cada uno.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const NOC=Object.assign({k:0},CONFIG.noche),VAC=CONFIG.vaciado; // k: cuánto de noche es ahora en esta partida, de 0 a 1, con crepúsculo suave
const NOC_SOLO={},nocW=()=>redMundo?redMundo.noc||(redMundo.noc={}):NOC_SOLO;
const nocheMide=()=>NOC.k=pesNoche();
const nocheCiega=()=>NOC.k>=NOC.ciega; // de noche nadie sabe dónde están: ni el minimapa ni Rubén
const nocheMul=m=>1+(m-1)*NOC.k;
const nocheTope=()=>Math.round((DG_.maxActivos||CC_.maxActivos||44)*nocheMul(NOC.tope));
const nocheEnZona=(x,y,z)=>NOC.zonas.find(q=>Math.hypot(x-q.x,z-q.z)<q.r&&y>=(q.y??-99))||null;
const nocheZona=(x,y,z)=>NOC.k<0.5?null:nocheEnZona(x,y,z); // la zona peligrosa de ese punto, solo si es de noche

/* ---- focos: de noche más, en las zonas peligrosas más todavía, y menos donde ya se mató mucho ---- */
const nocheFoco=c=>nocheMul(NOC.cantidad)*(nocheZona(c.x,0,c.z)?nocheMul(NOC.guardiaZona):1)*(1-VAC.max*(c.vacia||0))*(avenidaClara(c.x,c.z,LUZ_.avenida.r)?nocheMul(LUZ_.avenida.quedan):1);
function vaciaFoco(c){c.vacia=Math.min(1,(c.vacia||0)+VAC.porMuerte);}
function reponeFocos(dt){const q=dt/(VAC.dias*CONFIG.cielo.diaMinutos*60);for(const c of CAMPS)if(c.vacia>0)c.vacia=Math.max(0,c.vacia-q);}

/* ---- escuadrón veterano: al amanecer vuelve a su refugio y se guarda; a la noche siguiente sale completo ---- */
function nocheRecoge(c,n,C){
  c.gr.forEach((g,gi)=>{
    if(!g.noche)return;
    if(NOC.k>=0.5){
      if(g.casa){g.casa=null;g.ruta=null;}
      else if(g.ruta){const p=g.ruta[g.wp%g.ruta.length];if(!g.vivos?.length&&distJugadores(p.x,p.z)<=70)g.wp++;} // ese punto está a la vista: salen por otro
      return;
    }
    if(!g.casa){const p=COMUNIDADES[c.ci].puestos[0]||C,q=navCerca(n,p.x,p.z,8);g.casa=q>=0?navP(n,q):{x:C.x,z:C.z};g.ruta=[g.casa];g.wp=0;g.pausa=0;}
    for(const s of c.sl)if(s.g===gi){
      if(s.e&&enemies.includes(s.e)&&g.est==="calma"&&(Math.hypot(s.e.x-g.casa.x,s.e.z-g.casa.z)<9||distJugadores(s.e.x,s.e.z)>60)){removeEnemy(s.e);s.e=null;}
      if(!s.e)s.t=0;
    }
  });
}

/* ---- botín: las mismas cosas, pero de cada una se queda la más rara de varias tiradas; a veces, una pieza de refuerzo ---- */
function nocheTira(tabla,n,rand,filtro,prob=NOC.pieza){
  const c={},R=CONFIG.inventario.rareza;
  if(rand()<prob){c.pieza=1;n--;}
  for(let i=0;i<n;i++){
    let x=rollLoot(tabla,rand,filtro);
    for(let k=0;k<NOC.tiradasExtra;k++){const y=rollLoot(tabla,rand,filtro);if((R[y.id]||0)>(R[x.id]||0))x=y;}
    c[x.id]=(c[x.id]||0)+x.qty;
  }
  return c;
}
function nocheCaja(b){
  const C=NOC.eventos.caja,todo=botinViaje(b,2,0.5);
  for(const L of [C.da,nocheTira(C.tabla,C.tiradas,simRnd,esDeCaja,0)])for(const id in L)todo[id]=(todo[id]||0)+L[id];
  return todo;
}

/* ---- eventos: a lo más uno a la vez ---- */
const nocheAfuera=()=>players.filter(j=>!jugadorFuera(j)&&j.st.y<9&&j.st.y>-2);
// un lugar libre en la calle, entre r0 y r1 m de (x,z) y a más de "lejos" de los jugadores; null si no hay
function nocheSitio(x,z,r0,r1,lejos=0){
  for(let i=0;i<30;i++){
    const a=simRR(0,6.283),r=simRR(r0,r1),px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
    if(px<WX0+12||px>WX1-12||pz<WZ0+12||pz>WZ1-12||inSafe(px,pz)||MAIPU_MAP.interiorAt(px,0.5,pz)||avenidaClara(px,pz,LUZ_.avenida.calma))continue;
    const y=groundYAt(px,pz);
    if(y>-2&&y<1.5&&!eOverlap({r:0.9,h:2,y},px,pz)&&distJugadores(px,pz)>=lejos)return {x:px,y,z:pz};
  }
  return null;
}
const nocheFocoCerca=(x,z)=>CAMPS.reduce((m,c)=>!m||Math.hypot(c.x-x,c.z-z)<Math.hypot(m.x-x,m.z-z)?c:m,null);
// n Pesadillas alrededor de (x,z), entre r0 y r1 m. Su hogar es ese punto
function nocheSaca(tipos,n,x,z,r0,r1,lvl,lejos){
  const L=[];n=Math.min(n,nocheTope()-enemies.reduce((k,e)=>k+!e.hu,0));
  for(let i=0;i<n;i++){
    const p=nocheSitio(x,z,r0,r1,lejos),e=p&&spawnZombieAt(tipos[i%tipos.length],p.x,p.z,{lvl});
    if(e){e.home={x,z};e.leash=140;L.push(e);}
  }
  return L;
}
const NOC_EV={
  horda(j){ // una alarma vieja se dispara y van todas hacia ella
    const E=NOC.eventos.horda,p=nocheSitio(j.st.x,j.st.z,E.a[0],E.a[1]);if(!p)return null;
    const c=nocheFocoCerca(p.x,p.z),L=nocheSaca(E.tipos,E.n,p.x,p.z,E.sale[0],E.sale[1],(c?c.lvl:j.prog.lvl)+1,25);
    return L.length<3?(L.forEach(removeEnemy),null):{...p,L,suena:E.suena};
  },
  suministro(j){ // un bulto en una zona peligrosa; si no hay ninguna cerca, en el foco más duro de los alrededores
    const E=NOC.eventos.suministro,d=q=>Math.hypot(q.x-j.st.x,q.z-j.st.z);
    const Z=NOC.zonas.filter(q=>q.y===undefined&&d(q)<E.lejos&&d(q)>50).sort((a,b)=>d(a)-d(b))[0],c=CAMPS.filter(q=>d(q)>60&&d(q)<260).sort((a,b)=>b.lvl-a.lvl)[0],q=Z||c;if(!q)return null;
    const p=nocheSitio(q.x,q.z,0,Math.max(18,(q.r||0)*0.6),40);if(!p)return null;
    return {...p,lugar:q.nombre||q.name,caja:1,L:nocheSaca(E.tipos,E.n,p.x,p.z,4,12,nocheFocoCerca(p.x,p.z).lvl+1,30)};
  },
  herido(){ // tres de una comunidad, malheridos, cuidando su carga
    const W=humW(),T=W.t;
    for(const c of W.c){
      if(!c||!c.act)continue;
      const C=COMUNIDADES[c.ci].cfg,n=navDe(c.ci),gi=c.gr.findIndex(g=>g.unica),R=humRonda(n,C,{a0:simRR(0,6.283),sentido:1}),q=R&&R.find(p=>distJugadores(p.x,p.z)>60);if(!q)continue;
      c.gr[gi].est="calma";c.gr[gi].obj=null;c.gr[gi].perdidos=0;
      for(const s of c.sl)if(s.g===gi){const a=s.i*2.1,k=navCerca(n,q.x+Math.cos(a)*2.5,q.z+Math.sin(a)*2.5,3,true),p=k>=0?navP(n,k):q;s.puesto={x:p.x,z:p.z,f:a};s.t=T;}
      return {x:q.x,y:groundYAt(q.x,q.z),z:q.z,lugar:C.id,caja:1,L:[],gente:[c,gi]};
    }
    return null;
  }
};
// lo que los navegadores necesitan saber de un evento
const nocheVer=w=>w.noc&&w.noc.ev?nocheDatos(w.noc.ev):null;
const nocheDatos=({id,tipo,x,y,z,lugar,caja})=>({t:"noche",id,tipo,x:red2(x),y:red2(y),z:red2(z),lugar,caja});
function nocheAvisa(q){if(redMundo)redMundo.mis.ev.push(["ciclo",q]);else if(!SIN_DIBUJO)nocheVe(q);}
function nocheEvento(W,tipo){
  const J=nocheAfuera();if(!J.length)return false;
  const j=J[(simRnd()*J.length)|0],T=tipo?[tipo]:Object.keys(NOC_EV).filter(k=>k!==W.ultimo),i=(simRnd()*T.length)|0;
  for(let k=0;k<T.length;k++){
    const t=T[(i+k)%T.length],ev=NOC_EV[t](j);if(!ev)continue;
    W.ids=(W.ids||0)+1;W.n=(W.n||0)+1;W.ultimo=t;W.ev={...ev,id:W.ids,tipo:t,t0:W.t};
    nocheAvisa(nocheDatos(W.ev));return true;
  }
  return false;
}
function nocheCierra(W){
  const ev=W.ev;W.ev=null;W.prox=W.t+simRR(...NOC.eventos.cada);
  (W.sobra||(W.sobra=[])).push(...ev.L);
  if(ev.gente){const [c,gi]=ev.gente;for(const s of c.sl)if(s.g===gi){s.t=Infinity;if(s.e){W.sobra.push(s.e);s.e=null;}}}
  nocheAvisa({t:"noche",fin:ev.id});
}
function nochePaso(dt){ // una vez por paso; revisa cada medio segundo
  const W=nocW();W.t=(W.t||0)+dt;if((W.p=(W.p||0)-dt)>0)return;W.p=0.5;
  // los que quedaron de un evento o de una guardia se van cuando nadie los ve
  if(W.sobra)W.sobra=W.sobra.filter(e=>{if(!enemies.includes(e))return false;if(distJugadores(e.x,e.z)<70)return true;removeEnemy(e);return false;});
  if(!W.guardias)W.guardias={};
  if(NOC.k<0.5){
    if(W.ev)nocheCierra(W);
    for(const id in W.guardias){(W.sobra||(W.sobra=[])).push(...W.guardias[id]);delete W.guardias[id];}
    W.n=0;W.prox=null;return;
  }
  // guardia de las zonas sin foco propio: una por noche
  for(const q of NOC.zonas)if(q.guardia&&!W.guardias[q.id]&&distJugadores(q.x,q.z)<120){
    const L=nocheSaca(q.guardia.tipos,q.guardia.n,q.x,q.z,q.r*0.5,q.r,q.guardia.nivel,25);if(L.length)W.guardias[q.id]=L;
  }
  const ev=W.ev;
  if(ev){
    if(ev.suena>0){ev.suena-=0.5;if(ev.suena%3<0.5){emitNoise(ev.x,ev.z,NOC.eventos.horda.oye,"world");pesLlama(ev.x,ev.z,NOC.eventos.horda.oye,5);}}
    if(ev.gente){const [c,gi]=ev.gente,g=c.gr[gi],V=(g.vivos||[]).filter(e=>e.hp>0);if(!g.ruta&&V.length&&V.every(e=>e.hu.sano)){const C=COMUNIDADES[c.ci].cfg;g.ruta=[{x:C.x,z:C.z}];g.wp=0;g.pausa=0;}} // ya vendados, se vuelven a su refugio
    if(W.t-ev.t0>NOC.eventos.dura&&distJugadores(ev.x,ev.z)>40)nocheCierra(W);
  }else if(W.prox==null)W.prox=W.t+simRR(...NOC.eventos.primero);
  else if(W.t>=W.prox&&(W.n||0)<NOC.eventos.max&&(calW().ev||!nocheEvento(W)))W.prox=W.t+20; // hay uno en la calle (calle.js), nadie afuera o no hubo lugar: más tarde
}
JEFX.balon.noche=nochePaso; // una vez por paso
