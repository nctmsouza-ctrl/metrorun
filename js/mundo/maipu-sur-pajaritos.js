/* Metrorunners · js/mundo/maipu-sur-pajaritos.js — Pajaritos al sur de 5 de Abril, lado oriente, y Esquina Blanca hasta el centro de salud (niveles B y C).
   Siluetas 11-14, 16, 17, 19, 37-44, 61, 63 y 65. Las 37, 39, 40 y 44 son la galería que cruza la cuadra (maipu-sur-galeria.js).
   Fuentes (dic. 2026): Street View de mayo de 2025 y satélite. Supuesto: el rubro de cada local y todo lo de adentro; la sala del banco sigue a las de su tipo. Script clásico. */
"use strict";
[11,12,13,14,15,16,17,18,19,37,38,39,40,41,42,43,44,45,46,61,62,63,64,65].forEach(i=>SUR_HECHOS.add(i));
const SP=[
  // funeraria y el local de parapeto blanco, con portal de pilares de madera
  {id:13,x:16.8,z:91.6,ang:0,W:17.2,L:7.8,ye:4.3,techo:"plano",v:2.7,col:0xb08a5e,zocalo:0x6a5238,frentes:[{s:"w",t0:0.5,t1:4.6,d:9,tipo:"vitrina",marco:0x4a3020,rubro:"funeraria",caja:[2.8,5.4,"civic"]},{s:"w",t0:5,t1:7.5,tipo:"tapiada"}],
   fuera(E){suCenefa("w",0,0,7.8,3.15,4.6,C3(0xd6d3c8),C3(0x24262a));for(const b of [0.6,7.2]){orB("lac",-0.185,b-0.09,-0.18,b+0.09,3.35,4.4,BC.grisO);orB("lac",-0.185,b-0.3,-0.18,b+0.3,3.95,4.12,BC.grisO);}orBC("wood",-2.5,0,0,7.8,2.95,3.12,C3(0x6a4a30));for(const b of [0.15,2.6,5.1,7.65])orBC("wood",-2.45,b-0.09,-2.27,b+0.09,0.15,2.95,C3(0x5a3822));orPlano("cerb",-2.5,0,0,7.8,0.17,true,C3(0x9a5440));}},
  {id:17,x:16.8,z:99.6,ang:0,W:15.2,L:7.4,ye:5,techo:"plano",v:2.7,col:0xd2d0c6,zocalo:0x8c8a82,frentes:[{s:"w",t0:0.5,t1:3.2,d:8,tipo:"abierta",baja:0.3,rubro:"ropa",cortina:0x8a9094,caja:[1.6,4.6,"civilian"]},{s:"w",t0:3.6,t1:7,tipo:"cerrada",cortina:0xc9ccca}],
   fuera(E){suCenefa("w",0,0,7.4,3.2,5.3,C3(0xe0dfd8));orCara("lac","w",-0.172,1.8,3.8,3.9,4.9,C3(0x5a4a9a));orCara("lac","w",-0.172,4.4,7.3,4.2,5.2,C3(0xb8433a));orBC("wood",-2.5,0,0,7.4,2.95,3.12,C3(0x7a5a3c));for(const b of [0.15,2.5,4.9,7.25])orBC("wood",-2.45,b-0.09,-2.27,b+0.09,0.15,2.95,C3(0x6a4a30));orPlano("cerb",-2.5,0,0,7.4,0.17,true,C3(0x9a5440));}},
  {id:11,x:34.6,z:91.6,ang:0,W:27,L:8.4,ye:4,yc:5.2,techo:"a",vuelo:0.2,col:0xa59f90,colT:0x8d8676,huecos:[[11,2,15,4.4]],frentes:[]},
  {id:132,x:32.6,z:100.4,ang:0,W:14,L:9.4,ye:3.6,yc:4.6,techo:"a",vuelo:0.2,col:0xb2aa98,colT:0x8f887a,frentes:[]},
  {id:133,x:47.2,z:100.6,ang:0,W:12.8,L:7.2,ye:3.4,yc:4.2,techo:"a",vuelo:0.2,col:0xb2aa98,colT:0xa89e8c,frentes:[]},
  // entrada de autos con cenefa azul, y la casa de tejas con corredor de madera
  {id:1154,x:17,z:107.1,ang:0,W:8,L:2.8,ye:3.2,techo:"plano",v:2.4,col:0xc9c8c0,frentes:[{s:"w",t0:0.3,t1:2.5,tipo:"cerrada",cortina:0x8fa0a8}],fuera(){suCenefa("w",0,-0.1,2.9,2.75,3.5,C3(0x24408a));}},
  {id:12,x:16.6,z:110.4,ang:0,W:9.6,L:8,ye:3,yc:5,techo:"b",vuelo:0.6,v:2.3,col:0xc2b490,zocalo:0x7a4a34,colT:0x93462f,frentes:[{s:"w",t0:3.9,t1:7.7,d:8,tipo:"vitrina",puerta:0.3,rubro:"tramites",marco:0x5a3822,caja:[2.7,4,"civic"]}],
   fuera(E){const M=C3(0x6a4626),T=C3(0x8c4a30);suFalsaB("w",0,[0.8,3.2,1.1,2.4],2,121,M);for(const [p,q] of [[-0.4,4],[4,8.4]]){const h=b=>2.7+2.1*(1-Math.abs(b-4)/4.4);for(const d of [0,0.06]){const A=[-3.4,h(p)+d,p],B=[-3.4,h(q)+d,q],C=[0,h(q)+d,q],D=[0,h(p)+d,p];d?lq("teja",D,C,B,A,T):lq("wood",A,B,C,D,M);}aseg("wood",[-3.4,h(p),p],[-3.4,h(q),q],0.16,M);for(const x of [-3.3,-1.7])aseg("wood",[x,h(p)-0.1,p],[x,h(q)-0.1,q],0.12,M);}
     for(const b of [0,4,8]){orBC("wood",-3.4,b-0.09,-3.22,b+0.09,0.15,b===4?4.7:2.8,M);}const V=C3(0x9a3a3a);suRejaB(-5,-3.2,-5,3.6,0.15,2,V);suRejaB(-5,5.6,-5,9.6,0.15,2,V);aseg("met",[-4.4,0.15,1],[-4.4,7.4,1],0.07,BC.blanco);}},
  {id:122,x:26.4,z:111,ang:0,W:8.8,L:10.4,ye:3,yc:4.4,techo:"a",vuelo:0.3,col:0xb9ac94,colT:0xa89c8e,huecos:[[3,2,5,4]],frentes:[]},
  {id:123,x:35.4,z:112.6,ang:0,W:20,L:9.6,ye:3.4,yc:4.6,techo:"a",vuelo:0.25,col:0xb9ac94,colT:0xa0726a,frentes:[]},
  // banco retranqueado: vidriera con cenefa azul y la sala de cajas abierta hasta el fondo
  {id:14,x:23.8,z:123,ang:0,W:52.2,L:22.2,ye:5.8,techo:"plano",v:3.3,col:0xc4c6c2,zocalo:0x8a8c88,frentes:[{s:"w",t0:2.4,t1:16.6,d:26,tipo:"vitrina",puerta:5.4,marco:0xa4a8ab,rubro:"banco",tono:0x2c4a7a,luz:true,caja:[9.5,11.5,"commercial"]}],
   fuera(E){suCenefa("w",0,0.2,18,3.9,4.75,C3(0x31485e),C3(0xd8d6ce),0.5);orBC("stuc",-0.7,0.2,0,18,4.75,5.9,C3(0xcfd0cc));orBC("stuc",-2.6,0.6,-0.7,17.8,3.55,3.9,C3(0xc2c4c0));for(const b of [0.9,6.2,12.4,17.4])orBC("met",-2.5,b-0.1,-2.3,b+0.1,0.15,3.55,BC.gris);orPlano("cer",-2.6,0.6,0,17.8,0.17,true,C3(0xa8a69c));
     orBC("met",-1.6,-0.7,-1.4,-0.5,0.15,6.4,BC.grisO);orBC("lac",-2.1,-1.3,-0.9,0.1,5.4,6.8,C3(0xc8702e));for(let a=8;a<52;a+=7.4)orB("memb",a,0.3,a+0.25,21.9,5.05,5.5,BC.gris);for(const [a,b] of [[14,5],[24,14],[36,6],[45,16]])orBC("met",a,b,a+1.6,b+1.2,5.1,6.2,BC.metal);}},
  {id:142,x:76.2,z:120.2,ang:0,W:11.6,L:26,ye:5,yc:6,techo:"b",vuelo:0.2,col:0xb8b2a2,colT:0xb09f86,frentes:[]},
  // banco de aletas blancas verticales y cenefa azul
  {id:16,x:23.6,z:145.6,ang:0,W:17.4,L:20.6,ye:6.8,techo:"plano",v:2.9,col:0xd2d4d2,zocalo:0x8c8e8c,frentes:[{s:"w",t0:3,t1:10.6,d:13,tipo:"vitrina",puerta:4.8,marco:0x2c3036,rubro:"banco",tono:0x2a4f9a,caja:[5.6,11.2,"commercial"]},{s:"w",t0:11.6,t1:18.4,tipo:"ventana",marco:0x2c3036}],
   fuera(E){for(let b=0.2;b<20.4;b+=1.56){orBC("stuc",-0.75,b,0,b+0.34,3.9,7.1,BC.blanco);if(b<19)suFalsaB("w",0,[b+0.4,b+1.5,4.1,6.6],1,1600+Math.round(b));}orBC("stuc",-0.8,0,0,20.6,6.9,7.25,BC.blanco);suCenefa("w",0,1.6,20,3.15,4,C3(0x24408a),C3(0xd8d6ce),1);orBC("conc",2,-3.2,8,-0.3,0.15,4.6,BC.gris);
     const A=C3(0x4a5a6a);suRejaB(-6,-1,-6,9,0.5,1.7,A);suRejaB(-6,12,-6,20,0.5,1.7,A);orBC("conc",-6.1,-1,-5.9,9,0.15,0.5,BC.blanco);orBC("conc",-6.1,12,-5.9,20,0.15,0.5,BC.blanco);}},
  // patios de adentro de la manzana
  {id:42,x:66.4,z:114.4,ang:0,W:7,L:8.4,ye:2.8,yc:3.5,techo:"a",vuelo:0.2,col:0xb0a898,colT:0xa8897a,frentes:[]},
  {id:45,x:90.6,z:98.8,ang:0,W:15.6,L:4.4,ye:2.9,yc:3.5,techo:"a",vuelo:0.15,v:2.2,col:0xb4ac9a,colT:0xa89e8c,frentes:[{s:"s",t0:4,t1:8,d:3.8,tipo:"abierta",baja:0.3,rubro:"vacio",caja:[2.6,1.6,"workshop"]}]},
  {id:46,x:82.4,z:101.8,ang:0,W:8,L:3.4,ye:2.6,yc:3,techo:"a",vuelo:0.1,col:0xa8a092,colT:0x8f887a,frentes:[]},
  {id:41,x:101.4,z:92.4,ang:0,W:4.6,L:6.2,ye:2.8,techo:"plano",col:0xb4ac9a,frentes:[]},
  // estacionamiento techado y el gran marco de malla blanca hacia Esquina Blanca
  {id:1155,x:108,z:93.6,ang:0,W:33.6,L:5.2,ye:2.9,techo:"plano",col:0x9a9c9a,frentes:[],abierto:1},
  {id:38,x:110.6,z:104.2,ang:0,W:31,L:9.6,ye:4.2,yc:5,techo:"a",vuelo:0.2,v:2.5,col:0xc9c7bc,colT:0xb4aa98,frentes:[{s:"n",t0:16,t1:20,d:8,tipo:"abierta",baja:0.3,rubro:"tramites",caja:[2.6,5.6,"civic"]},{s:"n",t0:22,t1:26,tipo:"cerrada"}]},
  {id:382,x:142,z:103.2,ang:0,W:7,L:12,ye:4,techo:"plano",v:2.9,col:0xd8d8d2,zocalo:0x9a9c98,frentes:[{s:"e",t0:0.6,t1:5.4,d:6,tipo:"vitrina",marco:0x8fb8b0,rubro:"tramites",caja:[3.2,4.2,"medical"]},{s:"e",t0:5.8,t1:11.4,d:6,tipo:"vitrina",marco:0x8fb8b0,rubro:"peluqueria"}],
   fuera(E){orCara("glass","e",7.16,0.8,5.2,0.8,2.9,C3(0x3f9a90));suMarcoMalla();}},
  {id:383,x:142,z:93,ang:0,W:7,L:4,ye:4,techo:"plano",v:2.9,col:0xd8d8d2,zocalo:0x9a9c98,frentes:[{s:"e",t0:0.4,t1:3.6,d:6,tipo:"vitrina",marco:0x8fb8b0,rubro:"tramites",puerta:0.3}]},
  // oriente de Esquina Blanca: casas con antejardín; una es farmacia
  {id:651,x:171.8,z:79.4,ang:0,W:12.6,L:12,ye:3,yc:5,techo:"a",vuelo:0.5,col:0xcbbd86,colT:0x8c8478,frentes:[],fuera(E){suFalsaB("w",0,[1.4,3.8,1,2.3],2,651);suFalsaB("w",0,[7.4,10,1,2.3],2,652);const N=C3(0x24262a);for(const [a,b] of [[-3,5],[6.6,13]]){orBC("stuc",-5.3,a,-5.1,b,0.15,0.75,C3(0xcfc27a));suRejaB(-5.2,a,-5.2,b,0.75,1.5,N,0.12);}}},
  {id:653,x:171.4,z:93,ang:0,W:14,L:14.4,ye:3,yc:4.8,techo:"b",vuelo:0.5,col:0xbeb29c,colT:0x9a9284,frentes:[],fuera(E){suFalsaB("w",0,[2,4.6,1,2.3],2,653);suFalsaB("w",0,[9,11.6,1,2.3],2,654);for(const [a,b] of [[0,6],[7.4,14]])orBC("fab",-5.5,a,-4.7,b,0.15,1.7,C3(0x3a4a26));}},
  {id:655,x:187,z:80,ang:0,W:13,L:11.6,ye:3,yc:4.8,techo:"a",vuelo:0.4,col:0xb9ac94,colT:0x948a7c,frentes:[],fuera(E){suFalsaB("e",13,[2,4.6,1,2.3],2,655);}},
  {id:656,x:187,z:92.8,ang:0,W:13,L:11,ye:3.2,yc:5.4,techo:"b",vuelo:0.5,col:0xcabb9c,colT:0x9a4a30,frentes:[],fuera(E){suFalsaB("e",13,[2,4.6,1,2.4],2,656);suFalsaB("e",13,[6.6,9,1,2.4],2,657);}},
  {id:61,x:172,z:111,ang:0,W:13.6,L:22,ye:3,yc:5,techo:"b",vuelo:0.45,v:2.3,col:0xd6d6d0,zocalo:0x3a6a9a,colT:0xa0968a,frentes:[{s:"w",t0:6.4,t1:11.4,d:7.5,tipo:"vitrina",puerta:2,marco:0x2f5fa8,rubro:"farmacia",caja:[3.6,5.6,"medical"]}],
   fuera(E){orBC("met",-0.5,6,-0.35,11.6,3.3,4.9,C3(0xdcdcd4));orCara("lac","w",-0.506,6.4,9.8,3.75,4.45,C3(0x3f8fae));for(const [a,b,c,d] of [[10.2,11.2,3.95,4.25],[10.55,10.85,3.6,4.6]])orCara("lac","w",-0.508,a,b,c,d,C3(0x3f8fae));for(const b of [6.2,11.4])orBC("met",-0.5,b-0.05,-0.4,b+0.05,0.15,3.3,C3(0x2f5fa8));suFalsaB("w",0,[13.6,16,1,2.3],2,610);
     const N=C3(0x1e2022);for(const [a,b] of [[-1,8],[9.8,18]]){orBC("stuc",-4.4,a,-4.2,b,0.15,0.6,BC.blanco);suRejaB(-4.3,a,-4.3,b,0.6,1.5,N);}}},
  {id:63,x:188,z:113.6,ang:0,W:13.4,L:19.8,ye:3,yc:4.8,techo:"b",vuelo:0.4,col:0xb9ac94,colT:0x9c9284,frentes:[],fuera(E){suFalsaB("e",13.4,[2,4.6,1,2.3],2,630);orB("zinc",0.4,7,7,16.4,4.9,5,C3(0xb4b8b8));}}
];
// armazón alto de malla blanca a la calle, con el paso de autos al centro (va en el marco del local 382: x 142, z 103,2)
function suMarcoMalla(){const K=C3(0xd9dad6),x=8.2,z0=-14,z1=13.4,p0=-6.4,p1=-0.8;for(const b of [z0,-10,p0,p1,4,8.8,z1])orBC("met",x-0.08,b-0.08,x+0.08,b+0.08,0.15,8.2,K);for(const y of [3.4,5,6.6,8.1])aseg("met",[x,y,y<6?p1:z0],[x,y,z1],0.09,K);for(const y of [3.4,5])aseg("met",[x,y,z0],[x,y,p0],0.09,K);
  for(let b=z0;b<z1;b+=0.45){const ab=b>p0&&b<p1;aseg("met",[x,ab?6.6:3.4,b],[x,8.1,b],0.022,K);}for(let y=3.7;y<8.1;y+=0.4)aseg("met",[x,y,y<6.6?p1:z0],[x,y,z1],0.022,K);for(let y=3.7;y<6.6;y+=0.4)aseg("met",[x,y,z0],[x,y,p0],0.022,K);
  for(const b of [-13.4,-6.9,-0.6,12.4])orBC("stuc",x-0.3,b-0.35,x+0.3,b+0.35,0.15,3.3,BC.blanco);}
function suPajaritos(){for(const E of SP){if(E.abierto)suToldo(E);else suB(E);}}
// cubierta de postes sin muros
function suToldo(E){orEdificio({id:E.id,x:E.x,z:E.z,ang:E.ang,W:E.W,L:E.L,alto:E.ye+0.2,kind:"tienda",dia:()=>1,botin:[],fuera(){orBC("zinc",0,0,E.W,E.L,E.ye,E.ye+0.08,C3(E.col));for(let a=0.2;a<E.W;a+=5.2)for(const b of [0.2,E.L-0.3]){orBC("met",a,b,a+0.1,b+0.1,0.15,E.ye,BC.grisO);}},lejos(){},dentro:function*(){yield;}});pyFr();}
suReserva(SP);
