// «El filtro», la intro de una partida nueva, en Node y con el mapa real: la ruta se corre, la que persigue no alcanza, todos juntos, saltar y lo guardado.
// Uso: node tests/intro.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = 'real';
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} intro.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  redServidor();
  var F = INT_F, W, J, DT = 1 / 30;
  var sala = (n = 1, g) => { simSemilla(7); W = redMundoNuevo(g); introAbre(W.mis.intro); J = []; for (let i = 0; i < n; i++) { const j = crearJugador(i + 1), q = introLugar(i); Object.assign(j, { sala: { mundo: W, jugadores: J }, vocacion: 'ingeniero', usos: [], golpes: [], cola: [], tiros: [], zonas: [], zonasVistas: new Set(), vistos: new Map(), ruido: 0, caidas: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: armGuardado() }); ponerEn(j.st, q.x, q.y + 0.02, q.z, q.giro); J.push(j); } };
  var I = () => W.mis.intro;
  var paso = () => { misionesPoner(W, DT); redPasoEnemigos(W, J, DT); redPasoCiclo(W, J, DT); redPasoMisiones(W, J, DT); };
  var pasa = (s, f) => { for (let t = 0; t < s; t += DT) { if (f && f(t) === false) return t; paso(); } return s; };
  var usa = (j, ...u) => j.usos.push(['intro', ...u]);
  var cine = (n) => { sala(n); usa(J[0], 'parte'); paso(); };
  var huida = (n) => { cine(n); for (const j of J) usa(j, 'salta', 'escena'); paso(); };
  // corre hacia el punto que sigue de la ruta; salta si se traba. vel 1 = sprint, 0 = trote
  var INP = { ix: 0, iz: 1, jumpPressed: false, jumpHeld: false, slidePressed: false, slideHeld: false, sprintHeld: true, sigilo: false, camina: false, reset: false };
  var corre = (j, vel) => { const s = j.st, R = INT_.ruta; j.n = j.n || 1; if (j.n >= R.length) { pmPoner(s, PMR.pasos[0].a); return; } for (let k = 0; k < 2; k++) { const b = j.tr > 0.2 && s.onGround, dx = R[j.n][0] - s.x, dz = R[j.n][1] - s.z; if (Math.hypot(dx, dz) < 1.8) { j.n++; return; } j.cam.yaw = Math.atan2(-dx, -dz); j.tr = Math.hypot(s.vx, s.vz) < 2 ? (j.tr || 0) + 1 / 60 : 0; physics(1 / 60, { ...INP, sprintHeld: !!vel, jumpPressed: b, jumpHeld: b || s.vy > 0 }, j); } };
`);
prueba('lugaresLibres', `const mal = []; for (let i = 0; i < 6; i++) { const q = introLugar(i), s = { x: q.x, z: q.z }; if (Math.abs(groundYAt(q.x, q.z, 0.5) - q.y) > 0.05 || qBoxes(q.x - 1, q.x + 1, q.z - 1, q.z + 1).some(b => overlaps(b, q.x, q.y + 0.02, q.z))) mal.push(i); }
  const libre = (x, y, z) => !PMR.cajas.some(b => x > b.x0 - 0.35 && x < b.x1 + 0.35 && z > b.z0 - 0.35 && z < b.z1 + 0.35 && b.y1 > y + 0.3 && b.y0 < y + 1.7); for (const k in INT_.familia) { const q = INT_.familia[k]; if (!libre(q.x, q.y, q.z)) mal.push(k); } const f = INT_.ruta.at(-1), e = PMR.pasos[0].de; if (Math.hypot(f[0] - e.x, f[1] - e.z) > e.r) mal.push('escotilla'); return { ok: !mal.length, mal };`);
prueba('espera', `sala(2); pasa(3); const a = I().fase, n = W.enemigos.length; usa(J[1], 'parte'); paso(); const b = I().fase; usa(J[0], 'parte'); paso(); return { ok: a === F.espera && !n && b === F.espera && I().fase === F.cine, a, b };`);
prueba('cerco', `cine(1); paso(); const n = W.enemigos.length, d = () => Math.min(...W.enemigos.map(e => Math.hypot(e.x - J[0].st.x, e.z - J[0].st.z))), d0 = d(); let min = 99; const t = pasa(40, () => { min = Math.min(min, d()); return I().fase === F.cine; }); return { ok: n === INT_.cerco.quienes.length && d0 > 22 && min > 5 && min < 16 && Math.abs(t - INT_.cine) < 1 && J[0].st.hp === hpMax(J[0].prog), n, d0: +d0.toFixed(1), min: +min.toFixed(1), t: +t.toFixed(1) };`);
for (const [n, v] of [['sprint', 1], ['trote', 0]]) prueba('huye_' + n, `huida(1); const e = W.enemigos.find(e => e.intro === 'tras'), j = J[0]; let min = 99, max = 0; const t = pasa(90, t => { corre(j, ${v}); if (t > 4 && !j.st.pm) { const d = Math.hypot(e.x - j.st.x, e.z - j.st.z); min = Math.min(min, d); max = Math.max(max, d); } return I().fase === F.huida; }); return { ok: !!e && t < 60 && I().fase === F.hecha && I().familia && min > 3 && max < 26 && W.enemigos.every(e => !e.intro) && j.st.hp === hpMax(j.prog), t: +t.toFixed(1), min: +min.toFixed(1), max: +max.toFixed(1) };`);
prueba('quietoNoLoTocan', `huida(1); const j = J[0], e = W.enemigos.find(e => e.intro === 'tras'); pasa(5, () => corre(j, 1)); let min = 99; pasa(15, () => { min = Math.min(min, Math.hypot(e.x - j.st.x, e.z - j.st.z)); }); return { ok: min > 2.5 && j.st.hp === hpMax(j.prog), min: +min.toFixed(1) };`);
prueba('juntos', `huida(3); pasa(60, () => { corre(J[0], 1); corre(J[1], 0); return !(J[0].st.pm && J[1].st.pm); }); const a = I().fase; paso(); const va = I().tras === J[2]; pasa(60, () => { corre(J[2], 1); return I().fase === F.huida; }); return { ok: a === F.huida && va && I().fase === F.hecha, a, va };`);
prueba('saltar', `cine(2); usa(J[0], 'salta', 'todo'); paso(); const a = I().fase, v = introFoto(I()).votos; usa(J[1], 'salta', 'escena'); paso(); const b = I().fase; cine(2); for (const j of J) usa(j, 'salta', 'todo'); paso(); paso(); return { ok: a === F.cine && v === 1 && b === F.huida && I().fase === F.hecha && J.every(j => j.st.pm) && W.enemigos.every(e => !e.intro), a, b };`);
prueba('laCiudadEspera', `huida(1); pasa(4); const n = W.enemigos.filter(e => !e.intro).length; I().t = INT_.tope; pasa(0.2); const f = I().fase; pasa(3); return { ok: !n && f === F.hecha && W.enemigos.every(e => !e.intro), n, f };`);
prueba('guardado', `const q = [null, 5, {}, { familia: true }].map(g => nuevaIntro(g).familia); sala(1, { intro: { familia: true } }); const w = redMundoNuevo({ intro: { familia: true } }).mis.intro; return { ok: q.join() === 'false,false,false,true' && w.familia && !introActiva(w) && !introActiva(redMundoNuevo().mis.intro), q };`);
console.log(fallas ? `${fallas} prueba(s) de la intro fallaron` : 'intro OK');
process.exit(fallas ? 1 : 0);
