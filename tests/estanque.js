// Cámara de Bombeo 3 (js/mundo/estanque.js y js/juego/estanque.js) en Node, sin navegador: el pozo, el recorrido y el guardado.
// Uso: node tests/estanque.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} estanque.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  var C = CONFIG.estanque, HOYO = C.hoyo, J = players[0], E;
  var limpia = () => { for (const e of enemies.slice()) removeEnemy(e); simSemilla(7); Object.assign(J.prog, { lvl: 3, voc: 'atleta' }); Object.assign(J.st, { hp: 1e6, inmovil: false, peso: 0 }); return E = nuevoEstanque(); };
  var va = (u, v, y) => { Object.assign(J.st, { x: esqX(u), y, z: esqZ(v), vx: 0, vy: 0, vz: 0, onGround: true, sliding: false }); };
  var pasa = s => { const L = []; for (let t = 0; t < s; t += 0.05) L.push(...estanquePaso(E, 0.05)); return L.map(e => e.t); };
  var teclaBuena = g => g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : mjEnMarca(g) ? 0 : -1;
  var juega = () => { const L = [], w = E.trabajos.get(J.id); if (!w) throw Error('no empezó el minijuego'); for (let t = 0; t < 15 && E.trabajos.has(J.id); t += 0.05) { const k = teclaBuena(w.juego); if (k >= 0) mjTecla(w.juego, k); L.push(...pasa(0.05)); } return L; };
  // camina (y salta si se le pide) hacia un punto del pozo; devuelve dónde quedó
  var camina = (u, v, s, salta) => { for (let f = 0; f < s * 60; f++) { const dx = esqX(u) - J.st.x, dz = esqZ(v) - J.st.z, d = Math.hypot(dx, dz); if (d < 0.25 && J.st.onGround) break;
      J.cam.yaw = Math.atan2(-dx, -dz); const sal = salta && salta(); physics(1 / 60, { ix: 0, iz: d < 0.25 ? 0 : Math.min(1, d), jumpPressed: sal && J.st.onGround, jumpHeld: sal }); estanqueNada(E, J.st, 1 / 60, sal); }
    return { u: +(J.st.x - HOYO.x0).toFixed(2), v: +(J.st.z - HOYO.z0).toFixed(2), y: +J.st.y.toFixed(2) }; };
  var en = (p, u, v, y) => Math.hypot(p.u - u, p.v - v) < 0.6 && Math.abs(p.y - y) < 0.35;
`);

prueba('pozoAbierto', `const sobre = qBoxes(esqX(10), esqX(10.2), esqZ(7), esqZ(7.2)).filter(b => b.x0 < esqX(10.1) && b.x1 > esqX(10.1) && b.z0 < esqZ(7.1) && b.z1 > esqZ(7.1));
  const techo = Math.max(...sobre.map(b => b.y1)); return { ok: Math.abs(techo - C.fondo) < 0.01, techo };`);

prueba('deLaCalleAlPasillo', `limpia(); va(10.2, -3, 0.15); camina(10.2, -0.25, 4); camina(10.2, 1.2, 4); const arriba = camina(10.8, 1.2, 3); const abajo = camina(19.5, 1.2, 8); const vuelta = camina(10.2, 1.2, 8); camina(10.2, -0.2, 4); const calle = camina(10.2, -3, 4);
  return { ok: en(abajo, 19.5, 1.2, C.pasillo) && en(calle, 10.2, -3, 0.15), arriba, abajo, vuelta, calle };`);

prueba('escalerasDeLasPiscinas', `limpia(); va(8, 22.7, C.fondo); const a = camina(19, 22.7, 9); va(36, 22.7, C.fondo); const b = camina(25, 22.7, 9);
  return { ok: en(a, 19, 22.7, C.pasillo) && en(b, 25, 22.7, C.pasillo), a, b };`);

prueba('barandaFrenaZombi', `limpia(); const e = spawnZombieAt('apretados', esqX(20), esqZ(-2), { lvl: 1, forzar: true }); for (let f = 0; f < 300; f++) { e.vx = 0; e.vz = 2; moveEnemy(e, 1 / 60); } const z = +(e.z - HOYO.z0).toFixed(2); removeEnemy(e); return { ok: z < 0, z };`);

prueba('recorridoCompleto', `limpia(); const paso = [];
  va(30, 8, C.fondo); paso.push(estanqueUsar(E, J, 'rodete') === 'agua');                                  // la B tiene agua
  paso.push(estanqueUsar(E, J, 'palanca') === 'falta');
  estanqueUsar(E, J, 'compuertaA'); pasa(8); paso.push(E.nivel === 2 && estanqueVacia(E, 1));
  va(18.8, 13, C.pasillo); const isla = camina(8, 13, 9); paso.push(en(isla, 8, 13, C.pasillo + 0.55));   // la balsa llena lleva al sello
  estanqueUsar(E, J, 'sello'); va(30, 8, C.fondo); estanqueUsar(E, J, 'rodete'); paso.push(E.lleva.has(J.id));
  va(5.4, 8, C.fondo); paso.push(estanqueUsar(E, J, 'bomba') === 'agua');
  estanqueUsar(E, J, 'compuertaB'); estanqueUsar(E, J, 'compuertaB'); pasa(20); paso.push(estanqueVacia(E, 0));
  estanqueUsar(E, J, 'bomba'); const armar = juega(); paso.push(E.fase === 1 && armar.includes('armada') && !E.lleva.size);
  va(25.4, 13, C.pasillo); const isla2 = camina(36, 13, 9); paso.push(en(isla2, 36, 13, C.pasillo + 0.55));
  estanqueUsar(E, J, 'palanca'); const partir = juega(); const horda = enemies.length; paso.push(E.fase === 2 && partir.includes('revienta') && horda > 0);
  for (const e of enemies.slice()) removeEnemy(e);
  const huye = pasa(20); paso.push(estanqueAguaEn(E, esqX(22), 0, esqZ(2)) > C.pasillo + 1);                       // el agua tapa el pasillo
  va(10.2, -3, 0.15); const fin = pasa(1); paso.push(E.fase === 4 && fin.includes('afuera'));
  va(EV_P.llave.x - HOYO.x0, -2.6, 0.15); estanqueUsar(E, J, 'llave', 'colonia'); const llave = pasa(C.destino.colonia.seg + 1); paso.push(E.fase === 3 && llave.join() === 'destino,andando' && E.destino === 'colonia');
  pasa(30); paso.push(Math.abs(E.balsa[0] - C.balsa[1]) < 0.01);
  return { ok: paso.every(Boolean), paso: paso.map(Number).join(''), isla, isla2, horda };`);

prueba('huidaNadando', `limpia(); E.fase = 2; E.balsa = [C.huida.agua + 0.25, C.huida.agua + 0.25]; va(24, 13, C.pasillo); estanqueBalsas(E);
  const nadar = () => true; camina(24, 1.2, 8, nadar); camina(19, 1.2, 8, nadar); camina(10.2, 1.2, 14, nadar); camina(10.2, -0.2, 6, nadar); const calle = camina(10.2, -3, 4, () => J.st.y < 0);
  const L = pasa(0.1); return { ok: E.fase === 4 && calle.y > -0.1, calle, L };`);

prueba('ahogaYSeCorta', `limpia(); E.fase = 2; E.balsa = [-1, -1]; va(30, 8, C.fondo); const L = pasa(C.ahogo.aire + C.ahogo.cada + 0.2); va(10.2, -40, 0.15); const M = pasa(0.1);
  return { ok: L.includes('ahogo') && M.includes('apagada') && E.fase === 1, fase: E.fase };`);

prueba('guardado', `limpia(); Object.assign(E, { fase: 2, sello: true, leida: true, nivel: 2 }); const g = estanqueGuardado(E), n = nuevoEstanque(JSON.parse(JSON.stringify(g))); const h = nuevoEstanque({ fase: 3, nivel: 0, premio: true });
  return { ok: n.fase === 1 && n.sello && n.nivel === 2 && n.balsa[0] === C.balsa[2] && h.fase === 3 && h.nivel === C.nivelInicial && h.premio, g };`);

// ---- la grieta, la llave y el voto, en una sala de verdad: todo pasa por las acciones y los pasos del servidor ----
evaluar(`
  redServidor(); var W, JS, EVS;
  var sala = (g, n = 1, con = {}) => { simSemilla(7); W = redMundoNuevo({ estanque: g, conductor: con }); JS = []; EVS = []; for (let i = 0; i < n; i++) { const j = crearJugador(i + 1); Object.assign(j, { sala: { mundo: W, jugadores: JS }, vocacion: 'ingeniero', usos: [], golpes: [], cola: [], tiros: [], zonas: [], zonasVistas: new Set(), vistos: new Map(), ruido: 0, caidas: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: armGuardado() }); j.prog.lvl = 5; JS.push(j); pone(j, 10.2 + i, -4, 0.15); } };
  var pone = (j, u, v, y) => Object.assign(j.st, { x: esqX(u), y, z: esqZ(v), vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e9, inmovil: false, pm: false, onGround: true });
  var corre = (s, cada) => { const L = []; for (let t = 0; t < s; t += 0.05) { if (cada && cada() === false) break; for (const j of JS) { j.st.hp = 1e6; j.st.agT = 0; } misionesPoner(W, 0.05); redPasoEnemigos(W, JS, 0.05); redPasoMisiones(W, JS, 0.05); for (const e of W.mis.ev.splice(0)) if (e[0] === 'estanque') { L.push(e[1].t); EVS.push(e[1]); } } return L; };
  var Q = () => W.mis.estanque, jefe = () => W.enemigos.find(e => e.aho && e.hp > 0), sin = () => redEnMundo(W, JS, () => { for (const e of enemies.slice()) removeEnemy(e); W.aho = { espera: 999 }; });
  var arriba = (g, n) => { sala(g, n); Q().fase = 4; Q().rota = true; sin(); JS.forEach((j, i) => pone(j, i ? 30 + i * 2 : 12.7, i ? -5 : -3, 0.15)); }, vota = (i, k) => { pone(JS[i], 12 + i * 0.6, -3, 0.15); JS[i].usos.push(['estanque', 'llave', k]); };
`);
prueba('elAhogadoTapaLaGrieta', `sala({ fase: 0, nivel: 2 }); pone(JS[0], 30, 8, C.fondo); corre(10); const e = jefe(), a = e && [e.aho.acc, +(e.x - HOYO.x0).toFixed(1), +(e.z - HOYO.z0).toFixed(1), e.y, e.prov, e.hp === e.max];
  redEnMundo(W, JS, () => hitEnemy(e, 40, 0, 1, 0, 0, JS[0])); const L = corre(C.grieta.suelta + 0.3), b = e.aho.acc; corre(12); const c = e.aho.acc; pone(JS[0], 10.2, -4, 0.15); corre(8);
  return { ok: a[0] === 'grieta' && a[3] === C.fondo && a[4] === 0 && a[5] && L.includes('grieta') && Q().rota && b === 'bajo' && c === 'bajo' && !['bajo', 'grieta'].includes(e.aho.acc) && e.y > -0.5, a, L, b, c, d: e.aho.acc, y: e.y, avisoRuben: ahoQuieto(e) };`);
prueba('laPalancaLoSuelta', `sala({ fase: 1, nivel: 0, sello: true }); pone(JS[0], 36, 13, C.pasillo + 0.55); corre(1); const antes = jefe()?.aho.acc; JS[0].usos.push(['estanque', 'palanca']); corre(1); Q().trabajos.get(1).juego.t = 5; JS[0].usos.push(['estanque', 'fin', 1]); const L = corre(3), abajo = jefe()?.aho.acc; pone(JS[0], 10.2, -4, 0.15); corre(6);
  return { ok: antes === 'grieta' && L.includes('revienta') && L.includes('grieta') && abajo === 'bajo' && Q().fase === 4 && !!jefe() && jefe().aho.acc !== 'bajo', antes, L, abajo, fase: Q().fase, acc: jefe()?.aho.acc };`);
prueba('soloSePuedeTerminar', `const r = EQ_LADOS.map(k => { arriba(); corre(1); vota(0, k); let t = 0; corre(200, () => { t += 0.05; if (t > 10 && t < 14) pone(JS[0], 24, -8, 0.15); else pone(JS[0], 12.7, -3, 0.15); if (Q().fase === 3) return false; }); return [k, Math.round(t), Q().fase, Q().destino, EVS.filter(e => e.t === 'oleada').length, !!W.alijo.agua]; });
  return { ok: r[0][1] < 35 && r[1][1] > 65 && r[1][1] < 85 && r.every(x => x[2] === 3 && x[3] === x[0]) && r[0][4] === 0 && r[1][4] === 2 && !r[0][5] && r[1][5], r };`);
prueba('dosFrentes', `arriba({}, 2); vota(0, 'refugio'); vota(1, 'refugio'); corre(0.2); pone(JS[1], 30, -5, 0.15); corre(15); const a = Q().av; pone(JS[0], 24, -8, 0.15); corre(6); const b = Q().av; pone(JS[0], 12.7, -3, 0.15); redEnMundo(W, JS, () => { const e = ahogadoLlega(AHO_POZO); ahoPoner(e, 'aturdido'); e.x = EV_P.llave.x + 2; e.z = EV_P.llave.z - 3; }); const c0 = Q().av; corre(0.8); const c = Q().av, tr = Q().traba; sin(); corre(3);
  return { ok: a > 0.15 && b < a && Math.abs(c - c0) < 0.004 && tr && Q().av > c, a, b, c, tr, d: Q().av };`);
prueba('votoDeLaSala', `const r = (n, V, s) => { arriba({}, n); V.forEach((k, i) => k && vota(i, k)); corre(s); return Q().destino; }; const x = [r(3, ['colonia', 'refugio', 'refugio'], 0.3), r(2, ['refugio', 'colonia'], 0.3), r(3, ['colonia'], 2), r(3, ['colonia'], C.llave.voto + 1)];
  arriba({}, 1); vota(0, 'x'); JS[0].usos.push(['estanque', 'llave']); corre(0.2); return { ok: x.join() === 'refugio,refugio,,colonia' && Q().destino === '' && !Q().votos.size, x };`);
prueba('siSeVanSeCorta', `arriba(); vota(0, 'colonia'); corre(2); pone(JS[0], 300, 0, 0.15); const L = corre(C.llave.abandona + 1); return { ok: L.includes('apagada') && Q().fase === 1 && Q().destino === '', L };`);
// con la bomba andando sube donde vive (en el Maipú real, frente a la oficina del agua); mientras dura la misión, solo alrededor del pozo
prueba('sueltoDespues', `const O = AHO.centro, en = (g, x, z) => { sala({ nivel: 1, ...g }); W.aho = {}; Object.assign(JS[0].st, { x, z, y: 0.15 }); corre(0.3); return jefe(); }, mide = d => { const g = { fase: 3, destino: d }; en(g, O.x + 20, O.z); const v = W.aho.espera; return [Math.round(v), !!en(g, O.x, O.z - AHO.despierta - 20)]; }; const a = mide('colonia'), b = mide('refugio'), c = mide(undefined);
  const Z = AHO_POZO.centro, otro = AHO_POZO !== AHO, e = en({ fase: 1, rota: true }, Z.x, Z.z - 20), aqui = !!e && AHO_POZO.tapas.some(t => t[0] === e.x && t[1] === e.z) && ahoLugar(e) === AHO_POZO, no = [en({ fase: 1, rota: true }, O.x + 20, O.z), en({ fase: 0 }, O.x + 20, O.z), en({ fase: 3, destino: 'refugio' }, Z.x, Z.z - 20)].map(e => !!e).join();
  return { ok: a[0] === Math.round(C.destino.colonia.vuelve) && a[1] && b[0] === 240 && !b[1] && c.join() === b.join() && aqui && (!otro || no === 'false,false,false'), a, b, c, aqui, no };`);
prueba('guardaYLaPartidaVieja', `const v = nuevoEstanque({ fase: 3, nivel: 0, premio: true }), g = f => estanqueGuardado(Object.assign(nuevoEstanque({ nivel: 2 }), { fase: f, rota: true, destino: 'refugio' })), s = misionesGuardadas({ estanque: { fase: 3, nivel: 1, destino: 'refugio' } }).estanque, m = misionesGuardadas({ estanque: { fase: 3, nivel: 1, destino: '<b>' } }).estanque; arriba(); vota(0, 'refugio'); corre(4); misionesFoto(W.mis, W.alijo); const f = JSON.parse(W.mis.texto.estanque);
  return { ok: v.fase === 3 && v.destino === '' && v.rota && g(4).fase === 1 && g(4).destino === '' && g(2).fase === 1 && g(3).destino === 'refugio' && s.destino === 'refugio' && m.destino === '' && f.fase === 4 && f.destino === 'refugio' && f.av > 0, f };`);
prueba('elTramoDelTunel', `if (!TUNEL.dique) return { ok: true, sinTunel: 1 }; const V = CN_.via, fin = CN_.largo + CN_.camara.largo, lib = d => !qBoxes(conX(V.lado) - 0.3, conX(V.lado) + 0.3, conZ(d) - 0.3, conZ(d) + 0.3).some(b => b.x1 > conX(V.lado) - 0.3 && b.x0 < conX(V.lado) + 0.3 && b.z1 > conZ(d) - 0.3 && b.z0 < conZ(d) + 0.3 && b.y1 > 0.3 && b.y0 < 1.6);
  const r = [0, 3].map(f => { viaPoner({ fase: f }); let d = fin - 6; for (; d < fin + V.largo; d += 0.5) if (!lib(d)) break; return +(d - fin).toFixed(1); }), h = [0, 3].map(f => { viaPoner({ fase: f }); return redHuella(); }), p = conPruebaEn('bombeo-colonia');
  return { ok: r[0] < 1 && r[1] > V.largo - V.reja - 1 && r[1] < V.largo && h[0] === h[1] && enTunel(conX(V.lado), conZ(fin + V.largo - 1)) && enTunel(p[0], p[2]) && conPruebaPozo('bombeo-llave').fase === 4 && conPruebaPozo('conductor') === null, r };`);

// lo mismo en el Maipú real, que es el mapa que se juega: ahí el pozo está en otro lugar y nada debe taparlo
if (!process.env.MAPA_PRUEBA) { console.log('— en el Maipú real'); if (require('child_process').spawnSync(process.execPath, [__filename], { stdio: 'inherit', env: { ...process.env, MAPA_PRUEBA: 'real' } }).status) fallas++; }
process.exit(fallas ? 1 : 0);
