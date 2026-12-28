/* Metrorunners · js/core/profundidad.js — primero se marca hasta dónde llega lo grande y quieto, sin pintarlo, y después se pinta: así la tarjeta no gasta en puntos que otra pared va a tapar.
   Cada malla marca con sus mismos triángulos, un pelo más atrás que ella misma: nunca se tapa sola y la imagen no cambia. Script clásico: va después de escena-lista.js. */
"use strict";
const PROF={mat:new Map(),mueve:new WeakMap(),L:[]};
// el material que marca: respeta por dónde se ve la pieza y cuánto la empuja su propio material
function profMaterial(m){
  const f=(m.polygonOffset?m.polygonOffsetFactor:0)+1,u=(m.polygonOffset?m.polygonOffsetUnits:0)+4,k=[m.side,f,u].join();let q=PROF.mat.get(k);
  if(!q){PROF.mat.set(k,q=new THREE.MeshBasicMaterial({colorWrite:false,side:m.side,fog:false,polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:u}));q.name="marca";}return q;
}
// true: su programa mueve los vértices (hojas, ropa) o borra puntos (asfalto gastado en el borde): la marca quedaría donde la pieza no está
function profMueve(m){
  if(!Object.hasOwn(m,"onBeforeCompile"))return false;let r=PROF.mueve.get(m);if(r!==undefined)return r;
  const L=m.isMeshLambertMaterial?THREE.ShaderLib.lambert:THREE.ShaderLib.standard,s={uniforms:{},vertexShader:L.vertexShader,fragmentShader:L.fragmentShader,defines:{}};
  try{m.onBeforeCompile(s,renderer);const de=new Set(L.vertexShader.split("\n"));r=s.vertexShader.split("\n").some(l=>!de.has(l)&&/\b(transformed|gl_Position|mvPosition)(\.\w+)?\s*[-+*/]?=[^=]/.test(l))||s.fragmentShader.split("discard").length>L.fragmentShader.split("discard").length;}catch(e){r=true;}
  PROF.mueve.set(m,r);return r;
}
// opaca, quieta y sin recortes
function profSirve(o){const m=o.material;
  return o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.isBatchedMesh&&!Array.isArray(m)&&!m.transparent&&!m.alphaTest&&!m.alphaMap&&!m.alphaToCoverage&&!m.displacementMap&&m.depthWrite&&m.depthTest&&m.colorWrite&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial)&&!o.renderOrder&&!profMueve(m);}
// un lote de la calle: marca con su misma malla, así se oculta por distancia y por cámara igual que él
function profMarca(o){
  const q=new THREE.Mesh(o.geometry,profMaterial(o.material));q.name="marca";q.renderOrder=-100;q.matrixAutoUpdate=false;q.matrix.copy(o.matrix);q.matrixWorldNeedsUpdate=true;q.frustumCulled=o.frustumCulled;if(o.cvLote)q.cvLote=o.cvLote;
  Object.defineProperty(q,"visible",{get:()=>o.visible,set(){}});o.parent.add(q);PROF.L.push(q);
}
// las piezas de un grupo que nunca se mueven ni se esconden: una sola marca por clase, con puros puntos
function profJunta(g,L){
  const G=new Map(),inv=new THREE.Matrix4(),v=new THREE.Vector3(),M=new THREE.Matrix4();g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
  const seVe=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true;};
  for(const o of L){if(!seVe(o))continue;const m=profMaterial(o.material);G.has(m)?G.get(m).push(o):G.set(m,[o]);}
  for(const [m,l] of G){const P=[],I=[];for(const o of l){const p=o.geometry.attributes.position,x=o.geometry.index,b=P.length/3;M.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);}for(let i=0;i<(x||p).count;i++)I.push(b+(x?x.getX(i):i));}
    const h=new THREE.BufferGeometry();h.setAttribute("position",new THREE.Float32BufferAttribute(P,3));h.setIndex(I);const q=new THREE.Mesh(h,m);q.name="marca";q.renderOrder=-100;q.matrixAutoUpdate=false;g.add(q);PROF.L.push(q);}
}
