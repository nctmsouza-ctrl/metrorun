/* Metrorunners · js/juego/jefe-ahogado-vista.js — el Ahogado en pantalla: cuerpo, galope sobre las manos, tapa que se vuelve aureola, pelo y velo mojados, salir y hundirse por las alcantarillas, sonido y caída.
   Las reglas están en jefe-ahogado.js; aquí solo se dibuja lo que dice e.aho (acción, tapa, bomba, a quién tiene).
   El cuerpo es modelos/trajes/t_ahogado.js (tools/blender/jefes/ahogado.py), con esqueleto propio y 3 veces más grande.
   Manos y pies quedan clavados en el suelo donde pisaron (galope cruzado de cuatro apoyos) y brazos y piernas se resuelven con la IK del Sudario (sudLlega).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AHO_PIEL={grano:4.5,hondo:0.0026,mojado:0.5,sangre:0x1c1014,pecho:[0,0.98,-0.04,0.26,0.016]}; // acabado (jefes-piel.js): empapado, y la bolsa de agua que se mueve
const AHOV={pide:null,geo:null,caidos:[]};
// huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Los mismos de tools/blender/jefes/ahogado.py
const AHO_HUESOS={hips:[null,0,0.78,0.25],spine:["hips",0,1.06,0.08],chest:["spine",0,1.26,-0.12],cuello1:["chest",0,1.42,-0.34],cuello2:["cuello1",0,1.4,-0.6],head:["cuello2",0,1.16,-0.8],tapa:["head",0,1.31,-1.156],x_c0:["head",0,1.2,-0.77],x_m0:["x_c0",0,1.207,-0.807],
  mel0:["head",0,1.28,-0.7],mel1:["mel0",0,0.98,-0.66],mel2:["mel1",0,0.66,-0.63],velo0:["spine",0,1.16,0.34],velo1:["velo0",0,0.86,0.56],velo2:["velo1",0,0.48,0.72]},AHO_ORI={};
for(const [l,s] of [["R",1],["L",-1]]){
  AHO_HUESOS["sh"+l]=["chest",s*0.4,1.36,-0.18];AHO_HUESOS["el"+l]=["sh"+l,s*0.66,0.84,-0.36];AHO_HUESOS["wr"+l]=["el"+l,s*0.6,0.16,-0.62];
  AHO_HUESOS["th"+l]=["hips",s*0.22,0.7,0.26];AHO_HUESOS["kn"+l]=["th"+l,s*0.38,0.42,0.04];AHO_HUESOS["an"+l]=["kn"+l,s*0.34,0.09,0.34];
}
for(const h in AHO_HUESOS)AHO_ORI[h]=AHO_HUESOS[h].slice(1);
// apoyos: pie I, pie D, mano I, mano D (punta en reposo) · la marcha: cuándo le toca a cada uno (galope cruzado) y cuánto sube
const AHO_APOYO=[[-0.34,0,0.3],[0.34,0,0.3],[-0.62,0,-0.66],[0.62,0,-0.66]],AHO_FASE=[0,0.12,0.5,0.62],AHO_ALTO=[0.35,0.35,0.6,0.6];

function ahogadoTrae(){
  return AHOV.pide||(AHOV.pide=_trajeArchivo("t_ahogado").then(()=>{
    const g=glbGeometry("t_ahogado");MANOJ.quita(g,"ahogado",{1:new THREE.Vector3(...AHO_ORI.wrR),[-1]:new THREE.Vector3(...AHO_ORI.wrL)});const mt=matPiel(g,undefined,undefined,undefined,true);jefePiel(mt,AHO_PIEL);
    return Promise.resolve(g.userData.lista).then(()=>{
      AHOV.geo=g;const q=new THREE.Group(),m=new THREE.SkinnedMesh(g,mt);q.visible=false;
      m.bind(new THREE.Skeleton(g.userData.huesos.map(()=>new THREE.Bone())),new THREE.Matrix4());q.add(m);scene.add(q);
      compilarEn(scene);});
  }).catch(e=>{AHOV.pide=null;console.warn("ahogado: "+e.message);throw e;}));
}
function ahogadoViste(zm){
  scene.add(zm.g);zm.res={};for(const k of ["cab","pec","peso","pel","vel"])zm.res[k]={x:0,v:0};
  ahogadoTrae().then(()=>{
    const g=AHOV.geo,u=g.userData,{raiz,h,o}=jefxEsqueleto(AHO_HUESOS,AHO_ORI);
    const m=new THREE.SkinnedMesh(g,matPiel(g));
    m.bind(new THREE.Skeleton(u.huesos.map(n=>h[n]),u.huesos.map(n=>new THREE.Matrix4().makeTranslation(-o[n][0],-o[n][1],-o[n][2]))),new THREE.Matrix4());
    zm.piel=jefePiel(m.material);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(conLOD(m));ahoBoca2(zm,raiz,h);
  }).catch(()=>{});
}
function ahoBoca2(zm,raiz,h){
    // adentro de la boca: agua negra que brilla apenas cuando abre
    const B=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x7a9a5a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
    B.position.set(0,1.04-AHO_ORI.head[1],-1.04-AHO_ORI.head[2]);B.scale.set(0.22,0.22,1);h.head.add(B);
    zm.g.add(raiz);zm.K={player:raiz,h,boca:B};MANOJ.viste(zm,"ahogado");
}

/* ---- sonido ---- */
function ahoOye(e,k,v=1,o){const q=v*clamp(1.2-Math.hypot(st.x-e.x,st.z-e.z)/85,0,1);if(q>0.03)sfx(k,{v:q,en:e,...o});}
function ahogadoSuena(e){
  switch(e.aho.acc){
    case"asoma":ahoOye(e,"burbujas",1.6);ahoOye(e,"tapa",1);break;
    case"sale":ahoOye(e,"chapoteo",2);ahoOye(e,"tapa",1.6);ahoOye(e,"gorgoteo",1.4);ariRetumba(e,0.45,30);break;
    case"zarpa":ahoOye(e,"gorgoteo",0.6);break;
    case"zarpazo":ahoOye(e,"chapoteo",1);ahoOye(e,"pistonazo",0.4);break;
    case"apunta":ahoOye(e,"gorgoteo",1.2);break;
    case"embiste":ahoOye(e,"chapoteo",1.2);break;
    case"reves":case"palma":ahoOye(e,"gorgoteo",0.9);break;
    case"alza":ahoOye(e,"tapa",1.6);ahoOye(e,"inhalan",1);break;
    case"geiser":ahoOye(e,"burbujas",2);ahoOye(e,"gorgoteo",1);break;
    case"bucea":ahoOye(e,"chapoteo",1.6);ahoOye(e,"burbujas",2);break;
    case"chorro":ahoOye(e,"gorgoteo",2);ahoOye(e,"gas",0.8);break;
    case"aturdido":ahoOye(e,"martillazo",1.2);ahoOye(e,"tapa",1.4);ariRetumba(e,0.4,30);break;
    case"abre":ahoOye(e,"tapa",1.6);ahoOye(e,"inhalan",1.2);break;
    case"vomita":ahoOye(e,"gorgoteo",2);ahoOye(e,"chapoteo",1.6);break;
    case"agarra":ahoOye(e,"gorgoteo",0.8);break;
    case"arrastra":ahoOye(e,"chapoteo",1.4);break;
    case"ahoga":ahoOye(e,"burbujas",2);ahoOye(e,"chapoteo",1.6);break;
    case"hunde":ahoOye(e,"chapoteo",1.6);ahoOye(e,"burbujas",1.4);break;
    case"revienta":ahoOye(e,"pistonazo",1.6);ahoOye(e,"gas",1.4);ahoOye(e,"ruge",0.8);break;
    case"seva":ahoOye(e,"burbujas",1.2);break;
    case"mira":ahoOye(e,"tapa",0.8);break;
    case"vuelve":ahoOye(e,"gorgoteo",1);break;
    case"nada":ahoOye(e,"burbujas",2);break;
  }
}
const _aiV=new THREE.Vector3();
function ahoSalpica(e,x,z){puff(x,0.4,z,40,0xb8c8be,7,6);ahoOye(e,"martillazo",0.9);ahoOye(e,"chapoteo",2);ariRetumba(e,0.5,30);}
function ahogadoImpacto(e,zona){
  const p=e.aho.parte,K=e.zm.K;
  if(p==="tapa"){if(K)K.h.tapa.getWorldPosition(_aiV);else _aiV.set(e.x,3,e.z);puff(_aiV.x,_aiV.y,_aiV.z,5,0xd0c8b0,4,2,12,0.25);ariEmpuje(e.zm,"cab",1);return"clang";}
  if(p==="boca"){if(K)K.h.head.getWorldPosition(_aiV);else _aiV.set(e.x,3,e.z);puff(_aiV.x,_aiV.y,_aiV.z,10,0x3a4a2a,4,3,10,0.45);ariEmpuje(e.zm,"cab",2.4);return"hit";}
  if(p==="bomba"){if(K)K.h.chest.getWorldPosition(_aiV);else _aiV.set(e.x,4,e.z);puff(_aiV.x,_aiV.y+0.6,_aiV.z,6,0xe0e0e0,4,2,12,0.25);ariEmpuje(e.zm,"pec",1);return"clang";}
  puff(e.x,2.4,e.z,5,0x4a5a3a,3,2,10,0.4);ariEmpuje(e.zm,"pec",0.5);return"hit";
}
// la bomba de la espalda revienta: chorro, vapor y queda colgando
function ahogadoRevienta(e){
  const K=e.zm.K;if(K)K.h.chest.getWorldPosition(_aiV);else _aiV.set(e.x,4,e.z);
  puff(_aiV.x,_aiV.y+0.8,_aiV.z,40,0xd8d8d0,9,6,14,1.2);puff(_aiV.x,_aiV.y+0.8,_aiV.z,25,0x3a4a2a,6,5,10,0.6);ariEmpuje(e.zm,"pec",4);
  arieteOye("pistonazo",e.x,e.z,1.6);arieteOye("clang",e.x,e.z,1.4);arieteOye("gas",e.x,e.z,1.6);e.zm.chorro=4;
}

/* ---- cada cuadro ---- */
const [_aA,_aT,_aC,_aP,_aPo,_aW,_aL]=Array.from({length:7},()=>new THREE.Vector3()),[_aQh,_aQc,_aG]=Array.from({length:3},()=>new THREE.Quaternion()),_aM=new THREE.Matrix4();
const AHO_LIBRE=new THREE.Quaternion(),_aE=new THREE.Euler(),_aQp=new THREE.Quaternion(),AHO_NUCA=new THREE.Vector3(0,0.2,0.14); // AHO_NUCA: adónde corre la bisagra de la tapa al abrirse
// lo que cuelga (pelo, velo) no gira con el hueso que lo lleva: cae derecho, con un vaivén (x, z) de más
function ahoCuelga(K,h,x,z){h.parent.getWorldQuaternion(_aQp).invert();h.quaternion.copy(_aQp).multiply(K.player.getWorldQuaternion(_aQh)).multiply(_aG.setFromEuler(_aE.set(x,0,z)));}
function ahogadoAnima(e,dt){
  const a=e.aho,m=e.zm,K=m.K;if(enRed)a.t+=dt;
  if(!K)return;
  if(m.piel)m.piel.mueve(e,a.acc==="muere"?-1:Math.sin(performance.now()/1000*1.6)+(a.acc==="abre"||a.acc==="succiona"?0.8:0));
  const h=K.h,raiz=K.player,s=e.sc,t=performance.now()/1000,R=m.res,vivo=a.acc!=="muere";
  if(!m.ini){Object.assign(m,{ini:1,ax:e.x,az:e.z,va:0,fase:0,mar:0,hund:1,tapa:0,mY:0,mX:0,pw:[1,1,1,1],chorro:0});}
  // velocidad de verdad
  const dx=e.x-m.ax,dz=e.z-m.az,dd=Math.hypot(dx,dz),salta=dd>4;m.ax=e.x;m.az=e.z;if(salta)m.ap=null;
  m.va+=((salta?0:dd/Math.max(dt,1e-4))-m.va)*(1-Math.exp(-10*dt));if(!salta&&dd>1e-4)m.al=Math.atan2(dz,dx);
  // hundido: 1 abajo del todo · 0 parado en la calle
  const u=a.t,H=AHO.hunde;let hund=0;
  switch(a.acc){case"bajo":case"asoma":hund=1;break;case"grieta":case"suelta":case"nada":case"cansado":m.hund=0;break;case"vuelve":hund=ariSuave((u-1.6)/H);break;case"bucea":hund=ariSuave(u/H);break;case"sale":hund=1-ariSuave(u/(AHO.asoma.sale*0.7));break;case"hunde":hund=ariSuave(u/H);break;case"seva":hund=ariSuave(u/AHO.seva);break;case"ahoga":hund=0.42;break;case"muere":hund=a.t>10?Math.min(1,(a.t-10)/5):0;break;}
  m.hund+=(hund-m.hund)*(a.acc==="sale"||a.acc==="hunde"||a.acc==="bucea"?1:1-Math.exp(-6*dt));
  raiz.visible=m.hund<0.98;
  // pose: cuánto se para en dos patas; cadera, pecho, cuello y cabeza (+ agacha), tapa abierta, brazos sueltos [I, D]
  let rear=0,cad=0,pec=0,cue=0,cab=0,tapa=0,baja=0,suelta=[0,0],man=null,gira=0,boca=0; // man: adónde van las manos sueltas [I, D]
  const ga=Math.sin(t*1.6);
  switch(a.acc){
    case"grieta":rear=1;cue=0.25;cab=0.35+Math.sin(t*0.8)*0.02;pec=-0.1+ga*0.02;suelta=[1,1];man=[[-0.72,2.05,-0.55],[0.72,1.7,-0.55]];break; // abrazado al muro
    case"cansado":rear=0.15;baja=0.34;cad=0.12;pec=0.35+ga*0.05;cue=0.5;cab=0.75;tapa=0.15;break; // sin fuerzas: la cabeza le cuelga
    case"mira":rear=0.45;cab=-0.05+Math.sin(t*0.6)*0.03;tapa=1;boca=0.25;break; // se olvida de todos
    case"vuelve":{const k=ariSuave(u/1.2);baja=0.25*k;cue=0.4*k;cab=0.6*k;pec=0.2*k;break;}
    case"nada":cue=-0.25;cab=-0.2+Math.sin(t*1.7)*0.1;baja=0.1;break;
    case"suelta":{const k=ariSuave(u/0.5);rear=1-0.7*k;cue=0.2;cab=0.2;baja=0.2*k;suelta=[1,1];man=[[-0.45,lerp(2.05,0.9,k),-1.3],[0.45,lerp(1.7,0.8,k),-1.3]];break;}
    case"sale":rear=0.6*(1-ariSuave(u/AHO.asoma.sale));tapa=0.6;suelta=[1-ariSuave(u),1-ariSuave(u)];break;
    case"zarpa":{const k=ariSuave(u/AHO.zarpazo.aviso);rear=0.35*k;pec=-0.2*k;suelta=[0,1];man=[null,[0.95,1.6,0.15]];gira=-0.25*k;break;}
    case"zarpazo":{const k=ariSuave(u/0.25);rear=0.35*(1-k);pec=0.25*k;suelta=[0,1-ariSuave((u-0.3)/0.25)];man=[null,[lerp(0.95,-0.35,k),lerp(1.6,0.35,k),lerp(0.15,-1.15,k)]];gira=lerp(-0.25,0.3,k);break;}
    case"reves":{const T=AHO.reves.aviso,k=ariSuave(u/(T*0.8)),q=ariSuave((u-T)/0.2);rear=0.35*k*(1-q);pec=0.25*q;suelta=[1-ariSuave((u-T-0.25)/0.15),0];man=[[lerp(lerp(-0.5,-0.95,k),0.35,q),lerp(lerp(0.9,1.6,k),0.35,q),lerp(lerp(-0.6,0.15,k),-1.15,q)],null];gira=lerp(0.25*k,-0.3,q);break;}
    case"palma":{const T=AHO.palma.aviso,k=ariSuave(u/(T*0.75)),q=ariSuave((u-T+0.16)/0.16);rear=0.85*k*(1-q);baja=0.15*q;pec=0.35*q-0.2*k*(1-q);cab=0.2*q-0.2*k*(1-q);tapa=0.35*k;suelta=[k,k];man=[-1,1].map(l=>[l*lerp(0.6,0.42,q),lerp(lerp(0.6,2.05,k),0.14,q),lerp(lerp(-0.8,-0.25,k),-1.15,q)]);break;}
    case"alza":{const T=AHO.marea.aviso,k=ariSuave(u/(T*0.6)),q=ariSuave((u-T)/0.35);rear=0.95*k;cue=0.1*k;cab=0.1*k;tapa=k;boca=0.5*k;suelta=[k,k];man=[-1,1].map(l=>[l*lerp(0.6+0.65*k,0.75,q),lerp(lerp(0.4,1.75,k),1.1,q),lerp(-0.25,-1.2,q)]);break;}
    case"geiser":{const k=ariSuave(u/AHO.geiser.junta),g=Math.max(0,Math.sin((u-AHO.geiser.junta)/AHO.geiser.cada*6.283));baja=0.16*k+0.05*g*k;cad=0.18*k;pec=0.12*k;cue=0.45*k;cab=0.3*k+0.12*g*k;tapa=0.25*k;break;}
    case"bucea":baja=0.3*ariSuave(u/0.4);cab=0.5;cue=0.3;break;
    case"chorro":{const C=AHO.chorro,k=ariSuave(u/C.aviso);rear=lerp(0.75,0.2,k);cab=0.1*k+Math.sin(t*30)*0.04*k;tapa=1;boca=1;break;}
    case"apunta":{const k=ariSuave(u/AHO.embiste.aviso);baja=0.25*k;cad=0.2*k;cab=0.25*k;cue=0.2*k;break;}
    case"embiste":baja=0.15;cab=0.35;cue=0.25;break;
    case"aturdido":rear=0.25;cab=-0.3+Math.sin(t*4)*0.25;cue=Math.sin(t*3)*0.2;tapa=0.3;break;
    case"abre":{const k=ariSuave(u/AHO.succion.aviso);rear=0.75*k;tapa=k;suelta=[k,k];man=[[-0.95,1.15,-0.25],[0.95,1.15,-0.25]];boca=0.6*k;break;}
    case"succiona":rear=0.75;cab=Math.sin(t*25)*0.04;tapa=1;suelta=[1,1];man=[[-0.95,1.15,-0.25],[0.95,1.15,-0.25]];boca=1;break;
    case"vomita":{const k=ariSuave(u/AHO.vomito.aviso);rear=0.75*(1-k);cue=0.3*k;cab=0.2*k+Math.sin(t*30)*0.06*k;tapa=1;boca=1;pec=0.25*k;break;}
    case"agarra":{const k=ariSuave(u/AHO.arrastre.aviso);rear=0.3*k;pec=0.2*k;cab=0.2*k;suelta=[k,k];man=[[-0.45,0.55,-1.2],[0.45,0.55,-1.2]];break;}
    case"arrastra":suelta=[0,1];cab=0.2;break;
    case"ahoga":cue=-0.2;cab=0.1+Math.sin(t*6)*0.15;tapa=0.55+Math.sin(t*5)*0.3;suelta=[1,1];break;
    case"revienta":rear=0.4*Math.max(0,1-u);pec=0.4*Math.sin(u*9)*Math.max(0,1-u/2);cab=-0.4*Math.max(0,1-u);tapa=0.5;break;
    case"muere":{const k=ariSuave(u/1.4);baja=0.55*k;cad=0.1*k;cab=0.6*k;cue=0.4*k;tapa=0.4;break;}
  }
  if(enRed)a.seco=estanqueSeca(EV.e);
  if(a.seco&&!["mira","vuelve","muere"].includes(a.acc)){baja+=0.3;cue+=0.15;tapa=Math.max(tapa,0.9);boca=Math.max(boca,0.4);} // en lo seco se arrastra, con la cara abierta
  if(a.preso&&a.acc==="arrastra"){const q=a.preso===players[0]?st:a.preso.pos||a.preso.st;if(q){_aA.set(q.x,q.y+0.8,q.z);raiz.worldToLocal(_aA);man=[null,[_aA.x,_aA.y,_aA.z]];}}
  m.tapa+=(tapa-m.tapa)*(1-Math.exp(-10*dt));m.boca=(m.boca||0)+(boca-(m.boca||0))*(1-Math.exp(-9*dt));m.gira=(m.gira||0)+(gira-(m.gira||0))*(1-Math.exp(-14*dt));m.rear=(m.rear||0)+(rear-(m.rear||0))*(1-Math.exp(-7*dt));m.baja=(m.baja||0)+(baja-(m.baja||0))*(1-Math.exp(-8*dt));
  // la raíz: baja al hundirse (en la medida del modelo: 1 = 3 m); se encoge un poco al pasar por la alcantarilla
  raiz.position.set(0,-m.hund*2.2,0);raiz.scale.setScalar(1-m.hund*0.18);
  // galope
  const marcha=(a.acc==="anda"||a.acc==="embiste"||a.acc==="arrastra"||a.acc==="nada")&&m.va>0.6&&m.hund<0.1,largo=Math.max(3.2,m.va*0.62);
  m.mar+=((marcha?1:0)-m.mar)*(1-Math.exp(-6*dt));if(marcha)m.fase=(m.fase+m.va*dt/largo)%1;const fa=m.fase*6.2832,g=m.mar;
  const peso=ariResorte(R.peso,0,2.4,0.35,dt),pecR=ariResorte(R.pec,0,2.6,0.3,dt),cabR=ariResorte(R.cab,0,3,0.25,dt);
  const hi=h.hips,h0=AHO_ORI.hips;
  hi.position.set(Math.sin(fa)*0.03*g,h0[1]-m.baja-0.1*m.rear+Math.abs(Math.sin(fa))*0.07*g+peso*0.05+ga*0.01,h0[2]+0.12*m.rear);
  hi.rotation.set(0.85*m.rear-cad+Math.sin(fa+0.6)*0.08*g,Math.sin(fa)*0.05*g,Math.sin(fa)*0.04*g);
  h.spine.rotation.set(Math.sin(fa-0.6)*0.12*g-pec*0.5-pecR*0.3+ga*0.02,0,0);h.chest.rotation.set(Math.sin(fa-1.2)*0.12*g-pec*0.5-pecR*0.3+ga*0.015,Math.sin(fa)*0.05*g+m.gira,0);
  // mira al jugador de este PC (o a su presa)
  let mY=0,mX=0;if(vivo&&!["aturdido","geiser","grieta","suelta","cansado","mira","vuelve"].includes(a.acc)){h.cuello1.updateMatrixWorld(true);_aW.set(st.x,st.y+1.2,st.z);h.cuello1.worldToLocal(_aW);const yaw=Math.atan2(-_aW.x,-_aW.z);if(Math.abs(yaw)<2.2){mY=clamp(yaw,-1,1);mX=clamp(Math.atan2(_aW.y,Math.hypot(_aW.x,_aW.z)),-0.6,0.6);}}
  if(a.acc==="grieta"){const o=aguaOido();mY=AGV.lado*o*1.15;mX=-0.15*o;} // oyó algo
  m.mY+=(mY-m.mY)*(1-Math.exp(-(a.acc==="grieta"?1.8:4)*dt));m.mX+=(mX-m.mX)*(1-Math.exp(-4*dt));
  h.cuello1.rotation.set(-cue*0.5+m.mX*0.3+Math.sin(fa-1.6)*0.1*g,m.mY*0.35,Math.sin(t*0.7)*0.05*vivo);h.cuello2.rotation.set(-cue*0.5+m.mX*0.3,m.mY*0.3,0);
  h.head.rotation.set(-cab+m.mX*0.3+cabR*0.3,m.mY*0.35,cabR*0.15+Math.sin(t*0.9)*0.06*vivo);
  h.x_m0.rotation.x=-0.45*m.boca;h.x_c0.rotation.z=Math.sin(t*0.5)*0.06*m.tapa;
  K.boca.material.opacity=m.boca*(0.3+0.08*Math.sin(t*9));K.boca.visible=m.boca>0.05;
  raiz.updateMatrixWorld(true);
  // la tapa corre hasta la nuca y se para derecha detrás de la cabeza, esté como esté el cuello
  raiz.getWorldQuaternion(_aQh);h.head.getWorldQuaternion(_aQp).invert().multiply(_aQh);_aW.set(0,1,0.12).applyQuaternion(_aQp);
  const alza=Math.atan2(0.56,-0.83),meta=Math.atan2(_aW.z,_aW.y);let gt=(meta-alza)%6.2832;if(gt<1)gt+=6.2832;
  h.tapa.rotation.x=clamp(gt,2.2,4.4)*ariSuave(m.tapa)+(m.tapa>0.4?Math.sin(t*21)*0.015:0);h.tapa.position.copy(h.tapa.userData.p).lerp(AHO_NUCA,ariSuave((m.tapa-0.35)/0.65));
  // pelo y velo: caen derechos y se quedan atrás cuando corre
  const pel=ariResorte(R.pel,clamp(-m.va*0.045,-0.7,0)-cabR*0.2,1.3,0.22,dt),vel=ariResorte(R.vel,clamp(-m.va*0.04,-0.55,0),1.1,0.2,dt);
  for(let i=0;i<3;i++){ahoCuelga(K,h["mel"+i],pel*(0.6+0.3*i)+Math.sin(t*1.3-i*0.8)*0.04,Math.sin(t*0.9-i*0.7)*0.05+Math.sin(fa-i)*0.07*g);h["mel"+i].updateMatrixWorld(true);}
  for(let i=0;i<3;i++){ahoCuelga(K,h["velo"+i],vel*(0.5+0.25*i)+Math.sin(t*1.1-i)*0.03-m.rear*0.15,Math.sin(t*0.8-i*0.9)*0.05+Math.sin(fa-1-i)*0.08*g);h["velo"+i].updateMatrixWorld(true);}
  // apoyos
ahoApoyos(e,dt,marcha,largo,K,suelta);
  // piernas
  const qh=_aQh.copy(hi.quaternion),P=hi.position,F=m.ap;
  for(let i=0;i<2;i++){const l=i?"R":"L",lado=i?1:-1;_aT.copy(F[i].p);raiz.worldToLocal(_aT);_aT.y+=0.09;sudLlega(P,qh,h["th"+l],h["kn"+l],h["an"+l],_aT,_aPo.set(lado*0.3,0,-1),1.1,AHO_LIBRE,F[i].on?0.85:0.4);}
  // brazos: desde el pecho; la mano apoyada va a su punto en el suelo, la suelta a lo que diga la pose
  const C=_aC.copy(h.spine.position).applyQuaternion(qh).add(P),qc=_aQc.copy(qh).multiply(h.spine.quaternion);C.add(_aP.copy(h.chest.position).applyQuaternion(qc));qc.multiply(h.chest.quaternion);
  for(let i=0;i<2;i++){
    const l=i?"R":"L",lado=i?1:-1,w=m.pw[2+i]+=((suelta[i]>0.5?0:1)-m.pw[2+i])*(1-Math.exp(-12*dt));
    _aT.copy(F[2+i].p);raiz.worldToLocal(_aT);_aT.y+=K.manoAlto||0.16;
    // suelta: delante del pecho, o donde diga la pose
    _aA.set(lado*0.6,0.7,-0.8);
    if(man&&man[i])_aA.fromArray(man[i]);
    _aT.lerp(_aA,1-w);
    sudLlega(C,qc,h["sh"+l],h["el"+l],h["wr"+l],_aT,_aPo.set(lado*0.6,0,1),1.25,K.manoGira?K.manoGira[lado]:AHO_LIBRE,w);
  }
  MANOJ.mueve(e,dt);
  // bomba reventada: chorro de vapor
  if(m.chorro>0){m.chorro-=dt;h.chest.getWorldPosition(_aW);if(Math.random()<0.5)puff(_aW.x,_aW.y+0.8,_aW.z,2,0xd8d8d0,3,4,8,0.6);}
  if(!a.bomba&&Math.random()<0.05){h.chest.getWorldPosition(_aW);puff(_aW.x,_aW.y+0.8,_aW.z,1,0xc8c8c0,1,2,6,0.5);}
  // buceando: solo se ve el agua que empuja desde abajo
  if((a.acc==="bucea"&&u>H*0.6||a.acc==="asoma")&&Math.random()<0.7)puff(e.x+simRR(-1,1),0.15,e.z+simRR(-1,1),2,0xb8c8be,2,2.4);
  if(a.acc==="chorro"&&u>AHO.chorro.aviso&&Math.random()<0.6){K.boca.getWorldPosition(_aW);puff(_aW.x,_aW.y,_aW.z,3,0x9ab8ac,4,1,8,0.4);}
  // goteo y respiración
  if(vivo&&m.hund<0.5&&Math.random()<0.08)puff(e.x+simRR(-1.5,1.5),simRR(1,3.5),e.z+simRR(-1.5,1.5),1,0x2a3420,0.3,-1,4,0.4);
  if((m.res2=(m.res2??2)-dt)<0&&vivo&&m.hund<0.5){m.res2=2.2+Math.random();const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<40)sfx("burbujas",{v:clamp(1-d/40,0,1)*0.6});}
}
// manos y pies clavados en el suelo; en galope, cada uno a su hora
const pisoCalle=(x,z)=>groundYAt(x,z);
function ahoApoyos(e,dt,marcha,largo,K,suelta){
  const m=e.zm,raiz=K.player,s=e.sc,duty=0.48,groundYAt=AHO_ABAJO.includes(e.aho.acc)?()=>e.y:pisoCalle; // en el fondo del pozo pisa donde está
  const casa=(i,o)=>{const q=AHO_APOYO[i];o.set(q[0],0,q[2]);raiz.localToWorld(o);o.y=groundYAt(o.x,o.z);return o;};
  if(!m.ap||m.hund>0.3){m.ap=[0,1,2,3].map(i=>{const p=casa(i,new THREE.Vector3());return{p,on:true,de:p.clone(),u:1,T:0.3,alto:0,err:0};});if(m.hund>0.3){for(const f of m.ap)f.p.y=groundYAt(f.p.x,f.p.z);}}
  const F=m.ap,ade=Math.cos(m.al||0),adz=Math.sin(m.al||0);
  F.forEach((f,i)=>{
    const h=casa(i,_aL);
    if(i>1&&suelta[i-2]>0.5){f.p.lerp(h,1-Math.exp(-10*dt));f.on=true;f.err=0;return;} // mano en el aire: la pose manda
    if(marcha){
      const ph=(m.fase+AHO_FASE[i])%1;
      if(ph<duty){if(!f.on){f.on=true;ahoPisa(e,f,i);}}
      else{if(f.on){f.on=false;f.de.copy(f.p);}const u=(ph-duty)/(1-duty),k=ariSuave(u),lej=duty*largo*0.5;
        f.p.set(lerp(f.de.x,h.x+ade*lej,k),0,lerp(f.de.z,h.z+adz*lej,k));f.p.y=groundYAt(f.p.x,f.p.z)+AHO_ALTO[i]*s*0.4*Math.sin(Math.PI*u);}
    }else if(!f.on){f.u=Math.min(1,f.u+dt/f.T);const k=ariSuave(f.u);f.p.lerpVectors(f.de,h,k);f.p.y=h.y+f.alto*Math.sin(Math.PI*f.u);if(f.u>=1){f.on=true;ahoPisa(e,f,i,0.5);}}
    f.err=Math.hypot(f.p.x-h.x,f.p.z-h.z);
  });
  if(!marcha&&F.every(f=>f.on)){let b=null;for(const f of F)if(f.err>0.25*s&&(!b||f.err>b.err))b=f;if(b){b.on=false;b.u=0;b.de.copy(b.p);b.T=clamp(0.3-b.err*0.02,0.18,0.3);b.alto=clamp(b.err*0.25,0.2,0.8);}}
}
function ahoPisa(e,f,i,k=1){charcoPie(f.p.x,f.p.y,f.p.z,0,0,0.9+0.6*k,0.35);
  const d=Math.hypot(st.x-f.p.x,st.z-f.p.z);if(d>60)return;const v=k*clamp(1.2-d/60,0,1);
  sfx(i>1?"chapoteo":"pisada",{v:v*(i>1?0.5:0.7),jefe:1});if(i>1)sfx("arrastra",{v});if(Math.random()<0.6)puff(f.p.x,f.p.y+0.1,f.p.z,3,0x2a3420,1.2,0.6);if(i>1&&d<16)ariRetumba(e,0.08*k,16);
}
function ahogadoBorra(e){scene.remove(e.g);}

/* ---- caer ---- se derrumba de lado, se vacía y se hunde en el agua negra ---- */
function ahogadoCae(e){
  const a=e.aho,m=e.zm;if(m.cae)return;m.cae=true;e.g.visible=true;scene.add(e.g);
  a.antes=a.acc;a.acc="muere";a.t=0;a.n=-9;a.preso=null;a.presoId=0;e.hp=0;
  for(const [k,v] of [["muereGigante",1.3],["gorgoteo",2],["chapoteo",2],["tapa",1.4]])arieteOye(k,e.x,e.z,v);AHOV.caidos.push({e,t:0});
}
function ahogadoCaidos(dt){
  for(const c of AHOV.caidos.slice()){
    const e=c.e,ta=c.t;c.t+=dt;
    if(c.t>16){AHOV.caidos.splice(AHOV.caidos.indexOf(c),1);ahogadoBorra(e);continue;}
    if(ta<1.4&&c.t>=1.4){arieteOye("pisada",e.x,e.z,1.6);ariRetumba(e,0.4,35);puff(e.x,0.3,e.z,40,0x2a3420,7,2);}
    e.aho.t=c.t-(enRed?dt:0);ahogadoAnima(e,dt);
  }
  if(started&&!AHOV.pide&&(jefePide()==="ahogado"||[AHO,AHO_POZO].some(G=>Math.hypot(st.x-G.centro.x,st.z-G.centro.z)<G.despierta+80)))ahogadoTrae().catch(()=>{}); // se pide al acercarse
}
// las tapas de alcantarilla del mundo: discos de fierro a ras de suelo (se dibujan una vez)
let AHO_TAPAS=null;
function ahogadoTapas(){
  if(AHO_TAPAS)AHO_TAPAS.agua.visible=EV.e.fase===3&&EV.e.destino==="grieta";
  if(AHO_TAPAS||!started||!EV.g)return;AHO_TAPAS=new THREE.Group();
  const geo=new THREE.CylinderGeometry(0.62,0.62,0.05,20),T=[...new Set([...AHO.tapas,...AHO_POZO.tapas])],mat=new THREE.MeshStandardMaterial({color:0x2a2724,roughness:0.55,metalness:0.6}),aro=new THREE.TorusGeometry(0.66,0.05,6,24).rotateX(Math.PI/2);
  [geo,aro].forEach((g,q)=>{const m=new THREE.InstancedMesh(g,mat,T.length),M=new THREE.Matrix4();T.forEach(([x,z],i)=>m.setMatrixAt(i,M.makeTranslation(x,groundYAt(x,z)+0.03+q*0.01,z)));m.frustumCulled=false;m.receiveShadow=true;AHO_TAPAS.add(m);});
  // con el agua en las alcantarillas, las tapas rebalsan
  const c=AHO_TAPAS.agua=new THREE.InstancedMesh(new THREE.CircleGeometry(2.6,28).rotateX(-Math.PI/2),EV.p.aguaA.material,T.length),M=new THREE.Matrix4();
  T.forEach(([x,z],i)=>c.setMatrixAt(i,M.makeTranslation(x,groundYAt(x,z)+0.025,z)));c.frustumCulled=false;c.visible=false;AHO_TAPAS.add(c);
  scene.add(AHO_TAPAS);
}

/* ---- probarlo: ?jefe=ahogado. En la avenida, frente a la oficina del agua; lo que pase ahí no se guarda ---- */
function ahogadoProbar(){
  if(enRed||!started)return;
  AVZ.prueba="ahogado";ahogadoTrae().catch(()=>{});
  for(const e of enemies.slice())if(e.aho)removeEnemy(e);AHO_SOLO.espera=0;
  st.hp=hpMax();st.en=enMax();st.invuln=2;
  const {x,y,z}=AHO.pruebaEn,b=enMano();respawnAt(x,y,z,Math.atan2(-(AHO.centro.x-x),-(AHO.centro.z-z)));
  if(b){darBotin(b,ARI.prueba);for(const id in CONFIG.municion)if(Object.values(ARMAS).some(w=>w.mun===id&&b.quantity(Object.keys(ARMAS).find(k=>ARMAS[k]===w))>0))darBotin(b,{[id]:CONFIG.municion[id].limite});}
}
Object.assign(JEFX.ahogado,{anima:ahogadoAnima,impacto:ahogadoImpacto,cae:ahogadoCae,caidos:dt=>{ahogadoCaidos(dt);ahogadoTapas();},borra:ahogadoBorra,probar:ahogadoProbar});
