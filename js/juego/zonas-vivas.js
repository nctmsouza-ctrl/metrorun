/* Metrorunners · js/juego/zonas-vivas.js — lo que se ve cambiar en las cosas mientras se defienden: la caja del juzgado se corta de a poco y su puerta se abre; el generador tiembla, bota humo y
   prende su luz; el refrigerador alumbra por dentro y marca los grados; y en el tablero de luz el automático grande cae y se sube. Las reglas están en zonas-modos.js; las piezas para armarlas, en
   pendientes-cosas.js. Medidas en metros, con la base en y=0 y el frente hacia +z. Solo dibujo. Script clásico: va después de zonas-cosas.js. */
"use strict";
// a qué z está el frente de un mueble en ese punto; si no hay nada ahí, z0
function zvFrente(o,x,y,z0){const R=new THREE.Raycaster(new THREE.Vector3(x,y,3),new THREE.Vector3(0,0,-1)),q=new THREE.Mesh(o.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),h=R.intersectObject(q,false)[0];return h?h.point.z:z0;}
const zvLuz=(e,c)=>new THREE.MeshStandardMaterial({color:c,roughness:0.3,emissive:e,emissiveIntensity:0});
const zvAmpolla=(g,r,x,y,z,mat)=>{const o=pcPone(g,new THREE.SphereGeometry(r,16,8,0,6.3,0,1.6),mat,x,y,z,Math.PI/2);o.castShadow=false;return o;};
/* la caja de evidencias. La puerta gira en el lado izquierdo; el corte baja por el lado de los pasadores */
const ZV_CAJA={w:0.8,h:0.94,d:0.6,g:0.055,corte:0.66,abre:-1.95};
function zvCaja(g){
  const {w,h,d,g:e,corte}=ZV_CAJA,v=pcMat(0x66796f,0.6,0.25),o=pcMat(0x465650,0.7,0.2),a=pcMat(0x9a9c98,0.4,0.65),n=pcMat(0x1d1f1f,0.75),i=pcMat(0x6f746c,0.85),L=pcMat(0xa78a4c,0.42,0.7),yB=0.05,H=h-yB;
  ecSombra(g,w,d);
  for(const s of [-1,1]){pcCaja(g,e,H,d,s*(w-e)/2,yB+H/2,0,v);pcCaja(g,0.12,yB,0.12,s*(w/2-0.09),yB/2,d/2-0.09,n);pcCaja(g,0.12,yB,0.12,s*(w/2-0.09),yB/2,-d/2+0.09,n);pcCaja(g,0.008,H-2*e,d-e-0.03,s*(w/2-e-0.004),yB+H/2,0,i);}
  pcCaja(g,w,e,d,0,h-e/2,0,v);pcCaja(g,w,e,d,0,yB+e/2,0,v);pcCaja(g,w-0.02,H-0.02,e,0,yB+H/2,-d/2+e/2,o);
  pcCaja(g,w-2*e,H-2*e,0.006,0,yB+H/2,-d/2+e+0.004,i);pcCaja(g,w-2*e,0.014,d-e-0.05,0,0.545,-0.005,a);
  for(let k=0;k<3;k++)pcTubo(g,0.017,0.014,w/2-e/2-0.012,yB+0.2+k*0.25,d/2+0.001,n,Math.PI/2); // donde entran los pasadores
  // en la repisa, lo que se guardó de otras causas: sobres y cajas con su etiqueta
  const kr=pcMat(0xa58a5e,0.95),et=pcCara(256,150,(c,W,A)=>{pcPapel(c,W,A,"#d8cfb8");pcLetra(c,"EVIDENCIA",16,44,34,"#7d2a20",PC_IMP);c.strokeStyle="#4a443a";c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(16,74+k*26);c.lineTo(W-16,74+k*26);c.stroke();}pcLetra(c,"no abrir",120,98,26,"#26334f");});
  for(const [x,z,W,A,F,r] of [[-0.19,-0.03,0.22,0.15,0.3,0.06],[0.05,-0.06,0.2,0.11,0.27,-0.09],[0.045,-0.055,0.17,0.07,0.22,0.12]]){const y=0.552+(W===0.17?0.11:0)+A/2;pcCaja(g,W,A,F,x,y,z,kr,0,r);pcPlano(g,W*0.62,A*0.6,x+Math.sin(r)*(F/2+0.001),y,z+Math.cos(r)*(F/2+0.0015),et,0,r).castShadow=false;}
  for(let k=0;k<5;k++)pcCaja(g,0.016+0.006*(k%2),0.23,0.17,0.2+k*0.027,0.552+0.115,-0.07+0.012*(k%3),pcMat([0x7a3b30,0xb7a77c,0x41566a,0xb7a77c,0x5c6b4e][k],0.95),0,0,k===4?-0.05:0);
  // la puerta, con su marco, la chapa de giro, el volante y el letrero
  const P=new THREE.Group(),pw=w-2*e-0.008,ph=H-2*e-0.008,X=pw/2,Y=yB+H/2,z=d/2-0.03;P.position.set(-w/2+e+0.004,0,z);g.add(P);
  pcCaja(P,pw,ph,0.06,X,Y,0,v);pcCaja(P,pw-0.14,ph-0.14,0.012,X,Y,0.034,o);pcCaja(P,pw-0.17,ph-0.17,0.012,X,Y,0.038,v);
  for(const y of [Y-0.27,Y+0.27]){pcTubo(P,0.019,0.13,-0.004,y,0.036,a);pcTubo(P,0.013,0.15,-0.004,y,0.036,n);}
  const D=new THREE.Group();D.position.set(X+0.03,Y+0.12,0.046);P.add(D);pcTubo(D,0.056,0.012,0,0,0.004,a,Math.PI/2,0,0,34);pcTubo(D,0.044,0.03,0,0,0.018,n,Math.PI/2,0,0,34);pcTubo(D,0.02,0.02,0,0,0.04,a,Math.PI/2,0,0,20);
  for(let k=0;k<20;k++){const t=k*0.314;pcCaja(D,0.0025,k%5?0.006:0.011,0.002,Math.sin(t)*0.037,Math.cos(t)*0.037,0.034,pcMat(0xd8d4c6,0.7),0,0,-t).castShadow=false;}
  const V=new THREE.Group();V.position.set(X+0.03,Y-0.1,0.046);P.add(V);pcTubo(V,0.03,0.05,0,0,0.02,a,Math.PI/2,0,0,22);for(let k=0;k<3;k++){const t=k*2.094+0.35;const b=pcTubo(V,0.0105,0.13,Math.sin(t)*0.065,Math.cos(t)*0.065,0.036,a,0,0,-t);b.castShadow=true;zvBola(V,0.018,Math.sin(t)*0.135,Math.cos(t)*0.135,0.036,n);}
  pcPlano(P,0.27,0.085,X-0.03,Y+0.285,0.0452,pcCara(540,170,(c,W,A)=>{c.fillStyle="#b9b2a0";c.fillRect(0,0,W,A);c.strokeStyle="#3a3a36";c.lineWidth=6;c.strokeRect(9,9,W-18,A-18);c.textAlign="center";pcLetra(c,"EVIDENCIAS",W/2,86,74,"#2b2a27",PC_IMP);pcLetra(c,"JUZGADO · NO MOVER",W/2,138,36,"#2b2a27",PC_IMP);for(let k=0;k<60;k++){c.fillStyle=`rgba(90,58,34,${0.08+(k%4)*0.05})`;c.fillRect((k*137)%W,(k*61)%A,3+k%11,2+k%5);}},{roughness:0.55,metalness:0.25}),0).castShadow=false;
  for(const s of [-1,1])for(const t of [-1,1])pcTubo(P,0.005,0.004,X-0.03+s*0.125,Y+0.285+t*0.032,0.0465,a,Math.PI/2,0,0,10);
  // por dentro: el forro y los pasadores
  pcCaja(P,pw-0.12,ph-0.12,0.014,X,Y,-0.036,i);for(let k=0;k<3;k++)pcTubo(P,0.0145,0.06,pw-0.105,yB+0.2+k*0.25,-0.045,a,0,0,Math.PI/2);pcCaja(P,0.03,0.6,0.012,pw-0.13,yB+0.45,-0.047,L);
  // el corte: una ranura negra con el metal pelado a los lados, que baja desde arriba
  const C=new THREE.Group();C.position.set(pw-0.052,Y+corte/2,0.0302);P.add(C);const pe=pcCaja(C,0.026,corte,0.0016,0,-corte/2,0,pcMat(0xc9c6bd,0.35,0.7)),ra=pcCaja(C,0.0085,corte,0.0026,0,-corte/2,0,new THREE.MeshBasicMaterial({color:0x050505}));pe.castShadow=ra.castShadow=false;
  // lo que queda al abrirse: el canto quemado por dentro, los pasadores cortados y sus puntas en el marco
  const R=new THREE.Group();P.add(R);const qu=pcMat(0x2a1c14,0.9),re=pcMat(0xd6d2c6,0.3,0.75);pcCaja(R,0.05,corte,0.002,pw-0.052,Y,-0.0435,qu);pcCaja(R,0.012,corte,0.003,pw-0.052,Y,-0.0442,re);
  const F=new THREE.Group();g.add(F);for(let k=0;k<3;k++){const y=yB+0.2+k*0.25;pcTubo(F,0.0145,0.05,w/2-e-0.022,y,z-0.045,a,0,0,Math.PI/2);pcTubo(F,0.0148,0.004,w/2-e-0.048,y,z-0.045,re,0,0,Math.PI/2);}
  const br=zvLuz(0xff6a1c,0x3a2018),T=pcCaja(P,0.011,0.05,0.004,pw-0.052,0,0.0305,br);T.castShadow=false;
  const h2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffa24a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.8,fog:false}));h2.position.set(pw-0.052,0,0.05);P.add(h2);
  juntarGrupo(P,[C,T,h2,R],true);for(const q of [C,R])juntarGrupo(q,[],false);juntarGrupo(g,[P,F],true);juntarGrupo(F,[]);
  return{puerta:P,corte:C,punta:T,brasa:br,halo:h2,resto:[R,F],y0:Y+corte/2,k:-1,a:null,calor:0,t:0};
}
const zvBola=(g,r,x,y,z,m)=>pcPone(g,new THREE.SphereGeometry(r,14,10),m,x,y,z);
const _zvP=new THREE.Vector3();
function zvCajaVa(c,o,s,E,dt){
  const k=E.listo?1:E.on||E.mia?clamp(E.p.t/s.dura,0,1):0,corta=E.on&&!!E.q?.u;
  if(k!==c.k){c.k=k;c.corte.visible=k>0.004;c.corte.scale.y=Math.max(0.004,k);c.punta.position.y=c.halo.position.y=c.y0-ZV_CAJA.corte*k+0.02;c.punta.visible=k>0.03;}
  for(const r of c.resto)r.visible=!!E.listo;
  c.calor+=((corta?1:0)-c.calor)*Math.min(1,dt*(corta?8:0.7));c.brasa.emissiveIntensity=2.4*c.calor;c.halo.visible=corta;if(corta)c.halo.scale.setScalar(0.2+Math.random()*0.16);
  if(corta&&(c.t-=dt)<0){c.t=0.05;c.halo.getWorldPosition(_zvP);puff(_zvP.x,_zvP.y,_zvP.z,3,0xffb45a,1.5,1.1,9,0.42,CHISPA);}
  // al terminar cede y se abre con su peso: parte lento, y rebota apenas en el tope
  if(c.a===null)c.a=E.listo?1:0;
  if(!E.listo)c.a=0;else if(c.a<1){if(c.a===0)sfxEn("clang",s,40);c.a=Math.min(1,c.a+dt/1.5);}
  const a=c.a,f=a<0.8?0.5-0.5*Math.cos(a/0.8*Math.PI):1-0.035*Math.sin((a-0.8)/0.2*Math.PI);c.puerta.rotation.y=ZV_CAJA.abre*f;
}
/* el generador: su luz verde, el temblor y el humo del escape */
function zvGenerador(g,o){const m=zvLuz(0x6dff86,0x24402a),x=-0.072,y=0.277;zvAmpolla(o,0.0125,x,y,zvFrente(o,x,y,0.2)+0.001,m);return{luz:m,o,t:0};}
function zvGeneradorVa(c,o,s,E,dt){
  c.luz.emissiveIntensity=E.on?1.6:0;const n=E.on?performance.now()/1000:0;c.o.position.set(Math.sin(n*151)*0.0014,E.on?Math.abs(Math.sin(n*97))*0.0022:0,0);c.o.rotation.z=E.on?Math.sin(n*83)*0.0022:0;
  if(E.on&&(c.t-=dt)<0){c.t=0.2;o.g.updateWorldMatrix(true,false);_zvP.set(0.35,0.34,-0.12).applyMatrix4(o.g.matrixWorld);puff(_zvP.x,_zvP.y,_zvP.z,2,0xd6d2c8,0.7,0.5,-0.2,0.8,POLVO);}
}
/* el refrigerador: la luz de adentro y los grados en su pantalla */
function zvFrio(g,o){
  const cv=document.createElement("canvas");cv.width=128;cv.height=64;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  const x=-0.105,y=0.077,p=pcPlano(o,0.112,0.054,x,y,zvFrente(o,x,y,0.19)+0.0025,new THREE.MeshBasicMaterial({map:t}),0);p.castShadow=p.receiveShadow=false;
  const v=pcPlano(o,0.44,0.36,0,0.32,Math.max(zvFrente(o,0.25,0.3,0.17),zvFrente(o,-0.25,0.3,0.17))+0.004,new THREE.MeshBasicMaterial({map:glowTex,color:0x9fd8ff,transparent:true,opacity:0.85,depthWrite:false,blending:THREE.AdditiveBlending}),0);v.castShadow=v.receiveShadow=false;v.scale.set(1.25,1.25,1);
  return{cv,t,p,v,dice:null};
}
function zvGrados(c,n){ // null: sin luz
  if(c.dice===n)return;c.dice=n;c.v.visible=n!==null;const q=c.cv.getContext("2d");q.fillStyle=n===null?"#0b1210":"#0a3a2c";q.fillRect(0,0,128,64);
  if(n!==null){q.textAlign="center";pcLetra(q,n+"°C",64,48,46,"#b4ffdc",PC_IMP);}c.t.needsUpdate=true;
}
const zvFrioVa=(c,o,s,E)=>zvGrados(c,E.on&&!E.q?.f?Math.round(s.mide[1]+(s.mide[2]-s.mide[1])*clamp(E.p.t/s.dura,0,1)):null);
/* el tablero de luz: el automático grande, con su palanca y dos luces */
function zvTablero(g,o){
  const x=0.2,y=0.775,z=zvFrente(o,x,y,-0.1),n=pcMat(0x202323,0.7),b=pcMat(0xb3ad99,0.55),r=pcMat(0xa8321f,0.5),G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(1.25);o.add(G);
  pcCaja(G,0.17,0.26,0.012,0,0,0.006,pcMat(0x8d9691,0.6,0.3));pcCaja(G,0.13,0.15,0.055,0,-0.035,0.036,b);pcCaja(G,0.05,0.11,0.006,0,-0.035,0.065,n);
  const P=new THREE.Group();P.position.set(0,-0.035,0.05);G.add(P);pcCaja(P,0.03,0.022,0.07,0,0,0.035,n);pcCaja(P,0.075,0.03,0.026,0,0,0.075,r);
  for(const [X,col] of [[-0.03,0x1c1f1e],[0.03,0x8a2f26]])poLinea(G,[[X,-0.11,0.03],[X,-0.135,0.03],[X*1.3-0.02,-0.16,0.012],[X*1.3-0.03,-0.19,0.008]],0.0075,pcMat(col,0.65),16);
  const mal=zvLuz(0xff3a20,0x5a1c14),bien=zvLuz(0x5dff7a,0x1f4a28);for(const [X,m] of [[-0.035,mal],[0.035,bien]]){pcTubo(G,0.02,0.014,X,0.085,0.016,pcMat(0x9b9d96,0.45,0.25),Math.PI/2,0,0,20);zvAmpolla(G,0.0155,X,0.085,0.022,m);}
  juntarGrupo(P,[],true);juntarGrupo(G,[P,...G.children.filter(q=>q.material===mal||q.material===bien)],true);
  return{P,mal,bien,a:-0.62};
}
function zvTableroVa(c,o,s,E,dt){const f=E.on&&!!E.q?.f;c.a+=((f?0.62:-0.62)-c.a)*Math.min(1,dt*16);c.P.rotation.x=c.a;c.mal.emissiveIntensity=f?(performance.now()%800<520?2.2:0.4):0;c.bien.emissiveIntensity=E.on&&!f?1.6:0;}
const ZV_HACE={genchico:[zvGenerador,zvGeneradorVa],friosuero:[zvFrio,zvFrioVa],fusibles:[zvTablero,zvTableroVa]};
// lo agrega zonaPunto a lo que arma. fija: la pieza ya lista, esperando que la carguen
function zvPon(g,o,q){const H=ZV_HACE[q.prop];if(!H)return;const c=g.userData.viva={c:H[0](g,o),va:H[1]};if(q.prop==="friosuero")zvGrados(c.c,q.lista?4:null);}
// un cuadro (lo llama updCosasZona)
function updVivas(dt,p){
  const va=(o,s,m,paso)=>{const V=o.g.userData.viva;if(!V||!o.g.visible||Math.hypot(s.x-st.x,s.z-st.z)>60)return;const mia=m===p.m&&paso===p.paso;V.va(V.c,o,s,{on:mia&&p.on,mia,listo:m===p.m&&p.paso>paso,q:mia?p.q:null,p},dt);};
  for(const k in ZONV.g){const o=ZONV.g[k];if(!o.g.userData.viva)continue;va(o,ZON_.misiones[o.m.split(":")[0]][+o.m.split(":")[1]].pasos[o.paso],o.m,o.paso);}
  for(const k in ZMV.g){const i=k.lastIndexOf(":"),m=k.slice(0,i),[z,n]=m.split(":");const s=ZON_.misiones[z][+n].pasos[+k.slice(i+1)];va(ZMV.g[k],s,m,+k.slice(i+1));}
}
