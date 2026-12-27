/* Metrorunners · js/juego/torre-cortina-vista.js — las cortinas metálicas de la torre médica en pantalla: el paño que baja por sus guías, la mitad calada, el tirador que cuelga, los golpes de
   afuera y quien la baja: se empina, toma el tirador, le cuelga el peso, pasa las manos a la barra y la empuja hasta el suelo. El cuerpo sigue a la barra de verdad: las manos van puestas en
   ella y los pies, plantados. También la radio rota que queda en la esquina. Reglas en torre-cortina.js y avanzadas.js.
   Solo suena un golpe si hay una criatura tocándola. Solo navegador. Script clásico: va después de avanzadas-vista.js; corDespues la llama el bucle ya animados los cuerpos. */
"use strict";
const COR={t:0,L:[],P:{},cerro:{},cuerpos:new Map(),fp:false,mira:0,radio:null,cargan:[]};
const CORV={slat:0.08,nx:0.27,reja:[0.8,1.84],vara:0.104,eslabon:0.13,cuelga:0.38,ancho:0.2,vista:90}; // m: alto de cada tablilla · largo de cada paño · dónde va lo calado, desde la barra · entre varas · entre eslabones · largo del tirador · de su centro a cada mano · hasta dónde se dibuja
const corOcupa=()=>AVZ.on&&COR.L.some(q=>q[0]===0);

/* ---- las piezas ---- */
function corTextura(){ // zinc con mugre, óxido abajo y rayones
  const c=document.createElement("canvas"),W=c.width=1024,H=c.height=512,x=c.getContext("2d"),R=aRand(511);x.fillStyle="#868a87";x.fillRect(0,0,W,H);
  for(let i=0;i<340;i++){const a=R()*W,b=R()*H,l=20+R()*170;x.fillStyle="rgba("+(R()<0.5?"96,58,34,":"40,36,32,")+(0.05+R()*0.15)+")";x.fillRect(a,b,2+R()*8,l);}
  for(let i=0;i<70;i++){x.strokeStyle="rgba("+(R()<0.6?"190,192,186,":"30,28,26,")+(0.12+R()*0.2)+")";x.lineWidth=0.8+R();x.beginPath();const a=R()*W,b=R()*H;x.moveTo(a,b);x.lineTo(a+(R()-0.5)*90,b+(R()-0.5)*26);x.stroke();}
  const g=x.createLinearGradient(0,H*0.7,0,H);g.addColorStop(0,"rgba(92,50,28,0)");g.addColorStop(1,"rgba(92,50,28,.75)");x.fillStyle=g;x.fillRect(0,H*0.7,W,H*0.3);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
function corArma(id){
  const q=COR_Q[id],[t0,t1]=q.t,L=t1-t0,g=new THREE.Group(),fe=conMat(0x3d4244),malla=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  const pon=(geo,m,t,d,y)=>{const o=malla(geo,m),p=corPunto(q,t,d,y);o.position.set(p.x,p.y,p.z);o.rotation.y=q.giro;return o;};
  // el cajón donde se enrolla y las dos guías
  pon(cajaBisel(L+0.22,0.4,0.36),conMat(0x565b5c),(t0+t1)/2,COR_D+0.02,COR_.alto+0.17);
  for(const t of [t0,t1])pon(cajaBisel(0.09,COR_.alto-0.13,0.11),fe,t,COR_D,0.15+(COR_.alto-0.15)/2);
  const nx=Math.round(L/CORV.nx),K={q,g,L,nx,ver:-1,gol:[],pega:0,est:0,filas:[]};
  // las tablillas: tres filas de puntos cada una, con su lomo hacia la calle. h: alto desde la barra
  const n=Math.ceil((COR_.alto-COR_.abajo)/CORV.slat),pos=(nx+1)*n*3,uv=new Float32Array(pos*2),idx=[];
  for(let k=0;k<n;k++)for(const [f,d] of [[0,-0.004],[0.16,0.014],[0.84,0.014]])K.filas.push([(k+f)*CORV.slat,d]);
  K.filas.forEach(([h],f)=>{for(let c=0;c<=nx;c++){const i=f*(nx+1)+c;uv[i*2]=c/nx*L/3.2;uv[i*2+1]=h/(COR_.alto-COR_.abajo);
    if(f&&c<nx&&!(h>CORV.reja[0]+0.001&&h<CORV.reja[1]+0.001)){const a=i-nx-1;idx.push(a,a+1,i,a+1,i+1,i);}}});
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(new Float32Array(pos*3),3).setUsage(THREE.DynamicDrawUsage));G.setAttribute("uv",new THREE.BufferAttribute(uv,2));G.setIndex(idx);
  K.pano=malla(G,COR.mat||(COR.mat=new THREE.MeshStandardMaterial({map:corTextura(),roughness:0.5,metalness:0.5,side:THREE.DoubleSide})));
  const varias=(geo,m,n)=>{const o=new THREE.InstancedMesh(geo,m,n);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  K.nv=Math.round((CORV.reja[1]-CORV.reja[0])/CORV.vara)+1;K.ne=Math.floor((L-0.1)/CORV.eslabon);
  const zinc=conMat(0x7d8280);
  K.varas=varias(new THREE.CylinderGeometry(0.0075,0.0075,1,6),zinc,K.nv*nx);K.esl=varias(new THREE.BoxGeometry(0.02,1,0.007),zinc,(K.nv-1)*K.ne);
  K.barra=varias(new THREE.CylinderGeometry(0.03,0.03,1,10),fe,nx);K.fleje=varias(new THREE.BoxGeometry(0.02,1,0.05),fe,nx);
  // los tiradores: una manilla de fierro con dos cadenas, donde se para cada uno
  K.tira=q.agarra.map(()=>{const o=new THREE.Group();g.add(o);const m=new THREE.Mesh(new THREE.CylinderGeometry(0.0145,0.0145,0.6,10),conMat(0x8a5a3a));m.rotation.z=Math.PI/2;m.castShadow=true;o.add(m);
    const cad=new THREE.InstancedMesh(new THREE.TorusGeometry(0.013,0.0038,5,8),conMat(0x8a8d8a),26);cad.castShadow=true;o.add(cad);return{o,cad,a:0,y:0};});
  for(const o of [K.pano,K.varas,K.esl,K.barra,K.fleje,...K.tira.map(t=>t.cad)])o.frustumCulled=false;
  scene.add(g);return COR.P[id]=K;
}
/* ---- el paño: cada punto, según lo que lleva bajado, lo hundido que está y los golpes ---- */
const _coM=new THREE.Matrix4(),_coQ=new THREE.Quaternion(),_coU=new THREE.Vector3(),_coA=new THREE.Vector3(),_coB=new THREE.Vector3(),_coC=new THREE.Vector3(),COR_Y=new THREE.Vector3(0,1,0);
function corForma(K,b,mal){ // deja K.y(t): alto de la barra, y K.en(t,h,d,v): el punto
  const {q,L}=K,[t0]=q.t,ch=0.035*(1-b)*(q.o[0]%0.2>0?1:-1);
  K.y=t=>corAlto(b)+ch*((t-t0)/L-0.5)*2;
  K.en=(t,h,d,v)=>{
    const y=K.y(t)+h,s=Math.sin(clamp((y-0.1)/(COR_.alto-0.1),0,1)*Math.PI);let e=0.022*Math.sin(t*5.1+y*3)*b;
    for(const G of K.gol)e+=G.k*0.17*G.s*Math.exp(-(((t-G.t)/0.5)**2)-(((y-1.15)/0.75)**2))*Math.cos((1-G.k)*9);
    e-=mal*0.13*Math.exp(-(((t-(q.para[0]+q.para[1])/2)/0.9)**2)-(((y-1)/0.7)**2)); // hundida hacia adentro de tanto golpe
    const o=COR_D+d+e*s;return v.set(q.o[0]+q.u[0]*t+q.n[0]*o,y,q.o[1]+q.u[1]*t+q.n[1]*o);};
}
const corEntre=(m,i,a,b)=>{_coU.copy(b).sub(a);const l=_coU.length()||1e-6;m.setMatrixAt(i,_coM.compose(_coC.copy(a).add(b).multiplyScalar(0.5),_coQ.setFromUnitVectors(COR_Y,_coU.multiplyScalar(1/l)),_coU.set(1,l,1)));};
const corNada=(m,i)=>m.setMatrixAt(i,_coM.makeScale(0,0,0));
function corPinta(K){
  const {nx,L,q}=K,[t0]=q.t,P=K.pano.geometry.attributes.position,tope=COR_.alto+0.02;let i=0;
  for(const [h,d] of K.filas)for(let c=0;c<=nx;c++,i++){const t=t0+0.03+(L-0.06)*c/nx,m=Math.max(0,tope-K.y(t));K.en(t,Math.min(h,m),d,_coA);P.setXYZ(i,_coA.x,_coA.y,_coA.z);}
  P.needsUpdate=true;K.pano.geometry.computeVertexNormals();
  const paso=(m,f,h,d)=>{for(let c=0;c<nx;c++){const a=t0+0.03+(L-0.06)*c/nx,b=t0+0.03+(L-0.06)*(c+1)/nx;if(K.y(a)+h>tope)corNada(m,f+c);else corEntre(m,f+c,K.en(a,h,d,_coA),K.en(b,h,d,_coB));}};
  for(let v=0;v<K.nv;v++)paso(K.varas,v*nx,CORV.reja[0]+v*CORV.vara,0.004);
  paso(K.barra,0,0,0.004);paso(K.fleje,0,0.035,0.004);
  for(let v=0,j=0;v<K.nv-1;v++)for(let e=0;e<K.ne;e++,j++){const t=t0+0.08+(e+(v&1?0.5:0))*CORV.eslabon,h=CORV.reja[0]+v*CORV.vara;if(K.y(t)+h+CORV.vara>tope)corNada(K.esl,j);else corEntre(K.esl,j,K.en(t,h,0.004,_coA),K.en(t,h+CORV.vara,0.004,_coB));}
  for(const m of [K.varas,K.barra,K.fleje,K.esl])m.instanceMatrix.needsUpdate=true;
}
/* el tirador k: cuelga de la barra. Tomado, se viene hacia quien tira; suelto se mece, y cuando la barra ya va abajo queda en el suelo */
function corTirador(K,k,dt){
  const T=K.tira[k],q=K.q,t=q.agarra[k],yb=K.y(t),de=T.de||0,quiere=de?0.34*de:0.05*Math.sin(COR.t*1.7+k),lado=T.lado||-1;
  T.a+=(quiere-T.a)*Math.min(1,(de?16:4)*dt);T.y=Math.max(0.17+0.016,yb-0.03-CORV.cuelga*Math.cos(T.a));
  const sob=Math.max(0,yb-0.03-T.y),d=COR_D+(sob<CORV.cuelga*0.9?lado*Math.min(0.24,Math.sqrt(Math.max(0,CORV.cuelga**2-sob**2))):-CORV.cuelga*Math.sin(T.a)*(lado<0?1:-1)),p=corPunto(q,t,d,T.y);
  T.o.position.set(p.x,p.y,p.z);T.o.rotation.y=q.giro;T.d=d;
  for(let s=0,j=0;s<2;s++)for(let i=0;i<13;i++,j++){const u=(i+0.5)/13,x=(s?1:-1)*0.27;
    T.cad.setMatrixAt(j,_coM.compose(_coA.set(x,lerp(0.012,sob,u),lerp(0,COR_D-d,u)),_coQ.setFromAxisAngle(COR_Y,i&1?Math.PI/2:0),_coU.set(1,1.45,1)));}
  T.cad.instanceMatrix.needsUpdate=true;
}

/* ---- el cuerpo ---- por tramos de lo que lleva bajado. py, pz: cuánto baja la cadera y cuánto se corre hacia atrás (m) · inc: tronco (rad, negativo: hacia adelante) · cab: cabeza
   ad, at: dónde van el pie de adelante y el de atrás · tal: cuánto levanta el talón de atrás */
const COR_POSE=[
  {b:0,   py:-0.03, pz:-0.05,inc:0.10, cab:0.42, ad:-0.13,at:0.15,tal:0.5},
  {b:0.18,py:0.05,  pz:0.03, inc:0.05, cab:0.26, ad:-0.15,at:0.17,tal:0.25},
  {b:0.42,py:0.10,  pz:0.05, inc:-0.22,cab:0.10, ad:-0.17,at:0.19,tal:0.1},
  {b:0.68,py:0.15,  pz:0.09, inc:-0.62,cab:0.22, ad:-0.2, at:0.26,tal:0.35},
  {b:0.88,py:0.36,  pz:0.0,  inc:-1.0, cab:0.34,  ad:-0.24,at:0.33,tal:0.75},
  {b:1,   py:0.5,   pz:-0.12,inc:-1.2, cab:0.46, ad:-0.26,at:0.36,tal:1}];
function corTramo(b){
  let i=1;while(i<COR_POSE.length-1&&COR_POSE[i].b<b)i++;const A=COR_POSE[i-1],B=COR_POSE[i],u=suave(clamp((b-A.b)/(B.b-A.b),0,1)),o={};for(const k in A)o[k]=lerp(A[k],B[k],u);return o;
}
const _coV=Array.from({length:6},()=>new THREE.Vector3()),_coH=Array.from({length:3},()=>new THREE.Quaternion()),_coE=new THREE.Euler();
const corHueso=(o,x,y,z,w)=>o.quaternion.slerp(_coH[0].setFromEuler(_coE.set(x,y,z)),w);
// giro de una mano: dedos hacia f, palma hacia n (en el mundo)
const corMano=(q,f,n,s)=>ragMarco(q,_coV[4].copy(f).negate(),_coV[5].copy(n).multiplyScalar(-s));
function corCuerpo(K,m,dt){
  const P=K.player,e=K.alto||1,w=suave(m.w),C=COR.P[m.id],q=C.q,fx=-Math.sin(m.g),fz=-Math.cos(m.g); // f: hacia la cortina
  {let d=m.g-P.rotation.y;d-=Math.round(d/6.2832)*6.2832;P.rotation.y+=d*w;}
  // el tirón: cuánto está bajando ahora. La espalda y las piernas lo empujan, y entre uno y otro se afirma
  const v=clamp((m.b-m.b0)/Math.max(dt,0.001),-2,3);m.b0=m.b;m.v+=(v-m.v)*Math.min(1,14*dt);const f=clamp(m.v/1.1,0,1),tr=0.006*Math.sin(COR.t*31)*(1-f)*(m.que===2?0.4:1);
  const p=corTramo(m.b),paso=clamp((m.b-0.25)/0.45,0,1); // paso: se echa atrás en dos pasos cuando la barra le llega al pecho
  const py=p.py+0.05*f,pz=p.pz+0.02*f,inc=p.inc-0.12*f+tr;
  K.hips.position.y=lerp(K.hips.position.y,H0-py,w);K.hips.position.z=lerp(K.hips.position.z,pz,w);K.hips.position.x=lerp(K.hips.position.x,0,w);
  corHueso(K.hips,inc*0.34,-0.1,0,w);corHueso(K.spine,inc*0.36,0.04,0,w);corHueso(K.chest,inc*0.3,0.06,0,w);corHueso(K.neck,p.cab*0.4,0,0,w);corHueso(K.head,p.cab*0.6+0.12*f,0.05*Math.sin(COR.t*0.9),0.05*f,w);
  // los pies: plantados, y de a uno cuando se echa atrás
  const inv=_coH[1].copy(K.hips.quaternion).invert();
  for(const [G,s,z0,u0,tal] of [[K.legL,-1,p.ad,0,0],[K.legR,1,p.at,0.5,p.tal]]){
    const u=clamp((paso-u0)*2,0,1),alza=0.07*Math.sin(Math.PI*u),atras=(COR_.lejos-COR_.cerca)*(paso-suave(u))/e; // el cuerpo ya se corrió "paso"; el pie, solo si dio el suyo
    const an=_coV[0].set(s*0.115,4*V+alza+tal*0.1,z0-atras).sub(K.hips.position).applyQuaternion(inv).sub(G.th.position),l=an.length(),t=clamp(l,0.14,30.9*V);an.multiplyScalar(t/(l||1));
    const r=piernaIK(an.x,an.y,an.z,t,0.4);G.th.quaternion.slerp(_coH[2].setFromEuler(_coE.set(r.X,0,r.Z)),w);G.kn.quaternion.slerp(_coH[2].setFromEuler(_coE.set(-r.kn,0,0)),w);
    G.an.quaternion.slerp(_coH[2].setFromEuler(_coE.set(-(r.X-r.kn)-inc*0.34-tal*0.62,0,0)),w);G.to.quaternion.slerp(_coH[2].setFromEuler(_coE.set(tal*0.62,0,0)),w);
  }
  // las manos: en el tirador mientras cuelga arriba; después, de a una, a la barra
  P.updateWorldMatrix(true,false);K.hips.updateWorldMatrix(true,true);
  const T=C.tira[m.k],t0=q.agarra[m.k],rx=Math.cos(m.g),rz=-Math.sin(m.g),lado=m.fuera?1:-1;
  for(const s of [-1,1]){
    const u=m.que===1?1:suave(clamp((m.b-(s<0?0.36:0.46))/0.13,0,1)),dt0=s*CORV.ancho*(rx*q.u[0]+rz*q.u[1]);
    const a=_coV[0].set(T.o.position.x+rx*s*CORV.ancho,T.o.position.y,T.o.position.z+rz*s*CORV.ancho);C.en(t0+dt0*1.1,0,0.004,_coV[1]);a.lerp(_coV[1],u);a.y+=0.05*Math.sin(Math.PI*u);if(u>0&&u<1)a.addScaledVector(_coV[2].set(fx,0,fz),-0.09*Math.sin(Math.PI*u));
    // arriba: puño cerrado con la palma hacia la cortina · abajo: la palma encima de la barra
    const baja=suave(clamp((m.b-0.3)/0.4,0,1)),F=_coV[2].set(fx*lerp(0.25,0.95,baja)-rx*s*0.1,lerp(0.97,-0.12,baja),fz*lerp(0.25,0.95,baja)-rz*s*0.1).normalize(),N=_coV[3].set(fx*(1-baja),-0.25-baja,fz*(1-baja)).normalize();
    N.addScaledVector(F,-N.dot(F)).normalize();const Q=corMano(_coH[2],F,N,s),W=a.addScaledVector(F,-0.078*e).addScaledVector(N,-0.03*e);
    m.falta=Math.max(s<0?0:m.falta,_coA.copy(W).distanceTo((s>0?K.armR:K.armL).sh.getWorldPosition(_coB))-20.6*V*e);
    tirAlcanza(K,s,W,Q,[0.75,lerp(-0.2,-0.6,baja),lerp(0.5,0.25,baja)],w,K.torso);MANOS.pide(K,s,u>0.05&&u<0.95?"abierta":"puno",0.85*w);
  }
}
// después de animar los cuerpos (bucle.js)
function corDespues(dt){
  if(dt<=0)return;if(COR.cargan.length&&!paused)corCarga(dt);
  for(const [K,m] of COR.cuerpos)if(m.w>0&&K.player.visible&&COR.P[m.id]?.en)corCuerpo(K,m,dt);
}
function corCuerpos(dt){ // quién está en eso ahora
  const va=new Set();
  for(const q of Object.values(COR.P))for(const T of q.tira)T.de=0;
  for(const [id,ac,t,fuera,ok,que] of COR.L){
    const K=id===0?CUERPO:otros.get(id)?.K,C=COR.P[ac];if(!K||!C)continue;va.add(K);
    let m=COR.cuerpos.get(K);if(!m||m.id!==ac)COR.cuerpos.set(K,m={id:ac,w:0,v:0,b0:C.ver,g0:null,falta:0});
    const k=C.q.agarra.reduce((b,x,i)=>Math.abs(x-t)<Math.abs(C.q.agarra[b]-t)?i:b,0);
    Object.assign(m,{k,fuera,que,b:C.ver,g:C.q.giro+(fuera?0:Math.PI)});
    m.w=clamp(m.w+(ok?dt:-dt)/0.34,0,1);m.queda=C.ver>0.9&&que<2?0.28:0;m.x=K.player.position.x;m.z=K.player.position.z;if(ok||m.w>0){if(!m.gesto||K.gesto!==m.gesto)K.gesto=m.gesto={para:true,w:1,P:{}};K.libre=true;}
    const T=C.tira[k];T.lado=fuera?1:-1;T.de=m.w*(1-suave(clamp((C.ver-0.42)/0.16,0,1)));
  }
  for(const [K,m] of COR.cuerpos)if(!va.has(K)){if(m.queda>0&&Math.hypot(K.player.position.x-m.x,K.player.position.z-m.z)<0.05){m.queda-=dt;m.b=1;continue;}m.w-=dt/0.42; /* se queda un instante encima de la barra, y se para */m.b=Math.max(m.b,0);if(m.w<=0||K.gesto!==m.gesto){if(K.gesto===m.gesto)K.gesto=null;K.libre=false;K.hips.position.z=0;COR.cuerpos.delete(K);}}
}

/* ---- lo que se oye ---- */
const corOye=(k,q,v=1)=>{const n=v*clamp(1.2-Math.hypot(st.x-q.x,st.z-q.z)/55,0,1);if(n>0.03)sfx(k,{v:n,en:{x:q.x,y:1.4,z:q.z}});};
const corMedio=id=>{const q=COR_Q[id];return corPunto(q,(q.para[0]+q.para[1])/2,COR_D,1.2);};
// toca el suelo
function corGolpe(id){
  const q=COR_Q[id],p=corMedio(id),C=COR.P[id];COR.cerro[id]=COR.t;corOye("clang",p,2.2);corOye("martillazo",p,0.9);corOye("escombro",p,0.5);
  for(let t=q.t[0]+0.3;t<q.t[1];t+=0.55){const a=corPunto(q,t,COR_D);puff(a.x,0.22,a.z,4,0x9a9184,1.5,0.7,2.5,0.5);}
  const d=Math.hypot(st.x-p.x,st.z-p.z);if(d<9)st.shake=Math.max(st.shake,0.3*(1-d/12));
  if(C)C.gol.push({t:(q.para[0]+q.para[1])/2,k:0.35,s:1});
}
/* las criaturas que la tocan se echan atrás y cargan contra ella, de a una; el fierro se hunde y suena recién cuando le llegan. Sin nadie, nada.
   La carga es solo dibujo: corCarga corre el cuerpo antes de dibujarlo (bucle.js) y corVuelve lo deja donde estaba */
const COR_CARGA={atras:0.32,pega:0.46,fin:0.95,cerca:0.5,hasta:0.5,inc:0.2}; // s: toma impulso, llega, vuelve · m: a cuánto alcanza a cargar · lo más que avanza · rad que se inclina
function corToca(K,id,dt){
  if((K.pega-=dt)>0)return;K.pega=0.2;const q=K.q,L=[];
  for(const e of enemies){if(e.corV||!(e.hp>0)||!((e.prov??1)>0||e.alert>0)||e.y>2||e.isBoss)continue;const p=corDonde(q,e.x,e.z),d=Math.abs(p.d-COR_D)-(e.r||0.4);if(d<COR_CARGA.cerca&&p.t>q.t[0]&&p.t<q.t[1])L.push([e,p,d]);}
  if(!L.length)return;const [e,p,d]=L[Math.floor(Math.random()*L.length)],s=p.d>COR_D?-1:1;K.pega=(0.75+Math.random()*0.5)/Math.sqrt(L.length);
  e.corV={t:0,K,at:p.t,s,m:clamp(d+0.12,0.16,COR_CARGA.hasta),pos:new THREE.Vector3(),q:new THREE.Quaternion()};COR.cargan.push(e);
}
function corCarga(dt){
  const C=COR_CARGA;
  for(const e of COR.cargan){
    const v=e.corV,q=v.K.q,antes=v.t;v.t+=dt;if(v.t>=C.fin||!(e.hp>0)){v.fin=true;continue;}
    if(antes<C.pega&&v.t>=C.pega){const a=corPunto(q,v.at,COR_D,1.2);v.K.gol.push({t:v.at,k:1,s:v.s});corOye("clang",a,0.7+Math.random()*0.4);corOye("cruje",a,0.5);puff(a.x,1.5,a.z,2,0x9a9184,0.7,-0.3,4,0.4);}
    const u=v.t<C.atras?-0.3*suave(v.t/C.atras):v.t<C.pega?lerp(-0.3,1,((v.t-C.atras)/(C.pega-C.atras))**1.6):1-suave((v.t-C.pega)/(C.fin-C.pega)),x=q.n[0]*v.s,z=q.n[1]*v.s; // hacia la cortina
    v.pos.copy(e.g.position);v.q.copy(e.g.quaternion);v.va=true;e.g.position.x+=x*v.m*u;e.g.position.z+=z*v.m*u;e.g.quaternion.premultiply(_coQ.setFromAxisAngle(_coU.set(z,0,-x),C.inc*u));
  }
  COR.cargan=COR.cargan.filter(e=>!e.corV.fin||(e.corV=null));
}
function corVuelve(){for(const e of COR.cargan){const v=e.corV;if(v.va){e.g.position.copy(v.pos);e.g.quaternion.copy(v.q);v.va=false;}}}
// lo llama avzContar. true: era de aquí
function corSuceso(e){
  if(e.t==="levanta")return true;
  if(e.t!=="radio")return false;
  sfx("radio");_noiseBurst(1.8,2000,"bandpass",1,0.07,1200);radio("","... kzzz ... kzzzz ...","#c9b48a","UNA RADIO ROTA · CANAL DE PM-01");return true;
}

/* ---- la radio rota de El Ariete: en el suelo de la esquina desde que se va. Quien quiere, la escucha ---- */
function corRadioMalla(){ // la misma de los suyos, con la tapa abierta, la pantalla rota y la antena doblada
  const g=new THREE.Group(),neg=conMat(0x23282a),pon=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  pon(cajaBisel(0.11,0.06,0.25,0.012),neg,0,0.03,0);pon(new THREE.CylinderGeometry(0.008,0.012,0.13,8),neg,0.035,0.035,-0.18,Math.PI/2);pon(new THREE.CylinderGeometry(0.006,0.008,0.1,8),neg,0.062,0.05,-0.27,Math.PI/2-0.35,0.7);
  pon(caja(0.075,0.004,0.07),conMat(0x59624f),0,0.062,-0.04);for(const [a,x] of [[0.6,-0.01],[-0.4,0.012],[1.5,0]])pon(caja(0.07,0.002,0.003),conMat(0xc9cfc0),x,0.0645,-0.04,0,a);
  for(let i=0;i<4;i++)pon(caja(0.06,0.003,0.006),conMat(0x0d1011),0,0.0615,0.04+i*0.017);pon(cajaBisel(0.09,0.012,0.11,0.004),neg,-0.13,0.012,0.09,0,0.8,0.1);
  pon(new THREE.CylinderGeometry(0.014,0.014,0.022,12),conMat(0x8a7a3c),-0.03,0.04,-0.13,Math.PI/2);
  const l=g.userData.led=pon(new THREE.SphereGeometry(0.006,8,6),new THREE.MeshBasicMaterial({color:0xff5a30}),0.035,0.064,-0.09);l.castShadow=false;const h=g.userData.brillo=glow(0xff5a30,0.35,0.35,0.6);h.position.set(0.035,0.09,-0.09);g.add(h);
  const q=AVZ_.radio;g.position.set(q.x,q.y,q.z);g.rotation.y=COR_Q.sur.giro+0.9;scene.add(g);return g;
}
function corRadio(dt){
  const hay=avzGanada(AVZ.a),q=AVZ_.radio;if(!hay){if(COR.radio)COR.radio.visible=false;return;}
  const g=COR.radio||(COR.radio=corRadioMalla()),va=!AVZ.a.radio,c=COR.t%1.7;g.visible=true;g.userData.led.visible=g.userData.brillo.visible=va&&(c<0.12||c<1&&Math.sin(COR.t*60)>0.2);
  if(va&&(COR.est=(COR.est||0)-dt)<=0){COR.est=1.7+Math.random();const k=clamp(1.1-Math.hypot(st.x-q.x,st.z-q.z)/14,0,1);if(k>0)_noiseBurst(0.5+Math.random()*0.5,1900,"bandpass",1.1,0.035*k,1300);}
}
AVZ.usos.push({...AVZ_.radio,height:1.5,propia:true,mision:true,txt:"ESCUCHAR LA RADIO DEL SUELO",fn:()=>avzUsar("radio"),si:()=>AVZ.on&&avzGanada(AVZ.a)&&!AVZ.a.radio});

/* ---- la cámara ---- mientras se baja se ve el cuerpo entero, también si se juega en primera persona: se acerca y se abre hacia el costado con más espacio */
const COR_CAM={giros:[0.95,0.75,0.55,0.35,0.15],lejos:2.3,pitch:0.1,s:1.1}; // rad que se puede abrir, de más a menos · m · rad · s en que se acomoda; después manda el jugador
function corGiro(m){ // el giro que deja la cámara más lejos sin toparse; a igual distancia, el más abierto y el lado de donde ya venía
  const q=COR_Q[m.id],p=corPunto(q,q.agarra[m.k],COR_D+(m.fuera?1:-1)*COR_.cerca),va=giroCorto(cam.yaw-m.g)<0?-1:1;let mejor=-1,g=0;
  const l=COR_CAM.lejos+0.3,L=qBoxes(p.x-l,p.x+l,p.z-l,p.z+l).slice(),dentroCaja=(b,x,y,z)=>x>b.x0-0.26&&x<b.x1+0.26&&y>b.y0-0.26&&y<b.y1+0.26&&z>b.z0-0.26&&z<b.z1+0.26; // lo mismo que mira updCamera
  for(const a of COR_CAM.giros)for(const s of [va,-va]){
    const x=Math.sin(m.g+s*a),z=Math.cos(m.g+s*a);let d=0.1;while(d<COR_CAM.lejos&&!L.some(b=>dentroCaja(b,p.x+x*d,st.y+1.28+COR_CAM.pitch*d,p.z+z*d)))d+=0.1;
    if(d>mejor+0.15){mejor=d;g=s*a;}
  }
  return g;
}
function corCamara(dt){
  const q=COR.L.find(q=>q[0]===0),m=q&&COR.cuerpos.get(CUERPO);
  if(!!q!==COR.va){COR.va=!!q;COR.mira=q?COR_CAM.s:0;COR.giro=null;cam.tope=q?COR_CAM.lejos:0;if(q&&FP){COR.fp=true;FP=false;cam.curDist=0.5;}else if(!q&&COR.fp){COR.fp=false;FP=true;}}
  if(q&&m&&(COR.mira-=dt)>0){
    if(COR.giro==null)COR.giro=corGiro(m);
    const k=1-Math.exp(-5*dt);cam.yaw+=giroCorto(m.g+COR.giro-cam.yaw)*k;cam.pitch+=(COR_CAM.pitch-cam.pitch)*k;
  }
}

/* ---- un cuadro (lo llama updAvanzadas) ---- */
function updCortina(dt){
  const a=AVZ.a;if(!paused)COR.t+=dt;
  COR.L=enRed?a.tiran||[]:corTiran(a).map(([id,...q])=>[id===players[0].id?0:id,...q]);
  const cerca=AVZ.on&&escenas.current==="superficie"&&Math.hypot(st.x-AVZ.C.x-20,st.z-AVZ.C.z)<CORV.vista+20;
  for(const c of a.accesos){
    const id=c.q.id;let K=COR.P[id];if(!cerca){if(K)K.g.visible=false;continue;}
    if(!K)K=corArma(id);K.g.visible=true;
    const antes=K.ver<0?c.baja:K.ver;K.ver=enRed&&K.ver>=0?antes+(c.baja-antes)*Math.min(1,18*dt):c.baja;if(Math.abs(K.ver-c.baja)<0.002)K.ver=c.baja;
    const sube=K.ver<antes-0.001,baja=K.ver>antes+0.001,mal=c.vida>0?1-c.vida/AVZ.C.accesoVida:0;
    if((sube||baja)&&(K.est-=dt)<=0){K.est=sube?0.3:0.24;const p=corMedio(id);corOye("cruje",p,0.9);if(baja)corOye("cadena",p,0.55);} // el fierro corriendo por las guías
    for(const G of K.gol)G.k-=dt*2.4;K.gol=K.gol.filter(G=>G.k>0);if(c.vida>0&&!paused)corToca(K,id,dt);
    corForma(K,K.ver,mal);const s=K.ver+mal*0.01;if(s!==K.pinto||K.gol.length||K.tembla){corPinta(K);K.pinto=s;K.tembla=K.gol.length;}
  }
  corCuerpos(dt);
  for(const K of Object.values(COR.P))if(K.g.visible)K.tira.forEach((_,k)=>corTirador(K,k,dt));
  corCamara(dt);if(cerca)corRadio(dt);else if(COR.radio)COR.radio.visible=false;
}
