/* Metrorunners · js/mundo/lotes-juntos.js — los lotes quietos que comparten material usan los mismos búferes, para mandarlos a la tarjeta en una sola orden.
   Cada lote sigue siendo su propia malla: se oculta, da sombra y se ordena igual que antes. Solo cambia dónde están guardados sus triángulos (geometry.drawRange).
   Al dibujar, los lotes seguidos con el mismo cvLote van en un multiDraw y en el mismo orden (parche de renderObjects en tools/empaquetar-three.js). Script clásico. */
"use strict";
// las piezas de un grupo armado de a una que no se mueven pasan a una sola malla por material: se ven igual y cuestan una orden de dibujo en vez de decenas. mueve: las que se animan o se esconden, quedan como están
function juntarGrupo(g,mueve){
  const no=new Set(mueve),G=new Map(),inv=new THREE.Matrix4();g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
  const mira=o=>{if(no.has(o)||!o.visible)return;const q=o.geometry;
    if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.children.length&&!Array.isArray(o.material)&&!o.material.transparent&&q.index&&!o.renderOrder){
      const k=[o.material.uuid,o.castShadow,o.receiveShadow,...Object.keys(q.attributes).sort()].join("|");G.has(k)?G.get(k).push(o):G.set(k,[o]);}
    for(const h of o.children)mira(h);};
  mira(g);let n=0;
  for(const L of G.values()){if(L.length<2)continue;
    const Q=L.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld.premultiply(inv))),h=new THREE.BufferGeometry(),nv=Q.reduce((s,q)=>s+q.attributes.position.count,0),J=new Uint32Array(Q.reduce((s,q)=>s+q.index.count,0));
    for(const a in Q[0].attributes){const t=Q[0].attributes[a].itemSize,v=new Float32Array(nv*t);let d=0;for(const q of Q){v.set(q.attributes[a].array,d);d+=q.attributes[a].array.length;}h.setAttribute(a,new THREE.BufferAttribute(v,t));}
    let i=0,b=0;for(const q of Q){for(const k of q.index.array)J[i++]=k+b;b+=q.attributes.position.count;}h.setIndex(new THREE.BufferAttribute(J,1));
    const m=new THREE.Mesh(h,L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=L[0].receiveShadow;for(const o of L){o.removeFromParent();o.geometry.dispose();n++;}g.add(m);}
  return n;
}
function juntarBufer(L){
  const G=new Map(),I0=new THREE.Matrix4();
  for(const m of L){const g=m.geometry,a=g.attributes;
    // lo transparente se ordena de atrás hacia adelante entre materiales: queda como está
    if(!m.isMesh||m.isInstancedMesh||m.isBatchedMesh||m.isSkinnedMesh||Array.isArray(m.material)||m.material.transparent||!g.index||g.groups.length||g.drawRange.start||g.drawRange.count!==Infinity||m.matrixAutoUpdate||!m.matrix.equals(I0)||m.parent!==scene)continue;
    const k=[m.material.uuid,m.receiveShadow,m.renderOrder,...Object.keys(a).sort().map(n=>n+a[n].itemSize+a[n].array.constructor.name+a[n].normalized)].join("|");let l=G.get(k);if(!l)G.set(k,l=[]);l.push(m);}
  let n=0;
  for(const l of G.values()){if(l.length<2)continue;
    // los trozos de un lote partido comparten vértices: se copian una sola vez
    const base=new Map(),nom=Object.keys(l[0].geometry.attributes);let nv=0,ni=0;
    for(const m of l){const p=m.geometry.attributes.position;if(!base.has(p)){base.set(p,{v:nv,a:m.geometry.attributes});nv+=p.count;}ni+=m.geometry.index.count;}
    const A={};for(const k of nom){const o=l[0].geometry.attributes[k],v=new o.array.constructor(nv*o.itemSize);for(const {v:d,a} of base.values())v.set(a[k].array,d*o.itemSize);A[k]=new THREE.BufferAttribute(v,o.itemSize,o.normalized);}
    const J=new Uint32Array(ni),idx=new THREE.BufferAttribute(J,1);let o=0;
    for(const m of l){const g=m.geometry,q=g.index.array,d=base.get(g.attributes.position).v,h=new THREE.BufferGeometry();
      if(!g.boundingSphere)g.computeBoundingSphere();h.boundingSphere=g.boundingSphere;
      for(const k of nom)h.setAttribute(k,A[k]);h.setIndex(idx);h.setDrawRange(o,q.length);
      for(let i=0;i<q.length;i++)J[o++]=q[i]+d;
      m.geometry=h;m.cvLote=A;n++;}
  }
  return n;
}
