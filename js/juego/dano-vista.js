/* Metrorunners · js/juego/dano-vista.js — lo que siente el jugador de este PC cuando le pegan: la vista cede para el lado contrario al golpe, el borde de la pantalla se oscurece
   por donde vino, y suena desde ahí. Todo crece con la parte de la vida que quitó: un rasguño apenas se nota y un golpazo deja los oídos sordos un momento.
   danoDe(o): quién o qué está por pegar ({x,y,z}); lo dice quien golpea justo antes de hurt(). En red el servidor manda solo la vida: se busca al que estaba atacando cerca.
   Solo se ve y se oye: el daño está en combate.js y en el servidor. Números en CONFIG.pelea.recibe. Script clásico: va después de retroceso.js, que le da muelle(). */
"use strict";
const DANO={o:null,t:-9,visto:false,rx:muelle(15,0.5),ry:muelle(14,0.55),rz:muelle(12,0.45)};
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
// d: vida que quitó
function danoSiente(d){
  if(SIN_DIBUJO||!(d>0))return;
  const R=CONFIG.pelea.recibe,gotea=st.inf>=3&&d<=CONFIG.infeccion.quita+1,o=gotea?null:danoBusca(),k=clamp(Math.pow(d/hpMax()/R.golpazo,0.8),0.1,1);DANO.o=null;
  st.shake=Math.max(st.shake||0,o?R.tiembla*k:0.05);flashK=Math.max(flashK,o?0.3+0.7*k:0.3);
  let lado=0,frente=0;
  if(o){
    const dx=o.x-st.x,dz=o.z-st.z,l=Math.hypot(dx,dz)||1,s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);lado=(dx*c-dz*s)/l;frente=-(dx*s+dz*c)/l;
    const q=k*(1-R.apuntando*AR.ap);
    muelleGolpe(DANO.rx,R.cabeceo*frente*q);muelleGolpe(DANO.ry,R.giro*lado*q);muelleGolpe(DANO.rz,R.ladeo*(Math.abs(lado)>0.2?lado:(Math.random()<0.5?-0.35:0.35))*q);
    golpeCuerpo(CUERPO,-dx,-dz,k);
    audDesde(o,()=>sfx("golpeRecibe",{v:0.4+0.9*k}));if(k>R.sordo)audAturde(k);
  }
  flashEl.style.setProperty("--x",Math.round(50+62*lado)+"%");flashEl.style.setProperty("--y",Math.round(50-62*frente)+"%");flashEl.style.setProperty("--de",o?1:0);
  flashEl.dataset.a=o?Math.round(Math.atan2(lado,frente)*57.3):"";
}
function danoAnda(dt){muelleAnda(DANO.rx,dt);muelleAnda(DANO.ry,dt);muelleAnda(DANO.rz,dt);}
// después de retroCamara, igual que el cabeceo del arma: no se acumula en la mira y el tiro sigue yendo a donde apunta la pantalla
function danoCamara(){if(introCine())return;const k=AR.mira?0.4:1;camera.rotateX(DANO.rx.x*k);camera.rotateY(DANO.ry.x*k);camera.rotateZ(DANO.rz.x*k);}
