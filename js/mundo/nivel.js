/* Metrorunners · js/mundo/nivel.js — cajas de colisión, grilla espacial (qBoxes) y suelo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Nivel ================= */
const WX0=-1045,WX1=900,WZ0=-610,WZ1=475,WCX=(WX0+WX1)/2,WCZ=(WZ0+WZ1)/2,WW=WX1-WX0,WD=WZ1-WZ0;
const boxes=[];const mmShapes=[];
function addBox(x,y,z,w,h,d,tag){
  const b={x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,tag:tag||"",_q:0};
  boxes.push(b);
  if(gridOn)gridAdd(b);
  return b;
}
const GC=8,GRID=new Map(),BIGB=[],QB=[];let gridOn=false,qStamp=0;
function gridAdd(b){const ix0=Math.floor(b.x0/GC),ix1=Math.floor(b.x1/GC),iz0=Math.floor(b.z0/GC),iz1=Math.floor(b.z1/GC);
  if((ix1-ix0+1)*(iz1-iz0+1)>300){BIGB.push(b);
  return;
  }for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){
    const k=(ix+2000)*4096+(iz+2000);
    let a=GRID.get(k);
    if(!a){a=[];
    GRID.set(k,a);
    }a.push(b);
  }
  }
function buildGrid(){for(const b of boxes)gridAdd(b);gridOn=true;}
function qBoxesSurface(x0,x1,z0,z1,out){
  const buf=out||QB;
  if(!gridOn)return boxes;
  qStamp++;
  buf.length=0;
  for(const b of BIGB)if(b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1)buf.push(b);
  const ix0=Math.floor(x0/GC),ix1=Math.floor(x1/GC),iz0=Math.floor(z0/GC),iz1=Math.floor(z1/GC);
  for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){
    const a=GRID.get((ix+2000)*4096+(iz+2000));
    if(!a)continue;
    for(const b of a)if(b._q!==qStamp){b._q=qStamp;if(b.pu&&puertaPasa(b.pu))continue;buf.push(b);} // b.pu: puerta (puertas.js); abierta no choca
  }
  return buf;
}
function qBoxes(x0,x1,z0,z1){
  if(typeof escenas!=="undefined"&&escenas)return escenas.queryBoxes(x0,x1,z0,z1,QB);
  return qBoxesSurface(x0,x1,z0,z1,QB);
}
function solid(x,y,z,w,h,d,col,edge){addBox(x,y,z,w,h,d,"p");
const g=new THREE.BoxGeometry(w,h,d);
const m=new THREE.Mesh(g,lam(col||0x2a2150));
m.position.set(x,y+h/2,z);
m.castShadow=m.receiveShadow=true;
scene.add(m);
  const e=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:edge||0xff2bd6}));
  e.position.copy(m.position);
  scene.add(e);
  }
// suelo (asfalto mojado PBR: relieve de grano y charcos que reflejan faroles y neón)
addBox(WCX,-1,WCZ,WW+40,1,WD+40,"f");
const asphRepX=(WW+400)/7,asphRepY=(WD+400)/7;
asphalt.repeat.set(asphRepX,asphRepY);
if(PBR_ASPH.normalMap)PBR_ASPH.normalMap.repeat.set(asphRepX,asphRepY);
if(PBR_ASPH.roughnessMap)PBR_ASPH.roughnessMap.repeat.set(asphRepX,asphRepY);
const floor=new THREE.Mesh(
  new THREE.PlaneGeometry(WW+400,WD+400),
  new THREE.MeshStandardMaterial({
    map:asphalt,
    normalMap:PBR_ASPH.normalMap,
    normalScale:new THREE.Vector2(1.05,1.05),
    roughnessMap:PBR_ASPH.roughnessMap,
    roughness:1,
    metalness:0.08,
    envMapIntensity:1.35
  })
);
floor.rotation.x=-Math.PI/2;
floor.position.set(WCX,0,WCZ);
floor.receiveShadow=true;
scene.add(floor);
/* (reflejo planar antiguo eliminado 2026-12-08; ahora usa mapas PBR de rugosidad/relieve + entorno nocturno) */
