/* Metrorunners · js/juego/orejas.js — las orejas de MakeHuman tienen lados de medio centímetro: de cerca el borde se veía quebrado. Aquí cada canto se parte en dos y todo se acomoda a una superficie
   curva (la regla de Loop). Solo geometría, en la malla de la cabeza ya armada. Medidas: CONFIG.caras.orejas. Script clásico; va después de cabeza.js. */
"use strict";
function orejasFinas(g){
  const u=g.userData.cabeza,B=CONFIG.caras.orejas;if(!u||!B)return;
  const D=CABEZA.d,A=g.attributes,n0=A.position.count,P=A.position.array,C=A.cvCara.array,J=g.index.array,X=[],T=[],en=new Set(),nv=u.desde+D.nv,
    es=i=>{if(i<u.desde||i>=nv||D.tipo[i-u.desde])return false;const x=Math.abs(C[i*4]),y=C[i*4+1],z=C[i*4+2];return x>B.x&&y>B.y[0]&&y<B.y[1]&&z>B.z[0]&&z<B.z[1];};
  for(let t=0;t<J.length;t+=3)if(es(J[t])&&es(J[t+1])&&es(J[t+2])){en.add(t);T.push([J[t],J[t+1],J[t+2]]);}
  if(!T.length)return;
  // los puntos repetidos por las costuras de la foto cuentan como uno; la normal, por área
  const vp=i=>D.vp[i-u.desde],N=new Map(),v=i=>new THREE.Vector3().fromArray(P,i*3);
  for(let t=0;t<J.length;t+=3){const L=[J[t],J[t+1],J[t+2]];if(L.some(i=>i<u.desde||i>=nv||D.tipo[i-u.desde]))continue;if(!L.some(es))continue;const a=v(L[0]),n=v(L[1]).sub(a).cross(v(L[2]).sub(a));for(const i of L){const k=vp(i),m=N.get(k);m?m.add(n):N.set(k,n.clone());}}
  for(const n of N.values())n.normalize();
  const par=(a,b)=>{const p=vp(a),q=vp(b);return p<q?p*65536+q:q*65536+p;},usa=new Map(),op=new Map();for(const t of T)for(let k=0;k<3;k++){const c=par(t[k],t[(k+1)%3]);usa.set(c,(usa.get(c)||0)+1);const o=op.get(c);o?o.push(t[(k+2)%3]):op.set(c,[t[(k+2)%3]]);}
  const nue=new Map(),medio=(a,b)=>{const c=par(a,b);if(usa.get(c)!==2||v(a).distanceTo(v(b))<B.min)return -1;const k=a<b?a+"_"+b:b+"_"+a;let i=nue.get(k);if(i!==undefined)return i; // el canto que comparte con la mejilla no se parte: abriría una rendija
    const p=v(a),q=v(b),na=N.get(vp(a)),nb=N.get(vp(b)),o=op.get(c),m=p.add(q).multiplyScalar(0.375).addScaledVector(v(o[0]),0.125).addScaledVector(v(o[1]),0.125);
    nue.set(k,i=n0+X.length);X.push({a,b,p:m,n:na.clone().add(nb).normalize()});return i;},S=[];
  for(const [a,b,c] of T){const x=medio(a,b),y=medio(b,c),w=medio(c,a);if(x>=0&&y>=0&&w>=0){S.push([a,x,w],[x,b,y],[w,y,c],[x,y,w]);continue;}
    let L=[a];if(x>=0)L.push(x);L.push(b);if(y>=0)L.push(y);L.push(c);if(w>=0)L.push(w);const h=Math.max(0,L.findIndex(i=>i>=n0));L=[...L.slice(h),...L.slice(0,h)];for(let k=1;k<L.length-1;k++)S.push([L[0],L[k],L[k+1]]);}
  // los puntos de antes también se acomodan : sin eso el pico de arriba seguía. Los que tocan la mejilla quedan quietos
  const ve=new Map(),fijo=new Set();for(const t of T)for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],c=usa.get(par(a,b));for(const [i,j] of [[a,b],[b,a]]){if(c!==2)fijo.add(vp(i));let m=ve.get(vp(i));if(!m)ve.set(vp(i),m=new Map());m.set(vp(j),j);}}
  const mov=new Map();for(const [k,m] of ve){if(fijo.has(k)||m.size<3)continue;const e=v(m.values().next().value).set(0,0,0);for(const j of m.values())e.add(v(j));mov.set(k,e.multiplyScalar(1/m.size));}
  const n1=n0+X.length;for(const k in A){const a=A[k],z=a.itemSize,o=new a.array.constructor(n1*z),sk=/^skin/.test(k);o.set(a.array);X.forEach((q,j)=>{for(let e=0;e<z;e++)o[(n0+j)*z+e]=sk?o[q.a*z+e]:(o[q.a*z+e]+o[q.b*z+e])/2;});g.setAttribute(k,new THREE.BufferAttribute(o,z,a.normalized));}
  const Q=g.attributes;X.forEach((q,j)=>{Q.position.setXYZ(n0+j,q.p.x,q.p.y,q.p.z);Q.normal.setXYZ(n0+j,q.n.x,q.n.y,q.n.z);Q.cvCara.setW(n0+j,C[q.a*4+3]);});
  const he=new Set();for(const t of T)for(const i of t){const e=mov.get(vp(i));if(!e||he.has(i))continue;he.add(i);const p=v(i).lerp(e,B.afloja);Q.position.setXYZ(i,p.x,p.y,p.z);}
  // la oreja va al final de la lista: no es vidrio
  const I=[],ex=g.userData.extras;for(let t=0;t<J.length;t+=3)if(!en.has(t))I.push(J[t],J[t+1],J[t+2]);for(const s of S)I.push(...s);
  g.setIndex(new THREE.BufferAttribute(n1>65535?new Uint32Array(I):new Uint16Array(I),1));
}
