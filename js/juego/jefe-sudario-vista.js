/* Metrorunners · js/juego/jefe-sudario-vista.js — el Sudario en pantalla: cuerpo, fauces y máscaras, niebla, sonido, caída y el modo de prueba (?jefe=sudario).
   Las reglas están en jefe-sudario.js; aquí solo se dibuja lo que dice e.sud (acción, tiempo, máscaras y a quién tiene). Las poses: jefe-sudario-anim.js.
   Son dos mallas con un mismo esqueleto, 5 veces más grande: la carne con el plástico (t_sudario_carne: tools/blender/jefes/sudario-carne) y las máscaras con sus mangueras (t_sudario: tools/blender/jefes/sudario.py). Debajo de cada máscara hay una cara dormida: aparece cuando se la rompen. Las telas usan la física de los trajes.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
Object.assign(CONFIG.trajes.telas,{ // sus telas (los demás trajes, en config.js)
  sudario:{aire:0.8,roce:0.05,forma:0.007,tope:0.95,onda:0.008,suelta:true}, // el plástico de afuera
  lonai:{aire:0.6,roce:0.06,forma:0.006,tope:1,onda:0.005,suelta:true} // el mandil
});
// acabado (jefes-piel.js): el plástico deja pasar la luz de atrás y el pecho se hincha al inhalar
const SUD_PIEL={rubor:"0.03,-0.07,-0.02",grano:4.2,hondo:0.0028,mojado:0.3,luz:0.55,herida:0.45,sangre:0x1c0a0a,pecho:[0,1.45,-0.02,0.26,0.02]};
const SUD_MALLAS=["t_sudario_carne","t_sudario"],SUDV={k:0,geo:null,pide:null,caidos:[]}; // k: cuánto de su niebla tiene encima el jugador de este PC (0 a 1)
// huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Las telas y mangueras vienen en el modelo (extras.cuelgan)
const SUD_HUESOS={hips:[null,0,0.98,0.02],spine:["hips",0,1.18,0],chest:["spine",0,1.46,-0.07],neck:["chest",0,1.7,-0.2],head:["neck",0,1.8,-0.3]},SUD_ORI={},SUD_MANO=0.52; // de la muñeca a la punta de los dedos
for(const [l,s] of [["L",-1],["R",1]])for(const [h,p,x,y,z] of [["th","hips",0.13,0.95,0.02],["kn","th",0.17,0.52,-0.14],["an","kn",0.16,0.12,0.06],["to","an",0.16,0.03,-0.06],
  ["sh","chest",0.25,1.6,-0.06],["el","sh",0.43,1.14,-0.12],["wr","el",0.5,0.62,-0.22],["bs","chest",0.11,1.4,-0.17],["be","bs",0.2,1.24,-0.25],["bw","be",0.24,1.1,-0.2]])SUD_HUESOS[h+l]=[p==="hips"||p==="chest"?p:p+l,s*x,y,z];
SUD_CARA.forEach((p,i)=>{SUD_HUESOS["m"+i]=["head",...p];});
for(const [l,s] of [["L",-1],["R",1]])SUD_HUESOS["f"+l]=["chest",s*0.11,1.37,-0.16]; // las dos filas de dientes del pecho
for(const h in SUD_HUESOS)SUD_ORI[h]=SUD_HUESOS[h].slice(1);

// se pide al caer la tarde, para que aparezca entero y sin pegar el juego
function sudarioTrae(){
  return SUDV.pide||(SUDV.pide=Promise.all(SUD_MALLAS.map(_trajeArchivo)).then(()=>{
    const L=SUD_MALLAS.map(n=>trajeOnda(glbGeometry(n)));sudReparte(L[1]);const M=L.map(g=>{const mt=matPiel(g,undefined,undefined,undefined,true);jefePiel(mt,SUD_PIEL);duermeCuida(g,"sudario");return mt;});
    return Promise.all(L.map(g=>g.userData.lista)).then(()=>{
      SUDV.geo=L;const q=new THREE.Group();q.visible=false; // escondido en la escena: deja compilado el material y Three no lo bota
      L.forEach((g,i)=>{const m=new THREE.SkinnedMesh(g,M[i]);m.bind(new THREE.Skeleton(g.userData.huesos.map(()=>new THREE.Bone())),new THREE.Matrix4());q.add(m);});q.add(new THREE.Sprite(sudNieblaMat()));scene.add(q);
      ariCalienta();return prepara(q);});
  }).catch(e=>{SUDV.pide=null;console.warn("sudario: "+e.message);throw e;}));
}
const sudNieblaMat=()=>new THREE.SpriteMaterial({map:TX_HUMO,color:0x8f9a90,transparent:true,opacity:0.13,depthWrite:false,fog:false});
// cada máscara pasa a tener hueso propio. Son piezas sueltas del modelo: se reconocen por tamaño, hueso y lugar
function sudReparte(g){
  const u=g.userData,P=g.attributes.position.array,R=_trajePartes(g),I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,tot=W instanceof Uint8Array?255:W instanceof Uint16Array?65535:1,C=new Map(),n={};
  const manda=i=>{let d=0;for(let a=1;a<4;a++)if(W[i*4+a]>W[i*4+d])d=a;return u.huesos[I[i*4+d]];};
  for(const i of new Set(g.index.array)){const k=R(i);let c=C.get(k);if(!c)C.set(k,c={v:[],lo:[9,9,9],hi:[-9,-9,-9]});c.v.push(i);for(let a=0;a<3;a++){const x=P[i*3+a];if(x<c.lo[a])c.lo[a]=x;if(x>c.hi[a])c.hi[a]=x;}}
  const pesa=(c,h)=>{let k=u.huesos.indexOf(h);if(k<0){k=u.huesos.length;u.huesos.push(h);}n[h]=(n[h]||0)+c.v.length;for(const i of c.v)for(let a=0;a<4;a++){I[i*4+a]=a?0:k;W[i*4+a]=a?0:tot;}};
  for(const c of C.values()){
    const h=manda(c.v[0]),m=c.lo.map((v,a)=>(v+c.hi[a])/2),t=Math.max(...c.lo.map((v,a)=>c.hi[a]-v));
    if(h==="head"&&t<0.2){let b=0,bd=9;SUD_CARA.forEach((p,k)=>{const q=Math.hypot(m[0]-p[0],m[1]-p[1],m[2]-p[2]);if(q<bd){bd=q;b=k;}});if(bd<0.12)pesa(c,"m"+b);}
  }
  u.nHueso=n;
}
function sudarioViste(zm){
  scene.add(zm.g);zm.res={};for(const k of ["cab","lad","pec","peso","gir"])zm.res[k]={x:0,v:0};
  sudarioTrae().then(()=>{
    const raiz=new THREE.Group(),h={},o={},cad=[];
    const pone=(n,pa,x)=>{const b=h[n]=new THREE.Group(),a=pa?o[pa]:[0,0,0];o[n]=x;b.position.set(x[0]-a[0],x[1]-a[1],x[2]-a[2]);(pa?h[pa]:raiz).add(b);b.userData.p=b.position.clone();return b;};
    for(const n in SUD_HUESOS)pone(n,SUD_HUESOS[n][0],SUD_ORI[n]);
    for(const g of SUDV.geo)for(const q of g.userData.extras.cuelgan){let pa=q.p;const G=q.h.map((n,i)=>{const b=pone(n,pa,q.x[i]);pa=n;return b;});cad.push({q,G,p:h[q.p],po:o[q.p],f:q.f?h[q.f]:null,fo:q.f?o[q.f]:null});}
    const P=SUDV.geo.map(g=>{const u=g.userData,m=new THREE.SkinnedMesh(g,matPiel(g));
      m.bind(new THREE.Skeleton(u.huesos.map(n=>h[n]),u.huesos.map(n=>new THREE.Matrix4().makeTranslation(-o[n][0],-o[n][1],-o[n][2]))),new THREE.Matrix4());
      m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(conLOD(m));return jefePiel(m.material);});
    raiz.rotation.order="YXZ";
    const K={player:raiz,h,cuelga:trajeCadenas(cad,n=>o[n]),mano:SUD_MANO};K.cuelga.gr=h;
    const B=K.boca=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xc8ff7a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));B.position.set(0,-0.08,-0.14);B.scale.set(0.34,0.6,1);h.chest.add(B);
    zm.g.add(raiz);zm.K=K;MANOJ.viste(zm,"sudario");zm.piel={...P[0],mueve:(...q)=>P.forEach(p=>p.mueve(...q))};
  }).catch(()=>{}); // sin el archivo quedan la niebla, las marcas y el sonido
}

/* ---- sonido ---- */
function sudarioSuena(e){
  const a=e.sud,oye=(k,v=1,o)=>{const q=v*clamp(1.2-Math.hypot(st.x-e.x,st.z-e.z)/90,0,1);if(q>0.03)sfx(k,{v:q,en:e,...o});};
  switch(a.acc){
    case"nace":oye("mascaras",2.4);oye("plastico",1.5);ariRetumba(e,0.4,60);break;
    case"disuelve":oye("mascaras",1.6,{sale:1});oye("plastico",1.2);break;
    case"oculto":oye("mascaras",1.8);break; // se oye venir desde donde va a salir
    case"surge":oye("plastico",1.6);oye("escombro",0.7);ariRetumba(e,0.45,35);break;
    case"recoge":oye("plastico",1.4);oye("mascaras",1.2);break;
    case"arrastra":oye("plastico",1.6);oye("clang",0.4);ariRetumba(e,0.3,25);break;
    case"traga":oye("mascaras",2);break;
    case"inhala":oye("inhalan",1.3);break;
    case"grita":oye("coro",1.6);ariRetumba(e,0.6,60);break;
    case"barre":oye("plastico",1.6);break;
    case"gira":oye("pistonazo",0.5);oye("plastico",1.8);ariRetumba(e,0.35,28);break;
    case"duele":oye("coro",0.7);oye("plastico",1.3);break;
    case"seva":oye("mascaras",2,{sale:1});break;
  }
}
// tiro que le llega: de qué está hecho lo que recibió. Devuelve qué suena
const _siD=new THREE.Vector3();
function sudarioImpacto(e,parte,zona){
  const m=e.zm,dx=st.x-e.x,dz=st.z-e.z,d=Math.hypot(dx,dz)||1;camera.getWorldDirection(_siD);
  const h=Math.hypot(_siD.x,_siD.z)||1,y=clamp(camera.position.y+_siD.y/h*(Math.hypot(camera.position.x-e.x,camera.position.z-e.z)-1.3),0.6,9.6),x=e.x+dx/d*1.5,z=e.z+dz/d*1.5;
  if(parte==="fauces"){puff(x,y,z,12,0xb8e060,5,3,10,0.4);ariEmpuje(m,"pec",1.4);}
  else if(parte==="mascara"){puff(x,y,z,6,0xd6dccb,4,2.5,12,0.3);ariEmpuje(m,"cab",2.2);return"clang";}
  else if(parte==="plastico"){puff(x,y,z,3,0xaab2a8,2,1,4,0.3);return"plastico";}
  else if(parte!=="fuego")ariEmpuje(m,"pec",0.5); // en la carne va solo la sangre (efectos-sangre.js): la nube gris que salía acá la tapaba
  return"hit";
}
// se quedó sin esa máscara: salta, se va su manguera y la niebla se achica (sudRadio)
function sudarioPierde(e,i){
  const p=SUD_CARA[i],c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),q=e.sc,x=e.x+(p[0]*c+p[2]*s)*q,z=e.z+(p[2]*c-p[0]*s)*q;
  puff(x,p[1]*q,z,26,0x9aa694,6,5,14,0.7);puff(x,p[1]*q,z,12,0xe8ffd0,8,4,14,0.25);ariEmpuje(e.zm,"cab",(p[0]>=0?1:-1)*7);ariEmpuje(e.zm,"pec",1.6);
  arieteOye("clang",e.x,e.z,1);arieteOye("plastico",e.x,e.z,1.6);arieteOye("gas",e.x,e.z,1);
}

/* ---- cada cuadro (la llama zAnimate) ---- */
const _svP=new THREE.Vector3();
function sudarioAnima(e,dt){
  const a=e.sud,m=e.zm,K=m.K;if(enRed)a.t+=dt;
  m.soplo=(m.soplo??1)-dt;if(m.soplo<0&&e.hp>0&&a.acc!=="inhala"&&a.acc!=="grita"){m.sale=!m.sale;m.soplo=1.7+Math.random()*0.5;const v=clamp(1.1-Math.hypot(st.x-e.x,st.z-e.z)/45,0,1);if(v>0.05)sfx("mascaras",{v:v*(a.acc==="traga"?2:1),sale:m.sale,en:e});}
  sudNube(e,dt);
  if(!K)return;
  sudMueve(e,dt);MANOJ.mueve(e,dt);m.aire=(m.aire||0)+((a.acc==="muere"?-1:a.acc==="inhala"?1.8:a.acc==="grita"?-1:m.sale?-1:1)-(m.aire||0))*(1-Math.exp(-2.2*dt));if(m.piel)m.piel.mueve(e,m.aire,a.acc==="muere"?Math.max(0,1-a.t/1.5):0.75+0.45*m.aire);
  const h=K.h;for(let i=0;i<SUD_MASC;i++){const v=a.masc&1<<i?1:0.001;h["m"+i].scale.setScalar(v);h["pelo"+i+"0"]?.scale.setScalar(v);}
  // telas: la física de los trajes está hecha para un cuerpo de 2 m; se calcula en chico y más lenta, que es como se mueve algo grande
  const g=e.g,q=g.scale.x;_svP.copy(g.position);g.scale.setScalar(1);g.position.divideScalar(q);K.piso=m.cae?(m.piso||0)/q:g.position.y;
  const cy=m.vo&&m.vo.on&&m.yt!==undefined?(g.position.y-m.yt)*(g.position.y<m.yt?0.9:0.45):0;m.yt=g.position.y;if(cy&&Math.abs(cy)<1)for(const c of K.cuelga.L)for(let i=1;i<c.P.length;i+=3){c.P[i]+=cy;c.A[i]+=cy;} // al caer de un salto el manto baja con el cuerpo: flamea hacia atrás, no queda parado como columna
  trajeFisica(K,dt*0.5);g.position.copy(_svP);g.scale.setScalar(q);
}
// su niebla: bocanadas bajas que giran, hasta donde de verdad gasta el filtro. Donde va a salir se espesa antes
function sudNube(e,dt){
  const a=e.sud,m=e.zm,t=performance.now()/1000,R=m.cae?0:a.acc==="seva"?sudRadio(a)*(1-a.t/SUD.seva):a.acc==="nace"?sudRadio(a)*Math.min(1,a.t/1.2):sudRadio(a);
  if(a.acc==="oculto"&&m.antesN!=="oculto")m.rn=0.5;m.antesN=a.acc;
  m.rn=(m.rn||0)+(R-(m.rn||0))*Math.min(1,dt*1.8);
  if(m.rn<0.3){if(m.nube)m.nube.visible=false;return;}
  if(!m.nube){m.nube=new THREE.Group();m.gasM=sudNieblaMat();for(let i=0;i<24;i++)m.nube.add(new THREE.Sprite(m.gasM));scene.add(m.nube);}
  const denso=["disuelve","oculto","surge","nace","seva"].includes(a.acc)?0.24:0.13;m.gasM.opacity+=(denso-m.gasM.opacity)*Math.min(1,dt*2);
  m.nube.visible=true;m.nube.position.set(e.x,0,e.z);
  m.nube.children.forEach((s,i)=>{const b=i*2.4+t*(i%2?0.16:-0.13),r=m.rn*(i%3===0?0.3:i%3===1?0.62:0.88);s.position.set(Math.cos(b)*r,0.7+(i%4)*0.8+Math.sin(t*0.7+i)*0.3,Math.sin(b)*r);s.scale.setScalar(m.rn*(0.6+0.1*Math.sin(t*0.5+i)));});
}
// lo que esa niebla le hace a la vista del jugador (bucle.js, después del ciclo de día). La linterna la apaga updLinterna con SUDV.k
const SUD_COLOR=new THREE.Color(0x2c332e);
function sudarioNiebla(dt){
  let k=0;for(const e of enemies)if(e.sud&&e.hp>0){const R=e.zm.rn||0;k=Math.max(k,clamp((R+1-Math.hypot(st.x-e.x,st.z-e.z))/3,0,1)*clamp(1.3-st.y/SUD.alto,0,1));}
  SUDV.k+=(k-SUDV.k)*Math.min(1,dt*2.5);if(SUDV.k<0.002)SUDV.k=0;
  if(SUDV.k){scene.fog.density=Math.max(scene.fog.density,lerp(scene.fog.density,SUD.niebla.densidad,SUDV.k));scene.fog.color.lerp(SUD_COLOR,SUDV.k*0.8);scene.background.copy(scene.fog.color);}
  if(started&&!SUDV.pide&&(jefePide()==="sudario"||CICLO.en(CICLO.ahora()).noche>0.3))sudarioTrae().catch(()=>{});
}
function sudarioBorra(e){const m=e.zm;scene.remove(e.g);if(m.nube){scene.remove(m.nube);m.gasM.dispose();m.nube=null;}if(m.K)m.K.boca.material.dispose();}

/* ---- caer ---- se desarma por dentro y el sudario queda vacío en el suelo; al rato se hunde ---- */
function sudarioCae(e){
  const a=e.sud,m=e.zm;if(m.cae)return;m.cae=true;if(m.K)for(const c of m.K.cuelga.L)c.k={...c.k,tope:2.8,forma:0}; // la tela se desploma entera
  e.g.visible=true;scene.add(e.g);m.piso=e.g.position.y;
  a.antes=a.acc;a.acc="muere";a.t=0;a.n=-9;a.preso=null;a.presoId=0;e.hp=0;
  for(const [k,v] of [["muereGigante",1.3],["coro",1],["plastico",2],["gas",1.2]])arieteOye(k,e.x,e.z,v);SUDV.caidos.push({e,t:0});
}
function sudarioCaidos(dt){
  for(const c of SUDV.caidos.slice()){
    const e=c.e,ta=c.t;c.t+=dt;
    if(c.t>16){SUDV.caidos.splice(SUDV.caidos.indexOf(c),1);sudarioBorra(e);continue;}
    if(ta<1.5&&c.t>=1.5){arieteOye("pisada",e.x,e.z,1.6);ariRetumba(e,0.5,45);puff(e.x,0.4,e.z,40,0x8d948a,7,2);}
    if(ta<2.7&&c.t>=2.7){arieteOye("plastico",e.x,e.z,2);arieteOye("mascaras",e.x,e.z,2);ariRetumba(e,0.3,40);puff(e.x,0.5,e.z,60,0x9aa296,9,2,2,1.1);}
    if(c.t>11)e.zm.piso-=dt*0.3;
    e.sud.t=c.t-(enRed?dt:0);GOLPE.repone(e);sudarioAnima(e,dt);GOLPE.empuja(e,dt);
  }
}

/* ---- probarlo sin esperar la noche: ?jefe=sudario. En la Plaza, de noche; lo que pase ahí no se guarda ---- */
function sudarioProbar(){
  if(enRed||!started)return;
  AVZ.prueba="sudario";CICLO.sincroniza(0,1);sudarioTrae().catch(()=>{});
  for(const e of enemies.slice())if(e.sud)removeEnemy(e);SUD_SOLO.ya=false;SUD_SOLO.t=0;
  st.hp=hpMax();st.en=enMax();st.invuln=2;
  const p=SUD.pruebaSale,{x,y,z}=SUD.pruebaEn,b=enMano();respawnAt(x,y,z,Math.atan2(-(p.x-x),-(p.z-z)));
  if(b){darBotin(b,ARI.prueba);for(const id in CONFIG.municion)if(Object.values(ARMAS).some(w=>w.mun===id&&b.quantity(Object.keys(ARMAS).find(k=>ARMAS[k]===w))>0))darBotin(b,{[id]:CONFIG.municion[id].limite});}
}
