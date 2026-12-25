/* Metrorunners · js/juego/intro-luz.js — la luz y las cosas de la cinemática de «El filtro»: bengalas, relámpagos dentro de la tormenta, ceniza, la jeringa y la radio de Elisa.
   No agrega luces: pide prestadas las últimas de combate.js (introLuz), porque cambiar cuántas hay obliga a rehacer todos los materiales y el juego se pega.
   INT_LUZ es la bengala principal (también la usan filtro-vista.js y senal-vista.js); INT_LUCES, hasta tres más para la toma. Solo navegador. Script clásico: va antes de intro-cine.js. */
"use strict";
const INT_LUZ={on:false,x:0,y:0,z:0,k:0},INT_LUCES=[]; // INT_LUCES: {x,y,z,col,k,d: a cuántos m llega}
function introLuz(l){ // la llama combate.js cuando ya repartió las suyas
  if(INT_LUZ.on){l.position.set(INT_LUZ.x,INT_LUZ.y,INT_LUZ.z);l.color.setHex(0xff3d22);l.distance=24;l.decay=1.3;l.intensity=INT_LUZ.k*(2.6+0.9*Math.sin(tAmb*31)*Math.sin(tAmb*17.3));}
  else if(DRON.on)dronLuz(l);
  for(let i=0;i<INT_LUCES.length;i++){const q=INT_LUCES[i],o=LP[LP.length-2-i]?.l;if(!o)break;o.position.set(q.x,q.y,q.z);o.color.setHex(q.col);o.distance=q.d||18;o.decay=q.decae||1.4;o.intensity=q.k;}
}
// una bengala: vara y dos halos
function introBengala(){
  const g=new THREE.Group(),v=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.26,8),new THREE.MeshStandardMaterial({color:0x9c2f22,roughness:0.6})),l=glow(0xff4a2a,1.4,1.4,0.8),n=glow(0xffd0a0,0.3,0.3,1);
  v.rotation.x=Math.PI/2;l.position.z=n.position.z=0.15;g.add(v,l,n);g.userData.luz=l;g.visible=false;return g;
}
// lo que chisporrotea y humea una bengala prendida
function introBengalaArde(x,y,z,k=1){
  k*=INT.lento||1; // con el tiempo frenado no se amontonan
  if(Math.random()<0.55*k)puff(x,y,z,1,0xffb080,1.6,2,5,0.45);
  if(Math.random()<0.22*k)puff(x,y+0.15,z,1,0x8a4a40,0.4,1.5,-1.2,1.5);
}
// ceniza y brasas que cruzan con el viento alrededor de la cámara
function introCeniza(){
  const n=320,p=new Float32Array(n*3),c=new Float32Array(n*3),G=new THREE.BufferGeometry();
  for(let i=0;i<n;i++){p.set([(Math.random()-0.5)*24,Math.random()*9,(Math.random()-0.5)*24],i*3);const b=Math.random()<0.3;c.set(b?[1,0.42,0.12]:[0.4,0.36,0.3],i*3);}
  G.setAttribute("position",new THREE.BufferAttribute(p,3));G.setAttribute("color",new THREE.BufferAttribute(c,3));
  const m=new THREE.Points(G,new THREE.PointsMaterial({size:0.045,vertexColors:true,transparent:true,opacity:0.8,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));m.frustumCulled=false;m.visible=false;return m;
}
function introCenizaMueve(C,dt,t){
  const P=C.geometry.attributes.position,a=P.array;C.position.set(Math.floor(camera.position.x/24)*24,camera.position.y-3,Math.floor(camera.position.z/24)*24);
  for(let i=0;i<a.length;i+=3){a[i]+=(3.4+1.4*Math.sin(t*0.7+i))*dt;a[i+1]+=(Math.sin(t*1.3+i*0.37)*0.6-0.1)*dt;a[i+2]+=(1.1+Math.cos(t*0.5+i)*0.7)*dt;if(a[i]>12)a[i]-=24;if(a[i+2]>12)a[i+2]-=24;if(a[i+1]<0)a[i+1]+=9;if(a[i+1]>9)a[i+1]-=9;}
  P.needsUpdate=true;
}
/* ---- relámpagos ---- secos, dentro de la nube de arena: por un instante se ven enteros. [s, fuerza] */
const INT_RAYOS=[[-9.9,0.9],[-8.75,1],[-7.45,0.8],[-3.9,0.9],[2.05,0.7],[5.1,0.6],[8.9,1],[10.4,0.5],[16.2,0.5],[18.95,0.9],[20.6,0.45],[28.9,1],[30.6,0.5],[33.05,0.45],[39.2,0.5],[44.4,0.3],[48.4,0.45],[53.3,0.5],[55.5,1],[58.9,0.5],[61.06,0.8],[61.8,1],[63,0.6]];
function introRelampago(t){let k=0;for(const [s,f] of INT_RAYOS){const u=t-s;if(u>=0&&u<0.7)k=Math.max(k,f*Math.exp(-u*7)*(u<0.09||u>0.15?1:0.25));}return k;} // parpadea una vez y se apaga
/* ---- la jeringa ---- la aguja va hacia +z, el émbolo hacia -z: así queda en el puño */
function introJeringa(){
  const g=new THREE.Group(),m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.35,metalness:0.1,...o}),cil=(r,h,z,M,r2=r)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r,h,18),M);o.rotation.x=Math.PI/2;o.position.z=z;g.add(o);return o;};
  cil(0.0175,0.125,0,m(0xdfe8e2,{transparent:true,opacity:0.4,roughness:0.08}));const U=g.userData;U.liq=cil(0.0148,0.1,0.01,m(0xe0962a,{emissive:0x8a4a08,roughness:0.2}));
  for(let i=0;i<5;i++)cil(0.0179,0.0016,-0.035+i*0.02,m(0x2a2d2c));cil(0.026,0.005,-0.062,m(0xd8d8d2));cil(0.0186,0.02,0.055,m(0xa8322a));
  U.emb=new THREE.Group();g.add(U.emb);for(const [r,h,z] of [[0.0055,0.09,-0.1],[0.0185,0.006,-0.146]]){const o=cil(r,h,z,m(0xe4e2d8));U.emb.add(o);}
  cil(0.0085,0.018,0.074,m(0xd8dcd8));cil(0.0014,0.062,0.112,m(0xf2f6f8,{metalness:1,roughness:0.12}));U.tapa=cil(0.0075,0.07,0.112,m(0xe8772a,{roughness:0.55}),0.0055);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.visible=false;return g;
}
/* ---- la radio de Elisa ---- parada en la mano: la antena hacia -z. Cuelga su credencial */
function introAparato(){
  const g=new THREE.Group(),m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.75,metalness:0.1,...o}),caja=(w,h,d,x,y,z,M)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),M);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;},cil=(r,h,x,y,z,M)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),M);o.rotation.x=Math.PI/2;o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  const n=m(0x23272a),go=m(0x3a3f42,{roughness:0.95}),na=m(0xb8561e,{roughness:0.8});
  caja(0.034,0.058,0.135,0,0,0,n);caja(0.037,0.062,0.03,0,0,0.055,go);caja(0.037,0.062,0.022,0,0,-0.058,na); // cuerpo, talón de goma y cinta naranja de Elisa
  cil(0.0055,0.15,0,0.017,-0.14,go);cil(0.008,0.02,0,0.017,-0.075,n);cil(0.0085,0.016,0,-0.014,-0.074,go);
  for(let i=0;i<5;i++)caja(0.004,0.036,0.003,-0.018,0,-0.005+i*0.009,go);caja(0.004,0.03,0.018,-0.018,0,-0.03,m(0x9fb48a,{emissive:0x3f5a2a})); // parlante y pantallita
  const luz=glow(0xff3a20,0.05,0.05,1);luz.position.set(-0.02,0.02,-0.062);g.add(luz);g.userData.luz=luz;
  // la credencial, colgando de una pita
  const cv=document.createElement("canvas");cv.width=128;cv.height=190;const C=cv.getContext("2d");C.fillStyle="#e4dcc6";C.fillRect(0,0,128,190);C.fillStyle="#d9682a";C.fillRect(0,0,128,30);C.fillStyle="#1b1814";C.font="700 17px sans-serif";C.textAlign="center";C.fillText("RUNNER",64,21);C.fillStyle="#9a917c";C.fillRect(24,42,80,84);C.fillStyle="#1b1814";C.fillText("ELISA",64,150);C.fillText("CATALÁN",64,171);
  const tx=new THREE.CanvasTexture(cv);tx.anisotropy=4;const im=new Image();im.onload=()=>{const q=Math.min(im.naturalWidth,im.naturalHeight);C.drawImage(im,(im.naturalWidth-q)/2,0,q,q,24,42,80,84);tx.needsUpdate=true;};im.src="img/retratos/runner-elisa.jpg";
  const cr=new THREE.Group(),t=new THREE.Mesh(new THREE.PlaneGeometry(0.052,0.078),new THREE.MeshStandardMaterial({map:tx,roughness:0.6,side:THREE.DoubleSide})),pi=new THREE.Mesh(new THREE.CylinderGeometry(0.0012,0.0012,0.07,5),go);t.position.y=-0.108;pi.position.y=-0.035;cr.add(t,pi);scene.add(cr);cr.visible=false;g.userData.cred=cr;
  g.visible=false;return g;
}
// la credencial cuelga derecha y se mece, esté como esté la radio
function introCredCuelga(R,t){const c=R.userData.cred;c.visible=R.visible;if(!c.visible)return;R.updateWorldMatrix(true,false);R.localToWorld(c.position.set(-0.004,-0.03,0.07));c.rotation.set(0.16*Math.sin(t*3.1),Math.atan2(camera.position.x-c.position.x,camera.position.z-c.position.z)+0.35*Math.sin(t*1.7),0.2*Math.sin(t*2.3));}
