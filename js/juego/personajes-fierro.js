/* Metrorunners · js/juego/personajes-fierro.js — el fierro que cuelga de la cadera izquierda se mece y la pierna lo empuja hacia afuera: antes iba pegado y la bota lo atravesaba.
   fierroCuelga va al final del cuadro, con las piernas ya puestas. Parte siempre del lugar de accLugar (personajes-acciones.js) y le suma dos giros en la empuñadura:
   afuera (lo que pida la pierna) y mecerse (resorte: sigue tarde a la cadera, a los pasos y a las frenadas). Deslizándose manda deslizaTubo.
   Solo dibujo. Números en CONFIG.acciones.fierro. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const FIE_=ACC_.fierro,_fiP=[0,1,2,3].map(()=>new THREE.Vector3()),_fiQ=new THREE.Quaternion(),_fiQ2=new THREE.Quaternion(),_fiD=new THREE.Vector3(),_fiO=new THREE.Vector3(),_fiE=new THREE.Vector3(),_fiX=new THREE.Vector3(1,0,0),_fiX2=new THREE.Vector3();
const _fiLargo={}; // m de la empuñadura a la punta, por arma
// rodilla, media canilla, tobillo y punta del pie izquierdo, en el marco de la cadera
function fierroPierna(K){
  const L=K.legL,[r,c,t,p]=_fiP;_fiQ.copy(L.th.quaternion);r.copy(L.kn.position).applyQuaternion(_fiQ).add(L.th.position);
  _fiQ.multiply(L.kn.quaternion);t.copy(L.an.position).applyQuaternion(_fiQ).add(r);c.copy(r).lerp(t,0.5);
  _fiQ.multiply(L.an.quaternion);p.copy(L.to.position).applyQuaternion(_fiQ).add(t);return _fiP;
}
// rad que hay que abrir el fierro (en p, hacia d) para que la pierna quepa
function fierroAbre(K,p,d,largo){
  let a=0;fierroPierna(K).forEach((c,i)=>{const r=FIE_.radio[i],t=clamp((c.y-p.y)*d.y+(c.z-p.z)*d.z,0,largo*1.1)/Math.max(0.3,d.y*d.y+d.z*d.z);if(t<0.12)return;
    const e=Math.hypot(p.y+d.y*t-c.y,p.z+d.z*t-c.z);if(e>=r)return;
    const falta=(p.x+d.x*t)-(c.x-Math.sqrt(r*r-e*e));if(falta>0)a=Math.max(a,Math.asin(Math.min(0.9,falta/t)));}); // x negativo: afuera
  return Math.min(a,FIE_.abre);
}
const fierroLargo=id=>_fiLargo[id]||(_fiLargo[id]=-new THREE.Box3().setFromObject(ARMAS3D.malla(id)).min.z);
function fierroCuelga(s,hv,K,dt){
  const q=K.colgadas?.cuerpo;if(!q||!q.g.visible||K.lx===undefined&&!K.legL)return;
  const u=accLugar(K,q.id);if(!u||u.o)return;
  const F=K.fierro||(K.fierro={a:0,m:muelle(FIE_.mece[1],0.28),l:muelle(FIE_.mece[1]*1.2,0.3),vy:0,rx:0});
  if(s.sliding||s.flipT>0||s.inmovil){F.a=0;F.m.x=F.m.v=F.l.x=F.l.v=0;return;}
  const largo=fierroLargo(q.id);
  // la cadera sube, baja y gira, y él llega tarde
  const y=K.hips.position.y+(s.y||0),vy=clamp((y-(F.y??y))/Math.max(dt,0.004),-6,6);F.y=y;const g=FIE_.mece[0];
  F.m.v+=clamp((vy-F.vy)*g*1.6-(s.acc||0)*dt*g,-1.5,1.5);F.vy=vy;const rz=K.hips.rotation.y;F.l.v+=clamp((rz-(F.rz??rz))*g*4,-1,1);F.rz=rz;
  muelleAnda(F.m,dt);muelleAnda(F.l,dt);const T=FIE_.mece[2],me=T*Math.tanh(F.m.x/T),la=T*Math.max(-0.2,Math.tanh(F.l.x/T));
  _fiQ2.setFromAxisAngle(_fiX,me).multiply(u.q);_fiD.set(0,0,-1).applyQuaternion(_fiQ2);
  const pide=Math.max(fierroAbre(K,u.p,_fiD,largo),0);F.a+=(pide-F.a)*(1-Math.exp(-(pide>F.a?FIE_.sale:FIE_.vuelve)*dt)); // la pierna lo empuja de una; vuelve de a poco
  const a=F.a+la;_fiE.set(-1,0,0);_fiO.crossVectors(_fiD,_fiE).normalize();
  q.g.quaternion.setFromAxisAngle(_fiO,a).multiply(_fiQ2);q.g.position.copy(u.p);q.g.position.x-=0.05*Math.max(0,a);
  if(s.onGround||K.preso&&K.preso.bt>=0||K.tumba||K.preso&&K.preso.w>0&&K.preso.aire<0.5)fierroPiso(K,q.g,largo);
}
// de rodillas, sentado o tendido, la punta topa con el suelo y el fierro se acuesta en vez de enterrarse. cae (0 a 1): tendido, además pesa: la punta baja hasta el suelo, un poco apartada del cuerpo, en vez de quedar apuntando al cielo
function fierroPiso(K,g,largo,y0=K.player.position.y,cae=0){
  const H=K.hips;H.updateWorldMatrix(true,false);const e=K.alto||1,L=largo*e,p=_fiE.copy(g.position).applyMatrix4(H.matrixWorld),q=H.getWorldQuaternion(_fiQ),d=_fiD.set(0,0,-1).applyQuaternion(g.quaternion).applyQuaternion(q);
  const y=clamp((y0+FIE_.piso-p.y)/L,-1,0.5);if(d.y>=y&&!cae)return;const alto=d.y>y?lerp(d.y,y,cae):y;
  const h=Math.hypot(d.x,d.z);if(h<0.05){d.set(0,0,1).applyQuaternion(q).setY(0);if(d.lengthSq()<0.01)d.set(Math.sin(K.player.rotation.y),0,Math.cos(K.player.rotation.y));}
  const n=_fiO.set(d.x,0,d.z).normalize();if(cae)n.addScaledVector(_fiX2.set(-1,0,0).applyQuaternion(q).setY(0),FIE_.aparta*cae).normalize();n.multiplyScalar(Math.sqrt(1-alto*alto)).setY(alto);d.set(0,0,-1).applyQuaternion(g.quaternion).applyQuaternion(q);
  _fiQ2.setFromUnitVectors(d,n);g.quaternion.premultiply(q).premultiply(_fiQ2).premultiply(q.invert());
}
