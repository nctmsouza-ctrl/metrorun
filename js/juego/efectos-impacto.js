/* Metrorunners · js/juego/efectos-impacto.js — dónde pegó la bala: polvo que sale de la pared o del suelo, chispas, una marca chica que se borra y su sonido.
   La sangre está en efectos-sangre.js. Solo dibuja: no toca el daño y usa Math.random, nunca simRnd, para no alterar la simulación compartida en red.
   Script clásico: va después de efectos-tiro.js. */
"use strict";
const IMPACTO=(function(){
  if(SIN_DIBUJO)return {bala(){},upd(){}};
  const N=64,DURA=45,L=[],TAM={b22:0.05,b9:0.07,b38:0.075,b556:0.085,b308:0.12,c12:0.05};
  const cv=mkCanvas(64,64),x2=cv.getContext("2d");
  // borde picado y claro, hoyo oscuro
  const mancha=(r,c,n)=>{x2.fillStyle=c;x2.beginPath();for(let i=0;i<n;i++){const a=i/n*6.2832,q=r*(0.72+0.5*Math.random());x2.lineTo(32+Math.cos(a)*q,32+Math.sin(a)*q);}x2.fill();};
  mancha(25,"rgba(150,145,136,0.35)",17);mancha(17,"rgba(120,116,108,0.75)",13);mancha(10,"rgba(20,19,18,1)",11);
  const M=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),N);
  const _0=new THREE.Matrix4().makeScale(0,0,0),_m=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_g=new THREE.Quaternion(),_s=new THREE.Vector3(),_n=new THREE.Vector3(),_Z=new THREE.Vector3(0,0,1);
  M.frustumCulled=false;for(let i=0;i<N;i++){M.setMatrixAt(i,_0);L.push(0);}scene.add(M);let sig=0,reloj=0;
  // cara de la caja en que pegó: normal hacia afuera y si es grande (en las chicas, como un poste, la marca quedaría en el aire)
  function cara(x,y,z,d){
    let mejor=0.05,r=null;
    for(const b of qBoxes(x-0.06,x+0.06,z-0.06,z+0.06)){
      if(x<b.x0-0.05||x>b.x1+0.05||y<b.y0-0.05||y>b.y1+0.05||z<b.z0-0.05||z>b.z1+0.05)continue;
      const X=b.x1-b.x0,Y=b.y1-b.y0,Z=b.z1-b.z0;
      for(const [q,n,u,v] of [[x-b.x0,[-1,0,0],Y,Z],[b.x1-x,[1,0,0],Y,Z],[z-b.z0,[0,0,-1],X,Y],[b.z1-z,[0,0,1],X,Y],[y-b.y0,[0,-1,0],X,Z],[b.y1-y,[0,1,0],X,Z]])
        if(Math.abs(q)<mejor&&n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0){mejor=Math.abs(q);r={n,grande:Math.min(u,v)>=0.6};}
    }
    return r||(d[1]<0&&y<0.06?{n:[0,1,0],grande:true}:null);
  }
  function marca(x,y,z,n,tam){
    const i=sig++%N;_q.setFromUnitVectors(_Z,_n.set(n[0],n[1],n[2])).multiply(_g.setFromAxisAngle(_Z,Math.random()*6.283));
    M.setMatrixAt(i,_m.compose(_p.set(x+n[0]*0.008,y+n[1]*0.008,z+n[2]*0.008),_q,_s.setScalar(tam*(0.8+Math.random()*0.4))));M.instanceMatrix.needsUpdate=true;L[i]=reloj+DURA;
  }
  // una bala o un perdigón (i: cuál) que terminó en (x, y, z) viniendo en la dirección d
  function bala(x,y,z,d,a,i){
    if(efectosMudos||Math.hypot(x-camera.position.x,z-camera.position.z)>110)return;
    const c=cara(x,y,z,d),n=c?c.n:[-d[0],-d[1],-d[2]],px=x+n[0]*0.04,py=y+n[1]*0.04,pz=z+n[2]*0.04,muchos=!!a.perdigones;
    if(n[1]>0.5&&charcoPie(x,y,z,-d[0]*0.5,-d[2]*0.5,muchos?0.25:0.6,0))return; // en un charco: salta agua y no queda marca
    puff(px,py,pz,muchos?1:3,0xb0aa9c,1.6,1.4);FXT.chispa(px,py,pz,muchos);
    if(i<2)FXT.humo(px,py,pz,[n[0]*1.8,0,n[2]*1.8],muchos?0.4:0.55); // el polvo sale hacia afuera de la pared
    if(c&&c.grande)marca(x,y,z,n,TAM[a.mun]||0.06);
    if(i<3)sfxPegaBala(n[1]>0.5?"suelo":"muro",x,y,z,muchos?0.7:1);
  }
  function upd(dt){
    reloj+=dt;let c=false;
    for(let i=0;i<N;i++)if(L[i]&&L[i]<reloj){L[i]=0;M.setMatrixAt(i,_0);c=true;}
    if(c)M.instanceMatrix.needsUpdate=true;
  }
  return {bala,upd,_:{L,M,cara}};
})();
