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
    Object.assign(S, { x: X, y: 0, z: Z, vx: 0, vy: 0, vz: 0, face: 0, hp: 100, invuln: 0, inmovil: false, arrastra: false, pm: false, onGround: true, dashT: 0, viT: 0, tiZ: 0, inT: 0, sta: 100, trF: 0, huT: 0 });
  };
  var zombi = (x, z, hp = 1e5) => { const e = spawnZombieAt(CAMPS[0].pool[0], x, z, { lvl: 1 }); e.hp = e.max = hp; return e; };
  var pide = (k, ...p) => { if (J.habT) J.habT[k] = 0; habServidor(W, J, k, p.join(':'), {}); return ZONAS[ZONAS.length - 1]; };
  var pasa = (s, f) => { for (let t = 0; t < s; t += 0.05) { updZonas(0.05); if (f) f(t); } };
  var compa = voc => { const k = { id: 9, vocacion: voc, prog: { lvl: 1, voc, xp: 0 }, st: { ...S, x: X + 3 }, cam: { yaw: 0 } }; players.push(k); return k; };
`);
prueba('configuracion', `const mal = []; for (const { id } of CONFIG.vocaciones || Object.keys(HACE).map(id => ({ id }))) for (const k of HRAN.slice(1)) { const h = HAB[id] && HAB[id][k]; if (!h || !h.nombre || !(h.recarga > 0)) mal.push(id + '.' + k); }
  const T = Object.values(HAB.teclas); return { ok: !mal.length && new Set(T).size === 3 && Object.keys(HACE).length === 6, mal, T };`);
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
console.log(fallas ? `${fallas} prueba(s) de habilidades fallaron` : 'habilidades: todo bien'); process.exit(fallas ? 1 : 0);
