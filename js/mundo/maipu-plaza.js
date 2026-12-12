/* Metrorunners · mundo/maipu-plaza.js — continuación de maipu.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- PLAZA DE MAIPÚ (sin memorial: barricadas, escombros y trincheras) ---- */
const PLZ={x0:16,x1:431,z0:-230,z1:-20};
const PN=[298,-164];
const PATHS=[[PN[0],PN[1],22,-226,7],[PN[0],PN[1],425,-226,5],[PN[0],PN[1],405,-112,5],[PN[0],
PN[1],300,-26,6],[PN[0],PN[1],24,-26,8],[22,-130,160,-26,4],[200,-226,PN[0],PN[1],4]];
const PLZX=[[44,-48,22],[405,-112,28],[PN[0],PN[1],20]];
function buildPlaza(){const P=PLZ;MAPLOTS.push([P.x0,P.x1,P.z0,P.z1,5]);
  topq((P.x0+P.x1)/2,0.03,(P.z0+P.z1)/2,P.x1-P.x0,P.z1-P.z0,"g|"+hx(0x1c3122));
  for(let i=0;i<40;i++)topq(rn(P.x0+10,P.x1-10),0.034,rn(P.z0+10,P.z1-10),rn(8,26),rn(8,22),"g|"+hx(pk([0x213826,0x192b1e,0x273620,0x1e3022])));
  // Gran Explanada Cívica pavimentada (sector Metro / Glorieta, conectada por la diagonal)
  topq(335,0.042,-125,176,196,"p|"+hx(0x8c8f96)); // baldosa gastada (antes 0xc8ccd4: se veía recién lavada)
  const ck=roofKey(0x3a3c48);
  for(const [x,z,w,d] of [[(P.x0+P.x1)/2,P.z1-0.5,P.x1-P.x0,1],[(P.x0+P.x1)/2,P.z0+0.5,P.x1-P.x0,
  1],[P.x0+0.5,(P.z0+P.z1)/2,1,P.z1-P.z0],[P.x1-0.5,(P.z0+P.z1)/2,1,P.z1-P.z0]]){
    box(x,0,z,w,0.25,d,ck,ck,false);
    addBox(x,0,z,w,0.25,d,"f");
  }
  for(const p of PATHS)pathQuad(p[0],p[1],p[2],p[3],p[4],"p|"+hx(0x80848a),0.05);
  // mugre sobre la explanada y los senderos: manchas, grietas, aceite y barro (escombros.js)
  grimeField(249,421,-221,-29,650,0.058,4411);
  {const R=_prng(6619);for(let i=0;i<34;i++)puddleAt(rn2(R,252,418),0.062,rn2(R,-218,-32),rn2(R,1,3.2),rn2(R,0.7,2),R()*3.14,0x10161c);}
  {const R=_prng(5521);for(const p of PATHS){const L=Math.hypot(p[2]-p[0],p[3]-p[1]);
    for(let i=0,n=L/3.5|0;i<n;i++){const t=R(),x=p[0]+(p[2]-p[0])*t+(R()-0.5)*p[4],z=p[1]+(p[3]-p[1])*t+(R()-0.5)*p[4];
      grime(x,0.062,z,rn2(R,1.6,4.2),R()*6.283,R()<0.55?1:0,R()<0.55?0x161618:0x24221e);}}}

  // Pileta Histórica en el nodo central: doble anillo de piedra, espejo de agua turquesa, columna central y bancas
  for(let i=0;i<24;i++){
    const a=i/24*6.283;
    rbox(PN[0]+Math.cos(a)*16.5,0,PN[1]+Math.sin(a)*16.5,4.4,0.48,1.1,-a+Math.PI/2,roofKey(0x4a4c58),
    roofKey(0x5a5c68),false);
  }
  for(let i=0;i<8;i++){
    const a=i/8*6.283;
    rbox(PN[0]+Math.cos(a)*13.2,0,PN[1]+Math.sin(a)*13.2,2.4,0.45,0.65,-a+Math.PI/2,roofKey(0x6e4e34),
    roofKey(0x6e4e34),true);
  }
  stack(PN[0],0,PN[1],10.5,0.75,10.5,roofKey(0x4a4e5c));flat(PN[0],0.76,PN[1],9.2,0.06,9.2,"e|"+hx(0x16323c));
  stack(PN[0],0.75,PN[1],3.4,1.1,3.4,roofKey(0x5a5e6c));flat(PN[0],1.86,PN[1],2.6,0.06,2.6,"e|"+hx(0x204854));
  strip(PN[0],1.9,PN[1],0.35,2.2,0.35,0x6a7882);glowAt(0x98b4c4,PN[0],3.2,PN[1],4.5,4,0.14);lightAt(0xb8ccd8,PN[0],3.5,PN[1],0.38);

  // Pérgola de sombra en el parque arbolado (poniente)
  {const px=228,pz=-152;for(const dx of [-6,0,6])for(const dz of [-4,4])strip(px+dx,0,pz+dz,0.28,3.6,0.28,0x3a3e48);
   for(let x=-6;x<=6;x+=1.5)box(px+x,3.55,pz,0.16,0.22,9.2,roofKey(0x5a402c),roofKey(0x5a402c),false);
   for(const z of [-3.5,3.5])box(px,0,pz+z,8,0.45,0.6,roofKey(0x6e4e34),roofKey(0x6e4e34),true);lightAt(0xffd088,px,3.2,pz,0.45);}

  // trincheras, barricadas y escombros donde antes estaba el memorial
  dirt(130,-80,150,84);const TK=roofKey(0x16110d);
  // barro pisoteado sobre la tierra: manchas y salpicaduras que rompen el rectángulo liso
  {const R=_prng(7731);for(let i=0;i<380;i++){const x=rn2(R,58,202),z=rn2(R,-121,-39);
    grime(x,0.05,z,rn2(R,2.5,8),R()*6.283,R()<0.6?3:0,_pick(R,[0x120c08,0x161009,0x4a3a28,0x54422e]));}
    for(let i=0;i<28;i++)puddleAt(rn2(R,60,200),0.052,rn2(R,-119,-41),rn2(R,1.2,3.4),rn2(R,0.8,2.2),R()*3.14,0x10161c);}
  const RT=_prng(3317);
  for(const [z,o] of [[-52,0],[-80,6],[-108,-4]]){for(let x=70,k=0;x<190;x+=20,k++){const zz=z+(k%2?3:-3)+o*0;
  topq(x+10,0.04,zz,20,2.6,TK);
  // agua estancada en el fondo y tierra removida detrás de los sacos
  if(RT()<0.7)puddleAt(x+rn2(RT,4,16),0.05,zz,rn2(RT,1.6,3.6),rn2(RT,0.5,0.9),rn2(RT,-0.1,0.1),0x10161c);
  for(const sd of [-1,1])if(RT()<0.75)spoilHeap(x+rn2(RT,4,16),zz+sd*rn2(RT,3.0,3.6),rn2(RT,4.5,8),rn2(RT,1.3,2.0),rn2(RT,0.4,0.7),rn2(RT,-0.12,0.12));
  sandbags(x,zz-1.9,x+20,zz-1.9,2);
  sandbags(x,zz+1.9,x+20,zz+1.9,2);
      if(k%2===0)topq(x+20,0.04,z,2.6,8,TK);}}
  // piloto Blender: estos 6 montones usan el modelo .glb si está activo (CONFIG.mundo.modelosPiloto)
  const usarModelo=CONFIG.mundo.modelosPiloto&&!/[?&]procedural/.test(location.search)&&hasModel("escombro_piloto");
  for(const [x,z] of [[80,-66],[120,-94],[160,-62],[176,-118],[96,-118],[150,-40]]){const r=rn(3.5,6);
    if(usarModelo)modelPile(x,z,r,14);else rubble(x,z,r,14);}
  jersey(60,-30,120,-30);jersey(140,-30,200,-30);wire(58,-124,200,-124);wire(56,-40,56,-120);
  for(const [x,z] of [[112,-70],[168,-100],[84,-104]])fire(x,0,z,1.1,true);
  for(let i=0;i<6;i++){
    const x=rn(66,196),z=rn(-118,-40);
    for(let k=0;k<4;k++)box(x+(k%2)*0.9,Math.floor(k/2)*0.5,z,0.8,0.5,0.8,roofKey(0x141214),
    roofKey(0x1a181a),false);
  }

  // acceso único de Metro colapsado en Pajaritos × 5 de Abril + escotilla oculta de sobrevivientes detrás del derrumbe
  if (typeof METRO_SUP !== "undefined" && METRO_SUP.buildSurface) METRO_SUP.buildSurface();

  // glorieta octogonal: base de mando de sobrevivientes
  {const gx=405,gz=-112,R=9;slab(gx-11,gx+11,gz-11,gz+11,0x2a2c38,0.3);
   for(let i=0;i<8;i++){const a=(i+0.5)/8*6.283;
   strip(gx+Math.cos(a)*R,0.3,gz+Math.sin(a)*R,0.5,4.2,0.5,0x4c5458);
   addBox(gx+Math.cos(a)*R,0.3,gz+Math.sin(a)*R,0.6,4.2,0.6,"b");
     const b=i/8*6.283;
     rbox(gx+Math.cos(b)*R*0.93,4.5,gz+Math.sin(b)*R*0.93,7.6,0.5,3.2,-b+Math.PI/2,roofKey(0x2a2c38),
     roofKey(0x3a3c48),false);
     }
   box(gx,4.6,gz,11,0.6,11,roofKey(0x2a2c38),roofKey(0x3a3c48),false);flat(gx,4.5,gz,10,0.1,10,"e|"+hx(0x6e624a));
   for(const [x,z,h] of [[gx-3,gz-3,20],[gx+3,gz+2,15],[gx+1,gz-4,24]]){
     strip(x,5.2,z,0.2,h,0.2,0x787c84);
     blinker(x,5.2+h,z,0xc83828,1.1+rng());
   }
   box(gx-4,4.6+0.6,gz+3,3,0.4,3,roofKey(0xb0b4b8),roofKey(0xc4c8cc),false);
   for(const [x,z] of [[gx-3.5,gz],[gx+3.5,gz]]){
     box(x,0.3,z,3,0.9,1.4,roofKey(0x34363c),roofKey(0x44464e),true);
     flat(x,1.2,z-0.3,2.4,1.2,0.1,"e|"+hx(pk([0x5e8a7c,0x8a9aa4,0xb89452])));
   }
   glowAt(0xd8a862,gx,3,gz,9,6,0.16);lightAt(0xd8a862,gx,3.5,gz,0.68);lightAt(0xbcc8cc,gx,2.5,gz+3,0.32);
   for(const [x0,z0,x1,z1] of [[gx-16,gz-16,gx-4,gz-16],[gx+4,gz-16,gx+16,gz-16],[gx-16,gz+16,
   gx-4,gz+16],[gx+4,gz+16,gx+16,gz+16],[gx-16,gz-16,gx-16,gz+16],[gx+16,gz-16,gx+16,gz-4],
   [gx+16,gz+4,gx+16,gz+16]])sandbags(x0,z0,x1,z1,3);
   for(const [x,z,c] of [[372,-140,0x3a4e5a],[384,-150,0x5a4236],[372,-86,0x44563a],[386,-78,
   0x5c5236],[360,-112,0x48444e],[420,-150,0x3c464e]])tent(x,z,4,5,c);
   for(const [x,z] of [[378,-112],[395,-142]])fire(x,0,z,0.5,false);
   watchtower(425,-80,6,3.6);beam(gx,9,gz,1.2,0.85,1.4,0.15);
   USE.push({
     x:gx,z:gz+6,y:0.3,r:3,txt:"BASE DE MANDO · MISIONES PRÓXIMAMENTE",fn:()=>toast("RADIO: SIN SEÑAL · PRÓXIMAMENTE",
     "#d8b268")
   });
   }

  // corona de árboles frondosos rodeando la Pileta Histórica y alamedas de senderos
  for(let i=0;i<14;i++){const a=i/14*6.283,tx=PN[0]+Math.cos(a)*22,tz=PN[1]+Math.sin(a)*22;
    if(!PATHS.some(p=>segDist(tx,tz,p[0],p[1],p[2],p[3])<p[4]/2+2.4))tree(tx,tz,"lush");}
  for(const p of [PATHS[0],PATHS[4],PATHS[3]]){const L=Math.hypot(p[2]-p[0],p[3]-p[1]),nx=-(p[3]-p[1])/L,nz=(p[2]-p[0])/L;
    for(let d=22;d<L-18;d+=13){const bx=p[0]+(p[2]-p[0])*(d/L),bz=p[1]+(p[3]-p[1])*(d/L);
      for(const sd of [-1,1]){
        const tx=bx+nx*sd*6.5,tz=bz+nz*sd*6.5;
        if(!PLZX.some(e=>Math.hypot(tx-e[0],tz-e[1])<e[2]))tree(tx,tz,"lush");
      }
      }}
  for(let x=26;x<=422;x+=15){if(Math.hypot(x-44,12)>18)tree(x,P.z1-5,"lush");if(Math.hypot(x-22,10)>14)tree(x,P.z0+5,"lush");}
  for(let z=-218;z<=-32;z+=15){tree(P.x0+5,z,"lush");tree(P.x1-5,z,"lush");}

  // vegetación frondosa natural del parque comunal (árboles espaciados, arbustos con hojas reales y maleza)
  for(let i=0;i<1150;i++){const x=rn(P.x0+4,P.x1-4),z=rn(P.z0+4,P.z1-4);
    if(PATHS.some(p=>segDist(x,z,p[0],p[1],p[2],p[3])<p[4]/2+2.6))continue;if(PLZX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]))continue;
    const trench=x>54&&x<204&&z>-126&&z<-34;const r=rng();
    if(trench){if(r<0.16)tree(x,z,"dead");else if(r<0.34)weedClump(x,z,0.04,rn(0.85,1.35));continue;}
    if(x>28&&x<56&&z>-62&&z<-24)continue; // despeja entorno inmediato al acceso colapsado del metro y la escotilla
    if(r<0.58)tree(x,z,rng()<0.12?"dead":"lush");
    else if(r<0.80)shrub(x,z);
    else if(r<0.92)weedClump(x,z,0.04,rn(0.9,1.4));
    else if(r<0.96)dirt(x,z,rn(4,9),rn(4,9));
    else grass(x,z,rn(3,8),rn(3,8));
    }
  for(let t=0.08;t<0.95;t+=0.14){
    for(const p of [PATHS[0],PATHS[4]]){
      const x=p[0]+(p[2]-p[0])*t,z=p[1]+(p[3]-p[1])*t;
      // al otro lado del sendero si ese sitio ya está ocupado (uno quedaba dentro de una fila de sacos)
      const sd=ocupado(x+3.1,x+4.1,z+3.1,z+4.1,0.5)?-3.6:3.6;
      lamp(x+sd,z+sd,pk([0xdca052,0xd4b276,0xb6c4cc]),5.4);
    }
  }
  // locales callejeros orgánicos en fachadas reales frente a la Plaza (sin carteles planos de texto artificial)
  storeBay(70.8,20.88,"s",8.2,{awning:0x362a24,shut:0.42,boarded:true,boardX:-1.2,kind:"blade"});
  storeBay(135.8,20.88,"s",8.0,{awning:0x22382c,shut:0.58,boarded:true,boardX:1.0,kind:"pharmacy",crossY:4.6});
  storeBay(231.8,20.88,"s",8.0,{awning:0x28363c,shut:0.74,kind:"blade"});
  storeBay(320.8,20.88,"s",8.2,{awning:0x583828,shut:0.32,lit:true,kind:"cafe"});
  storeBay(349.3,20.88,"s",8.0,{awning:0x2b323e,shut:0.62,boarded:true,boardX:-0.8});
  storeBay(450.32,-141.7,"w",7.6,{awning:0x30363e,shut:0.48,kind:"blade"});
  // charcos reflectantes localizados en explanada cívica y senderos de la Plaza
  if(typeof puddleAt==="function"){
    for(const [px,pz,rx,rz,a] of [[44,-31,3.0,1.9,0.3],[35,-46,2.4,1.5,1.0],[52,-48,2.5,1.5,0.2],
      [226,-110,2.6,1.7,0.8],[172,-130,3.0,1.6,0.3],[92,-160,2.4,1.5,1.4],[56,-28,2.6,1.5,0.6]])
      puddleAt(px,0.185,pz,rx,rz,a,0x182636);
  }
  jersey(250,-22,290,-22);jersey(312,-22,420,-22);wire(18,-60,18,-222);wire(20,-228,200,-228);}
/* ---- barrio cívico: edificio consistorial (municipalidad), teatro, bomberos, mercado y piscina ---- */
function buildCivic(){
  /* ---- EDIFICIO CONSISTORIAL / MUNICIPALIDAD: pórtico con columnata, celosías solares y vitrinas cívicas ---- */
  lotSlab(22,166,-312,-242,1);edificio(94,-284,128,40,3,"n",{fh:4.2,kind:"ofi",g:"lobby",mat:"stuc",col:0xe6dcc8});
  // celosías verticales travertino en niveles 2 y 3 (identidad cívica moderna)
  for(let x=34;x<=154;x+=3.2){
    if(Math.abs(x-94)<16)continue;
    box(x,4.8,-263.75,0.24,7.4,0.52,"r|"+hx(0xc8beaa),"r|"+hx(0xb0a692),false);
  }
  // cornisa ocre superior e iluminación arquitectónica contenida
  flat(94,12.5,-263.65,128.4,0.26,0.28,"e|"+hx(0xb8964c));
  // pórtico / marquesina cívica monumental proyectada hacia la plaza (z = -264 a -258.4)
  box(94,4.5,-261.2,54,0.52,5.6,"r|"+hx(0xd4cab6),"r|"+hx(0xbab09c),false);
  strip(94,4.65,-258.38,54.2,0.16,0.16,0xb8964c);
  for(let px=70;px<=118;px+=8){
    box(px,0.15,-259.0,0.56,4.35,0.56,"r|"+hx(0xd8cfc0),"r|"+hx(0xbeb4a4),true);
    strip(px,4.36,-261.2,0.85,0.08,0.85,0xe0c488);
    if(typeof coneAt==="function")coneAt(0xd8b472,px,4.32,-261.2,0.3,2.0,0.10);
    if(typeof poolAt==="function")poolAt(0xd8b472,px,0.19,-261.2,3.6,3.2,0.15);
  }
  // vitrinas de atención municipal en planta baja (oscuras/apagadas)
  for(const vx of [46,60,128,142]){
    flat(vx,0.55,-263.72,10.2,3.1,0.1,"e|"+hx(0x28241e));
    strip(vx,3.7,-263.62,10.4,0.08,0.12,0x8a7446);
  }
  if(typeof puddleAt==="function")for(const px of [78,94,110])puddleAt(px,0.185,-255.2,2.4,1.3,0.4,0x1e2634);
  box(94,10.25,-263.68,19.4,2.55,0.22,"r|"+hx(0x282622),"r|"+hx(0x1c1a18),false);
  tsign("MUNICIPALIDAD","#d2bc88",94,11.52,-263.54,"n",19,2.3,"matte");
  rubble(30,-252,5,12);fire(150,13.2,-300,1.2,true);
  sandbags(78,-250,88,-250,2);sandbags(100,-250,110,-250,2);

  /* ---- TEATRO MUNICIPAL: marquesina clásica en ámbar/burdeo apagado, celosías y carteleras dañadas ---- */
  lotSlab(176,300,-312,-242,1);edificio(238,-282,110,44,1,"n",{fh:8.5,kind:"teatro",mat:"stuc",col:0xd0bca2});
  for(let x=186;x<=290;x+=2.8){
    if(Math.abs(x-238)<18)continue;
    box(x,5.2,-259.75,0.22,3.2,0.46,"r|"+hx(0x4a383c),"r|"+hx(0x36282c),false);
  }
  flat(238,8.45,-259.65,110.4,0.24,0.24,"e|"+hx(0x7a383e));
  // marquesina teatral proyectada con cenefa ocre/burdeo y ampolletas parcialmente apagadas
  box(238,4.15,-256.8,52,0.95,5.8,"r|"+hx(0x261d22),"r|"+hx(0x1c1518),false);
  strip(238,4.98,-253.88,52.2,0.16,0.16,0x8a3a3c);
  strip(238,4.24,-253.88,52.2,0.14,0.16,0xb88c44);
  for(let lx=215;lx<=261;lx+=4.6){
    const on=((lx|0)%3)!==0;
    strip(lx,4.62,-253.82,0.55,0.22,0.14,on?0xd8b46c:0x2a2628);
    strip(lx,4.08,-256.8,0.6,0.06,0.6,on?0xd4b678:0x222024);
  }
  for(const px of [214,228,248,262]){
    box(px,0.15,-254.6,0.42,4.0,0.42,"r|"+hx(0x2e262a),"r|"+hx(0x1e181c),true);
    if(typeof coneAt==="function")coneAt(0xd4a868,px,4.05,-256.8,0.3,2.0,0.10);
    if(typeof poolAt==="function")poolAt(0xd4a868,px,0.19,-256.8,3.8,3.2,0.15);
  }
  // vitrinas de cartelera teatral (la mitad apagadas/rotas tras el colapso)
  const pCols=[0x9e5446,0x5a7c88,0xb89448,0x485058,0x8a4842,0x587a64];
  for(let i=0;i<6;i++){
    const vx=i<3?(192+i*6.6):(270+(i-3)*6.6),vc=pCols[i],on=i%2===0;
    box(vx,1.05,-259.65,2.4,2.5,0.22,"r|"+hx(0x1c1a20),"r|"+hx(0x141218),false);
    flat(vx,1.2,-259.52,2.0,2.15,0.08,"e|"+hx(on?dimc(vc,0.45):0x16181c));
    strip(vx,3.45,-259.48,2.1,0.08,0.1,on?vc:0x24262a);
  }
  if(typeof puddleAt==="function")for(const px of [224,238,252])puddleAt(px,0.185,-251.5,2.6,1.5,0.25,0x201c22);
  box(238,6.12,-259.68,19.4,2.5,0.22,"r|"+hx(0x221b1e),"r|"+hx(0x181216),false);
  tsign("TEATRO MUNICIPAL","#d2b074",238,7.36,-259.54,"n",19,2.3,"matte");
  rubble(292,-250,4,10);
  lotSlab(312,431,-392,-242,1);
  edificio(372,-296,64,50,2,"e",{fh:4.5,kind:"ofi",g:"lobby",mat:"brick"});
  edificio(398,-328,12,12,6,"e",{fh:4.2,kind:"ofi",occ:0,mat:"brick"});
  box(404.06,6.15,-296,0.22,3.1,16.4,"r|"+hx(0x241a18),"r|"+hx(0x1a1210),false);
  tsign("BOMBEROS","#c86858",404.2,7.7,-296,"e",16,2.8,"matte");strip(399.4,25.9,-328,1.4,0.6,1.4,0xb83828);
  for(const [x,z,c] of [[330,-360,0x4a5a3a],[345,-372,0x4a5a3a],[362,-360,0x5a4a3a],[378,-376,0x3a4a5a]])tent(x,z,5,6,c);
  sandbags(320,-346,420,-346,3);wire(316,-388,426,-388);watchtower(326,-384,6,0.8);
  buildMercado();
  lotSlab(22,306,-476,-404,1);
  for(const [x,w] of [[92,100],[236,90]]){
    stack(x,0.15,-440,w+4,0.45,44,roofKey(0xb8c0c8));
    flat(x,0.5,-440,w,0.06,40,"e|"+hx(0x162c28));
    rubble(x+rn(-20,20),-440,4,6,0.5);
  }
  edificio(164,-466,40,14,1,"n",{fh:5.5,kind:"hall",mat:"conc",col:0xd0d8dc});tsign("PISCINA MUNICIPAL","#9cb6be",164,7.6,-458.8,"n",12,2.5,"matte");
  wire(22,-410,300,-410);for(const [x,z] of [[40,-420],[290,-462]])tree(x,z,"dead");}
/* ---- mercado municipal de maipú (pabellón patrimonial con linterna, reloj y feria exterior) ---- */
function buildMercado(){
  const mx=160,mz=-362,W=256,D=50,zF=-337,zB=-387;
  lotSlab(22,300,-392,-324,1);
  edificio(mx,mz,W,D,1,"n",{fh:7.6,kind:"merc",roof:"none",mat:"conc"});
  const kBrick="r|"+hx(0x6e4236),kBrickD="r|"+hx(0x4c2e26),kStone="r|"+hx(0x6e7072),kStoneD="r|"+hx(0x484c52);
  const kIron="r|"+hx(0x232830),kIronL="r|"+hx(0x3a424c),kZinc="r|"+hx(0x4e565e),kGlass="e|"+hx(0x142028);
  // cornisa perimetral y canaletas metálicas de remate (y=7.4..7.9)
  box(mx,7.42,zF-0.1,W+1.6,0.52,0.85,kStone,kStoneD,false);
  box(mx,7.42,zB+0.1,W+1.6,0.52,0.85,kStone,kStoneD,false);
  box(mx-W/2-0.1,7.42,mz,0.85,0.52,D+1.2,kStone,kStoneD,false);
  box(mx+W/2+0.1,7.42,mz,0.85,0.52,D+1.2,kStone,kStoneD,false);
  // 20 naves transversales a dos aguas (con cielo oscuro inferior desde gable)
  const rCols=[0x4c545c,0x58524e,0x444c54,0x5a463c];
  for(let i=0;i<20;i++){
    const bx=38.4+i*12.8;
    const dmg=(i===2);
    gable(bx,7.82,mz,12.6,D+0.6,dmg?1.65:2.75,roofKey(rCols[i%rCols.length]),false);
    if(dmg){
      for(let s=-1;s<=1;s+=2)woodSeg(bx+s*3.2,8.1,mz-14,bx+s*1.2,10.6,mz-6,0.16,0.12,4,kIron);
      woodSeg(bx-4.4,8.2,mz-4,bx+3.8,9.9,mz-11,0.14,0.1,4,kIron);
    }
  }
  // linterna central continua de ventilación (clerestory monitor x=46..274)
  box(mx,10.25,mz,228,0.45,10.6,kIron,kIron,false);
  for(const sz of [-4.85,4.85]){
    flat(mx,10.7,mz+sz,226,1.35,0.14,kGlass);
    box(mx,12.05,mz+sz,228,0.28,0.42,kIronL,kIron,false);
  }
  for(let lx=48;lx<=272;lx+=16){
    for(const sz of [-4.85,4.85])box(lx,10.65,mz+sz,0.42,1.55,0.48,kIronL,kIron,false);
  }
  gable(mx,12.22,mz,228.8,11.2,1.45,kZinc,false);
  // extractores metálicos industriales sobre la cumbrera
  for(let vx=62;vx<=258;vx+=28){
    box(vx,13.45,mz,1.6,1.15,1.6,kIronL,kIron,false);
    box(vx,14.55,mz,2.1,0.28,2.1,kZinc,kIron,false);
  }
  // pabellón central patrimonial con frontón escalonado, rosetón reloj y pórtico metálico
  for(const s of [-1,1]){
    box(mx+s*11.6,0.15,zF+0.35,2.5,11.4,1.9,kBrick,kBrickD,true);
    box(mx+s*11.6,11.55,zF+0.35,2.95,0.48,2.3,kStone,kStoneD,false);
    box(mx+s*11.6,0.15,zF+0.42,2.85,1.4,2.1,kStoneD,kStoneD,false);
  }
  // frontón superior (y=7.6..13.6) sin obstruir el acceso central
  box(mx,7.65,zF+0.15,21.4,3.8,1.35,kBrick,kBrickD,false);
  box(mx,11.45,zF+0.15,15.6,1.45,1.25,kBrick,kBrickD,false);
  box(mx,12.9,zF+0.15,9.4,0.85,1.2,kStone,kStoneD,false);
  box(mx,11.45,zF+0.2,22.2,0.34,1.55,kStone,kStoneD,false);
  // marco de celosía de fierro bajo el frontón + reloj patrimonial del mercado
  box(mx,8.05,zF+0.78,13.6,0.28,0.24,kIron,kIron,false);
  box(mx,9.45,zF+0.78,13.6,0.24,0.22,kIron,kIron,false);
  flat(mx,8.25,zF+0.74,13.0,1.25,0.1,kGlass);
  for(let gx=-5.2;gx<=5.2;gx+=2.6)box(mx+gx,8.25,zF+0.8,0.16,1.3,0.16,kIron,kIron,false);
  // reloj octagonal detenido en el colapso
  box(mx,11.1,zF+0.85,2.85,2.85,0.42,kIron,kIron,false);
  box(mx,11.1,zF+0.96,2.3,2.3,0.28,"r|"+hx(0xc2b8a0),"r|"+hx(0x9a907c),false);
  woodSeg(mx,12.25,zF+1.16,mx,13.05,zF+1.16,0.08,0.06,4,kIron);
  woodSeg(mx,12.25,zF+1.16,mx+0.68,12.55,zF+1.16,0.07,0.05,4,kIron);
  // marquesina metálica central profunda (sólida vista desde abajo) + 4 columnas pareadas
  box(mx,4.68,zF+2.7,24.4,0.72,5.6,kIron,kIronL,false);
  box(mx,5.32,zF+5.42,24.6,0.22,0.24,"r|"+hx(0x9a7840),kIron,false);
  box(mx,4.74,zF+5.42,24.6,0.16,0.22,"r|"+hx(0x6e4236),kIron,false);
  for(const px of [mx-10.6,mx-6.0,mx+6.0,mx+10.6]){
    box(px,0.15,zF+4.75,0.52,4.55,0.52,kIron,kIronL,true);
    box(px,0.15,zF+4.75,0.88,0.72,0.88,kStoneD,kStoneD,false);
    if(typeof coneAt==="function")coneAt(0xd8ae6a,px,4.58,zF+2.9,0.28,2.1,0.11);
    if(typeof poolAt==="function")poolAt(0xd8ae6a,px,0.19,zF+2.9,3.8,3.4,0.15);
  }
  tsign("MERCADO MUNICIPAL","#cbb07a",mx,10.25,zF+0.95,"n",18.5,1.75,"matte");
  // pabellones laterales gemelos (x=84 y x=236) con ladrillo y arcos de celosía
  for(const [px,lbl] of [[84,"FRUTAS Y VERDURAS"],[236,"CARNES Y PESCADOS"]]){
    box(px,7.55,zF+0.2,14.8,2.55,1.15,kBrick,kBrickD,false);
    box(px,10.05,zF+0.22,15.6,0.34,1.35,kStone,kStoneD,false);
    flat(px,5.35,zF+0.34,11.2,1.65,0.12,kGlass);
    for(let gx=-4.2;gx<=4.2;gx+=2.1)box(px+gx,5.35,zF+0.42,0.16,1.72,0.18,kIron,kIron,false);
    tsign(lbl,"#c4a670",px,8.85,zF+0.88,"n",12.6,1.25,"matte");
  }
  // ritmo de pilastras de ladrillo, zócalo, ventanales altos y marquesina perimetral con tensores
  for(let x=32;x<=288;x+=12.8){
    if(Math.abs(x-mx)<12)continue;
    box(x,0.15,zF+0.2,0.92,7.55,0.82,kBrick,kBrickD,false);
    box(x,0.15,zF+0.24,1.15,1.25,0.96,kStoneD,kStoneD,false);
    // tensor diagonal sosteniendo la marquesina lateral
    woodSeg(x,4.78,zF+3.35,x,6.85,zF+0.55,0.07,0.07,4,kIron);
  }
  for(const [sx,sw] of [[89.5,115],[230.5,115]]){
    box(sx,4.38,zF+1.95,sw,0.38,3.9,kIron,kZinc,false);
    box(sx,4.68,zF+3.85,sw+0.2,0.22,0.18,kBrickD,kIron,false);
    flat(sx,5.35,zF+0.22,sw-2,1.45,0.1,kGlass);
    box(sx,0.15,zF+0.18,sw,1.1,0.38,kStoneD,kStoneD,false);
  }
  // persianas metálicas a medio bajar de locales exteriores bajo la marquesina
  for(let x=44.8;x<=275.2;x+=12.8){
    if(Math.abs(x-mx)<15)continue;
    const hShut=1.5+((x|0)%3)*0.65;
    box(x,4.28-hShut,zF+0.32,7.2,hShut,0.18,"r|"+hx(0x3a4048),kIron,false);
    box(x,4.22,zF+0.38,7.6,0.22,0.28,kIron,kIron,false);
  }
  // explanada frontal de feria libre abandonada (10 puestos con toldos tensados y cajones)
  const tarpCols=[0x5c4632,0x3a4c3e,0x48505a,0x665434,0x3c4452];
  const stallXs=[44,62,80,98,116,204,222,240,258,274];
  for(let i=0;i<stallXs.length;i++){
    const sx=stallXs[i],sz=-328.4,broken=(i===2||i===7),tc=tarpCols[i%tarpCols.length];
    const ang=broken?(i===2?0.18:-0.22):0.02*((i%3)-1);
    for(const dx of [-3.1,3.1])for(const dz of [-1.45,1.45]){
      const ph=broken&&dx>0?1.35:2.55;
      woodSeg(sx+dx,0.15,sz+dz,sx+dx,0.15+ph,sz+dz,0.06,0.05,4,kIron);
    }
    rbox(sx,broken?1.95:2.62,sz,7.1,0.14,3.6,ang,"r|"+hx(tc),"r|"+hx(dimc(tc,0.75)),false);
    // mesón y cajones de madera apilados
    rbox(sx,0.15,sz+0.1,5.6,0.88,1.35,ang,"r|"+hx(0x4c3a28),"r|"+hx(0x382a1c),true);
    for(let c=0;c<3;c++)box(sx-1.8+c*1.75,1.03,sz+0.1+(c%2)*0.18,0.82,0.46,0.62,"r|"+hx(0x6e5234),"r|"+hx(0x4e3a24),false);
  }
  if(typeof puddleAt==="function")for(const px of [134,152,168,186,248])puddleAt(px,0.185,-326.8,3.0,1.7,0.2,0x1e2226);
  if(typeof weedClump==="function")for(const wx of [34,70,126,194,264,292])weedClump(wx,-325.4,1.1);
  fire(60,7.6,-370,1.3,true);rubble(270,-330,4,10);
}
/* ---- estadio santiago bueras (óvalo arquitectónico, marquesinas, pista atlética y campamento) ---- */
function buildEstadio(){
  const cx=571,cz=-472,A=200,B=92,N=60;
  lotSlab(312,WX1,WZ0,-404,6,0x221c1a);
  const kConc="w|g2",kConcD="r|"+hx(0x343840),kSteel="r|"+hx(0x282e36),kSteelL="r|"+hx(0x444c56);
  const kRoof="r|"+hx(0x3a4048),kRoofD="r|"+hx(0x262a30),kTrack="r|"+hx(0x5a342a),kLine="e|"+hx(0x889488);
  // pista atlética de arcilla/terracota alrededor del césped (óvalo segmentado)
  const TN=32;
  for(let i=0;i<TN;i++){
    const t0=i/TN*6.283,t1=(i+1)/TN*6.283,tm=(t0+t1)/2;
    const x0=cx+182*Math.cos(t0),z0=cz+81*Math.sin(t0),x1=cx+182*Math.cos(t1),z1=cz+81*Math.sin(t1);
    const L=Math.hypot(x1-x0,z1-z0)+1.6,ang=Math.atan2(-(z1-z0),x1-x0);
    rbox((x0+x1)/2,0.14,(z0+z1)/2,L,0.06,24,ang,kTrack,kTrack,false);
    rbox(cx+170.5*Math.cos(tm),0.17,cz+69.5*Math.sin(tm),L*0.95,0.03,0.28,ang,kLine,kLine,false);
  }
  // cancha de fútbol con franjas sutiles de pasto cortado y demarcación completa
  topq(cx,0.17,cz,296,128,roofKey(0x1b3a22));
  for(let gx=-132;gx<=132;gx+=24)topq(cx+gx,0.174,cz,12,126,roofKey(0x1f4026));
  const fw=248,fd=114;
  topq(cx,0.184,cz-fd/2,fw,0.34,kLine);topq(cx,0.184,cz+fd/2,fw,0.34,kLine);
  topq(cx-fw/2,0.184,cz,0.34,fd,kLine);topq(cx+fw/2,0.184,cz,0.34,fd,kLine);
  topq(cx,0.184,cz,0.34,fd,kLine);
  // círculo central poligonal + áreas grandes y chicas en ambos extremos
  for(let i=0;i<20;i++){
    const a0=i/20*6.283,a1=(i+1)/20*6.283,x0=cx+15*Math.cos(a0),z0=cz+15*Math.sin(a0),x1=cx+15*Math.cos(a1),z1=cz+15*Math.sin(a1);
    rbox((x0+x1)/2,0.184,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)+0.15,0.02,0.3,Math.atan2(-(z1-z0),x1-x0),kLine,kLine,false);
  }
  for(const s of [-1,1]){
    const gx=cx+s*(fw/2);
    // área grande (18 m) y área chica (6 m)
    topq(gx-s*26,0.184,cz,0.32,48,kLine);
    topq(gx-s*13,0.184,cz-24,26,0.32,kLine);topq(gx-s*13,0.184,cz+24,26,0.32,kLine);
    topq(gx-s*9,0.184,cz,0.3,22,kLine);
    topq(gx-s*4.5,0.184,cz-11,9,0.3,kLine);topq(gx-s*4.5,0.184,cz+11,9,0.3,kLine);
    // arcos de fútbol 3D con postes, travesaño y soportes traseros
    const kPost="r|"+hx(0xc8ced4),bent=(s<0);
    woodSeg(gx,0.18,cz-5.2,gx,bent?3.1:3.6,cz-5.2,0.11,0.11,6,kPost);
    woodSeg(gx,0.18,cz+5.2,gx,3.6,cz+5.2,0.11,0.11,6,kPost);
    woodSeg(gx,bent?3.1:3.6,cz-5.2,gx,3.6,cz+5.2,0.11,0.11,6,kPost);
    woodSeg(gx,bent?3.1:3.6,cz-5.2,gx+s*2.6,0.18,cz-5.2,0.08,0.08,4,kPost);
    woodSeg(gx,3.6,cz+5.2,gx+s*2.6,0.18,cz+5.2,0.08,0.08,4,kPost);
    woodSeg(gx+s*2.6,0.18,cz-5.2,gx+s*2.6,0.18,cz+5.2,0.08,0.08,4,kPost);
  }
  // bancas de suplentes cubiertas en la banda norte
  for(const dx of [-26,26]){
    box(cx+dx,2.35,cz-fd/2-4.8,14,0.22,2.6,kSteelL,kSteel,false);
    box(cx+dx,0.18,cz-fd/2-5.95,14,2.25,0.22,kSteel,kSteel,true);
    box(cx+dx,0.55,cz-fd/2-5.0,13.2,0.28,0.75,"r|"+hx(0x3a4856),kSteel,false);
  }
  // graderías escalonadas de hormigón armado + contrafuertes exteriores + marquesinas Pacífico/Andes
  for(let i=0;i<N;i++){
    const t0=i/N*6.283,t1=(i+1)/N*6.283,tm=(t0+t1)/2;
    const cs=Math.cos(tm),sn=Math.sin(tm);
    // 4 túneles cardinales enmarcados como portales de acceso
    if(i%15===0){
      const px=cx+(A+26)*cs,pz=cz+(B+26)*sn,ang=Math.atan2(-B*Math.cos(tm),-A*Math.sin(tm));
      rbox(px,7.2,pz,22,4.4,12,ang,kConc,kConcD,false);
      rbox(px,11.6,pz,23,1.2,13,ang,kConcD,kConcD,false);
      continue;
    }
    const isSouth=(i>=7&&i<=23),isNorth=(i>=37&&i<=53);
    const seatCol=isSouth?0x2e3e4e:(isNorth?0x584236:0x3a3e46);
    const broken=(i===12||i===41||i===55);
    const xOut0=cx+(A+30)*Math.cos(t0),zOut0=cz+(B+30)*Math.sin(t0);
    const xOut1=cx+(A+30)*Math.cos(t1),zOut1=cz+(B+30)*Math.sin(t1);
    const ang=Math.atan2(-(zOut1-zOut0),xOut1-xOut0);
    // murete interior perimetral
    const xi0=cx+(A+2)*Math.cos(t0),zi0=cz+(B+2)*Math.sin(t0),xi1=cx+(A+2)*Math.cos(t1),zi1=cz+(B+2)*Math.sin(t1);
    rbox((xi0+xi1)/2,0.15,(zi0+zi1)/2,Math.hypot(xi1-xi0,zi1-zi0)+0.5,2.2,1.2,ang,kConc,kConcD,true);
    // 3 terrazas escalonadas de asientos + pasillos radiales cada 5 tramos
    for(let k=0;k<3;k++){
      const a=A+7+k*7.2,b=B+7+k*7.2;
      const x0=cx+a*Math.cos(t0),z0=cz+b*Math.sin(t0),x1=cx+a*Math.cos(t1),z1=cz+b*Math.sin(t1);
      const L=Math.hypot(x1-x0,z1-z0)+0.65,h=(3.6+k*3.9)*(broken?0.48:1);
      const stepKey=(i%5===0)?roofKey(0x524c3e):roofKey(seatCol);
      rbox((x0+x1)/2,0.15,(z0+z1)/2,L,h,7.4,ang,kConc,stepKey,true);
    }
    // tambor exterior estructural + contrafuertes de hormigón cada 2 tramos
    const Lout=Math.hypot(xOut1-xOut0,zOut1-zOut0)+0.75,hWall=broken?7.6:17.8;
    const xm=(xOut0+xOut1)/2,zm=(zOut0+zOut1)/2;
    rbox(xm,0.15,zm,Lout,hWall,3.2,ang,kConc,kConcD,true);
    if(!broken)rbox(xm,hWall,zm,Lout+0.4,0.85,3.9,ang,kConcD,kConcD,false);
    if(i%2===0){
      const bx=cx+(A+33.2)*cs,bz=cz+(B+33.2)*sn;
      rbox(bx,0.15,bz,1.8,broken?6.8:18.2,4.4,ang,kConcD,kConcD,false);
    }
    if(broken){
      rubble(xm,zm,7,12);
      for(let r=-1;r<=1;r+=2)woodSeg(xm+r*3,7.2,zm,xm+r*1.5,11.8,zm-sn*4,0.18,0.12,4,kSteel);
      if(nFire<70){nFire++;fire(xm,7.8,zm,1.4,true);}
    }
    // marquesinas en voladizo sobre Pacífico (sur) y Andes (norte), sólidas vistas desde abajo
    if((isSouth||isNorth)&&!broken){
      const rx=cx+(A+18.5)*cs,rz=cz+(B+18.5)*sn;
      rbox(rx,18.45,rz,Lout+0.5,0.68,26,ang,kRoofD,kRoof,false);
      rbox(cx+(A+5.8)*cs,18.28,cz+(B+5.8)*sn,Lout+0.5,0.82,1.1,ang,kSteelL,kSteel,false);
      // mástiles inclinados y tensores de acero cada 3 tramos
      if(i%3===0){
        const mx0=cx+(A+32)*cs,mz0=cz+(B+32)*sn;
        const mTopX=cx+(A+35.5)*cs,mTopZ=cz+(B+35.5)*sn;
        const tipX=cx+(A+7.5)*cs,tipZ=cz+(B+7.5)*sn;
        const ancX=cx+(A+38.5)*cs,ancZ=cz+(B+38.5)*sn;
        woodSeg(mx0,17.8,mz0,mTopX,26.2,mTopZ,0.42,0.26,6,kSteelL);
        woodSeg(mTopX,26.0,mTopZ,tipX,19.1,tipZ,0.13,0.11,4,kSteel);
        woodSeg(mTopX,26.0,mTopZ,ancX,12.5,ancZ,0.14,0.14,4,kSteel);
      }
    }
  }
  // casilla de prensa y transmisión sobre marquesina Pacífico (sur)
  const pzPress=cz+B+26;
  box(cx,19.15,pzPress,40,4.2,7.2,kConc,kConcD,false);
  flat(cx,20.25,pzPress-3.66,36,2.1,0.12,"e|"+hx(0x16242c));
  box(cx,23.25,pzPress-0.6,41.6,0.55,8.6,kRoofD,kRoof,false);
  for(const ax of [-14,0,14])woodSeg(cx+ax,23.8,pzPress,cx+ax,28.5,pzPress,0.09,0.04,4,kSteelL);
  tsign("ESTADIO SANTIAGO BUERAS","#c8b896",cx,21.5,cz+B+32.4,"n",28,3.4,"matte");
  // marcador electrónico estructural sobre la curva este
  const sxM=cx+A+26;
  for(const dz of [-11,11])woodSeg(sxM,17.6,cz+dz,sxM,29.5,cz+dz,0.45,0.35,6,kSteel);
  box(sxM,20.2,cz,2.2,9.2,28,kSteel,kSteelL,false);
  flat(sxM-1.15,21.0,cz,0.12,7.4,25.5,"e|"+hx(0x101418));
  strip(sxM-1.2,27.9,cz,0.16,0.45,16,0x8a6428);
  // 4 torres de iluminación de celosía metálica de 4 patas (38 m)
  const tAngles=[0.78,2.36,3.92,5.50];
  for(let ti=0;ti<4;ti++){
    const t=tAngles[ti],tx=cx+(A+42)*Math.cos(t),tz=cz+(B+42)*Math.sin(t);
    const dead=(ti===2),dim=(ti===1);
    box(tx,0.15,tz,3.8,3.2,3.8,kConcD,kConc,true);
    const ang=Math.atan2(cx-tx,cz-tz);
    // 4 montantes cónicos + marcos horizontales + diagonales de arriostramiento
    const yLv=[3.2,10.5,18.0,25.5,33.0,36.8];
    const rLv=[1.6,1.35,1.1,0.88,0.68,0.58];
    for(let lv=0;lv<yLv.length-1;lv++){
      const y0=yLv[lv],y1=yLv[lv+1],r0=rLv[lv],r1=rLv[lv+1];
      const c0=[[-r0,-r0],[r0,-r0],[r0,r0],[-r0,r0]],c1=[[-r1,-r1],[r1,-r1],[r1,r1],[-r1,r1]];
      for(let c=0;c<4;c++){
        const nc=(c+1)%4;
        woodSeg(tx+c0[c][0],y0,tz+c0[c][1],tx+c1[c][0],y1,tz+c1[c][1],0.16,0.14,4,kSteelL);
        woodSeg(tx+c1[c][0],y1,tz+c1[c][1],tx+c1[nc][0],y1,tz+c1[nc][1],0.1,0.1,4,kSteel);
        if(lv%2===0)woodSeg(tx+c0[c][0],y0,tz+c0[c][1],tx+c1[nc][0],y1,tz+c1[nc][1],0.07,0.07,4,kSteel);
      }
    }
    // plataforma de mantenimiento y parrilla de focos orientada al centro
    rbox(tx,36.6,tz,5.6,0.45,3.2,ang,kSteel,kSteelL,false);
    rbox(tx,37.1,tz,8.4,4.4,1.1,ang,kSteel,kSteelL,false);
    const lc=dead?0x262a30:(dim?0xc8aa6c:0xe4e8ec);
    rbox(tx,37.7,tz,7.6,3.1,1.35,ang,"e|"+hx(lc),kSteel,false);
    if(!dead){
      glowAt(lc,tx,39.2,tz,dim?9:13,dim?5:7,dim?0.34:0.52);
      beam(tx,38.4,tz,Math.atan2(tx-cx,tz-cz)+Math.PI,1.12,0.52,dim?0.07:0.11);
    }
  }
  // campamento de refugiados organizado en filas + corredor central + carpa de triage Cruz Verde
  const campCols=[0x46523e,0x3c4a58,0x5a4c38,0x4c4c52,0x58423a];
  let tc=0;
  for(const rowZ of [cz-32,cz-19,cz+19,cz+32]){
    for(let i=0;i<8;i++){
      const tx=cx-88+i*25+(rowZ>cz?4:0);
      if(rowZ===cz-19&&i===2)continue; // reservado para carpa médica
      tent(tx,rowZ,4.6,5.8,campCols[(tc++)%campCols.length],"z");
    }
  }
  // pabellón de triage médico con Cruz Verde (#38ff80)
  tent(cx-38,cz-19,8.4,7.4,0x82888c,"x");
  strip(cx-38,4.1,cz-15.2,1.65,0.42,0.18,0x38ff80);
  strip(cx-38,3.48,cz-15.2,0.42,1.65,0.18,0x38ff80);
  // corredor central de abastecimiento: pallets, barriles y fogatas
  for(const px of [cx-68,cx-18,cx+24,cx+66]){
    box(px,0.18,cz-5.5,2.4,0.85,1.8,"r|"+hx(0x5a4630),"r|"+hx(0x3e3020),true);
    woodSeg(px+2.2,0.18,cz-5.5,px+2.2,1.2,cz-5.5,0.38,0.38,6,"r|"+hx(0x344a5c));
  }
  for(let i=0;i<5;i++)fire(cx-76+i*38,0.18,cz+(i%2===0?5.5:-4.5),0.65,i<2);
  sandbags(450,-330,520,-330,3);
  sandbags(600,-326,700,-326,3);
}
/* ---- campus oriente ---- */
function court(x,z,w,d,col){
  topq(x,0.17,z,w,d,roofKey(col||0x2a3a5a));
  const L="e|"+hx(0x8a92a0);
  topq(x,0.18,z-d/2+0.2,w,0.2,L);
  topq(x,0.18,z+d/2-0.2,w,0.2,L);
  topq(x-w/2+0.2,0.18,z,0.2,d,L);
  topq(x+w/2-0.2,0.18,z,0.2,d,L);
  topq(x,0.18,z,0.2,d,L);
}
function field(x,z,w,d){topq(x,0.17,z,w,d,roofKey(0x1a4a22));
const L="e|"+hx(0x9aa89a);
topq(x,0.18,z-d/2+0.6,w-2,0.3,L);
topq(x,0.18,z+d/2-0.6,w-2,0.3,L);
topq(x-w/2+1,0.18,z,0.3,d-2,L);
topq(x+w/2-1,0.18,z,0.3,d-2,L);
topq(x,0.18,z,0.3,d-2,L);
  for(const s of [-1,1]){
    strip(x+s*(w/2-1.5),0.17,z-3.6,0.2,2.4,0.2,0xe0e0e8);
    strip(x+s*(w/2-1.5),0.17,z+3.6,0.2,2.4,0.2,0xe0e0e8);
    strip(x+s*(w/2-1.5),2.5,z,0.2,0.2,7.4,0xe0e0e8);
  }
  }
function buildCampus(){
  lotSlab(527,769,-166,-25,7);
  edificio(600,-140,120,22,6,"n",{fh:3.8,kind:"aula",g:"lobby",mat:"conc"});
  edificio(735,-100,30,90,7,"w",{fh:3.8,kind:"ofi",mat:"conc"});
  edificio(585,-56,56,18,2,"n",{fh:3.8,kind:"aula",dmg:1,mat:"conc"});rubble(590,-40,8,16);fire(600,8,-56,1.6,true);
  mmAdd(600,-140,120,22);mmAdd(735,-100,30,90);mmAdd(585,-56,56,18);tsign("UNIVERSIDAD","#c4c8cc",600,20,-128.8,"n",22,4,"matte");
  court(660,-90,30,16);
  sandbags(640,-102,680,-102,3);
  sandbags(640,-78,680,-78,3);
  watchtower(540,-40,7,0.3);
  beam(720,27.2,-100,2.3,1.0,1.2,0.14);
  for(const [x,z] of [[640,-30],[620,-110],[700,-120]])tree(x,z,rng()<0.5?"dead":"lush");
  lotSlab(475,645,25,132,7);
  edificio(565,58,140,20,5,"s",{fh:3.8,kind:"aula",g:"lobby",mat:"brick"});
  edificio(500,100,24,44,7,"w",{fh:3.8,kind:"ofi",mat:"conc"});
  mmAdd(565,58,140,20);
  mmAdd(500,100,24,44);
  tsign("UNIVERSIDAD","#c4c8cc",565,15,47.8,"s",20,3.6,"matte");
  court(580,105,30,18,0x3a2a4a);
  sandbags(520,80,640,80,2);
  rubble(620,120,6,12);
  fire(500,26,100,1.4,true);
  lotSlab(655,895,25,132,7,0x1c2418);field(775,78,200,92);
  rubble(740,70,6,14);fire(740,0.2,70,1.3,true);
  lotSlab(565,895,142,470,7);
  edificio(640,175,130,24,4,"n",{fh:3.8,kind:"aula",g:"lobby",mat:"conc"});
  edificio(850,250,34,100,6,"w",{fh:3.6,kind:"ofi",mat:"stuc"});
  edificio(620,300,60,40,3,"n",{fh:3.4,kind:"aula",dmg:1,mat:"conc"});
  mmAdd(640,175,130,24);mmAdd(850,250,34,100);mmAdd(620,300,60,40);tsign("INSTITUTO","#b8c6cc",640,13,187.2,"n",20,3.6,"matte");
  field(720,400,150,84);for(let i=0;i<10;i++)tent(rn(600,820),rn(330,350),4,5,pk([0x3a5a7a,0x6a3a2a,0x4a6a3a,0x8a8a90]));
  rubble(650,320,8,16);
  fire(620,10,300,1.5,true);
  fire(850,22,220,1.2,true);
  watchtower(580,460,6,-1.2);
  }
