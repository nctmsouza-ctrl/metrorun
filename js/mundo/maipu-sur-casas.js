/* Metrorunners · js/mundo/maipu-sur-casas.js — las casas del sur (nivel C, cerradas) y el sur lejano: registro civil entero, clínica dental, comercio y patio del supermercado.
   Fuentes (dic. 2026): Street View de 2025 por Monumento, La Colonia, Alberto Llona y Gustavo Ross, y satélite. Sin marcas ni textos.
   Supuesto: todo lo de adentro, la espalda de las casas y las que no se ven desde la calle (73 a 81, solo satélite). Ejes derechos. Script clásico. */
"use strict";
[33,34,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,100].forEach(i=>SUR_HECHOS.add(i));
/* ---- casa cerrada: o = {id,x,z,W,L,f frente,p pisos,techo,col,colT,pa color del frontón,v ventanas [[t0,t1,y0,y1]],pu [t,color],mas(E)} ---- */
const scLado=(o,s)=>s==="e"?o.W:s==="s"?o.L:0,scOpu={n:"s",s:"n",e:"w",w:"e"};
function scPuerta(s,c,t,col){const e=s==="e"||s==="s"?1:-1,hz=s==="n"||s==="s",u=Math.min(c,c+e*0.07),v=Math.max(c,c+e*0.07);if(hz)orBC("wood",t,u,t+0.95,v,0.2,2.3,C3(col));else orBC("wood",u,t,v,t+0.95,0.2,2.3,C3(col));aseg("met",orPt(s,c+e*0.1,t+0.82,1.2),orPt(s,c+e*0.1,t+0.82,1.35),0.03,BC.metal);}
// frontón de otro color: triángulo pegado al hastial, por tramos
function scFronton(E,s,col,k){const c=scLado(E,s),e=s==="e"||s==="s"?1:-1,n=s==="e"||s==="w"?E.L:E.W,T={L:n,ye:E.ye,yc:E.yc},q=c+e*0.03;for(let i=0;i<10;i++){const a=n*i/10,b=n*(i+1)/10,P=[orPt(s,q,a,E.ye-0.1),orPt(s,q,b,E.ye-0.1),orPt(s,q,b,orAguaY(T,b)-0.04),orPt(s,q,a,orAguaY(T,a)-0.04)];lq(k||"pycor",...P,col);lq(k||"pycor",...P.slice().reverse(),col);}}
function scCasa(o){const ye=o.p===2?5.3:o.ye||2.9;return Object.assign({ang:0,ye,yc:ye+(o.sube||1.5),vuelo:0.45,v:2.2,zocalo:0x8a8274,frentes:[],fuera(E,R){const c=scLado(E,E.f),n=E.f==="e"||E.f==="w"?E.L:E.W;
    for(const [i,v] of (o.v||[]).entries())suFalsaB(E.f,c,v,Math.max(2,Math.round((v[1]-v[0])/0.7)),o.id*9+i);const t=scOpu[E.f];suFalsaB(t,scLado(E,t),[n*0.3,n*0.3+1.4,1.1,2.1],2,o.id*9+8);if(o.p===2)suFalsaB(t,scLado(E,t),[n*0.6,n*0.6+1.3,3.8,4.9],2,o.id*9+7);
    if(o.pu&&!CI_PLAN[o.id])scPuerta(E.f,c,...o.pu);if(o.pa)scFronton(E,E.f,C3(o.pa),o.paK);if(o.mas)o.mas(E,R);}},o);}
// balcón de fierro o madera en el frente
function scBalcon(s,c,t0,t1,y,col,k){const e=s==="e"||s==="s"?1:-1,q=c+e*0.9,B=(u0,u1,v0,v1,h0,h1,g)=>s==="e"||s==="w"?orBC(g,Math.min(u0,u1),v0,Math.max(u0,u1),v1,h0,h1,col):orBC(g,v0,Math.min(u0,u1),v1,Math.max(u0,u1),h0,h1,col);B(c,q,t0,t1,y-0.12,y,k);B(q-e*0.05,q,t0,t1,y+0.85,y+0.95,k);for(let t=t0;t<=t1;t+=(t1-t0)/8)B(q-e*0.05,q,t,t+0.06,y,y+0.85,k);}
// antejardín: reja o muro bajo con la puerta abierta
const scReja=(a,b0,b1,paso,h,col)=>{for(const [p,q] of [[b0,paso[0]],[paso[1],b1]])if(q-p>0.3){suRejaB(a,p,a,q,0.15,h,C3(col),0.22);orBC("brick",a-0.1,p,a+0.1,q,0.1,0.55,C3(0xb8b0a0));}};
const SC=[
  /* ---- vereda oriente de Monumento ---- */
  scCasa({id:8501,x:-134.2,z:140,W:8.2,L:6,f:"w",p:1,ye:3,techo:"a",col:0xc9c0a8,colT:0x77726a,v:[[0.8,2.6,1,2.1]],pu:[3.6,0x5e4128]}),
  // la del frontón rojo: balcón de madera y muro pintado con ventana de arco a la vereda
  scCasa({id:8502,x:-132.6,z:149.4,W:9.2,L:8.4,f:"w",p:2,sube:1.9,techo:"a",col:0xd8d0b8,colT:0x8a7a68,pa:0x94382e,v:[[1.4,3,3.7,4.9],[5,6.6,3.7,4.9],[5.6,7.4,1,2.2]],pu:[3.4,0x4a3424],mas(E){
    scBalcon("w",0,0.8,7.4,3.05,C3(0xb8a078),"wood");orB("stuc",-2.5,-0.4,-2.3,4.9,0.1,2.9,BC.blanco);orCol(-2.5,-0.4,-2.3,4.9,0.1,2.9);suMural("w",-2.33,-0.3,4.8,0.2,2.8,0xd4d2cc,[0x3a5a94,0x6a86b4,0x2a3a5a,0xb8c4d4],8502);
    orCara("dark","w",-2.53,0.9,2.7,0.9,1.9,BC.negro);for(let i=0;i<8;i++){const u=i/8,v=(i+1)/8,h=t=>1.9+Math.sin(Math.PI*t)*0.75;lq("dark",[-2.53,1.88,0.9+1.8*u],[-2.53,1.88,0.9+1.8*v],[-2.53,h(v),0.9+1.8*v],[-2.53,h(u),0.9+1.8*u],BC.negro);aseg("met",[-2.55,h(u),0.9+1.8*u],[-2.55,h(v),0.9+1.8*v],0.08,BC.negro);}
    aseg("met",[-2.55,0.9,1.8],[-2.55,2.6,1.8],0.05,BC.negro);aseg("met",[-2.55,1.8,0.9],[-2.55,1.8,2.7],0.05,BC.negro);scReja(-2.4,4.9,8.6,[5.6,7.8],1.9,0x2a2c2e);}}),
  // casa con segundo piso de tablas y un café adelante: cerco de palos verdes y letrero ancho
  scCasa({id:8503,x:-132.4,z:159.4,W:8.8,L:10.4,f:"w",p:2,sube:0.9,techo:"b",col:0xc6bda8,colT:0x8a8478,v:[[6.6,8.8,3.7,4.8]],mas(E,R){for(let i=0;i<16;i++)orB("wood",-0.06,0.4+i*0.36,0,0.73+i*0.36,3.2,5.25,cmul(C3(0x8a5a34),0.75+R()*0.45));
    orBC("wood",-2.5,0,-2.4,10.4,2.75,3.7,C3(0x4a4a40));suCenefa("w",-2.5,0.6,7.6,2.85,3.6,C3(0x4a4a40),C3(0xe0dcd0));for(let i=0;i<26;i++){const b=0.1+i*0.4;if(b>2&&b<3.5)continue;orB("wood",-2.48,b,-2.42,b+0.34,0.1,2.15+R()*0.1,cmul(C3(0x3f5a48),0.8+R()*0.4));}orCol(-2.52,0,-2.38,2,0.1,2.7);orCol(-2.52,3.6,-2.38,10.4,0.1,2.7);for(let i=0;i<34;i++)orB("wood",-2.46,0.1+i*0.3,-2.42,0.22+i*0.3,2.2,2.75,C3(0xa08a64));suAlero("zinc",[[0,3,0],[0,3,10.4],[-2.6,2.72,10.4],[-2.6,2.72,0]],C3(0x8f8a7c));
    orEn(-1.9,6.2,0.4,0,()=>{rbMesa(0,0,0.2,0x6a4628);rbSilla(0.9,0.2,1.6,0.2,0x3f5a48,false);rbSilla(-0.8,0.3,-1.4,0.2,0x3f5a48,true);});}}),
  // par de casas blancas de dos pisos con el frontón de ladrillo a medias
  scCasa({id:8504,x:-132.8,z:177.4,W:9.6,L:9.8,f:"w",p:2,sube:1.8,techo:"a",col:0xdcdad2,colT:0xa0604a,pa:0xa8583a,paK:"brick",v:[[0.9,2.2,3.6,4.8],[6.8,8.4,3.6,4.8],[0.9,3.4,0.9,2.2],[6.6,8.6,0.9,2.2]],pu:[4.4,0x3a3d40],mas(){orB("brick",-0.04,2.6,0,5.6,2.9,5.3,C3(0xa8583a));suFalsaB("w",-0.04,[3.4,5,3.6,4.8],2,8604);scReja(-2.5,-0.4,10.2,[6,8.6],1.9,0x2a2c2e);suAlero("zinc",[[0,2.8,0],[0,2.8,5],[-2.8,2.55,5],[-2.8,2.55,0]],C3(0x9a9c98));}}),
  scCasa({id:8505,x:-132.8,z:190.8,W:9.6,L:10.4,f:"w",p:2,sube:1.8,techo:"a",col:0xd6d4cc,colT:0x8a5040,v:[[4.8,6.8,3.6,4.8],[1.2,3,0.9,2.2]],pu:[4,0x5e4128],mas(){orBC("stuc",-2.6,-0.6,-2.4,0.6,0.1,2.1,BC.blanco);for(const [p,q] of [[0.7,4.6],[6.2,10.4]])orBC("wood",-2.55,p,-2.45,q,0.1,2.3,C3(0x4a4640));orB("wood",-2.56,0.7,-2.44,10.4,2.3,2.4,C3(0x2c2a28));suAlero("fab",[[0,3,0.5],[0,3,7],[-2.4,2.5,7],[-2.4,2.5,0.5]],C3(0x2c2c2e));}}),
  /* ---- vereda poniente ---- */
  scCasa({id:8506,x:-160.4,z:154.2,W:9.6,L:9,f:"e",p:1,ye:3,techo:"a",col:0xd2ccba,colT:0x9a5a42,v:[[1,3.2,1,2.2],[5.8,7.8,1,2.2]],pu:[4,0x7a4a2e],mas(E){const B=BC.blanco;for(const b of [0.2,4.4,8.6])orBC("stuc",12.6,b,12.9,b+0.3,0.1,2.8,B);orB("wood",9.6,0.2,13,8.9,2.8,2.92,B);scReja(13.2,-0.6,9.8,[3.2,5.4],2,0xd6d4cc);for(let i=0;i<9;i++)orB("wood",9.8+i*0.36,0.1,9.9+i*0.36,9,2.92,3.02,C3(0xb8a888));}}),
  scCasa({id:8507,x:-160.2,z:171.6,W:9.4,L:9.8,f:"e",p:2,sube:0.8,techo:"b",col:0xd2c8ae,colT:0x6a6660,v:[[1.4,2.9,3.5,4.9],[6,8,3.6,4.8],[1,3.6,1,2.2]],pu:[4.6,0x3a2a20],mas(E,R){orB("pycor",9.4,5,9.46,9.7,2.9,5.3,C3(0xc89a3c));suFalsaB("e",9.46,[6,8,3.6,4.8],3,8507);scBalcon("e",9.4,0.9,3.5,3,BC.negro,"met");for(let i=0;i<12;i++)orB("met",13.2,-0.4+i*0.36,13.26,-0.1+i*0.36,0.1,2.1,C3(0x24262a));orCol(13.15,-0.4,13.3,3.9,0.1,2.1);scReja(13.2,3.9,10.2,[5,7],2,0x24262a);suAlero("zinc",[[9.4,2.75,0],[9.4,2.75,5],[12.8,2.5,5],[12.8,2.5,0]],C3(0x8f948f));}}),
  // blanca de dos pisos con marcos oscuros, portón de listones y franja negra
  scCasa({id:8508,x:-160.2,z:184.8,W:9.8,L:12.4,f:"e",p:2,sube:0.9,techo:"b",col:0xdddbd4,colT:0x5a5a5a,v:[[1.6,3.4,3.7,4.7],[4.8,6.6,3.3,5],[8,9.6,3.8,4.9],[10.2,11.8,3.8,4.9]],mas(){const N=C3(0x34363a);for(const b of [4.2,7.2,12])orBC("stuc",9.8,b,10.1,b+0.35,0.1,5.4,N);suCenefa("e",9.85,7.6,12.2,2.95,3.65,N,C3(0xd6d4cc),0.5);
    for(let i=7;i<9;i++)orB("lac",10,4.6+i*0.3,10.06,4.78+i*0.3,0.2,2.4,BC.blanco);orCol(9.98,6.68,10.08,7.2,0.2,2.5);for(let i=0;i<4;i++)aseg("lac",[10.2+i*0.35,0.2,4.5+i*0.4],[11.6+i*0.2,0.2,5+i*0.35],0.1,BC.blanco); // portón forzado: se entra por el garaje
    for(const b of [7.7,10]){orCara("dark","e",9.82,b,b+2,0.2,2.6,BC.negro);suRejaB(9.95,b,9.95,b+2,0.2,2.3,BC.gris,0.2);}orBC("wood",9.8,0.2,9.95,4,0.15,2.4,C3(0x4a3a2c));orB("lac",9.82,1.2,9.9,3.6,2.8,3.5,BC.blanco);}}),
  /* ---- fondos de sitio, entre Monumento y Pajaritos ---- */
  scCasa({id:8509,x:-122,z:150,W:11,L:6.6,f:"s",p:1,techo:"a",col:0xbcb29a,colT:0x8c8880,v:[[1,3,1,2.1],[7,9,1,2.1]],pu:[4.6,0x5e4128]}),
  scCasa({id:8510,x:-111.6,z:161.6,W:7,L:5.8,f:"s",p:1,techo:"a",col:0xc2b494,colT:0x9a9488,v:[[0.8,2.4,1,2.1]],pu:[4,0x6a4a34]}),
  {id:8511,x:-115.4,z:171.6,ang:0,W:4.4,L:3.8,ye:2.5,yc:3.1,techo:"a",vuelo:0.2,v:2,mat:"wood",col:0x8a6a4a,colT:0x9a9488,frentes:[{s:"s",t0:1.2,t1:3,tipo:"tapiada"}]},
  // casa larga de teja roja con pasto y reja a La Colonia
  scCasa({id:8512,x:-118.8,z:179.4,W:9,L:21.4,f:"s",p:1,ye:3.1,sube:1.7,techo:"b",col:0x9a6048,colT:0x9a4a38,v:[[0.8,3,0.9,2.2],[6,8.2,0.9,2.2]],pu:[4,0x4a3424],mas(){suFalsaB("e",9,[3,5,1,2.1],3,8612);suFalsaB("e",9,[12,14,1,2.1],3,8613);suRejaB(-1,28.4,3.6,28.4,0.1,2,C3(0x24262a),0.22);suRejaB(5.6,28.4,9.6,28.4,0.1,2,C3(0x24262a),0.22);orPlano("pybal",3.8,21.6,5.4,28.4,0.17,true,C3(0xa8a498));}}),
  // galpones bajos contra el muro del estacionamiento
  {id:8513,x:-101.4,z:158.4,ang:0,W:16.6,L:3.4,ye:2.7,col:0x9a958a,abierto:1},
  {id:8514,x:-102,z:166.8,ang:0,W:4,L:10.2,ye:2.8,techo:"plano",v:2.3,mat:"zinc",col:0x9a9c94,frentes:[{s:"e",t0:3,t1:6,tipo:"cerrada"}]},
  {id:8515,x:-101.8,z:177.4,ang:0,W:4.2,L:23.4,ye:2.8,col:0x9a9c98,abierto:1},
  scCasa({id:8516,x:-70,z:170,W:14.6,L:12,f:"s",p:2,sube:2,techo:"a",col:0xc8c0aa,colT:0x7c7468,v:[[2,4,3.6,4.8],[9,11.4,3.6,4.8],[2,4.6,0.9,2.2],[9.6,12,0.9,2.2]],pu:[6.6,0x4a3424],mas(E,R){scFronton(E,"e",C3(0x8a6242),"wood");scFronton(E,"w",C3(0x8a6242),"wood");}}),
  scCasa({id:8517,x:-65.2,z:153,W:9.4,L:10.6,f:"s",p:1,techo:"b",col:0xb8ac90,colT:0x8f887a,v:[[0.8,2.6,1,2.1],[6.2,8.2,1,2.1]],pu:[3.8,0x6a3a2a]}),
  scCasa({id:8518,x:-68,z:189.8,W:11.2,L:7.6,f:"s",p:1,techo:"a",col:0xd0c6ac,colT:0x9a6a50,v:[[1,3.2,1,2.1],[7.4,9.8,1,2.1]],pu:[5,0x5e4128]}),
  /* ---- sur lejano: Alberto Llona con Gustavo Ross ---- */
  // clínica dental celeste con marco blanco, dos pisos; el primero se recorre
  {id:8520,x:168,z:172,ang:0,W:13,L:9.5,ye:6.4,techo:"plano",v:2.5,col:0x3f8a9c,zocalo:0x2f6a7a,frentes:[{s:"w",t0:0.7,t1:4.9,d:6,tipo:"vitrina",puerta:0.3,marco:0xd6d4cc,rubro:"dental",caja:[3.2,2.6,"medical"]},{s:"w",t0:5.1,t1:8.8,d:11,tipo:"abierta",baja:0,rubro:"tramites",caja:[2.6,5,"medical"]}],
   fuera(){const B=BC.blanco;for(const b of [0.9,6.7])orBC("stuc",-0.35,b,-0.02,b+0.35,2.95,6.2,B);for(const y of [2.9,5.9])orB("stuc",-0.35,0.9,-0.02,7.05,y,y+0.32,B);suFalsaB("w",0,[1.5,3.7,4.2,5.8],3,8520);suFalsaB("w",0,[4.2,6.5,4.2,5.8],3,8521);suFalsaB("w",0,[7.9,8.8,4.2,5.6],2,8522);suCenefa("w",-0.1,1.4,4.6,3.3,4.1,C3(0x2c58b0),C3(0xe0e2e0));suCenefa("w",-0.05,1.8,7.4,6.25,6.95,B,C3(0xb83a34),0.5);
     for(const [p,q] of [[-0.6,3.6],[5.6,9.6]])suRejaB(-4,p,-4,q,0.15,2.1,BC.negro,0.2);orPlano("pybal",-4,3.7,-0.1,5.5,0.17,true,C3(0xb0aca0));}},
  scCasa({id:8521,x:171.6,z:184.2,W:11.6,L:6.6,f:"w",p:1,techo:"a",col:0xd4d0c0,colT:0x9a9080,v:[[0.8,2.8,0.9,2.1]],pu:[4,0x3a5a7a],mas(){scReja(-7,-0.6,7.2,[3.4,4.8],1.8,0x2a2c2e);}}),
  // comercio en casa de un piso, con portón de madera a Gustavo Ross
  {id:8522,x:184.4,z:171.4,ang:0,W:13.4,L:17.4,ye:3.1,yc:5.2,techo:"b",vuelo:0.5,v:2.4,col:0xd8d4c6,colT:0x8f8474,frentes:[{s:"e",t0:1,t1:5.4,d:8,tipo:"vitrina",marco:0xd6d4cc,rubro:"libreria",caja:[2.4,4,"civic"]},{s:"e",t0:6,t1:10.4,d:8,tipo:"abierta",baja:0.1,rubro:"ropa",caja:[3,4.4,"civilian"]}],
   fuera(E,R){suFalsaB("e",13.4,[12.2,15.4,0.9,2.3],5,8522);for(const [p,q] of [[-0.4,7],[9,14.4]]){orBC("brick",16.4,p,16.7,q,0.1,0.6,BC.blanco);suRejaB(16.55,p,16.55,q,0.5,1.6,BC.negro,0.2);}for(let i=0;i<9;i++)orB("wood",16.5,14.6+i*0.33,16.58,14.9+i*0.33,0.15,2.2,cmul(C3(0x8a4a2c),0.85+R()*0.3));orCol(16.45,14.6,16.65,17.6,0.15,2.2);}},
  scCasa({id:8523,x:171.4,z:193,W:11.6,L:10.4,f:"w",p:1,techo:"a",sube:1.9,col:0xcfc8b2,colT:0x9a8468,v:[[1,3.4,0.9,2.2],[6.6,9,0.9,2.2]],pu:[4.4,0x5e4128],mas(){scReja(-7,-0.4,10.6,[4.2,5.8],1.8,0x2a2c2e);}}),
  // la de la mansarda con ventana
  scCasa({id:8524,x:184.4,z:192.8,W:14,L:10.4,f:"e",p:1,ye:3.1,techo:"b",sube:2.6,col:0xdad8ce,colT:0x8a7a68,v:[[1,4.8,0.8,2.4],[7.4,9.4,0.9,2.2]],pu:[5.6,0x7a4a2e],mas(){const B=BC.blanco,y=E=>E;orB("stuc",8,3.4,12.4,7.4,3.6,5.9,B);suFalsaB("e",12.4,[4.6,6.2,4.4,5.5],3,8524);suAlero("teja",[[7.6,6.5,5.4],[12.9,6.5,5.4],[12.9,5.7,7.8],[7.6,5.7,7.8]],C3(0x8a7a68));suAlero("teja",[[12.9,6.5,5.4],[7.6,6.5,5.4],[7.6,5.7,3],[12.9,5.7,3]],C3(0x8a7a68));orB("stuc",12.3,3.4,12.4,7.4,5.8,6.3,B);scReja(16.6,-0.4,10.6,[6,7.4],1.9,0x24262a);}}),
  /* ---- fondo del supermercado: patio de carga con reja azul, bodegas y la casa crema ---- */
  {id:8530,x:114,z:190.4,ang:0,W:10,L:19,ye:4.4,techo:"plano",v:3,mat:"zinc",col:0x9a9c98,frentes:[{s:"n",t0:1,t1:5,d:16,tipo:"abierta",baja:0.3,rubro:"ferreteria",caja:[2,7,"industrial"]},{s:"n",t0:5.6,t1:9.4,tipo:"cerrada",cortina:0x2f5fa8}],fuera(){suAlero("fab",[[0,3.9,0],[10,3.9,0],[10,3.4,-2],[0,3.4,-2]],C3(0x2f5fa8));}},
  {id:8531,x:124.4,z:190.4,ang:0,W:18.6,L:8.8,ye:5.4,yc:6.8,techo:"a",vuelo:0.35,v:2.6,col:0xcdbf9c,colT:0x8a7458,frentes:[{s:"e",t0:0.6,t1:4.3,d:9,tipo:"abierta",baja:0.15,rubro:"almacen",caja:[2,4,"commercial"]},{s:"e",t0:4.6,t1:8.2,d:9,tipo:"abierta",baja:0.1,rubro:"soda",caja:[2,4,"commercial"]},{s:"n",t0:1.4,t1:6,d:8,tipo:"abierta",baja:0.35,rubro:"vacio",caja:[2.2,3,"industrial"]}],fuera(){suAlto("e",18.6,0.4,2,4,3.5,4.8,8531);suAlto("n",0,1,4,4.3,3.5,4.8,8535);}},
  {id:8532,x:124.4,z:199.6,ang:0,W:18.6,L:9.2,ye:4.6,yc:5.6,techo:"a",vuelo:0.3,v:2.6,col:0xd2cdbc,colT:0xb4b6b2,frentes:[{s:"e",t0:0.6,t1:4.4,d:10,tipo:"vitrina",marco:0x2f5fa8,rubro:"panaderia",caja:[2.2,4,"commercial"]},{s:"e",t0:4.8,t1:8.6,tipo:"cerrada"}],fuera(){suCenefa("e",18.6,0.5,8.6,3.1,4.1,C3(0xd6d2c4),C3(0x2f5fa8));}},
  {id:8533,x:118.2,z:176.6,ang:0,W:4.4,L:13.2,ye:3.2,col:0xd2d4d0,abierto:1}
];
// muro blanco rayado de La Colonia
const SC_MURO={id:8519,x:-68,z:203.6,ang:0,W:22,L:0.3};
function scMuro(){orBC("stuc",0,0,22,0.3,0.1,2.7,C3(0xd2d0c8));suMural("s",0.16,0.6,8,0.4,2.5,0xd2d0c8,[0x7a7c80,0x9a6ab0,0xb48ac4,0x5a4a70],8519);suMural("s",0.16,8.6,14.6,0.4,2.5,0xd2d0c8,[0xd2862e,0xd8b23a,0xb8642a],8520);suMural("s",0.16,15.2,21.4,0.4,2.5,0xd2d0c8,[0x4a9a3c,0x2a3a3a,0x6ab04a],8521);}
const SC_PATIO={id:8534,x:150.4,z:172,ang:0,W:0.4,L:37};
function scPatio(){const A=C3(0x2f5fa8),V=C3(0x4a5a44);for(const [p,q] of [[0.3,6],[9.4,17.6]])suRejaB(0.2,p,0.2,q,0.1,2.2,A,0.3);for(const b of [0.3,6,9.4,17.6])orBC("met",0.1,b-0.08,0.3,b+0.08,0.1,2.4,A);suRejaB(0.2,9.4,-2.6,8.6,0.1,2.1,A,0.3);for(const [p,q] of [[18,23],[26,36.8]])suRejaB(0.2,p,0.2,q,0.1,2.2,V,0.25);}
/* ---- rubro dental: sillón, lámpara y muebles clínicos ---- */
B_RUBROS.dental={rotulo:"BOTIQUÍN",muro:0xd0dcdc,piso:["cerb",0xc4cac8],arma(w,d,y,R){const C=BC,K=C3(0x3a8a9a);orEn(w*0.45,d*0.55,0.5,y,()=>{orB("fab",-0.3,-0.2,0.3,0.6,y+0.5,y+0.62,K);lq("fab",[-0.3,y+0.62,-0.2],[0.3,y+0.62,-0.2],[0.28,y+1.15,-0.9],[-0.28,y+1.15,-0.9],K);lq("fab",[-0.28,y+1.05,-0.9],[0.28,y+1.05,-0.9],[0.3,y+0.5,-0.2],[-0.3,y+0.5,-0.2],K);orB("fab",-0.25,0.6,0.25,1.2,y+0.42,y+0.52,K);acylL("met",0,y,0.1,0.16,0.5,10,C.metal);acylL("met",0,y,0.1,0.34,0.05,12,C.grisO,true);
    aseg("met",[0.6,y,-0.3],[0.6,y+1.9,-0.3],0.06,C.blanco);aseg("met",[0.6,y+1.9,-0.3],[0.1,y+1.7,-0.1],0.05,C.blanco);orB("lac",-0.05,-0.2,0.25,0,y+1.62,y+1.72,C.blanco);orCol(-0.35,-0.9,0.35,1.2,y,y+1.1);});
  rbRepisa(0.1,d-0.42,0,w-0.25,y,R,0.5,0xd8dcdc);orBC("lac",w-0.6,1.6,w-0.08,d-0.6,y,y+0.85,C.blanco);orB("met",w-0.5,2,w-0.2,2.4,y+0.85,y+0.88,C.metal);rbSilla(0.6,1.6,1.2,y,0x3a8a9a,R()<0.5);}};
/* ---- registro civil: espera, mesones, oficinas, archivo, fotos y sala de ceremonias; un piso entero ---- */
const SC_RC={id:8540,x:170,z:204.6,ang:0,W:29.4,L:14.4,ye:4.2,techo:"plano",v:2.6,col:0xd2d4d2,zocalo:0x6a7680,vanos:{w:[[1,4.6,1.1,2.5],[10,13.4,1.1,2.5]],e:[[2,5,1.2,2.4],[9,12,1.2,2.4]]},
  frentes:[{s:"w",t0:5.6,t1:8.8,tipo:"abierta",baja:0.1},{s:"e",t0:6.2,t1:7.8,tipo:"abierta",baja:0}],
  fuera(E,R){const Z=C3(0x7488a0);orB("pycor",-0.5,-0.1,0,14.5,3.1,5,Z);orB("pycor",-0.1,-0.12,29.5,0,3.3,4.6,Z);orB("pycor",-0.1,14.4,29.5,14.52,3.3,4.6,Z);suCenefa("w",-0.5,5.4,9.6,3.5,4.4,C3(0xc8ccd0),C3(0x3a4a6a));orPlano("pybal",-6.4,0,0,14.4,0.17,true,C3(0xa87c64));
    for(const [p,q] of [[0,5],[8.6,14.4]])suRejaB(-6.4,p,-6.4,q,0.15,2.2,C3(0x7a8aa0),0.24);for(const b of [0,5,8.6,14.4])orBC("met",-6.5,b-0.07,-6.3,b+0.07,0.1,2.4,C3(0x7a8aa0));suRejaB(-6.4,8.6,-4.2,9.6,0.15,2.1,C3(0x7a8aa0),0.24);},
  *dentro(E,R){const y=E.Y,h=3.1,B=BC.blanco,M=C3(0xcfd2cc),V=(s,c,t0,t1,v)=>orMuro("pint",s,c,t0,t1,y,h,v.map(q=>[q[0],q[1],y,y+2.15]),M,0.12);
    orPlano("cerb",0.25,0.25,29.15,14.15,y+0.004,true,C3(0xb4b6b0));yield;
    for(let i=0;i<24;i++)for(let j=0;j<12;j++)if(R()>0.07)orPlano("pint",0.25+i*1.2,0.25+j*1.158,0.25+i*1.2+1.19,0.25+j*1.158+1.14,h,false,cmul(B,0.8+R()*0.1));yield;
    // tabiques: oficinas tras el mesón, pasillo al fondo
    V("e",12.4,0.25,14.15,[[6.3,7.9]]);V("s",6,12.5,29.15,[[14,15.2],[22,23.2]]);V("n",8.2,12.5,29.15,[[15,16.2],[22,23.4]]);V("e",20.4,0.25,5.9,[]);V("e",20.4,8.3,14.15,[]);yield;
    // espera: bancas de a cuatro, marcador de turnos y pantalla caída
    for(let i=0;i<3;i++)for(const b of [1.6,9.6])for(let k=0;k<4;k++)rbSilla(2.2+i*1.7,b+k*0.62,Math.PI/2,y,0x3a5a8a,R()<0.14);yield;
    orBC("lac",1,6.1-1.2,1.4,6.1-0.8,y,y+1.3,C3(0x3a4a6a));orCara("dark","n",4.88,1.06,1.34,y+0.9,y+1.2,BC.negro);
    // mesón de atención en dos tramos, con separaciones de vidrio
    for(const [p,q] of [[0.5,5.6],[8.6,13.7]]){orBC("wood",10.2,p,10.9,q,y,y+0.78,C3(0x8c7a5e));orB("lac",10.1,p,11,q,y+0.78,y+0.83,B);for(let b=p;b<=q+0.01;b+=(q-p)/3){orB("glass",10.15,b-0.02,10.95,b+0.02,y+0.83,y+1.6,BC.vidrio);}for(let i=0;i<3;i++){const b=p+(q-p)*(i+0.5)/3;rbSilla(9.5,b,Math.PI/2,y,0x55595b,R()<0.3);rbSilla(11.6,b,-Math.PI/2,y,0x24262a,R()<0.3);orB("dark",10.7,b-0.22,10.75,b+0.22,y+0.95,y+1.28,BC.negro);orB("met",10.6,b-0.1,10.8,b+0.1,y+0.83,y+0.95,BC.grisO);suCenefa("w",12.2,b-0.35,b+0.35,y+2.2,y+2.55,C3(0x3a4a6a),C3(0xd8d8d0),0.05);}}yield;
    // oficina norte y archivo
    for(const [a,b] of [[13.2,1],[16.4,1],[18,3.2]]){orBC("wood",a,b,a+1.4,b+0.7,y,y+0.74,C3(0x8c7a5e));rbSilla(a+0.7,b+1.15,Math.PI,y,0x24262a,R()<0.4);orB("dark",a+0.4,b+0.2,a+0.9,b+0.26,y+0.76,y+1.1,BC.negro);}yield;
    for(const a of [24.4,26,27.6])for(const s of [0,0.46])orEn(a+s,0.4,Math.PI/2,0,()=>rbRepisa(0,0,0,4.2,y,R,0.55,0x8c9296));orEscombro(22.2,1.6,0.9,0.7,y,0.6,14,R);yield;
    // fotos y huellas
    orBC("lac",13,13.2,16,14,y,y+0.85,B);rbSilla(18.6,11.2,0,y,0x55595b,false);orB("fab",17.6,14,19.8,14.06,y+0.4,y+2.4,B);aseg("met",[18.6,y,9.6],[18.6,y+1.3,9.6],0.05,BC.negro);orB("dark",18.48,9.5,18.72,9.8,y+1.3,y+1.48,BC.negro);yield;
    // sala de ceremonias: mesa con paño y sillas tapizadas
    orB("fab",27,10.2,27.9,12.6,y,y+0.78,C3(0x7a2f34));orCol(27,10.2,27.9,12.6,y,y+0.78);for(let i=0;i<4;i++)for(const b of [9.6,10.4,12,12.8])rbSilla(22.2+i*1,b,Math.PI/2,y,0x7a2f34,R()<0.22);yield;
    orPapeles(1,1,11,13.4,y,60,R);orPapeles(12.8,0.6,29,5.6,y,60,R);orPapeles(12.8,8.6,29,13.6,y,40,R);for(const [a,b,f] of [[5,3.6,0],[5,10.8,1],[16,3,0],[25,11,0],[17,7,1]]){orB("met",a-0.6,b-0.07,a+0.6,b+0.07,h-0.06,h-0.005,B);orB(f?"lamp":"lac",a-0.55,b-0.03,a+0.55,b+0.03,h-0.09,h-0.06,f?C3(0xdde6e4):C3(0x8c9090));if(f)alit(0x98a4a6,a,2.6,b,0.45);}yield;}};
const SC_CAJAS=[[11.6,4.9,"civic"],[17.4,2.2,"civic"],[23.4,4.6,"civic"],[14.6,12.6,"lab"],[26.4,9.2,"civic"]];
function suCasas(){for(const E of SC)E.abierto?suToldo(E):suB(E);suB(SC_RC);sgSuelto(SC_PATIO,2.4,scPatio);sgSuelto(SC_MURO,2.7,scMuro);
  SC_CAJAS.forEach((q,i)=>CONFIG.botin.cajas.push({id:"b8540-r"+i,rotulo:"ARCHIVO",x:SC_RC.x+q[0],y:0.2,z:SC_RC.z+q[1],tabla:q[2],da:{}}));}
suReserva(SC);suReserva([SC_RC]);
