/* Metrorunners · js/juego/armas-carga.js — en tercera persona, cargar tras el tiro: el cuerpo acciona el cerrojo con la mano derecha y la izquierda corre la bomba.
   En primera persona lo hacen updPiezas y manoCerrojo (armas-piezas.js), con los mismos tiempos. Solo dibujo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de armas-recarga.js). */
"use strict";
const CARGA_={bombeo:0.72,cerrojo:1.0}; // s que sigue con el arma al hombro después del tiro, mientras carga
const _cgA=new THREE.Vector3(),_cgB=new THREE.Vector3(),_cgP=new THREE.Vector3(),_cgG=new THREE.Vector3(),_cgS=new THREE.Vector3(),_cgQ=new THREE.Quaternion(),_cgT=new THREE.Quaternion(),_cgR=new THREE.Quaternion(),_cgM=new THREE.Matrix4();
/* K.tiro: s desde su último tiro · K.cerG: cómo estaba el brazo antes de que la mano dejara la empuñadura. La postura no mueve todo cada cuadro, así que se devuelve antes de empezar */
function cargaTiro(K,id){if(K.arma===id&&CARGA_[id])K.tiro=0;}
function cargaQuita(K){
  const G=K.cerG;if(!G||!G.on)return;G.on=false;const R=K.armR;
  R.sh.position.copy(G.s);R.sh.quaternion.copy(G.a);R.el.quaternion.copy(G.b);R.wr.quaternion.copy(G.c);K.gunM.position.copy(G.p);K.gunM.quaternion.copy(G.q);
}
// antes de la postura. El cuerpo propio ya tiene sus piezas al día (updPiezas)
function cargaAnda(K,dt){
  if(SIN_DIBUJO)return;
  cargaQuita(K);if(K===CUERPO)return;
  if(!(K.tiro<9)){if(K.rv)K.rv.corre=K.arma==="bombeo"?PZ.BOMBEO*K.rv.bomba:0;return;}
  K.tiro+=dt;const id=K.arma,g=K.armaG,p=g&&g.userData.id===id&&g.userData.piezas,t=K.tiro;K.carga=!!p&&t<(CARGA_[id]||0);if(!p||!CARGA_[id]){K.tiro=9;return;}
  const R=K.rv||(K.rv=recNuevo());
  if(id==="bombeo"){const v=Math.max(R.bomba,bombeoEn(t));if(p.guardamano)p.guardamano.position.z=PZ.BOMBEO*v;if(p.perno)p.perno.position.z=PZ.BOMBEO*0.75*v;R.corre=PZ.BOMBEO*v;}
  else{const c=cerrojoEn(t);cerrojoPone(p,Math.max(c.gira,_suave(R.abre*2)),Math.max(c.atras,_suave(R.abre*2-1)));}
}
/* con el cuerpo ya quieto: la mano derecha deja la empuñadura, toma la bolita del cerrojo, la lleva y vuelve. El arma no se mueve: la sostienen el hombro y la otra mano */
function cargaMano(K){
  if(SIN_DIBUJO||K.arma!=="cerrojo"||!K.gunM||!K.ag||!K.player.visible||K.cambio||K===CUERPO&&FPC.on)return;
  const mio=K===CUERPO,g=K.armaG,R=mio?RV:K.rv,H=K.mano&&K.mano.R;if(!g||g.userData.id!=="cerrojo"||!H||!R)return;
  const w=Math.max(cerrojoMano(mio?RT.id==="cerrojo"?RT.desde:9:K.tiro??9),R.id==="cerrojo"?_suave(R.der||0):0);if(w<0.002){K.cerFi=undefined;return;}
  const m=g.userData.piezas?.manija;if(!m)return;
  const A=K.armR,C=K.chest,L=11*V,G=K.cerG||(K.cerG={on:false,s:new THREE.Vector3(),a:new THREE.Quaternion(),b:new THREE.Quaternion(),c:new THREE.Quaternion(),p:new THREE.Vector3(),q:new THREE.Quaternion()});
  G.on=true;G.s.copy(A.sh.position);G.a.copy(A.sh.quaternion);G.b.copy(A.el.quaternion);G.c.copy(A.wr.quaternion);G.p.copy(K.gunM.position);G.q.copy(K.gunM.quaternion);
  MANOS.pide(K,1,"bala",Math.min(1,w*5));C.updateWorldMatrix(true,true);
  // la muñeca y el arma en el marco del pecho, y las yemas en el de la muñeca
  _cgM.copy(C.matrixWorld).invert();C.worldToLocal(A.wr.getWorldPosition(_cgP));_cgQ.copy(A.sh.quaternion).multiply(A.el.quaternion).multiply(A.wr.quaternion);
  _cgG.copy(K.gunM.position).applyQuaternion(_cgQ).add(_cgP);_cgT.copy(_cgQ).multiply(K.gunM.quaternion);
  _cgB.set(0,0,0);for(const f of [0,1])_cgB.add(_cgA.setFromMatrixPosition(H.b[f*3+2].matrixWorld)).add(_cgA.sub(_cgS.setFromMatrixPosition(H.b[f*3+1].matrixWorld)).multiplyScalar(0.8));
  A.wr.worldToLocal(_cgB.multiplyScalar(0.5));
  bolitaCerrojo(m,_cgA);C.worldToLocal(g.localToWorld(_cgA)); // a dónde van las yemas
  _aq.gr=K.M&&K.M.m&&K.M.m.el?1+(K.M.m.el-1)*2:1;_cgR.copy(_cgQ);let S,W=_cgS,fi=K.cerFi??K.fiR;
  for(let i=0;i<3;i++){ // si la muñeca llegó a su tope, se corre para que las yemas igual queden en la bolita
    W.copy(_cgB).applyQuaternion(_cgR).negate().add(_cgA).lerp(_cgP,1-w);S=_hombro(K,A,1,W,{wS:1},_aq.S);
    fi=_brazoIK(K.torso,S,W,_cgQ,AGARRE.POLO.apR,fi)[0];_cgR.copy(_aq.bs).multiply(_aq.be).multiply(_aq.bw);
  }
  K.cerFi=fi;_brazoPone(A,Math.min(1,w*4));
  // el arma vuelve a donde estaba
  _cgR.copy(A.sh.quaternion).multiply(A.el.quaternion);W.set(0,-L,0).applyQuaternion(A.sh.quaternion).add(A.sh.position).add(_cgP.set(0,-L,0).applyQuaternion(_cgR));
  _cgR.multiply(A.wr.quaternion).invert();K.gunM.position.copy(_cgG).sub(W).applyQuaternion(_cgR);K.gunM.quaternion.copy(_cgR).multiply(_cgT);
}
