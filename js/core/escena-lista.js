/* Metrorunners · js/core/escena-lista.js — qué recorre Three en cada cuadro. La calle tiene unas 6.000 piezas sueltas en scene y Three las visitaba todas varias veces por cuadro
   (lugar, cámara, sombra), aunque casi ninguna se mueve ni entra en la imagen. Aquí se miran una sola vez y Three recibe la lista corta: lo que se mueve y lo quieto que cabe en la imagen.
   La imagen es la misma. Fuera del dibujo, scene.children es siempre la lista entera. Script clásico: va después de render.js y antes de sombras.js. */
"use strict";
const ESL={activa:true,vale:false,n:0,nuevas:[],quietas:[],resto:[],todas:null,corta:[],sombra:[]};
// quieta: malla sola, con el lugar fijo y armada donde se ve, así que su esfera ya es la del mundo
function eslQuieta(o){
  if(!o.isMesh||o.matrixAutoUpdate||o.children.length||o.boundingSphere!==undefined||!o.frustumCulled||o.isInstancedMesh||o.isBatchedMesh)return false;
  const E=o.matrixWorld.elements;for(let i=0;i<16;i++)if(E[i]!==(i%5===0?1:0))return false;
  return !o.matrixWorldNeedsUpdate;
}
// ordena la calle entera: al partir, si algo quieto se movió y cada tanto, porque hay piezas que se quedan quietas después. Lo que entra o sale en el juego se anota de a uno
function eslOrdena(){
  ESL.vale=true;ESL.n=0;ESL.nuevas.length=0;const Q=ESL.quietas,R=ESL.resto;Q.length=R.length=0;for(const o of scene.children)(eslQuieta(o)?Q:R).push(o);
}
// el cuerpo de alguien de las comunidades (unas 70 piezas; cvCuerpo: quién es) que no cabe en la imagen ni alcanza a dar sombra en ella: no se recorre ni se calcula dónde va cada hueso. Los primeros 30 cuadros sí, para que puerta.js alcance a preparar lo suyo
const _eslB=typeof THREE!=="undefined"?new THREE.Sphere():null;
function eslAusente(o,F){_eslB.center.copy(o.position);_eslB.center.y+=1;_eslB.radius=3;return !F.intersectsSphere(_eslB)&&(o.cvN=(o.cvN||0)+1)>30&&sombraNoLlega(o.cvCuerpo);}
if(!SIN_DIBUJO){
  const saca=(L,o)=>{const i=L.indexOf(o);if(i>=0)L.splice(i,1);return i>=0;};
  for(const k of ["add","remove","clear","attach"]){const f=scene[k];scene[k]=function(...a){
    if(k==="clear"||k==="attach")ESL.vale=false;
    else if(a.length===1){const o=a[0];if(k==="add")ESL.nuevas.push(o);else saca(ESL.resto,o)||saca(ESL.quietas,o)||saca(ESL.nuevas,o);} // con varios, Three vuelve a llamar aquí por cada uno
    if(!ESL.todas)return f.apply(this,a);const c=this.children;this.children=ESL.todas;try{return f.apply(this,a);}finally{this.children=c;}};} // removeFromParent pasa por remove
  const dibuja=renderer.render,F=new THREE.Frustum(),M=new THREE.Matrix4();
  renderer.render=function(S,cam){
    if(S!==scene||!ESL.activa||ESL.todas)return dibuja.call(this,S,cam);
    if(!ESL.vale||++ESL.n>1200)eslOrdena();else if(ESL.nuevas.length){for(const o of ESL.nuevas)if(o.parent===scene)(eslQuieta(o)?ESL.quietas:ESL.resto).push(o);ESL.nuevas.length=0;}
    cam.updateWorldMatrix(true,false);F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),cam.coordinateSystem,cam.reversedDepth);
    const L=ESL.corta,B=ESL.sombra;L.length=B.length=0;
    for(const o of ESL.resto){
      if(o.cvCuerpo&&(o.cvAusente=eslAusente(o,F)))continue;
      if(o.children.length||o.matrixWorldNeedsUpdate||!o.isMesh&&!o.isSprite||o.visible&&o.matrixAutoUpdate)o.updateMatrixWorld(); // lo escondido no recalcula su lugar: al mostrarse se calcula ese mismo cuadro
    }
    for(const o of ESL.resto)if(o.visible&&!o.cvAusente){L.push(o);B.push(o);} // después: al recalcular su lugar, unas piezas prenden y apagan a otras (tvVer)
    for(const o of ESL.quietas){
      if(o.matrixWorldNeedsUpdate||o.matrixAutoUpdate||o.children.length){ESL.vale=false;o.updateMatrixWorld();if(o.visible){L.push(o);B.push(o);}continue;} // la movieron o le colgaron algo: deja de ser quieta
      if(!o.visible)continue;if(o.castShadow&&!o.cvFija)B.push(o);
      const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!o.frustumCulled||F.intersectsSphere(g.boundingSphere))L.push(o);}
    ESL.todas=S.children;S.children=L;S.matrixWorldAutoUpdate=false;
    try{dibuja.call(this,S,cam);}finally{S.children=ESL.todas;ESL.todas=null;S.matrixWorldAutoUpdate=true;}
  };
}
// corre f con la lista que necesita la sombra: entera al rehacer la guardada; solo lo que puede moverse, en cada cuadro
function eslCon(cual,f){if(!ESL.todas)return f();const L=scene.children;scene.children=cual==="entera"?ESL.todas:ESL.sombra;try{return f();}finally{scene.children=L;}}
