/* Metrorunners · js/juego/personajes-rumbo.js — los pies van hacia donde se mueve el cuerpo aunque el tronco mire a otro lado (apuntar corriendo de lado o hacia atrás).
   rumboPies, antes de la postura, dice hacia dónde van las piernas; poseCharacter arma el paso de siempre, en línea recta; pasoRumbo, después, gira la cadera
   una parte, devuelve el tronco al frente y lleva cada pie al rumbo que falta. Hacia atrás es el mismo paso al revés en el tiempo.
   Solo dibujo: sale de la velocidad y de s.face, así que sirve igual para los demás jugadores en red.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const giroCorto=a=>a-Math.round(a/6.28318531)*6.28318531;
// K.rumbo · x, z: velocidad alisada · at: va hacia atrás · atW: cuánto, 0 a 1 · e: rumbo de las piernas respecto del frente (rad, izquierda positivo) · w: cuánto manda
function rumboPies(s,hv,dt,K){
  const R=K.rumbo||(K.rumbo={x:s.vx,z:s.vz,at:false,atU:0,atW:0,e:0,w:0}),k=1-Math.exp(-22*dt);
  R.k=1-Math.exp(-3*dt);R.x+=(s.vx-R.x)*k;R.z+=(s.vz-R.z)*k;
  const n=Math.hypot(R.x,R.z),ok=s.onGround&&hv>0.3&&!s.sliding&&!(s.flipT>0)&&!(s.skidT>0)&&!(s.dashT>0)&&!s.wallTouch&&s.trepa==null&&!s.inmovil&&!(K.caeW>0||K.reW>0);
  const fr=quiebreFrena(K);R.w+=((ok&&!fr?clamp((n-0.3)/1.2,0,1):0)-R.w)*(1-Math.exp(-(ok&&!fr?20:30)*dt));
  if(n>0.2){
    const d=R.d=giroCorto(Math.atan2(-R.x,-R.z)-s.face),ad=Math.abs(d);
    R.at=ok&&!fr&&ad>(R.at?1.8:2.1); // de lado justo (90°) corre hacia adelante; en diagonal hacia atrás (135°), hacia atrás
    R.atU=clamp(R.atU+(R.at?dt:-dt)/0.16,0,1);R.atW=suave(R.atU);
    R.e=lerp(d,d>=0?d-Math.PI:d+Math.PI,R.atW);
  }else{R.at=false;R.atU=Math.max(0,R.atU-dt/0.16);R.atW=suave(R.atU);}
  return R;
}
// fase que le toca a una pierna yendo hacia atrás: el apoyo se recorre al revés y sigue durando lo mismo
const faseAtras=(f,dur)=>vuelta(dur-f);
// mezcla el paso hacia adelante con el mismo hacia atrás. paso: fase -> ángulos de la pierna
function pasoIdaVuelta(paso,f,dur,at){
  if(at<=0)return paso(f);
  const b=paso(faseAtras(f,dur));if(at>=1)return b;
  const a=paso(f);for(const k in a)a[k]=lerp(a[k],b[k],at);return a;
}
const _ruQ=new THREE.Quaternion(),_ruA=new THREE.Quaternion(),_ruT=new THREE.Quaternion(),_ruE=new THREE.Euler(0,0,0,"YXZ"),_ruV=new THREE.Vector3();
// corriendo hacia atrás el tronco se volcaba contra el avance y cabeceaba en cada zancada: ahora va casi derecho, echado un poco hacia donde va
function pasoErguido(R,K){
  const {hips,spine,chest,head}=K,w=R.atW*R.w,z=_ruV.set(0,1,0).applyQuaternion(chest.quaternion).applyQuaternion(spine.quaternion).applyQuaternion(hips.quaternion).z; // z: menos es más echado al frente
  R.mez=R.mez===undefined?z:R.mez+(z-R.mez)*R.k;if(w<0.01)return;
  const A=CONFIG.carrera.atras,q=((R.mez-z)*A.firme+(A.echa-R.mez)*A.endereza*clamp(Math.hypot(R.x,R.z)/6,0,1))*w;
  _ruA.setFromAxisAngle(_ruV.set(1,0,0).applyQuaternion(_ruQ.copy(hips.quaternion).invert()),q);spine.quaternion.premultiply(_ruA);head.rotation.x-=q*0.7;
}
function pasoRumbo(K){
  const R=K.rumbo,{hips,spine,chest,head,legL,legR}=K;
  for(const l of [legL,legR])l.an.rotation.set(l.an.rotation.x,0,0); // lo que giró el tobillo en el cuadro anterior no se arrastra
  if(!R||R.w<0.01||Math.abs(R.e*R.w)<0.02){spine.rotation.y=0;if(R)pasoErguido(R,K);return;}
  const e=R.e*R.w,[tope,sigue]=CONFIG.carrera.caderaLado,cad=tope*Math.tanh(e*sigue/tope),pie=cad+(e-cad)*0.45,incl=hips.rotation.x;
  // entra de a poco: girando con la cámara, e cruza el mínimo de un cuadro a otro, y las piernas saltaban entre el paso recto (ladeado con la cadera) y este
  const m=suave(clamp((Math.abs(e)-0.02)/0.28,0,1));
  const largo=q=>16*Math.cos(q.th)+15*Math.cos(q.th-q.kn),planos=[legL,legR].map(l=>({th:l.th.rotation.x+incl,kn:-l.kn.rotation.x,an:l.an.rotation.x,z:l.th.rotation.z,X:l.th.rotation.x}));
  hips.rotation.y+=cad;spine.rotation.y=-cad*0.45;chest.rotation.y-=cad*0.55;
  _ruQ.copy(hips.quaternion).invert();
  const de=Math.abs(Math.sin(e)),mec=-_ruV.set(0,1,0).applyQuaternion(chest.quaternion).applyQuaternion(spine.quaternion).applyQuaternion(hips.quaternion).x; // mec: cuánto va ladeado el pecho ahora
  R.mec=R.mec===undefined?mec:R.mec+(mec-R.mec)*R.k;
  const lad=CONFIG.carrera.ladeaLado*Math.sin(e)*(1-2*R.atW)*clamp(Math.hypot(R.x,R.z)/9,0,1)+(R.mec-mec)*0.7*de; // de lado el cuerpo también se echa hacia donde va (iba derecho como un poste) y se mece menos con cada zancada
  _ruA.setFromAxisAngle(_ruV.set(0,0,1).applyQuaternion(_ruQ),lad);spine.quaternion.premultiply(_ruA);head.rotation.z-=lad*0.6;
  pasoErguido(R,K);
  const se=Math.sin(e),ce=Math.cos(e),sp=Math.sin(pie),cp=Math.cos(pie);
  const junta=CONFIG.carrera.juntaLado*Math.abs(se),piso=Math.max(...planos.map(largo)); // de lado las piernas no se abren tanto como de frente: la que va en el aire se junta (parecía un salto de gimnasia); la que pisa no se toca, o patinaría
  [legL,legR].forEach((l,i)=>{const q=planos[i],g=q.th-q.kn,p=g+q.an; // g: giro de la canilla · p: giro del pie
    const pu=V*(Math.sin(p)+5*Math.cos(p)),a=16*V*Math.sin(q.th)+15*V*Math.sin(g)+pu,aire=1-junta*suave(clamp((piso-largo(q))/7,0,1)),baja=16*V*Math.cos(q.th)+15*V*Math.cos(g),lat=baja*Math.sin(q.z); // a: la punta del pie delante de la cadera
    _ruV.set(-se*a*aire+sp*pu+ce*lat,-baja,-ce*a+cp*pu-se*lat).applyQuaternion(_ruQ); // el tobillo, visto desde la cadera ya girada
    const {X,Z,kn}=piernaIK(_ruV.x,_ruV.y,_ruV.z,Math.min(_ruV.length(),31*V*0.9985),l.th.rotation.x);
    _ruT.copy(l.an.quaternion);l.th.rotation.set(X,0,Z);l.kn.rotation.x=-kn;
    _ruA.copy(hips.quaternion).multiply(l.th.quaternion).multiply(l.kn.quaternion).invert();
    l.an.quaternion.copy(_ruA.multiply(_qB.setFromEuler(_ruE.set(p,pie,0))));
    if(m<1){l.th.rotation.set(lerp(q.X,X,m),0,lerp(q.z,Z,m));l.kn.rotation.x=lerp(-q.kn,-kn,m);l.an.quaternion.slerp(_ruT,1-m);}
  });
}
