/* Metrorunners · js/mundo/ensambla-lotes.js — pasa lo armado a mallas y las junta; después, el vapor, los vehículos y la lluvia.
   Los tramos del armado van en archivos aparte para que la página respire entre uno y otro al cargar (server.js): en uno solo, el menú quedaba pegado 8 s. El orden importa: usan el mismo azar. Script clásico. */
"use strict";
if(MAIPU_REAL_ON){flushBatches();pastoPrepara();}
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
