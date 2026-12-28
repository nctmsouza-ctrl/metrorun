// La gente de PM-01 en el mapa de verdad: cada uno llega a todos los sitios que puede usar sin meterse en un mueble, y el servidor lleva su vida.
// Uso: node tests/vecinos-mapa.js   ·   con "mapa" al final, dibuja la grilla
const { evaluar: E } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0; const prueba = (n, ok, d = '') => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} vecinosMapa.${n} ${d}`); };
E('vcamArma(PMR.cajas)');
if (process.argv.includes('mapa')) console.log(E(`(()=>{const G=VCAM.g;let s="";for(let j=0;j<G.nz;j++){s+=(G.z0+j*G.c).toFixed(1).padStart(7)+" ";for(let i=0;i<G.nx;i++)s+=G.g[j*G.nx+i]?".":"#";s+="\\n";}return s;})()`));
const r = JSON.parse(E(`JSON.stringify((()=>{
  const G=VCAM.g,mal=[],lejos=[],cruza=[],E={};let peor=0,n=0;
  for(const en in VEC_.sitios)VEC_.sitios[en].forEach((q,k)=>{
    for(const id in VEC_.gente){
      if(en==="cama"&&VEC_.gente[id].cama!==k||VEC_.lugares[en].quien&&!VEC_.lugares[en].quien.includes(VEC_.gente[id].edad))continue;
      const a=vecAsiento(q,vecAlto(id)),e=vcamEntrada(G,a.px,a.pz,a.x,a.z);
      if(!e)mal.push(en+k+" "+id);else{E[en+k]=e;const d=Math.hypot(e[0]-a.px,e[1]-a.pz);if(d>1.5)lejos.push(en+k+" "+id+" "+d.toFixed(2));}
    }});
  const L=Object.entries(E);
  for(const [i,a] of L)for(const [j,b] of L){if(i===j)continue;const t=performance.now(),P=vcamBusca(G,a,b);peor=Math.max(peor,performance.now()-t);n++;
    if(!P){cruza.push(i+">"+j);continue;}let p=a;for(const q of P){if(!vcamVe(G,p,q))cruza.push(i+">"+j+"*");p=q;}}
  return{mal,lejos,cruza:cruza.slice(0,9),nc:cruza.length,peor,n};})())`));
prueba('todosTienenEntrada', !r.mal.length, r.mal.join(', ')); prueba('aUnPaso', !r.lejos.length, r.lejos.join(', '));
prueba('llegaACualquierLado', !r.nc, `${r.n} caminos, el más lento ${r.peor.toFixed(1)} ms ${r.cruza.join(' ')}`);
const s = JSON.parse(E(`JSON.stringify((()=>{const L=VEC_.lugares,S=VEC_.sitios;return{falta:Object.keys(L).filter(k=>!S[k]||L[k].cupo&&S[k].length!==L[k].cupo),camas:new Set(Object.values(VEC_.gente).map(q=>q.cama)).size};})())`));
prueba('unSitioPorCupo', !s.falta.length, s.falta.join()); prueba('cadaUnoSuCama', s.camas === 10);
const w = JSON.parse(E(`JSON.stringify((()=>{const w=redMundoNuevo({}),antes=JSON.stringify(w.vec.g);let n=0,u="";for(let i=0;i<1800*6;i++){redPasoMisiones(w,[],1/6);if(w.vec.foto!==u){u=w.vec.foto;n++;}}
  misionesFoto(w.mis,w.alijo);const m=JSON.parse(w.mis.texto.vec),c={};let choca=0;for(const id in m.g){const k=m.g[id].en+m.g[id].k;if(c[k])choca++;c[k]=1;}return{n,largo:u.length,choca,todos:Object.values(m.g).every(p=>p.en),vivos:vecVivos(w.vec).length};})())`));
prueba('elServidorLosMueve', w.n > 20 && w.todos && w.vivos === 10, JSON.stringify(w)); prueba('nadieEnElMismoSitio', !w.choca);
process.exit(fallas ? 1 : 0);
