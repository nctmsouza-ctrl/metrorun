/* Metrorunners · mundo/maipu-ensamblado.js — continuación de maipu.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- ensamblado ---- */
if(zonaVa("barrios")){const XL=[-1045,-1008,-931,-854,-777,-700,-623,-546,-469,-378,-301,-224,-147,-16],ZL=[-610,
-542,-465,-388,-304,-220,-154,-77,-20,20,70,137,214,291,375,475];
 const WD={[-1045]:0,[-16]:0,[-610]:0,[-20]:0,[20]:0,[475]:0,[-469]:13,[-147]:15,[-388]:13,[-220]:13,[137]:13};
 gridFill(XL,ZL,WD,(x,z)=>z<0?(x>-180?[0,"blocks",0]:[2,rng()<0.6?"blocks":"mix",2]):(x>-160&&z<160?[0,
 "blocks",0]:[3,rng()<0.5?"casas":"blocks",2]));
 const XE=[16,102,200,300,438,522,606,690,774,WX1],ZE=[WZ0,-540,-480,-398,-318,-236,-171,-90,-20];
 gridFill(XE,ZE,{[16]:0,[WX1]:0,[WZ0]:0,[-20]:0,[438]:14,[-236]:12},(x,z)=>[x<220?0:(x<438?1:7),
 x<220||rng()<0.55?"blocks":"mix",x<438?1:0]);
 const XS=[16,102,200,290,380,470,560,650,740,WX1],ZS=[20,70,137,214,291,375,WZ1];
 gridFill(XS,ZS,{[16]:0,[WX1]:0,[20]:0,[WZ1]:0,[200]:14,[137]:13},(x,z)=>[z<70&&x<440?0:(x<200&&z<160?0:(x>440?7:3)),
 (z<70&&x<440)||(x<220&&z<160)||rng()<0.45?"blocks":"mix",3]);
 }
if(zonaVa("plaza"))buildPlaza();
if(MAIPU_REAL_ON){maipuReal();desnivelesConstruir();} // ?prueba=real: la planta real del sector (maipu-real.js)
if(!PRUEBA){buildCivic();buildEstadio();buildCampus();buildTemplo();buildRail();}
if(zonaVa("torre")||zonaVa("centro"))buildCentro();
if(!PRUEBA){
buildRim();
veredasDeBorde();
paintRoads();roadRubble();roadLamps();streetDress();
}
if(!MAIPU_REAL_ON)busCorridor();
if(!PRUEBA)pieDeEdificios();
else if(!MAIPU_REAL_ON)stack(50,0,24,10,5,2,"r|"+hx(0x3a3e44)); // escena chica: un muro de 5 m para probar choques y tiros
if(!PRUEBA)for(let t=-590;t<880;t+=12){
  if(Math.abs(t)<20||onMR(t,0,MR[1]))continue;
  slab(t-4.5,t+4.5,-1.6,1.6,0x2a2c34,0.45);
  if(rng()<0.25)jersey(t-4,0,t+4,0);
}
if(!PRUEBA)sandbags(18,26,30,26,2);
// ---- Campamentos MMORPG de zombis y abominaciones por barrio (sin ratas ni drones) ----
const ZCAMPS=[
  // Centro · Pajaritos (Lv 2–6: primeros contactos al salir de Plaza de Maipú)
  [0,86,46,{name:"Paradero de 5 de Abril",lvl:2,count:5,radius:10,pool:["walker","metrero","delivery","guardia"]}],
  [0,-82,-32,{name:"Acceso Centro Comercial",lvl:4,count:6,radius:12,pool:["guardia","feriante","punk","runner","delivery"],boss:"mini",bossName:"EL CAPATAZ DEL MALL"}],
  [0,-82,48,{name:"Triaje de Urgencias 24H",lvl:5,count:7,radius:13,pool:["enfermera","quemado","bloater","spitter","reptante"],boss:"madre",bossName:"LA MADRE DE URGENCIAS"}],
  [0,-82,-195,{name:"Plazoleta Torre Maipú",lvl:3,count:5,mult:1,radius:12,pool:["guardia","cyborg","antimotin","runner","spitter"],boss:"cableado",bossName:"EL CABLEADO DE LA TORRE"}],
  // Barrio Cívico (Lv 5–8)
  [1,170,-248,{name:"Explanada Teatro y Consistorial",lvl:5,count:6,radius:12,pool:["guardia","walker","bombero","quemado","heavy"]}],
  [1,365,-250,{name:"Cuartel de Bomberos",lvl:6,count:6,radius:11,pool:["bombero","quemado","heavy","runner","walker"]}],
  [1,160,-326,{name:"Feria del Mercado Municipal",lvl:6,count:7,radius:14,pool:["feriante","abuela","bloater","runner","cloaquero"],boss:"boca",bossName:"LA BOCA DEL MERCADO"}],
  [1,164,-420,{name:"Piscina Municipal",lvl:7,count:6,radius:12,pool:["cloaquero","spitter","reptante","bloater","walker"]}],
  // Población Gral. Ordóñez (Lv 6–11: ruta norponiente hacia el Templo)
  [2,-224,-77,{name:"Pasajes de Ordóñez",lvl:6,count:7,radius:11,pool:["walker","abuela","escolar","punk","runner"]}],
  [2,-378,-154,{name:"Cruce Hnos. Carrera",lvl:8,count:7,radius:12,pool:["delivery","punk","runner","screamer","guardia"],boss:"desollado",bossName:"EL DESOLLADO DE CARRERA"}],
  [2,-469,-388,{name:"Manzanas de Gral. Ordóñez",lvl:9,count:7,radius:12,pool:["antimotin","heavy","spitter","bloater","quemado"]}],
  [2,-546,-260,{name:"Retén Poniente",lvl:10,count:7,radius:13,pool:["antimotin","cyborg","spitter","screamer","runner"],boss:"cosido",bossName:"EL COSIDO DE ORDÓÑEZ"}],
  [2,-700,-420,{name:"Borde Norte Rinconada",lvl:11,count:8,radius:13,pool:["quemado","cloaquero","heavy","spitter","bloater","runner"]}],
  // La Colonia · El Carmen y Patio Ferroviario (Lv 5–11)
  [3,200,214,{name:"Av. Alberto Llona",lvl:5,count:6,radius:11,pool:["walker","feriante","escolar","abuela","delivery"]}],
  [3,-224,137,{name:"Barrio El Carmen",lvl:6,count:7,radius:11,pool:["walker","abuela","punk","runner","delivery"]}],
  [3,-469,214,{name:"Pasaje La Colonia",lvl:8,count:7,radius:12,pool:["cloaquero","reptante","bloater","spitter","punk"]}],
  [3,-760,220,{name:"Maestranza Ferroviaria",lvl:10,count:8,radius:15,pool:["metrero","quemado","bombero","heavy","cyborg","spitter"],boss:"cableado",bossName:"EL CABLEADO DE MAESTRANZA"}],
  [3,-900,340,{name:"Vías del Sur",lvl:11,count:7,radius:14,pool:["metrero","cloaquero","reptante","spitter","runner"],boss:"colmena",bossName:"LA COLMENA DE LAS VÍAS"}],
  // Campus Oriente e Instituto (Lv 8–12)
  [7,540,-90,{name:"Esquina Blanca Oriente",lvl:7,count:6,radius:11,pool:["walker","escolar","delivery","punk","runner"]}],
  [7,620,-210,{name:"Campus Norte",lvl:9,count:7,radius:13,pool:["escolar","punk","runner","screamer","enfermera"]}],
  [7,690,82,{name:"Canchas Campus Sur",lvl:10,count:7,radius:14,pool:["escolar","delivery","spitter","bloater","heavy"],boss:"tejedor",bossName:"EL TEJEDOR DEL CAMPUS"}],
  [7,690,260,{name:"Instituto Tecnológico",lvl:12,count:8,radius:14,pool:["cyborg","antimotin","spitter","screamer","heavy","runner"],boss:"colmena",bossName:"LA COLMENA DEL INSTITUTO"}],
  // Estadio Santiago Bueras (Lv 11–13)
  [6,490,-342,{name:"Acceso Sur del Estadio",lvl:11,count:7,radius:13,pool:["antimotin","guardia","runner","bloater","bombero"]}],
  [6,571,-472,{name:"Campamento del Estadio",lvl:13,count:9,radius:22,pool:["enfermera","quemado","heavy","spitter","screamer","bloater","antimotin"],boss:"cosido",bossName:"EL COSIDO DEL ESTADIO"}],
  // ---- TEMPLO VOTIVO · MISIÓN PRINCIPAL ETAPA 1 (Lv 13–18: asedio escalonado y repleto de infectados) ----
  [4,-630,6,{name:"Barricada de 5 de Abril",lvl:13,count:8,radius:15,temple:true,pool:["antimotin","heavy","runner","spitter","screamer","bombero"],boss:"desollado",bossName:"EL DESOLLADO DEL ACCESO"}],
  [4,-716,20,{name:"Portón Oriente del Templo",lvl:14,count:9,radius:15,temple:true,pool:["antimotin","cyborg","heavy","spitter","bloater","screamer","runner"],boss:"cosido",bossName:"EL COSIDO DEL PORTÓN"}],
  [4,-822,-58,{name:"Flanco Norte del Perímetro",lvl:15,count:8,radius:16,temple:true,pool:["quemado","cloaquero","bloater","spitter","punk","cyborg"],boss:"tejedor",bossName:"EL TEJEDOR DEL ATRIO"}],
  [4,-822,86,{name:"Flanco Sur · Columnata Rota",lvl:15,count:8,radius:16,temple:true,pool:["enfermera","abuela","reptante","bloater","screamer","heavy"],boss:"madre",bossName:"LA MADRE DE LOS PEREGRINOS"}],
  [4,-774,20,{name:"Explanada de los Héroes",lvl:16,count:10,radius:18,temple:true,pool:["antimotin","cyborg","heavy","spitter","bloater","screamer","runner","quemado"],boss:"coro",bossName:"EL CORO DEL TEMPLO"}],
  [4,-808,16,{name:"Atrio del Templo Votivo",lvl:18,count:10,radius:16,temple:true,pool:["antimotin","cyborg","bombero","spitter","bloater","screamer","heavy","quemado"],boss:"boss",bossName:"LA AMALGAMA DEL TEMPLO",bossScale:3.0}]
];
// Maipú real: focos de más entre las comunidades humanas, para que sus patrullas se topen con infectados
if(MAIPU_REAL_ON)for(const C of CONFIG.humanos.comunidades)for(let i=0;i<3;i++){
  const a=(C.x*0.013+C.z*0.007+i*2.1)%6.2832,r=C.ronda[1]*(0.7+0.15*i),pool=[["walker","runner","punk","delivery","abuela"],["antimotin","guardia","spitter","runner","heavy"],["quemado","bloater","screamer","cloaquero","runner"]][i];
  ZCAMPS.push([0,C.x+Math.cos(a)*r,C.z+Math.sin(a)*r,{name:"Merodeadores",lvl:C.lvl-1+i,count:5+i,radius:14,pool,...(i===2?{boss:"desollado",bossName:"EL DESOLLADO"}:{})}]);
}
for(const [q,x,z,cfg] of ZCAMPS){
  if(MAIPU_REAL_ON){if(z>-455)addCamp(q,x,z,cfg);continue;} // Maipú real: los mismos focos en su lugar (sin la señal del cajón); el del estadio quedaba fuera del mapa
  addCamp(q,x,z,cfg);
  if(PRUEBA)continue;
  // señal diegética discreta del foco (cajón y brasero apagado/brasas; sin neón exagerado). El campamento puede estar
  // en un cruce, pero su señal va en la vereda más cercana y fuera de todo lo demás (antes quedaba en plena calzada)
  const emCol=cfg.temple?0xb83828:(cfg.boss?0xa85828:0x685848);
  if(losaEn(x,z)>0&&sitioEnVereda(x+3.5,z+2.5,1.8,1.8,0)){ // el foco ya está sobre vereda o plaza: señal en su sitio de siempre
    crate(x+3.5,z+2.5,1.8,0x34302e);
    strip(x,losaEn(x,z),z,0.68,0.34,0.68,emCol);
    glowAt(emCol,x,0.85,z,cfg.temple?3.4:2.4,2.0,cfg.temple?0.22:0.13);
    continue;
  }
  const sen=sitioEnVereda(x+3.5,z+2.5,3.4,2.2);
  if(!sen)continue;
  const [mx,mz]=sen,my=losaEn(mx,mz);
  box(mx+0.7,my,mz,1.4,1.4,1.4,"r|"+hx(0x34302e),"r|"+hx(0x34302e),true);
  strip(mx-0.95,my,mz,0.68,0.34,0.68,emCol);
  glowAt(emCol,mx-0.95,my+0.7,mz,cfg.temple?3.4:2.4,2.0,cfg.temple?0.22:0.13);
}


if(zonaVa("feria"))buildFeria();
if(zonaVa("torre"))torreRegistrar();
vecinosUsar();
estanqueConstruir();
flushBatches();ALODM.push(...juntarChicos(aflush(ASTAT,true),CONFIG.mundo.loteChico[0],CONFIG.mundo.loteChico[1]));lejanasArmar();
buildGrid();
if(MAIPU_REAL_ON){comunidadesConstruir();flushBatches();} // puestos y parapetos de las comunidades humanas (necesita la grilla de choques)

// respiraderos de vapor
const vents=[[-8,-4],[10,-8],[-18,10],[20,2],[2,16]];
for(const [x,z] of vents){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,0.06,10),lam(0x0c0818));
  m.position.set(x,0.03,z);
  scene.add(m);
}
// vehículos flotantes
const flyers=[];
for(let i=0;i<0;i++){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,0.7,1.2),lam(0x2b2250));g.add(b);
  const l1=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2),new THREE.MeshBasicMaterial({color:i%2?0xff2bd6:0x22e8ff}));
  l1.position.set(1.3,0,0);
  g.add(l1);
  const gl=glow(i%2?0xff2bd6:0x22e8ff,4,4,0.7);
  gl.position.set(1.4,0,0);
  g.add(gl);
  scene.add(g);
  flyers.push({
    g,cx:rr(-700,600),cz:rr(-450,350),R:rr(60,200),sp:rr(0.04,0.09)*(i%2?1:-1),y:rr(40,110),
    ph:rr(0,6.28)
  });
  }
// lluvia con variación de velocidad/longitud (sincronizada con el viento de árboles y salpicaduras)
const RAIN=CONFIG.mundo.gotasLluvia,rainPos=new Float32Array(RAIN*6),rainSeed=[];
for(let i=0;i<RAIN;i++)rainSeed.push([rr(-26,26),rr(0,30),rr(-26,26),rr(0.78,1.32)]);
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute("position",new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xaec0cc,transparent:true,
opacity:0.26,fog:true}));
rain.frustumCulled=false;
scene.add(rain);
