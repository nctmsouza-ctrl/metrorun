// El Ariete, jefe de la torre médica (js/juego/jefe-ariete.js): reglas en Node y, con --red, dos navegadores en la misma partida.
// Uso: node tests/ariete.js [--red]   (la primera parte va en npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
let fallas = 0;
const dice = (nombre, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} ariete.${nombre} ${JSON.stringify(r)}`); };
function reglas() {
  const { evaluar } = cargarMundo();
  const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } dice(nombre, r); };
  evaluar(`
    var CAD = JEF.cadena; JEF.cadena = [0, 0, 0]; // cada ataque se prueba suelto; encadenados, en las peleas largas y en tests/jefes-fases.js
    var J = players[0], A, E, T = CONFIG.jefeAriete;
    var va = (x, z, y = 0, j = J) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true });
    var sano = (j = J) => { j.st.hp = 1e6; j.st.invuln = 0; j.st.inmovil = false; j.st.dashT = 0; };
    var empieza = (x, z) => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; c.calla = false; } NOISES.length = SEGURAS.length = 0; simSemilla(7);
      J.prog.lvl = 1; sano(); va(x, z); A = nuevaAvanzada('torre', { fase: 2 }); avzLlama(A, []); E = A.jefe; return E; };
    var pasa = (s, cada, dt = 0.05) => { const L = []; for (let t = 0; t < s; t += dt) { pensarEnemigos(dt); L.push(...avanzadaPaso(A, dt).map(q => q.t)); if (cada && cada(t) === false) break; } return L; };
    var listo = () => pasa(T.entra + 0.2, () => sano());
    // pone al jefe a punto de hacer un ataque, sin esperar a que lo elija
    var FIJA = null, varia0 = ariVaria; ariVaria = (e, k, n) => FIJA === null ? varia0(e, k, n) : e.ari.vr = e.ari.vars[k] = FIJA; // FIJA: qué variante toca
    var ataca = (k, x, z, v = 0) => { FIJA = v; E.x = x; E.z = z; E.ari.pausa = 99; E.g.rotation.y = -Math.atan2(J.st.z - z, J.st.x - x) - Math.PI / 2; ariEmpieza(E, k, J); FIJA = null; };
    var golpea = (dmg, x, z, zona) => { const h = E.hp; va(x, z); hitEnemy(E, dmg, E.x - x, E.z - z, 4, 0, J, zona); return +(h - E.hp).toFixed(1); };`);
  prueba('llegaYDuermeElFoco', `const F = CAMPS[0], fx = F.x, fz = F.z; Object.assign(F, { x: 20, z: 80 }); empieza(4, 62); updCamps(0.05); const cerca = CAMPS.filter(c => Math.hypot(c.x - E.x, c.z - E.z) < T.despeja), otros = enemies.filter(e => cerca.includes(e.camp)).length; F.x = fx; F.z = fz;
    return { ok: !!E && E.hp >= T.vida * CONFIG.avanzadas.torre.jefeSolo && cerca.length > 0 && !otros && !ariTopa(E, E.x, E.z), vida: E.hp, focos: cerca.length, otros };`);
  prueba('blindadoDeFrente', `empieza(4, 56); E.ari.acc = 'anda'; E.g.rotation.y = Math.PI; // mira al sur
    const f = golpea(100, E.x, E.z + 8, 0), v = golpea(100, E.x, E.z + 8, 1), l = golpea(100, E.x + 8, E.z, 0), t = golpea(100, E.x, E.z - 8, 2), m = golpea(100, E.x, E.z + 8, 2), q = E.ari.tq;
    return { ok: f === 15 && v === 100 * T.dano.visor && l === 100 * T.dano.cuerpo && t === 100 * T.dano.tanque && m === 15 && v > 2 * l && q[0] === E.ari.tqMax - 100 && q[1] === E.ari.tqMax, frente: f, visor: v, lado: l, tanque: t, mentira: m };`);
  prueba('apuntaAlPuntoDebil', `empieza(4, 56); E.g.rotation.y = Math.PI; const tiro = (x, y, z, X, Y, Z) => { const l = Math.hypot(X - x, Y - y, Z - z); return arieteApunta(E, x, y, z, (X - x) / l, (Y - y) / l, (Z - z) / l); }, s = E.sc, z = E.z, x = E.x;
    const r = [tiro(x, 1.5, z + 10, x, 1.395 * s, z + 0.19 * s), tiro(x, 1.5, z - 10, x + 0.13 * s, 1.1 * s, z - 0.36 * s), tiro(x, 1.5, z - 10, x - 0.13 * s, 1.1 * s, z - 0.36 * s), tiro(x, 1.5, z + 10, x, 2, z), tiro(x, 1.5, z - 10, x, 0.8, z)];
    return { ok: r[0] === 1 && r[1] === 2 && r[2] === 3 && !r[3] && !r[4], r };`);
  prueba('rompeTanques', `empieza(4, 56); listo(); E.ari.fase = 2; const n2 = arieteNube(E), a = E.ari; E.g.rotation.y = Math.PI;
    golpea(a.tqMax + 1, E.x, E.z - 8, 2); const acc = a.acc, n1 = arieteNube(E); a.acc = 'anda'; golpea(a.tqMax + 1, E.x, E.z - 8, 3);
    return { ok: acc === 'tambalea' && n2 > 0 && n1 > 0 && !arieteNube(E) && ariVel(a) === ariRitmo(a) * T.sinTanques && golpea(100, E.x, E.z - 8, 2) === 150, acc, n2, n1 };`);
  prueba('fases', `empieza(4, 62); listo(); E.ari.acc = 'anda'; E.hp = E.max * 0.59; const v = new Set(); pasa(1, () => { sano(); v.add(E.ari.acc); }); const f2 = E.ari.fase, ola = enemies.filter(e => e.owner === E).length; E.ari.acc = 'anda'; E.hp = E.max * 0.2; pasa(0.2, () => sano());
    return { ok: f2 === 2 && ola >= T.ola.base && v.has('furia') && E.ari.fase === 3 && ariRitmo(E.ari) > 1, f2, ola };`);
  prueba('vuelveSinOtraHorda', `empieza(4, 62); listo(); E.ari.acc = 'anda'; E.hp = E.max * 0.5; pasa(1, () => sano()); const suyos = () => enemies.filter(e => e.owner && e.owner.ari).length, antes = suyos();
    va(4, 340); J.st.pm = false; let L = pasa(60, () => { sano(); return !!A.jefe; }); const idos = suyos(), hoy = A.herido; va(4, 62); E = null; L = L.concat(pasa(8, () => sano())); E = A.jefe;
    return { ok: antes >= T.ola.base && !idos && !!E && E.ari.fase === 2 && !suyos() && L.filter(t => t === 'balas').length === 1 && Math.abs(E.hp / E.max - hoy) < 0.02, antes, idos, hoy, fase: E && E.ari.fase, L: L.join() };`);
  prueba('vuelveConBalas', `empieza(4, 62); listo(); E.ari.acc = 'anda'; E.hp = E.max * 0.9; const a = pasa(1, () => sano()); va(4, 340); pasa(60, () => { sano(); return !!A.jefe; }); va(4, 62); const L = pasa(8, () => sano()); E = A.jefe; // ni siquiera pasó de fase
    return { ok: !a.includes('balas') && !!E && E.ari.fase === 1 && L.filter(t => t === 'balas').length === 1, L: L.join() };`);
  prueba('sueltaParaTuArma', `const C = CONFIG.avanzadas.torre, r = {}, de = (p, s, hay) => jefeSuelta({ ranura: k => ({ principal: p, secundaria: s, cuerpo: 'tubo' })[k], quantity: id => hay[id] || 0 }, C), vale = {};
    for (const v of ['ingeniero', 'medica', 'atleta', 'veterinario', 'grafitera', 'cantante']) { const p = armasDe(v).find(id => ARMAS[id].ranura === 'principal' && ARMAS[id].mun), a = ARMAS[p], [id, n] = de(p, 'pistol', {}); r[v] = [id, n]; vale[v] = id === a.mun && n * a.dano * (a.perdigones || 1) * T.dano.visor / T.vida; }
    const llena = de('fusil', 'pistol', { b556: 300 }), nada = de(null, null, {}); // con la principal surtida, la otra; sin arma de fuego, nada
    return { ok: Object.values(vale).every(q => q > 0.5) && llena[0] === 'b9' && !nada.length, r, vale: Object.values(vale).map(q => q && +q.toFixed(2)), llena };`);
  prueba('embestidaPegaUnaVez', `empieza(4, 60); listo(); va(4, 62); ataca('embestida', -8, 60); let n = 0, h = J.st.hp = 1e6, acc = ''; pasa(4, () => { if (J.st.hp < h) { n++; h = J.st.hp; } J.st.invuln = 0; if (E.ari.acc === 'recupera') { acc = 'recupera'; return false; } });
    return { ok: n === 1 && acc === 'recupera' && E.x > 4, n, hasta: +E.x.toFixed(1), dano: 1e6 - h };`);
  prueba('contraLaColumnaQuedaAturdido', `empieza(-60, -192); listo(); va(-70, -192); ataca('embestida', -92, -192); let t = 0, x = 0; pasa(8, () => { sano(); va(-78, -205); if (E.ari.acc === 'aturdido') { t += 0.05; x = E.x; } if (E.ari.acc === 'anda') return false; if (E.ari.acc === 'apunta') va(-70, -192); });
    return { ok: Math.abs(t - T.embestida.aturde) < 0.2 && x < -80, aturdido: +t.toFixed(2), x: +x.toFixed(1) };`);
  prueba('seEsquivan', `const R = {}; const mide = (k, huye) => { empieza(4, 56); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); va(4, k === 'arranca' ? 67 : 53); ataca(k, 4, 48); J.st.hp = 1e6; J.st.invuln = 0;
      pasa(k === 'muro' ? 4 : 2.6, t => { J.st.invuln = 0; if (huye) huye(t); }); return Math.round(1e6 - J.st.hp); };
    for (const k of ['martinete', 'piston', 'arranca', 'muro']) R[k] = [mide(k), mide(k, t => k === 'martinete' ? (va(4, 60 + Math.min(4, t * 4)), J.st.onGround = !(t > 1 && t < 2.6)) : va(4 + (k === 'muro' ? Math.min(8, t * 8) : k === 'arranca' ? t * 5 : Math.min(5, t * 8)), k === 'muro' ? 48 : J.st.z))];
    return { ok: Object.values(R).every(q => q[0] > 10 && q[1] === 0), R };`);
  prueba('escombroSubeALaAzotea', `empieza(-82, -214); listo(); const C = CONFIG.avanzadas.torre; va(C.x + 6, C.z + 8, C.techo); let h = 0; pasa(16, () => { J.st.invuln = 0; va(C.x + 6, C.z + 8, C.techo); h = 1e6 - J.st.hp; return h === 0; }); return { ok: h > 0, dano: h };`);
  prueba('eligeVariado', `JEF.cadena = CAD; empieza(4, 60); listo(); const v = {}; let ant = ''; E.ari.fase = 2; let k = 0; pasa(150, t => { sano(); const b = t * 0.5, r = 5 + 6 * Math.sin(t * 0.3); va(clamp(E.x + Math.cos(b) * r, -8, 15), clamp(E.z + Math.sin(b) * r, 36, 76)); if (E.ari.ult !== ant) { ant = E.ari.ult; v[ant] = (v[ant] || 0) + 1; } E.hp = E.max * 0.5; });
    return { ok: ['embestida', 'martinete', 'piston', 'muro'].every(q => v[q]) && !ariTopa(E, E.x, E.z), v };`);
  prueba('vencerloGanaLaTorre', `JEF.cadena = [0, 0, 0]; empieza(4, 60); listo(); const antes = inSafe(CONFIG.avanzadas.torre.x, CONFIG.avanzadas.torre.z), xp = xpEnemigo(E, J.prog); E.hp = 1; va(E.x + 8, E.z); hitEnemy(E, 50, 1, 0, 1, 0, J); const L = pasa(0.1); const g = avanzadaGuardada(A);
    return { ok: !antes && L.includes('puerta') && g.vencido && g.pta === 1 && !inSafe(CONFIG.avanzadas.torre.x, CONFIG.avanzadas.torre.z) && xp > 150 && avanzadaUsar(A, J, 'tablero') === 'ya', xp, L };`);
  prueba('siSeVanSeRetira', `empieza(4, 60); va(300, 300); const L = pasa(T.olvido + 1), solo = !enemies.some(e => e.ari); const r = avanzadaUsar(A, J, 'tablero');
    return { ok: L.includes('retira') && solo && !A.vencido && Array.isArray(r) && r[0].t === 'jefe' && !!A.jefe && nuevaAvanzada('torre', { fase: 2, premio: true }).vencido && !nuevaAvanzada('torre', { fase: 2 }).vencido, L };`);
  // la primera vez que llega (accesos cerrados o palanca) trae toda la vida
  prueba('llegaEntero', `empieza(4, 60); removeEnemy(E); const R = [1, 2].map(f => { const a = nuevaAvanzada('torre'); a.fase = f; avzLlama(a, []); const k = a.jefe.hp / a.jefe.max; removeEnemy(a.jefe); return k; }); return { ok: R.every(k => k === 1), R };`);
  // todos bajan a PM-01 a media pelea: se va, vuelve solo al acercarse con la vida que tenía, y al caer se gana la torre
  prueba('todosAlMetro', `empieza(4, 60); listo(); E.hp = E.max * 0.4; J.st.pm = true; const L = pasa(T.olvido + 2, () => sano()), ido = !enemies.some(e => e.ari); J.st.pm = false; va(300, 300); const L2 = pasa(1), nada = !A.jefe; sano(); va(4, 60); const L3 = pasa(0.2), e = A.jefe, k = e && e.hp / e.max; if (e) { e.hp = 1; hitEnemy(e, 50, 1, 0, 1, 0, J); } const L4 = pasa(0.2);
    return { ok: L.includes('retira') && ido && nada && !L2.length && L3.includes('vuelve') && Math.abs(k - 0.4) < 0.01 && L4.includes('puerta') && A.vencido && nuevaAvanzada('torre', { fase: 2 }).herido === 1 && !nuevaAvanzada('torre', { fase: 2, vencido: true }).herido, k, L, L3, L4 };`);
  // uno baja y el otro sigue peleando: el Ariete no se va ni persigue al de abajo
  prueba('unoAlMetro', `const k = { id: 9, prog: { lvl: 3, voc: 'atleta', xp: 0 }, st: { ...J.st, hp: 100, pm: true }, cam: { yaw: 0 } }; players.push(k); try { empieza(4, 60); listo(); va(E.x + 1, E.z, -6.8, k); k.st.hp = 100; const L = pasa(T.olvido + 8, () => { sano(); if (E.obj === k) k.mal = 1; }), sigue = A.jefe === E; E.hp = 1; hitEnemy(E, 50, 1, 0, 1, 0, J); const F = pasa(0.2); return { ok: sigue && !L.includes('retira') && !k.mal && k.st.hp === 100 && F.includes('puerta'), hp: k.st.hp, F }; } finally { players.splice(players.indexOf(k), 1); }`);
  prueba('cooperativo', `J.prog.lvl = 3; const k = { id: 9, prog: { lvl: 3, voc: 'atleta', xp: 0 }, st: { ...J.st, hp: 100 }, cam: { yaw: 0 } }; empieza(4, 60); const v1 = E.hp; players.push(k); va(10, 60, 0, k); let v2; try { empieza(4, 60); v2 = E.hp; } finally { players.splice(players.indexOf(k), 1); }
    return { ok: Math.abs(v2 * CONFIG.avanzadas.torre.jefeSolo / v1 - 1 - T.vidaPorJugador) < 0.01, v1, v2 };`);
  prueba('viajaPorLaRed', `empieza(4, 60); const q = {}, a = arieteVer(enemies, q), b = arieteVer(enemies, q); arietePoner(E, 'muro'); E.ari.tq[0] = 0; const c = arieteVer(enemies, q)[0]; const espejo = { ari: { n: 0, acc: 'anda', tq: [1, 1], fase: 1 } };
    const s = [a[0].length, b, c[2], c[4], c[5]]; return { ok: a.length === 1 && b === undefined && ARI_ACC[c[2]] === 'muro' && c[4] === 0 && c[5] === 1, s };`);
  // ataques nuevos: anuncio, daño a quien se queda y cómo se esquivan
  const NUEVO = `const mide = (k, huye, d = 4) => { empieza(4, 56); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); va(4, 48 + d); E.ari.saltoT = 0; ataca(k, 4, 48); J.st.hp = 1e6; J.st.invuln = 0; let pr = 0;
      pasa(4, t => { J.st.invuln = 0; if (J.st.hp < 1e6 && !pr) pr = t; if (huye) huye(t); if (E.ari.acc === 'anda') return false; }); return [Math.round(1e6 - J.st.hp), +pr.toFixed(2)]; };`;
  prueba('barridoSeSaltaODesliza', `${NUEVO} const q = mide('barrido'), s = mide('barrido', t => { J.st.y = t > 0.7 && t < 1.4 ? 1.3 : 0; }), d = mide('barrido', () => { J.st.sliding = true; }); J.st.sliding = false; J.st.y = 0;
    return { ok: q[0] > 15 && q[1] >= T.barrido.aviso && !s[0] && !d[0], quieto: q, salta: s[0], desliza: d[0] };`);
  prueba('comboAlQueSePega', `empieza(4, 56); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); E.x = 4; E.z = 48; E.ari.acc = 'anda'; E.ari.ult = ''; E.ari.pausa = 9; let t0 = 0, ab = 0, giro = 0, ry = 0; const h = J.st.hp = 1e6;
    pasa(8, t => { E.ari.pausa = 9; J.st.invuln = 0; if (!t0 && E.ari.acc !== 'combo') { const r = E.g.rotation.y; va(E.x + Math.cos(r) * 3, E.z - Math.sin(r) * 3); } if (E.ari.acc === 'combo' && !t0) t0 = t; if (E.ari.acc === 'recupera') { if (!ab) ry = E.g.rotation.y; ab += 0.05; giro = Math.max(giro, Math.abs(E.g.rotation.y - ry)); } if (ab && E.ari.acc === 'anda') return false; });
    return { ok: t0 > 0 && t0 < 1.5 && J.st.hp < h - 15 && Math.abs(ab - T.combo.abierto) < 0.15 && giro === 0, empieza: +t0.toFixed(2), dano: h - J.st.hp, abierto: +ab.toFixed(2) };`);
  prueba('agarraYLanza', `const junta = mueve => { empieza(4, 56); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); E.x = 4; E.z = 48; E.g.rotation.y = Math.PI; va(4, 51.5); arietePoner(E, 'muro'); E.ari.t = T.muro.dura; J.st.invuln = 0.1; const h = J.st.hp = 1e6, v = new Set(); let top = 0, vel = 0, ag = 0;
        pasa(3.2, t => { v.add(E.ari.acc); J.st.invuln = 0; if (J.st.agT > 0) ag++; physics(0.05, { ix: 0, iz: 0 }, J); if (mueve && E.ari.acc === 'agarre') va(10, 51.5); top = Math.max(top, J.st.y); vel = Math.max(vel, Math.hypot(J.st.vx, J.st.vz)); if (mueve && v.has('recupera') && E.ari.acc === 'anda') return false; if (E.ari.acc === 'recupera' && v.size > 2) return vel > 0 ? t < 2.4 : undefined; }); return { v: [...v], top: +top.toFixed(1), vel: +vel.toFixed(1), ag, dano: h - J.st.hp }; };
    const a = junta(false), b = junta(true); return { ok: a.v.includes('sostiene') && a.top > 2 && a.vel > 12 && a.dano > 20 && a.ag > 10 && b.v.includes('agarre') && !b.v.includes('sostiene') && !b.dano, a, b };`);
  prueba('companeroLoSuelta', `empieza(4, 56); listo(); const k = { id: 9, prog: { lvl: 1, voc: 'atleta', xp: 0 }, st: { ...J.st }, cam: { yaw: 0 } }; players.push(k); E.x = 4; E.z = 48; E.g.rotation.y = Math.PI; va(4, 51); va(4, 42, 0, k); sano(k); let r; try { arietePoner(E, 'sostiene'); E.ari.preso = J; E.ari.y0 = 0; const h = J.st.hp; pasa(0.4); const alto = J.st.y;
      hitEnemy(E, 20, 0, 1, 4, 0, J, 2); const solo = E.ari.acc; hitEnemy(E, 20, 0, 1, 4, 0, k, 2); r = { ok: solo === 'sostiene' && E.ari.acc === 'suelta' && !E.ari.preso && J.st.hp === h && alto > 1.5, alto: +alto.toFixed(1), solo, acc: E.ari.acc }; } finally { players.splice(players.indexOf(k), 1); } return r;`);
  // cornada, amago, grietas, martinete doble, rieles y puertas: pegan a quien se queda quieto y se esquivan como dice su marca
  prueba('remates', `${NUEVO.replace('ataca(k, 4, 48)', 'ataca(k.split(".")[0], 4, 48, +k.split(".")[1] || 0)')} const R = {}, lado = (v, x0 = 4) => t => { J.st.x = x0 + Math.min(9, t * v); };
    R.cornada = [mide('embestida.1', null, 9), mide('embestida.1', lado(7), 9)]; R.amago = [mide('embestida.2', null, 12), mide('embestida.2', t => { J.st.x = 4 + (t < 1.5 ? 0 : Math.min(9, (t - 1.5) * 9)); }, 12)];
    R.grietas = [mide('martinete.1', null, 9), mide('martinete.1', lado(5), 9)]; R.doble = [mide('martinete.2', null, 3), mide('martinete.2', t => { lado(9)(t); J.st.onGround = false; }, 3)]; J.st.onGround = true;
    R.rieles = [mide('rieles', null, 8), mide('rieles', t => { J.st.x = 4 + (t < 0.95 ? 1.25 * Math.min(1, t * 2) : Math.max(0, 1.25 - (t - 1.2) * 5)); }, 8)];
    R.puertas = [mide('puertas', null, 8), mide('puertas', t => { J.st.x = 4 + Math.min(4.4, t * 5); J.st.z = 56 + Math.min(4.4, t * 5); }, 8)];
    return { ok: Object.values(R).every(q => q[0][0] > 10 && !q[1][0]), R };`);
  // la misma seña no termina igual dos veces seguidas, y en 90 s de pelea aparecen al menos 8 ataques distintos
  prueba('nuncaElMismoRemate', `empieza(4, 60); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); const v = new Set(), rem = {}; let rep = 0, n = -1; E.ari.fase = 2;
    pasa(90, t => { sano(); E.hp = E.max * 0.5; const b = t * 0.5, r = 6 + 7 * Math.sin(t * 0.3); va(clamp(E.x + Math.cos(b) * r, -8, 15), clamp(E.z + Math.sin(b) * r, 36, 76)); const a = E.ari; if (a.n === n) return; n = a.n; if (!['anda', 'recupera', 'apunta', 'planta', 'carga', 'furia', 'entra', 'aturdido', 'vuela'].includes(a.acc)) v.add(a.acc); if (a.acc === 'planta') v.add('embestida');
      if (a.acc === 'martinete' || a.acc === 'combo') { if (rem[a.acc] === a.vr) rep++; rem[a.acc] = a.vr; } });
    return { ok: v.size >= 8 && !rep, distintos: v.size, rep, v: [...v] };`);
  prueba('saltaALaAzoteaYBaja', `empieza(4, 56); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); const C = CONFIG.avanzadas.torre, v = []; E.ari.fase = 2; E.hp = E.max * 0.5; let arriba = 0, dentro = 0, golpe = 0; J.st.hp = 1e6;
    pasa(30, t => { if (!arriba || E.air > 1) { E.ari.pausa = 0; if (!E.ari.saltoT || E.ari.acc === 'anda' && !arriba) E.ari.saltoT = 0; } J.st.invuln = 0; va(C.x + 6, C.z + 2, C.techo); if (v[v.length - 1] !== E.ari.acc) v.push(E.ari.acc); if (E.ari.acc === 'recupera' && Math.abs((E.air || 0) - C.techo) < 0.5) arriba = t; if (E.air > 1 && E.air < C.techo - 1 && Math.abs(E.x - C.x) < C.ancho / 2 - 1 && Math.abs(E.z - C.z) < C.fondo / 2 - 1) dentro++; golpe = 1e6 - J.st.hp; if (arriba && !E.air) return false; });
    return { ok: arriba > 0 && !E.air && golpe > 0 && !dentro && !ariTopa(E, E.x, E.z), arriba: +arriba.toFixed(1), golpe, dentro, v: v.slice(0, 14) };`);
  prueba('saltoSeEsquiva', `${NUEVO} E && 0; const r = [null, t => va(4, 61 + Math.min(9, t * 6))].map(h => { empieza(4, 56); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); E.ari.fase = 2; va(4, 61); E.x = 4; E.z = 48; E.ari.sitio = ariLugar(4, 0, 61); ariEmpieza(E, 'salto', J); J.st.hp = 1e6; pasa(3.6, t => { J.st.invuln = 0; if (h) { h(t); J.st.onGround = false; } if (E.ari.acc === "anda") return false; }); return Math.round(1e6 - J.st.hp); });
    return { ok: r[0] > 20 && r[1] === 0, r };`);
  require('./ariete-anim')(evaluar, prueba);
}
async function red() { const f = require('./ariete-red'); await f(dice); }
(async () => {
  if (process.argv.includes('--red')) await red(); else reglas();
  console.log(fallas ? `${fallas} prueba(s) del Ariete fallaron` : 'el Ariete: todo bien'); process.exit(fallas ? 1 : 0);
})();
