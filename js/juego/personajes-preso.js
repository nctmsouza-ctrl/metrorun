/* Metrorunners · js/juego/personajes-preso.js — el cuerpo cuando una criatura lo tiene agarrado (s.agT > 0) o lo botó al suelo (pesBota).
   Agarrado forcejea entero: en el aire patalea y tironea de lo que lo aprieta; con los pies en el suelo se afirma y empuja; si se lo llevan, va a la rastra con los talones.
   Botado cae sentado y de espaldas (o de rodillas y de boca si el golpe vino de atrás), sin soltar el arma, y se para apoyando la mano (alzaPone, personajes-escala.js).
   Solo dibujo: quién agarra y cuánto dura lo dicen las criaturas. Números en CONFIG.pelea.preso. Script clásico: va después de personajes-escala.js y retroceso.js. */
"use strict";
const PRE_=CONFIG.pelea.preso;
// w: cuánto manda · aire, lleva: cuánto está alzado y cuánto lo arrastran (0 a 1) · mira: hacia dónde está quien lo tiene · bt: s desde que lo botaron (-1, no) · de: 0 de espaldas, 1 de boca · mx, mz: el cuerpo se queda atrás al moverlo
const presoDe=K=>K.preso||(K.preso={w:0,t:0,aire:0,lleva:0,mira:0,bt:-1,de:0,ag:0,mx:muelle(7,0.28),mz:muelle(7,0.28),x:0,z:0,vx:0,vz:0,h:0});
const presoVa=K=>!!K.preso&&(K.preso.bt>=0||K.preso.w>0.01);
const presoTumbado=K=>!!K.preso&&K.preso.bt>=0;
// la izquierda deja el arma: agarra, empuja o frena la caída
const presoSuelta=K=>presoTumbado(K)?1:Math.max(K.tumba&&K.para?1-suave((K.para.u-0.68)/0.2):0,K.preso?K.preso.w:0); // al pararse, la izquierda vuelve al arma de a poco: antes la soltaba hasta el final y saltaba en un cuadro
// arma atravesada contra el cuerpo: cayendo de boca y mientras se para
const presoCruza=K=>(K.tumba&&K.para?K.para.u<PRE_.bota.cruza:K.preso&&K.preso.bt>=0&&K.preso.de)&&!(K.apuntaT>0)?1:0;
// el arma larga queda colgando de la derecha y se bambolea: rad que baja el cañón [cabeceo, giro]
const _prA=[0,0];
function presoArma(K){
  const P=K.preso;if(!P||!(P.w>0.01)||K.apuntaW>0.5)return null;const C=PRE_.canon,t=P.t*PRE_.fuerza.mece;
  _prA[0]=-(C[0]*(0.2+0.8*P.aire-P.lleva)+C[1]*(0.5+0.5*P.aire)*Math.sin(t+0.8))*P.w;_prA[1]=C[2]*Math.sin(t*1.3)*P.w;return _prA;
}
// ángulo, visto desde el cuerpo, de la criatura más cercana; 0 si no hay
function presoHacia(s,K){
  let d=PRE_.busca,m=null;for(const e of enemies){const q=Math.hypot(e.x-s.x,e.z-s.z);if(q<d&&q>0.05){d=q;m=e;}}
  K.presoDe=m;return m?giroCorto(Math.atan2(-(m.x-s.x),-(m.z-s.z))-K.player.rotation.y):0;
}
// los brazos de esa criatura, de a dos huesos: [desde, hasta, desde, hasta…]
function presoBrazos(e){
  const K=e.zm&&e.zm.K;if(!K)return null;if(K.presoB)return K.presoB;const h=K.h||{},B=[],L=e.pes&&typeof PESP!=="undefined"&&PESP[e.pes.k]?.L;
  if(L)for(const c of L){if(h[c[0]]&&h[c[1]])B.push(h[c[0]],h[c[1]]);if(h[c[1]]&&h[c[2]])B.push(h[c[1]],h[c[2]]);}
  else for(const l of ["L","R"]){const el=h["el"+l]||K["arm"+l]?.el,wr=h["wr"+l]||K["arm"+l]?.wr;if(el&&wr)B.push(el,wr);}
  return K.presoB=B;
}
/* la izquierda se aferra al brazo que lo aprieta, si le alcanza; si no, sigue empujando y golpeando el aire. Va con el brazo derecho y las piernas ya puestos.
   P.ma: {i: qué hueso, k: en qué parte, w: cuánto agarra} */
const _prsA=new THREE.Vector3(),_prsB=new THREE.Vector3(),_prsO=new THREE.Vector3(),_prsC=new THREE.Vector3(),_prsF=new THREE.Vector3(),_prsG=new THREE.Quaternion();
function presoToca(s,K,dt){
  const P=K.preso;if(!P)return;const M=P.ma||(P.ma={i:-1,k:0,w:0}),e=K.presoDe,T=PRE_.toca,puede=P.bt<0&&P.w>0.3&&!!s.agT&&!s.inmovil&&e&&enemies.includes(e)&&!(K===CUERPO&&FPC.on),B=puede?presoBrazos(e):null;
  if(!B||!B.length){M.w=0;M.i=-1;return;}
  K.player.updateMatrixWorld(true);const O=K.armL.sh.getWorldPosition(_prsO);
  const cerca=i=>{B[i].getWorldPosition(_prsA);B[i+1].getWorldPosition(_prsB);_prsB.sub(_prsA);const k=clamp(_prsC.copy(O).sub(_prsA).dot(_prsB)/(_prsB.lengthSq()||1),0.1,0.92);return [k,_prsC.copy(_prsA).addScaledVector(_prsB,k).distanceTo(O)];};
  let mi=-1,md=1e9,mk=0;for(let i=0;i<B.length;i+=2){const [k,d]=cerca(i);if(d<md){md=d;mi=i;mk=k;}}
  if(M.w<=0){M.i=md<T.alcanza?mi:-1;M.k=mk;}
  if(M.i<0)return;
  const [k,d]=cerca(M.i),va=d<T.alcanza+0.08&&(M.i===mi||d<md+0.12);M.k+=clamp(k-M.k,-dt,dt);M.w=clamp(M.w+(va?dt/T.entra:-dt/T.suelta),0,1);
  const w=suave(M.w)*P.w;if(w<=0)return;
  // la palma contra ese brazo y los dedos cruzados por encima; el codo tironea con el cuerpo
  const D=_prsB.normalize(),C=_prsA.addScaledVector(D,M.k*B[M.i+1].getWorldPosition(_prsC).distanceTo(_prsA)),pa=_prsC.copy(C).sub(O);pa.addScaledVector(D,-pa.dot(D)).normalize();
  const f=_prsF.crossVectors(D,pa);if(f.y<0)f.negate();f.addScaledVector(pa,0.7).normalize();
  const q=ragMarco(_prsG,_prsB.copy(f).negate(),pa);C.addScaledVector(pa,-(PESP[e.pes?.k]?.grosor?.a||T.grueso)).addScaledVector(f,-T.palma);
  tirAlcanza(K,-1,C,q,[0.7,-0.5,0.3],w);MANOS.pide(K,-1,"rollo",w);
}
function presoAnda(s,dt,K,pos){
  const P=presoDe(K),ag=s.agT||0,va=ag>0&&!s.inmovil&&s.trepa==null&&dt>0&&!montaEn(K);
  if(va&&ag>PRE_.bota.desde&&ag>P.ag+0.1){P.bt=0;const G=K.golpe;P.de=G&&G.t<0.3&&G.fx>0.35?1:0;K.para=null;K.tumba=false;}
  P.ag=ag;
  if(K.tumba&&!K.para)K.tumba=false;
  if(P.bt>=0){
    P.bt+=dt;
    if(s.inmovil||s.trepa!=null){P.bt=-1;P.w=0;}
    else if(ag<=PRE_.bota.alza){ // se empieza a parar antes de poder moverse
      P.bt=-1;P.w=0;K.caeU=0;if(!(K===CUERPO&&FPC.on)){K.para={u:0,S:cuerpoFoto(K),v:PRE_.bota.rapido};K.tumba=true;K.tirT=0;}
    }
  }
  const sujeto=va&&P.bt<0&&!K.para;
  if(sujeto&&P.w<0.01){P.t=0;P.x=pos.x;P.z=pos.z;P.vx=P.vz=0;P.aire=P.lleva=0;for(const m of [P.mx,P.mz])m.x=m.v=0;P.mira=presoHacia(s,K);}
  P.w=clamp(P.w+(sujeto?dt/PRE_.entra:-dt/PRE_.sale),0,1);if(P.bt<0&&!(P.w>0))return;
  P.t+=dt;P.h=Math.max(0,pos.y-groundYAt(pos.x,pos.z,pos.y));
  if(!sujeto)return;
  const q=1-Math.exp(-12*dt),vx=clamp((pos.x-P.x)/dt,-20,20),vz=clamp((pos.z-P.z)/dt,-20,20),ax=P.vx,az=P.vz,a=K.player.rotation.y,c=Math.cos(a),n=Math.sin(a);P.x=pos.x;P.z=pos.z;
  P.vx+=(vx-P.vx)*q;P.vz+=(vz-P.vz)*q;const dx=P.vx-ax,dz=P.vz-az;
  P.mx.v-=(dx*n+dz*c)*PRE_.cuelga;P.mz.v+=(dx*c-dz*n)*PRE_.cuelga;muelleAnda(P.mx,dt);muelleAnda(P.mz,dt); // las piernas y la cadera llegan tarde
  P.aire+=((P.h>PRE_.alto?1:0)-P.aire)*q;P.lleva+=(suave(clamp((Math.hypot(P.vx,P.vz)-PRE_.rastra)/1.2,0,1))*(1-P.aire)-P.lleva)*q;
  // el arma va a los tumbos en la derecha: un sacudón con cada tirón
  const ti=Math.sin(P.t*PRE_.fuerza.tira)>0.3,A=K.acc;if(ti&&!P.ti&&A){const S=PRE_.sacude;muelleGolpe(A.flota,-S[0]);muelleGolpe(A.g,(P.la=-(P.la||1))*S[1]);}P.ti=ti;
  P.mira+=giroCorto(presoHacia(s,K)-P.mira)*(1-Math.exp(-6*dt));
}
const _prC=["hipsRX","spRX","chRX","hdRX","thLX","knL","anL","thRX","knR","anR","shLX","shLZ","elL","shRX","elR","chRY"];
// la postura de este cuadro, desde poseCharacter
function presoPose(s,K,TJ){
  const P=K.preso;K.paso.on=false;if(K.sigPaso)K.sigPaso.on=false;
  if(P.bt>=0){
    const T=PRE_.bota[P.de?"boca":"espalda"],u=P.bt;let i=0;while(i<T.length-2&&u>T[i+1][0])i++;const A=T[i],B=T[i+1],k=suave(clamp((u-A[0])/(B[0]-A[0]),0,1));
    _prC.forEach((n,j)=>{TJ[n]=lerp(A[j+1],B[j+1],k);});
    const q=suave(clamp((u-0.5)/0.2,0,1)),r=Math.sin(K.animT*5);TJ.chRX+=0.04*r*q;TJ.hdRY=0.3*Math.sin(K.animT*3.1)*q;TJ.hipsRZ=0.05*Math.sin(K.animT*2.3)*q; // en el suelo se queja y sacude la cabeza
    TJ.thLZ=-0.12;TJ.thRZ=0.16;TJ.shRZ=0.2;return;
  }
  const t=P.t,F=PRE_.fuerza,e=F.base+(1-F.base)*(0.5+0.5*Math.sin(t*F.cada)),a=Math.sin(t*F.patea),b=Math.sin(t*F.patea-0.9),c2=Math.sin(t*F.patea*0.73+2),tira=Math.pow(0.5+0.5*Math.sin(t*F.tira),1.6)*e,g=clamp(P.mira,-1,1),sac=Math.sin(t*9.3)*e,pega=(0.5+0.5*Math.sin(t*F.pega))*e; // e: a ratos junta fuerzas y a ratos se cansa
  const cu=Math.sin(t*F.mece),aire={hipsRX:0.16+0.2*cu+0.1*tira,spRX:0.1+0.16*tira,chRX:0.1+0.2*tira,hdRX:0.22-0.35*tira,hdRY:0.32*sac,chRY:0.3*Math.sin(t*4.1)*e,hipsRY:-0.28*Math.sin(t*4.1)*e,hipsRZ:0.2*Math.sin(t*F.mece*0.7+0.6),
    thLX:0.6+0.6*a*e,knL:1.15-0.75*b*e,anL:-0.45,thRX:0.35-0.3*c2*e,knR:0.75+0.5*c2*e,anR:-0.6,thLZ:-0.12-0.12*e,thRZ:0.12+0.12*e,shLX:0.75+0.75*pega,shLZ:0.1-0.35*pega,elL:1.75-0.85*pega,shRX:0.35+0.2*sac,shRZ:0.3,elR:0.7,hair:0.2*sac};
  const pasoL=0.5+0.5*Math.sin(t*F.pisa),piso={hipsRX:-0.1+0.4*tira,spRX:-0.2+0.22*tira,chRX:-0.18+0.2*tira,hdRX:0.24-0.4*tira,hdRY:0.18*sac,chRY:0.5*Math.sin(t*F.pisa+0.7),hipsRY:-0.3*Math.sin(t*F.pisa),hipsRZ:0.16*Math.sin(t*F.mece*0.8),spRZ:0.2*Math.sin(t*F.mece*0.8+0.9),hipsX:0.06*Math.sin(t*F.mece*0.8),
    thLX:1.0-0.45*pasoL,knL:1.15-0.35*pasoL,anL:0.05,thRX:-0.15-0.3*pasoL,knR:0.75-0.45*pasoL,anR:0.35,toR:0.3,thLZ:-0.14,thRZ:0.16,shLX:1.05+0.35*pega,shLZ:-0.05-0.3*pega,elL:0.25+0.95*pega,shRX:0.5+0.3*tira,shRZ:0.3,elR:0.9};
  const v=Math.hypot(P.vx,P.vz)||1,y=K.player.rotation.y,at=(P.vx*Math.sin(y)+P.vz*Math.cos(y))/v,la=(P.vx*Math.cos(y)-P.vz*Math.sin(y))/v; // at: 1, se lo llevan de espaldas; -1, hacia adelante · la: hacia su derecha
  const arr={hipsRX:0.72+0.2*at+0.12*b,spRX:-0.22+0.25*tira,chRX:-0.2+0.12*tira,hdRX:-0.3+0.2*tira,hdRY:0.25*sac,chRY:0.4*Math.sin(t*3.7),hipsRY:-0.12*a,hipsRZ:-0.3*la,
    thLX:0.72+0.5*Math.max(0,a),knL:0.45+0.95*Math.max(0,a),anL:0.4,thRX:0.72+0.5*Math.max(0,-a),knR:0.45+0.95*Math.max(0,-a),anR:0.4,thLZ:-0.16,thRZ:0.18,shLX:0.1+1.1*Math.sin(t*F.pisa*1.2),shLZ:-0.95-0.25*b,elL:0.55+0.45*Math.sin(t*F.pisa*1.2+1.2),shRX:0.6,shRZ:0.35,elR:0.8};
  for(const n in arr)TJ[n]=lerp(TJ[n],lerp(lerp(piso[n]||0,arr[n],P.lleva),aire[n]||0,P.aire),P.w);
  TJ.chRY+=g*0.45*P.w*(1-P.lleva);TJ.hdRY+=g*0.45*P.w*(1-P.lleva); // se vuelve hacia lo que lo tiene
  const m=PRE_.tope,x=m*Math.tanh(P.mx.x/m),z=m*Math.tanh(P.mz.x/m);TJ.hipsRX+=x*P.aire*P.w;TJ.hipsRZ+=z*P.aire*P.w;TJ.thLX+=x*0.5*P.aire*P.w;TJ.thRX+=x*0.5*P.aire*P.w;
}
// el porte del arma larga se queda con los dos brazos: la izquierda vuelve a lo suyo. Va justo después de brazosArma
const _prI=["shLX","shLZ","elL"],_prB=[0,0,0];
function presoBrazo(K,TJ,guarda){
  if(!presoVa(K))return;const w=K.preso.bt>=0?1:K.preso.w;
  _prI.forEach((n,i)=>{if(guarda)_prB[i]=TJ[n];else TJ[n]=lerp(TJ[n],_prB[i],w);});
}
// con el cuerpo puesto: lo más bajo queda tocando el suelo
function presoPone(s,K){
  const P=K.preso,G=K.golpe;if(!P)return;
  if(!presoVa(K)||K===CUERPO&&FPC.on){if(P.z0){P.z0=false;if(!(G&&G.hay))K.hips.position.z=0;}return;}
  const cae=P.bt>=0,w=cae?1:P.w*(1-P.aire),B=PRE_.bota,z=cae?B.corre[P.de]*suave(clamp(P.bt/0.4,0,1)):0;
  K.hips.position.z=(G&&G.hay?K.hips.position.z:0)+z;P.z0=true;
  if(w<=0)return;
  K.player.updateMatrixWorld(true);const y=K.player.position.y-(cae?0:Math.min(P.h,PRE_.alto));K.hips.position.y+=(y-cuerpoBajo(K))/(K.alto||1)*w;
}
