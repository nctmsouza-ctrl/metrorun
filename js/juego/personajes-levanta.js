/* Metrorunners · js/juego/personajes-levanta.js — pararse con la ayuda de otro: se sienta en el suelo con los pies plantados, echa el tronco sobre ellos y recién ahí la cadera sube y avanza hasta quedar encima.
   Antes la cadera subía primero, con el pecho atrás y los pies en el aire: parecía que levitaba. Donde planta los pies es donde queda parado; si no es su lugar, después vuelve caminando (reaVa, personajes-caido.js).
   Solo dibujo, y no en primera persona. Números en CONFIG.acciones.alza.ayuda. Script clásico: va después de personajes-escala.js. */
"use strict";
const LEV_=ALZ_.ayuda,_leV=Array.from({length:5},()=>new THREE.Vector3()),_leQ=Array.from({length:3},()=>new THREE.Quaternion()),_leX=new THREE.Vector3(1,0,0);
// el valor de una tabla [[u, v], …] en u, suave entre una fila y la otra
function levEn(T,u){let i=0;while(i<T.length-2&&u>T[i+1][0])i++;return lerp(T[i][1],T[i+1][1],suave(clamp((u-T[i][0])/(T[i+1][0]-T[i][0]),0,1)));}
// un cuadro después de soltarlo: corre el dibujo hasta donde va a plantar los pies. La foto y la inercia se miden desde ese lugar, así que se corren al revés y nada se mueve
function levLugar(s,K,G){
  const A=K.para;if(!A||!A.ayu||A.ayu.puesto)return;const B=A.ayu,yaw=s.face+(K.vira||0),x=A.S.p.x-Math.sin(yaw)*LEV_.pies,z=A.S.p.z-Math.cos(yaw)*LEV_.pies;B.puesto=true;
  if(Math.hypot(x,z)>LEV_.lejos){A.ayu=null;return;}
  if(!G.on){G.on=true;G.x=G.z=G.v=0;G.face=s.face;G.va=G.iba=false;G.mira=false;}
  const dx=x-G.x,dz=z-G.z;G.x=x;G.z=z;A.S.p.x-=dx;A.S.p.z-=dz;inerciaCorre(K,dx,dz,s.face);
}
// la cadera y las piernas; el tronco y los brazos los ponen alzaPose y alzaPone
function levPone(s,K,A){
  const u=A.u,P=K.player.position,yaw=K.player.rotation.y,fx=-Math.sin(yaw),fz=-Math.cos(yaw),e=K.alto||1,H=K.hips,S=A.S;
  H.updateWorldMatrix(true,false);const w=H.getWorldPosition(_leV[0]),q=H.getWorldQuaternion(_leQ[0]); // de pie, como dice la postura
  const pasa=suave((u-LEV_.pasa[0])/(LEV_.pasa[1]-LEV_.pasa[0])),sube=suave((u-LEV_.sube[0])/(LEV_.sube[1]-LEV_.sube[0])),fin=suave((u-LEV_.fin)/(1-LEV_.fin));
  const d=_leV[1].set(S.p.x*(1-pasa)+P.x,0,S.p.z*(1-pasa)+P.z).lerp(_leV[2].set(w.x,0,w.z),fin);d.y=P.y+lerp(lerp(S.p.y,LEV_.asiento*e,suave(u/0.2)),w.y-P.y,sube);
  const Q=_leQ[1].setFromAxisAngle(TIR_Y,yaw).multiply(_leQ[2].setFromAxisAngle(_leX,levEn(LEV_.cadera,u)));Q.slerp(q,fin);_leQ[2].copy(S.h).slerp(Q,suave(u/LEV_.sienta));
  H.quaternion.copy(H.parent.getWorldQuaternion(_leQ[0]).invert().multiply(_leQ[2]));H.position.copy(H.parent.worldToLocal(d));H.updateMatrixWorld(true);
  const suelta=1-fin;if(!A.ayu.pie)A.ayu.pie=[K.legL,K.legR].map(L=>L.an.getWorldPosition(new THREE.Vector3()));
  for(const l of [-1,1]){const L=l>0?K.legR:K.legL,b=suave((u-(l>0?0.03:0.09))/LEV_.recoge),W=_leV[3].set(P.x+fx*l*LEV_.paso-fz*l*LEV_.ancho,P.y+0.09*e,P.z+fz*l*LEV_.paso+fx*l*LEV_.ancho);
    W.lerpVectors(A.ayu.pie[l>0?1:0],_leV[4].copy(W),b);W.y+=0.05*Math.sin(Math.PI*b);escalaPierna(K,L,l,W,yaw,suave(u/0.14)*suelta);}
  H.updateMatrixWorld(true);
}
