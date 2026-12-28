// Las oleadas de las misiones con los enemigos de verdad y tres jugadores en una sala, solo con las reglas del servidor (sin navegador).
// Uso: node tests/red-oleadas.js   (parte de npm run red)
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} oleadas.${n} ${JSON.stringify(d)}`); };
evaluar(`redServidor();puertasNumerar();
var w=redMundoNuevo(),js=[1,2,3].map(id=>Object.assign(crearJugador(id),{usos:[],golpes:[],zonas:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0],caida:null,caidas:0}));
var pon=(j,x,y,z)=>{Object.assign(j.st,{x,y,z,vx:0,vy:0,vz:0,hp:100,inmovil:false,arrastra:false});j.caida=j.inf=null;}; // de pie y sano: en la torre a veces los botaban, y aquí no corre redPasoCiclo, que es lo que los levanta
var corre=(seg,mata)=>{const ev=[];let peor=0;for(let i=0;i<seg*20;i++){misionesPoner(w,0.05);const t=performance.now();
  redPasoEnemigos(w,js,0.05);redPasoMisiones(w,js,0.05);peor=Math.max(peor,performance.now()-t);
  if(mata)for(const e of w.enemigos)if(e.ola&&e.hp>0&&i%20===0)js[0].golpes.push([e.id,500,0,0,0,0]);
  ev.push(...w.mis.ev.splice(0));w.muertes.length=w.ataques.length=0;}return{ev,peor};}`);
const T = evaluar(`(()=>{const C=AVZ_.torre,t=w.mis.torre;for(const j of js){pon(j,C.x+j.id,0.2,C.z-3);j.st.hp=1e4;} // aguantan los 25 s: si mueren los tres, la oleada se va y no queda a quién contar
 
  t.fase=1;t.ola=0.5;for(const q of [...C.fusibles,...C.baterias])t.hechos[q.id]=true;
  const a=corre(25,false),vivos=w.enemigos.filter(e=>e.ola==="torre"&&e.hp>0),cerca=Math.min(...vivos.map(e=>Math.hypot(e.x-js[0].st.x,e.z-js[0].st.z)));
  const vida=js.map(j=>Math.round(j.st.hp));for(const j of js)pon(j,j.st.x,j.st.y,j.st.z);
  for(const j of js)j.st.invuln=1e9;
  for(const c of t.accesos)c.vida=1e5;t.arranque=0.01;const b=corre(C.arranque+30,true),z=t.jefe,llega=!!z&&w.enemigos.includes(z)&&!t.vencido;
  pon(js[0],z.x,0.1,z.z+5);z.hp=1;js[0].golpes.push([z.id,50,0,0,0,0]);const c=corre(6,false); // no cae: se hunde y se va herido, y eso toma unos segundos
 
  return{ola:a.ev.filter(e=>e[1].t==="ola").map(e=>e[1].n),vivos:vivos.length,cerca,vida,fase:t.fase,olas2:b.ev.filter(e=>e[1].t==="ola").length,llega,vencido:t.vencido,puerta:c.ev.filter(e=>e[1].t==="puerta").length,siguen:w.enemigos.filter(e=>e.ola==="torre").length,msPeor:Math.round(Math.max(a.peor,b.peor))};})()`);
prueba('torre', T.ola.length > 0 && T.vivos > 0 && T.cerca < 12 && T.fase === 2 && T.llega && T.vencido && T.puerta === 1 && T.siguen === 0, T);
// la pelea de «Agua» con la sala llena: él sale del desagüe, el agua sube y todos siguen dentro del tope de tiempo
const E = evaluar(`(()=>{const m=w.mis,e=m.estanque;for(const z of w.enemigos.slice())redEnMundo(w,js,()=>removeEnemy(z));for(const j of js){j.st.invuln=1e9;pon(j,esqX(20+j.id),EQ_.pasillo+0.1,esqZ(8));}
  e.fase=1;corre(1,false);redEnMundo(w,js,()=>{e.bomba=true;camParte(e);});const a=corre(14,false),z=w.enemigos.find(q=>q.aho);
  return{fase:e.fase,acc:z&&z.aho.acc,h:e.h,pozo:!!z&&enPozo(z.x,z.z),msPeor:Math.round(a.peor)};})()`);
prueba('estanque', E.fase === 2 && ['nada', 'borde', 'salta', 'oleaje'].includes(E.acc) && E.pozo && E.h > -5.5, E);
// un zombi bota a uno de verdad: queda caído, los demás lo levantan; si nadie ayuda, muere y vuelve en PM-01
const C = evaluar(`(()=>{const [a,b]=js,paso=s=>{for(let i=0;i<s*20;i++)redPasoCiclo(w,js,0.05);};for(const j of js)pon(j,-716,0.1,20);pon(js[2],0,0.1,0);
  const bota=()=>redEnMundo(w,js,()=>{a.st.invuln=0;hurt(1e4,a);});bota();paso(0.1);const r={cae:a.caida&&a.caida.k,vida:a.st.hp,quieto:a.st.inmovil};
  b.ciclo=[0,0,1,0];paso(1.5);r.antes=!!a.caida;paso(1);r.pie=!a.caida&&!a.st.inmovil&&a.st.hp>0;b.ciclo=[0,0,0,0];
  bota();paso(CAIDA_.caidoCombate+0.2);r.muere=a.caida.k;paso(CAIDA_.reaparecer+0.2);r.vuelve=!a.caida&&a.st.pm&&a.st.hp===hpMax(a.prog);r.veces=a.caidas;return r;})()`);
// solo en la sala y sin querer esperar: de caído a PM-01 al tiro. Con compañeros, la espera corre igual
const Y = evaluar(`(()=>{const [a]=js,L=[a],r={};const prueba=(L)=>{pon(a,0,0.1,0);a.caida=null;a.st.pm=false;a.ciclo=[0,0,0,0,0,1];redEnMundo(w,L,()=>{a.st.invuln=0;hurt(1e4,a);});for(let i=0;i<8;i++)redPasoCiclo(w,L,0.05);const v=!a.caida&&a.st.pm&&a.st.hp>0;a.ciclo=[0,0,0,0,0,0];return v;};r.solo=prueba(L);r.grupo=prueba(js);a.caida=null;return r;})()`);
prueba('volverYa', Y.solo && !Y.grupo, Y);
prueba('caer', C.cae === 'caido' && C.vida === 0 && C.quieto && C.antes && C.pie && C.muere === 'muerto' && C.vuelve && C.veces === 1, C);
// un muro de por medio: ni la mordida ni la onda llegan; sin el muro, sí
const G = evaluar(`(()=>{const [a]=js,r={};for(const con of [true,false]){redEnMundo(w,js,()=>{
    for(const j of js)pon(j,0,0.1,-300);const X=-716,Z=20,caja={x0:X-2,x1:X+2,y0:0,y1:3,z0:Z-0.55,z1:Z-0.4};pon(a,X,0.1,Z);a.caida=null;a.st.inmovil=false;a.st.hp=1e4;a.st.invuln=0;a.st.dashT=0;
    const q0=qBoxes;if(con)qBoxes=(...k)=>k[0]<caja.x1&&k[1]>caja.x0&&k[2]<caja.z1&&k[3]>caja.z0?[...q0(...k),caja]:q0(...k);
    const e={x:X,y:0,z:Z-1.1,h:1.8};r[con?'muro':'libre']=[golpeTapado(e.x,pechoDe(e),e.z,a.st),ZA._.hit(5,a,e.x,e.z)];qBoxes=q0;});}return r;})()`);
prueba('muro', G.muro[0] && !G.muro[1] && !G.libre[0] && G.libre[1], G);
// aire: con repuesto no hay ahogo, el cartucho entra solo; y se levanta al caído desde la cabeza, no solo desde los pies
const R = evaluar(`(()=>{const a=nuevoAire(),s={vx:5,vz:0,onGround:true,dashT:0,airJumps:1,peso:0},e=aireEntorno(44,0,-40);a.cartucho.seg=0.05;a.repuestos.push(nuevoCartucho('basico',100));const ev=[];for(let i=0;i<40;i++)ev.push(...airePaso(a,s,e,0.1,{}));
  const c={x:0,z:0,face:0};return{ev,ahogo:a.ahogo,queda:a.cartucho.seg,cabeza:caidoDist(c,0.5,-1.7),pies:caidoDist(c,0,1),lejos:caidoDist(c,0,-4)};})()`);
prueba('aire', R.ev.join() === 'cambio' && !R.ahogo && R.queda > 80 && R.cabeza < 0.6 && R.pies === 1 && R.lejos > 2.2, R);
console.log(fallas ? fallas + ' fallaron' : 'oleadas en red OK'); process.exit(fallas ? 1 : 0);
