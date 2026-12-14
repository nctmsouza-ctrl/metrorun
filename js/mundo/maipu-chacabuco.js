/* Metrorunners · js/mundo/maipu-chacabuco.js — vereda norte de Chacabuco, de Pajaritos a Manuel Rodríguez, y las dos de Monumento hasta la plaza (Maipú real). Sin marcas.
   Fuentes (dic. 2026): satélite y Street View de mayo de 2025. Estimado: interiores, fondos y segundos pisos (cerrados). La obra de la manzana del medio está en maipu-obra.js. Script clásico. */
"use strict";
LJ_SIN.push([-101,-10,-214,-172],[-133,-99,-268,-172],[-235,-139,-264,-172],[-161,-139,-276,-233],[-240,-216,-279,-260]);
// edificio por su frente sur: de x0 a x1, fachada en zf, fondo L
const cjSur=(id,x0,x1,zf,L,o)=>bEdificio(Object.assign({id,x:x0,z:zf-L,ang:0,W:x1-x0,L,Y:0.2,v:2.8,techo:"plano"},o));
const cjA=(t0,t1,i0,i1,d,r,tb,c,o)=>Object.assign({s:"s",t0,t1,i0,i1,d,tipo:"abierta",baja:0.08,cortina:c,rubro:r,caja:[(i1-i0)*0.5,d-3.4,tb]},o),cjV=(t0,t1,i0,i1,d,r,tb,m,o)=>Object.assign({s:"s",t0,t1,i0,i1,d,tipo:"vitrina",puerta:(t1-t0)*0.45,marco:m,rubro:r,caja:[(i1-i0)*0.5,d-3.4,tb]},o),cjC=(t0,t1,c,s)=>({s:s||"s",t0,t1,tipo:"cerrada",cortina:c});
function cjToldos(L,t0,t1,y,v,k,R){const n=Math.max(1,Math.round((t1-t0)/1.5));for(let i=0;i<n;i++){if(R()<0.18)continue;const a=lerp(t0,t1,i/n),b=lerp(t0,t1,(i+1)/n);suAlero("fab",[[a,y,L+0.02],[b,y,L+0.02],[b,y-0.4,L+v],[a,y-0.4,L+v]],cmul(k,0.85+R()*0.25));}}
function chacabucoConstruir(){const N=C3(0x2a2c30),B=BC.blanco;
  /* ---- de Pajaritos al pasaje ---- */
  // tienda de aseo: frontón amarillo, franja roja y pilares azules
  cjSur(489,-30.4,-14,-181.5,28,{v:3,ye:7.4,col:0xa8a49a,zocalo:0x2c3f78,frentes:[cjV(1.2,15.2,0.5,15.9,24,"bazar2","commercial",0x2c3f78,{luz:true})],fuera(E,R){const L=28;orB("lac",0,L+0.006,16.4,L+0.14,4.6,7.4,C3(0xc09a34));orB("lac",0,L+0.006,16.4,L+0.16,3.3,4.6,C3(0xa8342c));orB("lac",3.4,L+0.14,12.6,L+0.2,5,6.9,C3(0xa8342c));for(let i=0;i<8;i++)orB("lac",4.2+i*1,L+0.2,4.9+i*1,L+0.22,5.5,i%3?6.2:6.5,B);for(let i=0;i<16;i++)orB("lac",0.8+i*0.95,L+0.16,1.5+i*0.95,L+0.18,3.75,4.15,B);
    for(const a of [0,5.4,10.8,16])orBC("stuc",a,L+0.01,a+0.4,L+0.3,0.1,3.3,C3(0x2c3f78));orBC("met",11,L-3,11.3,L-2.7,7,11,BC.grisO);orB("met",8.4,L-3,13.8,L-2.8,9.4,12.6,C3(0x3a3c40));orBC("met",3,10,5.4,12.4,6.9,8,cmul(BC.metal,0.8));}});
  // toldo rojo, local blanco y la cocinería de dos cortinas
  cjSur(488,-49.5,-30.6,-181.5,16,{ye:4.5,col:0xc4c2ba,zocalo:0x7c7a74,frentes:[cjA(0.4,3,0.3,3.2,10,"puesto","commercial",0x8a3a30),cjV(3.8,8.4,3.5,8.8,11,"ropa","commercial",0x8c8e90),cjC(9.4,13.4,0x3a3c3e),cjA(14,18.2,9.2,18.6,12,"soda","commercial",0x3a3c3e)],fuera(E,R){const L=16;cjToldos(L,0.2,3.3,3.5,1.2,C3(0xa83a34),R);suCenefa("s",L,3.6,8.8,3.2,4.3,C3(0xd0cec8),C3(0x8a3a44),0.12);suCenefa("s",L,9.1,18.7,3.2,4.4,C3(0x7fa8a0),C3(0xe0dcc8),0.12);}});
  // pollos: cinco vanos blancos
  cjSur(487,-65.6,-49.7,-181.5,18,{ye:4.3,col:0xd2d0c8,zocalo:0x6a6660,frentes:[cjA(0.5,3.2,0.3,5.9,10,"bazar2","commercial",0x4a4c50),cjV(6.8,12.4,6.4,15.6,14,"soda","commercial",0x3a3d40,{luz:true}),cjC(13,15.4,0x8a3a30)],fuera(E,R){const L=18;for(let i=0;i<6;i++)orBC("stuc",i*3.1,L+0.01,i*3.1+0.36,L+0.24,0.1,4.3,B);orB("stuc",0,L+0.006,15.9,L+0.3,3.4,4.5,B);for(let i=0;i<9;i++)orB("lac",4.2+i*0.75,L+0.3,4.75+i*0.75,L+0.32,3.75,4.25,C3(0xa8342c));suFalsaB("s",L,[3.6,6.2,0.9,2.8],3,5401);orBC("met",3,8,4.2,9.2,3.9,5.6,C3(0x4a4642));}});
  // cuatro locales bajos: morado, fotocopias, todo a un precio, seguros
  cjSur(486,-81.4,-66,-180,13,{ye:4.1,v:2.6,col:0x9a968c,zocalo:0x4a4844,frentes:[cjC(0.3,3.4,0x4a4a50),cjV(3.9,7.2,3.7,7.4,9,"computacion","civic",0x3a3d40),cjA(7.8,10.4,7.6,10.6,9,"almacen","commercial",0x3a3c40),cjA(11,15,10.8,15.1,9,"tramites","civic",0x3a3c5a)],fuera(E,R){const L=13;for(const [a,b,k,t] of [[0.1,3.6,0x4a3a78,0xc8a43a],[3.7,7.4,0x3a3c44,0xc4c2bc],[7.5,10.6,0x8a3a30,0xe0d8c8],[10.7,15.3,0x3a3a68,0xc8c4d0]])suCenefa("s",L,a,b,2.95,3.9,C3(k),C3(t),0.14);cjToldos(L,3.8,7.3,2.95,1,C3(0x5a5c60),R);}});
  // bar de ladrillo con sus quitasoles
  cjSur(485,-89.6,-81.6,-180,16,{ye:5,col:0x8a5a44,mat:"brick",zocalo:0x3a2c24,frentes:[cjA(1,6.8,0.4,7.6,12,"soda","commercial",0x3a2c24,{luz:true})],fuera(E,R){const L=16;orB("wood",0.6,L+0.006,7.4,L+0.1,3.5,4.6,C3(0x3a2a20));for(let i=0;i<5;i++)orB("lac",1.6+i*0.95,L+0.1,2.3+i*0.95,L+0.12,3.75,4.35,C3(0xc8b890));acylL("lac",1,4.8,L-0.2,0.5,0.5,12,C3(0x6a4a34),true);}});
  // quiosco blanco de la esquina del pasaje
  cjSur(484,-97.4,-90,-180,9,{ye:3.9,v:2.5,col:0xc8c6be,zocalo:0x8a8780,frentes:[cjV(0.8,6.6,0.4,7,7.6,"farmacia","medical",0x5a6a78)],fuera(E,R){orBC("stuc",-0.2,9.02,7.6,10.4,2.95,3.2,B);}});
  /* ---- esquina oriente de Monumento ---- */
  cjSur(480,-126.6,-102.8,-178.6,21,{ye:7.2,v:2.7,col:0xcac9c2,zocalo:0x7c7a76,frentes:[cjA(0.6,4.6,0.4,5.4,10,"bazar2","commercial",0x3a3c40),cjA(5.8,9.8,5.6,10.2,10,"libreria","civilian",0x4a4c50),cjC(10.8,14.6,0x3a3c40),cjV(15.2,19.4,15,19.8,10,"peluqueria","commercial",0x3a3d40),cjC(20.2,23.2,0x8c8a84),{s:"w",t0:2,t1:6,i0:0.5,i1:9.4,d:12,tipo:"abierta",baja:0.1,cortina:0x4a4c50,rubro:"ropa",caja:[5,8,"commercial"]}],fuera(E,R){const L=21;suHilera("s",L,0.5,23.3,9,4.4,6.4,5420);suHilera("w",0,0.5,20.5,8,4.4,6.4,5440);suCenefa("s",L,15,19.8,3.1,4,C3(0x4a7a3a),B,0.14);suCenefa("s",L,0.4,9.8,3.1,3.9,C3(0x3a5a7a),C3(0xc8c4b8),0.1);orBC("stuc",-0.3,L+0.01,24,L+0.7,4,4.2,B);
    cjToldos(L,20,23.6,3.1,1.3,C3(0x3a5a8a),R);}});
  // cortinas rayadas, oficina de previsión y el local morado
  const mo=(id,x,z,W,L,o)=>bEdificio(Object.assign({id,x,z,ang:0,W,L,Y:0.2,v:2.8,techo:"plano"},o)),w=(t0,t1,i0,i1,d,r,tb,c,o)=>Object.assign(cjA(t0,t1,i0,i1,d,r,tb,c,o),{s:"w"});
  mo(482,-128.6,-226.2,24,12,{ye:5,col:0xbcbab2,zocalo:0x8a8882,frentes:[cjC(0.8,4.8,0x3a3c3e,"w"),w(5.6,9.6,0.4,11.6,18,"bodegam","industrial",0x6a6c6a)],fuera(E,R){giRayadoO(0.9,4.7,-0.01,0.4,2.6,R);giRayadoO(10,11.8,-0.01,0.4,2.4,R);}});
  mo(481,-128.6,-239.4,26,13,{ye:10.2,v:2.9,col:0xd0cfc8,zocalo:0x9a9892,frentes:[Object.assign(cjV(1,10,0.4,12.4,14,"tramites","civic",0x3a3d40,{luz:true}),{s:"w"})],fuera(E,R){suHilera("w",0,0.4,12.6,7,4.6,6.4,5460);suHilera("w",0,0.4,12.6,7,7.4,9.4,5480);orB("lac",-0.16,0.6,-0.006,12.4,3.3,4.4,B);for(let i=0;i<8;i++)orB("lac",-0.18,4+i*0.8,-0.165,4.55+i*0.8,3.6,4.1,C3(0xa8342c));orB("lac",-0.18,2.6,-0.165,3.5,3.55,4.15,C3(0xa8342c));}});
  // edificio de ladrillo de cuatro pisos con su escalinata
  mo(483,-124.4,-267.4,19,26.4,{Y:1.05,ye:13,v:2.5,mat:"brick",col:0x84553e,zocalo:0xc8c6be,frentes:[w(11.4,14.4,6,20,12,"hallmuni","civic",0x3a3c40,{baja:0,luz:true}),cjC(2,4.6,0x7c7e80,"w")],fuera(E,R){const z=C3(0xc6c4bc);for(const [a,b] of [[0,2],[4.6,11.4],[14.4,26.4]])orB("stuc",-0.08,a,-0.006,b,1.05,4.6,z);orB("stuc",-0.08,0,-0.006,26.4,3.6,4.6,z);orBC("stuc",-1.8,10.2,-0.1,15.6,3.65,3.95,z);for(const y of [5.2,8,10.8])for(let i=0;i<9;i++)suFalsaB("w",0,[0.9+i*2.9,2.3+i*2.9,y,y+1.5],2,5500+i+y*10|0,BC.grisO);for(const t of [1,17,20,23])suFalsaB("w",-0.07,[t,t+1.4,2.2,3.2],2,5590+t,BC.grisO);
    for(let i=0;i<6;i++)for(const [p,q] of [[8,12.9],[12.9,17.8]])orBC("brick",-0.02-(6-i)*0.4-1.6,p,-0.02-(5-i)*0.4-(i===5?0:1.6),q,0,0.2+i*0.17,cmul(C3(0x8a5a48),0.9+R()*0.2));for(const b of [7.7,17.8])orBC("stuc",-4,b,-0.1,b+0.3,0,1.3,z);}});
  estEn("@cha",-135,-268,0,cjCalle);}
// rayados en una fachada que mira al poniente
function giRayadoO(t0,t1,x,y0,y1,R){const K=[0x3a8a8a,0xb0642c,0x3a3a44,0x8a8c90];for(let i=0;i<9;i++){const t=lerp(t0,t1-0.5,i/9),y=lerp(y0,y1,0.25+R()*0.4),k=C3(K[Math.floor(R()*4)]);aseg("pint",[x-0.004*i%0.012,y,t],[x,y+0.3+R()*0.6,t+0.1+R()*0.5],0.09,k);aseg("pint",[x,y+0.5,t+0.1],[x,y-0.1+R()*0.3,t+0.4],0.07,k);}}
/* ---- veredas, quitasoles, rejas y puestos: marco desde (-135,-268), b = al sur ---- */
function cjCalle(){const R=aRand(6901),Y=0.15,N=C3(0x24262a),lv=PZ_LEVE,k=C3(0x9c9a90);
  for(let i=0;i<31;i++){const a=9+i*3.62;if(a>119)break;orPlano("conc",a,a>34?(a>68?86.6:88.1):89.5,a+3.58,a>102?94.8:95.2,Y+0.013,true,cmul(k,0.84+R()*0.18));}
  for(let i=0;i<20;i++)orPlano("conc",4,2+i*4.4,i<6?8.2:6.3,6.36+i*4.4,Y+0.013,true,cmul(k,0.84+R()*0.18));
  // quitasoles del bar con sus mesas
  for(const [a,e] of [[46.8,0],[49.6,0.16],[52.4,0]]){acylL("met",a,Y,91,0.035,2.5,8,BC.metal,false);orCol(a-0.2,90.8,a+0.2,91.2,Y,Y+2.4);for(let i=0;i<8;i++){if(e&&i%3===1)continue;const p=i/8*6.2832,q=(i+1)/8*6.2832,P=[[a+Math.cos(p)*1.35,Y+2.15-e,91+Math.sin(p)*1.35],[a,Y+2.75,91],[a,Y+2.75,91],[a+Math.cos(q)*1.35,Y+2.15-e,91+Math.sin(q)*1.35]];lq("fab",P[0],P[1],P[3],P[3],cmul(C3(0xb09a68),0.85+R()*0.25));lq("fab",P[3],P[1],P[0],P[0],C3(0x6a5c40));}rbSilla(a+0.9,91.3,1.4,Y,0x5a3c2c,R()<0.4);rbSilla(a-0.8,90.6,-1.6,Y,0x5a3c2c,R()<0.4);}
  // reja y portón del pasaje
  orEn(33,88.4,0.3,0,()=>suRejaB(0,0,2,0,Y,2.4,N,0.15));suRejaB(36.2,88.4,37.4,88.4,Y,2.4,N,0.15);
  // reja de la escalinata y de la oficina
  for(const [p,q] of [[2,8],[18.4,25]])suRejaB(5.6,p,5.6,q,Y,2,N,0.16);orEn(5.6,8.4,2.6,0,()=>suRejaB(0,0,2,0,Y,2,N,0.16));suRejaB(5,29,5,36.5,Y,1.2,N,0.3);suRejaB(5,43,5,52,Y,1.2,N,0.3);
  // puestos de la esquina: toldos caídos y mesones con cajas
  for(const [a,b,c,g] of [[12,92.6,0x3a5a9a,0.1],[18,92.8,0xc8c6c0,-0.12],[84,90.6,0x8a3a34,0.08]])orEn(a,b,g,0,()=>{for(const [u,v,h] of [[0,0,2.2],[2.6,0,2.2],[0,1.7,2],[2.6,1.7,0.7]])aseg("met",[u,Y,v],[u,Y+h,v],0.035,BC.metal);const P=[[-0.1,Y+2,1.8],[2.7,Y+0.7,1.8],[2.7,Y+2.22,-0.1],[-0.1,Y+2.22,-0.1]];lq("fab",...P,C3(c));lq("fab",...[...P].reverse(),cmul(C3(c),0.6));orBC("wood",0.3,0.3,2,0.95,Y+0.7,Y+0.76,BC.madera);for(const u of [0.35,1.9])aseg("wood",[u,Y,0.6],[u,Y+0.7,0.6],0.05,BC.madera);for(let i=0;i<3;i++)orB("caj",0.4+i*0.5,0.4,0.8+i*0.5,0.75,Y+0.76,Y+0.95,C3(0x8a6c44));});
  // muros rayados de los sitios del norte
  for(let i=0;i<9;i++)orBC("conc",4.6,-30+i*3.1,4.8,-27+i*3.1,0.1,2.3,cmul(C3(0x8a8880),0.85+R()*0.2));for(const b of [-29,-23,-16,-9])giRayadoO(b,b+4.6,4.59,0.4,2,R);
  PZ_LEVE=true;let s=6910;for(const [x,z,h,t] of [[-129.4,-206,7,0],[-129.6,-246,7,0],[-129.6,-262,8,1],[-118,-173.4,6,1],[-104,-173.4,5.4,0],[-97,-173.6,5,0],[-62,-173.6,6,0],[-24,-174,6,1]]){orB("dark",x+134.5,z+267.5,x+135.5,z+268.5,Y+0.014,Y+0.022,C3(0x3a2f26));pzArbol(x,z,h,t,Y+0.004,s++);}PZ_LEVE=lv;orPapeles(10,89,120,95,Y+0.02,70,R);}
