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
      J.cam.yaw = Math.atan2(-dx, -dz); const sal = salta && salta(); physics(1 / 60, { ix: 0, iz: d < 0.25 ? 0 : Math.min(1, d), jumpPressed: sal && J.st.onGround, jumpHeld: sal }); estanqueNada(E, J.st, 1 / 60); }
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

// el hoyo es hoyo para todos: la criatura que salta la baranda cae al fondo, los jefes lo rodean y una bala hacia abajo no topa con la calle
prueba('nadieCaminaEnElAire', `limpia(); const r = ['apretados', 'atrasado', 'balon', 'jauria', 'camilla'].map(k => { const e = spawnZombieAt(k, esqX(12), esqZ(-4), { lvl: 1, forzar: true }); e.y = groundYAt(e.x, e.z); cuerpoClase(e); cuerpoSalta(e, esqX(12), esqZ(7), 0, 8);
    for (let f = 0; f < 240; f++) { e.vx *= 0.9; if (e.enSuelo !== false) e.vx = e.vz = 0; moveEnemy(e, 1 / 60); } const y = +e.y.toFixed(1); removeEnemy(e); return y; });
  const j = { y: 0, r: 1.2, h: 3, x: esqX(20), z: esqZ(-4) }, jefe = !!ariTopa(j, esqX(20), esqZ(1)) && !ariTopa(j, esqX(20), esqZ(-6)); return { ok: r.every(y => y === C.fondo) && jefe && enHondo(esqX(12), esqZ(7)), r, jefe };`);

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
  estanqueUsar(E, J, 'palanca'); const partir = juega(); paso.push(E.fase === 2 && E.bomba && partir.includes('revienta'));
  E.h = CEQ_.alta; const sube = pasa(4); paso.push(E.h > C.pasillo && estanqueAguaEn(E, esqX(22), C.pasillo, esqZ(8)) > C.pasillo);   // el agua rebalsa la sala central
  return { ok: paso.every(Boolean), paso: paso.map(Number).join(''), partir, sube, h: E.h, isla, isla2 };`);

// quieto, sin tocar nada: el agua no lo tapa nunca y lo deja en un lugar donde se está de pie
prueba('nuncaBajoElAgua', `const mal = [], t = []; for (const h of [-3.4, -4.6, -6, -7]) for (const fase of [2, 4]) for (const [u, v] of [[5, 6], [15, 9], [8, 18], [16, 21], [29, 6], [40, 8], [30, 17], [36, 19], [39.5, 20], [27, 21.5]]) {
    limpia(); Object.assign(E, { fase, rota: true, h, balsa: [h + 0.25, h + 0.25] }); estanqueBalsas(E); va(u, v, h - 1.6); let bajo = 0, fuera = 0, s = 0, golpe = 0;
    for (; s < 40 && fuera < 1; s += 1 / 60) { physics(1 / 60, { ix: 0, iz: 0, jumpPressed: false, jumpHeld: false }); const f = estanqueNada(E, J.st, 1 / 60), a = estanqueAguaEn(E, J.st.x, J.st.y, J.st.z); if (f.hoyo) golpe++; if (a !== null && a - J.st.y > 1.5 && s > 1.2) bajo += 1 / 60; fuera = J.st.onGround && (a === null || a - J.st.y < C.corriente.hondo + 0.05) ? fuera + 1 / 60 : 0; }
    t.push(s); if (s >= 40 || bajo > 0.3) mal.push([h, fase, u, v, +s.toFixed(1), +bajo.toFixed(1), +(J.st.x - HOYO.x0).toFixed(1), +(J.st.z - HOYO.z0).toFixed(1), +J.st.y.toFixed(1)]); }
  return { ok: !mal.length, mal, peor: +Math.max(...t).toFixed(1), medio: +(t.reduce((a, b) => a + b) / t.length).toFixed(1) };`);
prueba('laCorrienteGolpea', `const r = (u, v, fase) => { limpia(); Object.assign(E, { fase, rota: true, h: -5, balsa: [-4.75, -4.75] }); const L = []; for (let t = 0; t < 6; t += 0.05) { va(u, v, -6.5); L.push(...estanquePaso(E, 0.05)); } return L.filter(e => e.t === 'ahogo').map(e => e.dano); }; const lejos = r(30, 9, 4), hoyo = r(38, 22, 4); limpia(); va(30, 1.5, C.pasillo); const seco = pasa(6);
  return { ok: lejos.length === 2 && lejos[0] === C.corriente.dano && hoyo.includes(C.corriente.hoyo.dano) && !seco.length, lejos, hoyo, seco };`);
prueba('subeLosPeldanos', `const r = EV_PELD.map(([u, v, du, dv, y1]) => { limpia(); Object.assign(E, { fase: 2, rota: true, h: -7, balsa: [-6.75, -6.75] }); estanqueBalsas(E); va(u, v, -8.2); for (let f = 0; f < 60 * 6 && !(J.st.onGround && J.st.y > y1 - 0.1); f++) { physics(1 / 60, { ix: 0, iz: 0, jumpPressed: false, jumpHeld: false }); estanqueNada(E, J.st, 1 / 60); } return +(J.st.y - y1).toFixed(2); }); return { ok: r.every(y => Math.abs(y) < 0.1), r };`);

prueba('guardado', `limpia(); Object.assign(E, { fase: 2, sello: true, leida: true, nivel: 2 }); const g = estanqueGuardado(E), n = nuevoEstanque(JSON.parse(JSON.stringify(g))); const h = nuevoEstanque({ fase: 3, nivel: 0, premio: true });
  return { ok: n.fase === 1 && n.sello && n.nivel === 2 && n.balsa[0] === C.balsa[2] && h.fase === 3 && h.nivel === C.nivelInicial && h.premio, g };`);

// ---- el tapón, la pelea y el desagüe, en una sala de verdad: todo pasa por las acciones y los pasos del servidor ----
evaluar(`
  redServidor(); var W, JS, EVS;
  var sala = (g, n = 1, con = {}) => { simSemilla(7); W = redMundoNuevo({ estanque: g, conductor: con }); JS = []; EVS = []; for (let i = 0; i < n; i++) { const j = crearJugador(i + 1); Object.assign(j, { sala: { mundo: W, jugadores: JS }, vocacion: 'ingeniero', usos: [], golpes: [], cola: [], tiros: [], zonas: [], zonasVistas: new Set(), vistos: new Map(), ruido: 0, caidas: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: armGuardado() }); j.prog.lvl = 5; JS.push(j); pone(j, 10.2 + i, -4, 0.15); } };
  var pone = (j, u, v, y) => Object.assign(j.st, { x: esqX(u), y, z: esqZ(v), vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e9, inmovil: false, pm: false, onGround: true });
  var corre = (s, cada) => { const L = []; for (let t = 0; t < s; t += 0.05) { if (cada && cada() === false) break; for (const j of JS) { j.st.hp = 1e6; j.st.agT = 0; } misionesPoner(W, 0.05); redPasoEnemigos(W, JS, 0.05); redPasoMisiones(W, JS, 0.05); for (const e of W.mis.ev.splice(0)) if (e[0] === 'estanque') { L.push(e[1].t); EVS.push(e[1]); } } return L; };
  var Q = () => W.mis.estanque, jefe = () => W.enemigos.find(e => e.aho && e.hp > 0), sin = () => redEnMundo(W, JS, () => { for (const e of enemies.slice()) removeEnemy(e); W.aho = { espera: 999 }; });
  // pelea: parte con él recién soltado. tapon: ya se fue y hay que cerrar el desagüe
  var pelea = n => { sala({ fase: 1, nivel: 0, sello: true, leida: true }, n); JS.forEach((j, i) => pone(j, 22, 12 + i * 2, C.pasillo)); corre(0.5); redEnMundo(W, JS, () => { Q().bomba = true; camParte(Q()); }); };
  var tapon = n => { sala({ fase: 4, nivel: 1, sello: true, leida: true }, n); JS.forEach((j, i) => pone(j, 22, 12 + i * 2, C.pasillo)); };
  var manda = (i, que) => { const p = EV_P[que]; Object.assign(JS[i].st, { x: p.x, y: p.y, z: p.z }); if (!Q().at.has(JS[i].id)) JS[i].usos.push(['estanque', que]); }, suelta = i => JS[i].usos.push(['estanque', 'suelta']);
  var U = e => +(e.x - HOYO.x0).toFixed(1);
`);
prueba('soloLeImportaLaGrieta', `sala({ fase: 0, nivel: 2 }); pone(JS[0], 30, 8, C.fondo); corre(3); const e = jefe(), a = [e.aho.acc, +(e.x - HOYO.x0).toFixed(1), e.y, e.prov]; redEnMundo(W, JS, () => { for (let i = 0; i < 9; i++) hitEnemy(e, 400, 0, 1, 0, 0, JS[0]); }); corre(1);
  return { ok: a[0] === 'grieta' && a[2] === C.fondo && a[3] === 0 && e.hp === e.max && e.aho.acc === 'grieta' && Q().susto > 0 && !Q().rota && ahoQuieto(e), a, susto: Q().susto };`);
prueba('conLaBombaArmadaEscucha', `const r = (v, que) => { sala({ fase: 1, nivel: 0, sello: true }); pone(JS[0], 30, 20, C.fondo); corre(1); const L = corre(3, () => { pone(JS[0], 30, 20, C.fondo); JS[0].st.vx = v; if (que) que(); return Q().fase === 1; }); return [Q().fase, L.join(), Q().bomba]; };
  const camina = r(2.4), corriendo = r(6), tiro = r(0, () => redEnMundo(W, JS, () => emitNoise(esqX(30), esqZ(20), 40, 'shot'))), pega = r(0, () => redEnMundo(W, JS, () => hitEnemy(jefe(), 10, 0, 1, 0, 0, JS[0]))); sala({ fase: 1, nivel: 0, sello: true }); pone(JS[0], 10, 1, C.pasillo); JS[0].st.vx = 6; const lejos = (corre(3, () => { pone(JS[0], 10, 1, C.pasillo); JS[0].st.vx = 6; }), Q().fase);
  return { ok: camina[0] === 1 && corriendo[0] === 2 && corriendo[2] === false && corriendo[1].includes('revienta') && tiro[0] === 2 && pega[0] === 2 && lejos === 1, camina, corriendo, tiro, pega, lejos };`);
prueba('laPalancaLoSuelta', `sala({ fase: 1, nivel: 0, sello: true }); pone(JS[0], 36, 13, C.pasillo + 0.55); corre(1); const antes = jefe()?.aho.acc; JS[0].usos.push(['estanque', 'palanca']); corre(1); Q().trabajos.get(1).juego.t = 5; JS[0].usos.push(['estanque', 'fin', 1]); const L = corre(1), sale = jefe()?.aho.acc;
  corre(3); const abajo = jefe()?.aho.acc, hondo = Q().h - jefe().y; return { ok: antes === 'grieta' && L.includes('revienta') && Q().bomba && sale === 'suelta' && AHO_ABAJO.includes(abajo) && hondo > 3 && Q().fase === 2, antes, L, sale, abajo, hondo };`);
// la pelea entera: con el agua alta no se le puede dar; en seco se arrastra a tapar y el agua vuelve a subir
prueba('elAguaMandaLaPelea', `pelea(1); const S = [], P = []; let alta = -99, baja = 0, malo = 0, u0 = 1e9, u1 = 0, pega = 0; const e = jefe();
  const L = corre(150, () => { const z = jefe(); if (!z) return false; const a = z.aho.acc; if (S.at(-1) !== a) S.push(a); alta = Math.max(alta, Q().h); baja = Math.min(baja, Q().h); u0 = Math.min(u0, U(z)); u1 = Math.max(u1, U(z)); if (a === 'nada' && Q().h - z.y > 1) { const hp = z.hp; redEnMundo(W, JS, () => hitEnemy(z, 100, 0, 1, 0, 0, JS[0])); if (z.hp < hp) malo++; } });
  return { ok: ['nada', 'borde', 'salta', 'varado', 'repta', 'tapona', 'grieta'].every(k => S.includes(k)) && L.includes('sube') && L.includes('seca') && alta > C.pasillo && baja <= CEQ_.seca + 0.1 && !malo && u0 > 2 && u1 < 42 && Q().fase === 2, L, S: S.join(' '), alta, baja, u0, u1, malo };`);
// se va herido por el desagüe, sin su tapa. No muere. Tiempos con un arma de unos 90 de daño por segundo que solo acierta cuando está a la vista
prueba('siQuedaEnLaOtraPiscina', `pelea(1); corre(4); const e = jefe(); Object.assign(e, { x: esqX(14), z: esqZ(8) }); redEnMundo(W, JS, () => ahoPoner(e, 'varado')); Q().h = CEQ_.seca; const L = corre(40, () => jefe().aho.acc !== 'grieta'); return { ok: jefe().aho.acc === 'grieta', L, acc: jefe().aho.acc, u: U(jefe()) };`);
prueba('escapaHerido', `const r = [1, 3].map(n => { pelea(n); let t = 0, min = 9; const e = jefe(); const L = corre(900, () => { const z = jefe(); t += 0.05; if (!z) return Q().fase === 2; min = Math.min(min, z.hp / z.max); if (ahcExpuesto(z.aho)) redEnMundo(W, JS, () => { for (let i = 0; i < n; i++) { z.hp -= ahoCamara.golpe(z, Q(), 90 * 0.05, 'boca'); } }); });
    return { t: +t.toFixed(0), min: +min.toFixed(2), fase: Q().fase, L: L.join(), hay: !!jefe(), espera: W.aho.espera > 60 }; });
  return { ok: r.every(q => q.fase === 4 && Math.abs(q.min - CEQ_.rinde) < 0.02 && q.L.includes('solto') && q.L.endsWith('abierto') && !q.hay && q.espera && q.t > 60 && q.t < 420), r };`);
// uno solo puede cerrarlo: calmar con el volante, correr a la botonera, bajarla
prueba('soloCierraElDesague', `tapon(1); let t = 0, va = -1; const e = Q(), L = corre(240, () => { t += 0.05; if (e.fase === 3) return false; const que = e.paso === 1 ? 'gancho' : e.paso === 3 && (e.cal < TAP_.pide + 0.02 || va === 'v' && e.cal < 0.98) ? 'valvulaB' : 'botonera'; const k = que === 'valvulaB' ? 'v' : que; if (k !== va) { va = k; suelta(0); return; } manda(0, que); });
  return { ok: e.fase === 3 && e.destino === 'grieta' && !e.rota && L.includes('llego') && L.includes('engancha') && L.includes('sobre') && L.includes('calza') && L.includes('frase') && L.at(-1) === 'andando' && !!W.alijo.agua && t > 25 && t < 150, t, L };`);
prueba('sinCalmarLaEstrella', `tapon(1); const e = Q(); Object.assign(e, { paso: 3, gr: [...GRU_.sobre, GRU_.alza], k: 0.5 }); const L = corre(5, () => manda(0, 'botonera')), k = e.k; return { ok: L.includes('azota') && L.includes('fuerte') && k < 0.2 && e.paso === 3, L, k };`);
prueba('enGrupoEsMasRapido', `tapon(3); let t = 0; const e = Q(); corre(200, () => { t += 0.05; if (e.fase === 3) return false; manda(0, 'botonera'); manda(1, e.paso < 2 ? 'gancho' : 'valvulaB'); manda(2, 'valvulaA'); }); return { ok: e.fase === 3 && t < 60, t };`);
prueba('siSeVaciaCebaDeNuevo', `tapon(1); const e = Q(); const L = corre(260), h1 = e.h; Object.assign(e, { paso: 4, k: 0.6 }); e.paso = 3; e.h = CEQ_.seca + 0.05; const M = corre(3), p = e.paso; corre(20); return { ok: L.includes('ceba') && M.includes('ceba') && p === 3 && e.h > -4.5 && e.fase === 4, L, M, h1, h: e.h };`);
prueba('siSeVanSeCorta', `pelea(1); corre(2); pone(JS[0], 300, 0, 0.15); const L = corre(CEQ_.abandona + 1); corre(1); const f = Q().fase, z = jefe(); pone(JS[0], 22, 12, C.pasillo); corre(2); return { ok: L.includes('apagada') && f === 1 && jefe()?.aho.acc === 'grieta', L, f, acc: jefe()?.aho.acc };`);
prueba('losToposCobranMas', `const t = d => { sala({ fase: 3, nivel: 1, destino: d }); corre(0.1); return topoCobra().conservas; }; const a = t('grieta'), b = t('cierra'), caza = CAZ_JEFE.ahogado.abre(W.mis); t('grieta'); return { ok: b === a * 2 && caza && CAZ_JEFE.ahogado.abre(W.mis), a, b };`);
// con la bomba andando sube donde vive (en el Maipú real, frente a la oficina del agua); mientras dura la misión, solo alrededor del pozo
prueba('sueltoDespues', `const O = AHO.centro, en = (g, x, z) => { sala({ nivel: 1, ...g }); W.aho = {}; Object.assign(JS[0].st, { x, z, y: 0.15 }); corre(0.3); return jefe(); }, mide = d => { const g = { fase: 3, destino: d }; en(g, O.x + 20, O.z); const v = W.aho.espera; return [Math.round(v), !!en(g, O.x, O.z - AHO.despierta - 20)]; }; const a = mide('grieta'), c = mide(undefined), b = [en({ fase: 3, destino: 'cierra' }, O.x + 20, O.z)].length && !jefe() ? c : 'salio';
  const Z = AHO_POZO.centro, otro = AHO_POZO !== AHO, e = en({ fase: 1 }, Z.x, Z.z - 20), aqui = !!e && e.aho.acc === 'grieta' && ahoLugar(e) === AHO_POZO, no = [en({ fase: 1 }, O.x + 20, O.z), en({ fase: 4 }, Z.x, Z.z - 20), en({ fase: 3, destino: 'grieta' }, Z.x, Z.z - 20)].map(e => !!e).join();
  return { ok: a[0] === Math.round(C.destino.grieta.vuelve) && a[1] && c[0] === 240 && !c[1] && c.join() === b.join() && aqui && (!otro || no === 'false,false,false'), a, b, c, aqui, no };`);
prueba('guardaYLaPartidaVieja', `const v = nuevoEstanque({ fase: 3, nivel: 0, premio: true }), g = (f, x) => estanqueGuardado(Object.assign(nuevoEstanque({ nivel: 2 }), { fase: f, rota: true, destino: 'grieta', ...x })), s = misionesGuardadas({ estanque: { fase: 3, nivel: 1, destino: 'refugio' } }).estanque, m = misionesGuardadas({ estanque: { fase: 3, nivel: 1, destino: '<b>' } }).estanque, q = nuevoEstanque(misionesGuardadas({ estanque: g(4) }).estanque), viejo = nuevoEstanque(misionesGuardadas({ estanque: { fase: 5, nivel: 2, av: 1, oida: true } }).estanque);
  return { ok: v.fase === 3 && v.destino === '' && !v.rota && g(4).destino === '' && g(2).fase === 1 && g(3).destino === 'grieta' && s.destino === 'grieta' && nuevoEstanque({ fase: 3, destino: 'colonia' }).destino === 'cierra' && m.destino === '' && q.fase === 4 && q.rota && q.paso === 0 && viejo.fase === 4 && viejo.h === TAP_.empieza, q: q.fase };`);
prueba('elTramoDelTunel', `if (!TUNEL.dique) return { ok: true, sinTunel: 1 }; const V = CN_.via, fin = CN_.largo + CN_.camara.largo, lib = d => !qBoxes(conX(V.lado) - 0.3, conX(V.lado) + 0.3, conZ(d) - 0.3, conZ(d) + 0.3).some(b => b.x1 > conX(V.lado) - 0.3 && b.x0 < conX(V.lado) + 0.3 && b.z1 > conZ(d) - 0.3 && b.z0 < conZ(d) + 0.3 && b.y1 > 0.3 && b.y0 < 1.6);
  const r = [0, 3].map(f => { viaPoner({ fase: f }); let d = fin - 6; for (; d < fin + V.largo; d += 0.5) if (!lib(d)) break; return +(d - fin).toFixed(1); }), h = [0, 3].map(f => { viaPoner({ fase: f }); return redHuella(); }), p = conPruebaEn('bombeo-tunel');
  return { ok: r[0] < 1 && r[1] > V.largo - V.reja - 1 && r[1] < V.largo && h[0] === h[1] && enTunel(conX(V.lado), conZ(fin + V.largo - 1)) && enTunel(p[0], p[2]) && conPruebaPozo('bombeo-pelea').fase === 2 && conPruebaPozo('bombeo-desague').fase === 4 && conPruebaPozo('conductor') === null, r };`);

// lo mismo en el Maipú real, que es el mapa que se juega: ahí el pozo está en otro lugar y nada debe taparlo
if (!process.env.MAPA_PRUEBA) { console.log('— en el Maipú real'); if (require('child_process').spawnSync(process.execPath, [__filename], { stdio: 'inherit', env: { ...process.env, MAPA_PRUEBA: 'real' } }).status) fallas++; }
process.exit(fallas ? 1 : 0);
