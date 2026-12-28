/* Metrorunners · js/juego/personajes-desliza.js — deslizarse con el cuerpo entero: se tira, apoya la palma izquierda en el suelo, el terreno lo remece, se va enderezando al perder
   velocidad y sale empujándose con la pierna de adelante, agachado, hasta tomar la carrera. Antes era una sola pose fija y se paraba de golpe.
   deslizaAnda va antes de la postura, deslizaPose la pone (personajes-anim.js) y deslizaMano apoya la palma cuando el arma ya está en su lugar.
   También la voltereta: en el aire se abre, se recoge y se vuelve a abrir para caer; en el suelo rueda hecho un ovillo y sale en cuclillas.
   Solo dibujo: no cambia velocidad, altura del golpe ni red. Números en CONFIG.acciones.desliza. Script clásico: va después de manos-toca.js. */
"use strict";
const DES_=CONFIG.acciones.desliza;
/* K.des · t: s deslizándose · w: cuánto manda (0 a 1) · sale: 1 al empezar a pararse, 0 ya corriendo · v: rapidez, 0 a 1 · mano: cuánto está apoyada la palma · p: dónde (en el mundo) */
function deslizaAnda(s,hv,dt,K){
  if(SIN_DIBUJO)return;
  let D=K.des;if(!s.sliding&&!D)return;if(!D)D=K.des={t:0,w:0,sale:0,v:0,mano:0,fi:0,on:false};
  if(s.sliding){if(!D.on){D.on=true;D.t=0;D.sale=0;D.y=0;}D.t+=dt;D.v=clamp((hv-2.5)/8,0,1);}
  else if(D.on){ // termina: si saltó o cayó de un borde no hay salida
    D.on=false;D.sale=s.onGround&&!s.inmovil?1:0;
    if(D.sale&&hv>2.2&&K.pk){K.pk.w=K.pk.corre=K.pk.entra=1;s.phase+=vuelta(PASO0-s.phase);s.pasoN=Math.floor((s.phase+1e-6-PASO0)/Math.PI);muelleGolpe(K.pk.tr,DES_.empuja);} // el paso parte desde la pierna que iba adelante
  }
  D.sale=s.onGround?Math.max(0,D.sale-dt/DES_.sale):0;D.w=s.sliding?Math.min(1,D.w+dt/DES_.entra):Math.max(0,D.w-dt/0.12);
  if(D.sale>0){const u=suave(D.sale);if(K.pk)K.pk.baja+=DES_.baja*u*K.pk.w;if(K.acc)K.acc.cae=Math.max(K.acc.cae,DES_.agacha*u);}
  const libre=s.sliding&&D.t>DES_.apoya&&!(K.golpeK>0)&&!(K.ges&&K.ges.mano>0.05)&&!(K.armaG&&ARMAS3D.INFO[K.arma]?.tipo==="una"&&K.apuntaT);
  D.mano+=((libre?(1-(K.apuntaW||0))*(1-(K.recW||0)):0)-D.mano)*(1-Math.exp(-(libre?20:14)*dt));
  if(!s.sliding&&D.w<=0&&D.sale<=0&&D.mano<0.01)K.des=null;
}
function deslizaPose(s,K,TJ){
  const D=K.des;if(!D)return;
  const v=n=>_aireEn(DES_.pose,D.t,n),t=D.t,l=1-D.v,g=DES_.remece*D.v*Math.min(1,t*5),r=(a,b)=>g*(Math.sin(t*a)+0.6*Math.sin(t*b+1.3)); // el suelo, parejo pero nunca igual
  TJ.thLX=v(1)-0.12*l+0.5*r(37,61);TJ.knL=v(2)+0.45*l+0.7*Math.abs(r(37,61));TJ.anL=v(3)-0.3*l;
  TJ.thRX=v(4);TJ.knR=v(5);TJ.anR=v(6);TJ.thRZ=v(7);TJ.thLZ=0.06;
  const vv=DES_.vaiven*Math.min(1,t*3),eq=vv*Math.sin(t*6.5),eq2=vv*Math.sin(t*4.3+1); // busca el equilibrio
  const a=v(8)-DES_.endereza*l+r(29,47)+eq;TJ.spRX=0.45*a;TJ.chRX=0.55*a;TJ.hipsRX=v(9)+0.4*r(41,23);TJ.hipsRZ=v(10)+0.5*r(19,53);TJ.hipsRY=v(11);
  TJ.chRY=-v(11)*0.7+1.3*eq2;TJ.thLX+=0.7*eq2;TJ.knL+=Math.max(0,0.9*eq);TJ.chRZ=-0.5*v(10);TJ.hdRX=v(12)-0.75*a-0.6*r(29,47);TJ.hdRY=-v(11)*0.3-eq2;TJ.hdRZ=-0.4*v(10);
  TJ.shLX=v(13);TJ.elL=v(14);TJ.shLZ=-v(15);TJ.shRX=0.6+0.8*r(31,43);TJ.elR=1.0;TJ.shRZ=0.4;TJ.hair=-0.9*D.v+2*r(27,51);
}
// altura de la cadera mientras va por el suelo; al irse frenando sube un poco
const deslizaAlto=(K,y)=>{const D=K.des;if(!D||!(D.w>0||D.sale>0))return y;const z=lerp(y,Math.min(y,DES_.alto+DES_.sube*(1-D.v)),Math.max(D.on?suave(D.w):0,deslizaSale(K)));return D.on?z:Math.max(z,Math.min(y,D.y||0));}; // D.y: hasta dónde ya se levantó, para que no vuelva a bajar
// al pararse, cuánto le falta a la cadera para llegar arriba (1 a 0): sube empujada por las piernas, no de un salto
const deslizaSale=K=>K.des?suave(K.des.sale):0;
// y el pecho se va adelante, sobre el pie que empuja: sin eso se paraba echado atrás, como si lo tiraran de un hilo
function deslizaEmpuja(K,TJ){const D=K.des;if(!D||D.on||D.sale<=0)return;const e=DES_.echa*Math.sin(Math.PI*Math.pow(1-D.sale,0.7))*(1-0.5*(K.apuntaW||0));TJ.spRX-=0.5*e;TJ.chRX-=0.5*e;TJ.hdRX+=0.8*e;}
/* el suelo manda, con el cuerpo ya puesto: deslizándose ninguna bota queda enterrada (sube el muslo lo que falte), y rodando el cuerpo baja o sube hasta que lo más bajo (nuca, espalda, cadera, pies) lo toca */
const _DE_RADIO=[["head",0,3,1,0.17],["chest",0,6,7,0.1],["chest",0,0,7,0.12],["hips",0,0,3,0.12]]; // hueso, punto (en V) y radio (m)
// altura de lo más bajo del cuerpo, con las matrices al día
function cuerpoBajo(K){
  let y=1e9;for(const [h,a,b,c,r] of _DE_RADIO)y=Math.min(y,K[h].localToWorld(_deP.set(a*V,b*V,c*V)).y-r);
  for(const l of [K.legL,K.legR])y=Math.min(y,l.to.getWorldPosition(_deP).y-0.05,l.an.getWorldPosition(_deP).y-0.08,l.kn.getWorldPosition(_deP).y-0.07);
  return y;
}
// en el piso se rueda por el hombro derecho y la espalda, en diagonal, con la cabeza apartada: nunca sobre la coronilla
const _ruedaW=s=>{const k=_volK(s);return suave(k/0.2)*(1-suave((k-0.62)/0.32));};
const cuelloRueda=s=>s.flipT>0&&s.onGround?DES_.voltea.hombro[3]*_ruedaW(s):0; // la pera al pecho
function hombroRueda(s,K){const w=s.onGround?_ruedaW(s):0,V=DES_.voltea.hombro;K.flipG.rotation.y=V[0]*w;K.flipG.rotation.z=V[1]*w;}
function deslizaSuelo(s,K){
  const D=K.des,y0=K.player.position.y,rueda=s.flipT>0&&s.onGround,va=rueda||!!D||s.flipT>0;if(!va&&!K.desC||K===CUERPO&&FPC.on)return;K.desC=va;
  K.player.updateMatrixWorld(true);
  if(rueda){
    const y=cuerpoBajo(K),k=_volK(s);K.flipG.position.y+=(y0-y)*suave(k/0.12)*(1-suave((k-0.94)/0.06));deslizaCuelga(K);return;
  }
  const m=D?Math.max(D.w,Math.min(1,D.sale*3)):0;deslizaCuelga(K);if(m<0.02)return;
  for(let n=0;n<2;n++)for(const l of [K.legL,K.legR]){ // talón y punta
    const c=l.th.getWorldPosition(_deW),t=l.to.getWorldPosition(_deP),ft=y0+0.05-t.y,a=l.an.getWorldPosition(_deS),fa=y0+0.09-a.y,f=Math.max(ft,fa);if(f<=0.002)continue;
    l.th.rotation.x+=Math.min(0.35,f/Math.max(0.25,Math.hypot(a.x-c.x,a.z-c.z)))*m;l.th.updateMatrixWorld(true);
  }
}
// parándose de una barrida: el pie que quedaría bajo el suelo se posa doblando más la pierna, sin alzar la cadera (la botaba hacia arriba y volvía a caer). Va después de clavar los pies
function deslizaPisa(K){
  const y0=K.player.position.y;K.player.updateMatrixWorld(true);
  for(const l of [K.legL,K.legR]){
    const f=Math.max(y0+3*V-l.to.getWorldPosition(_deP).y,y0+4*V-l.an.getWorldPosition(_deW).y);if(f<=0.002)continue;
    _deW.y+=f;K.hips.worldToLocal(_deW);const p=l.th.position,dx=_deW.x-p.x,dy=_deW.y-p.y,dz=_deW.z-p.z,d=clamp(Math.hypot(dx,dy,dz),0.12,31*V*0.9985),k=d/Math.max(1e-4,Math.hypot(dx,dy,dz)),{X,Z,kn}=piernaIK(dx*k,dy*k,dz*k,d,l.th.rotation.x),g=l.th.rotation.x+l.kn.rotation.x+l.an.rotation.x;
    l.th.rotation.set(X,0,Z);l.kn.rotation.x=-kn;l.an.rotation.x=g-(X-kn);
  }
  K.player.updateMatrixWorld(true);K.hips.position.y+=Math.max(0,y0-cuerpoBajo(K)-0.01);K.des.y=Math.max(K.des.y||0,K.hips.position.y);
}
// el fierro cuelga de la cadera por su peso; si la punta llega al suelo, se echa solo lo justo para ir rozándolo
function deslizaCuelga(K){
  const q=K.colgadas?.cuerpo;if(!q)return;const u=accLugar(K,q.id);if(!u||u.o)return;
  const G=q.g,l=q.largo||(q.largo=-new THREE.Box3().setFromObject(ARMAS3D.malla(q.id)).min.z),y0=K.player.position.y+0.03;G.quaternion.copy(u.q);G.updateWorldMatrix(true,false);
  const a=G.getWorldPosition(_deP),d=_deD.set(0,0,-1).transformDirection(G.matrixWorld),h=clamp((a.y-y0)/l,-0.3,1);if(-d.y<=h)return;
  _deN.set(d.x,0,d.z);if(_deN.lengthSq()<0.01){const f=K.player.rotation.y;_deN.set(Math.sin(f),0,Math.cos(f));}_deN.normalize().multiplyScalar(Math.sqrt(1-h*h)).setY(-h);
  G.parent.getWorldQuaternion(_deI).invert();G.quaternion.premultiply(_deQ.setFromUnitVectors(d.applyQuaternion(_deI),_deN.applyQuaternion(_deI)));
}
const _deP=new THREE.Vector3(),_deW=new THREE.Vector3(),_deS=new THREE.Vector3(),_deQ=new THREE.Quaternion(),_deI=new THREE.Quaternion(),_deD=new THREE.Vector3(),_deN=new THREE.Vector3();
function deslizaMano(s,K){
  const D=K.des;if(!D||D.mano<0.01||!K.ag||!K.agI||K===CUERPO&&FPC.on)return;
  const I=K.armL,P=DES_.palma,f=K.player.rotation.y,c=Math.cos(f),n=Math.sin(f),o=K.player.position;
  _deP.set(o.x+P[0]*c+P[2]*n,o.y+P[1],o.z-P[0]*n+P[2]*c); // a la izquierda y atrás de la cadera, contra el suelo
  K.chest.updateWorldMatrix(true,false);K.chest.worldToLocal(_deP);K.chest.getWorldQuaternion(_deI).invert();
  _deD.set(-0.55*c+0.8*n,-0.12,0.55*n+0.8*c).applyQuaternion(_deI).normalize();_deN.set(0,1,0).applyQuaternion(_deI);
  _gesMano(_deQ,_deD,_gesOrto(_deN,_deD),true);
  _deW.copy(K.agI).applyQuaternion(_deQ).multiplyScalar(-1).add(_deP);_aq.gr=1;
  const S=_hombro(K,I,-1,_deW,{wS:D.mano},_deS),r=_brazoIK(K.torso,S,_deW,_deQ,AGARRE.POLO.L,D.fi);D.fi=r[0];D.falta=Math.max(0,_deW.distanceTo(S)-22*V*0.999);_brazoPone(I,D.mano);
  if(K.mano){K.mano.L.w*=1-D.mano;MANOS.pide(K,-1,"palma",D.mano);}
}

/* ---- voltereta ---- */
const _volK=s=>1-Math.max(0,s.flipT)/(s.flipDur||0.55);
// cuánto lleva girado (0 a 1): más rápido recogido que estirado, como gira un cuerpo de verdad
// rodar al caer de alto (fisica.js: 0,5 s), no desde una barrida: primero las piernas reciben el golpe y recién ahí el cuerpo se va de cabeza
const _cayo=s=>s.flipDur<=0.5&&s.flipAxis===0&&s.flipDir>0;
// cae fuerte apuntando: no rueda (daba la vuelta de cabeza con el arma hacia cualquier lado), recibe con las piernas y sigue apuntando. Devuelve lo que le queda a la voltereta que no se dibuja
function caeApuntando(s,K){
  if(!(s.flipT>0&&s.onGround&&_cayo(s))||K===CUERPO&&FPC.on){K.sinRueda=null;return 0;}
  if(K.sinRueda==null)K.recibe=K.sinRueda=s.aimT>0;return K.sinRueda?s.flipT:0; // se decide al tocar el suelo: si apunta a medio rodar, termina de rodar · recibe: la inercia lleva el cuerpo de la postura del aire a la de caer
}
const vueltaVa=s=>{const k=_volK(s);return lerp(k,suave(k),s.onGround?_cayo(s)?DES_.voltea.llega.gira:0.35:0.6);};
function voltereta(s,TJ){
  const k=_volK(s),V=DES_.voltea,p=s.onGround,o=p?Math.max(_cayo(s)?V.llega.ovillo:0.55,suave(k/(_cayo(s)?V.llega.junta:0.15)))*(1-suave((k-0.72)/0.28)*0.55):suave(k/0.3)*(1-suave((k-0.62)/0.34)),e=1-o,atras=s.flipDir<0?1:0,sale=k>0.5?1:0; // o: qué tan hecho un ovillo
  const m=(a,b)=>lerp(a,b,o),f=p&&!atras,O=f?V.piso.ovillo:V.ovillo,Z=f?V.piso.cae:V.cae; // en el piso las piernas van desparejas: sale pisando con una y empujando con la otra
  TJ.thLX=m(sale?Z[0]:V.parte[0],O[0]);TJ.thRX=m(sale?Z[1]:V.parte[1],O[1]);TJ.knL=m(sale?Z[2]:V.parte[2],O[2]);TJ.knR=m(sale?Z[3]:V.parte[3],O[3]);
  TJ.anL=TJ.anR=m(sale?0.12:-0.7,0.3);TJ.thLZ=-0.05-0.06*e;TJ.thRZ=0.05+0.06*e;
  TJ.shLX=TJ.shRX=m(sale?0.7:1.9,1.25);TJ.elL=TJ.elR=m(0.5,2.05);TJ.shLZ=-0.15-0.6*e;TJ.shRZ=0.15+0.6*e;
  const t=m(sale?(f?V.piso.tronco:-0.25):atras?0.3:-0.15,-1.1);TJ.spRX=0.45*t;TJ.chRX=0.55*t;TJ.hdRX=m(atras?0.3:0,-0.85);TJ.hair=0.6;
  if(p){const w=_ruedaW(s),h=V.hombro[2]*w;TJ.hdRZ+=h;TJ.hdRY+=0.6*h;TJ.chRY+=0.8*h;TJ.chRZ+=0.4*h;}
}

// al entrar a rodar la izquierda suelta el arma y busca el suelo; se queda ahí mientras el cuerpo le pasa por encima, y vuelve al arma
const _ruW=new THREE.Vector3(),_ruF=new THREE.Vector3(),_ruM=new THREE.Quaternion();
function ruedaMano(s,K){
  const k=s.flipT>0&&s.onGround&&s.flipAxis===0&&s.flipDir>0?_volK(s):1,R=DES_.voltea.piso,M=_cayo(s)?DES_.voltea.llega.mano:R.mano;if(k>=M[2]||K===CUERPO&&FPC.on||K.bulto){K.ruM=null;return;}
  const P=K.player.position,v=Math.hypot(s.vx,s.vz),a=K.player.rotation.y,fx=v>1?s.vx/v:-Math.sin(a),fz=v>1?s.vz/v:-Math.cos(a),e=K.alto||1,H=K.ruM||(K.ruM={x:0,z:0,ya:false});if(H.no)return; // no: se estaba parando y rodó (alzaAnda); ya viene del suelo y la mano saltaría
  if(!H.ya){H.x=P.x+(fx*R.va[0]+fz*R.va[1])*e;H.z=P.z+(fz*R.va[0]-fx*R.va[1])*e;H.ya=k>=M[0];}
  K.player.updateMatrixWorld(true);_ruW.set(H.x,P.y+TIR_.muneca+0.16*(1-suave(k/M[0])),H.z);const d=_ruW.distanceTo(K.armL.sh.getWorldPosition(_ruF))/e,w=suave(k/M[0]*1.5)*(1-suave((k-M[1])/(M[2]-M[1])))*(1-suave((d-0.75)/0.2));
  if(w<=0)return;_ruF.set(fx+fz*0.5,-0.05,fz-fx*0.5).normalize();tirAlcanza(K,-1,_ruW,tirPlana(_ruM,_ruF,-1),[0.8,0.2,0.3],w,null,1,null,0.97);MANOS.pide(K,-1,"palma",w);
}
