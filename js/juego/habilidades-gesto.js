/* Metrorunners · js/juego/habilidades-gesto.js — el cuerpo al usar una habilidad: la mano izquierda hace el gesto, el tronco y las piernas lo acompañan y el arma se queda en la derecha.
   Las que mueven al jugador tienen postura propia mientras duran: la carga de hombro, el gancho y la tirolesa. Solo dibujo y en las dos vistas: la habilidad pasa igual que siempre, al apretar.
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
  const corta=s.inmovil||s.trepa!=null||s.flipT>0||s.dashT>0||s.gaF>0||s.tiZ>0||!!K.bulto||K.libre||K.recargando>0||K.golpeK>0||K.reW>0||propio&&G.t>0.2&&RT.desde<0.08;
  if(corta)G.fuera=true;
  G.w=clamp(G.w+(G.fuera||u>1-HAG_.sale/G.q.dura?-dt/HAG_.sale:dt/HAG_.entra),0,1);
  if(u>=1||G.fuera&&G.w<=0){K.hag=null;habTrae(K,false);if(propio&&fpBrazos.K)habTrae(fpBrazos.K,false);return;}
  for(let c=0;c<HAG_N;c++)_haV[c]=c?_aireEn(G.q.filas,Math.min(1,u),c):0;
  (G.v||(G.v=new Float32Array(HAG_N))).set(_haV);
}
// lo que lleva en la mano, por piezas [forma, material]: lata de pintura, parlante, ancla del cable, torreta plegada o tarro del puesto médico. El largo va en z y la boca del lado del pulgar (-z)
function habCosa(T){
  const L=[],mat=(color,roughness=0.6,metalness=0.25,map)=>new THREE.MeshStandardMaterial({color:map?0xffffff:color,roughness,metalness,map:map||null}),fierro=mat(0x8e9492,0.38,0.8),negro=mat(0x17181a,0.7,0.1);
  const tubo=(r,r2,l,z,m,x=0,y=0)=>L.push([new THREE.CylinderGeometry(r2,r,l,20).rotateX(-Math.PI/2).translate(x,y,-z),m]),caja=(w,h,d,x,y,z,m)=>L.push([cajaBisel(w,h,d).translate(x,y,-z),m]);
  const tinta=(w,h,f)=>{const c=mkCanvas(w,h),g=c.getContext("2d");g.fillStyle="#"+T.color.toString(16).padStart(6,"0");g.fillRect(0,0,w,h);f(g);for(let i=0;i<60;i++){const v=k=>{const q=Math.sin(i*91.7+k*47.3)*43758.5;return q-Math.floor(q);};g.fillStyle=i%3?"rgba(20,18,20,.22)":"rgba(225,225,220,.3)";g.fillRect(v(1)*w,v(2)*h,1+v(3)*(i%3?14:7),1+v(4)*2);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t;};
  if(T.forma==="lata"){const [r,l]=T.tubo; // cuerpo pintado con su etiqueta, hombro de lata, válvula y boquilla
    tubo(r,r,l*0.78,l*-0.07,mat(0,0.42,0.35,tinta(256,192,g=>{g.fillStyle="#d8d4c8";g.fillRect(0,52,256,74);g.fillStyle="#1c1a1d";g.font="900 34px sans-serif";g.textAlign="center";for(const x of [64,192]){g.fillText("AEROSOL",x,86,116);g.fillRect(x-52,98,104,5);g.fillRect(x-52,109,70,5);}})));
    tubo(r*1.05,r*1.05,l*0.03,l*-0.46,fierro);tubo(r*1.05,r*1.05,l*0.03,l*0.32,fierro);tubo(r,r*0.45,l*0.1,l*0.38,fierro);tubo(r*0.4,r*0.36,l*0.08,l*0.46,mat(0xe8e4da,0.5,0));tubo(r*0.1,r*0.1,r*0.12,l*0.47,negro,0,r*0.36);
  }else if(T.forma==="tarro"){const [r,l]=T.tubo;
    tubo(r,r,l*0.72,-l*0.04,mat(0,0.55,0.2,tinta(384,192,g=>{g.fillStyle="#a9342c";for(const x of [96,288]){g.fillRect(x-11,60,22,72);g.fillRect(x-36,85,72,22);}g.fillRect(0,14,384,10);g.fillRect(0,168,384,10);})));
    tubo(r*1.06,r*1.06,l*0.08,-l*0.42,negro);tubo(r*1.06,r*1.0,l*0.1,l*0.37,negro);tubo(r*0.5,r*0.34,l*0.1,l*0.46,fierro);for(const x of [-1,1])caja(r*0.16,r*0.3,l*0.8,x*r*1.02,0,-l*0.03,fierro);
  }else{const [w,h,d]=T.caja,M=mat(T.color,0.62,0.3);
    if(T.forma==="parlante"){caja(w,h,d,0,0,0,M);for(const [y,q] of [[-h*0.17,w*0.34],[h*0.27,w*0.17]]){tubo(q,q,0.006,d*0.5,fierro,0,y);tubo(q*0.88,q*0.88,0.004,d*0.5+0.003,negro,0,y);tubo(q*0.3,q*0.18,0.008,d*0.5+0.007,fierro,0,y);}caja(w*0.7,0.012,0.02,0,h*0.5+0.024,0,negro);for(const x of [-1,1]){caja(0.012,0.03,0.02,x*w*0.33,h*0.5+0.012,0,negro);for(const y of [-1,1])caja(0.022,0.022,d*1.03,x*(w*0.5-0.009),y*(h*0.5-0.009),0,negro);}
    }else if(T.forma==="ancla"){caja(w*0.8,h*0.5,d*0.8,0,-h*0.2,0,M);L.push([new THREE.TorusGeometry(w*0.42,w*0.1,8,18).translate(0,h*0.26,0),fierro]);tubo(w*0.36,w*0.36,d*0.95,0,fierro,0,-h*0.2);tubo(w*0.2,w*0.2,d*1.05,0,negro,0,-h*0.2);caja(w*0.24,h*0.2,w*0.24,0,h*0.06,0,fierro);
    }else{caja(w*0.8,h*0.62,d*0.62,0,0,-d*0.1,M);caja(w*0.5,h*0.24,d*0.4,0,h*0.4,-d*0.12,negro);for(const x of [-1,1]){tubo(w*0.075,w*0.075,d*0.7,d*0.25,fierro,x*w*0.13,h*0.08);tubo(w*0.1,w*0.1,d*0.08,d*0.58,negro,x*w*0.13,h*0.08);caja(w*0.09,h*0.12,d*0.9,x*w*0.45,-h*0.3,0,fierro);}caja(w*0.16,h*0.2,0.006,-w*0.2,h*0.12,-d*0.415,mat(0xb03a2a,0.5,0));}
  }
  return L;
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
function habTrae(K,ver,voc=K.voc){
  const T=HAG_.trae[voc];let g=K.hagTrae;
  if(!ver||!T){if(g)g.visible=false;return;}
  if(!g||g.userData.voc!==voc){
    if(g)g.removeFromParent();g=K.hagTrae=new THREE.Group();for(const [q,m] of _haM[voc]||(_haM[voc]=habCosa(T))){const o=new THREE.Mesh(q,m);o.castShadow=true;g.add(o);}
    g.userData.voc=voc;g.position.copy(K.agI);if(T.tubo)g.position.x+=Math.max(0,T.tubo[0]-0.018);if(T.caja)g.position.y-=0.03;K.armL.wr.add(g);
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
  if(habCuelga(s,K,dt)||K===CUERPO&&FPC.on)return;
  if(habCarga(s,K,dt))return;
  const G=K.hag;if(!G||!G.v){K.hagFi=undefined;return;}
  const v=G.v,w=suave(G.w),u=G.t/G.q.dura;
  habArma(K,w,G.q.arma,false,Math.max(0,-v[11])); // el tronco se echa adelante, el cañón no baja
  _haP.set(v[1],v[2],v[3]);_haD.set(v[4],v[5],v[6]);_haN.set(v[7],v[8],v[9]);habIzquierda(K,w,G.q.trae&&u>G.q.hasta?"abierta":G.q.mano);
  habTrae(K,!!G.q.trae&&u<G.q.hasta&&!G.fuera&&w>0.2);
  habPinta(G,K,u,dt);
}
// la palma y los dedos embetunados mientras se camufla. Solo en primera persona
function habUntada(B,ver){
  let g=B.untada;if(!ver){if(g)g.visible=false;return;}
  if(!g){const U=HAG_.untada,m=new THREE.MeshStandardMaterial({color:U.color,roughness:0.5,metalness:0,transparent:true,opacity:0.92});g=B.untada=new THREE.Group();
    for(const [x,z,k] of [[0,0,1],[0.3,-0.75,0.5],[-0.2,0.8,0.55],[0.1,0.35,0.7]]){const o=new THREE.Mesh(new THREE.SphereGeometry(U.r*k,14,10).scale(0.1,0.85,0.8),m);o.position.set(x*0.2*U.r,x*U.r,z*U.r);g.add(o);}
    g.position.copy(B.agI);g.position.x-=0.024;B.armL.wr.add(g);}
  g.visible=true;
}
function habPinta(G,K,u,dt){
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
function habBaja(s,K,dt){const Q=habVuela(s);K.hagBaja=(K.hagBaja||0)+((Q?Q.baja+(s.tiZ>0?K.hagAj||0:0):0)-(K.hagBaja||0))*(1-Math.exp(-14*dt));return K.hagBaja<0.002?0:K.hagBaja;}
// a qué altura pasa la cuerda por donde va K
function habCuerdaY(s,K){
  const z=habZonas().find(q=>q.id===s.tiZ),p=K.player.position;if(!z)return p.y+1.75;
  const dx=z.p2[0]-z.x,dz=z.p2[2]-z.z,u=clamp(((p.x-z.x)*dx+(p.z-z.z)*dz)/(dx*dx+dz*dz||1),0,1);return lerp(z.y,z.p2[1],u)+z.c.alto;
}
// la izquierda va al cable. Devuelve true si está colgado
function habCuelga(s,K,dt){
  const Q=habVuela(s);K.hagC=clamp((K.hagC||0)+(Q?dt/0.12:-dt/0.18),0,1);if(!(s.tiZ>0)&&K.hagPol)habPolea(K,false);if(!Q&&!(K.hagC>0))return false;
  const w=suave(K.hagC),L=22*V*0.985+0.09,sh=K.armL.sh; // L: del hombro a la palma, con el brazo casi estirado
  if(Q){
    const a=K.hagA||(K.hagA=new THREE.Vector3());
    if(s.gaF>0){K.chest.updateWorldMatrix(true,false);K.chest.localToWorld(_haS.copy(K.armL.sh0||sh.position));a.set(s.gaX,s.gaY+0.05,s.gaZ).sub(_haS);const d=a.length()||1;a.multiplyScalar(Math.min(d,L)/d).add(_haS);}
    else{const p=K.player.position;a.set(p.x,habCuerdaY(s,K)-Q.polea.alto,p.z);}
  }
  K.chest.updateWorldMatrix(true,false);_haP.copy(K.hagA);K.chest.worldToLocal(_haP);
  _haD.copy(_haP).sub(K.armL.sh0||sh.position);const d=_haD.length()||1;K.hagAj=s.tiZ>0?clamp((K.hagAj||0)+(L*0.97-d)*Math.min(1,dt*10),-0.12,0.16):0;/* cuelga de ese brazo: queda casi estirado */if(d>L)_haP.copy(_haD).multiplyScalar(L/d).add(K.armL.sh0||sh.position);
  (K.hagP||(K.hagP=new THREE.Vector3())).copy(_haP);habArma(K,w,undefined,true,Q&&Q.cadera?-Q.cadera*1.2:0);_haP.copy(K.hagP);if(s.tiZ>0)_haN.set(-0.15,0.2,1);else _haN.set(-1,0,0.3);habIzquierda(K,w,"cerrado");if(s.tiZ>0)habPolea(K,w>0.3,s,dt);return true;
}
/* la polea de la tirolesa: rueda sobre el cable y la mano va en la manilla de abajo. Origen en el puño, x a lo ancho, y arriba y z a lo largo del cable. B: el cuerpo o los brazos de la vista */
const _POL={};
function _poleaPiezas(){
  if(_POL.g)return _POL;const P=HAG_.tirolesa.polea,m=(color,roughness,metalness)=>new THREE.MeshStandardMaterial({color,roughness,metalness}),y=P.alto+P.rueda,b=P.manilla/2;
  const barra=(r,x,y0,x2,y2)=>{const q=new THREE.CylinderGeometry(r,r,Math.hypot(x2-x,y2-y0),12);return q.rotateZ(-Math.atan2(x2-x,y2-y0)).translate((x+x2)/2,(y0+y2)/2,0);};
  const fierro=m(0x9aa09d,0.36,0.85),goma=m(0x1b1c1e,0.85,0),pintura=m(0xc98a2b,0.5,0.35),ap=0.026,L=[[barra(0.015,-b,0,b,0),goma]];
  for(const k of [-1,1])L.push([barra(0.0055,k*b,0,k*ap,P.alto*0.62),fierro],[new THREE.SphereGeometry(0.0085,10,8).translate(k*b,0,0),fierro],[cajaBisel(0.006,P.rueda*2+P.alto*0.45,P.rueda*1.5).translate(k*ap,y-P.alto*0.2,0),pintura],[new THREE.CylinderGeometry(0.008,0.008,0.008,6).rotateZ(Math.PI/2).translate(k*(ap+0.006),y,0),fierro]);
  _POL.g=L;_POL.r=[new THREE.LatheGeometry([[0.004,-0.018],[P.rueda+0.01,-0.018],[P.rueda+0.008,-0.013],[P.rueda,0],[P.rueda+0.008,0.013],[P.rueda+0.01,0.018],[0.004,0.018]].map(([a,c])=>new THREE.Vector2(a,c)),24).rotateZ(Math.PI/2),fierro];return _POL;
}
function habPolea(B,ver,s,dt){
  let g=B.hagPol;if(!ver){if(g)g.visible=false;return;}
  if(!g){const P=_poleaPiezas();g=B.hagPol=new THREE.Group();for(const [q,m] of P.g){const o=new THREE.Mesh(q,m);o.castShadow=true;g.add(o);}const r=g.userData.rueda=new THREE.Mesh(...P.r);r.position.y=HAG_.tirolesa.polea.alto+HAG_.tirolesa.polea.rueda;r.add(new THREE.Mesh(new THREE.BoxGeometry(0.0375,HAG_.tirolesa.polea.rueda*1.3,0.008),P.g[0][1]));g.add(r);B.armL.wr.add(g);}
  const z=habZonas().find(q=>q.id===s.tiZ);if(!z)return;g.visible=true;g.position.copy(B.agI);
  _haX.set(z.p2[0]-z.x,z.p2[1]-z.y,z.p2[2]-z.z).multiplyScalar(-s.tiD).normalize();_haY.set(0,1,0);_gesOrto(_haY,_haX);_haMt.makeBasis(_haZ.crossVectors(_haY,_haX),_haY,_haX);_haA.setFromRotationMatrix(_haMt); // -z hacia donde va
  B.armL.wr.updateWorldMatrix(true,false);g.quaternion.setFromRotationMatrix(B.armL.wr.matrixWorld).invert().multiply(_haA);
  g.userData.rueda.rotation.x-=dt*HAB.atleta.comodidad.vel/HAG_.tirolesa.polea.rueda*0.13; // más lento que lo real: si no, en pantalla parece quieta
}
// de dónde sale el cable del gancho: de la mano que lo sostiene
function habCable(K,o){K.armL.wr.updateWorldMatrix(true,false);return K.armL.wr.localToWorld(o.copy(K.agI));}

/* ================= En primera persona ================= */
// cuánto se aparta el arma de la vista. La llama updFpArma antes del retroceso
function habArmaFP(g){
  const K=CUERPO,w=Math.max(K.hag?suave(K.hag.w):0,suave(K.hagC||0));if(!w)return;const A=HAG_.vista.arma;
  g.position.x+=A.p[0]*w;g.position.y+=A.p[1]*w;g.position.z+=A.p[2]*w;g.rotation.x+=A.r[0]*w;g.rotation.y+=A.r[1]*w;g.rotation.z+=A.r[2]*w;
  // la derecha la sostiene sola: el tronco se mueve con la otra mano y el arma lo acusa con atraso
  const m=K.hagVa;if(m){const q=A.sigue[0],r=A.sigue[1];g.position.x+=m.x*q*w;g.position.y+=(m.y*q+Math.sin(performance.now()*0.0021)*A.respira)*w;g.position.z+=m.z*q*w;g.rotation.z-=m.x*r*8*w;g.rotation.x+=m.y*r*6*w;}
}
// cuánto baja el ojo colgado de la tirolesa: si no, la cuerda pasaba bajo la cara
function habOjo(dt){const G=CUERPO.hag,a=G&&!G.fuera&&HAG_.vista.agacha[G.id],u=a?G.t/G.q.dura:0,v=st.tiZ>0?HAG_.tirolesa.ojo:a?a*suave(clamp((u-0.12)/0.3,0,1))*(1-suave(clamp((u-0.6)/0.3,0,1))):0;K_OJO+=(v-K_OJO)*(1-Math.exp(-12*dt));
  if(st.tiZ>0){const T=HAG_.tirolesa.pendula;K_PEN+=dt;RT.cr.x=T.ladea*Math.sin(K_PEN*Math.PI/T.cada)*Math.min(1,K_PEN*4);RT.cr.v=0;return K_OJO+T.tirita*Math.sin(K_PEN*31)+T.baja*Math.abs(Math.sin(K_PEN*Math.PI/T.cada/2));}K_PEN=0; // el cuerpo cuelga de un brazo: se balancea, y la polea tirita
  return K_OJO<0.002?0:K_OJO;}
let K_OJO=0,K_PEN=0;
// las manos de la vista, B: los brazos colgados de la cámara
function habManoFP(B,dt){
  const K=CUERPO,G=K.hag,Q=habVuela(st);if(!B||!B.ag||!B.agI)return;if(!(st.tiZ>0)&&B.hagPol)habPolea(B,false);
  let w=0,pose="cerrado";
  if(Q){
    camera.updateWorldMatrix(true,false);camera.getWorldPosition(_haS);const f=Q.vista;
    if(st.gaF>0){_haP.set(st.gaX,st.gaY,st.gaZ).sub(_haS).normalize().multiplyScalar(f[2]).add(_haS);_haP.x-=Math.cos(cam.yaw)*f[0];_haP.z+=Math.sin(cam.yaw)*f[0];_haP.y+=f[1];}
    else{const y=habCuerdaY(st,K);_haP.set(_haS.x-Math.sin(st.face)*f[2]-Math.cos(st.face)*f[0],y+f[1],_haS.z-Math.cos(st.face)*f[2]+Math.sin(st.face)*f[0]);}
    camera.worldToLocal(_haP);(K.hagV||(K.hagV=new THREE.Vector3())).copy(_haP);
  }
  if(K.hagC>0&&K.hagV){w=suave(K.hagC);_haP.copy(K.hagV);if(Q)K.hagCu=Q;if(K.hagCu===HAG_.tirolesa){_haD.set(0.3,0.8,-0.45);_haN.set(-0.25,0.2,1);}else{_haD.copy(_haP).normalize();_haN.set(-1,0,0.2);}}
  else if(G&&G.v){
    K.hagCu=null;const V=HAG_.vista.filas[G.id],u=Math.min(1,G.t/G.q.dura);if(!V)return;w=suave(Math.min(G.w,G.t/HAG_.vista.entra));const e=c=>_aireEn(V,u,c);
    _haP.set(e(1),e(2),e(3));_haD.set(e(4),e(5),e(6));_haN.set(e(7),e(8),e(9));const suelta=G.q.trae&&u>G.q.hasta;pose=suelta?"abierta":G.q.mano;
    habTrae(B,!!G.q.trae&&!suelta&&!G.fuera&&w>0.2,K.voc);habPinta(G,B,u,dt);habUntada(B,!!G.q.unta&&w>0.3);
  }else{habUntada(B,false);B.hagFi=undefined;K.hagCu=null;return;}
  {const a=K.hagVa||(K.hagVa=new THREE.Vector3()),b=K.hagVb||(K.hagVb=new THREE.Vector3());_haZ.set(_haP.x+0.15,_haP.y+0.2,_haP.z+0.45);b.lerp(_haZ,1-Math.exp(-16*dt));a.lerp(b,1-Math.exp(-12*dt));}
  const p=AGARRE.FP.pecho,L=11*V,I=B.armL;_haP.x-=p[0];_haP.y-=p[1];_haP.z-=p[2];
  _haD.normalize();_gesOrto(_haN,_haD);_gesMano(_haQ,_haD,_haN,true);_haW.copy(B.agI).applyQuaternion(_haQ).multiplyScalar(-1).add(_haP);
  // el hombro no se ve: el brazo entra por abajo a la izquierda, casi estirado
  _haY.set(0,1,0).applyQuaternion(_haQ);_haZ.set(...AGARRE.FP.dL).normalize();_haY.lerp(_haZ,HAG_.vista.sigue).normalize();if(K.hagCu)_haY.set(...K.hagCu.entra).normalize(); // al cable, por el lado: si no, se veía dónde termina la manga
  _haS.copy(_haW).addScaledVector(_haY,1.93*L);
  // del arma al gesto se mezcla la mano (lugar y giro) y el brazo la sigue: mezclando cada articulación por su lado, la muñeca daba un salto de 40 cm en un cuadro
  if(w<1){const q=_haA.copy(I.sh.quaternion).multiply(I.el.quaternion);_haX.set(0,-L,0).applyQuaternion(I.sh.quaternion).add(I.sh.position).add(_haZ.set(0,-L,0).applyQuaternion(q));_haW.lerp(_haX,1-w);_haQ.slerp(q.multiply(I.wr.quaternion),1-w);}
  const S=I.sh.position.lerp(_haS,w);_aq.gr=1.6;const r=_brazoIK(null,S,_haW,_haQ,AGARRE.POLO.fpL,B.hagFi);B.hagFi=r[0];_brazoPone(I,Math.min(1,w*4));
  if(B.mano){B.mano.L.w*=1-w;MANOS.pide(B,-1,pose==="cerrado"?HAG_.cerrado:pose,w);}
  if(st.tiZ>0)habPolea(B,w>0.3,st,dt);
}
