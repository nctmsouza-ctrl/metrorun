/* Metrorunners · js/juego/conductor-derrumbe.js — el derrumbe de «Último turno» en pantalla: barretas ya clavadas entre las piedras, quien mantiene E camina hasta una, cuelga el arma y hace palanca con todo el
   cuerpo; en cada tirón ceden unas piedras, que ruedan y quedan amontonadas contra el muro. Los dos del refugio ayudan igual y, cuando cede, se devuelven caminando a PM-01.
   También de un compañero (p.manos llega del servidor). Las reglas están en conductor.js; números, en CONFIG.conductor.barreta. Solo dibujo. Script clásico: va antes de conductor-vista.js. */
"use strict";
const BAR_=CN_.barreta,DEV={o:null,R:[],L:[],va:new Map(),quedan:110,suelta:0,t:0,ver:false},DER_N=110;
const _derV=Array.from({length:8},()=>new THREE.Vector3()),_derM=new THREE.Matrix4(),_derQ=new THREE.Quaternion(),_derS=new THREE.Vector3();
const derMano=()=>{const m=CON.mano;return!!m&&m.id==="d0";};

/* ---- las piedras ---- cada una sabe dónde está en el derrumbe y dónde va a parar, contra el muro. k: 0 en su sitio, 1 en el montón */
function derPiedras(){
  const D=CN_.derrumbe,d=CN_.derrumbes[0],R=aRand(900+d),w=D.lado[1]-D.lado[0],M=D.monton,E=new THREE.Euler();
  const geo=new THREE.IcosahedronGeometry(0.62,1),P=geo.attributes.position; // quebrada, no redonda: cada cara se corre un poco, igual en los vértices que comparten lugar
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),h=Math.sin(Math.round(x*50)*12.9+Math.round(y*50)*78.2+Math.round(z*50)*37.7)*43758.5,k=0.74+0.3*(h-Math.floor(h));P.setXYZ(i,x*k,y*k,z*k);}
  geo.computeVertexNormals();
  const mat=pcCara(256,256,(c,W,H)=>{const r=aRand(31);c.fillStyle="#8b867c";c.fillRect(0,0,W,H);const mancha=(n,R,p)=>{for(let i=0;i<n;i++){const x=r()*W,y=r()*H,q=R*(0.4+r()),g=c.createRadialGradient(x,y,0,x,y,q),v=r()<0.5?"48,42,36":"204,198,186";g.addColorStop(0,`rgba(${v},${p})`);g.addColorStop(1,`rgba(${v},0)`);c.fillStyle=g;c.fillRect(x-q,y-q,2*q,2*q);}};
    mancha(26,70,0.22);mancha(60,18,0.14);for(let i=0;i<5200;i++){const v=r();c.fillStyle=v<0.5?`rgba(44,38,32,${0.1+r()*0.25})`:`rgba(214,208,196,${0.08+r()*0.2})`;c.fillRect(r()*W,r()*H,0.8+r()*1.8,0.8+r()*1.6);} // grano de hormigón
    c.strokeStyle="rgba(38,32,28,.5)";for(let i=0;i<9;i++){let x=r()*W,y=r()*H;c.lineWidth=0.7+r();c.beginPath();c.moveTo(x,y);for(let n=0;n<7;n++)c.lineTo(x+=(r()-0.5)*44,y+=(r()-0.5)*44);c.stroke();}},{roughness:0.95});
  const o=DEV.o=new THREE.InstancedMesh(geo,mat,DER_N),col=new THREE.Color();
  for(let i=0;i<DER_N;i++){
    const y=i/DER_N*D.alto,k=1-0.45*(1-i/DER_N),a=new THREE.Vector3(conX(D.lado[0]+w*R()*(0.75+0.25*k)),y,conZ(d)+(R()-0.5)*D.fondo*(1-0.5*i/DER_N)),s=new THREE.Vector3(0.7+R()*0.8,0.5+R()*0.6,0.7+R()*0.8);
    const n=DER_N-1-i,u=R(),alto=n/DER_N; // las de arriba caen primero y quedan abajo en el montón, que se angosta hacia arriba
    const b=new THREE.Vector3(conX(M.lado[0]+0.12+(M.lado[1]-M.lado[0]-0.2)*u*(1-0.6*alto)),0.1+alto*M.alto*(1-0.35*u),conZ(d+(R()-0.5)*M.largo*(1-0.35*alto)));
    DEV.R.push({a,b,s,s2:s.clone().multiplyScalar(0.5),q:new THREE.Quaternion().setFromEuler(E.set(R()*6,R()*6,R()*6)),q2:new THREE.Quaternion().setFromEuler(E.set(R()*6,R()*6,R()*6)),k:0,va:false,esp:0});
    o.setColorAt(i,col.setScalar(0.62+R()*0.42));derPon(i);
  }
  o.computeBoundingSphere();o.boundingSphere.radius+=3;o.castShadow=o.receiveShadow=true;scene.add(o);
}
function derPon(i){
  const r=DEV.R[i],k=r.k,p=_derV[0];
  if(!k)p.copy(r.a);else if(k>=1)p.copy(r.b);
  else{const h=suave(clamp(k*1.25,0,1)),c=k<0.72?(k/0.72)**2:1;p.lerpVectors(r.a,r.b,h);p.y=lerp(r.a.y+0.25*Math.sin(Math.PI*Math.min(1,k*2.2)),r.b.y,c)+(k>0.72?0.1*Math.sin(Math.PI*(k-0.72)/0.28):0);} // salta, cae y da un bote
  _derQ.copy(r.q).slerp(r.q2,Math.min(1,k*1.1));DEV.o.setMatrixAt(i,_derM.compose(p,_derQ,_derS.lerpVectors(r.s,r.s2,suave(k))));
}
// altura del montón que queda por sacar
const derAlto=()=>CN_.derrumbe.alto*DEV.quedan/DER_N;
function derPiedrasAnda(dt,v,ya){
  const toca=Math.ceil(DER_N*(1-v));let cambia=false;
  if(ya||DEV.quedan-toca>24||DEV.quedan<toca){DEV.quedan=toca;DEV.R.forEach((r,i)=>{r.va=i>=toca;r.k=r.va?1:0;derPon(i);});DEV.o.instanceMatrix.needsUpdate=true;return;} // al llegar, o si volvió a empezar
  if(toca<DEV.quedan&&(DEV.suelta>0||v>=1)){for(let i=toca;i<DEV.quedan;i++){const r=DEV.R[i];r.va=true;r.esp=(DEV.quedan-1-i)*0.05;}DEV.quedan=toca;DEV.suelta=0;}
  DEV.R.forEach((r,i)=>{
    if(!r.va||r.k>=1)return;if((r.esp-=dt)>0)return;const antes=r.k;r.k=Math.min(1,r.k+dt/BAR_.cae);derPon(i);cambia=true;
    if(antes<0.72&&r.k>=0.72&&i%2){puff(r.b.x,0.15,r.b.z,3,0x9a9184,1.3,0.6,2.5,0.5);if(i%6===1)sfxEn("escombro",r.b,45,0.5);}
  });
  if(cambia)DEV.o.instanceMatrix.needsUpdate=true;
}

/* ---- las barretas ---- p: dónde está la punta · g: hacia dónde mira quien la usa · th: ángulo sobre el piso · quien: el que la tiene */
function derBarretas(){
  const f=pcMat(0x6f5a4c,0.6,0.55),pule=pcMat(0xb4aea2,0.35,0.8),cinta=pcMat(0xc9912c,0.8),L=BAR_.largo;
  BAR_.lugares.forEach(([l,d,g])=>{
    const o=new THREE.Group();pcPone(o,new THREE.CylinderGeometry(0.016,0.016,L-0.1,8).rotateX(Math.PI/2),f,0,0,L/2+0.03); // la punta en el origen y el largo hacia +z
    pcPone(o,new THREE.CylinderGeometry(0.004,0.017,0.13,4).rotateX(-Math.PI/2),pule,0,0,0.04);pcPone(o,new THREE.CylinderGeometry(0.0175,0.0175,0.3,8).rotateX(Math.PI/2),pule,0,0,L*0.72);
    pcPone(o,new THREE.CylinderGeometry(0.0182,0.0182,0.07,8).rotateX(Math.PI/2),cinta,0,0,L*0.5);pcPone(o,cajaBisel(0.036,0.012,0.06,0.004),f,0,0,L-0.02,-0.25);
    juntarGrupo(o,[],true);scene.add(o);DEV.L.push({o,l,d,g,th:BAR_.angulo[0],mete:0,quien:null,cae:0});
  });
}
function derBarraPon(b){
  const f=[-Math.sin(b.g),-Math.cos(b.g)],y=Math.min(0.42,derAlto()*0.45+0.06),en=0.22+0.09*b.mete,c=suave(b.cae),th=lerp(b.th,0.02,c);
  b.p=(b.p||new THREE.Vector3()).set(conX(b.l)+f[0]*en*(1-c),lerp(y,0.05,c),conZ(b.d)+f[1]*en*(1-c)-c*0);b.dir=(b.dir||new THREE.Vector3()).set(-f[0]*Math.cos(th),Math.sin(th),-f[1]*Math.cos(th));
  b.o.position.copy(b.p);b.o.quaternion.setFromUnitVectors(_derV[1].set(0,0,1),b.dir);
}
// el ciclo de quien trabaja: mete la punta, carga el peso, cede, y vuelve. u: 0 a 1 · devuelve [cuánto bajó, cuánto entró]
const derCiclo=u=>{const a=suave(clamp((u-0.3)/0.42,0,1)),z=suave(clamp((u-0.8)/0.2,0,1));return[a*(1-z),suave(clamp(u/0.2,0,1))*(1-z)];};

/* ---- las manos y el cuerpo ---- */
const _derN=new THREE.Vector3(),_derF=new THREE.Vector3(),_derH=new THREE.Quaternion();
function derManos(K,b,w,fp){
  const e=K.alto||1,s0=Math.sin(b.g),c0=Math.cos(b.g);
  for(const s of [1,-1]){
    const G=_derV[2].copy(b.p).addScaledVector(b.dir,BAR_.toma[s>0?0:1]*BAR_.largo),A=s>0?K.armR:K.armL;
    // la palma cae sobre el fierro desde arriba y desde su lado, con los dedos dando la vuelta hacia adentro
    const n=_derN.set(-s0*b.dir.y*-1,0,0);n.set(s0*b.dir.y,-Math.hypot(b.dir.x,b.dir.z),c0*b.dir.y).multiplyScalar(0.8);n.x-=c0*s*0.55;n.z+=s0*s*0.55;n.addScaledVector(b.dir,-n.dot(b.dir)).normalize();
    const F=_derF.crossVectors(b.dir,n).normalize();if(F.x*-c0*s+F.z*s0*s<0)F.negate();
    const Q=ctnMano(_derH,F,n,s),W=G.sub(_derV[3].set(-s*K.agI.x,K.agI.y,K.agI.z).multiplyScalar(fp?1:e).applyQuaternion(Q));
    if(fp){K.chest.updateWorldMatrix(true,false);const h=CARGA.hombro,q=K.chest.worldToLocal(_derV[4].copy(W));A.sh.position.set(q.x+s*(h[0]+0.05),q.y+h[1],q.z+h[2]*0.9);}
    tirAlcanza(K,s,W,Q,[0.8,-0.4,0.35],w,fp?null:K.torso);MANOS.pide(K,s,w<0.7?"abierta":"puno",w);
  }
}
// lo que "lleva" en las manos mientras trabaja: no pesa ni se dibuja, pero con esto el arma se cuelga y las manos van al fierro
const derBulto=v=>({malla:new THREE.Group(),asa:[0,0,0],barra:true,pose:K=>{if(v.b)derManos(K,v.b,v.w,!!K.fpCam);}});
const derMia=()=>DEV.va.get(CUERPO);
const derTP=v=>v&&v.b&&(v.listo||v.w>0)?v.B:null,derFP=()=>{const v=derMia();return derTP(v)?v.F:null;};
function derPostura(P,t,a,m,g){ // a: cuánto bajó la barreta · m: cuánto entró
  const tr=0.02*Math.sin(t*37)*a*(1-a)*4,k=suave(a);
  return Object.assign(P,{spRX:-0.16-0.1*m-0.34*k+tr,chRX:-0.12-0.3*k,hdRX:0.12+0.26*k,hdRY:0.04*Math.sin(t*0.8+g),hipsRY:0.12,thRX:-0.34-0.12*k,knR:0.3+0.42*k,thLX:0.42+0.34*k,knL:0.42+0.66*k,anL:-0.1-0.28*k,thLZ:0.05,thRZ:-0.05});
}
// v: {K, b: su barreta, w: manos, listo: ya está parado ahí con el arma guardada, u: en qué parte del tirón va}
function derTrabaja(K,quiere,b,en,dt,yo){ // en: ya llegó a su lugar
  let v=DEV.va.get(K);if(!v){if(!quiere)return null;DEV.va.set(K,v={K,b:null,w:0,u:0,listo:false,yo});v.B=derBulto(v);v.F=derBulto(v);}
  if(quiere&&b&&v.b!==b&&v.w<=0){if(v.b)v.b.quien=null;v.b=b;b.quien=K;}
  const va=quiere&&en&&v.b;
  if(va&&!v.listo){if(yo===false)v.listo=true;else{K.toma=true;armaGuarda(K);if(yo&&FP&&fpArma.g?fpArma.guarda>=1:!K.cambio||K.cambio.t>=ACC_.cambio.guarda){v.listo=true;K.toma=false;}}}
  if(!va&&!v.listo&&K.toma&&v.b)K.toma=false;if(!va)v.listo=false;
  v.w=clamp(v.w+(v.listo?dt:-dt)/BAR_.agarra,0,1);
  if(!K.gesto&&v.w>0)K.gesto=v.g={para:true,w:0,P:{}};if(v.g&&K.gesto===v.g){v.g.w=suave(v.w);if(v.w<=0)K.gesto=v.g=null;}
  if(v.b){
    const c=v.b;let a=0,m=0.6;
    if(v.w>=1&&quiere===2){const antes=v.u;v.u+=dt/BAR_.ciclo;if(antes<0.3&&v.u>=0.3)sfxEn("clang",c.p,28,0.35);if(antes<0.66&&v.u>=0.66){DEV.suelta=1;sfxEn("escombro",c.p,55,0.8);puff(c.p.x,c.p.y+0.15,c.p.z,6,0x9a9184,1.6,0.9,3,0.5);if(yo)st.shake=Math.max(st.shake||0,0.1);}if(v.u>=1)v.u-=1;}
    else v.u=Math.max(0,v.u-dt*(v.u>0.75?-1:1.5)),v.u>=1&&(v.u=0);
    [a,m]=derCiclo(v.u);c.th=lerp(BAR_.angulo[0],yo&&FP?BAR_.anguloFP:BAR_.angulo[1],a);c.mete=m;if(v.g)derPostura(v.g.P,DEV.t+c.l,a,m,c.l);
    if(v.w<=0&&!quiere){c.quien=null;v.b=null;DEV.va.delete(K);}
  }else if(!quiere)DEV.va.delete(K);
  return v;
}
// dónde se para quien usa la barreta b
const derPie=b=>({x:conX(b.l)+Math.sin(b.g)*BAR_.pie,z:conZ(b.d)+Math.cos(b.g)*BAR_.pie});
function derLibre(x,z,K,no=[]){let r=null,m=1e9;for(const b of DEV.L){if(b.quien&&b.quien!==K||no.includes(b))continue;const q=derPie(b),d=Math.hypot(q.x-x,q.z-z);if(d<m){m=d;r=b;}}return r;}
// mientras mantengo E, camino hasta la barreta más cercana y quedo de frente a ella; si el jugador se mueve, manda él (la llama readInput)
function derGuia(inp){
  const v=derMia();if(!v||!derMano()||!v.b||v.w>0||Math.hypot(inp.ix,inp.iz)>0.1)return;
  let q=derPie(v.b);const D=CN_.derrumbe,d=conD(st),l=st.x-CN_.x;if(d>CN_.derrumbes[0]+D.fondo/2-0.2&&l<D.lado[1]+0.9)q={x:conX(D.lado[1]+1.1),z:st.z+0.3};else if(d>CN_.derrumbes[0]-D.fondo/2-0.4&&v.b.g===0)q={x:conX(D.lado[1]+1.1),z:conZ(CN_.derrumbes[0]-D.fondo/2-1)}; // del otro lado: primero da la vuelta
  const dx=q.x-st.x,dz=q.z-st.z,m=Math.hypot(dx,dz);if(m<0.1)return;const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw),k=Math.min(1,m*2+0.25);inp.ix=(dx*c-dz*s)/m*k;inp.iz=(-dx*s-dz*c)/m*k;inp.camina=m<1;
}
const derLlego=(b,x,z)=>{const q=derPie(b);return Math.hypot(q.x-x,q.z-z)<0.2;};

function derInstalar(){derPiedras();derBarretas();} // una vez (la llama conductorInstalar)
// los dos del refugio: ahí mientras haya derrumbe; al ceder, se devuelven por donde se entra
const DER_GENTE=[["ayuda1","medica",1],["ayuda2","veterinario",2]];
function derGente(p,dt,aca){
  const solo=enRed?red.jugadores.length<2:true,G=CON.g,hay=solo&&aca&&p.fase===CON_FASE.refugio,trabajan=derMano()&&!!derMia()?.listo;
  for(const [k,voc,n] of DER_GENTE){
    const b=DEV.L[n],A=DEV[k]||(DEV[k]={i:0});if(!hay||p.derr[0]>=1&&!A.en){if(G[k])G[k].K.player.visible=false;A.en=false;A.i=0;if(b.quien===G[k]?.K)b.quien=null;continue;}
    const v=conCuerpo(k,voc,1),q=derPie(b);
    if(p.derr[0]<1){A.en=true;A.x=q.x;A.z=q.z;derTrabaja(v.K,trabajan?2:1,b,true,dt,false);const c=derTP(DEV.va.get(v.K));if(v.K.bulto!==c)cargarBulto(v.K,c);conPon(v,scene,q.x,0,q.z,b.g,dt);continue;}
    derTrabaja(v.K,0,null,false,dt,false);if(v.K.bulto&&!DEV.va.has(v.K))cargarBulto(v.K,null);
    if(DEV.va.has(v.K)){conPon(v,scene,A.x,0,A.z,b.g,dt);continue;}
    const R=[[b.l+0.3,35.6],[3.3,34+n],[3.3,1.2]][A.i];if(!R){A.en=false;continue;}
    const dx=conX(R[0])-A.x,dz=conZ(R[1])-A.z,m=Math.hypot(dx,dz),vel=3.1;if(m<vel*dt+0.05)A.i++;else{A.x+=dx/m*vel*dt;A.z+=dz/m*vel*dt;}
    conPon(v,scene,A.x,0,A.z,Math.atan2(-dx,-dz),dt,vel);
  }
}
function updDerrumbe(p,dt,aca,metro){ // en cada cuadro, desde updConductor
  DEV.t+=dt;const v=p.derr[0],ya=aca&&!DEV.ver;DEV.ver=aca;DEV.o.visible=aca;for(const b of DEV.L)b.o.visible=aca;
  const va=p.fase===CON_FASE.refugio&&v<1,mia=derMia();
  { // yo
    const q=aca&&va&&derMano()&&!paused&&!st.inmovil,b=q?mia?.b||derLibre(st.x,st.z,CUERPO):null,en=!!b&&derLlego(b,st.x,st.z);
    if(q&&b&&(en||mia?.w>0))st.face+=giroCorto(b.g-st.face)*Math.min(1,10*dt);
    if(q||mia)derTrabaja(CUERPO,q?2:0,b,en,dt,true);
  }
  if(enRed)for(const o of otros.values()){ // los demás: el servidor dice quién tiene la tecla
    const q=aca&&va&&p.manos.get(o.id)==="d0"&&!o.s.inmovil,w=DEV.va.get(o.K),b=q?w?.b||derLibre(o.pos.x,o.pos.z,o.K):null;if(q||w)derTrabaja(o.K,q?2:0,b,!!b&&Math.hypot(derPie(b).x-o.pos.x,derPie(b).z-o.pos.z)<0.45,dt,null);
  }
  derGente(p,dt,aca&&!metro);
  if(!aca)return;
  if(![...DEV.va.values()].some(q=>q.w>=1))DEV.suelta=1; // nadie a la vista haciendo palanca: ceden solas
  derPiedrasAnda(dt,v,ya);
  for(const b of DEV.L){if(!b.quien){b.th+=(BAR_.angulo[0]-b.th)*Math.min(1,4*dt);b.mete+=(0.6-b.mete)*Math.min(1,4*dt);}b.cae=ya?(v>=1?1:0):clamp(b.cae+(v>=1&&!b.quien?dt/0.5:v<1?-1:0),0,1);derBarraPon(b);}
}
