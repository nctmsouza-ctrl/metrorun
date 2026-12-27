/* Metrorunners · js/juego/personajes-sigilo.js — pose de los dos pasos lentos: caminar erguido (s.camina) y andar agachado (s.sigilo).
   Solo dibujo; la velocidad está en physics() y los números en CONFIG.sigilo. Se suma sobre poseCharacter (personajes-anim.js).
   Los dos usan el mismo paso con medidas distintas (K.sigK: 0 caminar, 1 agachado), así se pasa de uno a otro sin saltos.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SIG_=CONFIG.sigilo,CAM_=SIG_.camina;
// fase por segundo. K.sigK elige la medida de cada paso
const ritmoSigilo=(hv,K)=>{const k=K.sigK||0;return Math.PI*lerp(CAM_.cadencia,SIG_.cadencia,k)*lerp(0.45,1,clamp(hv/lerp(CAM_.vel,SIG_.vel,k),0,1.2));};
/* Una pierna. f: fase desde que pisa. Giro del pie p: positivo, punta arriba; negativo, talón arriba.
   Apoyo: cae de talón (S.punta), rueda hasta quedar plano, la planta queda quieta en el suelo y el talón se despega girando sobre la punta.
   Aire: la punta sale y llega a la velocidad del suelo (Hermite), para que el pie no golpee ni resbale al posarse. */
function pieSigilo(f,S){ // el tobillo respecto de la cadera: ad adelante, ya sobre el suelo · p: giro del pie
  const atras=S.del-S.largo,sube=-S.empuja*S.anda;let z,alza=0,p; // z: punta del pie delante de la cadera (m)
  if(f<S.dur){const q=f/S.dur;z=S.del-S.largo*q;p=S.punta*S.anda*(1-suave(q/S.talon))+sube*suave((q-S.despega)/(1-S.despega));}
  else{const u=6.28318531-S.dur,v=(f-S.dur)/u,v2=v*v,v3=v2*v,m=-S.largo*u/S.dur*0.6;
    z=(2*v3-3*v2+1)*atras+(v3-2*v2+v)*m+(3*v2-2*v3)*S.del+(v3-v2)*m;alza=S.levanta*S.anda*Math.sin(Math.PI*v)**2;p=lerp(sube,S.punta*S.anda,suave((v-S.cuelga)/(0.85-S.cuelga)));}
  if(p>0){alza+=V*(8*Math.sin(p)+3*Math.cos(p)-3);z+=V*(8*Math.cos(p)-3*Math.sin(p)-8);} // gira sobre el talón
  const cp=Math.cos(p),sp=Math.sin(p);return {ad:z-V*(sp+5*cp),ya:3*V+V*cp-5*V*sp+alza,p};
}
function piernaSigilo(f,S){
  const {ad,ya,p}=pieSigilo(f,S),dy=ya-S.y,{X,kn}=piernaIK(0,dy,-ad,Math.min(31*V*0.998,Math.hypot(ad,dy)),0);
  return {th:X,kn,an:p-(X-kn),to:clamp(-p,0,0.95)};
}
/* Caminando erguido, la cadera va sobre la pierna que carga como sobre un compás: la rodilla llega casi recta, cede al recibir el peso y se estira a mitad del paso.
   La altura sale de ahí; antes era fija y baja, y se caminaba siempre en cuclillas. Mientras los dos pies tocan, el mando pasa de una pierna a la otra. */
function rodillaCarga(q){return lerp(lerp(CAM_.rodilla[0],CAM_.rodilla[1],suave(q/0.22)),lerp(CAM_.rodilla[2],CAM_.rodilla[3],suave((q-0.6)/0.4)),suave((q-0.22)/0.35));}
function altoCamina(S){
  const alto=f=>{const {ad,ya}=pieSigilo(f,S),k=rodillaCarga(f/S.dur),d2=V*V*(16*16+15*15+2*16*15*Math.cos(k));return ya+Math.sqrt(Math.max(0.04,d2-ad*ad));};
  const nueva=S.fL%Math.PI,vieja=nueva+Math.PI,y=alto(nueva); // nueva: la que pisó último
  return vieja<S.dur?lerp(alto(vieja),y,suave(nueva/(S.dur-Math.PI))):y;
}
// K.sigW: cuánto mandan estos pasos, 0 a 1 · K.agaW: cuánto de eso es agachado · K.sigPaso: el paso de este cuadro (footIK y la altura de la cadera lo leen)
function poseSigilo(s,hv,dt,K,air){
  const S=K.sigPaso||(K.sigPaso={on:false}),TJ=K.TJ,corta=s.sliding||s.trepa!=null||s.flipT>0||s.dashT>0||(air&&!s.sigilo);
  const ok=!corta&&!(s.skidT>0)&&hv<3.4&&(s.sigilo||(s.camina||s.pasea)&&hv>0.5);
  if(ok&&!K.sigU)K.sigK=s.sigilo?1:0; // viene de otra postura: parte directo en la suya
  K.sigK=clamp((K.sigK||0)+(s.sigilo?dt:s.camina||s.pasea?-dt:0)/0.22,0,1);
  K.sigU=corta?0:clamp((K.sigU||0)+(ok?dt:-dt)/0.22,0,1);
  const w=K.sigW=suave(K.sigU),k=suave(K.sigK);K.agaW=w*k;
  S.on=w>0.5&&hv>0.3&&!air;
  if(!w)return;
  if(S.on)K.paso.on=false; // las piernas las lleva este paso y no el de carrera
  const mz=(a,b)=>lerp(a,b,k);
  S.dur=mz(1.05,1.12)*Math.PI;S.anda=clamp(hv/1.2,0,1);S.largo=Math.min(0.9,S.dur*hv/(s.omS||ritmoSigilo(hv,K)));S.del=S.largo*mz(CAM_.delante,0.68)+0.06*k;
  S.punta=mz(0.32,0.05);S.talon=mz(0.2,0.1);S.empuja=mz(0.95,0.7);S.despega=mz(0.52,0.6);S.levanta=mz(CAM_.levanta,SIG_.levanta);
  S.fL=vuelta(s.phase-PASO0);S.fR=vuelta(s.phase-PASO0+Math.PI);
  S.cuelga=mz(CAM_.cuelga,0);
  S.y=mz(k<1?altoCamina(S):0,lerp(SIG_.cadera,SIG_.caderaAnda,S.anda)-0.008*S.anda*Math.cos(2*S.fL-0.2)+0.004*Math.sin(K.animT*1.9));
  const at=S.at=K.rumbo?K.rumbo.atW:0,paso=f=>piernaSigilo(f,S),L=pasoIdaVuelta(paso,S.fL,S.dur,at),D=pasoIdaVuelta(paso,S.fR,S.dur,at),c=Math.cos(S.fL-0.15)*S.anda,l=Math.sin(S.fL)*S.anda; // c: pierna izquierda adelante · l: peso en la izquierda
  const G=SIG_.vive,T=mz(0.07,SIG_.tronco*(s.aimT>0?0.7:1)),cad=-0.3*T,br=CAM_.brazos*c;
  const P_={hipsRX:cad,spRX:-0.35*T,chRX:-0.35*T,hdRX:0.8*T,hdRY:TJ.hdRY*0.5,hipsRY:-mz(0.09,G.cadera)*c,chRY:mz(0.17,G.pecho+G.cadera)*c,hipsRZ:mz(0.03,G.ladea*0.5)*l,spRZ:mz(0,-G.ladea*0.4)*l,chRZ:mz(-0.015,-G.ladea*0.7)*l,hipsX:-mz(0.016,G.corre)*l,bob:0,
    thLX:L.th-cad,knL:L.kn,anL:L.an,toL:L.to,thRX:D.th-cad,knR:D.kn,anR:D.an,toR:D.to,thLZ:mz(0.02,-0.09),thRZ:mz(-0.02,0.09),
    shLX:mz(0.06-br,0.6-0.1*c),shRX:mz(0.06+br,0.6+0.1*c),elL:mz(0.32-0.14*c,1.2),elR:mz(0.32+0.14*c,1.2),shLZ:mz(-0.09,-0.18),shRZ:mz(0.09,0.18)}; // caminando, brazos sueltos; agachado, adelante y listos
  if(k>0&&hv<0.3)reposoAgachado(s,hv,K,P_,k*(1-S.anda));
  {const e=mz(G.pisa[0],G.pisa[1])*S.anda*Math.cos(2*S.fL-0.7),h=mz(0.4,0.7);P_.spRX-=0.4*e;P_.chRX-=0.6*e;P_.hdRX+=0.8*e;P_.shLX+=0.5*e*h;P_.shRX+=0.5*e*h;P_.hdRZ=-0.5*(P_.chRZ+P_.spRZ);} // cada pisada llega al tronco, y la cabeza la descuenta para no perder de vista el frente
  for(const n in P_)TJ[n]=lerp(TJ[n],P_[n],w);
}
