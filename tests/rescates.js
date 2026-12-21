// Rescates de la médica, el mecánico y la cocinera, con las reglas del servidor en el Maipú real (sin navegador).
// Uso: node tests/rescates.js   (parte de npm run test:rapido). Con dos navegadores: node tests/red-rescates.js
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, f) => { let r; try { r = evaluar(`(()=>{${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n').slice(1, 3).join(' ') }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} rescates.${n} ${JSON.stringify(r)}`); };
evaluar(`redServidor();
  var ARMA=(x,z)=>{for(const u of DUS)if(duDist(u,x,z)<45&&u.st!==2){u.st=1;while(!stepDU(u,performance.now(),1e9));}};
  for(const o in RSC_.quienes)ARMA(RSC_.quienes[o].x,RSC_.quienes[o].z);
  var w,js,sala=(n=1,g)=>{w=redMundoNuevo(g);js=Array.from({length:n},(_,i)=>Object.assign(crearJugador(i+1),{usos:[],golpes:[],zonas:[],tiros:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0,0],arm:armGuardado(),caida:null,caidas:0}));return js;},
  en=(j,x,y,z,pm=false)=>Object.assign(j.st,{x,y,z,vx:0,vy:0,vz:0,pm,onGround:true,hp:1e5,inmovil:false}),
  alLado=(j,o)=>{const q=w.mis.resc.q[o];en(j,q.x+1,q.y,q.z);},
  paso=(s=0.05)=>{const L=[];for(let t=0;t<s-1e-6;t+=0.05){redPasoMisiones(w,js,0.05);L.push(...w.mis.ev.splice(0).map(e=>[e[0],e[1].t,e[1].o].join(":")));}return L;},
  habla=(j,o)=>{j.usos.push(["resc","habla",o]);return paso();},
  mata=()=>{w.enemigos.length=0;},
  // libre de pie en (x,z): como la física, sube escalones de hasta 35 cm y pasa por las puertas (se abren)
  pisa=(x,z)=>{const y=groundYAt(x,z,0.5);return !qBoxes(x-.35,x+.35,z-.35,z+.35).some(b=>!b.pu&&x+.35>b.x0&&x-.35<b.x1&&z+.35>b.z0&&z-.35<b.z1&&b.y1>y+.35&&b.y0<y+1.75);};`);

// (a) cada uno está en un lugar donde se puede estar de pie, y se llega caminando hasta la calle por donde salen las Pesadillas
prueba('lugares', `const R={};let ok=true;for(const o in RSC_.quienes){const q=RSC_.quienes[o],H=0.4,k=(i,j)=>i+","+j,V=new Set([k(0,0)]),F=[[0,0]],n=Math.ceil(60/H);
    for(let a=0;a<F.length;a++){const [i,j]=F[a];for(const [p,s] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+p,v=j+s;if(Math.abs(u)>n||Math.abs(v)>n||V.has(k(u,v))||!pisa(q.x+u*H,q.z+v*H))continue;V.add(k(u,v));F.push([u,v]);}}
    const llega=q.sale.map(([x,z])=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(V.has(k(Math.round((x-q.x)/H)+i,Math.round((z-q.z)/H)+j)))return true;return false;}),lejos=Math.max(...F.map(([i,j])=>Math.hypot(i,j)*H));
    R[o]={pisa:pisa(q.x,q.z),llega,y:[q.y,groundYAt(q.x,q.z,0.5)],lejos:Math.round(lejos),aPM:Math.round(Math.hypot(q.x-RESC_PM.x,q.z-RESC_PM.z))};
    ok=ok&&R[o].pisa&&llega.every(Boolean)&&Math.abs(q.y-R[o].y[1])<0.2&&lejos>55;}return{ok,R};`);
// (b) entero: hablarle trae la oleada; al botarla lo sigue, camina hasta la escotilla y abre su tienda para todos, una sola vez
prueba('enteroYCompartido', `const R={};let ok=true;sala(2);const [a,b]=js;en(b,50,0,-40);for(const o in RSC_.quienes){alLado(a,o);const q=w.mis.resc.q[o],e1=habla(a,o),n=w.enemigos.length,antes=w.alijo.gente.includes(o),no=habla(a,o).length;mata();const e2=paso();
    const x0=q.x,z0=q.z,L=[],M=600;let max=0;for(let i=1;i<=M;i++){en(a,x0+1+(RESC_PM.x-x0-1)*i/M,0,z0+(RESC_PM.z-z0)*i/M);L.push(...paso(0.1));w.enemigos.length=0;max=Math.max(max,q.f===2?Math.hypot(q.x-a.st.x,q.z-a.st.z):0);}
    L.push(...paso(6));R[o]={e1,n,e2,L,max:+max.toFixed(1)};ok=ok&&e1.join()==="resc:encuentra:"+o&&n===RSC_.quienes[o].n+RSC_.porJugador&&!antes&&!no&&e2.join()==="resc:libre:"+o&&L.includes("ciclo:rescate:"+o)&&L.filter(t=>/llega/.test(t)).length===1&&w.alijo.gente.includes(o)&&max<12;}
  const xp=[a,b].map(j=>j.prog.lvl*1e6+j.prog.xp);alLado(a,"medica");const otra=habla(a,"medica").length;return{ok:ok&&xp.every(x=>x>1e6)&&!otra,R,xp,otra};`);
// (c) se asusta con una Pesadilla encima, espera si se lo piden, cambia de guía y queda atrás si su guía se va lejos o baja sin él
prueba('escolta', `sala(2);const [a,b]=js,o="cocinera",q=w.mis.resc.q[o],r={};alLado(a,o);habla(a,o);mata();paso();r.guia=q.de===a.id;
  en(a,q.x-15,0.2,q.z);const z=redEnMundo(w,js,()=>spawnZombieAt("apretados",q.x+3,q.z,{lvl:1,forzar:true}));const x0=q.x;paso(2);r.miedo=q.agacha&&q.x===x0;mata();paso(4);r.sigue=Math.hypot(q.x-a.st.x,q.z-a.st.z)<4;
  alLado(a,o);r.espera=habla(a,o).join();const x1=q.x;en(a,q.x-9,0.2,q.z);paso(2);r.quieto=q.x===x1;alLado(b,o);r.otro=habla(b,o).join()+q.de;en(b,q.x+80,0,q.z);r.lejos=paso().join();r.suelto=q.de===null;
  alLado(a,o);habla(a,o);en(a,48,-6.4,-55,true);r.baja=paso().join();r.f=q.f;return{ok:r.guia&&r.miedo&&r.sigue&&r.espera==="resc:queda:"+o&&r.quieto&&r.otro==="resc:sigue:"+o+b.id&&r.lejos==="resc:queda:"+o&&r.suelto&&r.baja==="resc:queda:"+o&&r.f===2,r};`);
// (d) si todos se van en plena oleada se esconde de nuevo; con la oleada atascada no queda pegado; si su guía baja con él al lado de la escotilla, entra
prueba('bordes', `sala();const [a]=js,q=w.mis.resc.q.mecanico,C=RSC_.quienes.mecanico,r={};alLado(a,"mecanico");habla(a,"mecanico");en(a,400,0,400);r.vuelve=paso(RSC_.solo+1).join();r.limpio=[w.enemigos.length,q.f,q.x===C.x];
  alLado(a,"mecanico");habla(a,"mecanico");r.tope=paso(RSC_.topeOla+1).join();mata();Object.assign(q,{x:RESC_PM.x+15,z:RESC_PM.z,y:0});en(a,48,-6.4,-55,true);q.de=a.id;r.entra=paso().join();
  alLado(a,"medica");a.usos.push(["resc","habla","__proto__"],["resc","habla",3],["resc","__proto__","medica"],["resc"]);r.raro=paso().length;en(a,500,0,500);r.deLejos=habla(a,"medica").length;
  sala();w.duelo=true;alLado(js[0],"medica");paso();r.duelo=habla(js[0],"medica").length;
  return{ok:r.vuelve==="resc:vuelve:mecanico"&&r.limpio.join()==="0,0,true"&&r.tope==="resc:libre:mecanico"&&/llega:mecanico/.test(r.entra)&&!r.raro&&!r.deLejos&&!r.duelo,r};`);
// (e) se guarda con el alijo: al continuar ya están en casa, y lo de la calle viaja en la foto
prueba('guardado', `sala(1,{alijo:{stock:{},gente:["medica"],enc:{medica:9,mecanico:1}}});paso();misionesFoto(w.mis,w.alijo);const f=JSON.parse(w.mis.texto.resc),A=w.alijo;return{ok:f.medica[0]===3&&f.mecanico[0]===0&&f.cocinera.length===7&&A.enc.medica===OFI_.medica.encargos.length&&A.enc.mecanico===undefined,f,enc:A.enc};`);
// (f) lo que mejora cada uno: enfermería un nivel más, reparar a mitad de precio y el plato caliente, que se gasta solo afuera
prueba('mejoras', `sala(2);const [a,b]=js,A=w.alijo,r={},M={g:{pistol:TAL_.dura.pistol},m:{}},usa=(que,d)=>{a.usos.push(["taller",que,d]);redPasoCiclo(w,js,0.05);return w.mis.ev.splice(0).map(e=>e[1].t).join();};
  r.enf=[enfCura(A),enfInfeccion(A)];r.rep=reparaCuesta(M,"pistol",A).scrap;const C=OFI_.cocinera;en(a,C.x,C.y,C.z,true);en(b,50,-6.8,-50,true);A.stock={conservas:2};r.sin=usa("come","cocinera");A.gente.push("medica","mecanico","cocinera");
  r.enf2=[enfCura(A),enfInfeccion(A)];r.rep2=reparaCuesta(M,"pistol",A).scrap;r.come=usa("come","cocinera");r.queda=A.stock.conservas;redPasoCiclo(w,js,1);r.regen=[a.st.regen,b.st.regen,b.plato];b.st.pm=false;redPasoCiclo(w,js,C.plato.dura+1);redPasoCiclo(w,js,0.05);r.fin=[a.st.regen,b.st.regen];
  A.stock={...C.encargos[0].pide};const e1=usa("encargo","cocinera");A.stock={...C.encargos[1].pide};const e2=usa("encargo","cocinera");A.stock={conservas:9,bencina:9,abrigo:9};const e3=usa("encargo","cocinera");r.enc=[/encargo/.test(e1),/encargo/.test(e2),/encargo/.test(e3)];
  return{ok:r.enf.join()==="0.7,3"&&r.enf2.join()==="1,2"&&r.rep2*2===r.rep&&r.sin===""&&r.come==="plato"&&r.queda===1&&r.regen.join()===[1.4,1.4,C.plato.dura].join()&&r.fin.join()==="1.4,1"&&r.enc.join()==="true,true,false",r};`);
console.log(fallas ? `${fallas} prueba(s) de rescates fallaron` : 'rescates OK'); process.exit(fallas ? 1 : 0);
