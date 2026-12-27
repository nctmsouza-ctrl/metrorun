/* Metrorunners · js/juego/habilidades-cuerpo.js — las habilidades que se ven sobre el cuerpo, en el propio y en el de los compañeros:
     placa       tres planchas de chatarra amarradas al pecho. Cuelgan del hueso del pecho y se curvan según el tronco medido de ese cuerpo (K.torso),
                 así calzan en cualquier traje, de hombre o de mujer. Cada golpe anulado bota una
     camuflaje   la pintura sube desde los pies y tapa ropa, piel y manos. Es el mismo material del cuerpo con una capa encima; al terminar vuelve el original
     arma a punto   chispas de taller donde lleva el arma, mientras dura
     no me botan   le sale vapor del cuerpo, el corazón se oye y la orilla de la pantalla late
     balas de pintura   gotas de pintura donde lleva el arma
     gancho      el cable, del arnés del pecho al punto donde se agarró, con las tres uñas en la punta
     urgencia y marcha   el que corre levanta polvo y deja una estela corta en los talones; la marcha, además, se oye mientras dura
   Las reglas están en habilidades.js (s.plN, s.camT, s.adT, s.maT, s.puT, s.noT, s.baT, s.gaF). Solo en el navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
const HCU={mat:null,geo:new Map(),sueltas:[],
  filas:[0.15,0.03,-0.09],alto:0.112,ancho:0.165,sube:0.55,baja:0.4}; // filas: altura de cada plancha desde el pecho (m) · sube, baja: s en que la pintura cubre y se va

/* ================= Placa ================= */
// textura de fierro oxidado y rayado, con restos de pintura ocre
function placaMat(){
  if(HCU.mat)return HCU.mat;
  const c=mkCanvas(256,96),g=c.getContext("2d"),R=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};
  g.fillStyle="#6f7472";g.fillRect(0,0,256,96);
  for(let i=0;i<26;i++){g.fillStyle=["rgba(122,74,44,.32)","rgba(52,56,56,.35)","rgba(150,156,152,.28)"][i%3];g.beginPath();g.ellipse(R(i,1)*256,R(i,2)*96,8+R(i,3)*34,3+R(i,4)*13,R(i,5)*3,0,6.283);g.fill();}
  g.fillStyle="#b98a2c";for(let i=0;i<15;i++){g.beginPath();g.ellipse(60+R(i,6)*170,24+R(i,9)*34,5+R(i,7)*17,3+R(i,8)*9,R(i,5)-0.5,0,6.283);g.fill();}
  g.strokeStyle="rgba(205,210,205,.55)";for(let i=0;i<30;i++){g.lineWidth=0.5+R(i,10);const x=R(i,11)*256,y=R(i,12)*96,a=R(i,13)*0.9-0.45,l=10+R(i,14)*44;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
  g.strokeStyle="rgba(24,26,25,.8)";g.lineWidth=5;g.strokeRect(1,1,254,94);
  for(const x of [18,238])for(const y of [18,78]){g.fillStyle="#1d201f";g.beginPath();g.arc(x,y,7,0,6.283);g.fill();g.fillStyle="#a4aaa6";g.beginPath();g.arc(x-1,y-1.4,4.6,0,6.283);g.fill();}
  const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;
  return HCU.mat=new THREE.MeshStandardMaterial({map:t,roughness:0.72,metalness:0.35,envMapIntensity:0.7});
}
// una plancha curva a la altura y del pecho: cara de afuera, de adentro y cantos
// T: tronco del cuerpo · X: el de las piezas del traje que van encima, si tiene
function placaGeo(T,X,y,k){
  const en=(T,q)=>T.zf[clamp(Math.floor((q-T.y0)/T.dy),0,T.n-1)],zf=q=>T?Math.min(en(T,q)+0.13,Math.max(en(T,q),X?en(X,q):0)):0.12,n=8,h=HCU.alto/2,e=0.014,P=[],U=[],I=[];
  const zA=Math.max(zf(y+h),zf(y)),zB=Math.max(zf(y-h),zf(y)),W=HCU.ancho-(k?0:0.02);
  const cara=(af,vuelta)=>{
    const b=P.length/3;
    for(let i=0;i<=n;i++)for(const v of [1,-1]){const u=i/n*2-1;P.push(u*W,v*h,-((v>0?zA:zB)+0.03+af-u*u*0.055));U.push(k===1?1-i/n:i/n,(v>0)===(k!==2)?1:0);}
    for(let i=0;i<n;i++){const a=b+i*2;vuelta?I.push(a,a+1,a+2,a+1,a+3,a+2):I.push(a,a+2,a+1,a+1,a+2,a+3);}
    return b;
  };
  const A=cara(e,false),B=cara(0,true),canto=L=>{for(let i=0;i<L.length-1;i++)I.push(A+L[i],B+L[i],A+L[i+1],B+L[i],B+L[i+1],A+L[i+1]);};
  canto(Array.from({length:n+1},(_,i)=>i*2).reverse());canto(Array.from({length:n+1},(_,i)=>i*2+1));canto([0,1]);canto([n*2+1,n*2]);
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  return g;
}
function placaGeos(K){
  const c=K.torso?K.clave:"";let G=HCU.geo.get(c);
  if(!G){const p=K.piel[1]?.geometry,X=K.torso&&p?.userData.huesos?torsoDe("piezas "+c,p):null;G=HCU.filas.map((y,k)=>placaGeo(K.torso,X,y,k));HCU.geo.set(c,G);}
  return G;
}
function placaPone(K){
  const g=new THREE.Group(),G=placaGeos(K);
  HCU.filas.forEach((y,k)=>{const m=new THREE.Mesh(G[k],placaMat());m.position.y=y;m.rotation.z=[0.03,-0.025,0.04][k];m.castShadow=m.receiveShadow=true;g.add(m);});
  K.chest.add(g);K.placa={g,n:3,clave:K.clave};
}
// la plancha de más abajo se desprende y cae
function placaBota(K,s){
  const m=K.placa.g.children[K.placa.n-1];if(!m)return;
  K.placa.n--;
  if(!K.player.visible&&K!==CUERPO){K.placa.g.remove(m);return;}
  m.updateWorldMatrix(true,false);const w=m.matrixWorld;K.placa.g.remove(m);w.decompose(m.position,m.quaternion,m.scale);scene.add(m);m.layers.set(0);
  const a=s.face+(Math.random()-0.5)*1.2,v=1.6+Math.random();
  HCU.sueltas.push({m,t:0,piso:s.y+0.02,vx:-Math.sin(a)*v,vz:-Math.cos(a)*v,vy:1.8+Math.random(),rx:(Math.random()-0.5)*14,rz:(Math.random()-0.5)*14});
  puff(m.position.x,m.position.y,m.position.z,9,0xffd9a0,4.5,2.4);
}
function placaPaso(K,s,mio){
  const n=s.plN|0;
  if(!n&&!K.placa)return;
  if(K.placa&&K.placa.clave!==K.clave&&n){K.chest.remove(K.placa.g);const q=K.placa.n;placaPone(K);while(K.placa.n>q)K.placa.g.remove(K.placa.g.children[--K.placa.n]);} // cambió de traje con la placa puesta
  if(n&&(!K.placa||n>K.placa.n)){if(K.placa)K.chest.remove(K.placa.g);placaPone(K);if(n<3)while(K.placa.n>n)K.placa.g.remove(K.placa.g.children[--K.placa.n]);
    if(!mio||n===3)audDesde({x:s.x,y:s.y+1,z:s.z},()=>tone(310,190,0.09,"square",0.03*habOye(s,30)));}
  while(K.placa&&K.placa.n>n){
    placaBota(K,s);const v=habOye(s,40);
    if(v&&K.placa.n>=n){tone(1180,420,0.13,"triangle",0.07*v);tone(2350,1500,0.22,"sine",0.03*v);sfxPegaBala("muro",s.x,s.y+1.2,s.z,0.8);}
    if(mio&&st.hp>0)st.shake=Math.max(st.shake,0.22);
    if(!K.placa.n){K.chest.remove(K.placa.g);K.placa=null;}
  }
}
function placaCae(dt){
  for(let i=HCU.sueltas.length;i--;){
    const q=HCU.sueltas[i],p=q.m.position;q.t+=dt;
    if(p.y>q.piso||q.vy>0){q.vy-=13*dt;p.x+=q.vx*dt;p.y=Math.max(q.piso,p.y+q.vy*dt);p.z+=q.vz*dt;q.m.rotation.x+=q.rx*dt;q.m.rotation.z+=q.rz*dt;if(p.y<=q.piso){q.vy=0;q.m.rotation.set(Math.PI/2,0,q.m.rotation.z);}}
    if(q.t>4){scene.remove(q.m);HCU.sueltas.splice(i,1);}
  }
}

/* ================= Camuflaje ================= */
const CAMU_GLSL=`varying vec3 vCamu;uniform float camuK;
float camuH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float camuN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(camuH(i),camuH(i+vec3(1,0,0)),f.x),mix(camuH(i+vec3(0,1,0)),camuH(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(camuH(i+vec3(0,0,1)),camuH(i+vec3(1,0,1)),f.x),mix(camuH(i+vec3(0,1,1)),camuH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`,CAMU_PINTA=`{vec3 q=vCamu*vec3(7.5,5.5,7.5);float a=camuN(q)*.7+camuN(q*2.7)*.3,b=camuN(q+19.3)*.7+camuN(q*3.1+7.)*.3;
 vec3 c=mix(vec3(.33,.33,.31),vec3(.085,.095,.10),smoothstep(.47,.51,a));c=mix(c,vec3(.36,.26,.12),smoothstep(.60,.63,b));c=mix(c,vec3(.10,.25,.25),smoothstep(.66,.69,camuN(q*1.3+41.)));
 c*=.86+.28*camuN(vCamu*90.);
 float h=vCamu.y/1.8+(camuN(vCamu*14.)-.5)*.35;
 diffuseColor.rgb=mix(diffuseColor.rgb,c,(1.-smoothstep(camuK-.03,camuK+.03,h))*.94);}
`;
// el material m con la pintura encima. Comparte con él texturas y ajustes
function camuMat(m){
  const c=m.clone(),k=c.userData.camu={value:0};
  c.onBeforeCompile=(s,r)=>{
    const br=m.userData.br;m.onBeforeCompile(s,r);if(br)m.userData.br=br;
    s.uniforms.camuK=k;
    s.vertexShader="varying vec3 vCamu;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vCamu=position;");
    s.fragmentShader=CAMU_GLSL+s.fragmentShader.replace("#include <alphamap_fragment>",CAMU_PINTA+"#include <alphamap_fragment>");
  };
  c.customProgramCacheKey=()=>m.customProgramCacheKey()+"|camuflaje";
  return c;
}
const camuMallas=K=>[...K.piel||[],K.mano?.m].filter(m=>m&&m.isSkinnedMesh),camuDe=m=>Array.isArray(m.material)?m.material[0]:m.material,camuA=(m,q)=>{if(Array.isArray(m.material))m.material=[q,...m.material.slice(1)];else m.material=q;};
function camuPone(K){K.camu={k:0,L:camuMallas(K).map(m=>{const de=camuDe(m),a=camuMat(de);camuA(m,a);return {m,de,a};})};}
function camuSaca(K){for(const q of K.camu.L){if(camuDe(q.m)===q.a)camuA(q.m,q.de);q.a.dispose();}K.camu=null;}
// el programa de la pintura se compila antes, con el cuerpo ya vestido: si no, el juego se pega la primera vez que se usa
function camuPrepara(K){
  if(K.voc!=="grafitera"||K.camuListo===K.trajeQ||!K.traje||!K.player.visible||!camuMallas(K).every(m=>camuDe(m).map))return;
  K.camuListo=K.trajeQ;camuPone(K);
  const rt=renderer.getRenderTarget();renderer.setRenderTarget(rtS);renderer.compile(K.player,camera,scene);renderer.setRenderTarget(rt);
  const L=K.camu.L;for(const q of L)camuA(q.m,q.de);K.camu=null;(K.camuUsa||(K.camuUsa=[])).splice(0,9,...L); // se guardan: el programa vive mientras alguien lo use
}
function camuPaso(K,s,dt){
  const on=s.camT>0;
  if(!on&&!K.camu)return;
  if(!K.camu){camuPone(K);puff(s.x,s.y+0.4,s.z,12,0x5a5c57,1.6,1.4,0,0.9);puff(s.x,s.y+1.1,s.z,8,0x7a5a30,1.4,1.2,0,0.8);const v=habOye(s,30);if(v)audDesde({x:s.x,y:s.y+1,z:s.z},()=>{for(let i=0;i<3;i++)tone(2600+i*500,2100,0.12,"sawtooth",0.006*v);sfx("slide");});}
  const C=K.camu;C.k=clamp(C.k+(on?dt/HCU.sube:-dt/HCU.baja),0,1);
  for(const q of C.L)q.a.userData.camu.value=C.k*1.35-0.2;
  if(!on&&C.k<=0)camuSaca(K);
}

// el borde de pintura de la pantalla: manchas con la orilla rota y algunas gotas, dibujadas una sola vez
function camuBorde(){
  const w=640,h=360,c=mkCanvas(w,h),g=c.getContext("2d"),I=g.createImageData(w,h),H=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v);};
  const N=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(H(i,j),H(i+1,j),a),lerp(H(i,j+1),H(i+1,j+1),a),b);},C=[[62,64,60],[30,33,34],[92,68,34],[36,66,66]];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const q=Math.min(x,w-1-x,(y)*1.1,(h-1-y)*1.1)/60,n=N(x/34,y/34)*0.55+N(x/13+9,y/13)*0.3+N(x/4,y/4+5)*0.15,a=clamp((n-0.28-q*0.62)*14,0,1);if(!a)continue;
    const m=N(x/46+31,y/46)*0.75+N(x/9,y/9+17)*0.25,k=C[m<0.4?1:m<0.56?0:m<0.68?2:3],l=0.8+0.35*H(x,y),i=(y*w+x)*4;I.data[i]=k[0]*l;I.data[i+1]=k[1]*l;I.data[i+2]=k[2]*l;I.data[i+3]=a*215;
  }
  g.putImageData(I,0,0);return "url("+c.toDataURL()+")";
}
/* ================= Urgencia y marcha ================= */
const ANIMO={adT:{col:0x7fbf9c,ini:s=>{tone(300,620,0.2,"sine",0.05*s);audLuego(()=>tone(520,780,0.16,"sine",0.04*s),110);}},maT:{col:0xb79ad0,ini:s=>{tone(392,392,0.12,"triangle",0.05*s);audLuego(()=>tone(523,523,0.2,"triangle",0.05*s),130);}},
  puT:{col:0xd6a83c,quieto:true,ini:s=>{tone(1500,900,0.04,"square",0.03*s);audLuego(()=>{tone(900,520,0.05,"square",0.035*s);_noiseBurst(0.04,2600,"bandpass",1.2,0.05*s,1800);},120);audLuego(()=>tone(1900,1700,0.09,"triangle",0.03*s),230);}},
  baT:{col:0xc2358f,quieto:true,ini:s=>{for(let i=0;i<4;i++)audLuego(()=>_noiseBurst(0.03,3000,"bandpass",2,0.05*s,2300),i*75);audLuego(()=>_noiseBurst(0.25,5200,"highpass",0.7,0.03*s,4200),340);}}, // la lata: se agita y rocía
  noT:{col:0xd9682a,vapor:true,ini:s=>{tone(70,42,0.35,"sine",0.16*s);audLuego(()=>tone(160,250,0.3,"sawtooth",0.03*s),60);}}}; // quieto: no es para correr, así que no levanta polvo
function animoPaso(K,s,dt,mio){
  for(const k in ANIMO){
    const on=s[k]>0,A=ANIMO[k],a=K.animo||(K.animo={}),v=on||a[k]?habOye(s,32):0;
    if(on&&!a[k]){a[k]=1;a.p=0;habOnda(s,A.col,2.2);if(v)audDesde({x:s.x,y:s.y+1,z:s.z},()=>A.ini(v));}
    else if(!on&&a[k]){a[k]=0;if(mio&&st.hp>0)tone(420,260,0.2,"sine",0.03);}
    if(!on)continue;
    if(A.quieto){if(Math.random()<dt*7)puff(s.x-Math.sin(s.face)*0.45,s.y+1.15+Math.random()*0.2,s.z-Math.cos(s.face)*0.45,1,A.col,0.9,0.5);continue;} // chispas donde lleva el arma
    if(A.vapor){
      if(Math.random()<dt*14){const c=Math.random()*6.283;puff(s.x+Math.cos(c)*0.24,s.y+1.1+Math.random()*0.5,s.z+Math.sin(c)*0.24,1,Math.random()<0.3?A.col:0xc9c2b6,0.35,1.5,-0.6,0.8);}
      if((a.p-=dt)<=0){a.p=0.62;if(v)audDesde({x:s.x,y:s.y+1.2,z:s.z},()=>{const u=v*(mio?1:0.4);tone(62,40,0.13,"sine",0.17*u);audLuego(()=>tone(54,36,0.12,"sine",0.11*u),170);});}
      continue;
    }
    const hv=Math.hypot(s.vx,s.vz);
    if(hv>3&&s.onGround&&Math.random()<dt*16){const l=(Math.random()-0.5)*0.35;puff(s.x-s.vx/hv*0.35+s.vz/hv*l,s.y+0.08+Math.random()*0.25,s.z-s.vz/hv*0.35-s.vx/hv*l,1,Math.random()<0.4?A.col:0xa39b8c,0.7,0.9);}
    if(k==="maT"&&(a.p-=dt)<=0){a.n=(a.n||0)+1;a.p=0.27;if(v)audDesde({x:s.x,y:s.y+1,z:s.z},()=>{const u=v*(mio?1:0.5);if(a.n%2)tone(105,62,0.12,"triangle",0.07*u);else _noiseBurst(0.05,1900,"bandpass",0.9,0.02*u,1300);});}
  }
}
/* ================= Gancho ================= */
const GANV={mat:null,geo:null,una:null};
function ganchoArma(){
  if(!GANV.mat){GANV.mat=new THREE.MeshStandardMaterial({color:0x8b9092,roughness:0.55,metalness:0.6});GANV.geo=new THREE.CylinderGeometry(0.02,0.02,1,6).translate(0,0.5,0);GANV.una=new THREE.CapsuleGeometry(0.018,0.16,3,6).translate(0,0.1,0);}
  const g=new THREE.Group(),c=new THREE.Mesh(GANV.geo,GANV.mat),p=new THREE.Group();
  for(let i=0;i<3;i++){const u=new THREE.Mesh(GANV.una,GANV.mat);u.rotation.set(-0.9,i*2.094,0,"YXZ");p.add(u);}
  g.add(c,p);g.frustumCulled=c.frustumCulled=false;
  return {g,c,p,de:new THREE.Vector3(),a:new THREE.Vector3(),t:0};
}
function ganchoVe(K,s,dt,mio){
  if(!GANV.mat&&K.voc==="ingeniero"&&K.player.visible)prepara(ganchoArma().g); // la tarjeta lo deja listo antes: el primer viaje dura un segundo y salía sin cable
  const on=s.gaF>0;
  if(!on){if(K.gancho){scene.remove(K.gancho.g);K.gancho=null;}return;}
  if(!K.gancho){
    const q=K.gancho=ganchoArma();scene.add(q.g);const ux=-Math.sin(s.face),uz=-Math.cos(s.face);
    q.a.set(s.gaX+ux*0.45,s.gaY+0.05,s.gaZ+uz*0.45);if(s.gaY>s.y+2&&pointInBox(q.a.x,q.a.y+0.9,q.a.z,0))q.a.y+=1.3; // en la orilla del techo, o en el muro frente al pecho
    puff(q.a.x,q.a.y,q.a.z,8,0xb0aa9c,2,1.2);const v=habOye(s,40);if(v)audDesde({x:q.a.x,y:q.a.y,z:q.a.z},()=>{tone(1500,700,0.1,"square",0.05*v);sfx("clava");});
  }
  const q=K.gancho;q.t+=dt;
  if(mio&&FP)q.de.set(-0.05,-0.42,-0.3).applyQuaternion(camera.quaternion).add(camera.position);
  else if(K.hagC>0.3)habCable(K,q.de);else q.de.set(s.x-Math.sin(s.face)*0.2,s.y+1.2,s.z-Math.cos(s.face)*0.2); // del arnés, en el pecho
  const d=_vp.subVectors(q.a,q.de),L=d.length()||1;q.c.position.copy(q.de);const g=mio&&FP?0.65:1;q.c.scale.set(g,L,g);q.c.quaternion.setFromUnitVectors(GAN_UP,d.divideScalar(L));q.p.position.copy(q.a);q.p.quaternion.copy(q.c.quaternion);
  if((q.son=(q.son||0)-dt)<=0){q.son=0.07;const v=habOye(s,30);if(v)audDesde({x:s.x,y:s.y+1,z:s.z},()=>tone(420+q.t*260,380+q.t*260,0.05,"square",0.012*v));} // el carrete
}
const GAN_UP=new THREE.Vector3(0,1,0),_vp=new THREE.Vector3();
/* ================= Cada cuadro ================= */
const HCU_EL={placa:$("placa"),camu:$("camufla"),agua:$("aguante"),n:-1,k:-1,a:-1};
function habCuerpos(dt){
  if(!started)return;
  placaPaso(CUERPO,st,true);camuPrepara(CUERPO);camuPaso(CUERPO,st,dt);animoPaso(CUERPO,st,dt,true);ganchoVe(CUERPO,st,dt,true);
  for(const o of otros.values()){placaPaso(o.K,o.s,false);camuPrepara(o.K);camuPaso(o.K,o.s,dt);animoPaso(o.K,o.s,dt,false);ganchoVe(o.K,o.s,dt,false);}
  placaCae(dt);
  const n=st.plN|0;
  if(n!==HCU_EL.n){HCU_EL.n=n;HCU_EL.placa.hidden=!n;HCU_EL.placa.dataset.n=n;}
  const a=st.noT>0?(st.hp<=1.5?0.75:0.4)+0.25*Math.pow(Math.abs(Math.sin(st.noT*5.07)),3):0; // con el último resto de vida, más fuerte
  if(a!==HCU_EL.a){HCU_EL.a=a;HCU_EL.agua.style.opacity=a;}
  const k=st.camT>0?st.camT<1.5?0.45+0.35*Math.abs(Math.sin(st.camT*6)):1:0; // por acabarse, late
  if(k!==HCU_EL.k){if(HCU_EL.k<=0&&k&&!HCU_EL.camu.style.backgroundImage)HCU_EL.camu.style.backgroundImage=camuBorde();HCU_EL.k=k;HCU_EL.camu.style.opacity=k;}
}
