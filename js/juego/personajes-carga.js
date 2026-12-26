/* Metrorunners · js/juego/personajes-carga.js — llevar un bulto con las dos manos: el objeto va delante del vientre, colgado del pecho, y cada
   mano toma su asa (tercera y primera persona). Mientras se carga no hay arma. Solo dibujo: quién lleva qué lo deciden las reglas (avanzadas.js).
   Usa el mismo brazo de dos huesos que las armas (personajes-agarre.js). Script clásico: el orden de carga de index.html importa. */
"use strict";
/* p: dónde va la base del bulto respecto del pecho (x derecha, y arriba, z atrás) · fp: lo mismo respecto de la cámara · hombro: en primera persona, del asa al hombro */
const CARGA={p:[0,-0.28,-0.4],fp:[0,-0.6,-0.6],hombro:[-0.06,0.02,0.4],ded:{dedI:[0.3,0.55],dedD:[0.3,0.5],dedG:1.3}};
const _cg={X:new THREE.Vector3(1,0,0),Y:new THREE.Vector3(0,1,0),W:new THREE.Vector3(),q:new THREE.Quaternion(),g:new THREE.Vector3(),asa:new THREE.Vector3(),S:new THREE.Vector3(),toma:AGARRE.TOMAS.barra.concat(AGARRE.TOMAS.guardamano)};
const _espejo=q=>q.set(q.x,-q.y,-q.z,q.w); // la misma mano del otro lado del cuerpo
/* pone o saca el bulto. m: {malla (base en el origen), asa:[x,y,z] del asa derecha, largas hacia el frente; pose: f(K), si pone las manos por su cuenta (hernan-vista.js)} o null */
function cargarBulto(K,m){
  if(K.bulto===m)return;
  if(K.bulto)K.bulto.malla.parent?.remove(K.bulto.malla);
  K.bulto=m;K.bultoW=0;K.bultoT=undefined;K.fiR=K.fiL=undefined;K.qI=null;
  if(K.gunM)K.gunM.visible=!m;
  if(m){(K.fpCam||K.chest).add(m.malla);m.malla.position.set(...(K.fpCam?CARGA.fp:CARGA.p));m.malla.rotation.set(0,Math.PI,0);}
}
// el bulto cuelga derecho aunque el tronco se incline: deshace el cabeceo del pecho (K.bulto.inc)
function _cargaPlomo(K){
  const B=K.bulto,q=B.inc||(B.inc=new THREE.Quaternion());let t=0;
  for(let o=K.chest;o&&o!==K.player;o=o.parent)t+=o.rotation.x;
  q.setFromAxisAngle(_cg.X,-t);B.malla.quaternion.setFromAxisAngle(_cg.Y,Math.PI).premultiply(q);
  B.malla.position.set(...CARGA.p).applyQuaternion(q);
}
// resuelve una mano: lado 1 derecha, -1 izquierda. base: posición del bulto en el marco del pecho
function _cargaMano(K,lado,base,t,peso,fp){
  const Q=_aq,C=_cg,A=lado>0?K.armR:K.armL,a=K.bulto.asa,h=C.q.copy(C.toma[t]);
  C.g.copy(K.agI||C.g.set(0.01,-0.085,0));
  if(lado>0){_espejo(h);C.g.x*=-1;}
  C.asa.set(lado*a[0],a[1],a[2]);if(!fp){C.asa.applyQuaternion(K.bulto.inc);h.premultiply(K.bulto.inc);}C.asa.add(base);
  const W=C.W.copy(C.g).applyQuaternion(h).multiplyScalar(-1).add(C.asa);
  let S;
  if(fp){S=C.S.set(W.x+lado*CARGA.hombro[0],W.y+CARGA.hombro[1],W.z+CARGA.hombro[2]);A.sh.position.copy(S);}
  else S=_hombro(K,A,lado,W,{},C.S);
  const r=_brazoIK(fp?null:K.torso,S,W,h,lado>0?AGARRE.POLO.R:AGARRE.POLO.L,lado>0?K.fiR:K.fiL);
  if(peso>0){if(lado>0)K.fiR=r[0];else K.fiL=r[0];_brazoPone(A,peso,0);}
  return r;
}
function _cargaPose(K,base,k,fp){
  if(K.bultoT===undefined){ // la toma más cómoda se elige una vez, al levantar: así las manos no cambian de agarre al caminar
    let mc=1e9;_cg.toma.forEach((q,i)=>{const c=_cargaMano(K,-1,base,i,0,fp)[2];if(c<mc){mc=c;K.bultoT=i;}});
  }
  K.bultoW+=(1-K.bultoW)*Math.min(1,k*0.7);if(K.bultoW>0.995)K.bultoW=1;
  const r=_cargaMano(K,1,base,K.bultoT,K.bultoW,fp),l=_cargaMano(K,-1,base,K.bultoT,K.bultoW,fp);
  K.munR=r[1];K.munL=l[1];_dedos(K,CARGA.ded,K.bultoW,K.bultoW,0);
}
// tercera persona: la llama poseArma, ya con el cuerpo puesto. Devuelve true si manda el bulto
function poseBulto(K,k){
  if(!K.bulto)return false;
  if(K.armR.sh0){K.armR.sh.position.copy(K.armR.sh0);K.armL.sh.position.copy(K.armL.sh0);}
  if(K.bulto.pose){K.bulto.pose(K);return true;}
  _cargaPlomo(K);_cargaPose(K,K.bulto.malla.position,k,false);
  return true;
}
// primera persona: los mismos brazos que sostienen el arma (fpBrazos), con el bulto asomando abajo
const cargaFp={t:0};
function poseBultoFP(m,ver,hv,dt){
  const K=fpBrazos.K;if(!K)return;
  K.fpCam=camera;cargarBulto(K,ver?m:null);
  if(!ver)return;
  K.player.visible=true;cargaFp.t+=dt*Math.min(hv,9)*1.1;
  const b=K.bulto.malla.position,p=AGARRE.FP.pecho,f=CARGA.fp,v=Math.min(1,hv/5);
  b.set(f[0]+Math.sin(cargaFp.t)*0.012*v,f[1]+Math.abs(Math.cos(cargaFp.t))*0.016*v,f[2]);
  for(const a of [K.armL,K.armR]){a.sh.quaternion.set(0,0,0,1);a.el.quaternion.set(0,0,0,1);a.wr.quaternion.set(0,0,0,1);}
  if(K.bulto.pose){K.bulto.pose(K);return;}
  _cg.base=(_cg.base||new THREE.Vector3()).set(b.x-p[0],b.y-p[1],b.z-p[2]);
  _cargaPose(K,_cg.base,1,true);
}
// medición (pruebas): a qué distancia (m) queda la palma de cada asa
function cargaMide(K){
  const p=new THREE.Vector3(),q=new THREE.Vector3(),a=K.bulto.asa,o=[];K.player.updateMatrixWorld(true);
  for(const s of [1,-1]){
    const g=K.agI?K.agI.clone():new THREE.Vector3(0.01,-0.085,0);if(s>0)g.x*=-1;
    (s>0?K.armR:K.armL).wr.localToWorld(p.copy(g));K.chest.localToWorld(q.set(s*a[0],a[1],a[2]).applyQuaternion(K.bulto.inc).add(K.bulto.malla.position));o.push(p.distanceTo(q));
  }
  return {der:o[0],izq:o[1],munR:K.munR,munL:K.munL};
}
