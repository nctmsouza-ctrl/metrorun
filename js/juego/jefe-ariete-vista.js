/* Metrorunners · js/juego/jefe-ariete-vista.js — el Ariete en pantalla: cuerpo, poses de cada ataque, tanques que se rompen, nube de gas, sonido, caída
   y el modo de prueba (?jefe=ariete). Las reglas están en jefe-ariete.js; aquí solo se dibuja lo que dice e.ari (acción, tiempo, fase y tanques).
   El cuerpo es un personaje más (crearCuerpo) con el traje "ariete" de tools/blender/jefes/ariete.py, agrandado.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ARI_CLAVE="ingeniero@ariete",ARI_CAIDOS=[];
const arieteTrae=()=>trajeCarga("ingeniero","ariete").then(arieteTanques).catch(()=>{}); // se pide antes de que llegue, para que entre entero
// los dos tanques de la espalda pasan a tener hueso propio: así se sueltan al romperse
function arieteTanques(){
  const g=TRAJE.piezas[ARI_CLAVE],u=g.userData;if(u.conTanques)return;u.conTanques=true;
  const P=g.attributes.position.array,R=_trajePartes(g),C=new Map();
  for(const i of new Set(g.index.array)){const k=R(i);let c=C.get(k);if(!c)C.set(k,c={v:[],lo:[9,9,9],hi:[-9,-9,-9]});c.v.push(i);for(let a=0;a<3;a++){const x=P[i*3+a];if(x<c.lo[a])c.lo[a]=x;if(x>c.hi[a])c.hi[a]=x;}}
  const I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,tot=W instanceof Uint8Array?255:W instanceof Uint16Array?65535:1;
  for(const [n,x] of [["tqL",-0.13],["tqR",0.13]]){
    const h=u.huesos.length;u.huesos.push(n);u.extras.cuelgan.push({p:"chest",h:[n],x:[[x,1.12,0.36],[x,0.9,0.36]],r:0.1,a:0.9,g:0,t:1,f:null,c:0,v:0});u.nTanque=u.nTanque||{};let q=0;
    for(const c of C.values())if(c.lo[0]>x-0.125&&c.hi[0]<x+0.125&&c.lo[1]>0.82&&c.hi[1]<1.46&&c.lo[2]>0.2)for(const i of c.v){q++;for(let k=0;k<4;k++){I[i*4+k]=k?0:h;W[i*4+k]=k?0:tot;}}
    u.nTanque[n]=q;
  }
}
function arieteViste(zm){
  const K=zm.K=crearCuerpo("ingeniero");K.player.visible=false;zm.g.add(K.player);scene.add(zm.g);
  Object.assign(zm,{pose:{},paso:0,pie:0,humo:0,tqv:[1,1],nube:null,cae:false});
  arieteTrae().then(()=>{
    if(!trajeListo("ingeniero","ariete"))return; // sin el archivo, pelea invisible no: queda el ingeniero gigante
    _trajeViste(K,"ariete");K.gunM.visible=false;if(K.espalda)K.espalda.g.visible=false;
    const G={};for(const c of K.cuelga.L)c.q.h.forEach((h,i)=>G[h]=c.G[i]);zm.G=G;
  }).finally(()=>{K.gunM.visible=false;K.player.visible=true;});
}

/* ---- sonido ---- */
function arieteOye(k,x,z,vol=1){const v=vol*clamp(1.2-Math.hypot(st.x-x,st.z-z)/90,0,1);if(v>0.03)sfx(k,{v});}
function ariRetumba(e,k,alc){const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<alc)st.shake=Math.max(st.shake||0,k*(1-d/alc));}
// empezó otra acción: lo que se oye y el polvo (lo mismo solo y en red)
function arieteSuena(e){
  const a=e.ari,x=e.x,z=e.z,oye=(k,v)=>arieteOye(k,x,z,v),c=-Math.sin(e.g.rotation.y),s=-Math.cos(e.g.rotation.y);
  if(a.acc==="entra"){oye("martillazo");oye("ruge");ariRetumba(e,0.8,80);puff(x,1.5,z,60,0x8d867a,9,5);const q=AVZ_.torre.accesos[0];puff(q.x,1.6,q.z+2,50,0x8d867a,8,4);if(AVZ.luz>=0)AVZ.luz=0;} // revienta el acceso sur y las luces de la Torre pestañean
  else if(a.acc==="apunta")oye("silbato");
  else if(a.acc==="carga"){oye("pisada",1.4);oye("pistonazo",0.7);puff(x,0.4,z,18,0x8d867a,4,2);}
  else if(a.acc==="martinete")oye("silbato",0.6);
  else if(a.acc==="piston")oye("silbato",0.8);
  else if(a.acc==="arranca"){oye("escombro");puff(x+c*2,0.4,z+s*2,16,0x8d867a,3,3);}
  else if(a.acc==="muro"){oye("clang",1.3);oye("pisada");}
  else if(a.acc==="aturdido"){oye("clang",1.6);oye("martillazo");ariRetumba(e,0.7,40);}
  else if(a.acc==="tambalea"){oye("boom");oye("gas",1.4);ariRetumba(e,0.4,40);}
  else if(a.acc==="furia"){oye("ruge",1.2);ariRetumba(e,0.5,60);}
  else if(a.acc==="recupera"){
    if(a.antes==="martinete"){oye("martillazo",1.2);ariRetumba(e,0.7,45);}
    else if(a.antes==="piston"){oye("pistonazo",1.2);ariRetumba(e,0.35,25);}
    else if(a.antes==="arranca")oye("pistonazo",0.6);
  }
}

/* ---- poses ---- giros (radianes) que se buscan: co columna y pe pecho [x,y,z] · cu cuello · brazos h hombro [x,y,z] y c codo · piernas m muslo y r rodilla
   miembro hacia adelante = x positivo; tronco hacia adelante = x negativo; el lado I es -x ---- */
const ARI_POSE={
  base:{co:[-0.12,0,0],pe:[-0.1,0,0],cu:0.15,hI:[0.35,0,-0.3],cI:0.8,hD:[0.15,0,0.34],cD:0.55,mI:0.16,rI:-0.3,mD:0.16,rD:-0.3},
  ruge:{co:[0.12,0,0],pe:[0.26,0,0],cu:0.35,hI:[0.2,0,-1.15],cI:0.7,hD:[0.2,0,1.15],cD:0.7,mI:0.32,rI:-0.5,mD:-0.12,rD:-0.2},
  apunta:{co:[-0.42,0,0],pe:[-0.3,-0.25,0],cu:0.6,hI:[1.1,0,-0.1],cI:1.3,hD:[-0.85,0,0.35],cD:1.1,mI:0.85,rI:-1.1,mD:-0.25,rD:-0.75},
  carga:{co:[-0.5,0,0],pe:[-0.25,0.2,0],cu:0.62,hI:[1.25,0,0.1],cI:1.45,hD:[-0.4,0,0.4],cD:1.2},
  alza:{co:[0.14,0,0],pe:[0.28,-0.12,0],cu:0.05,hI:[0.9,0,-0.5],cI:0.8,hD:[2.95,0,0.1],cD:0.35,mI:0.4,rI:-0.55,mD:-0.15,rD:-0.25},
  clava:{co:[-0.62,0,0],pe:[-0.5,0.1,0],cu:0.45,hI:[0.2,0,-0.7],cI:0.5,hD:[1.35,0,-0.05],cD:0.08,mI:0.95,rI:-1.3,mD:-0.2,rD:-0.95},
  arma:{co:[-0.14,-0.35,0],pe:[-0.08,-0.5,0],cu:0.15,hI:[1,0,-0.2],cI:0.7,hD:[-0.75,0,0.25],cD:1.75,mI:0.55,rI:-0.7,mD:-0.3,rD:-0.4},
  golpe:{co:[-0.28,0.35,0],pe:[-0.2,0.55,0],cu:0.25,hI:[-0.5,0,-0.4],cI:0.9,hD:[1.62,0,-0.1],cD:0.02,mI:0.8,rI:-0.9,mD:-0.45,rD:-0.25},
  agacha:{co:[-0.75,0,0],pe:[-0.6,0,0],cu:0.3,hI:[1.15,0,-0.15],cI:0.3,hD:[1.15,0,0.15],cD:0.3,mI:1.15,rI:-1.65,mD:0.75,rD:-1.5},
  alto:{co:[0.12,0,0],pe:[0.22,0,0],cu:-0.1,hI:[2.75,0,-0.15],cI:0.45,hD:[2.75,0,0.15],cD:0.45,mI:0.45,rI:-0.6,mD:-0.2,rD:-0.3},
  lanza:{co:[-0.4,0,0],pe:[-0.35,0,0],cu:0.4,hI:[1.1,0,-0.1],cI:0.1,hD:[1.1,0,0.1],cD:0.1,mI:0.7,rI:-0.8,mD:-0.35,rD:-0.35},
  muro:{co:[-0.3,0,0],pe:[-0.12,0,0],cu:0.3,hI:[1.25,0,0.35],cI:1.35,hD:[1.15,0,-0.3],cD:1.5,mI:0.5,rI:-0.85,mD:0.2,rD:-0.75},
  mareo:{co:[-0.4,0,0],pe:[-0.42,0,0],cu:-0.35,hI:[0.5,0,-0.12],cI:0.15,hD:[0.55,0,0.12],cD:0.1,mI:1.05,rI:-1.75,mD:0.35,rD:-1.7},
  dolor:{co:[0.2,0.3,0.12],pe:[0.3,0.35,0.1],cu:0.4,hI:[-0.4,0,-0.9],cI:1.2,hD:[-0.3,0,0.95],cD:1.1,mI:0.7,rI:-0.9,mD:-0.1,rD:-0.6}
};
function ariPose(a){ // [pose, rapidez con que llega]
  const k=a.t*(a.fase>2?ARI.furia:1);
  switch(a.acc){
    case"entra":return a.t<0.7?["agacha",20]:["ruge",6];
    case"furia":return["ruge",9];
    case"apunta":case"planta":return["apunta",8];
    case"carga":return["carga",14];
    case"martinete":return k<ARI.martinete.aviso-0.14?["alza",7]:["clava",26];
    case"piston":return k<ARI.piston.aviso-0.07?["arma",8]:["golpe",30];
    case"arranca":return k<ARI.escombro.aviso*0.5?["agacha",11]:k<ARI.escombro.aviso-0.08?["alto",12]:["lanza",24];
    case"muro":return["muro",12];
    case"aturdido":return["mareo",a.t<0.2?16:7];
    case"tambalea":return["dolor",14];
    case"recupera":if(a.t<0.5)return{martinete:["clava",22],piston:["golpe",22],arranca:["lanza",14]}[a.antes]||["base",5];
  }
  return["base",6];
}
const ARI_J=["hD","hI","co","pe"],ARI_U=["cu","cI","cD","mI","rI","mD","rD"];
function ariPosar(K,q){
  K.spine.rotation.set(...q.co);K.chest.rotation.set(...q.pe);K.neck.rotation.x=q.cu;
  for(const [A,L,h,c,m,r] of [[K.armL,K.legL,"hI","cI","mI","rI"],[K.armR,K.legR,"hD","cD","mD","rD"]]){
    A.sh.rotation.set(...q[h]);A.el.rotation.x=q[c];
    L.th.rotation.x=q[m];L.kn.rotation.x=q[r];L.an.rotation.x=-(q[m]+q[r])*0.9;
  }
  const largo=(m,r)=>16*V*Math.cos(m)+15*V*Math.cos(m+r); // la cadera baja hasta que el pie más estirado toque el suelo
  K.hips.position.y=H0-31*V+Math.max(largo(q.mI,q.rI),largo(q.mD,q.rD));
}
// cada cuadro (la llama zAnimate). mv: m/s a los que se mueve
function arieteAnima(e,dt,mv){
  const a=e.ari,m=e.zm,K=m.K,q=m.pose;if(!K)return;
  if(enRed)a.t+=dt;
  const [n,v]=ariPose(a),T=ARI_POSE[n],k=1-Math.exp(-v*dt),t=performance.now()/1000,anda=Math.min(1,mv/2.5),corre=a.acc==="carga";
  // paso: un ciclo cada 5 m andando y cada 7,5 m en la carga
  const ant=m.paso;m.paso+=mv*dt/(corre?7.5:5)*Math.PI*2;
  const s=Math.sin(m.paso),c=Math.cos(m.paso),am=(corre?0.95:0.5)*anda;
  for(const j of ARI_J){const o=q[j]||(q[j]=ARI_POSE.base[j].slice());for(let i=0;i<3;i++)o[i]+=(T[j][i]-o[i])*k;}
  for(const j of ARI_U)q[j]=(q[j]??ARI_POSE.base[j])+((T[j]??ARI_POSE.base[j])-(q[j]??ARI_POSE.base[j]))*k;
  const P={...q,co:q.co.slice(),pe:q.pe.slice(),hI:q.hI.slice(),hD:q.hD.slice()};
  P.mI=lerp(q.mI,0.12+s*am,anda);P.mD=lerp(q.mD,0.12-s*am,anda);
  P.rI=lerp(q.rI,-0.2-Math.max(0,c)*am*1.5,anda);P.rD=lerp(q.rD,-0.2-Math.max(0,-c)*am*1.5,anda);
  P.co[1]+=s*0.1*anda;P.pe[2]+=s*0.05*anda;P.pe[0]+=Math.sin(t*1.7)*0.02; // respira
  if(a.acc!=="muro"){P.hI[0]-=s*0.3*anda;P.hD[0]+=s*0.22*anda;}
  if(a.acc==="aturdido"){P.co[2]+=Math.sin(t*3.1)*0.12;P.cu+=Math.sin(t*2.3)*0.15;}
  if(a.acc==="furia"||a.acc==="entra"&&a.t>0.7||a.acc==="tambalea")P.pe[1]+=Math.sin(t*38)*0.035;
  if(a.acc==="planta"||a.acc==="apunta")P.mD+=Math.max(0,Math.sin(a.t*11))*0.25; // escarba con el pie
  ariPosar(K,P);
  const G=m.G;
  if(G)for(const l of ["L","R"])for(let i=0;i<3;i++)G["lona"+l+i]?.rotation.set(Math.sin(t*2.1+i*0.8+(l==="L"?1:0))*0.07-Math.min(0.35,mv*0.02),0,0); // faldón: al ser 3,7 veces más grande, el péndulo de los trajes no sirve
  // pisadas
  if(mv>0.4&&Math.sign(s)!==Math.sign(Math.sin(ant))){arieteOye("pisada",e.x,e.z,corre?1.2:0.8);ariRetumba(e,corre?0.4:0.22,corre?34:20);puff(e.x,0.15,e.z,corre?7:3,0x8d867a,2.5,1.2);}
  if(a.acc==="muro"&&Math.random()<dt*14)puff(e.x-Math.sin(e.g.rotation.y)*2.2,0.2,e.z-Math.cos(e.g.rotation.y)*2.2,2,0xffb45a,2.5,1.5);
  // tanques: al romperse desaparecen con una nube; el que falta sigue soplando un rato
  const cr=Math.cos(e.g.rotation.y),sr=Math.sin(e.g.rotation.y);
  for(const i of [0,1]){
    const vive=a.tq[i]>0?1:0,lx=(i?0.13:-0.13)*e.sc,lz=0.4*e.sc,x=e.x+lx*cr+lz*sr,z=e.z+lz*cr-lx*sr,y=1.15*e.sc;
    if(!vive&&m.tqv[i]){puff(x,y,z,45,0x9ab83a,7,4,2,0.9);m.sopla=2.5;}
    m.tqv[i]=vive;const h=G&&G[i?"tqR":"tqL"];if(h)h.scale.setScalar(vive?1:0.001);
    if(!vive&&m.sopla>0&&Math.random()<dt*40)puff(x,y,z,2,0xb9c98a,3,5,-2,0.6);
  }
  m.sopla=(m.sopla||0)-dt;
  // qué tan mal está se ve en el cuerpo: vapor y chispas, más con menos vida
  const mal=1-e.hp/e.max;
  if(mal>0.35&&Math.random()<dt*mal*9)puff(e.x+sr*0.7,4.4,e.z+cr*0.7,1,mal>0.75?0x3a3632:0xb8b4ac,0.6,2.2,-2,0.9);
  if(mal>0.7&&Math.random()<dt*5)puff(e.x+cr*0.9,3.6,e.z-sr*0.9,3,0xffc46a,2.5,1.5);
  ariNube(e,dt,t);
}
// nube de gas de la fase 2: bocanadas que giran alrededor, hasta donde de verdad daña
function ariNube(e,dt,t){
  const m=e.zm,R=e.hp>0?arieteNube(e):0;m.rn=(m.rn||0)+(R-(m.rn||0))*Math.min(1,dt*1.2);
  if(m.rn<0.3){if(m.nube)m.nube.visible=false;return;}
  if(!m.nube){m.nube=new THREE.Group();m.gasM=new THREE.SpriteMaterial({map:glowTex,color:0x7d9a2e,transparent:true,opacity:0.2,depthWrite:false,fog:true});
    for(let i=0;i<16;i++)m.nube.add(new THREE.Sprite(m.gasM));scene.add(m.nube);}
  m.nube.visible=true;m.nube.position.set(e.x,0,e.z);
  m.nube.children.forEach((s,i)=>{const b=i*2.4+t*(i%2?0.35:-0.28),r=m.rn*(i%4===0?0.35:0.82);s.position.set(Math.cos(b)*r,0.9+(i%3)*0.75+Math.sin(t+i)*0.25,Math.sin(b)*r);s.scale.setScalar(m.rn*(0.62+0.12*Math.sin(t*0.8+i)));});
}
function arieteBorra(e){const m=e.zm;scene.remove(e.g);if(m.nube){scene.remove(m.nube);m.gasM.dispose();m.nube=null;}} // se fue o se hundió

/* ---- caer ---- cede de rodillas, se va de bruces y al rato se hunde ---- */
function arieteCae(e){
  if(e.zm.cae)return;e.zm.cae=true;e.g.visible=true;if(e.zm.nube)arieteBorra(e);scene.add(e.g);
  arieteOye("ruge",e.x,e.z,1.2);arieteOye("gas",e.x,e.z,1.2);ARI_CAIDOS.push({e,t:0,toco:false});
}
function arieteCaidos(dt){
  for(const c of ARI_CAIDOS.slice()){
    const e=c.e,m=e.zm,q=m.pose,T=ARI_POSE[c.t<1.5?"mareo":"agacha"],f=clamp((c.t-1.3)/0.75,0,1),y=f*f;c.t+=dt;
    for(const j of ARI_J)if(q[j])for(let i=0;i<3;i++)q[j][i]+=((f>0.5?0:T[j][i])-q[j][i])*Math.min(1,dt*6);
    for(const j of ARI_U)if(q[j]!==undefined)q[j]+=((f>0.5?0:T[j]??0)-q[j])*Math.min(1,dt*6);
    if(q.co)ariPosar(m.K,q);
    e.g.rotation.x=-1.5*y;e.g.position.y=0.5*y-(c.t>11?(c.t-11)*0.5:0);
    if(f>=1&&!c.toco){c.toco=true;arieteOye("martillazo",e.x,e.z,1.5);ariRetumba(e,0.9,70);puff(e.x-Math.sin(e.g.rotation.y)*3,0.4,e.z-Math.cos(e.g.rotation.y)*3,70,0x8d867a,8,3);}
    if(c.t>15){ARI_CAIDOS.splice(ARI_CAIDOS.indexOf(c),1);arieteBorra(e);}
  }
}

/* ---- probarlo sin hacer la misión: ?jefe=ariete (o el botón de ?pruebas). Aparece frente a la Torre; lo que pase ahí no se guarda ---- */
const ariPide=()=>new URLSearchParams(location.search).get("jefe")==="ariete";
function arieteProbar(){
  if(enRed||!started)return;
  const a=AVZ.a;avanzadaCalmar(a);Object.assign(a,{fase:2,vencido:false,premio:false});avanzadaSegura(a);AVZ.prueba=true;
  for(const e of enemies.slice())if(e.ari)removeEnemy(e);
  st.hp=hpMax();st.en=enMax();st.invuln=2;
  const p=ARI.aparece,{x,y,z}=ARI.pruebaEn,b=enMano();respawnAt(x,y,z,Math.atan2(-(p.x-x),-(p.z-z)));
  if(b){darBotin(b,ARI.prueba);for(const id in CONFIG.municion)if(Object.values(ARMAS).some(w=>w.mun===id&&b.quantity(Object.keys(ARMAS).find(k=>ARMAS[k]===w))>0))darBotin(b,{[id]:CONFIG.municion[id].limite});}
  const L=[];avzLlama(a,L);avzContar(L);
}
