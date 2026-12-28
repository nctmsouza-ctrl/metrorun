/* Metrorunners · js/juego/recibe-despensa.js — la despensa de todos, sobre los casilleros del alijo: un cajón de conservas por cada día de comida que hay y, en los puestos vacíos, el dibujo a tiza de lo que falta.
   Debajo, a mano, lo mismo que dice la pizarra del comedor (comidaTexto). Se cambia con el alijo abierto o de lejos: nada aparece de golpe (updReservas). Números, CONFIG.volver.reservas.despensa.
   Solo navegador. Script clásico: va después de recibe-comida.js. */
"use strict";
const DSP={g:null,cv:null,tex:null,cajas:null,clave:""}; // cajas: la madera y las latas de todos los cajones, repetidas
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
  const lamina=(alto,v0,v1,y,z)=>{const q=new THREE.PlaneGeometry(w,alto),u=q.attributes.uv;for(let i=0;i<4;i++)u.setY(i,u.getY(i)>0.5?v1:v0);const o=new THREE.Mesh(q,new THREE.MeshStandardMaterial({map:tex,roughness:0.95,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:D.brilla,side:THREE.DoubleSide}));o.position.set(0,y,z);o.receiveShadow=true;g.add(o);};
  lamina(D.atras,0.5,1,D.atras/2,-D.fondo/2);lamina(D.carton,0,0.5,-D.carton/2-0.004,D.fondo/2+0.006);
  const l=new THREE.Mesh(new THREE.PlaneGeometry(D.luz[0],D.luz[1]),new THREE.MeshBasicMaterial({map:glowTex,color:0xffa850,transparent:true,opacity:D.luz[2],blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));l.position.set(0,0.1,D.fondo/2+0.03);g.add(l); // luz tibia pintada, como la de la entrada: sin sumar luces
  g.position.set(...D.sitio);g.rotation.y=Math.PI;g.name="despensa";escenas.metroScene.add(g);
}
function despensaCajas(){
  sueloArchivo();sueloAbre();const c=recibeLlena([["conservas",1]]);if(!c)return;const D=RES_.despensa,S=VOL_.gente.semana,o=new THREE.Object3D(),m=new THREE.Matrix4();
  juntarGrupo(c,c.children.filter(q=>q.userData.id),true);c.updateMatrixWorld(true);DSP.cajas=[];
  c.traverse(q=>{if(!q.isMesh)return;const M=q.material.clone();if(M.map)M.emissiveMap=M.map;if(M.emissive)M.emissive.setHex(M.map?0xffd9a6:0x6b4826).multiplyScalar(D.tibia);const T=new THREE.InstancedMesh(q.geometry,M,S);
    for(let i=0;i<S;i++){o.position.set(despensaX(i),Math.sin(D.cae)*0.14*D.talla,0.0);o.rotation.set(D.cae,Math.sin(i*2.7)*0.07,0);o.scale.setScalar(D.talla);o.updateMatrix();T.setMatrixAt(i,m.multiplyMatrices(o.matrix,q.matrixWorld));}
    T.count=0;T.castShadow=T.receiveShadow=true;T.computeBoundingSphere();T.name="despensa_cajas";DSP.g.add(T);DSP.cajas.push(T);});
}
// d: días que hay · pie, va: comidaTexto
function despensaPinta({d,S,pie,va}){
  const c=DSP.cv.getContext("2d"),W=2048,az=azarDe(d*17+3),t=()=>(az()-0.5)*6,poca=d<VOL_.gente.pocos;c.globalAlpha=1;c.setLineDash([]);
  c.fillStyle="#3a3026";c.fillRect(0,0,W,256);for(let i=0;i<120;i++){c.fillStyle=i%2?"rgba(0,0,0,.09)":"rgba(255,225,180,.035)";c.fillRect(0,az()*256,W,1+az()*4);}
  c.lineCap=c.lineJoin="round";c.strokeStyle=poca?"#ff9a7a":"#d8d2bd";c.lineWidth=8;const a=W/S;
  for(let i=d;i<S;i++){const x=a*i+a*0.16,w=a*0.68,y=64,h=164;c.globalAlpha=0.85;c.setLineDash([24,16]);c.strokeRect(x+t(),y+t(),w,h);c.setLineDash([]);c.beginPath();c.moveTo(x+w*0.28+t(),y+40);c.lineTo(x+w*0.72,y+h-40+t());c.moveTo(x+w*0.72+t(),y+40);c.lineTo(x+w*0.28,y+h-40+t());c.stroke();} // lo que falta
  c.globalAlpha=1;c.fillStyle="#cdb48c";c.fillRect(0,256,W,256);for(let i=0;i<90;i++){c.fillStyle=i%2?"rgba(70,48,22,.09)":"rgba(255,236,200,.08)";c.fillRect(0,256+az()*256,W,1+az()*4);}
  c.textBaseline="middle";c.fillStyle=poca?"#a3200f":"#1d1812";c.font="700 168px "+RAV.letra;c.fillText(pie,60,392,va?W*0.5-90:W-120);
  if(va){c.fillStyle=c.strokeStyle="#1d1812";c.lineWidth=13;c.beginPath();c.moveTo(W*0.52,392);c.lineTo(W*0.56,392);c.moveTo(W*0.548,372);c.lineTo(W*0.561,392);c.lineTo(W*0.548,412);c.stroke();c.font="700 124px "+RAV.letra;c.fillText(va,W*0.58,396,W*0.42-60);}
  DSP.tex.needsUpdate=true;
}
// la llama updReservas, cuando se puede cambiar sin que se note
function updDespensa(){
  const v=VECV.v;if(!v||ciclo.fuera)return;if(!DSP.g)despensaInstalar();if(!DSP.cajas)despensaCajas();
  const T=comidaTexto(v,ciclo.alijo),k=JSON.stringify(T);if(k!==DSP.clave){DSP.clave=k;despensaPinta(T);}
  if(DSP.cajas)for(const o of DSP.cajas)o.count=T.d;
}
