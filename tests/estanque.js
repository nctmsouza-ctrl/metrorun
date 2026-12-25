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
  paso.push(E.calle > 0.85 && E.bomba); va(EV_P.llave.x - HOYO.x0, -2.6, 0.15); const llave = pasa(C.calle.seca + 1); paso.push(E.calle === 0 && llave.join() === 'seca');
  E.vencido = true; const cae = pasa(C.calle.baja + 0.2); paso.push(E.fase === 5 && cae.join() === 'rendido');
  pasa(20); paso.push(E.balsa[0] > C.balsa[2] - 0.01 && E.balsa[1] > C.balsa[0] && E.balsa[1] < C.balsa[0] + C.aguanta.fuga + 0.01); // se puede bajar, y la grieta deja entrar un poco
  return { ok: paso.every(Boolean), paso: paso.map(Number).join(''), llave, cae, calle: E.calle, isla, isla2, horda };`);

prueba('huidaNadando', `limpia(); E.fase = 2; E.balsa = [C.huida.agua + 0.25, C.huida.agua + 0.25]; va(24, 13, C.pasillo); estanqueBalsas(E);
  const nadar = () => true; camina(24, 1.2, 8, nadar); camina(19, 1.2, 8, nadar); camina(10.2, 1.2, 14, nadar); camina(10.2, -0.2, 6, nadar); const calle = camina(10.2, -3, 4, () => J.st.y < 0);
  const L = pasa(0.1); return { ok: E.fase === 4 && calle.y > -0.1, calle, L };`);
prueba('elAguaTeSube', `limpia(); E.fase = 2; E.balsa = [-4.5, -4.5]; estanqueBalsas(E); va(30, 8, C.fondo); for (let f = 0; f < 60 * 14; f++) { estanqueFlota(E, 1 / 60); physics(1 / 60, { ix: 0, iz: 0, jumpPressed: false, jumpHeld: false }); estanqueNada(E, J.st, 1 / 60, false); } return { ok: J.st.y > -3.2, y: J.st.y };`);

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
  var arriba = (g, n) => { sala(g, n); Object.assign(Q(), { fase: 4, rota: true, bomba: true, calle: 1 }); sin(); JS.forEach((j, i) => pone(j, i ? 30 + i * 2 : 12.7, i ? -5 : -3, 0.15)); };
  var abajo = (n, g = {}) => { sala({ fase: 5, nivel: 2, ...g }, n); JS.forEach((j, i) => pone(j, i ? 32 + i : 38, i ? 19 : 22.3, C.fondo)); corre(0.3); }, vota = (i, k) => { pone(JS[i], 38 - i * 0.6, 22.2, C.fondo); JS[i].usos.push(['estanque', 'grieta', k]); };
`);
prueba('soloLeImportaLaGrieta', `sala({ fase: 0, nivel: 2 }); pone(JS[0], 30, 8, C.fondo); corre(3); const e = jefe(), a = [e.aho.acc, +(e.x - HOYO.x0).toFixed(1), e.y, e.prov]; redEnMundo(W, JS, () => { for (let i = 0; i < 9; i++) hitEnemy(e, 400, 0, 1, 0, 0, JS[0]); }); corre(1);
  return { ok: a[0] === 'grieta' && a[2] === C.fondo && a[3] === 0 && e.hp === e.max && e.aho.acc === 'grieta' && Q().susto > 0 && !Q().rota && ahoQuieto(e), a, susto: Q().susto };`);
prueba('conLaBombaArmadaEscucha', `const r = (v, que) => { sala({ fase: 1, nivel: 0, sello: true }); pone(JS[0], 30, 20, C.fondo); corre(1); const L = corre(3, () => { pone(JS[0], 30, 20, C.fondo); JS[0].st.vx = v; if (que) que(); return Q().fase === 1; }); return [Q().fase, L.join(), Q().bomba]; };
  const camina = r(2.4), corriendo = r(6), tiro = r(0, () => redEnMundo(W, JS, () => emitNoise(esqX(30), esqZ(20), 40, 'shot'))), pega = r(0, () => redEnMundo(W, JS, () => hitEnemy(jefe(), 10, 0, 1, 0, 0, JS[0]))); sala({ fase: 1, nivel: 0, sello: true }); pone(JS[0], 10, 1, C.pasillo); JS[0].st.vx = 6; const lejos = (corre(3, () => { pone(JS[0], 10, 1, C.pasillo); JS[0].st.vx = 6; }), Q().fase);
  return { ok: camina[0] === 1 && corriendo[0] === 2 && corriendo[2] === false && corriendo[1].includes('revienta') && tiro[0] === 2 && pega[0] === 2 && lejos === 1, camina, corriendo, tiro, pega, lejos };`);
prueba('laPalancaLoSueltaYNada', `sala({ fase: 1, nivel: 0, sello: true }); pone(JS[0], 36, 13, C.pasillo + 0.55); corre(1); const antes = jefe()?.aho.acc; JS[0].usos.push(['estanque', 'palanca']); corre(1); Q().trabajos.get(1).juego.t = 5; JS[0].usos.push(['estanque', 'fin', 1]); const L = corre(1), sale = jefe()?.aho.acc; let jala = 0;
  corre(20, () => { pone(JS[0], 30, 10, Q().balsa[1] - 1.6); JS[0].st.hp = 1e6; }); const abajo = jefe()?.aho.acc, d = Math.hypot(jefe().x - JS[0].st.x, jefe().z - JS[0].st.z), hondo = jefe().y < Q().balsa[1] - 2; pone(JS[0], 10.2, -4, 0.15); corre(6);
  return { ok: antes === 'grieta' && L.includes('revienta') && Q().bomba && sale === 'suelta' && abajo === 'nada' && d < 9 && hondo && Q().fase === 4 && !!jefe() && !AHO_ABAJO.includes(jefe().aho.acc) && jefe().y > -0.5, antes, L, sale, abajo, d, y: jefe().y, fase: Q().fase, acc: jefe()?.aho.acc };`);
prueba('elAguaLoHaceFuerteODebil', `arriba({}, 2); pone(JS[0], 30, -14, 0.15); pone(JS[1], 34, -14, 0.15); corre(6); const e = jefe(), v1 = ahoVel(e.aho), moja = e.aho.moja; const L = corre(C.calle.seca * 0.75, () => pone(JS[0], 12.7, -3, 0.15)), v2 = ahoVel(e.aho), seco = e.aho.seco, boca = ahoBoca(e.aho); pone(JS[0], 30, -14, 0.15); corre(C.calle.queda - 1); const aun = estanqueSeca(Q()); const M = corre(C.calle.llena);
  return { ok: moja && L.join() === 'seca' && seco && boca && v2 < v1 * 0.6 && aun && M.join() === 'moja' && !e.aho.seco, v1, v2, L, M, aun };`);
prueba('miraLaLlaveCerrada', `arriba({}, 2); pone(JS[1], 24, -14, 0.15); corre(6); const e = jefe(); let miro = 0; corre(C.calle.seca + 6, () => { pone(JS[0], 12.7, -3, 0.15); if (e.aho.acc !== 'mira') { if (ahoOculto(e)) return; } else miro += 0.05; }); return { ok: miro > C.calle.mira - 0.2 && miro < C.calle.mira + 0.3, miro, acc: e.aho.acc, calle: Q().calle };`);
prueba('noMuereSeRinde', `arriba({}, 1); pone(JS[0], 20, -12, 0.15); corre(5, () => !jefe() || ahoOculto(jefe())); const e = jefe(); redEnMundo(W, JS, () => { for (let i = 0; i < 60; i++) hitEnemy(e, 500, 0, 1, 1, 0, JS[0]); }); const hp = e.hp / e.max, acc = e.aho.acc, v = Q().vencido, L = corre(C.calle.baja + 0.5); pone(JS[0], 34, 18, C.fondo); corre(1); const f = jefe();
  return { ok: Math.abs(hp - C.calle.rinde) < 0.01 && acc === 'vuelve' && v && L.includes('rendido') && Q().fase === 5 && f && f.aho.acc === 'cansado' && f.y === C.fondo && !L.includes('oleada'), hp, acc, L, f: f && f.aho.acc };`);
prueba('ponerseEnLaGrieta', `abajo(2); const a = jefe().aho.acc; JS[0].usos.push(['estanque', 'grieta']); JS[1].usos.push(['estanque', 'radio']); const L = corre(8), en = Q().en, av = Q().av, nivel = Q().balsa[1]; pone(JS[0], 34, 18, C.fondo); const M = corre(6), baja = Q().av, sube = Q().balsa[1]; vota(0); const N = corre(C.aguanta.seg + 1), z = jefe(); corre(3);
  return { ok: a === 'cansado' && L.join() === 'entra,frase' && en === 1 && av > 0.2 && M.join() === 'suelta' && baja < av && sube > nivel && N.at(-1) === 'releva' && N.filter(t => t === 'frase').length === 2 && Q().av === 1 && z.aho.acc === 'grieta' && Math.abs(z.x - esqX(C.grieta.u)) < 0.4 && !Q().oida, a, L, M, N, av, baja };`);
prueba('votoDeLaSala', `const r = (n, V, s) => { abajo(n, { av: 1, oida: true }); V.forEach((k, i) => k && vota(i, k)); corre(s); return Q().destino; }; const x = [r(3, ['cierra', 'grieta', 'grieta'], 0.3), r(2, ['grieta', 'cierra'], 0.3), r(3, ['cierra'], 2), r(3, ['cierra'], C.llave.voto + 1)];
  abajo(1, { av: 1 }); vota(0, 'cierra'); corre(0.3); const sin = Q().fase; JS[0].usos.push(['estanque', 'radio']); corre(0.2); vota(0, 'x'); corre(0.2); const malo = Q().votos.size; vota(0, 'cierra'); const L = corre(0.3), agua = !!W.alijo.agua, d = (corre(2), jefe()?.aho.acc); abajo(1, { av: 1, oida: true }); vota(0, 'grieta'); corre(0.3); const agua2 = !!W.alijo.agua, d2 = (corre(2), jefe()?.aho.acc);
  return { ok: x.join() === 'grieta,grieta,,cierra' && sin === 5 && !malo && L.includes('andando') && !agua && d === 'cansado' && agua2 && d2 === 'grieta', x, sin, L, agua, d, agua2, d2 };`);
prueba('siSeVanSeCorta', `arriba(); corre(2); pone(JS[0], 300, 0, 0.15); const L = corre(C.llave.abandona + 1); return { ok: L.includes('apagada') && Q().fase === 1, L };`);
prueba('losToposCobranMas', `const t = d => { sala({ fase: 3, nivel: 1, destino: d }); corre(0.1); return topoCobra().conservas; }; const a = t('grieta'), b = t('cierra'), caza = CAZ_JEFE.ahogado.abre(W.mis); t('grieta'); return { ok: b === a * 2 && !caza && CAZ_JEFE.ahogado.abre(W.mis), a, b };`);
// con la bomba andando sube donde vive (en el Maipú real, frente a la oficina del agua); mientras dura la misión, solo alrededor del pozo
prueba('sueltoDespues', `const O = AHO.centro, en = (g, x, z) => { sala({ nivel: 1, ...g }); W.aho = {}; Object.assign(JS[0].st, { x, z, y: 0.15 }); corre(0.3); return jefe(); }, mide = d => { const g = { fase: 3, destino: d }; en(g, O.x + 20, O.z); const v = W.aho.espera; return [Math.round(v), !!en(g, O.x, O.z - AHO.despierta - 20)]; }; const a = mide('grieta'), c = mide(undefined), b = [en({ fase: 3, destino: 'cierra' }, O.x + 20, O.z)].length && !jefe() ? c : 'salio';
  const Z = AHO_POZO.centro, otro = AHO_POZO !== AHO, e = en({ fase: 1, rota: true }, Z.x, Z.z - 20), aqui = !!e && AHO_POZO.tapas.some(t => t[0] === e.x && t[1] === e.z) && ahoLugar(e) === AHO_POZO, no = [en({ fase: 1, rota: true }, O.x + 20, O.z), en({ fase: 0 }, O.x + 20, O.z), en({ fase: 3, destino: 'grieta' }, Z.x, Z.z - 20)].map(e => !!e).join();
  return { ok: a[0] === Math.round(C.destino.grieta.vuelve) && a[1] && c[0] === 240 && !c[1] && c.join() === b.join() && aqui && (!otro || no === 'false,false,false'), a, b, c, aqui, no };`);
prueba('guardaYLaPartidaVieja', `const v = nuevoEstanque({ fase: 3, nivel: 0, premio: true }), g = (f, x) => estanqueGuardado(Object.assign(nuevoEstanque({ nivel: 2 }), { fase: f, rota: true, destino: 'grieta', ...x })), s = misionesGuardadas({ estanque: { fase: 3, nivel: 1, destino: 'refugio' } }).estanque, m = misionesGuardadas({ estanque: { fase: 3, nivel: 1, destino: '<b>' } }).estanque, q = nuevoEstanque(misionesGuardadas({ estanque: g(5, { av: 1, oida: true }) }).estanque), h = nuevoEstanque(g(5, { av: 0.6 }));
  return { ok: v.fase === 3 && v.destino === '' && v.rota && g(4).fase === 1 && g(4).destino === '' && g(2).fase === 1 && g(3).destino === 'grieta' && s.destino === 'grieta' && nuevoEstanque({ fase: 3, destino: 'colonia' }).destino === 'cierra' && m.destino === '' && q.fase === 5 && q.av === 1 && q.oida && h.fase === 5 && h.av === 0 && !h.oida, q: q.fase };`);
prueba('elTramoDelTunel', `if (!TUNEL.dique) return { ok: true, sinTunel: 1 }; const V = CN_.via, fin = CN_.largo + CN_.camara.largo, lib = d => !qBoxes(conX(V.lado) - 0.3, conX(V.lado) + 0.3, conZ(d) - 0.3, conZ(d) + 0.3).some(b => b.x1 > conX(V.lado) - 0.3 && b.x0 < conX(V.lado) + 0.3 && b.z1 > conZ(d) - 0.3 && b.z0 < conZ(d) + 0.3 && b.y1 > 0.3 && b.y0 < 1.6);
  const r = [0, 3].map(f => { viaPoner({ fase: f }); let d = fin - 6; for (; d < fin + V.largo; d += 0.5) if (!lib(d)) break; return +(d - fin).toFixed(1); }), h = [0, 3].map(f => { viaPoner({ fase: f }); return redHuella(); }), p = conPruebaEn('bombeo-tapa');
  return { ok: r[0] < 1 && r[1] > V.largo - V.reja - 1 && r[1] < V.largo && h[0] === h[1] && enTunel(conX(V.lado), conZ(fin + V.largo - 1)) && enTunel(p[0], p[2]) && conPruebaPozo('bombeo-llave').fase === 4 && conPruebaPozo('conductor') === null, r };`);

// lo mismo en el Maipú real, que es el mapa que se juega: ahí el pozo está en otro lugar y nada debe taparlo
if (!process.env.MAPA_PRUEBA) { console.log('— en el Maipú real'); if (require('child_process').spawnSync(process.execPath, [__filename], { stdio: 'inherit', env: { ...process.env, MAPA_PRUEBA: 'real' } }).status) fallas++; }
process.exit(fallas ? 1 : 0);
