/* Metrorunners · js/juego/personajes-dosmanos.js — las armas pesadas se pegan a dos manos: la izquierda no suelta el mango durante el golpe. Antes el hacha de bombero se blandía con una.
   dosManosPone va con el arma ya puesta en la derecha (camara.js): busca su lugar en el mango, detrás de la derecha, y lleva ahí el brazo izquierdo. golpeTP (cuerpo-cuerpo.js) trae
   el brazo derecho más al centro cuando manda, para que el otro alcance. Si no alcanza, suelta de a poco en vez de estirarse.
   Solo dibujo y en tercera persona. Números en CONFIG.pelea.dosManos. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const DOS_=CONFIG.pelea.dosManos,_doP=new THREE.Vector3(),_doE=new THREE.Vector3(),_doD=new THREE.Vector3(),_doN=new THREE.Vector3(),_doW=new THREE.Vector3(),_doS=new THREE.Vector3(),_doQ=new THREE.Quaternion();
// ¿este golpe va a dos manos? Devuelve su ficha o null
function dosManosDe(K){const F=DOS_.armas[K.arma];return F&&K.golpeK>0&&(!F.remate||K.golpeQ===PEG.remate)?F:null;}
function dosManosPone(K,dt){
  const F=dosManosDe(K);if(F)K.dosF=F;const D=K.dosF;if(!D)return;
  const libre=K===CUERPO&&FPC.on||K.bulto||K.cambio||!K.ag||!K.gunM||!K.gunM.visible||!DOS_.armas[K.arma];
  // sigue lo que el agarre de siempre (poseArmaIK) deja libre: entra al soltar aquel y sale cuando vuelve
  const meta=F&&!libre?1:0;K.dosW=clamp((K.dosW||0)+(meta?dt/DOS_.entra:-dt/DOS_.sale),0,1);
  if(libre||!(K.dosW>0)){K.dosW=0;K.dosF=null;K.dosFi=undefined;return;}
  const A=K.armL,g=K.gunM;K.chest.updateWorldMatrix(true,false);K.armR.sh.updateWorldMatrix(false,true);
  K.chest.worldToLocal(g.localToWorld(_doP.set(0,0,D.z)));K.chest.worldToLocal(g.localToWorld(_doE.set(0,0,D.z+0.1))).sub(_doP).normalize(); // _doE: a lo largo del mango, hacia el cabo
  const S0=A.sh0||A.sh.position,d=_doP.distanceTo(S0),R=22*V*0.97+0.07;K.dosFalta=Math.max(0,d-R);
  const w=suave(K.dosW)*(1-suave(clamp((d-R-DOS_.estira)/0.08,0,1)));if(w<0.004)return;
  _doD.copy(_doP).sub(S0).normalize();_gesOrto(_doD,_doE);_doN.crossVectors(_doD,_doE).normalize(); // los dedos siguen al antebrazo y el puño cruza el mango, con el pulgar hacia la cabeza del arma
  _gesMano(_doQ,_doD,_doN,true);_doW.copy(K.agI).applyQuaternion(_doQ).multiplyScalar(-1).add(_doP);
  _aq.gr=K.M&&K.M.m&&K.M.m.el?1+(K.M.m.el-1)*2:1;
  const S=_hombro(K,A,-1,_doW,{wS:w},_doS);
  let r=_brazoIK(K.torso,S,_doW,_doQ,AGARRE.POLO.L,K.dosFi);
  for(let i=0;i<3;i++){ // la muñeca tiene tope: si no llegó a cruzar el puño, la palma quedaba al lado del mango. Se corre el brazo lo que le falte
    const L=11*V;_doN.copy(K.agI).applyQuaternion(_aq.bw);_doN.y-=L;_doN.applyQuaternion(_aq.be);_doN.y-=L;_doN.applyQuaternion(_aq.bs).add(S).sub(_doP);if(_doN.length()<0.008)break;
    _doW.sub(_doN);r=_brazoIK(K.torso,S,_doW,_doQ,AGARRE.POLO.L,r[0]);}
  K.dosFi=r[0];_brazoPone(A,w);
  if(K.mano){K.mano.L.w*=1-w;MANOS.pide(K,-1,"puno",F?1:w);} // en guardia ya venía cerrada: al pasar de un agarre al otro no se abre
}
