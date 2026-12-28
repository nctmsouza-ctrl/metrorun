/* Metrorunners · js/juego/personajes-caido.js — en el suelo y levantando a otro: tenderse, arrastrarse (s.arrastra), darse vuelta
   y la rodilla en tierra de quien reanima. Solo dibujo: quién cae y quién levanta lo dicen red-ciclo.js y ciclo-aire.js.
   K.tiende: lo tiende de espaldas (la intro); si no, cae boca abajo. K.ayuda: lo están levantando; K.giraW: cuánto se dio vuelta para quedar de espaldas.
   K.gesto: {P, w, para}: postura suelta que se suma a la que tenga, para las escenas; para: deja de empujar el pecho mientras tanto.
   K.rea: a quién está levantando {p: dónde está, face, K: su cuerpo, si se sabe}; lo pone quien llama a animarCuerpo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CAI_={espalda:0.2,boca:0.13,tender:0.45,pararse:0.8,gira:1.05,rodilla:0.7,paso:0.37,lado:0.5,pecho:1.1,corre:2.2}; // m, m: alto del cuerpo tendido · s, s, s, s · m por brazada · m entre el cuerpo y quien lo levanta · m de los pies al pecho del caído · m que se puede acomodar el dibujo
const _caiQ=new THREE.Quaternion(),_caiY=new THREE.Vector3(0,1,0),_caiV=new THREE.Vector3(),_caiH=new THREE.Vector3();
// tiende el cuerpo o acerca al que levanta. K.caeW: cuánto está en el suelo · K.reW: cuánto está arrodillado (0 a 1)
function caidoCuerpo(s,hv,dt,K){
  if(K.tiende)K.boca=true;else if(K.boca){K.boca=false;K.caeU=0;}
  if(K.tirado&&!s.inmovil&&!K.boca&&K.caeU>0.5&&!K.para)yaceSuelta(s,K); // se para: personajes-escala.js
  if(K.para)K.ragSal=null;K.tirado=!!s.inmovil;
  K.caeU=clamp((K.caeU||0)+(s.inmovil||K.tiende?dt/CAI_.tender:-dt/CAI_.pararse),0,1);K.caeW=suave(K.caeU);alzaAnda(s,hv,dt,K);
  const O=reaSube(s,hv,K);K.sube=O;if(O)K.reU=Math.min(K.reU,1-clamp((O.para.u-ACC_.reanima.sube.va[0])/(ACC_.reanima.sube.va[1]-ACC_.reanima.sube.va[0]),0,1));
  else K.reU=clamp((K.reU||0)+(K.rea&&!s.inmovil&&K.reG?.ok?dt:-dt)/CAI_.rodilla,0,1);K.reW=suave(K.reU);
  K.caeF=(K.caeF||0)+hv*dt*Math.PI/CAI_.paso;K.reT=K.reW>0?(K.reT||0)+(K.gesto&&K.gesto.para?0:dt):0;K.reP=clamp((K.reP??1)+(K.gesto&&K.gesto.para?-dt:dt)*3,0,1);
  const p=K.player;K.caeY=p.position.y;
  K.giraU=K.caeU>0?clamp((K.giraU||0)+(K.tocT>0?dt:K.ayuda&&s.inmovil?0:-dt)/CAI_.gira,0,1):0;K.giraW=suave(K.giraU);
  if(K.para)p.rotation.x=p.rotation.z=0;
  else if(K.boca){p.rotation.x=1.5*K.caeW;p.rotation.y+=Math.PI;p.position.y+=CAI_.espalda*K.caeW;} // la cabeza queda hacia el mismo lado que boca abajo
  else{p.rotation.x=-1.5*K.caeW;p.rotation.z=0;p.position.y+=lerp(CAI_.boca,CAI_.espalda,K.giraW)*K.caeW+0.1*Math.sin(Math.PI*K.giraW);
    if(K.giraW>0)p.quaternion.multiply(_caiQ.setFromAxisAngle(_caiY,Math.PI*K.giraW));} // rueda sobre su costado
  K.caeSube=p.position.y-K.caeY;(K.caeQ||(K.caeQ=new THREE.Quaternion())).copy(p.quaternion);
}
/* el cuerpo se queda donde cayó: quien lo levanta va hasta él, lo da vuelta ahí mismo y de ahí se para. Antes se deslizaba hasta el lugar del jugador mientras lo daban vuelta.
   K.yace: {x, z, face: dónde estaría parado alguien que cayera justo así · on: ya manda sobre el dibujo} · K.vira: rad que el dibujo mira distinto de s.face */
const YAC_LARGO=0.79; // m de los pies a la cadera, tendido
function yaceMide(K){
  if(!K.ayuda){K.yace=null;return;}
  const p=K.rag.p,x=(p[24]+p[27])/2,z=(p[26]+p[29])/2,dx=p[0]-x,dz=p[2]-z,d=Math.hypot(dx,dz)||1,l=YAC_LARGO*(K.alto||1);
  K.yace={x:x-dx/d*l,z:z-dz/d*l,face:Math.atan2(-dx,-dz),on:false};
}
// dónde está tendido de verdad, para quien lo levanta
function yaceEn(K,p,face){const Y=K&&K.yace;return Y?{p:{x:Y.x,y:p.y,z:Y.z},face:Y.face,K}:{p,face,K};}
function yaceAnda(s,hv,dt,K){
  const g=K.player,P=g.position,Y=K.yace,S=K.ragSal;
  if(K.tiende||s.trepa!=null||K.esc){K.yace=null;K.vira=0;return;}
  if(s.inmovil){
    if(!Y){K.vira=0;return;}
    if(!Y.on){Y.on=true;if(S){S.p.y-=CAI_.espalda;S.yace=true;S.p.x-=Y.x-P.x;S.p.z-=Y.z-P.z;}}
    if(!K.ayuda&&hv>0.2){const k=1-Math.exp(-4*dt);Y.x+=(P.x-Y.x)*k;Y.z+=(P.z-Y.z)*k;Y.face+=giroCorto(s.face-Y.face)*k;} // lo dejaron y se arrastra: vuelve de a poco a su lugar
    P.x=Y.x;P.z=Y.z;K.vira=giroCorto(Y.face-s.face);
  }else if(K.vira){ // ya de pie, se da vuelta con pasos hacia donde mira el jugador; si corre o apunta, altiro
    const A=K.para,ya=hv>0.5||s.aimT>0,v=ya?ALZ_.vira.corre:A&&A.u<ALZ_.vira.desde?0:ALZ_.vira.gira,d=Math.abs(K.vira);
    K.viraV=Math.min(v,(K.viraV||0)+ALZ_.vira.parte*dt*(ya?3:1),Math.sqrt(2*ALZ_.vira.parte*d)+0.2);const b=Math.min(d,K.viraV*dt);K.vira-=Math.sign(K.vira)*b;if(b>=d)K.vira=0;
  }else K.viraV=0;
  g.rotation.y=s.face+(K.vira||0)+(K.qb?.off||0);
}
// se va a parar: la foto se saca con el cuerpo donde y como quedó en el cuadro anterior. De espaldas se para mirando hacia sus pies
function yaceSuelta(s,K){
  const g=K.player,P=g.position,Y=K.yace,x=P.x,z=P.z;let S=K.ragSal?.u===1?K.ragSal:null;
  if(!S){if(Y&&Y.on){P.x=Y.x;P.z=Y.z;}if(K.caeQ)g.quaternion.copy(K.caeQ);S=cuerpoFoto(K,null,K.caeSube);S.p.x+=P.x-x;S.p.z+=P.z-z;P.x=x;P.z=z;}
  K.yace=null;K.vira=K.viraV=0;K.para={u:0,S,ayu:Y&&Y.on&&!(K===CUERPO&&FPC.on)&&_caiV.set(0,0,-1).applyQuaternion(S.h).y>0?{}:null};
  if(!(K===CUERPO&&FPC.on)&&_caiV.set(0,0,-1).applyQuaternion(S.h).y>0){const a=_caiV.set(0,1,0).applyQuaternion(S.h);K.vira=giroCorto(Math.atan2(a.x,a.z)-s.face);}
  g.rotation.set(0,s.face+K.vira,0);
}
// el que levantó no se va: mientras el otro se para, sube con él sujetándolo del brazo. Si aprieta para moverse, apunta o dispara, lo suelta. En primera persona no: demoraría el arma. Devuelve el cuerpo que ayuda a pararse
function reaSube(s,hv,K){
  const O=K.reaU?.K,A=O&&O.para;if(!A||K.rea||K===CUERPO&&FPC.on||s.inmovil||hv-(K.reG?.pv||0)>0.4||s.aimT>0||K.golpeK>0||O===K||!(K.reU>0||K.sube===O)||A.u>ACC_.reanima.sube.va[2])return null;
  if(O.player.position.distanceTo(K.player.position)>=3)return null;if(A.ayu)A.ayu.K=K;return O;
}
/* levantar a otro: camina hasta el costado de su pecho aunque haya apretado la tecla de más lejos, guarda el arma en el camino, y recién ahí se arrodilla; al terminar se para y vuelve a donde está de verdad.
   Solo se corre el dibujo. K.reG: {x, z: cuánto va corrido · v: rapidez · face: hacia dónde mira · ok: ya llegó}. Devuelve null si no hay nada que correr */
function reaVa(s,K,dt,pos){
  const R=CONFIG.acciones.reanima,G=K.reG||(K.reG={x:0,z:0,v:0,face:0,on:false,ok:false}),hv=Math.hypot(s.vx,s.vz),va=!!K.rea&&!s.inmovil&&hv<1.2;
  levLugar(s,K,G);if(!va&&!G.on)return null;
  if(!G.on){G.on=true;G.x=G.z=G.v=0;G.face=s.face;}
  let tx=0,tz=0,ry=s.face;
  if(va){
    const {p:q,face}=K.rea,cx=q.x-Math.sin(face)*CAI_.pecho,cz=q.z-Math.cos(face)*CAI_.pecho,dx=pos.x-cx,dz=pos.z-cz,lx=Math.cos(face),lz=-Math.sin(face),lat=dx*lx+dz*lz;
    if(!G.va||Math.abs(lat)>0.35)G.l=lat<0?-1:1;else if(lx*G.lx+lz*G.lz<0)G.l=-G.l;G.va=true;G.lx=lx;G.lz=lz; // elige un costado y no se arrepiente a medio camino
    const g=G.l,la=(lat+G.x*lx+G.z*lz)*g,sx=-Math.sin(face),sz=-Math.cos(face),lar=((dx+G.x)*sx+(dz+G.z)*sz)*(1-suave((la-0.15)/0.2)); // si llega por la cabeza o los pies, primero sale al costado: no le pasa por encima
    tx=lx*g*CAI_.lado+sx*lar-dx;tz=lz*g*CAI_.lado+sz*lar-dz;const m=Math.hypot(tx,tz);if(m>CAI_.corre){tx*=CAI_.corre/m;tz*=CAI_.corre/m;}
    ry=Math.atan2(lx*g,lz*g);
  }else G.va=false;
  if(!va&&K.sube){ // va al lado del que se está parando
    const c=K.sube.chest.getWorldPosition(_caiV).lerp(K.sube.head.getWorldPosition(_caiH),0.5),ax=pos.x+G.x-c.x,az=pos.z+G.z-c.z,l=Math.hypot(ax,az)||1,m=ACC_.reanima.sube.lado+ACC_.reanima.sube.aparta*suave((K.sube.para.u-0.6)/0.24);tx=c.x+ax/l*m-pos.x;tz=c.z+az/l*m-pos.z;ry=Math.atan2(ax,az);const e=levFrente(K.sube,pos.x+G.x,pos.z+G.z);if(e){tx=e.x-pos.x;tz=e.z-pos.z;}
  }else if(!va&&K.reW>0.35&&hv<1.2){tx=G.x;tz=G.z;ry=G.face;} // primero se para
  else if(K.para?.ayu&&hv<0.5){tx=G.x;tz=G.z;} // sigue donde plantó los pies hasta quedar parado
  const dx=tx-G.x,dz=tz-G.z,d=Math.hypot(dx,dz),v=Math.min(Math.max(d>R.lejos||G.v>R.anda+0.1?R.corre:R.anda,hv*0.7),Math.sqrt(2*R.frena*d));
  G.v+=clamp(v-G.v,-R.frena*2*dt,R.parte*dt);const p=d>0.004?Math.min(d,G.v*dt):d,vx=d>0.004?dx/d*p/dt:0,vz=d>0.004?dz/d*p/dt:0;if(d<=0.004)G.v=0;
  G.x+=d>0.004?dx/d*p:dx;G.z+=d>0.004?dz/d*p:dz;
  if(!va&&!K.sube&&!s.inmovil&&K.reaU?.K&&!K.reaU.K.tirado){ // al volver a su lugar no pasa a través de quien acaba de pararse: lo rodea
    const o=K.reaU.K.player.position,x=pos.x+G.x-o.x,z=pos.z+G.z-o.z,l=Math.hypot(x,z)||1,m=ACC_.reanima.sube.lado,rx=pos.x-o.x,rz=pos.z-o.z;
    if(l<m&&Math.hypot(rx,rz)>m){const e=Math.min(m-l,2.5*dt),g=x*rz-z*rx<0?-1:1;G.x+=(x/l)*e-g*z/l*dt*1.2;G.z+=(z/l)*e+g*x/l*dt*1.2;}}
  if(va!==G.iba){G.iba=va;G.mira=d>R.mira;} // de lejos va mirando por dónde camina; de cerca, ya vuelto hacia él
  if(K.sube)G.mira=false;else if(!va&&K.reW>0.35)G.mira=Math.hypot(G.x,G.z)>R.mira;
  G.face+=giroCorto((G.mira&&d>0.45?Math.atan2(-dx,-dz):ry)-G.face)*(1-Math.exp(-R.gira*dt));
  const giro=Math.abs(giroCorto(ry-G.face));if(va&&d<R.lejos)armaGuarda(K);
  G.ok=va&&d<(G.ok?0.4:0.3)&&giro<0.6&&!(K.cambio&&K.cambio.mete&&K.cambio.t<ACC_.cambio.guarda-0.08); // se agacha mientras termina de frenar
  if(!va&&!K.sube&&!K.para?.ayu&&!(K.reW>0)&&d<0.004&&giro<0.02){G.on=false;return null;}
  G.vx=s.vx+vx;G.vz=s.vz+vz;G.pv=Math.hypot(vx,vz);return G;
}
// la llama poseCharacter al final, cuando ya decidió la postura de siempre: la reemplaza en la medida de caeW y reW
function poseCaido(s,hv,dt,K){
  const TJ=K.TJ,c=K.caeW,r=K.reW;
  const G=K.gesto;if(!c&&!r&&!G&&!K.sube)return;
  if(c>0.3||r>0.3){K.paso.on=false;if(K.sigPaso)K.sigPaso.on=false;}
  if(!K.ayuda&&K.hunde)tirHunde(K,K.hunde<0.002?0:K.hunde*Math.exp(-14*dt)); // si lo sueltan a medio empujón, el pecho vuelve solo
  const pon=(P,w)=>{for(const n of JN)TJ[n]=lerp(TJ[n],P[n]||0,w);};
  if(K.para)alzaPose(s,hv,K);
  else if(c>0){
    const T=performance.now()/1000,g=K.boca?1:K.giraW||0,br=Math.sin(K.animT*1.7);
    if(g<1){ // boca abajo: el tronco se alza sobre los brazos, se tuerce con cada brazada y avanza a tirones; los brazos y las piernas los pone personajes-tirado.js
      const a=Math.sin(K.caeF+0.6),mov=clamp(hv/0.4,0,1),mira=suave((Math.sin(T*0.55+(K.herida||1))-0.35)/0.4)*(1-mov),t=(s.arrastra?lerp(0.24+0.12*mira,0.46+0.05*Math.cos(2*K.caeF),mov):0.08)+0.025*br*(1.4-mov); // quieto, jadea y cada tanto levanta la cabeza
      pon({spRX:t*0.45,chRX:t*0.55,spRZ:0.13*a*mov,chRZ:-0.05*a*mov,chRY:0.2*a*mov,hipsRY:-0.16*a*mov,hipsRZ:0.1*a*mov+0.03*(K.herida||0),
        hdRX:s.arrastra?lerp(-0.18+0.6*mira,0.42+0.08*Math.cos(2*K.caeF),mov):-0.1,hdRY:s.arrastra?lerp(0.45*Math.sin(T*0.31)*mira+0.25*(1-mira),-0.18*a,mov):0.9,hdRZ:lerp(0.14,-0.06*a,mov),
        shLX:1.5,shRX:1.5,elL:1,elR:1,shLZ:-0.12,shRZ:0.12,thLX:0.06,thRX:0.06,thLZ:-0.14,thRZ:0.14,knL:0.15,knR:0.15,anL:-0.8,anR:-0.8},c);}
    if(g>0){ // de espaldas, sin conocimiento; si lo están reanimando, cada compresión le mueve el pecho y la cabeza
      const e=K.ayuda?tirRitmo()*suave((K.tocT-ACC_.reanima.vuelta.empuja+0.1)/0.3):0,b=0.02*br;tirHunde(K,ACC_.reanima.hunde[1]*e*c*g); // el pecho cede bajo las manos
      pon({spRX:b-0.07*e,chRX:b-0.07*e,hdRX:0.03+0.2*e,hdRY:0.42-0.08*e,hdRZ:0.1,shLX:0.02,shRX:-0.05,shLZ:-0.42-0.06*e,shRZ:0.36+0.06*e,elL:0.12,elR:0.25,thLX:0.02,thRX:0.16,thLZ:-0.14,thRZ:0.16,knL:0.04,knR:0.3,anL:-0.35,anR:-0.3},c*g);}
  }
  if(c>0&&!s.inmovil&&!K.para){const k=Math.sin(Math.PI*c);TJ.thRX+=1.15*k;TJ.knR+=1.7*k;TJ.thLX+=0.35*k;TJ.knL+=1.2*k;TJ.spRX-=0.35*k;TJ.chRX-=0.2*k;} // se para recogiendo las piernas, no como una tabla
  if(r>0){
    // las dos rodillas en tierra, pegadas a su costado, con los hombros sobre las manos; el tronco cae sobre los brazos estirados en cada compresión y suelta sin despegar las manos
    const R=CONFIG.acciones.reanima,E=R.escucha,e=tirRitmo()*(K.reP??1)*tirYa(K),u=clamp(((K.reT||0)-R.vuelta.toma)/(R.vuelta.empuja-R.vuelta.toma),0,1),q=K.reaU?tirEscucha()*(K.reP??1)*tirYa(K):0,l=q?tirLado(K.player.rotation.y,K.reaU.face):1,T=(R.tronco[0]+R.tronco[1]*e+E.dobla*q+(1-tirYa(K))*lerp(lerp(R.vuelta.echa[0],R.vuelta.echa[1],suave(u/0.5)),R.vuelta.echa[2],suave((u-0.5)/0.4)))*(K.sube?1-0.8*suave((K.sube.para.u-0.08)/0.16):1), // cuando el otro se sienta, le deja lugar
     m=Math.sin(K.animT*0.9),sale=!K.rea,j=suave((r-(sale?0.68:0.45))/(sale?0.3:0.5)); // baja primero la izquierda y después junta la otra rodilla; al pararse primero planta el pie derecho
    const P={spRX:-T,chRX:-T*0.95,chRY:0.05*m-l*E.gira*q,chRZ:-l*E.ladea*q,hdRX:0.12+0.16*e+E.alza*q,hdRY:0.12*m-l*E.cara*q,hdRZ:l*0.2*q,hipsRX:-0.12*e,thLX:0,knL:1.45,anL:-0.5,toL:0.6,thRX:(sale?1.35:0.95)*(1-j),knR:1.45,anR:-0.5*j,toR:0.6*j,thRZ:0.16,thLZ:-0.12,
      shLX:1.18,shRX:1.18,elL:0.1,elR:0.1,shLZ:0.16,shRZ:-0.16};if(!sale)for(const n of ['thLX','knL','thRX','knR'])TJ[n]=lerp(TJ[n],P[n],0.75*suave(r/0.35)); // las rodillas ceden primero: baja con el freno y no se estira antes de arrodillarse
    pon(P,r);
  }
  if(K.sube&&K.sube.para.ayu)levTira(K,r);
  else if(K.sube){const v=K.sube.para.u,k=(1-r*(1-suave((v-0.3)/0.1)))*tirSube(K),t=1+suave((v-0.32)/0.12)-3.2*suave((v-0.56)/0.16)*(1-0.5*suave((v-0.74)/0.18));TJ.spRX-=0.16*k*t;TJ.chRX-=0.12*k*t;TJ.hdRX-=0.1*k;const p=(1-r)*k;TJ.knL+=0.25*p;TJ.knR+=0.25*p;TJ.thLX+=0.14*p;TJ.thRX+=0.14*p;} // echado hacia él para tomarlo, y hacia atrás mientras carga su peso
  if(G)for(const n in G.P)TJ[n]=lerp(TJ[n],G.P[n],G.w);
}
