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
function updAnimo(){
  if(ciclo.fuera)SAL.luto=SAL.bien=false;
  const [mal,bien]=RCB_.animo.luz,a=SAL.luto?mal:SAL.bien?bien:1;if(RCA.k===a)return;RCA.k=a;RCA.farol?.userData.prende(!SAL.luto);for(const [m,c] of RCA.luces)if(m.userData.tibia)m.material.color.copy(c).multiplyScalar(a);
}
