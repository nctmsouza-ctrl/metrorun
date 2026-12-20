/* Metrorunners · js/juego/personajes-caido.js — en el suelo y levantando a otro: tenderse, arrastrarse con los antebrazos (s.arrastra)
   y la rodilla en tierra de quien reanima. Solo dibujo: quién cae y quién levanta lo dicen red-ciclo.js y ciclo-aire.js.
   K.tiende: lo tiende de espaldas (la intro); si no, cae boca abajo.
   K.gesto: {P, w, para}: postura suelta que se suma a la que tenga, para las escenas; para: deja de empujar el pecho mientras tanto.
   K.rea: a quién está levantando {p: dónde está, face}; lo pone quien llama a animarCuerpo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CAI_={espalda:0.2,tender:0.45,pararse:0.6,rodilla:0.3,paso:0.75,lado:0.6,corre:2.2}; // s, s, s · m por brazada · m entre el cuerpo y quien lo levanta · m que se puede acomodar el dibujo
// tiende el cuerpo o acerca al que levanta. K.caeW: cuánto está en el suelo · K.reW: cuánto está arrodillado (0 a 1)
function caidoCuerpo(s,hv,dt,K){
  if(K.tiende)K.boca=true;else if(K.boca){K.boca=false;K.caeU=0;}
  K.caeU=clamp((K.caeU||0)+(s.inmovil||K.tiende?dt/CAI_.tender:-dt/CAI_.pararse),0,1);K.caeW=suave(K.caeU);
  K.reU=clamp((K.reU||0)+(K.rea&&!s.inmovil&&hv<1.2?dt:-dt)/CAI_.rodilla,0,1);K.reW=suave(K.reU);
  K.caeF=(K.caeF||0)+hv*dt*Math.PI/CAI_.paso;K.reT=K.reW>0?(K.reT||0)+(K.gesto&&K.gesto.para?0:dt):0;K.reP=clamp((K.reP??1)+(K.gesto&&K.gesto.para?-dt:dt)*3,0,1);
  const p=K.player;
  if(K.boca){p.rotation.x=1.5*K.caeW;p.rotation.y+=Math.PI;p.position.y+=CAI_.espalda*K.caeW;} // la cabeza queda hacia el mismo lado que boca abajo
  else{p.rotation.x=-1.5*K.caeW;p.position.y+=0.16*K.caeW;}
  if(K.rea){ // al costado de su pecho y mirándolo, aunque haya apretado la tecla desde más lejos
    const {p:q,face}=K.rea,cx=q.x-Math.sin(face)*1.05,cz=q.z-Math.cos(face)*1.05,dx=p.position.x-cx,dz=p.position.z-cz;
    const lx=Math.cos(face),lz=-Math.sin(face),g=dx*lx+dz*lz<0?-1:1,mx=cx+lx*g*CAI_.lado-p.position.x,mz=cz+lz*g*CAI_.lado-p.position.z,m=Math.hypot(mx,mz),f=m>CAI_.corre?CAI_.corre/m:1;
    const R=K.reL||(K.reL={});R.x=mx*f;R.z=mz*f;R.ry=Math.atan2(p.position.x+R.x-cx,p.position.z+R.z-cz);
  }
  if(K.reW>0&&K.reL){
    p.position.x+=K.reL.x*K.reW;p.position.z+=K.reL.z*K.reW;
    let d=K.reL.ry-p.rotation.y;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;p.rotation.y+=d*K.reW;
  }
}
// la llama poseCharacter al final, cuando ya decidió la postura de siempre: la reemplaza en la medida de caeW y reW
function poseCaido(s,hv,dt,K){
  const TJ=K.TJ,c=K.caeW,r=K.reW;
  const G=K.gesto;if(!c&&!r&&!G)return;
  if(c>0.3||r>0.3){K.paso.on=false;if(K.sigPaso)K.sigPaso.on=false;}
  const pon=(P,w)=>{for(const n of JN)TJ[n]=lerp(TJ[n],P[n]||0,w);};
  if(c>0&&K.boca){ // de espaldas, inconsciente: brazos caídos a los lados y una pierna algo doblada
    const br=0.025*Math.sin(K.animT*1.6);
    pon({spRX:br,chRX:br,hdRX:0.05,hdRY:0.3,shLX:0.02,shRX:-0.05,shLZ:-0.42,shRZ:0.36,elL:0.12,elR:0.25,thLX:0.02,thRX:0.16,thLZ:-0.14,thRZ:0.16,knL:0.04,knR:0.3,anL:-0.35,anR:-0.3},c);
  }else if(c>0){
    // boca abajo sobre los antebrazos: un brazo se estira y toma el suelo mientras el otro tira del cuerpo; la pierna contraria empuja
    const a=Math.sin(K.caeF),b=-a,t=s.arrastra?0.5:0.12,mov=clamp(hv/0.5,0,1),br=0.02*Math.sin(K.animT*2.3);
    const brazo=q=>{const x=1.5+0.45*q*mov;return [x,3.0-t-x];}; // [hombro, codo]: el antebrazo siempre queda pegado al suelo
    const [sL,eL]=brazo(a),[sR,eR]=brazo(b);
    pon({spRX:t*0.5+br,chRX:t*0.5,hdRX:s.arrastra?0.35:-0.1,hdRY:s.arrastra?0:0.9,chRY:0.12*a*mov,hipsRY:-0.1*a*mov,hipsRZ:0.05*a*mov,
      shLX:sL,shRX:sR,elL:eL,elR:eR,shLZ:-0.12,shRZ:0.12,thLX:0.06,thRX:0.06,thLZ:-0.12-0.16*Math.max(0,b)*mov,thRZ:0.12+0.16*Math.max(0,a)*mov,
      knL:0.1+0.55*Math.max(0,b)*mov,knR:0.1+0.55*Math.max(0,a)*mov,anL:-0.9,anR:-0.9},c);
  }
  if(r>0){
    // rodilla izquierda en tierra, pie derecho plantado; los brazos estirados empujan con el peso del tronco
    const e=(0.5+0.5*Math.sin(K.reT*7.5))*(K.reP??1),T=0.42+0.06*e;
    pon({spRX:-T,chRX:-T,hdRX:0.25,thLX:0,knL:1.45,anL:-0.5,toL:0.6,thRX:1.5,knR:1.5,anR:0,thRZ:0.22,thLZ:-0.04,
      shLX:1.18-0.05*e,shRX:1.18-0.05*e,elL:0.22-0.16*e,elR:0.22-0.16*e,shLZ:0.16,shRZ:-0.16},r);
  }
  if(G)for(const n in G.P)TJ[n]=lerp(TJ[n],G.P[n],G.w);
}
