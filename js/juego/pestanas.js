/* Metrorunners · js/juego/pestanas.js — pestañas de arriba en las cabezas nuevas: hebras macizas y curvas que nacen del borde del párpado, más una línea oscura en la raíz, que es la que se ve con el ojo cerrado.
   Van en la malla de la cabeza, sobre la lámina de pestañas de MakeHuman (tipo 2), y bajan con el párpado (cvPar). Usan el material que ya hay. Medidas: CONFIG.caras.pestanas.
   Script clásico; va después de cabeza.js. */
"use strict";
function* pestanasNacen(g,id){ // por tramos, como gorroFino (cortes.js)
  const u=g.userData.cabeza,B=CONFIG.caras.pestanas;if(!u||!B)return;
  const D=CABEZA.d,A=g.attributes,n0=A.position.count,C=CONFIG.caras.de[id],ella=C.sexo==="f",largo=B.largo*(ella?1:0.7),ancho=B.ancho*(ella?1:0.85),lados=[[],[]];
  let s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,11)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  for(let t=0;t<D.I.length;t+=3){const L=[D.I[t],D.I[t+1],D.I[t+2]];if(L.some(i=>D.tipo[i]!==2))continue;
    const uv=L.map(i=>[D.uv[i*2]/65535,D.uv[i*2+1]/65535]),d=(uv[1][0]-uv[0][0])*(uv[2][1]-uv[0][1])-(uv[2][0]-uv[0][0])*(uv[1][1]-uv[0][1]);if(Math.abs(d)<1e-9)continue;const r=k=>{const a=Math.min(uv[0][k],uv[1][k],uv[2][k]),b=Math.max(uv[0][k],uv[1][k],uv[2][k]),m=(b-a)*0.05+1e-9;return [a-m,b+m];};
    lados[A.position.getX(u.desde+L[0])>0?0:1].push({i:L.map(i=>i+u.desde),uv,d,x:r(0),y:r(1)});}
  const pos=A.position.array,par=A.cvPar.array,boca=A.cvBoca.array,V=[],I=[],lee=(a,q,k)=>{const o=[0,0,0];q.i.forEach((i,j)=>{for(let e=0;e<3;e++)o[e]+=a[i*3+e]*q.w[j];});return new THREE.Vector3(...o);};
  // el punto de la lámina que tiene esas coordenadas: x a lo largo del ojo, y de la raíz a la punta
  const busca=(L,x,y)=>{let m=null,b=-0.02;for(const T of L){if(x<T.x[0]||x>T.x[1]||y<T.y[0]||y>T.y[1])continue;const [p,q,r]=T.uv,e=((x-p[0])*(r[1]-p[1])-(r[0]-p[0])*(y-p[1]))/T.d,f=((q[0]-p[0])*(y-p[1])-(x-p[0])*(q[1]-p[1]))/T.d,k=Math.min(e,f,1-e-f);if(k>b){b=k;m={i:T.i,w:[1-e-f,e,f]};}}return m&&{i:m.i[0],p:lee(pos,m),c:lee(par,m),b:lee(boca,m)};};
  const pon=(q,p)=>V.push({...q,p})-1;
  for(const L of lados){
    if(!L.length)continue;yield;
    const X=L.flatMap(T=>T.uv.map(e=>e[0])),x0=Math.min(...X),x1=Math.max(...X),at=e=>x0+(x1-x0)*e,x=(e,y)=>busca(L,at(e),y),
      raiz=e=>{for(let y=0.004;y<0.6;y+=0.02)if(x(e,y))return y;return null;}; // en las esquinas la lámina no parte de cero
    const a=x(0.3,0.4),b=x(0.7,0.4);if(!a||!b)continue;const fuera=Math.abs(b.p.x)>Math.abs(a.p.x)?1:-1; // hacia dónde queda la sien
    for(let k=0;k<B.hebras;k++){
      const sien=clamp((k+0.5+(az()-0.5)*0.7)/B.hebras,0.02,0.98)*0.93,e=fuera>0?sien:1-sien,l=largo*(0.55+0.45*Math.sin(Math.PI*Math.min(1,0.25+sien*0.6)))*(0.7+0.45*az())*(0.35+0.65*_ctxS(0.04,0.3,sien)),y0=raiz(e),gi=(az()-0.5)*0.04;if(y0===null)continue;
      const F=[0,0.5,1].map(h=>{for(let f=1;f>0.3;f-=0.15){const q=x(clamp(e+fuera*h*h*(0.02+0.07*sien)*f+gi*h,0.01,0.99),Math.min(0.99,y0+l*h*f));if(q)return q;}return null;});if(F.some(q=>!q))continue;
      F.forEach((q,h)=>{q.p.y-=B.borde[1]*(1-h/2);q.p.z-=B.borde[0]*(1+h*0.25);}); // la lámina nace detrás del filo del párpado: sin adelantarla, solo asomaban las puntas, sueltas
      const d=F[2].p.clone().sub(F[0].p),lado=new THREE.Vector3(-d.y,d.x,0);if(lado.length()<1e-5)lado.set(1,0,0);lado.x=Math.abs(lado.x)+Math.abs(d.z);lado.normalize().multiplyScalar(ancho/2);
      const v=[];F.forEach((q,h)=>{if(h===2)v.push(pon(q,q.p));else for(const z of [-1,1])v.push(pon(q,q.p.clone().addScaledVector(lado,z*(h?0.7:1))));});
      for(const T of [[0,1,2],[1,3,2],[2,3,4]])I.push(v[T[0]],v[T[1]],v[T[2]],v[T[0]],v[T[2]],v[T[1]]);} // por los dos lados: abierto mira hacia arriba y cerrado hacia abajo
    // la raíz: cinta angosta por el borde, sin llegar a la esquina de afuera, donde al cerrar se juntaba en una cuña negra
    let ant=null;for(let k=0;k<=B.tramos;k++){const f=0.03+0.79*k/B.tramos,e=fuera>0?f:1-f,y=raiz(e),q=y!==null&&x(e,y),r=q&&x(e,y+B.raiz);if(!q||!r){ant=null;continue;}for(const o of [q,r]){o.p.y-=B.borde[1];o.p.z-=B.borde[0];}const v=[pon(q,q.p),pon(r,r.p)];if(ant)I.push(ant[0],ant[1],v[0],ant[1],v[1],v[0]);ant=v;}
  }
  if(!V.length)return;yield;
  const n1=n0+V.length;
  for(const k in A){const a=A[k],z=a.itemSize,o=new a.array.constructor(n1*z);o.set(a.array);V.forEach((q,j)=>{for(let e=0;e<z;e++)o[(n0+j)*z+e]=a.array[q.i*z+e];});g.setAttribute(k,new THREE.BufferAttribute(o,z,a.normalized));}
  const Q=g.attributes;V.forEach((q,j)=>{const i=n0+j;Q.position.setXYZ(i,q.p.x,q.p.y,q.p.z);Q.cvPar.setXYZ(i,q.c.x,q.c.y,q.c.z);Q.cvBoca.setXYZ(i,q.b.x,q.b.y,q.b.z);Q.cvFoto.setXYZ(i,1000.5/2100,0,1);}); // punto donde la lámina es maciza (cabPestana)
  // la lámina de antes no va: de lejos quedaba en motas sueltas
  const J=[],ex=g.userData.extras;let cr=ex.cristal;{const j=g.index.array;for(let t=0;t<j.length;t+=3){const i=j[t]-u.desde;if(i>=0&&i<D.nv&&D.tipo[i]===2){if(cr!=null&&t<ex.cristal)cr-=3;continue;}J.push(j[t],j[t+1],j[t+2]);}}
  if(cr!=null)g.userData.extras={...ex,cristal:cr};
  const W=new (n1>65535?Uint32Array:Uint16Array)(J.length+I.length);W.set(J);I.forEach((i,k)=>{W[J.length+k]=n0+i;});g.setIndex(new THREE.BufferAttribute(W,1));
}
