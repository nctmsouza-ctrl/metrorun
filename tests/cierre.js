// La entrada de PM-01 por la escalera (cierre-pm01.js) y la base por zonas (metro-zonas.js), en Node y con el mapa real.
// Uso: node tests/cierre.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = 'real';
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} cierre.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  redServidor();
  var DT = 1 / 30, W, J;
  var sala = () => { simSemilla(5); W = redMundoNuevo(); const j = crearJugador(1); J = [j]; Object.assign(j, { sala: { mundo: W, jugadores: J }, usos: [], golpes: [], cola: [], tiros: [], zonas: [], zonasVistas: new Set(), vistos: new Map(), ruido: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: armGuardado() }); return j; };
  var INP = { ix: 0, iz: 1, jumpPressed: false, jumpHeld: false, slidePressed: false, slideHeld: false, sprintHeld: false, sigilo: false, camina: false, reset: false };
  var va = (j, P, tope = 40) => { for (const [x, z] of P) { let t = 0; while (Math.hypot(x - j.st.x, z - j.st.z) > 0.7) { if ((t += 1 / 60) > tope) return [+j.st.x.toFixed(1), +j.st.y.toFixed(1), +j.st.z.toFixed(1)]; j.cam.yaw = Math.atan2(j.st.x - x, j.st.z - z); physics(1 / 60, INP, j); } } return null; };
`);
// caminando, sin saltar: de la terraza al portón, escalera abajo, adentro, y de vuelta
prueba('seLlegaCaminando', `const j = sala(), s = j.st; ponerEn(s, 48, 0.17, -53.5, 0); const a = va(j, [[61, -51.2], [68.4, -51.2], [67.9, -57.4], [67.6, -62], [65.5, -71], [64.8, -76.8]]); if (a) return { ok: false, a }; const y = s.y, d = pmDestino(s, 0); if (!d) return { ok: false, y, x: s.x, z: s.z }; pmPoner(s, d); const pm = s.pm;
  const q = PMR.pasos[1].de; ponerEn(s, q.x - 0.6, PMR.pasos[0].a[1], q.z, 0); s.pm = true; const f = pmDestino(s, 1); pmPoner(s, f); const fuera = !s.pm && s.y < -6, b = va(j, [[65.3, -71], [67.6, -62], [67.9, -57]]); return { ok: pm && fuera && !b && s.y > -2.6, y, pm, fuera, b, arriba: s.y };`);
// pegado al muro curvo de la escalera, que va en dientes de 25 cm: se resbala hasta abajo, no se queda trabado
prueba('muroCurvo', `const mal = []; for (const x of [66.6, 66.8, 66.95]) for (const g of [0, -0.15, -0.3, -0.6]) { const j = sala(), s = j.st; ponerEn(s, x, -5.35, -67.2, 0); s.onGround = true; j.cam.yaw = g; for (let i = 0; i < 120; i++) physics(1 / 60, INP, j); if (s.z > -72) mal.push([x, g, +s.x.toFixed(2), +s.z.toFixed(2)]); } return { ok: !mal.length, mal };`);
// por ningún lado: caminando, a saltos ni los jefes. Y si algo las deja adentro, salen
prueba('lasPesadillasNoEntran', `const mal = [], res = {}; for (const k of ['apretados', 'manoteo', 'atrasado', 'balon', 'ariete', 'horapunta']) { sala(); redEnMundo(W, J, () => { for (const [x, z] of [[67.9, -54], [73, -66], [72.5, -79], [60, -78], [60, -66]]) { const e = spawnZombieAt(k, x, z, { lvl: 1, forzar: true }); if (!e) { mal.push([k, 'no nace']); continue; } let d = 0;
    for (let i = 0; i < 240; i++) { e.vx = (65 - e.x) * 2; e.vz = (-74 - e.z) * 2; if (e.pes) { e.enSuelo = true; pesCamina(e, 65, -74, 5, DT); if (i % 60 === 30) cuerpoSalta(e, 65, -74, -6.8, 8); } else { ariPaso(e, clamp(e.vx, -6, 6) * DT, clamp(e.vz, -6, 6) * DT); cuerpoJefe(e, DT, i % 60 > 40); } if (cierreDentro(e.x, e.z)) d++; }
    if (d) mal.push([k, x, z, d]); e.x = 65; e.z = -75; e.y = -6.85; if (e.pes) moveEnemy(e, DT); else cuerpoJefe(e, DT); if (cierreDentro(e.x, e.z)) mal.push([k, 'sigue adentro']); removeEnemy(e); } }); } return { ok: !mal.length, mal };`);
prueba('laRutaNoPasa', `sala(); let r; redEnMundo(W, J, () => { const e = spawnZombieAt('apretados', 73, -60, { lvl: 1, forzar: true }), t = pesTraza(e, 64.7, -77); r = { llega: !!(t && t.llega), corta: !!t && t.L.some(q => cierreDentro(q[0], q[1])) }; e.r = PES.angosto.r; const f = pesTraza(e, 64.7, -77); r.deLado = !!(f && f.llega); /* ni de lado, como pasan las puertas angostas */ removeEnemy(e); }); return { ok: !r.llega && !r.corta && !r.deLado, r };`);
// cada puesto queda libre: donde se aparece, donde se usa y donde está cada persona
prueba('puestosLibres', `const mal = [], y = -6.85, libre = (x, z, r = 0.32) => !PMR.cajas.some(b => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && b.y1 > y + 0.35 && b.y0 < y + 1.7); const A = PMR.pasos[0].a; if (!libre(A[0], A[2])) mal.push('llegada');
  for (const [o, q] of Object.entries(CONFIG.oficios)) if (!libre(q.x, q.z)) mal.push(o); if (!libre(CONFIG.enfermeria.x, CONFIG.enfermeria.z)) mal.push('enfermeria'); if (!libre(CONFIG.taller.x - 0.4, CONFIG.taller.z)) mal.push('taller'); if (!libre(CONFIG.intro.tablero.x, CONFIG.intro.tablero.z)) mal.push('tablero');
  // y desde la llegada se camina a todos: malla de 25 cm sobre los choques de la base
  const c = 0.25, k = (i, j) => i * 1000 + j, V = new Set(), S = [[Math.round(A[0] / c), Math.round(-A[2] / c)]]; V.add(k(...S[0])); while (S.length) { const [i, j] = S.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u * c < 34 || u * c > 63 || v * c < 25 || v * c > 107 || V.has(k(u, v)) || !libre(u * c, -v * c)) continue; V.add(k(u, v)); S.push([u, v]); } }
  const llega = (x, z, r) => { for (let i = -r; i <= r; i += c) for (let j = -r; j <= r; j += c) if (V.has(k(Math.round((x + i) / c), Math.round(-(z + j) / c)))) return true; return false; };
  for (const [n, x, z] of [['ruben', 56, -54], ['enfermeria', 52.4, -64.1], ['camilla2', 54.6, -67], ['taller', 55, -44.6], ['alijo', 49.3, -50.6], ['habitaciones', 52, -98.6], ['comedor', 51.6, -78.6], ['tras la mesa', 51.6, -82.3], ['cama1', 48.7, -100.8], ['cama4', 56.4, -100.8], ['salida', 61, -77.2], ...CONFIG.zonas.habitaciones.camas.map((q, i) => ['litera' + i, ...q]), ...Object.entries(CONFIG.oficios).filter(([, q]) => !q.propio).map(([o, q]) => [o, q.x, q.z])]) if (!llega(x, z, 0.75)) mal.push('no se llega a ' + n); return { ok: !mal.length, mal, celdas: V.size };`);
console.log(fallas ? `${fallas} prueba(s) de la entrada fallaron` : 'entrada OK');
process.exit(fallas ? 1 : 0);
