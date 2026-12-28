/* Metrorunners · js/juego/kim-vista.js — el casillero de Kim: el puesto de runner que Rubén nunca le quiso dar. Está en PM-01 desde el primer día, a su espalda, cerrado y sin una mota de polvo.
   Si alguien lo mira, Rubén corta. Lo abre él mismo al final de «Último turno» (conductor-boca-vista.js) y así queda: adentro están los papeles en que ella le pedía salir, cada uno con su NO, y el último, que él no alcanzó a contestar.
   Qué fue de ella no se sabe hasta el final de «Señal» (docs/refugio-y-campana.md).
   Solo navegador. Script clásico: va después de linea-vista.js. */
"use strict";
CONFIG.kim={x:57.42,y:-6.85,z:-52.62,giro:-Math.PI/2,w:0.46,h:1.86,d:0.48};
const KIMV={mira:0,puerta:null,luz:null,dentro:null};
function kimInstalar(){ // una vez, al crear las escenas
  const Q=CONFIG.kim,g=new THREE.Group(),R=aRand(1909),ch=new THREE.MeshStandardMaterial({color:0x4f6b66,roughness:0.55,metalness:0.35}),os=conMat(0x1b2322),br=new THREE.MeshStandardMaterial({color:0xa8863c,roughness:0.35,metalness:0.8});
  // la puerta gira en su canto izquierdo; lo que va en ella se arma en las medidas del casillero
  const P=KIMV.puerta=new THREE.Group(),bx=-Q.w/2+0.025,bz=Q.d/2;P.position.set(bx,0,bz);g.add(P);
  const mete=(S,geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;S.add(o);return o;},pon=(geo,m,x,y,z,rx,rz)=>mete(P,geo,m,x-bx,y,z-bz,rx,rz),caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  for(const s of [-1,1])mete(g,caja(0.02,Q.h,Q.d),ch,s*(Q.w/2-0.01),Q.h/2,0);for(const y of [0.03,Q.h-0.01])mete(g,caja(Q.w,0.02,Q.d),ch,0,y,0);mete(g,caja(Q.w,Q.h,0.02),ch,0,Q.h/2,-Q.d/2+0.01);mete(g,caja(Q.w,0.06,0.02),ch,0,0.03,Q.d/2-0.01);kimPapeles(KIMV.dentro=new THREE.Group(),mete);g.add(KIMV.dentro);
  pon(cajaBisel(Q.w-0.05,Q.h-0.12,0.025),ch,0,Q.h/2+0.02,Q.d/2+0.008);
  for(const y0 of [1.6,0.22])for(let i=0;i<4;i++)pon(caja(0.24,0.012,0.01),os,0,y0+i*0.032,Q.d/2+0.022);
  // candado
  const c=new THREE.TorusGeometry(0.026,0.006,8,16,Math.PI);pon(caja(0.05,0.09,0.02),os,0.15,0.98,Q.d/2+0.02);pon(c,conMat(0x9aa0a0),0.15,0.945,Q.d/2+0.045);pon(caja(0.062,0.052,0.024),br,0.15,0.918,Q.d/2+0.045);
  // la cinta con su nombre, a mano, y un gancho de credencial vacío
  const cv=mkCanvas(256,96),k=cv.getContext("2d");k.fillStyle="#d8cba2";k.fillRect(0,0,256,96);for(let i=0;i<70;i++){k.fillStyle=`rgba(90,74,40,${R()*0.13})`;k.fillRect(R()*256,R()*96,R()*40,2);}
  k.fillStyle="#1d2a44";k.font="700 70px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";k.textAlign="center";k.textBaseline="middle";k.save();k.translate(128,52);k.rotate(-0.03);k.fillText("KIM",0,0);k.restore();
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(0.21,0.079),new THREE.MeshStandardMaterial({map:t,roughness:0.9}));m.position.set(-0.03-bx,1.45,Q.d/2+0.0225-bz);m.rotation.z=0.03;P.add(m);
  pon(new THREE.TorusGeometry(0.018,0.004,6,14,Math.PI*1.4),conMat(0x8a2b22),-0.03,1.35,Q.d/2+0.03);
  juntarGrupo(P,[],true);juntarGrupo(g,[P,KIMV.dentro],true);g.position.set(Q.x,Q.y,Q.z);g.rotation.y=Q.giro;escenas.metroScene.add(g);
  escenas.get("metro-pm01").interactables.push({x:Q.x-0.75,y:Q.y+0.3,z:Q.z,r:0.95,height:2.2,propia:true,txt:"MIRAR EL CASILLERO",fn:kimMira});
}
// lo que hay adentro: los papeles en que ella le pedía salir, cada uno con el NO de él encima. El último no tiene respuesta. [qué dice, x, y, giro]
const KIM_PIDE=[["Déjame salir. Ya sé\nusar el filtro.",-0.1,1.66,0.05],["Es una cuadra. Ida\ny vuelta.",0.1,1.64,-0.06],["No voy sola. Me\nllevan.",-0.105,1.52,-0.04],["¿Y mañana?",0.095,1.505,0.07],["Corro más que todos\nellos, papá.",-0.09,1.06,0.06],["¿Y el lunes?",0.105,1.075,-0.05],["Ya no soy chica.",-0.1,0.93,-0.07],["Dime que sí una vez.",0.095,0.94,0.04]];
function kimPapeles(g,mete){
  const hoja=(txt,w,h,x,y,rz,no,z)=>{
    const W=384,H=Math.round(W*h/w),c=mkCanvas(W,H),k=c.getContext("2d"),R=aRand(700+Math.round((x+1)*990+y*77)),L=txt.split("\n");k.fillStyle=no?"#cfc6a6":"#ddd5b8";k.fillRect(0,0,W,H);
    k.strokeStyle="rgba(70,100,130,.32)";k.lineWidth=2;for(let v=40;v<H;v+=36){k.beginPath();k.moveTo(0,v);k.lineTo(W,v);k.stroke();}for(let i=0;i<26;i++){k.fillStyle=`rgba(86,70,36,${R()*0.1})`;k.beginPath();k.arc(R()*W,R()*H,6+R()*46,0,6.3);k.fill();}
    k.fillStyle="#1d2a44";let t=no?38:44;do k.font=`600 ${t}px 'Segoe Print','Bradley Hand','Ink Free','Comic Sans MS',cursive`;while(L.some(q=>k.measureText(q).width>W-44)&&--t>16);L.forEach((q,i)=>k.fillText(q,22,64+i*t*1.35));k.fillText("Kim",W-104,H-26);
    if(no){k.strokeStyle="rgba(150,28,20,.88)";k.lineWidth=13;k.lineCap=k.lineJoin="round";const X=W*0.1+R()*50,Y=H*0.55,e=H*0.36;k.save();k.translate(X,Y);k.rotate(-0.14+R()*0.2);k.beginPath();k.moveTo(0,e);k.lineTo(4,0);k.lineTo(62,e);k.lineTo(66,-4);k.stroke();k.beginPath();k.ellipse(128,e/2,34,e/2,0.1,0,6.5);k.stroke();k.restore();}
    const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=8;const geo=new THREE.PlaneGeometry(w,h,6,4),P=geo.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/w,v=P.getY(i)/h;P.setZ(i,0.02*Math.max(0,-v)*(0.5+Math.abs(u)));}geo.computeVertexNormals();
    const o=mete(g,geo,new THREE.MeshStandardMaterial({map:m,roughness:0.95,emissive:0xffffff,emissiveMap:m,emissiveIntensity:0.1,side:THREE.DoubleSide}),x,y,z,0,rz);
    const ci=mete(g,new THREE.PlaneGeometry(0.05,0.018),new THREE.MeshStandardMaterial({color:0xb8aa7c,roughness:0.6,transparent:true,opacity:0.85}),x-Math.sin(rz)*h/2,y+Math.cos(rz)*h/2,z+0.004,0,rz+0.1);ci.castShadow=false;return o;};
  for(const [t,x,y,r] of KIM_PIDE)hoja(t,0.18,0.12,x,y,r,true,-0.215);
  hoja("Hoy voy igual.\nVuelvo a la once.",0.26,0.19,0,1.29,-0.02,false,-0.2);
  const l=KIMV.luz=glow(0xffe2b0,0.5,0.8,0);l.position.set(0,1.3,-0.05);g.add(l);
}
// la llama updBoca
const kimAbierto=()=>btvAbierto()&&!senCerro(); // Rubén lo cierra si no le cuentan lo de Kim (senal-final.js)
function kimPuerta(dt){const P=KIMV.puerta;if(!P)return;const a=kimAbierto()?-1.95:0;P.rotation.y+=(a-P.rotation.y)*Math.min(1,1.6*dt);KIMV.dentro.visible=P.rotation.y<-0.002;KIMV.luz.material.opacity=0.22*clamp(-P.rotation.y-0.4,0,1);}
function kimMira(){
  if(senCerro()){sfx("interact");toast("«KIM» · RUBÉN GUARDÓ SUS COSAS","#d9c9a0");return;}
  if(kimAbierto()){sfx("interact");toast("«HOY VOY IGUAL. VUELVO A LA ONCE. KIM» · ESE NO TIENE RESPUESTA","#d9c9a0");return;}
  sfx("cruje",{v:0.35});toast("«KIM» · CERRADO CON CANDADO · NO TIENE POLVO","#d9c9a0");
  if(!KIMV.mira++)rubenDice("kim_casillero",true);
}
