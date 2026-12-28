/* Metrorunners · js/juego/personajes-tirado.js — brazos, piernas y manos de quien está en el suelo o arrodillado sobre otro (solo dibujo).
   personajes-caido.js decide el tronco; aquí cada mano y cada pie toca de verdad algo:
   - arrastrándose: la mano se planta en el suelo, se queda ahí mientras el cuerpo avanza y después busca el siguiente apoyo; la pierna contraria se recoge
     de lado, como rana, y empuja. Una pierna (K.herida) casi no ayuda: va a la rastra.
   - reanimando: una mano sobre la otra en el pecho del caído, con los brazos estirados.
   - sin fuerzas (personajes-ragdoll.js): la muñeca cuelga o se aplana contra el suelo, la cabeza se va de lado y cada pie cae distinto.
   Script clásico: comparte el ámbito global; va después de personajes-ragdoll.js (usa ragMarco) y de personajes-agarre.js (_brazoIK). */
"use strict";
const TIR_={apoyo:0.54,        // parte del ciclo en que la mano está plantada
  alcance:0.34,ancho:0.13,sube:0.08, // m: adelante del hombro, hacia afuera y alto del brazo al buscar el siguiente apoyo
  muneca:0.05,                 // m: alto de la muñeca con la mano plana
  pecho:0.345,                 // m: alto del pecho de quien está de espaldas
  giro:720};                   // grados por segundo: lo más rápido que gira un brazo o una pierna al cambiar de postura; cuello y cabeza, la mitad
const _tirV=Array.from({length:9},()=>new THREE.Vector3()),_tirQ=Array.from({length:7},()=>new THREE.Quaternion()),TIR_Y=new THREE.Vector3(0,1,0);
const tirRitmo=()=>{const e=0.5+0.5*Math.sin(performance.now()/1000*10.5);return e*e*(3-2*e)*(1-tirEscucha());}; // compresiones: el mismo reloj para quien empuja y quien las recibe
// cada tanto deja de empujar, le busca el pulso en el cuello y acerca la cara a ver si respira: 0 empuja, 1 escucha
const tirEscucha=()=>{const E=CONFIG.acciones.reanima.escucha,t=performance.now()/1000%E.cada-(E.cada-E.dura);return t<=0?0:suave(clamp(t/E.pasa,0,1))*suave(clamp((E.dura-t)/E.pasa,0,1));};
// de qué lado le queda la cabeza del caído a quien está arrodillado mirando hacia a: 1, a su derecha
const tirLado=(a,face)=>-Math.sin(face)*Math.cos(a)+Math.cos(face)*Math.sin(a)<0?-1:1;
// cuánto se corre hacia el cuello, en m, la mano l que queda del lado de la cabeza
const tirCuello=(a,face,l)=>l===tirLado(a,face)?tirEscucha()*CONFIG.acciones.reanima.escucha.cuello:0;
// dos huesos con las direcciones dadas en el marco del padre. sg: 1 brazo (codo), -1 pierna (rodilla)
function tirMiembro(a,b,ux,uy,uz,lx,ly,lz,sg,w){
  const u=_tirV[0].set(-ux,-uy,-uz).normalize(),l=_tirV[1].set(-lx,-ly,-lz).normalize(),d=_tirV[2].crossVectors(u,l).multiplyScalar(sg);d.x+=0.02;
  const A=ragMarco(_tirQ[0],u,d),B=ragMarco(_tirQ[1],l,d);a.quaternion.slerp(A,w);b.quaternion.slerp(A.invert().multiply(B),w);
}
// giro (en el mundo) de una mano con los dedos hacia f y la palma mirando al suelo (abajo = 1) o al cielo (-1). s: 1 derecha, -1 izquierda
const tirPlana=(q,f,s,abajo=1)=>ragMarco(q,_tirV[3].copy(f).negate(),_tirV[4].set(0,s*abajo,0));
// lleva la mano s con la muñeca a W (en el mundo) y giro Qh (en el mundo). codo: hacia dónde queda, en el marco del pecho. T: tronco que no se atraviesa · mu, paso: ver _brazoIK
const _tirC=new THREE.Vector3();
function tirAlcanza(K,s,W,Qh,codo,w,T=null,mu=1,paso=null,tope=0.9){
  const A=s>0?K.armR:K.armL,k=s>0?"fiR":"fiL";
  K.chest.getWorldQuaternion(_tirQ[2]);const q=_tirQ[3].copy(_tirQ[2]).invert().multiply(Qh);K.chest.worldToLocal(W);
  {const d=_tirV[3].copy(W).sub(A.sh.position),l=d.length(),m=20.6*V;if(l>m*tope)W.copy(A.sh.position).addScaledVector(d,m*(tope+0.1*(1-Math.exp(-(l/m-tope)/0.1)))/l);} // nunca del todo estirado: cerca del tope el codo da latigazos
  const r=_brazoIK(T,A.sh.position,W,q,_tirC.set(s*codo[0],codo[1],codo[2]).normalize(),K[k],mu,paso);K[k]=r[0];_brazoPone(A,w,0);
}
// muñeca y dedos sin fuerza. qF: giro del antebrazo en el mundo · alto: cuánto queda la muñeca sobre el suelo (m)
function tirFloja(K,A,s,qF,alto){
  const f=_tirV[5].set(0,-1,0).applyQuaternion(qF),x=_tirV[6].set(1,0,0).applyQuaternion(qF),cae=_tirV[7].copy(f);cae.y-=0.8;
  const cuelga=ragMarco(_tirQ[4],cae.negate(),x),cerca=1-suave((alto-0.07)/0.12);
  if(cerca>0){const h=_tirV[8].set(f.x,Math.min(0,f.y*0.15)-0.06,f.z);if(h.x*h.x+h.z*h.z<0.02)h.set(x.x,-0.06,x.z);
    A.palma=Math.abs(x.y)<0.12&&A.palma||(x.y*s>0?1:-1);cuelga.slerp(tirPlana(_tirQ[5],h,s,A.palma),cerca);} // descansa sobre la cara que tenga más a mano
  const q=_tirQ[6].copy(qF).invert().multiply(cuelga),g=2*Math.acos(Math.min(1,Math.abs(q.w)));if(g>1.25)q.slerp(RAG_NADA,1-1.25/g);
  A.wr.quaternion.copy(q);
}
// arrastrarse: brazos que se plantan y piernas que empujan. w: cuánto manda
function tirArrastre(K,s,hv,dt,w){
  const F=s.face+(K.vira||0),fx=-Math.sin(F),fz=-Math.cos(F),rx=Math.cos(F),rz=-Math.sin(F),mov=clamp(hv/0.4,0,1),H=K.caeH||(K.caeH={}),piso=K.caeY;
  if(K.herida===undefined)K.herida=Math.random()<0.5?1:-1;
  for(const l of [1,-1]){
    const A=l>0?K.armR:K.armL,S=A.sh.getWorldPosition(_tirV[0]),c=((K.caeF/(2*Math.PI)+(l>0?0.5:0))%1+1)%1,t=c>TIR_.apoyo?(c-TIR_.apoyo)/(1-TIR_.apoyo):0,al=TIR_.alcance*(0.72+0.28*mov);
    const dx=S.x+fx*al+rx*l*TIR_.ancho,dz=S.z+fz*al+rz*l*TIR_.ancho;let h=H[l];
    if(!h||Math.hypot(h.x-S.x,h.z-S.z)>1.2)h=H[l]={x:dx,z:dz,ax:dx,az:dz,y:0};
    if(mov>0.05&&t>0){const u=suave(t);h.x=lerp(h.ax,dx,u);h.z=lerp(h.az,dz,u);h.y=TIR_.sube*Math.sin(Math.PI*t);}
    else{ // plantada; si el cuerpo gira o se queda y el brazo ya no da, se acomoda
      const ex=h.x-S.x,ez=h.z-S.z,ad=ex*fx+ez*fz,la=(ex*rx+ez*rz)*l,mal=ad<(mov>0.05?-0.16:0.12)||ad>0.5||la<-0.05||la>0.36,k=mal?1-Math.exp(-7*dt):0;
      h.x+=(dx-h.x)*k;h.z+=(dz-h.z)*k;h.y+=((mal?0.03:0)-h.y)*Math.min(1,12*dt);h.ax=h.x;h.az=h.z;}
    const f=_tirV[1].set(fx-rx*l*0.22,-h.y*4,fz-rz*l*0.22).normalize(),q=tirPlana(_tirQ[5],f,l),W=_tirV[2].set(h.x,piso+TIR_.muneca+h.y,h.z);
    tirAlcanza(K,l,W,q,[0.8,-0.35,0.35],w);
    MANOS.pide(K,l,h.y>0.03?"abierta":"garra",h.y>0.03?1:0.55+0.45*mov);
  }
  for(const l of [1,-1]){
    const L=l>0?K.legR:K.legL,c=((K.caeF/(2*Math.PI)+(l>0?0:0.5))%1+1)%1,sano=K.herida!==l,r=c<TIR_.apoyo?1-suave(c/TIR_.apoyo):suave((c-TIR_.apoyo)/(1-TIR_.apoyo));
    const e=lerp(sano?0.42:0.05,sano?r:0.16*r,mov),a=0.12+0.95*e,k=a-(0.1+1.55*e); // quieto, la sana queda a medio recoger
    tirMiembro(L.th,L.kn,l*Math.sin(a),-Math.cos(a),-0.08,l*Math.sin(k),-Math.cos(k),-0.05,-1,w);tirPie(L,l,sano?0.75:1,w);
  }
}
const _tirP=new THREE.Quaternion(),_tirE=new THREE.Euler();
// pie sin fuerza: punta estirada y vencida hacia afuera
function tirPie(L,l,n,w){L.an.quaternion.slerp(_tirP.setFromEuler(_tirE.set(-0.45-0.4*n,0,l*0.28*n)),w);L.to.quaternion.slerp(RAG_NADA,w);}
// de espaldas: brazos y piernas vencidos por su peso, distintos a cada lado
function tirEspalda(K,w){
  tirMiembro(K.armL.sh,K.armL.el,-0.45,-0.87,0.2,-0.24,-0.96,0.06,1,w);tirMiembro(K.armR.sh,K.armR.el,0.66,-0.72,0.2,0.3,-0.94,0.04,1,w);
  tirMiembro(K.legL.th,K.legL.kn,-0.12,-0.99,0.03,-0.14,-0.99,0.05,-1,w);tirMiembro(K.legR.th,K.legR.kn,0.36,-0.92,-0.02,0,-0.99,0.1,-1,w);
  tirPie(K.legL,-1,0.9,w);tirPie(K.legR,1,1.3,w);
  if(w>0.6)for(const [A,l] of [[K.armL,-1],[K.armR,1]]){A.el.getWorldQuaternion(_tirQ[3]);const y=A.wr.getWorldPosition(_tirV[0]).y-K.caeY;const q=_tirP.copy(A.wr.quaternion);tirFloja(K,A,l,_tirQ[3],y);A.wr.quaternion.slerp(q,1-(w-0.6)/0.4);}
  MANOS.pide(K,0,"floja",w);
}
// 0 mientras lo está dando vuelta, 1 cuando ya puede empujarle el pecho
const tirYa=K=>suave(((K.reT||0)-ACC_.reanima.vuelta.empuja)/0.3);
// mientras lo da vuelta, la mano va pegada al hombro o a la cadera de verdad: al lado de más allá, y con él hasta que queda de espaldas
function tirToma(K,O,l,arriba,W,f,ya){
  if(!O||!O.armL||ya>=1||!K.rea){K.reaLa=null;return;}
  const L=arriba?[O.armL.sh,O.armR.sh]:[O.legL.th,O.legR.th],a=L.map(g=>g.getWorldPosition(new THREE.Vector3())),P=K.player.position;
  if(!K.reaLa)K.reaLa={};const T=K.reaLa,i=T[l]??(T[l]=a[0].distanceTo(P)>a[1].distanceTo(P)?0:1);
  a[i].y+=ACC_.reanima.vuelta.sobre;a[i].addScaledVector(f,-0.05);W.lerpVectors(a[i],_tirV[7].copy(W),ya);
}
// el pecho cede d m bajo las manos; la cabeza y los hombros se quedan casi donde estaban, apoyados en el suelo
function tirHunde(K,d){
  const m=d-(K.hunde||0);if(!m)return;K.hunde=d;K.chest.position.z+=m;K.neck.position.z-=m*0.9;K.armL.sh.position.z-=m*0.7;K.armR.sh.position.z-=m*0.7;
}
// los codos no se doblan al empujar: es el tronco el que se inclina hasta que los brazos quedan derechos, y baja con las manos
function tirPeso(K,x,y,z,w){
  if(w<=0)return;const S=K.spine,x0=S.rotation.x,a=K.player.rotation.y,W=_tirV[8].set(x+Math.sin(a)*0.09,y,z+Math.cos(a)*0.09);let g=0;
  for(let i=0;i<4;i++){const d=(W.distanceTo(K.armL.sh.getWorldPosition(_tirV[7]))+W.distanceTo(K.armR.sh.getWorldPosition(_tirV[7])))/2;g=clamp(g-(d-ACC_.reanima.brazo*(K.alto||1))*1.8,-0.45,0.45);S.rotation.x=x0+g*w;S.updateMatrixWorld(true);}
}
// las dos manos, una sobre otra, en el pecho de quien está tendido. Primero lo da vuelta: una en el hombro y otra en la cadera, y tira hacia él
function tirReanima(K,w){
  const {p,face,K:O}=K.rea||K.reaU||{};if(!p)return;K.reaU={p,face,K:O};
  const a=K.player.rotation.y,ya=tirYa(K),V_=ACC_.reanima.vuelta,e=ACC_.reanima.hunde[0]*tirRitmo()*(K.reP??1)*ya,lado=tirLado(a,face),x0=p.x-Math.sin(face)*1.1,z0=p.z-Math.cos(face)*1.1;
  if(O&&K.rea&&K.reT>V_.toma)O.tocado=true; // ya lo tiene agarrado: recién ahí el otro rueda
  tirPeso(K,x0,K.caeY+TIR_.pecho+0.06-e,z0,ya*(1-tirEscucha())*w);
  for(const l of [-1,1]){const g=a+l*0.2,f=_tirV[1].set(-Math.sin(g),-0.12,-Math.cos(g)).normalize(),q=tirPlana(_tirQ[5],f,l),c=tirCuello(a,face,l)*(K.reP??1)*ya,o=c+(l===lado?1:-1)*V_.abre*(1-ya),r=V_.tira*(1-suave(((K.reT||0)-0.1)/V_.empuja))*(1-ya),x=x0-Math.sin(face)*o+f.x*r,z=z0-Math.cos(face)*o+f.z*r,y=K.caeY+TIR_.pecho-e+(l>0?0.03:0)-c*CONFIG.acciones.reanima.escucha.apoya;
    const W=_tirV[2].set(x-f.x*0.08,y+0.045,z-f.z*0.08);tirToma(K,O,l,l===lado,W,f,ya);
    tirAlcanza(K,l,W,q,[0.75,-0.5,0.3],w,null,1,null,0.95+0.06*ya);MANOS.pide(K,l,l>0?"entre":"palma",w);}
}
// 1 mientras lo sujeta, 0 al final
const tirSube=K=>K.sube?1-suave((K.sube.para.u-ACC_.reanima.sube.va[2]+0.14)/0.14):0;
// lo ayuda a pararse: una mano bajo el hombro que tiene más cerca y la otra en ese mismo codo
function tirSujeta(K,w){
  const O=K.sube,P=K.player.position,a=[O.armL,O.armR].map(A=>A.sh.getWorldPosition(new THREE.Vector3())),B=K.sujeta?.O===O?K.sujeta:(K.sujeta={O,i:a[0].distanceTo(P)<a[1].distanceTo(P)?0:1,l:0});
  if(O.para?.ayu)w*=1-suave((O.para.u-LEV_.da[0]+0.06)/0.1);if(w<=0)return;
  const A=B.i?O.armR:O.armL,h=a[B.i],c=A.el.getWorldPosition(new THREE.Vector3()),g=K.player.rotation.y,rx=Math.cos(g),rz=-Math.sin(g);if(!B.l)B.l=(h.x-c.x)*rx+(h.z-c.z)*rz>0?1:-1;
  const f=_tirV[1].set(-Math.sin(g),0.1,-Math.cos(g)).normalize();
  for(const l of [-1,1]){const W=_tirV[2].copy(l===B.l?h:c);W.addScaledVector(f,-0.1);W.y+=l===B.l?-0.02:0;const lejos=W.distanceTo((l>0?K.armR:K.armL).sh.getWorldPosition(_tirV[8])),k=w*(1-suave((lejos-0.58)/0.25));
    if(k>0){tirAlcanza(K,l,W,tirPlana(_tirQ[5],f,l),[0.7,-0.6,0.3],k);MANOS.pide(K,l,"garra",k*0.8);}}
}
// la llama poseArma cuando el cuerpo está en el suelo o arrodillado, ya con el tronco puesto
function tirMiembros(s,hv,dt,K){
  const G=K.gesto,libre=G&&(G.P.shRX!==undefined||G.P.shLX!==undefined)?1-G.w:1; // una escena que mueve los brazos manda
  if(libre<=0)return;
  K.player.updateWorldMatrix(true,false);K.chest.updateWorldMatrix(true,true);
  const c=suave((K.caeW-0.2)/0.4)*libre,g=K.boca?1:K.giraW||0;
  if(c>0){if(g<1)tirArrastre(K,s,hv,dt,c*(1-suave((g-0.1)/0.5)));else K.caeH=null;if(g>0.3)tirEspalda(K,c*suave((g-0.3)/0.6));}else K.caeH=null;
  if(K.sube&&!K.rea){tirSujeta(K,tirSube(K)*libre);levToma(K,libre);}
  else if(K.reW>0.2&&K.caeW<0.2)tirReanima(K,suave((K.reW-0.2)/0.6)*libre);
  if(!K.ragSal){tirFrena(K,dt);if(s.inmovil&&K.caeW>0.5)ragPiso(K);}
}
// nada da latigazos: cada hueso parte de donde quedó en el cuadro anterior. Al salir de la caída suelta la llama ragVuelve, ya con la mezcla hecha
function tirFrena(K,dt){
  const L=ragGrupos(K),A=K.tirA||(K.tirA=L.map(g=>g.quaternion.clone())),ya=performance.now(),seguido=ya-(K.tirT||0)<120,m=TIR_.giro*Math.PI/180*dt;K.tirT=ya;
  for(let i=3;i<L.length;i++){const q=L[i].quaternion,t=i<5?m/2:m;if(seguido){const d=A[i].angleTo(q);if(d>t)q.copy(_tirQ[0].copy(A[i]).slerp(q,t/d));}A[i].copy(q);}
}
