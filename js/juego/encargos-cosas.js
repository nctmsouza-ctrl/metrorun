/* Metrorunners · js/juego/encargos-cosas.js — las cosas de los encargos, modeladas aquí mismo: las cajas de remedio, los muebles de fichas, el bidón sin tapa y los tableros.
   Usa las piezas y los materiales de pendientes-cosas.js. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va antes de encargos-vista.js. */
"use strict";
const _ecMats={};
const ecMat=(k,f)=>_ecMats[k]||(_ecMats[k]=f());
const ecRemedio=()=>ecMat("remedio",()=>pcCara(384,224,(c,w,h)=>{c.fillStyle="#e4e2d8";c.fillRect(0,0,w,h);c.fillStyle="#2f6f8c";c.fillRect(0,0,w,46);c.fillRect(0,h-20,w,20);c.fillStyle="#b8402f";c.fillRect(w-74,62,46,14);c.fillRect(w-58,46,14,46);
  pcLetra(c,"ANTIBIÓTICO",22,116,46,"#1f3038",PC_IMP);pcLetra(c,"500 mg · 21 cápsulas",22,158,28,"#46545a",PC_IMP);c.fillStyle="rgba(90,70,40,.12)";for(let i=0;i<22;i++)c.fillRect((i*83)%w,(i*47)%h,30,5);},{emissive:0xffffff,emissiveIntensity:0.1}));
// sombra de contacto: sin ella las cosas puestas parecen flotar sobre el piso
function ecSombra(g,w,d,z=0){
  const m=ecMat("sombra",()=>{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");x.filter="blur(11px)";x.fillStyle="#000";x.fillRect(26,26,76,76);const t=new THREE.CanvasTexture(c);return new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});});
  const o=pcPlano(g,w*1.68,d*1.68,0,0.006,z,m);o.castShadow=o.receiveShadow=false;return o;
}
// la caja de despacho de la farmacia, rota y vacía: alguien se llevó lo de adentro y se le cayeron dos
function ecVacia(g){
  const k=pcMat(0x8f6f48,0.95),n=pcMat(0x4a3824,0.98),W=0.52,D=0.36,H=0.27;ecSombra(g,W,D);
  pcCaja(g,W,0.012,D,0,0.008,0,n);for(const s of [-1,1]){pcCaja(g,W,H,0.012,0,H/2,s*D/2,k);pcCaja(g,0.012,H,D,s*W/2,H/2,0,k);}
  for(const s of [-1,1]){pcCaja(g,W-0.02,0.008,0.17,0,H-0.03,s*(D/2+0.05),k,s*1.05);pcCaja(g,0.16,0.008,D-0.02,s*(W/2+0.06),H-0.02,0,k,0,0,-s*0.75);}
  const e=pcPlano(g,0.36,0.17,0,0.12,D/2+0.0085,pcCara(540,255,(c,w,h)=>{pcPapel(c,w,h,"#ddd6c2");c.fillStyle="#b8402f";c.fillRect(0,0,w,58);pcLetra(c,"FARMACIA",22,46,42,"#f2ecdc",PC_IMP);pcLetra(c,"ANTIBIÓTICOS",22,132,62,"#1f2c30",PC_IMP,w-44);pcLetra(c,"10 cajas",22,204,48,"#46545a",PC_IMP);}),0,0,0.02);e.castShadow=false;
  for(const [x,z,r,a] of [[0.44,0.16,0.7,1],[-0.12,0.42,2.3,0]]){const o=new THREE.Group();ecCajita(o,!!a);o.position.set(x,0.002,z);o.rotation.y=r;o.scale.setScalar(1.25);g.add(o);}
}
// una caja de remedio; abierta, con la tira afuera
function ecCajita(g,abierta){
  pcCaja(g,0.19,0.062,0.11,0,0.031,0,pcMat(0xd9d6ca,0.85));pcPlano(g,0.186,0.107,0,0.0632,0,ecRemedio());
  if(!abierta)return;
  pcCaja(g,0.006,0.055,0.1,0.118,0.03,0,pcMat(0xc9c5b6,0.9),0,0,-0.7);
  pcPlano(g,0.15,0.08,0.2,0.006,0.03,ecMat("tira",()=>pcCara(256,136,(c,w,h)=>{c.fillStyle="#b9bfc1";c.fillRect(0,0,w,h);for(let i=0;i<10;i++){const x=28+(i%5)*50,y=i>4?100:38;c.fillStyle=i<3?"#5e6668":"#b0503c";c.beginPath();c.ellipse(x,y,17,24,0,0,6.3);c.fill();c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.ellipse(x-5,y-8,4,8,0,0,6.3);c.fill();}},{roughness:0.35,metalness:0.3})),-Math.PI/2,0,0.35);
}
// lo que se le cayó en un punto del camino: varias cajas, una abierta y cápsulas sueltas, para que no se confunda con la basura del suelo
function ecReguero(g,i){
  const n=2+i%2,cap=[pcMat(0xc8402c,0.4),pcMat(0xe9e4d4,0.4)];
  for(let k=0;k<n;k++){const o=new THREE.Group(),a=i*1.9+k*2.3;ecCajita(o,k===0);o.position.set(Math.cos(a)*0.17*k,k===2?0.02:0,Math.sin(a)*0.19*k);o.rotation.set(k===2?0.5:0,a*1.7,0);o.scale.setScalar(1.45);g.add(o);}
  for(let k=0;k<11;k++){const a=k*2.4+i,r=0.2+(k*0.071)%0.34,x=Math.cos(a)*r,z=Math.sin(a)*r,q=a*3;for(const s of [0,1])pcTubo(g,0.0085,0.017,x+Math.cos(q)*0.017*s,0.009,z-Math.sin(q)*0.017*s,cap[s],0,q,Math.PI/2,8);}
}
// la caja grande con lo que quedaba: siete
function ecCaja(g){
  const k=pcMat(0x9a7850,0.95),W=0.46,D=0.32,H=0.19;pcCaja(g,W,0.01,D,0,0.006,0,k);
  for(const s of [-1,1]){pcCaja(g,W,H,0.01,0,H/2,s*D/2,k);pcCaja(g,0.01,H,D,s*W/2,H/2,0,k);pcCaja(g,W,0.008,0.13,0,H+0.02,s*(D/2+0.055),k,s*0.5);}
  for(let i=0;i<7;i++){const o=new THREE.Group();ecCajita(o);o.position.set(-0.105+(i%2)*0.205,0.012+(i>>1&1)*0.066+(i>3?0.132:0)*(i<7?0.5:1),i%4<2?-0.075:0.07);if(i===6){o.position.set(0.01,0.145,0);o.rotation.y=0.35;}g.add(o);}
  pcPlano(g,0.2,0.12,0,0.095,D/2+0.0075,pcCara(320,192,(c,w,h)=>{pcPapel(c,w,h,"#d9cfb4");pcLetra(c,"cada 8 horas",24,72,38);pcLetra(c,"1ª ok  2ª ok  3ª ok",24,128,28,"#22305a");pcLetra(c,"4ª",24,170,28,"#7a2c22");}),0,0,-0.03);
}
// mueble de fichas, con sus letras bien grandes. Devuelve el cajón que se abre
function ecArchivador(g,letras){
  const n=(letras.charCodeAt(0)-65)/6|0,v=pcMat([0x5f6b60,0x666d62,0x596459][n%3],0.6,0.4),o=pcMat([0x465046,0x4c544a,0x414b43][n%3],0.6,0.4),m=pcMat(0xa9aba6,0.35,0.8),W=0.62;pcCaja(g,W,1.34,0.42,0,0.67,0,v);ecSombra(g,W,0.44,0.03);
  const ca=pcMat(0xcdbf97,0.95),ox=pcMat(0x5a3a24,0.95); // cada uno con lo suyo encima, y con óxido abajo
  if(n===1)pcCaja(g,0.27,0.17,0.3,0.12,1.426,-0.02,pcMat(0x8f7350,0.95),0,0.12);else if(n!==2)for(let i=0;i<4-n;i++)pcCaja(g,0.3,0.022,0.22,-0.08+i*0.01,1.352+i*0.0225,0,pcMat([0xc2b288,0xd6cba8,0x8a6a4a,0xcdbf97][i],0.95),0,i*0.13-0.2);
  for(let i=0;i<5;i++)pcCaja(g,0.05+((n*7+i*31)%60)/1000,0.02+((n+i*13)%30)/1000,0.002,-0.24+i*0.11,0.03,0.2115,ox);
  const cajon=new THREE.Group();g.add(cajon);
  for(let i=0;i<3;i++){const y=0.25+i*0.42,k=i===2?cajon:g;pcCaja(k,W-0.06,0.385,0.024,0,y,0.218,o);pcTubo(k,0.009,0.18,0,y-0.1,0.25,m,0,0,Math.PI/2,10);for(const s of [-1,1])pcCaja(k,0.014,0.014,0.03,s*0.08,y-0.1,0.238,m);if(i<2){pcCaja(k,0.15,0.07,0.004,0,y+0.06,0.232,m);pcCaja(k,0.13,0.05,0.004,(n+i)%3?0:0.012,y+0.06,0.2345,ca,0,0,(n+i)%3?0:0.12);}}
  pcCaja(cajon,W-0.1,0.2,0.36,0,1.04,0.03,pcMat(0x39413a,0.8,0.3));for(let i=0;i<9;i++)pcCaja(cajon,W-0.14,0.27,0.008,0,1.09,0.17-i*0.034,pcMat([0xcdbf97,0xc2b288,0xd6cba8][i%3],0.95),-0.05);
  pcPlano(cajon,0.42,0.17,0,1.13,0.2315,pcCara(504,204,(c,w,h)=>{pcPapel(c,w,h,"#ece4cc");c.strokeStyle="#3a3228";c.lineWidth=7;c.strokeRect(6,6,w-12,h-12);c.textAlign="center";pcLetra(c,letras,w/2,152,136,"#241d16",PC_IMP,w-50);},{emissive:0xffffff,emissiveIntensity:0.12}),0);
  return cajon;
}
// bidón de plástico moldeado, sin tapa: se ve cuánto queda. Devuelve lo de adentro, que se achica al derramarse
function ecBidon(g){
  const W=0.32,H=0.37,D=0.19,cuerpo=(w,h,d,r)=>{const f=new THREE.Shape(),x=w/2,q=r;f.moveTo(-x+q,0);f.lineTo(x-q,0);f.quadraticCurveTo(x,0,x,q);f.lineTo(x,h-q);f.quadraticCurveTo(x,h,x-q,h);f.lineTo(-x+q,h);f.quadraticCurveTo(-x,h,-x,h-q);f.lineTo(-x,q);f.quadraticCurveTo(-x,0,-x+q,0);
    const G=new THREE.ExtrudeGeometry(f,{depth:d-0.036,bevelEnabled:true,bevelThickness:0.018,bevelSize:0.012,bevelOffset:-0.012,bevelSegments:4,curveSegments:8}).translate(0,0,-(d-0.036)/2),Q=G.attributes.position,U=G.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,(Q.getX(i)+Q.getZ(i)*0.7)/w+0.5,Q.getY(i)/h);return G;};
  const pl=ecMat("plastico",()=>new THREE.MeshStandardMaterial({color:0xa3956a,roughness:0.62,transparent:true,opacity:0.9,depthWrite:false,map:pcUso()})),b=pcMat(0x968858,0.66),so=pcMat(0x3f372a,0.9);
  const liq=pcPone(g,cuerpo(W-0.012,H-0.03,D-0.012,0.036),ecMat("bencina",()=>new THREE.MeshStandardMaterial({color:0x6a2e0c,roughness:0.35,emissive:0x2a1004,emissiveIntensity:0.35})),0,0.006,0);
  pcPone(g,cuerpo(W,H,D,0.042),pl,0,0,0).renderOrder=2;
  // la X hundida de las dos caras, el asa moldeada y el gollete
  for(const s of [-1,1])for(const a of [-1,1])pcTubo(g,0.0065,0.3,0,0.175,s*(D/2-0.001),b,0,0,a*0.86,8);
  const asa=new THREE.CatmullRomCurve3([[-0.125,H-0.02],[-0.122,H+0.045],[-0.09,H+0.075],[0,H+0.077],[0.03,H+0.05],[0.036,H-0.02]].map(([x,y])=>new THREE.Vector3(x,y,0)));pcPone(g,new THREE.TubeGeometry(asa,26,0.0165,10),b,0,0,0);
  pcTubo(g,0.033,0.055,0.105,H+0.018,0,b,0,0,-0.25,22);for(const y of [0.006,0.022])pcTubo(g,0.0365,0.006,0.105+y*0.25,H+0.012+y,0,b,0,0,-0.25,22);pcTubo(g,0.025,0.057,0.106,H+0.0195,0,pcMat(0x15110c,0.9),0,0,-0.25,20);
  // mugre abajo y un chorreado seco desde la boca
  for(const s of [-1,1])pcCaja(g,W-0.07,0.022,0.004,0,0.02,s*(D/2+0.0005),so);
  pcPlano(g,0.18,0.075,-0.02,0.255,D/2+0.0085,pcCara(360,150,(c,w,h)=>{pcPapel(c,w,h,"#d6caa8");pcLetra(c,"PAINEMAL",24,74,56,"#22305a");pcLetra(c,"no botar",24,122,34,"#7a2c22");}),0,0,-0.04);
  return liq;
}
// el cañón manchado y la costra alrededor de donde entró: más ancha hacia la punta, para que asome de la piel
function ecSangre(arma){
  const m=arma.children[0],P=m.geometry.attributes.position,L=0.44;let a=1e9,x=0,y=0,n=0;for(let i=0;i<P.count;i++)a=Math.min(a,P.getZ(i));
  for(let i=0;i<P.count;i++)if(P.getZ(i)<a+0.03){x+=P.getX(i);y+=P.getY(i);n++;}
  const c=new THREE.CylinderGeometry(0.014,0.047,L,18,16,true).rotateX(Math.PI/2),Q=c.attributes.position; // el lado angosto queda hacia la culata
  for(let i=0;i<Q.count;i++){const q=Math.atan2(Q.getY(i),Q.getX(i)),k=1+0.14*Math.sin(q*2+Q.getZ(i)*23)+0.1*Math.sin(q*5-Q.getZ(i)*47);Q.setX(i,Q.getX(i)*k);Q.setY(i,Q.getY(i)*k);}
  c.computeVertexNormals();pcPone(m,c,ecMat("sangre",()=>new THREE.MeshStandardMaterial({color:0x4c0c09,roughness:0.42,side:THREE.DoubleSide})),x/n,y/n,a+L/2);
}
// tablero eléctrico abierto, a la altura del pecho. Devuelve {luz: el piloto, circ: la tarjeta que se saca, bar: las barras que se ponen al rojo}
function ecTablero(g){
  const f=pcMat(0x6d7674,0.55,0.5),n=pcMat(0x232727,0.8),Y=1.34;
  pcCaja(g,0.66,0.88,0.02,0,Y,0.012,f);for(const s of [-1,1]){pcCaja(g,0.02,0.88,0.15,s*0.33,Y,0.085,f);pcCaja(g,0.68,0.02,0.15,0,Y+s*0.44,0.085,f);}
  pcCaja(g,0.62,0.84,0.012,0,Y,0.028,n);pcTubo(g,0.022,2.5,0.2,Y+1.69,0.05,f);for(const y of [0.62,1.5,2.4])pcCaja(g,0.075,0.03,0.05,0.2,Y+y,0.035,f);pcTubo(g,0.022,Y-0.46,-0.18,(Y-0.44)/2,0.05,f);
  const pu=new THREE.Group();pu.position.set(-0.33,Y,0.16);pu.rotation.y=-1.95;g.add(pu);pcCaja(pu,0.66,0.88,0.016,0.33,0,0,f);
  pcPlano(pu,0.24,0.22,0.33,0.12,-0.0095,ecMat("ojo",()=>pcCara(256,234,(c,w,h)=>{c.fillStyle="#6d7674";c.fillRect(0,0,w,h);c.fillStyle="#d8a62c";c.beginPath();c.moveTo(w/2,14);c.lineTo(w-12,h-16);c.lineTo(12,h-16);c.fill();c.fillStyle="#1c1a14";c.beginPath();for(const [i,[x,y]] of [[140,64],[98,140],[126,140],[108,204],[160,122],[132,122],[154,64]].entries())i?c.lineTo(x,y):c.moveTo(x,y);c.fill();})),0,Math.PI);
  const cobre=new THREE.MeshStandardMaterial({color:0xb06a3a,roughness:0.35,metalness:0.8,emissive:0x59b8ff,emissiveIntensity:0});
  for(const x of [-0.2,-0.13,-0.06])pcCaja(g,0.022,0.7,0.014,x,Y,0.05,cobre);
  for(let i=0;i<4;i++)pcCaja(g,0.055,0.11,0.06,0.06+i*0.066,Y+0.3,0.06,pcMat(i===2?0x7a2c22:0x15181a,0.5));
  for(let i=0;i<5;i++)pcTubo(g,0.006,0.24,0.04+i*0.05,Y+0.13,0.05,pcMat([0x8a2f26,0x24508a,0xb8a23a,0x1c1f1e,0x3d6b3f][i],0.7),0.1,0,(i-2)*0.12,8);
  const circ=new THREE.Group();circ.position.set(0.14,Y-0.16,0.055);g.add(circ);pcCaja(circ,0.26,0.3,0.008,0,0,0,pcMat(0x2c6b41,0.6));
  pcPlano(circ,0.25,0.29,0,0,0.0052,ecMat("placa",()=>pcCara(300,348,(c,w,h)=>{c.fillStyle="#2f7547";c.fillRect(0,0,w,h);c.strokeStyle="#7fbf8a";c.lineWidth=3;for(let i=0;i<15;i++){c.beginPath();const x=16+i*19;c.moveTo(x,8);c.lineTo(x,60+(i*37)%120);c.lineTo(x+(i%2?28:-22),110+(i*53)%160);c.lineTo(x+(i%2?28:-22),h-10);c.stroke();}c.fillStyle="#d6b45a";for(let i=0;i<14;i++)c.fillRect(10+i*21,h-22,12,22);},{emissive:0x2f7547,emissiveIntensity:0.18})),0);
  for(const [x,y,w,h] of [[-0.05,0.06,0.08,0.08],[0.07,0.08,0.05,0.05],[0.05,-0.05,0.1,0.04],[-0.07,-0.07,0.04,0.07]])pcCaja(circ,w,h,0.02,x,y,0.014,n);for(let i=0;i<3;i++)pcTubo(circ,0.013,0.035,0.0+i*0.034,0.12,0.02,pcMat(0x9a9c98,0.35,0.7),Math.PI/2);
  const luz=pcTubo(g,0.022,0.02,0.26,Y-0.38,0.05,new THREE.MeshStandardMaterial({color:0x3a1512,emissive:0xff4a30,emissiveIntensity:0}),Math.PI/2);
  return{luz,circ,bar:cobre};
}
