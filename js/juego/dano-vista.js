/* Metrorunners · js/juego/dano-vista.js — lo que siente el jugador de este PC cuando le pegan: la vista cede para el lado contrario al golpe, el borde de la pantalla se oscurece
   por donde vino, y suena desde ahí. Se mueve distinto según cómo pegó (danoModo). Todo crece con la parte de la vida que quitó: un rasguño apenas se nota y un golpazo deja los oídos sordos un momento.
   danoDe(o): quién o qué está por pegar ({x,y,z}); lo dice quien golpea justo antes de hurt(). En red lo sabe el servidor: danoNota lo anota y viaja con la vida (e.le), para el golpeado y para que los demás vean su cuerpo acusarlo.
   Solo se ve y se oye: el daño está en combate.js y en el servidor. Números en CONFIG.pelea.recibe. Script clásico: va después de retroceso.js, que le da muelle(). */
"use strict";
const DANO={o:null,t:-9,visto:false,vez:1,dice:null,rx:muelle(15,0.5),ry:muelle(14,0.55),rz:muelle(12,0.45),al:muelle(13,0.6)};
const DAN_MODO=new Map();for(const [m,L] of Object.entries(CONFIG.pelea.recibe.modos))for(const k of L)DAN_MODO.set(k,m);
const danoDe=o=>{DANO.o=o;DANO.t=performance.now();};
function danoBusca(st){
  if(DANO.o&&performance.now()-DANO.t<120)return DANO.o;
  let mejor=null,m=1e9;
  for(const e of enemies){
    const d=Math.hypot(e.x-st.x,e.z-st.z);if(e.hp<=0||d>70)continue;
    const tira=e.hu&&e.zm&&e.zm.tiro>0.45,ataca=e.atacaba||e.pes&&e.pes.acc!=="anda"||e.ari||e.sud||e.jx&&!e.pes;
    const v=tira?d*0.1:e.hu?1e9:ataca&&d<(e.isBoss?70:16)?d:d<4?d+12:1e9;if(v<m){m=v;mejor=e;}
  }
  return m<1e8?mejor:null;
}
const danoGesto=(e,A)=>DAN_MODO.get(e.jx+"."+A.acc)||DAN_MODO.get(A.acc);
const danoMente=e=>e.pes||e.ari||e.sud||e.ten||e.aho;
// cómo pegó (corta, tira, aplasta, levanta, grito o empuja), por lo que estaba haciendo. Si ya volvió a la calma (la ola que llega tarde, o la red), vale lo último que hizo
function danoModo(e){const A=e&&danoMente(e);return A&&(danoGesto(e,A)||performance.now()-(e.danT||-1e9)<CONFIG.pelea.recibe.recuerda*1000&&e.danM)||"empuja";}
// de dónde y cómo le están pegando a s: {x,y,z,encima,modo}, o null si no fue nadie
function danoLee(s){
  const o=danoBusca(s);DANO.o=null;if(!o)return null;
  let e=o;if(!danoMente(o)&&!o.hu)e=danoBusca(s)||o; // o puede ser solo un punto: el suelo que reventó o la pata que cayó
  const m=CONFIG.pelea.recibe.encima,p=Math.hypot(o.x-s.x,o.z-s.z)<m?e:o; // le cayó justo encima: el lado es el de quien lo hizo
  return{x:p.x,y:p.y??s.y,z:p.z,encima:Math.hypot(p.x-s.x,p.z-s.z)<m,modo:danoModo(e)};
}
const danoRecuerda=()=>{for(const e of enemies){const A=danoMente(e),m=A&&danoGesto(e,A);if(m){e.danM=m;e.danT=performance.now();}}};
const danoCuerpo=(K,dx,dz,modo,k)=>golpeCuerpo(K,modo==="tira"?dx:-dx,modo==="tira"?dz:-dz,k); // el jalón se lo lleva hacia la criatura
const danoFuerza=(d,j)=>clamp(Math.pow(d/hpMax(j.prog)/0.22,0.8),0.1,1); // de 0 a 1, para el cuerpo
// servidor: anota el golpe que acaba de recibir j. [quién, clase, x, y, z, 1 si le cayó encima, fuerza]
const DAN_CLASES=Object.keys(CONFIG.pelea.recibe.gestos);
function danoNota(j,d){const o=danoLee(j.st);if(o&&redMundo)redMundo.duele.push([j.id,DAN_CLASES.indexOf(o.modo),red2(o.x),red2(o.y),red2(o.z),+o.encima,red2(danoFuerza(d,j))]);}
// navegador: los golpes que trajo el servidor. El mío lo usa danoSiente, que corre justo después; el de otro se le ve y se le oye
function danoRecibe(L){
  DANO.dice=null;
  for(const [id,c,x,y,z,encima,k] of L){
    if(id===red.id){DANO.dice={x,y,z,encima:!!encima,modo:DAN_CLASES[c]};continue;}
    const o=otros.get(id);if(!o||!o.K.player.visible)continue;
    danoCuerpo(o.K,x-o.pos.x,z-o.pos.z,DAN_CLASES[c],k);
    const l=1-Math.hypot(o.pos.x-st.x,o.pos.z-st.z)/CONFIG.pelea.recibe.seOye;if(l>0)audDesde(o.pos,()=>sfx("golpeRecibe",{v:(0.3+0.5*k)*l}));
  }
}
// d: vida que quitó
function danoSiente(d){
  if(SIN_DIBUJO||!(d>0))return;
  const R=CONFIG.pelea.recibe,gotea=st.inf>=3&&d<=CONFIG.infeccion.quita+1,o=gotea?null:enRed?DANO.dice:danoLee(st),k=clamp(Math.pow(d/hpMax()/R.golpazo,0.87),0.08,1);DANO.o=DANO.dice=null;
  st.shake=Math.max(st.shake||0,o?R.tiembla*k:0.05);flashK=Math.max(flashK,o?0.35+0.65*k:0.3);
  let lado=0,frente=0,encima=false;
  if(o){
    const modo=o.modo,dx=o.x-st.x,dz=o.z-st.z,l=Math.hypot(dx,dz)||1,s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);encima=o.encima; // encima: se oscurece desde arriba, a medias, para que se vea el suelo
    if(!encima){lado=(dx*c-dz*s)/l;frente=-(dx*s+dz*c)/l;}
    const q=k*(1-R.apuntando*AR.ap),[cab,gir,lad,alt,tie]=R.gestos[modo],cruza=modo==="corta"&&Math.abs(lado)<0.5?(DANO.vez*=-1):lado;
    for(const [m,w] of [[DANO.rx,15],[DANO.ry,14],[DANO.rz,12],[DANO.al,13]])m.w=w*(1-R.lento*k); // el golpe grande demora más en volver
    muelleGolpe(DANO.rx,R.cabeceo*cab*(modo==="empuja"||modo==="tira"||modo==="corta"?frente:1)*q);muelleGolpe(DANO.ry,R.giro*gir*cruza*q);
    muelleGolpe(DANO.rz,R.ladeo*lad*(Math.abs(cruza)>0.2?cruza:(Math.random()<0.5?-0.35:0.35))*q);muelleGolpe(DANO.al,R.alto*alt*q);
    st.shake=Math.max(st.shake,R.tiembla*k*tie);
    danoCuerpo(CUERPO,dx,dz,modo,danoFuerza(d,players[0]));
    audDesde(o,()=>{sfx("golpeRecibe",{v:(modo==="grito"?0.5:1)*(0.45+0.85*k)});if(modo==="corta")sfx("carneFuerte",{v:0.5+0.5*k});else if((modo==="aplasta"||modo==="levanta")&&k>0.4)sfx("boom",{v:0.6+0.8*k});});
    if(k>(modo==="grito"?R.sordo*0.5:R.sordo))audAturde(k);
  }
  flashEl.style.setProperty("--x",Math.round(50+62*lado)+"%");flashEl.style.setProperty("--y",(encima?0:Math.round(50-62*frente))+"%");flashEl.style.setProperty("--de",o?(encima?0.65:1):0);
  flashEl.dataset.a=o&&!encima?Math.round(Math.atan2(lado,frente)*57.3):"";
}
function danoAnda(dt){muelleAnda(DANO.rx,dt);muelleAnda(DANO.ry,dt);muelleAnda(DANO.rz,dt);muelleAnda(DANO.al,dt);
  if(!enRed)danoRecuerda();
}
// después de retroCamara, igual que el cabeceo del arma: no se acumula en la mira y el tiro sigue yendo a donde apunta la pantalla
function danoCamara(){if(introCine())return;const k=AR.mira?0.4:1;camera.rotateX(DANO.rx.x*k);camera.rotateY(DANO.ry.x*k);camera.rotateZ(DANO.rz.x*k);camera.position.y+=DANO.al.x*k;}
