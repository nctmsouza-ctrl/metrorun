/* Metrorunners · js/juego/estanque-camara-vista.js — la pelea y el desagüe de «Agua» en pantalla: la boca del muro, el remolino, la grúa y la tapa, la sombra de El Ahogado bajo el agua, su ola,
   las posturas y lo que se oye. Reglas en estanque-camara.js; el resto de la cámara, en estanque-vista.js.
   Solo navegador. Script clásico: va después de estanque-vista.js. */
"use strict";
const CAMV={g:null,mano:null,manda:0,poses:new Map(),t:0,golpe:0,vuela:0,sombra:null,son:0,gota:0,fase:-1},camYo=()=>players[0].id;
const CAM_AGUA=[0x9ab8b0,0xc8d6cc]; // hebras y espuma
function camHaceYo(que){evUsar(que);}
function camDeja(){if(enRed)misionPide("estanque","suelta");else EV.e.at.delete(0);}

/* ---- las piezas (las llama evMalla) ---- */
function camArma(g){
  const P=EV.p,D=EQ_.desague,z=esqZ(23.5),std=(c,r=0.7,m=0.4,o)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),fe=std(0x3a4044),ox=std(0x5e4230,0.85,0.3),ama=std(0x9a7c2c,0.6);
  const pon=(p,geo,m,x,y,q,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,q);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o;},cil=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n);
  // la boca: un tubo grande con su collar apernado y, adentro, negro
  const B=new THREE.Group();B.position.set(esqX(D.u),CAM_BOCA,z);g.add(B);
  pon(B,new THREE.TorusGeometry(0.9,0.13,10,36),ox,0,0,-0.06);pon(B,new THREE.CylinderGeometry(0.76,0.7,0.14,32,1,true),std(0x20201e,0.9,0.2,{side:THREE.BackSide}),0,0,-0.07,Math.PI/2);
  for(let i=0;i<10;i++){const a=i/10*6.283;pon(B,cil(0.05,0.05,0.1,6),fe,Math.cos(a)*0.9,Math.sin(a)*0.9,-0.2,Math.PI/2);}
  {const c=mkCanvas(128,128),x=c.getContext("2d"),q=x.createRadialGradient(64,64,6,64,64,62);q.addColorStop(0,"#000");q.addColorStop(0.75,"#040606");q.addColorStop(1,"#161a19");x.fillStyle=q;x.fillRect(0,0,128,128);
    const o=pon(B,new THREE.CircleGeometry(0.76,32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}),0,0,-0.012,0,Math.PI);o.castShadow=false;}
  // hebras de agua que corren (P.hebra se mueve sola en updEstanque)
  const h=mkCanvas(64,128),hx_=h.getContext("2d"),Q=aRand(77);hx_.fillStyle="rgba(255,255,255,0.14)";hx_.fillRect(0,0,64,128);
  for(let i=0;i<90;i++){const l=20+Q()*90,x0=Q()*64,yy=Q()*128;hx_.fillStyle=`rgba(255,255,255,${0.12+Q()*0.4})`;for(const d of [0,-128])hx_.fillRect(x0,yy+d,0.6+Q()*2,l);}
  const hebra=P.hebra=new THREE.CanvasTexture(h);hebra.wrapS=hebra.wrapT=THREE.RepeatWrapping;hebra.repeat.set(3,1);
  const agua=new THREE.MeshStandardMaterial({color:CAM_AGUA[0],transparent:true,opacity:0.26,map:hebra,roughness:0.12,depthWrite:false,side:THREE.DoubleSide});
  // el remolino: un embudo que baja del agua a la boca, y su espiral arriba
  const E=CAMV.embudo=new THREE.Mesh(new THREE.BufferGeometry(),agua),N=20,M=10,U=[],X=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){U.push(i/N,j/M);if(i&&j){const a=j*(N+1)+i,b=a-N-1;X.push(b-1,a-1,b,b,a-1,a);}}
  E.geometry.setAttribute("position",new THREE.BufferAttribute(new Float32Array((N+1)*(M+1)*3),3));E.geometry.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));E.geometry.setIndex(X);E.frustumCulled=false;E.renderOrder=3;g.add(E);CAMV.eN=[N,M];
  {const c=mkCanvas(256,256),x=c.getContext("2d");x.translate(128,128);x.lineCap="round";const R=aRand(12);
    for(let i=0;i<46;i++){const a0=R()*6.283,r0=26+R()*94,l=0.7+R()*1.5;x.strokeStyle=`rgba(225,238,230,${(0.1+R()*0.4)*(1-r0/128)})`;x.lineWidth=1+R()*4;x.beginPath();for(let k=0;k<=14;k++){const a=a0+l*k/14,r=r0*(1-0.32*k/14);x[k?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r);}x.stroke();}
    const q=x.createRadialGradient(0,0,2,0,0,34);q.addColorStop(0,"rgba(2,6,6,0.95)");q.addColorStop(1,"rgba(2,6,6,0)");x.fillStyle=q;x.fillRect(-128,-128,256,256);
    CAMV.giro=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:true,color:0xa8bcb4}));CAMV.giro.rotation.x=-Math.PI/2;CAMV.giro.renderOrder=4;g.add(CAMV.giro);}
  // la grúa: un puente que corre por las vigas, el carro y el gancho
  const G=CAMV.grua=new THREE.Group(),v0=4.6,v1=22.6;g.add(G);
  pon(G,cajaBisel(0.34,0.42,v1-v0+1.6),ama,0,3.62,esqZ((v0+v1)/2)-0.1);pon(G,cajaBisel(0.52,0.08,v1-v0+1.6),ox,0,3.42,esqZ((v0+v1)/2)-0.1);
  for(const v of [v0,v1]){pon(G,cajaBisel(1.5,0.3,0.3),fe,0,3.52,esqZ(v));for(const d of [-0.5,0.5])pon(G,cil(0.17,0.17,0.12),fe,d,3.46,esqZ(v),Math.PI/2);}
  const C=CAMV.carro=new THREE.Group();g.add(C);pon(C,cajaBisel(0.8,0.34,0.7),fe,0,3.2,0);pon(C,cil(0.17,0.17,0.62),ox,0,2.98,0,0,0,Math.PI/2);
  const cab=std(0x17191a,0.7,0.5);CAMV.cable=[-0.07,0.07].map(d=>{const o=pon(g,cil(0.018,0.018,1,6),cab,0,0,0);o.userData.d=d;return o;});
  const K=CAMV.gancho=new THREE.Group();g.add(K);pon(K,cajaBisel(0.3,0.34,0.16),ama,0,0.36,0);pon(K,cil(0.12,0.12,0.2),fe,0,0.42,0,Math.PI/2);pon(K,new THREE.TorusGeometry(0.13,0.035,8,16,4.4),fe,0,0.05,0,0,0,-2.6);pon(K,cil(0.03,0.03,0.12,8),fe,0,0.17,0);
  CAMV.luzG=glow(0xffc060,1.1,1.1,0.6);K.add(CAMV.luzG);
  // la botonera cuelga de un poste, con dos botones gastados y su cable
  {const q=EV_P.botonera,o=new THREE.Group();o.position.set(q.x,q.y,q.z);g.add(o);pon(o,cil(0.045,0.045,1.5,10),fe,0.28,0.75,0);pon(o,cil(0.16,0.18,0.05),ox,0.28,0.025,0);pon(o,cajaBisel(0.2,0.42,0.14),ama,0.17,1.16,0);
    for(const [y,c] of [[1.28,0x4a8a5a],[1.17,0x8a3a2a],[1.06,0x2a2c2e]])pon(o,cil(0.035,0.035,0.04,12),std(c,0.5,0.1),0.06,y,0,0,0,Math.PI/2);CAMV.luzB=glow(0x8fe0a0,0.7,0.7,0.6);CAMV.luzB.position.set(0.05,1.45,0);o.add(CAMV.luzB);}
  // la cadena de la tapa
  CAMV.cadena=pon(g,cil(0.022,0.022,1,6),fe,0,0,0);
  // la sombra que se ve nadar
  {const c=mkCanvas(128,128),x=c.getContext("2d"),q=x.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,"rgba(0,4,4,1)");q.addColorStop(0.45,"rgba(0,4,4,0.75)");q.addColorStop(1,"rgba(0,4,4,0)");x.fillStyle=q;x.fillRect(0,0,128,128);
    const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:0.8}),S=CAMV.sombra=new THREE.Group();
    for(const [w,l,x0,z0,r] of [[2.6,4.2,0,0.4,0],[1.7,2,0,-2.1,0],[1.1,3.4,-1.7,-1.6,0.5],[1.1,3.4,1.7,-1.6,-0.5],[1.5,5,0,4,0]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,l),m);o.rotation.set(-Math.PI/2,0,r);o.position.set(x0,0,z0);o.renderOrder=3;S.add(o);}
    S.children[2].userData.b=-1;S.children[3].userData.b=1;S.visible=false;g.add(S);}
  // la ola redonda
  {const n=72,o=CAMV.ola=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0x4a6e66,transparent:true,opacity:0.9,map:hebra,roughness:0.1,metalness:0.2,side:THREE.DoubleSide,depthWrite:false})),X=[],U=[];
    for(let i=0;i<=n;i++){U.push(i/6,0,i/6,0.5,i/6,1);if(i)for(let k=0;k<2;k++){const b=i*3+k;X.push(b-3,b-2,b,b-2,b+1,b);}}
    o.geometry.setAttribute("position",new THREE.BufferAttribute(new Float32Array((n+1)*9),3));o.geometry.setAttribute("normal",new THREE.Float32BufferAttribute(Array.from({length:(n+1)*3},()=>[0,1,0]).flat(),3));o.geometry.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));o.geometry.setIndex(X);o.frustumCulled=false;o.renderOrder=4;o.visible=false;CAMV.olaN=n;g.add(o);}
}
// su tapa: los mismos triángulos que lleva en la cara (t_ahogado, hueso «tapa»), de 0,84 m de radio
function camTapa(){
  if(CAMV.tapa||!AHOV.geo)return CAMV.tapa;
  const G=AHOV.geo[1],n=G.userData.huesos.indexOf("tapa"),I=G.index,p=G.attributes.position,S=G.attributes.skinIndex,W=G.attributes.skinWeight,L=I?I.count:p.count,at=i=>I?I.getX(i):i,V=[];
  const es=i=>{let b=0,m=-1;for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w>m){m=w;b=S.getComponent(i,k);}}return b===n;};
  for(let i=0;i<L;i+=3){const t=[at(i),at(i+1),at(i+2)];if(t.every(es))V.push(...t);}
  const g=new THREE.BufferGeometry();for(const k in G.attributes)if(k!=="skinIndex"&&k!=="skinWeight"){const a=G.attributes[k],o=new a.array.constructor(V.length*a.itemSize);V.forEach((v,j)=>{for(let q=0;q<a.itemSize;q++)o[j*a.itemSize+q]=a.array[(a.isInterleavedBufferAttribute?0:v*a.itemSize)+q];});g.setAttribute(k,new THREE.BufferAttribute(o,a.itemSize,a.normalized));}
  g.computeBoundingBox();const c=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-c.x,-c.y,-c.z);g.userData={...G.userData};
  const o=CAMV.tapa=new THREE.Group(),m=new THREE.Mesh(g,matPiel(G));m.scale.setScalar(3);m.castShadow=m.receiveShadow=true;o.add(m);o.userData.gira=m;EV.g.add(o);return o;
}

/* ---- dónde está la tapa ---- cuelga del gancho a d m; en el pilar está de cara al cielo ---- */
const _cvA=new THREE.Vector3(),_cvB=new THREE.Vector3(),CAM_CUELGA=1.15;
function camTapaVa(e,dt){
  const T=camTapa();if(!T)return;const en=e.fase===2&&e.dioTapa||e.fase===4||e.fase===3;T.visible=en;CAMV.cadena.visible=false;if(!en)return;
  const y0=EQ_.pasillo+0.55+0.09,D=EQ_.desague;CAMV.golpe=Math.max(0,CAMV.golpe-dt*1.6);const g=CAMV.golpe;
  if(CAMV.vuela>0){ // la corriente la tira contra el pilar
    CAMV.vuela=Math.max(0,CAMV.vuela-dt/0.95);const k=1-CAMV.vuela,x=lerp(CAMV.de[0],esqX(GRU_.tapa[0]),k),z=lerp(CAMV.de[2],esqZ(GRU_.tapa[1]),k);T.position.set(x,lerp(CAMV.de[1],y0,k)+Math.sin(Math.PI*k)*1.7,z);T.rotation.set(Math.PI/2+(1-k)*9,0,(1-k)*2);if(!CAMV.vuela){camOye("clang",T.position,2);camOye("tapa",T.position,1.6);}return;
  }
  if(e.fase===2||e.fase===4&&e.paso<2){T.position.set(esqX(GRU_.tapa[0]),y0,esqZ(GRU_.tapa[1]));T.rotation.set(Math.PI/2,0,0.4);return;}
  if(e.fase===3){T.position.set(esqX(D.u),CAM_BOCA,esqZ(23.3));T.rotation.set(0,0,0.3);return;}
  const [gx,gv,gy]=CAMV.gr,d=clamp(gy-y0,0.35,CAM_CUELGA),k=clamp((d-0.35)/(CAM_CUELGA-0.35),0,1),as=e.paso===4?ariSuave(e.k*4):0,b=Math.sin(CAMV.t*9)*0.5*g,s=e.paso===2&&k>=1?Math.sin(CAMV.t*1.7)*0.05:0,ja=e.paso===3?(1-e.cal)*clamp(e.k*3,0,1):0; // ja: cuánto la chupa el agua
  T.position.set(esqX(gx)+Math.sin(CAMV.t*5.3)*0.05*ja,gy-d,esqZ(gv+(1-k)*0+0.12*ja+as*0.35-Math.abs(b)*0.8));T.rotation.set((1-k)*Math.PI/2+b+s-0.12*ja,0.25*Math.sin(CAMV.t*1.1)*(k>=1&&e.paso===2?1:0.1),0.3);
  _cvA.set(esqX(gx),gy+0.02,esqZ(gv));_cvB.copy(T.position);if(k>0.05){_cvB.y+=0.7*k;}const C=CAMV.cadena,l=_cvA.distanceTo(_cvB);C.visible=l>0.06;C.position.copy(_cvA).lerp(_cvB,0.5);C.scale.y=l;C.quaternion.setFromUnitVectors(_cvD.set(0,1,0),_cvB.sub(_cvA).normalize());
}
const _cvD=new THREE.Vector3();
/* ---- un cuadro (lo llama updEstanque cuando se está cerca) ---- */
function camPinta(e,dt){
  if(!paused)CAMV.t+=dt;const D=EQ_.desague,h=estanqueAgua(e,1),t=CAMV.t,abierto=e.rota&&!(e.fase===2&&["grieta","tapona"].includes(camJefe()?.aho.acc)),sobre=h-(CAM_BOCA-0.7);
  // la grúa: en red llega de a saltos y se suaviza
  if(!CAMV.gr)CAMV.gr=[...e.gr];for(let i=0;i<3;i++){const d=e.gr[i]-CAMV.gr[i];CAMV.gr[i]+=Math.abs(d)>4?d:d*Math.min(1,(enRed?8:30)*dt);}
  const [u,v,y]=CAMV.gr,mueve=Math.hypot(e.gr[0]-(CAMV.gx||0),e.gr[1]-(CAMV.gz||0),e.gr[2]-(CAMV.gy||0))>0.004;CAMV.gx=e.gr[0];CAMV.gz=e.gr[1];CAMV.gy=e.gr[2];
  CAMV.grua.position.x=esqX(u);CAMV.carro.position.set(esqX(u),0,esqZ(v));CAMV.gancho.position.set(esqX(u),y,esqZ(v));for(const o of CAMV.cable){const l=2.98-y-0.5;o.position.set(esqX(u)+o.userData.d,y+0.5+l/2,esqZ(v));o.scale.y=l;}
  CAMV.luzB.visible=e.fase===4&&e.paso!==1;CAMV.luzG.visible=e.fase===4&&e.paso===1;
  if(mueve&&!paused&&(CAMV.son-=dt)<0){CAMV.son=0.34;const q=CAMV.gancho.position;camOye("cruje",{x:q.x,y:3,z:q.z},0.35);camOye("cadena",q,0.25);}
  camTapaVa(e,dt);
  // el remolino
  const f=CAMV.f=(CAMV.f||0)+((abierto&&sobre>0.2?1-0.45*(e.fase===4?e.cal:0):0)-(CAMV.f||0))*Math.min(1,2.5*dt),q=e.fase===4&&e.paso===4?1-e.k:1,w=f*q;
  CAMV.embudo.visible=CAMV.giro.visible=w>0.02;
  if(w>0.02){
    const hy=Math.max(h,CAM_BOCA-0.6),[N,M]=CAMV.eN,A=CAMV.embudo.geometry.attributes.position,vc=21.7,R=clamp(sobre*0.4,0.4,1.35)*w;
    for(let j=0;j<=M;j++){const k=j/M,r=lerp(R,0.42,Math.pow(k,0.45)),kk=k*k,cy=lerp(hy+0.01,CAM_BOCA,k),cv=lerp(vc,23.45,kk);for(let i=0;i<=N;i++){const a=i/N*6.283+k*3-t*5,b=1+0.08*Math.sin(a*3+t*9);A.setXYZ(j*(N+1)+i,esqX(D.u)+Math.cos(a)*r*b,cy+Math.sin(a)*r*0.5*kk,esqZ(Math.min(23.47,cv+Math.sin(a)*r*b*(1-0.5*kk))));}}
    A.needsUpdate=true;CAMV.giro.position.set(esqX(D.u),hy+0.03,esqZ(21.75));CAMV.giro.scale.set(3.3*w+0.4,3.3*w+0.4,1);CAMV.giro.rotation.z=t*3.4;
    if(!paused&&Math.random()<dt*14*w)puff(esqX(D.u)+simRR(-1,1),hy+0.05,esqZ(22.6+Math.random()*0.7),2,CAM_AGUA[1],1.4,1.2,6,0.5);
  }
  camSombra(e,h,dt);camHold(dt);camPoses(dt);
  if(!paused&&e.fase!==3&&(EV.ruido-=dt)<0){EV.ruido=e.rota?0.55:2.2;const d=Math.hypot(st.x-esqX(D.u),st.y-CAM_BOCA,st.z-esqZ(23));if(d<30)sfx(e.rota?"chapoteo":"burbujas",{v:(e.rota?0.7*Math.max(0.25,w):0.3)*(1-d/30),en:{x:esqX(D.u),y:CAM_BOCA,z:esqZ(23)}});}
  if(e.fase===4&&e.paso===4&&e.at.has(camYo()))st.shake=Math.max(st.shake,0.05*(1-e.k));
}
const camJefe=()=>enemies.find(e=>e.aho&&AHO_ABAJO.includes(e.aho.acc))||null;
// lo que se ve de él bajo el agua: la sombra que nada, la estela y el bulto de donde va a salir
function camSombra(e,h,dt){
  const z=camJefe(),S=CAMV.sombra,O=CAMV.ola,a=z&&z.aho,bajo=z&&e.fase===2&&["nada","oleaje","borde","salta","suelta"].includes(a.acc)?h-z.y:0,ve=bajo>2&&h>EQ_.fondo+1.4;
  S.visible=ve;O.visible=false;if(!z||e.fase!==2)return;
  if(ve){
    const k=clamp((bajo-2)/2,0,1);S.position.set(z.x,h+0.02,z.z);S.rotation.y=z.g.rotation.y;S.children[0].material.opacity=0.85*k;const b=Math.sin(CAMV.t*4.2);for(const i of [2,3]){const o=S.children[i];o.rotation.z=o.userData.b*(-0.5-0.45*b);o.position.z=-1.5-0.5*b;}
    if(!paused&&(CAMV.gota-=dt)<0){CAMV.gota=a.acc==="nada"?0.12:0.05;const r=a.acc==="nada"?1.2:2;puff(z.x+simRR(-r,r),h+0.05,z.z+simRR(-r,r),a.acc==="nada"?1:3,CAM_AGUA[1],a.acc==="nada"?0.6:1.8,a.acc==="nada"?0.6:2.4,6,0.5);}
  }
  const C=AHC.oleaje,r=(a.t-C.aviso)*C.vel;
  if(a.acc==="oleaje"&&r>0&&r<C.max){
    const A=O.geometry.attributes.position,n=CAMV.olaN,b=EQ_.hoyo,f=clamp((C.max-r)/6,0,1)*clamp(r/1.5,0,1),x=v=>clamp(v,b.x0+0.5,b.x1-0.5),q=v=>clamp(v,b.z0+0.5,b.z1-0.5),y=Math.max(h,EQ_.pasillo);O.visible=true;
    for(let i=0;i<=n;i++){const w=i/n*6.283,c=Math.cos(w),s=Math.sin(w),al=C.alto*(0.9+0.2*Math.sin(w*9+CAMV.t*8))*f,base=h>EQ_.pasillo-0.05?y:h;A.setXYZ(i*3,x(z.x+c*(r+0.7)),base-0.02,q(z.z+s*(r+0.7)));A.setXYZ(i*3+1,x(z.x+c*r),y+al,q(z.z+s*r));A.setXYZ(i*3+2,x(z.x+c*(r-1.1)),base-0.02,q(z.z+s*(r-1.1)));}
    A.needsUpdate=true;if(!paused)for(let i=0;i<4;i++){const w=Math.random()*6.283,X=z.x+Math.cos(w)*r,Z=z.z+Math.sin(w)*r;if(enPozo(X,Z))puff(X,y+C.alto*f,Z,1,CAM_AGUA[1],1.2,1.6,7,0.4);}
    if(!CAMV.sonO){CAMV.sonO=true;ahoOye(z,"chapoteo",2);ahoOye(z,"martillazo",0.8);ariRetumba(z,0.35,30);}
  }else CAMV.sonO=false;
}

/* ---- lo que se sostiene, y las posturas ---- */
function camHold(dt){
  const M=CAMV.mano,e=EV.e;if(!M)return;
  if(paused||useCur!==M.u||!(keys.KeyE||gpPrev[12])||!camSirve(e,M.que)){CAMV.mano=null;camDeja();return;}
  if((CAMV.manda-=dt)<=0){CAMV.manda=0.4;if(e.at.get(enRed?0:camYo())!==M.que)evUsar(M.que);}
}
function camPostura(que,t,e){
  const s=Math.sin;
  if(que==="flota"){const g=s(t*3.4),b=s(t*3.4+1.6);return{hipsRX:0.12,spRX:0.05,hdRX:0.25,shLX:0.75+0.25*g,shRX:0.75-0.25*g,shLZ:0.75,shRZ:-0.75,elL:0.7+0.3*b,elR:0.7-0.3*b,thLX:0.55+0.4*g,knL:0.9-0.4*b,thRX:0.55-0.4*g,knR:0.9+0.4*b};}
  if(que==="botonera"){const m=e.paso===4?0.03*s(t*31):0;return{spRX:0.06+m,hdRX:0.12+(e.paso===3?-0.3:0.12),hdRY:0.35,shRX:1.15,elR:0.95,shRZ:0.1,shLX:0.35,elL:0.5,thLX:0.12,thRX:-0.06,knL:0.1,knR:0.12};}
  if(que==="gancho"){const g=s(t*5);return{spRX:-0.75+0.04*g,chRX:-0.28,hdRX:0.3,shLX:1.05+0.12*g,shRX:1.1-0.12*g,elL:0.4,elR:0.4+0.15*g,thLX:0.85,knL:1.15,thRX:0.15,knR:0.75,anL:0.2};}
  const w=t*3.1,g=s(w),b=Math.cos(w),q=0.02*s(t*27);return{spRX:-0.24+0.05*g+q,chRX:-0.12,chRY:0.18*b,hdRX:0.25,shLX:1.12+0.2*g,shRX:1.12-0.2*g,shLZ:0.12+0.12*b,shRZ:-0.12+0.12*b,elL:0.62-0.25*g,elR:0.62+0.25*g,thLX:0.42,knL:0.45,thRX:-0.32,knR:0.2}; // con todo el cuerpo sobre el volante
}
function camPoses(dt){
  const Q=new Map(),e=EV.e,mete=(K,s,que)=>{if(K&&s&&s.hp>0&&!s.inmovil&&!Q.has(K))Q.set(K,{que,s});};
  if(estanqueCorre(e))for(const [id,que] of e.at){const yo=id===0||id===camYo(),o=yo?null:otros.get(id);mete(yo?CUERPO:o?.K,yo?st:o?.s,que);}
  const flota=s=>{const h=s&&enPozo(s.x,s.z)?estanqueAguaEn(e,s.x,s.y,s.z):null;return h!==null&&h-s.y>EQ_.corriente.hondo-0.12;};
  if(flota(st))mete(CUERPO,st,"flota");if(enRed)for(const o of otros.values())if(flota(o.s))mete(o.K,o.s,"flota");
  for(const [K,q] of Q){
    let m=CAMV.poses.get(K);if(!m||K.gesto!==m)CAMV.poses.set(K,m=K.gesto={para:true,w:0,P:{}});m.w=Math.min(1,m.w+dt*4.5);m.P=camPostura(q.que,CAMV.t,e);K.libre=true;
    const p=q.que==="gancho"?{x:esqX(GRU_.tapa[0]),z:esqZ(GRU_.tapa[1])}:q.que==="botonera"?{x:EV_P.botonera.x+0.6,z:EV_P.botonera.z}:EV_P[q.que],s=q.s;if(p&&Math.hypot(p.x-s.x,p.z-s.z)>0.25){let d=introYaw(Math.atan2(p.z-s.z,p.x-s.x))-s.face;d=Math.atan2(Math.sin(d),Math.cos(d));s.face+=d*Math.min(1,10*dt);s.pface=s.face;}
  }
  for(const [K,m] of CAMV.poses)if(!Q.has(K)){K.libre=false;if(K.gesto!==m){CAMV.poses.delete(K);continue;}if((m.w-=dt*5)<=0){K.gesto=null;CAMV.poses.delete(K);}}
}

/* ---- lo que pasó (lo llama evContar). Devuelve true si era de aquí ---- */
const camOye=(k,q,v=1)=>{const n=v*clamp(1.2-Math.hypot(st.x-q.x,st.z-q.z)/60,0,1);if(n>0.03)sfx(k,{v:n,en:{x:q.x,y:q.y??EQ_.pasillo,z:q.z}});};
function camSuceso(ev){
  const e=EV.e,D={x:esqX(EQ_.desague.u),y:CAM_BOCA,z:esqZ(23)},mio=ev.j===undefined?false:typeof ev.j==="object"?ev.j===players[0]:misMio(ev.j)===0,nom=()=>enRed?misNombre(typeof ev.j==="object"?ev.j.id:ev.j):"";
  switch(ev.t){
    case"sube":if(evAqui())toast("VOLVIÓ A TAPAR · EL AGUA SUBE: AL PASILLO O A UNA BALSA","#ffb347",true);camOye("clang",D,1.2);return true;
    case"seca":if(evAqui())toast("SE QUEDÓ SIN AGUA · DENLE EN LA CARA ANTES DE QUE VUELVA A TAPAR","#83ffd7",true);return true;
    case"solto":{const z=camJefe();CAMV.vuela=1;CAMV.de=z?[z.x,z.y+5,z.z-2.4]:[esqX(36),EQ_.pasillo+1,esqZ(16.5)];if(z?.zm.K){z.zm.K.h.tapa.getWorldPosition(_cvA);if(_cvA.y>EQ_.fondo)CAMV.de=_cvA.toArray();}
      camOye("clang",D,1.6);camOye("ruge",D,1);aguaSilbido(700);if(evAqui())st.shake=Math.max(st.shake,0.3);return true;}
    case"abierto":toast("SE LO LLEVÓ EL AGUA · SU TAPA QUEDÓ EN EL PILAR, Y ES MÁS ANCHA QUE EL DESAGÜE","#e8dcc0",true);estanqueGuardar();return true;
    case"toma":if(mio)return true;toast(nom()+(ev.que==="botonera"?" MANEJA LA GRÚA":ev.que==="gancho"?" ESTÁ ENGANCHANDO LA TAPA":" TIENE UN VOLANTE"),"#83ffd7",true);return true;
    case"llego":if(evAqui())toast("EL GANCHO LLEGÓ · HAY QUE ENGANCHAR LA TAPA, EN EL PILAR","#83ffd7",true);camOye("clang",CAMV.gancho.position,0.8);return true;
    case"engancha":if(evAqui())toast("ENGANCHADA · A LA BOTONERA, EN LA SALA CENTRAL","#9dffc9",true);camOye("cadena",CAMV.gancho.position,1.4);return true;
    case"sobre":if(evAqui())toast("CUELGA FRENTE AL DESAGÜE · CALMEN LA CORRIENTE CON UN VOLANTE Y BÁJENLA","#83ffd7",true);return true;
    case"fuerte":if((e.at.get(camYo())||e.at.get(0))==="botonera")toast("LA CORRIENTE NO DEJA BAJARLA · GIRA UN VOLANTE PRIMERO","#ffb347",true);return true;
    case"azota":CAMV.golpe=1;camOye("martillazo",D,1.5);camOye("clang",D,1.8);puff(D.x,D.y+0.4,D.z-0.5,24,CAM_AGUA[1],5,4,9,0.6);if(evAqui())st.shake=Math.max(st.shake,0.35);if(evAqui())toast("LA CORRIENTE LA ESTRELLÓ CONTRA EL MURO · CALMEN EL AGUA","#ff7a5a",true);return true;
    case"calza":camOye("clang",D,2);camOye("tapa",D,1.6);puff(D.x,D.y,D.z-0.4,20,CAM_AGUA[1],4,3,9,0.6);if(evAqui())st.shake=Math.max(st.shake,0.3);if(evAqui())toast("CALZÓ · NO SUELTEN LA BOTONERA HASTA QUE EL AGUA LA PEGUE","#ffe2a8",true);return true;
    case"frase":rubenDice("ag_aguanta2",true);return true;
    case"ceba":toast(e.paso>=3?"SE VACIÓ Y LA TAPA SE DESPEGÓ · LA BOMBA CEBA DE NUEVO":"SE VACIÓ · LA BOMBA CEBA DE NUEVO","#ffb347",true);return true;
    case"ahogo":if(!enRed)hurt(ev.dano);if(ev.hoyo){st.shake=Math.max(st.shake,0.4);camOye("plaf",D,1);if(ev.hoyo===1)toast("EL DESAGÜE TE CHUPÓ CONTRA EL MURO · ALÉJATE DEL REMOLINO","#ff5060",true);}else toast("LA CORRIENTE TE LLEVA A LA ESCALERA","#ffb347",true);return true;
  }
  return false;
}
// el silbido con que don Mario llamaba a su perro
function aguaSilbido(t=0){for(const q of [0,900])audLuego(()=>{tone(1150,1720,0.22,"sine",0.06);audLuego(()=>tone(1720,1180,0.34,"sine",0.06),240);},t+q);}

/* ---- lo que dice el panel ---- */
function camPanel(e){
  if(e.fase===2){const z=camJefe(),a=z?.aho.acc;return[e.llena?"SUBE":camSeca(e)?"SECA":"BAJA · "+camPc(e)+" %",a==="jala"?"NO DA MÁS":a==="varado"||a==="repta"||a==="raspa"?"SE ARRASTRA A TAPAR · DENLE EN LA CARA":a==="tapona"||a==="grieta"?"ESTÁ TAPANDO DE NUEVO":a==="borde"?"SE COLGÓ DEL BORDE · AHORA":camHace(e,"valvula")?"CON EL VOLANTE SE VACÍA MÁS RÁPIDO":"SOSTENER UN VOLANTE LA VACÍA MÁS RÁPIDO"];}
  const calma=" · CORRIENTE "+(e.cal>=TAP_.pide?"CALMA":"FUERTE");
  return[e.llena?"CEBANDO":"QUEDA "+camPc(e)+" %"+calma,["LLEVEN LA GRÚA HASTA LA TAPA · BOTONERA, SALA CENTRAL","ENGANCHEN LA TAPA · PILAR DE LA B","CUÉLGUENLA FRENTE AL DESAGÜE · BOTONERA",e.cal>=TAP_.pide?"AHORA · BAJEN LA TAPA CON LA BOTONERA":"CALMEN LA CORRIENTE · SOSTENER UN VOLANTE","NO SUELTEN LA BOTONERA · "+Math.round(e.k*100)+" %"][e.paso]];
}
const camPc=e=>Math.round(clamp((e.h-CEQ_.seca)/((e.fase===4?TAP_.empieza:CEQ_.alta)-CEQ_.seca),0,1)*100);

/* ---- lo que hay que usar ---- */
{
  const e=()=>EV.e,pc=v=>v>0.01?" · "+Math.round(v*100)+" %":"",uso=(que,txt,r=1.5)=>{const u={...EV_P[que],r,height:1.2,propia:true,mision:true,fn:()=>{CAMV.mano={u,que};CAMV.manda=0;},si:()=>EV.on&&camSirve(e(),que)};Object.defineProperty(u,"txt",{get:txt});EV.usos.push(u);};
  for(const q of ["valvulaA","valvulaB"])uso(q,()=>e().fase===2?"MANTENER · ABRIR EL VOLANTE, VACIAR MÁS RÁPIDO":"MANTENER · CERRAR EL VOLANTE, CALMAR LA CORRIENTE"+pc(e().cal));
  uso("botonera",()=>["MANTENER · TRAER LA GRÚA HASTA LA TAPA","","MANTENER · LLEVAR LA TAPA AL DESAGÜE","MANTENER · BAJAR LA TAPA"+pc(e().k),"MANTENER · QUE NO SE SUELTE"+pc(e().k)][e().paso]);
  uso("gancho",()=>"MANTENER · ENGANCHAR LA TAPA"+pc(e().k),1.7);
}
