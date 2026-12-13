// Las oleadas de las misiones con los enemigos de verdad y tres jugadores en una sala, solo con las reglas del servidor (sin navegador).
// Uso: node tests/red-oleadas.js   (parte de npm run red)
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} oleadas.${n} ${JSON.stringify(d)}`); };
evaluar(`redServidor();puertasNumerar();
var w=redMundoNuevo(),js=[1,2,3].map(id=>Object.assign(crearJugador(id),{usos:[],golpes:[],zonas:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0],caida:null,caidas:0}));
var pon=(j,x,y,z)=>Object.assign(j.st,{x,y,z,vx:0,vy:0,vz:0,hp:100});
var corre=(seg,mata)=>{const ev=[];let peor=0;for(let i=0;i<seg*20;i++){misionesPoner(w,0.05);const t=performance.now();
  redPasoEnemigos(w,js,0.05);redPasoMisiones(w,js,0.05);peor=Math.max(peor,performance.now()-t);
  if(mata)for(const e of w.enemigos)if(e.ola&&e.hp>0&&i%20===0)js[0].golpes.push([e.id,500,0,0,0,0]);
  ev.push(...w.mis.ev.splice(0));w.muertes.length=w.ataques.length=0;}return{ev,peor};}`);
const T = evaluar(`(()=>{const C=AVZ_.torre,t=w.mis.torre;for(const j of js)pon(j,C.x+j.id,0.2,C.z-3);
  t.fase=1;t.ola=0.5;for(const q of [...C.fusibles,...C.baterias])t.hechos[q.id]=true;
  const a=corre(25,false),vivos=w.enemigos.filter(e=>e.ola==="torre"&&e.hp>0),cerca=Math.min(...vivos.map(e=>Math.hypot(e.x-js[0].st.x,e.z-js[0].st.z)));
  const vida=js.map(j=>Math.round(j.st.hp));
  for(const j of js)j.st.invuln=1e9;
  for(const c of t.accesos)c.vida=1e5;t.arranque=0.01;const b=corre(C.arranque+30,true),z=t.jefe,llega=!!z&&w.enemigos.includes(z)&&!t.vencido;
  pon(js[0],z.x,0.1,z.z+5);z.hp=1;js[0].golpes.push([z.id,50,0,0,0,0]);const c=corre(1,false);
  return{ola:a.ev.filter(e=>e[1].t==="ola").map(e=>e[1].n),vivos:vivos.length,cerca,vida,fase:t.fase,olas2:b.ev.filter(e=>e[1].t==="ola").length,llega,vencido:t.vencido,xp:c.ev.filter(e=>e[1].t==="vencido").map(e=>e[1].xp),siguen:w.enemigos.filter(e=>e.ola==="torre").length,msPeor:Math.round(Math.max(a.peor,b.peor))};})()`);
prueba('torre', T.ola.length > 0 && T.vivos > 0 && T.cerca < 12 && T.fase === 2 && T.llega && T.vencido && Object.keys(T.xp[0] || {}).length === 3 && T.siguen === 0, T);
const E = evaluar(`(()=>{const m=w.mis,e=m.estanque,h=EQ_.hoyo;for(const j of js){j.st.invuln=1e9;pon(j,EV_P.palanca.x-1-j.id*0.5,EV_P.palanca.y+0.1,EV_P.palanca.z);}
  e.fase=2;const antes=w.enemigos.length,n=redEnMundo(w,js,()=>estanqueHorda(e));const a=corre(6,false);for(const j of js)pon(j,(h.x0+h.x1)/2+j.id*2,0.1,h.z0-12);const b=corre(12,false);
  return{n,antes,despues:w.enemigos.length,fase:e.fase,ev:[...a.ev,...b.ev].map(q=>q[1].t),cerca:w.enemigos.filter(z=>z.hp>0&&Math.hypot(z.x-js[0].st.x,z.z-js[0].st.z)<25).length,vida:js.map(j=>Math.round(j.st.hp)),msPeor:Math.round(Math.max(a.peor,b.peor))};})()`);
prueba('estanque', E.fase === 3 && E.n > 0 && E.ev.includes('andando') && E.cerca > 0, E);
// un zombi bota a uno de verdad: queda caído, los demás lo levantan; si nadie ayuda, muere y vuelve en PM-01
const C = evaluar(`(()=>{const [a,b]=js,paso=s=>{for(let i=0;i<s*20;i++)redPasoCiclo(w,js,0.05);};for(const j of js)pon(j,-716,0.1,20);pon(js[2],0,0.1,0);
  const bota=()=>redEnMundo(w,js,()=>{a.st.invuln=0;hurt(1e4,a);});bota();paso(0.1);const r={cae:a.caida&&a.caida.k,vida:a.st.hp,quieto:a.st.inmovil};
  b.ciclo=[0,0,1,0];paso(1.5);r.antes=!!a.caida;paso(1);r.pie=!a.caida&&!a.st.inmovil&&a.st.hp>0;b.ciclo=[0,0,0,0];
  bota();paso(CAIDA_.caidoCombate+0.2);r.muere=a.caida.k;paso(CAIDA_.reaparecer+0.2);r.vuelve=!a.caida&&a.st.pm&&a.st.hp===hpMax(a.prog);r.veces=a.caidas;return r;})()`);
prueba('caer', C.cae === 'caido' && C.vida === 0 && C.quieto && C.antes && C.pie && C.muere === 'muerto' && C.vuelve && C.veces === 1, C);
console.log(fallas ? fallas + ' fallaron' : 'oleadas en red OK'); process.exit(fallas ? 1 : 0);
