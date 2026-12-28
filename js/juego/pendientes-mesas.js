/* Metrorunners · js/juego/pendientes-mesas.js — de dónde sale lo de otros tres de «Lo pendiente»: la mesa baja del jardín con el delantal de Rosa, el carro de cocina de Jorge y el banco donde Iván
   arreglaba teléfonos. Cada mueble deja libre el medio, donde está la cosa. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va después de pendientes-muebles.js, y se suma a PO_MUEBLE. */
"use strict";
// cubierta de esquinas redondas, con su dibujo entero arriba
function pnCubierta(g,w,d,h,r,y,mat){
  const s=new THREE.Shape(),a=w/2-0.006,b=d/2-0.006;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-1.5708,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,1.5708);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,1.5708,3.1416);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,3.1416,4.7124);
  const G=new THREE.ExtrudeGeometry(s,{depth:h-0.012,bevelEnabled:true,bevelSize:0.006,bevelThickness:0.006,bevelSegments:3,curveSegments:10}),P=G.attributes.position,U=G.attributes.uv;
  for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/w+0.5,P.getY(i)/d+0.5);return pcPone(g,G,mat,0,y-h+0.006,0,-1.5708);
}
const pnGrano=(c,w,h,n,o="rgba(30,24,16,.07)",l="rgba(255,250,230,.06)")=>{for(let i=0;i<n;i++){c.fillStyle=i%2?o:l;c.fillRect((i*97.3)%w,(i*61.7)%h,2+i%5,1+i%2);}};
const pnMancha=(c,x,y,r,col,k)=>{const q=c.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,`rgba(${col},${k})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2);};
// dibujos hechos por niños, con lápiz de cera y ya desteñidos. n: cuál de los cuatro
const pnDibujo=n=>plMat("dibujo"+n,()=>pcCara(420,300,(c,w,h)=>{pcPapel(c,w,h,n?"#cfc6ad":"#d6ceb6");c.lineCap=c.lineJoin="round";c.lineWidth=6;const L=(t,P)=>{c.strokeStyle=t;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();},O=(t,x,y,r)=>{c.strokeStyle=t;c.beginPath();c.ellipse(x,y,r,r*1.08,0.2,0,6.5);c.stroke();};c.globalAlpha=0.72;
    const G=(t,x,y,k)=>{O(t,x,y,15*k);L(t,[[x,y+16*k],[x+2,y+58*k]]);L(t,[[x-20*k,y+30*k],[x+22*k,y+34*k]]);L(t,[[x-14*k,y+92*k],[x+2,y+58*k],[x+16*k,y+90*k]]);};
    if(n===2){L("#5a6e3c",[[210,250],[206,150]]);L("#4a3a2a",[[204,250],[202,150]]);for(let i=0;i<7;i++)O("#5a6e3c",206+Math.cos(i*0.9)*46,104+Math.sin(i*0.9)*32,24);for(let i=0;i<5;i++)O("#7c3a30",180+(i*37)%70,84+(i*29)%50,6);L("#3c5a70",[[20,60],[60,50],[96,62]]);G("#8a6a28",330,158,0.9);}
    else if(n===3){O("#4a3a2a",150,170,54);O("#4a3a2a",238,120,34);L("#4a3a2a",[[214,98],[216,66],[236,88]]);L("#4a3a2a",[[242,88],[262,64],[264,100]]);for(const x of [112,140,170,194])L("#4a3a2a",[[x,216],[x,260]]);L("#4a3a2a",[[98,150],[60,110],[66,70]]);L("#5a6e3c",[[14,264],[404,262]]);pcLetra(c,"MI GATO",270,240,34,"#7c3a30",PC_IMP);}
    else if(n){G("#4a3a5a",90,90,1.35);for(let i=0;i<4;i++)G(["#7c3a30","#3c5a70","#5a6e3c","#8a6a28"][i],168+i*56,146,0.72);L("#5a6e3c",[[14,226],[120,232],[260,224],[404,232]]);pcLetra(c,"TIA ROSA",36,276,34,"#4a3a5a",PC_IMP);}
    else{L("#7c3a30",[[90,226],[90,130],[160,76],[232,130],[230,226],[90,226]]);L("#7c3a30",[[90,130],[232,130]]);L("#3c5a70",[[146,226],[146,176],[178,176],[178,226]]);O("#9a7430",338,70,28);for(let i=0;i<8;i++)L("#9a7430",[[338+Math.cos(i*0.8)*40,70+Math.sin(i*0.8)*40],[338+Math.cos(i*0.8)*58,70+Math.sin(i*0.8)*56]]);G("#3c5a70",310,150,0.9);}}));
// silla de niño. del: con el delantal cuadrillé colgado del respaldo
function pnSillita(g,x,z,r,del){
  const m=pcMat(0x9c7a50,0.8),o=pcMat(0x7c5e3c,0.85);
  const S=poGrupo(g,x,0,z,r);ecSombra(S,0.32,0.32);const sy=0.31;pnCubierta(S,0.31,0.3,0.018,0.05,sy,plMat("asiento",()=>pcCara(300,300,(c,w,h)=>{c.fillStyle="#a58255";c.fillRect(0,0,w,h);for(let i=0;i<90;i++){c.fillStyle=i%2?"rgba(70,44,22,.12)":"rgba(230,200,150,.08)";c.fillRect(0,(i*53.3)%h,w,1+i%3);}pnMancha(c,150,160,120,"220,200,160",0.2);pnMancha(c,40,40,80,"50,32,18",0.35);pnMancha(c,270,250,80,"50,32,18",0.3);},{roughness:0.6})));for(const x of [-1,1]){poPalo(S,[x*0.135,0,0.13],[x*0.12,sy-0.015,0.11],0.0135,o,12);poPalo(S,[x*0.14,0,-0.15],[x*0.125,0.6,-0.15],0.0135,o,12);}
  pcCaja(S,0.29,0.085,0.016,0,0.55,-0.15,m);pcCaja(S,0.26,0.035,0.014,0,0.43,-0.15,m);for(const z of [-0.14,0.12])poPalo(S,[-0.128,0.14,z],[0.128,0.14,z],0.008,o,8);
  if(!del)return;
  const n=30,l=30,F=new THREE.PlaneGeometry(1,1,n,l),V=F.attributes.position;for(let i=0;i<V.count;i++){const u=V.getX(i),v=0.5-V.getY(i),t=v*0.62-0.13,ca=Math.max(0,t),w=0.2+Math.min(1,ca/0.3)*0.09,p=Math.sin(u*26+Math.sin(u*8))*0.013*Math.min(1,ca/0.2); // t<0: lo que cuelga por detrás
    V.setXYZ(i,u*w+Math.sin(v*9)*0.004,t<0?0.606+t*0.98:0.606-Math.max(0,t-0.012)*0.985,-0.15+(t<0?-0.018-Math.max(0,0.012+t)*0.4:0.016+Math.min(1,t/0.05)*0.004+p));}F.computeVertexNormals();
  pcPone(S,F,pcCara(512,512,(c,w,h)=>{c.fillStyle="#b9b7a4";c.fillRect(0,0,w,h);const k=w/22;c.fillStyle="rgba(56,92,78,.5)";for(let i=0;i<22;i+=2){c.fillRect(i*k,0,k,h);c.fillRect(0,i*k,w,k);}pnGrano(c,w,h,3000);c.fillStyle="rgba(46,74,64,.55)";c.fillRect(150,318,212,5);c.strokeStyle="rgba(46,74,64,.6)";c.lineWidth=4;c.strokeRect(150,318,212,130);c.fillStyle="#cfc7ae";c.fillRect(196,190,132,44);c.textAlign="center";pcLetra(c,"Tía Rosa",262,222,28,"#7c3a30");pnMancha(c,120,440,110,"74,56,34",0.3);},{roughness:1,side:THREE.DoubleSide}),0,0,0);
}
/* ---- Rosa: la mesa baja, la silla con su delantal, los lápices y los dibujos que no se llevaron ---- */
function pnParvulo(g){
  const m=pcMat(0x9c7a50,0.8),o=pcMat(0x7c5e3c,0.85),W=1.0,D=0.58,Y=0.54;ecSombra(g,W,D);
  pnCubierta(g,W,D,0.028,0.09,Y,pcCara(1024,594,(c,w,h)=>{c.fillStyle="#a9a487";c.fillRect(0,0,w,h);pnGrano(c,w,h,5200);
    for(const [x,y,r,k] of [[180,420,150,.2],[820,160,190,.18],[520,300,240,.1],[930,520,120,.26]])pnMancha(c,x,y,r,"70,52,30",k);
    c.lineCap="round";["#7c3a30","#3c5a70","#4e6a3c","#8a6a28"].forEach((t,k)=>{c.strokeStyle=t;c.globalAlpha=0.5;c.lineWidth=4;c.beginPath();for(let i=0;i<26;i++)c.lineTo([130,800,700,240][k]+Math.cos(i*1.9+k)*(16+i),[130,470,110,500][k]+Math.sin(i*2.3)*(10+i*0.7));c.stroke();});c.globalAlpha=1; // rayones de lápiz de cera
    c.strokeStyle="rgba(60,46,28,.35)";c.lineWidth=3;for(const [x,y] of [[640,450],[330,120]]){c.beginPath();c.arc(x,y,34,0.4,5.7);c.stroke();}},{roughness:0.62}));
  pcCaja(g,W-0.16,0.055,0.018,0,Y-0.055,D/2-0.07,o);pcCaja(g,W-0.16,0.055,0.018,0,Y-0.055,-D/2+0.07,o);for(const s of [-1,1])pcCaja(g,0.018,0.055,D-0.15,s*(W/2-0.08),Y-0.055,0,o);
  for(const x of [-1,1])for(const z of [-1,1])poPalo(g,[x*(W/2-0.045),0,z*(D/2-0.045)],[x*(W/2-0.09),Y-0.03,z*(D/2-0.08)],0.02,m,14);
  // el tarro con lápices y los que quedaron sueltos
  const col=[0xa04a3c,0x4f7892,0x748c4e,0xb98d3c,0x8a6480,0x596064],a=pcMat(0xb9b6a8,0.5,0.25);
  const lapiz=(G,l,k)=>{pcTubo(G,0.0042,l,0,l/2,0,pcMat(col[k%6],0.55),0,0,0,6);pcPone(G,new THREE.ConeGeometry(0.0042,0.014,6),pcMat(0xb99a6c,0.8),0,l+0.007,0);};
  plTorno(g,[[0,0.003],[0.036,0],[0.037,0.004],[0.036,0.1],[0.038,0.102],[0.034,0.102],[0.033,0.008],[0,0.006]],a,-0.36,Y,-0.15);
  for(let i=0;i<9;i++){const L=poGrupo(g,-0.36+Math.cos(i*2.4)*0.017,Y+0.008,-0.15+Math.sin(i*2.4)*0.017);L.rotation.set(Math.sin(i*2.4)*0.2,0,-Math.cos(i*2.4)*0.2);lapiz(L,0.12+pmAzar(i)*0.045,i);}
  for(const [x,z,r,k,l] of [[0.28,0.18,0.5,0,0.13],[0.36,0.14,2.1,1,0.09],[-0.26,0.21,1.2,3,0.12],[-0.2,0.16,-0.3,2,0.07]]){const L=poGrupo(g,x,Y+0.0045,z);L.rotation.set(1.5708,0,r);lapiz(L,l,k);}
  // dos dibujos hechos por niños, con lápiz de cera y ya desteñidos
  for(const [x,z,r,n] of [[0.32,-0.12,-0.24,1],[-0.33,0.06,0.3,0]])pcPone(g,new THREE.PlaneGeometry(0.25,0.18),pnDibujo(n),x,Y+0.002+n*0.001,z,-1.5708,0,r).castShadow=false;
  pnSillita(g,0.74,0.2,-0.75,1);
}
/* ---- Jorge: el carro de la cocina, con el fondo abajo y los tarros grandes al lado del cajón ---- */
function pnCarro(g){
  const f=pcMat(0x9a9d9b,0.36,0.8),m=pcMat(0x8d6b45,0.86),n=pcMat(0x1f2122,0.8),W=1.16,D=0.54,Y=0.46;ecSombra(g,W,D);
  for(let i=0;i<5;i++)pcCaja(g,W-0.05,0.02,D/5-0.006,0,Y-0.01,-D/2+D/10+i*D/5,m);for(const s of [-1,1]){pcCaja(g,W,0.035,0.025,0,Y-0.02,s*(D/2+0.008),f);pcCaja(g,0.025,0.035,D,s*(W/2-0.008),Y-0.02,0,f);}
  for(let i=0;i<11;i++)poPalo(g,[-W/2+0.06+i*(W-0.12)/10,0.155,-D/2+0.03],[-W/2+0.06+i*(W-0.12)/10,0.155,D/2-0.03],0.005,f,8);for(const s of [-1,1])poPalo(g,[-W/2+0.02,0.15,s*(D/2-0.03)],[W/2-0.02,0.15,s*(D/2-0.03)],0.009,f,10);
  for(const x of [-1,1])for(const z of [-1,1]){const X=x*(W/2-0.03),Z=z*(D/2-0.03);pcTubo(g,0.0135,Y-0.12,X,(Y-0.03+0.09)/2,Z,f);pcCaja(g,0.036,0.05,0.045,X,0.082,Z,f);pcTubo(g,0.036,0.024,X+0.012,0.037,Z,n,0,0,1.5708,22);pcTubo(g,0.014,0.027,X+0.012,0.037,Z,f,0,0,1.5708,14);}
  poLinea(g,[[-W/2+0.03,Y-0.03,-D/2+0.04],[-W/2+0.01,Y+0.3,-D/2+0.04],[-W/2-0.05,Y+0.46,-D/2+0.05],[-W/2-0.1,Y+0.5,-D/2+0.12],[-W/2-0.1,Y+0.5,D/2-0.12],[-W/2-0.05,Y+0.46,D/2-0.05],[-W/2+0.01,Y+0.3,D/2-0.04],[-W/2+0.03,Y-0.03,D/2-0.04]],0.0125,f,70); // el manubrio
  // abajo: el fondo de aluminio con su tapa, y un saco de harina a medio usar
  const al=plMat("fondo",()=>pcCara(512,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,"#b4b6b0");q.addColorStop(0.7,"#a6a8a0");q.addColorStop(1,"#7a7466");c.fillStyle=q;c.fillRect(0,0,w,h);for(let i=0;i<150;i++){c.fillStyle=i%2?"rgba(40,40,38,.09)":"rgba(235,236,230,.1)";c.fillRect(0,(i*37.7)%h,w,1);}for(let i=0;i<9;i++)pnMancha(c,(i*173)%w,h-20,60,"32,24,16",0.4);},{roughness:0.45,metalness:0.2}));
  plTorno(g,[[0,0.002],[0.17,0],[0.182,0.012],[0.184,0.18],[0.192,0.186],[0.184,0.19]],al,-0.22,0.162,0,40);plTorno(g,[[0.19,0.19],[0.176,0.197],[0.07,0.211],[0,0.214]],al,-0.22,0.162,0,40);pcTubo(g,0.02,0.018,-0.22,0.384,0,n,0,0,0,16);for(const s of [-1,1])poLinea(g,[[-0.22-0.05,0.3,s*0.178],[-0.22-0.045,0.3,s*0.222],[-0.22+0.045,0.3,s*0.222],[-0.22+0.05,0.3,s*0.178]],0.007,f,20);
  const H=new THREE.SphereGeometry(1,34,22),V=H.attributes.position;for(let i=0;i<V.count;i++){const p=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),x=p(V.getX(i),0.55),y=p(V.getY(i),0.8),z=p(V.getZ(i),0.55);V.setXYZ(i,x*0.17+Math.sin(z*7+y*3)*0.004,(y+1)*0.075+Math.sin(x*6+z*4)*0.005*(y+1),z*0.2+Math.sin(x*8)*0.004);}H.computeVertexNormals();
  {const U=H.attributes.uv;for(let i=0;i<V.count;i++)U.setXY(i,V.getX(i)/0.36+0.5,0.5-V.getZ(i)/0.42);}
  pcPone(g,H,pcCara(420,490,(c,w,h)=>{c.fillStyle="#b3a88c";c.fillRect(0,0,w,h);pnGrano(c,w,h,3600);for(let y=0;y<h;y+=5){c.fillStyle="rgba(50,40,24,.07)";c.fillRect(0,y,w,1.5);}c.textAlign="center";pcLetra(c,"HARINA",w/2,250,70,"rgba(60,64,84,.8)",PC_IMP);pcLetra(c,"25 KG",w/2,310,40,"rgba(60,64,84,.7)",PC_IMP);},{roughness:0.98}),0.27,0.162,0,0,0.06,0);
  // arriba: dos tarros de los grandes; el cucharón cuelga del manubrio
  const k=pcMat(0xb6b7ae,0.42,0.2),tarro=(x,z,t,q0,r)=>{plSombra(g,0.17,0.17,x,Y,z);pcTubo(g,0.078,0.175,x,Y+0.0885,z,pcCara(512,240,(c,w,h)=>{c.fillStyle="#b0b1a9";c.fillRect(0,0,w,h);c.fillStyle=q0;c.fillRect(0,22,w,h-44);c.fillStyle="#d6ccb0";c.fillRect(0,78,w,84);c.textAlign="center";for(const j of [128,384]){pcLetra(c,t,j,128,40,"#33281c",PC_IMP,132);pcLetra(c,"3 KG",j,154,20,"#5a2a20",PC_IMP);}pnGrano(c,w,h,1200);for(let i=0;i<9;i++)pnMancha(c,(i*131)%w,i%2?h:0,34,"96,54,26",0.5);},{roughness:0.5,metalness:0.05}),0,r,0,32);pcTubo(g,0.074,0.004,x,Y+0.176,z,k,0,0,0,32);for(const R of [0.03,0.055])pcPone(g,new THREE.TorusGeometry(R,0.0016,6,28),k,x,Y+0.178,z,1.5708);pcPone(g,new THREE.TorusGeometry(0.077,0.003,8,32),k,x,Y+0.176,z,1.5708);};
  tarro(0.45,-0.12,"TOMATE","#6e2a22",-0.9);tarro(0.44,0.08,"POROTOS","#6a5426",-1.25);
  {const C=poGrupo(g,-W/2-0.1,Y+0.488,0.06);C.rotation.x=0.06;pcPone(C,new THREE.TorusGeometry(0.014,0.003,6,16,4.4),f,0,0,0,0,0,1.2);pcCaja(C,0.013,0.27,0.003,0,-0.145,0,f);pcPone(C,new THREE.SphereGeometry(0.042,20,12,0,6.2832,1.5708,1.5708),plMat("cucharon",()=>new THREE.MeshStandardMaterial({color:0x9a9d9b,roughness:0.36,metalness:0.8,side:THREE.DoubleSide,map:pcUso()})),0,-0.275,0.035);}
}
/* ---- Iván: el banco del técnico, con los teléfonos abiertos y el suyo al final ---- */
function pnTecnico(g){
  const m=pcMat(0x96724c,0.7),f=pcMat(0x565b5d,0.55,0.5),a=pcMat(0xa9aba6,0.32,0.85),n=pcMat(0x1b1d1f,0.5,0.2),W=1.24,D=0.6,Y=0.78;ecSombra(g,W,D);
  pcCaja(g,W,0.036,D,0,Y-0.018,0,m);for(const x of [-1,1]){for(const z of [-1,1])pcCaja(g,0.035,Y-0.036,0.035,x*(W/2-0.05),(Y-0.036)/2,z*(D/2-0.05),f);pcCaja(g,0.03,0.03,D-0.13,x*(W/2-0.05),0.16,0,f);}pcCaja(g,W-0.13,0.03,0.03,0,0.16,-D/2+0.05,f);pcCaja(g,W-0.13,0.05,0.02,0,Y-0.065,D/2-0.05,f);
  // el paño de trabajo, con su cuadrícula y las quemaduras del cautín
  pcCaja(g,0.62,0.004,0.4,0.06,Y+0.002,0.06,n);pcPlano(g,0.612,0.392,0.06,Y+0.0048,0.06,pcCara(1024,656,(c,w,h)=>{c.fillStyle="#83999c";c.fillRect(0,0,w,h);c.strokeStyle="rgba(226,234,232,.3)";c.lineWidth=2;for(let i=1;i<16;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.stroke();if(i<11){c.beginPath();c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke();}}pnGrano(c,w,h,4200);for(const [x,y,r,k] of [[820,150,26,.8],[770,210,16,.7],[260,480,20,.6],[500,330,210,.16]])pnMancha(c,x,y,r,"24,18,12",k);},{roughness:0.9})).castShadow=false;
  const y=Y+0.0055,pl=(w,h,F)=>pcCara(w,h,F,{roughness:0.5}),placa=pl(160,340,(c,w,h)=>{c.fillStyle="#3f7a5a";c.fillRect(0,0,w,h);for(let i=0;i<46;i++){c.fillStyle=["#23282a","#c4c6c0","#c09c40","#3a4144"][i%4];c.fillRect(8+(i*47.3)%(w-40),8+(i*71.9)%(h-34),8+i%5*6,6+i%4*6);}c.strokeStyle="rgba(170,150,80,.6)";c.lineWidth=1.5;for(let i=0;i<14;i++){c.beginPath();c.moveTo((i*31)%w,0);c.lineTo((i*31)%w,h*pmAzar(i));c.stroke();}}),
    bat=pl(120,220,(c,w,h)=>{c.fillStyle="#5a6064";c.fillRect(0,0,w,h);c.fillStyle="#d2cfba";c.fillRect(12,14,w-24,60);pcLetra(c,"3.7 V",20,54,30,"#26282a",PC_IMP);pcLetra(c,"Li-ion",16,120,24,"#d2cfba",PC_IMP);}),rota=pl(160,340,(c,w,h)=>{const q0=c.createLinearGradient(0,0,w,h);q0.addColorStop(0,"#46545c");q0.addColorStop(0.5,"#262e33");q0.addColorStop(1,"#1b2125");c.fillStyle=q0;c.fillRect(0,0,w,h);c.strokeStyle="rgba(226,236,240,.85)";for(let i=0;i<13;i++){c.lineWidth=1+i%3*0.6;c.beginPath();c.moveTo(48,96);let r=0,q=i*0.485;for(let k=0;k<5;k++){r+=30+pmAzar(i*5+k)*46;q+=(pmAzar(i+k*3)-0.5)*0.24;c.lineTo(48+Math.cos(q)*r,96+Math.sin(q)*r);}c.stroke();}for(const R of [26,58])for(let i=0;i<13;i++){c.lineWidth=1;c.beginPath();c.moveTo(48+Math.cos(i*0.485)*R,96+Math.sin(i*0.485)*R);c.lineTo(48+Math.cos((i+1)*0.485)*(R+6),96+Math.sin((i+1)*0.485)*(R+6));c.stroke();}});
  // tres abiertos: la carcasa con la placa y la batería, y la pantalla quebrada al lado
  const abierto=(x,z,r,c,q)=>{const T=poGrupo(g,x,y,z,r);pcCaja(T,0.08,0.009,0.16,0,0.0025,0,pcMat(c,0.45,0.3));pcCaja(T,0.069,0.001,0.149,0,0.0073,0,n);pcPlano(T,0.03,0.142,-0.017,0.0086,0,placa);if(q)pcPone(T,new THREE.BoxGeometry(0.033,0.004,0.084),bat,0.016,0.0098,-0.008);for(let i=0;i<4;i++)pcTubo(T,0.0018,0.0014,(i%2?1:-1)*0.034,0.0082,(i>1?1:-1)*0.073,a,0,0,0,8);};
  abierto(-0.18,-0.03,0.12,0xb4b4ac,1);abierto(0.26,0.12,-0.2,0x6d7f8c,0);abierto(0.27,-0.075,1.45,0xa04a42,1);
  for(const [x,z,r] of [[-0.165,0.17,1.3],[0.165,0.2,0.3]]){const P=poGrupo(g,x,y,z,r);pcCaja(P,0.075,0.0035,0.153,0,0.0016,0,a);pcPlano(P,0.069,0.147,0,0.0038,0,rota);}pcPone(g,new THREE.BoxGeometry(0.033,0.004,0.084),bat,0.345,y+0.002,0.17,0,0.5);
  // el suyo queda al medio, enchufado a una batería, con su papel
  poLinea(g,[[0.02,y+0.007,-0.1],[0.0,y+0.006,-0.15],[-0.07,y+0.005,-0.17],[-0.12,y+0.012,-0.185]],0.0022,n,30);pcCaja(g,0.075,0.024,0.13,-0.16,y+0.012,-0.19,pcMat(0x2b2e31,0.4,0.3),0,0.35,0);
  {const o=pcPone(g,new THREE.PlaneGeometry(0.085,0.075),pcCara(256,226,(c,w,h)=>{pcPapel(c,w,h,"#c9b765");c.textAlign="center";pcLetra(c,"El mío,",w/2,90,48,"#2a2c44");pcLetra(c,"al final",w/2,154,48,"#2a2c44");}),0.12,y+0.002,0.03,-1.5708,0,-0.16);o.castShadow=false;}
  // destornilladores en su base, las pinzas y el platillo con tornillos
  {const B=poGrupo(g,0.46,Y,0.14,-0.35);pcCaja(B,0.075,0.03,0.17,0,0.015,0,f);for(let i=0;i<5;i++){const z=-0.064+i*0.032;pcTubo(B,0.0022,0.05,0,0.05,z,a,0,0,0,8);pcTubo(B,0.0068,0.07,0,0.108,z,pcMat([0x7c3a30,0x3c5a70,0x9a7430,0x3f5a44,0x33383a][i],0.45),0,0,0,12);}}
  plTorno(g,[[0,0.002],[0.034,0],[0.04,0.012],[0.037,0.012],[0.032,0.004],[0,0.004]],a,-0.31,Y,0.17);for(let i=0;i<16;i++)pcTubo(g,0.0016,0.005,-0.31+Math.cos(i*2.4)*0.005*Math.sqrt(i)*1.4,Y+0.007,0.17+Math.sin(i*2.4)*0.005*Math.sqrt(i)*1.4,a,1.2,i,0,6);for(const s of [-1,1])poLinea(g,[[0.09,y+0.004,0.16],[0.09+s*0.006,y+0.006,0.2],[0.09+s*0.001,y+0.003,0.245]],0.0016,a,10);
  // el cautín en su resorte, y la caja que lo calienta, apagada
  {const E=poGrupo(g,0.45,Y,-0.17,-0.3);plSombra(E,0.17,0.15,0,0,0);pcCaja(E,0.15,0.105,0.12,0,0.056,0,pcMat(0x3a4a58,0.5,0.2));pcCaja(E,0.13,0.082,0.004,0,0.056,0.0605,n);pcTubo(E,0.016,0.012,0.035,0.05,0.067,a,1.5708,0,0,20);pcCaja(E,0.002,0.013,0.004,0.035,0.057,0.0745,n);pcCaja(E,0.05,0.022,0.003,-0.028,0.074,0.0635,pcMat(0x20302a,0.25));
    const P=[];for(let i=0;i<=90;i++){const t=i/90,q=t*6.2832*8;P.push([0.15+Math.cos(q)*0.014,0.035+t*0.1+Math.sin(q)*0.004,Math.sin(q)*0.014+t*0.02]);}poLinea(E,P,0.0014,a,260);pcCaja(E,0.055,0.012,0.09,0.15,0.006,0.005,f);poPalo(E,[0.15,0.05,0.004],[0.151,0.125,0.019],0.003,a,8);poPalo(E,[0.151,0.125,0.019],[0.153,0.215,0.036],0.0085,pcMat(0x2f5a6a,0.6),14);poLinea(E,[[0.153,0.215,0.036],[0.158,0.25,0.03],[0.13,0.2,-0.06],[0.08,0.06,-0.1],[0,0.03,-0.075]],0.003,n,40);}
  // la cajonera de repuestos, con un cajón afuera
  {const K=poGrupo(g,-0.41,Y,-0.17,0.12),w=0.3,h=0.3,d=0.15;plSombra(K,w,d,0,0,0);pcCaja(K,w,h,d,0,h/2,0,pcMat(0x39424a,0.6,0.15));const t=["TORN.","FLEX","PANT.","BAT.","PINES","MIC","CÁM.","BOTÓN","VIDRIO","PARL.","CHIP","CABLE","SIM","TAPAS","OTROS","PEGAM."],q=pcMat(0x7f8b88,0.32,0.05);
    const E=pcCara(512,512,(c,W2,H2)=>{c.fillStyle="#a9a48c";c.fillRect(0,0,W2,H2);c.textAlign="center";t.forEach((s,i)=>pcLetra(c,s,64+(i%4)*128,80+(i>>2)*128,34,"#2a2622",PC_IMP,110));pnGrano(c,W2,H2,900);},{roughness:0.9});
    for(let i=0;i<16;i++){const X=-w/2+0.04+(i%4)*0.0733,Z=d/2+(i===6?0.055:0.004),V=h-0.043-(i>>2)*0.0715;pcCaja(K,0.066,0.06,i===6?0.11:0.012,X,V,Z-(i===6?0.05:0),q);const e=new THREE.PlaneGeometry(0.044,0.018),U=e.attributes.uv;for(let k=0;k<4;k++)U.setXY(k,((i%4)+0.07+U.getX(k)*0.86)/4,1-((i>>2)+0.76-U.getY(k)*0.36)/4);pcPone(K,e,E,X,V-0.008,Z+0.0068);pcCaja(K,0.026,0.006,0.008,X,V+0.016,Z+0.008,f);}
    // encima, los que esperaban dueño, cada uno con su papelito
    for(let i=0;i<4;i++){const T=poGrupo(K,-0.095+i*0.06,h+0.001,0.0,0.05-i*0.04);T.rotation.x=-0.16;pcCaja(T,0.011,0.14,0.07,0,0.07,0,pcMat([0x23262a,0x8f8f8a,0x3c4a58,0x6e2f2c][i],0.4,0.3));pcCaja(T,0.0135,0.026,0.04,0,0.139,0.01,pcMat(0xc4b88f,0.95));}}
  // la lupa con luz, de brazo largo, corrida a la derecha y vuelta hacia el paño
  {const v=pcMat(0xb3b3a4,0.5,0.1);pcCaja(g,0.05,0.045,0.05,0.3,Y+0.02,-0.265,f);for(const s of [-1,1]){poPalo(g,[0.3+s*0.011,Y+0.04,-0.265],[0.42+s*0.011,Y+0.3,-0.275],0.0055,v);poPalo(g,[0.42+s*0.011,Y+0.3,-0.275],[0.3+s*0.011,Y+0.42,-0.13],0.0055,v);}pcTubo(g,0.016,0.045,0.42,Y+0.3,-0.275,f,0,0,1.5708,16);pcTubo(g,0.013,0.04,0.3,Y+0.42,-0.13,f,0,0,1.5708,16);
    const L=poGrupo(g,0.27,Y+0.385,-0.04);L.rotation.set(0.5,0,0.1);pcPone(L,new THREE.TorusGeometry(0.078,0.017,14,40),v,0,0,0,1.5708).scale.z=1.25;pcTubo(L,0.066,0.004,0,0,0,poVidrio(),0,0,0,32).castShadow=false;pcPone(L,new THREE.TorusGeometry(0.07,0.006,8,40),pcMat(0xd9d6c6,0.4),0,-0.017,0,1.5708);}
}
Object.assign(PO_MUEBLE,{parvulo:pnParvulo,carro:pnCarro,tecnico:pnTecnico});
