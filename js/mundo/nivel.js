/* Metrorunners · js/mundo/nivel.js — cajas de colisión, grilla espacial (qBoxes) y suelo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Nivel ================= */
const WX0=-1045,WX1=900,WZ0=-610,WZ1=475,WCX=(WX0+WX1)/2,WCZ=(WZ0+WZ1)/2,WW=WX1-WX0,WD=WZ1-WZ0;
const boxes=[];const mmShapes=[];
// excavaciones: ahí no hay calle ni losa (quien pone suelo lo recorta con sinHoyos)
if(!PRUEBA){const E=CONFIG.estanque;E.hoyo=E.real.hoyo;Object.assign(CONFIG.noche.zonas.find(z=>z.id==="bombeo"),E.real.jefe.centro);} // la Cámara de Bombeo, en su lugar del Maipú real (la escena chica usa el de config)
const HOYOS=[CONFIG.estanque.hoyo];
// la explanada hundida de la Plaza Mayor real: un hoyo a cielo abierto, con suelo transitable bajo cero
const HONDO=!PRUEBA?CONFIG.plazaMetro.hoyo:null;if(HONDO)HOYOS.push(HONDO,CONFIG.cityPoint.hoyo,CONFIG.piscinaReal.hoyo);
const enHoyo=(h,x,z)=>x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1;
// zonas con desnivel (maipu-relieve.js): su suelo, calle incluida, va aparte y baja de cero
const RELIEVE=HONDO?Object.values(CONFIG.relieve):[],enRelieve=(x,z)=>{for(const h of RELIEVE)if(enHoyo(h,x,z))return relEn(x,z)<-0.02;return false;}; // las zonas no se pisan entre sí
// y el súper subterráneo de City Point, la piscina municipal y el mercado. La preguntan las criaturas miles de veces por cuadro
const POZO=CONFIG.estanque.hoyo,HONDOS=HONDO?[POZO,HONDO,CONFIG.cityPoint.hoyo,CONFIG.piscinaReal.hoyo,CONFIG.mercadoSub.zona]:[POZO]; // POZO: la Cámara de Bombeo. Si falta aquí, para las criaturas y las balas ahí sigue la calle y se camina en el aire
function enHondo(x,z){for(const h of HONDOS)if(x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1)return true;return enRelieve(x,z);}
// el suelo más alto que no pase de "tope", ahí abajo (si todo queda más arriba, el más bajo)
function pisoHondo(x,z,tope){let y=-99,m=99;const todo=enHoyo(POZO,x,z); // en la Cámara se pisa cualquier caja: no lleva pisos marcados
  for(const b of qBoxes(x-0.05,x+0.05,z-0.05,z+0.05))if((todo||b.tag==="f")&&b.x1>x&&b.x0<=x&&b.z1>z&&b.z0<=z){if(b.y1<=tope&&b.y1>y)y=b.y1;if(b.y1<m)m=b.y1;}return y>-99?y:m<99?m:0;}
function sinHoyos(x0,x1,z0,z1,margen=0,mas=[]){
  let L=[[x0,x1,z0,z1]];
  for(const h of mas.length?[...HOYOS,...mas]:HOYOS){const a=h.x0-margen,b=h.x1+margen,c=h.z0-margen,d=h.z1+margen;
    L=L.flatMap(r=>{const [p,q,s,t]=r;if(q<=a||p>=b||t<=c||s>=d)return [r];
      const z0_=Math.max(s,c),z1_=Math.min(t,d),out=[];
      if(s<c)out.push([p,q,s,c]);if(t>d)out.push([p,q,d,t]);
      if(p<a)out.push([p,a,z0_,z1_]);if(q>b)out.push([b,q,z0_,z1_]);
      return out;});}
  return L;
}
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
let cajasRefugio=null; // en red, mientras se mueve a alguien que está en PM-01: los choques de allá abajo (redPaso)
function qBoxes(x0,x1,z0,z1){
  if(cajasRefugio){QB.length=0;for(const b of cajasRefugio)if(b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1)QB.push(b);return QB;}
  if(enRed&&enPaso)return qBoxesSurface(x0,x1,z0,z1,QB);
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
for(const [x0,x1,z0,z1] of sinHoyos(WCX-WW/2-20,WCX+WW/2+20,WCZ-WD/2-20,WCZ+WD/2+20,0,RELIEVE))addBox((x0+x1)/2,-1,(z0+z1)/2,x1-x0,1,z1-z0,"f");
for(const h of RELIEVE){const a=Math.max(h.x0,WX0-20),b=Math.min(h.x1,WX1+20),c=Math.max(h.z0,WZ0-20),d=Math.min(h.z1,WZ1+20);addBox((a+b)/2,-1,(c+d)/2,b-a,1,d-c,"f");}
const asphRepX=(WW+400)/7,asphRepY=(WD+400)/7;
asphalt.repeat.set(asphRepX,asphRepY);
if(PBR_ASPH.normalMap)PBR_ASPH.normalMap.repeat.set(asphRepX,asphRepY);
if(PBR_ASPH.roughnessMap)PBR_ASPH.roughnessMap.repeat.set(asphRepX,asphRepY);
// el plano del suelo, en trozos que dejan libres las excavaciones (mismas coordenadas de textura que un plano entero)
function sueloGeo(){
  const W=WW+400,D=WD+400,pos=[],uv=[],idx=[];
  for(const [x0,x1,z0,z1] of sinHoyos(WCX-W/2,WCX+W/2,WCZ-D/2,WCZ+D/2,0,RELIEVE)){
    const n=pos.length/3;
    for(const [x,z] of [[x0,z1],[x1,z1],[x1,z0],[x0,z0]]){pos.push(x-WCX,WCZ-z,0);uv.push((x-WCX)/W+0.5,(WCZ-z)/D+0.5);}
    idx.push(n,n+1,n+2,n,n+2,n+3);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
const floor=new THREE.Mesh(
  sueloGeo(),
  new THREE.MeshStandardMaterial({
    map:asphalt,
    normalMap:PBR_ASPH.normalMap,
    normalScale:new THREE.Vector2(0.75,0.75),
    // asfalto mojado a manchas: donde se junta agua brilla liso y donde no, apenas. Estos números valen hasta que llega la foto de la calzada: después manda suelos-fotos.js
    roughnessMap:PBR_ASPH.roughnessMap,
    roughness:0.55,
    metalness:0.08,
    envMapIntensity:1.5
  })
);
floor.rotation.x=-Math.PI/2;
floor.position.set(WCX,0,WCZ);
floor.receiveShadow=true;
scene.add(floor);
/* (reflejo planar antiguo eliminado 2026-12-08; ahora usa mapas PBR de rugosidad/relieve + entorno nocturno) */
