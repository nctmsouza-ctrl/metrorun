// Habilidades por vocación (js/juego/habilidades.js): lo que hace cada una, sin navegador, pedidas como las pide la red.
// Uso: node tests/habilidades.js
const { cargarMundo } = require('../sim/cargar-mundo');
let fallas = 0;
const { evaluar } = cargarMundo();
const prueba = (nombre, f) => {
  let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n').slice(1, 3) }; }
  if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} habilidades.${nombre} ${JSON.stringify(r)}`);
};
evaluar(`
  misionesServidor(); var J = players[0], S = J.st, X = 168, Z = -84, W;
  var empieza = voc => {
    ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; }
    while (ZONAS.length) zonaBorra(0); NOISES.length = 0; players.length = 1; simSemilla(7); W = { mis: { ev: [] } };
    J.prog.lvl = 1; J.prog.voc = J.vocacion = voc; J.local = false; J.habT = null; J.caida = null;
    Object.assign(S, { x: X, y: 0, z: Z, vx: 0, vy: 0, vz: 0, face: 0, hp: 100, invuln: 0, inmovil: false, arrastra: false, pm: false, onGround: true, dashT: 0, viT: 0, tiZ: 0, inT: 0, quT: 0, camT: 0, plT: 0, plN: 0, agT: 0, sta: 100, trF: 0, huT: 0 });
  };
  var zombi = (x, z, hp = 1e5) => { const e = spawnZombieAt(CAMPS[0].pool[0], x, z, { lvl: 1 }); e.hp = e.max = hp; return e; };
  var pide = (k, ...p) => { if (J.habT) J.habT[k] = 0; habServidor(W, J, k, p.join(':'), {}); return ZONAS[ZONAS.length - 1]; };
  var pasa = (s, f) => { for (let t = 0; t < s; t += 0.05) { updZonas(0.05); if (f) f(t); } };
  var compa = voc => { const k = { id: 9, vocacion: voc, prog: { lvl: 1, voc, xp: 0 }, st: { ...S, x: X + 3 }, cam: { yaw: 0 } }; players.push(k); return k; };
`);
prueba('configuracion', `const mal = []; for (const { id } of CONFIG.vocaciones || Object.keys(HACE).map(id => ({ id }))) for (const k of HRAN.slice(1)) { const h = HAB[id] && HAB[id][k]; if (!h || !h.nombre || !(h.recarga > 0)) mal.push(id + '.' + k); }
  const T = Object.values(HAB.teclas); return { ok: !mal.length && new Set(T).size === 4 && Object.keys(HACE).length === 6, mal, T };`);
prueba('seGananSubiendoElTraje', `empieza('ingeniero'); const T = {}; J.prog.trajes = { ingeniero: { lvl: 1, xp: 0 }, atleta: { lvl: 80, xp: 0 } }; J.prog.lvl = 40; for (const n of [1, 3, 5, 8]) { J.prog.trajes.ingeniero.lvl = n; T[n] = HORDEN.filter(k => { while (ZONAS.length) zonaBorra(0); S.plN = 0; pide(k, X, 0, Z); return ZONAS.length || S.plN; }).length; }
  const q = J.prog.trajes.ingeniero; q.lvl = 1; q.xp = 0; trajeSuma(J.prog, need(1) + need(2) + 5); const sube = q.lvl + ':' + q.xp; trajeSuma(J.prog, -10); const baja = q.lvl + ':' + (q.xp === need(2) - 5); trajeSuma(J.prog, -1e6); const fondo = q.lvl + ':' + q.xp; delete J.prog.trajes;
  return { ok: Object.values(T).join() === '1,2,3,4' && sube === '3:5' && baja === '2:true' && fondo === '1:0' && habTiene('definitiva', J.prog) && habGanadas('medica', 1, 9).join() === 'comodidad,definitiva', T, sube, baja, fondo };`);
prueba('quiebreSinGanarlo', `empieza('atleta'); const j = { id: 3, vocacion: 'atleta', prog: J.prog, st: S, cam: { yaw: 0 } }, usa = n => { J.prog.trajes = { atleta: { lvl: n, xp: 0 } }; Object.assign(S, { x: 60, z: 0, quT: 0, dashT: 0, vx: 0, vz: 0 }); redPaso(j, [1, 0, 1, 0, 0, QUIEBRE], 1 / 60); return S.quT > 0; }; const no = usa(4), si = usa(5); delete J.prog.trajes; return { ok: !no && si, no, si };`);
prueba('pedidosFalsos', `empieza('ingeniero'); pide('tactica', X + 90, 0, Z); pide('tactica', 'a', 0, Z); pide('recurso', X, 0, Z); pide('tactica', X, 0); S.hp = 0; pide('tactica', X, 0, Z); S.hp = 100; const n = ZONAS.length;
  pide('tactica', X + 1, 0, Z); habServidor(W, J, 'tactica', [X + 1, 0, Z].join(':'), {}); return { ok: n === 0 && ZONAS.length === 1, n };`);
prueba('embestida', `empieza('atleta'); S.x = 60; S.z = 0; const G = -Math.PI / 2, a = cargaSalta(S, G), otra = cargaSalta(S, G), L = []; for (let i = 0; i < 24; i++) { physics(1 / 60, { ix: 0, iz: 0 }); L.push(+S.x.toFixed(1)); } const d = S.x - 60; return { ok: a && !otra && d > 4 && d < 14, d, L };`);
prueba('tirolesa', `empieza('atleta'); pide('comodidad', X, 0, Z, X, 6, Z - 20); const voz = compa('medica').st; Object.assign(voz, { x: X, z: Z }); const si = cuerdaEmpezar(voz); let t = 0, alto = 0; while (voz.tiZ && t < 5) { torreMover(voz, 1 / 60, {}, 'medica'); alto = Math.max(alto, voz.y); t += 1 / 60; }
  const fin = [voz.x - X, voz.y, voz.z - Z]; const vuelve = cuerdaEmpezar(voz) && voz.tiD === -1; torreMover(voz, 1 / 60, { jumpPressed: true }, 'medica'); const larga = ZONAS.length; pide('comodidad', X, 0, Z, X, 0, Z - 90);
  return { ok: si && Math.abs(fin[2] + 20) < 0.1 && Math.abs(fin[1] - 6) < 0.2 && t < 2 && vuelve && !voz.tiZ && ZONAS.length === larga, fin, t };`);
prueba('segundoAire', `empieza('atleta'); const k = compa('medica'); pide('definitiva', X, 0, Z); const ev = W.mis.ev[0]; return { ok: S.inT === 12 && k.st.inT === 12 && ev[0] === 'hab' && ev[1].t === 'aire' && ev[1].q.length === 2, ev };`);
prueba('torreta', `empieza('ingeniero'); const e = zombi(X + 8, Z); pide('tactica', X + 1, 0, Z); pasa(3); const d = e.max - e.hp; pasa(15); const n = ZONAS.length; return { ok: d > 40 && n === 0, d, n };`);
prueba('generadorEnciendeLaTorre', `empieza('ingeniero'); const T = AVZ_.torre, L = MISR.torre; MISR.torre = { fase: 0 }; const sin = torreSinLuz(); S.x = T.x; S.z = T.z; pide('comodidad', T.x, 0, T.z); pasa(60); const con = torreSinLuz(); zonaBorra(0); const otra = torreSinLuz(); MISR.torre = L; return { ok: sin && !con && otra, sin, con, otra };`);
prueba('sobrecarga', `empieza('ingeniero'); const e = zombi(X + 5, Z), l = zombi(X + 25, Z); pide('definitiva', X, 0, Z); pasa(1); return { ok: e.hp < e.max && e.stun > 0 && l.hp === l.max, stun: e.stun };`);
prueba('purificador', `empieza('medica'); pide('comodidad', X, 0, Z); pasa(0.1); const r = [habLimpio(X + 5, 0, Z), habLimpio(X + 9, 0, Z)]; pasa(46); return { ok: r[0] && !r[1] && !habLimpio(X, 0, Z), r };`);
prueba('adrenalina', `empieza('medica'); const k = compa('atleta'); k.caida = { k: 'caido', t: 9 }; k.st.hp = 0; k.st.inmovil = k.st.arrastra = true; pide('definitiva', X, 0, Z); const a = [k.caida, k.st.inmovil, k.st.hp]; J.caida = { k: 'caido', t: 9 }; S.hp = 0; S.inmovil = true; pide('definitiva', X, 0, Z); const b = [J.caida, S.inmovil, S.hp];
  J.caida = { k: 'muerto', t: 9 }; S.hp = 0; S.inmovil = true; pide('definitiva', X, 0, Z); return { ok: a[0] === null && !a[1] && a[2] >= 50 && b[0] === null && !b[1] && b[2] >= 50 && S.hp === 0, a, b };`);
prueba('jauria', `empieza('veterinario'); const e = zombi(X + 10, Z); pide('definitiva', X, 0, Z); pasa(2); S.x = X + 40; pasa(0.1); return { ok: e.hp < e.max && ZONAS[0].x === X + 40, d: e.max - e.hp };`);
prueba('pintura', `empieza('grafitera'); const e = zombi(X + 10, Z); pide('tactica', X + 10, 0, Z, X, 1.4, Z); pasa(0.3); const antes = e.ciega > 0; pasa(0.5); const ve = enemyCanSee(e, 4, S); return { ok: !antes && e.ciega > 0 && e.frena > 0 && !ve && e.hp < e.max, ciega: e.ciega };`);
prueba('flechasYTope', `empieza('grafitera'); for (let i = 0; i < 14; i++) pide('comodidad', X + i * 0.1, 0, Z, 0.5); pasa(120); return { ok: ZONAS.length === 12 && ZONAS[0].p2[0] === 0.5, n: ZONAS.length };`);
prueba('mural', `empieza('grafitera'); const e = zombi(X + 6, Z); pide('definitiva', X, 0, Z, 0, 0, 0); pasa(0.2); const stun = e.stun, llama = NOISES.some(n => n.r === 45), dist = zonaCiega(e, { x: X, y: 0, z: Z + 6 }, 8); pasa(12); NOISES.length = 0; pasa(2);
  return { ok: stun > 2 && llama && dist && ZONAS.length === 1 && !NOISES.length && jugadorFuera(J) && !zonaCiega(e, { x: X, y: 0, z: Z + 6 }, 8), stun, llama, dist };`);
prueba('parlante', `empieza('cantante'); const e = zombi(X + 20, Z); pide('comodidad', X + 10, 0, Z, X, 1.4, Z); pasa(1); return { ok: NOISES.some(n => n.r === 70) && zonaCiega(e, S, 20) };`);
prueba('cancion', `empieza('cantante'); const k = compa('medica'); pide('definitiva', X, 0, Z); pasa(0.2); const r = [habRecarga(), habLimpio(k.st.x, 0, k.st.z)]; pasa(13); return { ok: r[0] === 2 && r[1] && habRecarga() === 1, r };`);
prueba('seCargaPeleando', `empieza('cantante'); HB.ult = 0; S.en = 10; habGolpe(50); habMuerte(); const r = [HB.ult, S.en]; return { ok: Math.abs(r[0] - 6) < 0.01 && r[1] > 10, r };`);
prueba('quiebre', `empieza('atleta'); const va = (ix, iz) => { Object.assign(S, { x: 60, y: 0, z: 0, vx: 0, vz: 0, quT: 0, dashT: 0, onGround: true }); const si = quiebreSalta(S, 0, ix, iz), otra = quiebreSalta(S, 0, ix, iz); let e = null; for (let i = 0; i < 40; i++) { habTiempos(S, 1 / 60); physics(1 / 60, { ix: 0, iz: 0 }); if (i === 10) { const v = S.hp; e = !pesPega(spawnZombieAt(CAMPS[0].pool[0], S.x + 0.8, S.z, { lvl: 1 }), J, 1) && S.hp === v; } } return { si, otra, e, x: +(S.x - 60).toFixed(1), z: +S.z.toFixed(1) }; };
  const D = va(1, 0), A = va(0, 0), F = va(0, 1); const listo = S.quT > 2; for (let i = 0; i < 200; i++) habTiempos(S, 1 / 60); return { ok: D.si && !D.otra && D.e && D.x > 3.5 && D.x < 8 && Math.abs(D.z) < 0.3 && A.z > 3.5 && F.z < -3.5 && listo && S.quT === 0, D, A, F };`);
prueba('quiebrePorLaRed', `empieza('atleta'); Object.assign(S, { x: 60, y: 0, z: 0 }); const c = [1, 1, 0, 0, 0, QUIEBRE], vale = redComandoValido(c); const j = { id: 3, vocacion: 'atleta', prog: J.prog, st: S, cam: { yaw: 0 } }; redPaso(j, c, 1 / 60); const a = S.dashT > 0 && S.vx > 10; S.dashT = S.quT = 0; j.vocacion = 'medica'; redPaso(j, c, 1 / 60); return { ok: vale && a && !(S.dashT > 0), vale, a };`);
prueba('placa', `empieza('ingeniero'); pide('extra', X, 0, Z); const n0 = S.plN, pega = n => { S.invuln = 0; hurt(n, J); return S.hp; }; const chico = pega(2), n1 = S.plN, L = [pega(30), pega(30), pega(30), pega(30)]; const k = compa('medica'); pide('extra', k.st.x, 0, k.st.z); const alla = k.st.plN === 3 && S.plN === 0; for (let i = 0; i < 26 * 60; i++) habTiempos(k.st, 1 / 60);
  return { ok: n0 === 3 && n1 === 3 && chico === 98 && L[0] === 98 && L[2] === 98 && L[3] < 98 && alla && k.st.plN === 0, chico, L, alla };`);
prueba('camuflaje', `empieza('grafitera'); Object.assign(S, { x: 550, z: 250 }); const e = zombi(553, 250), antes = pesSirve(J); elegirObjetivo(e); const f0 = OBJ.fuera; pide('extra', S.x, 0, S.z); const c = S.camT; elegirObjetivo(e); const oculto = OBJ.fuera && !pesSirve(J) && !jugadorFuera(J); dispararArma(J, 'pistol', [1, 0, 0]); const corta = S.camT === 0 && pesSirve(J); pide('extra', S.x, 0, S.z); for (let i = 0; i < 6.1 * 60; i++) habTiempos(S, 1 / 60);
  return { ok: antes && !f0 && c === 6 && oculto && corta && S.camT === 0, c, oculto, corta };`);
prueba('cambiarDeVocacionLimpia', `empieza('ingeniero'); pide('extra', X, 0, Z); S.cd.fill(9); S.camT = 3; J.local = true; HB.ult = 80; habLimpia(J); J.local = false; return { ok: S.plN === 0 && S.camT === 0 && S.cd.length === 5 && S.cd.every(c => c === 0) && HB.ult === 0 };`);
console.log(fallas ? `${fallas} prueba(s) de habilidades fallaron` : 'habilidades: todo bien'); process.exit(fallas ? 1 : 0);
