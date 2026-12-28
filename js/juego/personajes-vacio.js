/* Metrorunners · js/juego/personajes-vacio.js — caer desde un borde o de más alto que un salto: el cuerpo se sobresalta, patalea buscando el piso, bracea con la izquierda y estira las piernas justo antes de tocar.
   K.vac · t: s cayendo · w: cuánto manda · f: fase del pataleo · llega: 0 a 1, qué tan encima está el suelo · lado: hacia dónde se desequilibra.
   Solo dibujo. Los números, en CONFIG.vacio. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const VAC_=CONFIG.vacio;
const vacioCae=(s,K)=>!s.onGround&&!s.inmovil&&s.trepa==null&&!s.sliding&&!(s.flipT>0)&&!(s.dashT>0)&&!s.wallTouch&&!K.mur?.sale&&!K.bulto&&!(K===CUERPO&&FPC.on);
function vacioAnda(s,hv,dt,K){
  const V=K.vac||(K.vac={t:0,w:0,f:0,llega:0,lado:1,on:false});
  if(!vacioCae(s,K)){V.on=false;V.t=0;V.llega=0;V.w*=Math.exp(-VAC_.suelta*dt);if(V.w<0.01)V.w=0;return;}
  const alto=s.y-groundYAt(s.x,s.z,s.y);
  if(!V.on){ // no todo lo que lo despega del suelo es caer: un escalón o el salto de siempre siguen como estaban
    if(!(s.vy<0&&alto>VAC_.alto&&(!K.acc?.salto||s.vy<-VAC_.salto)))return;
    V.on=true;V.t=0;V.lado=s.lead>0?1:-1;V.f=s.lead>0?0:Math.PI;
  }
  V.t+=dt;V.f+=VAC_.ritmo*(0.75+0.5*Math.exp(-V.t/0.4))*dt;V.w+=(1-V.w)*(1-Math.exp(-VAC_.entra*dt));
  V.llega=Math.max(V.llega,1-suave((alto/Math.max(1,-s.vy)-0.03)/VAC_.estira));
}
function vacioPose(s,hv,K,TJ){
  const V=K.vac;if(!V||!V.on||V.w<=0)return;
  const C=VAC_,w=V.w,p=V.llega,c=suave(clamp((hv-1)/4,0,1)),P=(lerp(C.patea[0],C.patea[1],c)*Math.exp(-V.t/C.cansa)+C.patea[2])*(1-p),susto=Math.exp(-V.t/C.susto),m=(n,v)=>{TJ[n]=lerp(TJ[n]||0,v,w);};
  for(const [l,g,k,i] of [["L",-1,0,0],["R",1,Math.PI,1]]){const f=V.f+k;
    m("th"+l+"X",lerp(C.muslo+P*Math.sin(f),C.piso.muslo[i],p));m("kn"+l,lerp(C.rodilla+P*0.8*Math.cos(f),C.piso.rodilla[i],p));m("an"+l,lerp(-0.35-0.2*Math.sin(f),C.piso.pie,p));m("th"+l+"Z",g*lerp(0.12,0.09,p));}
  const tp=lerp(C.piso.tronco[0],C.piso.tronco[1],c),b=Math.sin(V.f*0.5),l=V.lado*(1-p);
  m("spRX",lerp(C.tronco[0]*susto+C.tronco[1]*(1-susto),tp,p));m("chRX",lerp(C.tronco[0]*susto+C.tronco[1]*(1-susto),tp,p));m("hdRX",lerp(C.mira*(1-susto),C.mira*0.7,p));
  {const z=C.ladea*l*(0.5+0.5*b);m("hipsRZ",z*0.8);m("spRZ",z*0.7);m("chRZ",z*0.6);}m("chRY",0.3*Math.sin(V.f)*P);m("hipsRY",-0.18*Math.sin(V.f)*P);
}
// después de que el arma pidió sus brazos: la izquierda la suelta y busca equilibrio dando vueltas; sin arma larga, los dos brazos
function vacioBrazos(s,K,TJ){
  const V=K.vac;if(!V||!V.on||V.w<=0||K.apuntaT)return;
  const B=VAC_.brazo,w=V.w,p=V.llega,I=K.arma&&ARMAS3D.INFO[K.arma],dos=I&&I.tipo==="dos",f=V.f*0.8,m=(n,v)=>{TJ[n]=lerp(TJ[n]||0,v,w);};
  for(const l of dos?["L"]:["L","R"]){const g=l==="L"?-1:1,a=f+(l==="L"?0:2.2);m("sh"+l+"X",lerp(B.sube+B.vuelta*Math.sin(a),0.55,p));m("sh"+l+"Z",g*lerp(B.abre+B.vuelta*0.6*Math.cos(a),0.6,p));m("el"+l,lerp(B.codo+0.25*Math.cos(a+1),0.75,p));}
}
const vacioSuelta=K=>K.vac&&!(K.recargando>0)?K.vac.w*(1-(K.apuntaW||0))*(1-(K.recW||0)):0; // cuánto suelta el arma larga la izquierda (poseArma)
