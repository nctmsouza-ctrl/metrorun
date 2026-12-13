/* Metrorunners · js/mundo/torre-zonas.js — qué fue cada piso de la Torre Maipú: un refugio de lujo para familias que pagaron por no bajar al metro.
   Tenían clínica, energía propia y personal. Cuando falló la luz, los residentes salieron en helicóptero y el personal se quedó abajo.
   Regla: cada objeto responde quién lo dejó y para qué. Hechos: vestíbulo, piso 1 (clínica) y piso 4 (planta técnica); los demás siguen como residencias.
   Lo llama torre-plano.js; corre también en el servidor (los muebles chocan). No usa rng(). Script clásico: el orden de carga de index.html importa. */
"use strict";
const TZ_MET=C3(0x6d7276),TZ_OSC=C3(0x24272b),TZ_BLA=C3(0xe4e8e8),TZ_CRO=C3(0xa4a9ad),TZ_VER=C3(0x6f9a8c),TZ_ORO=C3(0x9a8250);
/* ---- piezas: x a lo ancho, z hacia el recinto ---- */
function zMesaOperar(w,d){ // con su lámpara de brazo al cielo
  const c=w/2,m=d/2,h=RMI.lv.ch;
  pb("met",c-0.35,0,m-0.24,c+0.35,0.08,m+0.24,TZ_OSC);pb("cromo",c-0.09,0.08,m-0.09,c+0.09,0.8,m+0.09,TZ_CRO);pb("met",0.04,0.8,0.06,w-0.04,0.86,d-0.06,TZ_CRO);
  RB("cuero",0.04,0.86,0.06,w-0.04,0.96,d-0.06,0.03,TZ_OSC,{n:1});RB("lino",0.5,0.95,0.02,w-0.2,0.99,d-0.02,0.015,TZ_VER,{n:1});
  pb("cromo",c-0.025,2.25,m-0.025,c+0.025,h,m+0.025,TZ_CRO);LT("porc",c,2.08,m,[[0,0],[0.42,0],[0.46,0.05],[0.3,0.16],[0,0.19]],TZ_BLA,{seg:18});
  for(let i=0;i<5;i++)CY("cromo",c+Math.cos(i*1.257)*0.26,2.065,m+Math.sin(i*1.257)*0.26,0.07,0.02,C3(0x6a7478),8);
  pcol(0,0,w,d,0.98);
}
function zCarro(w,d){
  for(const x of [0.03,w-0.03])for(const z of [0.03,d-0.03])pb("cromo",x-0.012,0,z-0.012,x+0.012,0.88,z+0.012,TZ_CRO);
  for(const y of [0.2,0.82])pb("cromo",0.02,y,0.02,w-0.02,y+0.02,d-0.02,TZ_CRO);
  pb("lino",0.06,0.84,0.05,w-0.1,0.846,d-0.05,TZ_VER);for(let i=0;i<5;i++)pb("cromo",0.12+i*0.07,0.846,0.1,0.135+i*0.07,0.855,0.28,TZ_BLA);
  pb("porc",0.08,0.22,0.08,w*0.6,0.34,d-0.08,TZ_BLA);pcol(0,0,w,d,0.88);
}
function zMonitor(w,d){ // respirador con su pantalla
  pb("goma",0.02,0,0.02,w-0.02,0.07,d-0.02,TZ_OSC);pb("lac",0.06,0.07,0.06,w-0.06,0.78,d-0.06,TZ_BLA);for(const y of [0.2,0.4,0.6])pb("dark",0.09,y,d-0.062,w-0.09,y+0.012,d-0.052,TZ_OSC);
  pb("cromo",w/2-0.02,0.78,d/2-0.02,w/2+0.02,1.1,d/2+0.02,TZ_CRO);pb("porc",0.02,1.1,d/2-0.03,w-0.02,1.45,d/2+0.03,TZ_OSC);pb("dark",0.05,1.14,d/2+0.03,w-0.05,1.41,d/2+0.034,C3(0x10181a));pcol(0,0,w,d,1.4);
}
function zFrio(w,d,R){ // refrigerador de remedios
  pb("lac",0,0.05,0,w,1.95,0.04,TZ_BLA);for(const x of [0,w-0.05])pb("lac",x,0.05,0,x+0.05,1.95,d,TZ_BLA);pb("lac",0,0.05,0,w,0.3,d,TZ_BLA);pb("lac",0,1.78,0,w,1.95,d,TZ_BLA);
  for(const y of [0.3,0.68,1.06,1.44]){pb("cromo",0.05,y,0.04,w-0.05,y+0.015,d-0.06,TZ_CRO);for(let x=0.08;x<w-0.16;x+=0.12)if(R()<0.4)pb("porc",x,y+0.015,0.12,x+0.08,y+0.1+R()*0.1,0.3,C3(pk2(R,[0xe8e4dc,0x8ab0c0,0xc88a5a,0xd8d8d4])));}
  pb("glass",0.05,0.3,d-0.03,w-0.05,1.78,d-0.015,AWHT);pb("cromo",w-0.1,0.8,d-0.01,w-0.07,1.3,d+0.02,TZ_CRO);pcol(0,0,w,d,1.95);
}
function zLitera(w,d,R){ // dos camas del personal, con frazadas distintas
  for(const x of [0.03,w-0.03])for(const z of [0.03,d-0.03])pb("met",x-0.025,0,z-0.025,x+0.025,1.75,z+0.025,TZ_MET);
  for(const y of [0.36,1.28]){pb("met",0.03,y,0.03,w-0.03,y+0.06,d-0.03,TZ_MET);RB("fab",0.06,y+0.06,0.05,w-0.06,y+0.2,d-0.05,0.03,C3(0xb8b2a2),{n:1});
    RB("fab",0.62,y+0.13,0.02,w-0.05,y+0.23,d-0.02,0.03,C3(pk2(R,[0x4a5a4a,0x5a4a40,0x44505e])),{n:1});RB("lino",0.1,y+0.2,0.16,0.48,y+0.3,d-0.16,0.04,TZ_BLA,{n:1});}
  for(const y of [0.62,0.9,1.18])pb("met",w-0.36,y,d-0.03,w-0.08,y+0.03,d,TZ_MET);pcol(0,0,w,d,1.5);
}
function zRackBat(w,d,R){ // bancos de baterías de reserva: casi todas sulfatadas o sacadas
  for(const x of [0.03,w-0.03])for(const z of [0.03,d-0.03])pb("met",x-0.025,0,z-0.025,x+0.025,1.9,z+0.025,TZ_OSC);
  for(const y of [0.12,0.72,1.32]){pb("met",0,y,0,w,y+0.04,d,TZ_MET);
    for(let x=0.08;x+0.34<w;x+=0.42){if(R()<0.28)continue;const o=R()<0.3;pb("plas",x,y+0.04,0.08,x+0.34,y+0.36,d-0.06,C3(o?0x3a3c36:0x2a2e34));pb("plas",x-0.005,y+0.33,0.075,x+0.345,y+0.38,d-0.055,C3(0x6a3a2e));
      for(const q of [0.07,0.27])pb("met",x+q-0.02,y+0.38,0.16,x+q+0.02,y+0.42,0.2,o?C3(0x7fa08c):TZ_CRO);pb("goma",x+0.27,y+0.4,0.17,x+0.49,y+0.42,0.19,TZ_OSC);}}
  pb("met",0,1.88,0,w,1.92,d,TZ_MET);pcol(0,0,w,d,1.9);
}
function zTablero(w,d,R){ // gabinete eléctrico
  pb("met",0,0.1,0,w,1.95,d-0.03,C3(0x7c8482));pb("dark",0.02,0,0.02,w-0.02,0.1,d-0.05,TZ_OSC);pb("met",0.02,0.12,d-0.03,w-0.02,1.93,d,C3(0x8a9290));pb("dark",0.1,1.1,d,w-0.1,1.7,d+0.008,TZ_OSC);
  for(let j=0;j<3;j++)for(let x=0.14;x<w-0.18;x+=0.07)pb("plas",x,1.14+j*0.19,d+0.008,x+0.05,1.26+j*0.19,d+0.03,R()<0.5?C3(0xb8b4a8):C3(0x4a4c4e));
  pb("cromo",w-0.1,0.9,d,w-0.07,1.02,d+0.03,TZ_CRO);pcol(0,0,w,d,1.95);
}
function zBanco(w,d,R){ // banco de taller con prensa, herramientas y su panel de siluetas
  fTable(w,d,0.9,C3(0x6a5238),TZ_OSC,R);pb("met",0.12,0.9,d-0.3,0.34,1.08,d-0.08,C3(0x4a5c66));pb("cromo",0.2,0.97,d-0.08,0.24,1.0,d+0.1,TZ_CRO);
  pb("plas",w-0.75,0.9,0.16,w-0.41,1.18,0.42,C3(0x2a2e34));for(const x of [w-0.68,w-0.48])pb("cromo",x,1.18,0.24,x+0.04,1.22,0.28,TZ_CRO); // una batería abierta a medio reparar
  for(let i=0;i<5;i++)pb("met",0.5+i*0.13,0.9,0.3+R()*0.1,0.53+i*0.13,0.92,0.5+R()*0.12,TZ_CRO);
  pb("wood",0.05,1.3,0,w-0.05,2.1,0.025,C3(0x8a7250));for(let x=0.18;x<w-0.15;x+=0.2)if(R()<0.6){const h=0.2+R()*0.3;pb("met",x,1.98-h,0.025,x+0.035,1.98,0.045,TZ_MET);pb("plas",x-0.01,1.98-h,0.025,x+0.045,2.07-h,0.05,C3(0x8a3a2a));}else pb("dark",x,1.6,0.025,x+0.04,1.98,0.027,TZ_OSC);
  pcol(0,0,w,d,0.92);
}
function zLavadora(w,d){
  pb("lac",0.01,0.03,0,w-0.01,0.88,d-0.03,TZ_BLA);pb("porc",0,0.88,0,w,0.91,d,TZ_BLA);pb("dark",0.05,0.76,d-0.032,w-0.05,0.85,d-0.024,TZ_OSC);RB("cromo",0.13,0.22,d-0.05,w-0.13,0.22+w-0.26,d-0.01,0.1,TZ_CRO,{n:3});RB("porc",0.19,0.28,d-0.03,w-0.19,0.16+w-0.26,d,0.08,TZ_OSC,{n:3});pcol(0,0,w,d,0.9);
}
function zPantallas(w,d,R){ // puesto de guardia: escritorio bajo un muro de monitores
  fDesk(w,d,false,R);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=w/2-0.93+i*0.63,y=1.42+j*0.42;pb("porc",x,y,0.01,x+0.6,y+0.39,0.07,TZ_OSC);pb("dark",x+0.025,y+0.03,0.07,x+0.575,y+0.365,0.074,C3(0x0e1416));}
  const p=pmap(w/2-0.25,d+0.08);PF={ou:p[0],ov:p[1],k:PF.k};fOChair(C3(0x2e3034));
}
function zArmero(w,d){ // vacío: la guardia se llevó todo
  pb("met",0,0,0,w,2,0.04,TZ_MET);for(const x of [0,w-0.04])pb("met",x,0,0,x+0.04,2,d,TZ_MET);for(const [y,z] of [[0.25,d],[1.25,0.2]])pb("wood",0.04,y,0.04,w-0.04,y+0.05,z,C3(0x5a4330));
  for(let x=0.16;x<w-0.1;x+=0.17)pb("dark",x,1.3,0.06,x+0.05,1.34,0.2,TZ_OSC);pb("met",0,1.96,0,w,2,d,TZ_MET);pcol(0,0,w,d,2);
}
/* ---- ayudas ---- */
const zMuro=(R,w,d,h,fn,pref)=>{for(const s of sidesByLen(R)){const q=onWall(s,w,d,h,pref==null?null:pref,fn);if(q)return q;}return null;};
const zVarios=(n,R,w,d,h,fn)=>{for(let i=0;i<n;i++)if(!zMuro(R,w,d,h,fn))return;};
// al centro del recinto, mirando al norte o al sur según de qué lado está la ventana
function zCentro(I,w,d,fn){const s=I.v0>13,u=(I.u0+I.u1)/2,v=(I.v0+I.v1)/2;return freeAt(s?u+w/2:u-w/2,s?v+d/2:v-d/2,s?2:0,w,d,fn);}
// pegado a la batería escondida en este recinto: el aparato que alimentaba, para que el lugar se entienda
function zJunto(li,I,w,d,fn){
  for(const q of CONFIG.avanzadas.torre.baterias)for(const l of q.lugares){const u=torreU(l.x),v=torreV(l.z);if(l.piso!==li||u<I.u0||u>I.u1||v<I.v0||v>I.v1)continue;
    RMI.blk.push([u-0.6,I.v0,u+0.6,I.v1],v>13?[I.u0,I.v0,I.u1,I.v0+1.1]:[I.u0,I.v1-1.1,I.u1,I.v1]); // paso despejado desde la puerta
    const s=v>13,a=u<22?u-0.8-w:u+0.8;return freeAt(s?a+w:a,s?I.v1-0.06:I.v0+0.06,s?2:0,w,d,fn);}
  return null;
}
/* ---- recintos ---- */
const ZONA={
  recupera(b,li,r,I,R){ // camas de los residentes, cada una con su respirador
    zJunto(li,I,0.5,0.5,zMonitor);
    zVarios(4,R,1.6,2.1,1.05,()=>{const f=PF;fHospBed(true);const p=pmap(1.08,0.05);PF={ou:p[0],ov:p[1],k:f.k};zMonitor(0.46,0.46);});
    zMuro(R,0.6,0.45,0.9,zCarro);
  },
  cama(b,li,r,I,R){ // pieza privada: cama clínica, sillón para el acompañante
    zMuro(R,1.6,2.1,1.05,()=>{const f=PF;fHospBed(true);const p=pmap(1.08,0.05);PF={ou:p[0],ov:p[1],k:f.k};zMonitor(0.46,0.46);},"c");
    zMuro(R,0.8,0.8,0.9,()=>fArmchair(C3(0x6a5a48),R));zMuro(R,0.9,0.45,0.9,(w,d)=>fCabinet(w,0.85,d,C3(0xd8d0c0)));
  },
  quirofano(b,li,r,I,R){
    zJunto(li,I,0.5,0.5,zMonitor);zCentro(I,2,0.7,zMesaOperar);zVarios(2,R,0.6,0.45,0.9,zCarro);zMuro(R,0.5,0.5,1.4,zMonitor);zVarios(2,R,0.9,0.45,1.6,(w,d)=>fCabinet(w,1.6,d,TZ_BLA));
  },
  esteriliza(b,li,r,I,R){ // lavado de manos, material limpio y casilleros del equipo médico
    zVarios(2,R,0.5,0.45,1.8,()=>fBasin());zVarios(2,R,0.9,0.45,1.6,(w,d)=>fCabinet(w,1.6,d,TZ_BLA));zMuro(R,1.6,0.5,1.85,w=>fLocker(w));zMuro(R,0.6,0.45,0.9,zCarro);
  },
  consulta(b,li,r,I,R){ // escritorio del médico, camilla y fichas de los residentes
    zJunto(li,I,0.8,0.65,(w,d)=>zFrio(w,d,R));
    zMuro(R,1.5,1.6,0.76,(w)=>{const f=PF;fDesk(w,0.7,false,R);const p=pmap(0.5,0.78);PF={ou:p[0],ov:p[1],k:f.k};fOChair(C3(0x3a4448));});
    zMuro(R,1,2.1,1.05,()=>fHospBed(false));zMuro(R,1,0.33,1.82,w=>fShelf(w,R));zMuro(R,0.9,0.45,1.2,(w,d)=>fCabinet(w,1.2,d,TZ_BLA));
  },
  espera(b,li,r,I,R){ // sala de espera de los que pagaban
    const F=C3(0x6e5a44),T=C3(0x4a3426);
    zMuro(R,2.1,0.9,0.86,(w,d)=>{const f=PF;fSofa(w,d,F,R);const p=pmap(0.5,1.3);if(rFree(pfoot({ou:p[0],ov:p[1],k:f.k},1.1,0.55))){PF={ou:p[0],ov:p[1],k:f.k};RMI.blk.push(pfoot(PF,1.1,0.55));fTable(1.1,0.55,0.42,T,T,R);}},"c");
    zVarios(2,R,0.8,0.8,0.9,()=>fArmchair(F,R));zMuro(R,1.8,0.6,1.1,(w,d)=>fCounter(w,d,C3(0x5a4636)));for(const s of sidesByLen(R))if(cornerOn(s,0.5,1.3,()=>fPlant(1.3,R,true,0.25,0,0.25)))break;
  },
  farmacia(b,li,r,I,R){ // saqueada: quedan los refrigeradores y lo que nadie quiso
    zJunto(li,I,0.8,0.65,(w,d)=>zFrio(w,d,R));zMuro(R,0.8,0.65,1.95,(w,d)=>zFrio(w,d,R));zVarios(3,R,1.8,0.42,1.65,w=>fGondola(w,R,true));zMuro(R,2,0.6,1.1,(w,d)=>fCounter(w,d,TZ_BLA));
  },
  baterias(b,li,r,I,R){
    zJunto(li,I,1.6,0.55,(w,d)=>zRackBat(w,d,R));const k=I.v0>13?2:0,v=(I.v0+I.v1)/2;
    for(const du of [-1.9,0.3]){const u=(I.u0+I.u1)/2+du;freeAt(k?u+1.6:u,k?v+0.28:v-0.28,k,1.6,0.55,(w,d)=>zRackBat(w,d,R));}
    zVarios(3,R,1.6,0.55,1.92,(w,d)=>zRackBat(w,d,R));
  },
  tableros(b,li,r,I,R){zVarios(4,R,0.9,0.3,1.95,(w,d)=>zTablero(w,d,R));zMuro(R,1.4,1.3,0.76,w=>{const f=PF;fDesk(w,0.7,false,R);const p=pmap(0.48,0.78);PF={ou:p[0],ov:p[1],k:f.k};fOChair(C3(0x2e3034));});},
  taller(b,li,r,I,R){
    zJunto(li,I,1.9,0.75,(w,d)=>zBanco(w,d,R));zVarios(2,R,2.2,0.75,2.1,(w,d)=>zBanco(w,d,R));zMuro(R,1.8,0.42,1.65,w=>fGondola(w,R,true));zMuro(R,0.9,0.3,1.95,(w,d)=>zTablero(w,d,R));
  },
  bodega(b,li,r,I,R){zVarios(4,R,1.8,0.42,1.65,w=>fGondola(w,R,true));zMuro(R,1.2,0.5,1.85,w=>fLocker(w));}, // repuestos y artículos de aseo
  literas(b,li,r,I,R){ // seis personas donde un residente tenía una sola cama
    zJunto(li,I,2,0.95,(w,d)=>zLitera(w,d,R));zVarios(3,R,2,0.95,1.8,(w,d)=>zLitera(w,d,R));zMuro(R,1.6,0.5,1.85,w=>fLocker(w));
  },
  comedor(b,li,r,I,R){ // mesa del personal
    const T=C3(0x7a6a52);zCentro(I,1.8,2,()=>{const f=PF,at=(x,z,k)=>{PF=f;const p=pmap(x,z);PF={ou:p[0],ov:p[1],k:(f.k+k)%4};};at(0,0.6,0);fTable(1.8,0.8,0.75,T,TZ_OSC,R);for(const [x,z,k] of [[0.3,0,0],[1.05,0,0],[0.75,2,2],[1.5,2,2]]){at(x,z,k);fChair(T,null);}});
    zMuro(R,1.2,0.5,1.85,w=>fLocker(w));zMuro(R,0.9,0.45,0.9,(w,d)=>fCabinet(w,0.9,d,C3(0x9a9488)));
  },
  lavanderia(b,li,r,I,R){zVarios(4,R,0.62,0.62,0.9,zLavadora);zMuro(R,1.8,0.42,1.65,w=>fGondola(w,R,true));},
  monitoreo(b,li,r,I,R){zJunto(li,I,0.9,0.3,(w,d)=>zTablero(w,d,R));zMuro(R,2,1.3,2.3,w=>zPantallas(w,0.7,R),"c");zMuro(R,1.5,0.4,2,zArmero);zMuro(R,1.6,0.5,1.85,w=>fLocker(w));},
  guardia(b,li,r,I,R){zVarios(2,R,1.5,0.4,2,zArmero);zMuro(R,2,0.95,1.8,(w,d)=>zLitera(w,d,R));zMuro(R,1.6,0.5,1.85,w=>fLocker(w));zMuro(R,1.8,0.5,0.5,(w,d)=>fBench(w,d));}
};
/* qué es cada recinto. Departamentos: norponiente, nororiente, surponiente, suroriente · recintos en el orden de torreDepto:
   dormitorio, living, dormitorio, baño, cocina, recibidor, dormitorio chico (null: queda como residencia) */
const TORRE_USOS={
  1:{t:"hosp",pc:0xd9dfdc,zoc:0x8fa8a0,letras:["RECUPERACIÓN","QUIRÓFANO","CONSULTAS","FARMACIA"],d:[
    ["cama","recupera","cama",null,"esteriliza","espera","cama"],["esteriliza","quirofano","recupera",null,"esteriliza","espera","cama"],
    ["consulta","consulta","consulta",null,"esteriliza","espera","espera"],["farmacia","farmacia","farmacia",null,"esteriliza","espera","consulta"]]},
  4:{t:"nave",pc:0x9b9c94,zoc:0x5e686c,letras:["BATERÍAS","TALLER","PERSONAL","MONITOREO"],d:[
    ["tableros","baterias","baterias",null,"bodega","bodega","tableros"],["bodega","taller","taller",null,"bodega","taller","bodega"],
    ["literas","literas","literas",null,null,"comedor","literas"],["guardia","monitoreo","guardia",null,"lavanderia","comedor","lavanderia"]]}
};
// le da su uso a los recintos de un piso ya trazado (planTorre)
function torreUsar(L,k){
  const U=TORRE_USOS[k];if(!U)return;
  U.d.forEach((D,i)=>D.forEach((n,j)=>{const r=L.rooms[1+i*7+j];if(n){r.t=U.t;r.fn=ZONA[n];r.pc=U.pc;r.uso=n;}}));
}
/* ---- vestíbulo: el control por el que pasaban los residentes, y la fila del último helicóptero ---- */
function torreControl(y){
  const pie=(u,v)=>{PF={ou:u,ov:v,k:0};CY("cromo",0,0,0,0.15,0.03,TZ_ORO,12);CY("cromo",0,0.03,0,0.025,0.92,TZ_ORO,8);SPH("cromo",0,0.97,0,0.045,TZ_ORO,1);pcol(-0.08,-0.08,0.08,0.08,0.98);};
  // arco detector y mesa de revisión, al lado oriente de la entrada
  PF={ou:24.5,ov:20.6,k:0};for(const x of [0,1.35]){pb("lac",x,0,0,x+0.2,2.15,0.6,C3(0xb9bcb8));pb("dark",x+0.06,0.2,0.6,x+0.14,2,0.606,TZ_OSC);pcol(x,0,x+0.2,0.6,2.15);}pb("lac",0,2.15,0,1.55,2.45,0.6,C3(0xb9bcb8));pb("dark",0.4,2.22,0.6,1.15,2.38,0.606,TZ_OSC);
  PF={ou:26.5,ov:20.5,k:0};pb("met",0,0.72,0,1.5,0.78,0.7,TZ_MET);for(const x of [0.04,1.4])for(const z of [0.04,0.6])pb("met",x,0,z,x+0.06,0.72,z+0.06,TZ_OSC);for(const x of [0.12,0.82])RB("plas",x,0.78,0.12,x+0.55,0.88,0.58,0.03,C3(0x4a5258),{n:1});pcol(0,0,1.5,0.7,0.88);
  // fila con cordón, desde el ascensor
  for(let i=0;i<4;i++)pie(20.2,2.9+i*1.6);
  for(let i=0;i<3;i++){let a=[20.2,y+0.92,2.9+i*1.6];for(let j=1;j<=5;j++){const t=j/5,p=[20.2,y+0.92-Math.sin(t*Math.PI)*0.22,2.9+(i+t)*1.6];aseg("fab",a,p,0.035,C3(0x5a1f22));a=p;}acol(20.17,y+0.6,2.9+i*1.6,20.23,y+0.95,4.5+i*1.6);}
}
/* ---- letreros: un solo dibujo con todos los textos ---- */
// L: [texto, x, y, z (mundo), hacia dónde mira en z (1 o -1), ancho] · o: colores y letra
function letrerosMalla(L,o){
  const N=L.length,c=document.createElement("canvas"),H=64;c.width=512;c.height=H*N;const g=c.getContext("2d"),P=[],Q=[],V=[],X=[];
  L.forEach(([t,x,y,z,s,w],i)=>{
    g.fillStyle=o.fondo;g.fillRect(0,i*H,512,H);g.strokeStyle=o.borde;g.lineWidth=3;g.strokeRect(5,i*H+5,502,H-10);g.fillStyle=o.tinta;g.font=o.fuente;g.textAlign="center";g.textBaseline="middle";g.fillText(t,256,i*H+H/2+2,470);
    const h=w/8,b=P.length/3;for(const [a,e] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x+a*s*w/2,y+e*h/2,z);Q.push(0,0,s);V.push(a>0?1:0,1-(i+(e>0?0:1))/N);}X.push(b,b+1,b+2,b,b+2,b+3);});
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(P,3));G.setAttribute("normal",new THREE.Float32BufferAttribute(Q,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(V,2));G.setIndex(X);
  const T=new THREE.CanvasTexture(c);T.encoding=THREE.sRGBEncoding;T.anisotropy=4;const M=new THREE.Mesh(G,new THREE.MeshStandardMaterial({map:T,roughness:0.7,metalness:0.1}));M.name="letreros";return M;
}
function torreLetreros(){
  const L=[["SOLO RESIDENTES",0,3.35,-12.2,1,2.6]];
  for(const k in TORRE_USOS)TORRE_USOS[k].letras.forEach((t,i)=>L.push([t,[-12,12,-10.8,10.8][i],floorY(+k)+2.68,i<2?-1.6:1.6,i<2?1:-1,1.7]));
  L.push(["CLÍNICA PRIVADA",0,floorY(1)+2.9,1.6,-1,2.8],["SOLO PERSONAL",0,floorY(4)+2.9,1.6,-1,2.8]);
  return letrerosMalla(L.map(([t,x,y,z,s,w])=>[t,TW.x+x,y,TW.z+z,s,w]),{fondo:"#26241f",borde:"#8a7650",tinta:"#c9b88e",fuente:"600 34px Georgia,serif"});
}
