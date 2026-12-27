/* Metrorunners · js/juego/encargos-cosas.js — las cosas de los encargos, modeladas aquí mismo: las cajas de remedio, los muebles de fichas, el bidón sin tapa y los tableros.
   Usa las piezas y los materiales de pendientes-cosas.js. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va antes de encargos-vista.js. */
"use strict";
const _ecMats={};
const ecMat=(k,f)=>_ecMats[k]||(_ecMats[k]=f());
const ecRemedio=()=>ecMat("remedio",()=>pcCara(384,224,(c,w,h)=>{c.fillStyle="#e4e2d8";c.fillRect(0,0,w,h);c.fillStyle="#2f6f8c";c.fillRect(0,0,w,46);c.fillRect(0,h-20,w,20);c.fillStyle="#b8402f";c.fillRect(w-74,62,46,14);c.fillRect(w-58,46,14,46);
  pcLetra(c,"ANTIBIÓTICO",22,116,46,"#1f3038",PC_IMP);pcLetra(c,"500 mg · 21 cápsulas",22,158,28,"#46545a",PC_IMP);c.fillStyle="rgba(90,70,40,.12)";for(let i=0;i<22;i++)c.fillRect((i*83)%w,(i*47)%h,30,5);},{emissive:0xffffff,emissiveIntensity:0.1}));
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
  const v=pcMat(0x5f6b60,0.6,0.4),o=pcMat(0x465046,0.6,0.4),m=pcMat(0xa9aba6,0.35,0.8),W=0.62;pcCaja(g,W,1.34,0.42,0,0.67,0,v);
  const cajon=new THREE.Group();g.add(cajon);
  for(let i=0;i<3;i++){const y=0.25+i*0.42,k=i===2?cajon:g;pcCaja(k,W-0.06,0.385,0.024,0,y,0.218,o);pcTubo(k,0.009,0.18,0,y-0.1,0.25,m,0,0,Math.PI/2,10);for(const s of [-1,1])pcCaja(k,0.014,0.014,0.03,s*0.08,y-0.1,0.238,m);}
  pcCaja(cajon,W-0.1,0.2,0.36,0,1.04,0.03,pcMat(0x39413a,0.8,0.3));for(let i=0;i<9;i++)pcCaja(cajon,W-0.14,0.27,0.008,0,1.09,0.17-i*0.034,pcMat([0xcdbf97,0xc2b288,0xd6cba8][i%3],0.95),-0.05);
  pcPlano(cajon,0.42,0.17,0,1.13,0.2315,pcCara(504,204,(c,w,h)=>{pcPapel(c,w,h,"#ece4cc");c.strokeStyle="#3a3228";c.lineWidth=7;c.strokeRect(6,6,w-12,h-12);c.textAlign="center";pcLetra(c,letras,w/2,152,136,"#241d16",PC_IMP,w-50);},{emissive:0xffffff,emissiveIntensity:0.12}),0);
  return cajon;
}
// bidón de plástico, sin tapa: se ve cuánto queda. Devuelve lo de adentro, que se achica al derramarse
function ecBidon(g){
  const pl=ecMat("plastico",()=>new THREE.MeshStandardMaterial({color:0xd9cfae,roughness:0.42,transparent:true,opacity:0.5,depthWrite:false})),b=pcMat(0xc4b98f,0.55),W=0.31,H=0.35,D=0.19;
  const liq=pcPone(g,new THREE.BoxGeometry(W-0.03,H-0.03,D-0.03).translate(0,(H-0.03)/2,0),ecMat("bencina",()=>new THREE.MeshStandardMaterial({color:0xb5551c,roughness:0.25,emissive:0x5a2408,emissiveIntensity:0.5})),0,0.018,0);
  pcCaja(g,W,H,D,0,H/2,0,pl).renderOrder=2;for(const s of [-1,1])for(const z of [-1,1])pcCaja(g,0.022,H,0.022,s*(W/2-0.008),H/2,z*(D/2-0.008),b);
  for(const y of [0.01,H])pcCaja(g,W+0.006,0.02,D+0.006,0,y,0,b);
  pcCaja(g,0.17,0.028,0.034,-0.035,H+0.075,0,b);for(const x of [-0.11,0.04])pcCaja(g,0.028,0.075,0.034,x,H+0.04,0,b);
  pcTubo(g,0.031,0.05,0.112,H+0.03,0,b,0,0,-0.25,20);pcTubo(g,0.023,0.052,0.113,H+0.0315,0,pcMat(0x15110c,0.9),0,0,-0.25,20);
  pcPlano(g,0.17,0.066,-0.01,0.2,D/2+0.0035,pcCara(340,132,(c,w,h)=>{pcPapel(c,w,h,"#ddd2b2");pcLetra(c,"PAINEMAL",24,64,50,"#22305a");pcLetra(c,"no botar",24,108,30,"#7a2c22");}),0,0,-0.04);
  return liq;
}
// tablero eléctrico abierto, a la altura del pecho. Devuelve {luz: el piloto, circ: la tarjeta que se saca, bar: las barras que se ponen al rojo}
function ecTablero(g){
  const f=pcMat(0x6d7674,0.55,0.5),n=pcMat(0x232727,0.8),Y=1.34;
  pcCaja(g,0.66,0.88,0.02,0,Y,0.012,f);for(const s of [-1,1]){pcCaja(g,0.02,0.88,0.15,s*0.33,Y,0.085,f);pcCaja(g,0.68,0.02,0.15,0,Y+s*0.44,0.085,f);}
  pcCaja(g,0.62,0.84,0.012,0,Y,0.028,n);pcTubo(g,0.022,1.1,0.2,Y+0.98,0.05,f);pcTubo(g,0.022,Y-0.46,-0.18,(Y-0.44)/2,0.05,f);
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
