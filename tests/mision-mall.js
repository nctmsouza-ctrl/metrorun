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
  return { ok: lista && !antes && jefe && D.includes('derrota') && tira && A.fase === 2 && F.includes('puerta') && !F.includes('vencido') && !inSafe(C.tablero.x, C.tablero.z), lista, antes, jefe, donde, D, tira, F: [...new Set(F)] };`);

prueba('escalaDeServicio', `limpia(); const q = C.trepa; va(q.x + 0.5, q.z, 0.17); const ini = trepaEmpezar(J.st, 1); let t = 0; for (; t < 40 && J.st.trF; t += 1 / 60) torreMover(J.st, 1 / 60, { ix: 0, iz: 1 }, 'medica');
  for (let f = 0; f < 60; f++) physics(1 / 60, { ix: 0, iz: 0 }); const arriba = Math.abs(J.st.y - C.techo) < 0.1, s = [J.st.x, J.st.y, J.st.z].map(v => +v.toFixed(2));
  const b = trepaEmpezar(J.st, -1); for (let u = 0; u < 40 && J.st.trF; u += 1 / 60) torreMover(J.st, 1 / 60, { ix: 0, iz: -1 }, 'medica'); return { ok: ini && arriba && b && J.st.y < 0.3, t: +t.toFixed(1), s, abajo: +J.st.y.toFixed(2) };`);

prueba('ascensor', `limpia(); const mal = []; for (let k = 0; k <= MT.NF; k++) { irPiso(k); for (let f = 0; f < 40; f++) physics(1 / 60, { ix: 0, iz: 0 }); if (Math.abs(J.st.y - MT.y(k)) > 0.1 || avzPiso(J.st.y) !== k) mal.push([k, J.st.y]); if (!USE.some(u => u.txt.startsWith('ASCENSOR') && Math.abs(u.y - MT.y(k)) < 0.1 && Math.hypot(u.x - J.st.x, u.z - J.st.z) < u.r)) mal.push('uso ' + k); }
  irPiso(0); huecoEmpezar(J.st, 1, false); for (let t = 0; t < 5; t += 1 / 60) torreMover(J.st, 1 / 60, { ix: 0, iz: 0 }); return { ok: !mal.length && Math.abs(J.st.y - MT.y(1)) < 0.1, mal };`);

// con la corriente volviendo, el ascensor baja solo un piso cada tanto: si nadie lo tranca se abre lleno y la puerta deja pasar; trancado, sigue cerrado, no sale nadie y se trepa por el hueco. Se guarda
prueba('ascensorBajaSolo', `const E = CONFIG.avanzadas.ascensor, r = {}, parte = () => { limpia(); arma(); for (const c of A.accesos) { c.vida = C.accesoVida; avzCaja(A, c); } sinHorda(); A.fase = 1; A.arranque = 0.01; A.ola = 999; avzAscCaja(A); const q = C.ascensor; va(q.x, q.z + 2.2); }, cierra1 = () => A.ascCaja.y1 > 1;
  parte(); r.antes = avzAscPiso(A); r.cerrada = cierra1(); const L = []; r.pisos = []; for (let t = 0; t < 36 && !A.asc; t += 0.5) { L.push(...pasa(0.5)); const k = avzAscPiso(A); if (k !== null && k !== r.pisos[r.pisos.length - 1]) r.pisos.push(k); }
  r.abre = A.asc; r.t = Math.round(A.arranque); r.salen = enemies.filter(e => e.ola === 'torre' && e.acceso && e.acceso.q.ruta === C.ascensor.ruta).length; r.puerta = cierra1(); r.guarda = nuevaAvanzada('torre', JSON.parse(JSON.stringify(avanzadaGuardada(Object.assign(A, { fase: 2 }))))).asc;
  A.fase = 1; J.st.hp = 1e6; for (let t = 0; t < 40 && !(r.sale = enemies.some(e => e.acceso && Math.hypot(e.x - C.ascensor.x, e.z - C.ascensor.z) > 6)); t += 0.05) { J.st.hp = 1e6; J.st.invuln = 1; va(C.tablero.x, C.tablero.z); pensarEnemigos(0.05); avanzadaPaso(A, 0.05); }
  parte(); pasa(E.parte + E.cada + 1); r.tarde = avanzadaUsar(A, J, 'ascensor', 'puerta'); r.tranca = juega().includes('tranca') && A.asc; pasa(20); r.nadie = enemies.filter(e => e.acceso && e.acceso.q.ruta === C.ascensor.ruta).length; r.sigue = cierra1(); r.ya = avanzadaUsar(A, J, 'ascensor', 'puerta');
  r.viejo = nuevaAvanzada('torre', { fase: 2, vencido: true, hechos: {} }).asc; limpia(); avzAscCaja(A);
  return { ok: r.antes === null && r.cerrada && r.pisos.join() === Array.from({ length: MT.NF - 1 }, (_, i) => MT.NF - 1 - i).join() && r.abre === 'abre' && r.t < C.arranque - 8 && r.salen === E.trae && !r.puerta && r.guarda === 'abre' && r.sale && r.tarde === null && r.tranca === 'tranca' && !r.nadie && r.sigue && r.ya === 'ya' && r.viejo === 'abre', r };`);
// sacar una batería de lo que hacía andar despierta a las de ese piso, una vez por batería y lejos de quien la saca
prueba('bateriaDespierta', `limpia(); const q = C.baterias[0], p = avzBateria(A, q), D = CONFIG.avanzadas.despierta; sinHorda(); va(p.x, p.z, p.y); const L = avanzadaUsar(A, J, 'bateria', q.id).map(e => e.t), n = enemies.length, cerca = enemies.some(e => Math.hypot(e.x - p.x, e.z - p.z) < D.lejos - 1), piso = enemies.every(e => Math.abs(e.y - p.y) < 1);
  sinHorda(); avanzadaSuelta(A, J); const M = avanzadaUsar(A, J, 'bateria', q.id).map(e => e.t); return { ok: L.join() === 'carga,desenchufa' && n === D.n[0] && !cerca && piso && M.join() === 'carga' && !enemies.length, L, n, cerca, piso, M };`);

// las criaturas suben y bajan la escala del núcleo detrás de la presa (pesadillas-escala.js), y el Manoteo que huye de un piso alto no aparece en la calle
prueba('siguenPorLaEscala', `const R = {}; for (const [de, a] of [[3, 4], [4, 2]]) { limpia(); sinHorda(); A.ola = 999; va(-30, 63, ptY(a)); const e = spawnZombieAt('atrasado', -30, 63, { lvl: 3, y: ptY(de), forzar: true }); let t = 0, bajo = 99;
    for (; t < 45 && !(Math.abs(e.y - ptY(a)) < 0.3 && Math.hypot(e.x - J.st.x, e.z - J.st.z) < 4); t += 0.05) { J.st.hp = 1e6; J.st.invuln = 1; e.prov = e.alert = 9; e.lastX = J.st.x; e.lastZ = J.st.z; e.lastY = J.st.y; pensarEnemigos(0.05); bajo = Math.min(bajo, e.y); } R[de + 'a' + a] = [+t.toFixed(1), +bajo.toFixed(1)]; }
  limpia(); sinHorda(); va(-24, 60.4, ptY(3)); const m = spawnZombieAt('manoteo', -29, 63, { lvl: 3, y: ptY(3), forzar: true }); m.pes.dir = 0; pesPoner(m, 'huye'); let piso = 99; for (let t = 0; t < 4; t += 0.05) { pensarEnemigos(0.05); piso = Math.min(piso, m.y); }
  return { ok: R['3a4'][0] < 45 && R['4a2'][0] < 45 && Object.values(R).every(r => r[1] > 12) && piso > 12, R, piso };`);

prueba('caminoDeLaHorda', `const R = {}; for (const c of C.accesos) { limpia(); A.fase = 1; A.ola = 999; va(C.tablero.x - 1, C.tablero.z - 1); const k = A.accesos.find(a => a.q === c), E = []; for (let i = 0; i < 4; i++) { const e = spawnZombieAt('apretados', c.sale.x - 3 + i * 2, c.sale.z + (i % 2) * 2, { lvl: 3 }); if (e) { e.ola = 'torre'; e.acceso = k; e.home = { x: c.x, z: c.z }; e.leash = 70; E.push(e); } }
    J.st.hp = 1e6; let t = 0; for (; t < 100 && !E.some(e => Math.hypot(e.x - C.tablero.x, e.z - C.tablero.z) < 5); t += 0.05) { J.st.hp = 1e6; J.st.invuln = 1; pensarEnemigos(0.05); avanzadaPaso(A, 0.05); } R[c.nombre] = { s: +t.toFixed(1), donde: E.map(e => [+(e.x - 25).toFixed(1), +(12 - e.z).toFixed(1)]) }; }
  return { ok: Object.values(R).every(r => r.s < 95), R };`);

// en el final, la horda que quedó detrás de una esquina del mall (persiguió a alguien) igual llega al tablero; y con el Ariete vivo sigue entrando
prueba('nadieQuedaPegado', `{ const [x, z] = avzAscVano(); for (const b of qBoxes(x - 0.1, x + 0.1, z - 0.1, z + 0.1)) if (b.y0 === 0) { b.y0 = -60; b.y1 = -59; } } limpia(); sinHorda(); for (const c of A.accesos) { c.vida = 0; avzCaja(A, c); } A.asc = 'abre'; avzAscCaja(A); A.fase = 2; A.jefe = true; va(C.tablero.x, C.tablero.z - 1);
  const asc = { q: { x: C.ascensor.x, z: C.ascensor.z - 0.2, ruta: C.ascensor.ruta }, vida: 0 }, E = [[-41.6, 43.2, 0], [-27, 44.2, 0], [-18.6, 44.2, 1], [-40.1, 64.7, 1], [-26.2, 58.8, 9], [-17.1, 59.3, 9]].map(([x, z, k]) => Object.assign(spawnZombieAt('atrasado', x, z, { lvl: 3, y: 0.17, forzar: true }), { ola: 'torre', acceso: k === 9 ? asc : A.accesos[k], home: { x, z }, leash: 70 }));
  const T = E.map(() => null); for (let t = 0; t < 90 && T.includes(null); t += 0.05) { J.st.hp = 1e6; J.st.invuln = 1; pensarEnemigos(0.05); avanzadaPaso(A, 0.05); E.forEach((e, i) => { if (T[i] === null && Math.hypot(e.x - J.st.x, e.z - J.st.z) < 6) T[i] = Math.round(t); }); }
  A.jefe = null; return { ok: !T.includes(null), T };`);

// el Ariete de la torre: solo trae menos vida, suelta munición al cambiar de fase una vez, y si el jugador se va vuelve con la misma herida
prueba('jefeSoloYBalas', `limpia(); A = nuevaAvanzada('torre', { fase: 2 }); va(25 - 20, 12 + 38, 0); const L = []; avzLlama(A, L); const e = A.jefe, entera = Math.round(ARI.vida * (1 + CJ_.danoPorNivel * (e.lvl - 1))), max = e.max, n = () => pasa(0.1).filter(t => t === 'balas').length, B = [n()]; e.ari.acc = 'anda'; e.ari.fase = 2; B.push(n(), n()); e.ari.fase = 3; B.push(n(), n());
  e.hp = max * 0.4; removeEnemy(e); const R = pasa(0.05), h = A.herido; A.jefe = null; avzLlama(A, [], true); const r = { L: L.map(q => q.t), max, entera, B, R, h: +h.toFixed(2), vuelve: +(A.jefe.hp / A.jefe.max).toFixed(2) }; removeEnemy(A.jefe); A.jefe = null;
  return { ok: Math.abs(max / entera - C.jefeSolo) < 0.01 && B.join() === '0,1,0,1,0' && R.includes('retira') && r.vuelve === 0.4, r };`);

prueba('barricadaCierra', `const R = {}; for (const q of C.accesos) { limpia(); cierra(q); sinHorda(); A.ola = 999; const s = q.ruta[q.id === 'oeste' ? 1 : 0], dx = s[0] - q.x, dz = s[1] - q.z, l = Math.hypot(dx, dz), e = spawnZombieAt('apretados', q.x - dx / l * 2.6, q.z - dz / l * 2.6, { lvl: 1, forzar: true });
    for (let f = 0; f < 240; f++) { e.vx = dx / l * 2; e.vz = dz / l * 2; moveEnemy(e, 1 / 60); } R[q.nombre] = +((e.x - q.x) * dx / l + (e.z - q.z) * dz / l).toFixed(2); } return { ok: Object.values(R).every(v => v < 0), R };`);

prueba('arenaDelAriete', `limpia(); A = nuevaAvanzada('torre', { fase: 2 }); const p = CONFIG.jefeAriete.pruebaEn; va(p.x, p.z, p.y); avzLlama(A, []); const e = A.jefe, v = new Set(); let choca = 0, anda = 0, x = e.x, z = e.z;
  for (let t = 0; t < 60; t += 0.05) { J.st.hp = 1e6; const a = t * 0.35; va(X0(-20 + 9 * Math.cos(a)), Z0(-38 + 16 * Math.sin(a)), 0); pensarEnemigos(0.05); avanzadaPaso(A, 0.05); if (A.jefe) { v.add(e.ari.acc); anda += Math.hypot(e.x - x, e.z - z); x = e.x; z = e.z; if (!e.air && ariTopa(e, e.x, e.z)) choca++; } }
  return { ok: v.has('embestida') || v.has('carga') || v.has('apunta'), acciones: [...v], anda: Math.round(anda), choca };`.replace(/X0\(/g, '(25 + ').replace(/Z0\(/g, '(12 - '));
console.log(fallas ? `${fallas} prueba(s) fallaron` : 'misión del mall OK');
process.exit(fallas ? 1 : 0);
