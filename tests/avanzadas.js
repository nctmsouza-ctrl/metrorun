// Reglas de las avanzadas (js/juego/avanzadas.js) en Node, sin navegador: los puestos de la torre médica, la horda y el guardado.
// Uso: node tests/avanzadas.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} avanzadas.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  RUT.ms = Infinity; // rutas sin el tope de reloj, que depende del PC
  var C = CONFIG.avanzadas.torre, J = players[0];
  var limpia = () => { for (const e of enemies.slice()) removeEnemy(e); NOISES.length = 0; SEGURAS.length = 0; simSemilla(5); Object.assign(J.prog, { lvl: 3, voc: 'atleta' }); Object.assign(J.st, { hp: 1e6, inmovil: false }); if (globalThis.A) avanzadaCalmar(A); return globalThis.A = nuevaAvanzada('torre'); };
  var va = (x, z, y = 0, j = J) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0 });
  var pasa = (s, js = players) => { const L = []; for (let t = 0; t < s; t += 0.05) L.push(...avanzadaPaso(A, 0.05, js)); return L.map(e => e.t); };
  var teclaBuena = g => g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : mjEnMarca(g) ? 0 : -1;
  var juega = () => { const L = [], w = A.trabajos.get(J.id); if (!w) throw Error('no empezó el minijuego'); for (let t = 0; t < 12 && A.trabajos.has(J.id); t += 0.05) { const k = teclaBuena(w.juego); if (k >= 0) avanzadaTecla(A, J, k); L.push(...pasa(0.05)); } return L; };
  var cierra = q => { avanzadaUsar(A, J, 'acceso', q.id); juega(); };
  var arma = () => { for (const q of C.fusibles) { va(q.x, q.z, C.techo); avanzadaUsar(A, J, 'fusible', q.id); juega(); }
    for (const q of C.baterias) { const p = avzBateria(A, q); va(p.x, p.z, p.y); avanzadaUsar(A, J, 'bateria', q.id); va(C.tablero.x, C.tablero.z + 0.5); avanzadaUsar(A, J, 'tablero'); juega(); } };
  var libre = (x, y, z) => !boxes.some(b => x + R > b.x0 && x - R < b.x1 && z + R > b.z0 && z - R < b.z1 && y + 1.5 > b.y0 && y + 0.3 < b.y1);
`);

prueba('puntosAlcanzables', `const mal = []; const ve = (n, q, y) => { // hay dónde pararse a menos de 1,6 m de cada punto
    for (let a = 0; a < 6.3; a += 0.4) for (const r of [0.6, 1, 1.5]) if (libre(q.x + Math.cos(a) * r, y, q.z + Math.sin(a) * r)) return; mal.push(n); };
  C.fusibles.forEach(q => ve(q.id, q, C.techo)); C.baterias.forEach(q => q.lugares.forEach((l, i) => ve(q.id + ' lugar ' + i, { x: C.x + l.x, z: C.z + l.z }, MT.y(l.piso)))); ve('bitacora', C.bitacora, 0.17); ve('tablero', C.tablero, 0.17); ve('botiquin', C.botiquin, 0.17); ve('premio', C.premio, C.techo);
  if (!libre(C.trepa.x, 0, C.trepa.z)) mal.push('trepaAbajo'); if (!libre(C.trepa.x, C.techo, C.trepa.zTecho)) mal.push('trepaArriba');
  for (const q of C.accesos) { if (!libre(q.x, 0.17, q.z)) mal.push('vano ' + q.id); if (!libre(q.sale.x, 0, q.sale.z)) mal.push('sale ' + q.id); }
  return { ok: !mal.length, mal };`);

prueba('techoDondeSePisa', `va(C.premio.x, C.premio.z, C.techo + 0.5); for (let f = 0; f < 60; f++) physics(1 / 60, { ix: 0, iz: 0 }); return { ok: Math.abs(J.st.y - C.techo) < 0.1, y: +J.st.y.toFixed(2) };`);

prueba('recorridoCompleto', `limpia(); arma(); const lista = avzLista(A), fase = A.fase; va(C.tablero.x, C.tablero.z + 0.5); avanzadaUsar(A, J, 'tablero'); const tira = juega().includes('arranca');
  pasa(5); const detenido = A.arranque < 0.1; // con los tres accesos abiertos no avanza
  for (const e of enemies.slice()) removeEnemy(e);
  for (const q of C.accesos.slice(0, 2)) { va(q.x + (q.id === 'oeste' ? 1.2 : 0), q.z - (q.id === 'sur' ? 1.2 : 0)); cierra(q); }
  const cerrados = 3 - avzRotos(A); let L = []; for (let k = 0; k < 60 && A.fase < 2; k++) { L.push(...pasa(1)); for (const e of enemies.slice()) removeEnemy(e); }
  return { ok: lista && tira && fase === 1 && detenido && cerrados === 2 && A.fase === 2 && L.includes('encendida') && L.includes('jefe') && !inSafe(C.x, C.z) && avzRotos(A) === 3, lista, fase, detenido, cerrados, final: A.fase };`);

prueba('arieteAlCerrarLosTres', `const cierraYMira = n => { limpia(); const L = []; A.ola = 999; for (const q of C.accesos.slice(0, n)) { for (const e of enemies.slice()) if (!e.ari) removeEnemy(e); va(q.x + (q.id === 'oeste' ? 1.2 : q.id === 'este' ? -1.2 : 0), q.z - (q.id === 'sur' ? 1.2 : 0)); cierra(q); } return !!A.jefe; };
  const dos = cierraYMira(2), tres = cierraYMira(3), fase = A.fase, z = A.jefe; z.hp = 0; const L = pasa(0.1), v = A.vencido, segura = inSafe(C.x, C.z); arma(); A.arranque = C.arranque - 0.02; va(C.x, C.z); const M = pasa(0.2);
  return { ok: !dos && tres && fase === 1 && L.includes('derrota') && v && !segura && A.fase === 2 && M.includes('vencido') && !M.includes('jefe') && !A.jefe && inSafe(C.x, C.z), dos, tres, fase, L, M };`);

prueba('alejarseCorta', `limpia(); const q = C.fusibles[0]; va(q.x, q.z, C.techo); avanzadaUsar(A, J, 'fusible', q.id); pasa(1); va(q.x + 5, q.z, C.techo); const L = pasa(5); return { ok: L.includes('corta') && !A.hechos[q.id] && A.fase === 0, L };`);

// cada cortina baja recién cuando se hacen las letras, choca para todos, por arriba se ve y se dispara, y se levanta desde los dos lados
prueba('cortinaFrenaATodos', `const R = {}; for (const q of C.accesos) { limpia(); const Q = CTN_Q[q.id], c = A.accesos.find(c => c.q.id === q.id), t = Q.agarra[0], en = (d, y) => ctnPunto(Q, t, CTN_D + d, y), pasa1 = () => { const p = en(-2); va(p.x, p.z, 0.17); J.st.onGround = true; J.cam.yaw = Math.atan2(-Q.n[0], -Q.n[1]); for (let f = 0; f < 90; f++) physics(1 / 60, { ix: 0, iz: 1, jumpPressed: f === 12, jumpHeld: f > 11 }); return ctnDonde(Q, J.st.x, J.st.z).d; };
    const libre = pasa1(); let p = en(-1); va(p.x, p.z); avanzadaUsar(A, J, 'acceso', q.id); A.ola = 999; pasa(1.6); const quieta = c.baja; cierra(q); const frena = pasa1(), choca = c.cajas.every(b => b.y1 > b.y0), reja = c.cajas.some(b => b.reja), abre = [];
    for (const d of [-0.8, 0.8]) { c.vida = C.accesoVida; c.baja = 1; avzCaja(c); p = en(d); va(p.x, p.z); pasa(1.6); avanzadaUsar(A, J, 'levanta', q.id); pasa(4); abre.push(c.vida === 0 && c.baja === 0); }
    R[q.id] = { libre, quieta, frena, choca, reja, abre }; }
  return { ok: Object.values(R).every(r => r.libre > 1 && r.quieta < 0.05 && r.frena < CTN_D && r.choca && r.reja && r.abre.every(Boolean)), R };`);

// a medio bajar, soltarla la devuelve arriba; y quien la baja termina parado frente a ella, no encima
prueba('cortinaSuelta', `limpia(); const q = C.accesos[0], c = A.accesos[0], Q = CTN_Q[q.id], p = ctnPunto(Q, Q.agarra[0], -0.8); va(p.x, p.z); A.ola = 999; avanzadaUsar(A, J, 'acceso', q.id); pasa(1.6); const w = A.trabajos.get(J.id); for (let k = 0; k < 2; k++) avanzadaTecla(A, J, w.juego.sec[w.juego.n]); pasa(1); const media = c.baja, tira = ctnTiran(A).length;
  va(p.x, p.z - 6); pasa(0.2); const nadie = ctnTiran(A).length; pasa(3); const sube = c.baja; va(p.x, p.z); cierra(q); const d = ctnDonde(Q, J.st.x, J.st.z).d - CTN_D;
  return { ok: media > 0.1 && media < 0.9 && tira === 1 && nadie === 0 && sube === 0 && c.vida === C.accesoVida && c.baja === 1 && Math.abs(d + CTN_.lejos) < 0.1, media, tira, nadie, sube, d };`);

prueba('perraNoQuedaAfuera', `const r = []; for (const q of C.accesos) for (const l of [-1, 1]) { limpia(); A.ola = 999; const Q = CTN_Q[q.id], p = ctnPunto(Q, Q.agarra[0], CTN_D - 0.9), f = ctnPunto(Q, Q.agarra[0] + l, CTN_D + 1.3); va(p.x, p.z);
  const c = J.can = perroNuevo(J); Object.assign(c, { x: f.x, z: f.z, y: J.st.y }); avanzadaUsar(A, J, 'acceso', q.id); const w = A.trabajos.get(J.id);
  for (let t = 0; t < 12 && A.trabajos.has(J.id); t += 0.05) { const k = teclaBuena(w.juego); if (k >= 0) avanzadaTecla(A, J, k); perroPaso(J, c, 0.05); pasa(0.05); }
  r.push([q.id, l, A.accesos.find(c => c.q.id === q.id).baja, +(ctnDonde(Q, c.x, c.z).d - CTN_D).toFixed(2)]); J.can = null; }
  return { ok: r.every(x => x[3] < -0.3), r };`);

prueba('hordaRompeYEntra', `limpia(); const q = C.accesos[0]; va(q.x, q.z - 1.5); cierra(q); va(C.tablero.x, C.tablero.z + 1);
  const c = A.accesos[0]; for (let i = 0; i < 6; i++) { const e = spawnZombieAt('apretados', q.sale.x + i % 3 * 1.6 - 1.6, q.sale.z + (i > 2 ? 1.5 : 0), { lvl: 3, forzar: true }); if (e) { e.ola = 'torre'; e.acceso = c; e.home = { x: q.x, z: q.z }; e.leash = 70; } }
  A.ola = 999; let cede = 0, cae = 0, t = 0; for (; t < 90 && !cae; t += 0.05) { pensarEnemigos(0.05); for (const e of avanzadaPaso(A, 0.05)) { if (e.t === 'cede') cede = t; if (e.t === 'cae') cae = t; } }
  for (let k = 0; k < 200; k++) { pensarEnemigos(0.05); avanzadaPaso(A, 0.05); } const dentro = enemies.filter(e => e.x > C.x - C.ancho / 2 && e.x < C.x + C.ancho / 2 && e.z > C.z - C.fondo / 2 && e.z < C.z + C.fondo / 2).length;
  return { ok: cede > 0 && cae > cede && cae > 12 && cae < 75 && dentro > 0, cede: +cede.toFixed(1), cae: +cae.toFixed(1), dentro };`);

prueba('soloArribaSePausa', `limpia(); const q = C.accesos[0]; va(q.x, q.z - 1.5); cierra(q); A.ola = 999;
  for (let i = 0; i < 4; i++) { const e = spawnZombieAt('apretados', q.x - 3 + i * 2, q.z + 0.9, { lvl: 3, forzar: true }); if (e) e.prov = 1e4; }
  va(C.fusibles[0].x, C.fusibles[0].z, C.techo); pasa(10); const solo = A.accesos[0].vida; const o = addPlayer(); Object.assign(o.st, { x: C.fusibles[0].x, y: C.techo, z: C.fusibles[0].z, hp: 100 }); pasa(10); const dos = A.accesos[0].vida; removePlayer(o);
  return { ok: solo === C.accesoVida && dos < solo, solo, dos: Math.round(dos) };`);

prueba('olas', `limpia(); va(C.x, C.z); A.fase = 1; A.ola = 0.01; pasa(0.1); const una = avzOleada(A).length; for (let k = 0; k < 12; k++) { A.ola = 0.01; pasa(0.1); } const tope = avzOleada(A).length;
  return { ok: una === C.olaBase && tope > una && tope <= C.olaVivos, una, tope };`);

prueba('enElMetroEspera', `limpia(); arma(); avzOla(A); const n = avzOleada(A).length; va(C.x + 400, C.z); J.st.pm = true; const L = pasa(C.olvido * 3); const r = { ok: !L.includes('calma') && A.fase === 1 && avzOleada(A).length === n, L, n }; J.st.pm = false; return r;`);
prueba('irseCalmaYGuarda', `limpia(); arma(); avzOla(A); va(C.x + 400, C.z); const L = pasa(C.olvido + 1); const g = JSON.parse(JSON.stringify(avanzadaGuardada(A))), B = nuevaAvanzada('torre', g);
  return { ok: L.includes('calma') && A.fase === 0 && !avzOleada(A).length && avzLista(B) && B.fase === 0 && B.accesos.length === 3, L, hechos: Object.keys(B.hechos).length };`);

prueba('caidoSueltaBateria', `limpia(); const q = C.baterias[0], d = avzBateria(A, q); va(d.x, d.z, d.y); avanzadaUsar(A, J, 'bateria', q.id); const lleva = !avzBateria(A, q); const o = C.baterias[1].lugares.find(l => l.piso === 2) || C.baterias.flatMap(b => b.lugares).find(l => l.piso === 2), X = C.x + o.x; va(X, C.z + o.z, MT.y(2)); J.st.onGround = true; pasa(0.1); J.st.hp = 0; /* queda en el último suelo que pisó */ pasa(0.1); const p = avzBateria(A, q); J.st.hp = 1e6;
  return { ok: lleva && !!p && Math.abs(p.x - X) < 0.01 && p.piso === 2, p };`);

prueba('minijuegos', `simSemilla(9); const mal = []; let afinMasFacil = true;
  for (const tipo of ['cables', 'diales', 'letras']) for (const voc of ['ingeniero', 'medica', 'atleta']) {
    const g = nuevoJuego(tipo, voc); for (let t = 0; t < 12 && !g.fin; t += 0.02) { const k = teclaBuena(g); if (k >= 0) mjTecla(g, k); mjPaso(g, 0.02); } if (g.fin !== 'gana') mal.push(tipo + ' no se puede ganar con ' + voc);
    const m = nuevoJuego(tipo, voc), P = m.perdona; let n = 0; while (!m.fin && n < 9) { n++; if (tipo === 'diales') m.ang = (m.ini - 0.1 + 1) % 1; mjTecla(m, tipo === 'diales' ? 0 : (teclaBuena(m) + 1) % (tipo === 'letras' ? 8 : 4)); } if (m.fin !== 'falla' || n !== P + 1) mal.push(tipo + ' perdona ' + (n - 1));
    const z = nuevoJuego(tipo, voc); mjPaso(z, z.seg + 0.1); if (z.fin !== 'falla') mal.push(tipo + ' sin tiempo');
    const C2 = CONFIG.avanzadas.juegos[tipo]; if (C2.afin.includes(voc) !== (g.seg > C2.seg)) afinMasFacil = false; }
  return { ok: !mal.length && afinMasFacil, mal, afinMasFacil };`);

prueba('fallarAdelantaLaOla', `limpia(); const q = C.fusibles[0]; va(q.x, q.z, C.techo); avanzadaUsar(A, J, 'fusible', q.id); const L = pasa(12); const uno = A.fase === 1 && A.ola <= C.olaPrimera - C.fallaOla + 0.01; const otra = avanzadaUsar(A, J, 'fusible', q.id);
  return { ok: L.includes('falla') && uno && !A.hechos[q.id] && otra === null, L };`);

prueba('escondites', `const P1 = new Set(), P2 = new Set(); let junto = 0; for (let i = 0; i < 60; i++) { simSemilla(i + 1); const e = nuevaAvanzada('torre').escondites; P1.add(e.b1.pista); P2.add(e.b2.pista); if (e.b1.piso === e.b2.piso && e.b1.x === e.b2.x && e.b1.z === e.b2.z) junto++; }
  const a = nuevaAvanzada('torre'), b = nuevaAvanzada('torre', JSON.parse(JSON.stringify(avanzadaGuardada(a)))); return { ok: P1.size === 4 && P2.size === 4 && !junto && JSON.stringify(a.escondites) === JSON.stringify(b.escondites), b1: [...P1], b2: [...P2] };`);

prueba('plazoletaTranquila', `const c = CAMPS.find(c => c.name === 'Norte de la Clínica Chacabuco'), n = campTarget(c, 10); return { ok: n <= 10, n };`);

// el botón del ascensor viaja por la red con el número del punto: de lejos no hace nada; al lado sube al piso 1 y el piso lo sostiene
prueba('ascensorSoloDeCerca', `const J = addPlayer(); for (const u of DUS) if (duDist(u, -17, 60) < 20) while (u.st !== 2 && !stepDU(u, performance.now(), 1e9)); const n = USE.findIndex(u => u.txt.startsWith('ASCENSOR')) + 1, u = USE[n - 1], pide = c => { redPaso(J, [1, 0, 0, 0, 0, c], 1 / 60); return +J.st.y.toFixed(2); };
  va(u.x, u.z - 12, 0.17, J); const lejos = pide(n); va(u.x, u.z, 0.17, J); const cerca = pide(n); for (let i = 0; i < 60; i++) pide(0); const y = J.st.y; removePlayer(J); return { ok: n > 0 && lejos < 1 && cerca > 11 && Math.abs(y - MT.y(1)) < 0.1, lejos, cerca, despues: +y.toFixed(2) };`);

prueba('armasDeLosPremios', `const mal = [CONFIG.avanzadas.torre.premio.armas, EQ_.premio.armas].flat().filter(k => !ARMAS[k]); return { ok: !mal.length, mal };`);
console.log(fallas ? `${fallas} prueba(s) de avanzadas fallaron` : 'avanzadas OK');
process.exit(fallas ? 1 : 0);
