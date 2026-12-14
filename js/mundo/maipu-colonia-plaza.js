/* Metrorunners · js/mundo/maipu-colonia-plaza.js — condominio de tejas rojas, funeraria, tienda azul, sitio vacío y locales de Pajaritos al sur de La Colonia; plaza y sede vecinal (Maipú real). Sin marcas.
   Fuentes (dic. 2026): satélite y Street View de mayo de 2025 por La Colonia y Pajaritos. La tienda azul se ve en la calle y no en el satélite, que es anterior: su fondo es estimado,
   igual que los juegos de la plaza y todos los interiores. Script clásico. */
"use strict";
LJ_SIN.push([-87,-72,214,264],[-86,-10,266,336],[-58,-12,214,264],[-64.5,-59,219,225],[-27,-16,340,371],[-158,-152,286,293]);
// fila de casas pareadas del condominio: dos pisos blancos con techo de teja roja; una puerta por casa
function lcFila(id,x,z,W,L,s,cajas){const N=s==="e"||s==="w"?L:W,D=s==="e"||s==="w"?W:L,n=Math.round(N/6.6),u=N/n,B=C3(0x5a4030);LC_OCUPA.push([[x,z],[x+W,z],[x+W,z+L],[x,z+L]]);bEdificio({id,x,z,ang:0,W,L,Y:0.2,v:2.45,ye:5.2,yc:7,vuelo:0.45,techo:W>=L?"a":"b",col:0xdad8d0,colT:0x9a5040,zocalo:0xa8a294,
  frentes:Array.from({length:n},(_,i)=>{const a=i*u,ok=(i*3+id)%4!==0;return ok?{s,t0:a+u/2-0.7,t1:a+u/2+0.7,i0:a+(i?0.12:0.35),i1:a+u-(i===n-1?0.35:0.12),d:D-0.65,tipo:"abierta",baja:0,cortina:0x4a3a2c,rubro:"casa",luz:(i+id)%5===0,caja:cajas.includes(i)?[u/2-0.2,D-0.65-(D>7?2.6:1.2),"civilian"]:undefined}:{s,t0:a+u/2-0.7,t1:a+u/2+0.7,tipo:"tapiada"};}),
  fuera(E,R){const q=scLado(E,s),o=LC_OP[s],qo=scLado(E,o);for(let i=0;i<n;i++){const a=i*u;suFalsaB(s,q,[a+0.5,a+u/2-0.95,1.1,2.2],2,id*31+i*4);suFalsaB(s,q,[a+0.8,a+2.2,3.6,4.8],2,id*31+i*4+1);suFalsaB(s,q,[a+u-2.2,a+u-0.8,3.6,4.8],2,id*31+i*4+2);suFalsaB(o,qo,[a+u/2-0.7,a+u/2+0.7,3.6,4.7],2,id*31+i*4+3);if(i)orB("stuc",...lcQ(E,s,a-0.09,a+0.09,0.002,0.5),0.2,5.1,C3(0xcac7bd));
    // alero de teja sobre cada puerta
    const P=(t,o,y)=>{const p=lcP(E,s,t,o);return [p[0],y,p[1]];},V=[P(a+u/2-1.2,0.01,2.95),P(a+u/2+1.2,0.01,2.95),P(a+u/2+1.2,1,2.6),P(a+u/2-1.2,1,2.6)],f=s==="s"||s==="w"?V:[...V].reverse();lq("zinc",...f,C3(0x9a5040));lq("wood",...[...f].reverse().map(p=>[p[0],p[1]-0.04,p[2]]),B);}}});}
function coloniaPlazaConstruir(){const N=C3(0x24262a),B=BC.blanco;
  lcFila(570,-84.2,222.6,9.4,39.4,"e",[1,4]);lcFila(571,-85.6,264,9.6,23.4,"e",[2]);lcFila(572,-80,291.4,24.6,8.6,"n",[1]);lcFila(573,-55.6,258,9.8,34.6,"w",[0,3]);lcFila(574,-40.6,225.4,9.8,14.6,"w",[1]);lcFila(575,-28.6,221.6,10.4,14.4,"w",[0]);lcFila(576,-35.2,254.4,20.4,11.4,"n",[2]);
  // portería de teja roja
  bEdificio({id:577,x:-65.2,z:220.6,ang:0,W:6.4,L:5.2,Y:0.2,v:2.4,ye:2.9,yc:4.2,vuelo:0.45,techo:"a",col:0xdad8d0,colT:0x9a5040,zocalo:0xa8a294,frentes:[{s:"e",t0:1.6,t1:3.2,i0:0.3,i1:4.9,d:5.6,tipo:"abierta",baja:0,cortina:0x4a3a2c,rubro:"cuidador",caja:[3.2,2.4,"civic"],luz:true}],fuera(E,R){suFalsaB("n",0,[2,4.4,1.1,2.1],3,5770);}});
  // funeraria: volumen blanco hacia Pajaritos
  bEdificio({id:578,x:-40.4,z:270.6,ang:0,W:22.4,L:23.4,Y:0.2,v:3,ye:6.4,techo:"plano",col:0xdad8d0,zocalo:0x8a8880,frentes:[{s:"e",t0:4,t1:12,i0:0.5,i1:15,d:16,tipo:"vitrina",puerta:3.4,marco:0x3a3d40,rubro:"funeraria",caja:[6.5,10.4,"civilian"],luz:true},{s:"e",t0:17,t1:21.6,tipo:"cerrada",cortina:0x8c8e90}],fuera(E,R){suHilera("e",22.4,1,22.6,6,4.2,5.6,5780);suCenefa("e",22.4,3.6,12.4,3.35,4,C3(0x3a4450),B,0.1);}});
  // tienda azul con su letrero amarillo
  bEdificio({id:579,x:-46,z:307.4,ang:0,W:32.6,L:33,Y:0.2,v:3.4,ye:5.8,techo:"plano",col:0x3a56a0,zocalo:0x2c3f78,frentes:[{s:"e",t0:13,t1:21,i0:1,i1:29,d:26,tipo:"abierta",baja:0.06,cortina:0x3a3c40,rubro:"bazar",caja:[14,21,"commercial"],luz:true},{s:"e",t0:24.5,t1:30,tipo:"cerrada",cortina:0x2f4a8a}],fuera(E,R){suCenefa("e",32.6,12,22,3.75,5.5,C3(0xc0a034),C3(0x8a2f28),0.14);for(let i=0;i<18;i++)if(i<6||i>12)orB("lac",32.61,0.7+i*1.75,32.64,1.7+i*1.75,4.3,5,C3(0xd8d6cc));for(let i=0;i<12;i++)orB("zinc",32.602,0.2+i*1.04,32.63,1.18+i*1.04,0.3,3.5,cmul(C3(0x3a56a0),0.8+R()*0.3));}});
  // galería baja de locales hacia Pajaritos, al sur del sitio
  bEdificio({id:580,x:-26.6,z:341.4,ang:0,W:9.6,L:28.4,Y:0.2,v:2.7,ye:4.4,techo:"plano",col:0xb4aea0,zocalo:0x7a766c,frentes:[["peluqueria","commercial"],["bazar2","commercial"],["tramites","civic"],["soda","commercial"],["ferreteria","industrial"]].map(([r,t],i)=>i===4?{s:"e",t0:23.6,t1:27.4,tipo:"cerrada",cortina:0x6a6c6a}:{s:"e",t0:0.9+i*5.6,t1:5.1+i*5.6,i0:0.4+i*5.6,i1:5.8+i*5.6,d:8.8,tipo:i%2?"abierta":"vitrina",puerta:1.6,baja:0.1,marco:0x3a3d40,cortina:0x5a5c5c,rubro:r,caja:i<3?[2.7,5.4,t]:undefined}),fuera(E,R){[[0x3a3436,0xc8a44a],[0x8a3a30,0xe0dcc8],[0x3a5a7a,0xd8d4c8],[0x4a6a3a,0xe0dcc8],[0x8a8a84,0x3a3a38]].forEach(([a,b],i)=>suCenefa("e",9.6,0.6+i*5.6,5.6+i*5.6,3.1,4.1,C3(a),C3(b),0.12));}});
  // sede vecinal de techo verde junto a la plaza
  bEdificio({id:581,x:-158.6,z:283.4,ang:0,W:7.4,L:13,Y:0.2,v:2.6,ye:3.2,yc:4.5,vuelo:0.4,techo:"b",col:0xc8bfa4,colT:0x5a7a5a,zocalo:0x6a7a5a,frentes:[{s:"e",t0:5.4,t1:7.4,i0:0.4,i1:12.6,d:6.6,tipo:"abierta",baja:0,cortina:0x4a5a44,rubro:"club",caja:[6,3.8,"civic"],luz:true}],fuera(E,R){for(const t of [1.4,9.4])suFalsaB("e",7.4,[t,t+2.2,1.1,2.2],3,5810+t);suMural("e",7.43,0.2,5.2,0.3,0.95,0x8a9a6a,[0xb0642c,0x3a5a94,0xb0983a],5811);}});
  lcSuelos();estEn("@cop",0,0,0,lcPlaza);estEn("@coc",-84,220.9,-0.1244,lcCerco);estEn("@cos",-86,301,0,lcSitio);}
/* ---- pastos, tierra y senderos ---- */
function lcSuelos(){const R=aRand(5900),Y=0.15,q=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],g=(P,a)=>pzMalla("G",P,Y+0.012,a||0x5a6a38,2.5,0x606c3a),H=0xa8a294;
  g([[-149.6,281],[-132,278.6],[-131.4,311.6],[-149.6,315.4]]);pzMalla("G",Array.from({length:14},(_,i)=>[-144.6+Math.cos(i/14*6.2832)*3.3,303.4+Math.sin(i/14*6.2832)*3.3]),Y+0.02,0x8c7c62,3,0x94846a);
  for(const [P,w] of [[[[-149.4,288],[-144,290.5],[-139,296],[-138,303],[-140.6,310],[-141,313.4]],1.5],[[[-131.8,284],[-137.4,289.5],[-139,296]],1.4],[[[-131.6,306],[-138,303]],1.4],[[[-63.4,228],[-56,238],[-45.6,241]],1.2],[[[-56,238],[-57,252],[-56.4,258]],1.2]])rzSenda(P,w,H,R,()=>Y-0.02);
  // jardines del condominio y tierra del sitio vacío
  g(q(-63,-41.4,226.6,256.8),0x5e6a3a);g(q(-39.8,-29.6,241.4,253.6),0x5e6a3a);g(q(-18,-13.6,222,268),0x646a3e);pzMalla("G",q(-85.6,-46.2,301.4,340.6),Y+0.04,0x8c7c62,3,0x92825f);}
/* ---- plaza, en coordenadas del mundo: entre la sede, Nva y Moldava ---- */
function lcPlaza(){const R=aRand(5901),Y=0.15;
  // columpio con una silla cortada, resbalín y balancín
  const K=C3(0xa84a34),A=C3(0x3a6a94);for(const z of [301.4,305]){for(const u of [-0.8,0.8])aseg("met",[-146+u,Y,z],[-146,2.45,z],0.06,K);orCol(-146.8,z-0.06,-145.2,z+0.06,Y,2.4);}aseg("met",[-146,2.45,301.4],[-146,2.45,305],0.07,K);for(const z of [302.1,302.6,304.2])aseg("met",[-146,2.42,z],[-146,z>304?0.5:0.62,z],0.018,BC.metal);orB("plas",-146.14,302,-145.86,302.7,0.58,0.62,OB_N);
  for(const z of [302.6,303.2])aseg("met",[-141.8,Y,z],[-141.8,1.75,z],0.05,A);for(let i=0;i<6;i++)aseg("met",[-141.8,0.4+i*0.25,302.6],[-141.8,0.4+i*0.25,303.2],0.035,A);lq("lac",[-141.9,1.65,303.2],[-144.4,0.35,303.2],[-144.4,0.35,302.6],[-141.9,1.65,302.6],C3(0xb0983a));lq("lac",[-141.9,1.62,302.6],[-144.4,0.32,302.6],[-144.4,0.32,303.2],[-141.9,1.62,303.2],C3(0x8a762c));orCol(-143.4,302.6,-141.7,303.2,Y,1.1);
  for(const [x,z,g] of [[-141.6,287.6,0.45],[-136.6,299.4,1.6],[-142.6,308,-1.2]])rzBanca(x,z,g,R()<0.3,R);for(const [x,z] of [[-137.4,292],[-143.4,297.4]])rzFarol(x,z,R);
  const lv=PZ_LEVE;PZ_LEVE=true;let s=5910;for(const [x,z,h,t] of [[-147,284.6,9,0],[-134.6,281.6,8,1],[-134.4,293.6,11,0],[-134,300.6,12,0],[-136.4,308.4,11,0],[-146.6,311.4,10,0],[-147.4,296.6,8,1],[-142,283,7,2]])pzArbol(x,z,h,t,Y+0.004,s++);PZ_LEVE=lv;
  for(let i=0;i<26;i++)pzMata(-149+R()*17,Y,281+R()*31,0.6+R()*0.5,0.3+R()*0.4,R()<0.6?0x7a8448:0x9a8c58);orPapeles(-148,282,-133,310,Y+0.03,26,R);}
/* ---- cierro del condominio por La Colonia: muros blancos, ligustrinas, portón y reja ---- */
function lcCerco(){const R=aRand(5921),Y=0.15,N=C3(0x24262a),W=C3(0xc8c6be),V=C3(0x4f5f38);
  for(const [a,b] of [[0,17.6],[49,69.6]]){for(let t=a;t<b-0.1;t+=2.5)orBC("stuc",t,0,Math.min(b,t+2.5)-0.01,0.14,0.1,2.1,cmul(W,0.88+R()*0.16));for(let t=a+1;t<b-4;t+=5)if(R()<0.75)orEn(t,0,0,0,()=>giRayadoN(0,3.6,-0.006,0.4,1.9,R));}
  for(const [a,b] of [[17.8,23.6],[28.2,35]]){for(let t=a;t<b-0.2;t+=0.95)RB("fab",t,Y,0.1+R()*0.06,Math.min(b,t+1),1.75+R()*0.25,0.75+R()*0.1,0.12,cmul(V,0.86+R()*0.2));orCol(a,0.1,b,0.8,Y,1.8);}
  for(const a of [23.7,28])orBC("stuc",a-0.18,0,a+0.18,0.36,0.1,2.6,W);orEn(24,0.2,0.5,0,()=>suRejaB(0,0,1.8,0,Y,2,N,0.16));orEn(27.7,0.2,Math.PI-0.15,0,()=>suRejaB(0,0,1.8,0,Y,2,N,0.16));suRejaB(35.2,0.1,48.8,0.1,Y,1.7,N,0.18);
  const lv=PZ_LEVE;PZ_LEVE=true;let s=5930;for(const [x,z,h,t] of [[-62,249,8,0],[-61,270,7,1],[-46,232,8,0],[-44.6,246,9,0],[-60,258,7,2],[-20,244,8,0],[-71,270,6,1],[-71.6,236,7,0],[-38,248.6,6,1]])pzArbol(x,z,h,t,Y+0.004,s++);PZ_LEVE=lv;}
// rayados en un muro que mira al norte
function giRayadoN(t0,t1,z,y0,y1,R){const K=[0x3a3a44,0x2c2c30,0x7a4a6a,0x3a6a7a];for(let i=0;i<7;i++){const t=lerp(t0,t1-0.5,i/7),y=lerp(y0,y1,0.25+R()*0.4),k=C3(K[Math.floor(R()*4)]);aseg("pint",[t,y,z],[t+0.1+R()*0.5,y+0.3+R()*0.5,z],0.08,k);aseg("pint",[t+0.1,y+0.5,z],[t+0.4,y-0.1+R()*0.3,z],0.06,k);}}
/* ---- sitio vacío detrás de la tienda: escombros, muros medianeros y lo que quedó ---- */
function lcSitio(){const R=aRand(5941),Y=0.15,M=C3(0xa09a8c);
  for(let i=0;i<15;i++){if(i<13||R()<0.5)orBC("brick",0.2,0.3+i*2.6,0.36,2.88+i*2.6,0.1,2.1+(R()<0.2?-0.8:0),cmul(M,0.85+R()*0.2));}for(let i=0;i<20;i++)if(R()<0.86)orBC("brick",0.5+i*3,39.6,3.48+i*3,39.76,0.1,2.1,cmul(M,0.85+R()*0.2));
  for(const [a,b] of [[74.4,0.6],[74.4,3.4]])orBC("zinc",a,b,a+0.08,b+2.7,0.1,2.3,C3(0x3a5a9a));
  orEscombro(8,8,3,2.4,Y,1.3,24,R);orEscombro(26,30,3.4,2.6,Y,1.1,22,R);for(const [a,b,g] of [[16,20,0.2],[31,12,1.2]])orEn(a,b,g,0,()=>{for(let i=0;i<5;i++)orB("wood",-1.3,-0.5+i*0.22,1.3,-0.34+i*0.22,Y+0.02,Y+0.1,C3(0x8a6a48));});
  // contenedor blanco de la esquina norponiente, abierto
  orEn(3,1.2,0,0,()=>{const K=C3(0xb8b8b0);orBC("zinc",0,0,0.08,5.8,0.2,2.6,K);orBC("zinc",2.3,0,2.38,5.8,0.2,2.6,K);orBC("zinc",0.08,0,2.3,0.08,0.2,2.6,K);orBC("zinc",0,0,2.38,5.8,2.6,2.68,K);orBC("wood",0.08,0.08,2.3,5.8,0.1,0.22,BC.madera);orB("caj",0.3,0.4,0.9,0.9,0.22,0.7,C3(0x9a7a4e));});CONFIG.botin.cajas.push({id:"colonia-contenedor",rotulo:"CONTENEDOR",x:-86+4.4,y:0.22,z:301+2.6,tabla:"industrial",da:{}});
  for(let i=0;i<34;i++)pzMata(-84+R()*37,Y,303+R()*36,0.7+R()*0.6,0.35+R()*0.6,R()<0.7?0xa08c58:0x7a7a48);orPapeles(2,2,38,37,Y+0.02,40,R);}
