/* Metrorunners · js/juego/intro-tierra.js — la tierra que salta en la escena inicial: cuando un cuerpo pega en el suelo, cuando lo arrastran y cuando un jefe revienta la plaza.
   Va con la hora de la escena: si el tiempo se frena, los terrones se frenan en el aire. Solo se ve; no choca con nadie.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const INT_TIERRA={m:null,L:[],n:0,max:150},_itM=new THREE.Matrix4(),_itQ=new THREE.Quaternion(),_itE=new THREE.Euler(),_itP=new THREE.Vector3(),_itS=new THREE.Vector3();
// n terrones desde un punto. f: con cuánta fuerza (m/s) · dx, dz: hacia dónde se van más · g: tamaño
function introTierra(x,y,z,n,f=4,dx=0,dz=0,g=1){
  const T=INT_TIERRA;if(SIN_DIBUJO)return;
  for(let i=0;i<n;i++){
    const a=Math.random()*6.2832,h=0.25+0.75*Math.random(),o=T.L[T.n]||(T.L[T.n]={});T.n=(T.n+1)%T.max;
    Object.assign(o,{x:x+Math.cos(a)*0.25,y:y+0.05,z:z+Math.sin(a)*0.25,vx:Math.cos(a)*f*0.55*h+dx*h,vy:f*(0.45+0.75*Math.random()),vz:Math.sin(a)*f*0.55*h+dz*h,r:Math.random()*6,w:(Math.random()-0.5)*22,s:g*(0.014+0.046*Math.random()**2.6),piso:y,t:0,vida:1.6+Math.random()*2.4});
  }
}
function introTierraMueve(dt){
  const T=INT_TIERRA;if(!T.L.length)return;
  if(!T.m){T.m=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0x6d5a45,roughness:1,flatShading:true}),T.max);T.m.frustumCulled=false;T.m.castShadow=false;}
  if(T.m.parent!==scene)scene.add(T.m);T.m.visible=true;let n=0;
  for(const o of T.L){
    o.t+=dt;if(o.t>=o.vida)continue;
    o.vy-=INT_GRAVEDAD*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.r+=o.w*dt;
    if(o.y<o.piso+o.s*0.6&&o.vy<0){o.y=o.piso+o.s*0.6;o.vy*=-0.28;o.vx*=0.45;o.vz*=0.45;o.w*=0.4;if(o.vy<0.5)o.vy=o.vx=o.vz=o.w=0;}
    const s=o.s*Math.min(1,(o.vida-o.t)*3);T.m.setMatrixAt(n++,_itM.compose(_itP.set(o.x,o.y,o.z),_itQ.setFromEuler(_itE.set(o.r,o.r*0.7,o.r*0.3)),_itS.set(s,s*0.72,s*0.9)));
  }
  T.m.count=n;T.m.instanceMatrix.needsUpdate=true;
}
function introTierraFuera(){const T=INT_TIERRA;T.L.length=T.n=0;if(T.m){T.m.visible=false;T.m.count=0;}}
