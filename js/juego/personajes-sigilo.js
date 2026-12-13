/* Metrorunners · js/juego/personajes-sigilo.js — pose de andar agachado (s.sigilo): cadera baja, tronco adelante y pasos lentos.
   Solo dibujo; la velocidad está en physics() y los números en CONFIG.sigilo. Se suma sobre poseCharacter (personajes-anim.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SIG_=CONFIG.sigilo;
const ritmoSigilo=hv=>Math.PI*SIG_.cadencia*lerp(0.45,1,clamp(hv/SIG_.vel,0,1.2));
// Una pierna. f: fase desde que pisa. En el apoyo la punta queda quieta en el suelo; en el aire avanza baja y se posa con suavidad
function piernaSigilo(f,S){
  let z,alza=0,p; // z: punta del pie delante de la cadera (m) · p: giro del pie (negativo: talón arriba)
  const atras=S.del-S.largo;
  if(f<S.dur){const q=f/S.dur;z=S.del-S.largo*q;p=-0.6*suave((q-0.55)/0.45)*S.anda;}
  else{const v=(f-S.dur)/(6.28318531-S.dur);z=lerp(atras,S.del,suave(v));alza=SIG_.levanta*S.anda*Math.sin(Math.PI*v);p=-0.6*(1-suave(v/0.6))*S.anda;}
  const cp=Math.cos(p),sp=Math.sin(p),ad=z-V*(sp+5*cp),dy=3*V+V*cp-5*V*sp+alza-S.y;
  const {X,kn}=piernaIK(0,dy,-ad,Math.min(31*V*0.998,Math.hypot(ad,dy)),0);
  return {th:X,kn,an:p-(X-kn),to:clamp(-p,0,0.95)};
}
// K.sigW: cuánto manda el sigilo, 0 a 1 · K.sigPaso: el paso de este cuadro (footIK y la altura de la cadera lo leen)
function poseSigilo(s,hv,dt,K,air){
  const S=K.sigPaso||(K.sigPaso={on:false,dur:1.08*Math.PI}),TJ=K.TJ;
  const ok=s.sigilo&&!air&&hv<3.4&&!s.sliding&&s.trepa==null&&!(s.flipT>0)&&!(s.skidT>0)&&!(s.dashT>0);
  K.sigU=clamp((K.sigU||0)+(ok?dt:-dt)/0.22,0,1);
  const w=K.sigW=air||s.sliding||s.trepa!=null||s.flipT>0?(K.sigU=0):suave(K.sigU);
  S.on=w>0.5&&hv>0.3;
  if(!w)return;
  if(S.on)K.paso.on=false; // las piernas las lleva este paso y no el de carrera
  S.anda=clamp(hv/1.2,0,1);S.largo=Math.min(0.95,S.dur*hv/(s.omS||ritmoSigilo(hv)));S.del=S.largo*0.48;
  S.fL=vuelta(s.phase-PASO0);S.fR=vuelta(s.phase-PASO0+Math.PI);
  S.y=SIG_.cadera+0.012*S.anda*Math.cos(2*S.fL-1.2)+0.004*Math.sin(K.animT*1.9);
  const L=piernaSigilo(S.fL,S),D=piernaSigilo(S.fR,S),va=Math.sin(s.phase)*S.anda,T=SIG_.tronco*(s.aimT>0?0.6:1),cad=-0.25*T;
  const P_={hipsRX:cad,spRX:-0.4*T,chRX:-0.35*T,hdRX:0.75*T,hdRY:TJ.hdRY*0.5,hipsRY:0.07*va,chRY:-0.12*va,hipsRZ:0.02*va,bob:0,
    thLX:L.th-cad,knL:L.kn,anL:L.an,toL:L.to,thRX:D.th-cad,knR:D.kn,anR:D.an,toR:D.to,thLZ:-0.05,thRZ:0.05,
    shLX:0.5-0.18*va,shRX:0.5+0.18*va,elL:1.25,elR:1.25,shLZ:-0.16,shRZ:0.16}; // brazos adelante, listos
  for(const k in P_)TJ[k]=lerp(TJ[k],P_[k],w);
}
