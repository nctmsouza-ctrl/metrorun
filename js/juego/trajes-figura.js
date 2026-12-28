/* Metrorunners · js/juego/trajes-figura.js — cada traje, para mujer y para hombre (CONFIG.figura). El traje se modeló sobre un solo cuerpo; el otro se arma aquí al cargarlo:
   la misma silueta se aplica al cuerpo, a las piezas y a los huesos de lo que cuelga, y las texturas se comparten. En el código del traje (trajes-color.js) el otro cuerpo suma TRAJE_OTRO.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// las piezas que cuelgan se corren con el hueso del que nacen: a cada hueso nuevo le toca el tipo de su padre
function _figuraTipos(x){const T={};for(const q of x.cuelgan||[])for(const h of q.h)T[h]=T[q.p]??contexturaTipo(q.p);return T;}
// copia de la malla g con la silueta C. Comparte imágenes y materiales con la original
function _figuraMalla(g,M,C,tipos){
  const o=new THREE.BufferGeometry(),u=g.userData;for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);
  for(const q of g.groups)o.addGroup(q.start,q.count,q.materialIndex);
  o.userData={...u,lodG:undefined};o.userData.cuerpo=contexturaPone(o,g.attributes.position.array,M,C,tipos);o.computeBoundingSphere();return o;
}
// un punto suelto (dónde nace una cadena, el arma de la espalda) llevado a la silueta
function _figuraPunto(p,tipo,M,C){
  const g=new THREE.BufferGeometry(),A=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n);
  g.setAttribute("position",A(p,3));g.setAttribute("normal",A([0,0,-1],3));g.setAttribute("skinIndex",new THREE.BufferAttribute(new Float32Array(4),4));g.setAttribute("skinWeight",A([1,0,0,0],4));
  g.userData={huesos:["p"]};contexturaPone(g,new Float32Array(p),M,C,{p:tipo});return [...g.attributes.position.array];
}
const _figuraFiltra=(g,va)=>{ // saca los triángulos que cumplan va(a,b,c), también en las versiones livianas
  const saca=(ix,c)=>{const I=ix.array,o=[];let q=c;for(let i=0;i<I.length;i+=3){if(va(I[i],I[i+1],I[i+2])){if(c!=null&&i<c)q-=3;continue;}o.push(I[i],I[i+1],I[i+2]);}return {ix:new THREE.BufferAttribute(new I.constructor(o),1),cristal:q};};
  const u=g.userData,q=saca(g.index,u.extras.cristal);g.setIndex(q.ix);u.extras={...u.extras,cristal:q.cristal};if(u.lods)u.lods=u.lods.map(l=>saca(l.ix,l.cristal));return g;
};
// deja armados TRAJE.geo y TRAJE.piezas del otro cuerpo a partir de los ya cargados
function figuraArma(voc,n){
  const a=trajeClave(voc,n),c=trajeClave(voc,n+TRAJE_OTRO),C=CONFIG.figura[voc],g=TRAJE.geo[a],p=TRAJE.piezas[a],x=p.userData.extras,M=x.cuerpo,T=_figuraTipos(x);
  const G=_figuraMalla(g,M,C,{}),Q=_figuraMalla(p,M,C,T),tipo=h=>T[h]??contexturaTipo(h);
  if(C.pelo==="saca"){const con=_trajeConHueso(G,["hair"]);_figuraFiltra(G,(i,j,k)=>con(i)&&con(j)&&con(k));}
  Q.userData.extras={...x,cuerpo:G.userData.cuerpo,cuelgan:(x.cuelgan||[]).map(q=>({...q,x:q.x.map(k=>_figuraPunto(k,tipo(q.p),M,C))})),...(x.espalda?{espalda:{...x.espalda,p:_figuraPunto(x.espalda.p,tipo(x.espalda.h),M,C)}}:{})};
  return jugablePelos(G,voc,C.pelo!=="saca").then(()=>{TRAJE.geo[c]=G;TRAJE.piezas[c]=Q;});
}
/* ---- la cola de pelo ---- la de la atleta, tomada de su modelo: cuelga del hueso del pelo, bajo el casco */
let _figCola=null;
function figuraCola(){
  if(_figCola)return _figCola;
  const b=geoPiel("atleta");matPiel(b);const con=_trajeConHueso(b,["hair"]),I=b.index.array,o=[],fin=b.userData.extras.cristal??I.length;
  for(let i=0;i<fin;i+=3)if(con(I[i])&&con(I[i+1])&&con(I[i+2]))o.push(I[i],I[i+1],I[i+2]);
  const g=new THREE.BufferGeometry();for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setIndex(o);
  g.userData={huesos:b.userData.huesos,extras:{}};return _figCola={g,m:matPiel(b)};
}
