/* Metrorunners · js/mundo/feria.js — la feria libre abandonada de la calle entre la Torre y el centro comercial:
   toldos que se recorren por arriba, la cámara de frío al poniente y la posta de campaña al oriente.
   Solo geometría y colisiones: la misión está en js/juego/posta.js. No gasta rng(): así no se mueve el resto del mapa.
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
    tsign(["PAPAS 2 KG $","PALTAS","HUEVOS","PESCADERÍA","FRUTA DE LA ESTACIÓN","ESPECIAS"][n%6],"#d8d2bc",x,1.9,frente-lado*0.45,lado>0?"n":"s",1.7,0.34,"matte");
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
  // andamio del medio: la hielera alta (4,4 m), solo con salto doble desde un toldo
  for(const sx of [-1,1])for(const sz of [-1,1])caja(-71+sx*1.3,0,FERIA.zc+sz*0.9,0.14,4.25,0.14,OXIDO);
  caja(-71,4.25,FERIA.zc,3,0.15,2.2,MADERA);P(-71,2.2,FERIA.zc-0.9,2.6,0.08,0.06,OXIDO);P(-71,2.2,FERIA.zc+0.9,2.6,0.08,0.06,OXIDO);
  /* ---- cámara de frío (poniente): dos contenedores apilados enfrentados, con una chimenea de 3,2 m para subir de pared en pared ---- */
  for(const [z,col] of [[-158.7,0x8f9a9c],[-152.9,0x4a5a64]])for(const y of [0,2.6]){
    caja(-133,y,z,6,2.6,2.6,k(col));
    for(let x=-135.6;x<-130.2;x+=0.6)for(const s of [-1,1])P(x,y+0.12,z+s*1.31,0.12,2.36,0.02,FIERRO);
  }
  caja(-134.8,5.2,-159.2,1.8,1,1.4,BLANCO);P(-134.8,6.2,-159.2,1,0.16,1,FIERRO); // equipo de frío
  tsign("CÁMARA DE FRÍO","#d4e4e8",-129.96,4.4,-158.7,"e",2.4,0.45,"matte");
  // el camino lento: pallets en escalera por el poniente
  caja(-137.2,0,-153,2,1.7,1.8,MADERA);caja(-137.2,0,-155.2,2,3.4,1.8,MADERA2);
  for(const y of [0.5,1.1,2.2,2.8])P(-137.2,y,-154.29,2.02,0.08,0.02,FIERRO);
  /* ---- posta de campaña (oriente): carpa abierta, mesa de entrega y cruz verde ---- */
  for(const sx of [-1,1])for(const sz of [-1,1])caja(-30+sx*3.4,0,-154+sz*3,0.16,3,0.16,FIERRO);
  caja(-30,3,-154,7.2,0.16,6.4,k(0x5c6450));P(-33.6,2.7,-154,0.05,0.3,6.4,k(0x5c6450));
  P(-33.64,2.72,-154,0.02,0.12,5.6,CINTA);
  for(const [y,z,h,d] of [[3.3,-154,1.1,0.36],[3.67,-154,0.36,1.1]]){P(-33.7,y,z,0.08,h,d,"e|"+hx(0x38c870));}
  tsign("POSTA · CADENA DE FRÍO","#b8e8c8",-33.66,2.3,-154,"w",3.6,0.44,"matte");
  caja(-29,0,-154,1,0.95,2.6,BLANCO);P(-29,0.95,-154.6,0.5,0.3,0.5,k(0x3a6a8a));
  for(const z of [-156.4,-151.6]){caja(-28,0,z,2.1,0.55,0.9,k(0x3e5248));P(-28.8,0.55,z,0.4,0.14,0.7,BLANCO);}
  /* ---- entradas, luces y restos ---- */
  for(const x of [-128.6,-35]){
    for(const z of [-160.4,-147.6])caja(x,0,z,0.18,4.6,0.18,FIERRO);
    P(x,4.05,FERIA.zc,0.06,0.62,12.8,k(0x2a2e32));
    for(const [f,dx] of [["w",-0.04],["e",0.04]])tsign("FERIA LIBRE · JUEVES Y DOMINGO","#e0d4a8",x+dx,4.36,FERIA.zc,f,7.5,0.52,"matte");
  }
  // guirnaldas de ampolletas cruzando el pasillo
  for(const x of [-118,-98,-86,-60,-49]){
    P(x,3.9,FERIA.zc,0.03,0.03,11,FIERRO);
    for(let z=-158.6;z<=-149.4;z+=2.3)P(x,3.74,z,0.12,0.16,0.12,"e|"+hx(0xd8b27a));
  }
  for(const [x,c,i] of [[-118,0xd8b478,0.45],[-98,0xc89a64,0.35],[-76,0xd8b478,0.4],[-60,0xc89a64,0.35],[-45,0xd8b478,0.4],[-30,0xb8d8c8,0.5],[-132,0x9cc8d8,0.45]])lightAt(c,x,x===-132?6.6:3.5,x===-132?-155.8:FERIA.zc,i);
  fire(-104,0,-155.4,0.55,true);caja(-104,0,-155.4,0.7,0.45,0.7,OXIDO); // brasero que alguien dejó
  for(const [x,z,rx,rz] of [[-120,-153,2.4,1.2],[-92,-154.5,3,1.6],[-78,-153.2,2,1.4],[-64,-154.8,3.2,1.4],[-41,-153,2.2,1.2]])puddleAt(x,0.02,z,rx,rz,0.4,0x1c2418);
  mmAdd(-133,-155.8,6,8.4);mmAdd(-30,-154,7,6);
  addCamp(0,-82,-154,{name:"Feria de Pajaritos",lvl:4,count:5,mult:1,radius:11,pool:["feriante","feriante","abuela","runner","bloater"]});
}
