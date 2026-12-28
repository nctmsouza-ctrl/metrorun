/* Metrorunners · js/mundo/arboles.js — todos los árboles del mapa en una malla repetida por forma (repetidas.js). Los lugares los anotan con arbolPone mientras se arman (cada uno pone
   aparte su choque, igual que antes); arbolesPlanta los planta al final, ya con el terreno bajado, y arbolesPaso elige el detalle de cada uno según la distancia.
   Formas en arbol-formas.js, material en follaje.js, números en CONFIG.mundo.arboles. Solo dibujo: el servidor no los arma. Script clásico. */
"use strict";
const ARB={L:[],m:null,G:{},det:[],t:0};
const arbolPone=(esp,x,y,z,h,sem)=>{if(!SIN_DIBUJO)ARB.L.push({esp,x,y,z,h,sem:Math.abs(sem|0)});};
function arbolesPlanta(){
  if(SIN_DIBUJO||!ARB.L.length)return;
  // qué forma le toca a cada uno: solo se modelan las que se usan
  const formas=new Map();
  for(const a of ARB.L){const c=ARB_CAT[a.esp];let H=c.H[0];for(const q of c.H)if(Math.abs(Math.log(q/a.h))<Math.abs(Math.log(H/a.h)))H=q;
    const v=(a.sem*7+(a.sem>>3))%c.v,k=a.esp+H+"."+v;a.k=k;a.e=clamp(a.h/H,0.6,1.35);
    if(!formas.has(k))formas.set(k,{G:c.f(H,900+H*31+v*577|0),id:[]});}
  // una malla por forma y detalle, en orden: primero los de cerca (repetidas.js)
  const G=[],cabe=[],F=[...formas.values()];for(const a of ARB.L){const f=formas.get(a.k);f.n=(f.n||0)+1;}
  for(let d=0;d<3;d++)for(const f of F){const g=f.G[d],q=new THREE.BufferGeometry();for(const [n,a,s] of [["position",g.p,3],["normal",g.n,3],["uv",g.u,2],["color",g.c,3],["aFol",g.f,3]])q.setAttribute(n,new THREE.Float32BufferAttribute(a,s));q.setIndex(g.i);f.id[d]=G.length;G.push(q);cabe.push(f.n);}
  const T=ARB.m=repetidas("arboles",follajeMaterial(),G,cabe,ARB.L.length,follajeSombra());
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Vector3(),p=new THREE.Vector3(),EJ=new THREE.Vector3(0,1,0),col=new THREE.Color();
  ARB.L.forEach((a,i)=>{const R=aRand(a.sem*13+5);a.i=i;a.id=formas.get(a.k).id;a.d=2;T.g[i]=a.id[2];a.y+=relEn(a.x,a.z);
    M.compose(p.set(a.x,a.y,a.z),q.setFromAxisAngle(EJ,R()*6.2832),e.set(a.e,a.e,a.e));const v=0.88+R()*0.22,t=(R()-0.5)*0.12;rptPone(T,i,M,col.setRGB(v*(1+t),v,v*(1-t)));});
  rptEntra(T);arbolesPaso(1);
}
// el detalle cambia con holgura: uno que está justo en el límite no salta de ida y vuelta
function arbolesPaso(dt){
  if(!ARB.m||(ARB.t-=dt)>0)return;ARB.t=0.2;const [a0,a1]=CONFIG.mundo.arboles.detalle,c=camera.position;
  for(const a of ARB.L){const d=Math.hypot(a.x-c.x,a.z-c.z),k=a.d<1?1.1:1,k1=a.d<2?1.1:1,n=d<a0*k?0:d<a1*k1?1:2;if(n!==a.d){a.d=n;ARB.m.g[a.i]=a.id[n];ARB.m.sucio=true;}}
}
