/* Metrorunners · js/juego/particulas.js — partículas (InstancedMesh).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Partículas ================= */
const parts=[];const pGeo=new THREE.BoxGeometry(0.14,0.14,0.14);
// una sola malla instanciada (antes: 150 mallas con 150 materiales propios = 150 draw calls)
const pMesh=new THREE.InstancedMesh(pGeo,new THREE.MeshBasicMaterial({color:0xffffff}),150);
pMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
pMesh.frustumCulled=false;
const _pM=new THREE.Matrix4(),_pZ=new THREE.Matrix4().makeScale(0,0,0),_pC=new THREE.Color();let pDirty=false;
for(let i=0;i<150;i++){
  pMesh.setMatrixAt(i,_pZ);
  pMesh.setColorAt(i,_pC.setHex(0xffffff));
  parts.push({i,x:0,y:0,z:0,on:false,vx:0,vy:0,vz:0,life:0,max:1,g:14});
}
scene.add(pMesh);
let pIdx=0;
function puff(x,y,z,n,col,spd,up,g,life){
  if(efectosMudos)return;
  for(let i=0;i<n;i++){
    const p=parts[pIdx++%parts.length];
    p.on=true;
    p.x=x;
    p.y=y;
    p.z=z;
    pMesh.setColorAt(p.i,_pC.setHex(col));
    pMesh.instanceColor.needsUpdate=true;
    pDirty=true;
    const a=Math.random()*6.283,s=spd*(0.4+Math.random()*0.8);
    p.vx=Math.cos(a)*s;
    p.vz=Math.sin(a)*s;
    p.vy=up*(0.4+Math.random());
    p.g=g==null?14:g;
    p.life=p.max=(life||0.35)*(0.8+Math.random()*0.5);
  }
}
function updParts(dt){if(!pDirty)return;let any=false;
  for(const p of parts){if(!p.on)continue;p.life-=dt;if(p.life<=0){p.on=false;pMesh.setMatrixAt(p.i,_pZ);continue;}any=true;
    p.vy-=p.g*dt;
    p.x+=p.vx*dt;
    p.y=Math.max(p.y<0?-7:0.05,p.y+p.vy*dt);
    p.z+=p.vz*dt;
    const k=p.life/p.max;
    _pM.makeScale(k,k,k).setPosition(p.x,p.y,p.z);
    pMesh.setMatrixAt(p.i,_pM);
    }
  pMesh.instanceMatrix.needsUpdate=true;pDirty=any;}

