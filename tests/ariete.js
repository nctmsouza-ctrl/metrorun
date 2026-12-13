// El Ariete, jefe de la Torre Maipú (js/juego/jefe-ariete.js): reglas en Node y, con --red, dos navegadores en la misma partida.
// Uso: node tests/ariete.js [--red]   (la primera parte va en npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
let fallas = 0;
const dice = (nombre, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} ariete.${nombre} ${JSON.stringify(r)}`); };
function reglas() {
  const { evaluar } = cargarMundo();
  const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } dice(nombre, r); };
  evaluar(`
    var J = players[0], A, E, T = CONFIG.jefeAriete;
    var va = (x, z, y = 0, j = J) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true });
    var sano = (j = J) => { j.st.hp = 1e6; j.st.invuln = 0; j.st.inmovil = false; j.st.dashT = 0; };
    var empieza = (x, z) => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; c.calla = false; } NOISES.length = SEGURAS.length = 0; simSemilla(7);
      J.prog.lvl = 1; sano(); va(x, z); A = nuevaAvanzada('torre', { fase: 2 }); avzLlama(A, []); E = A.jefe; return E; };
    var pasa = (s, cada, dt = 0.05) => { const L = []; for (let t = 0; t < s; t += dt) { pensarEnemigos(dt); L.push(...avanzadaPaso(A, dt).map(q => q.t)); if (cada && cada(t) === false) break; } return L; };
    var listo = () => pasa(T.entra + 0.2, () => sano());
    // pone al jefe a punto de hacer un ataque, sin esperar a que lo elija
    var ataca = (k, x, z) => { E.x = x; E.z = z; E.ari.pausa = 99; E.g.rotation.y = -Math.atan2(J.st.z - z, J.st.x - x) - Math.PI / 2; ariEmpieza(E, k, J); };
    var golpea = (dmg, x, z, zona) => { const h = E.hp; va(x, z); hitEnemy(E, dmg, E.x - x, E.z - z, 4, 0, J, zona); return +(h - E.hp).toFixed(1); };`);
  prueba('llegaYDuermeElFoco', `empieza(-96, -170); updCamps(0.05); const cerca = CAMPS.filter(c => Math.hypot(c.x - E.x, c.z - E.z) < T.despeja), otros = enemies.filter(e => cerca.includes(e.camp)).length;
    return { ok: !!E && E.hp >= T.vida && cerca.length > 0 && !otros && !ariTopa(E, E.x, E.z), vida: E.hp, focos: cerca.length, otros };`);
  prueba('blindadoDeFrente', `empieza(-96, -176); E.ari.acc = 'anda'; E.g.rotation.y = Math.PI; // mira al sur
    const f = golpea(100, E.x, E.z + 8, 0), v = golpea(100, E.x, E.z + 8, 1), l = golpea(100, E.x + 8, E.z, 0), t = golpea(100, E.x, E.z - 8, 2), m = golpea(100, E.x, E.z + 8, 2), q = E.ari.tq;
    return { ok: f === 15 && v === 200 && l === 100 && t === 250 && m === 15 && q[0] === E.ari.tqMax - 100 && q[1] === E.ari.tqMax, frente: f, visor: v, lado: l, tanque: t, mentira: m };`);
  prueba('apuntaAlPuntoDebil', `empieza(-96, -176); E.g.rotation.y = Math.PI; const tiro = (x, y, z, X, Y, Z) => { const l = Math.hypot(X - x, Y - y, Z - z); return arieteApunta(E, x, y, z, (X - x) / l, (Y - y) / l, (Z - z) / l); }, s = E.sc, z = E.z, x = E.x;
    const r = [tiro(x, 1.5, z + 10, x, 1.395 * s, z + 0.19 * s), tiro(x, 1.5, z - 10, x + 0.13 * s, 1.1 * s, z - 0.36 * s), tiro(x, 1.5, z - 10, x - 0.13 * s, 1.1 * s, z - 0.36 * s), tiro(x, 1.5, z + 10, x, 2, z), tiro(x, 1.5, z - 10, x, 0.8, z)];
    return { ok: r[0] === 1 && r[1] === 2 && r[2] === 3 && !r[3] && !r[4], r };`);
  prueba('rompeTanques', `empieza(-96, -176); listo(); E.ari.fase = 2; const n2 = arieteNube(E), a = E.ari; E.g.rotation.y = Math.PI;
    golpea(a.tqMax + 1, E.x, E.z - 8, 2); const acc = a.acc, n1 = arieteNube(E); a.acc = 'anda'; golpea(a.tqMax + 1, E.x, E.z - 8, 3);
    return { ok: acc === 'tambalea' && n2 > 0 && n1 > 0 && !arieteNube(E) && ariVel(a) === T.sinTanques && golpea(100, E.x, E.z - 8, 2) === 150, acc, n2, n1 };`);
  prueba('fases', `empieza(-96, -170); listo(); E.ari.acc = 'anda'; E.hp = E.max * 0.59; const v = new Set(); pasa(1, () => { sano(); v.add(E.ari.acc); }); const f2 = E.ari.fase, ola = enemies.filter(e => e.owner === E).length; E.ari.acc = 'anda'; E.hp = E.max * 0.2; pasa(0.2, () => sano());
    return { ok: f2 === 2 && ola >= T.ola.base && v.has('furia') && E.ari.fase === 3 && ariRitmo(E.ari) > 1, f2, ola };`);
  prueba('embestidaPegaUnaVez', `empieza(-96, -172); listo(); va(-96, -170); ataca('embestida', -110, -172); let n = 0, h = J.st.hp = 1e6, acc = ''; pasa(4, () => { if (J.st.hp < h) { n++; h = J.st.hp; } J.st.invuln = 0; if (E.ari.acc === 'recupera') { acc = 'recupera'; return false; } });
    return { ok: n === 1 && acc === 'recupera' && E.x > -96, n, hasta: +E.x.toFixed(1), dano: 1e6 - h };`);
  prueba('contraLaColumnaQuedaAturdido', `empieza(-60, -192); listo(); va(-70, -192); ataca('embestida', -92, -192); let t = 0, x = 0; pasa(8, () => { sano(); va(-78, -205); if (E.ari.acc === 'aturdido') { t += 0.05; x = E.x; } if (E.ari.acc === 'anda') return false; if (E.ari.acc === 'apunta') va(-70, -192); });
    return { ok: Math.abs(t - T.embestida.aturde) < 0.2 && x < -80, aturdido: +t.toFixed(2), x: +x.toFixed(1) };`);
  prueba('seEsquivan', `const R = {}; const mide = (k, huye) => { empieza(-96, -176); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); va(-96, k === 'arranca' ? -165 : -179); ataca(k, -96, -184); J.st.hp = 1e6; J.st.invuln = 0;
      pasa(k === 'muro' ? 4 : 2.6, t => { J.st.invuln = 0; if (huye) huye(t); }); return Math.round(1e6 - J.st.hp); };
    for (const k of ['martinete', 'piston', 'arranca', 'muro']) R[k] = [mide(k), mide(k, t => k === 'martinete' ? (va(-96, -172 + Math.min(4, t * 4)), J.st.onGround = !(t > 1 && t < 2.6)) : va(-96 + (k === 'muro' ? Math.min(8, t * 8) : k === 'arranca' ? t * 5 : Math.min(5, t * 8)), k === 'muro' ? -184 : J.st.z))];
    return { ok: Object.values(R).every(q => q[0] > 10 && q[1] === 0), R };`);
  prueba('escombroSubeALaAzotea', `empieza(-82, -214); listo(); const C = CONFIG.avanzadas.torre; va(C.x + 6, C.z + 8, C.techo); let h = 0; pasa(16, () => { J.st.invuln = 0; va(C.x + 6, C.z + 8, C.techo); h = 1e6 - J.st.hp; return h === 0; }); return { ok: h > 0, dano: h };`);
  prueba('eligeVariado', `empieza(-96, -172); listo(); const v = {}; let ant = ''; E.ari.fase = 2; let k = 0; pasa(90, t => { sano(); const b = t * 0.5, r = 5 + 6 * Math.sin(t * 0.3); va(clamp(E.x + Math.cos(b) * r, -125, -90), clamp(E.z + Math.sin(b) * r, -204, -164)); if (E.ari.ult !== ant) { ant = E.ari.ult; v[ant] = (v[ant] || 0) + 1; } E.hp = E.max * 0.5; });
    return { ok: ['embestida', 'martinete', 'piston', 'muro'].every(q => v[q]) && !ariTopa(E, E.x, E.z), v };`);
  prueba('vencerloGanaLaTorre', `empieza(-96, -172); listo(); const antes = inSafe(-81.5, -229), xp = xpEnemigo(E, J.prog); E.hp = 1; va(E.x + 8, E.z); hitEnemy(E, 50, 1, 0, 1, 0, J); const L = pasa(0.1); const g = avanzadaGuardada(A);
    return { ok: !antes && L.includes('vencido') && g.vencido && inSafe(-81.5, -229) && xp > 150 && avanzadaUsar(A, J, 'tablero') === 'ya', xp, L };`);
  prueba('siSeVanSeRetira', `empieza(-96, -172); va(300, 300); const L = pasa(T.olvido + 1), solo = !enemies.some(e => e.ari); const r = avanzadaUsar(A, J, 'tablero');
    return { ok: L.includes('retira') && solo && !A.vencido && Array.isArray(r) && r[0].t === 'jefe' && !!A.jefe && nuevaAvanzada('torre', { fase: 2, premio: true }).vencido && !nuevaAvanzada('torre', { fase: 2 }).vencido, L };`);
  prueba('cooperativo', `J.prog.lvl = 3; const k = { id: 9, prog: { lvl: 3, voc: 'atleta', xp: 0 }, st: { ...J.st, hp: 100 }, cam: { yaw: 0 } }; empieza(-96, -172); const v1 = E.hp; players.push(k); va(-90, -172, 0, k); let v2; try { empieza(-96, -172); v2 = E.hp; } finally { players.splice(players.indexOf(k), 1); }
    return { ok: Math.abs(v2 / v1 - 1 - T.vidaPorJugador) < 0.01, v1, v2 };`);
  prueba('viajaPorLaRed', `empieza(-96, -172); const q = {}, a = arieteVer(enemies, q), b = arieteVer(enemies, q); arietePoner(E, 'muro'); E.ari.tq[0] = 0; const c = arieteVer(enemies, q)[0]; const espejo = { ari: { n: 0, acc: 'anda', tq: [1, 1], fase: 1 } };
    const s = [a[0].length, b, c[2], c[4], c[5]]; return { ok: a.length === 1 && b === undefined && ARI_ACC[c[2]] === 'muro' && c[4] === 0 && c[5] === 1, s };`);
}
async function red() { const f = require('./ariete-red'); await f(dice); }
(async () => {
  if (process.argv.includes('--red')) await red(); else reglas();
  console.log(fallas ? `${fallas} prueba(s) del Ariete fallaron` : 'el Ariete: todo bien'); process.exit(fallas ? 1 : 0);
})();
