// Rescates de la médica y el mecánico, con las reglas del servidor en el Maipú real (sin navegador).
// Uso: node tests/rescates.js   (parte de npm run test:rapido). Con dos navegadores: node tests/red-rescates.js
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, f) => { let r; try { r = evaluar(`(()=>{${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n').slice(1, 3).join(' ') }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} rescates.${n} ${JSON.stringify(r)}`); };
evaluar(`redServidor();
  var ARMA=(x,z)=>{for(const u of DUS)if(duDist(u,x,z)<45&&u.st!==2){u.st=1;while(!stepDU(u,performance.now(),1e9));}};
  for(const o in RSC_.quienes){ARMA(RSC_.quienes[o].x,RSC_.quienes[o].z);for(const q of RSC_.quienes[o].pistas||[])ARMA(q.x,q.z);}
  var w,js,sala=(n=1,g)=>{w=redMundoNuevo(g);js=Array.from({length:n},(_,i)=>Object.assign(crearJugador(i+1),{usos:[],golpes:[],zonas:[],tiros:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0,0],arm:armGuardado(),caida:null,caidas:0}));return js;},
  en=(j,x,y,z,pm=false)=>Object.assign(j.st,{x,y,z,vx:0,vy:0,vz:0,pm,onGround:true,hp:1e5,inmovil:false}),
  alLado=(j,o)=>{const q=w.mis.resc.q[o];en(j,q.x+1,q.y,q.z);},
  paso=(s=0.05)=>{const L=[];for(let t=0;t<s-1e-6;t+=0.05){redPasoMisiones(w,js,0.05);L.push(...w.mis.ev.splice(0).map(e=>[e[0],e[1].t,e[1].o].join(":")));}return L;},
  habla=(j,o)=>{j.usos.push(["resc","habla",o]);return paso();},
  mata=()=>{w.enemigos.length=0;for(const o in w.mis.resc.q)w.mis.resc.q[o].nOla=99;}, // y no viene otra tanda
  decide=(j,k)=>{j.usos.push(["resc","adios",k]);return paso();},
  // la vuelta de Catalina: su sala, el pasillo, la losa caída, la escala hasta las comidas, la mecánica, el patio y la calle
  VUELTA=[[-38.5,19.9,-124.2],[-49.5,19.9,-123.5],[-49.5,19.9,-119.5],[-66,19.9,-119.5],[-66,19.9,-109.9],[-63.6,19.9,-109.9],[-56.8,16.4,-109.9],[-55.5,16.4,-112],[-66,16.4,-117],[-66,16.4,-119.5],[-28,16.4,-119.5],[-28,16.4,-97.5],[-33,14.6,-97.5],[-28,12.9,-97.5],[-33,11.1,-97.5],[-28,9.4,-97.5],[-33,7.1,-97.5],[-28,4.9,-97.5],[-28,4.9,-118],[-39,4.9,-118],[-49,0.15,-118],[-28,0.15,-114],[-10,0,-110],[56,0,-110],[56,0,-57],[RESC_PM.x,0,RESC_PM.z]],
  // libre de pie en (x,z): como la física, sube escalones de hasta 35 cm y pasa por las puertas (se abren)
  pisa=(x,z,y0=0.5)=>{const y=groundYAt(x,z,y0);return !qBoxes(x-.35,x+.35,z-.35,z+.35).some(b=>!b.pu&&x+.35>b.x0&&x-.35<b.x1&&z+.35>b.z0&&z-.35<b.z1&&b.y1>y+.35&&b.y0<y+1.75);};`);

// (a) cada uno está en un lugar donde se puede estar de pie, y se llega caminando hasta la calle por donde salen las Pesadillas
prueba('lugares', `const R={};let ok=true;for(const o of ["mecanico"]){const q=RSC_.quienes[o],H=0.4,k=(i,j)=>i+","+j,V=new Set([k(0,0)]),F=[[0,0]],n=Math.ceil(80/H);
    for(let a=0;a<F.length;a++){const [i,j]=F[a];for(const [p,s] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+p,v=j+s;if(Math.abs(u)>n||Math.abs(v)>n||V.has(k(u,v))||!pisa(q.x+u*H,q.z+v*H,q.y+0.5))continue;V.add(k(u,v));F.push([u,v]);}}
    const llega=q.sale.map(([x,z])=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(V.has(k(Math.round((x-q.x)/H)+i,Math.round((z-q.z)/H)+j)))return true;return false;}),lejos=F.reduce((m,[i,j])=>Math.max(m,Math.hypot(i,j)*H),0);
    R[o]={pisa:pisa(q.x,q.z,q.y+0.5),llega,y:[q.y,groundYAt(q.x,q.z,q.y+0.5)],lejos:Math.round(lejos),aPM:Math.round(Math.hypot(q.x-RESC_PM.x,q.z-RESC_PM.z))};
    ok=ok&&R[o].pisa&&llega.every(Boolean)&&Math.abs(q.y-R[o].y[1])<0.2&&lejos>55;}return{ok,R};`);
// (a2) Catalina, en alto: ella, su paciente, por donde llegan y cada una de las del camino caben de pie en su piso; a cada pista se llega con la mano; y desde la calle no se la ve
prueba('lugaresDeCatalina', `const C=RSC_.quienes.medica,libre=(x,y,z)=>{const g=groundYAt(x,z,y);return Math.abs(g-y)<0.2&&!eOverlap({r:0.4,h:1.8,y:g},x,z);},mal=[];
  if(!libre(C.x,C.y,C.z))mal.push("ella");for(const [x,z,y] of C.sale)if(!libre(x,y,z))mal.push(["sale",x,z]);for(const [t,x,y,z] of [...C.guardia,...C.vuelta])if(!libre(x,y,z))mal.push([t,x,y,z]);
  for(const q of C.pistas){let n=0;for(let a=0;a<24;a++){const x=q.x+Math.cos(a/24*6.283)*1.2,z=q.z+Math.sin(a/24*6.283)*1.2;if(libre(x,0.17,z)&&!tapado(x,1.7,z,q.x+(x-q.x)*0.15,q.y+0.15,q.z+(z-q.z)*0.15))n++;}if(n<3)mal.push([q.id,n]);}
  let ve=0;for(let a=0;a<360;a+=3)for(const d of [20,40,70])if(!tapado(C.x+Math.cos(a*0.01745)*d,1.7,C.z+Math.sin(a*0.01745)*d,C.x,C.y+1,C.z))ve++;
  const [zx,zz,zr]=C.zona,fuera=[C,...C.pistas].filter(q=>Math.hypot(q.x-zx,q.z-zz)>zr).length;return{ok:!mal.length&&!ve&&!fuera,mal,ve,fuera,aPM:Math.round(Math.hypot(C.x-RESC_PM.x,C.z-RESC_PM.z))};`);
// (a3) el rastro: cada pista se lee una vez para todos, también saltándose las otras; sin marca hasta verla; con una pared al medio no cuenta; Rubén ayuda si nadie avanza
prueba('rastro', `sala(2);const [a,b]=js,R=w.mis.resc,r={},lee=(j,id)=>{const q=RSC_.quienes.medica.pistas.find(q=>q.id===id);en(j,q.x+1,0.17,q.z);j.usos.push(["resc","pista",id]);return paso().join();},tab=()=>tableroLista(w.alijo,w.mis).find(q=>q.id==="r:medica");en(b,400,0,400);en(a,300,0,300);
  r.donde=tab().donde;r.e0=rescEtapa(R,"medica");r.farm=lee(a,"farmacia");r.otra=lee(a,"farmacia");r.pist=R.r.medica.pistas.join();r.esc=lee(a,"escala");r.e3=rescEtapa(R,"medica");r.lejos=(a.usos.push(["resc","pista","teatro"],["resc","pista","__proto__"],["resc","pista",{}]),paso().join());
  en(a,-20,0.17,-150);R.r.medica.t=0;r.atasco=paso(RSC_.atasco+1).filter(t=>/atasco/.test(t)).length;en(a,300,0,300);R.r.medica.t=0;r.sin=paso(RSC_.atasco+1).filter(t=>/atasco/.test(t)).length;
  en(a,-39.5,0.17,-124.2);paso(1);r.abajo=R.r.medica.vista;en(a,-39.5,19.9,-119);paso(1);r.muro=R.r.medica.vista;en(a,-44,19.9,-123.6);r.ve=paso(1).filter(t=>/vista/.test(t)).join();r.donde2=!!tab().donde;
  return{ok:r.donde===null&&!r.e0&&r.farm==="resc:pista:medica"&&r.otra===r.farm&&r.pist==="farmacia"&&r.e3===3&&r.esc===r.farm&&!r.lejos&&r.atasco===1&&!r.sin&&!r.abajo&&!r.muro&&r.ve==="resc:vista:medica"&&r.donde2,r};`);
// (a4) las del camino salen con alguien cerca y en su piso, más juntas arriba; con más gente salen más; las que caen no vuelven; en el duelo y con ella en casa, ninguna
prueba('guardia', `const C=RSC_.quienes.medica,r={},cuenta=(n,x,y,z)=>{sala(n);for(const j of js)en(j,x,y,z);paso(1.2);return w.enemigos.length;};
  r.farm=cuenta(1,-15,0.17,-161);r.alto1=cuenta(1,-49.5,19.9,-124);const ys=w.enemigos.map(e=>Math.round(e.y));r.solo19=ys.filter(y=>y===20).length;r.ys=ys.join();for(const e of w.enemigos)e.hp=0;w.enemigos.length=0;paso(5);r.vuelven=w.enemigos.length;r.alto3=cuenta(3,-49.5,19.9,-124);
  r.nivel=w.enemigos.every(e=>e.lvl===1);sala(1,{alijo:{stock:{},gente:["medica"]}});en(js[0],-49.5,19.9,-124);paso(1.2);r.casa=w.enemigos.length;
  // de vuelta con ella detrás: salen las de la vuelta y no las otras; la que cae no se repite
  sala(1);const Q=w.mis.resc.q.medica,n=()=>w.enemigos.filter(e=>Math.abs(e.y-16.4)<1).length;en(js[0],-56.8,19.9,-109.9);paso(1.2);r.antes=n();for(const e of w.enemigos)e.hp=0;w.enemigos.length=0;Q.f=RESC_FASE.sigue;Q.de=js[0].id;[Q.x,Q.y,Q.z]=[-56,19.9,-110];paso(1.2);r.vuelta=w.enemigos.map(e=>[Math.round(e.x),Math.round(e.y)].join(":")).join();for(const e of w.enemigos)e.hp=0;w.enemigos.length=0;paso(3);r.otraVez=w.enemigos.length;
  return{ok:/-62:16/.test(r.vuelta)&&!/-53:20/.test(r.vuelta)&&!r.otraVez&&r.farm>=1&&r.solo19>=3&&!r.vuelven&&r.alto3>r.alto1&&r.nivel&&!r.casa,r};`);
// recién llegada, los jefes de la noche esperan a que todos entren con ella, o un rato si nadie entra; en una partida cargada con ella en casa, no
// con la torre médica despierta nadie más aparece, y los que andaban sueltos se van
prueba('unJefeALaVezEnLaTorre', `sala(1); js[0].prog.lvl = 9; w.mis.resc.q.medica.f = RESC_FASE.casa; w.mis.resc.q.medica.recien = 0; const r = {}; redEnMundo(w, js, () => { misionesPoner(w, 0.05); r.antes = jefesEsperan(); const h = spawnZombieAt('horapunta', 0, 40, { lvl: 5, forzar: true }), t = tendidoLlega(true); MISR.torre.fase = 1; r.con = jefesEsperan(); w.hora = 19; w.ten = {}; w.hor = {}; horaPuntaPaso(0.05); w.hora = 1; tendidoNoche(0.05); r.va = [h.pes.vete, t && t.ten.acc, w.ten.ya, w.hor.ya]; MISR.torre.fase = 2; r.despues = jefesEsperan(); }); return { ok: !r.antes && r.con && !r.despues && r.va.join() === 'true,seva,true,true', r };`);
prueba('jefesNoLeCortanLaPalabra', `const r=[],J=()=>{const m=redMundo;redMundo=w;try{return jefesEsperan();}finally{redMundo=m;}},Q=()=>w.mis.resc.q.medica,llega=()=>{sala(2);const q=Q();q.f=RESC_FASE.sigue;q.de=js[0].id;q.x=RESC_PM.x;q.y=0;q.z=RESC_PM.z;en(js[0],RESC_PM.x,0,RESC_PM.z);en(js[1],RESC_PM.x+5,0,RESC_PM.z);r.push(J());paso(0.2);r.push(q.f,J());};
  llega();js[0].st.pm=true;paso(0.2);r.push(J());js[1].st.pm=true;paso(0.2);r.push(J());llega();paso(RSC_.jefesTras+1);r.push(J());sala(1,{alijo:{stock:{},gente:["medica"]}});en(js[0],0,0,0);paso(0.2);r.push(J());
  return{ok:r.join()==="true,3,true,true,false,true,3,true,false,false",r};`);
// (a5) se guarda y vuelve igual; lo que no existe se descarta; las partidas de antes parten sin pistas
prueba('rastroGuardado', `const g=x=>rescGuardado(misionesNuevas(x).resc);const r=[g({resc:{medica:{pistas:["escala","no","farmacia"],vista:true}}}),g({}),g({resc:7}),g({resc:{medica:{pistas:"x"}}}),g({resc:{__proto__:{},medica:null}})].map(q=>JSON.stringify(q)),v='{"medica":{"pistas":[],"vista":false}}';
  return{ok:r[0]==='{"medica":{"pistas":["farmacia","escala"],"vista":true}}'&&r.slice(1).every(q=>q===v),r};`);
// (b) entero: hablarle trae la oleada; al botarla lo sigue, camina hasta la escotilla y abre su tienda para todos, una sola vez
prueba('enteroYCompartido', `const R={};let ok=true;sala(2);const [a,b]=js;en(b,50,0,-40);for(const o in RSC_.quienes){alLado(a,o);const q=w.mis.resc.q[o],e1=habla(a,o),n=q.ola.length,antes=w.alijo.gente.includes(o),no=habla(a,o).length;mata();const e2=paso();let ad="";if(o==="medica"){ad=[e2.pop(),...decide(a,"hora")].join();e2.push(...paso(RSC_.quienes.medica.adios.hora.dura+0.2));}
    const L=[],V=o==="medica"?VUELTA:[[q.x+1,0,q.z],[RESC_PM.x,0,RESC_PM.z]],T=[];let max=0;for(let k=1;k<V.length;k++){const A=V[k-1],B=V[k],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])/0.4));for(let i=1;i<=n;i++)T.push(A.map((v,h)=>v+(B[h]-v)*i/n));}
    for(const t of T){en(a,...t);L.push(...paso(0.1));w.enemigos.length=0;max=Math.max(max,q.f===2?Math.hypot(q.x-a.st.x,q.z-a.st.z):0);}
    L.push(...paso(6));R[o]={fin:[q.f,q.x,q.y,q.z,q.de,q.agacha,q.miedo,q.rastro.length],e1,n,e2,L,max:+max.toFixed(1)};ok=ok&&(o!=="medica"||ad==="resc:adios:medica,resc:voto:medica,resc:trato:medica")&&e1.join()==="resc:encuentra:"+o&&n===(RSC_.quienes[o].n||RSC_.quienes[o].olas[0].tipos.length)+(RSC_.quienes[o].porJugador??RSC_.porJugador)&&!antes&&!no&&e2.join()==="resc:libre:"+o&&L.includes("ciclo:rescate:"+o)&&L.filter(t=>/llega/.test(t)).length===1&&!L.some(t=>/queda/.test(t))&&w.alijo.gente.includes(o)&&max<12;}
  const xp=[a,b].map(j=>j.prog.lvl*1e6+j.prog.xp);alLado(a,"medica");const otra=habla(a,"medica").length;return{ok:ok&&xp.every(x=>x>1e6)&&!otra,R,xp,otra};`);
// (b2) lo que se decide con el paciente de Catalina: solo votan los que están con ella, manda la mayoría, trae su maletín solo si la dejaron terminar, y queda guardado
prueba('despedida', `const r={},C=RSC_.quienes.medica.adios,arma=n=>{sala(n);for(const j of js)alLado(j,"medica");habla(js[0],"medica");mata();r.ola=paso().join();return w.mis.resc.q.medica;};
  let q=arma(3);const [a,b,c]=js;r.nadie=paso(30).length+':'+q.f;r.raro=[decide(a,"otra"),decide(a,"__proto__")].flat().length;en(c,60,0,-40);r.lejos=decide(c,"aire").length;alLado(c,"medica");
  r.uno=decide(a,"aire").join();r.dos=decide(b,"hora").join();r.tres=decide(c,"hora").join();r.trato=q.trato;r.tarde=decide(a,"aire").length;r.antes=paso(C.hora.dura-1).length;r.parte=paso(1.2).join();r.sigue=q.f;
  const A=w.alijo;A.stock={};r.trae=JSON.stringify(rescTrae(w.mis.resc,A,"medica"))===JSON.stringify(C.hora.da)&&A.stock.medkit===C.hora.da.medkit;
  r.guarda=nuevoRescate(JSON.parse(JSON.stringify(rescGuardado(w.mis.resc)))).r.medica.trato;
  q=arma(2);decide(js[0],"aire");r.espera=q.trato;r.vence=paso(C.voto+0.2).join();r.aire=q.trato;A.stock={};w.alijo.stock={};r.nada=rescTrae(w.mis.resc,w.alijo,"medica");paso(C.aire.dura+0.2);
  q=arma(1);en(js[0],400,0,400);r.solo=paso(RSC_.solo+1).join()+q.f;
  return{ok:r.ola==="resc:adios:medica"&&r.nadie==="0:4"&&!r.raro&&!r.lejos&&r.uno==="resc:voto:medica"&&r.dos==="resc:voto:medica"&&r.tres==="resc:voto:medica,resc:trato:medica"&&r.trato==="hora"&&!r.tarde&&!r.antes&&r.parte==="resc:libre:medica"&&r.sigue===2&&r.trae&&r.guarda==="hora"&&!r.espera&&r.vence==="resc:trato:medica"&&r.aire==="aire"&&r.nada===null,r};`);
// (c) se asusta con una Pesadilla encima, espera si se lo piden, cambia de guía y queda atrás si su guía se va lejos o baja sin él
prueba('escolta', `sala(2);const [a,b]=js,o="mecanico",q=w.mis.resc.q[o],r={};alLado(a,o);habla(a,o);mata();paso();r.guia=q.de===a.id;
  en(a,q.x-15,q.y,q.z);const z=redEnMundo(w,js,()=>spawnZombieAt("apretados",q.x+1.5,q.z,{lvl:1,y:q.y,forzar:true}));const x0=q.x;paso(2);r.miedo=q.agacha&&q.x===x0;mata();paso(4);r.sigue=Math.hypot(q.x-a.st.x,q.z-a.st.z)<4;
  alLado(a,o);r.espera=habla(a,o).join();const x1=q.x;en(a,q.x-9,q.y,q.z);paso(2);r.quieto=q.x===x1;alLado(b,o);r.otro=habla(b,o).join()+q.de;en(b,q.x+80,q.y,q.z);r.lejos=paso().join();r.suelto=q.de===null;
  alLado(a,o);habla(a,o);en(a,48,-6.4,-55,true);r.baja=paso().join();r.f=q.f;return{ok:r.guia&&r.miedo&&r.sigue&&r.espera==="resc:queda:"+o&&r.quieto&&r.otro==="resc:sigue:"+o+b.id&&r.lejos==="resc:queda:"+o&&r.suelto&&r.baja==="resc:queda:"+o&&r.f===2,r};`);
// (c2) las máquinas de Nacho: solo con la oleada andando y al lado del tablero; una a la vez; la cámara no se cierra vacía ni con gente adentro; cerrada, tapa el paso, da experiencia, y no se vuelve a usar. En otra sala sigue abierta
prueba('maquinas', `sala(2);const [a,b]=js,q=w.mis.resc.q.mecanico,r={},ir=(j,A,B)=>{const [x,z]=msMer(A,B);en(j,x,MSU.F,z);},usa=(id,lejos)=>{if(!lejos)ir(a,...RMQ_.lista[id].boton);a.usos.push(["resc","maquina",id]);redPasoMisiones(w,js,0.05);return w.mis.ev.splice(0).filter(e=>/maq/.test(e[1].t)).map(e=>e[1].t+":"+(e[1].id??e[1].n)).join();},nace=(A,B)=>{const [x,z]=msMer(A,B);const e=redEnMundo(w,js,()=>spawnZombieAt("apretados",x,z,{lvl:1,y:MSU.F,forzar:true}));q.ola.push(e);return e;};
  ir(b,40,46);r.antes=usa("bombas");alLado(a,"mecanico");habla(a,"mecanico");r.lejos=(ir(a,40,46),usa("bombas",1));r.raro=(ir(a,...RMQ_.lista.frio.boton),a.usos.push(["resc","maquina","__proto__"],["resc","maquina",{}],["resc","maquina"]),paso().length);
  r.bom=usa("bombas");r.dos=usa("bombas");r.frio=usa("frio");r.una=[q.maq.en,q.maq.enf.bombas>0].join();r.vacia=usa("frio");const e1=nace(16.5,53),e2=nace(15.5,54),e3=nace(30,46);ir(b,17,52);r.gente=usa("frio");ir(b,40,46);const xp=a.prog.xp+a.prog.lvl*1e6;r.cierra=usa("frio");r.quedan=[w.enemigos.includes(e1),w.enemigos.includes(e2),w.enemigos.includes(e3)].join();r.xp=a.prog.xp+a.prog.lvl*1e6>xp;r.otra=usa("frio");
  const [px,pz]=msMer(16.2,49.07),tapa=()=>redEnMundo(w,js,()=>misionesPoner(w,0.05)||eOverlap({r:0.4,h:1.8,y:MSU.F},px,pz))?1:0;r.tapa=tapa();const w1=w;sala();paso();r.nueva=tapa();w=w1;js=[a,b];paso();r.vuelve=tapa();
  const M=maqNueva();maqLee(M,JSON.parse(JSON.stringify(maqFoto(q.maq))));r.foto=[M.cerro,M.presas,M.en].join();
  return{ok:!r.antes&&!r.lejos&&!r.raro&&r.bom==="maqprende:bombas"&&!r.dos&&r.frio==="maqprende:frio"&&r.una==="frio,true"&&r.vacia==="maqno:vacia"&&r.gente==="maqno:gente"&&r.cierra==="maqcierra:2"&&r.quedan==="false,false,true"&&r.xp&&!r.otra&&r.tapa===1&&r.nueva===0&&r.vuelve===1&&r.foto==="true,2,",r};`);
// (d) si todos se van en plena oleada se esconde de nuevo; con la oleada atascada no queda pegado; si su guía baja con él al lado de la escotilla, entra
prueba('bordes', `sala();const [a]=js,q=w.mis.resc.q.mecanico,C=RSC_.quienes.mecanico,r={};alLado(a,"mecanico");habla(a,"mecanico");en(a,400,0,400);r.vuelve=paso(RSC_.solo+1).join();r.limpio=[w.enemigos.length,q.f,q.x===C.x];
  alLado(a,"mecanico");habla(a,"mecanico");q.nOla=99;r.tope=paso(C.tope+1).join();mata();Object.assign(q,{x:RESC_PM.x+15,z:RESC_PM.z,y:0});en(a,48,-6.4,-55,true);q.de=a.id;r.entra=paso().join();
  alLado(a,"medica");a.usos.push(["resc","habla","__proto__"],["resc","habla",3],["resc","__proto__","medica"],["resc"]);r.raro=paso().length;en(a,500,0,500);r.deLejos=habla(a,"medica").length;
  sala();w.duelo=true;alLado(js[0],"medica");paso();r.duelo=habla(js[0],"medica").length;
  return{ok:r.vuelve==="resc:vuelve:mecanico"&&r.limpio.join()==="0,0,true"&&r.tope==="resc:libre:mecanico"&&/llega:mecanico/.test(r.entra)&&!r.raro&&!r.deLejos&&!r.duelo,r};`);
// (e) se guarda con el alijo: al continuar ya están en casa, y lo de la calle viaja en la foto
prueba('guardado', `sala(1,{alijo:{stock:{},gente:["medica"],enc:{medica:9,mecanico:1}}});paso();misionesFoto(w.mis,w.alijo);const f=JSON.parse(w.mis.texto.resc),A=w.alijo;return{ok:f.medica[0]===3&&f.mecanico[0]===0&&f.mecanico.length===8&&Object.keys(f).join()==="medica,mecanico"&&A.enc.medica===OFI_.medica.encargos.length&&A.enc.mecanico===undefined,f,enc:A.enc};`);
// (f) lo que mejora cada uno: enfermería un nivel más, un arma rota rinde más al reparar y los encargos, de a uno
prueba('mejoras', `sala(2);const [a]=js,A=w.alijo,r={},M={g:{pistol:TAL_.dura.pistol},m:{}},usa=(que,d)=>{a.usos.push(["taller",que,d]);redPasoCiclo(w,js,0.05);return w.mis.ev.splice(0).map(e=>e[1].t).join();};
  r.enf=[enfCura(A),enfInfeccion(A)];A.stock.rota=1;r.rep=reparaCon(M,"pistol",A)[0].queda;const C=OFI_.medica;en(a,C.x,C.y,C.z,true);A.gente.push("medica","mecanico");
  r.enf2=[enfCura(A),enfInfeccion(A)];r.rep2=reparaCon(M,"pistol",A)[0].queda;
  A.stock={...C.encargos[0].pide};const e1=usa("encargo","medica");A.stock={...C.encargos[1].pide};const e2=usa("encargo","medica");A.stock={antibiot:9,portatil:9,venda:9};const e3=usa("encargo","medica");r.enc=[e1,e2,e3].map(e=>/encargo/.test(e));
  return{ok:r.enf.join()==="0.7,3"&&r.enf2.join()==="1,2"&&r.rep2*2===r.rep&&r.enc.join()==="true,true,false",r};`);
console.log(fallas ? `${fallas} prueba(s) de rescates fallaron` : 'rescates OK'); process.exit(fallas ? 1 : 0);
