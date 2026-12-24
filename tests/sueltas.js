// Pesadillas sueltas por la calle (js/juego/sueltas.js) en Node y con el mapa real.
// Uso: node tests/sueltas.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = 'real';
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} sueltas.${nombre} ${JSON.stringify(r)}`); };
// camina: recorre los puntos a 4,5 m/s con la hora puesta. Devuelve las que salieron, las que se vieron aparecer y el máximo que hubo a la vez
evaluar(`
  redServidor(); var W, J;
  var sala = () => { simSemilla(5); W = redMundoNuevo(); J = [crearJugador(1)]; Object.assign(J[0], { sala: { mundo: W, jugadores: J }, usos: [], golpes: [], cola: [], tiros: [], zonas: [], zonasVistas: new Set(), vistos: new Map(), ruido: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: armGuardado() }); J[0].st.hp = 1e6; };
  var camina = (P, noche, sigue) => { if (!sigue) sala(); const st = J[0].st, V = new Set(), r = { salen: 0, vistas: 0, junto: 9e9, max: 0, metros: 0 };
    redEnMundo(W, J, () => { if (!sigue) for (const e of enemies.slice()) removeEnemy(e); Object.assign(st, { x: P[0][0], z: P[0][1], y: 0.15, pm: false, vx: 0, vz: 0 }); NOC.k = noche;
      for (let i = 1; i < P.length; i++) { const [x, z] = P[i], d = Math.hypot(x - st.x, z - st.z), n = Math.max(1, Math.ceil(d / 0.45)), dx = (x - st.x) / n, dz = (z - st.z) / n; r.metros += d; if (d) { st.vx = dx * 10; st.vz = dz * 10; } else { st.vx = st.vz = 0; }
        for (let k = 0; k < (d ? n : 600); k++) { st.x += dx; st.z += dz; const b = new Set(enemies); updSueltas(0.1); for (const e of enemies) if (e.suelta && !b.has(e)) { V.add(e); const m = Math.hypot(e.x - st.x, e.z - st.z); r.junto = Math.min(r.junto, m); if (m < SUE_.noVe[noche] && !tapado(st.x, st.y + 1.6, st.z, e.x, e.y + 1.2, e.z)) r.vistas++; } r.max = Math.max(r.max, enemies.filter(e => e.suelta).length); } } });
    r.salen = V.size; r.quedan = W.enemigos.filter(e => e.suelta).length; r.lejos = W.enemigos.filter(e => e.suelta && Math.hypot(e.x - st.x, e.z - st.z) > SUE_.olvida).length; r.junto = Math.round(r.junto); r.metros = Math.round(r.metros); return r; };
  var CALLE = [[84, -12], [178, -13], [60, 0], [5, 30], [-20, 45]];
`);
// el camino de PM-01 al oriente y a la torre médica: antes se cruzaba entero sin ver a nadie
prueba('hayGenteEnLaCalle', `const n = camina(CALLE, 1), d = camina(CALLE, 0); return { ok: n.salen >= 3 && d.salen >= 1 && d.salen < n.salen && n.max <= SUE_.cuantas[1] && d.max <= SUE_.cuantas[0], n, d };`);
prueba('noSeVenAparecer', `const n = camina(CALLE, 1), d = camina(CALLE, 0); return { ok: !n.vistas && !d.vistas && Math.min(n.junto, d.junto) >= 26, n: n.junto, d: d.junto };`);
prueba('paradoNoSalen', `const r = camina([[84, -12], [84, -12], [84, -12]], 1); return { ok: !r.salen, r };`);
prueba('enLaPlazaNo', `const r = camina([[40, -90], [150, -90], [40, -100]], 1); return { ok: !r.salen, r };`);
prueba('seOlvidanLejos', `const a = camina(CALLE, 1), b = camina([[700, 0], [700, 0]], 1, true); return { ok: a.quedan > 0 && !b.lejos, antes: a.quedan, lejos: b.lejos };`);
console.log(fallas ? fallas + ' prueba(s) de sueltas fallaron' : '✔ sueltas'); process.exitCode = fallas ? 1 : 0;
