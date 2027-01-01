/* Metrorunners · js/mundo/lotes-juntos.js — los lotes quietos que comparten material usan los mismos búferes, para mandarlos a la tarjeta en una sola orden.
   Cada lote sigue siendo su propia malla: se oculta, da sombra y se ordena igual que antes. Solo cambia dónde están guardados sus triángulos (geometry.drawRange).
   Al dibujar, los lotes seguidos con el mismo cvLote van en un multiDraw y en el mismo orden (parche de renderObjects en tools/empaquetar-three.js). Script clásico. */
"use strict";
// cuánto brilla y cuánto es metal también caben en cada vértice (junRM, acabado.js), si no vienen de una imagen: fierro, madera y cable salen en la misma orden
const juntarPule=m=>m.type==="MeshStandardMaterial"&&!m.roughnessMap&&!m.metalnessMap;
// lo que hace que dos materiales se vean igual, menos el color. Si un material trae su propio programa, sólo es igual a sí mismo
function juntarAspecto(m){
  if(Object.hasOwn(m,"onBeforeCompile"))return m.uuid;const r=[m.type],pule=juntarPule(m);
  for(const k of Object.keys(m).sort()){if(k==="uuid"||k==="name"||k==="version"||k==="color"||k==="_listeners"||pule&&(k==="roughness"||k==="metalness"))continue;const v=m[k];
    if(v===null||typeof v!=="object")r.push(k+v);else if(v.isTexture)r.push(k+v.uuid);else if(v.isColor||v.isVector2||v.isEuler)r.push(k+v.toArray());else if(k==="userData"||k==="defines")r.push(k+JSON.stringify(v));else return m.uuid;}
  return r.join();
}
// lo transparente se ordena por distancia y no se junta; el resplandor sí, porque sumar luz da lo mismo en cualquier orden (entre resplandores: el que cae sobre una pintura transparente va en mueve, para que siga encima)
const juntarSuma=m=>m.blending===THREE.AdditiveBlending&&!m.depthWrite;
/* Las piezas quietas de un grupo armado de a una pasan a una sola malla por material: se ven igual y cuestan una orden de dibujo en vez de decenas.
   mueve: las que se animan, cambian o se esconden; quedan como están, con todo lo que llevan adentro.
   aspecto: junta también materiales distintos que se ven igual, con el color guardado en cada vértice. Sólo si nadie cambia esos materiales después. */
function juntarGrupo(g,mueve,aspecto){
  const no=new Set(mueve),G=new Map(),inv=new THREE.Matrix4(),vacios=[];g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
  const suelta=(o,m,ini,n)=>{const q=o.geometry,A=Object.keys(q.attributes).filter(a=>a!=="uv"||!aspecto||Object.values(m).some(v=>v?.isTexture)).filter(a=>a!=="color"||m.vertexColors).sort();
    const k=[aspecto?juntarAspecto(m)+(m.vertexColors?m.color.toArray():""):m.uuid,o.castShadow,o.receiveShadow,...A].join("|"),e={o,m,A,ini,n};G.has(k)?G.get(k).push(e):G.set(k,[e]);};
  const mira=o=>{if(no.has(o)||!o.visible)return;const q=o.geometry,M=[].concat(o.material||[]);
    if(o!==g&&o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.isBatchedMesh&&!o.children.length&&!o.renderOrder&&!Object.hasOwn(o,"onBeforeRender")&&!Object.keys(q.morphAttributes).length&&q.drawRange.count===Infinity&&(aspecto||!Array.isArray(o.material))&&M.every(m=>!m.transparent||aspecto&&juntarSuma(m))){
      const n=(q.index||q.attributes.position).count;Array.isArray(o.material)?q.groups.forEach(t=>suelta(o,M[t.materialIndex],t.start,Math.min(t.count,n-t.start))):suelta(o,M[0],0,n);}
    for(const h of o.children)mira(h);if(aspecto&&o!==g&&o.type==="Group")vacios.push(o);};
  mira(g);const partes=new Map(),sale=new Set();for(const L of G.values())for(const {o} of L)partes.set(o,(partes.get(o)||0)+1);
  for(const L of G.values()){if(L.length<2&&partes.get(L[0].o)<2)continue; // una pieza de varios materiales se parte siempre: así cada parte cae con las suyas
    if(aspecto)L.sort((a,b)=>a.m.id-b.m.id);const {m:m0,A}=L[0],tinte=aspecto&&L.some(e=>e.m.color&&!e.m.color.equals(m0.color)),lugar=aspecto&&typeof acabadoVa==="function"&&!!m0.isMeshStandardMaterial&&acabadoVa(m0),propio=lugar||aspecto&&L.some(e=>e.m!==m0),pule=aspecto&&L.some(e=>e.m.roughness!==m0.roughness||e.m.metalness!==m0.metalness);
    const T={};for(const a of A)T[a]=[];const C=[],Z=[],Q=[],J=[],v=new THREE.Vector3(),esc=new THREE.Vector3();let b=0;
    for(const {o,m,ini,n} of L){const q=o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)),va=new Map(),pon=i=>{let j=va.get(i);if(j!==undefined)return j;va.set(i,j=b++);
        for(const a of A){const t=q.attributes[a];for(let c=0;c<t.itemSize;c++)T[a].push(t.getComponent(i,c));}
        if(tinte)C.push(m.color.r,m.color.g,m.color.b);if(pule)Q.push(m.roughness,m.metalness);
        if(lugar){v.fromBufferAttribute(o.geometry.attributes.position,i).multiply(esc);Z.push(v.x,v.y,v.z);}return j;};
      o.matrixWorld.decompose(new THREE.Vector3(),new THREE.Quaternion(),esc);esc.set(Math.abs(esc.x),Math.abs(esc.y),Math.abs(esc.z));
      const vuelta=o.matrixWorld.determinant()<0,en=i=>q.index?q.index.getX(i):i;for(let i=ini;i<ini+n;i+=3){const x=pon(en(i)),y=pon(en(i+1)),z=pon(en(i+2));vuelta?J.push(x,z,y):J.push(x,y,z);}q.dispose();sale.add(o);}
    const h=new THREE.BufferGeometry();for(const a of A)h.setAttribute(a,new THREE.Float32BufferAttribute(T[a],L[0].o.geometry.attributes[a].itemSize));if(C.length)h.setAttribute("color",new THREE.Float32BufferAttribute(C,3));if(pule)h.setAttribute("junRM",new THREE.Float32BufferAttribute(Q,2));if(lugar)h.setAttribute("acLugar",new THREE.Float32BufferAttribute(Z,3));h.setIndex(J);
    h.computeBoundingBox();const c=h.boundingBox.getCenter(new THREE.Vector3());h.translate(-c.x,-c.y,-c.z);
    const mat=propio?m0.clone():m0;if(C.length){mat.vertexColors=true;mat.color.setRGB(1,1,1);mat.defines={...mat.defines,JUNTADA:""};}if(propio&&juntarSuma(m0))mat.forceSinglePass=true;if(lugar)mat.defines={...mat.defines,ACAB_LUGAR:""};if(pule)mat.defines={...mat.defines,JUNTA_RM:""};
    const m=new THREE.Mesh(h,mat);m.position.copy(c);m.castShadow=L[0].o.castShadow;m.receiveShadow=L[0].o.receiveShadow;m.updateMatrix();m.matrixAutoUpdate=false;g.add(m);}
  for(const o of sale){o.removeFromParent();o.geometry.dispose();}for(const o of vacios)if(!o.children.length)o.removeFromParent();return sale.size;
}
// los lotes vecinos en el mapa quedan seguidos en el búfer (curva Z, cuadros de 16 m): los que caben en la imagen se piden en menos trozos (cvJunta). Los que se apagan de lejos, aparte
function juntarVecinos(l){
  const abre=v=>{let r=0;for(let b=0;b<12;b++)r+=(v>>b&1)*4**b;return r;},en=v=>Math.min(4095,Math.max(0,Math.floor(v/16)+2048)),K=new Map();
  for(const m of l){const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center;K.set(m,(m.userData.cerca?4**12:0)+abre(en(c.x))+2*abre(en(c.z)));}
  l.sort((a,b)=>K.get(a)-K.get(b));
}
function juntarBufer(L){
  const G=new Map(),I0=new THREE.Matrix4();
  for(const m of L){const g=m.geometry,a=g.attributes;
    // lo transparente se ordena de atrás hacia adelante entre materiales: queda como está, menos lo pegado al suelo y los muros (manchas y charcos, ciudad.js)
    if(!m.isMesh||m.isInstancedMesh||m.isBatchedMesh||m.isSkinnedMesh||Array.isArray(m.material)||m.material.transparent&&m.renderOrder>=0||!g.index||g.groups.length||g.drawRange.start||g.drawRange.count!==Infinity||m.matrixAutoUpdate||!m.matrix.equals(I0)||m.parent!==scene)continue;
    const k=[m.material.uuid,m.receiveShadow,m.renderOrder,...Object.keys(a).sort().map(n=>n+a[n].itemSize+a[n].array.constructor.name+a[n].normalized)].join("|");let l=G.get(k);if(!l)G.set(k,l=[]);l.push(m);}
  let n=0;
  for(const l of G.values()){if(l.length<2)continue;juntarVecinos(l);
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
