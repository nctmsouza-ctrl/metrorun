/* Metrorunners · js/juego/kim-vista.js — el casillero de Kim: el puesto de runner que Rubén nunca le quiso dar. Está en PM-01 desde el primer día, a su espalda, cerrado y sin una mota de polvo.
   No abre y nadie lo explica: si alguien lo mira, Rubén corta. Qué fue de ella no se cuenta nunca (docs/refugio-y-campana.md).
   Solo navegador. Script clásico: va después de linea-vista.js. */
"use strict";
CONFIG.kim={x:57.42,y:-6.85,z:-52.62,giro:-Math.PI/2,w:0.46,h:1.86,d:0.48};
const KIMV={mira:0};
function kimInstalar(){ // una vez, al crear las escenas
  const Q=CONFIG.kim,g=new THREE.Group(),R=aRand(1909),ch=new THREE.MeshStandardMaterial({color:0x4f6b66,roughness:0.55,metalness:0.35}),os=conMat(0x1b2322),br=new THREE.MeshStandardMaterial({color:0xa8863c,roughness:0.35,metalness:0.8});
  const pon=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  pon(cajaBisel(Q.w,Q.h,Q.d),ch,0,Q.h/2,0);pon(cajaBisel(Q.w-0.05,Q.h-0.12,0.025),ch,0,Q.h/2+0.02,Q.d/2+0.008);
  for(const y0 of [1.6,0.22])for(let i=0;i<4;i++)pon(caja(0.24,0.012,0.01),os,0,y0+i*0.032,Q.d/2+0.022);
  // candado
  const c=new THREE.TorusGeometry(0.026,0.006,8,16,Math.PI);pon(caja(0.05,0.09,0.02),os,0.15,0.98,Q.d/2+0.02);pon(c,conMat(0x9aa0a0),0.15,0.945,Q.d/2+0.045);pon(caja(0.062,0.052,0.024),br,0.15,0.918,Q.d/2+0.045);
  // la cinta con su nombre, a mano, y un gancho de credencial vacío
  const cv=mkCanvas(256,96),k=cv.getContext("2d");k.fillStyle="#d8cba2";k.fillRect(0,0,256,96);for(let i=0;i<70;i++){k.fillStyle=`rgba(90,74,40,${R()*0.13})`;k.fillRect(R()*256,R()*96,R()*40,2);}
  k.fillStyle="#1d2a44";k.font="700 70px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";k.textAlign="center";k.textBaseline="middle";k.save();k.translate(128,52);k.rotate(-0.03);k.fillText("KIM",0,0);k.restore();
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(0.21,0.079),new THREE.MeshStandardMaterial({map:t,roughness:0.9}));m.position.set(-0.03,1.45,Q.d/2+0.0225);m.rotation.z=0.03;g.add(m);
  pon(new THREE.TorusGeometry(0.018,0.004,6,14,Math.PI*1.4),conMat(0x8a2b22),-0.03,1.35,Q.d/2+0.03);
  g.position.set(Q.x,Q.y,Q.z);g.rotation.y=Q.giro;escenas.metroScene.add(g);
  escenas.get("metro-pm01").interactables.push({x:Q.x-0.75,y:Q.y+0.3,z:Q.z,r:0.95,height:2.2,propia:true,txt:"MIRAR EL CASILLERO",fn:kimMira});
}
function kimMira(){
  sfx("cruje",{v:0.35});toast("«KIM» · CERRADO CON CANDADO · NO TIENE POLVO","#d9c9a0");
  if(!KIMV.mira++)rubenDice("kim_casillero",true);
}
