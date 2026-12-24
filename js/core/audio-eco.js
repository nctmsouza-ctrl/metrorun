/* Metrorunners · js/core/audio-eco.js — el eco del lugar. Cada medio segundo se tiran rayos desde la cabeza (ocho alrededor y uno al techo) y con eso se sabe si se está en una pieza,
   un pasillo, una sala grande, bajo tierra, en una calle entre edificios o en campo abierto. Los pasos, las criaturas y las armas mandan una parte de su sonido a ese eco.
   Los ecos mismos los hace audio-armas.js (ECOS). ecoSale(k): salida de un sonido propio que manda k de su volumen. Números en CONFIG.oido.eco. Script clásico: va después de audio-lugar.js. */
"use strict";
const ECO={lugar:"calle",t:0,en:null,sale:[],lados:new Float32Array(8),techo:99};
function ecoMide(x,y,z,rayo=rayoMuro){ // mide el lugar desde ese punto
  const E=CONFIG.oido.eco,L=ECO.lados;let lejos=0,suma=0;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;L[i]=Math.min(E.lejos,rayo(x,y,z,Math.sin(a),0,Math.cos(a),E.lejos));if(L[i]>=E.lejos)lejos++;suma+=L[i];}
  ECO.techo=Math.min(E.lejos,rayo(x,y,z,0,1,0,E.lejos));
  if(typeof escenas!=="undefined"&&escenas?.current==="metro-pm01")return suma/8<E.pieza?"interior":"tunel";
  if(ECO.techo>E.techo&&!inInt)return lejos>=5?"abierto":"calle";
  let corto=1e9,largo=0;for(let i=0;i<4;i++){const d=L[i]+L[i+4];corto=Math.min(corto,d);largo=Math.max(largo,d);} // ancho y largo del lugar
  return corto<E.angosto&&largo>corto*E.alargado?"pasillo":suma/8>E.sala?"sala":"interior";
}
// un sonido manda parte de lo suyo aquí: solo suena el eco del lugar, y al cambiar de lugar uno se funde con otro
function ecoEntra(){
  if(ECO.en)return ECO.en;const A=_armSalida();ECO.en=AC.createGain();ECO.de={};ECO.puesto="";
  for(const k in ECOS){const g=ECO.de[k]=AC.createGain();g.gain.value=0;ECO.en.connect(g);g.connect(A.eco[k]);}
  return ECO.en;
}
function ecoPone(){
  if(!ECO.en||ECO.puesto===ECO.lugar)return;const t=AC.currentTime,ya=!ECO.puesto;ECO.puesto=ECO.lugar;
  for(const k in ECO.de){const v=k===ECO.lugar?CONFIG.oido.eco.vol[k]:0,g=ECO.de[k].gain;ya?g.setValueAtTime(v,t):g.setTargetAtTime(v,t,0.18);}
}
function ecoSale(k){ // salida que suena directo y además manda k al eco. Se guardan pocas y se vuelven a usar
  if(!AC||!AUD_MASTER||AUD_A)return audSale();const q=Math.round(k*20)/20;let s=ECO.sale[q*20];
  if(!s){s=ECO.sale[q*20]=AC.createGain();const g=AC.createGain();g.gain.value=q;s.connect(AUD_MASTER);s.connect(g);g.connect(ecoEntra());ecoPone();}
  return s;
}
function updEco(dt){ // la llama updAudio
  if((ECO.t-=dt)>0)return;ECO.t=CONFIG.oido.eco.cada;if(!started)return;
  const l=ecoMide(st.x,st.y+1.5,st.z);if(l===ECO.prox||!ECO.prox)ECO.lugar=l;ECO.prox=l;ecoPone(); // dos medidas iguales: al cruzar una puerta no salta de ida y vuelta
}
function ecoReinicia(){ECO.en=null;ECO.sale=[];ECO.puesto="";ECO.prox="";ECO.t=0;}
