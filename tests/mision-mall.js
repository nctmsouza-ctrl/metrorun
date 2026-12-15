// La misión del generador y el Ariete en el mall grande y su torre médica (?prueba=real): reglas en Node, con el mapa real y la física del juego.
// Uso: node tests/mision-mall.js   (que todo se alcance a pie lo revisa tests/pajaritos.js)
process.env.MAPA_PRUEBA = 'real';
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} mall.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  for (const u of DUS) if ([PAJARITOS.u, PT.u, ...PAJARITOS.u2].includes(u)) while (!stepDU(u, performance.now(), 1e9));
  var C = CONFIG.avanzadas.torre, J = players[0], A;
  var limpia = () => { for (const e of enemies.slice()) removeEnemy(e); NOISES.length = 0; SEGURAS.length = 0; simSemilla(5); Object.assign(J.prog, { lvl: 3, voc: 'atleta' }); Object.assign(J.st, { hp: 1e6, inmovil: false }); torreSuelta(J.st); if (A) avanzadaCalmar(A); A = nuevaAvanzada('torre'); };
  var va = (x, z, y = 0.17) => Object.assign(J.st, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true });
  var pasa = s => { const L = []; for (let t = 0; t < s; t += 0.05) L.push(...avanzadaPaso(A, 0.05)); return L.map(e => e.t); };
  var tecla = g => g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : mjEnMarca(g) ? 0 : -1;
  var juega = () => { const L = [], w = A.trabajos.get(J.id); if (!w) throw Error('no empezó el minijuego'); for (let t = 0; t < 12 && A.trabajos.has(J.id); t += 0.05) { const k = tecla(w.juego); if (k >= 0) avanzadaTecla(A, J, k); L.push(...avanzadaPaso(A, 0.05)); } return L.map(e => e.t); };
  var cierra = q => { const s = q.ruta[q.id === 'oeste' ? 1 : 0]; const l = Math.hypot(s[0] - q.x, s[1] - q.z); va(q.x + (s[0] - q.x) / l * 1.9, q.z + (s[1] - q.z) / l * 1.9); const r = avanzadaUsar(A, J, 'acceso', q.id); if (r) throw Error(q.id + ': ' + r); return juega(); };
  var arma = () => { for (const q of C.fusibles) { va(q.x, q.z, C.techo); avanzadaUsar(A, J, 'fusible', q.id); juega(); }
    for (const q of C.baterias) { const p = avzBateria(A, q); va(p.x, p.z, p.y); avanzadaUsar(A, J, 'bateria', q.id); va(C.tablero.x, C.tablero.z); avanzadaUsar(A, J, 'tablero'); juega(); } };
  var sinHorda = () => { for (const e of enemies.slice()) if (!e.ari) removeEnemy(e); };
`);

prueba('misionCompleta', `limpia(); arma(); const lista = avzLista(A), L = []; sinHorda(); L.push(...cierra(C.accesos[0])); sinHorda(); L.push(...cierra(C.accesos[1])); const antes = L.includes('jefe'); sinHorda(); L.push(...cierra(C.accesos[2]));
  const e = A.jefe, jefe = L.includes('jefe') && !!e && !ariTopa(e, e.x, e.z), donde = e && [e.x - 25, 12 - e.z]; e.hp = 0; const D = pasa(0.1);
  va(C.tablero.x, C.tablero.z); avanzadaUsar(A, J, 'tablero'); const tira = juega().includes('arranca'); const F = []; for (let k = 0; k < 60 && A.fase < 2; k++) { F.push(...pasa(1)); sinHorda(); }
  return { ok: lista && !antes && jefe && D.includes('derrota') && tira && A.fase === 2 && F.includes('vencido') && inSafe(C.tablero.x, C.tablero.z), lista, antes, jefe, donde, D, tira, F: [...new Set(F)] };`);

prueba('escalaDeServicio', `limpia(); const q = C.trepa; va(q.x + 0.5, q.z, 0.17); const ini = trepaEmpezar(J.st, 1); let t = 0; for (; t < 40 && J.st.trF; t += 1 / 60) torreMover(J.st, 1 / 60, { ix: 0, iz: 1 }, 'medica');
  for (let f = 0; f < 60; f++) physics(1 / 60, { ix: 0, iz: 0 }); const arriba = Math.abs(J.st.y - C.techo) < 0.1, s = [J.st.x, J.st.y, J.st.z].map(v => +v.toFixed(2));
  const b = trepaEmpezar(J.st, -1); for (let u = 0; u < 40 && J.st.trF; u += 1 / 60) torreMover(J.st, 1 / 60, { ix: 0, iz: -1 }, 'medica'); return { ok: ini && arriba && b && J.st.y < 0.3, t: +t.toFixed(1), s, abajo: +J.st.y.toFixed(2) };`);

prueba('ascensor', `limpia(); const mal = []; for (let k = 0; k <= MT.NF; k++) { irPiso(k); for (let f = 0; f < 40; f++) physics(1 / 60, { ix: 0, iz: 0 }); if (Math.abs(J.st.y - MT.y(k)) > 0.1 || avzPiso(J.st.y) !== k) mal.push([k, J.st.y]); if (!USE.some(u => u.txt.startsWith('ASCENSOR') && Math.abs(u.y - MT.y(k)) < 0.1 && Math.hypot(u.x - J.st.x, u.z - J.st.z) < u.r)) mal.push('uso ' + k); }
  irPiso(0); huecoEmpezar(J.st, 1, false); for (let t = 0; t < 5; t += 1 / 60) torreMover(J.st, 1 / 60, { ix: 0, iz: 0 }); return { ok: !mal.length && Math.abs(J.st.y - MT.y(1)) < 0.1, mal };`);

prueba('caminoDeLaHorda', `const R = {}; for (const c of C.accesos) { limpia(); A.fase = 1; A.ola = 999; va(C.tablero.x - 1, C.tablero.z - 1); const k = A.accesos.find(a => a.q === c), E = []; for (let i = 0; i < 4; i++) { const e = spawnZombieAt('apretados', c.sale.x - 3 + i * 2, c.sale.z + (i % 2) * 2, { lvl: 3 }); if (e) { e.ola = 'torre'; e.acceso = k; e.home = { x: c.x, z: c.z }; e.leash = 70; E.push(e); } }
    J.st.hp = 1e6; let t = 0; for (; t < 100 && !E.some(e => Math.hypot(e.x - C.tablero.x, e.z - C.tablero.z) < 5); t += 0.05) { J.st.hp = 1e6; J.st.invuln = 1; pensarEnemigos(0.05); avanzadaPaso(A, 0.05); } R[c.nombre] = { s: +t.toFixed(1), donde: E.map(e => [+(e.x - 25).toFixed(1), +(12 - e.z).toFixed(1)]) }; }
  return { ok: Object.values(R).every(r => r.s < 95), R };`);

prueba('barricadaCierra', `const R = {}; for (const q of C.accesos) { limpia(); cierra(q); sinHorda(); A.ola = 999; const s = q.ruta[q.id === 'oeste' ? 1 : 0], dx = s[0] - q.x, dz = s[1] - q.z, l = Math.hypot(dx, dz), e = spawnZombieAt('apretados', q.x - dx / l * 2.6, q.z - dz / l * 2.6, { lvl: 1, forzar: true });
    for (let f = 0; f < 240; f++) { e.vx = dx / l * 2; e.vz = dz / l * 2; moveEnemy(e, 1 / 60); } R[q.nombre] = +((e.x - q.x) * dx / l + (e.z - q.z) * dz / l).toFixed(2); } return { ok: Object.values(R).every(v => v < 0), R };`);

prueba('arenaDelAriete', `limpia(); A = nuevaAvanzada('torre', { fase: 2 }); const p = CONFIG.jefeAriete.pruebaEn; va(p.x, p.z, p.y); avzLlama(A, []); const e = A.jefe, v = new Set(); let choca = 0, anda = 0, x = e.x, z = e.z;
  for (let t = 0; t < 60; t += 0.05) { J.st.hp = 1e6; const a = t * 0.35; va(X0(-20 + 9 * Math.cos(a)), Z0(-38 + 16 * Math.sin(a)), 0); pensarEnemigos(0.05); avanzadaPaso(A, 0.05); if (A.jefe) { v.add(e.ari.acc); anda += Math.hypot(e.x - x, e.z - z); x = e.x; z = e.z; if (!e.air && ariTopa(e, e.x, e.z)) choca++; } }
  return { ok: v.has('embestida') || v.has('carga') || v.has('apunta'), acciones: [...v], anda: Math.round(anda), choca };`.replace(/X0\(/g, '(25 + ').replace(/Z0\(/g, '(12 - '));
console.log(fallas ? `${fallas} prueba(s) fallaron` : 'misión del mall OK');
process.exit(fallas ? 1 : 0);
