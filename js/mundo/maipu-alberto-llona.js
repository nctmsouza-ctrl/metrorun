/* Metrorunners · js/mundo/maipu-alberto-llona.js — los locales de Alberto Llona (siluetas 51 a 56 de la Plaza de Maipú real), nivel B.
   Fuentes (dic. 2026): satélite (techos, largos de sombra para los altos) y lo que asoma del edificio 54 en la foto de la oficina de pagos.
   La ficha les daba dos pisos; la sombra y la foto muestran uno solo. La silueta 51 pisaba la vereda: va donde la muestra el satélite.
   51: hilera de locales con techo de zinc rojizo. 54: oficina baja de pilares negros, reja de palillos y lucarnas. 52, 53, 55 y 56: bodegas. Script clásico. */
"use strict";
const ALL=[
  {id:51,x:182.2,z:-116,ang:0.0434,W:9.6,L:41.2,ye:3.75,yc:5.3,techo:"b",vuelo:0.45,col:0xd3cdbd,zocalo:0x6c4a3c,colT:0x9a6a54,frentes:[
    {s:"w",t0:0.6,t1:6.2,d:7,tipo:"vitrina",puerta:0.5,rubro:"libreria",letrero:[0x2f5a7a,0xd8d4c4],caja:[4.6,5.6,"civilian"],luz:true},
    {s:"w",t0:6.6,t1:11.4,tipo:"cerrada",cortina:0x7a8a86,letrero:[0xc9c2ae,0x7a3a30]},
    {s:"w",t0:11.8,t1:17.8,d:8,tipo:"abierta",rubro:"soda",toldo:0x8a2f2a,letrero:[0x8a2f2a,0xe0d6b8],caja:[5.4,5.3,"civilian"]},
    {s:"w",t0:18.2,t1:22.6,d:6.6,tipo:"vitrina",rubro:"peluqueria",letrero:[0xd8d2c8,0,0x7c2f4a],marco:0xb8b6ae},
    {s:"w",t0:23,t1:27.6,tipo:"tapiada",letrero:[0x3c4a44,0xb9b09a]},
    {s:"w",t0:28,t1:33.8,d:8,tipo:"abierta",baja:0.35,rubro:"almacen",cortina:0x9a8a5e,letrero:[0xc79a2e,0x6a2420],caja:[5.2,7,"civilian"],luz:true},
    {s:"w",t0:34.2,t1:40.4,tipo:"cerrada",cortina:0x8c9296,letrero:[0xd9d5c9,0x2f6a4a]}],
   fuera(E,R){ // pilastras entre locales, la mansarda que asoma del techo y la muralla del fondo de los patios
     for(const b of [0.3,6.4,11.6,18,22.8,27.8,34,40.8])orB("stuc",-0.1,b-0.18,0,b+0.18,0.2,3.6,C3(0xb9b09c));
     orBC("stuc",1.4,16.4,3.6,18.6,4.1,5.5,C3(0xc9c2b2));orB("zinc",1.2,16.2,3.8,18.8,5.5,5.6,C3(0x9a6a54));orB("dark",1.38,16.9,1.4,18.1,4.6,5.2,BC.negro);
     for(const b of [4,26,37]){orB("met",6.8,b,7.7,b+0.8,4.5,5.3,BC.metal);acylL("met",7.25,5.3,b+0.4,0.28,0.03,12,BC.grisO,true);}
     bMedianera(9.6,20.9,19,27.4,3.3,0xc2bcae,R);}},
  {id:54,x:180.39,z:-129.75,ang:0.0637,W:23,L:8.9,v:2.35,ye:3,yc:4.5,techo:"a",vuelo:0.5,col:0xdcdad2,zocalo:0x8c8a84,colT:0x9c7a64,frentes:[
    {s:"w",t0:0.5,t1:2.7,tipo:"ventana"},{s:"w",t0:5.6,t1:8.4,tipo:"ventana"},
    {s:"s",t0:2.2,t1:9.6,d:8.3,tipo:"vitrina",puerta:3.1,rubro:"tramites",letrero:[0x23262a,0xb9b9b4],marco:0x1e1f22,caja:[6.6,7.2,"civic"],luz:true},
    {s:"s",t0:10.4,t1:15.4,tipo:"cerrada",cortina:0x4a4d50},{s:"s",t0:16,t1:22.2,d:8.3,tipo:"vitrina",puerta:0.4,rubro:"vacio",marco:0x1e1f22}],
   fuera(E,R){const N=C3(0x1f2430); // portal de madera negra al poniente, ocho lucarnas de ladrillo en la cumbrera, equipos de aire al norte
     for(const b of [0.15,3,5.9,8.75])orBC("wood",-1.45,b-0.09,-1.27,b+0.09,0,b<1||b>8?2.6:3.5,N);
     const T={L:8.9,ye:3,yc:4.5,vuelo:0.5};for(const [p,q] of [[0,4.45],[4.45,8.9]]){aseg("wood",[-1.36,orAguaY(T,p)-0.2,p],[-1.36,orAguaY(T,q)-0.2,q],0.26,N);lq("zinc",[-1.55,orAguaY(T,p)+0.04,p],[-1.55,orAguaY(T,q)+0.04,q],[-0.45,orAguaY(T,q)+0.04,q],[-0.45,orAguaY(T,p)+0.04,p],C3(0x9c7a64));}
     orB("wood",-1.4,0.1,-1.32,8.8,2.5,2.62,N);
     for(let i=0;i<8;i++){const a=3.1+i*2.35;orBC("brick",a,4.1,a+0.6,4.8,4.4,5.05,C3(0x7a3a30));orB("zinc",a-0.08,4,a+0.68,4.9,5.05,5.1,C3(0x4a2a24));}
     for(let i=0;i<7;i++){const a=11.6+i*1.65;orB("met",a,0.25,a+0.85,0.6,3.25,3.9,BC.blanco);acylL("met",a+0.43,3.58,0.2,0.02,0.01,6,BC.grisO,true);orB("met",a+0.12,0.235,a+0.62,0.25,3.32,3.82,BC.grisO);}
     orBC("stuc",23,1,28.9,8.9,0,3.1,C3(0xc6c2b8));orB("memb",22.9,0.9,29,9,3.1,3.2,C3(0x8c8880));orB("met",25,8.9,26.1,8.94,0.2,2.3,C3(0x5a3a30));
     // el paso entre la oficina y Tesorería, cerrado con plancha
     orBC("zinc",0.6,-2.1,0.66,-0.02,0,2.3,C3(0x7c8078));}},
  {id:53,x:192.6,z:-105.4,ang:0.0434,W:7.2,L:10.4,ye:4,yc:5.4,techo:"b",vuelo:0.35,col:0xbfb8a8,colT:0x8e6a58,frentes:[{s:"e",t0:1.2,t1:5.4,d:5.5,tipo:"abierta",baja:0.4,rubro:"ferreteria",cortina:0x6a7278,caja:[1.2,4.6,"workshop"]},{s:"e",t0:6,t1:9.6,tipo:"cerrada",cortina:0x6a7278}]},
  {id:52,x:192.9,z:-83,ang:0.0434,W:6.4,L:6.4,ye:3.5,techo:"plano",col:0xc6bfae,frentes:[{s:"e",t0:1.4,t1:4.6,tipo:"cerrada",cortina:0x8a7a5a}],
   fuera(E,R){orBC("met",0.8,0.8,3.6,3.2,2.9,3.9,BC.metal);for(let i=0;i<6;i++)acylL("met",1.2+i%3*0.95,3.9,1.4+Math.floor(i/3)*1.1,0.4,0.05,14,BC.grisO,true);}},
  // casetas de la vereda sur: la de 5 de Abril y la que queda a la sombra de la oficina del agua
  {id:55,x:185.3,z:-13.8,ang:0.017,W:4.4,L:2.2,Y:0.18,ye:3.2,techo:"plano",col:0x8c9aa0,mat:"met",frentes:[]},
  {id:56,x:188.4,z:-23.7,ang:0.0364,W:6.3,L:4.3,ye:3.2,techo:"plano",col:0xb8b2a4,frentes:[{s:"s",t0:1.2,t1:5,tipo:"cerrada",cortina:0x7a4a3a}]}
];
// volumen ciego de atrás: muro, techo de plancha y unas latas sueltas
function bMedianera(a0,b0,a1,b1,h,col,R){orBC("stuc",a0,b0,a1,b1,0,h,C3(col));orB("zinc",a0+0.01,b0-0.15,a1+0.15,b1+0.15,h,h+0.08,C3(0xa39a8c));for(let i=0;i<3;i++){const a=a0+1+R()*(a1-a0-3),b=b0+0.6+R()*(b1-b0-2);orEn(a,b,R(),0,()=>lq("zinc",[0,h+0.1,1.4],[0.8,h+0.12,1.4],[0.8,h+0.2+R()*0.2,0],[0,h+0.1,0],C3(0x8a7a6a)));}}
function albertoLlonaConstruir(){for(const E of ALL)bEdificio(E);}
