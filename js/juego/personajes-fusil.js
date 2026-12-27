/* Metrorunners · js/juego/personajes-fusil.js — el arma larga cuelga de su correa, no está pegada a la espalda: al doblar o ladear el tronco sigue cayendo hacia el suelo,
   y al girar de golpe llega tarde. La correa va con ella por las puntas (hueso K.fusilH, personajes-correa.js).
   fusilCuelga va al final del cuadro, con el tronco ya puesto. Parte siempre del lugar de accLugar (personajes-acciones.js) y le suma dos giros en el centro del arma:
   caída (en el plano de la espalda; acostarse un poco aleja la culata de la cabeza) y atraso (alrededor de la columna, separándose de la ropa). Doblado, además resbala hacia el cañón. Solo dibujo. Números en CONFIG.acciones.fusil.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const FUS_=ACC_.fusil,_fuQ=new THREE.Quaternion(),_fuR=new THREE.Quaternion(),_fuD=new THREE.Vector3(),_fuC=new THREE.Vector3(),_fuP=new THREE.Vector3(),_fuE=new THREE.Euler(),_fuA={};
function fusilCuelga(s,K,dt){
  const q=K.colgadas?.principal,H=K.fusilH;if(!q){if(H){H.position.set(0,0,0);H.quaternion.identity();}K.fusilM=null;return;}
  const u=accLugar(K,q.id);if(!u||u.o||u.h!=="chest")return;
  const F=K.fusilM||(K.fusilM={c:muelle(...FUS_.resorte),g:muelle(...FUS_.resorte)}),ve=q.g.visible&&!s.inmovil;
  // hacia dónde queda el suelo visto desde la espalda, y cuánto giró el tronco desde el cuadro pasado
  _fuQ.identity();for(let o=K.chest;o&&o!==K.player.parent;o=o.parent)_fuQ.premultiply(o.quaternion);
  _fuD.set(0,0,1).applyQuaternion(_fuQ);const y=Math.atan2(_fuD.x,_fuD.z),gira=clamp(giroCorto(y-(F.y??y)),-0.5,0.5);F.y=y;
  _fuD.set(0,-1,0).applyQuaternion(_fuR.copy(_fuQ).invert());
  const mas=ve?clamp(FUS_.cae*Math.atan2(_fuD.x,Math.max(0.25,-_fuD.y)),-FUS_.tope[0],FUS_.tope[0]):0;
  const re=ve?clamp((-_fuD.z-0.3)*1.3+Math.abs(_fuD.x)*0.9,0,1):0;F.b=(F.b||0)+(re-(F.b||0))*(1-Math.exp(-10*dt)); // doblado, resbala por la correa
  F.c.x-=mas;muelleAnda(F.c,dt);F.c.x+=mas;F.g.v-=gira*FUS_.atrasa;muelleAnda(F.g,dt);
  if(!ve){F.c.x=F.c.v=F.g.x=F.g.v=0;}
  const T=FUS_.tope,c=T[0]*Math.tanh(F.c.x/T[0]),g=T[1]*Math.tanh(F.g.x/T[1]);
  const b=_fuA[q.id]||(_fuA[q.id]=new THREE.Box3().setFromObject(ARMAS3D.malla(q.id))),m=(b.min.z+b.max.z)/2;
  _fuC.set(0,0,m).applyQuaternion(u.q).add(u.p); // gira en su centro; el atraso la separa de la espalda para no meterse
  _fuR.setFromEuler(_fuE.set(0,g,c));_fuP.copy(_fuC).applyQuaternion(_fuR).negate().add(_fuC);_fuP.z+=Math.abs(Math.sin(g))*(b.max.z-b.min.z)*FUS_.separa;
  _fuC.set(0,0,-FUS_.baja*F.b).applyQuaternion(u.q).applyQuaternion(_fuR);_fuP.add(_fuC);
  q.g.quaternion.copy(_fuR).multiply(u.q);q.g.position.copy(u.p).applyQuaternion(_fuR).add(_fuP);
  if(H){H.position.copy(_fuP);H.quaternion.copy(_fuR);}
}
