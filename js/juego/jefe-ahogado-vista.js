/* Metrorunners · js/juego/jefe-ahogado-vista.js — el Ahogado en pantalla: cuerpo, sonido, golpes y caída. Cómo se mueve está en jefe-ahogado-anim.js.
   Las reglas están en jefe-ahogado.js; aquí solo se dibuja lo que dice e.aho (acción, tapa, bomba, a quién tiene).
   Se alza sobre los brazos como una ola y arrastra las piernas muertas dentro de su propia piel. Son dos mallas con un mismo esqueleto, 3 veces más grande: la carne con el pelo
   (t_ahogado_carne: tools/blender/jefes/ahogado-carne) y lo duro (t_ahogado: tapa, bomba y caños, tools/blender/jefes/ahogado.py). Las manos las cuelga manos-jefes.js.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AHO_PIEL={grano:4.5,hondo:0.0024,mojado:0.55,herida:0.55,rubor:"-0.22,-0.06,0.12",sangre:0x0d1a1c,pecho:[0,0.93,0.12,0.3,0.018]}; // acabado (jefes-piel.js): empapado, y la bolsa de agua que se mueve
const AHOV={pide:null,geo:null,caidos:[]},AHO_MALLAS=["t_ahogado_carne","t_ahogado"];
// huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Los escribe el taller en tools/blender/jefes/ahogado-huesos.json
// ala: el velo de piel del brazo al costado · mel, pel: pelo de adelante y de atrás · cola: la piel que arrastra, con las piernas adentro
const AHO_HUESOS={hips:[null,0,0.425,0.65],spine:["hips",0,0.725,0.475],chest:["spine",0,1.2,0.3],cuello1:["chest",0,1.827,-0.341],cuello2:["cuello1",-0,1.96,-0.662],head:["cuello2",-0,1.803,-0.856],tapa:["head",-0,1.866,-1.276],x_m0:["head",-0,1.734,-0.86],shR:["chest",0.495,1.629,-0.155],elR:["shR",1.125,1.375,0.325],wrR:["elR",1.175,0.32,-0.875],alaR0:["chest",0.75,1,0.45],alaR1:["alaR0",0.775,0.55,0.65],melR0:["head",0.15,1.878,-0.986],melR1:["melR0",0.168,1.503,-1.001],melR2:["melR1",0.185,1.128,-1.016],melR3:["melR2",0.203,0.753,-1.031],melR4:["melR3",0.22,0.403,-1.046],shL:["chest",-0.495,1.629,-0.155],elL:["shL",-1.125,1.375,0.325],wrL:["elL",-1.175,0.32,-0.875],alaL0:["chest",-0.75,1,0.45],alaL1:["alaL0",-0.775,0.55,0.65],melL0:["head",-0.15,1.878,-0.986],melL1:["melL0",-0.168,1.503,-1.001],melL2:["melL1",-0.185,1.128,-1.016],melL3:["melL2",-0.203,0.753,-1.031],melL4:["melL3",-0.22,0.403,-1.046],pel0:["head",0,1.828,-0.736],pel1:["pel0",0,1.478,-0.721],pel2:["pel1",0,1.103,-0.706],pel3:["pel2",0,0.753,-0.691],cola0:["hips",0,0.325,1],cola1:["cola0",0,0.28,1.45],cola2:["cola1",0,0.235,1.9],cola3:["cola2",0,0.19,2.35],cola4:["cola3",0,0.145,2.8]},AHO_ORI={};
for(const h in AHO_HUESOS)AHO_ORI[h]=AHO_HUESOS[h].slice(1);

function ahogadoTrae(){
  return AHOV.pide||(AHOV.pide=Promise.all(AHO_MALLAS.map(_trajeArchivo)).then(()=>{
    const L=AHO_MALLAS.map(n=>glbGeometry(n)),M=L.map(g=>{const mt=matPiel(g,undefined,undefined,undefined,true);jefePiel(mt,AHO_PIEL);duermeCuida(g,"ahogado");return mt;});
    return Promise.all(L.map(g=>g.userData.lista)).then(()=>{
      const q=new THREE.Group();q.visible=false;AHOV.geo=L;
      L.forEach((g,i)=>{const m=new THREE.SkinnedMesh(g,M[i]);m.bind(new THREE.Skeleton(g.userData.huesos.map(()=>new THREE.Bone())),new THREE.Matrix4());q.add(m);});scene.add(q);
      return prepara(q);});
  }).catch(e=>{AHOV.pide=null;console.warn("ahogado: "+e.message);throw e;}));
}
function ahogadoViste(zm){
  scene.add(zm.g);zm.res={};for(const k of AHO_RES)zm.res[k]={x:0,v:0};
  ahogadoTrae().then(()=>{
    const {raiz,h,o}=jefxEsqueleto(AHO_HUESOS,AHO_ORI),P=[];
    for(const g of AHOV.geo){
      const u=g.userData,m=new THREE.SkinnedMesh(g,matPiel(g));
      m.bind(new THREE.Skeleton(u.huesos.map(n=>h[n]),u.huesos.map(n=>new THREE.Matrix4().makeTranslation(-o[n][0],-o[n][1],-o[n][2]))),new THREE.Matrix4());
      P.push(jefePiel(m.material));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(conLOD(m));
    }
    zm.piel={...P[0],mueve:(...q)=>P.forEach(p=>p.mueve(...q))};ahoBoca2(zm,raiz,h);
  }).catch(()=>{});
}
function ahoBoca2(zm,raiz,h){
    // adentro de la boca: agua negra que brilla apenas cuando abre
    const B=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x7a9a5a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
    B.position.set(0,-0.216,-0.16);B.scale.set(0.24,0.24,1);h.head.add(B);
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
    case"manoI":case"manoD":ahoOye(e,"gorgoteo",1.3);ahoOye(e,"arrastra",1);break;
    case"sacude":ahoOye(e,"gorgoteo",1.6);ahoOye(e,"tapa",1);break;
    case"seva":ahoOye(e,"burbujas",1.2);break;
    case"nada":ahoOye(e,"burbujas",2);break;
    case"suelta":case"salta":ahoOye(e,"chapoteo",2);ahoOye(e,"ruge",0.8);ariRetumba(e,0.3,30);break;
    case"oleaje":ahoOye(e,"gorgoteo",1.8);ahoOye(e,"burbujas",2);break;
    case"borde":ahoOye(e,"chapoteo",1.8);ahoOye(e,"inhalan",1);break;
    case"varado":ahoOye(e,"tapa",1.6);ahoOye(e,"gorgoteo",1.8);ariRetumba(e,0.35,30);break;
    case"repta":ahoOye(e,"arrastra",1.4);break;
    case"raspa":ahoOye(e,"gorgoteo",1.1);break;
    case"tapona":ahoOye(e,"arrastra",1.6);ahoOye(e,"tapa",1);break;
    case"grieta":ahoOye(e,"martillazo",0.8);break;
    case"manotea":ahoOye(e,"gorgoteo",1.6);ahoOye(e,"inhalan",1);ahoOye(e,"tapa",1.2);break;
    case"jala":ahoOye(e,"ruge",1.4);ahoOye(e,"chapoteo",2);break;
  }
}
const _aiV=new THREE.Vector3();
function ahoSalpica(e,x,z){puff(x,0.4,z,40,0xb8c8be,7,6);ahoOye(e,"martillazo",0.9);ahoOye(e,"chapoteo",2);ariRetumba(e,0.5,30);}
function ahogadoImpacto(e,zona){
  const p=e.aho.parte,K=e.zm.K;
  if(p==="tapa"){if(K)K.h.tapa.getWorldPosition(_aiV);else _aiV.set(e.x,3,e.z);puff(_aiV.x,_aiV.y,_aiV.z,5,0xd0c8b0,4,2,12,0.25);ariEmpuje(e.zm,"cab",1);return"clang";}
  if(p==="boca"){if(K)K.h.head.getWorldPosition(_aiV);else _aiV.set(e.x,3,e.z);puff(_aiV.x,_aiV.y,_aiV.z,10,0x3a4a2a,4,3,10,0.45);ariEmpuje(e.zm,"cab",2.4);return"hit";}
  if(p==="bomba"){if(K)K.h.chest.getWorldPosition(_aiV);else _aiV.set(e.x,4,e.z);puff(_aiV.x,_aiV.y+1.4,_aiV.z,6,0xe0e0e0,4,2,12,0.25);ariEmpuje(e.zm,"pec",1);return"clang";}
  ariEmpuje(e.zm,"pec",0.5);return"hit"; // en la carne va solo la sangre (efectos-sangre.js): la nube verde salía del centro del cuerpo y la tapaba
}
// la bomba de la espalda revienta: chorro, vapor y queda colgando
function ahogadoRevienta(e){
  const K=e.zm.K;if(K)K.h.chest.getWorldPosition(_aiV);else _aiV.set(e.x,4,e.z);
  puff(_aiV.x,_aiV.y+1.5,_aiV.z,40,0xd8d8d0,9,6,14,1.2);puff(_aiV.x,_aiV.y+1.5,_aiV.z,25,0x3a4a2a,6,5,10,0.6);ariEmpuje(e.zm,"pec",4);
  arieteOye("pistonazo",e.x,e.z,1.6);arieteOye("clang",e.x,e.z,1.4);arieteOye("gas",e.x,e.z,1.6);e.zm.chorro=4;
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
    const G=e.zm.de&&e.zm.de.baja>0.5?0.75:1.4;if(ta<G&&c.t>=G){arieteOye("pisada",e.x,e.z,1.6);ariRetumba(e,0.4,35);puff(e.x,0.3,e.z,40,0x2a3420,7,2);}
    e.aho.t=c.t-(enRed?dt:0);GOLPE.repone(e);ahogadoAnima(e,dt);GOLPE.empuja(e,dt);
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
  const c=AHO_TAPAS.agua=new THREE.InstancedMesh(new THREE.CircleGeometry(2.6,28).rotateX(-Math.PI/2),EV.p.aguaLisa,T.length),M=new THREE.Matrix4();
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
Object.assign(JEFX.ahogado,{anima:(e,dt)=>ahogadoAnima(e,dt),impacto:ahogadoImpacto,cae:ahogadoCae,caidos:dt=>{ahogadoCaidos(dt);ahogadoTapas();},borra:ahogadoBorra,probar:ahogadoProbar});
