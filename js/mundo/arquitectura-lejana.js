/* Metrorunners · js/mundo/arquitectura-lejana.js — versión lejana de los edificios: pasado CONFIG.mundo.radioTextura, todas las paredes, techos y detalles de un cuadro
   se dibujan en una sola llamada, con el color medio de cada textura (de lejos la textura ya no se distingue) y sin las piezas de menos de 20 × 20 cm.
   El vidrio transparente no se dibuja de lejos. Lo que se apaga por piso (@tv) sigue aparte. Solo dibujo: el servidor no la usa. Script clásico. */
"use strict";
const LEJANAS=[]; // {m: malla lejana, src: mallas de cerca que reemplaza}
// color medio lineal de la textura de un material, medido al crearla (mkTS)
const lejMedio=k=>{const T=ATX[k];return T&&T.medio||[1,1,1];};
function lejanasArmar(){if(SIN_DIBUJO||!CONFIG.mundo.radioTextura)return;const L=CONFIG.mundo.cuadroLejano,G=new Map(),K=new Map();
  for(const k in AQM)if(k.endsWith("#"))K.set(AQM[k],k.slice(0,-1));
  for(const m of ALODM){const k=K.get(m.material);if(!k||m.userData.cerca||/^@tv/.test(m.userData.ch||"")||["reja","hoja","lamp","mugre"].includes(k)||k.startsWith("prop"))continue;
    const c=m.geometry.boundingSphere.center,q=Math.floor(c.x/L)+"."+Math.floor(c.z/L);let l=G.get(q);if(!l)G.set(q,l=[]);l.push([m,lejMedio(k),k]);}
  for(const l of G.values()){if(l.length<2)continue;const V=[],I=[];let n=0;const P=new GA(Float32Array),N=new GA(Float32Array),U=new GA(Float32Array),C=new GA(Float32Array);
    for(const [m,w,k] of l){if(k==="glass")continue;const g=m.geometry,p=g.attributes.position.array,o=g.attributes.normal.array,c=g.attributes.color.array,u=g.attributes.uv.array,X=g.index.array,M=new Map(),li=k==="liso"||k==="lisof";
      const pon=i=>{let j=M.get(i);if(j!=null)return j;j=n++;M.set(i,j);P.p3(p[i*3],p[i*3+1],p[i*3+2]);N.p3(o[i*3],o[i*3+1],o[i*3+2]);C.p3(c[i*3]*w[0],c[i*3+1]*w[1],c[i*3+2]*w[2]);if(li)U.p2(u[i*2],u[i*2+1]);else U.p2(0.85,16);return j;};
      for(let i=0;i<X.length;i+=3){const a=X[i]*3,b=X[i+1]*3,d=X[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2];
        if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)<CONFIG.mundo.piezaLejana)continue;I.push(pon(X[i]),pon(X[i+1]),pon(X[i+2]));}}
    if(!I.length)continue;const g=new THREE.BufferGeometry();for(const [a,B,s] of [["position",P,3],["normal",N,3],["uv",U,2],["color",C,3]])g.setAttribute(a,new THREE.BufferAttribute(B.f32(),s));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,amat("liso",false));m.matrixAutoUpdate=false;m.updateMatrix();m.visible=false;m.name="lejana";scene.add(m);LEJANAS.push({m,src:l.map(q=>q[0])});}}
// después de decidir qué se ve: en los cuadros lejanos, la malla única reemplaza a las de cerca
function lejanasVer(cx,cz,LR,DK){const T=CONFIG.mundo.radioTextura*(DK||1);for(const q of LEJANAS){const s=q.m.geometry.boundingSphere,d=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius,on=d>T;q.m.visible=on&&d<LR;if(on)for(const m of q.src)m.visible=false;}}
