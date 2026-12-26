/* Metrorunners · js/juego/torre-puerta-vista.js — la puerta de la esquina en pantalla: la cortina que baja y se hincha con cada golpe, la tranca, la máquina de bebidas con la huella de por
   dónde la venían arrastrando, la radio rota, las posturas y lo que se oye. Reglas en torre-puerta.js; en red las corre el servidor (js/core/red-misiones.js).
   Probar directo, solo: ?mision=puerta (no toca la partida guardada). Solo navegador. Script clásico: va después de avanzadas-vista.js. */
"use strict";
const PTAV_LUZ=avzLuz(0xffd2a0,1.15);
const PTAV={g:null,mano:null,manda:0,poses:new Map(),t:0,golpe:0,sube:0,k:0,dijo:false,manos:null,bate:null},ptaYo=()=>players[0].id;
const PTAV_T=[0.72,4.78],PTAV_ALTO=2.8,PTAV_NX=30,PTAV_NY=44; // de dónde a dónde va la cortina, y sus mallas
const ptaV=(t,d,y)=>new THREE.Vector3(...PTA_L.p(t,y,d));

function ptaHace(que){
  if(enRed){misionPide("torre","puerta",que);return;}
  const r=avanzadaUsar(AVZ.a,players[0],"puerta",que);if(typeof r==="string")avzNo(r);else if(r)avzContar(r);
}
function ptaSuelta(){if(enRed)misionPide("torre","suelta");else AVZ.a.pta.at.delete(players[0].id);}

/* ---- las piezas ---- */
function ptaTrancaMalla(){ // fierro cuadrado de 1,9 m con las puntas dobladas y pintura gastada; la base en el origen
  const g=new THREE.Group(),m=conMat(0x7a4a34),p=conMat(0x9a9488);
  const pon=(w,h,d,x,y,z,q=m,rz=0)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),q);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o);};
  pon(1.9,0.055,0.055,0,0,0);for(const s of [-1,1]){pon(0.055,0.13,0.055,s*0.93,0.045,0);pon(0.16,0.062,0.062,s*0.42,0,0,p);}
  return g;
}
const ptaMano=()=>({malla:(()=>{const g=new THREE.Group(),b=ptaTrancaMalla();b.position.y=0.3;g.add(b);return g;})(),asa:[0.4,0.3,0]});
function ptaMaquinaMalla(){
  const g=new THREE.Group(),rojo=conMat(0x8c2f28),osc=conMat(0x1d2022),gris=conMat(0x6a6f70),W=0.94,H=1.83,D=0.76;
  const pon=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  pon(cajaBisel(W,H-0.08,D,0.025),rojo,0,H/2+0.04,0);for(const x of [-0.38,0.38])for(const z of [-0.29,0.29])pon(caja(0.08,0.09,0.08),osc,x,0.045,z);
  // la cara, hacia el pasillo: vitrina sin luz con latas, letrero, monedero y boca de salida (sin marca)
  const z=D/2;pon(caja(0.62,1.16,0.02),osc,-0.12,1.14,z);
  for(let f=0;f<5;f++){pon(caja(0.6,0.012,0.1),gris,-0.12,0.64+f*0.22,z+0.02);for(let i=0;i<6;i++){if((f*7+i*3)%5<2)continue;pon(new THREE.CylinderGeometry(0.033,0.033,0.115,10),conMat([0xb9a13c,0x3c6f8a,0x9c4a3a,0x5e7d4a][(f+i)%4]),-0.36+i*0.096,0.705+f*0.22,z+0.035);}}
  const vid=pon(caja(0.64,1.18,0.012),new THREE.MeshStandardMaterial({color:0x9fb4b4,transparent:true,opacity:0.2,roughness:0.12}),-0.12,1.14,z+0.085);vid.castShadow=false;
  for(const x of [-0.45,0.21])pon(caja(0.03,1.22,0.1),osc,x,1.14,z+0.045);for(const y of [0.54,1.74])pon(caja(0.69,0.03,0.1),osc,-0.12,y,z+0.045);
  pon(caja(0.17,0.34,0.03),gris,0.34,1.22,z+0.012);pon(caja(0.05,0.012,0.012),osc,0.34,1.3,z+0.03);for(let i=0;i<6;i++)pon(caja(0.035,0.028,0.012),osc,0.31+(i%2)*0.055,1.2-(i>>1)*0.045,z+0.03);pon(caja(0.6,0.2,0.03),osc,-0.12,0.32,z+0.008);
  const c=document.createElement("canvas");c.width=64;c.height=256;const x=c.getContext("2d");x.fillStyle="#d8cfb8";x.fillRect(0,0,64,256);x.fillStyle="#7c2a24";x.save();x.translate(32,128);x.rotate(-Math.PI/2);x.font="bold 40px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("BEBIDAS",0,2);x.restore();
  x.fillStyle="rgba(60,40,28,.35)";for(let i=0;i<90;i++)x.fillRect(Math.random()*64,Math.random()*256,Math.random()*5,Math.random()*14);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;pon(caja(0.17,0.62,0.012),new THREE.MeshStandardMaterial({map:t,roughness:0.8}),0.34,0.72,z+0.012);
  return g;
}
function ptaRadioMalla(){ // la misma de los suyos, con la tapa abierta, la pantalla rota y la antena doblada
  const g=new THREE.Group(),neg=conMat(0x23282a),pon=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  pon(cajaBisel(0.11,0.06,0.25,0.012),neg,0,0.03,0);pon(new THREE.CylinderGeometry(0.008,0.012,0.13,8),neg,0.035,0.035,-0.18,Math.PI/2);pon(new THREE.CylinderGeometry(0.006,0.008,0.1,8),neg,0.062,0.05,-0.27,Math.PI/2-0.35,0.7);
  pon(caja(0.075,0.004,0.07),conMat(0x59624f),0,0.062,-0.04);for(const [a,x] of [[0.6,-0.01],[-0.4,0.012],[1.5,0]])pon(caja(0.07,0.002,0.003),conMat(0xc9cfc0),x,0.0645,-0.04,0,a);
  for(let i=0;i<4;i++)pon(caja(0.06,0.003,0.006),conMat(0x0d1011),0,0.0615,0.04+i*0.017);pon(cajaBisel(0.09,0.012,0.11,0.004),neg,-0.13,0.012,0.09,0,0.8,0.1);
  pon(new THREE.CylinderGeometry(0.014,0.014,0.022,12),conMat(0x8a7a3c),-0.03,0.04,-0.13,Math.PI/2);
  const led=PTAV.led=pon(new THREE.SphereGeometry(0.006,8,6),new THREE.MeshBasicMaterial({color:0xff5a30}),0.035,0.064,-0.09);led.castShadow=false;const h=PTAV.brillo=glow(0xff5a30,0.35,0.35,0.6);h.position.set(0.035,0.09,-0.09);g.add(h);
  return g;
}
function ptaTexCortina(){ // zinc con mugre, óxido abajo y las abolladuras viejas de cuando él la afirmaba
  const c=document.createElement("canvas"),W=c.width=1024,H=c.height=704,x=c.getContext("2d"),R=aRand(511);x.fillStyle="#8b8f8c";x.fillRect(0,0,W,H);
  for(let i=0;i<PTAV_NY;i++){const y=i*16,g=x.createLinearGradient(0,y,0,y+16);g.addColorStop(0,"rgba(20,22,22,.75)");g.addColorStop(0.25,"rgba(255,255,255,.16)");g.addColorStop(0.7,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(20,22,22,.5)");x.fillStyle=g;x.fillRect(0,y,W,16);}
  for(let i=0;i<260;i++){const a=R()*W,b=R()*H,l=20+R()*150;x.fillStyle="rgba("+(R()<0.5?"96,58,34,":"40,36,32,")+(0.05+R()*0.16)+")";x.fillRect(a,b,2+R()*7,l);}
  const g=x.createLinearGradient(0,H*0.72,0,H);g.addColorStop(0,"rgba(92,50,28,0)");g.addColorStop(1,"rgba(92,50,28,.7)");x.fillStyle=g;x.fillRect(0,H*0.72,W,H*0.28);
  for(const [a,b,r] of [[430,300,120],[590,330,130],[510,470,110]]){const q=x.createRadialGradient(a,b,6,a,b,r);q.addColorStop(0,"rgba(26,18,14,.6)");q.addColorStop(0.7,"rgba(26,18,14,.22)");q.addColorStop(1,"rgba(26,18,14,0)");x.fillStyle=q;x.fillRect(a-r,b-r,r*2,r*2);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function ptaArma(){
  const g=PTAV.g=new THREE.Group(),giro=PTA_GIRO,fe=conMat(0x3d4244),pon=(o,q,ry=giro)=>{o.position.set(q.x,q.y,q.z);o.rotation.y=ry;g.add(o);return o;},malla=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;return o;};
  // el cajón donde se enrolla, y las dos guías
  const [t0,t1]=PTAV_T,L=t1-t0;pon(malla(cajaBisel(L+0.24,0.42,0.4),conMat(0x565b5c)),ptaV((t0+t1)/2,0.25,PTAV_ALTO+0.17));
  for(const t of [t0,t1])pon(malla(cajaBisel(0.09,PTAV_ALTO,0.12),fe),ptaV(t,0.1,0.15+PTAV_ALTO/2));
  const G=new THREE.PlaneGeometry(1,1,PTAV_NX,PTAV_NY),m=new THREE.MeshStandardMaterial({map:ptaTexCortina(),roughness:0.55,metalness:0.45,side:THREE.DoubleSide});
  const c=PTAV.cor=malla(G,m);c.frustumCulled=false;g.add(c);
  PTAV.zoc=new THREE.InstancedMesh(new THREE.BoxGeometry(L/PTAV_NX+0.012,0.085,0.06),fe,PTAV_NX);PTAV.zoc.castShadow=true;PTAV.zoc.frustumCulled=false;g.add(PTAV.zoc); // el zócalo de abajo: se dobla con ella
  // la cadena, por dentro
  const M=new THREE.InstancedMesh(new THREE.TorusGeometry(0.022,0.006,5,8),conMat(0x8a8d8a),46);PTAV.cad=M;M.frustumCulled=false;g.add(M);
  // una luz de emergencia sobre el vano: con la puerta en juego se tiene que ver
  pon(malla(cajaBisel(0.34,0.13,0.1),fe),ptaV(PTA_MEDIO,-0.26,3.02));PTAV.foco=pon(new THREE.Mesh(new THREE.BoxGeometry(0.28,0.07,0.02),new THREE.MeshBasicMaterial({color:0xffd9a8})),ptaV(PTA_MEDIO,-0.32,3.02));
  // los ganchos, en los dos fierros del vano
  for(const t of [1.95,3.55]){pon(malla(cajaBisel(0.09,0.16,0.05),fe),ptaV(t,-0.24,1.1));pon(malla(cajaBisel(0.09,0.03,0.14),fe),ptaV(t,-0.32,1.05));pon(malla(cajaBisel(0.09,0.13,0.025),fe),ptaV(t,-0.385,1.1));}
  PTAV.tranca=ptaTrancaMalla();g.add(PTAV.tranca);PTAV.luzT=glow(0xffb050,1.1,1.1,0.5);g.add(PTAV.luzT);
  // en la cortina del local de al lado, los ganchos vacíos quedan
  const q=PTA_.tranca,x=PTAV.pared=-25.12;for(const s of [-1,1]){pon(malla(cajaBisel(0.05,0.14,0.08),fe),{x,y:1.05,z:q.z+s*0.72},0);pon(malla(cajaBisel(0.12,0.03,0.08),fe),{x:x+0.06,y:0.99,z:q.z+s*0.72},0);}
  PTAV.maq=ptaMaquinaMalla();PTAV.maq.rotation.y=giro+Math.PI;g.add(PTAV.maq);
  // la huella: dos rayas donde la venían arrastrando desde el fondo del hall
  const rm=new THREE.MeshStandardMaterial({color:0x2a2622,transparent:true,opacity:0.55,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});PTAV.raya=[-0.36,0.36].map(u=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(0.075,1),rm);o.rotation.set(-Math.PI/2,0,giro,"YXZ");o.rotation.order="YXZ";o.rotation.set(-Math.PI/2,giro,0);o.userData.u=u;o.receiveShadow=true;g.add(o);return o;});
  PTAV.radio=pon(ptaRadioMalla(),PTA_Q.radio,giro+0.9);
  scene.add(g);
}
const _ptM=new THREE.Matrix4(),_ptQ=new THREE.Quaternion(),_ptE=new THREE.Euler(),_ptU=new THREE.Vector3(1,1,1),_ptV=new THREE.Vector3();
function ptaCortina(p,firme){
  const P=PTAV.cor.geometry.attributes.position,[t0,t1]=PTAV_T,cerrada=p.f>=PTA_F.aguanta&&p.f<PTA_F.vieja,b=cerrada?1:p.baja,tira=p.f===PTA_F.cae?0.03*Math.sin(PTAV.t*9)*(p.baja>0&&p.baja<1?1:0):0;
  const abajo=lerp(2.16,0.2,b)+tira,chueca=0.2*(1-b),alza=0.62*PTAV.sube,hin=0.2*PTAV.golpe*(firme?0.35:1)*(p.tranca?0.55:1)+0.07*PTAV.sube;let i=0;
  for(let f=0;f<=PTAV_NY;f++){const v=f/PTAV_NY;for(let c=0;c<=PTAV_NX;c++,i++){
    const u=c/PTAV_NX,t=lerp(t0+0.03,t1-0.03,u),e=Math.exp(-(((t-PTA_MEDIO)/0.85)**2)),y1=abajo+chueca*(u-0.5)*2+alza*e;
    const y=lerp(PTAV_ALTO,y1,v),o=Math.sin(v*Math.PI*0.93),q=PTA_L.p(t,y,0.1-hin*e*o+(f&1?0.012:-0.012)+0.018*Math.sin(t*7+v*5)*b);P.setXYZ(i,q[0],q[1],q[2]);}}
  P.needsUpdate=true;PTAV.cor.geometry.computeVertexNormals();
  for(let c=0,b0=PTAV_NY*(PTAV_NX+1);c<PTAV_NX;c++){const i=b0+c,dx=P.getX(i+1)-P.getX(i),dy=P.getY(i+1)-P.getY(i),dz=P.getZ(i+1)-P.getZ(i);
    PTAV.zoc.setMatrixAt(c,_ptM.compose(_ptV.set(P.getX(i)+dx/2,P.getY(i)+dy/2+0.02,P.getZ(i)+dz/2),_ptQ.setFromEuler(_ptE.set(0,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),"YXZ")),_ptU));}
  PTAV.zoc.instanceMatrix.needsUpdate=true;
  const jala=p.f===PTA_F.cae&&[...p.at.values()].includes("baja")?PTAV.t*1.1:0;
  for(let k=0;k<46;k++){const w=((k*0.045-jala*0.6)%2.07+2.07)%2.07,q=PTA_L.p(3.42+0.01*Math.sin(w*4+PTAV.t*2),2.72-w,-0.3);_ptE.set(0,PTA_GIRO+(k&1?Math.PI/2:0),0,"YXZ");PTAV.cad.setMatrixAt(k,_ptM.compose(_ptV.set(q[0],q[1],q[2]),_ptQ.setFromEuler(_ptE),_ptU));}PTAV.cad.instanceMatrix.needsUpdate=true;
}
function ptaPinta(dt){
  const a=AVZ.a,p=a.pta,F=PTA_F,va=ptaVa(a),firme=[...p.at.values()].includes("afirma");
  PTAV.golpe=Math.max(0,PTAV.golpe-dt*(PTAV.golpe>0.5?5:1.9));PTAV.sube+=(Math.min(1,p.f===F.aguanta?p.cede:0)-PTAV.sube)*Math.min(1,9*dt);
  const quieta=p.f===F.vieja||!va&&PTAV.golpe<=0;if(!quieta||PTAV.pinto!==p.f){ptaCortina(p,firme);PTAV.pinto=p.f;}
  // la tranca: en el local de al lado, en el suelo, en manos de alguien o puesta
  const T=PTAV.tranca,q=ptaTranca(a),s=a.sueltas.tranca;PTAV.luzT.visible=p.f===F.aguanta&&!!q;
  if(p.tranca){T.visible=true;const v=ptaV(PTA_MEDIO,-0.33,1.11-0.02*PTAV.golpe);T.position.copy(v);T.rotation.set(0,PTA_GIRO,0);}
  else{T.visible=!!q;if(s){T.position.set(s.x,s.y+0.04,s.z);T.rotation.set(0,0.5,0);}else{T.position.set(PTAV.pared+0.07,1.04,PTA_.tranca.z);T.rotation.set(0,Math.PI/2,0);}PTAV.luzT.position.copy(T.position);PTAV.luzT.position.y+=0.1;}
  // la máquina se bambolea al avanzar
  {const on=p.f>0&&p.f<F.vieja,q=ptaP(PTA_MEDIO,-1.3);Object.assign(PTAV_LUZ,{x:q.x,y:2.7,z:q.z,off:!on||PTAV.golpe>0.6&&PTAV.t%0.12<0.05});PTAV.foco.material.color.setHex(PTAV_LUZ.off?0x3a3026:0xffd9a8);}
  const c=ptaMaq(p),e=[...p.at.values()].includes("empuja")&&!p.traba,M=PTAV.maq,d=Math.min(1,10*dt);if(!PTAV.mx||Math.hypot(PTAV.mx.x-c.x,PTAV.mx.z-c.z)>1.5)PTAV.mx={x:c.x,z:c.z};PTAV.mx.x+=(c.x-PTAV.mx.x)*d;PTAV.mx.z+=(c.z-PTAV.mx.z)*d;
  M.position.set(PTAV.mx.x,0.15,PTAV.mx.z);const b=PTAV.bam=(PTAV.bam||0)+((e?1:0)-(PTAV.bam||0))*Math.min(1,6*dt);M.rotation.set(-0.045*b-0.03*PTAV.golpe*(p.maq>=1?1:0),PTA_GIRO+Math.PI,0.018*Math.sin(PTAV.t*7)*b,"YXZ");
  if(e&&(PTAV.arr=(PTAV.arr||0)-dt)<=0){PTAV.arr=0.42;ptaOye("cruje",c,0.6);_ptV.set(c.x,0.2,c.z);puff(c.x,0.25,c.z,3,0x9a9184,1.2,1.1,3,0.2);}
  const d0=PTA_.maquina.desde+2.6,d1=lerp(PTA_.maquina.desde,PTA_.maquina.hasta,p.maq);for(const o of PTAV.raya){o.scale.y=d0-d1;o.position.copy(ptaV(PTA_MEDIO+o.userData.u,-(d0+d1)/2,0.157));}
  PTAV.radio.visible=p.f>0&&p.f<F.vieja; // está ahí desde el principio: quien mira, la ve antes
  const on=p.f===F.radio&&PTAV.t%1.7<0.12;PTAV.led.visible=PTAV.brillo.visible=on||p.f===F.radio&&PTAV.t%1.7<1.0&&Math.sin(PTAV.t*60)>0.2;
  if(p.f===F.radio&&(PTAV.est=(PTAV.est||0)-dt)<=0){PTAV.est=1.7+Math.random();const k=clamp(1.1-Math.hypot(st.x-PTA_Q.radio.x,st.z-PTA_Q.radio.z)/14,0,1);if(k>0)_noiseBurst(0.5+Math.random()*0.5,1900,"bandpass",1.1,0.035*k,1300);}
}

/* ---- las posturas ---- colgarse de la cadena; de espaldas a la cortina, con las piernas trabadas; calzar la tranca; empujar con todo el cuerpo ---- */
function ptaPostura(que,t){
  const s=Math.sin,G=PTAV.golpe;
  if(que==="baja"){const g=s(t*5.4),b=Math.max(0,g);return{spRX:-0.04-0.24*b,chRX:-0.1*b,hdRX:0.3-0.25*b,spRY:0.12*g,shLX:2.55-0.7*Math.max(0,g),shRX:2.55-0.7*Math.max(0,-g),elL:0.35+0.9*Math.max(0,g),elR:0.35+0.9*Math.max(0,-g),shLZ:0.12,shRZ:-0.12,thLX:0.18+0.32*b,knL:0.25+0.55*b,thRX:-0.05+0.3*b,knR:0.2+0.5*b};}
  if(que==="afirma"){const r=0.015*s(t*2.6),tr=0.018*s(t*31)*(0.35+G);
    return{hipsRX:0.34-0.1*G,spRX:0.1+r-0.2*G,chRX:0.05-0.14*G+tr,hdRX:-0.38-0.2*G,hdRY:0.42*s(t*0.55),shLX:-0.62+0.2*G,shRX:-0.56+0.2*G,shLZ:-0.5,shRZ:0.5,elL:0.62,elR:0.68,thLX:0.42+0.14*G,knL:0.7+0.24*G,anL:0.1,thRX:0.1+0.12*G,knR:0.34+0.2*G,anR:0.1};} // el cuerpo entero echado atrás, los talones clavados adelante
  if(que==="pone"){const g=s(t*8);return{spRX:-0.26+0.04*g,chRX:-0.12,hdRX:-0.1,thLX:0.4,knL:0.45,thRX:-0.2,knR:0.3};}
  const g=s(t*7),q=0.02*s(t*27);return{spRX:-0.5+0.03*g,chRX:-0.2+q,hdRX:0.42,shLX:1.62+0.05*g,shRX:1.62-0.05*g,elL:0.42+0.1*g,elR:0.42-0.1*g,shLZ:0.08,shRZ:-0.08};
}
function ptaPoses(dt){
  const Q=new Map();if(ptaVa(AVZ.a))for(const [id,que] of AVZ.a.pta.at){const yo=id===0||id===ptaYo(),o=yo?null:otros.get(id),K=yo?CUERPO:o?.K;if(K)Q.set(K,{que,s:yo?st:o.s});}
  for(const [K,q] of Q){
    let m=PTAV.poses.get(K);if(!m||K.gesto!==m)PTAV.poses.set(K,m=K.gesto={para:true,w:0,P:{}});m.w=Math.min(1,m.w+dt*4.5);m.P=ptaPostura(q.que,PTAV.t);if(q.que!=="pone")K.libre=true;
    const f=q.que==="afirma"?PTA_GIRO:PTA_GIRO+Math.PI,s=q.s;if(s){let d=f-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,10*dt);s.pface=s.face;}
  }
  for(const [K,m] of PTAV.poses)if(!Q.has(K)){if(K.gesto!==m){PTAV.poses.delete(K);K.libre=false;continue;}K.libre=false;if((m.w-=dt*5)<=0){K.gesto=null;PTAV.poses.delete(K);}}
}

/* ---- lo que pasó ---- */
const ptaOye=(k,q,v=1,o)=>{const n=v*clamp(1.2-Math.hypot(st.x-q.x,st.z-q.z)/60,0,1);if(n>0.03)sfx(k,{v:n,en:{x:q.x,y:1.4,z:q.z},...o});};
// lo llama avzContar. Devuelve si hay que guardar, o undefined si no es de aquí
function ptaSuceso(e){
  const Q=PTA_Q.afirma,mio=e.j===undefined?false:typeof e.j==="object"?e.j===players[0]:misMio(e.j)===0,nom=()=>enRed?misNombre(typeof e.j==="object"?e.j.id:e.j):"";
  switch(e.t){
    case"puerta":PTAV.dijo=false;radio("LA PUERTA DE LA ESQUINA QUEDÓ SOLA","Cayó. Pero la puerta de la esquina la sostenía él, y vienen más.","#ffb347");rubenDice("pt_vienen",true);avzMarcaPuerta();return true;
    case"pta_baja":ptaOye("cadena",PTA_Q.baja,1);ptaOye("cruje",PTA_Q.baja,0.8);return false;
    case"pta_cerrada":ptaOye("clang",Q,2);ptaOye("escombro",Q,0.7);st.shake=Math.max(st.shake,0.2);rubenDice("pt_traba",true);toast("ABAJO · ESA CORTINA SOLA NO AGUANTA","#ffb347",true);return false;
    case"pta_afirma":if(!mio)toast(nom()+" ESTÁ AFIRMANDO LA PUERTA","#83ffd7",true);return false;
    case"pta_toma":sfx("recoge");toast(mio?"CRÚZALA EN LOS GANCHOS, ENTRE GOLPE Y GOLPE":nom()+" TRAE LA TRANCA","#e8dcc0",true);return false;
    case"pta_aviso":for(let i=0;i<4;i++)audLuego(()=>ptaOye("pisada",Q,0.5+i*0.18),i*330);ptaOye("ruge",Q,e.n>1?0.8:0.45);return false;
    case"pta_golpe":{
      PTAV.golpe=1;ptaOye("martillazo",Q,1.5);ptaOye("clang",Q,1.4);const v=ptaV(PTA_MEDIO,-0.1,2.5);puff(v.x,v.y,v.z,10,0x9a9184,1.6,-0.4,5,0.5);
      const d=Math.hypot(st.x-Q.x,st.z-Q.z);if(d<14)st.shake=Math.max(st.shake,(AVZ.a.pta.at.has(ptaYo())&&AVZ.a.pta.at.get(ptaYo())==="afirma"?0.55:0.3)*(1-d/16));
      if(!e.firme)toast(e.cede>0.65?"SE ESTÁ ABRIENDO · APÓYATE EN LA CORTINA":"LA CORTINA CEDE · NADIE LA AFIRMA","#ff7a5a",true);return false;}
    case"pta_cae":if(mio)toast("EL GOLPE TE BOTÓ LA TRANCA","#ff7a5a",true);ptaOye("clang",Q,1.5);return false;
    case"pta_entran":radio("SE METEN POR DEBAJO","¡Se están metiendo por debajo! Sáquenlos y vuelvan a la puerta.","#ff5060");ptaOye("escombro",Q,1.4);return false;
    case"pta_tranca":ptaOye("clang",Q,2.2);ptaOye("martillazo",Q,0.5);toast("LA TRANCA ENTRÓ · AHORA ALGO PESADO","#9dffc9",true);return false;
    case"pta_empuja":ptaOye("cruje",ptaMaq(AVZ.a.pta),1);return false;
    case"pta_frase":rubenDice("pt_aguanta"+(e.n+1),true);return false;
    case"pta_abierta":toast("SE FUERON TODOS · LEVANTARON LA CORTINA","#ff7a5a",true);return false;
    case"pta_queda":
      ptaOye("martillazo",Q,1);PTAV.golpe=0.8;PTAV.bate=[1.9,3.3,5.2]; // golpean igual, tres veces más, y no se mueve
      toast("SUÉLTENLA · SE SOSTIENE SOLA","#9dffc9",true);return true;
    case"pta_radio":sfx("radio");_noiseBurst(1.8,2000,"bandpass",1,0.07,1200);radio("","... kzzz ... —co más ... kzzzz ...","#c9b48a","UNA RADIO ROTA · CANAL DE PM-01");rubenDice("pt_radio",true);return true;
  }
}
const avzMarcaPuerta=()=>toast("PLANTA BAJA · LA ENTRADA DE LA ESQUINA, HACIA LA AVENIDA","#e8dcc0");

/* ---- lo que hay que usar ---- */
{
  const pc=v=>v>0?" · "+Math.round(v*100)+" %":"",p=()=>AVZ.a.pta,lleva=()=>AVZ.a.cargas.has(0),va=f=>AVZ.on&&p().f===f,F=PTA_F;
  const uso=(que,si,txt,mantiene=true)=>{const u={x:0,y:0.17,z:0,r:1,height:1.5,propia:true,mision:true,txt:"",fn:()=>{if(mantiene){PTAV.mano={u,que};PTAV.manda=0;}else ptaHace(que);},
    si:()=>{if(!AVZ.on||!ptaVa(AVZ.a)||!si())return false;const q=ptaLugar(AVZ.a,que);if(!q)return false;Object.assign(u,{x:q.x,y:q.y,z:q.z,r:q.r+0.2});u.txt=txt();return true;}};AVZ.usos.push(u);};
  uso("baja",()=>va(F.cae),()=>"MANTENER · COLGARSE DE LA CADENA Y BAJAR LA CORTINA"+pc(p().baja));
  uso("tranca",()=>va(F.aguanta)&&!lleva(),()=>"SACAR LA TRANCA · CON LAS DOS MANOS",false);
  uso("pone",()=>va(F.aguanta)&&lleva(),()=>"MANTENER · CRUZAR LA TRANCA EN LOS GANCHOS"+pc(p().pone));
  uso("afirma",()=>va(F.aguanta)&&!lleva(),()=>"MANTENER · AFIRMARLA CON LA ESPALDA");
  uso("empuja",()=>va(F.aguanta)&&!lleva(),()=>p().traba==="tranca"?"AHÍ QUEDA · PRIMERO VA LA TRANCA, DETRÁS NO CABE":p().traba==="alguien"?"HAY ALGUIEN ADELANTE":"MANTENER Y CAMINAR · EMPUJAR LA MÁQUINA"+pc(p().maq));
  uso("radio",()=>va(F.radio),()=>"RECOGER LO QUE QUEDÓ EN EL SUELO",false);
}

/* ---- para probarla sin hacer la torre: ?mision=puerta ---- */
function ptaProbar(){const q=ptaP(2,-6);respawnAt(q.x,0.17,q.z,PTA_GIRO+Math.PI);avzContar((()=>{const L=[];AVZ.a.pta=ptaNueva();ptaParte(AVZ.a,L);return L;})());}

/* ---- un cuadro (lo llama updAvanzadas) ---- */
function updPuerta(dt){
  const a=AVZ.a,p=a.pta;if(!paused)PTAV.t+=dt;
  if(a.cargas.get(0)==="tranca"){if(!PTAV.manos)PTAV.manos={tp:ptaMano(),fp:ptaMano()};if(AVZ.enManos!==PTAV.manos){PTAV.antes=AVZ.enManos;AVZ.enManos=PTAV.manos;}}
  else if(PTAV.manos&&AVZ.enManos===PTAV.manos)AVZ.enManos=PTAV.antes;
  const M=PTAV.mano;
  if(M&&(paused||useCur!==M.u||!(keys.KeyE||gpPrev[12]))){PTAV.mano=null;ptaSuelta();}
  else if(M&&(PTAV.manda-=dt)<=0){PTAV.manda=0.4;if(!p.at.has(0)&&!p.at.has(ptaYo()))ptaHace(M.que);}
  ptaPoses(dt);
  const ver=AVZ.on&&escenas.current==="superficie"&&Math.hypot(st.x-PTA_Q.afirma.x,st.z-PTA_Q.afirma.z)<90;
  if(!ver){if(PTAV.g)PTAV.g.visible=false;PTAV_LUZ.off=true;return;}
  if(!PTAV.g)ptaArma();PTAV.g.visible=true;
  if(PTAV.bate&&!paused){PTAV.bate=PTAV.bate.map(v=>v-dt);if(PTAV.bate[0]<=0){PTAV.bate.shift();ptaSuceso({t:"pta_golpe",firme:true,cede:0});if(!PTAV.bate.length)PTAV.bate=null;}}
  ptaPinta(dt);
}
