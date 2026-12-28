// Las criaturas grandes ocupan lugar (js/juego/cuerpos-solidos.js): no se atraviesan, no encierran ni lanzan a nadie, y en red el PC y el servidor calculan lo mismo. En Node, sin navegador.
// Uso: node tests/solidos.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} solidos.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  var DT = 1 / 60, J = players[0], S = J.st, KS = Object.keys(SOL_.formas), libre = null;
  for (let x = -300; x < 500 && !libre; x += 6) for (let z = -300; z < 300; z += 6) if (!qBoxes(x - 24, x + 24, z - 24, z + 24).some(b => b.y1 > 0.5) && Math.abs(groundYAt(x, z)) < 0.3) { libre = [x, z]; break; }
  var [CX, CZ] = libre;
  var pone = k => { for (const e of enemies.slice()) removeEnemy(e); const e = spawnZombieAt(k, CX, CZ, { lvl: 1, forzar: true }); e.x = CX; e.z = CZ; e.y = groundYAt(CX, CZ); e.air = 0; const a = e.ari || e.sud || e.ten || e.aho || e.pes; a.acc = 'anda'; if (e.ten) e.ten.sup = 0; e.g.rotation.y = 0.4; return e; };
  var va = (x, z, y = groundYAt(x, z)) => Object.assign(S, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true, dashT: 0, dashCd: 0, sliding: false, sta: 100, exh: false, agT: 0, pm: false, inmovil: false, hp: 1e6, invuln: 0, trF: 0, tiZ: 0, flipT: 0 });
  // cuánto se mete en alguna pieza
  var hondo = e => { const F = solForma(e), P = solDonde(e, 0).slice(); return F ? Math.max(...F.p.filter(q => S.y - P[3] < q[6] - 1).map(q => solHonda(q, P, S.x, S.z, q[4] + R))) : -9; };
  var centro = (e, q) => { const c = Math.cos(e.g.rotation.y), s = Math.sin(e.g.rotation.y), x = (q[0] + q[2]) / 2, z = (q[1] + q[3]) / 2; return [e.x + x * c + z * s, e.z - x * s + z * c]; };`);
prueba('ningunaSeAtraviesa', `const mal = [], n = {};
  for (const k of KS) { const e = pone(k); let peor = -9, salto = 0; if (!solForma(e)) { mal.push(k + ' sin forma'); continue; }
    for (const q of solForma(e).p) { const [cx, cz] = centro(e, q); for (let a = 0; a < 6.28; a += 0.7) for (const modo of [0, 1, 2]) { va(cx + Math.sin(a) * 9, cz + Math.cos(a) * 9); J.cam.yaw = a;
      if (hondo(e) > 0) continue;
      for (let f = 0; f < 90; f++) { const x = S.x, z = S.z; if (modo === 2 && f === 20) { S.dashT = 0.25; S.vx = -Math.sin(a) * 24; S.vz = -Math.cos(a) * 24; } physics(DT, { ix: 0, iz: 1, sprintHeld: modo > 0 }); peor = Math.max(peor, hondo(e)); salto = Math.max(salto, Math.hypot(S.x - x, S.z - z)); } } }
    n[k] = [+peor.toFixed(3), +salto.toFixed(2)]; if (peor > 0.03 || salto > 0.45) mal.push(k); }
  return { ok: !mal.length, mal, n };`);
prueba('sePuedeRodear', `const e = pone('ariete'); va(e.x + 0.3, e.z + 6); J.cam.yaw = 0; let f = 0; for (; f < 240 && S.z > e.z - 5; f++) physics(DT, { ix: f > 40 ? 0.5 : 0, iz: 1 }); return { ok: f < 240, f };`);
prueba('seVieneEncimaSinLanzar', `const n = {}, mal = []; for (const k of KS) { const e = pone(k); e.g.rotation.y = 0; va(e.x + 0.4, e.z - 8); let v = 0, dentro = 0; for (let f = 0; f < 200; f++) { e.z -= 4 * DT; const x = S.x, z = S.z; physics(DT, { ix: 0, iz: 0 }); v = Math.max(v, Math.hypot(S.x - x, S.z - z) / DT); dentro = Math.max(dentro, hondo(e)); }
  n[k] = [+v.toFixed(1), +dentro.toFixed(2)]; if (v > 6.6 || dentro > 0.15 || S.vy > 0.1) mal.push(k); } return { ok: !mal.length, mal, n };`);
prueba('deAdentroSale', `const n = {}, mal = []; for (const k of KS) { const e = pone(k), q = solForma(e).p[0], [x, z] = centro(e, q); for (const alto of [0, q[6] + 3]) { va(x + 0.01, z, e.y + alto); S.onGround = !alto; let f = 0; for (; f < 200 && (hondo(e) > 0.01 || !S.onGround); f++) physics(DT, { ix: 0, iz: 0 }); n[k] = (n[k] || []).concat(f); if (f > 110) mal.push(k); } } return { ok: !mal.length, mal, n };`);
prueba('contraUnMuroNoEncierra', `const e = pone('camilla'), W = []; for (const [x, z, w, d] of [[CX, CZ - 3.6, 12, 0.4], [CX - 2, CZ - 1.5, 0.4, 4], [CX + 2, CZ - 1.5, 0.4, 4]]) W.push(addBox(x, 0, z, w, 4, d, 'x')); e.z = CZ + 4; e.g.rotation.y = 0; va(CX, CZ - 2.5);
  for (let f = 0; f < 120; f++) { e.z = Math.max(CZ - 0.7, e.z - 4 * DT); physics(DT, { ix: 0, iz: 0 }); } const apretado = +hondo(e).toFixed(2), z0 = S.z; J.cam.yaw = Math.PI; let f = 0; for (; f < 300 && S.z < CZ + 4; f++) physics(DT, { ix: 0, iz: 1 }); const muro = S.x > CX - 2 && S.x < CX + 2 || S.z > CZ;
  for (const w of W) { Object.assign(w, { y0: -90, y1: -89 }); } return { ok: f < 300 && muro && apretado > 0.1, apretado, z0: +(z0 - CZ).toFixed(2), f };`);
prueba('enLaHuidaNoEstorban', `const e = pone('ariete'), j = Object.assign(Object.create(J), { st: S, cam: J.cam, sala: { mundo: { enemigos: enemies, mis: { intro: { fase: 1 } } } } }); va(e.x, e.z + 4); J.cam.yaw = 0; for (let f = 0; f < 90; f++) physics(DT, { ix: 0, iz: 1 }, j); return { ok: S.z < e.z - 1, z: +(S.z - e.z).toFixed(1) };`);
prueba('escondidasNo', `const e = pone('ahogado'), a = !!solForma(e); e.aho.acc = 'bajo'; const b = !!solForma(e), t = pone('tendido'), c = !!solForma(t); t.ten.sup = 2; const d = !!solForma(t); t.ten.sup = 0; t.hp = 0; return { ok: a && !b && c && !d && !solForma(t), a, b, c, d };`);
// el servidor mueve a la criatura; el PC la ve 0,2 s tarde y manda en cada comando qué momento veía. Los dos tienen que dejar al jugador en el mismo punto
prueba('enRedCalculanIgual', `const r = {}; for (const conHora of [true, false]) { const e = pone('ahogado'); e.g.rotation.y = 0; e.solHist = null; const sj = { id: 9, prog: J.prog, st: S, cam: J.cam, sala: { mundo: { enemigos: enemies, mis: {} } } };
  va(e.x + 0.2, e.z - 6); const s0 = { ...S }, C = [], pos = []; for (let k = 1; k <= 150; k++) { e.z -= 3 * DT; e.g.rotation.y += 0.004; if (k % 3 === 0) solGuarda([e], k * DT); pos.push([e.x, e.z, e.g.rotation.y]); }
  const H = e.solHist.slice(); let peor = 0; const pc = [], sv = []; for (let k = 30; k < 150; k++) C.push([k, 0, 0.4, 0, Math.PI * (k > 90 ? 0.2 : 1), 0, (k - 12) * DT]);
  SOL_.atras = 9; e.solHist = null; for (let k = 1; k <= 150; k++) if (k % 3 === 0) solAnota(e, k * DT, Math.round(pos[k - 1][0] * 50) / 50, Math.round(pos[k - 1][1] * 50) / 50, Math.round(pos[k - 1][2] * 50) / 50, H[0][4]);
  Object.assign(S, s0); for (const c of C) { redPaso(sj, c, DT); pc.push([S.x, S.z]); } Object.assign(S, s0);
  for (const c of C) { [e.x, e.z, e.g.rotation.y] = pos[c[0] - 1]; redPaso(sj, conHora ? c : c.slice(0, 6), DT); sv.push([S.x, S.z]); } SOL_.atras = 0.7;
  r[conHora] = +Math.max(...pc.map((p, i) => Math.hypot(p[0] - sv[i][0], p[1] - sv[i][1]))).toFixed(4); } return { ok: r.true < 0.002 && r.false > 0.1, r };`);
console.log(fallas ? `FALLÓ: ${fallas}` : 'TODO OK'); process.exit(fallas ? 1 : 0);
