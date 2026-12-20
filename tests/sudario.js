// El Sudario, abominación de la Plaza (js/juego/jefe-sudario.js): reglas en Node y, con --red, dos navegadores en la misma partida.
// Uso: node tests/sudario.js [--red]
const { cargarMundo } = require('../sim/cargar-mundo');
let fallas = 0;
const dice = (nombre, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} sudario.${nombre} ${JSON.stringify(r)}`); };
function reglas() {
  const { evaluar } = cargarMundo();
  const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } dice(nombre, r); };
  evaluar(`
    var CAD = JEF.cadena; JEF.cadena = [0, 0, 0]; // cada ataque se prueba suelto; encadenados, en las peleas largas y en tests/jefes-fases.js
    var J = players[0], E, T = CONFIG.jefeSudario;
    var va = (x, z, y = 0, j = J) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true });
    var sano = (j = J) => { j.st.hp = 1e6; j.st.invuln = 0; j.st.inmovil = false; j.st.pm = false; j.st.dashT = 0; j.st.agT = 0; j.st.zafa = false; };
    var empieza = (x, z) => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; c.calla = false; } simSemilla(7); players.length = 1;
      J.prog.lvl = 1; sano(); va(x, z); E = sudarioLlega(true); E.x = 168; E.z = -84; E.sud.acc = 'anda'; E.sud.pausa = 99; E.sud.salta = 99; return E; };
    var pasa = (s, cada, dt = 0.05) => { for (let t = 0; t < s; t += dt) { pensarEnemigos(dt); if (cada && cada(t) === false) break; } };
    var mira = () => { E.g.rotation.y = -Math.atan2(J.st.z - E.z, J.st.x - E.x) - Math.PI / 2; };
    var compa = voc => { const k = { id: 9, prog: { lvl: 1, voc, xp: 0 }, st: { ...J.st }, cam: { yaw: 0 } }; players.push(k); return k; };
    // hace un ataque con el jugador quieto (o esquivando) y devuelve [daño, cuándo]
    var mide = (k, d, huye) => { empieza(168, -84 + d); mira(); sudEmpieza(E, k, J); let t0 = 0; pasa(5, t => { J.st.invuln = 0; if (J.st.hp < 1e6 && !t0) t0 = t; if (huye) huye(t); if (E.sud.acc === 'anda') return false; }); const r = [Math.round(1e6 - J.st.hp), +t0.toFixed(2)]; J.st.sliding = false; J.st.y = 0; return r; };`);
  prueba('soloDeNoche', `empieza(300, 300); removeEnemy(E); const r = [], S = SUD_SOLO, real = performance.now; const pone = h => { const f = CICLO.ahora(); CICLO.sincroniza(h); }; va(-600, 0);
    pone(15); S.ya = false; sudarioNoche(0.05); r.push(!!sudarioVivo()); pone(23); sudarioNoche(0.05); E = sudarioVivo(); r.push(!!E); const p = T.plaza, dentro = E && E.x > p.x0 && E.x < p.x1 && E.z > p.z0 && E.z < p.z1 && !ariTopa(E, E.x, E.z);
    sudarioNoche(0.05); const uno = enemies.filter(e => e.sud).length; pone(8); sudarioNoche(0.05); const seva = E.sud.acc; pasa(T.seva + 0.2); r.push(!!sudarioVivo()); pone(23); sudarioNoche(0.05); removeEnemy(sudarioVivo()); sudarioNoche(0.05); r.push(!!sudarioVivo());
    return { ok: !r[0] && r[1] && dentro && uno === 1 && seva === 'seva' && !r[2] && !r[3], r, dentro, uno, seva };`);
  prueba('apareceLejos', `const L = []; for (let i = 0; i < 20; i++) { empieza(200, -120); removeEnemy(E); const e = sudarioLlega(); if (e) { L.push(Math.round(Math.hypot(e.x - 200, e.z + 120))); removeEnemy(e); } } return { ok: L.length > 15 && L.every(d => d >= T.lejos), min: Math.min(...L), n: L.length };`);
  prueba('partesDelCuerpo', `empieza(168, -74); mira(); const golpe = z => { const h = E.hp; hitEnemy(E, 100, 0, 1, 4, 0, J, z); return Math.round(h - E.hp); }; const r = [golpe(0), golpe(1), golpe(2)]; E.sud.acc = 'grita'; r.push(golpe(1)); E.g.rotation.y += Math.PI; r.push(golpe(1));
    E.sud.acc = 'oculto'; r.push(golpe(0)); return { ok: r.join() === [T.dano.plastico, T.dano.pecho, T.dano.cuerpo, T.dano.fauces, T.dano.plastico, 0].map(v => Math.round(v * 100)).join(), r };`);
  prueba('apuntaAlPecho', `empieza(168, -70); mira(); const tiro = (X, Y, Z) => { const x = 168, y = 1.5, z = -70, l = Math.hypot(X - x, Y - y, Z - z); return sudarioApunta(E, x, y, z, (X - x) / l, (Y - y) / l, (Z - z) / l); };
    const r = [tiro(168, 1.36 * 5, -84 + 1), tiro(168, SUD_CARA[0][1] * 5, -84 - SUD_CARA[0][2] * 5), tiro(168 + 1, 1.22 * 5, -84 + 1.2), tiro(168, 3, -84)]; return { ok: r[0] === 1 && r[1] >= 10 && r[2] === 3 && r[3] === 2, r };`);
  prueba('mascarasAchicanLaNiebla', `empieza(168, -74); mira(); const R0 = sudRadio(E.sud), a0 = sudarioAire(168, 0, -84 + R0 - 0.5); for (let i = 0; i < 4; i++) hitEnemy(E, E.max * T.mascaraVida + 1, 0, 1, 4, 0, J, 10 + i); const R1 = sudRadio(E.sud), a1 = sudarioAire(168, 0, -84 + R0 - 0.5);
    return { ok: R0 >= 9.5 && a0 === T.niebla.aire && a1 === 1 && Math.abs(R0 - R1 - 4 * T.niebla.porMascara) < 0.01 && sudMascaras(E.sud) === 6, R0, R1 };`);
  prueba('coroSeEsquiva', `const r = []; for (const alto of [true, false]) { const f = h => { let q; for (let k = 0; k < 30; k++) { empieza(168, -70); simSemilla(k + 1); mira(); sudEmpieza(E, 'coro', J); if (E.sud.alto === alto) break; } let t0 = 0; pasa(5, t => { J.st.invuln = 0; if (J.st.hp < 1e6 && !t0) t0 = t; J.st.sliding = h && alto; J.st.y = h && !alto ? 1.3 : 0; J.st.onGround = !(h && !alto); if (E.sud.acc === 'anda') return false; }); J.st.sliding = false; J.st.y = 0; return [Math.round(1e6 - J.st.hp), +t0.toFixed(2)]; }; r.push(f(false), f(true)); }
    return { ok: r[0][0] > 10 && r[0][1] >= T.coro.aviso && !r[1][0] && r[2][0] > 10 && !r[3][0], r };`);
  prueba('dedosSeSaltan', `const q = mide('dedos', 5), s = mide('dedos', 5, t => { J.st.y = t > 0.8 && t < 2.1 ? 1.2 : 0; }), l = mide('dedos', T.dedos.radio + 2); return { ok: q[0] > 10 && q[1] >= T.dedos.aviso && !s[0] && !l[0], q, s, l };`);
  prueba('manoAgarraYSuelta', `empieza(168, -74); mira(); sudEmpieza(E, 'mano', J); const v = new Set(); let t0 = 0, cerca = 99, aire = 1; pasa(8, t => { J.st.invuln = 0; v.add(E.sud.acc); if (E.sud.acc === 'arrastra' && !t0) t0 = t; if (E.sud.acc === 'traga') { cerca = Math.min(cerca, Math.hypot(J.st.x - E.x, J.st.z - E.z)); aire = sudarioAire(J.st.x, J.st.y, J.st.z); } if (E.sud.acc === 'anda') return false; });
    const vel = Math.hypot(J.st.vx, J.st.vz), e = mide('mano', 10, t => va(168 + Math.min(6, t * 7), -74)); return { ok: v.has('traga') && t0 >= T.mano.aviso - 0.06 && cerca < 1 && aire === T.niebla.aireTraga && vel > 10 && e[0] === 0, t0, cerca, aire, vel, esquiva: e };`);
  prueba('companeroLoSuelta', `empieza(168, -74); mira(); const k = compa('medica'); va(168, -66, 0, k); const L = E.max * T.sueltaVida + 1; sudEmpieza(E, 'mano', J); E.obj = J; pasa(4, () => { sano(k); J.st.invuln = k.st.invuln = 0; if (E.sud.acc === 'traga') return false; });
    const quien = E.sud.preso === J; hitEnemy(E, L, 0, 1, 4, 0, J, 3); const solo = E.sud.acc; hitEnemy(E, L, 0, 1, 4, 0, k, 3); return { ok: quien && solo === 'traga' && E.sud.acc === 'duele' && !E.sud.preso && Math.hypot(J.st.vx, J.st.vz) > 10, quien, solo, ya: E.sud.acc };`);
  prueba('atletaSeZafa', `const f = voc => { empieza(168, -74); J.prog.voc = voc; J.vocacion = voc; mira(); sudEmpieza(E, 'mano', J); let r = ''; pasa(3, () => { J.st.invuln = 0; if (E.sud.acc === 'traga') { J.st.zafa = true; } if (E.sud.acc === 'duele') r = 'zafa'; }); return r; }; const r = [f('atleta'), f('medica')]; return { ok: r[0] === 'zafa' && !r[1], r };`);
  prueba('saltaAlAislado', `empieza(168, -74); const k = compa('medica'), q = compa('medica'); q.id = 10; va(166, -72, 0, q); va(300, -150, 0, k); E.sud.salta = 0; const v = []; let d = 0; pasa(8, () => { for (const j of players) sano(j); if (v[v.length - 1] !== E.sud.acc) v.push(E.sud.acc); if (E.sud.acc === 'surge') { d = Math.hypot(E.x - k.st.x, E.z - k.st.z); return false; } });
    return { ok: v.includes('disuelve') && v.includes('oculto') && d > 4 && d < 14 && !ariTopa(E, E.x, E.z), v, d: +d.toFixed(1) };`);
  prueba('noSigueFuera', `empieza(168, -74); va(700, 200); E.sud.salta = 0; let mal = 0, n = 0; const v = new Set(); pasa(60, () => { sano(); v.add(E.sud.acc); if (ariTopa(E, E.x, E.z)) mal++; const p = T.plaza; if (E.x < p.x0 - 3 || E.x > p.x1 + 3 || E.z < p.z0 - 3 || E.z > p.z1 + 3) n++; }); return { ok: v.size === 1 && !mal && !n, v: [...v], mal, n, en: [Math.round(E.x), Math.round(E.z)] };`);
  prueba('peleaVariada', `JEF.cadena = CAD; empieza(168, -74); E.sud.pausa = 1; E.sud.salta = 20; const v = {}; let ant = ''; pasa(90, t => { const ag = J.st.agT > 0; J.st.hp = 1e6; J.st.invuln = 0; if (!ag) va(clamp(E.x + Math.cos(t * 0.4) * (7 + 5 * Math.sin(t * 0.3)), 40, 410), clamp(E.z + Math.sin(t * 0.4) * (7 + 5 * Math.sin(t * 0.3)), -210, -40)); if (E.sud.acc !== ant) v[ant = E.sud.acc] = (v[ant] || 0) + 1; });
    return { ok: ['recoge', 'grita', 'gira'].every(k => v[k]), v };`);
  prueba('cooperativoYRed', `empieza(168, -74); const v1 = E.max; compa('medica'); removeEnemy(E); E = sudarioLlega(true); const r = E.max / v1 - 1, q = {}, a = sudarioVer(enemies, q), b = sudarioVer(enemies, q); sudPoner(E, 'inhala'); const c = sudarioVer(enemies, q); players.length = 1;
    return { ok: Math.abs(r - T.vidaPorJugador) < 0.01 && E.max > CONFIG.jefeAriete.vida && a.length === 1 && b === undefined && SUD_ACC[c[0][2]] === 'inhala', r, vida: v1 };`);
  prueba('muere', `empieza(168, -74); const xp = xpEnemigo(E, J.prog); E.hp = 1; hitEnemy(E, 50, 0, 1, 1, 0, J); return { ok: !enemies.includes(E) && !sudarioVivo() && xp > 150, xp };`);
}
async function red() { const f = require('./sudario-red'); await f(dice); }
(async () => {
  if (process.argv.includes('--red')) await red(); else reglas();
  console.log(fallas ? `${fallas} prueba(s) del Sudario fallaron` : 'el Sudario: todo bien'); process.exit(fallas ? 1 : 0);
})();
