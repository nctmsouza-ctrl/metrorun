/* Metrorunners · js/mundo/maipu-municipalidad-recinto.js — lo que rodea la casa de la Alcaldía (Maipú real): el pabellón largo de teja, los dos
   juzgados, las oficinas grises, los galpones y bodegas, el estacionamiento sin autos y la Plaza Alcaldía con su arboleda.
   Fuentes (dic. 2026): plantas de OpenStreetMap y satélite (techos, colores, senderos, copas y palmas). Las fachadas y los interiores son
   estimados, salvo el patio de la Alcaldía (seis fotos de Wikimedia Commons, feb. 2025). El letrero verde de la esquina existe (foto de Wikimedia Commons, 2026); aquí va sin letras.
   La ex Medialuna, al poniente, queda vacía a propósito. Script clásico. */
"use strict";
LJ_SIN.push([226,395,-188,-24.5]); // aquí no van casas ni árboles genéricos
const REV=(n,t,p,w,y)=>Array.from({length:n},(_,i)=>[t+i*p,t+i*p+(w||1.4),y||1.35,(y||1.35)+1.15]);
// sala de atención de público: mesón con separaciones, bancas y números botados
B_RUBROS.atencion={rotulo:"ATENCIÓN DE PÚBLICO",muro:0xc6c4b0,piso:["cer",0x9c988c],arma(w,d,y,R,F){const V=bVano(F);rbMeson(0.1,d*0.5,0,w-1.5,y,0x8a7450,R,false);for(let a=1.5;a<w-1.8;a+=1.4)orB("glass",a,d*0.5+0.05,a+0.02,d*0.5+0.45,y+1,y+1.5,BC.vidrio);
  for(let i=0;i<Math.floor((w-1)/0.62);i++){const a=0.6+i*0.62,cae=R()<0.25;if(a<V[0]-0.3||a>V[1]+0.3)rbSilla(a,0.75,0,y,0x2f5a7a,cae);}rbEscritorio(0.5,d-1.5,0,y,R,0x9a8460);if(w>4.6)rbEscritorio(2.6,d-1.4,0.06,y,R,0x9a8460);for(let i=0;i<2;i++)tsKardex(w-0.1-i*0.5,d-0.12,Math.PI,y,R);}};
B_RUBROS.casino={rotulo:"CASINO",muro:0xc8b690,piso:["cerb",0xaaa498],arma(w,d,y,R){rbMeson(0.1,d-2.1,0,w-1.4,y,0x6a6f60,R,false);rbRefri(2.9,d-0.13,Math.PI,y,0xd4d4cc,R);for(let i=0;i<Math.floor((w-1)/1.9);i++){const t=R()<0.35;rbMesa(1+i*1.9,1.9,R()*0.2,y,0xb8a888,t);if(!t){rbSilla(0.95+i*1.9,1.2,0,y,0x7a3a2e,false);if(R()<0.6)rbSilla(1.05+i*1.9,2.65,3.14,y,0x7a3a2e,false);}}}};
B_RUBROS.bodegam={rotulo:"BODEGA MUNICIPAL",muro:0xa8a08c,piso:["conc",0x7c786e],arma(w,d,y,R){rbRepisa(0.1,d-0.45,0,w-0.3,y,R,0.35,0x7c8278);for(let i=0;i<5;i++){const a=0.4+i%3*0.7,b=0.8+Math.floor(i/3)*0.8;orB("caj",a,b,a+0.5,b+0.45,y,y+0.35+R()*0.15,cmul(C3(0x9a7a4e),0.8+R()*0.3));orCol(a,b,a+0.5,b+0.45,y,y+0.45);}
  for(let i=0;i<4;i++)aseg("wood",[w-0.25-i*0.09,y+0.03,1.3],[w-0.12-i*0.04,y+1.5,d-0.6+i*0.02],0.035,BC.madera);for(let i=0;i<3;i++)acylL("goma",w-0.6,y+i*0.17,0.8,0.32,0.16,12,BC.negro,true);orCol(w-0.9,0.5,w-0.3,1.1,y,y+0.51);}};
// macetero rojo de greda
function maceta(a,b,y){lq("plas",[a-0.2,y,b+0.2],[a+0.2,y,b+0.2],[a+0.26,y+0.4,b+0.26],[a-0.26,y+0.4,b+0.26],C3(0x9a3a26));lq("plas",[a+0.2,y,b+0.2],[a+0.2,y,b-0.2],[a+0.26,y+0.4,b-0.26],[a+0.26,y+0.4,b+0.26],C3(0x9a3a26));lq("plas",[a-0.2,y,b-0.2],[a-0.2,y,b+0.2],[a-0.26,y+0.4,b+0.26],[a-0.26,y+0.4,b-0.26],C3(0x84321f));lq("plas",[a+0.2,y,b-0.2],[a-0.2,y,b-0.2],[a-0.26,y+0.4,b-0.26],[a+0.26,y+0.4,b-0.26],C3(0x84321f));orPlano("plas",a-0.25,b-0.25,a+0.25,b+0.25,y+0.37,true,C3(0x3a2c20));for(let i=0;i<5;i++){const t=i*1.26;aseg("plas",[a,y+0.37,b],[a+Math.cos(t)*0.2,y+0.62,b+Math.sin(t)*0.2],0.02,C3(0x6a5f3a));}orCol(a-0.24,b-0.24,a+0.24,b+0.24,y,y+0.4);}
// pileta redonda de platos: n platos
function pileta(x,z,y,r,n,col){const m=18,P=(a,q,h)=>[x+Math.cos(a)*q,h,z+Math.sin(a)*q];for(let i=0;i<m;i++){const a=i/m*6.2832,b=(i+1)/m*6.2832,c=cmul(col,i%2?0.9:1.02);lq("conc",P(a,r,y+0.5),P(b,r,y+0.5),P(b,r-0.28,y+0.5),P(a,r-0.28,y+0.5),col);lq("conc",P(b,r,y+0.5),P(a,r,y+0.5),P(a,r,y),P(b,r,y),c);lq("conc",P(a,r-0.28,y+0.5),P(b,r-0.28,y+0.5),P(b,r-0.28,y),P(a,r-0.28,y),cmul(col,0.7));}
  let h=y;for(let i=0;i<n;i++){const q=r*[0.42,0.27,0.16][i],d=[0.95,0.5,0.35][i];acylL("conc",x,h,z,q*0.32,d,10,cmul(col,0.92),false);h+=d;const k=12;for(let j=0;j<k;j++){const a=j/k*6.2832,b=(j+1)/k*6.2832;lq("conc",P(b,q,h+0.12),P(a,q,h+0.12),P(a,q*0.35,h-0.05),P(b,q*0.35,h-0.05),cmul(col,0.9));lq("conc",P(a,q,h+0.12),P(b,q,h+0.12),P(b,q*0.25,h+0.04),P(a,q*0.25,h+0.04),cmul(col,0.75));}}acylL("conc",x,h,z,0.05,0.3,8,col,true);orCol(x-r*0.88,z-r*0.88,x+r*0.88,z+r*0.88,y,y+0.5);orCol(x-0.35,z-0.35,x+0.35,z+0.35,y,h);}
const RJ={id:308,x:368.1,z:-185.4,ang:0.092,W:23.4,L:22.2,ye:3.7,y1:6.3,LN:[7.9,6.8,14.9,15.6]}; // juzgado grande: techo en pirámide trunca con lucernario al centro
const REC=[
  // pabellón de teja, al poniente del parque: oficinas hacia el patio de los árboles rojos y hacia el parque
  {id:302,x:262,z:-91.8,ang:-0.016,W:11,L:61.5,v:2.5,ye:3.4,yc:6.3,techo:"b",limas:true,vuelo:0.8,col:0xcbcabf,zocalo:0x8c8a82,colT:0x8c4632,
    vanos:{w:REV(4,13.2,2.3).concat(REV(5,28.6,2.2),REV(4,48.6,3)),e:REV(5,2,2.4).concat(REV(5,23,2.4),REV(5,46,3)),s:REV(2,2,4.6,2.2),n:REV(1,7.6,3,1.6)},
    frentes:[{s:"w",t0:4.6,t1:12,d:5,tipo:"vitrina",puerta:3,rubro:"atencion",caja:[6.6,4,"civic"]},{s:"w",t0:22.8,t1:25.2,tipo:"tapiada"},{s:"w",t0:40.2,t1:45.6,d:5,tipo:"abierta",baja:0.15,rubro:"tramites",cortina:0x6a7068,caja:[4.4,3.2,"civic"]},
      {s:"e",t0:14.6,t1:21.4,d:5,tipo:"vitrina",puerta:2.6,rubro:"casino",caja:[1,4.2,"civilian"]},{s:"e",t0:36.4,t1:38.6,tipo:"tapiada"},{s:"e",t0:40,t1:44.6,d:5,tipo:"abierta",baja:0.2,rubro:"bodegam",cortina:0x7a6a50,caja:[3.2,3.4,"workshop"]}]},
  {id:303,x:255.9,z:-100.2,ang:-0.02,W:16,L:7.9,v:2.4,ye:3.3,yc:4.9,techo:"a",vuelo:0.5,col:0xc4bca4,zocalo:0x6a6258,colT:0x9a968c,vanos:{n:REV(4,2,3.4),w:REV(2,1.6,2.8)},frentes:[{s:"s",t0:0.8,t1:5.2,d:5.4,tipo:"abierta",baja:0.3,rubro:"tramites",cortina:0x77786e,caja:[3.6,3.4,"civic"]}]},
  // galpón largo de teja entre la ex Medialuna y los jardines: cerrado al poniente
  {id:304,x:299.2,z:-161.3,ang:0,W:7.4,L:52.4,v:2.6,ye:3.5,yc:5.2,techo:"b",vuelo:0.35,col:0xb8a888,zocalo:0x6a5648,colT:0x945844,vanos:{e:REV(5,3,3.2,1.8,1.7).concat(REV(6,27,3.2,1.8,1.7))},
    frentes:[{s:"e",t0:19.6,t1:25.4,d:6.4,tipo:"abierta",baja:0.25,rubro:"bodegam",cortina:0x5f6f6a,caja:[3.6,4.6,"workshop"]},{s:"e",t0:47.4,t1:50.6,tipo:"tapiada"}]},
  // oficinas grises en ele
  {id:305,x:308.4,z:-164.6,ang:0,W:14.5,L:8.9,v:2.5,ye:3.4,yc:5,techo:"a",vuelo:0.4,col:0xb9b6aa,zocalo:0x5f6462,colT:0x7c7f7c,vanos:{n:REV(2,9,2.6),s:REV(4,1.4,3.2),w:REV(2,1.8,3.2)},frentes:[{s:"n",t0:1.4,t1:7.6,d:6,tipo:"vitrina",puerta:2.4,rubro:"atencion",caja:[5.4,5,"civic"]}]},
  {id:306,x:322.95,z:-167.3,ang:0,W:11.4,L:16.5,v:2.5,ye:3.4,yc:5.4,techo:"b",vuelo:0.4,col:0xb4b1a6,zocalo:0x5f6462,colT:0x747874,vanos:{e:REV(2,1.4,2.6).concat(REV(2,11,2.4)),s:REV(3,1.4,3.2)},frentes:[{s:"e",t0:6.4,t1:8.6,tipo:"tapiada"}]},
  // centro de planchas al norte: sin información de qué es; va cerrado
  {id:307,x:336.2,z:-178.2,ang:0.02,W:20.6,L:18.6,v:2.6,ye:4.3,techo:"plano",col:0xa9aaa4,zocalo:0x5c6062,vanos:{s:REV(3,10.4,3,2,1.5),e:REV(4,2,4,2,1.5),w:REV(4,2,4,2,1.5)},frentes:[{s:"s",t0:3.4,t1:7,tipo:"cerrada",cortina:0x6c7678}]},
  {id:309,x:373.3,z:-147.3,ang:0.1,W:15.1,L:8.4,v:2.5,ye:3.3,yc:4.8,techo:"a",vuelo:0.5,col:0xc2b694,zocalo:0x6c5a48,colT:0x9c9484,vanos:{n:REV(2,8.6,3),s:REV(4,1.6,3.4),e:REV(2,1.6,3)},frentes:[{s:"n",t0:1.6,t1:6.8,d:6,tipo:"vitrina",puerta:1.6,rubro:"tramites",caja:[4.2,3.8,"civic"]}]},
  {id:310,x:339.4,z:-156.3,ang:0.005,W:18.8,L:4.6,v:2.2,ye:3.2,yc:4,techo:"a",vuelo:0.25,col:0x9a8c74,zocalo:0x5c5044,colT:0x8a6248,frentes:[{s:"s",t0:1.4,t1:4.8,tipo:"cerrada",cortina:0x6a6258},{s:"s",t0:7.4,t1:11,tipo:"cerrada",cortina:0x77705f},{s:"s",t0:13.6,t1:17,d:3.9,tipo:"abierta",baja:0.3,rubro:"bodegam",cortina:0x6a6258,caja:[2.4,2.4,"workshop"]}]},
  {id:311,x:345.2,z:-142.4,ang:0.01,W:25,L:5.4,v:2.3,ye:3.1,yc:4.1,techo:"a",vuelo:0.3,col:0xb2aa94,zocalo:0x5f584c,colT:0x93907f,vanos:{n:REV(6,1.6,3.8),s:REV(4,1.6,3.8)},frentes:[{s:"s",t0:18,t1:22,tipo:"tapiada"}]},
  {id:312,x:332,z:-111.7,ang:-0.02,W:16.6,L:10.3,v:2.4,ye:3.2,yc:4.9,techo:"a",vuelo:0.45,col:0xc9bfa2,zocalo:0x6a4c3a,colT:0x9a8f7c,vanos:{n:REV(3,2,4.4),s:REV(2,9.6,3.2),e:REV(2,2,3.6)},frentes:[{s:"s",t0:2,t1:6.4,d:6,tipo:"abierta",baja:0.1,rubro:"casino",cortina:0x6f5a44,caja:[2,5.4,"civilian"]}]},
  // ala norte de la casa de la Alcaldía: por aquí se entra de verdad (puerta al oriente y otra bajo el corredor poniente), con cocina adentro
  {id:313,x:303.4,z:-107.6,ang:0,W:10.4,L:6.48,Y:0.3,v:2.3,ye:3.2,yc:5.6,techo:"b",vuelo:0.55,col:0xd3bf95,zocalo:0xb9a67e,colT:0x34373a,vanos:{n:[[2,4,1.2,2.5],[6.4,8.4,1.2,2.5]],w:[[4.4,5.8,1.1,2.5]],e:[[0.7,2.4,1.1,2.5]]},
    frentes:[{s:"s",t0:5.45,t1:6.95,tipo:"paso"},{s:"e",t0:2.5,t1:3.9,tipo:"paso"},{s:"w",t0:2.6,t1:4,tipo:"paso"}],
    fuera(E){const K=MUC.marco,g=(s,c,v)=>{for(let i=0;i<=6;i++){const t=v[0]+(v[1]-v[0])*i/6;aseg("wood",orPt(s,c,t,v[2]),orPt(s,c,t,v[3]),i%3?0.028:0.07,K);}for(let i=0;i<=4;i++){const y=v[2]+(v[3]-v[2])*i/4;aseg("wood",orPt(s,c,v[0],y),orPt(s,c,v[1],y),i%4?0.028:0.07,K);}};
      for(const v of E.vanos.n)g("n",0.08,v);g("w",0.08,E.vanos.w[0]);g("e",10.32,E.vanos.e[0]);
      orB("met",10.4,4.5,10.43,5.3,1.75,2.25,C3(0x1c2740));orB("lac",10.43,4.6,10.435,5.2,1.86,1.89,C3(0xb0563e)); // placa azul, sin letras
      orEn(10.3,2.72,0.5,0,()=>{orB("wood",0,0,0.9,0.05,0.32,2.5,K);orB("glass",0.1,-0.005,0.8,0.055,0.8,2.38,BC.vidrio);orCol(0,0,0.9,0.06,0.3,2.5);});
      // corredor poniente: cielo de tablillas blancas con focos y dos pilares
      orB("pint",-2.2,0,0,6.4,2.75,2.83,C3(0xc9c6ba));muDoble("zinc",[-2.35,2.84,6.5],[0,3.1,6.5],[0,3.1,-0.1],[-2.35,2.84,-0.1],MUC.teja,MUC.alero);orCol(-2.2,0,0,6.4,2.75,3.1);for(const b of [0.1,6.1])orBC("stuc",-2.15,b,-1.9,b+0.25,0,2.75,C3(0xd3bf95));orBC("conc",-2.2,0,0,6.4,0,0.3,C3(0x6a6c6a));for(const b of [1.2,3.2,5.2])acylL("met",-1.1,2.7,b,0.09,0.05,10,BC.grisO,true);
      for(const b of [0.6,1.2,4.6,5.9])maceta(10.9,b,0.3);for(const b of [4.2,5.6])maceta(-0.35,b,0.3);},
    *dentro(E,R){const y=E.Y;orPlano("cerb",B_G,B_G,10.15,6.23,y+0.004,true,C3(0xb2aa9c));orMuro("pint","e",6.9,0.25,4.2,y,2.7,[[2.5,3.6,y,2.3]],MUC.dentro,0.1);orBC("pint",B_G,B_G,10.15,6.23,2.72,2.8,C3(0xb8b4a6));
      orEn(0.35,0.36,0,y,()=>{orB("lac",0,0,2.6,0.6,y,y+0.86,C3(0xb0a48c));orB("marmol",-0.02,-0.02,2.62,0.63,y+0.86,y+0.9,BC.gris);orB("cromo",0.9,0.12,1.5,0.5,y+0.895,y+0.905,BC.metal);orCol(0,0,2.6,0.62,y,y+0.9);});
      rbRefri(3.9,0.36,0,y,0xd8d8d2,R);rbMesa(2.6,5.2,0.3,y,0xb8a888,false);rbSilla(4,4.9,1,y,0x5a4632,true);rbSilla(8.2,0.8,0,y,0x3a5a7a,false);rbSilla(9,0.8,0.1,y,0x3a5a7a,false);orPapeles(1,1.4,9,5.4,y,14,R);yield;}}
];
/* ---- patio de la casa de la Alcaldía, según las fotos: pileta, reja verde, cañón antiguo, carro de madera y fierro, rocas con cactus ---- */
function alcaldiaPatio(R){const Y=0.15,V=C3(0x1f5c48);pileta(323,-94,Y,1.55,3,C3(0xa89c86));
  // reja verde baja y los dos fustes de fierro
  const reja=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/0.5);aseg("fierro",[x0,Y+0.92,z0],[x1,Y+0.92,z1],0.045,V);aseg("fierro",[x0,Y+0.2,z0],[x1,Y+0.2,z1],0.03,V);for(let i=0;i<=n;i++){const t=i/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);if(R()>0.12)aseg("fierro",[x,Y,z],[x,Y+(i%4?0.9:1.1),z],i%4?0.02:0.05,V);if(i<n&&i%2===0){const u=lerp(x0,x1,(i+1)/n),v=lerp(z0,z1,(i+1)/n);aseg("fierro",[x,Y+0.25,z],[u,Y+0.6,v],0.018,V);aseg("fierro",[u,Y+0.6,v],[x,Y+0.88,z],0.018,V);}}orCol(Math.min(x0,x1)-0.04,Math.min(z0,z1)-0.04,Math.max(x0,x1)+0.04,Math.max(z0,z1)+0.04,Y,Y+0.95);};
  reja(319.2,-99.4,326.8,-99.4);reja(327,-99.2,327,-96.2);reja(327,-92,327,-87.4);for(const z of [-95.9,-92.3]){acylL("met",327,Y,z,0.36,0.14,14,V,true);acylL("met",327,Y+0.14,z,0.29,1.1,14,cmul(V,0.9),false);acylL("met",327,Y+1.24,z,0.35,0.1,14,V,true);acylL("met",327,Y+1.34,z,0.24,0.16,14,V,true);orCol(326.7,z-0.3,327.3,z+0.3,Y,Y+1.45);}
  const rueda=(a,b,r,k)=>{const n=16,P=i=>[a,Y+r+Math.sin(i/n*6.2832)*r,b+Math.cos(i/n*6.2832)*r];for(let i=0;i<n;i++)aseg("wood",P(i),P(i+1),0.09,k);for(let i=0;i<12;i++){const t=i/12*6.2832;aseg("wood",[a,Y+r,b],[a,Y+r+Math.sin(t)*r,b+Math.cos(t)*r],0.045,k);}aseg("met",[a-0.12,Y+r,b],[a+0.12,Y+r,b],0.16,BC.negro);};
  // cañón: dos ruedas de rayos, eje y tubo, apuntando al sur
  orEn(321.5,-103.4,-0.5,0,()=>{const k=C3(0x5a3a26),t=C3(0x22303a);rueda(-0.62,0,0.62,k);rueda(0.62,0,0.62,k);aseg("wood",[-0.62,Y+0.62,0],[0.62,Y+0.62,0],0.12,k);aseg("met",[0,Y+0.8,-0.75],[0,Y+0.88,0.35],0.26,t);aseg("met",[0,Y+0.88,0.3],[0,Y+1.02,1.75],0.17,t);aseg("met",[0,Y+1,1.65],[0,Y+1.02,1.8],0.21,t);aseg("wood",[0,Y+0.62,0],[0,Y+0.05,-1.7],0.16,k);orCol(-0.75,-0.9,0.75,0.9,Y,Y+1.2);});
  // carro de comida oxidado, saqueado
  orEn(328.6,-105.4,0.25,0,()=>{const k=C3(0x6a3420),p=C3(0x54281a);orBC("met",0,0,2.2,3.6,Y+0.7,Y+0.8,p);orB("met",0,0,0.05,3.6,Y+0.8,Y+2.5,k);orB("met",0,0,2.2,0.05,Y+0.8,Y+2.5,k);orB("met",0,3.55,2.2,3.6,Y+0.8,Y+2.5,k);orB("met",2.15,0,2.2,3.6,Y+0.8,Y+1.6,k);orB("met",2.15,0,2.2,0.7,Y+1.6,Y+2.5,k);orB("met",2.15,2.9,2.2,3.6,Y+1.6,Y+2.5,k);orB("met",-0.1,-0.1,2.9,3.7,Y+2.5,Y+2.56,p);orB("wood",2.2,0.7,2.6,2.9,Y+1.55,Y+1.6,k);orCol(0,0,2.2,3.6,Y+0.8,Y+2.56);for(const a of [-0.12,2.32])rueda(a,2.6,0.52,C3(0x6e5a44));aseg("met",[1.1,Y+0.7,0],[1.1,Y+0.15,-1.3],0.07,BC.grisO);});
  // solera amarilla del estacionamiento y maceteros
  for(let i=0;i<9;i++)orBC("conc",326+i,-110.2,326.96+i,-110,Y,Y+0.16,i%3===1?C3(0x8a8060):C3(0xb09a34));for(const [x,z] of [[319.2,-104.2],[318.8,-105.2],[320.2,-100.6]])maceta(x,z,Y);
  // jardín de rocas con cactus columnares, al surponiente de la casa
  for(let i=0;i<30;i++){const t=i/30*6.2832,x=288+Math.cos(t)*(3.4+R()*0.6),z=-76+Math.sin(t)*(2.3+R()*0.5),s=0.22+R()*0.28;orEn(x,z,R()*3,0,()=>{const k=cmul(C3(0x8a8880),0.8+R()*0.3);lq("conc",[-s,Y,s],[s,Y,s],[s*0.6,Y+s*1.3,s*0.5],[-s*0.7,Y+s*1.1,s*0.4],k);lq("conc",[s,Y,s],[s,Y,-s],[s*0.5,Y+s*1.1,-s*0.6],[s*0.6,Y+s*1.3,s*0.5],cmul(k,0.85));lq("conc",[s,Y,-s],[-s,Y,-s],[-s*0.6,Y+s,-s*0.5],[s*0.5,Y+s*1.1,-s*0.6],cmul(k,0.7));lq("conc",[-s,Y,-s],[-s,Y,s],[-s*0.7,Y+s*1.1,s*0.4],[-s*0.6,Y+s,-s*0.5],cmul(k,0.85));lq("conc",[-s*0.7,Y+s*1.1,s*0.4],[s*0.6,Y+s*1.3,s*0.5],[s*0.5,Y+s*1.1,-s*0.6],[-s*0.6,Y+s,-s*0.5],k);});}
  for(const [x,z,h] of [[287,-76.6,3.2],[289.4,-75.6,4.6],[286.2,-75,2.2]]){const k=C3(0x4c6a4c),T=(a,b,c,d,e)=>{acylL("plas",a,b,c,d,e,8,k,true);};T(x,Y,z,0.15,h);for(const [q,u,e] of [[0.45,h*0.35,h*0.5],[-0.42,h*0.45,h*0.3]]){aseg("plas",[x,Y+u,z],[x+q,Y+u+0.2,z],0.2,k);T(x+q,Y+u+0.1,z,0.11,e);}orCol(x-0.2,z-0.2,x+0.2,z+0.2,Y,Y+h);}}
function recintoConstruir(){for(const E of REC)bEdificio(E);juzgadoConstruir();
  orFr(0,0,0);AS=ASTAT;ACH="@or10.4";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;recintoPatio();ACELL=-1;AS=null;ACH="";pyFr();recintoSuelo();}
/* ---- juzgado grande ---- */
function juzgadoConstruir(){const {W,L,ye,y1,LN}=RJ,Y=0.2,k=C3(0xc6b898),F=[{s:"e",t0:8.6,t1:13.2,tipo:"vitrina",puerta:1.7}],g=B_G;
  orEdificio({id:308,x:RJ.x,z:RJ.z,ang:RJ.ang,W,L,alto:8,kind:"ofi",dia:()=>0.7,botin:[{id:"ju-estrado",rotulo:"ESTRADO",a:1.7,b:7,y:Y+0.36,tabla:"civic"},{id:"ju-archivo",rotulo:"CUSTODIA",a:17,b:2,y:Y,tabla:"civic"}],
    lejos(){orFalso("e",W-g-0.02,8.8,13,Y,3,8,9401);},
    fuera(){B_ALTO=2.9;B_LETRA=0;const R=aRand(308),V=REV(5,1.6,4.3),VE=REV(2,1.8,3.2).concat(REV(2,14.8,3.2));
      orBC("conc",0,0,W,L,0,Y,BC.gris);for(const [s,c,t0,t1,v] of [["n",0,g,W-g,V],["s",L,g,W-g,V],["w",0,0,L,REV(4,2,5)],["e",W,0,L,VE]]){orMuro("stuc",s,c,t0,t1,Y,ye,s==="e"?[...v,[8.75,13.05,Y,Y+2.9]]:v,k,g);muVanos(s,c,v,[R()*4|0],R);const e=s==="e"||s==="s"?0.004:-0.004;for(const r of s==="e"?[[0,8.75],[13.05,L]]:[[t0,t1]])orCara("stuc",s,c+e,r[0],r[1],Y,0.75,C3(0x7a4c3a));}
      for(const f of F)bFrente(f.s,W,f.t0+0.15,f.t1-0.15,Y,f,R);
      // faldones: del alero al lucernario, por fuera y por dentro; el choque va en escalones
      const o=0.6,t=C3(0xa0604a),A=[-o,-o,W+o,L+o],yb=ye-0.15,q=(r,y)=>[[r[0],y,r[1]],[r[2],y,r[1]],[r[2],y,r[3]],[r[0],y,r[3]]],P=q(A,yb),Q=q(LN,y1);for(let i=0;i<4;i++){const j=(i+1)%4;muDoble("zinc",P[j],P[i],Q[i],Q[j],cmul(t,[0.86,0.95,1,0.9][i]),C3(0x6a5a48));aseg("zinc",P[i],Q[i],0.16,cmul(t,0.8));}
      const N=9;for(let i=0;i<N;i++){const u=i/N,v=(i+1)/N,r=A.map((a,j)=>lerp(a,LN[j],u)),s=A.map((a,j)=>lerp(a,LN[j],v)),h=lerp(yb,y1,v);for(const b of [[r[0],r[1],r[2],s[1]],[r[0],s[3],r[2],r[3]],[r[0],s[1],s[0],s[3]],[s[2],s[1],r[2],s[3]]])orCol(...b,h-0.5,h);}
      // lucernario: marcos, vidrio a medias y tapa
      for(const [s,c,a,b] of [["n",LN[1],LN[0],LN[2]],["s",LN[3],LN[0],LN[2]],["w",LN[0],LN[1],LN[3]],["e",LN[2],LN[1],LN[3]]]){const n=6;for(let i=0;i<n;i++){const u=a+(b-a)*i/n;if(R()>0.35)orCara("glass",s,c,u,a+(b-a)*(i+1)/n,y1,y1+0.9,BC.vidrio);aseg("met",orPt(s,c,u,y1),orPt(s,c,u,y1+0.9),0.06,BC.grisO);}if(s==="n"||s==="s")orCol(a,c-0.08,b,c+0.08,y1,y1+0.9);else orCol(c-0.08,a,c+0.08,b,y1,y1+0.9);}
      orBC("zinc",LN[0]-0.3,LN[1]-0.3,LN[2]+0.3,LN[3]+0.3,y1+0.9,y1+1.02,C3(0x5c6468));},
    dentro:function*(){const y=Y,R=aRand(318),H=3.3,K=C3(0xc9c3b0),tab=(s,c,t0,t1,v)=>orMuro("pint",s,c,t0,t1,y,H,v||[],K,0.12);
      orPlano("cer",g,g,W-g,L-g,y+0.004,true,C3(0x9a9486));orPlano("parq",g,4.2,7.6,18.2,y+0.008,true,C3(0x86643f));
      tab("e",7.8,4,18.4,[[9.6,12,y,2.5]]);tab("s",4.2,g,7.8);tab("s",18.4,g,7.8);tab("s",6.7,15,W-g,[[16.6,17.8,y,2.4]]);tab("s",15.8,15,W-g,[[19,20.2,y,2.4]]);yield;
      // cielo falso en todo lo que no es el patio de luz
      for(const r of [[g,g,W-g,LN[1]],[g,LN[3],W-g,L-g],[g,LN[1],LN[0],LN[3]],[LN[2],LN[1],W-g,LN[3]]])orBC("pint",...r,H,H+0.08,C3(0xb8b6aa));
      // patio de luz: bancas y el mesón de entrada
      tsBanca(9,7.4,0,4,y,false);tsBanca(12.4,13.2,0.2,3,y,true);tsBanca(8.5,14.8,-0.1,4,y,false);orEn(16.4,8.1,0,y,()=>{orB("wood",0,0,3,0.6,y,y+1.02,C3(0x6f5236));orB("wood",-0.04,-0.04,3.04,0.66,y+1.02,y+1.07,C3(0x86643f));orCol(0,0,3,0.62,y,y+1.07);});yield;
      // sala de audiencias: estrado alto al poniente, mesas de las partes y bancas del público
      orBC("wood",g,6.4,2.6,16,y,y+0.36,C3(0x5e4128));orBC("wood",1.9,9,2.4,13.4,y+0.36,y+1.4,C3(0x6f4a2c));orB("wood",1.8,8.9,2.5,13.5,y+1.4,y+1.46,C3(0x86643f));for(const b of [10,11.2,12.4])tsSilla(1.2,b,Math.PI/2,y+0.36,b===12.4);
      orB("met",g+0.01,10.6,g+0.04,11.8,2,3,C3(0x7a2c28));tsMesa(4.2,6.4,1.5,y,R);tsMesa(4.1,14.2,1.7,y,R);for(let i=0;i<3;i++)for(const b of [5,13.6])if(!(b>10&&i===0))orEn(5.4+i*0.8,b+(i===2?0.3:0),0,y,()=>{orB("wood",0,0,0.42,3.4,y+0.42,y+0.47,C3(0x7a5a38));orB("wood",0.4,0,0.44,3.4,y+0.5,y+0.9,C3(0x7a5a38));for(const z of [0.1,3.2])orB("wood",0.02,z,0.4,z+0.08,y,y+0.42,C3(0x5e4128));orCol(0,0,0.44,3.4,y,y+0.9);});yield;
      // custodia al norte (repisas con cajas) y oficina de actuarios al sur
      for(let i=0;i<4;i++)rbRepisa(15.6+i*1.5,0.7,0,1.4,y,R,0.55,0x8c8a7c);for(let i=0;i<5;i++)tsKardex(20+i*0.5,6.6,Math.PI,y,R);for(let i=0;i<3;i++){tsMesa(15.8+i*2.4,19.6,0,y,R);tsSilla(16.6+i*2.4,18.5,0.4*i,y,i===1);}
      orEscombro(3.6,20.4,2.6,1.3,y,1.4,24,R);orEscombro(4,2.2,2.6,1.4,y,1.5,24,R);alit(0xb9c0bc,11.4,3,11,0.6);alit(0xa8a48c,4.6,2.6,11,0.35);orPapeles(1,5,22,17,y,60,R);orPapeles(15.4,16.4,22.6,21.6,y,26,R);}});}
/* ---- patio de estacionamiento, sin autos, y lo que hay en el parque ---- */
function recintoPatio(){const R=aRand(330),Y=0.15,L=C3(0xb9b5a6),Q=Y+0.026,raya=(x,z,l)=>{for(let i=0;i<4;i++)if(R()>0.14)orPlano("pint",x-0.05,z+l*i/4,x+0.05,z+l*(i+1)/4,Q,true,cmul(L,0.7+R()*0.3));},rayaH=(x,z,l)=>{for(let i=0;i<4;i++)if(R()>0.14)orPlano("pint",x+l*i/4,z-0.05,x+l*(i+1)/4,z+0.05,Q,true,cmul(L,0.7+R()*0.3));};
  for(let i=0;i<=11;i++)raya(301.4+i*2.6,-182.6,4.6);for(let i=0;i<=12;i++)raya(341+i*2.4,-149.6,4.4);for(let i=0;i<=8;i++)rayaH(329.6,-144+i*2.6,4.4);for(let i=0;i<=10;i++)raya(350+i*2.6,-132.6,4.2);
  for(let i=0;i<11;i++)if(R()>0.15)orBC("conc",302+i*2.6,-182.9,303.7+i*2.6,-182.75,Y,Y+0.13,BC.gris);
  // barrera de la entrada por Primera Transversal, levantada, y la caseta del guardia
  orBC("met",388.2,-126.6,388.6,-126.2,Y,Y+1.05,C3(0xa88a34));aseg("met",[388.4,Y+0.95,-126.4],[388.4,Y+4.2,-124.2],0.09,C3(0xb8b4a8));orBC("stuc",384,-117.6,386.4,-115,Y,Y+2.4,C3(0xc4bca4));orB("zinc",383.6,-118,386.8,-114.6,Y+2.4,Y+2.52,C3(0x7c7f7c));orB("dark",386.4,-117.2,386.42,-115.4,Y+1.1,Y+2,BC.negro);orB("wood",384.9,-115,385.7,-114.97,Y,Y+2,MUC.madera);
  // letrero verde de la esquina, sin letras, agujereado
  for(const x of [381.6,384.8])orBC("met",x-0.05,-31.05,x+0.05,-30.95,Y,Y+3.6,BC.grisO);orBC("lac",381.1,-30.95,385.3,-30.9,Y+1.7,Y+3.7,C3(0x2c6a44));for(const r of [[381.2,1.8,385.2,1.86],[381.2,3.54,385.2,3.6],[381.2,1.86,381.26,3.54],[385.14,1.86,385.2,3.54]])orB("lac",r[0],-30.9,r[2],-30.89,Y+r[1],Y+r[3],BC.blanco);orB("lac",382.9,-30.9,383.5,-30.89,Y+2.4,Y+3.05,C3(0x7a2c28));
  alcaldiaPatio(R);
  // puentecito blanco sobre el cauce seco del parque
  {const x0=332.4,x1=341,zc=-57.6,n=8,y=t=>Y+0.06+Math.sin(t*Math.PI)*0.75,B=C3(0xc8c5b8);for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,a=lerp(x0,x1,t),b=lerp(x0,x1,u);lq("wood",[a,y(t),zc+0.8],[b,y(u),zc+0.8],[b,y(u),zc-0.8],[a,y(t),zc-0.8],C3(0x8a7a60));orCol(a,zc-0.8,b,zc+0.8,Y-0.1,(y(t)+y(u))/2);
    for(const q of [-0.8,0.8]){aseg("wood",[a,y(t)+0.95,zc+q],[b,y(u)+0.95,zc+q],0.08,B);aseg("wood",[a,y(t)+0.5,zc+q],[b,y(u)+0.5,zc+q],0.05,B);aseg("wood",[a,y(t)-0.1,zc+q],[a,y(t)+0.98,zc+q],0.08,B);orCol(a,zc+q-0.05,b,zc+q+0.05,Y,y(t)+0.98);}}}
  // bancas de fierro y madera, algunas volcadas
  for(const [x,z,g] of [[296,-62,0.3],[318,-47,-0.4],[326,-74,1.4],[351,-66,2],[308,-76,0],[345,-40,0.1],[288,-44,1.5],[362,-84,-0.8]])orEn(x,z,g,Y,()=>{if(R()<0.3){for(let i=0;i<4;i++)orB("wood",0,i*0.13,1.7,i*0.13+0.1,Y+0.02,Y+0.05,BC.maderaO);return;}for(let i=0;i<4;i++)orB("wood",0,i*0.12,1.7,i*0.12+0.1,Y+0.42,Y+0.46,BC.madera);for(let i=0;i<3;i++)orB("wood",0,-0.06,1.7,-0.02,Y+0.55+i*0.13,Y+0.65+i*0.13,BC.madera);for(const u of [0.15,1.5]){orB("met",u,0,u+0.05,0.46,Y,Y+0.42,BC.negro);orB("met",u,-0.02,u+0.05,0,Y+0.42,Y+0.95,BC.negro);}orCol(0,-0.06,1.7,0.5,Y,Y+0.9);});}
// [x, z, alto, tipo]: copas del satélite; tipo 0 ancho, 1 cerrado y oscuro, 2 seco
const MU_ARB=[[285,-96,14,1],[283,-84,13,1],[287,-73,15,1],[297,-70,13,0],[283,-60,14,1],[291,-55,12,0],[285,-40,12,1],[296,-38,11,2],[303,-63,14,1],[306,-55,13,0],[312,-69,14,1],[318,-60,12,0],[322,-84,15,1],[336,-85,15,1],[343,-92,13,1],[331,-79,12,0],[341,-76,14,1],[349,-84,14,0],[350,-74,13,2],[346,-60,14,1],[353,-56,15,0],[341,-47,13,1],[333,-38,12,0],[346,-35,14,1],[354,-43,13,0],[358,-33,14,1],[365,-40,13,1],[362,-51,15,0],[370,-57,14,1],[363,-66,14,1],[372,-69,15,0],[378,-77,13,1],[371,-82,14,0],[376,-91,13,1],[383,-86,12,0],[375,-46,12,2],[373,-33,13,0],[366,-93,12,1],[355,-96,13,0],[358,-88,12,2],[318,-38,10,2],[309,-32,11,0],
  // jardines entre el galpón de teja y las oficinas, y patio de los árboles rojos
  [311,-148,14,1],[319,-146,13,1],[312,-139,14,0],[320,-132,13,1],[311,-128,13,0],[324,-124,10,2],[354,-108,14,1],[362,-112,12,0],[353,-116,13,1],[250,-82,10,0],[252,-74,10,0],[249,-63,9,0],[251,-55,10,0],[253,-46,10,2],[250,-36,9,0],[280,-68,9,1],[279,-50,9,1],[378,-188,9,1],[340,-186,9,1]];
function recintoSuelo(){const Y=0.15,R=aRand(331),T=(k,P,h,c)=>pzPiso(k,P,Y+h,c),caja=(k,a,b,c,d,h,q)=>T(k,[[a,c],[b,c],[b,d],[a,d]],h,q),A=0x47494c;
  // asfalto del patio en piezas que no se enciman, tierra de jardín y gravilla
  caja("PZ_ASF",296.4,335.8,-187,-168,0.016,A);caja("PZ_ASF",334.8,338.6,-168,-118,0.016,A);caja("PZ_ASF",328.6,334.8,-149.6,-118,0.016,A);caja("PZ_ASF",338.6,372.2,-151,-143,0.016,A);caja("PZ_ASF",338.6,345,-143,-118,0.016,A);caja("PZ_ASF",345,391,-133,-123.6,0.016,A);caja("PZ_ASF",370.6,372.6,-143,-133,0.016,A);
  caja("G",345,391,-123.6,-119.6,0.018,0x5f6a42);caja("G",345.6,370,-136.4,-133.4,0.018,0x5f6a42);caja("G",307,328,-150,-109,0.014,0x565f3c);caja("G",246.2,261.2,-91,-29,0.014,0x6a5c42);caja("PZ_ASF",302,318.6,-86.8,-81,0.02,0x8a8070);caja("PZ_HOR",318.4,334.6,-109.9,-99.5,0.018,0x8f8a80);caja("PZ_HOR",327.2,334.6,-99.5,-87.4,0.018,0x8c7a70);caja("G",318.4,327,-99.3,-88.6,0.016,0x5f6a42);
  caja("G",334.2,339.2,-74,-44,0.02,0x4f4a38); // cauce seco bajo el puente
  for(let i=0;i<36;i++){const x=298+R()*40,z=-186+R()*17;pzMancha(R()<0.6?0:1,Math.min(x,334),Y+0.03,z,1+R()*2.4,1+R()*2.4,R()*6,R()<0.7?0x1d1c1b:0x3a3026);}
  let s=3310;for(const [x,z,h,t] of MU_ARB)pzArbol(x,z,h,t,Y+0.002,s++);
  for(const [x,z,h] of [[298.6,-96,17],[295,-87,18],[292,-80,15],[316.6,-83,16],[337,-97,14]])pzConifera(x,z,h,Y+0.002,s++);
  for(const [x,z,h] of [[303,-43,8],[316,-118,9],[322,-139,10],[374,-156,8],[388,-137,8],[350,-125.6,7],[369,-124.6,7],[281,-82,7]])pzPalma(x,z,h,Y+0.005,s++);
  for(const [x,z] of [[300,-84],[330,-66],[349,-48],[289,-32],[326,-110],[364,-75]])pzFarolito(x,z,x===300);
  for(let i=0;i<150;i++){const t=R(),x=t<0.7?278+R()*104:t<0.85?308+R()*19:247+R()*13,z=t<0.7?-84+R()*54:t<0.85?-149+R()*38:-90+R()*58;if(x>300&&x<321&&z<-78||Math.abs(z+57.6)<1.2&&x>331&&x<343)continue;pzMata(x,Y+0.02,z,0.5+R()*1.1,0.25+R()*0.6,R()<0.45?0xb0a070:R()<0.5?0x7c8f5c:0x94a072);}}
