/* Metrorunners · js/mundo/maipu-transversal.js — la vereda oriente de Primera Transversal entre 5 de Abril y Blanco Encalada (Maipú real), sin marcas.
   Fuentes (dic. 2026): huellas abiertas, satélite y Street View (mayo y diciembre de 2025). Se entra a los locales; las casas y los segundos pisos van cerrados.
   Estimado: altos, interiores y todo lo que tapan los árboles. Rejas, árboles y cables, en maipu-transversal-frente.js. Script clásico. */
"use strict";
// [centro x, z, ancho de oriente a poniente, largo de norte a sur, giro en grados]
const PT_H={380:[405.6,-42.9,7.7,15.3,-1.4],381:[415.5,-40.3,9.8,16.6,-1.1],382:[425.8,-43.9,8.4,16.6,-1.9],384:[415.4,-98.9,14.1,9.8,1.8],385:[414.6,-109.3,10.6,7.8,1.6],386:[415.3,-118.1,9.6,7.4,4],387:[423.6,-128.2,20.9,8.4,2.3],
  388:[422.4,-149.3,15.6,8.2,5.9],389:[422,-139.2,13,9.6,5.9],390:[424.4,-168.4,13.4,11.4,4.3],391:[421.6,-190.6,12.4,8.2,3.8],392:[428,-202.2,15.6,11.4,3.8],393:[432.9,-213.8,21,8.2,1.5],394:[428.4,-235,12,20,2],395:[431,-291,7,15.8,2.8]};
// el mapa de alrededor no pone nada propio donde van estas construcciones
LJ_SIN.push(...Object.values(PT_H).map(([x,z,w,l])=>[x-w/2-1.6,x+w/2+1.6,z-l/2-1.2,z+l/2+1.2]),[414,437,-154.5,-132.6],[431,445,-174,-150.5],[414,437,-210,-185.5],[424,437,-240,-222]);
const PT_P=id=>{const [x,z,W,L,g]=PT_H[id],ang=g*Math.PI/180,c=Math.cos(ang),s=Math.sin(ang);return {id,x:x-W/2*c+L/2*s,z:z-W/2*s-L/2*c,ang,W,L};};
const ptArma=(id,o)=>bEdificio(Object.assign(scCasa(Object.assign(PT_P(id),{f:"w",p:1},o,{v:o.ven})),{v:o.v||2.2}));
// toldo tirante sobre la vereda, con sus dos brazos y algún paño roto
function ptToldo(t0,t1,y,v,k,R){const n=Math.max(2,Math.round((t1-t0)/1.5));for(let i=0;i<n;i++){const p=lerp(t0,t1,i/n),q=lerp(t0,t1,(i+1)/n);if(R()<0.16)continue;suAlero("fab",[[-0.02,y,p],[-0.02,y,q],[-v,y-0.4,q],[-v,y-0.4,p]],cmul(k,0.85+R()*0.25));orCara("fab","w",-v,p,q,y-0.62,y-0.4,k);}
  for(const t of [t0+0.04,t1-0.04])aseg("met",[0,y-0.35,t],[-v,y-0.42,t],0.035,BC.grisO);aseg("met",[-v,y-0.42,t0],[-v,y-0.42,t1],0.035,BC.grisO);}
// terraza de mesas delante de un local
function ptMesas(L,k,R){for(const [a,b] of L)orEn(a,b,R()*0.8,0,()=>{rbMesa(0,0,0.15,0x5a4430,R()<0.25);rbSilla(0.85,0.1,1.6,0.15,k,R()<0.4);if(R()<0.7)rbSilla(-0.85,0,-1.5,0.15,k,R()<0.5);});}
function ptJardinera(a0,b0,a1,b1,h,mat,k,R){orBC(mat,a0,b0,a1,b1,0.1,0.15+h,k);orB("dark",a0+0.05,b0+0.05,a1-0.05,b1-0.05,0.15+h,0.16+h,C3(0x3a2f26));const L=Math.max(a1-a0,b1-b0),n=Math.round(L/0.7);for(let i=0;i<n;i++){if(R()<0.35)continue;const t=(i+0.5)/n,p=inPt(lerp(a0,a1,a1-a0>b1-b0?t:0.5),lerp(b0,b1,a1-a0>b1-b0?0.5:t));pzMata(p[0],0.15+h,p[1],0.6+R()*0.3,0.35+R()*0.35,R()<0.5?0x8a7a4c:0x5f7040);}}
let PT_M=null;const inPt=(a,b)=>{const c=Math.cos(PT_M.ang),s=Math.sin(PT_M.ang);return [PT_M.x+a*c-b*s,PT_M.z+a*s+b*c];};
function transversalConstruir(){const B=BC.blanco;
  /* ---- esquina con 5 de Abril ---- */
  // oficina de la esquina: cubo blanco alto sobre base de ladrillo
  ptArma(380,{ye:4.5,techo:"plano",v:2.4,col:0xdcdad2,zocalo:0x7a3f30,frentes:[{s:"s",t0:1.2,t1:6.4,d:13,i0:0.3,i1:7.4,tipo:"vitrina",puerta:0.4,marco:0x2c2f32,rubro:"tramites",caja:[3.4,8.6,"civic"],luz:true}],mas(E,R){const k=C3(0x8a7468);
    orB("brick",-0.06,-0.06,-0.004,E.L+0.06,0.1,2.1,k);orB("brick",-0.06,-0.06,E.W+0.06,-0.004,0.1,2.1,k);orB("brick",E.W+0.004,-0.06,E.W+0.06,E.L+0.06,0.1,2.1,k);for(const [p,q] of [[-0.06,1.3],[6.3,E.W+0.06]])orB("brick",p,E.L+0.004,q,E.L+0.06,0.1,2.1,k);
    suFalsaB("w",-0.06,[2,4.6,1,2],3,3801);suFalsaB("w",-0.06,[9,12.4,1,2],4,3802);suCenefa("w",0,9.4,14.6,2.9,4,B,C3(0x9a3a34),0.1);suCenefa("s",E.L,0.8,6.8,3,4,B,C3(0x9a3a34),0.1);orBC("met",2.4,4,3.6,5.2,4,4.9,BC.metal);}});
  // restorán de teja con toldo verde hacia 5 de Abril
  ptArma(381,{f:"s",ye:3.1,sube:1.9,techo:"a",vuelo:0.25,v:2.35,col:0xd6d2c6,colT:0x8f4a38,zocalo:0x3f6f94,frentes:[{s:"s",t0:0.5,t1:5.9,d:10,tipo:"vitrina",puerta:3.9,marco:0x2c5a4c,rubro:"soda",caja:[4.4,5.4,"commercial"]},{s:"s",t0:6.4,t1:9.5,tipo:"cerrada",cortina:0x5c5a50}],mas(E,R){const L=E.L;
    for(const a of [0.1,3,6]){orBC("stuc",a,L+2.6,a+0.28,L+2.88,0.1,2.5,a===3?C3(0x3f6f94):B);}for(let i=0;i<4;i++)if(i!==2)suAlero("fab",[[0.1+i*1.55,2.95,L+0.04],[1.65+i*1.55,2.95,L+0.04],[1.65+i*1.55,2.5,L+3],[0.1+i*1.55,2.5,L+3]],cmul(C3(0x2f6a54),0.85+R()*0.25));aseg("met",[0.1,2.5,L+2.95],[6.3,2.5,L+2.95],0.05,BC.grisO);
    orB("wood",6.3,L+0.02,9.7,L+0.3,2.65,3.75,C3(0x6a5a48));suCenefa("s",L+0.04,1.2,4.6,3.05,3.7,C3(0xb0392c),C3(0xe0d8c0),0.12);orBC("brick",6.6,9,7.5,9.8,4,5.5,B);PT_M=E;ptJardinera(3.4,L+2.6,5.9,L+2.9,0.4,"brick",C3(0x3f6f94),R);ptMesas2(R,[[1.6,L+1.4],[4.4,L+1.5]]);}});
  // casa de teja con su cochera
  ptArma(382,{f:"s",sube:1.9,techo:"b",vuelo:0.22,col:0xbdb4a0,colT:0x8a4c3a,ven:[[0.7,2.5,1,2.1],[5.8,7.8,1,2.1]],pu:[3.6,0x4a3424],mas(E){const L=E.L;suAlero("zinc",[[4.6,2.6,L],[8.4,2.6,L],[8.4,2.4,L+4.4],[4.6,2.4,L+4.4]],C3(0x7c7a72));for(const a of [4.7,8.2])orBC("met",a,L+4.2,a+0.1,L+4.3,0.1,2.4,BC.grisO);}});
  /* ---- al medio de la cuadra ---- */
  // almacén de rejas azules
  ptArma(384,{ye:3.65,techo:"plano",v:2.4,col:0x9c988c,zocalo:0x2a4a94,frentes:[{s:"w",t0:0.5,t1:4.7,d:9,tipo:"abierta",baja:0.1,cortina:0x2446a0,rubro:"almacen",caja:[2.2,5.4,"commercial"]},{s:"w",t0:5.3,t1:9.3,tipo:"cerrada",cortina:0x2446a0}],mas(E,R){ptToldo(0.4,4.9,2.95,1.1,C3(0x2c2e32),R);suCenefa("w",0,5.2,9.4,2.8,3.4,C3(0x24407c),C3(0xd8d4c4),0.1);}});
  // tienda turquesa de artesanías, con banderines
  ptArma(385,{ye:2.9,sube:1.5,techo:"a",vuelo:0.35,v:2.2,col:0x3f9c92,colT:0x8c8a82,zocalo:0x2f7a72,frentes:[{s:"w",t0:3.4,t1:7.4,d:8.4,tipo:"vitrina",puerta:0.3,marco:0xd2c49c,rubro:"ropa",caja:[2.2,5,"civilian"]}],mas(E,R){suFalsaB("w",0,[0.7,2.6,0.9,2.1],3,3851,B);orBC("wood",-0.9,3.5,-0.1,7.3,0.1,0.3,C3(0x8a6a48));
    for(const [p,q] of [[0.1,7.7]]){aseg("met",[-1,2.5,p],[-1,2.5,q],0.015,BC.negro);for(let i=0;i<18;i++){const t=lerp(p,q,(i+0.5)/18);if(R()<0.2)continue;const k=C3([0xb8402e,0xd0a030,0x2f6a9c,0x4a8a48][i%4]);muTri("fab",[-1,2.49,t-0.14],[-1,2.49,t+0.14],[-1,2.22,t],[-1,2.22,t],k);muTri("fab",[-1.005,2.49,t+0.14],[-1.005,2.49,t-0.14],[-1.005,2.22,t],[-1.005,2.22,t],k);}for(const t of [p,q])orBC("met",-1.04,t-0.03,-0.98,t+0.03,0.1,2.55,BC.grisO);}}});
  // centro de atención blanco, con la losa del acceso
  ptArma(386,{ye:4,techo:"plano",v:2.5,col:0xdeddd6,frentes:[{s:"w",t0:0.6,t1:6.8,d:8.6,tipo:"vitrina",puerta:2.4,marco:0xc8c8c4,rubro:"dental",caja:[4.6,6.2,"medical"],luz:true}],mas(E,R){orB("conc",-1.5,-0.1,-0.04,E.L+0.1,2.85,3.05,C3(0xc2c0b6));orCol(-1.5,-0.1,-0.04,E.L+0.1,2.85,3.05);for(const b of [0.1,7.1])orBC("met",-1.45,b,-1.33,b+0.12,0.1,2.85,BC.metal);for(const [p,k] of [[2.8,0xb83a5c],[3.3,0xd09a30],[3.8,0x4a8a48]])orB("lac",-0.03,p,0,p+0.32,3.4,3.7,C3(k));orCara("lac","w",-0.02,2.6,4.6,3.15,3.32,C3(0x5c6064));}});
  // casa blanca de dos pisos con comedor abajo
  ptArma(387,{p:2,ye:5.4,techo:"plano",v:2.4,col:0xd8d7d0,frentes:[{s:"w",t0:0.5,t1:4.9,d:10,tipo:"abierta",baja:0,rubro:"soda",caja:[2.2,6.4,"commercial"]},{s:"w",t0:5.4,t1:7.9,tipo:"tapiada"}],mas(E,R){for(const t of [0.9,4.6])suFalsaB("w",0,[t,t+2.4,3.6,4.7],3,3870+t|0);ptToldo(0.4,4.9,3.05,1.6,C3(0xd2d0c6),R);ptToldo(1,3.2,4.95,0.6,C3(0x2f6a54),R);for(let i=0;i<4;i++)orB("met",4+i*4,-0.5,4.8+i*4,-0.02,3.8,4.4,BC.metal);}});
  // la casa de techo a pique: dos locales abajo, balcón y letreros arriba
  ptArma(389,{ye:3.1,sube:5.6,techo:"a",vuelo:0.5,v:2.4,col:0xb9ad92,colT:0x5c564c,zocalo:0x3c3a36,frentes:[{s:"w",t0:0.5,t1:4.6,d:9,tipo:"abierta",baja:0,rubro:"soda",caja:[2,5.4,"commercial"]},{s:"w",t0:5.1,t1:9.1,d:9,tipo:"vitrina",puerta:0.4,marco:0x2c2c2c,rubro:"peluqueria",caja:[2.6,6,"civilian"]}],mas(E,R){
    orB("wood",-1.4,0.2,-0.02,9.4,2.85,3,C3(0x3c342c));orCol(-1.4,0.2,0,9.4,2.85,3);suCenefa("w",-1.4,0.3,9.3,2.95,3.5,C3(0x2a2826),C3(0xc8a860),0.06);suCenefa("w",-1.38,0.5,4.4,3.55,4.4,C3(0xb0b4c0),C3(0x9a3a6c),0.04);suCenefa("w",-1.38,4.9,9.1,3.55,4.4,C3(0x26282c),C3(0xd6d2c6),0.04);
    for(const b of [0.3,4.7,9.1])orBC("wood",-1.36,b,-1.2,b+0.16,0.1,4.5,C3(0x3c342c));suFalsaB("w",-0.02,[3,4.7,3.7,5.2],2,3891);suFalsaB("w",-0.02,[5,6.6,3.7,5.2],2,3892);for(const [b0,y0,b1,y1] of [[-0.5,2.55,4.8,8.72],[4.8,8.72,10.1,2.55]])aseg("wood",[-0.52,y0,b0],[-0.52,y1,b1],0.3,C3(0x4a4038));
    suRejaB(-2.8,-0.1,-2.8,3.2,0.1,2.2,C3(0x24262a),0.22);suRejaB(-2.8,5,-2.8,9.6,0.1,2.2,C3(0x24262a),0.22);for(const b of [3.6,6.2])orEn(-3.9,b,0.3,0,()=>{for(const g of [-0.22,0.22])lq("wood",[g*2,0.16,0],[g*2,0.16,0.6],[0,1.1,0.6],[0,1.1,0],g<0?C3(0xa08458):C3(0x8a7048));});}});
  // restorán de tablas oscuras con letrero rojo y jardineras
  ptArma(388,{ye:4.6,techo:"plano",v:2.5,mat:"wood",col:0x5a5046,zocalo:0x3a322a,frentes:[{s:"w",t0:0.5,t1:7.7,d:11,tipo:"vitrina",puerta:3,marco:0x9a3a34,rubro:"soda",caja:[5.6,7,"commercial"],luz:true}],mas(E,R){PT_M=E;ptToldo(0.3,8,3.2,2.2,C3(0x3a3c3a),R);suCenefa("w",0,0.2,8,4,4.95,C3(0x8c3430),C3(0xd8c8a8),0.2);for(const [p,q] of [[0.4,3.4],[4.2,7.9]])suFalsaB("w",0,[p,q,3.3,3.9],4,3880+p|0);
    ptJardinera(-3.3,0,-2.9,3,0.55,"wood",C3(0x3a322a),R);ptJardinera(-3.3,4.6,-2.9,8.2,0.55,"wood",C3(0x3a322a),R);ptMesas([[-1.6,1.4],[-1.7,6.4]],0x8c3430,R);}});
  /* ---- esquina de Capitán Viel ---- */
  // restorán blanco de dos pisos: balcón corrido, toldos verdes y terraza con ventanales
  ptArma(390,{p:2,ye:5.5,sube:1.1,techo:"b",v:2.4,col:0xdddbd3,colT:0x8c6a50,frentes:[{s:"w",t0:0.6,t1:5.6,d:10,tipo:"vitrina",puerta:1.9,marco:0xd6d4cc,rubro:"soda",caja:[3.4,6.4,"commercial"],luz:true},{s:"w",t0:6.1,t1:10.9,d:8,tipo:"abierta",baja:0.15,rubro:"panaderia",caja:[2.4,4.6,"commercial"]}],mas(E,R){const G=C3(0x1f4a3c);PT_M=E;
    for(const t of [1,5.4,8.4])suFalsaB("w",0,[t,t+1.9,3.7,4.8],2,3900+t|0);orB("wood",-0.05,3.6,0,4.5,3.25,5.2,C3(0x7a3a2a));scBalcon("w",0,0.3,11.1,3.3,B,"met");ptToldo(0.3,11.1,2.95,3,G,R);
    for(let i=0;i<6;i++){const b=0.3+i*2.16;if(i===2)continue;orBC("brick",-3.2,b,-3,Math.min(11.1,b+2.1),0.1,0.75,C3(0x8a5040));if(R()>0.3)orCara("glass","w",-3.1,b,Math.min(11.1,b+2.1),0.75,1.9,BC.vidrio);orB("stuc",-3.2,b,-3.05,b+0.12,0.75,2.45,B);}
    ptMesas([[-1.5,1.6],[-1.6,6.9],[-1.4,9.6]],0x6a2c28,R);for(const b of [1.8,8.6]){aseg("wood",[-4,0.1,b],[-4,2.9,b],0.05,BC.madera);for(let i=0;i<6;i++){const t=i*1.047,u=t+1.047;lq("fab",[-4+Math.cos(t)*0.24,1.5,b+Math.sin(t)*0.24],[-4+Math.cos(u)*0.24,1.5,b+Math.sin(u)*0.24],[-4,2.85,b],[-4,2.85,b],G);}orCol(-4.1,b-0.1,-3.9,b+0.1,0.1,2.8);}}});
  // taller amarillo de la esquina norte
  ptArma(391,{ye:3.8,techo:"plano",v:2.6,col:0xb8962c,zocalo:0x6a5a24,frentes:[{s:"w",t0:0.6,t1:7.6,d:10,tipo:"abierta",baja:0,cortina:0x8c8a80,rubro:"ferreteria",caja:[5,6.6,"industrial"]}],mas(E,R){suAlero("zinc",[[-0.02,3.1,0.1],[-0.02,3.1,8.1],[-2.8,2.8,8.1],[-2.8,2.8,0.1]],C3(0x7c7a72));for(const b of [0.2,7.9])orBC("met",-2.75,b,-2.63,b+0.12,0.1,2.8,BC.grisO);suMural("s",E.L,1,7,0.6,2.5,0xb8962c,[0x26282c,0xa83a2c,0xd8d4c4],3911);
    for(let i=0;i<5;i++){const g=i*1.1;acylL("goma",1.2-3,0.15+i*0.2,1.2,0.33,0.18,12,C3(0x1c1c1e),true);}orCol(-2.13,0.87,-1.47,1.53,0.1,1.15);}});
  // casa blanca de teja detrás de los árboles
  ptArma(392,{sube:1.8,techo:"b",col:0xd6d2c8,colT:0x94523e,ven:[[1,3.2,1,2.2],[6.4,8.8,1,2.2]],pu:[4.4,0x3a2c22],mas(E){suAlero("q",[[-0.02,2.75,0.4],[-0.02,2.75,9.6],[-2.2,2.45,9.6],[-2.2,2.45,0.4]].slice(),C3(0x94523e));for(const b of [0.6,5,9.3])orBC("stuc",-2.15,b,-1.95,b+0.2,0.1,2.45,B);}});
  // casa rosada de techo quebrado, con dos portones
  ptArma(393,{ye:3.2,techo:"plano",v:2.05,col:0xb98478,zocalo:0x8a6058,frentes:[{s:"w",t0:0.4,t1:3.7,tipo:"cerrada",cortina:0x4a4642},{s:"w",t0:4.4,t1:7.8,d:9,tipo:"abierta",baja:0,cortina:0xc8c4b8,rubro:"vacio",caja:[2,5.4,"industrial"]}],mas(E,R){const L=E.L,W=E.W,K=C3(E.col),T=C3(0x6a4a3e),P=[[-0.3,3.1],[1.5,5.6],[L/2,7],[L-1.5,5.6],[L+0.3,3.1]];
    for(let i=0;i<4;i++){const [p,y]=P[i],[q,w]=P[i+1];for(const [a,r] of [[-0.01,0],[W+0.01,1]]){const V=[[a,3.2,p],[a,3.2,q],[a,w,q],[a,y,p]].map(v=>[v[0],Math.max(3.2,v[1]),v[2]]),U=r?V.slice().reverse():V;if(i===0||i===3)muTri("stuc",...(i===0?(r?[[a,3.2,q],[a,3.2,p],[a,w,q],[a,w,q]]:[[a,3.2,p],[a,3.2,q],[a,w,q],[a,w,q]]):(r?[[a,3.2,q],[a,3.2,p],[a,y,p],[a,y,p]]:[[a,3.2,p],[a,3.2,q],[a,y,p],[a,y,p]])),K);else lq("stuc",...U,K);}
      suAlero("zinc",[[-0.4,y+0.06,p],[-0.4,w+0.06,q],[W+0.4,w+0.06,q],[W+0.4,y+0.06,p]],cmul(T,i%3?1:0.85));aseg("wood",[-0.42,y,p],[-0.42,w,q],0.2,C3(0x7a3a34));}
    orCol(-0.3,1.5,W+0.3,L-1.5,3.2,5.6);orCol(-0.3,0,W+0.3,L,3.2,4.2);for(const t of [1.4,2.9,4.4,5.8])suFalsaB("w",-0.02,[t,t+1.1,3.9,5.1],2,3930+t|0,B);suCenefa("w",0,4.3,7.9,2.85,3.35,C3(0xd0ccc0),null,0.05);}});
  // casa larga de techo rojo, blanca, con su corredor
  ptArma(394,{sube:2.3,techo:"b",vuelo:0.4,col:0xd8d5cb,colT:0x94483a,ven:[[1,3.4,1,2.2],[5.6,8,1,2.2],[11.4,13.8,1,2.2],[16,18.6,1,2.2]],pu:[9.2,0x4a3424],mas(){for(const b of [0.4,6.6,12.8,19.2])orBC("stuc",-2,b,-1.8,b+0.2,0.1,2.31,B);suAlero("zinc",[[-0.02,2.72,0.3],[-0.02,2.72,19.5],[-2.1,2.42,19.5],[-2.1,2.42,0.3]],C3(0x8a4436));orB("wood",-2.02,0.4,-1.78,19.4,2.32,2.42,C3(0x5a4636));}});
  /* ---- esquina de Blanco Encalada: edificio blanco de dos pisos con tres locales ---- */
  ptArma(395,{p:2,ye:6.2,techo:"plano",v:2.6,col:0xdedcd4,zocalo:0x9a988e,frentes:[{s:"w",t0:0.5,t1:4.9,d:6.2,tipo:"vitrina",puerta:3,marco:0x3a3d40,rubro:"peluqueria",caja:[1.8,4,"civilian"]},{s:"w",t0:5.5,t1:9.7,tipo:"cerrada",cortina:0x8a5c50},{s:"w",t0:10.3,t1:15.2,d:6.2,tipo:"abierta",baja:0.1,rubro:"almacen",caja:[2.6,3.8,"commercial"],luz:true}],mas(E,R){
    for(const t of [0.8,3.3,6,8.2,10.8,13.2])suFalsaB("w",0,[t,t+1.7,4.1,5.3],2,3950+t|0);suCenefa("w",0,9.9,12.4,3.15,3.75,B,C3(0x3a3d40),0.08);suCenefa("w",0,12.6,15.4,3.15,3.75,B,C3(0x9a3a34),0.08);ptToldo(0.5,4.9,3.1,1.2,C3(0xa8a08a),R);ptToldo(10.2,15.3,3.1,1.2,C3(0x26282c),R);orB("conc",-0.12,-0.05,-0.005,E.L+0.05,6.05,6.45,B);orBC("stuc",1.5,1,4.5,3.6,5.6,7.4,B);}});
  transversalFrente();}
function ptMesas2(R,L){ptMesas(L,0x2f5a7a,R);}
