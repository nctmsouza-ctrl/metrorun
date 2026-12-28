/* Metrorunners · js/juego/estelas.js — la estela de la bala: un trazo fino que sale de la boca, corre hasta donde pegó y se acaba ahí.
   Antes era una viga pareja y quieta, de punta a punta: de cerca parecía una cinta. Cola que se apaga, orillas suaves y siempre de cara a la cámara.
   Solo dibuja. Medidas en CONFIG.estela. Script clásico: va antes de armas.js; el material es el mismo programa que la llamarada (efectos-tiro.js). */
"use strict";
const ESTELAS=[];let _es=0;
if(!SIN_DIBUJO){
  const W=32,H=128,c=mkCanvas(W,H),x=c.getContext("2d"),I=x.createImageData(W,H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const u=(i+0.5)/W*2-1,v=1-(j+0.5)/H,o=(j*W+i)*4,punta=Math.min(1,(1-v)/0.05),orilla=1-u*u;
    I.data[o]=I.data[o+1]=I.data[o+2]=255;I.data[o+3]=255*Math.min(1,v**1.6*punta*orilla*(Math.exp(-((u*3.4)**2))+0.16*Math.exp(-((u*1.6)**2))));
  }
  x.putImageData(I,0,0);
  const map=new THREE.CanvasTexture(c),g=new THREE.PlaneGeometry(1,1);
  for(let i=0;i<14;i++){
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map,color:0xffd9a0,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));
    m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);ESTELAS.push({m,on:false,o:new THREE.Vector3(),d:new THREE.Vector3(),L:0,s:0,v:0,fin:null});
  }
}
const _eA=new THREE.Vector3(),_eB=new THREE.Vector3(),_eC=new THREE.Vector3();
// L: metros hasta donde llegó · fin: ese punto, en las del arma propia, para volver a trazarla desde la boca (FXT.boca)
function estela(x,y,z,d,L,e=ESTELAS[_es++%ESTELAS.length],fin=null){
  if(!e)return;
  e.fin=fin;e.on=L>=1;e.o.set(x,y,z);e.d.set(d[0],d[1],d[2]);e.L=L;e.s=0;e.v=Math.min(CONFIG.estela.vel,L/CONFIG.estela.dura);ponEstela(e);
}
// s: lo que lleva recorrido la cola; la punta va adelante y se detiene en el blanco
function ponEstela(e){
  const C=CONFIG.estela,m=e.m;m.visible=e.on;if(!e.on)return;
  const b=Math.min(e.L,e.s+C.largo),l=b-e.s;
  _eC.copy(e.o).addScaledVector(e.d,(b+e.s)/2);_eB.copy(camera.position).sub(_eC);
  const w=Math.max(C.ancho,_eB.length()*C.lejos);_eA.crossVectors(e.d,_eB);if(_eA.lengthSq()<1e-8)_eA.set(1,0,0);_eA.normalize();_eB.crossVectors(_eA,e.d);
  m.matrix.makeBasis(_eA.multiplyScalar(w),_eB,e.d);
  const M=m.matrix.elements;for(let k=0;k<3;k++){const q=M[8+k];M[8+k]=M[4+k];M[4+k]=q*l;} // el plano va a lo largo de Y
  M[12]=_eC.x;M[13]=_eC.y;M[14]=_eC.z;m.matrixWorldNeedsUpdate=true;
}
function updEstelas(dt){
  for(const e of ESTELAS)if(e.on){e.s+=e.v*dt;if(e.s>=e.L-0.05)e.on=false;e.m.material.opacity=CONFIG.estela.brillo;ponEstela(e);}
}
