/* Metrorunners · js/juego/zonas-modos.js — lo que hay que hacer mientras se defiende algo en las misiones de las zonas de PM-01: cada mejora se juega distinto.
     mano     mantener E (que "mano"; al soltar, "suelta"). Sin nadie no avanza; con baja, además se devuelve. Con calla solo llegan Pesadillas mientras se hace ruido, y al parar se olvidan
     presion  la aguja sube sola: hay que botarla (que "mueve") cuando está alta. Si llega al tope revienta: se pierde tiempo y el ruido trae más
     fusible  la luz se corta a ratos: hay que subir el automático en un tablero que está en otra parte (que "mueve", ahí)
     gira     la antena se gira de a un rumbo (que "mueve") hasta que la señal llega limpia, y a mitad de camino se pierde
   p.q = {v: presión o rumbo, m: rumbo bueno, n: cortes o pérdidas que ya pasaron, f: ¿sin luz?, s: señal de 0 a 4, u: ¿hay alguien en eso?}. Los números, en CONFIG.zonas.modos.
   Corre igual jugando solo y en el servidor. Lo que se ve, en zonas-modos-vista.js. Script clásico: va después de piezas.js. */
"use strict";
const ZMO_=ZON_.modos;
// lo que hay al lado de lo que se defiende y no se mueve (junto: la antena, la bomba, la mesa): choca igual jugando solo y en el servidor. a, b: metros a la derecha y al frente del mueble
const zmJunto=s=>{const {a,b}=s.junto,c=Math.cos(s.giro),n=Math.sin(s.giro);return[s.x+a*c+b*n,s.z-a*n+b*c];};
for(const s of [...Object.values(ZON_.misiones).flat().flatMap(M=>M.pasos),...CONFIG.volver.pendiente.lista.flatMap(q=>[q.deja,q.iba])])if(s.junto){const [x,w]=zmJunto(s),[an,al,fo]=s.junto.caja,de=Math.abs(Math.sin(s.giro))>0.7;addBox(x,s.y,w,de?fo:an,al,de?an:fo,"b");}
const zmSenal=q=>{const n=ZMO_.gira.rumbos,d=Math.abs(q.v-q.m);return n/2-Math.min(d,n-d);};
function zmParte(p,s){
  p.manos.clear();p.q=null;if(!s.modo)return;
  const q=p.q={v:0,m:0,n:0,f:false,s:0,u:false};
  if(s.modo==="gira"){q.m=2+Math.floor(simRnd()*(ZMO_.gira.rumbos-3));q.s=zmSenal(q);} // nunca parte apuntando bien
}
// dónde hay que estar para hacerlo; null si ahora no se puede
function zmLugar(p,s,que){
  const q=p.q;if(!p.on||!q)return null;
  if(s.modo==="mano")return que==="mano"?{x:s.x,y:s.y,z:s.z,r:2}:null;
  if(que!=="mueve")return null;
  const o=s.modo==="fusible"?s.tablero:s;
  return s.modo==="fusible"&&!q.f||s.modo==="presion"&&q.v<ZMO_.presion.bota?null:{x:o.x,y:o.y,z:o.z,r:2};
}
// j ya está al lado y de pie
function zmUsar(p,s,j){
  const q=p.q,m=p.m;
  if(s.modo==="mano"){p.manos.add(misId(j));return null;}
  if(s.modo==="presion"){q.v=0;return{t:"purga",j,m};}
  if(s.modo==="fusible"){q.f=false;return{t:"luz",j,m};}
  q.v=(q.v+1)%ZMO_.gira.rumbos;q.s=zmSenal(q);return{t:"gira",j,m,s:q.s};
}
// un paso; devuelve cuánto avanza el reloj: 1 normal, 0 parado, menos de 0 se devuelve
function zmPaso(p,s,dt,js,ev){
  const q=p.q,m=p.m;if(!q)return 1;
  if(s.modo==="mano"){
    const L=zmLugar(p,s,"mano");let quien=null;
    for(const id of [...p.manos]){const j=js.find(k=>misId(k)===id);if(j&&j.st.hp>0&&!j.st.inmovil&&zonaCerca(j,L))quien=j;else p.manos.delete(id);}
    q.u=!!quien;
    if(s.calla)p.oye=quien?{x:quien.st.x,z:quien.st.z,t:1}:null;
    return quien?1:s.baja?-ZMO_.mano.escapa:0;
  }
  if(s.modo==="presion"){
    const C=ZMO_.presion;if((q.v+=dt/C.sube)<1)return 1;
    q.v=0;p.t=Math.max(0,p.t-C.pierde);zonaOla(p,s,C.ola);ev.push({t:"revienta",m});return 0;
  }
  if(s.modo==="fusible"){
    const C=ZMO_.fusible;if(!q.f&&p.t>=C.cortes[q.n]*s.dura){q.n++;q.f=true;ev.push({t:"corte",m});}
    return q.f?-C.baja:1;
  }
  const C=ZMO_.gira;
  if(p.t>=C.cambia[q.n]*s.dura){q.n++;q.m=(q.m+2+Math.floor(simRnd()*(C.rumbos-3)))%C.rumbos;q.s=zmSenal(q);ev.push({t:"pierde",m});}
  return q.s===C.rumbos/2?1:q.s===C.rumbos/2-1?C.lado:0;
}
// lo que dice el panel mientras se defiende: [qué se mide, cómo va, qué hacer]. mide: [qué, cuánto al partir, cuánto al terminar, en qué]. j: dónde está quien lo lee; solo: no queda nadie al lado
const zmCero=(k,n)=>"●".repeat(k)+"○".repeat(Math.max(0,n-k));
function zmTexto(p,s,j,solo){
  const q=p.q,falta=Math.max(1,Math.ceil(s.dura-p.t)),M=s.mide,va=M&&Math.round(M[1]+(M[2]-M[1])*clamp(p.t/s.dura,0,1)),n=ZMO_.gira.rumbos/2;
  let r;
  if(!s.modo)r=["Faltan",falta+" s","No te alejes: si queda solo, se apaga"];
  else if(s.modo==="mano")r=s.calla?[M[0],va+M[3]+(q.u?", con ruido":", en silencio"),q.u?"Atrae a las Pesadillas. Si vienen, suelta E":"Mantén E para seguir cortando"]:[M[0],va+" de "+M[2]+M[3],q.u?"No sueltes E, que se devuelve":va?"Se está devolviendo. Mantén E":"Mantén E para bombear"];
  else if(s.modo==="presion")r=["Presión",zmCero(Math.min(10,Math.floor(q.v*10)),10),q.v>0.82?"¡Bota la presión ya, con E!":q.v>=ZMO_.presion.bota?"Bota la presión con E":"Al llegar al rojo, bota la presión con E. Faltan "+falta+" s"];
  else if(s.modo==="fusible")r=[M[0],va+M[3]+(q.f?" y subiendo":", baja a "+M[2]),q.f?Math.hypot(j.x-s.tablero.x,j.z-s.tablero.z)<ZMO_.fusible.junto?"Sube el automático con E":"Sube el automático: "+s.tablero.donde:"No te alejes hasta que enfríe"];
  else r=["Señal",zmCero(q.s,n),q.s===n?"Se oye limpio. Cuida la antena "+falta+" s más":q.s===n-1?"Se oye a medias y avanza lento. Toca E para girarla":"Así no llega. Toca E para girar la antena"];
  if(solo)r[2]=p.solo>0?"Vuelve: se apaga en "+Math.max(1,Math.ceil(ZON_.solo-p.solo))+" s":"Vuelve, o se apaga";
  return r;
}
// lo que viaja: el rumbo bueno no se dice
const zmFoto=q=>q&&{v:red2(q.v),n:q.n,f:q.f,s:q.s,u:q.u};
/* ---- piezas que hacen algo mientras se llevan ---- */
// el purificador anda prendido: a su lado no se gasta filtro. Lo pregunta aireEntorno (aire.js)
function pzLimpio(x,y,z){
  const q=MISR.zona?.z,D=q&&q.e&&PZA_.lista[q.id];if(!D||!D.aire)return false;
  let o=q;
  if(q.e===1){const j=players.find(k=>misId(k)===q.j);o=j?j.st:typeof otros==="undefined"?null:otros.get(q.j)?.pos;}
  else if(q.pm)return false;
  return!!o&&Math.hypot(o.x-x,o.z-z)<=D.aire&&Math.abs(o.y-y)<3;
}
/* ---- para probarlas sin jugar lo anterior ---- ?mision=… parte al lado de lo que hay que defender, con la primera pieza ya puesta. "racha": en PM-01, con dos salidas seguidas y un dato por buscar. No guardan */
function _zmFrente(s){ // un lugar libre frente a s, a la vista
  const g=s.giro||0;
  if(!SIN_DIBUJO){st.x=s.x;st.z=s.z;for(let i=0;i<80&&DUS.some(u=>u.st!==2&&duDist(u,s.x,s.z)<30);i++)updArq(0,true);} // con los muros ya puestos, para no partir al otro lado
  for(const r of [1.6,2,2.6,1.2])for(let a=0;a<6.28;a+=0.4){
    const x=s.x+Math.sin(a+g)*r,w=s.z+Math.cos(a+g)*r,y=groundYAt(x,w,s.y+0.4);
    if(Math.abs(y-s.y)<0.4&&!eOverlap({r:0.4,h:1.7,y},x,w)&&!tapado(x,y+1.4,w,s.x+Math.sin(g)*0.4,s.y+1.4,s.z+Math.cos(g)*0.4))return[x,y+0.05,w,Math.atan2(x-s.x,w-s.z)];
  }
  return[s.x,s.y+0.05,s.z,0];
}
const _zmEn=(z,n)=>()=>_zmFrente(ZON_.misiones[z][n].pasos.find(q=>q.t==="aguanta"));
for(const [q,z,n] of [["taller-generador","taller",0],["taller-caja","taller",1],["enfermeria-presion","enfermeria",0],["enfermeria-luz","enfermeria",1],["tren-bomba","anden",0],["tren-antena","anden",1]]){
  const deja=_pzPrueba(z,n)[1];
  PZ_PRUEBA[q]=[_zmEn(z,n),A=>{deja(A);A.pz[ZON_.misiones[z][n].pasos[0].pieza]=1;A.empieza=z+":"+n;}];
}
PZ_PRUEBA.racha=[()=>[CONFIG.volver.pizarra.x-1,CONFIG.volver.pizarra.y+0.05,CONFIG.volver.pizarra.z-2.6,Math.PI],A=>{A.gente=["medica"];if(!redMundo)prog.sal={r:2,m:2,n:5,g:4};}];
