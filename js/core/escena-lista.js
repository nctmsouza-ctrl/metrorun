/* Metrorunners · js/core/escena-lista.js — qué recorre Three en cada cuadro. La calle tiene unas 6.000 piezas sueltas en scene y Three las visitaba todas varias veces por cuadro
   (lugar, cámara, sombra), aunque casi ninguna se mueve ni entra en la imagen. Aquí se miran una sola vez y Three recibe la lista corta: lo que se mueve y lo quieto que cabe en la imagen.
   La imagen es la misma. Fuera del dibujo, scene.children es siempre la lista entera. Script clásico: va después de render.js y antes de sombras.js. */
"use strict";
// bola: centro y radio de cada quieta, seguidos en memoria. Mirar miles de objetos costaba medio ms por cuadro; así solo se tocan las que caben en la imagen
const ESL={activa:true,vale:false,quietas:[],resto:[],todas:null,corta:[],sombra:[],bola:new Float32Array(0),dan:[],fijas:null,vez:0},ESL_VECES=8,_eslP=new Float32Array(24);
// quieta: malla sola, con el lugar fijo y armada donde se ve, así que su esfera ya es la del mundo
function eslQuieta(o){
  if(!o.isMesh||o.matrixAutoUpdate||o.children.length||o.boundingSphere!==undefined||!o.frustumCulled||o.isInstancedMesh||o.isBatchedMesh)return false;
  const E=o.matrixWorld.elements;for(let i=0;i<16;i++)if(E[i]!==(i%5===0?1:0))return false;
  return !o.matrixWorldNeedsUpdate;
}
function eslOrdena(){ // cuando algo entra o sale de la escena
  ESL.vale=true;const Q=ESL.quietas,R=ESL.resto;Q.length=R.length=0;for(const o of scene.children)(eslQuieta(o)?Q:R).push(o);
  if(ESL.bola.length<Q.length*4)ESL.bola=new Float32Array(Q.length*5);const B=ESL.bola;ESL.fijas=null;
  for(let i=0,j=0;i<Q.length;i++){const g=Q[i].geometry;if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere;B[j++]=s.center.x;B[j++]=s.center.y;B[j++]=s.center.z;B[j++]=s.radius+0.01;} // el centímetro cubre el redondeo
}
// las quietas que dan sombra y no están en la guardada (sombras.js)
function eslDan(){ESL.fijas=SOMBRAS.fijas;ESL.dan=ESL.quietas.filter(o=>o.castShadow&&!o.cvFija);}
// el cuerpo de alguien de las comunidades (unas 70 piezas; cvCuerpo: quién es) que no cabe en la imagen ni alcanza a dar sombra en ella: no se recorre ni se calcula dónde va cada hueso. Los primeros 30 cuadros sí, para que puerta.js alcance a preparar lo suyo
const _eslB=typeof THREE!=="undefined"?new THREE.Sphere():null;
function eslAusente(o,F){_eslB.center.copy(o.position);_eslB.center.y+=1;_eslB.radius=3;return !F.intersectsSphere(_eslB)&&(o.cvN=(o.cvN||0)+1)>30&&sombraNoLlega(o.cvCuerpo);}
if(!SIN_DIBUJO){
  for(const k of ["add","remove","clear","attach"]){const f=scene[k];scene[k]=function(...a){ESL.vale=false;if(!ESL.todas)return f.apply(this,a);const c=this.children;this.children=ESL.todas;try{return f.apply(this,a);}finally{this.children=c;}};} // removeFromParent pasa por remove
  const dibuja=renderer.render,F=new THREE.Frustum(),M=new THREE.Matrix4();
  renderer.render=function(S,cam){
    if(S!==scene||!ESL.activa||ESL.todas)return dibuja.call(this,S,cam);
    if(!ESL.vale)eslOrdena();
    cam.updateWorldMatrix(true,false);F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),cam.coordinateSystem,cam.reversedDepth);
    const L=ESL.corta,B=ESL.sombra;L.length=B.length=0;
    for(const o of ESL.resto){
      if(o.cvCuerpo&&(o.cvAusente=eslAusente(o,F)))continue;
      if(o.children.length||o.matrixWorldNeedsUpdate||!o.isMesh&&!o.isSprite||o.visible&&o.matrixAutoUpdate)o.updateMatrixWorld(); // lo escondido no recalcula su lugar: al mostrarse se calcula ese mismo cuadro
    }
    for(const o of ESL.resto)if(o.visible&&!o.cvAusente){L.push(o);B.push(o);} // después: al recalcular su lugar, unas piezas prenden y apagan a otras (tvVer)
    const Q=ESL.quietas,n=Q.length,W=ESL.bola,P=_eslP,k=ESL.vez=(ESL.vez+1)%ESL_VECES;for(let i=0;i<6;i++){const p=F.planes[i];P[i*4]=p.normal.x;P[i*4+1]=p.normal.y;P[i*4+2]=p.normal.z;P[i*4+3]=p.constant;}
    if(ESL.fijas!==SOMBRAS.fijas||k===0)eslDan();
    for(let i=0,j=0;i<n;i++,j+=4){
      const x=W[j],y=W[j+1],z=W[j+2],r=-W[j+3];let cabe=true;for(let q=0;q<24;q+=4)if(P[q]*x+P[q+1]*y+P[q+2]*z+P[q+3]<r){cabe=false;break;}
      if(!cabe&&i%ESL_VECES!==k)continue; // las que no caben se revisan de a una de cada ocho por cuadro, por si algo las movió
      const o=Q[i];if(o.matrixWorldNeedsUpdate||o.matrixAutoUpdate||o.children.length||!o.frustumCulled){ESL.vale=false;o.updateMatrixWorld();if(o.visible)L.push(o);continue;} // la movieron o le colgaron algo: deja de ser quieta
      if(cabe&&o.visible)L.push(o);}
    for(const o of ESL.dan)if(o.visible)B.push(o);
    ESL.todas=S.children;S.children=L;S.matrixWorldAutoUpdate=false;
    try{dibuja.call(this,S,cam);}finally{S.children=ESL.todas;ESL.todas=null;S.matrixWorldAutoUpdate=true;}
  };
}
// corre f con la lista que necesita la sombra: entera al rehacer la guardada; solo lo que puede moverse, en cada cuadro
function eslCon(cual,f){if(!ESL.todas)return f();const L=scene.children;scene.children=cual==="entera"?ESL.todas:ESL.sombra;try{return f();}finally{scene.children=L;}}
