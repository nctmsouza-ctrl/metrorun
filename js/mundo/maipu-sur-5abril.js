/* Metrorunners · js/mundo/maipu-sur-5abril.js — la hilera sur de 5 de Abril entre la esquina y Esquina Blanca, y la cuadra que sigue al oriente (niveles B y C).
   Siluetas 9, 36, 47, 48, 58, 59, 60, 66 y 67, más lo que la ficha no traía y sí está en el satélite: la nave de puestos (salida de la galería, maipu-sur-galeria.js), los tres frentes que siguen,
   el galpón de atrás de la esquina y los locales con galería del oriente.
   Fuentes (dic. 2026): Street View de mayo de 2025 (frentes, colores, cortinas, rejas) y satélite (techos y fondos). Las siluetas van donde las muestra el satélite.
   Supuesto: qué vendía cada local cerrado y todo lo de adentro. Formato: bEdificio (maipu-b-piezas.js) y suB (maipu-sur-base.js). Script clásico. */
"use strict";
const SA=[
  // galpón de hormigón rayado, al sur del paso de autos
  {id:1104,x:22.6,z:60.1,ang:0.02,W:13.4,L:10.2,v:3,ye:7.2,techo:"plano",mat:"conc",col:0x8d8980,zocalo:0x6a665f,frentes:[{s:"w",t0:0.5,t1:5.2,d:9,tipo:"abierta",baja:0.4,rubro:"ferreteria",cortina:0x3c3f43,caja:[3.8,7,"workshop"]},{s:"w",t0:5.6,t1:9.8,tipo:"tapiada"}],
   fuera(E,R){suCenefa("w",0,0,10.2,3.35,3.75,BC.grisO);for(const b of [0,5.1,10.2])orB("conc",-0.12,Math.max(0,b-0.14),0,Math.min(10.2,b+0.14),3.75,7.2,BC.gris);const C=[0x2f8f9a,0x3f7a4c,0x24407e,0x8fb8a4].map(C3);
     for(let i=0;i<26;i++){const b=0.5+R()*8.8,h=4.1+R()*1.7,g=0.1+R()*0.16,t=0.4+R()*0.9,q=(R()-0.5)*0.9;lq("lac",[-0.008-i*0.0006,h,b],[-0.008-i*0.0006,h,b+g],[-0.008-i*0.0006,h+t,b+g+q],[-0.008-i*0.0006,h+t,b+q],cmul(C[i%4],0.75));}
     for(const b of [0.4,3.6,6.6,9.8])orB("met",-2.5,b-0.04,-2.42,b+0.04,0,2.6,b>6?C3(0x24407e):BC.grisO);aseg("met",[-2.46,2.6,0.4],[-2.46,2.6,9.8],0.06,C3(0x24407e));}},
  {id:9,x:51.3,z:44.6,ang:0.03,W:5.2,L:4.2,ye:2.9,yc:3.5,techo:"a",vuelo:0.35,col:0xb9a48c,colT:0x9a5a42,v:2.1,frentes:[{s:"s",t0:1.2,t1:4.2,d:3.7,tipo:"abierta",baja:0.3,rubro:"vacio"}]},
  // centro comercial de puestos: paso al medio y locales a los lados; atrás, la bóveda de ladrillo
  {id:48,x:61.7,z:28.2,ang:0.03,W:10.1,L:19.8,ye:4.6,yc:5.5,techo:"b",vuelo:0.2,col:0x5a5c5e,colT:0xa09888,huecos:[[6,12,8,14.5]],gal:[0.25,6.6,9.85,19.5],pasillo:2.8,puestos:{0:"civilian",3:"commercial"},frentes:[{s:"s",t0:3.3,t1:6.8,tipo:"abierta",baja:0},
     {s:"n",t0:0.3,t1:3.1,d:6,tipo:"abierta",rubro:"soda",toldo:0x2a5a3e,caja:[1.9,2.6,"commercial"]},{s:"n",t0:3.4,t1:6.6,tipo:"abierta",baja:0.08},{s:"n",t0:6.9,t1:9.9,d:6,tipo:"vitrina",rubro:"peluqueria",marco:0x1c1d20,letrero:[0x1e2124]}],
   fuera(E){const N=C3(0x1e2124),V=C3(0x2f7a56);suCenefa("n",0,0.1,3.2,3.5,4.75,N);orEn(1.65,0,0,0,()=>acylL("lac",0,4.1,-0.2,0.34,0.02,14,C3(0xb8b49c),true));suCenefa("n",0,3.3,6.7,3.3,5.6,C3(0xdfe2dc),V,0.2);suCenefa("n",0,6.8,10,3.5,4.75,N,C3(0x3f9a78));
     for(const a of [3.25,6.75])orBC("met",a-0.08,-0.12,a+0.08,0,0.2,3.5,N);for(let i=0;i<12;i++){const t=Math.PI*i/12,u=Math.PI*(i+1)/12,P=(q,b)=>[5-Math.cos(q)*2.6,5.2+Math.sin(q)*1.5,b];lq("brick",P(t,1),P(u,1),P(u,6),P(t,6),C3(0x8a6444));lq("brick",[P(t,1)[0],5.2,1],[P(u,1)[0],5.2,1],P(u,1),P(t,1),C3(0x7a5638));}},
   *dentro(E,R){orPlano("cer",3.3,0.25,6.7,6.6,E.Y+0.004,true,C3(0x9d978a));orPapeles(3.5,0.6,6.3,6.3,E.Y,12,R);orEn(3.36,0.25,0,E.Y,()=>fondoGaleria(3.3,6.3,E.Y));yield;}},
  // local de arcos y portal rojo, con techo de tejas caído
  {id:47,x:72,z:28.9,ang:0.03,W:10.6,L:10.8,ye:3.1,yc:5.3,techo:"a",vuelo:0.3,v:2.25,col:0xb08a62,colT:0x93462f,huecos:[[2,3,3.6,5],[7.6,6.6,9,8.4]],frentes:[
     {s:"n",t0:0.3,t1:3.4,d:10.1,tipo:"abierta",baja:0.18,rubro:"soda",cortina:0x6b4526,muro:0xb07a52,caja:[2.2,7.6,"commercial"]},{s:"n",t0:7.2,t1:10.3,tipo:"tapiada"}],
   fuera(E){const K=C3(0xb3322e),M=C3(0x5e3a22),y=0;orBC("stuc",3.6,-0.75,7,0,y,2.5,K);for(const [p,q] of [[3.3,5.3],[5.3,7.3]]){const h=a=>2.5+1.35*(1-Math.abs(a-5.3)/2);lq("stuc",[p,2.5,-0.755],[q,2.5,-0.755],[q,h(q),-0.755],[p,h(p),-0.755],K);lq("teja",[p,h(p)+0.06,-1],[p,h(p)+0.06,1.6],[q,h(q)+0.06,1.6],[q,h(q)+0.06,-1],C3(0x93462f));lq("teja",[p,h(p)+0.05,1.6],[p,h(p)+0.05,-1],[q,h(q)+0.05,-1],[q,h(q)+0.05,1.6],C3(0x6a3826));}
     for(const c of [1.85,8.75])for(const d of [-1,1]){const r=1.4,N=8;for(let i=0;i<N;i++){const t=Math.PI/2*i/N,u=Math.PI/2*(i+1)/N;lq("stuc",[c+d*Math.sin(d>0?t:u)*r,1.5+Math.cos(d>0?t:u)*0.95,-0.02],[c+d*Math.sin(d>0?u:t)*r,1.5+Math.cos(d>0?u:t)*0.95,-0.02],[c+d*Math.sin(d>0?u:t)*r,2.5,-0.02],[c+d*Math.sin(d>0?t:u)*r,2.5,-0.02],C3(0xb08a62));}}
     for(const [a,b] of [[0,3.5],[7.1,10.6]]){orB("wood",a,-0.1,b,0.02,2.62,2.9,M);orB("brick",a,-0.05,b,-0.005,0,0.75,C3(0x7a4a34));}
     // armazón de letrero sobre el techo
     for(const a of [4.4,8.2])aseg("met",[a,3.9,2.6],[a,6.4,2.6],0.07,BC.grisO);orB("met",4.2,2.55,8.4,2.62,5.2,6.7,C3(0xc9c8c0));}},
  {id:472,x:71.6,z:40.1,ang:0.03,W:11.2,L:8.2,ye:3.4,yc:4.3,techo:"a",vuelo:0.25,col:0xb9b1a0,colT:0xa79b8a,frentes:[]},
  // local celeste de dos aguas, letrero ancho
  {id:473,x:83,z:28.8,ang:0.03,W:3.8,L:5.6,ye:4.5,yc:6.2,techo:"a",vuelo:0.25,v:2.6,col:0x3f7fae,zocalo:0x2f6594,colT:0x93462f,frentes:[{s:"n",t0:0.35,t1:3.45,d:5,tipo:"abierta",baja:0.5,rubro:"soda",cortina:0x8c9092}],fuera(){suCenefa("n",0,-0.05,3.85,3.05,4.3,C3(0xd9d6cc),C3(0xa83230),0.3);}},
  // nave de puestos de madera y fierro, con reja celeste a la calle
  {id:1111,x:99.8,z:29.5,ang:0.03,W:15.6,L:42.4,v:4.3,ye:5.4,yc:7.6,techo:"b",vuelo:0.3,col:0xc9c5b8,zocalo:0x5c86b0,colT:0x9d9c86,huecos:[8,14,20,26,32,38].map(b=>[b,0.8,b+1.6,14.8]),gal:[0.3,7.5,15.3,41.9],pasillo:8.6,galPiso:0xb8b09a,puestos:{1:"commercial",4:"civilian",10:"lab",13:"civilian",16:"civilian"},frentes:[{s:"s",t0:3.8,t1:11.8,tipo:"abierta",baja:0},
     {s:"n",t0:0.5,t1:3.6,d:6.6,tipo:"vitrina",rubro:"almacen",marco:0x3f78ae,caja:[2.3,5,"commercial"]},{s:"n",t0:3.9,t1:12.6,tipo:"abierta",baja:0.04},{s:"n",t0:12.9,t1:15.2,d:6.6,tipo:"vitrina",rubro:"libreria",marco:0x3f78ae}],
   fuera(E,R){sgLucarnas(E);suCenefa("n",0,0,15.6,5.15,7.1,C3(0xd6d5cd),0,0.25);orB("wood",-0.1,-0.5,15.7,0,4.75,5.05,C3(0x7a4a30));for(let a=0.4;a<15.5;a+=1.5)orB("wood",a,-0.9,a+0.12,0,4.6,4.75,C3(0x6a4028));
     const A=C3(0x3f78ae);suRejaB(3.95,-0.15,6.4,-0.15,0.2,2.3,A);suRejaB(10.2,-0.15,12.6,-0.15,0.2,2.3,A);suRejaB(6.4,-0.15,5.6,-1.9,0.2,2.3,A);
     for(const [a,b,c] of [[3.2,-3.2,0],[7.4,-3.4,1],[11.4,-3.1,0],[14.2,-3.6,1]]){aseg("met",[a,0.15,b],[a+(c?0.5:0),2.6,b+(c?0.2:0)],0.05,BC.metal);for(let i=0;i<6;i++){const t=i*Math.PI/3,u=t+Math.PI/3,x=a+(c?0.45:0);lq("fab",[x,2.55,b],[x+Math.cos(t)*0.22,1.2,b+Math.sin(t)*0.22],[x+Math.cos(u)*0.22,1.2,b+Math.sin(u)*0.22],[x,2.55,b],C3(0x24408e));}orCol(a-0.15,b-0.15,a+0.15,b+0.15,0.15,2.5);}},
   *dentro(E,R){orPlano("cer",3.8,0.25,12.7,7.5,E.Y+0.004,true,C3(0x8f897c));for(const [x,z,g] of [[5.2,2.6,0.2],[8.4,3.8,-0.3],[11.2,2.4,0.1],[6.6,5.4,0.4]]){rbMesa(x,z,g,E.Y,0x3f6a9a,R()<0.35);rbSilla(x-0.2,z-0.75,0.1,E.Y,0x24408e,R()<0.4);rbSilla(x+0.3,z+0.78,3.1,E.Y,0x24408e,false);}
     // como en la foto del propio centro: cerchas blancas, islas verdes al medio y segundo piso con ventanas al lado oriente
     sgCerchas(E,9);yield;for(let b=10,i=1;b<38;b+=4.6,i++){sgIsla(6.4,b,2.8,3,E.Y,R,i);yield;}
     orB("stuc",12.1,7.5,15.3,41.9,2.75,5.3,BC.blanco);for(let b=8.5,i=0;b<40;b+=4.2,i++)suFalsaB("w",12.1,[b,b+2.8,3.5,4.9],3,1160+i);yield;}},
  // frente angosto de dos pisos con el letrero oxidado
  {id:1112,x:115.7,z:30,ang:0.03,W:7.6,L:27,ye:6.8,techo:"plano",v:2.6,col:0x8a5a3c,zocalo:0x3a3c40,frentes:[{s:"n",t0:0.3,t1:3.5,d:7,tipo:"abierta",baja:0.3,rubro:"libreria",cortina:0x2f5fa8,caja:[2,5.4,"civilian"]},{s:"n",t0:4,t1:7.3,tipo:"cerrada",cortina:0x6a7064}],
   fuera(E,R){orBC("met",0.2,-1.1,3.8,0,2.95,3.6,BC.negro);suFalsaB("n",0,[0.8,3.2,3.9,5.1],2,1121);suFalsaB("n",0,[4.4,6.8,3.9,5.1],2,1122);suCenefa("n",0,0,7.6,5.6,7.1,C3(0xb8ab98));for(let i=0;i<12;i++){const a=0.2+R()*6.8,w=0.2+R()*0.7;orCara("lac","n",-0.172-i*0.0005,a,a+w,5.7+R()*0.6,6.5+R()*0.5,cmul(C3(0x8a4a2c),0.7+R()*0.4));}}},
  {id:1113,x:123.5,z:30.2,ang:0.03,W:5.8,L:27,ye:6.6,techo:"plano",v:2.9,col:0x9a9488,zocalo:0x77726a,frentes:[{s:"n",t0:0.3,t1:2.8,tipo:"cerrada",cortina:0xa3a5a2},{s:"n",t0:3,t1:5.5,tipo:"cerrada",cortina:0xa3a5a2}],
   fuera(E,R){suCenefa("n",0,0,5.8,3.4,6.9,C3(0xa79c92),0,0.3);for(let i=0;i<22;i++){const a=0.15+R()*4.9,h=3.5+R()*2.8,w=0.15+R()*0.8;orCara("lac","n",-0.315-i*0.0005,a,Math.min(5.7,a+w),h,Math.min(6.85,h+0.1+R()*0.7),cmul(C3([0x8a4a2c,0x6a5a78,0xc4bcae,0x9a6a4a][i%4]),0.8));}}},
  // edificio gris de dos naves: placas abajo, oficinas vidriadas y alero blanco arriba
  {id:1114,x:129.5,z:30.4,ang:0.03,W:15.6,L:28,ye:7.9,techo:"plano",v:3,col:0xaeb0ae,zocalo:0x8c8e8c,frentes:[{s:"n",t0:0.4,t1:4.8,d:9,tipo:"abierta",baja:0.38,rubro:"ropa",cortina:0xa2a5a5,caja:[2.4,6.6,"civilian"]},{s:"n",t0:5.2,t1:9.9,tipo:"cerrada",cortina:0xa2a5a5},{s:"n",t0:10.3,t1:15.2,tipo:"cerrada",cortina:0xa2a5a5}],
   fuera(E,R){for(let i=0;i<4;i++)suFalsaB("n",0,[0.5+i*3.7,3.9+i*3.7,4,5.7],3,1141+i);orB("met",-0.1,-0.45,15.7,0,3.5,3.75,BC.gris);orBC("stuc",-0.1,-1.15,15.7,0,6.2,7.9,C3(0xd0d0ca));for(let a=1.2;a<15.6;a+=1.3)orCara("lac","n",-1.156,a,a+0.025,6.25,7.85,BC.grisO);orB("memb",7.6,0.3,7.9,27.7,7.35,7.8,BC.gris);for(const [a,b] of [[3,6],[11,9],[4,18]])orBC("met",a,b,a+1.2,b+1,7.3,8.2,BC.metal);}},
  {id:36,x:145.4,z:32.4,ang:0.03,W:5.4,L:9.4,ye:3.1,techo:"plano",v:2.3,col:0x7f8076,frentes:[{s:"e",t0:2,t1:6.6,d:4.9,tipo:"abierta",baja:0.4,rubro:"vacio",caja:[3.2,3.4,"industrial"]}],
   fuera(E){const A=C3(0x2f5fa8);suRejaB(0,-1.6,5.2,-1.6,0.15,2.4,A);suRejaB(7.6,-1.5,11.4,-1.3,0.15,2.4,A);suRejaB(11.4,-1.3,11,12,0.15,2.4,A);suRejaB(11,15.2,10.6,27,0.15,2.4,C3(0x3a5a3e));}},
  // oriente de Esquina Blanca: casa beige del jardín con palmera
  {id:58,x:172.2,z:33.8,ang:0.02,W:8.8,L:16,ye:6.1,yc:7.2,techo:"b",vuelo:0.3,v:2.3,col:0xc6bda6,colT:0xa79b8a,frentes:[{s:"w",t0:9.6,t1:13.4,d:6,tipo:"abierta",baja:0.25,rubro:"tramites",caja:[2.8,4.2,"civic"]}],
   fuera(E){for(const [s,c,v] of [["n",0,[0.8,3,3.6,4.9]],["n",0,[5,7.8,3.6,4.9]],["n",0,[0.8,3,1,2.3]],["w",0,[1,3.6,3.6,4.9]],["w",0,[6,8.6,3.6,4.9]],["w",0,[11.5,14.4,3.6,4.9]],["w",0,[1,3.6,1,2.3]]])suFalsaB(s,c,v,3,580+v[0]*3);suCenefa("n",0,0.2,8.6,5.35,6.05,C3(0x4fa8a8),0,0.05);suCenefa("w",0,0.2,15.8,5.35,6.05,C3(0x4fa8a8),0,0.05);
     const V=C3(0x3a5a3e);suRejaB(-8.2,-5.2,-1,-5.4,0.15,1.9,V);suRejaB(2.6,-5.4,8.6,-5.4,0.15,1.9,V);suRejaB(-8.2,-5.2,-8,9,0.15,1.9,V);suRejaB(-8,12.2,-8,16,0.15,1.9,BC.negro);}},
  // local de dos pisos rojo y negro, con antejardín enrejado
  {id:59,x:181.7,z:33,ang:0.02,W:14.4,L:17,ye:6.9,techo:"plano",v:2.8,col:0x8c8f92,zocalo:0x55585a,frentes:[{s:"n",t0:0.6,t1:5.2,d:8,tipo:"vitrina",rubro:"soda",puerta:0.6,marco:0xd8d6ce,caja:[3.4,5,"commercial"]},{s:"n",t0:5.6,t1:10.4,d:8,tipo:"vitrina",rubro:"soda",puerta:3.4,marco:0x3d7a3a,letrero:[0x3d8f3a,0xc8632e]}],
   fuera(E,R){orBC("stuc",10.8,-0.5,14.4,0,0.2,6.9,C3(0xb0403a));suCenefa("n",0,0.2,10.8,3.15,3.45,C3(0xb02a2a));suFalsaB("n",0,[1,5.4,4.1,5.4],4,591);suFalsaB("n",0,[5.7,10.2,4.1,5.4],4,592);orB("stuc",0.3,-0.25,10.8,-0.005,3.45,4.05,C3(0xd2cfbe));suCenefa("n",0,0.2,10.8,5.5,6.95,C3(0x45474a));orEn(12.6,-0.52,0,0,()=>orCara("lac","n",-0.01,-0.8,0.8,4.6,6.1,C3(0x7a2420)));
     suRejaB(0,-3.2,5.6,-3.2,0.15,2,BC.blanco);suRejaB(8.8,-3.2,14.4,-3.2,0.15,2,BC.grisO);suRejaB(0,-3.2,0,-0.1,0.15,2,BC.blanco);for(let i=0;i<3;i++)rbSilla(2+i*3.8,-1.6,R()*6,0.2,0x3d8f3a,i===1);rbMesa(4,-1.7,0.2,0.2,0xd8d6ce,false);}},
  // comida al paso de pilares rojos, a Esquina Blanca
  {id:60,x:167.2,z:50.9,ang:0.02,W:9.6,L:17.6,ye:4.4,techo:"plano",v:2.6,col:0xa8382f,zocalo:0x7a2a24,frentes:[{s:"w",t0:0.4,t1:2.6,tipo:"cerrada",cortina:0xa02c28},{s:"w",t0:3.2,t1:6.8,d:8,tipo:"abierta",baja:0.15,rubro:"soda",caja:[2.6,5,"commercial"]},{s:"w",t0:7.2,t1:10.2,tipo:"cerrada",cortina:0x3a4a44},{s:"w",t0:10.6,t1:13.6,d:6.5,tipo:"abierta",baja:0.45,rubro:"almacen",cortina:0x3a4a44},{s:"w",t0:14,t1:17.2,tipo:"tapiada"}],
   fuera(E){suCenefa("w",0,0,1.8,3,4.45,C3(0x2a2c38));suCenefa("w",0,1.8,8.2,3,4.45,C3(0xc8663a),C3(0xd8c89a));suCenefa("w",0,8.2,17.6,3.3,4.45,C3(0x2a2c38));for(const b of [2.9,7,10.4,13.8])orBC("stuc",-0.2,b-0.2,0,b+0.2,0.2,3,C3(0xb2403a));}},
  {id:602,x:177.2,z:53.4,ang:0.02,W:13.4,L:11,ye:3,yc:4.9,techo:"a",vuelo:0.5,col:0xb8a98e,colT:0x9a9080,frentes:[],fuera(E){for(const v of [[1.4,3.4,1,2.3],[5.4,7.4,1,2.3],[9.4,11.4,1,2.3]])suFalsaB("s",11,v,2,602+v[0]);}},
  {id:67,x:198.8,z:35.4,ang:0.02,W:8.4,L:12.2,ye:6.6,techo:"plano",v:2.6,col:0xd2d0c8,zocalo:0x8c8e8c,frentes:[{s:"n",t0:0.6,t1:7.6,d:8.6,tipo:"vitrina",puerta:3,rubro:"tramites",marco:0x2c3036,caja:[5.6,6.6,"civic"],luz:true}],
   fuera(E){suFalsaB("n",0,[0.8,3.6,4,5.3],3,671);suFalsaB("n",0,[4.8,7.6,4,5.3],3,672);suCenefa("n",0,0.4,8,5.7,6.5,C3(0xdad8d0),C3(0x9a3a34),0.06);suCenefa("n",0,0.4,8,3.15,3.5,C3(0x24407e));
     // cobertizo de bóvedas blancas delante, con reja
     for(const a of [0.4,4.2,8])orBC("met",a-0.05,-5,a+0.05,-4.9,0.15,2.6,BC.blanco);for(const a0 of [0.4,4.2])for(let i=0;i<6;i++){const P=(t,b)=>[a0+3.8*t,2.6+Math.sin(Math.PI*t)*0.55,b];for(const d of [0,0.02]){const A=P(i/6,-5),B=P((i+1)/6,-5),C=P((i+1)/6,-0.02),D=P(i/6,-0.02);for(const q of [A,B,C,D])q[1]+=d;d?lq("plas",D,C,B,A,C3(0xc2c4b8)):lq("plas",A,B,C,D,C3(0x9a9c92));}}
     suRejaB(0.2,-6,3,-6,0.15,2.1,BC.negro);suRejaB(5.6,-6,8.2,-6,0.15,2.1,BC.negro);orBC("stuc",8.5,-3,9.6,-2.2,0.15,2.4,BC.blanco);}},
  {id:66,x:203.2,z:53.2,ang:0.02,W:9.2,L:11,ye:3,yc:5,techo:"b",vuelo:0.5,col:0xbcb09a,colT:0x948a7c,frentes:[],fuera(E){for(const v of [[1.2,3.2,1,2.3],[5.6,7.8,1,2.3]])suFalsaB("n",0,v,2,660+v[0]);}},
  {id:662,x:213.2,z:53.6,ang:0.02,W:10.4,L:6,ye:3,yc:4.1,techo:"a",vuelo:0.35,col:0xb5a890,colT:0xa0958a,frentes:[]},
  // locales con galería en altura, al oriente
  {id:1115,x:210.6,z:31.8,ang:0,W:21.6,L:13,ye:7.4,techo:"plano",v:3,col:0xc3c5c2,zocalo:0x8c8e8c,frentes:[{s:"n",t0:1.6,t1:5.2,d:8,tipo:"vitrina",rubro:"tramites",marco:0x2c3036,letrero:[0x3d7a3a,0xd0a232],caja:[2.6,6.2,"civic"]},{s:"n",t0:5.6,t1:9.4,tipo:"cerrada",cortina:0x55585c},{s:"n",t0:9.8,t1:13.4,d:8,tipo:"abierta",baja:0.25,rubro:"soda",letrero:[0xc8702e,0xa83230]},{s:"n",t0:13.8,t1:17.4,d:8,tipo:"vitrina",rubro:"ropa",marco:0x2c3036,caja:[2.4,5.6,"civilian"]},{s:"n",t0:17.8,t1:21.2,tipo:"tapiada"}],
   fuera(E,R){orBC("conc",0,-1.9,21.6,0,3.75,3.95,BC.gris);orBC("stuc",0,-1.9,21.6,0,6.6,7.9,C3(0xd6d6d0));orCara("lac","n",-1.906,6,12,6.95,7.6,C3(0xa83230));for(const a of [1.4,5.4,9.6,13.6,17.6,21.4])orBC("conc",a-0.16,-1.85,a+0.16,-1.5,0.15,6.6,C3(0xb9bab6));orBC("stuc",0,-2.1,1,0,0.15,7.4,C3(0xd6d6d0));
     for(const [i,a] of [1.8,5.8,9.9,13.9,17.9].entries()){suFalsaB("n",0,[a,a+3.3,4.1,6.3],3,1151+i);if(i===1)continue;for(let k=0;k<3;k++)aseg("met",[a-0.2,4.3+k*0.32,-1.85],[a+3.5,4.3+k*0.32,-1.85],0.04,BC.metal);}}}
];
function suAbril(){for(const E of SA)suB(E);}
suReserva(SA);
