/* Metrorunners · js/juego/filtro-vista.js — «El filtro prestado» en pantalla: el rastro de bengalas, lo que dejó en el subterráneo del Mercado, Elisa, la reja del túnel,
   lo que se le dice a Rubén y, si la dejaron ir, la bengala que algunas noches se ve de lejos. Reglas en filtro.js.
   Elisa es el mismo cuerpo de la intro (CONFIG.gente) con el color apagado, encorvada, con la rosca de la máscara vacía y una bengala en la mano. Atajos: CON_PRUEBA (filtro.js).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const FIL={p:nuevoFiltro(),g:null,dice:0,abrio:false,e:null,ac:"",acT:0,resp:0,cuerpo:null,luz:false};
const FIL_RESP={verdad:"LA VERDAD",no:"QUE NO LA HALLARON",nada:"NO DECIRLE NADA"};
const filVolvio=()=>FIL.p.fase===FIL_F.hecha&&FIL.p.destino==="parar"&&FIL.p.dijo!=="no"; // qué dice su credencial en el tablero de los runners

function filtroEmpezar(){ // la llama conductorEmpezar
  filLimpia(FIL.p);const q=conPide();
  FIL.p=MISR.filtro=q?conPruebaFiltro(q)||nuevoFiltro():nuevoFiltro(!redAjena()&&!jefePide()?GS.load()?.filtro:null);
  Object.assign(FIL,{dice:0,abrio:false,e:null,ac:""});filReja(FIL.p);filCuerpoFuera();
}
function filHace(que,dato){
  if(enRed){misionPide("filtro",que,dato);return;}
  const r=filUsar(FIL.p,players[0],que,dato);if(r)filSuceso({...r,mio:true});
}
function filRed(r){const p=FIL.p,{votos,...q}=r;Object.assign(p,q);p.votos=new Map(votos.map(([id,k])=>[misMio(id),k]));filReja(p);}

/* ---- lo que pasó ---- */
function filSuceso(e){
  const p=FIL.p;if(fpvSuceso(e))return;
  switch(e.t){
    case"rastro":if(p.pl>FIL_P.porton)rubenDice("el_rastro");conductorGuardar();break;
    case"baja":rubenDice("el_baja");toast(teclaVe(CONFIG.sigilo.tecla)+" · CAMINAR SIN RUIDO","#e8dcc0");break;
    case"susto":filRespira(1.6);break;
    case"llegan":rubenDice("el_llegan",true);break;
    case"llave":sfx("recoge");toast("UNA LLAVE · LA ANDABA TRAYENDO ELISA","#e8dcc0",true);filRadio();conductorGuardar();break;
    case"muere":sfx("recoge");toast("UNA LLAVE · LA ANDABA TRAYENDO ELISA","#e8dcc0",true);filRadio();break;
    case"voto":if(enRed&&!e.mio){if(e.primero)toast(misNombre(e.j)+" YA VOTÓ · VOTA AL LADO DE ELISA","#ffe2a8",true);}else if(enRed)toast("VOTASTE · "+FIL_VOTO[e.id][0],"#9dffc9",true);break;
    case"destino":if(e.id==="parar")toast("SU CREDENCIAL VUELVE AL TABLERO","#e8dcc0",true);conductorGuardar();break;
    case"dice":
      rubenDice("el_"+e.id,true);rubenDice("el_llave",true);
      addXP(enRed?e.xp||0:FIL_.xp);sfx("recoge");conductorGuardar();break;
  }
}

// la radio de ella todavía guarda lo último que hablaron: lo encaró por mandar a un novato, y él le dijo dónde
function filRadio(){setTimeout(()=>{sfx("radio");radio("","Ya, Elisa. Sí, fui yo. Es al Templo, por la explanada. Si van a ir igual, vayan... Y si ven a una cabra, me avisas a mí primero.","#c9b48a","LA RADIO DE ELISA");},2600);}

/* ---- el voto ---- */
const FIL_VOTO={ir:["DEJARLA IR","Se va por donde llegaron. Va a seguir prendiendo bengalas, mientras se acuerde."],parar:["DETENERLA","Se queda aquí, y su credencial vuelve al tablero."]};
const filVoto=document.createElement("div");filVoto.id="votoElisa";filVoto.className="votoSala";filVoto.hidden=true;
filVoto.innerHTML="<h3>¿QUÉ HACEMOS CON ELISA?</h3>"+FIL_LADOS.map(k=>"<p><b></b><span>"+FIL_VOTO[k][1]+"</span></p>").join("")+"<small></small>";stage.append(filVoto);
const filVotoTit=[...filVoto.querySelectorAll("b")],filVotoNota=filVoto.querySelector("small");
function filVotoPanel(){
  const p=FIL.p,e=FIL.e,ver=p.fase===FIL_F.decide&&!!e&&filDentro(st)&&Math.hypot(st.x-e.x,st.z-e.z)<9;
  if(filVoto.hidden===ver)filVoto.hidden=!ver;if(!ver)return;
  const V=[...p.votos.values()],n=enRed?red.jugadores.length:1;
  FIL_LADOS.forEach((k,i)=>{const q=V.filter(v=>v===k).length;wT(filVotoTit[i],FIL_VOTO[k][0]+(n>1&&q?" · "+q:""));});
  wT(filVotoNota,n<2?"SE DECIDE UNA SOLA VEZ":V.length?"VOTARON "+V.length+" DE "+n+" · "+Math.ceil(p.votoT)+" S":"VOTA TODA LA SALA · SI EMPATAN, DECIDE "+misNombre(red.jugadores[0].id));
}

/* ---- lo que hay en cada lugar ---- */
function filtroInstalar(){ // una vez, al crear las escenas
  if(!TUNEL.on)return;
  // al lado de ella gana sobre lo que haya para saquear: el punto va con uno
  const G=FIL.g={calle:[],abajo:[],otros:new THREE.Group()},junto=u=>{const e=FIL.e;if(!e||!filDentro(st)||Math.hypot(e.x-st.x,e.z-st.z)>FIL_.calma.r||Math.abs(e.y-st.y)>2)return false;u.x=st.x;u.y=st.y;u.z=st.z;return true;};
  const uso=(si,txt,fn,alt)=>{const u={x:0,y:0,z:0,r:FIL_.calma.r,height:2.4,propia:true,txt:"",fn,alt,si:()=>{if(!si()||!junto(u))return false;u.txt=txt();return true;}};USE.push(u);return u;};
  uso(()=>FIL.p.fase===FIL_F.abajo&&["ronda","prende","mira"].includes(FIL.p.acc)&&FIL.p.hay,()=>FIL.p.traba?"HAY OTRA ENCIMA · PRIMERO FRÉNALA":FIL.p.brusco?"MUY RÁPIDO · RETROCEDE UN POCO":FIL.p.calma>0.85?"TÓCALE LA MANO · ACÉRCATE":"TE ESTÁ ESCUCHANDO · ACÉRCATE DE A POCO",()=>{}).aviso=true;
  fpvInstalar();
  uso(()=>FIL.p.fase===FIL_F.decide,()=>"DEJARLA IR   ·   Q · DETENERLA",()=>filHace("voto","ir"),()=>filHace("voto","parar"));
  const R=CONFIG.ruben,r={x:R.x,y:R.y+0.3,z:R.z,r:R.r,height:2.2,propia:true,mision:true,txt:"",si:()=>{if(FIL.p.fase!==FIL_F.vuelve||esSobreviviente(prog.voc))return false;r.txt="RUBÉN · "+FIL_RESP[FIL_DICE[FIL.dice]]+"   ·   Q · OTRA RESPUESTA";return true;},
    fn:()=>filHace("ruben",FIL_DICE[FIL.dice]),alt:()=>{FIL.dice=(FIL.dice+1)%FIL_DICE.length;}};
  escenas.get("metro-pm01").interactables.push(r);filRejaArma(G);
}
function filRejaArma(G){ // barrotes, marco, cadena y candado; gira en una bisagra al abrirse
  const V=CN_.via,w=2*V.medio,R=CN_.largo+CN_.camara.largo+V.largo-V.reja,L=[],g=G.reja=new THREE.Group(),fi=conMat(0x5a5f60);
  for(let l=0.15;l<w;l+=0.3)L.push([l,V.alto/2,0,0.05,V.alto,0.05]);for(const y of [0.16,1.55,2.95,V.alto-0.1])L.push([w/2,y,0,w,0.09,0.08]);L.push([w/2,V.alto/2,0,0.16,V.alto,0.12]);
  const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),fi,L.length),o=new THREE.Object3D();L.forEach(([x,y,z,a,b,c],i)=>{o.position.set(x,y,z);o.scale.set(a,b,c);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.computeBoundingSphere();g.add(m);
  const c=G.candado=new THREE.Group(),k=(a,b,d,y,z,col)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),conMat(col));q.position.set(w/2+0.02,y,z);c.add(q);};k(0.5,0.06,0.07,1.19,0.09,0x7d8284);k(0.15,0.19,0.08,1.05,0.13,0x9a7c2c);g.add(c);
  g.position.set(conX(V.lado-V.medio),0,conZ(R));scene.add(g);
}
// una bengala en el suelo. n: cuánta vida le queda, de 0 (carbón con una brasa) a 1 (recién prendida) · hacia: a dónde apunta
function filBengala(x,z,y,n,hacia){
  const g=new THREE.Group(),v=new THREE.Mesh(FIL.vara||(FIL.vara=new THREE.CylinderGeometry(0.025,0.025,0.3,8)),conMat(n<0.35?0x3a2622:0x9c2f22)),k=0.5+1.3*n,l=glow(0xff5a34,k,k,0.35+0.6*n);
  v.rotation.z=-Math.PI/2+0.12;v.position.y=0.05;l.position.set(0.17,0.12,0);g.add(v,l);if(n>0.95)g.add(columnaLuz(0xff6a3a,0.16,9,0.4));
  g.rotation.y=-Math.atan2(hacia[1]-z,hacia[0]-x);g.position.set(x,y,z);g.userData={l,k,f:x*7+z};scene.add(g);return g;
}
function filArma(){ // la primera vez que hace falta
  const G=FIL.g,L=FIL_RASTRO,S=filSale(),O=G.otros;G.lista=true;
  L.forEach(([x,z],i)=>{const h=L[i+1]||[filBoca().x+6,filBoca().z+3];G.calle.push(filBengala(x,z,groundYAt(x,z,0.6)+0.01,i===L.length-1?1:0.15+0.6*i/L.length,h));});
  S.forEach(([x,z],i)=>{const h=S[i+1]||[x-4,z-2];G.abajo.push(filBengala(x,z,groundYAt(x,z,i<FIL_.salida.length?MSU.F+0.5:0.3)+0.01,0.8,h));}); // apuntan a la salida
  // en el rincón: rayas y flechas en la pared, y cartuchos de filtro vacíos
  const c=mkCanvas(1024,384),k=c.getContext("2d"),R=aRand(4127);k.lineCap="round";
  const raya=(x0,y0,x1,y1,w)=>{for(let i=0;i<3;i++){k.strokeStyle="rgba(28,24,22,"+(0.35+R()*0.3)+")";k.lineWidth=w*(0.5+R()*0.6);k.beginPath();k.moveTo(x0+R()*5,y0+R()*5);k.lineTo(x1+R()*5,y1+R()*5);k.stroke();}};
  for(let i=0;i<61;i++){const f=i/25|0,q=i%25,x=60+q*24+(q/5|0)*22+f*14,y=40+f*92;if(q%5===4)raya(x-104,y+62,x-8,y+14,7);else raya(x,y+R()*8,x+4,y+66+R()*8,7);}
  for(const [x,y,s] of [[760,90,1],[800,200,1.25],[720,310,1.6]]){raya(x+130*s,y,x,y,11);raya(x,y,x+38*s,y-30*s,11);raya(x,y,x+38*s,y+30*s,11);}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.35),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  const pon=(o,a,b,y)=>{const [x,z]=msMer(a,b);o.position.set(x,MSU.F+y,z);O.add(o);};pon(m,76.4,0.53,1.45);m.rotation.y=-MER.ang;
  for(const [a,b,g] of [[73.5,4.3,0.4],[73.9,4.7,1.9],[77.3,4.4,2.6],[18.8,-8.3,0.9]]){const q=new THREE.Group();for(const [r,h,col,x] of [[0.062,0.05,0x2a2d2c,0],[0.054,0.02,0xc9a24a,0.033],[0.04,0.03,0x15181a,-0.036]]){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),conMat(col));o.rotation.z=Math.PI/2;o.position.x=x;q.add(o);}q.rotation.y=g;pon(q,a,b,0.063);}
  scene.add(O);
}

/* ---- Elisa ---- */
// respira por un filtro que ya no filtra: aire áspero, corto. fuerte: la sobresaltaron
function filRespira(fuerte=1){
  const e=FIL.e;if(!e)return;const v=clamp(1.15-Math.hypot(e.x-st.x,e.z-st.z)/20,0,1)*fuerte;if(v<0.05)return;
  audDesde(e,()=>{_noiseBurst(0.75/fuerte,620,"bandpass",1.6,0.07*v,1150);audLuego(()=>_noiseBurst(1.1/fuerte,900,"bandpass",1.1,0.05*v,380),850/fuerte);});
}
// el mismo material del traje, sin color ni reflectante: ropa gastada, piel ceniza
function filDeslava(K){
  K.player.traverse(o=>{
    if(!o.isMesh||o.userData.des)return;o.userData.des=true;const lista=o.geometry.userData.lista||Promise.resolve();
    lista.then(()=>{const c=m=>{const q=m.clone();q.onBeforeCompile=(s,r)=>{m.onBeforeCompile(s,r);if(s.uniforms.cvBrillo)s.uniforms.cvBrillo={value:0.05};if(s.uniforms.cvBorde)s.uniforms.cvBorde={value:PGLB.borde*0.5};};const k=m.customProgramCacheKey();q.customProgramCacheKey=()=>k+"des";q.color.multiply(new THREE.Color(0x7f8c86));return q;};
      o.material=Array.isArray(o.material)?o.material.map(c):c(o.material);});
  });
}
const FIL_POSE={
  anda:{spRX:-0.24,chRX:-0.2,hdRX:0.12,hdRZ:0.2,shLX:0.8,elL:0.85,shLZ:-0.08,shRX:0.02,elR:0.12,shRZ:0.05},
  mira:{spRX:-0.16,chRX:-0.12,hdRX:0.04,hdRZ:0.3,shLX:1.15,elL:0.55,shLZ:-0.05,shRX:-0.02,elR:0.1,shRZ:0.05},
  suelo:{spRX:-0.42,chRX:-0.35,hdRX:-0.1,hdRZ:0.1,shLX:1.0,elL:0.15,shLZ:0.05,shRX:0.7,elR:0.4,shRZ:-0.05},
  oye:{spRX:-0.3,chRX:-0.16,hdRX:0.02,hdRZ:0.52,shLX:0.7,elL:0.6,shLZ:-0.05,shRX:0.35,elR:0.7,shRZ:0.08},
  mano:{spRX:-0.26,chRX:-0.1,hdRX:0.1,hdRZ:0.4,shLX:0.55,elL:0.6,shLZ:-0.05,shRX:1.7,elR:0.24,shRZ:-0.1},
  brusco:{spRX:0.12,chRX:0.1,hdRX:0.05,hdRZ:-0.1,shLX:1.2,elL:1.1,shLZ:-0.1,shRX:0.9,elR:1.5,shRZ:0.15},
  aviso:{spRX:0.08,chRX:0.12,hdRX:-0.25,hdRZ:0,shLX:0.5,elL:0.5,shLZ:-0.5,shRX:0.5,elR:0.5,shRZ:0.5},
  pelea:{spRX:-0.3,chRX:-0.2,hdRX:0.25,hdRZ:0,shLX:0.9,elL:0.9,shLZ:-0.2,shRX:1.2,elR:0.8,shRZ:0.1},
  golpe:{spRX:-0.45,chRX:-0.3,hdRX:0.3,hdRZ:0,shLX:0.6,elL:0.9,shLZ:-0.2,shRX:2.1,elR:0.35,shRZ:-0.1},
  fin:{spRX:-0.3,chRX:-0.35,hdRX:-0.45,hdRZ:0.08,shLX:0.1,elL:0.1,shLZ:-0.1,shRX:0.1,elR:0.1,shRZ:0.1}};
const FIL_ACC={ronda:"anda",va:"anda",prende:"suelo",mira:"mira",quieta:"mira",aviso:"aviso",defiende:"pelea",zarpa:"golpe",parar:"fin"},_filIn={ix:0,iz:0};
function filAnima(e,dt){
  const m=e.zm;if(!m)return;
  if(!m.K){const K=m.K=iniciarPose(crearCuerpo(INT_CUERPO[introElenco().lider]));scene.add(K.player);m.s=Object.assign(nuevoEstado(),{onGround:true});m.pos={x:e.x,y:e.y,z:e.z};m.px=e.x;m.pz=e.z;m.P={};K.gunM.scale.setScalar(1e-4);
    trajePone(K,2).then(()=>filDeslava(K));m.beng=introBengala();scene.add(m.beng);}
  const K=m.K,s=m.s,p=m.pos,acc=e.acc||FIL.p.acc,vx=dt>0?(e.x-m.px)/dt:0,vz=dt>0?(e.z-m.pz)/dt:0,k=Math.min(1,8*dt);m.px=e.x;m.pz=e.z;
  K.player.visible=e.g.visible!==false;K.gunM.scale.setScalar(1e-4);
  s.vx+=(clamp(vx,-5,5)-s.vx)*k;s.vz+=(clamp(vz,-5,5)-s.vz)*k;s.x=p.x=e.x;s.y=p.y=e.y;s.z=p.z=e.z;s.face=e.g.rotation.y;const hv=Math.hypot(s.vx,s.vz);s.camina=hv<2.4;_filIn.iz=hv>0.3?1:0;
  // de rodillas: al prender una y cuando la detienen. K.rea la acomoda junto a alguien tendido; con este punto queda donde está
  const F=s.face,rod=acc==="prende"||acc==="parar",fx=-Math.sin(F),fz=-Math.cos(F),h=F+Math.PI/2;
  K.rea=rod?{p:{x:e.x+fx*CAI_.lado+Math.sin(h)*CAI_.pecho,z:e.z+fz*CAI_.lado+Math.cos(h)*CAI_.pecho},face:h}:null;
  const cal=FIL.p.calma,oye=acc==="mira"&&FIL.p.hay,Q=FIL_POSE[oye?FIL.p.brusco?"brusco":cal>0.7?"mano":cal>0.3?"oye":"mira":acc==="quieta"&&FIL.acT<5?"mano":FIL_ACC[acc]||"anda"],t=performance.now()/1000,G=K.gesto||(K.gesto={para:true,w:1,P:m.P});
  for(const n in Q)m.P[n]=(m.P[n]??Q[n])+(Q[n]-(m.P[n]??Q[n]))*Math.min(1,(acc==="zarpa"?9:3.5)*dt);G.P={...m.P,chRX:m.P.chRX+0.035*Math.sin(t*2.1),hdRZ:m.P.hdRZ+0.04*Math.sin(t*0.7)};
  animarCuerpo(s,K,dt,_filIn,p,false);
  // la bengala va en la mano izquierda
  const B=m.beng;B.visible=K.player.visible;K.armL.wr.updateWorldMatrix(true,false);
  if(acc==="parar"&&FIL.acT>1.2){B.position.lerp(_filV.set(e.x+fx*0.55,e.y+0.05,e.z+fz*0.55),Math.min(1,6*dt));B.userData.luz.material.opacity=Math.max(0,0.95-(FIL.acT-1.6)/2.4);B.children[2].material.opacity=B.userData.luz.material.opacity;}
  else{B.position.setFromMatrixPosition(K.armL.wr.matrixWorld);B.position.y-=0.06;B.rotation.set(-0.9,F,0);}
  B.userData.luz.scale.setScalar(1.2*(0.85+0.25*Math.sin(t*37)*Math.sin(t*23)));
}
const _filV=new THREE.Vector3();
function filBorra(e){const m=e.zm;if(!m||!m.K)return;scene.remove(m.K.player,m.beng);m.K=null;}
function filCuerpoFuera(){if(FIL.cuerpo){scene.remove(FIL.cuerpo.K.player);FIL.cuerpo=null;}}
// queda tendida en el lugar mientras haya alguien cerca
function filCae(e){const m=e.zm;if(!m||!m.K)return;filCuerpoFuera();scene.remove(m.beng);m.K.rea=null;m.K.gesto=null;Object.assign(m.s,{inmovil:true,arrastra:false,vx:0,vz:0});FIL.cuerpo={K:m.K,s:m.s,pos:{...m.pos},t:0};m.K=null;}
function filCaidos(dt){const c=FIL.cuerpo;if(!c)return;if((c.t+=dt)<6)animarCuerpo(c.s,c.K,dt,{ix:0,iz:0},c.pos,false);if(c.t>12&&Math.hypot(c.pos.x-st.x,c.pos.z-st.z)>75)filCuerpoFuera();}
Object.assign(JEFX.elisa,{anima:filAnima,cae:filCae,caidos:filCaidos,borra:filBorra});

/* ---- un cuadro (lo llama el bucle) ---- */
function updFiltro(dt){
  const G=FIL.g;if(!started||!G)return;
  const p=FIL.p,F=FIL_F,metro=enMetro(players[0]),abajo=!metro&&filDentro(st);
  if(!enRed&&!paused){filAbre(p,AVZ.a,EV.e,LIN.p);for(const e of filPaso(p,dt,players))filSuceso(e);filReja(p);}
  FIL.e=enRed?enemies.find(e=>e.jx==="elisa"&&e.hp>0)||null:p.el;
  if(FIL.ac!==p.acc){FIL.ac=p.acc;FIL.acT=0;if(p.acc==="aviso"&&FIL.e){filRespira(1.6);const v=clamp(1.1-Math.hypot(FIL.e.x-st.x,FIL.e.z-st.z)/26,0,1);audDesde(FIL.e,()=>_noiseBurst(1.1,240,"lowpass",0.8,0.16*v,90));}}FIL.acT+=dt;
  if(p.abierta&&!FIL.abrio&&RUBEN_RADIO.inicio<=0){FIL.abrio=true;rubenAsigna();}
  filVotoPanel();
  // Rubén pregunta cuando alguien llega a su lado; y por radio, cuando la ven por primera vez, sin saber cómo está
  if(p.fase===F.vuelve&&metro&&Math.hypot(st.x-CONFIG.ruben.x,st.z-CONFIG.ruben.z)<5&&!esSobreviviente(prog.voc))rubenDice("el_pregunta");
  if(FIL.e&&abajo&&p.fase===F.abajo&&p.acc==="mira"&&Math.hypot(FIL.e.x-st.x,FIL.e.z-st.z)<8)rubenDice("el_ve");
  updFiltroPlaza(dt);fpvPoses(dt);
  const tun=!metro&&conDentro(st);G.reja.visible=tun;
  if(tun){const a=p.fase===F.hecha?1.35:0;G.reja.rotation.y+=(a-G.reja.rotation.y)*Math.min(1,2*dt);G.candado.visible=!a;}
  if(metro||!p.abierta){if(FIL.luz){INT_LUZ.on=FIL.luz=false;}if(G.lista){for(const b of [...G.calle,...G.abajo])b.visible=false;if(G.lejos)G.lejos.visible=false;}return;}
  if(!G.lista)filArma();
  const t=performance.now()/1000,apaga=p.destino==="parar"&&p.fase>=F.vuelve,bri=b=>{const u=b.userData,q=u.k*(0.88+0.12*Math.sin(t*17+u.f)*Math.sin(t*11.3+u.f));u.l.scale.set(q,q,1);};
  G.calle.forEach((b,i)=>{b.visible=p.fase<F.vuelve&&Math.hypot(b.position.x-st.x,b.position.z-st.z)<170;if(b.visible){bri(b);fpvPinta(b,i);}});
  const cerca=Math.hypot(st.x-350,st.z+263)<75;G.otros.visible=cerca;let lz=null,ld=26;
  for(const b of G.abajo){b.visible=cerca;if(!cerca)continue;b.userData.l.visible=!apaga;if(apaga)continue;bri(b);const d=Math.hypot(b.position.x-st.x,b.position.z-st.z);if(d<ld){ld=d;lz=b;}}
  // la última luz del mapa se la lleva su bengala o, si no está cerca, la del suelo más próxima
  const e=FIL.e,K=e&&e.zm&&e.zm.K,B=K&&K.player.visible&&p.acc!=="parar"&&Math.hypot(e.x-st.x,e.z-st.z)<28?e.zm.beng:lz;
  if(abajo&&B&&!introActiva(INT.p)){FIL.luz=true;Object.assign(INT_LUZ,{on:true,x:B.position.x,y:B.position.y+0.35,z:B.position.z,k:B===lz?0.4:0.6});}else{const q=!abajo&&p.fase<=F.abajo&&!introActiva(INT.p)?fpvLuz():null;if(q){FIL.luz=true;Object.assign(INT_LUZ,{on:true,...q});}else if(FIL.luz)INT_LUZ.on=FIL.luz=false;}
  if(e&&abajo&&!paused&&(FIL.resp-=dt)<0){FIL.resp=p.hay?3.4+p.calma:2.6;if(p.hay&&p.calma>0.35)setTimeout(()=>_noiseBurst(1.2,760,"bandpass",1.4,0.03+0.05*p.calma,420),1500); // la tuya contesta, y van quedando parejas
    filRespira(p.acc==="defiende"?1.4:1);}
  filLejana(p,abajo);
}
// si la dejaron ir: algunas noches, de lejos, una bengala en la ruta hacia PM-01. Sale de la hora, así todos ven la misma, y se apaga cuando alguien se acerca
function filLejana(p,abajo){
  const G=FIL.g,L=FIL_.lejana,h=((CICLO.ahora()%24)+24)%24;let q=null;
  if(p.destino==="ir"&&p.fase>=FIL_F.vuelve&&!p.el&&!abajo&&CICLO.en(h).noche>0.6){
    const n=Math.floor(h),r=aRand(700+n);
    if(r()<L.noches){let m=L.max;FIL_RASTRO.forEach(([x,z],i)=>{if(aRand(n*97+i)()>0.25)return;const d=Math.hypot(x-st.x,z-st.z);if(d>L.min&&d<m){m=d;q=[x,z];}});}
  }
  if(!G.lejos){if(!q)return;const g=G.lejos=new THREE.Group();g.add(glow(0xff5a34,3.2,3.2,0.95),columnaLuz(0xff6a3a,0.2,10,0.45));g.children[0].position.y=0.3;scene.add(g);}
  G.lejos.visible=!!q;if(q){G.lejos.position.set(q[0],groundYAt(q[0],q[1],0.6),q[1]);const k=3.2*(0.85+0.15*Math.sin(performance.now()/53));G.lejos.children[0].scale.set(k,k,1);}
}
