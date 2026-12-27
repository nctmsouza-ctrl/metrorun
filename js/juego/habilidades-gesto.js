/* Metrorunners · js/juego/habilidades-gesto.js — el cuerpo al usar una habilidad: la mano izquierda hace el gesto, el tronco y las piernas lo acompañan y el arma se queda en la derecha.
   Las que mueven al jugador tienen postura propia mientras duran: la carga de hombro, el gancho y la tirolesa. Solo dibujo y solo en tercera persona: la habilidad pasa igual que siempre, al apretar.
   K.hag: {q: gesto, id, t: s que lleva, w: cuánto manda}. Los demás lo ven por red-gestos.js (aviso 11). Números en js/config-gestos.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de habilidades-cuerpo.js). */
"use strict";
const HAG_=CONFIG.habGestos,HAG_IDS=Object.keys(HAG_.gestos).concat("pincha"),HAG_N=16;
// parte el gesto id en el cuerpo K. "pincha": el de curarse, que ya existe (gestos.js)
function habGestoParte(K,id){
  if(SIN_DIBUJO||!K.ag||K.bulto||K.libre)return;
  if(id==="pincha"){if(K===CUERPO)gestoPide("medkit");else if(K.ges)gesParte(K.ges,"medkit",K.arma,true);return;}
  const q=HAG_.gestos[id];if(q)K.hag={q,id,t:0,w:K.hag?K.hag.w:0};
}
// la llama trySkill al gastarla. i: 1 táctica · 2 comodidad · 3 definitiva · 4 extra
function habGesto(voc,i){
  const id=HAG_.de[voc]?.[i-1];if(!id||SIN_DIBUJO)return;
  habGestoParte(CUERPO,id);if(id!=="pincha")GRY.hab=HAG_IDS.indexOf(id);
}
const _haV=new Float32Array(HAG_N);
function habGestoAnda(s,K,dt){
  const G=K.hag;if(!G)return;
  G.t+=dt;const u=G.t/G.q.dura,propio=K===CUERPO;
  const corta=s.inmovil||s.trepa!=null||s.flipT>0||s.dashT>0||s.gaF>0||s.tiZ>0||!!K.bulto||K.libre||K.recargando>0||K.golpeK>0||K.reW>0||propio&&(FPC.on||G.t>0.2&&RT.desde<0.08);
  if(corta)G.fuera=true;
  G.w=clamp(G.w+(G.fuera||u>1-HAG_.sale/G.q.dura?-dt/HAG_.sale:dt/HAG_.entra),0,1);
  if(u>=1||G.fuera&&G.w<=0){K.hag=null;habTrae(K,false);return;}
  for(let c=0;c<HAG_N;c++)_haV[c]=c?_aireEn(G.q.filas,Math.min(1,u),c):0;
  (G.v||(G.v=new Float32Array(HAG_N))).set(_haV);
}
// el tronco y la cadera, después de la postura y antes de plantar los pies
function habGestoPone(s,hv,K){
  const G=K.hag;if(!G||!G.v||K===CUERPO&&FPC.on)return;
  const v=G.v,w=suave(G.w),q=1-0.75*suave(clamp((hv-0.8)/3,0,1)),{hips,spine,chest,neck,head}=K; // andando, los pies mandan
  hips.position.y-=v[10]*w*q;const x=v[11]*w*(0.45+0.55*q),y=v[12]*w,z=v[13]*w;
  spine.rotation.x+=x*0.45;chest.rotation.x+=x*0.55;chest.rotation.y+=y;hips.rotation.y+=y*0.3*q;spine.rotation.z+=z*0.5;chest.rotation.z+=z*0.5;
  neck.rotation.x+=(v[14]*w-x*0.55)*0.4;head.rotation.x+=(v[14]*w-x*0.55)*0.6;head.rotation.y+=v[15]*w-y*0.35;head.rotation.z-=z*0.6;
}
const _haM={};
function habTrae(K,ver){
  const T=HAG_.trae[K.voc];let g=K.hagTrae;
  if(!ver||!T){if(g)g.visible=false;return;}
  if(!g||g.userData.voc!==K.voc){
    if(g)g.removeFromParent();const M=_haM[K.voc]||(_haM[K.voc]=[T.tubo?new THREE.CylinderGeometry(T.tubo[0],T.tubo[0],T.tubo[1],14).rotateX(Math.PI/2):cajaBisel(...T.caja),new THREE.MeshStandardMaterial({color:T.color,roughness:0.6,metalness:0.25})]);
    g=K.hagTrae=new THREE.Mesh(M[0],M[1]);g.castShadow=true;g.userData.voc=K.voc;g.position.copy(K.agI);if(T.caja)g.position.y-=0.03;K.armL.wr.add(g);
  }
  g.visible=true;
}
const _haP=new THREE.Vector3(),_haD=new THREE.Vector3(),_haN=new THREE.Vector3(),_haW=new THREE.Vector3(),_haS=new THREE.Vector3(),_haQ=new THREE.Quaternion(),_haA=new THREE.Quaternion(),_haX=new THREE.Vector3(),_haY=new THREE.Vector3(),_haZ=new THREE.Vector3(),_haMt=new THREE.Matrix4();
// el arma larga queda en la derecha, baja y al frente, en la medida w
function habArma(K,w,A=HAG_.arma,ya=false,alza=0){
  if(!ya&&!((K.ikW||0)>0.5)||ARMAS3D.INFO[K.arma]?.tipo!=="dos"||!K.gunM||!K.gunM.visible)return;
  _haZ.set(...A.mira);_haZ.y+=alza;_haZ.normalize().negate();_gesOrto(_haX.set(1,0,-0.2),_haZ);_haA.setFromRotationMatrix(_haMt.makeBasis(_haX,_haY.crossVectors(_haZ,_haX),_haZ));accSostiene(K,_haP.set(...A.p),_haA,w);
}
// la izquierda a _haP con los dedos hacia _haD y el dorso hacia _haN, todo en el marco del pecho
function habIzquierda(K,w,pose){
  _haD.normalize();_gesOrto(_haN,_haD);_gesMano(_haQ,_haD,_haN,true);
  _haW.copy(K.agI).applyQuaternion(_haQ).multiplyScalar(-1).add(_haP);_aq.gr=K.M&&K.M.m&&K.M.m.el?1+(K.M.m.el-1)*2:1;
  const S=_hombro(K,K.armL,-1,_haW,{wS:w},_haS),r=_brazoIK(K.torso,S,_haW,_haQ,AGARRE.POLO.L,K.hagFi);K.hagFi=r[0];_brazoPone(K.armL,w);
  if(K.mano){K.mano.L.w*=1-w;MANOS.pide(K,-1,pose==="cerrado"?HAG_.cerrado:pose,w);}
}
// las manos, después de poner el arma
function habGestoMano(s,K,dt){
  if(K===CUERPO&&FPC.on)return;
  if(habCuelga(s,K,dt))return;
  if(habCarga(s,K,dt))return;
  const G=K.hag;if(!G||!G.v){K.hagFi=undefined;return;}
  const v=G.v,w=suave(G.w),u=G.t/G.q.dura;
  habArma(K,w,G.q.arma,false,Math.max(0,-v[11])); // el tronco se echa adelante, el cañón no baja
  _haP.set(v[1],v[2],v[3]);_haD.set(v[4],v[5],v[6]);_haN.set(v[7],v[8],v[9]);habIzquierda(K,w,G.q.trae&&u>G.q.hasta?"abierta":G.q.mano);
  habTrae(K,!!G.q.trae&&u<G.q.hasta&&!G.fuera&&w>0.2);
  const R=G.q.rocia||G.q.unta;if(R&&u>R[0]&&u<R[1]&&!G.fuera&&(G.pu=(G.pu||0)-dt)<=0){G.pu=0.035;K.armL.wr.localToWorld(_haW.copy(K.agI).multiplyScalar(1.5));const f=G.q.unta?0:2.2;puff(_haW.x,_haW.y,_haW.z,1,Math.random()<0.7?HAG_.trae.grafitera.color:0x3aa6a0,0.4+0.3*f,0.5,0,f?0.55:0.35);}
}

/* ================= Las que mueven al jugador ================= */
// carga de hombro: la llama poseCharacter en la carrera de la embestida (s.viT solo está puesto con ella). TJ ya trae la postura del impulso
function habHombro(s,K,TJ){
  const T=HAG_.hombro.tronco,B=HAG_.hombro.brazos;
  TJ.spRX=T[0];TJ.chRX=T[1];TJ.chRY=T[2];TJ.chRZ=T[3];TJ.hdRX=T[4];TJ.hdRY=T[5];
  TJ.shRX=B[0];TJ.elR=B[1];TJ.shRZ=B[2];TJ.shLX=B[3];TJ.elL=B[4];TJ.shLZ=B[5];
}
// en la embestida el arma va abrazada contra el pecho, con la izquierda encima. Devuelve true mientras manda
function habCarga(s,K,dt){
  const B=HAG_.hombro.abraza,v=s.dashT>0&&s.viT>0.3;K.hagH=clamp((K.hagH||0)+(v?dt/0.07:-dt/0.16),0,1);if(!(K.hagH>0))return false;
  const w=suave(K.hagH);habArma(K,w,B.arma,true);_haP.set(...B.p);_haD.set(...B.d);_haN.set(...B.n);habIzquierda(K,w,"cerrado");return true;
}
const habVuela=s=>s.gaF>0?HAG_.gancho:s.tiZ>0?HAG_.tirolesa:null;
// colgado del cable: la llama poseCharacter en vez de la del aire
function habCuelgaPose(s,K,TJ){
  const Q=habVuela(s),p=Q.piernas,t=Q.tronco,m=(Q.mece||0)*Math.sin(K.animT*3.4),n=(Q.mece||0)*Math.sin(K.animT*2.3+1);
  TJ.thLX=p[0]+m;TJ.knL=p[1]+m*0.6;TJ.anL=p[2];TJ.thRX=p[3]+m*0.8;TJ.knR=p[4]-m*0.5;TJ.anR=p[5];TJ.thLZ=-0.06;TJ.thRZ=0.06;
  TJ.spRX=t[0]+m*0.5;TJ.chRX=t[1];TJ.hdRX=t[2];TJ.hipsRX=Q.cadera||0;TJ.chRZ=-0.12+n*0.6;TJ.hipsRZ=n;TJ.chRY=-0.2;TJ.shRX=0.3;TJ.elR=1.1;TJ.shRZ=0.3;TJ.shLX=2.8;TJ.elL=0.2;TJ.shLZ=-0.1;TJ.hair=0.5;
}
// cuánto cuelga el dibujo bajo donde lo lleva la física, para que el cable quede a la altura de la mano
function habBaja(s,K,dt){const Q=K===CUERPO&&FPC.on?null:habVuela(s);K.hagBaja=(K.hagBaja||0)+((Q?Q.baja:0)-(K.hagBaja||0))*(1-Math.exp(-14*dt));return K.hagBaja<0.002?0:K.hagBaja;}
// la izquierda va al cable. Devuelve true si está colgado
function habCuelga(s,K,dt){
  const Q=habVuela(s);K.hagC=clamp((K.hagC||0)+(Q?dt/0.12:-dt/0.18),0,1);if(!Q){if(!(K.hagC>0))return false;}
  const w=suave(K.hagC),L=22*V*0.985+0.09,sh=K.armL.sh; // L: del hombro a la palma, con el brazo casi estirado
  if(Q){
    const a=K.hagA||(K.hagA=new THREE.Vector3());
    if(s.gaF>0){K.chest.updateWorldMatrix(true,false);K.chest.localToWorld(_haS.copy(K.armL.sh0||sh.position));a.set(s.gaX,s.gaY+0.05,s.gaZ).sub(_haS);const d=a.length()||1;a.multiplyScalar(Math.min(d,L)/d).add(_haS);}
    else{const z=habZonas().find(q=>q.id===s.tiZ),p=K.player.position;let y=p.y+1.75;if(z){const dx=z.p2[0]-z.x,dz=z.p2[2]-z.z,u=clamp(((p.x-z.x)*dx+(p.z-z.z)*dz)/(dx*dx+dz*dz||1),0,1);y=lerp(z.y,z.p2[1],u)+z.c.alto;}a.set(p.x,y-0.03,p.z);}
  }
  K.chest.updateWorldMatrix(true,false);_haP.copy(K.hagA);K.chest.worldToLocal(_haP);
  _haD.copy(_haP).sub(K.armL.sh0||sh.position);const d=_haD.length()||1;if(d>L)_haP.copy(_haD).multiplyScalar(L/d).add(K.armL.sh0||sh.position);
  (K.hagP||(K.hagP=new THREE.Vector3())).copy(_haP);habArma(K,w,undefined,true,Q&&Q.cadera?-Q.cadera*1.2:0);_haP.copy(K.hagP);_haN.set(-1,0,0.3);habIzquierda(K,w,"cerrado");return true;
}
// de dónde sale el cable del gancho: de la mano que lo sostiene
function habCable(K,o){K.armL.wr.updateWorldMatrix(true,false);return K.armL.wr.localToWorld(o.copy(K.agI));}
