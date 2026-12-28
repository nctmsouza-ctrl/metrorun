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
/* de la mano: ya sentado estira la izquierda, el otro se para, pasa adelante de sus pies, se la toma y tira echándose atrás mientras él sube.
   K.para.ayu: {K: quien ayuda · w: cuánto van tomados (0 a 1)}. El punto donde se juntan las manos sale de los dos hombros, y lo usan los dos */
function levFrente(O,x,z){
  const A=O.para,F=LEV_.frente;if(!A.ayu||A.u<LEV_.pasaA)return null;const P=O.player.position,a=O.player.rotation.y,fx=-Math.sin(a),fz=-Math.cos(a),rx=-fz,rz=fx;
  const l=A.ayu.l||(A.ayu.l=(x-P.x)*rx+(z-P.z)*rz<0?-1:1),m=F.lejos+(A.ayu.m||0),g=F.gira[l>0?1:0];
  return {x:P.x+(fx*Math.cos(g)+rx*l*Math.sin(g))*m,z:P.z+(fz*Math.cos(g)+rz*l*Math.sin(g))*m};
}
function levJunta(O,H,W){ // a medio camino entre los dos hombros; mientras no tira, un poco más abajo
  const a=O.armL.sh.getWorldPosition(_leV[0]),b=H.armR.sh.getWorldPosition(_leV[1]),d=a.distanceTo(b),D=_leV[2].copy(b).sub(a).normalize();W.addVectors(a,b).multiplyScalar(0.5);W.y-=LEV_.cae*Math.sqrt(Math.max(0,1-(d/LEV_.brazos)**2));return {d,D};
}
// la mano del que se para
function levDa(K,A,dt){
  const B=A.ayu,H=B.K&&B.K.sube===K?B.K:null,u=A.u,I=LEV_.da,pide=suave((u-I[0])/(I[1]-I[0]))*(1-suave((u-I[2])/(I[3]-I[2])));if(!H&&!(B.w>0))return;
  const W=_leV[3];let ok=0,D=_leV[2];if(H){K.player.updateMatrixWorld(true);H.armR.sh.updateWorldMatrix(true,false);const j=levJunta(K,H,W);D=j.D;B.d=j.d;ok=1-suave((j.d-LEV_.brazos)/0.25);if(!B.W)B.W=W.clone();B.W.copy(W);(B.D||(B.D=new THREE.Vector3())).copy(D);}else{W.copy(B.W);D.copy(B.D);}
  if(H&&B.w>0.5)B.m=clamp((B.m||0)+(LEV_.tenso-B.d)*LEV_.frente.sigue*dt,...LEV_.frente.corre); // camina para tener los brazos siempre estirados
  B.da=pide*(H?1:0);B.w=clamp((B.w||0)+clamp(pide*ok-(B.w||0),-dt/0.15,dt/0.2),0,1);const w=Math.max(B.w,B.da*0.85);if(w<=0)return; // la estira antes de que lleguen a tomársela
  W.addScaledVector(D,-LEV_.muneca);W.y-=0.012;tirAlcanza(K,-1,W,tirPlana(_leQ[0],D,-1,-1),[0.7,-0.6,0.2],w,null,1,null,0.97);MANOS.pide(K,-1,B.w>0.6?"rollo":"abierta",w);
}
// las manos del que ayuda: la derecha toma la mano y la izquierda le ayuda, tomada de su propia muñeca
function levToma(K,libre){
  const O=K.sube,B=O?.para?.ayu;if(!B||!(B.w>0))return;const w=B.w*libre;K.player.updateMatrixWorld(true);O.player.updateMatrixWorld(true);
  const W=O.armL.wr.getWorldPosition(_leV[3]),D=_leV[2].copy(B.D).negate();W.addScaledVector(D,-LEV_.muneca*2);W.y+=0.024;tirAlcanza(K,1,W,tirPlana(_leQ[0],D,1),[0.7,-0.6,0.2],w,null,1,null,0.97);MANOS.pide(K,1,"rollo",w);
  K.armR.sh.updateWorldMatrix(false,true);const c=K.armR.wr.getWorldPosition(_leV[3]).lerp(K.armR.el.getWorldPosition(_leV[0]),0.3),k=w*(1-suave((c.distanceTo(K.armL.sh.getWorldPosition(_leV[0]))-0.5)/0.12)),L=_leV[1].copy(D).applyAxisAngle(TIR_Y,-0.7);c.addScaledVector(L,-0.06);c.y-=0.04;if(k>0){tirAlcanza(K,-1,c,tirPlana(_leQ[0],L,-1,-1),[0.8,-0.6,0.1],k,null,1,null,0.97);MANOS.pide(K,-1,"rollo",k);}
}
// el cuerpo del que ayuda: se agacha para alcanzarle la mano y después se echa atrás con las rodillas dobladas, que es lo que lo levanta. r: cuánto sigue arrodillado
function levTira(K,r){
  const u=K.sube.para.u,T=LEV_.tira,TJ=K.TJ,a=suave((u-LEV_.pasaA)/(LEV_.da[1]-LEV_.pasaA)),b=suave((u-T[0])/(T[1]-T[0])),c=1-suave((u-T[2])/(1-T[2])),k=1-r,t=lerp(LEV_.echa[0]*a,LEV_.echa[1],b)*c*k,n=lerp(0.35*a,LEV_.dobla,Math.sin(Math.PI*Math.min(1,b*0.5+0.5*b*b)))*c*k;
  TJ.hipsRX+=0.3*t;TJ.spRX+=0.4*t;TJ.chRX+=0.3*t;TJ.hdRX-=0.35*t;TJ.chRY-=LEV_.tuerce*a*c*k;TJ.hdRY+=LEV_.tuerce*a*c*k;TJ.knL+=n;TJ.knR+=n;TJ.thLX+=n*0.55;TJ.thRX+=n*0.55;TJ.anL-=n*0.45;TJ.anR-=n*0.45;
}
// el arma larga del que se para: la toma del suelo mientras está sentado y la lleva al costado de su muslo, apuntando al suelo hacia afuera, lejos del que lo tira
const _leM=new THREE.Matrix4(),_leN=new THREE.Matrix4(),_leE=new THREE.Vector3(),_leD=new THREE.Vector3();
function levFusil(K,A){
  const u=A.u,F=LEV_.fusil,g=K.gunM,w=suave((u-F.parte)/0.1)*(1-suave((u-F.suelta)/(1-F.suelta)));if(!g||w<=0)return;const e=K.alto||1,yaw=K.player.rotation.y,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  const p=K.armR.sh.getWorldPosition(_leV[0]);p.x+=fx*F.p[2]*e-fz*F.p[0]*e;p.z+=fz*F.p[2]*e+fx*F.p[0]*e;p.y=Math.max(p.y+F.p[1]*e,K.player.position.y+F.piso);
  const L=fierroLargo(K.arma)*e,y=-Math.min(F.baja,(p.y-K.player.position.y-0.06)/L),c=Math.sqrt(1-y*y),a=yaw-F.abre[A.ayu.l>0?1:0];_leD.set(-Math.sin(a)*c,y,-Math.cos(a)*c);
  _leN.copy(K.armR.wr.matrixWorld).invert().multiply(g.matrixWorld);g.matrixWorld.decompose(_leV[1],_leQ[0],_leE);
  _leM.lookAt(_leV[2].set(0,0,0),_leD,TIR_Y);_leQ[1].setFromRotationMatrix(_leM);_leM.compose(p,_leQ[1],_leE).multiply(_leN.invert()).decompose(_leV[1],_leQ[2],_leE);
  const fi=K.fiR;K.fiR=A.fiF??fi;tirAlcanza(K,1,_leV[1],_leQ[2],[0.8,-0.4,0.5],w,null,1,null,0.97);A.fiF=K.fiR;K.fiR=fi; // con su propia memoria del codo: compartida con la del porte, se peleaban y el arma saltaba en la mano
  K.player.updateMatrixWorld(true);
}
// al levantarla del suelo la punta no pasa por debajo del piso
function levPunta(K,r){
  const L=fierroLargo(r.id)*(K.alto||1),d=_leD.set(0,0,-1).applyQuaternion(r.G),y=(K.player.position.y+0.05-r.P.y)/L;if(d.y>=y)return;
  const c=Math.sqrt(1-Math.min(0.9,y)**2),h=Math.hypot(d.x,d.z)||1;r.G.premultiply(_leQ[0].setFromUnitVectors(_leV[0].copy(d),_leV[1].set(d.x/h*c,y,d.z/h*c).normalize()));
}
// los pies del que tira: uno adelante y el otro atrás, afirmados, y al tirar la cadera queda más atrás que ellos (cuelga). Cada bota se queda donde está hasta que el cuerpo se le va, y ahí da un paso; de a una
function levPisa(s,K,dt){
  const u=K.sube?.para?.ayu?K.sube.para.u:-1,Z=LEV_.pisa,S=K.levP||(K.levP={w:0,o:[{},{}]});S.w=clamp(S.w+(u>Z.va&&u<Z.deja&&!s.inmovil&&s.onGround?dt:-dt)/0.16,0,1);if(S.w<=0){S.o[0].p=S.o[1].p=null;return;}
  const P=K.player.position,yaw=K.player.rotation.y,fx=-Math.sin(yaw),fz=-Math.cos(yaw),e=K.alto||1,w=suave(S.w),c=LEV_.cuelga*e*w*suave((u-LEV_.tira[0])/(LEV_.tira[1]-LEV_.tira[0]))*(1-suave((u-LEV_.tira[2])/(1-LEV_.tira[2])));K.player.updateMatrixWorld(true);
  for(const l of [-1,1]){const L=l>0?K.legR:K.legL,o=S.o[l>0?1:0],otro=S.o[l>0?0:1],a=(l>0?-Z.largo[1]:Z.largo[0])*e+c,X=_leV[3].set(P.x+fx*a-fz*l*Z.ancho*e,P.y+0.09*e,P.z+fz*a+fx*l*Z.ancho*e);
    if(!o.p){o.p=L.an.getWorldPosition(new THREE.Vector3());o.p.y=Math.max(o.p.y,X.y);o.de=o.p.clone();o.t=o.p.y>X.y+0.03||o.p.distanceTo(X)>Z.lejos?0:1;}
    else if(o.t>=1&&!(otro.t<0.7)&&Math.hypot(o.p.x-X.x,o.p.z-X.z)>Z.lejos){o.de.copy(o.p);o.t=0;}
    if(o.t<1){o.t=Math.min(1,o.t+dt/Z.dura);const k=suave(o.t);o.p.lerpVectors(o.de,X,k);o.p.y+=Z.alza*Math.sin(Math.PI*k);}
    escalaPierna(K,L,l,_leV[4].copy(o.p),yaw-l*0.12,w);}
  K.hips.updateMatrixWorld(true);
}
