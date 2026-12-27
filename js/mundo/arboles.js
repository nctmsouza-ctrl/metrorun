/* Metrorunners · js/mundo/arboles.js — todos los árboles del mapa en una sola malla repetida. Los lugares los anotan con arbolPone mientras se arman (cada uno pone
   aparte su choque, igual que antes); arbolesPlanta los planta al final, ya con el terreno bajado, y arbolesPaso elige el detalle de cada uno según la distancia.
   Formas en arbol-formas.js, material en follaje.js, números en CONFIG.mundo.arboles. Solo dibujo: el servidor no los arma. Script clásico. */
"use strict";
const ARB={L:[],m:null,G:{},det:[],t:0};
const arbolPone=(esp,x,y,z,h,sem)=>{if(!SIN_DIBUJO)ARB.L.push({esp,x,y,z,h,sem:Math.abs(sem|0)});};
function arbolesPlanta(){
  if(SIN_DIBUJO||!ARB.L.length)return;
  // qué forma le toca a cada uno: solo se modelan las que se usan
  const formas=new Map();let nv=0,ni=0;
  for(const a of ARB.L){const c=ARB_CAT[a.esp];let H=c.H[0];for(const q of c.H)if(Math.abs(Math.log(q/a.h))<Math.abs(Math.log(H/a.h)))H=q;
    const v=(a.sem*7+(a.sem>>3))%c.v,k=a.esp+H+"."+v;a.k=k;a.e=clamp(a.h/H,0.6,1.35);
    if(!formas.has(k)){const G=c.f(H,900+H*31+v*577|0);formas.set(k,{G,id:[]});for(const g of G){nv+=g.k;ni+=g.i.length;}}}
  const m=ARB.m=new THREE.BatchedMesh(ARB.L.length,nv,ni,follajeMaterial());
  for(const f of formas.values())for(const g of f.G){const q=new THREE.BufferGeometry();for(const [n,a,s] of [["position",g.p,3],["normal",g.n,3],["uv",g.u,2],["color",g.c,3],["aFol",g.f,3]])q.setAttribute(n,new THREE.Float32BufferAttribute(a,s));q.setIndex(g.i);f.id.push(m.addGeometry(q));}
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Vector3(),p=new THREE.Vector3(),EJ=new THREE.Vector3(0,1,0),col=new THREE.Color();
  for(const a of ARB.L){const R=aRand(a.sem*13+5),i=a.i=m.addInstance(formas.get(a.k).id[2]);a.id=formas.get(a.k).id;a.d=2;a.y+=relEn(a.x,a.z);
    m.setMatrixAt(i,M.compose(p.set(a.x,a.y,a.z),q.setFromAxisAngle(EJ,R()*6.2832),e.set(a.e,a.e,a.e)));const v=0.88+R()*0.22,t=(R()-0.5)*0.12;m.setColorAt(i,col.setRGB(v*(1+t),v,v*(1-t)));}
  m.customDepthMaterial=follajeSombra();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.name="arboles";
  m.computeBoundingSphere();m.geometry.boundingSphere=m.boundingSphere.clone();scene.add(m);BATM.push(m);arbolesPaso(1);
}
// el detalle cambia con holgura: uno que está justo en el límite no salta de ida y vuelta
function arbolesPaso(dt){
  if(!ARB.m||(ARB.t-=dt)>0)return;ARB.t=0.2;const [a0,a1]=CONFIG.mundo.arboles.detalle,c=camera.position;
  for(const a of ARB.L){const d=Math.hypot(a.x-c.x,a.z-c.z),k=a.d<1?1.1:1,k1=a.d<2?1.1:1,n=d<a0*k?0:d<a1*k1?1:2;if(n!==a.d){a.d=n;ARB.m.setGeometryIdAt(a.i,a.id[n]);}}
}
