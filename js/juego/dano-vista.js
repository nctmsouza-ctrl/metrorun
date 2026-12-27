/* Metrorunners · js/juego/dano-vista.js — lo que siente el jugador de este PC cuando le pegan: la vista cede para el lado contrario al golpe, el borde de la pantalla se oscurece
   por donde vino, y suena desde ahí. Se mueve distinto según cómo pegó (danoModo). Todo crece con la parte de la vida que quitó: un rasguño apenas se nota y un golpazo deja los oídos sordos un momento.
   danoDe(o): quién o qué está por pegar ({x,y,z}); lo dice quien golpea justo antes de hurt(). En red el servidor manda solo la vida: se busca al que estaba atacando cerca.
   Solo se ve y se oye: el daño está en combate.js y en el servidor. Números en CONFIG.pelea.recibe. Script clásico: va después de retroceso.js, que le da muelle(). */
"use strict";
const DANO={o:null,t:-9,visto:false,vez:1,rx:muelle(15,0.5),ry:muelle(14,0.55),rz:muelle(12,0.45),al:muelle(13,0.6)};
const DAN_MODO=new Map();for(const [m,L] of Object.entries(CONFIG.pelea.recibe.modos))for(const k of L)DAN_MODO.set(k,m);
const danoDe=o=>{DANO.o=o;DANO.t=performance.now();};
function danoBusca(){
  if(DANO.o&&performance.now()-DANO.t<120)return DANO.o;
  let mejor=null,m=1e9;
  for(const e of enemies){
    const d=Math.hypot(e.x-st.x,e.z-st.z);if(e.hp<=0||d>70)continue;
    const tira=e.hu&&e.zm&&e.zm.tiro>0.45,ataca=e.atacaba||e.pes&&e.pes.acc!=="anda"||e.ari||e.sud||e.jx&&!e.pes;
    const v=tira?d*0.1:e.hu?1e9:ataca&&d<16?d:d<4?d+12:1e9;if(v<m){m=v;mejor=e;}
  }
  return m<1e8?mejor:null;
}
const danoGesto=(e,A)=>DAN_MODO.get(e.jx+"."+A.acc)||DAN_MODO.get(A.acc);
const danoMente=e=>e.pes||e.ari||e.sud||e.ten||e.aho;
// cómo pegó (corta, tira, aplasta, levanta, grito o empuja), por lo que estaba haciendo. Si ya volvió a la calma (la ola que llega tarde, o la red), vale lo último que hizo
function danoModo(e){const A=e&&danoMente(e);return A&&(danoGesto(e,A)||performance.now()-(e.danT||-1e9)<CONFIG.pelea.recibe.recuerda*1000&&e.danM)||"empuja";}
// d: vida que quitó
function danoSiente(d){
  if(SIN_DIBUJO||!(d>0))return;
  const R=CONFIG.pelea.recibe,gotea=st.inf>=3&&d<=CONFIG.infeccion.quita+1,o=gotea?null:danoBusca(),k=clamp(Math.pow(d/hpMax()/R.golpazo,0.87),0.08,1);DANO.o=null;
  st.shake=Math.max(st.shake||0,o?R.tiembla*k:0.05);flashK=Math.max(flashK,o?0.35+0.65*k:0.3);
  let lado=0,frente=0,encima=false;
  if(o){
    let e=o;if(!danoMente(o)&&!o.hu)e=danoBusca()||o; // o puede ser solo un punto: el suelo que reventó o la pata que cayó
    const modo=danoModo(e);let dx=o.x-st.x,dz=o.z-st.z;
    if(Math.hypot(dx,dz)<R.encima){dx=e.x-st.x;dz=e.z-st.z;} // le cayó justo encima: el lado es el de quien lo hizo
    const h=Math.hypot(dx,dz),l=h||1,s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);encima=h<R.encima; // encima: se oscurece desde arriba, a medias, para que se vea el suelo
    if(!encima){lado=(dx*c-dz*s)/l;frente=-(dx*s+dz*c)/l;}
    const q=k*(1-R.apuntando*AR.ap),[cab,gir,lad,alt,tie]=R.gestos[modo],cruza=modo==="corta"&&Math.abs(lado)<0.5?(DANO.vez*=-1):lado;
    for(const [m,w] of [[DANO.rx,15],[DANO.ry,14],[DANO.rz,12],[DANO.al,13]])m.w=w*(1-R.lento*k); // el golpe grande demora más en volver
    muelleGolpe(DANO.rx,R.cabeceo*cab*(modo==="empuja"||modo==="tira"||modo==="corta"?frente:1)*q);muelleGolpe(DANO.ry,R.giro*gir*cruza*q);
    muelleGolpe(DANO.rz,R.ladeo*lad*(Math.abs(cruza)>0.2?cruza:(Math.random()<0.5?-0.35:0.35))*q);muelleGolpe(DANO.al,R.alto*alt*q);
    st.shake=Math.max(st.shake,R.tiembla*k*tie);
    const jala=modo==="tira"?1:-1;golpeCuerpo(CUERPO,dx*jala,dz*jala,clamp(Math.pow(d/hpMax()/0.22,0.8),0.1,1));
    audDesde(o,()=>{sfx("golpeRecibe",{v:(modo==="grito"?0.5:1)*(0.45+0.85*k)});if(modo==="corta")sfx("carneFuerte",{v:0.5+0.5*k});else if((modo==="aplasta"||modo==="levanta")&&k>0.4)sfx("boom",{v:0.6+0.8*k});});
    if(k>(modo==="grito"?R.sordo*0.5:R.sordo))audAturde(k);
  }
  flashEl.style.setProperty("--x",Math.round(50+62*lado)+"%");flashEl.style.setProperty("--y",(encima?0:Math.round(50-62*frente))+"%");flashEl.style.setProperty("--de",o?(encima?0.65:1):0);
  flashEl.dataset.a=o&&!encima?Math.round(Math.atan2(lado,frente)*57.3):"";
}
function danoAnda(dt){muelleAnda(DANO.rx,dt);muelleAnda(DANO.ry,dt);muelleAnda(DANO.rz,dt);muelleAnda(DANO.al,dt);
  for(const e of enemies){const A=danoMente(e),m=A&&danoGesto(e,A);if(m){e.danM=m;e.danT=performance.now();}}
}
// después de retroCamara, igual que el cabeceo del arma: no se acumula en la mira y el tiro sigue yendo a donde apunta la pantalla
function danoCamara(){if(introCine())return;const k=AR.mira?0.4:1;camera.rotateX(DANO.rx.x*k);camera.rotateY(DANO.ry.x*k);camera.rotateZ(DANO.rz.x*k);camera.position.y+=DANO.al.x*k;}
