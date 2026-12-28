/* Metrorunners · js/juego/personajes-carga.js — llevar un bulto con las dos manos: el objeto va delante del vientre, colgado del pecho, y cada
   mano toma su asa (tercera y primera persona). Mientras se carga no hay arma. Solo dibujo: quién lleva qué lo deciden las reglas (avanzadas.js).
   Usa el mismo brazo de dos huesos que las armas (personajes-agarre.js). Script clásico: el orden de carga de index.html importa. */
"use strict";
/* cede: de lo que se inclina el bulto, cuánto lo sigue la mano (el resto gira en el asa: si no, el codo se levanta) · palma: cuánto se arrima la barra a la palma (m) · sesgo: cuánto siguen los dedos la barra atravesada · p: dónde va la base del bulto respecto del pecho (x derecha, y arriba, z atrás) · fp: lo mismo respecto de la cámara · hombro: en primera persona, de la muñeca al hombro (el brazo sube desde abajo, con el codo pegado al cuerpo; más abierto o más alto entra por los costados, como alas) */
const CARGA={sesgo:0.35,cede:0.1,palma:r=>Math.max(0,TOC_.hueco-r-0.004),p:[0,-0.33,-0.4],fp:[0,-0.5,-0.62],hombro:[0.04,-0.16,0.5],ded:{dedI:[0.3,0.55],dedD:[0.3,0.5],dedG:1.3}};
const _cg={X:new THREE.Vector3(1,0,0),Y:new THREE.Vector3(0,1,0),W:new THREE.Vector3(),q:new THREE.Quaternion(),g:new THREE.Vector3(),asa:new THREE.Vector3(),S:new THREE.Vector3(),Z:new THREE.Vector3(0,0,1)};
/* tomas de la mano izquierda, la palma hacia el bulto. En un asa que corre hacia el frente los dedos caen por fuera y vuelven por debajo, como quien lleva una maleta (r: cuánto entra
   la palma por encima · t: cuánto se adelantan los dedos, en rad); en una barra parada (m.parada) van hacia el frente y la rodean, como un volante */
const _CARGA_TOMAS=[[],[]];
function _cargaTomas(B){
  const L=_CARGA_TOMAS[B.parada?1:0],[R,T]=B.parada?[[0,-0.3],[1.3,1.05,0.8]]:[[-0.5,-0.25,0,0.25],[0,0.25,0.5,0.75]],v=(x,y,z)=>new THREE.Vector3(x,y,z);
  if(!L.length)for(const r of R)for(const t of T){const e=B.parada?_cg.Y:_cg.Z;L.push(_gesMano(new THREE.Quaternion(),v(0,-Math.cos(t),-Math.sin(t)).applyAxisAngle(e,r),v(-1,0,0).applyAxisAngle(e,r),true));}
  return L;
}
// los dedos cerrados hasta tocar la barra del asa: una vez por bulto y toma. Con la mano de sesgo el índice quedaría estirado a lo largo de la barra: se cierra como si fuera casi atravesada
function _cargaDedos(K){
  const B=K.bulto,q=_cargaTomas(B)[K.bultoT];if(!K.mano||typeof tocaDedos!=="function")return "puno";
  if(!B.dedos||B.dedosT!==K.bultoT){
    const r=B.radio||0.012,e=new THREE.Vector3(0,0,1).applyQuaternion(q),b=B.parada?_cg.Y:_cg.Z;if(e.dot(b)<0)e.negate();
    B.dedosT=K.bultoT;B.dedos=tocaDedos(K,{forma:{c:new THREE.Vector3(CARGA.palma(r)*-1,0,0).applyQuaternion(q),eje:e.lerp(b,CARGA.sesgo).normalize(),r:Math.min(r,B.una?0.04:0.019),l:0.09}},q)||"puno";
  }
  return B.dedos;
}
const _espejo=q=>q.set(q.x,-q.y,-q.z,q.w); // la misma mano del otro lado del cuerpo
/* pone o saca el bulto. m: {malla (base en el origen), asa:[x,y,z] del asa derecha, largas hacia el frente o, con parada:true, hacia arriba; radio de la barra, en m; sube: Vector3 que lo aparta de su lugar y vuelca: rad que se inclina, para mostrar lo de adentro (recibe-caja.js); donde: Vector3 del mundo al que lo baja y baja: cuánto va, de 0 a 1; hacia: Quaternion del mundo hacia el que gira mientras baja; w: cuánto la agarran las manos, de 0 a 1, si lo manda otro (piezas-alza.js); echa: rad que el tronco se inclina para alcanzarlo; suelta: ya quedó ahí y las manos se apartan (cargaSuelta), o van hacia él si además toma; una:1, solo la mano derecha; de: Vector3 del pecho donde va, en vez del de siempre; cede: lo que la mano sigue al inclinarlo; pose: f(K), si pone las manos por su cuenta (hernan-vista.js)} o null */
function cargarBulto(K,m){
  if(K.bulto===m)return;
  if(K.bulto&&!K.bulto.suelta)K.bulto.malla.parent?.remove(K.bulto.malla); // el que se dejó en algún lado se queda ahí
  const llevaba=!!K.bulto;K.bulto=m;K.bultoW=0;K.bultoT=undefined;K.fiR=K.fiL=undefined;K.qI=null;
  if(K.gunM)K.gunM.visible=!m;if(!m&&llevaba&&!K.fpCam&&!K.sinArma)armaSaca(K); // las manos quedan libres: el arma sale de donde colgaba, no aparece
  if(m&&!m.suelta){(K.fpCam||K.chest).add(m.malla);m.malla.position.set(...(K.fpCam?CARGA.fp:CARGA.p));m.malla.rotation.set(0,Math.PI,0);}
}
// lo deja apoyado donde está: el bulto pasa a la escena y las manos lo sueltan de a poco
function cargaSuelta(K,escena){const B=K.bulto;B.p=B.malla.position.clone();B.suelta=true;escena.attach(B.malla);}
// el bulto cuelga derecho aunque el tronco se incline: deshace el cabeceo del pecho (K.bulto.inc)
function _cargaPlomo(K){
  const B=K.bulto,q=B.inc||(B.inc=new THREE.Quaternion());let t=0;
  for(let o=K.chest;o&&o!==K.player;o=o.parent)t+=o.rotation.x;
  const p=B.suelta?B.p:B.malla.position;if(B.de)p.copy(B.de);else{p.set(...CARGA.p);if(B.sube)p.add(B.sube);p.applyQuaternion(q.setFromAxisAngle(_cg.X,-t));}
  if(B.baja>0){K.chest.updateWorldMatrix(true,false);p.lerp(K.chest.worldToLocal(_cg.S.copy(B.donde)),B.baja);}
  if(B.suelta)q.setFromAxisAngle(_cg.X,-t);else B.malla.quaternion.setFromAxisAngle(_cg.Y,Math.PI).premultiply(q.setFromAxisAngle(_cg.X,(B.vuelca||0)-t));
  if(B.baja>0&&B.hacia&&!B.suelta)B.malla.quaternion.slerp(K.chest.getWorldQuaternion(_cg.q2||(_cg.q2=new THREE.Quaternion())).invert().multiply(B.hacia),B.baja);
  (B.muneca||(B.muneca=new THREE.Quaternion())).setFromAxisAngle(_cg.X,(B.vuelca||0)*(B.cede??CARGA.cede)-t);
}
// de dónde se toma ahora: lo que se levanta acostado cambia de asa mientras sube (asaBaja: el asa cuando está abajo del todo)
const _cargaLe=[0,0,0];
function _cargaAsa(B){if(!B.asaBaja||!(B.baja>0))return B.asa;for(let i=0;i<3;i++)_cargaLe[i]=lerp(B.asa[i],B.asaBaja[i],B.baja);return _cargaLe;}
// resuelve una mano: lado 1 derecha, -1 izquierda. base: posición del bulto en el marco del pecho
function _cargaMano(K,lado,base,t,peso,fp){
  const Q=_aq,C=_cg,A=lado>0?K.armR:K.armL,a=_cargaAsa(K.bulto),h=C.q.copy(_cargaTomas(K.bulto)[t]);
  C.g.copy(K.agI||C.g.set(0.01,-0.085,0));C.g.x-=CARGA.palma(K.bulto.radio||0.012);
  if(lado>0){_espejo(h);C.g.x*=-1;}
  C.asa.set(lado*a[0],a[1],a[2]);if(!fp){C.asa.applyQuaternion(K.bulto.inc);h.premultiply(K.bulto.muneca);}C.asa.add(base);
  const W=C.W.copy(C.g).applyQuaternion(h).multiplyScalar(-1).add(C.asa);
  let S;
  if(fp){S=C.S.set(W.x+lado*CARGA.hombro[0],W.y+CARGA.hombro[1],W.z+CARGA.hombro[2]);A.sh.position.copy(S);}
  else S=_hombro(K,A,lado,W,{},C.S);
  const r=_brazoIK(fp?null:K.torso,S,W,h,lado>0?AGARRE.POLO.R:AGARRE.POLO.L,lado>0?K.fiR:K.fiL,1,null,true);
  if(peso>0){if(lado>0)K.fiR=r[0];else K.fiL=r[0];_brazoPone(A,peso,0);}
  return r;
}
function _cargaPose(K,base,k,fp){
  if(K.bultoT===undefined){ // la toma más cómoda se elige una vez, al levantar: así las manos no cambian de agarre al caminar
    let mc=1e9;_cargaTomas(K.bulto).forEach((q,i)=>{const c=_cargaMano(K,K.bulto.una||-1,base,i,0,fp)[2];if(c<mc){mc=c;K.bultoT=i;}});
  }
  if(K.bulto.w>=0)K.bultoW=K.bulto.w;else{K.bultoW+=((K.bulto.suelta&&!K.bulto.toma?0:1)-K.bultoW)*Math.min(1,k*0.7);if(K.bultoW>0.995)K.bultoW=1;}
  if(K.bulto.una){K.munR=_cargaMano(K,1,base,K.bultoT,K.bultoW,fp)[1];if(K.mano)MANOS.pide(K,1,_cargaDedos(K),K.bultoW);return;}
  const r=_cargaMano(K,1,base,K.bultoT,K.bultoW,fp),l=_cargaMano(K,-1,base,K.bultoT,K.bultoW,fp);
  K.munR=r[1];K.munL=l[1];if(K.mano)MANOS.pide(K,0,_cargaDedos(K),K.bultoW);else _dedos(K,CARGA.ded,K.bultoW,K.bultoW,0);
}
// tercera persona: la llama poseArma, ya con el cuerpo puesto. Devuelve true si manda el bulto
function poseBulto(K,k){
  if(!K.bulto)return false;
  if(K.armR.sh0){K.armR.sh.position.copy(K.armR.sh0);K.armL.sh.position.copy(K.armL.sh0);}
  if(K.bulto.pose){K.bulto.pose(K);return true;}
  if(K.bulto.echa>0){K.spine.rotation.x-=K.bulto.echa*0.5;K.chest.rotation.x-=K.bulto.echa*0.5;} // se echa sobre lo que está dejando
  _cargaPlomo(K);_cargaPose(K,K.bulto.suelta?K.bulto.p:K.bulto.malla.position,k,false);
  return true;
}
// primera persona: los mismos brazos que sostienen el arma (fpBrazos), con el bulto asomando abajo
const cargaFp={t:0};
function poseBultoFP(m,ver,hv,dt){
  const K=fpBrazos.K;if(!K)return;
  K.fpCam=camera;ver=ver&&!!m;cargarBulto(K,ver?m:null); // sin m: ya la dejó y las manos bajan fuera de la vista
  if(!ver)return;
  K.player.visible=true;cargaFp.t+=dt*Math.min(hv,9)*1.1;
  const b=K.bulto.malla.position,p=AGARRE.FP.pecho,f=CARGA.fp,v=Math.min(1,hv/5);
  b.set(f[0]+Math.sin(cargaFp.t)*0.012*v,f[1]+Math.abs(Math.cos(cargaFp.t))*0.016*v,f[2]);
  if(m.hacia){camera.updateMatrixWorld();b.lerp(camera.worldToLocal(_cg.S.copy(m.donde)),m.baja);m.malla.quaternion.setFromAxisAngle(_cg.Y,Math.PI).slerp(camera.getWorldQuaternion(_cg.q2||(_cg.q2=new THREE.Quaternion())).invert().multiply(m.hacia),m.baja);}
  for(const a of [K.armL,K.armR]){a.sh.quaternion.set(0,0,0,1);a.el.quaternion.set(0,0,0,1);a.wr.quaternion.set(0,0,0,1);}
  if(K.bulto.pose){K.bulto.pose(K);return;}
  _cg.base=(_cg.base||new THREE.Vector3()).set(b.x-p[0],b.y-p[1],b.z-p[2]);
  _cargaPose(K,_cg.base,1,true);
}
// medición (pruebas): a qué distancia (m) queda la palma de cada asa
function cargaMide(K){
  const p=new THREE.Vector3(),q=new THREE.Vector3(),a=K.bulto.asa,o=[];K.player.updateMatrixWorld(true);
  for(const s of [1,-1]){
    const g=K.agI?K.agI.clone():new THREE.Vector3(0.01,-0.085,0);g.x-=CARGA.palma(K.bulto.radio||0.012);if(s>0)g.x*=-1;
    (s>0?K.armR:K.armL).wr.localToWorld(p.copy(g));K.chest.localToWorld(q.set(s*a[0],a[1],a[2]).applyQuaternion(K.bulto.inc).add(K.bulto.malla.position));o.push(p.distanceTo(q));
  }
  return {der:o[0],izq:o[1],munR:K.munR,munL:K.munL};
}
