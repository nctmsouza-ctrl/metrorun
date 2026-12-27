/* Metrorunners · js/mundo/lotes-juntos.js — los lotes quietos que comparten material usan los mismos búferes, para mandarlos a la tarjeta en una sola orden.
   Cada lote sigue siendo su propia malla: se oculta, da sombra y se ordena igual que antes. Solo cambia dónde están guardados sus triángulos (geometry.drawRange).
   Al dibujar, los lotes seguidos con el mismo cvLote van en un multiDraw y en el mismo orden (parche de renderObjects en tools/empaquetar-three.js). Script clásico. */
"use strict";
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
