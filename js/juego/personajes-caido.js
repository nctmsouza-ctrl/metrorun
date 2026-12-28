/* Metrorunners · js/juego/personajes-caido.js — en el suelo y levantando a otro: tenderse, arrastrarse (s.arrastra), darse vuelta
   y la rodilla en tierra de quien reanima. Solo dibujo: quién cae y quién levanta lo dicen red-ciclo.js y ciclo-aire.js.
   K.tiende: lo tiende de espaldas (la intro); si no, cae boca abajo. K.ayuda: lo están levantando; K.giraW: cuánto se dio vuelta para quedar de espaldas.
   K.gesto: {P, w, para}: postura suelta que se suma a la que tenga, para las escenas; para: deja de empujar el pecho mientras tanto.
   K.rea: a quién está levantando {p: dónde está, face}; lo pone quien llama a animarCuerpo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CAI_={espalda:0.2,boca:0.13,tender:0.45,pararse:0.8,gira:1.05,rodilla:0.42,paso:0.37,lado:0.6,corre:2.2}; // m, m: alto del cuerpo tendido · s, s, s, s · m por brazada · m entre el cuerpo y quien lo levanta · m que se puede acomodar el dibujo
const _caiQ=new THREE.Quaternion(),_caiY=new THREE.Vector3(0,1,0);
// tiende el cuerpo o acerca al que levanta. K.caeW: cuánto está en el suelo · K.reW: cuánto está arrodillado (0 a 1)
function caidoCuerpo(s,hv,dt,K){
  if(K.tiende)K.boca=true;else if(K.boca){K.boca=false;K.caeU=0;}
  if(K.tirado&&!s.inmovil&&!K.boca&&K.caeU>0.5&&!K.para)K.para={u:0,S:K.ragSal?.u===1?K.ragSal:cuerpoFoto(K,null,K.caeSube)}; // se para: personajes-escala.js
  if(K.para)K.ragSal=null;K.tirado=!!s.inmovil;
  K.caeU=clamp((K.caeU||0)+(s.inmovil||K.tiende?dt/CAI_.tender:-dt/CAI_.pararse),0,1);K.caeW=suave(K.caeU);alzaAnda(s,hv,dt,K);
  K.reU=clamp((K.reU||0)+(K.rea&&!s.inmovil&&K.reG?.ok?dt:-dt)/CAI_.rodilla,0,1);K.reW=suave(K.reU);
  K.caeF=(K.caeF||0)+hv*dt*Math.PI/CAI_.paso;K.reT=K.reW>0?(K.reT||0)+(K.gesto&&K.gesto.para?0:dt):0;K.reP=clamp((K.reP??1)+(K.gesto&&K.gesto.para?-dt:dt)*3,0,1);
  const p=K.player;K.caeY=p.position.y;
  K.giraU=K.caeU>0?clamp((K.giraU||0)+(K.ayT>ACC_.reanima.vuelta.espera?dt:K.ayuda&&s.inmovil?0:-dt)/CAI_.gira,0,1):0;K.giraW=suave(K.giraU);
  if(K.para)p.rotation.x=p.rotation.z=0;
  else if(K.boca){p.rotation.x=1.5*K.caeW;p.rotation.y+=Math.PI;p.position.y+=CAI_.espalda*K.caeW;} // la cabeza queda hacia el mismo lado que boca abajo
  else{p.rotation.x=-1.5*K.caeW;p.rotation.z=0;p.position.y+=lerp(CAI_.boca,CAI_.espalda,K.giraW)*K.caeW+0.1*Math.sin(Math.PI*K.giraW);
    if(K.giraW>0)p.quaternion.multiply(_caiQ.setFromAxisAngle(_caiY,Math.PI*K.giraW));} // rueda sobre su costado
  K.caeSube=p.position.y-K.caeY;
}
/* levantar a otro: camina hasta el costado de su pecho aunque haya apretado la tecla de más lejos, guarda el arma en el camino, y recién ahí se arrodilla; al terminar se para y vuelve a donde está de verdad.
   Solo se corre el dibujo. K.reG: {x, z: cuánto va corrido · v: rapidez · face: hacia dónde mira · ok: ya llegó}. Devuelve null si no hay nada que correr */
function reaVa(s,K,dt,pos){
  const R=CONFIG.acciones.reanima,G=K.reG||(K.reG={x:0,z:0,v:0,face:0,on:false,ok:false}),hv=Math.hypot(s.vx,s.vz),va=!!K.rea&&!s.inmovil&&hv<1.2;
  if(!va&&!G.on)return null;
  if(!G.on){G.on=true;G.x=G.z=G.v=0;G.face=s.face;}
  let tx=0,tz=0,ry=s.face;
  if(va){
    const {p:q,face}=K.rea,cx=q.x-Math.sin(face)*1.05,cz=q.z-Math.cos(face)*1.05,dx=pos.x-cx,dz=pos.z-cz,lx=Math.cos(face),lz=-Math.sin(face),g=dx*lx+dz*lz<0?-1:1;
    tx=lx*g*CAI_.lado-dx;tz=lz*g*CAI_.lado-dz;const m=Math.hypot(tx,tz);if(m>CAI_.corre){tx*=CAI_.corre/m;tz*=CAI_.corre/m;}
    ry=Math.atan2(dx+tx,dz+tz);
  }else if(K.reW>0.35&&hv<1.2){tx=G.x;tz=G.z;ry=G.face;} // primero se para
  const dx=tx-G.x,dz=tz-G.z,d=Math.hypot(dx,dz),v=Math.min(Math.max(d>R.lejos||G.v>R.anda+0.1?R.corre:R.anda,hv*0.7),Math.sqrt(2*R.frena*d));
  G.v+=clamp(v-G.v,-R.frena*2*dt,R.parte*dt);const p=d>0.004?Math.min(d,G.v*dt):d,vx=d>0.004?dx/d*p/dt:0,vz=d>0.004?dz/d*p/dt:0;if(d<=0.004)G.v=0;
  G.x+=d>0.004?dx/d*p:dx;G.z+=d>0.004?dz/d*p:dz;
  if(va!==G.iba){G.iba=va;G.mira=d>R.mira;} // de lejos va mirando por dónde camina; de cerca, ya vuelto hacia él
  if(!va&&K.reW>0.35)G.mira=Math.hypot(G.x,G.z)>R.mira;
  G.face+=giroCorto((G.mira&&d>0.45?Math.atan2(-dx,-dz):ry)-G.face)*(1-Math.exp(-R.gira*dt));
  const giro=Math.abs(giroCorto(ry-G.face));if(va&&d<R.lejos)armaGuarda(K);
  G.ok=va&&d<(G.ok?0.4:0.3)&&giro<0.6&&!(K.cambio&&K.cambio.mete&&K.cambio.t<ACC_.cambio.guarda-0.08); // se agacha mientras termina de frenar
  if(!va&&!(K.reW>0)&&d<0.004&&giro<0.02){G.on=false;return null;}
  G.vx=s.vx+vx;G.vz=s.vz+vz;return G;
}
// la llama poseCharacter al final, cuando ya decidió la postura de siempre: la reemplaza en la medida de caeW y reW
function poseCaido(s,hv,dt,K){
  const TJ=K.TJ,c=K.caeW,r=K.reW;
  const G=K.gesto;if(!c&&!r&&!G)return;
  if(c>0.3||r>0.3){K.paso.on=false;if(K.sigPaso)K.sigPaso.on=false;}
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
      const e=K.ayuda?tirRitmo()*suave((K.ayT-ACC_.reanima.vuelta.empuja-0.5)/0.3):0,b=0.02*br;
      pon({spRX:b-0.07*e,chRX:b-0.07*e,hdRX:0.03+0.2*e,hdRY:0.42-0.08*e,hdRZ:0.1,shLX:0.02,shRX:-0.05,shLZ:-0.42-0.06*e,shRZ:0.36+0.06*e,elL:0.12,elR:0.25,thLX:0.02,thRX:0.16,thLZ:-0.14,thRZ:0.16,knL:0.04,knR:0.3,anL:-0.35,anR:-0.3},c*g);}
  }
  if(c>0&&!s.inmovil&&!K.para){const k=Math.sin(Math.PI*c);TJ.thRX+=1.15*k;TJ.knR+=1.7*k;TJ.thLX+=0.35*k;TJ.knL+=1.2*k;TJ.spRX-=0.35*k;TJ.chRX-=0.2*k;} // se para recogiendo las piernas, no como una tabla
  if(r>0){
    // rodilla izquierda en tierra, pie derecho plantado; el tronco cae sobre los brazos estirados en cada compresión y suelta sin despegar las manos
    const R=CONFIG.acciones.reanima,E=R.escucha,e=tirRitmo()*(K.reP??1)*tirYa(K),q=K.reaU?tirEscucha()*(K.reP??1)*tirYa(K):0,l=q?tirLado(K.player.rotation.y,K.reaU.face):1,T=R.tronco[0]+R.tronco[1]*e+E.dobla*q,m=Math.sin(K.animT*0.9);
    pon({spRX:-T,chRX:-T*0.95,chRY:0.05*m-l*E.gira*q,chRZ:-l*E.ladea*q,hdRX:0.12+0.16*e+E.alza*q,hdRY:0.12*m-l*E.cara*q,hdRZ:l*0.2*q,hipsRX:-0.12*e,thLX:0,knL:1.45,anL:-0.5,toL:0.6,thRX:1.5,knR:1.5,anR:0,thRZ:0.22,thLZ:-0.04,
      shLX:1.18,shRX:1.18,elL:0.1,elR:0.1,shLZ:0.16,shRZ:-0.16},r);
  }
  if(G)for(const n in G.P)TJ[n]=lerp(TJ[n],G.P[n],G.w);
}
