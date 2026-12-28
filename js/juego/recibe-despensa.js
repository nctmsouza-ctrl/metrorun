/* Metrorunners · js/juego/recibe-despensa.js — la despensa de todos, sobre los casilleros del alijo: un cajón de conservas por cada día de comida que hay y, en los puestos vacíos, el dibujo a tiza de lo que falta.
   Debajo, a mano, lo mismo que dice la pizarra del comedor (comidaTexto). Lo que guardas lo subes tú y queda con un papel, «llegó hoy», hasta que sales; lo demás cambia cuando no lo miras. Números, CONFIG.volver.reservas.despensa.
   Solo navegador. Script clásico: va después de recibe-comida.js. */
"use strict";
const DSP={g:null,cv:null,tex:null,cajas:null,papel:null,clave:"",d:0,hoy:0,hay:null,pone:null,o:new THREE.Object3D(),m:new THREE.Matrix4(),v:new THREE.Vector3()}; // cajas: la madera y las latas de todos los cajones, repetidas · d: cajones a la vista · hoy: los que trajiste desde que volviste · hay: conservas del alijo, la última vez · pone: {de, a, t}, los que estás subiendo
const despensaX=i=>{const D=RES_.despensa;return D.ancho*((i+0.5)/VOL_.gente.semana-0.5);}; // el puesto del día i, de izquierda a derecha para quien mira
function despensaInstalar(){
  const D=RES_.despensa,g=DSP.g=new THREE.Group(),w=D.ancho,cv=DSP.cv=document.createElement("canvas");cv.width=2048;cv.height=512;
  const tex=DSP.tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const palo=new THREE.MeshStandardMaterial({color:0x7a6446,roughness:0.95}),pon=(x,y,z,a,b,c)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),palo);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);};
  for(const z of[-1,1])pon(0,-0.0125,z*D.fondo/4,w,0.025,D.fondo/2-0.008);
  for(const x of[-0.46,0,0.46])for(const z of[-0.4,0.4])pon(x*w,-0.025-D.patas/2,z*D.fondo,0.05,D.patas,0.05);
  pon(0,0.035,-0.13,w,0.07,0.05); // el listón que los inclina, para que se vean las latas
  juntarGrupo(g,[],true);
  // la misma lámina, partida: arriba el tablón de atrás, abajo el cartón que cuelga del canto
  const lamina=(alto,v0,v1,y,z)=>{const q=new THREE.PlaneGeometry(w,alto),u=q.attributes.uv;for(let i=0;i<4;i++)u.setY(i,u.getY(i)>0.5?v1:v0);const o=new THREE.Mesh(q,new THREE.MeshStandardMaterial({map:tex,roughness:0.95,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:D.brilla,side:THREE.DoubleSide,alphaTest:0.5}));o.position.set(0,y,z);o.receiveShadow=true;g.add(o);};
  lamina(D.atras,0.5,1,D.atras/2,-D.fondo/2);lamina(D.carton,0,0.5,-D.carton/2-0.004,D.fondo/2+0.006);
  const l=new THREE.Mesh(new THREE.PlaneGeometry(D.luz[0],D.luz[1]),new THREE.MeshBasicMaterial({map:glowTex,color:0xffa850,transparent:true,opacity:D.luz[2],blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));l.position.set(0,0.1,D.fondo/2+0.03);g.add(l); // luz tibia pintada, como la de la entrada: sin sumar luces
  g.position.set(...D.sitio);g.rotation.y=Math.PI;g.name="despensa";escenas.metroScene.add(g);
}
function despensaCajas(){
  sueloArchivo();sueloAbre();const c=recibeLlena([["conservas",1]]);if(!c)return;const D=RES_.despensa,S=VOL_.gente.semana,o=new THREE.Object3D(),m=new THREE.Matrix4();
  juntarGrupo(c,c.children.filter(q=>q.userData.id),true);c.updateMatrixWorld(true);DSP.cajas=[];
  c.traverse(q=>{if(!q.isMesh)return;const M=q.material.clone();if(M.map)M.emissiveMap=M.map;if(M.emissive)M.emissive.setHex(M.map?0xffd9a6:0x6b4826).multiplyScalar(D.tibia);const T=new THREE.InstancedMesh(q.geometry,M,S);
    T.userData.de=q.matrixWorld.clone();for(let i=0;i<S;i++)T.setMatrixAt(i,m.multiplyMatrices(despensaPuesto(i,o).matrix,q.matrixWorld));
    T.count=0;T.castShadow=T.receiveShadow=true;T.frustumCulled=false;T.name="despensa_cajas";DSP.g.add(T);DSP.cajas.push(T);});
  // el papel de los que trajiste hoy, clavado en el frente
  const cv=document.createElement("canvas"),k=cv.getContext("2d");cv.width=256;cv.height=168;k.fillStyle="#efe6cc";k.fillRect(0,0,256,168);k.fillStyle="rgba(120,90,40,.12)";k.fillRect(0,120,256,5);k.fillRect(0,60,256,4);k.fillStyle="#a3200f";k.font="700 92px "+RAV.letra;k.textAlign="center";k.textBaseline="middle";k.fillText("llegó",128,46,236);k.fillText("hoy",128,122,236);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;const [,h,f]=RCB_.caja.mide,P=DSP.papel=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.25,0.165),new THREE.MeshStandardMaterial({map:tex,roughness:0.95,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:D.brilla*1.3}),S);
  P.userData.de=new THREE.Matrix4().makeRotationZ(-0.07).setPosition(0.03,h*0.5,f/2+0.006);P.count=0;P.frustumCulled=false;P.name="despensa_hoy";DSP.g.add(P);
}
// deja o en el puesto del cajón i
function despensaPuesto(i,o){const D=RES_.despensa;o.position.set(despensaX(i),Math.sin(D.cae)*0.14*D.talla,0);o.rotation.set(D.cae,Math.sin(i*2.7)*0.07,0);o.scale.setScalar(D.talla);o.updateMatrix();return o;}
// d: días que hay · pie, va: comidaTexto
function despensaPinta({d,S,pie,va}){
  const c=DSP.cv.getContext("2d"),W=2048,az=azarDe(d*17+3),t=()=>(az()-0.5)*6,poca=d<VOL_.gente.pocos;c.globalAlpha=1;c.setLineDash([]);
  c.fillStyle="#3a3026";c.fillRect(0,0,W,256);for(let i=0;i<120;i++){c.fillStyle=i%2?"rgba(0,0,0,.09)":"rgba(255,225,180,.035)";c.fillRect(0,az()*256,W,1+az()*4);}
  c.lineCap=c.lineJoin="round";c.strokeStyle=poca?"#ff9a7a":"#d8d2bd";c.lineWidth=8;const a=W/S;
  for(let i=d;i<S;i++){const x=a*i+a*0.16,w=a*0.68,y=64,h=164;c.globalAlpha=0.85;c.setLineDash([24,16]);c.strokeRect(x+t(),y+t(),w,h);c.setLineDash([]);c.beginPath();c.moveTo(x+w*0.28+t(),y+40);c.lineTo(x+w*0.72,y+h-40+t());c.moveTo(x+w*0.72+t(),y+40);c.lineTo(x+w*0.28,y+h-40+t());c.stroke();} // lo que falta
  c.globalAlpha=1;c.clearRect(0,256,W,256);
  const az2=azarDe(41);for(const [y,h,q] of [[258,124,"#6f5a3e"],[386,122,"#624e35"]]){ // dos tablas viejas, astilladas en las puntas
    c.fillStyle=q;c.beginPath();c.moveTo(10+az2()*16,y);for(let i=1;i<=40;i++)c.lineTo(W*i/40-(i===40?14:0),y+az2()*5);for(let i=0;i<6;i++)c.lineTo(W-4-az2()*34,y+h*(i+1)/6);for(let i=39;i>0;i--)c.lineTo(W*i/40,y+h-az2()**3*16);for(let i=0;i<6;i++)c.lineTo(4+az2()*34,y+h*(1-(i+0.5)/6));c.closePath();c.save();c.fill();c.clip();
    for(let i=0;i<70;i++){c.strokeStyle=i%3?"rgba(48,32,14,.2)":"rgba(255,236,200,.1)";c.lineWidth=1+az2()*3;const v=y+az2()*h,x=az2()*W;c.beginPath();c.moveTo(x,v);c.quadraticCurveTo(x+200,v+az2()*14-7,x+300+az2()*500,v+az2()*8-4);c.stroke();}
    for(let i=0;i<12;i++){const x=az2()*W,r=40+az2()*150,g=c.createRadialGradient(x,y+h/2,4,x,y+h/2,r);g.addColorStop(0,"rgba(40,26,12,.3)");g.addColorStop(1,"rgba(40,26,12,0)");c.fillStyle=g;c.fillRect(x-r,y,2*r,h);}
    for(const x of [70,W-80,W*0.497])for(const v of [0.25,0.75]){c.fillStyle="rgba(60,30,12,.45)";c.fillRect(x-3,y+h*v,6,26);c.fillStyle="#2b2722";c.beginPath();c.arc(x,y+h*v,8,0,6.3);c.fill();}c.restore();} // clavos con su óxido
  c.textBaseline="middle";c.fillStyle=poca?"#ff9d80":"#f1ead6";c.font="700 176px "+RAV.letra;c.save();c.translate(110,384);c.rotate(-0.008);c.fillText(pie,0,0,va?W*0.5-190:W-220);c.restore();
  if(va){c.fillStyle=c.strokeStyle="#ffcf5c";c.lineWidth=13;c.beginPath();c.moveTo(W*0.52,392);c.lineTo(W*0.56,392);c.moveTo(W*0.548,372);c.lineTo(W*0.561,392);c.lineTo(W*0.548,412);c.stroke();c.font="700 136px "+RAV.letra;c.save();c.translate(W*0.58,392);c.rotate(0.006);c.fillText(va,0,0,W*0.42-130);c.restore();}
  DSP.tex.needsUpdate=true;
}
// lo que se ve de los primeros d cajones, con su papel en los de hoy
function despensaCuenta(d){
  DSP.d=d;const P=DSP.papel,n=Math.min(DSP.hoy,d);for(const T of DSP.cajas)T.count=d;
  P.count=n;for(let k=0;k<n;k++)P.setMatrixAt(k,DSP.m.multiplyMatrices(despensaPuesto(d-n+k,DSP.o).matrix,P.userData.de));P.instanceMatrix.needsUpdate=true;
}
// los subes tú: cada cajón sale de tus manos, pasa por encima del canto y se asienta en su puesto, uno tras otro
function despensaPone(dt){
  const A=DSP.pone,D=RES_.despensa.pone,o=DSP.o;A.t+=dt;let fin=true;
  for(let i=A.de;i<A.a;i++){
    const u=clamp((A.t-(i-A.de)*D.sigue)/D.dura,0,1),k=suave(u);if(u<1)fin=false;despensaPuesto(i,o);
    if(u<1){DSP.g.worldToLocal(DSP.v.set(camera.position.x-Math.sin(cam.yaw)*0.55,camera.position.y-0.42,camera.position.z-Math.cos(cam.yaw)*0.55));o.position.set(lerp(DSP.v.x,o.position.x,k),lerp(DSP.v.y,o.position.y,suave(Math.min(1,u*1.12)))+D.alto*u*Math.sin(Math.PI*u),lerp(DSP.v.z,o.position.z,k));o.rotation.x*=k;o.updateMatrix();}
    else if(!(A.suena>i)){A.suena=i+1;sfx("land",{imp:6,indoor:true,en:{x:RES_.despensa.sitio[0],y:RES_.despensa.sitio[1],z:RES_.despensa.sitio[2]}});}
    for(const T of DSP.cajas){T.setMatrixAt(i,DSP.m.multiplyMatrices(o.matrix,T.userData.de));T.instanceMatrix.needsUpdate=true;}
    if(u>0)for(const T of DSP.cajas)T.count=Math.max(T.count,i+1);
  }
  if(fin){DSP.hoy+=A.a-A.de;DSP.pone=null;despensaCuenta(A.a);}
}
// un cuadro. ya: se puede cambiar sin que se note (updReservas). Si guardaste conservas aquí, esperan a que cierres el alijo y las ves subir
function updDespensa(ya,dt){
  const v=VECV.v,D=RES_.despensa;if(ciclo.fuera){DSP.hoy=0;DSP.pone=null;DSP.hay=null;}if(!v||ciclo.fuera)return;if(!DSP.g)despensaInstalar();if(!DSP.cajas)despensaCajas();if(!DSP.cajas)return;
  const hay=ciclo.alijo.stock.conservas||0,abre=inventario.abierto,x=D.sitio[0]-st.x,z=D.sitio[2]-st.z,cerca=Math.hypot(x,z)<D.pone.lejos;
  if(DSP.pone)return despensaPone(dt);
  const T=comidaTexto(v,ciclo.alijo),k=JSON.stringify(T);
  if(DSP.hay!=null&&hay>DSP.hay&&cerca&&T.d>DSP.d){if(abre)return;DSP.pone={de:DSP.d,a:T.d,t:0};}
  else if(k===DSP.clave&&T.d===DSP.d){DSP.hay=hay;return;}
  else if(!(ya||abre||-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))<0))return; // lo estás mirando: espera
  DSP.hay=hay;if(k!==DSP.clave){DSP.clave=k;despensaPinta(T);}if(!DSP.pone)despensaCuenta(T.d);
}
