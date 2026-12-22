/* Metrorunners · js/mundo/feria.js — la feria libre abandonada de la calle entre la Torre y el centro comercial:
   puestos con toldos que se recorren por arriba. Solo geometría y colisiones. No gasta rng(): así no se mueve el resto del mapa.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const FERIA={x0:-138,x1:-24,z0:-161,z1:-147,zc:-154};
function buildFeria(){
  const k=c=>roofKey(c),FIERRO=k(0x3c4248),OXIDO=k(0x5a3a28),MADERA=k(0x6a4c32),MADERA2=k(0x54402c),BLANCO=k(0x9a9a92),CINTA="e|"+hx(0xc9cdb4);
  const TOLDO=[0x2e5a78,0x8a7a34,0x2f6a46,0x8a8a82,0x7a3a34];
  const caja=(x,y,z,w,h,d,key)=>stack(x,y,z,w,h,d,key); // se ve y choca
  const P=(x,y,z,w,h,d,key)=>flat(x,y,z,w,h,d,key);     // solo se ve
  // toldo: la lona es la pasarela (2,8 m), sobre cuatro fierros y un mesón con cajones
  const FRUTA=[0x8a4a1e,0x6a2a26,0x55662a,0x7a6a30];
  function puesto(x,z,w,d,n){
    const c=k(TOLDO[n%TOLDO.length]),lado=z<FERIA.zc?1:-1,frente=z+lado*d/2;
    caja(x,2.65,z,w,0.15,d,c);
    for(let t=-w/2+0.5,i=0;t<w/2-0.3;t+=1,i++)P(x+t,2.801,z,0.45,0.004,d-0.02,i%2?BLANCO:c); // rayas de la lona
    P(x,2.42,frente,w,0.24,0.04,c); // faldón
    P(x,2.5,frente+lado*0.025,w*0.9,0.05,0.01,CINTA);
    for(const sx of [-1,1])for(const sz of [-1,1])caja(x+sx*(w/2-0.15),0,z+sz*(d/2-0.15),0.12,2.65,0.12,FIERRO);
    caja(x,0,z+lado*(d/2-0.65),w-1.2,0.9,0.8,MADERA);
    for(let t=-w/2+1.1,i=0;t<w/2-1;t+=0.95,i++){
      P(x+t,0.9,z+lado*(d/2-0.65),0.8,0.2,0.6,MADERA2);
      P(x+t,1.06,z+lado*(d/2-0.65),0.64,0.1,0.46,k(FRUTA[(n+i)%FRUTA.length]));
    }
    caja(x-w/2+0.7,0,z-lado*(d/2-0.6),0.9,0.55,0.7,MADERA2); // cajones apilados atrás
  }
  const N=-157.8,S=-150.2;
  // fila norte y fila sur: ninguna llega sola de punta a punta, hay que cruzar el pasillo
  [[-124,8,N],[-113,6,N],[-103.5,7,S],[-93,6,S],[-81.5,9,N],[-76,8,S],[-65.5,7,N],[-54,8,S],[-43.5,7,N],[-37,5,S]]
    .forEach(([x,w,z],i)=>puesto(x,z,w,3.2,i));
  // puestos volcados y pilas de cajones en el pasillo: por abajo se va más lento
  for(const [x,z,w,h,d] of [[-118,-154.8,1.2,1.1,3],[-99,-153,3,0.9,1],[-88,-155.6,1.1,1.4,2.2],[-71,-152.4,2.6,1,1.1],[-59,-155.2,1.3,1.2,2.6],[-48,-153.4,2.8,0.95,1]]){
    caja(x,0,z,w,h,d,MADERA2);P(x,h,z,w*0.9,0.06,d*0.9,MADERA);
    for(let i=-1;i<=1;i++)P(x+i*0.5,0.02,z+d/2+0.3+Math.abs(i)*0.2,0.22,0.2,0.22,k(FRUTA[(i+4)%4]));
  }
  /* ---- entradas, luces y restos ---- */
  for(const x of [-128.6,-35]){
    for(const z of [-160.4,-147.6])caja(x,0,z,0.18,4.6,0.18,FIERRO);
    P(x,4.45,FERIA.zc,0.06,0.12,12.8,k(0x2a2e32));
  }
  // guirnaldas de ampolletas cruzando el pasillo
  for(const x of [-118,-98,-86,-60,-49]){
    P(x,3.9,FERIA.zc,0.03,0.03,11,FIERRO);
    for(let z=-158.6;z<=-149.4;z+=2.3)P(x,3.74,z,0.12,0.16,0.12,"e|"+hx(0xd8b27a));
  }
  for(const [x,c,i] of [[-118,0xd8b478,0.45],[-98,0xc89a64,0.35],[-76,0xd8b478,0.4],[-60,0xc89a64,0.35],[-45,0xd8b478,0.4]]) lightAt(c,x,3.5,FERIA.zc,i);
  fire(-104,0,-155.4,0.55,true);caja(-104,0,-155.4,0.7,0.45,0.7,OXIDO); // brasero que alguien dejó
  for(const [x,z,rx,rz] of [[-120,-153,2.4,1.2],[-92,-154.5,3,1.6],[-78,-153.2,2,1.4],[-64,-154.8,3.2,1.4],[-41,-153,2.2,1.2]])puddleAt(x,0.02,z,rx,rz,0.4,0x1c2418);
  addCamp(0,-82,-154,{name:"Feria de Pajaritos",lvl:4,count:5,mult:1,radius:11,pool:["balon","manoteo","apretados"]});
}
