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
// mueble de fichas de lata esmaltada, con sus letras en el tarjetero. nombres: los apellidos que asoman en las pestañas del cajón que se abre. Devuelve ese cajón
const ecLata=(g,w,h,d,x,y,z,m,rx,ry,rz)=>pcPone(g,new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
const ecEsmalte=n=>ecMat("esmalte"+n,()=>pcCara(512,360,(c,w,h)=>{ // un frente de cajón: gastado donde va la mano y picado abajo
  c.fillStyle=["#8d988a","#969a88","#83918a"][n];c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=i%2?"rgba(26,32,26,.06)":"rgba(226,232,220,.05)";c.fillRect((i*97.3)%w,(i*61.7)%h,1+i%3,1+i%2);}
  pnMancha(c,w/2,h*0.72,130,"48,42,32",0.42);pnMancha(c,40,h-20,110,"70,46,26",0.4);pnMancha(c,w-60,20,100,"40,40,32",0.3);
  const q=c.createLinearGradient(0,h-70,0,h);q.addColorStop(0,"rgba(58,42,26,0)");q.addColorStop(1,"rgba(58,42,26,.5)");c.fillStyle=q;c.fillRect(0,h-70,w,70);
  for(let i=0;i<70;i++){const x=(i*173.7+n*91)%w,y=i%3?h-3-(i*7)%26:(i*61.3)%h,r=1.5+(i*5)%7;c.fillStyle=i%2?"#5d3a22":"#7c5030";c.beginPath();c.ellipse(x,y,r*1.4,r*0.7,i,0,6.3);c.fill();}
  for(let i=0;i<26;i++){c.save();c.translate((i*131.9+n*57)%w,(i*83.3)%h);c.rotate(-0.5+(i%5)*0.25);c.fillStyle=i%3?"rgba(214,220,208,.4)":"rgba(44,38,28,.45)";c.fillRect(0,0,12+(i*17)%60,1.2);c.restore();}
  c.strokeStyle="rgba(28,30,24,.55)";c.lineWidth=5;c.strokeRect(2,2,w-4,h-4);c.strokeStyle="rgba(232,238,226,.28)";c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);
},{roughness:0.52,metalness:0.12}));
const ecPestana=(t,i)=>ecMat("pest"+t,()=>pcCara(256,72,(c,w,h)=>{c.fillStyle=["#cdb988","#b9c2b4","#c9a98c"][i%3];c.fillRect(0,0,w,h);c.fillStyle="#e3dcc6";c.fillRect(10,10,w-20,h-20);pcLetra(c,t,18,55,50,"#22284a",undefined,w-40);}));
function ecArchivador(g,letras,nombres){
  const n=(letras.charCodeAt(0)-65)/6|0,W=0.62,H=1.34,F=0.205,v=pcMat([0x7d887b,0x868a79,0x73817a][n%3],0.55,0.12),e=ecEsmalte(n%3),cr=pcMat(0xa9aba6,0.35,0.3),os=pcMat(0x23261f,0.9);ecSombra(g,W,0.44,0.03);
  // la lata: costados, tapa, espalda y zócalo hundido; adentro, oscuro
  for(const s of [-1,1])ecLata(g,0.014,H-0.05,0.41,s*(W/2-0.007),0.05+(H-0.05)/2,0,v);ecLata(g,W,0.016,0.412,0,H-0.008,0,v);ecLata(g,W,H-0.05,0.01,0,0.05+(H-0.05)/2,-0.2,v);ecLata(g,W-0.05,0.05,0.36,0,0.025,-0.01,os);ecLata(g,W-0.03,H-0.08,0.01,0,0.7,0.17,os);
  const cajon=new THREE.Group();g.add(cajon);
  for(let i=0;i<3;i++){const y=0.265+i*0.425,k=i===2?cajon:g,z=F+(i===(n+1)%2?0.012:0); // uno quedó mal cerrado
    ecLata(k,W-0.036,0.41,0.016,0,y,z,[v,v,v,v,e,v]);
    // tirador de fierro con sus dos bases, y la chapa
    const t=y-0.105;poLinea(k,[[-0.085,t,z+0.006],[-0.082,t-0.002,z+0.034],[-0.05,t-0.004,z+0.04],[0.05,t-0.004,z+0.04],[0.082,t-0.002,z+0.034],[0.085,t,z+0.006]],0.0065,cr,20);for(const s of [-1,1])ecLata(k,0.03,0.024,0.004,s*0.085,t,z+0.01,cr);
    if(i<2){const T=poGrupo(k,(n+i)%3?0:0.012,y+0.06,z+0.009);T.rotation.z=(n+i)%3?0:0.09;ecLata(T,0.15,0.068,0.004,0,0,0,cr);pcPlano(T,0.132,0.05,0,0,0.0026,ecMat("ano"+i+n%2,()=>pcCara(264,100,(c,w,h)=>{pcPapel(c,w,h,"#d8ceb0");c.textAlign="center";pcLetra(c,["2016 y antes","2017 – 2018"][i],w/2,64,38,"#2f2a22",undefined,w-24);})),0).castShadow=false;}}
  pcTubo(g,0.011,0.012,W/2-0.06,H-0.05,F+0.012,cr,Math.PI/2,0,0,16);
  // el cajón de verdad: sus costados y las carpetas colgadas, cada una con su pestaña
  for(const s of [-1,1])ecLata(cajon,0.006,0.2,0.36,s*(W/2-0.04),1.03,0.015,v);ecLata(cajon,W-0.08,0.006,0.36,0,0.93,0.015,os);
  const N=nombres||[],C=[0xb9a26c,0xc4b081,0xa9b0a0,0xb08e6c];
  for(let i=0;i<13;i++){const z=0.182-i*0.0262,h=0.325+(i*7%5)*0.003,r=-0.05-(i*5%4)*0.022,o=poGrupo(cajon,((i*3)%4-1.5)*0.003,0.945,z);o.rotation.x=r;ecLata(o,W-0.1,h,0.0022,0,h/2,0,pcMat(C[(i*3+n)%4],0.95));ecLata(o,W-0.125,h-0.006,0.006,0,h/2-0.004,-0.0045,pcMat(0xd6cfba,0.95));
    if(i%2===0){const x=-0.15+(i/2%3)*0.15;ecLata(o,0.146,0.044,0.0022,x,h+0.019,0,pcMat(C[(i*3+n)%4],0.95));if(N.length)pcPlano(o,0.14,0.0395,x,h+0.019,0.0016,ecPestana(N[i/2%N.length],i/2),0).castShadow=false;}}
  // las letras, en su tarjetero
  const T=poGrupo(cajon,0,1.185,F+0.009);for(const [w,h,x,y] of [[0.37,0.009,0,-0.082],[0.37,0.009,0,0.082],[0.009,0.17,-0.182,0],[0.009,0.17,0.182,0]])ecLata(T,w,h,0.008,x,y,0.002,cr);
  pcPlano(T,0.356,0.156,0,0,0.0015,pcCara(712,312,(c,w,h)=>{pcPapel(c,w,h,"#e4dbc0");pnMancha(c,w*0.8,h*0.2,150,"120,84,44",0.3);c.textAlign="center";pcLetra(c,letras,w/2,196,176,"#1f1a15",PC_IMP,w-70);pcLetra(c,"PACIENTES · URGENCIAS",w/2,276,40,"#7a2c22",PC_IMP);},{emissive:0xffffff,emissiveIntensity:0.07}),0).castShadow=false;
  // lo que quedó encima: carpetas a medio guardar, o una caja de archivo
  if(n===1){const c=poGrupo(g,0.1,H,-0.03,0.12),k=pcMat(0xa1845c,0.95);ecLata(c,0.29,0.2,0.27,0,0.1,0,k);ecLata(c,0.302,0.05,0.282,0,0.182,0,pcMat(0x937650,0.95));for(const s of [-1,1])pcTubo(c,0.022,0.004,0,0.1,s*0.136,os,Math.PI/2,0,0,18);pcPlano(c,0.17,0.06,0,0.045,0.1356,ecMat("altas",()=>pcCara(340,120,(c,w,h)=>{pcPapel(c,w,h,"#ddd4bc");c.textAlign="center";pcLetra(c,"ALTAS 2019",w/2,78,50,"#22284a",undefined,w-30);})),0,0,0.02).castShadow=false;plSombra(g,0.3,0.28,0.1,H,-0.03,0.12);}
  else if(n!==2){plSombra(g,0.33,0.25,-0.08,H,0.01);for(let i=0;i<6-n;i++){const o=poGrupo(g,-0.08+((i*7)%5-2)*0.008,H+0.004+i*0.0125,0.01,i*0.17-0.35);ecLata(o,0.32,0.0022,0.235,0,0,0,pcMat(C[i%4],0.95));ecLata(o,0.306,0.007,0.222,0.004,0.0046,0.003,pcMat(0xd9d2be,0.95));ecLata(o,0.32,0.0018,0.235,0.002,0.0092,0,pcMat(C[i%4],0.95),0,0,0.008);}}
  return cajon;
}
// bidón de plástico rojo, sin tapa, con el nombre pintado a brocha y una mirilla por donde se ve cuánto queda. Devuelve la bencina de la mirilla, que se achica al derramarse
function ecBidon(g){
  const W=0.32,H=0.37,D=0.19,cuerpo=(w,h,d,r,k)=>{const f=new THREE.Shape(),x=w/2,q=r;f.moveTo(-x+q,0);f.lineTo(x-q,0);f.quadraticCurveTo(x,0,x,q);f.lineTo(x,h-q);f.quadraticCurveTo(x,h,x-q,h);f.lineTo(-x+q,h);f.quadraticCurveTo(-x,h,-x,h-q);f.lineTo(-x,q);f.quadraticCurveTo(-x,0,-x+q,0);
    const G=new THREE.ExtrudeGeometry(f,{depth:d-k*2,bevelEnabled:true,bevelThickness:k,bevelSize:k*0.7,bevelOffset:-k*0.7,bevelSegments:4,curveSegments:8}).translate(0,0,-(d-k*2)/2),Q=G.attributes.position,U=G.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,(Q.getX(i)+Q.getZ(i)*0.7)/w+0.5,Q.getY(i)/h);return G;};
  const pl=ecMat("rojo",()=>pcCara(512,512,(c,w,h)=>{ // desteñido por el sol arriba, con raspones y polvo abajo
    const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,"#9a5444");q.addColorStop(0.35,"#8a3b2b");q.addColorStop(0.8,"#7a2f21");q.addColorStop(1,"#5a3626");c.fillStyle=q;c.fillRect(0,0,w,h);
    for(let i=0;i<26;i++)pnMancha(c,(i*137.3)%w,(i*89.1)%h,30+(i*17)%70,i%2?"40,22,14":"176,120,98",0.13);
    for(let i=0;i<120;i++){c.save();c.translate((i*173.7)%w,(i*61.3)%h);c.rotate(i*1.7);c.fillStyle=i%3?"rgba(206,150,130,.3)":"rgba(48,20,12,.3)";c.fillRect(0,0,5+(i*13)%34,0.8+i%2);c.restore();}
  },{roughness:0.58})),b=pcMat(0x7d3323,0.6),so=pcMat(0x33241c,0.95),F=D/2;
  pcPone(g,cuerpo(W,H,D,0.05,0.022),pl,0,0,0);pcPone(g,cuerpo(W+0.007,H+0.004,0.007,0.052,0.002),b,0,-0.001,0); // y la costura del molde
  // el marco en relieve de cada cara, con la X atrás
  for(const s of [-1,1]){const z=s*(F-0.001);for(const y of [0.045,0.318])pcTubo(g,0.006,0.19,-0.035,y,z,b,0,0,Math.PI/2,8);for(const x of [-0.13,0.06])pcTubo(g,0.006,0.273,x,0.1815,z,b,0,0,0,8);}
  for(const a of [-1,1])pcTubo(g,0.0062,0.325,-0.035,0.1815,-F+0.001,b,0,0,a*0.6,8);
  const asa=new THREE.CatmullRomCurve3([[-0.128,H-0.02],[-0.124,H+0.04],[-0.098,H+0.066],[-0.045,H+0.071],[0.008,H+0.066],[0.03,H+0.04],[0.036,H-0.02]].map(([x,y])=>new THREE.Vector3(x,y,0)));pcPone(g,new THREE.TubeGeometry(asa,26,0.0165,10),b,0,0,0);
  for(const x of [-0.127,0.035])plTorno(g,[[0.03,-0.012],[0.029,0.002],[0.021,0.012],[0.0172,0.03],[0.0165,0.036]],b,x,H,0,18); // donde nace del cuerpo
  for(const x of [-0.075,-0.055,-0.035,-0.015])pcPone(g,new THREE.TorusGeometry(0.0172,0.0016,6,16),b,x,H+0.0705,0,0,Math.PI/2);
  pcTubo(g,0.033,0.055,0.105,H+0.018,0,b,0,0,-0.25,22);for(const y of [0.006,0.022])pcTubo(g,0.0365,0.006,0.105+y*0.25,H+0.012+y,0,b,0,0,-0.25,22);pcTubo(g,0.025,0.057,0.106,H+0.0195,0,pcMat(0x15110c,0.9),0,0,-0.25,20);
  // la mirilla de las dos caras, con sus litros
  const liq=new THREE.Group();liq.position.y=0.05;g.add(liq);
  const am=ecMat("bencina",()=>pcCara(48,384,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,0);q.addColorStop(0,"#5a2f0e");q.addColorStop(0.28,"#b87424");q.addColorStop(0.45,"#dba656");q.addColorStop(0.62,"#b06a1e");q.addColorStop(1,"#4a250b");c.fillStyle=q;c.fillRect(0,0,w,h);const o=c.createLinearGradient(0,0,0,h);o.addColorStop(0,"rgba(255,214,150,.5)");o.addColorStop(0.025,"rgba(40,18,4,.35)");o.addColorStop(0.1,"rgba(40,18,4,0)");o.addColorStop(1,"rgba(30,12,2,.3)");c.fillStyle=o;c.fillRect(0,0,w,h);},{roughness:0.18,emissive:0x9a5a18,emissiveIntensity:0.14})),va=ecMat("mirilla",()=>pcCara(64,512,(c,w,h)=>{c.fillStyle="#7f745c";c.fillRect(0,0,w,h);const q=c.createLinearGradient(0,0,w,0);q.addColorStop(0,"rgba(40,28,16,.6)");q.addColorStop(0.35,"rgba(40,28,16,.05)");q.addColorStop(1,"rgba(40,28,16,.45)");c.fillStyle=q;c.fillRect(0,0,w,h);},{roughness:0.35}));
  const nu=ecMat("litros",()=>pcCara(80,560,(c,w,h)=>{for(let i=1;i<=4;i++){const y=h*(1-i/4)+(i===4?22:0);c.fillStyle="#e2d6bc";c.fillRect(0,Math.min(h-6,y+(i===4?-20:0)),26,6);pcLetra(c,String(i*5),32,y+14,36,"#e2d6bc",PC_IMP);}},{transparent:true,depthWrite:false}));
  for(const s of [-1,1]){pcCaja(g,0.03,0.268,0.004,0.092,0.18,s*F,so);const m=pcPlano(g,0.022,0.26,0.092,0.18,s*(F+0.0026),va,0,s<0?Math.PI:0);m.castShadow=false;pcCaja(liq,0.022,0.26,0.003,0.092,0.13,s*(F+0.0022),am).castShadow=false;const n=pcPlano(g,0.036,0.26,0.092+0.034,0.18,s*(F+0.0012),nu,0,s<0?Math.PI:0);n.castShadow=false;}
  // mugre abajo, y el nombre pintado a brocha
  for(const s of [-1,1])pcCaja(g,W-0.09,0.018,0.003,0,0.018,s*(F-0.003),so);
  pcPlano(g,0.182,0.13,-0.035,0.2,F+0.0014,ecMat("painemal",()=>pcCara(546,390,(c,w,h)=>{
    for(let k=0;k<3;k++){c.globalAlpha=0.75;c.save();c.scale(1,1.5);pcLetra(c,"PAINEMAL",14+k*3,126+k,122,"#e6dcc2","Impact,'Arial Narrow Bold','Arial Black',sans-serif",w-34);c.restore();}pcLetra(c,"no botar",120,292,78,"#ddd2b6",undefined,w-200);c.globalAlpha=1;
    for(const [x,l] of [[88,44],[330,30],[462,66]]){c.fillStyle="rgba(221,210,182,.8)";c.fillRect(x,186,7,l);c.beginPath();c.arc(x+3.5,186+l,5,0,6.3);c.fill();} // lo que chorreó
    c.globalCompositeOperation="destination-out";for(let i=0;i<260;i++){c.fillStyle=`rgba(0,0,0,${0.12+i%4*0.14})`;c.beginPath();c.ellipse((i*137.3)%w,(i*89.7)%h,2+(i*7)%13,1+i%3,i,0,6.3);c.fill();} // gastado
  },{transparent:true,depthWrite:false})),0,0,0.03).castShadow=false;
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
// tablero eléctrico abierto, a la altura del pecho. Se lee sin letras: la aguja del voltímetro sube con la corriente, y la luz roja o la verde dicen si se puede meter la mano.
// Devuelve {luz: la roja, lista: la verde, circ: la tarjeta que se saca, bar: las barras, fondo: la plancha que se alumbra con el arco, aguja, arcos: los chispazos}
function ecTablero(g){
  const f=pcMat(0x98a29e,0.6,0.3),n=pcMat(0x232727,0.8),Y=1.34,cl=pcMat(0x9b9d96,0.45,0.25),L=(e,c)=>new THREE.MeshStandardMaterial({color:c,roughness:0.3,emissive:e,emissiveIntensity:0});
  pcCaja(g,0.66,0.88,0.02,0,Y,0.012,f);for(const s of [-1,1]){pcCaja(g,0.02,0.88,0.15,s*0.33,Y,0.085,f);pcCaja(g,0.68,0.02,0.15,0,Y+s*0.44,0.085,f);}
  const fondo=new THREE.MeshStandardMaterial({color:0x7b847e,roughness:0.6,metalness:0.15,map:pcUso(),emissive:0x6fb4ff,emissiveIntensity:0});pcCaja(g,0.62,0.84,0.012,0,Y,0.028,fondo);
  pcTubo(g,0.022,2.5,0.2,Y+1.69,0.05,f);for(const y of [0.62,1.5,2.4])pcCaja(g,0.075,0.03,0.05,0.2,Y+y,0.035,f);pcTubo(g,0.022,Y-0.46,-0.18,(Y-0.44)/2,0.05,f);
  const pu=new THREE.Group();pu.position.set(-0.33,Y,0.16);pu.rotation.y=-1.95;g.add(pu);pcCaja(pu,0.66,0.88,0.016,0.33,0,0,f);
  pcPlano(pu,0.24,0.22,0.33,0.16,-0.0095,ecMat("ojo",()=>pcCara(256,234,(c,w,h)=>{c.fillStyle="#7d8784";c.fillRect(0,0,w,h);c.fillStyle="#d8a62c";c.beginPath();c.moveTo(w/2,14);c.lineTo(w-12,h-16);c.lineTo(12,h-16);c.fill();c.fillStyle="#1c1a14";c.beginPath();for(const [i,[x,y]] of [[140,64],[98,140],[126,140],[108,204],[160,122],[132,122],[154,64]].entries())i?c.lineTo(x,y):c.moveTo(x,y);c.fill();})),0,Math.PI);
  pcPlano(pu,0.26,0.3,0.34,-0.18,-0.0098,ecMat("plano",()=>pcCara(390,450,(c,w,h)=>{pcPapel(c,w,h,"#cfc6ab");c.strokeStyle="#33405a";c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(60+i*36,30);c.lineTo(60+i*36,250);c.stroke();}for(let i=0;i<4;i++){const y=70+i*52;c.beginPath();c.moveTo(60+i%3*36,y);c.lineTo(210,y);c.lineTo(232,y-14);c.moveTo(240,y);c.lineTo(330,y);c.stroke();c.strokeRect(330,y-14,28,28);c.beginPath();c.arc(60+i%3*36,y,6,0,6.3);c.fillStyle="#33405a";c.fill();}
    for(const [i,t] of ["1  luces","2  portón","3  prensa","4  oficina"].entries())pcLetra(c,t,46,300+i*38,30,"#2a241c");},{})),0,Math.PI,0.02).castShadow=false;
  // las tres barras de cobre sobre sus aisladores, y los cables que les llegan de abajo
  const cobre=new THREE.MeshStandardMaterial({color:0xa8663a,roughness:0.42,metalness:0.25,map:pcUso(),emissive:0x59b8ff,emissiveIntensity:0}),po=pcMat(0x8f8674,0.3),X=[-0.235,-0.165,-0.095];
  for(const [i,x] of X.entries()){pcCaja(g,0.026,0.47,0.008,x,Y-0.095,0.078,cobre);for(const y of [0.1,-0.095,-0.29]){for(const [r,h,z] of [[0.017,0.012,0.04],[0.013,0.012,0.052],[0.017,0.01,0.064]])pcTubo(g,r,h,x,Y+y,z,po,Math.PI/2,0,0,16);pcTubo(g,0.0075,0.008,x,Y+y,0.086,cl,Math.PI/2,0,0,6);}
    poLinea(g,[[x,Y-0.31,0.085],[x,Y-0.35,0.092],[x*0.6-0.07,Y-0.39,0.08],[-0.18+i*0.008,Y-0.45,0.055]],0.0085,pcMat([0x1c1f1e,0x8a2f26,0x24508a][i],0.65),20);}
  // el voltímetro y las dos luces
  const vo=poGrupo(g,-0.2,Y+0.285,0.04);pcTubo(vo,0.082,0.04,0,0,0,n,Math.PI/2,0,0,34);
  pcPlano(vo,0.146,0.146,0,0,0.0206,ecMat("volt",()=>pcCara(300,300,(c,w)=>{c.beginPath();c.arc(150,150,148,0,6.3);c.clip();c.fillStyle="#d6cfba";c.fillRect(0,0,w,w);c.lineWidth=16;c.strokeStyle="#a5372a";c.beginPath();c.arc(150,176,104,-1.05,-0.5);c.stroke();c.strokeStyle="#2b241b";for(let i=0;i<=10;i++){const a=-2.64+i*0.214;c.lineWidth=i%5?3:7;c.beginPath();c.moveTo(150+Math.cos(a)*116,176+Math.sin(a)*116);c.lineTo(150+Math.cos(a)*(i%5?100:90),176+Math.sin(a)*(i%5?100:90));c.stroke();}c.textAlign="center";pcLetra(c,"V",150,250,52,"#2b241b",PC_IMP);},{transparent:true})),0).castShadow=false;
  const aguja=poGrupo(vo,0,-0.0127,0.024);pcCaja(aguja,0.0032,0.058,0.0015,0,0.024,0,pcMat(0x1b1714,0.6));pcTubo(aguja,0.007,0.004,0,0,0,n,Math.PI/2,0,0,14);aguja.rotation.z=1.07;
  const lamp=(y,m)=>{pcTubo(g,0.023,0.016,-0.075,Y+y,0.042,cl,Math.PI/2,0,0,20);const o=pcPone(g,ecMat("ampolla",()=>new THREE.SphereGeometry(0.0175,16,8,0,6.3,0,1.6)),m,-0.075,Y+y,0.049,Math.PI/2);return o;},luz=lamp(0.325,L(0xff3a20,0x5a1c14)),lista=lamp(0.25,L(0x5dff7a,0x1f4a28));
  // los automáticos en su riel, con sus palancas, y un cable de cada uno hasta la regleta
  pcCaja(g,0.27,0.035,0.012,0.155,Y+0.285,0.042,cl);for(let i=0;i<5;i++){const x=0.055+i*0.05;pcCaja(g,0.046,0.125,0.05,x,Y+0.285,0.066,pcMat(0xaaa592,0.6));pcCaja(g,0.03,0.045,0.01,x,Y+0.285,0.094,n);pcCaja(g,0.014,0.026,0.018,x,Y+0.285+(i===3?-0.012:0.012),0.102,pcMat(i===3?0x8a2f26:0x2f3532,0.5),i===3?0.4:-0.4);
    poLinea(g,[[x,Y+0.222,0.066],[x,Y+0.185,0.082],[x*0.9+0.012,Y+0.12,0.074+i%2*0.01],[0.05+i*0.044,Y+0.045,0.062],[0.05+i*0.044,Y+0.01,0.062]],0.0048,pcMat([0x8a2f26,0x24508a,0xb8a23a,0x1c1f1e,0x3d6b3f][i],0.7),22);}
  pcCaja(g,0.25,0.028,0.03,0.14,Y-0.36,0.05,pcMat(0x2b2f2e,0.7));for(let i=0;i<8;i++)pcTubo(g,0.0055,0.006,0.035+i*0.03,Y-0.36,0.067,cl,Math.PI/2,0,0,8);
  const circ=new THREE.Group();circ.position.set(0.14,Y-0.16,0.055);g.add(circ);pcCaja(circ,0.26,0.3,0.008,0,0,0,pcMat(0x2c6b41,0.6));
  pcPlano(circ,0.25,0.29,0,0,0.0052,ecMat("placa",()=>pcCara(300,348,(c,w,h)=>{c.fillStyle="#2c4a34";c.fillRect(0,0,w,h);for(let i=0;i<9;i++)pnMancha(c,(i*97)%w,(i*151)%h,40+i*7,"120,104,78",0.3);c.strokeStyle="#5a7d5c";c.lineWidth=2.5;for(let i=0;i<15;i++){c.beginPath();const x=16+i*19;c.moveTo(x,8);c.lineTo(x,60+(i*37)%120);c.lineTo(x+(i%2?28:-22),110+(i*53)%160);c.lineTo(x+(i%2?28:-22),h-10);c.stroke();}c.fillStyle="#b89a50";for(let i=0;i<14;i++)c.fillRect(10+i*21,h-22,12,22);},{emissive:0x2f7547,emissiveIntensity:0.12})),0);
  for(const [x,y,w,h] of [[-0.05,0.06,0.08,0.08],[0.07,0.08,0.05,0.05],[0.05,-0.05,0.1,0.04],[-0.07,-0.07,0.04,0.07]])pcCaja(circ,w,h,0.02,x,y,0.014,n);for(let i=0;i<3;i++)pcTubo(circ,0.013,0.035,0.0+i*0.034,0.12,0.02,cl,Math.PI/2);for(const a of [-1,1])for(const b of [-1,1])pcTubo(circ,0.006,0.012,a*0.118,b*0.138,0.006,cl,Math.PI/2,0,0,8);
  // los chispazos, de barra en barra, con su resplandor
  const re=ecMat("resplandor",()=>{const c=document.createElement("canvas");c.width=c.height=96;const x=c.getContext("2d"),q=x.createRadialGradient(48,48,1,48,48,47);q.addColorStop(0,"rgba(150,205,255,.95)");q.addColorStop(0.25,"rgba(90,160,255,.4)");q.addColorStop(1,"rgba(60,120,255,0)");x.fillStyle=q;x.fillRect(0,0,96,96);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});}),ch=ecMat("arco",()=>new THREE.MeshBasicMaterial({color:0xd6ecff})),arcos=[[0,1,0.02],[1,2,-0.17],[0,1,-0.24],[1,2,0.06]].map(([a,b,y],i)=>{const P=[];for(let k=0;k<=7;k++){const t=k/7;P.push([X[a]+0.012+(X[b]-X[a]-0.024)*t,Y+y+Math.sin(k*2.7+i*1.9)*0.02*Math.sin(t*3.14)+t*0.012,0.086+Math.sin(t*3.14)*0.02]);}
    const o=new THREE.Group(),l=pcPlano(o,0.2,0.2,(X[a]+X[b])/2,Y+y,0.1,re,0);l.castShadow=l.receiveShadow=false;for(let k=0;k<7;k++)poPalo(o,P[k],P[k+1],0.0015,ch,5).castShadow=false;o.visible=false;g.add(o);return o;});
  return{luz,lista,circ,bar:cobre,fondo,aguja,arcos};
}
