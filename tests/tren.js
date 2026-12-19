// «Deje bajar antes de subir» en Node, sin navegador: lugares pisables, pasadas de la multitud, barrida, decisión, derrota y vuelta a empezar.
// Uso: node tests/tren.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} tren.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  var JJ = players[0], SJ = JJ.st, TT = CONFIG.tren, FA = TREN_FASE, TP;
  var va = (x, y, z, pm = y < -1) => Object.assign(SJ, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 1000, invuln: 0, inmovil: false, pm, onGround: true });
  var corre = (s, cada) => { const L = []; for (let t = 0; t < s; t += 1 / 30) { if (cada) cada(); L.push(...trenPaso(TP, 1 / 30, players).map(e => e.t)); } return L; };
  var limpia = () => { for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; } simSemilla(5); TP = nuevoTren(); };
  var todos = (que, L) => L.map(q => trenUsar(TP, JJ, que, q.id)).every(Boolean);
  var hastaBoca = () => { limpia(); va(50, -6.8, -50); trenUsar(TP, JJ, 'pide'); todos('tablero', TT.tableros); corre(TT.barrida + trenDura() + 1); va(30, 0, 0); todos('parlante', TT.parlantes); };
`);
// alguien puede pararse a menos de r metros de cada lugar, a esa altura, sin quedar metido en nada
prueba('lugaresPisables', `const libre = (C, x, y, z) => !C.some(b => x > b.x0 - 0.3 && x < b.x1 + 0.3 && z > b.z0 - 0.3 && z < b.z1 + 0.3 && b.y1 > y + 0.3 && b.y0 < y + 1.7), piso = (C, x, y, z) => C.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && Math.abs(b.y1 - y) < 0.15);
  const mal = []; for (const q of [TT.ruben, ...TT.tableros, ...TT.parlantes, ...TT.bocas]) { const C = q.y < -1 ? PMR.cajas : boxes; let n = 0; for (let g = 0; g < 6.28; g += 0.4) { const x = q.x + Math.cos(g) * 1.1, z = q.z + Math.sin(g) * 1.1; if (libre(C, x, q.y, z) && (q.y === 0 || piso(C, x, q.y, z))) n++; } if (n < 3) mal.push([q.id || 'ruben', n]); }
  return { ok: !mal.length, mal };`);
prueba('pasadaSoloEnLasVias', `limpia(); va(50, -6.8, -50); trenUsar(TP, JJ, 'pide'); const golpe = (x, y) => { TP.pasa = TT.aviso + 0.2; va(x, y, -60); const L = corre(TT.aviso + trenDura(), () => { SJ.x = x; SJ.y = y; SJ.z = -60; }); return [Math.round(1000 - SJ.hp), L.join()]; };
  const foso = golpe(10, -22.4), borde = golpe(6, -21.3), anden = golpe(3, -21.3), puente = golpe(10, -17.3); return { ok: foso[0] > 0 && borde[0] > 0 && anden[0] === 0 && puente[0] === 0 && foso[1] === 'aviso,pasa', foso, borde, anden, puente };`);
prueba('barridaEnElAnden', `const f = y => { limpia(); va(50, -6.8, -50); trenUsar(TP, JJ, 'pide'); const b = todos('tablero', TT.tableros) && TP.fase === FA.barrida; const L = corre(TT.barrida + trenDura() + 1, () => { SJ.x = 3; SJ.y = y; SJ.z = -60; }); return [b, Math.round(1000 - SJ.hp), L.join(), TP.fase]; };
  const anden = f(-21.3), arriba = f(-18.5); return { ok: anden[0] && anden[1] > 0 && arriba[1] === 0 && arriba[2] === 'aviso,pasa,sale' && arriba[3] === FA.parlantes, anden, arriba };`);
prueba('alcanzaElTiempo', `const peor = Math.max(...TT.tableros.map(q => Math.min(...[-82, -46.9].map(z => Math.abs(q.z - z))))) + 12; return { ok: peor / 8 < TT.barrida, metros: Math.round(peor), seg: +(peor / 8).toFixed(1) };`);
prueba('parlantesLlaman', `hastaBoca(); const n = enemies.filter(e => e.pes).length; return { ok: TP.fase === FA.boca && n >= 4, n };`);
prueba('decision', `hastaBoca(); trenUsar(TP, JJ, 'boca', 'entera'); const a = TP.jefa, x = [TP.fase, a.hp / a.max, horLuces(a.pes)]; hastaBoca(); trenUsar(TP, JJ, 'boca', 'corta'); const b = TP.jefa, y = [TP.fase, +(b.hp / b.max).toFixed(2), horLuces(b.pes)];
  return { ok: x.join() === '5,1,7' && y.join() === '5,0.75,6', entera: x, corta: y };`);
prueba('noSeVaFueraDeHora', `hastaBoca(); trenUsar(TP, JJ, 'boca', 'entera'); const h = CICLO.ahora; CICLO.ahora = () => 13; for (let i = 0; i < 100; i++) horaPuntaPaso(0.1); CICLO.ahora = h; return { ok: !TP.jefa.pes.vete && enemies.includes(TP.jefa) };`);
prueba('vence', `hastaBoca(); trenUsar(TP, JJ, 'boca', 'entera'); TP.jefa.hp = 0; removeEnemy(TP.jefa); const L = corre(0.1), f = TP.fase; const M = corre(TT.espera + 1); return { ok: L.join() === 'vence' && f === FA.espera && M.join() === 'lista' && TP.fase === FA.lista, L, M };`);
prueba('abandonada', `hastaBoca(); trenUsar(TP, JJ, 'boca', 'corta'); va(500, 0, 500); const L = corre(TT.abandona + 2); return { ok: L.join() === 'vuelve' && TP.fase === FA.boca && !enemies.some(e => e.jx === 'horapunta'), L };`);
prueba('armasDeLosPremios', `const L = [TT.entera.armas, CONFIG.avanzadas.torre.premio.armas, EQ_.premio.armas].flat(), mal = L.filter(k => !ARMAS[k]); return { ok: !mal.length, mal };`);
prueba('noSeSalta', `limpia(); const a = trenUsar(TP, JJ, 'tablero', 'sur'), b = trenUsar(TP, JJ, 'boca', 'entera'); trenUsar(TP, JJ, 'pide'); const c = trenUsar(TP, JJ, 'tablero', 'sur'), d = trenUsar(TP, JJ, 'tablero', 'sur'), e = trenUsar(TP, JJ, 'tablero', '__proto__'); return { ok: !a && !b && !!c && !d && !e };`);
console.log(fallas ? `${fallas} prueba(s) de la misión fallaron` : 'misión de La Hora Punta OK');
process.exit(fallas ? 1 : 0);
