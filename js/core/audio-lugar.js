/* Metrorunners · js/core/audio-lugar.js — de dónde viene cada sonido y qué se oye por encima de qué.
   - audDesde(o,f): todo lo que suene dentro de f sale del lugar de o ({x,y,z}; si es una criatura, la sigue). Se oye a la izquierda o a la derecha según hacia dónde se mira; lo que
     está atrás llega más opaco, lo que está lejos pierde los agudos y lo que tapa un muro suena apagado. El volumen por distancia lo pone quien llama, como siempre.
     Con sfx(): sfx("grunido",{v,en:e}). Un sonido en varios tiempos usa audLuego en vez de setTimeout, para no perder el lugar.
   - audEn(q,r,f) y sfxEn(k,q,r,v): lo mismo para lo que pasa en un punto del mapa: además baja con la distancia y a más de r metros no se oye. Todo lo que no hace uno mismo ni es del menú va con una de estas.
   - audBaja(k,s): el ambiente baja a k por s segundos y vuelve solo: un aviso de ataque o un disparo no compiten con la lluvia.
   - audAturde(k): un golpe fuerte deja todo sordo un momento.
   Números en CONFIG.oido. Script clásico: va después de audio.js, que le da AC y AUD_MASTER. */
"use strict";
let AUD_A=null;
const audSale=()=>AUD_A||AUD_MASTER||AC.destination;
const AUD_LADO={L:[],reinicia(){this.L.length=0;AUD_A=null;ecoReinicia();musicaReinicia();}};
// quien oye: el jugador, mirando hacia donde mira la cámara; en la cinemática, la cámara
function _oidoPon(b,ya){
  const O=CONFIG.oido,o=b.o,c=typeof introCine==="function"&&introCine()?camera.position:st,dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz),k=clamp((d-0.4)/2,0,1); // pegado al cuerpo no tiene lado
  const s=Math.sin(cam.yaw),q=Math.cos(cam.yaw),lado=d>0.01?(dx*q-dz*s)/d:0,atras=d>0.01?Math.max(0,(dx*s+dz*q)/d):0;
  if((b.muroT-=1)<=0){b.muroT=12;const y=(o.y||0)+(o.air||0)+(o.h?Math.min(1.4,o.h*0.7):0.3);b.muro=d>1.5&&d<70&&tapado(c.x,c.y+(c===st?1.5:0),c.z,o.x,y,o.z)?1:0;}
  // 1.35: repartir entre dos parlantes le quita 3 dB
  const t=AC.currentTime,f=clamp(O.agudos*Math.exp(-d/O.aire)*(1-O.atras*atras*k)*(b.muro?O.muro:1),O.piso,20000),g=1.35*(1-0.15*atras*k)*(b.muro?O.muroVol:1),p=lado*k*O.lado;
  const E=CONFIG.oido.eco.criatura,ec=lerp(E[0],E[1],clamp(d/25,0,1));b.eco.gain.setTargetAtTime(ec,t,0.1); // de lejos llega más eco que voz
  if(ya){b.lp.frequency.setValueAtTime(f,t);b.g.gain.setValueAtTime(g,t);b.pan.pan.setValueAtTime(p,t);}
  else{b.lp.frequency.setTargetAtTime(f,t,0.05);b.g.gain.setTargetAtTime(g,t,0.05);b.pan.pan.setTargetAtTime(p,t,0.04);}
}
// un punto suelto {x,y,z}: dos a menos de medio metro son el mismo lugar y comparten canal
const _oidoPunto=o=>Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).length===3;
function _oidoPara(o,dura=CONFIG.oido.sigue){
  const L=AUD_LADO.L,t=AC.currentTime,fijo=_oidoPunto(o);
  let b=L.find(q=>q.o===o)||fijo&&L.find(q=>t<q.fin&&_oidoPunto(q.o)&&Math.hypot(q.o.x-o.x,q.o.y-o.y,q.o.z-o.z)<0.5);
  if(b){b.o=o;if(t>=b.fin)_oidoPon(b,true);b.fin=Math.max(b.fin,t+dura);return b;}
  b=L.find(q=>t>=q.fin);
  if(!b&&L.length<CONFIG.oido.canales){
    b={g:AC.createGain(),lp:AC.createBiquadFilter(),pan:AC.createStereoPanner()};b.lp.type="lowpass";b.lp.Q.value=0.4;b.g.connect(b.lp);b.lp.connect(b.pan);b.pan.connect(AUD_MASTER);
    b.eco=AC.createGain();b.pan.connect(b.eco);b.eco.connect(ecoEntra());ecoPone();L.push(b);
  }
  if(!b)b=L.reduce((p,q)=>q.fin<p.fin?q:p); // todos sonando: cambia de lugar el que está por terminar
  b.o=o;b.fin=t+dura;b.muroT=0;_oidoPon(b,true);return b;
}
// dura: s que ocupa su lugar, para lo que suena más que CONFIG.oido.sigue
function audDesde(o,f,dura){
  if(!AC||!AUD_MASTER||!o||!AC.createStereoPanner)return f();
  const a=AUD_A;AUD_A=_oidoPara(o,dura).g;try{return f();}finally{AUD_A=a;}
}
// f(v): v, de 0 a 1, es lo que se oye desde aquí. Un piso de diferencia pesa como el doble de metros
function audEn(q,r,f){if(!AC||!q)return;const y=q.y??st.y,v=clamp(1.15-Math.hypot(st.x-q.x,st.z-q.z,(st.y-y)*2)/r,0,1);if(v>0.03)audDesde(q.y===undefined?{x:q.x,y,z:q.z}:q,()=>f(v));}
const sfxEn=(k,q,r=60,v=1)=>audEn(q,r,n=>sfx(k,{v:v*n}));
function audLuego(f,ms){const d=AUD_A;return setTimeout(()=>{const a=AUD_A;AUD_A=d;try{f();}finally{AUD_A=a;}},ms);}
// cada cuadro (updAudio): los que todavía suenan siguen a su criatura y al giro de la vista
function audLugares(){const t=AC.currentTime;for(const b of AUD_LADO.L)if(t<b.fin)_oidoPon(b);}

let AUD_BAJA_T=0,AUD_BAJA_K=1;
function audBaja(k,s){
  if(!AC||!AUD_FONDO)return;const t=AC.currentTime;if(t<AUD_BAJA_T&&k>AUD_BAJA_K)return; // ya está más abajo por otra cosa
  AUD_BAJA_T=t+s;AUD_BAJA_K=k;const g=AUD_FONDO.gain;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,0.025);g.setTargetAtTime(1,t+s,0.35);
}
let AUD_OIDO=null;
const audSordo=()=>{AUD_OIDO=AC.createBiquadFilter();AUD_OIDO.type="lowpass";AUD_OIDO.Q.value=0.3;AUD_OIDO.frequency.value=22000;AUD_OIDO.connect(AC.destination);return AUD_OIDO;};
function audAturde(k){
  if(!AC||!AUD_OIDO)return;const t=AC.currentTime,f=AUD_OIDO.frequency;f.cancelScheduledValues(t);f.setTargetAtTime(6000*Math.pow(0.1,k),t+0.03,0.02);f.setTargetAtTime(22000,t+0.15+0.35*k,0.28);
}
