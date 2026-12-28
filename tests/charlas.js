// Lo que dice la gente de PM-01 (config-charlas*.js y js/juego/charlas.js): que no se repita, que las condiciones existan y que nadie hable de lo que todavía no se sabe. Solo reglas.
// Uso: node tests/charlas.js   ·   con "letras" al final, cuántas letras costaría grabarlo
const vm = require('vm'), fs = require('fs'), path = require('path');
const g = vm.createContext({ CONFIG: {}, performance: { now: () => 1e9 }, st: { hp: 100 }, hpMax: () => 100, enRed: false, red: { jugadores: [] }, saveProg() {}, vozClaveN: t => { let h = 0; for (const c of t) h = Math.imul(h, 31) + c.charCodeAt(0) >>> 0; return h; } });
const lee = f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), g, f), E = c => vm.runInContext(c, g);
for (const f of ['js/config-charlas.js', 'js/config-charlas-2.js', 'js/config-charlas-3.js', 'js/config-charlas-entre.js', 'js/config-charlas-duelo.js']) lee(f);
E(`var prog = { sal: { n: 0, r: 0 }, voc: 'vecina', cha: null }, chaLimpia = () => ({ s: [], t: {}, m: [] }), VECV = { v: { g: {} } }, vecEtapa = () => 0, PAS = { tarde: true };`); lee('js/juego/charlas.js'); E(`chaPasa = () => PAS;`);
E(`for(const id in CHA_.gente)VECV.v.g[id]={}`); const C = E('CHA_'), G = C.gente, ids = Object.keys(G);
let fallas = 0; const prueba = (n, ok, d = '') => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} charlas.${n} ${typeof d === 'string' ? d : JSON.stringify(d)}`); };
// las condiciones: las que calcula chaPasa, "marca:" y "enfermo:"
const src = fs.readFileSync(path.join(__dirname, '../js/juego/charlas.js'), 'utf8'), sabe = new Set([...src.slice(src.indexOf('  return{'), src.indexOf('function chaVale')).matchAll(/[{,\s](\w+):/g)].map(m => m[1]));
const si = []; for (const id of ids) { for (const t of G[id].temas) si.push(t[1]); for (const s of G[id].suelto) si.push(s[0]); } for (const e of C.entre) si.push(e[0]);
const marcas = new Set(['renata.quedo', 'renata.corrio']); for (const id of ids) for (const t of G[id].temas) for (const o of t[3] || []) if (o[2]) marcas.add(o[2]);
const malas = [...new Set(si.flatMap(s => s.split('&')).filter(Boolean).map(q => q.replace('!', '')))].filter(q => { const [a, b] = q.split(':'); return a === 'marca' ? !marcas.has(b) : (a === 'enfermo' || a === 'murio') && b ? !G[b] : !sabe.has(a); });
prueba('condicionesQueExisten', !malas.length, malas.join());
const T = []; for (const id of ids) { for (const t of G[id].temas) T.push(...t[2], ...(t[3] || []).flatMap(o => [o[0], o[1]])); T.push(...G[id].suelto.map(s => s[1])); } for (const e of C.entre) T.push(...e[2].map(l => l[1]));
const sueltas = ids.flatMap(id => G[id].suelto.map(s => s[1])).filter(t => t !== '...'); prueba('sinFrasesDuplicadas', new Set(sueltas).size === sueltas.length, `${T.length} frases ${sueltas.filter((t, i) => sueltas.indexOf(t) !== i).join(' | ')}`);
prueba('nadieDiceLoQueNoSeSabe', !T.some(t => /\bKim\b|undefined|\{(?![oa]\})/.test(t)), T.filter(t => /\bKim\b/.test(t)).join(' | '));
// hablarle muchas veces seguidas, sin que pase nada: no se repite ninguna hasta haberlas dicho todas
for (const id of ids) { E(`prog.cha = null; prog.sal.n = 0;`); const D = []; let r; for (let i = 0; i < 80 && (r = E(`(()=>{const t=chaToca('${id}');if(!t)return null;if(t.tema){const o=(t.op||[])[0];chaTemaDicho('${id}',t.tema[0],o&&o[2]);return '#'+t.tema[0];}chaAnota(t.k);return t.frases[0];})()`)); i++) { if (r !== '...' && D.includes(r)) break; D.push(r); } prueba('sinRepetir_' + id, D.length >= 15, `${D.length} antes de volver a la primera (${r})`); }
// cada salida trae un pedazo nuevo de su historia, uno por vez
{ E(`prog.cha = null; PAS = { tarde: true, medica: true, luz: true, agua: true, filtro: true, turno: true };`); const r = ids.map(id => { let n = 0; for (let s = 0; s < 12; s++) { E(`prog.sal.n = ${s}`); const c = E(`(()=>{let k=0;for(let i=0;i<4;i++){const t=chaToca('${id}');if(t&&t.tema){k++;chaTemaDicho('${id}',t.tema[0],(t.op||[])[0]?.[2]);}else if(t)chaAnota(t.k);}return k;})()`); if (s && c > 1) n = -99; n += c; } return [id, n]; }); prueba('unPedazoPorSalida', r.every(q => q[1] >= 4), r); }
// con alguien muerto: quien lo quería lo dice primero, y nadie lo nombra como si estuviera
{ const malo = [], falta = []; for (const m of ids) { E(`prog.cha = null; prog.sal.n = 0; for (const k in VECV.v.g) VECV.v.g[k] = {}; VECV.v.g.${m} = { muere: { dia: 1 } }; PAS = { tarde: true, medica: true, luz: true, agua: true, filtro: true, turno: true, murio: true };`);
    for (const id of ids) if (id !== m) for (let i = 0; i < 70; i++) { const q = JSON.parse(E(`(()=>{const t=chaToca('${id}');if(t.tema){chaTemaDicho('${id}',t.tema[0]);return JSON.stringify([t.tema[1],...t.frases]);}chaAnota(t.k);return JSON.stringify([(CHA_.gente['${id}'].suelto.find(s=>s[1]===t.frases[0])||[''])[0],...t.frases]);})()`)); if (!i && G[id].temas.some(t => t[1] === 'murio:' + m) && q[0] !== 'murio:' + m) falta.push(id + '>' + m); if (!q[0].includes('murio') && q.slice(1).some(t => t.includes(E('CHA_NOM')[m]))) malo.push(q[1]); if (i % 8 === 7) E('prog.sal.n++'); } }
  prueba('nadieNombraAlMuertoComoVivo', !malo.length, malo.slice(0, 3).join(' | ')); prueba('quienLoQueriaLoDicePrimero', !falta.length, falta.join()); }
// comiendo lo que trajiste, o con poca comida, primero conversan de eso; después de oírlo todo, vuelven a lo de siempre
for (const c of ['trajo', 'poca']) { E(`prog.cha = null; for (const k in VECV.v.g) VECV.v.g[k] = {}; PAS = { ${c}: true, tarde: true }; CHA.oido = {};`); const N = C.entre.filter(e => e[0] === c).length, D = []; for (let i = 0; i < N + 3; i++) D.push(E(`(()=>{const e=chaEntre(${JSON.stringify(ids.map(id => ({ id, x: 0, z: 0, en: 'mesa' })))});chaAnota(chaClaveEntre(e));return e[0];})()`)); prueba('laMesaHablaDeLaComida_' + c, N >= 6 && D.slice(0, N).every(q => q === c) && D.slice(N).every(q => q !== c), D); }
if (process.argv.includes('letras')) console.log(T.join('').length, 'letras');
process.exit(fallas ? 1 : 0);
