/* Metrorunners · js/juego/recibe-animo.js — el ánimo de quien te recibe y de la entrada: con alguien grave o muerto, cabeza baja, manos juntas y cara de pena; si alguien murió, se apagan la luz tibia y el farol; si alguien se mejoró, la entrada queda más cálida.
   La cara es K.sonrie bajo cero (cabeza.js); las manos, las de quien acompaña en la vela (vecinos-poses.js). Quién y cuándo lo dice recibe-vista.js (RECV[o].pena, SAL.luto); números, CONFIG.volver.recibe.animo.
   Solo navegador. Script clásico: va después de recibe-mesa.js y antes de que recibeInstalar corra. */
"use strict";
// después de animarCuerpo. v: {K, s} de quien te recibe. v.an: cuánta pena se le ve (0 a 1) · v.am: cuánto tiene juntas las manos, solo parado
function recibeAnimo(v,dt){
  const {K,s}=v,o=Object.keys(RECV).find(q=>OFIV[q]===v),R=o&&RECV[o],A=RCB_.animo,va=(x,a,k)=>x+(a-x)*(1-Math.exp(-k*dt)),quieto=Math.hypot(s.vx,s.vz)<0.1;
  v.an=va(v.an||0,R?.pena?1:0,A.entra);v.am=va(v.am||0,R?.pena&&quieto&&!K.bulto&&R.saluda==null?1:0,A.entra*2);if(v.an<0.01)return;
  const w=v.an,cama=R?.guia&&R.mesa>0&&!K.vivo?.ve?1:0;v.ac=va(v.ac||0,cama,A.entra);
  K.spine.rotation.x-=A.espalda*0.4*w;K.chest.rotation.x-=A.espalda*0.6*w;K.neck.rotation.x-=(A.cabeza*0.4+A.mira*0.4*v.ac)*w;K.head.rotation.x-=(A.cabeza*0.6+A.mira*0.6*v.ac)*w;K.player.updateMatrixWorld(true);
  if(v.am>0.01)VPO_HACE.vela({K,al:K.alto||1,m:suave(v.am),t:K.animT,A:{x:s.x,z:s.z,giro:s.face}});
}
// la luz tibia de la entrada, a lo que quedó de ánimo. La fría de la compuerta no cambia
function updAnimo(dt=0){
  if(ciclo.fuera)SAL.luto=SAL.bien=false;updVecinoEspera(dt);
  const [mal,bien]=RCB_.animo.luz,a=SAL.luto?mal:SAL.bien?bien:1;if(RCA.k===a)return;RCA.k=a;RCA.farol?.userData.prende(!SAL.luto);for(const [m,c] of RCA.luces)if(m.userData.tibia)m.material.color.copy(c).multiplyScalar(a);
}
/* ---- el vecino que sale a esperarte ---- uno distinto cada vez: quien se mejoró o, si no hay novedad, el que siga de los que están despiertos y sanos. Con alguien grave, quien más lo quiere, con las manos juntas.
   Solo se ve aquí: las reglas (vecinos.js) no se enteran, y al irse vuelve caminando a lo suyo. g: genteAhora() */
function recibeVecino(g){
  const v=VECV.v,E=RCB_.animo.espera;RCA.vec=null;if(!v||!g||g.que==="luto")return;
  VPO_HACE.recibe=recibeSaludo;VEC_.sitios.recibe=VEC_.sitios.recibe||["recibe","vela"].map(como=>[...E.sitio,Math.atan2(E.sitio[0]-E.mira[0],E.sitio[1]-E.mira[1]),como]);
  const grave=g.que==="grave",puede=id=>!["cama","velar","manivela"].includes(v.g[id].en)&&vecEtapa(v.g[id])<2,L=vecVivos(v).filter(id=>id!==g.id&&puede(id));
  const id=grave?L.find(o=>VEC_.gente[o].de.includes(g.id)):g.que==="mejor"&&vecEtapa(v.g[g.id])<3?g.id:L[prog.sal.n%(L.length||1)];if(!id)return;
  RCA.vec={id,en:"recibe",k:grave?1:0,t:E.dura};const o=VECV.o[id];if(o)o.fase="nada"; // ya estaba ahí cuando se abrió la compuerta
}
function updVecinoEspera(dt){
  const w=RCA.vec;if(!w)return;const o=VECV.o[w.id],E=RCB_.animo;
  w.t-=dt;if(ciclo.fuera||w.t<0||VECV.v?.g[w.id].muere){if(o)o.K.sonrie=0;RCA.vec=null;return;}
  if(o)o.K.sonrie=w.k?-E.cara:E.espera.sonrie;
}
// de pie y contento: al verte levanta la mano y la mueve; después la baja
function recibeSaludo(o){
  const w=RCA.vec,E=RCB_.animo.espera,t=w?E.dura-w.t-E.mano[0]:-1,k=_vpS(0,0.5,t)*(1-_vpS(E.mano[1]-0.6,E.mano[1],t))*o.m;if(k<=0)return;
  const al=o.al,b=Math.sin(t*E.mano[2]);vpoMano(o,1,vpoP(o,_vpv[6],0.24*al,(0.37+0.045*b)*al,(E.mano[3]-0.01*b*b)*al),vpoD(o,_vpv[5],0.05,0.28*b+0.08,1),vpoD(o,_vpv[4],0.9,-0.4,0.05),"abierta",k,1,[0.1,-1,0.6]);
}
