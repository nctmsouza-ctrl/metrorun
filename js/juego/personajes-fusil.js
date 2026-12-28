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
  if(K.caeW>0||K.para||K.preso&&K.preso.bt>=0)armasPiso(K,false,dt);else{K.fuPiso=K.fuArr=0;K.fuAnt=K.fuR=null;}
}
/* en el suelo, las armas colgadas topan con él. Sin fuerzas (rag) la larga se resbala siempre a su costado, no queda en equilibrio sobre la espalda (piso.cae: s en que empieza y que tarda). De espaldas no queda aplastada bajo el cuerpo ni enterrada: se corre a su derecha y descansa de lado; arrastrándose la trae de la correa, por el suelo, y solo vuelve a la espalda al pararse.
   La correa va con ella (K.fusilH). Va con el cuerpo ya puesto */
const _fuW=new THREE.Vector3(),_fuB=new THREE.Vector3(),_fuL=new THREE.Vector3(),_fuV=new THREE.Vector3(),_fuT=new THREE.Quaternion(),_fuG=new THREE.Quaternion(),_fuM=new THREE.Matrix4();
function armasPiso(K,rag,dt){
  if(!rag&&recogePone(K)){const t=K.colgadas.cuerpo;if(t&&t.g.visible)fierroPiso(K,t.g,fierroLargo(t.id),K.caeY,K.caeW);return;}
  const y0=K.caeW>0?K.caeY:K.player.position.y,t=K.colgadas?.cuerpo,q=K.colgadas?.principal,ut=t&&t.g.visible&&accLugar(K,t.id),u=q&&q.g.visible&&accLugar(K,q.id);
  if(ut&&!ut.o){const yace=rag||K.tirado&&K.caeW>0;if(yace){t.g.position.copy(ut.p);t.g.quaternion.copy(ut.q);}fierroPiso(K,t.g,fierroLargo(t.id),y0,rag&&K.rag?suave((K.rag.t-0.3)/FIE_.pesa):K.boca?0:K.caeW);}
  if(!u||u.o||u.h!=="chest")return;
  const b=_fuA[q.id]||(_fuA[q.id]=new THREE.Box3().setFromObject(ARMAS3D.malla(q.id))),C=K.chest,P=C.getWorldPosition(_fuC),Q=C.getWorldQuaternion(_fuQ),e=K.alto||1;
  const boca=suave((-_fuB.set(0,0,1).applyQuaternion(Q).y-FUS_.piso.vuelve)/0.4)*(1-suave((P.y-y0-0.4)/0.25)),va=Math.max(boca,rag&&K.rag?suave((K.rag.t-FUS_.piso.cae[0])/FUS_.piso.cae[1]):K.tirado&&!K.boca?1:0),k0=K.fuPiso=(K.fuPiso||0)+clamp(va-(K.fuPiso||0),-dt/(K.para&&K.fuArr>0?FUS_.piso.sube:FUS_.piso.pasa),dt/FUS_.piso.pasa),w=suave(k0),m=(b.min.z+b.max.z)/2*e;
  const L=_fuG.copy(Q).multiply(q.g.quaternion),c=_fuW.set(0,0,m/e).applyQuaternion(q.g.quaternion).add(q.g.position);C.localToWorld(c); // centro y giro en el mundo
  if(w>0){ // al lado, a lo largo del cuerpo y con la mira hacia afuera
    const a=_fuL.set(0,1,0).applyQuaternion(Q).setY(0).normalize(),r=_fuV.set(-a.z,0,a.x);const R=K.fuR;if((R?R.x*r.x+R.z*r.z:_fuB.set(1,0,0).applyQuaternion(Q).dot(r))<0)r.negate();(R||(K.fuR=new THREE.Vector3())).copy(r); // no cambia de lado aunque el cuerpo se dé vuelta
    const z0=K.fuArr=(K.fuArr||0)+clamp((!rag&&K.tirado&&!K.ayuda&&!K.boca?1:0)-(K.fuArr||0),-dt/0.6,dt/0.6),h=suave(z0),T=FUS_.piso.rastra; // arrastrándose, viene atrás, de la correa
    c.lerp(_fuB.copy(P).addScaledVector(r,lerp(FUS_.piso.lado,T[0],h)*e).addScaledVector(a,lerp(FUS_.piso.baja,T[1],h)*e).setY(y0+FUS_.piso.alto),w);
    if(!K.fuR.s)K.fuR.s=rag&&_fuB.set(0,0,1).applyQuaternion(L).dot(a)<0?-1:1; // el cañón queda hacia donde ya apuntaba al caer: antes se daba una vuelta parada en el aire
    const z=_fuB.copy(a).addScaledVector(r,-0.12).normalize().multiplyScalar(K.fuR.s),x=_fuP.crossVectors(r,z);L.slerp(_fuT.setFromRotationMatrix(_fuM.makeBasis(x,r,z)),w);
  }
  else{K.fuR=null;K.fuArr=0;}
  // entre estar en la espalda y al lado las dos posturas pueden quedar opuestas: nunca gira ni se corre más rápido de lo que se vería natural
  {const qi=_fuT.copy(Q).invert().multiply(L),ci=C.worldToLocal(_fuB.copy(c)),A=K.fuAnt;
    if(A&&A.id===q.id){const g=A.q.angleTo(qi),t=FUS_.piso.giro*dt,d=A.c.distanceTo(ci),v=FUS_.piso.rapidez*dt;if(g>t)qi.copy(_fuR.copy(A.q).slerp(qi,t/g));if(d>v)ci.lerpVectors(A.c,_fuV.copy(ci),v/d);A.q.copy(qi);A.c.copy(ci);}
    else K.fuAnt={id:q.id,q:qi.clone(),c:ci.clone()};
    L.copy(Q).multiply(qi);c.copy(ci);C.localToWorld(c);}
  let f=0;for(const z of [b.min.z,b.max.z])f=Math.max(f,y0+FUS_.piso.alto-(c.y+_fuB.set(0,0,z*e-m).applyQuaternion(L).y));if(w<=0&&f<=0)return;
  c.y+=f;C.worldToLocal(c);q.g.quaternion.copy(Q.invert().multiply(L));q.g.position.copy(c).sub(_fuB.set(0,0,m/e).applyQuaternion(q.g.quaternion));
  const H=K.fusilH;if(H){H.quaternion.copy(q.g.quaternion).multiply(_fuT.copy(u.q).invert());H.position.copy(q.g.position).sub(_fuB.copy(u.p).applyQuaternion(H.quaternion));}
}
