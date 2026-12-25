// Prueba de la simulación en Node, sin navegador ni dibujo: carga el mapa real, hace caminar a un jugador y pelear a los enemigos.
// Uso: node tests/simulacion.js   (parte de npm test). Que coincida con el navegador lo revisa "nodeIgualNavegador" en regresion.js.
const { cargarMundo, HUELLA } = require('../sim/cargar-mundo');
const t0 = performance.now();
const { evaluar } = cargarMundo();
const ms = Math.round(performance.now() - t0);
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} sim.${nombre} ${JSON.stringify(det)}`); };

prueba('mapa', evaluar('boxes.length>30000&&GRID.size>10000&&gridOn'), { ms, huella: evaluar(HUELLA) });
prueba('sinMallas', evaluar('Object.keys(BATCH).length===0&&BATM.length===0'), { objetos: evaluar('scene.children.length') });

// 5 segundos: cae al suelo, camina y esprinta en línea recta desde el punto de inicio
const camina = evaluar(`(() => { const s = players[0].st, x = s.x, z = s.z; let aire = 0;
  for (let f = 0; f < 300; f++) { physics(1 / 60, { ix: 0, iz: 1, sprintHeld: f > 120 }); if (f > 30 && !s.onGround) aire++; }
  return { metros: +Math.hypot(s.x - x, s.z - z).toFixed(1), y: +s.y.toFixed(2), aire, finito: [s.x, s.y, s.z].every(Number.isFinite) }; })()`);
prueba('camina', camina.finito && camina.metros > 10 && camina.y >= 0 && camina.y < 1 && camina.aire < 30, camina);

// arranque con peso: al trote en menos de 0,4 s, del trote al sprint en cerca de 1 s, y de sprint a quieto en cerca de medio segundo; en tercera y en primera persona
for (const fp of [false, true]) {
  const a = evaluar(`(() => { const j = players[0], s = j.st, fp0 = j.fp; Object.defineProperty(j, 'fp', { value: ${fp}, configurable: true, writable: true });
    Object.assign(s, { x: -716, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, onGround: true, sta: 100, exh: false, mom: 0, sprinting: false, face: 0 }); j.cam.yaw = 0; s.peso = 0;
    const v = () => Math.hypot(s.vx, s.vz), r = {}; let f = 0; const paso = i => { s.x = -716; s.z = 20; physics(1 / 60, i); f++; };
    while (v() < P.runSpeed * 0.99 && f < 200) paso({ ix: 0, iz: 1, sprintHeld: true }); r.trote = f / 60; f = 0;
    while (v() < P.sprintSpeed && f < 300) paso({ ix: 0, iz: 1, sprintHeld: true }); r.sprint = f / 60; f = 0;
    while (v() > 0.1 && f < 200) paso({ ix: 0, iz: 0 }); r.freno = f / 60; Object.defineProperty(j, 'fp', { value: fp0, configurable: true, writable: true });
    for (const k in r) r[k] = +r[k].toFixed(2); return r; })()`);
  prueba('impulso' + (fp ? '1P' : '3P'), a.trote < 0.4 && a.sprint > 0.7 && a.sprint < 1.3 && a.freno > 0.3 && a.freno < 0.6, a);
}

// sigilo: caminar y agachado van a su paso aunque se apriete el sprint y al soltar vuelve al trote; el comando de red los lleva y los demás los reciben.
// Bajo un techo de 1,3 m (el suelo está a 0,15) agachado pasa y de pie no; si deja de agacharse ahí, sigue agachado y no salta hasta salir
const sig = evaluar(`(() => { const j = players[0], s = j.st, v = () => +Math.hypot(s.vx, s.vz).toFixed(2), r = {}, B = RED_BOT;
  Object.assign(s, { x: 640, y: 0.16, z: 250, vx: 0, vy: 0, vz: 0, onGround: true, sta: 100, exh: false, sprinting: false, face: 0 }); j.cam.yaw = 0;
  const va = (n, b, iz = 1, libre) => { for (let f = 0; f < n; f++) { if (!libre) { s.x = 640; s.z = 250; } redPaso(j, [f, 0, iz, b, 0, 0], 1 / 60); } };
  const red = k => { const o = nuevoEstado(); redPoner(o, RED_VER, RED_VER_B, redLeer(s, RED_VER, RED_VER_B)); return o[k]; };
  va(60, 0); r.trote = v(); va(60, B.camina | B.sprint); r.camina = v(); r.on1 = s.camina && !s.sigilo && !s.sprinting && red('camina');
  va(60, B.sigilo | B.sprint); r.sigilo = v(); r.on2 = s.sigilo && !s.camina && !s.sprinting && red('sigilo'); r.tiro = alturaTiro(s); r.red = redComandoValido([1, 0, 1, 1023, 0, 0]);
  va(60, 0); r.vuelve = v(); r.off = !s.sigilo && !s.camina;
  const caja = { x0: 638, x1: 642, y0: 1.45, y1: 1.75, z0: 247, z1: 249, tag: 'x' }, q0 = qBoxes; qBoxes = (...a) => [...q0(...a), caja];
  s.x = 640; s.z = 250; s.vx = s.vz = 0; va(90, 0, 1, true); r.dePie = +s.z.toFixed(2); va(70, B.sigilo, 1, true); r.bajo = +s.z.toFixed(2);
  let y = 0; for (let f = 0; f < 30; f++) { va(1, f < 3 ? B.salto | B.saltoSost : 0, 0, true); y = Math.max(y, s.y); } r.atrapado = s.sigilo && y < 0.35;
  va(150, 0, 1, true); r.sale = !s.sigilo && s.z < 247; qBoxes = q0; return r; })()`);
prueba('sigilo', Math.abs(sig.sigilo - evaluar('CONFIG.sigilo.vel')) < 0.05 && Math.abs(sig.camina - evaluar('CONFIG.sigilo.camina.vel')) < 0.05 && sig.on1 && sig.on2 && sig.off && sig.red && sig.tiro < 1 && sig.vuelve > 6 && sig.dePie > 249 && sig.bajo < 249 && sig.bajo > 247 && sig.atrapado && sig.sale, sig);

// una pared lo detiene
const pared = evaluar(`(() => { const s = players[0].st, m = boxes.find(b => b.tag === 'b' && b.y1 - b.y0 >= 4 && b.y0 < 0.1 && b.x1 - b.x0 > 3 && b.z1 - b.z0 > 3
    && !qBoxes(b.x0 - 4, b.x0 - 0.1, (b.z0 + b.z1) / 2 - 1, (b.z0 + b.z1) / 2 + 1).some(k => k !== b && k.x0 < b.x0 - 0.05 && k.y1 > 0.05));
  Object.assign(s, { x: m.x0 - 3, y: 0, z: (m.z0 + m.z1) / 2, vx: 0, vy: 0, vz: 0, onGround: true }); players[0].cam.yaw = -Math.PI / 2;
  for (let f = 0; f < 120; f++) physics(1 / 60, { ix: 0, iz: 1 });
  return { separacion: +(m.x0 - s.x).toFixed(3), y: +s.y.toFixed(2) }; })()`);
prueba('pared', pared.separacion > 0.2 && pared.separacion < 0.35 && pared.y < 0.5, pared);

// dos jugadores en un campamento: los enemigos aparecen, atacan y la misma semilla repite la misma pelea
const pelea = evaluar(`(() => { const otro = addPlayer();
  const correr = semilla => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e);
    for (const c of CAMPS) Object.assign(c, { active: false, slots: [], alertT: 0, patrolIndex: 0, patrolWait: 0, vacia: 0, targetCount: c.baseCount || c.count });
    NOISES.length = 0; THREAT.pulse = 0; enemyId = 0; for (const j of players) j.can = null; RUT.cel.clear(); RUT.viejo = 0; RUT.ms = Infinity; // rutas: mismo turno y sin el tope de reloj, que depende del PC
    delete BES_SOLO.bes; while (!besSueloPaso(50)); // las bestias del Templo parten siempre del mismo lado, con el suelo ya calculado
    simSemilla(semilla); Object.assign(prog, { lvl: 1, xp: 0, kills: 0 });
    for (const [j, x] of [[players[0], -716], [otro, -722]]) Object.assign(j.st, { x, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, hp: 1e9, invuln: 0, dashT: 0, onGround: true }); for (const j of players) TAC.nuevo(j);
    for (let f = 0; f < 600; f++) updCombat(1 / 60);
    return JSON.stringify([players.map(j => j.st.hp), enemies.map(e => [e.variant, e.x, e.z])]); };
  const a = correr(7), b = correr(7);
  const r = { enemigos: enemies.length, golpeados: players.filter(j => j.st.hp !== 1e9).length, repite: a === b }; removePlayer(otro); return r; })()`);
prueba('pelea', pelea.enemigos > 10 && pelea.golpeados === 2 && pelea.repite, pelea);

console.log(fallas ? `${fallas} prueba(s) de simulación fallaron` : 'simulación en Node OK');
process.exit(fallas ? 1 : 0);
