/* Metrorunners · js/juego/torre-cortina-vista.js — las cortinas metálicas de la torre médica en pantalla: el paño que baja por sus guías, la mitad calada, el tirador que cuelga, los golpes de
   afuera y quien la baja: se empina, toma el tirador, le cuelga el peso, pasa las manos a la barra y la empuja hasta el suelo. El cuerpo sigue a la barra de verdad: las manos van puestas en
   ella y los pies, plantados. También la radio rota que queda en la esquina. Reglas en torre-cortina.js y avanzadas.js.
   Solo suena un golpe si hay una criatura tocándola. Solo navegador. Script clásico: va después de avanzadas-vista.js; ctnDespues la llama el bucle ya animados los cuerpos. */
"use strict";
const CTN={t:0,L:[],P:{},cerro:{},cuerpos:new Map(),fp:false,mira:0,radio:null,cargan:[]};
const CTNV={slat:0.08,nx:0.27,reja:[0.8,1.84],vara:0.104,eslabon:0.13,cuelga:0.38,ancho:0.2,vista:90}; // m: alto de cada tablilla · largo de cada paño · dónde va lo calado, desde la barra · entre varas · entre eslabones · largo del tirador · de su centro a cada mano · hasta dónde se dibuja
const ctnOcupa=()=>AVZ.on&&CTN.L.some(q=>q[0]===0);

/* ---- las piezas ---- */
function ctnTextura(){ // zinc con mugre, óxido abajo y rayones
  const c=document.createElement("canvas"),W=c.width=1024,H=c.height=512,x=c.getContext("2d"),R=aRand(511);x.fillStyle="#868a87";x.fillRect(0,0,W,H);
  for(let i=0;i<340;i++){const a=R()*W,b=R()*H,l=20+R()*170;x.fillStyle="rgba("+(R()<0.5?"96,58,34,":"40,36,32,")+(0.05+R()*0.15)+")";x.fillRect(a,b,2+R()*8,l);}
  for(let i=0;i<70;i++){x.strokeStyle="rgba("+(R()<0.6?"190,192,186,":"30,28,26,")+(0.12+R()*0.2)+")";x.lineWidth=0.8+R();x.beginPath();const a=R()*W,b=R()*H;x.moveTo(a,b);x.lineTo(a+(R()-0.5)*90,b+(R()-0.5)*26);x.stroke();}
  const g=x.createLinearGradient(0,H*0.7,0,H);g.addColorStop(0,"rgba(92,50,28,0)");g.addColorStop(1,"rgba(92,50,28,.75)");x.fillStyle=g;x.fillRect(0,H*0.7,W,H*0.3);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
function ctnArma(id){
  const q=CTN_Q[id],[t0,t1]=q.t,L=t1-t0,g=new THREE.Group(),fe=conMat(0x3d4244),malla=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  const pon=(geo,m,t,d,y)=>{const o=malla(geo,m),p=ctnPunto(q,t,d,y);o.position.set(p.x,p.y,p.z);o.rotation.y=q.giro;return o;};
  // el cajón donde se enrolla y las dos guías
  pon(cajaBisel(L+0.22,0.4,0.36),conMat(0x565b5c),(t0+t1)/2,CTN_D+0.02,CTN_.alto+0.17);
  for(const t of [t0,t1])pon(cajaBisel(0.09,CTN_.alto-0.13,0.11),fe,t,CTN_D,0.15+(CTN_.alto-0.15)/2);
  const nx=Math.round(L/CTNV.nx),K={q,g,L,nx,ver:-1,gol:[],pega:0,est:0,filas:[]};
  // las tablillas: tres filas de puntos cada una, con su lomo hacia la calle. h: alto desde la barra
  const n=Math.ceil((CTN_.alto-CTN_.abajo)/CTNV.slat),pos=(nx+1)*n*3,uv=new Float32Array(pos*2),idx=[];
  for(let k=0;k<n;k++)for(const [f,d] of [[0,-0.004],[0.16,0.014],[0.84,0.014]])K.filas.push([(k+f)*CTNV.slat,d]);
  K.filas.forEach(([h],f)=>{for(let c=0;c<=nx;c++){const i=f*(nx+1)+c;uv[i*2]=c/nx*L/3.2;uv[i*2+1]=h/(CTN_.alto-CTN_.abajo);
    if(f&&c<nx&&!(h>CTNV.reja[0]+0.001&&h<CTNV.reja[1]+0.001)){const a=i-nx-1;idx.push(a,a+1,i,a+1,i+1,i);}}});
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(new Float32Array(pos*3),3).setUsage(THREE.DynamicDrawUsage));G.setAttribute("uv",new THREE.BufferAttribute(uv,2));G.setIndex(idx);
  K.pano=malla(G,CTN.mat||(CTN.mat=new THREE.MeshStandardMaterial({map:ctnTextura(),roughness:0.5,metalness:0.5,side:THREE.DoubleSide})));
  const varias=(geo,m,n)=>{const o=new THREE.InstancedMesh(geo,m,n);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  K.nv=Math.round((CTNV.reja[1]-CTNV.reja[0])/CTNV.vara)+1;K.ne=Math.floor((L-0.1)/CTNV.eslabon);
  const zinc=conMat(0x7d8280);
  K.varas=varias(new THREE.CylinderGeometry(0.0075,0.0075,1,6),zinc,K.nv*nx);K.esl=varias(new THREE.BoxGeometry(0.02,1,0.007),zinc,(K.nv-1)*K.ne);
  K.barra=varias(new THREE.CylinderGeometry(0.03,0.03,1,10),fe,nx);K.fleje=varias(new THREE.BoxGeometry(0.02,1,0.05),fe,nx);
  // los tiradores: una manilla de fierro con dos cadenas, donde se para cada uno
  K.tira=q.agarra.map(()=>{const o=new THREE.Group();g.add(o);const m=new THREE.Mesh(new THREE.CylinderGeometry(0.0145,0.0145,0.6,10),conMat(0x8a5a3a));m.rotation.z=Math.PI/2;m.castShadow=true;o.add(m);
    const cad=new THREE.InstancedMesh(new THREE.TorusGeometry(0.013,0.0038,5,8),conMat(0x8a8d8a),26);cad.castShadow=true;o.add(cad);return{o,cad,a:0,y:0};});
  for(const o of [K.pano,K.varas,K.esl,K.barra,K.fleje,...K.tira.map(t=>t.cad)])o.frustumCulled=false;
  scene.add(g);return CTN.P[id]=K;
}
/* ---- el paño: cada punto, según lo que lleva bajado, lo hundido que está y los golpes ---- */
const _coM=new THREE.Matrix4(),_coQ=new THREE.Quaternion(),_coU=new THREE.Vector3(),_coA=new THREE.Vector3(),_coB=new THREE.Vector3(),_coC=new THREE.Vector3(),CTN_Y=new THREE.Vector3(0,1,0);
function ctnForma(K,b,mal){ // deja K.y(t): alto de la barra, y K.en(t,h,d,v): el punto
  const {q,L}=K,[t0]=q.t,ch=0.035*(1-b)*(q.o[0]%0.2>0?1:-1);
  K.y=t=>ctnAlto(b)+ch*((t-t0)/L-0.5)*2;
  K.en=(t,h,d,v)=>{
    const y=K.y(t)+h,s=Math.sin(clamp((y-0.1)/(CTN_.alto-0.1),0,1)*Math.PI);let e=0.022*Math.sin(t*5.1+y*3)*b;
    for(const G of K.gol)e+=G.k*0.17*G.s*Math.exp(-(((t-G.t)/0.5)**2)-(((y-1.15)/0.75)**2))*Math.cos((1-G.k)*9);
    e-=mal*0.13*Math.exp(-(((t-(q.para[0]+q.para[1])/2)/0.9)**2)-(((y-1)/0.7)**2)); // hundida hacia adentro de tanto golpe
    const o=CTN_D+d+e*s;return v.set(q.o[0]+q.u[0]*t+q.n[0]*o,y,q.o[1]+q.u[1]*t+q.n[1]*o);};
}
const ctnEntre=(m,i,a,b)=>{_coU.copy(b).sub(a);const l=_coU.length()||1e-6;m.setMatrixAt(i,_coM.compose(_coC.copy(a).add(b).multiplyScalar(0.5),_coQ.setFromUnitVectors(CTN_Y,_coU.multiplyScalar(1/l)),_coU.set(1,l,1)));};
const ctnNada=(m,i)=>m.setMatrixAt(i,_coM.makeScale(0,0,0));
function ctnPinta(K){
  const {nx,L,q}=K,[t0]=q.t,P=K.pano.geometry.attributes.position,tope=CTN_.alto+0.02;let i=0;
  for(const [h,d] of K.filas)for(let c=0;c<=nx;c++,i++){const t=t0+0.03+(L-0.06)*c/nx,m=Math.max(0,tope-K.y(t));K.en(t,Math.min(h,m),d,_coA);P.setXYZ(i,_coA.x,_coA.y,_coA.z);}
  P.needsUpdate=true;K.pano.geometry.computeVertexNormals();
  const paso=(m,f,h,d)=>{for(let c=0;c<nx;c++){const a=t0+0.03+(L-0.06)*c/nx,b=t0+0.03+(L-0.06)*(c+1)/nx;if(K.y(a)+h>tope)ctnNada(m,f+c);else ctnEntre(m,f+c,K.en(a,h,d,_coA),K.en(b,h,d,_coB));}};
  for(let v=0;v<K.nv;v++)paso(K.varas,v*nx,CTNV.reja[0]+v*CTNV.vara,0.004);
  paso(K.barra,0,0,0.004);paso(K.fleje,0,0.035,0.004);
  for(let v=0,j=0;v<K.nv-1;v++)for(let e=0;e<K.ne;e++,j++){const t=t0+0.08+(e+(v&1?0.5:0))*CTNV.eslabon,h=CTNV.reja[0]+v*CTNV.vara;if(K.y(t)+h+CTNV.vara>tope)ctnNada(K.esl,j);else ctnEntre(K.esl,j,K.en(t,h,0.004,_coA),K.en(t,h+CTNV.vara,0.004,_coB));}
  for(const m of [K.varas,K.barra,K.fleje,K.esl])m.instanceMatrix.needsUpdate=true;
}
/* el tirador k: cuelga de la barra. Tomado, se viene hacia quien tira; suelto se mece, y cuando la barra ya va abajo queda en el suelo */
function ctnTirador(K,k,dt){
  const T=K.tira[k],q=K.q,t=q.agarra[k],yb=K.y(t),de=T.de||0,quiere=de?0.34*de:0.05*Math.sin(CTN.t*1.7+k),lado=T.lado||-1;
  T.a+=(quiere-T.a)*Math.min(1,(de?16:4)*dt);T.y=Math.max(0.17+0.016,yb-0.03-CTNV.cuelga*Math.cos(T.a));
  const sob=Math.max(0,yb-0.03-T.y),d=CTN_D+(sob<CTNV.cuelga*0.9?lado*Math.min(0.24,Math.sqrt(Math.max(0,CTNV.cuelga**2-sob**2))):-CTNV.cuelga*Math.sin(T.a)*(lado<0?1:-1)),p=ctnPunto(q,t,d,T.y);
  T.o.position.set(p.x,p.y,p.z);T.o.rotation.y=q.giro;T.d=d;
  for(let s=0,j=0;s<2;s++)for(let i=0;i<13;i++,j++){const u=(i+0.5)/13,x=(s?1:-1)*0.27;
    T.cad.setMatrixAt(j,_coM.compose(_coA.set(x,lerp(0.012,sob,u),lerp(0,CTN_D-d,u)),_coQ.setFromAxisAngle(CTN_Y,i&1?Math.PI/2:0),_coU.set(1,1.45,1)));}
  T.cad.instanceMatrix.needsUpdate=true;
}

/* ---- el cuerpo ---- por tramos de lo que lleva bajado. py, pz: cuánto baja la cadera y cuánto se corre hacia atrás (m) · inc: tronco (rad, negativo: hacia adelante) · cab: cabeza
   ad, at: dónde van el pie de adelante y el de atrás · tal: cuánto levanta el talón de atrás */
const CTN_POSE=[
  {b:0,   py:-0.03, pz:-0.05,inc:0.10, cab:0.42, ad:-0.13,at:0.15,tal:0.5},
  {b:0.18,py:0.05,  pz:0.03, inc:0.05, cab:0.26, ad:-0.15,at:0.17,tal:0.25},
  {b:0.42,py:0.10,  pz:0.05, inc:-0.22,cab:0.10, ad:-0.17,at:0.19,tal:0.1},
  {b:0.68,py:0.15,  pz:0.09, inc:-0.62,cab:0.22, ad:-0.2, at:0.26,tal:0.35},
  {b:0.88,py:0.36,  pz:0.0,  inc:-1.0, cab:0.34,  ad:-0.24,at:0.33,tal:0.75},
  {b:1,   py:0.5,   pz:-0.12,inc:-1.2, cab:0.46, ad:-0.26,at:0.36,tal:1}];
function ctnTramo(b){
  let i=1;while(i<CTN_POSE.length-1&&CTN_POSE[i].b<b)i++;const A=CTN_POSE[i-1],B=CTN_POSE[i],u=suave(clamp((b-A.b)/(B.b-A.b),0,1)),o={};for(const k in A)o[k]=lerp(A[k],B[k],u);return o;
}
const _coV=Array.from({length:6},()=>new THREE.Vector3()),_coH=Array.from({length:3},()=>new THREE.Quaternion()),_coE=new THREE.Euler();
const ctnHueso=(o,x,y,z,w)=>o.quaternion.slerp(_coH[0].setFromEuler(_coE.set(x,y,z)),w);
// giro de una mano: dedos hacia f, palma hacia n (en el mundo)
const ctnMano=(q,f,n,s)=>ragMarco(q,_coV[4].copy(f).negate(),_coV[5].copy(n).multiplyScalar(-s));
function ctnCuerpo(K,m,dt){
  const P=K.player,e=K.alto||1,w=suave(m.w),C=CTN.P[m.id],q=C.q,fx=-Math.sin(m.g),fz=-Math.cos(m.g); // f: hacia la cortina
  {let d=m.g-P.rotation.y;d-=Math.round(d/6.2832)*6.2832;P.rotation.y+=d*w;}
  // el tirón: cuánto está bajando ahora. La espalda y las piernas lo empujan, y entre uno y otro se afirma
  const v=clamp((m.b-m.b0)/Math.max(dt,0.001),-2,3);m.b0=m.b;m.v+=(v-m.v)*Math.min(1,14*dt);const f=clamp(m.v/1.1,0,1),tr=0.006*Math.sin(CTN.t*31)*(1-f)*(m.que===2?0.4:1);
  const p=ctnTramo(m.b),paso=clamp((m.b-0.25)/0.45,0,1); // paso: se echa atrás en dos pasos cuando la barra le llega al pecho
  const py=p.py+0.05*f,pz=p.pz+0.02*f,inc=p.inc-0.12*f+tr;
  K.hips.position.y=lerp(K.hips.position.y,H0-py,w);K.hips.position.z=lerp(K.hips.position.z,pz,w);K.hips.position.x=lerp(K.hips.position.x,0,w);
  ctnHueso(K.hips,inc*0.34,-0.1,0,w);ctnHueso(K.spine,inc*0.36,0.04,0,w);ctnHueso(K.chest,inc*0.3,0.06,0,w);ctnHueso(K.neck,p.cab*0.4,0,0,w);ctnHueso(K.head,p.cab*0.6+0.12*f,0.05*Math.sin(CTN.t*0.9),0.05*f,w);
  // los pies: plantados, y de a uno cuando se echa atrás
  const inv=_coH[1].copy(K.hips.quaternion).invert();
  for(const [G,s,z0,u0,tal] of [[K.legL,-1,p.ad,0,0],[K.legR,1,p.at,0.5,p.tal]]){
    const u=clamp((paso-u0)*2,0,1),alza=0.07*Math.sin(Math.PI*u),atras=(CTN_.lejos-CTN_.cerca)*(paso-suave(u))/e; // el cuerpo ya se corrió "paso"; el pie, solo si dio el suyo
    const an=_coV[0].set(s*0.115,4*V+alza+tal*0.1,z0-atras).sub(K.hips.position).applyQuaternion(inv).sub(G.th.position),l=an.length(),t=clamp(l,0.14,30.9*V);an.multiplyScalar(t/(l||1));
    const r=piernaIK(an.x,an.y,an.z,t,0.4);G.th.quaternion.slerp(_coH[2].setFromEuler(_coE.set(r.X,0,r.Z)),w);G.kn.quaternion.slerp(_coH[2].setFromEuler(_coE.set(-r.kn,0,0)),w);
    G.an.quaternion.slerp(_coH[2].setFromEuler(_coE.set(-(r.X-r.kn)-inc*0.34-tal*0.62,0,0)),w);G.to.quaternion.slerp(_coH[2].setFromEuler(_coE.set(tal*0.62,0,0)),w);
  }
  // las manos: en el tirador mientras cuelga arriba; después, de a una, a la barra
  P.updateWorldMatrix(true,false);K.hips.updateWorldMatrix(true,true);
  const T=C.tira[m.k],t0=q.agarra[m.k],rx=Math.cos(m.g),rz=-Math.sin(m.g),lado=m.fuera?1:-1;
  for(const s of [-1,1]){
    const u=m.que===1?1:suave(clamp((m.b-(s<0?0.36:0.46))/0.13,0,1)),dt0=s*CTNV.ancho*(rx*q.u[0]+rz*q.u[1]);
    const a=_coV[0].set(T.o.position.x+rx*s*CTNV.ancho,T.o.position.y,T.o.position.z+rz*s*CTNV.ancho);C.en(t0+dt0*1.1,0,0.004,_coV[1]);a.lerp(_coV[1],u);a.y+=0.05*Math.sin(Math.PI*u);if(u>0&&u<1)a.addScaledVector(_coV[2].set(fx,0,fz),-0.09*Math.sin(Math.PI*u));
    // arriba: puño cerrado con la palma hacia la cortina · abajo: la palma encima de la barra
    const baja=suave(clamp((m.b-0.3)/0.4,0,1)),F=_coV[2].set(fx*lerp(0.25,0.95,baja)-rx*s*0.1,lerp(0.97,-0.12,baja),fz*lerp(0.25,0.95,baja)-rz*s*0.1).normalize(),N=_coV[3].set(fx*(1-baja),-0.25-baja,fz*(1-baja)).normalize();
    N.addScaledVector(F,-N.dot(F)).normalize();const Q=ctnMano(_coH[2],F,N,s),W=a.sub(_coB.set(-s*K.agI.x,K.agI.y,K.agI.z).multiplyScalar(e).applyQuaternion(Q)); // el fierro, en el hueco de la palma de cada personaje
    m.falta=Math.max(s<0?0:m.falta,_coA.copy(W).distanceTo((s>0?K.armR:K.armL).sh.getWorldPosition(_coB))-20.6*V*e);
    tirAlcanza(K,s,W,Q,[0.75,lerp(-0.2,-0.6,baja),lerp(0.5,0.25,baja)],w,K.torso);MANOS.pide(K,s,m.w<0.7||u>0.05&&u<0.95?"abierta":"puno",w);
  }
}
// después de animar los cuerpos (bucle.js)
function ctnDespues(dt){
  if(dt<=0)return;if(CTN.cargan.length&&!paused)ctnCarga(dt);
  for(const [K,m] of CTN.cuerpos)if(m.w>0&&K.player.visible&&CTN.P[m.id]?.en)ctnCuerpo(K,m,dt);
}
function ctnCuerpos(dt){ // quién está en eso ahora
  const va=new Set();
  for(const q of Object.values(CTN.P))for(const T of q.tira)T.de=0;
  for(const [id,ac,t,fuera,ok,que] of CTN.L){
    const K=id===0?CUERPO:otros.get(id)?.K,C=CTN.P[ac];if(!K||!C)continue;va.add(K);
    let m=CTN.cuerpos.get(K);if(!m||m.id!==ac)CTN.cuerpos.set(K,m={id:ac,w:0,v:0,b0:C.ver,g0:null,falta:0});
    const k=C.q.agarra.reduce((b,x,i)=>Math.abs(x-t)<Math.abs(C.q.agarra[b]-t)?i:b,0);
    Object.assign(m,{k,fuera,que,b:C.ver,g:C.q.giro+(fuera?0:Math.PI)});
    m.w=clamp(m.w+(ok?dt:-dt)/0.34,0,1);m.queda=C.ver>0.9&&que<2?0.28:0;m.x=K.player.position.x;m.z=K.player.position.z;if(ok||m.w>0){if(!m.gesto||K.gesto!==m.gesto)K.gesto=m.gesto={para:true,w:1,P:{}};K.libre=true;}
    const T=C.tira[k];T.lado=fuera?1:-1;T.de=m.w*(1-suave(clamp((C.ver-0.42)/0.16,0,1)));
  }
  for(const [K,m] of CTN.cuerpos)if(!va.has(K)){if(m.queda>0&&Math.hypot(K.player.position.x-m.x,K.player.position.z-m.z)<0.05){m.queda-=dt;m.b=1;continue;}m.w-=dt/0.42; /* se queda un instante encima de la barra, y se para */m.b=Math.max(m.b,0);if(m.w<=0||K.gesto!==m.gesto){if(K.gesto===m.gesto)K.gesto=null;K.libre=false;K.hips.position.z=0;CTN.cuerpos.delete(K);}}
}

/* ---- lo que se oye ---- */
const ctnOye=(k,q,v=1)=>{const n=v*clamp(1.2-Math.hypot(st.x-q.x,st.z-q.z)/55,0,1);if(n>0.03)sfx(k,{v:n,en:{x:q.x,y:1.4,z:q.z}});};
const ctnMedio=id=>{const q=CTN_Q[id];return ctnPunto(q,(q.para[0]+q.para[1])/2,CTN_D,1.2);};
// toca el suelo
function ctnGolpe(id){
  const q=CTN_Q[id],p=ctnMedio(id),C=CTN.P[id];CTN.cerro[id]=CTN.t;ctnOye("clang",p,2.2);ctnOye("martillazo",p,0.9);ctnOye("escombro",p,0.5);
  for(let t=q.t[0]+0.3;t<q.t[1];t+=0.55){const a=ctnPunto(q,t,CTN_D);puff(a.x,0.22,a.z,4,0x9a9184,1.5,0.7,2.5,0.5);}
  const d=Math.hypot(st.x-p.x,st.z-p.z);if(d<9)st.shake=Math.max(st.shake,0.3*(1-d/12));
  if(C)C.gol.push({t:(q.para[0]+q.para[1])/2,k:0.35,s:1});
}
/* las criaturas que la tocan se echan atrás y cargan contra ella, de a una; el fierro se hunde y suena recién cuando le llegan. Sin nadie, nada.
   La carga es solo dibujo: ctnCarga corre el cuerpo antes de dibujarlo (bucle.js) y ctnVuelve lo deja donde estaba */
const CTN_CARGA={atras:0.32,pega:0.46,fin:0.95,cerca:0.5,hasta:0.5,inc:0.2}; // s: toma impulso, llega, vuelve · m: a cuánto alcanza a cargar · lo más que avanza · rad que se inclina
function ctnToca(K,id,dt){
  if((K.pega-=dt)>0)return;K.pega=0.2;const q=K.q,L=[];
  for(const e of enemies){if(e.ctnV||!(e.hp>0)||!((e.prov??1)>0||e.alert>0)||e.y>2||e.isBoss)continue;const p=ctnDonde(q,e.x,e.z),d=Math.abs(p.d-CTN_D)-(e.r||0.4);if(d<CTN_CARGA.cerca&&p.t>q.t[0]&&p.t<q.t[1])L.push([e,p,d]);}
  if(!L.length)return;const [e,p,d]=L[Math.floor(Math.random()*L.length)],s=p.d>CTN_D?-1:1;K.pega=(0.75+Math.random()*0.5)/Math.sqrt(L.length);
  e.ctnV={t:0,K,at:p.t,s,m:clamp(d+0.12,0.16,CTN_CARGA.hasta),pos:new THREE.Vector3(),q:new THREE.Quaternion()};CTN.cargan.push(e);
}
function ctnCarga(dt){
  const C=CTN_CARGA;
  for(const e of CTN.cargan){
    const v=e.ctnV,q=v.K.q,antes=v.t;v.t+=dt;if(v.t>=C.fin||!(e.hp>0)){v.fin=true;continue;}
    if(antes<C.pega&&v.t>=C.pega){const a=ctnPunto(q,v.at,CTN_D,1.2);v.K.gol.push({t:v.at,k:1,s:v.s});ctnOye("clang",a,0.7+Math.random()*0.4);ctnOye("cruje",a,0.5);puff(a.x,1.5,a.z,2,0x9a9184,0.7,-0.3,4,0.4);}
    const u=v.t<C.atras?-0.3*suave(v.t/C.atras):v.t<C.pega?lerp(-0.3,1,((v.t-C.atras)/(C.pega-C.atras))**1.6):1-suave((v.t-C.pega)/(C.fin-C.pega)),x=q.n[0]*v.s,z=q.n[1]*v.s; // hacia la cortina
    v.pos.copy(e.g.position);v.q.copy(e.g.quaternion);v.va=true;e.g.position.x+=x*v.m*u;e.g.position.z+=z*v.m*u;e.g.quaternion.premultiply(_coQ.setFromAxisAngle(_coU.set(z,0,-x),C.inc*u));
  }
  CTN.cargan=CTN.cargan.filter(e=>!e.ctnV.fin||(e.ctnV=null));
}
function ctnVuelve(){for(const e of CTN.cargan){const v=e.ctnV;if(v.va){e.g.position.copy(v.pos);e.g.quaternion.copy(v.q);v.va=false;}}}
// lo llama avzContar. true: era de aquí
function ctnSuceso(e){
  if(e.t==="levanta")return true;
  if(e.t!=="radio")return false;
  sfx("radio");_noiseBurst(1.8,2000,"bandpass",1,0.07,1200);radio("","... kzzz ... kzzzz ...","#c9b48a","UNA RADIO ROTA · CANAL DE PM-01");return true;
}

/* ---- la radio rota de El Ariete: en el suelo de la esquina desde que se va. Quien quiere, la escucha ---- */
function ctnRadioMalla(){ // la misma de los suyos, con la tapa abierta, la pantalla rota y la antena doblada
  const g=new THREE.Group(),neg=conMat(0x23282a),pon=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  pon(cajaBisel(0.11,0.06,0.25,0.012),neg,0,0.03,0);pon(new THREE.CylinderGeometry(0.008,0.012,0.13,8),neg,0.035,0.035,-0.18,Math.PI/2);pon(new THREE.CylinderGeometry(0.006,0.008,0.1,8),neg,0.062,0.05,-0.27,Math.PI/2-0.35,0.7);
  pon(caja(0.075,0.004,0.07),conMat(0x59624f),0,0.062,-0.04);for(const [a,x] of [[0.6,-0.01],[-0.4,0.012],[1.5,0]])pon(caja(0.07,0.002,0.003),conMat(0xc9cfc0),x,0.0645,-0.04,0,a);
  for(let i=0;i<4;i++)pon(caja(0.06,0.003,0.006),conMat(0x0d1011),0,0.0615,0.04+i*0.017);pon(cajaBisel(0.09,0.012,0.11,0.004),neg,-0.13,0.012,0.09,0,0.8,0.1);
  pon(new THREE.CylinderGeometry(0.014,0.014,0.022,12),conMat(0x8a7a3c),-0.03,0.04,-0.13,Math.PI/2);
  const l=g.userData.led=pon(new THREE.SphereGeometry(0.006,8,6),new THREE.MeshBasicMaterial({color:0xff5a30}),0.035,0.064,-0.09);l.castShadow=false;const h=g.userData.brillo=glow(0xff5a30,0.35,0.35,0.6);h.position.set(0.035,0.09,-0.09);g.add(h);
  const q=AVZ_.radio;g.position.set(q.x,q.y,q.z);g.rotation.y=CTN_Q.sur.giro+0.9;scene.add(g);return g;
}
function ctnRadio(dt){
  const hay=avzGanada(AVZ.a),q=AVZ_.radio;if(!hay){if(CTN.radio)CTN.radio.visible=false;return;}
  const g=CTN.radio||(CTN.radio=ctnRadioMalla()),va=!AVZ.a.radio,c=CTN.t%1.7;g.visible=true;g.userData.led.visible=g.userData.brillo.visible=va&&(c<0.12||c<1&&Math.sin(CTN.t*60)>0.2);
  if(va&&(CTN.est=(CTN.est||0)-dt)<=0){CTN.est=1.7+Math.random();const k=clamp(1.1-Math.hypot(st.x-q.x,st.z-q.z)/14,0,1);if(k>0)_noiseBurst(0.5+Math.random()*0.5,1900,"bandpass",1.1,0.035*k,1300);}
}
AVZ.usos.push({...AVZ_.radio,height:1.5,propia:true,mision:true,txt:"ESCUCHAR LA RADIO DEL SUELO",fn:()=>avzUsar("radio"),si:()=>AVZ.on&&avzGanada(AVZ.a)&&!AVZ.a.radio});

/* ---- la cámara ---- mientras se baja se ve el cuerpo entero, también si se juega en primera persona: se acerca y se abre hacia el costado con más espacio */
const CTN_CAM={giros:[0.95,0.75,0.55,0.35,0.15],lejos:1.85,pitch:0.1,s:1.1}; // rad que se puede abrir, de más a menos · m · rad · s en que se acomoda; después manda el jugador
function ctnGiro(m){ // el giro que deja la cámara más lejos sin toparse; a igual distancia, el más abierto y el lado de donde ya venía
  const q=CTN_Q[m.id],p=ctnPunto(q,q.agarra[m.k],CTN_D+(m.fuera?1:-1)*CTN_.cerca),va=giroCorto(cam.yaw-m.g)<0?-1:1;let mejor=-1,g=0;
  const l=CTN_CAM.lejos+0.3,L=qBoxes(p.x-l,p.x+l,p.z-l,p.z+l).slice(),dentroCaja=(b,x,y,z)=>x>b.x0-0.26&&x<b.x1+0.26&&y>b.y0-0.26&&y<b.y1+0.26&&z>b.z0-0.26&&z<b.z1+0.26; // lo mismo que mira updCamera
  for(const a of CTN_CAM.giros)for(const s of [va,-va]){
    const x=Math.sin(m.g+s*a),z=Math.cos(m.g+s*a);let d=0.1;while(d<CTN_CAM.lejos&&!L.some(b=>dentroCaja(b,p.x+x*d,st.y+1.28+CTN_CAM.pitch*d,p.z+z*d)))d+=0.1;
    if(d>mejor+0.15){mejor=d;g=s*a;}
  }
  return g;
}
function ctnCamara(dt){
  const q=CTN.L.find(q=>q[0]===0),m=q&&CTN.cuerpos.get(CUERPO);
  if(cam.tope&&!q&&!CTN.cuerpos.has(CUERPO)){cam.tope=0;if(CTN.fp){CTN.fp=false;FP=true;}} // se aleja, o vuelve a primera persona, recién cuando ya se paró
  if(!!q!==CTN.va){CTN.va=!!q;CTN.mira=q?CTN_CAM.s:0;CTN.giro=null;if(q)cam.tope=CTN_CAM.lejos;if(q&&FP){CTN.fp=true;FP=false;cam.curDist=0.5;}}
  if(q&&m&&(CTN.mira-=dt)>0){
    if(CTN.giro==null)CTN.giro=ctnGiro(m);
    const k=1-Math.exp(-5*dt);cam.yaw+=giroCorto(m.g+CTN.giro-cam.yaw)*k;cam.pitch+=(CTN_CAM.pitch-cam.pitch)*k;
  }
}

/* ---- un cuadro (lo llama updAvanzadas) ---- */
function updCortina(dt){
  const a=AVZ.a;if(!paused)CTN.t+=dt;
  CTN.L=enRed?a.tiran||[]:ctnTiran(a).map(([id,...q])=>[id===players[0].id?0:id,...q]);
  const cerca=AVZ.on&&escenas.current==="superficie"&&Math.hypot(st.x-AVZ.C.x-20,st.z-AVZ.C.z)<CTNV.vista+20;
  for(const c of a.accesos){
    const id=c.q.id;let K=CTN.P[id];if(!cerca){if(K)K.g.visible=false;continue;}
    if(!K)K=ctnArma(id);K.g.visible=true;
    const antes=K.ver<0?c.baja:K.ver;K.ver=enRed&&K.ver>=0?antes+(c.baja-antes)*Math.min(1,18*dt):c.baja;if(Math.abs(K.ver-c.baja)<0.002)K.ver=c.baja;
    const sube=K.ver<antes-0.001,baja=K.ver>antes+0.001,mal=c.vida>0?1-c.vida/AVZ.C.accesoVida:0;
    if((sube||baja)&&(K.est-=dt)<=0){K.est=sube?0.3:0.24;const p=ctnMedio(id);ctnOye("cruje",p,0.9);if(baja)ctnOye("cadena",p,0.55);} // el fierro corriendo por las guías
    for(const G of K.gol)G.k-=dt*2.4;K.gol=K.gol.filter(G=>G.k>0);if(c.vida>0&&!paused)ctnToca(K,id,dt);
    ctnForma(K,K.ver,mal);const s=K.ver+mal*0.01;if(s!==K.pinto||K.gol.length||K.tembla){ctnPinta(K);K.pinto=s;K.tembla=K.gol.length;}
  }
  ctnCuerpos(dt);
  for(const K of Object.values(CTN.P))if(K.g.visible)K.tira.forEach((_,k)=>ctnTirador(K,k,dt));
  ctnCamara(dt);if(cerca)ctnRadio(dt);else if(CTN.radio)CTN.radio.visible=false;
}
