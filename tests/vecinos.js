// La vida de la gente de PM-01 (js/juego/vecinos.js): rutinas, condiciones, muertes y lo guardado. Solo reglas, sin mapa.
// Uso: node tests/vecinos.js   ·   con "tabla" al final, muestra cómo le va a cada manera de jugar
const vm = require('vm'), fs = require('fs'), path = require('path');
const g = vm.createContext({ CONFIG: { cielo: { diaMinutos: 30, horaInicio: 18.6 } }, clamp: (x, a, b) => Math.min(b, Math.max(a, x)) });
let s = 1; const siembra = n => { s = n; };
const azar = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
for (const f of ['js/config-vecinos.js', 'js/juego/vecinos.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), g, f);
g.azar = azar; vm.runInContext('Math.random = azar', g);
const E = c => vm.runInContext(c, g), F = Object.fromEntries(['vecNuevo', 'vecPaso', 'vecTrae', 'vecGuardado', 'vecVivos', 'vecEtapa'].map(k => [k, E(k)])), V_ = E('VEC_'); V_.mueren = true;
// juega "dias" días; plan(v, dia, hechos, cada) se llama una vez por hora del juego
function corre(semilla, dias, plan, cada) {
  siembra(semilla); const v = F.vecNuevo(), H = {}, ev = [], dt = 5, dia = 1800; let hora = -1;
  for (let t = 0; t < dias * dia; t += dt) { const h = (18.6 + t * 24 / dia) % 24, n = Math.floor(t * 24 / dia); if (n !== hora) { hora = n; plan(v, t / dia, H, n); } for (const e of F.vecPaso(v, dt, h, H)) ev.push({ ...e, dia: t / dia }); if (cada) cada(v, h, t / dia); }
  return { v, ev, muertos: ev.filter(e => e.t === 'muere') };
}
const planes = {
  'nadie hace nada': () => {},
  'solo combate, trae a Catalina tarde': (v, d, H) => { H.medica = d > 3.5; },
  'hace misiones, no trae comida': (v, d, H) => { H.medica = d > 0.8; H.luz = d > 2; H.agua = d > 4; },
  'trae comida, sin misiones': (v, d, H, n) => { if (n % 24 === 12) F.vecTrae(v, 'conservas'); },
  'juega parejo': (v, d, H, n) => { H.medica = d > 0.8; H.luz = d > 2; H.agua = d > 4; if (n % 24 === 12) F.vecTrae(v, 'conservas'); if (n === 6 || n % 72 === 60) F.vecTrae(v, 'correa'); },
};
if (process.argv.includes('tabla')) for (const k in planes) for (const sem of [1, 2, 3]) { const r = corre(sem, 10, planes[k]); console.log(k.padEnd(38), 'vivos', F.vecVivos(r.v).length, '·', r.muertos.map(e => `${e.id} ${e.causa} día ${e.dia.toFixed(1)}`).join(', ') || 'nadie muere'); }
let fallas = 0; const prueba = (n, ok, d = '') => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} vecinos.${n} ${d}`); };
{ const r = [1, 2, 3, 4, 5].map(i => corre(i, 10, planes['juega parejo'])); prueba('jugandoParejoNadieMuere', r.every(q => !q.muertos.length), r.map(q => q.muertos.length).join()); }
{ const r = corre(1, 14, planes['nadie hace nada']), m = r.muertos; prueba('sinAyudaMueren', m.length >= 5, m.length + ' en 14 días');
  prueba('nuncaDosSeguidas', m.every((e, i) => !i || e.dia - m[i - 1].dia >= V_.entre - 0.01));
  prueba('siempreAvisa', m.every(e => { const a = r.ev.find(q => q.t === 'etapa' && q.id === e.id && q.e === 3); return a && e.dia - a.dia > 0.25; }), m.map(e => ((e.dia - r.ev.filter(q => q.t === 'etapa' && q.id === e.id && q.e === 3).pop().dia) * 30).toFixed(0) + ' min').join(', ')); }
{ const c = {}, ho = {}; let cupo = true, n = 0;
  corre(3, 5, planes['juega parejo'], (v, h, d) => { if (d < 0.3) return; n++; const L = {}; for (const id of F.vecVivos(v)) { const e = v.g[id].en; L[e] = (L[e] || 0) + 1; ((c[id] ||= {})[e] ||= 0); c[id][e] += 24 * 5 / 1800 / 4.7; if (e === 'cama') (ho[h >= 23 || h < 6 ? 'n' : 'd'] ||= 0), ho[h >= 23 || h < 6 ? 'n' : 'd']++; } for (const k in L) if (L[k] > V_.lugares[k].cupo) cupo = false; });
  prueba('nadieSobraEnUnLugar', cupo);
  prueba('duermenDe5a11Horas', Object.values(c).every(q => q.cama > 5 && q.cama < 11), Object.entries(c).map(([k, q]) => k + ' ' + q.cama.toFixed(1)).join(', '));
  prueba('todosComen', Object.values(c).every(q => q.mesa > 0.6 && q.mesa < 4), Object.entries(c).map(([k, q]) => k + ' ' + (q.mesa || 0).toFixed(1)).join(', '));
  prueba('duermenDeNoche', ho.n > ho.d, `${ho.n} de noche, ${ho.d} de día`);
  prueba('cadaUnoTieneLoSuyo', c.norma.cocina > 1.5 && c.sonia.costura > 1.5 && c.amaro.luche > 1.5 && c.eladio.compuerta > 1 && !c.amaro.cocina, JSON.stringify(Object.fromEntries(Object.entries(c).map(([k, q]) => [k, Object.entries(q).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([a, b]) => a + ' ' + b.toFixed(1)).join(' ')])))); }
{ const r = corre(2, 6, planes['nadie hace nada']), a = JSON.stringify(r.v), b = JSON.stringify(F.vecGuardado(JSON.parse(a))); prueba('guardaIgual', a === b);
  prueba('guardadoRoto', F.vecVivos(F.vecGuardado({ g: { norma: { d: ['x'], en: 'constructor' } }, comida: NaN })).length === 10 && F.vecVivos(F.vecGuardado(null)).length === 10);
  prueba('viajaChico', JSON.stringify(Object.fromEntries(Object.entries(r.v.g).map(([k, p]) => [k, [p.en, F.vecEtapa(p)]]))).length < 400); }
process.exit(fallas ? 1 : 0);
