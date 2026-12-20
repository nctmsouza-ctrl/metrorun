// La noche más difícil (noche.js): más Pesadillas, escuadrones veteranos, eventos, botín de las zonas peligrosas, piezas de refuerzo solo de noche y focos que se vacían.
// Uso: node tests/noche.js   (parte de npm run test:rapido). Corre en Node como lo hace el servidor, con el mapa real, que es donde están las comunidades.
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, f, ok) => { let r, bien = false; try { r = evaluar(`(()=>{${f}})()`); bien = ok(r); } catch (e) { r = e.stack.split('\n').slice(0, 4).join(' '); } if (!bien) fallas++; console.log(`${bien ? '✔' : '✗'} noche.${n} ${JSON.stringify(r)}`); };
evaluar(`redServidor();
  var sala=h=>{simSemilla(7);const w=redMundoNuevo();w.hora=h;const j=Object.assign(crearJugador(1),{usos:[],golpes:[],zonas:[],zonasVistas:new Set(),vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0],caida:null,caidas:0});w.js=[j];return w;};
  var va=(w,x,z)=>Object.assign(w.js[0].st,{x,z,y:groundYAt(x,z),hp:1e6,pm:false});
  var pasa=(w,s,dt=0.05)=>{for(let t=0;t<s;t+=dt){w.js[0].st.hp=1e6;redPasoEnemigos(w,w.js,dt);}};
  var en=(w,f)=>redEnMundo(w,w.js,()=>{nocheMide();return f();});`);

prueba('pesadillas', `const f=h=>{const w=sala(h);va(w,-378,-120);pasa(w,2);return en(w,()=>({k:+NOC.k.toFixed(2),n:enemies.filter(e=>e.pes).length,tope:nocheTope(),foco:CAMPS.reduce((n,c)=>n+campTarget(c,100),0),ve:+(enemies.find(e=>e.pes&&!e.grande).vision/PES_T[enemies.find(e=>e.pes&&!e.grande).jx].ver).toFixed(2)}));};
  return {dia:f(12),noche:f(23.5),anochece:[19,19.75,20,20.3,21].map(h=>+CICLO.en(h).noche.toFixed(2))};`,
  ({ dia, noche, anochece }) => dia.k === 0 && noche.k === 1 && noche.foco / dia.foco > 1.5 && noche.foco / dia.foco < 1.85 && noche.n > dia.n && noche.tope > dia.tope && dia.ve === 1 && noche.ve === 1.25 && anochece.every((v, i) => !i || v >= anochece[i - 1]) && anochece[2] > 0 && anochece[2] < 1);

// de noche sale uno por comunidad, veterano y más lejos que las patrullas; de día no está; al amanecer se recoge
prueba('escuadron', `const R=[];
  for(let ci=0;ci<COMUNIDADES.length;ci++){const C=COMUNIDADES[ci].cfg;if(C.mision)continue; // Los Topos no salen de ronda: los maneja su misión
    const w=sala(12),n=navDe(ci);while(!n.listo)navConstruir(n,1e9);va(w,C.x,C.z-30);w.js[0].st.pm=true;
    const cuenta=()=>en(w,()=>{const c=humW().c[ci],g=c.gr.find(g=>g.noche),V=enemies.filter(e=>e.hu&&e.hu.g===g),o=enemies.find(e=>e.hu&&e.hu.g&&!e.hu.g.noche);return {n:V.length,r:g.ruta&&!g.casa?Math.round(Math.min(...g.ruta.map(p=>Math.hypot(p.x-C.x,p.z-C.z)))):0,vida:V[0]?+(V[0].max/(HU.vida*(1+HU.vidaPorNivel*(V[0].lvl-1)))).toFixed(2):0,lvl:V[0]?V[0].lvl-C.lvl:0,otros:enemies.filter(e=>e.hu&&!e.hu.g.noche).length};});
    pasa(w,2);const dia=cuenta();w.hora=23.5;pasa(w,6);const noche=cuenta();w.hora=12;pasa(w,40);R.push({id:C.id,dia,noche,despues:cuenta().n});}
  return R;`, L => L.length === 3 && L.every(q => q.dia.n === 0 && q.dia.otros > 0 && q.noche.n >= 4 && q.noche.n <= 6 && q.noche.r > 100 && q.noche.vida === 1.5 && q.noche.lvl >= 2 && q.despues === 0));

// piezas: solo de noche y solo en las zonas peligrosas; la cantidad de cosas no sube, la rareza sí
prueba('piezas', `const b={ranura:()=>null,quantity:()=>0},R=CONFIG.inventario.rareza,cajas=CAJAS.filter(c=>nocheEnZona(c.x,c.y||0,c.z)),fuera=CAJAS.filter(c=>!nocheEnZona(c.x,c.y||0,c.z)).slice(0,40);
  const f=(h,L,v)=>{NOC.k=CICLO.en(h).noche;simSemilla(5);let piezas=0,raro=0,n=0;for(let i=0;i<v;i++)for(const c of L){const q=contenidoCaja(c,b);piezas+=q.pieza||0;for(const id in q){n++;raro+=R[id]||0;}}return {piezas,raro:+(raro/n).toFixed(2),n};};
  const en=NOC.zonas.map(z=>[z.id,cajas.filter(c=>nocheEnZona(c.x,c.y||0,c.z)===z).length]),v=Math.ceil(600/cajas.length);
  const r={en,dia:f(12,cajas,v),noche:f(23.5,cajas,v),fueraDeNoche:f(23.5,fuera,15),evento:nocheCaja(b).pieza,enTablas:Object.values(LOOT_TABLES).some(t=>t.some(i=>i.id==="pieza"))};NOC.k=0;return r;`,
  r => r.dia.piezas === 0 && r.fueraDeNoche.piezas === 0 && r.noche.piezas > 100 && r.noche.raro > r.dia.raro && r.noche.n <= r.dia.n * 1.15 && r.evento === 1 && !r.enTablas);

// cada evento sale, se avisa a la sala y se recoge al amanecer; de día no hay ninguno
prueba('eventos', `const R={};
  for(const t of ["horda","suministro","herido"]){
    const C=COMUNIDADES[0].cfg,w=sala(23.5);if(t==="herido")va(w,C.x+60,C.z);else va(w,-30,-90);pasa(w,2);
    const ok=en(w,()=>nocheEvento(nocW(),t)),ev=w.noc.ev,dist=()=>ev.L.length?ev.L.reduce((n,e)=>n+Math.hypot(e.x-ev.x,e.z-ev.z),0)/ev.L.length:0,d0=dist(),aviso=w.mis.ev.filter(q=>q[1].t==="noche").length;pasa(w,12);
    const gente=t==="herido"?w.enemigos.filter(e=>e.hu&&e.hu.g.unica).map(e=>+(e.hp/e.max).toFixed(2)):0;
    R[t]={ok,n:ev.L.length,d0:Math.round(d0),d1:Math.round(dist()),aviso,gente,ver:!!nocheVer(w)};
    w.hora=12;pasa(w,1);va(w,800,400);pasa(w,2);R[t].queda=w.enemigos.filter(e=>ev.L.includes(e)||e.hu&&e.hu.g.unica).length;R[t].fin=!nocheVer(w);
  }
  const w=sala(12);va(w,-30,-90);pasa(w,200,0.25);R.deDia=w.mis.ev.filter(q=>q[1].t==="noche").length;
  const x=sala(23.5);va(x,-30,-90);pasa(x,200,0.25);R.solos=x.mis.ev.filter(q=>q[1].t==="noche"&&q[1].tipo).length;return R;`,
  r => ['horda', 'suministro', 'herido'].every(t => r[t].ok && r[t].aviso === 1 && r[t].ver && r[t].fin && r[t].queda === 0) && r.horda.n >= 3 && r.horda.d1 < r.horda.d0 - 5 && r.suministro.n >= 2 && r.herido.gente.length >= 2 && r.deDia === 0 && r.solos >= 1);

prueba('vaciado', `const w=sala(12);va(w,-378,-120);pasa(w,2);return en(w,()=>{const c=CAMPS.filter(c=>c.active).sort((a,b)=>distJugadores(a.x,a.z)-distJugadores(b.x,b.z))[0],n0=campTarget(c,50);
    for(let i=0;i<25;i++)vaciaFoco(c);const n1=campTarget(c,50),v=c.vacia;reponeFocos(VAC.dias*CONFIG.cielo.diaMinutos*30);const n2=campTarget(c,50);reponeFocos(1e5);
    const D=CONFIG.cielo.diaMinutos*60,L=Array.from({length:400},()=>reponeEn()/D);return {n0,n1,n2,n3:campTarget(c,50),v,dias:[1,2,3,4].map(d=>L.filter(q=>q===d).length)};});`,
  r => r.n1 < r.n0 * 0.4 && r.n1 >= 1 && r.n2 > r.n1 && r.n2 < r.n0 && r.n3 === r.n0 && r.dias.reduce((a, b) => a + b) === 400 && r.dias.every(n => n > 10));

prueba('mejora', `const A=alijoNuevo({stock:{pieza:3,herram:1,scrap:30},nivel:2});return {paga:alijoMejora(A,"almacen",2),kg:alijoTope(A),quedan:Object.keys(A.stock).length,peso:cicloKilos("pieza")};`, r => r.paga && r.kg === 360 && r.quedan === 0 && r.peso > 0);
console.log(fallas ? fallas + ' fallaron' : 'noche OK'); process.exit(fallas ? 1 : 0);
