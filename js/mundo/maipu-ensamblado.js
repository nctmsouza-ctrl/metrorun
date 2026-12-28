/* Metrorunners · mundo/maipu-ensamblado.js — continuación de maipu.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- ensamblado ---- */
if(MAIPU_REAL_ON)desnivelesConstruir(); // la planta real ya está puesta (ensambla-*.js)
else stack(50,0,24,10,5,2,"r|"+hx(0x3a3e44)); // escena chica: un muro de 5 m para probar choques y tiros
// ---- Campamentos de Pesadillas por barrio: cada una donde tiene sentido su miedo (jaurías al sur y poniente, balones en la feria y los blocks, sirenas en plazas y azoteas) ----
const ZCAMPS=[
  // Centro · Pajaritos (Lv 2–6: primeros contactos al salir de Plaza de Maipú)
  [0,86,46,{name:"Paradero de 5 de Abril",lvl:2,count:5,radius:10,pool:["atrasado","apretados","manoteo"]}],
  [0,-82,-32,{name:"Mall de 5 de Abril",lvl:4,count:6,radius:12,pool:["apretados","dearriba","manoteo","atrasado"]}],
  [0,-82,48,{name:"Mall de Pajaritos",lvl:5,count:7,radius:13,pool:["camilla","apretados","sirena","dearriba","polillas"]}],
  [0,-82,-195,{name:"Norte de la Clínica Chacabuco",lvl:3,count:5,mult:1,radius:12,pool:["atrasado","apretados","sirena"]}],
  // Barrio Cívico (Lv 5–8)
  [1,170,-248,{name:"Entrada de la Piscina",lvl:5,count:6,radius:12,pool:["sirena","apretados","atrasado","polillas"]}],
  [1,365,-250,{name:"Mercado",lvl:6,count:6,radius:11,pool:["balon","apretados","atrasado"]}],
  [1,160,-326,{name:"Piscina Municipal",lvl:6,count:7,radius:14,pool:["balon","manoteo","apretados"]}],
  [1,164,-420,{name:"Norte de la Piscina",lvl:7,count:6,radius:12,pool:["polillas","apretados","balon"]}],
  // Población Gral. Ordóñez (Lv 6–11: ruta norponiente hacia el Templo)
  [2,-224,-77,{name:"Pasajes de Ordóñez",lvl:6,count:7,radius:11,pool:["jauria","apretados","balon"]}],
  [2,-378,-154,{name:"Cruce Hnos. Carrera",lvl:8,count:7,radius:12,pool:["atrasado","jauria","apretados"]}],
  [2,-469,-388,{name:"Manzanas de Gral. Ordóñez",lvl:9,count:7,radius:12,pool:["jauria","balon","polillas","apretados"]}],
  [2,-546,-260,{name:"Poniente de Gral. Ordóñez",lvl:10,count:7,radius:13,pool:["atrasado","sirena","jauria","apretados"]}],
  [2,-700,-420,{name:"Borde Norte Rinconada",lvl:11,count:8,radius:13,pool:["jauria","polillas","balon","atrasado"]}],
  // La Colonia · El Carmen y Patio Ferroviario (Lv 5–11)
  [3,200,214,{name:"Av. Alberto Llona",lvl:5,count:6,radius:11,pool:["balon","manoteo","atrasado"]}],
  [3,-224,137,{name:"Barrio El Carmen",lvl:6,count:7,radius:11,pool:["jauria","manoteo","apretados"]}],
  [3,-469,214,{name:"Pasaje La Colonia",lvl:8,count:7,radius:12,pool:["jauria","balon","polillas"]}],
  [3,-760,220,{name:"La Maestranza",lvl:10,count:8,radius:15,pool:["apretados","dearriba","polillas","atrasado"]}],
  [3,-900,340,{name:"Vías del Sur",lvl:11,count:7,radius:14,pool:["apretados","jauria","polillas"]}],
  // Campus Oriente e Instituto (Lv 8–12)
  [7,540,-90,{name:"Esquina Blanca Oriente",lvl:7,count:6,radius:11,pool:["atrasado","apretados","manoteo"]}],
  [7,620,-210,{name:"Campus Norte",lvl:9,count:7,radius:13,pool:["sirena","atrasado","dearriba","manoteo"]}],
  [7,690,82,{name:"Barrio al sur de la Universidad",lvl:10,count:7,radius:14,pool:["polillas","atrasado","jauria"]}],
  [7,690,260,{name:"Barrio del Suroriente",lvl:12,count:8,radius:14,pool:["dearriba","sirena","apretados","polillas"]}],
  // Estadio Santiago Bueras (Lv 11–13)
  [6,490,-342,{name:"Camino al Estadio",lvl:11,count:7,radius:13,pool:["apretados","atrasado","balon"]}],
  [6,571,-472,{name:"Nororiente",lvl:13,count:9,radius:22,pool:["apretados","sirena","balon","atrasado"]}],
  // ---- TEMPLO VOTIVO · MISIÓN PRINCIPAL ETAPA 1 (Lv 13–18: asedio escalonado) ----
  [4,-630,6,{name:"Barricada de 5 de Abril",lvl:13,count:8,radius:15,temple:true,pool:["apretados","atrasado","sirena"]}],
  [4,-716,20,{name:"Portón Oriente del Templo",lvl:14,count:9,radius:15,temple:true,pool:["apretados","balon","atrasado","sirena"]}],
  [4,-822,-58,{name:"Flanco Norte del Perímetro",lvl:15,count:8,radius:16,temple:true,pool:["jauria","polillas","atrasado"]}],
  [4,-822,86,{name:"Flanco Sur · Columnata Rota",lvl:15,count:8,radius:16,temple:true,pool:["dearriba","apretados","jauria"]}],
  [4,-774,20,{name:"Explanada de los Héroes",lvl:16,count:10,radius:18,temple:true,pool:["apretados","sirena","balon","atrasado","polillas"]}],
  [4,-808,16,{name:"Atrio del Templo Votivo",lvl:18,count:10,radius:16,temple:true,pool:["apretados","dearriba","sirena","atrasado","balon"]}]
];
if(MAIPU_REAL_ON)ZCAMPS.push([0,-58,-90,{name:"Urgencia de City Point",lvl:4,count:3,mult:1,radius:7,pool:["camilla","apretados","atrasado"]}],[0,-86,-135,{name:"Centro médico de Chacabuco",lvl:6,count:3,mult:1,radius:7,pool:["camilla","atrasado","apretados"]}]); // La Camilla, afuera de cada clínica
// Maipú real: focos de más entre las comunidades humanas, para que sus patrullas se topen con Pesadillas
if(MAIPU_REAL_ON)for(const C of CONFIG.humanos.comunidades)for(let i=0;i<3;i++){
  const a=(C.x*0.013+C.z*0.007+i*2.1)%6.2832,r=C.ronda[1]*(0.7+0.15*i),pool=[["apretados","atrasado","manoteo"],["jauria","balon","atrasado"],["sirena","apretados","dearriba","polillas"]][i];
  ZCAMPS.push([0,C.x+Math.cos(a)*r,C.z+Math.sin(a)*r,{name:"Merodeadores",lvl:C.lvl-1+i,count:5+i,radius:14,pool}]);
}
for(const [q,x,z,cfg] of ZCAMPS)if(!MAIPU_REAL_ON||z>-455)addCamp(q,x,z,cfg); // los de más al norte quedan fuera del mapa


estanqueConstruir();
flushBatches();ALODM.push(...juntarChicos(aflush(ASTAT,true),CONFIG.mundo.loteChico[0],CONFIG.mundo.loteChico[1]));
buildGrid();
if(MAIPU_REAL_ON){comunidadesConstruir();colapsoConstruir();cierreAcopio();escenasCalle();calleDetalle();calzadaQuebrada();arbolesPlanta();hojarasca();fachadasArma();utileriaArma();rematesArma();pieMuros();veredasRotas();flushBatches();pastoPrepara();} // puestos y parapetos de las comunidades humanas (necesita la grilla de choques)
if(!SIN_DIBUJO)juntarBufer([...BATM,...ALODM]);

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
