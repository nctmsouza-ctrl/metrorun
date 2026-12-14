/* Metrorunners · js/mundo/maipu-mercado-interior.js — el Mercado de Maipú por dentro (maipu-mercado.js): 128 puestos en hileras dobles con alero
   de teja, patio con escenario, jardineras de piedra con parrones rojos y pileta, cerchas blancas y nueve cocinerías. Según fotos de 2022;
   el reparto de los puestos es estimado. Casi todo quedó cerrado o vaciado. Script clásico. */
"use strict";
const MER_COC=[1,4,7]; // cocinerías que se pueden recorrer
const MER_AB={5:["verdura","CAJONES"],11:["greda","PUESTO DE GREDA"],18:["flores"],27:["carne","CARNICERÍA"],34:["greda"],41:["cosas","ARTESANÍA"],49:["verdura"],58:["cosas"],66:["flores"],73:["verdura","CAJONES"],80:["cosas"],88:["greda","PUESTO DE GREDA"],97:["carne"],104:["cosas","ARTESANÍA"],113:["verdura"],121:["flores","PUESTO DE FLORES"]};
// lista de puestos: i, esquina a, plano b del frente, lado al que mira
function merPuestos(){const o=[];let i=0;for(const a0 of MER.NAVES)for(const b0 of MER.HIL)for(const s of ["n","s"])for(let j=0;j<8;j++,i++){const q=MER_AB[i];o.push({i,a:a0+j*MER.MOD,b:s==="n"?b0:b0+6,s,k:q&&q[0],caja:q&&q[1]});}return o;}
// interior chico de un puesto; k = qué vendía
B_RUBROS.puesto={rotulo:"PUESTO",muro:0xa3905a,piso:["cer",0x9a8c6c],arma(w,d,y,R,F){const k=F.k,caj=(a,b,n)=>{for(let i=0;i<n;i++)orB("wood",a+i*0.02,b,a+0.5+i*0.02,b+0.36,y+i*0.28,y+i*0.28+0.26,cmul(BC.madera,0.7+R()*0.4));orCol(a,b,a+0.54,b+0.36,y,y+n*0.28);};
  if(k==="greda"){rbRepisa(0.1,d-0.45,0,w-0.2,y,R,0.1,0x7a5a38);for(let i=0;i<7;i++){const a=0.4+R()*(w-1),b=1+R()*(d-1.8);merTinaja(a,b,y,0.1+R()*0.1,R()<0.5);}for(let i=0;i<9;i++)merTinaja(0.3+i*(w-0.6)/9,d-0.28,y+0.92,0.07+R()*0.04,R()<0.3);}
  else if(k==="verdura"){for(let i=0;i<4;i++)orEn(0.2+i*0.72,d-0.9,0,y,()=>{lq("wood",[0,y+0.45,0],[0.66,y+0.45,0],[0.66,y+0.85,0.7],[0,y+0.85,0.7],BC.madera);orB("wood",0,-0.03,0.66,0,y,y+0.55,BC.maderaO);for(let j=0;j<4;j++)if(R()<0.4)acylL("plas",0.1+R()*0.45,y+0.5+R()*0.2,0.1+R()*0.3,0.05,0.07,7,C3([0x5a4a22,0x3e2c1c,0x6a3a1e][j%3]),true);orCol(0,-0.03,0.66,0.7,y,y+0.8);});caj(0.2,0.5,3);caj(w-0.8,0.6,2);}
  else if(k==="flores"){for(let i=0;i<8;i++){const a=0.4+(i%4)*0.75,b=d-0.5-Math.floor(i/4)*0.6;acylL("plas",a,y,b,0.15,0.34,10,C3([0x2c4a3a,0x3a3d40,0x5a3a2a][i%3]),false);for(let j=0;j<4;j++)aseg("plas",[a,y+0.2,b],[a+(R()-0.5)*0.4,y+0.6+R()*0.4,b+(R()-0.5)*0.4],0.015,C3(0x6a5c34));orCol(a-0.13,b-0.13,a+0.13,b+0.13,y,y+0.34);}caj(0.3,0.5,2);}
  else if(k==="carne"){orB("azu",0.06,d-0.12,w-0.06,d-0.104,y+0.6,y+2.1,BC.azulejo);orB("met",0.2,d-1.5,w-1.2,d-0.9,y,y+0.9,BC.blanco);orB("cromo",0.18,d-1.52,w-1.18,d-0.88,y+0.9,y+0.94,BC.metal);orCol(0.2,d-1.5,w-1.2,d-0.9,y,y+0.94);aseg("cromo",[0.3,y+2.1,d-0.4],[w-0.3,y+2.1,d-0.4],0.04,BC.metal);for(let i=0;i<7;i++){const a=0.5+i*0.36;aseg("cromo",[a,y+2.1,d-0.4],[a,y+1.85,d-0.4],0.016,BC.metal);aseg("cromo",[a,y+1.85,d-0.4],[a+0.06,y+1.8,d-0.42],0.016,BC.metal);}}
  else{rbRepisa(0.1,d-0.45,0,w-0.2,y,R,0.4,0x7a5a38);rbMesa(1.1,1.1,0.2,y,0x7a5a38,R()<0.5);caj(w-0.8,0.5,2);}}};
function* merDentro(){const C=MERC,{W,L,Y:y,PAT:P,HIL,MOD,NAVES,COC}=MER,R=aRand(321);for(const r of rectMinus(0.3,W-0.3,0.3,COC,[{a0:MSU.H[0],a1:MSU.H[2],y0:MSU.H[1],y1:MSU.H[3]}]))orPlano("cer",r[0],r[2],r[1],r[3],y+0.004,true,C.piso);B_ALTO=2.4;B_LETRA=0.4;
  // cerchas y columnas: las columnas bajan por el medio de cada hilera doble y por los bordes del patio
  const col=(a,b)=>{orB("met",a-0.13,b-0.13,a+0.13,b+0.13,y,8.6,C.fierro);orCol(a-0.13,b-0.13,a+0.13,b+0.13,y,8.6);},cer=(p,q,n)=>{const X=(t,h)=>[lerp(p[0],q[0],t),h,lerp(p[1],q[1],t)];aseg("met",X(0,7.3),X(1,7.3),0.12,C.fierro);aseg("met",X(0,8.55),X(1,8.55),0.12,C.fierro);for(let i=0;i<n;i++)aseg("met",X(i/n,i%2?7.3:8.55),X((i+1)/n,i%2?8.55:7.3),0.08,C.fierro);};
  for(const h of HIL){cer([0.4,h+3],[P[0]-0.3,h+3],12);cer([P[2]+0.3,h+3],[W-0.4,h+3],12);for(const a of [P[0]-0.3,P[2]+0.3])col(a,h+3);}for(const a of [P[0]-0.3,P[2]+0.3]){cer([a,0.5],[a,COC],20);col(a,COC-0.3);}yield;
  // puestos
  const todo=merPuestos(),dk=C3(0x2a2622);for(const a0 of NAVES)for(const b0 of HIL){const a1=a0+MOD*8,b1=b0+6,t=y+3;
    for(const a of [a0-0.12,a1])orBC("stuc",a,b0,a+0.12,b1,y,t,C.oliva);orBC("pint",a0-0.12,b0,a1+0.12,b1,t,t+0.08,dk);
    for(const [s,c,e] of [["n",b0,-1],["s",b1,1]]){const f=c-e*0.25;orB("stuc",a0,Math.min(c,f),a1,Math.max(c,f),y+B_ALTO,t,C.oliva);orCol(a0,Math.min(c,f),a1,Math.max(c,f),y+B_ALTO,t);for(let j=0;j<=8;j++)orBC("stuc",clamp(a0+j*MOD-0.11,a0,a1-0.22),Math.min(c,f),clamp(a0+j*MOD+0.11,a0+0.22,a1),Math.max(c,f),y,y+B_ALTO,C.oliva);
      // alero de teja con canes
      const A=[a0-0.3,t+0.3,c-e*0.9],B=[a1+0.3,t+0.3,c-e*0.9],D=[a1+0.3,y+2.55,c+e*0.75],E=[a0-0.3,y+2.55,c+e*0.75];if(e>0)muDoble("zinc",E,D,B,A,C3(0x8f7248),C.viga);else muDoble("zinc",D,E,A,B,C3(0x8f7248),C.viga);for(let a=a0;a<=a1+0.1;a+=MOD)aseg("wood",[a,y+2.95,c],[a,y+2.5,c+e*0.7],0.07,C.viga);}
    yield;}
  for(const p of todo){const F={tipo:p.k?"abierta":p.i%9===4?"tapiada":"cerrada",baja:p.k?0.12:1,cortina:[0x2c2c2e,0x3a3632,0x4a4038][p.i%3],rubro:"puesto",k:p.k,t0:p.a,t1:p.a+MOD},Q=aRand(3300+p.i);bFrente(p.s,p.b,p.a+0.11,p.a+MOD-0.11,y,F,Q);if(p.k){const n=p.s==="n";orEn(n?p.a:p.a+MOD,n?p.b+0.25:p.b-0.25,n?0:Math.PI,y,()=>bLocal(MOD,2.7,y,F,Q));}if(p.i%16===15)yield;}
  merPatio(R,y);yield;yield* merCocinerias(R,y);
  for(const [a0,a1] of [[0.6,30],[50,80]])for(const b0 of [3.3,12.2,21.2,30.2,40])orPapeles(a0,b0,a1,b0+2.6,y,16,R);}
function merPatio(R,y){const C=MERC,P=MER.PAT;
  // escenario: frente rojo, tablado oscuro y dos gradas
  orBC("wood",35,0.9,45,4.9,y,y+0.84,C.rojo);orB("marmol",34.9,0.8,45.1,5,y+0.84,y+0.9,C3(0x26282a));orCol(34.9,0.8,45.1,5,y+0.84,y+0.9);for(const i of [0,1])orBC("wood",45.1+i*0.35,2,45.45+i*0.35,3.6,y,y+0.6-i*0.3,C.rojo);orB("fab",37.6,0.33,42.4,0.37,y+1.5,y+3,C3(0x2a2f3a));
  // jardineras de piedra con parrón rojo
  for(const [a,b,t] of [[36.4,12.5,0],[43.4,17,0],[36.4,22.5,1],[43.4,28,0],[36.4,34,0]]){for(const r of [[-1.5,-1.5,1.5,-1.2],[-1.5,1.2,1.5,1.5],[-1.5,-1.2,-1.2,1.2],[1.2,-1.2,1.5,1.2]])orBC("conc",a+r[0],b+r[1],a+r[2],b+r[3],y,y+0.52,C.piedra);orPlano("pygra",a-1.2,b-1.2,a+1.2,b+1.2,y+0.42,true,C3(0x3a2e22));orCol(a-1.2,b-1.2,a+1.2,b+1.2,y,y+0.42);
    for(let i=0;i<5;i++){const u=a-0.9+R()*1.8,v=b-0.9+R()*1.8;aseg("plas",[u,y+0.42,v],[u+(R()-0.5)*0.3,y+0.8+R()*0.3,v+(R()-0.5)*0.3],0.02,C3(0x6a5c34));}
    const h=t?1.5:3.1;orB("wood",a-0.13,b-0.13,a+0.13,b+0.13,y+0.42,y+h,C.rojo);orCol(a-0.13,b-0.13,a+0.13,b+0.13,y+0.42,y+h);if(t){aseg("wood",[a+0.1,y+1.5,b],[a+2.6,y+0.15,b+0.7],0.24,C.rojo);continue;}
    for(const u of [-0.45,0.45]){orB("wood",a-1.7,b+u-0.06,a+1.7,b+u+0.06,y+2.8,y+2.98,C.rojo);orB("wood",a+u-0.06,b-1.7,a+u+0.06,b+1.7,y+2.98,y+3.14,C.rojo);}for(let i=0;i<7;i++)orB("wood",a-1.6+i*0.52,b-1.6,a-1.54+i*0.52,b+1.6,y+3.14,y+3.24,cmul(C.rojo,0.9));}
  // pileta cuadrada de piedra
  {const a0=36.4,a1=43.4,b0=43.2,b1=47.8;for(const r of [[a0,b0,a1,b0+0.4],[a0,b1-0.4,a1,b1],[a0,b0+0.4,a0+0.4,b1-0.4],[a1-0.4,b0+0.4,a1,b1-0.4]])orBC("conc",...r,y,y+0.75,C.piedra);orPlano("conc",a0+0.4,b0+0.4,a1-0.4,b1-0.4,y+0.06,true,C3(0x77766c));const a=39.9,b=45.5;acylL("conc",a,y,b,0.3,0.3,12,C3(0xb0a68e),true);acylL("conc",a,y+0.3,b,0.14,0.8,10,C3(0xb0a68e),false);acylL("conc",a,y+1.1,b,0.62,0.16,16,C3(0xb0a68e),true);orCol(a-0.5,b-0.5,a+0.5,b+0.5,y,y+1.26);}
  for(const [a,b] of [[33.6,10],[46.2,23],[33.6,29],[46.2,38]]){aseg("met",[a,y,b],[a,y+5,b],0.09,BC.metal);acylL("met",a,y+5,b,0.34,0.1,12,BC.grisO,true);orCol(a-0.08,b-0.08,a+0.08,b+0.08,y,y+4);}
  merTinaja(33.8,41,y,0.5,false);merTinaja(45.6,12,y,0.42,true);merBanca(39,9,0.1,y);merBanca(40.6,25,Math.PI,y);merBanca(38.4,31,0.2,y);tsBanca(33.2,16,1.57,3,y,true);
  orEscombro(40,38.6,2.6,1.7,y,0.9,26,R,[0xb7c0bc,0x8c9090,0xa8a89c]);for(let i=0;i<7;i++)orEn(34+R()*11,36+R()*6,R()*3,y,()=>lq("glass",[0,y+0.03,0.8],[1.6,y+0.05,0.7],[1.5,y+0.04,0],[0.1,y+0.1,0],BC.vidrio));orPapeles(32.5,6,47.5,42.5,y,60,R);
  alit(0xb4bab4,39.9,6.5,18,0.8);alit(0xb4bab4,39.9,6.5,34,0.8);alit(0xa8a288,16,5.5,22,0.6);alit(0xa8a288,65,5.5,22,0.6);}
function* merCocinerias(R,y){const C=MERC,{W,L,COC:q,P}=MER,[s0,s1]=P.s[0];B_ALTO=2.5;B_LETRA=0.4;const top=y+3.06,FW=7.6;
  orMuro("stuc","n",q,0.3,W-0.3,y,top,[[s0,s1,y,2.6],[74.4,75.4,y,2.3]],C.oliva,0.16);orBC("pint",0.3,q,W-0.3,L-0.3,top,top+0.1,C3(0x4a463c));
  // frente sur: nueve cocinerías, el paso y los baños
  orMuro("stuc","s",L,0.3,W-0.3,y,MER.H,[...Array.from({length:9},(_,i)=>[0.5+FW*i+0.3,0.5+FW*(i+1)-0.3,y,y+B_ALTO]),[s0,s1,y,y+B_ALTO]],C.oliva,B_G);
  for(let i=0;i<9;i++){const t0=0.5+FW*i,a=MER_COC.includes(i),F={tipo:a?"abierta":i%4===2?"tapiada":"cerrada",baja:a?0.1:1,cortina:0x6a6258,rubro:"soda",t0,t1:t0+FW,letrero:[[0x2a4a5c,0xb8b4a8,0],[0x5c3a2a,0xb8b4a8,0],[0x3a4a34,0xb8b4a8,0]][i%3]},Q=aRand(3500+i);B_LETRA=0.3;bFrente("s",L,t0+0.3,t0+FW-0.3,y,F,Q);if(a)orEn(t0+FW-0.1,L-B_G,Math.PI,y,()=>bLocal(FW-0.2,L-B_G-q-0.2,y,F,Q));yield;}
  for(const a of [s0-0.5,s1+0.35])orBC("stuc",a,q+0.16,a+0.15,L-B_G,y,top,C.oliva);orPlano("cer",s0-0.3,q,s1+0.3,L,y+0.006,true,C.piso);
  // baños: dos filas de casetas
  orPlano("cerb",s1+0.5,q+0.16,W-0.3,L-B_G,y+0.005,true,C3(0xb2aa9c));orCara("azu","w",W-0.31,q+0.2,L-0.3,y,y+2,BC.azulejo);for(let i=0;i<4;i++){const b=q+1.9+i*1.5;orBC("lac",W-2,b,W-0.32,b+0.05,y+0.15,y+2,C3(0x8a9490));orEn(W-0.36,b+0.75,-Math.PI/2,y,()=>{RB("porc",-0.2,0,-0.45,0.2,0.4,0.05,0.08,BC.blanco);RB("porc",-0.22,0.4,0.0-0.02,0.22,0.8,0.0+0.0+0.04,0.02,BC.blanco);orCol(-0.2,-0.45,0.2,0.05,y,y+0.45);});}
  orEn(s1+0.56,q+3,0,y,()=>{orB("marmol",0,0,0.55,3.2,y+0.8,y+0.86,BC.gris);for(let i=0;i<3;i++)RB("porc",0.08,0.72,0.2+i*1.05,0.48,0.87,0.75+i*1.05,0.05,BC.blanco);orB("espejo",0.005,0.2,0.01,1.9,y+1.1,y+1.9,C3(0xc8d0d2));orCol(0,0,0.55,3.2,y+0.6,y+0.87);});
  // mesas de la terraza
  for(let i=0;i<17;i++){const a=2.6+i*3.8,b=L+2.2+(i%2)*0.5,t=R()<0.4;rbMesa(a,b,R()*0.4,y,0x8a4a2c,t);if(!t){rbSilla(a-0.05,b-0.72,0,y,0x7a3a22,false);if(R()<0.5)rbSilla(a+1,b+0.1,1.8,y,0x7a3a22,true);}}}
