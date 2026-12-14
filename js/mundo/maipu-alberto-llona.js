/* Metrorunners · js/mundo/maipu-alberto-llona.js — los locales de Alberto Llona (siluetas 51 a 56 de la Plaza de Maipú real), nivel B.
   Fuentes (dic. 2026): satélite (techos, largos de sombra para los altos) y lo que asoma del edificio 54 en la foto de la oficina de pagos.
   y Street View de mayo de 2025. La silueta 51 pisaba la vereda: va donde la muestra el satélite.
   51: oficina pública baja de ladrillo pintado blanco, con rejas en las ventanas y acceso de fierro azul. 54: oficina baja de pilares blancos, palillos y lucarnas. 52, 53, 55 y 56: bodegas. Script clásico. */
"use strict";
const ALAZ=C3(0x1b3870); // azul de los fierros de la cuadra
const ALL=[
  {id:51,x:182.2,z:-116,ang:0.0434,W:9.6,L:41.2,v:2.35,ye:3.1,yc:4.7,techo:"b",vuelo:0.5,col:0xe2e0d8,zocalo:0xaaa69c,colT:0xa39a84,palo:0x23262b,huecos:[[-0.5,9.3,5.6,10.1]],
   vanos:{w:[[1.6,3.4,1.15,2.3],[6.4,7.6,1.25,2.3],[8,10,1.25,2.3],[12.3,14.5,1.25,2.3],[16,17.2,1.25,2.3],[18.2,20,1.25,2.3],[27.6,29.6,1.25,2.3],[30.2,31,1.4,2.3],[32.8,35,1.25,2.3],[38.6,40.6,1.25,2.3]]},frentes:[
    {s:"w",t0:4.65,t1:6.05,i0:0.4,i1:11,d:8.4,tipo:"abierta",baja:0,rubro:"tramites",caja:[7.4,6.4,"civic"],luz:true},
    {s:"w",t0:21.4,t1:25.1,i0:15.4,i1:26.6,d:8.4,tipo:"abierta",baja:0,rubro:"atencion",caja:[8.6,6.2,"civic"],luz:true}],
   fuera(E,R){ // hastial de la punta norte, reja azul del acceso, bolardos de la vereda y la muralla del fondo
     const T={L:5.5,ye:3.1,yc:4.35,vuelo:0.35},k=C3(E.col);orTecho(T,-0.55,2.7,[],C3(0xa39a84),C3(0x8f8772),C3(0x6a6258));for(let i=0;i<10;i++){const p=T.L*i/10,q=T.L*(i+1)/10;muTri("stuc",[-0.01,3.05,p],[-0.01,3.05,q],[-0.01,orAguaY(T,q),q],[-0.01,orAguaY(T,p),p],k);}
     for(const [p,q] of [[-0.35,2.75],[2.75,5.85]])aseg("wood",[-0.55,orAguaY(T,p)-0.05,p],[-0.55,orAguaY(T,q)-0.05,q],0.14,C3(0x3a424c));
     orB("conc",-0.5,21.3,-0.005,25.2,2.6,2.72,C3(0xc9c6bc));orEn(-0.12,21.55,Math.PI/2*-1,0,()=>hojaRecta(1.7,2.25,ALAZ));orEn(-0.12,24.95,-2.75,0,()=>hojaRecta(1.7,2.25,ALAZ));
     for(let i=0;i<13;i++){const b=1.2+i*3.2;if(i===5)orEn(-6.3,b,0.8,0,()=>orBC("conc",0,0,0.75,0.26,0.15,0.41,C3(0xc9c7c0)));else{acylL("conc",-6.4,0.15,b,0.13,0.7,12,C3(0xc9c7c0),true);orCol(-6.53,b-0.13,-6.27,b+0.13,0.15,0.85);}}
     orB("met",5.4,12,6.3,12.9,4.3,5.1,BC.metal);bMedianera(9.6,20.9,19,27.4,3.1,0xc2bcae,R);
     // portón de aspa azul entre la oficina baja y esta hilera: una hoja quedó abierta
     orEn(-0.4,-0.35,Math.PI/2,0,()=>hojaAspa(0,0,0,2.1,1.9,ALAZ));orEn(-0.2,-4.35,0.35,0,()=>hojaAspa(0,0,0,2.1,1.9,ALAZ));}},
  {id:54,x:180.39,z:-129.75,ang:0.0637,W:23,L:8.9,v:2.35,ye:3,yc:4.5,techo:"a",vuelo:0.5,col:0xdcdad2,zocalo:0x8c8a84,colT:0x9c7a64,frentes:[
    {s:"w",t0:0.5,t1:2.7,tipo:"ventana"},{s:"w",t0:5.6,t1:8.4,tipo:"ventana"},
    {s:"s",t0:2.2,t1:9.6,d:8.3,tipo:"vitrina",puerta:3.1,rubro:"tramites",letrero:[0x23262a,0xb9b9b4],marco:0x1e1f22,caja:[6.6,7.2,"civic"],luz:true},
    {s:"s",t0:10.4,t1:15.4,tipo:"cerrada",cortina:0x4a4d50},{s:"s",t0:16,t1:22.2,d:8.3,tipo:"vitrina",puerta:0.4,rubro:"vacio",marco:0x1e1f22}],
   fuera(E,R){const N=C3(0x26365c); // portal de pilares blancos y frontón azul al poniente, ocho lucarnas de ladrillo en la cumbrera, equipos de aire al norte
     for(const b of [0.15,3,5.9,8.75])orBC("stuc",-1.31,b-0.14,-1.05,b+0.14,0,b<1||b>8?2.6:3.5,C3(0xe0ded6));
     for(const a of [-3.3,-2.5]){for(const y of [0.6,1.05])aseg("met",[a,y,0.4],[a,y,8.2],0.05,C3(0xc9a227));for(const b of [0.4,3,5.6,8.2])aseg("met",[a,0.1,b],[a,1.05,b],0.05,C3(0xc9a227));orCol(a-0.04,0.4,a+0.04,8.2,0.15,1.05);} // barandas amarillas de la fila
     const T={L:8.9,ye:3,yc:4.5,vuelo:0.5};for(const [p,q] of [[0,4.45],[4.45,8.9]]){aseg("wood",[-1.36,orAguaY(T,p)-0.2,p],[-1.36,orAguaY(T,q)-0.2,q],0.26,N);lq("zinc",[-1.55,orAguaY(T,p)+0.04,p],[-1.55,orAguaY(T,q)+0.04,q],[-0.45,orAguaY(T,q)+0.04,q],[-0.45,orAguaY(T,p)+0.04,p],C3(0x9c7a64));}
     orB("wood",-1.4,0.1,-1.32,8.8,2.5,2.68,N);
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
