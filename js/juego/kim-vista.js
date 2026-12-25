/* Metrorunners · js/juego/kim-vista.js — el casillero de Kim: el puesto de runner que Rubén nunca le quiso dar. Está en PM-01 desde el primer día, a su espalda, cerrado y sin una mota de polvo.
   Si alguien lo mira, Rubén corta. Lo abre él mismo al final de «Último turno» (conductor-boca-vista.js) y así queda: adentro hay un chaleco de runner que nunca le entregó.
   Qué fue de ella no se cuenta nunca (docs/refugio-y-campana.md).
   Solo navegador. Script clásico: va después de linea-vista.js. */
"use strict";
CONFIG.kim={x:57.42,y:-6.85,z:-52.62,giro:-Math.PI/2,w:0.46,h:1.86,d:0.48};
const KIMV={mira:0,puerta:null,luz:null};
function kimInstalar(){ // una vez, al crear las escenas
  const Q=CONFIG.kim,g=new THREE.Group(),R=aRand(1909),ch=new THREE.MeshStandardMaterial({color:0x4f6b66,roughness:0.55,metalness:0.35}),os=conMat(0x1b2322),br=new THREE.MeshStandardMaterial({color:0xa8863c,roughness:0.35,metalness:0.8});
  // la puerta gira en su canto izquierdo; lo que va en ella se arma en las medidas del casillero
  const P=KIMV.puerta=new THREE.Group(),bx=-Q.w/2+0.025,bz=Q.d/2;P.position.set(bx,0,bz);g.add(P);
  const mete=(S,geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;S.add(o);return o;},pon=(geo,m,x,y,z,rx,rz)=>mete(P,geo,m,x-bx,y,z-bz,rx,rz),caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  for(const s of [-1,1])mete(g,caja(0.02,Q.h,Q.d),ch,s*(Q.w/2-0.01),Q.h/2,0);for(const y of [0.03,Q.h-0.01])mete(g,caja(Q.w,0.02,Q.d),ch,0,y,0);mete(g,caja(Q.w,Q.h,0.02),ch,0,Q.h/2,-Q.d/2+0.01);mete(g,caja(Q.w,0.06,0.02),ch,0,0.03,Q.d/2-0.01);kimChaleco(g,mete);
  pon(cajaBisel(Q.w-0.05,Q.h-0.12,0.025),ch,0,Q.h/2+0.02,Q.d/2+0.008);
  for(const y0 of [1.6,0.22])for(let i=0;i<4;i++)pon(caja(0.24,0.012,0.01),os,0,y0+i*0.032,Q.d/2+0.022);
  // candado
  const c=new THREE.TorusGeometry(0.026,0.006,8,16,Math.PI);pon(caja(0.05,0.09,0.02),os,0.15,0.98,Q.d/2+0.02);pon(c,conMat(0x9aa0a0),0.15,0.945,Q.d/2+0.045);pon(caja(0.062,0.052,0.024),br,0.15,0.918,Q.d/2+0.045);
  // la cinta con su nombre, a mano, y un gancho de credencial vacío
  const cv=mkCanvas(256,96),k=cv.getContext("2d");k.fillStyle="#d8cba2";k.fillRect(0,0,256,96);for(let i=0;i<70;i++){k.fillStyle=`rgba(90,74,40,${R()*0.13})`;k.fillRect(R()*256,R()*96,R()*40,2);}
  k.fillStyle="#1d2a44";k.font="700 70px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";k.textAlign="center";k.textBaseline="middle";k.save();k.translate(128,52);k.rotate(-0.03);k.fillText("KIM",0,0);k.restore();
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(0.21,0.079),new THREE.MeshStandardMaterial({map:t,roughness:0.9}));m.position.set(-0.03-bx,1.45,Q.d/2+0.0225-bz);m.rotation.z=0.03;P.add(m);
  pon(new THREE.TorusGeometry(0.018,0.004,6,14,Math.PI*1.4),conMat(0x8a2b22),-0.03,1.35,Q.d/2+0.03);
  g.position.set(Q.x,Q.y,Q.z);g.rotation.y=Q.giro;escenas.metroScene.add(g);
  escenas.get("metro-pm01").interactables.push({x:Q.x-0.75,y:Q.y+0.3,z:Q.z,r:0.95,height:2.2,propia:true,txt:"MIRAR EL CASILLERO",fn:kimMira});
}
// el chaleco que le tenía listo: colgado, sin una arruga, con su nombre en la cinta del pecho
function kimChaleco(g,mete){
  const tela=new THREE.MeshStandardMaterial({color:0xc4551c,roughness:0.85}),cinta=new THREE.MeshStandardMaterial({color:0xd8dccb,roughness:0.35,metalness:0.3,emissive:0x33352c,emissiveIntensity:0.6}),os=conMat(0x23272a),fi=conMat(0x9aa0a0);
  const s=new THREE.Shape();s.moveTo(-0.15,0);s.lineTo(0.15,0);s.lineTo(0.155,0.3);s.quadraticCurveTo(0.12,0.36,0.135,0.5);s.lineTo(0.06,0.535);s.quadraticCurveTo(0,0.4,-0.06,0.535);s.lineTo(-0.135,0.5);s.quadraticCurveTo(-0.12,0.36,-0.155,0.3);s.closePath();
  const q=new THREE.ExtrudeGeometry(s,{depth:0.07,bevelEnabled:true,bevelThickness:0.018,bevelSize:0.012,bevelSegments:3,curveSegments:10});
  mete(g,q,tela,0,0.98,-0.03);mete(g,new THREE.BoxGeometry(0.33,0.035,0.112),cinta,0,1.1,0.005);mete(g,new THREE.BoxGeometry(0.33,0.035,0.112),cinta,0,1.2,0.005);
  for(const x of [-0.095,0.095])mete(g,new THREE.BoxGeometry(0.035,0.3,0.112),cinta,x,1.36,0.005);mete(g,new THREE.BoxGeometry(0.008,0.44,0.114),os,0,1.2,0.005);
  const c=mkCanvas(128,48),k=c.getContext("2d");k.fillStyle="#d8cba2";k.fillRect(0,0,128,48);k.fillStyle="#1d2a44";k.font="700 36px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";k.textAlign="center";k.textBaseline="middle";k.fillText("KIM",64,26);
  mete(g,new THREE.PlaneGeometry(0.1,0.0375),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:0.9}),0.075,1.29,0.0635);
  mete(g,new THREE.CylinderGeometry(0.008,0.008,0.42,8),fi,0,1.62,0,0,Math.PI/2);mete(g,new THREE.TorusGeometry(0.03,0.005,8,16,Math.PI*1.3),fi,0,1.59,0);mete(g,new THREE.CylinderGeometry(0.006,0.006,0.26,8),fi,0,1.53,0,0,Math.PI/2);
  for(const x of [-0.08,0.07]){mete(g,cajaBisel(0.1,0.08,0.26),os,x,0.09,0.02);mete(g,cajaBisel(0.09,0.12,0.12),os,x,0.17,-0.05);} // las zapatillas, con los cordones sin pasar
  const l=KIMV.luz=glow(0xffe2b0,0.55,0.7,0);l.position.set(0,1.3,0.12);g.add(l);
}
// la llama updBoca
function kimPuerta(dt){const P=KIMV.puerta;if(!P)return;const a=btvAbierto()?-1.95:0;P.rotation.y+=(a-P.rotation.y)*Math.min(1,1.6*dt);KIMV.luz.material.opacity=0.22*clamp(-P.rotation.y-0.4,0,1);}
function kimMira(){
  if(btvAbierto()){sfx("interact");toast("UN CHALECO DE RUNNER, SIN ESTRENAR · «KIM»","#d9c9a0");return;}
  sfx("cruje",{v:0.35});toast("«KIM» · CERRADO CON CANDADO · NO TIENE POLVO","#d9c9a0");
  if(!KIMV.mira++)rubenDice("kim_casillero",true);
}
