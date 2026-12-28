// Lo común de los jefes (js/juego/jefe-fases.js): fases, cadenas, racimo, suelo y escala de 1 a 6 jugadores. Reglas en Node, sin navegador.
// Uso: node tests/jefes-fases.js
const { cargarMundo } = require('../sim/cargar-mundo');
let fallas = 0;
const { evaluar } = cargarMundo();
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} jefes.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  var J = players[0], E, CAD = JEF.cadena;
  var va = (x, z, y = 0, j = J) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true });
  var sano = (j = J) => { j.st.hp = 1e6; j.st.invuln = 0; j.st.inmovil = false; j.st.pm = false; j.st.dashT = 0; j.st.agT = 0; j.st.zafa = false; };
  var limpia = () => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; c.calla = false; } NOISES.length = SEGURAS.length = 0; simSemilla(7); players.length = 1; J.prog.lvl = 1; sano(); JEF.cadena = CAD; };
  var pasa = (s, cada, dt = 0.05) => { for (let t = 0; t < s; t += dt) { pensarEnemigos(dt); if (cada && cada(t) === false) break; } };
  var gente = n => { for (let i = 1; i < n; i++) players.push({ id: 8 + i, prog: { lvl: 1, voc: 'medica', xp: 0 }, st: { ...J.st }, cam: { yaw: 0 } }); };
  // cada jefe en su lugar, listo para pelear; el jugador a d metros al sur
  var JEFES = {
    ariete: d => { va(4, 48 + d); E = arieteLlega(); E.x = 4; E.z = 48; arietePoner(E, 'anda'); return E.ari; },
    sudario: d => { va(234, -133 + d); E = sudarioLlega(true); E.x = 234; E.z = -133; sudPoner(E, 'anda'); E.sud.salta = 99; return E.sud; },
    ahogado: d => { va(208, -8 + d); E = ahogadoLlega(); ZA.clear(); E.x = 208; E.z = -8; ahoPoner(E, 'anda'); E.aho.cambia = 99; return E.aho; },
    tendido: d => { const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); const a = E.ten; a.sup = 0; a.tr = null; a.ruta = []; a.calle = 1e3; a.B = { x: p.x, y: 0, z: p.z - d }; tenCuerpo(E); tenPoner(E, 'anda'); return a; },
    horapunta: d => { va(60, 2); E = spawnZombieAt('horapunta', 60 - d, 2, { lvl: 5, forzar: true }); E.y = groundYAt(E.x, E.z); E.leash = 1e4; E.prov = 1e9; E.g.rotation.y = -Math.PI / 2; E.home = { x: E.x, z: E.z }; pesPoner(E, 'anda'); return E.pes; }
  };
  // pelea s segundos con todos dando vueltas cerca; anota qué ataques compartidos salieron y cuántas veces encadenó
  var pelea = (k, n, vida, s = 60) => { limpia(); gente(n); const a = JEFES[k](9), x0 = E.x, z0 = E.z, v = {}; let mal = 0, cad = 0, seg = 0, dano = 0; const R0 = ZA.racimo, S0 = ZA.suelo; let rac = 0, sue = 0;
    for (const j of players) if (j !== J) va(J.st.x, J.st.z, 0, j);
    ZA.racimo = (...q) => { rac++; return R0(...q); }; ZA.suelo = (...q) => { sue++; return S0(...q); };
    try { pasa(s, t => { if (!enemies.includes(E)) { mal = 'se fue'; return false; } E.hp = E.max * vida; players.forEach((j, i) => { dano += 1e6 - j.st.hp; const ag = j.st.agT > 0; j.st.hp = 1e6; j.st.invuln = 0; j.st.inmovil = false; if (!ag) va(x0 + Math.cos(t * 0.4 + i) * 8, z0 + Math.sin(t * 0.4 + i) * 8, 0, j); });
      if ((a.seg || 0) > seg) cad++; seg = a.seg || 0; v[a.acc] = 1; if (!isFinite(E.x + E.z + (E.air || 0))) mal = 'NaN'; }); } finally { ZA.racimo = R0; ZA.suelo = S0; }
    return { mal, fase: a.fase, cad, rac, sue, dano: Math.round(dano / s / n), acc: Object.keys(v).length }; };`);
prueba('fasesPorVida', `const f = h => jefFase({ hp: h, max: 100 }); return { ok: f(100) === 1 && f(67) === 1 && f(66) === 2 && f(34) === 2 && f(33) === 3 && f(1) === 3 };`);
prueba('racimoCastigaJuntos', `limpia(); gente(3); JEFES.ariete(9); E.ari.pausa = 99; const [A, B] = players.slice(1), tira = junto => { players.forEach((j, i) => { va(4 + (junto ? i * 0.5 : i * 9 - 9), 60, 0, j); sano(j); }); jefRacimo(E, 20); for (let t = 0; t < 1.3; t += 0.05) ZA.update(0.05); return players.map(j => Math.round(1e6 - j.st.hp)); };
  const s = tira(false), p = tira(true); va(4, 60); sano(); players.length = 1; jefRacimo(E, 20); for (let t = 0; t < 1.3; t += 0.05) { J.st.x = 4 + Math.max(0, t - 0.3) * 6.5; ZA.update(0.05); } return { ok: s.every(d => d === 20) && p.every(d => d === 40) && J.st.hp === 1e6, separados: s, juntos: p, sale: 1e6 - J.st.hp };`);
prueba('sueloSeEvita', `const f = (x, y, v) => { limpia(); JEFES.ariete(9); sano(); va(E.x + x, E.z, y); jefSuelo(E, 11); let t0 = 0; for (let t = 0; t < 4.6; t += 0.05) { J.st.invuln = 0; J.st.x = E.x + x + v * Math.max(0, t - 0.3); ZA.update(0.05); if (J.st.hp < 1e6 && !t0) t0 = t; } return [Math.round(1e6 - J.st.hp), +t0.toFixed(2)]; };
  const q = f(3, 0, 0), arriba = f(3, 1.5, 0), corre = f(3, 0, 6.5); return { ok: q[0] >= 33 && q[1] >= JEF.suelo.aviso - 0.06 && !arriba[0] && !corre[0], quieto: q, arriba, corre };`);
prueba('vidaPorGente', `const R = {}; let ok = true; for (const k in JEFES) { const v = [1, 2, 6].map(n => { limpia(); gente(n); JEFES[k](9); return E.max; }); // sin lo que la torre le descuenta al Ariete cuando se va solo (jefeSolo)
  R[k] = v.map(q => +(q / v[0]).toFixed(2)); ok = ok && R[k][1] > 1.5 && R[k][2] > 4 && R[k][2] < 5; } return { ok, R };`);
prueba('refugioNoCuenta', `limpia(); gente(3); players[2].st.pm = true; return { ok: jefGente() === 2 };`);
prueba('ritmoPorGente', `limpia(); JEFES.ariete(9); const a = jefRitmo(E, 1); gente(6); const b = jefRitmo(E, 1), c = jefRitmo(E, 3); return { ok: a === 1 && b > 1.2 && c > b * 1.4, a, b, c };`);
for (const k of ['ariete', 'sudario', 'ahogado', 'tendido', 'horapunta']) {
  prueba(k + '.fases', `const a = pelea('${k}', 1, 1), b = pelea('${k}', 1, 0.5), c = pelea('${k}', 3, 0.2); return { ok: !a.mal && !b.mal && !c.mal && a.fase === 1 && b.fase === 2 && c.fase === 3 && !a.rac && !a.sue && b.rac + b.sue > 0 && c.rac + c.sue > 0 && c.cad >= a.cad && c.cad > 2, a, b, c };`);
  prueba(k + '.debilPremia', `limpia(); const D = { ariete: () => [ARI.dano.visor, ARI.dano.cuerpo], sudario: () => [SUD.dano.fauces, SUD.dano.cuerpo], ahogado: () => [AHO.dano.boca, AHO.dano.cuerpo], tendido: () => [TEN.dano.cara, TEN.dano.pata], horapunta: () => [PES_T.horapunta.debil, PES_T.horapunta.coraza] }.${k}(); return { ok: D[0] / D[1] >= 3.7 && D[1] < 1, D };`);
}
// de a dos, el que dispara de lejos no pelea gratis: se queda con él; si nadie le pega, se reparte entre los dos
for (const k of ['ariete', 'sudario', 'ahogado', 'tendido', 'horapunta']) prueba(k + '.miraAlQueDana', `const mide = (tira, s) => { limpia(); gente(2); const a = JEFES[k](9), Q = players[1], x0 = J.st.x, z0 = J.st.z, ux = x0 - E.x, uz = z0 - E.z, l = Math.hypot(ux, uz), v = [0, 0]; pasa(s, () => { E.hp = E.max; for (const j of players) { if (!(j.st.agT > 0)) va(x0 + ux / l * (j === Q ? 9 : 0), z0 + uz / l * (j === Q ? 9 : 0), 0, j); sano(j); } a.pausa = 9; if (tira) { hitEnemy(E, E.max * 0.004, 0, 1, 0, 0, Q, 0); E.hp = E.max; } v[E.obj === Q ? 1 : 0]++; }); return +(v[1] / (v[0] + v[1])).toFixed(2); };
  const con = mide(true, 14), sin = mide(false, 40); return { ok: con > 0.6 && sin < con && sin > 0.1 && sin < 0.9, con, sin };`.replace('JEFES[k]', `JEFES.${k}`));
// desde fuera de su calle no se le gana gratis: lo persigue, y si está donde no puede seguirlo, se mete abajo
prueba('ahogado.fueraDeSuZona', `const f = (x, z) => { limpia(); const a = JEFES.ahogado(9), Z = AHO.zona; a.pausa = 99; const x0 = E.x = x ? Z.x1 - 6 : 205, z0 = E.z = x ? 0 : Z.z0 + 10; let abajo = false, ve = false; pasa(4, () => { va(x ? Z.x1 + x : 205, x ? 0 : Z.z0 - z); sano(); hitEnemy(E, 5, 0, 1, 0, 0, J, 0); E.hp = E.max; if (E.obj === J && Math.hypot(E.x - x0, E.z - z0) > 2) ve = true; if (a.acc === 'hunde' || a.acc === 'bajo') abajo = true; }); return [ve, abajo]; }; const cerca = f(20, 0), lejos = f(0, 15); return { ok: cerca[0] && !cerca[1] && lejos[1], cerca, lejos };`);
// la cadena se corta: nunca más seguidos que el tope, y después descansa más
prueba('cadenaSinNadie', `limpia(); J.st.pm = true; const a = { n: 1, visto: 1, enc: true, t: 99, seg: 1 }; try { return { ok: jefCadena({ x: 0, z: 0 }, a, 1, null, () => 'x', () => {}) === false && a.seg === 0 }; } finally { J.st.pm = false; }`); // cayó el último mientras el jefe se recuperaba: botaba el servidor
prueba('cadenaTieneTope', `const L = []; for (const f of [1, 2, 3]) { limpia(); JEF.cadena = [1, 1, 1]; const a = {}; let n = 0; while (jefSigue(a, f)) n++; L.push([n, jefDescanso(a)]); } JEF.cadena = CAD; return { ok: L.every((q, i) => q[0] === JEF.seguidos[i] && q[1] === JEF.expuesto), L };`);
// pelear de cerca: con el fierro entra más donde el fierro alcanza e insistir lo hace trastabillar, sin cortarle un ataque ya avisado; con balas no pasa, y al Ariete no le cambia nada
for (const [k, est, cae] of [['tendido', 'ten', 'chispazo'], ['ahogado', 'aho', 'aturdido'], ['sudario', 'sud', 'duele']]) prueba(k + '.fierro', `const f = (fi, medio) => { limpia(); const a = JEFES.${k}(3); a.pausa = 99; const h0 = E.hp; for (let i = 0; i < 40 && !a.fiP && E.hp > E.max * 0.5; i++) { jefFi.si = fi; hitEnemy(E, 60, 0, 1, 0, 0, J, 0); jefFi.si = false; } const quedo = !!a.fiP, entro = (h0 - E.hp) / E.max; if (medio) a.acc = 'golpe'; const corta = jefCae(E, a, 0.05); a.acc = 'anda'; pensarEnemigos(0.05); return { quedo, entro, corta: medio && corta, acc: E.${est}.acc }; };
  const con = f(true), sin = f(false), medio = f(true, true); return { ok: con.quedo && !sin.quedo && !medio.corta && medio.acc === '${cae}', con, sin, medio };`);
prueba('ariete.fierroIgual', `const f = fi => { limpia(); JEFES.ariete(3); const h = E.hp; jefFi.si = fi; hitEnemy(E, 60, 0, 1, 0, 0, J, 0); jefFi.si = false; return h - E.hp; }; const a = f(true), b = f(false); return { ok: a === b && a > 0, a, b };`);
console.log(fallas ? `${fallas} prueba(s) fallaron` : 'jefes-fases: todo bien'); process.exit(fallas ? 1 : 0);
