/* Metrorunners · js/core/audio-armas.js — cómo suena cada arma: disparo por capas, eco según el lugar, silenciador, recarga paso a paso y dónde pegó la bala.
   Todo por código, sin archivos de sonido. Cada tiro suma: estampido del cartucho (SFX_CAL), el sonido propio del arma (SFX_ARMA.tiro) y el eco del lugar
   (calle, interior o túnel). Cada capa cambia un poco de tono, largo y volumen, para que no suene repetido.
   capa de ruido: ["r", retardo, duración, frecuencia, filtro, Q, volumen, frecuencia final]
   capa de tono:  ["t", retardo, frecuencia inicial, final, duración, onda, volumen]
   recarga: una lista de capas por cada paso de CONFIG.armas[id].pasos (saca · mete · cierra); armas.js los hace sonar cuando la recarga llega a ese paso.
   Script clásico: va después de audio.js, que le da AC, AUD_MASTER y AUD_NOISE. */
"use strict";
// pasos de una recarga, más graves o agudos según el arma (f: frecuencia del golpe metálico)
const SFX_MEC={
  saca:f=>[["r",0,0.04,f,"bandpass",4,0.11,f*0.65],["t",0,f*0.2,f*0.12,0.04,"square",0.018],["r",0.05,0.11,f*0.45,"bandpass",2,0.06,f*0.3]],
  mete:f=>[["r",0,0.05,f*0.7,"bandpass",2.5,0.06,f*1.1],["r",0.05,0.05,f,"bandpass",3,0.17,f*0.5],["t",0.05,f*0.13,f*0.05,0.06,"triangle",0.08]],
  cierra:f=>[["r",0,0.05,f*0.8,"bandpass",4,0.1,f*0.6],["r",0.1,0.045,f*1.2,"bandpass",4,0.17,f*0.7],["t",0.1,f*0.2,f*0.1,0.05,"triangle",0.05]],
  cartucho:f=>[["r",0,0.05,f,"bandpass",4,0.1,f*0.6],["t",0.05,f*0.22,f*0.14,0.04,"square",0.018]]
};
/* estampido de cada cartucho: crac (volumen del golpe seco) · bajo [Hz, Hz final, s, volumen] · eco: cuánto resuena el lugar */
const SFX_CAL={
  b22:{crac:0.08,bajo:[210,90,0.05,0.05],eco:0.25},b9:{crac:0.2,bajo:[130,48,0.09,0.2],eco:0.65},b38:{crac:0.24,bajo:[115,42,0.12,0.26],eco:0.8},
  b556:{crac:0.34,bajo:[120,40,0.1,0.26],eco:1},b308:{crac:0.42,bajo:[92,28,0.2,0.4],eco:1.25},c12:{crac:0.28,bajo:[82,26,0.22,0.46],eco:1.15},beng12:{crac:0.06,bajo:[130,60,0.1,0.14],eco:0.5}
};
const SFX_ARMA={
  tubo:{saca:[["t",0,900,620,0.12,"triangle",0.03]],tiro:[["r",0.03,0.17,700,"bandpass",1.2,0.09,1900]],
    pega:[["t",0,780,690,0.3,"triangle",0.07],["t",0,1340,1270,0.2,"sine",0.04],["t",0,120,45,0.1,"sine",0.16],["r",0,0.06,1400,"bandpass",1,0.12,400]]},
  pistol:{tiro:[["r",0,0.035,3200,"highpass",0.7,0.2,1400],["r",0,0.13,1500,"lowpass",0.8,0.3,220],["t",0,210,58,0.09,"triangle",0.2],["r",0.07,0.2,620,"lowpass",0.6,0.07,160]],
    recarga:[SFX_MEC.saca(2300),SFX_MEC.mete(1800),SFX_MEC.cierra(2700)]},
  subfusil:{tiro:[["r",0,0.025,3600,"highpass",0.7,0.13,1800],["r",0,0.075,1800,"lowpass",0.9,0.21,320],["t",0,250,80,0.055,"triangle",0.13]],
    recarga:[SFX_MEC.saca(1900),SFX_MEC.mete(1500),SFX_MEC.cierra(2300)]},
  arco:{tensa:[["t",0,95,190,0.5,"triangle",0.02],["r",0,0.5,480,"bandpass",7,0.05,900]],tiro:[["t",0,210,92,0.16,"triangle",0.14],["r",0,0.05,1100,"bandpass",2,0.11,500],["r",0.03,0.22,2600,"bandpass",2.5,0.05,1100]],
    recarga:[[["r",0,0.09,2300,"bandpass",3,0.04,1500]],[["r",0,0.03,1900,"bandpass",5,0.06,1400]]]},
  bombeo:{tiro:[["r",0,0.05,2600,"highpass",0.6,0.22,900],["r",0,0.3,1100,"lowpass",0.7,0.42,120],["t",0,130,34,0.22,"sine",0.34],["r",0.14,0.4,420,"lowpass",0.6,0.1,100],
      ["r",0.38,0.07,1700,"bandpass",3,0.14,900],["r",0.54,0.07,2300,"bandpass",3,0.15,1300]],
    recarga:[,SFX_MEC.cartucho(1500)],cierra:[["r",0.02,0.07,1700,"bandpass",3,0.14,900],["r",0.17,0.07,2300,"bandpass",3,0.15,1300]]},
  clavadora:{tiro:[["r",0,0.03,2900,"bandpass",1.4,0.17,1500],["t",0,330,120,0.045,"square",0.05],["r",0.03,0.11,5200,"highpass",0.8,0.06,3600]],
    recarga:[[["r",0,0.28,5400,"highpass",0.8,0.05,3000],...SFX_MEC.saca(1500)],SFX_MEC.mete(1200),SFX_MEC.cierra(2000)]},
  fusil:{tiro:[["r",0,0.035,4200,"highpass",0.6,0.22,1800],["r",0,0.14,1700,"lowpass",0.8,0.34,200],["t",0,180,46,0.1,"triangle",0.24],["r",0.08,0.26,560,"lowpass",0.6,0.08,140]],
    recarga:[SFX_MEC.saca(1800),SFX_MEC.mete(1350),SFX_MEC.cierra(2100)]},
  dardosCorta:{tiro:[["r",0,0.07,3800,"bandpass",1,0.11,1500],["t",0,480,170,0.05,"sine",0.05]],recarga:[SFX_MEC.saca(2100),SFX_MEC.cartucho(1700),[["r",0,0.05,1500,"bandpass",4,0.09,900]]]},
  cerrojo:{tiro:[["r",0,0.05,3800,"highpass",0.6,0.26,1300],["r",0,0.34,1300,"lowpass",0.7,0.46,110],["t",0,150,30,0.24,"sine",0.38],["r",0.2,0.75,380,"lowpass",0.6,0.12,80],
      ["r",0.52,0.05,2500,"bandpass",5,0.12,1900],["r",0.66,0.06,1500,"bandpass",4,0.11,900],["r",0.84,0.06,2000,"bandpass",4,0.12,1200]],
    recarga:[,SFX_MEC.cartucho(1800)],cierra:[["r",0.05,0.06,1500,"bandpass",4,0.11,900],["r",0.2,0.06,2100,"bandpass",4,0.13,1300]]},
  dardosLarga:{tiro:[["r",0,0.12,2900,"bandpass",0.9,0.15,900],["t",0,320,90,0.08,"sine",0.1]],recarga:[SFX_MEC.saca(1700),[["r",0,0.2,4600,"highpass",0.8,0.035,3200],...SFX_MEC.cartucho(1500)],[["r",0,0.06,1300,"bandpass",4,0.11,800]]]},
  recortada:{tiro:[["r",0,0.05,2200,"highpass",0.6,0.22,800],["r",0,0.36,900,"lowpass",0.7,0.46,95],["t",0,115,28,0.26,"sine",0.38],["r",0.16,0.45,340,"lowpass",0.6,0.11,85]],
    recarga:[[["r",0,0.06,1500,"bandpass",3,0.13,800],["t",0.2,1500,1150,0.07,"sine",0.025],["t",0.26,1650,1250,0.07,"sine",0.022]],[...SFX_MEC.cartucho(1150),["r",0.15,0.05,1200,"bandpass",4,0.09,700]],[["r",0,0.07,1800,"bandpass",3,0.18,900],["t",0,300,150,0.06,"triangle",0.06]]]},
  marcadora:{tiro:[["r",0,0.045,1500,"bandpass",1.3,0.15,600],["t",0,260,110,0.04,"sine",0.1]],recarga:[[["r",0,0.05,2000,"bandpass",4,0.07,1300],["r",0.1,0.8,2600,"bandpass",2.5,0.05,3400]],[["r",0,0.2,5000,"highpass",0.8,0.04,3000]],[["r",0,0.05,1500,"bandpass",4,0.09,900]]]}
};
// filo, golpe seco, golpe pesado; revólver, .22, ballesta, bengalas y lanzables (cae: toca el suelo · arde: se repite mientras dura · estalla: fuegos)
Object.assign(SFX_ARMA,{
  machete:{saca:[["r",0,0.16,3400,"bandpass",5,0.05,5200],["t",0.02,2300,2900,0.14,"sine",0.016]],tiro:[["r",0.01,0.12,1500,"bandpass",1.4,0.09,3600]],
    pega:[["r",0,0.05,3000,"bandpass",1.2,0.13,900],["r",0.01,0.1,700,"lowpass",0.9,0.17,180],["t",0,170,60,0.07,"sine",0.12]]},
  baston:{saca:[["r",0,0.05,2600,"bandpass",4,0.07,1800],["r",0.06,0.05,3100,"bandpass",5,0.09,2200],["t",0.06,1500,1100,0.06,"triangle",0.025]],tiro:[["r",0.02,0.12,1100,"bandpass",1.3,0.08,2600]],
    pega:[["t",0,240,95,0.08,"triangle",0.14],["r",0,0.045,1700,"bandpass",1.2,0.13,600],["t",0,960,880,0.1,"sine",0.02]]},
  hacha:{saca:[["r",0,0.1,900,"bandpass",2,0.07,1500],["t",0.03,620,540,0.12,"triangle",0.02]],tiro:[["r",0.1,0.26,480,"bandpass",1.2,0.12,1500]],
    pega:[["r",0,0.06,2200,"bandpass",1,0.17,500],["r",0.01,0.2,520,"lowpass",0.8,0.28,110],["t",0,130,40,0.16,"sine",0.26],["t",0,1150,1080,0.16,"sine",0.025]]},
  barra:{saca:[["t",0,540,470,0.22,"triangle",0.035],["r",0,0.07,1100,"bandpass",2,0.06,1600]],tiro:[["r",0.08,0.24,420,"bandpass",1.2,0.11,1300]],
    pega:[["t",0,520,470,0.42,"triangle",0.08],["t",0,1290,1220,0.3,"sine",0.04],["t",0,110,38,0.14,"sine",0.24],["r",0,0.08,1100,"bandpass",0.9,0.17,280]]},
  almadena:{saca:[["r",0,0.16,600,"bandpass",2,0.08,900],["t",0.05,300,230,0.14,"triangle",0.03]],tiro:[["r",0.16,0.36,300,"bandpass",1.1,0.15,900]],
    pega:[["t",0,95,26,0.34,"sine",0.42],["r",0,0.3,380,"lowpass",0.8,0.4,70],["r",0.01,0.08,1500,"bandpass",0.9,0.16,400],["r",0.1,0.4,1800,"bandpass",0.7,0.045,600]]},
  revolver:{tiro:[["r",0,0.045,3000,"highpass",0.7,0.23,1200],["r",0,0.19,1250,"lowpass",0.8,0.36,170],["t",0,175,44,0.13,"triangle",0.26],["r",0.09,0.3,520,"lowpass",0.6,0.08,130],["t",0.2,1400,1150,0.03,"square",0.012]],
    recarga:[,[["r",0,0.035,2300,"bandpass",5,0.08,1600],["t",0.02,760,600,0.04,"triangle",0.025],["r",0.16,0.03,2800,"bandpass",6,0.05,2000]]],
    cierra:[["r",0.02,0.1,2600,"bandpass",6,0.05,3400],["r",0.16,0.05,1500,"bandpass",3,0.15,800],["t",0.16,360,220,0.05,"square",0.02]]},
  pistBengala:{tiro:[["r",0,0.06,1100,"lowpass",0.8,0.3,240],["t",0,190,60,0.1,"triangle",0.18],["r",0.03,0.7,3800,"bandpass",0.9,0.12,1600]],
    recarga:[[["r",0,0.06,1500,"bandpass",4,0.11,900]],SFX_MEC.cartucho(1100),[["r",0,0.06,1600,"bandpass",3,0.14,900]]],cae:[["r",0,0.5,4200,"highpass",0.7,0.14,2600],["t",0,140,60,0.08,"sine",0.1]]},
  carabina:{tiro:[["r",0,0.025,4200,"highpass",0.8,0.07,2600],["r",0,0.055,2100,"bandpass",0.9,0.1,700],["t",0,330,130,0.04,"triangle",0.05],["r",0.045,0.025,3000,"bandpass",5,0.035,2100]],
    recarga:[SFX_MEC.saca(2400),SFX_MEC.mete(1900),SFX_MEC.cierra(2900)]},
  ballesta:{tiro:[["t",0,150,58,0.12,"triangle",0.2],["r",0,0.05,1500,"bandpass",1.6,0.16,500],["r",0.02,0.2,2800,"bandpass",2.5,0.05,1200],["t",0.03,330,300,0.16,"sine",0.025]],
    recarga:[[["r",0,0.9,420,"bandpass",6,0.06,900],["t",0,80,150,0.9,"triangle",0.025],["r",0.95,0.04,1900,"bandpass",5,0.13,1200]],[["r",0,0.07,2300,"bandpass",3,0.05,1500]],[["r",0,0.03,1600,"bandpass",5,0.07,1100]]]},
  molotov:{saca:[["t",0,2100,1900,0.09,"sine",0.02],["r",0.08,0.22,3000,"bandpass",1,0.05,1500]],tiro:[["r",0.04,0.2,800,"bandpass",1.1,0.1,2000]],
    cae:[["r",0,0.07,5200,"highpass",0.8,0.2,3800],["t",0,3100,2300,0.09,"triangle",0.035],["t",0.03,4100,3300,0.12,"sine",0.025],["r",0.05,0.7,700,"lowpass",0.7,0.42,180]],arde:[["r",0,0.32,620,"lowpass",0.7,0.09,300],["r",0.06,0.02,3200,"bandpass",3,0.05,2000]]},
  bengalaMano:{saca:[["r",0,0.05,2400,"bandpass",4,0.07,1500],["r",0.06,0.4,4200,"highpass",0.8,0.06,3000]],tiro:[["r",0.03,0.18,900,"bandpass",1.1,0.08,2300]],
    cae:[["t",0,420,240,0.05,"triangle",0.05],["r",0.02,0.4,4600,"highpass",0.7,0.1,3000]],arde:[["r",0,0.62,4300,"highpass",0.7,0.045,3600]]},
  fuegos:{saca:[["r",0,0.12,1800,"bandpass",2,0.05,1200]],tiro:[["r",0.03,0.18,850,"bandpass",1.1,0.08,2100]],cae:[["t",0,300,180,0.06,"triangle",0.06],["r",0.05,1.2,5000,"highpass",0.8,0.05,3800]],
    estalla:[["t",0,500,1500,0.14,"sine",0.035],["r",0.14,0.5,1500,"lowpass",0.7,0.42,110],["t",0.14,120,34,0.3,"sine",0.32],["r",0.3,0.6,4800,"highpass",0.8,0.06,2600]]},
  humo:{saca:[["r",0,0.04,2600,"bandpass",5,0.08,1800],["t",0.02,1700,1300,0.05,"sine",0.02]],tiro:[["r",0.03,0.18,850,"bandpass",1.1,0.08,2100],["t",0.02,1500,1900,0.06,"sine",0.02]],
    cae:[["t",0,620,480,0.09,"triangle",0.07],["t",0.16,560,430,0.08,"triangle",0.045],["r",0.3,0.9,3400,"bandpass",0.8,0.13,2200]],arde:[["r",0,0.6,3000,"bandpass",0.8,0.06,2300]]}
});
const SFX_COMUN={seco:[["r",0,0.018,3400,"bandpass",5,0.12,2600],["t",0,900,500,0.02,"square",0.015],["r",0.03,0.02,1700,"bandpass",5,0.05,1200]],saca:[["r",0,0.08,1300,"bandpass",2,0.06,2100],["r",0.12,0.04,2000,"bandpass",5,0.06,1400]],
  toma:[["r",0,0.12,700,"bandpass",1.2,0.035,1500]], // la mano suelta el arma y la ropa roza: empieza la recarga
  sordo:[["r",0,0.07,900,"lowpass",0.8,0.14,220],["r",0.004,0.1,2500,"bandpass",0.8,0.055,800],["t",0,150,62,0.06,"sine",0.12],["r",0.04,0.03,2700,"bandpass",5,0.055,1900]]}; // con silenciador: soplo, golpe corto y el mecanismo

/* ---- la salida de las armas: satura un poco (da cuerpo) y manda una parte al eco del lugar ---- */
let AUD_ARM=null;
// eco de mentira: [largo en s, qué tan apagado (0 a 1), rebotes sueltos [s, volumen]]
const ECOS={calle:[1.5,0.82,[[0.11,0.5],[0.19,0.34],[0.31,0.26],[0.47,0.15]]],interior:[0.6,0.45,[[0.012,0.6],[0.027,0.45]]],pasillo:[1.1,0.5,[[0.009,0.7],[0.021,0.6],[0.038,0.5],[0.061,0.4],[0.09,0.3]]],sala:[1.9,0.62,[[0.03,0.45],[0.062,0.4],[0.11,0.3]]],abierto:[1.2,0.86,[[0.21,0.35],[0.43,0.2]]],tunel:[2.4,0.7,[[0.05,0.5],[0.13,0.42],[0.26,0.3]]]};
function _ecoBuffer([largo,apaga,rebotes]){
  const sr=AC.sampleRate,n=Math.floor(sr*largo),b=AC.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){
    const d=b.getChannelData(c);let y=0;
    for(let i=0;i<n;i++){const t=i/sr,k=apaga+(0.97-apaga)*t/largo;y=y*k+(Math.random()*2-1)*(1-k);d[i]=y*Math.exp(-5.5*t/largo)*(largo>1?0.5:1);} // se va apagando y pierde agudos
    for(const [t0,v] of rebotes){const a=Math.floor(sr*(t0+c*0.004));y=0;for(let i=0;i<sr*0.03&&a+i<n;i++){y=y*apaga+(Math.random()*2-1)*(1-apaga);d[a+i]+=y*v*Math.exp(-i/(sr*0.008));}}
  }
  return b;
}
function _armSalida(){
  if(AUD_ARM)return AUD_ARM;
  const en=AC.createGain(),sat=AC.createWaveShaper(),C=new Float32Array(1024);
  for(let i=0;i<1024;i++){const x=i/511.5-1;C[i]=Math.tanh(1.7*x)/Math.tanh(1.7);}
  sat.curve=C;en.connect(sat);sat.connect(AUD_MASTER);
  AUD_ARM={en,eco:{}};
  for(const k in ECOS){const v=AC.createConvolver(),g=AC.createGain();v.buffer=_ecoBuffer(ECOS[k]);g.connect(v);v.connect(AUD_MASTER);AUD_ARM.eco[k]=g;}
  return AUD_ARM;
}
// dónde está quien escucha
const armLugar=()=>typeof escenas!=="undefined"&&escenas?.current==="metro-pm01"?"tunel":ECO.lugar;
const ECO_VOL={calle:0.9,abierto:0.6,interior:1,pasillo:1.25,sala:1.2,tunel:1.3};
// toca una lista de capas en un destino. v: volumen · j: tono
function _armCapas(capas,v,j,destino){
  const t0=AC.currentTime,az=q=>1+(Math.random()-0.5)*q;
  for(const c of capas){
    const t=t0+c[1],g=AC.createGain();g.connect(destino);
    if(c[0]==="t"){
      const o=AC.createOscillator(),d=c[4]*az(0.14);o.type=c[5];
      o.frequency.setValueAtTime(c[2]*j,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,c[3]*j),t+d);
      g.gain.setValueAtTime(Math.max(0.0001,c[6]*v*az(0.2)),t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
      o.connect(g);o.start(t);o.stop(t+d+0.01);
    }else if(AUD_NOISE){
      const s=AC.createBufferSource(),f=AC.createBiquadFilter(),d=c[2]*az(0.14),q=j*az(0.1);
      s.buffer=AUD_NOISE;f.type=c[4];f.Q.value=c[5];
      f.frequency.setValueAtTime(c[3]*q,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,c[7]*q),t+d);
      g.gain.setValueAtTime(Math.max(0.0001,c[6]*v*az(0.2)),t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
      s.connect(f);f.connect(g);s.start(t,Math.random()*1.2,d+0.02);
    }
  }
}
// capas de un tiro: estampido del cartucho más lo propio del arma; con silenciador, el soplo y lo que el arma hace después (cerrojo, corredera)
function armTiroCapas(id,sordo){
  const S=SFX_ARMA[id].tiro,K=SFX_CAL[ARMAS[id].mun];
  if(sordo)return SFX_COMUN.sordo.concat(S.filter(c=>c[1]>=0.3));
  if(!K)return S;
  const b=K.bajo;
  return [["r",0,0.012,5200,"highpass",0.5,K.crac,3800],["t",0,b[0],b[1],b[2],"sine",b[3]],...S];
}
// accion: tiro · recarga (la mano va al arma; los pasos, con sfxPaso) · cierra · seco (sin balas) · saca · tensa · pega. fuerza: 0 a 1 (arco a medio tensar)
function sfxArma(id,accion,fuerza,vol=1,sordo=0){ // vol: 0 a 1, lo que se oye de lejos · sordo: con silenciador
  if(!AC||AUD_MUTED||efectosMudos||!AUD_MASTER)return;
  const tiro=accion==="tiro"&&!!SFX_ARMA[id]?.tiro,capas=accion==="recarga"?SFX_COMUN.toma:tiro?armTiroCapas(id,sordo):SFX_ARMA[id]?.[accion]||SFX_COMUN[accion];
  if(!capas)return;
  try{
    if(mueArma(id,accion,vol,sordo))return;
    const v=vol*(tiro?0.4+0.6*Math.min(1,fuerza??1):1),j=0.95+Math.random()*0.1;
    if(!tiro||!ARMAS[id].mun){_armCapas(capas,v,j,audSale());return;}
    const A=_armSalida(),L=armLugar(),eco=sordo?0.15:SFX_CAL[ARMAS[id].mun]?.eco??0.12;
    // de lejos llegan los graves y el eco; de cerca, todo
    const sal=AC.createBiquadFilter(),manda=AC.createGain();
    sal.type="lowpass";sal.frequency.value=vol>=1?18000:500+9000*vol*vol;manda.gain.value=eco*ECO_VOL[L]*(1.6-0.6*Math.min(1,vol));
    sal.connect(AUD_A||A.en);sal.connect(manda);manda.connect(A.eco[L]);
    if(!mueArma(id,accion,v,sordo,sal))_armCapas(capas,v,j,sal);
    if(!AUD_A)audBaja(0.45,0.12); // tras mi tiro el ambiente se agacha un instante: el disparo pesa más y se oye el eco
    setTimeout(()=>{try{sal.disconnect();manda.disconnect();}catch(e){}},2500);
  }catch(e){}
}
// un paso de la recarga: 0 saca · 1 mete · 2 cierra
function sfxPaso(id,k){
  const c=SFX_ARMA[id]?.recarga?.[k];
  if(c&&AC&&AUD_MASTER&&!AUD_MUTED&&!efectosMudos)try{if(muePasoArma(id,k))return;_armCapas(c,1,0.96+Math.random()*0.08,audSale());}catch(e){}
}
/* ---- dónde pegó: carne · muro · suelo. Los perdigones llegan juntos: suenan a lo más tres por instante ---- */
const SFX_PEGA={
  carne:[["r",0,0.06,750,"lowpass",0.9,0.2,170],["r",0.004,0.035,1900,"bandpass",1.4,0.06,700],["t",0,150,58,0.06,"sine",0.12]],
  muro:[["r",0,0.025,3400,"bandpass",1.2,0.14,1500],["r",0.01,0.07,1300,"bandpass",1,0.07,500],["r",0.1,0.03,2600,"bandpass",3,0.018,1800],["r",0.17,0.03,3100,"bandpass",3,0.012,2100]],
  suelo:[["r",0,0.05,1100,"bandpass",0.9,0.12,380],["t",0,190,80,0.04,"sine",0.06],["r",0.08,0.06,2000,"bandpass",2,0.016,1300]],
  rebote:[["t",0.01,2700,950,0.3,"sine",0.014],["r",0.01,0.25,2900,"bandpass",9,0.03,1100]]
};
const _pegaT=[0,0,0];
function sfxPegaBala(tipo,x,y,z,vol=1){
  if(!AC||!AUD_MASTER||AUD_MUTED||efectosMudos)return;
  const v=vol*clamp(1.1-Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)/48,0,1),t=AC.currentTime;
  if(v<0.04||t-_pegaT[0]<0.045&&t>=_pegaT[0])return;
  _pegaT.shift();_pegaT.push(t);
  audDesde({x,y,z},()=>{try{const j=0.88+Math.random()*0.24,r=Math.random()<0.12;if(muePegaBala(tipo,v,r))return;_armCapas(SFX_PEGA[tipo],v,j,audSale());if(tipo!=="carne"&&r)_armCapas(SFX_PEGA.rebote,v,j,audSale());}catch(e){}});
}
