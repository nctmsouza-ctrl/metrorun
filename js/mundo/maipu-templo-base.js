/* Metrorunners · js/mundo/maipu-templo-base.js — el Templo Votivo de Maipú a escala real: medidas, materiales y piezas.
   Planta del plano publicado (10,9 px por metro): tvK(px,py) lleva un punto del plano a metros locales [u,v], con u desde el
   fondo del ábside hacia la fachada (oriente) y v desde el eje hacia el norte. Las alturas h parten del piso de la nave.
   El templo es simétrico: cada pieza se escribe una vez y tvAmbos la repite espejada. El dibujo va a mallas propias
   (TVB, por zona y material) y los choques, aparte, en cajas simples. Script clásico: el orden de carga importa. */
"use strict";
const TV_X=-863.3,TV_Z=30,TV_S=0.15,TV_P=4.05,TV_T=TV_P-1.76; // fondo del ábside, eje, suelo del recinto, piso del templo, terraza baja
const TV_C=14.77; // centro (u) de todos los arcos del abanico
const tvK=(x,y)=>[(x-17)/10.9,(759-y)/10.9];
const tvR=(R,a)=>[TV_C+R*Math.cos(a),R*Math.sin(a)];
let TVS=1,TVMUNDO=false,TVZ="ext"; // lado (1 norte, -1 sur), coordenadas del mundo directas, zona de dibujo
const tvW=p=>TVMUNDO?[p[0],p[2],p[1]]:[TV_X+p[0],TV_P+p[2],TV_Z-p[1]*TVS]; // [u,v,h] o [x,z,y] → mundo [x,y,z]
function tvAmbos(f){const s=TVS;for(const k of [1,-1]){TVS=k;f(k);}TVS=s;}
function tvMundo(f){const a=TVMUNDO;TVMUNDO=true;f();TVMUNDO=a;}
function tvZona(z,f){const a=TVZ;TVZ=z;f();TVZ=a;}
/* ---- registro de piezas macizas para el chequeo de "nada atravesado" (tools/templo-chequeo.js lo enciende) ---- */
let TVREG=null,TVGRUPO="";
function tvPieza(n,f){const a=TVGRUPO;TVGRUPO=n;f();TVGRUPO=a;}
function tvReg(P,y0,y1,extra){if(TVREG&&y1-y0>0.02)TVREG.push(Object.assign({g:TVGRUPO,P,y0,y1},extra));} // P: polígono en mundo [[x,z],...]
/* ---- colores ---- */
const TVC={SIL:0xd2c6aa,SI2:0xbdb095,CRE:0xdccfb2,CR2:0xc9bb9c,GRI:0x8f9496,ZOC:0x7f8a90,COB:0x6f9a8c,CO2:0x527a70,LAD:0x9c5a42,MAI:0xb39c70,MET:0x2c2a28,MAD:0x6e4a2c,MA2:0x8c6238,
  OSC:0x14161a,PIS:0xa59f92,PI2:0x8c877b,BLA:0xcfcabf,PAS:0x59663a,TIE:0x5c4c38,BRO:0x54503c,VER:0x3f6652,AMA:0xc8a038};
/* ---- materiales propios ---- */
const TVM={},TV_ESC={SIL:1/7.2,LIS:1/3,COB:1/3.2,LAD:1/1.6,MAI:1/4,MAD:1/1.6,PIS:1/3.2,ART:1/4,MET:1/2,VID:1/2,PAS:1/4,OSC:1,HOJ:1/2};
const TV_NIEBLA=0.8; // la mole del templo nunca se pierde del todo en la niebla: se adivina desde la plaza
// de día se oscurece con la distancia: su cara en sombra quedaba del gris justo de la bruma y se borraba
function tvNiebla(m,k){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <fog_fragment>",
  "#ifdef USE_FOG\n float fF=1.0-exp(-fogDensity*fogDensity*fogDepth*fogDepth);fF=min(fF,"+k.toFixed(2)+");\n gl_FragColor.rgb*=1.-.55*fF*smoothstep(.15,.35,fogColor.g);\n gl_FragColor.rgb=nieMundo(gl_FragColor.rgb,fogColor,fF,fogDensity,vNieB);\n#endif");if(acabadoVa(m))acabadoSombrea(s,true);};m.customProgramCacheKey=()=>"tvn"+k+(acabadoVa(m)?"|acabado":"");return m;}
function tvMateriales(){
  if(SIN_DIBUJO||TVM.SIL)return;pzMateriales();
  const R=aRand(9041),r=(a,b)=>a+(b-a)*R(),g=pzGris;
  const manchas=(x,S,n)=>{for(let i=0;i<n;i++){const d=r(20,110),v=R()<0.6?70:235,a=r(0.03,0.09),px=R()*S,py=R()*S;for(const ox of [-S,0,S])for(const oy of [-S,0,S]){
    const q=x.createRadialGradient(px+ox,py+oy,1,px+ox,py+oy,d);q.addColorStop(0,g(v,a));q.addColorStop(1,g(v,0));x.fillStyle=q;x.fillRect(px+ox-d,py+oy-d,d*2,d*2);}}};
  const grano=(x,S,n)=>{for(let i=0;i<n;i++){x.fillStyle=g(R()<0.5?60:240,r(0.05,0.18));x.fillRect(R()*S,R()*S,r(1,2.6),r(1,2.6));}};
  // hormigón exterior: juntas rectangulares desiguales, como sillares (7,2 m por lado)
  TVM.SIL=pzTex(1024,(x,S)=>{x.fillStyle=g(206);x.fillRect(0,0,S,S);const H=[0,0.16,0.27,0.43,0.55,0.71,0.82,1];
    for(let j=0;j+1<H.length;j++){let u=0;while(u<1){let w=[0.12,0.17,0.23,0.29][R()*4|0];if(u+w>0.9)w=1-u;x.fillStyle=g(r(188,222)|0,0.85);x.fillRect(u*S,H[j]*S,w*S,(H[j+1]-H[j])*S);x.fillStyle=g(92,0.8);x.fillRect(u*S,H[j]*S,2.5,(H[j+1]-H[j])*S);u+=w;}
      x.fillStyle=g(96,0.8);x.fillRect(0,H[j]*S,S,2.5);}
    manchas(x,S,110);for(let i=0;i<120;i++){x.fillStyle=g(58,r(0.02,0.08));x.fillRect(R()*S,R()*S*0.7,r(2,12),r(80,420));}grano(x,S,16000);},{strength:2,roMin:0.55,roMax:0.95,env:0.8,ns:0.8});
  edificioGrano(TVM.SIL.map,"hormigon",3,0.7);
  TVM.LIS=MATB.PZ_HOR.clone();if(window.TXSV)TXSV.mat(TVM.LIS,"PZ_HOR");
  // cobre: bandas verticales con junta alzada cada 53 cm y un traslape transversal (3,2 m por lado)
  TVM.COB=pzTex(512,(x,S)=>{x.fillStyle=g(188);x.fillRect(0,0,S,S);const n=6,t=S/n;for(let i=0;i<n;i++){x.fillStyle=g(r(168,212)|0);x.fillRect(i*t,0,t,S);const y=r(0.1,0.9)*S;x.fillStyle=g(90,0.7);x.fillRect(i*t,y,t,3);
      x.fillStyle=g(245,0.9);x.fillRect(i*t-1,0,4,S);x.fillStyle=g(60,0.8);x.fillRect(i*t+3,0,3,S);for(let k=0;k<16;k++){x.fillStyle=g(R()<0.5?110:232,r(0.05,0.2));x.fillRect(i*t+r(4,t-10),r(0,S*0.7),r(2,9),r(40,220));}}grano(x,S,6000);},
    {strength:2.6,roMin:0.36,roMax:0.8,env:1.1,ns:0.9});TVM.COB.metalness=0.25;
  TVM.LAD=pzTex(512,(x,S)=>{x.fillStyle=g(196);x.fillRect(0,0,S,S);const n=20,h=S/n;for(let j=0;j<n;j++){let u=-(j%2)*32;while(u<S){x.fillStyle=g(r(120,206)|0);x.fillRect(u+2,j*h+2,60,h-4);if(R()<0.07){x.fillStyle=g(46,0.8);x.fillRect(u+2,j*h+2,60,h-4);}u+=64;}}
    manchas(x,S,36);grano(x,S,7000);},{strength:3.6,roMin:0.6,roMax:0.98,env:0.7,ns:1.2});
  // maicillo: gravilla fina apisonada con huellas
  TVM.MAI=pzTex(512,(x,S)=>{x.fillStyle=g(190);x.fillRect(0,0,S,S);for(let i=0;i<22000;i++){x.fillStyle=g(r(130,240)|0,r(0.2,0.7));x.fillRect(R()*S,R()*S,r(1,2.6),r(1,2.6));}manchas(x,S,60);},{strength:1.6,roMin:0.5,roMax:0.95,puddles:0.22,env:0.9,ns:0.7});
  TVM.MAD=pzTex(512,(x,S)=>{const n=8,t=S/n;for(let i=0;i<n;i++){x.fillStyle=g(r(150,214)|0);x.fillRect(i*t,0,t,S);for(let k=0;k<26;k++){x.fillStyle=g(R()<0.6?84:236,r(0.05,0.2));x.fillRect(i*t+R()*t,0,r(1,2.4),S);}x.fillStyle=g(40,0.9);x.fillRect(i*t,0,2.5,S);}manchas(x,S,14);},
    {strength:2,roMin:0.4,roMax:0.8,env:0.8});
  TVM.PIS=pzTex(512,(x,S)=>{x.fillStyle=g(112);x.fillRect(0,0,S,S);const n=4,t=S/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=g(r(176,214)|0);x.fillRect(i*t+1.5,j*t+1.5,t-3,t-3);}manchas(x,S,40);grano(x,S,8000);},{strength:1.6,roMin:0.28,roMax:0.8,env:1.1,ns:0.7});
  // artesonado: cuadrícula de 1 m con el fondo hundido (4 m por lado)
  TVM.ART=pzTex(512,(x,S)=>{x.fillStyle=g(206);x.fillRect(0,0,S,S);const n=4,t=S/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=g(120);x.fillRect(i*t+13,j*t+13,t-26,t-26);x.fillStyle=g(r(160,190)|0);x.fillRect(i*t+20,j*t+20,t-34,t-34);}manchas(x,S,40);grano(x,S,5000);},
    {strength:3,roMin:0.6,roMax:0.95,env:0.6,ns:1.1});
  [TVM.MET,TVM.REJ]=[THREE.FrontSide,THREE.DoubleSide].map(side=>metalViejo(new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.55,metalness:0.5,envMapIntensity:1,side}),1/TV_ESC.MET));
  TVM.OSC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.25,metalness:0.2,envMapIntensity:1.3});
  // vitral de dalle de verre: trozos gruesos de vidrio en una red de cemento; brilla apenas, como si entrara luz de afuera
  {const S=1024,c=mkCanvas(S,S),x=c.getContext("2d"),e=mkCanvas(S,S),y=e.getContext("2d");x.fillStyle="#4a463e";x.fillRect(0,0,S,S);y.fillStyle="#000";y.fillRect(0,0,S,S);
    // cuatro columnas de 1/4: azul-violeta con rojo · amarillo y ámbar · rosa y morado · azul claro y verde
    const PAL=[["#1d3fa8","#2f66d8","#4a2fa0","#7a2f9a","#a8243a","#173070","#3f8fe0"],["#d8a020","#f0c848","#e08820","#f4e0a0","#b86a18","#d0d8c0"],["#d05a8a","#8a3fa8","#e89ab0","#5a2f90","#c83a5a","#f0c0d0"],["#3fa0c8","#70c8d8","#2f78a8","#58a878","#c8e0d8","#e0c860"]];
    for(let q=0;q<4;q++){const L=S/4;for(let j=0;j<22;j++){let u=q*L+3;const h=S/22;while(u<(q+1)*L-6){const w=Math.min(r(16,62),(q+1)*L-3-u);if(w<6)break;
        if(R()<0.93){const k=PAL[q][R()*PAL[q].length|0],a=[[u+r(1,5),j*h+r(1,6)],[u+w-r(1,5),j*h+r(1,6)],[u+w-r(1,5),(j+1)*h-r(1,6)],[u+r(1,5),(j+1)*h-r(1,6)]];
          for(const [t,al] of [[x,1],[y,0.9]]){t.globalAlpha=al;t.fillStyle=k;t.beginPath();a.forEach((p,i)=>i?t.lineTo(p[0],p[1]):t.moveTo(p[0],p[1]));t.fill();t.globalAlpha=1;}
          x.fillStyle="rgba(255,255,255,.18)";x.fillRect(a[0][0]+2,a[0][1]+2,Math.max(2,w*0.3),3);}
        else{x.fillStyle="#0a0b0d";x.fillRect(u+2,j*h+2,w-4,h-4);}
        u+=w;}}}
    const t=smoothT(new THREE.CanvasTexture(c)),te=smoothT(new THREE.CanvasTexture(e));
    TVM.VIT=new THREE.MeshStandardMaterial({vertexColors:true,map:t,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0.34,roughness:0.3,metalness:0,side:THREE.DoubleSide,envMapIntensity:1});
  }
  TVM.VID=new THREE.MeshStandardMaterial({forceSinglePass:true,vertexColors:true,roughness:0.12,metalness:0.1,transparent:true,opacity:0.34,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.6});
  // fotos (Poly Haven): ladrillo, tablas y maicillo enteros; cobre, pisos y artesonado conservan su dibujo de juntas y reciben el grano
  for(const [k,n,re,m,ns] of [["LAD","ladrillo-gris","ladrillo-relieve",1.4,1.1],["MAD","parquet-gris","parquet-relieve",1.2,0.8],["MAI","../suelos/maicillo","../suelos/maicillo-relieve",2,0.9]])if(!EDF_NO)edfImagen(n,c=>edfImagen(re,r=>{
    const e=1/TV_ESC[k]/m,p=TVM[k],[a,b]=[c,r].map(im=>{const t=smoothT(new THREE.Texture(im));t.repeat.set(e,e);t.needsUpdate=true;return t;});p.map=a;p.normalMap=b;p.normalScale.set(ns,ns);}));
  edificioGrano(TVM.COB.map,"metal",2,0.75);edificioGrano(TVM.PIS.map,"hormigon",1,0.6);edificioGrano(TVM.ART.map,"hormigon",2,0.7);
  for(const k in TVM)tvNiebla(TVM[k],TV_NIEBLA);
  TVM.PAS=tvNiebla(mkMat("G"),TV_NIEBLA);
}
/* ---- acumuladores: TVB[zona][material] ---- */
const TVB={},tvCol=pzCol;
let TVAIRE=false; // follaje, telas, cables y fierros delgados: se atraviesan, y el auditor de solidez (tools/templo-solido.js) no los cuenta
function tvAire(f){const a=TVAIRE;TVAIRE=true;f();TVAIRE=a;}
function tvBuf(m){const z=TVB[TVZ]||(TVB[TVZ]={}),B=z[m]||(z[m]={p:[],n:[],u:[],c:[],i:[],k:0,a:[],v:false});if(B.v!==TVAIRE){B.a.push(B.i.length);B.v=TVAIRE;}return B;}
// cara plana de 3 o más vértices locales. o.ref: punto hacia el que mira · o.con: punto del que se aleja · o.uv · o.dos: por los dos lados
function tvCara(m,P,col,o){if(SIN_DIBUJO)return;tvCaraW(m,P.map(tvW),col,o);}
function tvCaraW(m,W,col,o){
  o=o||{};let nx=0,ny=0,nz=0;
  for(let i=0,j=W.length-1;i<W.length;j=i++){const a=W[j],b=W[i];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);}
  const l=Math.hypot(nx,ny,nz);if(l<1e-6)return;nx/=l;ny/=l;nz/=l;let uv=o.uv;
  const q=o.ref||o.con;if(q){const w=tvW(q),c=W[0],e=W[2]||W[1],d=(w[0]-(c[0]+e[0])/2)*nx+(w[1]-(c[1]+e[1])/2)*ny+(w[2]-(c[2]+e[2])/2)*nz;if((d<0)!==!!o.con){W=W.slice().reverse();if(uv)uv=uv.slice().reverse();nx=-nx;ny=-ny;nz=-nz;}}
  else if(o.n){if(nx*o.n[0]+ny*o.n[1]+nz*o.n[2]<0){W=W.slice().reverse();if(uv)uv=uv.slice().reverse();nx=-nx;ny=-ny;nz=-nz;}}
  const B=tvBuf(m),k0=B.k,c=Array.isArray(col)?col:tvCol(col),s=TV_ESC[m]||1;let tx=1,tz=0;
  if(Math.abs(ny)<0.75){const h=Math.hypot(nx,nz);tx=-nz/h;tz=nx/h;}
  W.forEach((p,i)=>{B.p.push(p[0],p[1],p[2]);B.n.push(nx,ny,nz);B.c.push(c[0],c[1],c[2]);
    if(uv)B.u.push(uv[i][0],uv[i][1]);else if(Math.abs(ny)>=0.75)B.u.push(p[0]*s,p[2]*s);else B.u.push((p[0]*tx+p[2]*tz)*s,p[1]*s);});
  for(let i=1;i+1<W.length;i++)B.i.push(k0,k0+i,k0+i+1);B.k+=W.length;
  if(o.dos)tvCaraW(m,W.slice().reverse(),col,{uv:uv&&uv.slice().reverse()});
}
// área con signo del polígono en el mundo (x,z): para saber hacia dónde mira cada lado
const tvArea=W=>{let A=0;for(let i=0,j=W.length-1;i<W.length;j=i++)A+=W[j][0]*W[i][2]-W[i][0]*W[j][2];return A;};
const tvTri=P=>THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);
function tvTapa(m,P,h,col,arriba){if(SIN_DIBUJO)return;const H=typeof h==="function"?h:()=>h;for(const t of tvTri(P))tvCara(m,t.map(i=>[P[i][0],P[i][1],H(P[i][0],P[i][1])]),col,{n:[0,arriba===false?-1:1,0]});}
// choques: el polígono (local) en franjas de "paso" metros, entre las alturas h0 y h1
function tvChoque(P,h0,h1,tag,paso){
  const W=P.map(p=>tvW([p[0],p[1],0])),y0=tvW([0,0,h0])[1],y1=tvW([0,0,h1])[1];
  for(const f of mrFranjas(W.flatMap(p=>[p[0],p[2]]),paso||0.5))for(const [a,b] of f.tr)if(b-a>0.04)addBox((a+b)/2,y0,(f.z0+f.z1)/2,b-a,y1-y0,f.z1-f.z0,tag||"b");
}
// prisma recto o en talud (o.arr: polígono de arriba). o.mt/o.ct: material y color de la tapa · o.base: con cara inferior · o.nc: sin choque · o.nr: fuera del chequeo
function tvPrisma(m,P,h0,h1,col,o){
  o=o||{};const Q=o.arr||P,n=P.length;
  if(!o.nc)tvChoque(P,h0,h1,o.tag,o.paso);
  if(TVREG&&!o.nr)tvReg(P.map(p=>{const w=tvW([p[0],p[1],0]);return [w[0],w[2]];}),tvW([0,0,h0])[1],tvW([0,0,h1])[1]);
  if(SIN_DIBUJO)return;
  const W=P.map(p=>tvW([p[0],p[1],0])),A=tvArea(W);let s=0;const e=TV_ESC[m]||1;
  for(let i=0;i<n;i++){const j=(i+1)%n,a=P[i],b=P[j],c=Q[j],d=Q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4)continue;
    if(!(o.sin&&o.sin.includes(i))){const wa=W[i],wb=W[j],nx=(wb[2]-wa[2])*Math.sign(A),nz=-(wb[0]-wa[0])*Math.sign(A);
      const y0=TVMUNDO?h0:TV_P+h0,y1=TVMUNDO?h1:TV_P+h1;tvCara(m,[[a[0],a[1],h0],[b[0],b[1],h0],[c[0],c[1],h1],[d[0],d[1],h1]],col,{n:[nx,0,nz],uv:m==="MAD"&&L>h1-h0?[[y0*e,s*e],[y0*e,(s+L)*e],[y1*e,(s+L)*e],[y1*e,s*e]]:[[s*e,y0*e],[(s+L)*e,y0*e],[(s+L)*e,y1*e],[s*e,y1*e]]});} // la veta de la madera sigue el largo de la pieza
    s+=L;}
  if(o.tapa!==false){if(n===4&&(o.mt||m)==="MAD"){const a=Math.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])*e,b=Math.hypot(Q[2][0]-Q[1][0],Q[2][1]-Q[1][1])*e;tvCara("MAD",Q.map(p=>[p[0],p[1],h1]),o.ct==null?col:o.ct,{n:[0,1,0],uv:a>b?[[0,0],[0,a],[b,a],[b,0]]:[[0,0],[a,0],[a,b],[0,b]]});}
    else tvTapa(o.mt||m,Q,h1,o.ct==null?col:o.ct);}
  if(o.base)tvTapa(o.mb||m,P,h0,o.cb==null?col:o.cb,false);
}
const tvRec=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
// caja girada: centro (u,v), base h, largo a lo largo de yaw, fondo y alto
function tvCaja(m,u,v,h,L,D,H,yaw,col,o){const c=Math.cos(yaw||0),s=Math.sin(yaw||0),p=(a,b)=>[u+a*c-b*s,v+a*s+b*c];
  tvPrisma(m,[p(-L/2,-D/2),p(L/2,-D/2),p(L/2,D/2),p(-L/2,D/2)],h,h+H,col,o);}
// cilindro o cono (o tramo a0..a1)
function tvCil(m,u,v,r,h0,h1,col,o){
  o=o||{};const n=o.n||16,r2=o.r2==null?r:o.r2,a0=o.a0||0,a1=o.a1==null?6.28318:o.a1,lleno=a1-a0>6.2,P=[];
  for(let i=0;i<(lleno?n:n+1);i++){const a=a0+(a1-a0)*i/n;P.push([u+r*Math.cos(a),v+r*Math.sin(a)]);}
  if(!o.nc)tvChoque(P,h0,h1,o.tag,o.paso||Math.max(0.3,r/4));
  if(TVREG&&!o.nr)tvReg(P.map(p=>{const w=tvW([p[0],p[1],0]);return [w[0],w[2]];}),tvW([0,0,h0])[1],tvW([0,0,h1])[1]);
  if(SIN_DIBUJO)return;
  tvSup(m,n,1,(s,t)=>{const a=a0+(a1-a0)*s,q=r+(r2-r)*t;return [u+q*Math.cos(a),v+q*Math.sin(a),h0+(h1-h0)*t];},col,{con:[u,v,(h0+h1)/2],uv:[(a1-a0)*r,h1-h0]});
  if(o.tapa!==false&&r2>0.01){const Q=P.map(p=>[u+(p[0]-u)*r2/r,v+(p[1]-v)*r2/r]);tvTapa(o.mt||m,Q,h1,o.ct==null?col:o.ct);}
  if(o.base)tvTapa(m,P,h0,col,false);
}
// superficie de nu × nv paños: f(s,t) con s,t en 0..1 → punto local. o.ref/o.con: lado visible · o.dos · o.uv: [largo,alto] en metros · o.salta(i,j): huecos
function tvSup(m,nu,nv,f,col,o){
  if(SIN_DIBUJO)return;o=o||{};
  const G=[],N=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)G.push(tvW(f(i/nu,j/nv)));
  const id=(i,j)=>j*(nu+1)+i,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],lazo=o.lazo!==false&&Math.hypot(...sub(G[id(0,0)],G[id(nu,0)]))<1e-3&&Math.hypot(...sub(G[id(0,nv)],G[id(nu,nv)]))<1e-3;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const du=sub(G[id(i<nu?i+1:lazo?1:i,j)],G[id(i>0?i-1:lazo?nu-1:i,j)]),dv=sub(G[id(i,Math.min(nv,j+1))],G[id(i,Math.max(0,j-1))]);
    const n=[du[1]*dv[2]-du[2]*dv[1],du[2]*dv[0]-du[0]*dv[2],du[0]*dv[1]-du[1]*dv[0]],l=Math.hypot(...n)||1;N.push([n[0]/l,n[1]/l,n[2]/l]);}
  let inv=false;const q=o.ref||o.con;if(q||o.n){const k=id(nu>>1,nv>>1);let d;if(q){const w=tvW(q);d=N[k][0]*(w[0]-G[k][0])+N[k][1]*(w[1]-G[k][1])+N[k][2]*(w[2]-G[k][2]);}else d=N[k][0]*o.n[0]+N[k][1]*o.n[1]+N[k][2]*o.n[2];inv=(d<0)!==!!o.con;}
  const s=TV_ESC[m]||1,Lu=(o.uv?o.uv[0]:nu)*s,Lv=(o.uv?o.uv[1]:nv)*s;
  for(const cara of o.dos?[inv,!inv]:[inv]){const B=tvBuf(cara===inv?m:o.m2||m),k0=B.k,cc=tvCol(cara===inv?col:o.c2==null?col:o.c2),g=cara?-1:1;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const k=id(i,j),c=o.tono?o.tono(i/nu,j/nv):1;B.p.push(...G[k]);B.n.push(N[k][0]*g,N[k][1]*g,N[k][2]*g);B.u.push(i/nu*Lu,j/nv*Lv);B.c.push(cc[0]*c,cc[1]*c,cc[2]*c);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(o.salta&&o.salta(i,j))continue;const a=k0+id(i,j),b=k0+id(i+1,j),c=k0+id(i+1,j+1),d=k0+id(i,j+1);if(cara)B.i.push(a,c,b,a,d,c);else B.i.push(a,b,c,a,c,d);}
    B.k+=G.length;}
}
function tvBarra(m,a,b,r,col,n,r2){if(SIN_DIBUJO)return;tvBarraW(m,tvW(a),tvW(b),r,col,n||6,r2==null?r:r2);}
function tvBarraW(m,A,B,r,col,n,r2){
  const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d);if(l<1e-4)return;const w=d.map(v=>v/l),e=Math.abs(w[1])>0.9?[1,0,0]:[0,1,0];
  let x=[w[1]*e[2]-w[2]*e[1],w[2]*e[0]-w[0]*e[2],w[0]*e[1]-w[1]*e[0]];const k=Math.hypot(...x);x=x.map(v=>v/k);const y=[w[1]*x[2]-w[2]*x[1],w[2]*x[0]-w[0]*x[2],w[0]*x[1]-w[1]*x[0]];
  const ai=TVAIRE;if(Math.max(r,r2)<0.1)TVAIRE=true;const Q=tvBuf(m),k0=Q.k,c=tvCol(col),s=TV_ESC[m]||1;TVAIRE=ai;
  for(let i=0;i<=n;i++){const a=i/n*6.28318,ca=Math.cos(a),sa=Math.sin(a),N=[x[0]*ca+y[0]*sa,x[1]*ca+y[1]*sa,x[2]*ca+y[2]*sa];
    for(const [P,q,t] of [[A,r,0],[B,r2,l]]){Q.p.push(P[0]+N[0]*q,P[1]+N[1]*q,P[2]+N[2]*q);Q.n.push(...N);Q.c.push(...c);Q.u.push(a*q*s,t*s);}}
  for(let i=0;i<n;i++){const a=k0+i*2;Q.i.push(a,a+2,a+3,a,a+3,a+1);}Q.k+=(n+1)*2;
}
/* ---- muro por un recorrido [[u,v],...] con vanos ----
   h1 puede ser función del largo s. vanos: {s:[s0,s1],h:[a,b],arco (b es la clave; el arranque queda en b-arco), nada: sin choque}
   o: e espesor (0,5) · mi/ci material y color de la otra cara · d corrimiento del eje · cerrado · col/… La cara "m" queda a la izquierda del recorrido */
function tvMuro(m,P,h0,h1,col,vanos,o){
  o=o||{};const e=o.e||0.5,off=o.d||0,n=P.length,H=typeof h1==="function"?h1:()=>h1,H0=typeof h0==="function"?h0:()=>h0,mi=o.mi||m,ci=o.ci==null?col:o.ci;
  const nor=i=>{const t=k=>{const a=P[(k+n)%n],b=P[(k+1+n)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l];};
    const A=i>0||o.cerrado?t(i-1):t(0),B=i<n-1||o.cerrado?t(i):t(n-2),x=A[0]+B[0],y=A[1]+B[1],l=Math.hypot(x,y)||1,q=1/Math.max(0.5,(A[0]*x+A[1]*y)/l);return [x/l*q,y/l*q];};
  const Nn=P.map((_,i)=>nor(i)),seg=o.cerrado?n:n-1;let S=0;vanos=vanos||[];
  for(let i=0;i<seg;i++){
    const a=P[i],b=P[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),na=Nn[i],nb=Nn[(i+1)%n];if(L<1e-4)continue;
    const pt=(s,k,h)=>{const t=(s-S)/L;return [a[0]+(b[0]-a[0])*t+(na[0]+(nb[0]-na[0])*t)*k,a[1]+(b[1]-a[1])*t+(na[1]+(nb[1]-na[1])*t)*k,h];};
    const cortes=new Set([S,S+L]);for(const v of vanos){const [p,q]=v.s;if(q<=S||p>=S+L)continue;const k=v.arco?10:1;for(let j=0;j<=k;j++){const s=p+(q-p)*j/k;if(s>S&&s<S+L)cortes.add(s);}}
    if(o.paso)for(let s=S+o.paso;s<S+L-0.05;s+=o.paso)cortes.add(s);
    const C=[...cortes].sort((x,y)=>x-y).filter((s,j,A)=>!j||s-A[j-1]>1e-3);
    const sol=(s0,s1)=>{const sm=(s0+s1)/2;let Q=[[H0(s0),H0(s1),H(s0),H(s1)]];
      for(const v of vanos){if(sm<=v.s[0]||sm>=v.s[1])continue;const w=(v.s[1]-v.s[0])/2,c=(v.s[1]+v.s[0])/2,d=s=>v.arco?v.h[1]-v.arco*(1-Math.sqrt(Math.max(0,1-((s-c)/w)**2))):v.h[1];
        Q=Q.flatMap(q=>{const out=[],t0=d(s0),t1=d(s1);if(v.h[0]>=q[2]||Math.max(t0,t1)<=q[0])return [q];if(v.h[0]>q[0]+0.01)out.push([q[0],q[1],v.h[0],v.h[0]]);if(Math.min(t0,t1)<Math.min(q[2],q[3])-0.01)out.push([t0,t1,q[2],q[3]]);return out;});}
      return Q;};
    const di=(a[0]-b[0])&&Math.abs((a[1]-b[1])/(a[0]-b[0])),recto=di===0||Math.abs(a[0]-b[0])<0.02||di<0.02;
    let ant=null;
    for(let j=0;j+1<C.length;j++){const s0=C[j],s1=C[j+1],Q=sol(s0,s1),es=TV_ESC[m]||1,ei=TV_ESC[mi]||1;
      if(!o.nc){const k=recto?1:Math.max(1,Math.ceil((s1-s0)/(o.pc||0.5)));for(const q of Q)for(let z=0;z<k;z++){const A=s0+(s1-s0)*z/k,B=s0+(s1-s0)*(z+1)/k,W=[pt(A,off-e/2,0),pt(A,off+e/2,0),pt(B,off-e/2,0),pt(B,off+e/2,0)].map(tvW),X=W.map(p=>p[0]),Z=W.map(p=>p[2]);
          const t=(z+0.5)/k,lo=q[0]+(q[1]-q[0])*t,hi=q[2]+(q[3]-q[2])*t,y0=tvW([0,0,lo])[1],x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);if(hi-lo>0.02)addBox((x0+x1)/2,y0,(z0+z1)/2,x1-x0,hi-lo,z1-z0,"b");}}
      if(TVREG&&!o.nr)for(const q of Q){const W=[pt(s0,off-e/2,0),pt(s0,off+e/2,0),pt(s1,off+e/2,0),pt(s1,off-e/2,0)].map(tvW);tvReg(W.map(w=>[w[0],w[2]]),tvW([0,0,Math.max(q[0],q[1])])[1],tvW([0,0,Math.min(q[2],q[3])])[1]);}
      if(!SIN_DIBUJO){for(const q of Q){const yb=TVMUNDO?0:TV_P,me=pt((s0+s1)/2,off,(q[0]+q[2])/2);
          for(const [k,mm,cc,es2] of [[off+e/2,m,col,es],[off-e/2,mi,ci,ei]])tvCara(mm,[pt(s0,k,q[0]),pt(s1,k,q[1]),pt(s1,k,q[3]),pt(s0,k,q[2])],cc,{con:me,uv:[[s0*es2,(q[0]+yb)*es2],[s1*es2,(q[1]+yb)*es2],[s1*es2,(q[3]+yb)*es2],[s0*es2,(q[2]+yb)*es2]]});
          tvCara(m,[pt(s0,off-e/2,q[2]),pt(s1,off-e/2,q[3]),pt(s1,off+e/2,q[3]),pt(s0,off+e/2,q[2])],col,{n:[0,1,0]});
          if(q[0]>h0Min(H0,s0)+0.01)tvCara(m,[pt(s0,off-e/2,q[0]),pt(s1,off-e/2,q[1]),pt(s1,off+e/2,q[1]),pt(s0,off+e/2,q[0])],col,{n:[0,-1,0]});}
        // jambas donde cambia lo macizo, y los extremos
        const jam=(s,T,O,con)=>{for(const q of T){let g=[[q[0],q[1]]];for(const r of O)g=g.flatMap(([x,y])=>r[1]<=x||r[0]>=y?[[x,y]]:[[x,r[0]],[r[1],y]].filter(z=>z[1]-z[0]>0.01));
            for(const [x,y] of g)tvCara(m,[pt(s,off-e/2,x),pt(s,off+e/2,x),pt(s,off+e/2,y),pt(s,off-e/2,y)],col,{con});}};
        const izq=Q.map(q=>[q[0],q[2]]),me=pt((s0+s1)/2,off,0);me[2]=(Q[0]?Q[0][0]:0)+1;
        if(ant)jam(s0,izq,ant,me),jam(s0,ant,izq,[2*pt(s0,off,0)[0]-me[0],2*pt(s0,off,0)[1]-me[1],me[2]]);else if(i===0&&!o.cerrado)jam(s0,izq,[],me);
        if(j+2===C.length&&i===seg-1&&!o.cerrado)jam(s1,Q.map(q=>[q[1],q[3]]),[],me);ant=Q.map(q=>[q[1],q[3]]);}
    }
    S+=L;
  }
  return S;
}
const h0Min=(H0,s)=>H0(s);
/* ---- escala de caracol: peldaños del radio ri a re, desde el ángulo a0, subiendo de h0 a h1 ----
   o.falta(i,n): peldaños caídos · o.sube: alto de cada uno · o.giro: 1 o -1 */
function tvCaracol(m,u,v,ri,re,h0,h1,a0,col,o){
  o=o||{};const sube=o.sube||0.18,n=Math.round((h1-h0)/sube),dh=(h1-h0)/n,da=(o.da||0.349)*(o.giro||1),medio=(ri+re)/2;
  for(let i=0;i<n;i++){
    if(o.falta&&o.falta(i,n))continue;
    const a=a0+da*i,b=a+da*1.06,h=h0+dh*(i+1),P=[[u+ri*Math.cos(a),v+ri*Math.sin(a)],[u+re*Math.cos(a),v+re*Math.sin(a)],[u+re*Math.cos(b),v+re*Math.sin(b)],[u+ri*Math.cos(b),v+ri*Math.sin(b)]];
    tvPrisma(m,P,h-dh-0.06,h,col,{nc:true,nr:true,base:true});
    const c=(a+b)/2,w=re-ri;for(const q of w>1.5?[ri+w*0.17,ri+w*0.46,ri+w*0.8]:[medio-w*0.2,medio+w*0.22]){const p=tvW([u+q*Math.cos(c),v+q*Math.sin(c),h-0.2]),s=Math.max(0.3,Math.min(0.75,q*Math.abs(da)*1.2+0.06));addBox(p[0],p[1],p[2],s,0.2,s,"f");}
  }
  return a0+da*n;
}
/* ---- pone las mallas en la escena y las enciende según la distancia ---- */
const TV_DENTRO=new Set(["int","torre"]),TVG={}; // por fuera el templo se dibuja siempre entero; solo lo de adentro se apaga de lejos
function tvMallas(){
  temploRelieve();if(SIN_DIBUJO)return;relTemplo();let tri=0;const T={};
  for(const z in TVB){const g=new THREE.Group();g.name="templo-"+z;g.visible=false;TVG[z]=g;T[z]=0;
    for(const m in TVB[z]){const B=TVB[z][m],q=new THREE.BufferGeometry();if(!B.k)continue;
      q.setAttribute("position",new THREE.BufferAttribute(new Float32Array(B.p),3));q.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(B.n),3));
      q.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(B.u),2));q.setAttribute("color",new THREE.BufferAttribute(new Float32Array(B.c),3));
      q.setIndex(new THREE.BufferAttribute(B.k>65535?new Uint32Array(B.i):new Uint16Array(B.i),1));q.computeBoundingSphere();T[z]+=B.i.length/3;
      const k=new THREE.Mesh(q,TVM[m]);k.receiveShadow=true;k.castShadow=m!=="VID"&&m!=="VIT";k.matrixAutoUpdate=false;if(m==="VID")k.renderOrder=2;g.add(k);}
    tri+=T[z];scene.add(g);delete TVB[z];}
  tvRejasLejos();
  const o=new THREE.Object3D();o.updateMatrixWorld=tvVer;scene.add(o);
  tvMallas.tri=T;return tri;
}
// de lejos las rejas van de una vez (una malla por material, "rejas"); de cerca, por tramos para no dibujar los que quedan a la espalda. Los tramos y la malla entera usan los mismos búferes
function tvRejasLejos(){
  const L=Object.keys(TVG).filter(z=>z.startsWith("reja_")).flatMap(z=>TVG[z].children),g=TVG.rejas=new THREE.Group();g.name="templo-rejas";scene.add(g);
  for(const mat of new Set(L.map(k=>k.material))){
    const Q=L.filter(k=>k.material===mat),q=new THREE.BufferGeometry(),A={},J=new Uint32Array(Q.reduce((s,k)=>s+k.geometry.index.count,0)),nv=Q.reduce((s,k)=>s+k.geometry.attributes.position.count,0),idx=new THREE.BufferAttribute(J,1);let v=0,i=0;
    for(const a in Q[0].geometry.attributes){const t=Q[0].geometry.attributes[a].itemSize;A[a]=new THREE.BufferAttribute(new Float32Array(nv*t),t);}
    for(const k of Q){const o=k.geometry,h=new THREE.BufferGeometry(),i0=i;for(const a in A){A[a].array.set(o.attributes[a].array,v*A[a].itemSize);h.setAttribute(a,A[a]);}
      for(const n of o.index.array)J[i++]=n+v;v+=o.attributes.position.count;h.setIndex(idx);h.setDrawRange(i0,i-i0);h.boundingSphere=o.boundingSphere;k.geometry=h;}
    for(const a in A)q.setAttribute(a,A[a]);q.setIndex(idx);q.computeBoundingSphere();
    const k=new THREE.Mesh(q,mat);k.receiveShadow=true;k.castShadow=Q[0].castShadow;k.matrixAutoUpdate=false;g.add(k);}
}
function tvVer(){const c=camera.position,d=Math.hypot(Math.max(0,Math.abs(c.x+815)-48),Math.max(0,Math.abs(c.z-30)-40));const cerca=d<CONFIG.mundo.radioTemplo;for(const z in TVG){const t=z.split("_")[0];TVG[z].visible=t==="rejas"?!cerca:cerca||t!=="reja"&&!TV_DENTRO.has(t);}}
// gradas que bajan desde un borde [[u,v],...] hacia su derecha (lado 1) o izquierda (-1): n peldaños de alto dh y huella t
function tvGradas(m,P,n,dh,t,h0,fondo,col,lado,o){
  o=o||{};const N=P.length,s=lado||1,dir=i=>{const a=P[Math.max(0,i)],b=P[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l*s,-(b[0]-a[0])/l*s];};
  const nn=P.map((_,i)=>{const A=dir(i>0?i-1:0),B=dir(i<N-1?i:N-2),x=A[0]+B[0],y=A[1]+B[1],l=Math.hypot(x,y)||1,q=1/Math.max(0.4,(A[0]*x+A[1]*y)/l);return [x/l*q,y/l*q];});
  const of=(i,k)=>[P[i][0]+nn[i][0]*k*t,P[i][1]+nn[i][1]*k*t];
  for(let k=0;k<n-1;k++){const h=h0-dh*(k+1);for(let i=0;i+1<N;i++){const a=of(i,k),b=of(i+1,k),c=of(i+1,k+1),d=of(i,k+1);
      tvChoque([a,b,c,d],fondo,h,"f",0.4);
      if(TVREG)tvReg([a,b,c,d].map(p=>{const w=tvW([p[0],p[1],0]);return [w[0],w[2]];}),tvW([0,0,fondo])[1],tvW([0,0,h])[1]);
      tvCara(m,[[...a,h],[...b,h],[...c,h],[...d,h]],col,{n:[0,1,0]});}}
  for(let k=0;k<n;k++){const h=h0-dh*k;for(let i=0;i+1<N;i++){const a=of(i,k),b=of(i+1,k);tvCara(m,[[...a,h-dh],[...b,h-dh],[...b,h],[...a,h]],o.cr==null?TVC.SI2:o.cr,{con:[(P[i][0]+P[i+1][0])/2-nn[i][0]*9,(P[i][1]+P[i+1][1])/2-nn[i][1]*9,h]});}}
  for(const i of [0,N-1])for(let k=0;k<n-1;k++){const a=of(i,k),b=of(i,k+1),h=h0-dh*(k+1),j=i?N-2:1;tvCara(m,[[...a,fondo],[...b,fondo],[...b,h],[...a,h]],col,{con:[P[j][0],P[j][1],h]});}
  return P.map((_,i)=>of(i,n));
}
// choque por celdas: dentro(u,v) dice si la celda es maciza
function tvChoqueF(u0,u1,v0,v1,h0,h1,paso,dentro,tag){
  const y0=TV_P+h0,H=h1-h0;pzFilas(u0,u1,v0,v1,paso,(u,v)=>dentro(u,v)?1:null,(a,b,c,d)=>{const z0=TV_Z-c*TVS,z1=TV_Z-d*TVS;addBox(TV_X+(a+b)/2,y0,(z0+z1)/2,b-a,H,Math.abs(z1-z0),tag||"b");});
}
const tvArco=(R,a,b,n,c)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return c?[c[0]+R*Math.cos(t),c[1]+R*Math.sin(t)]:tvR(R,t);});
const tvInterp=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=0;i+1<T.length;i++)if(x<=T[i+1][0]){const a=T[i],b=T[i+1];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return T[T.length-1][1];};
