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
    for (const c of CAMPS) Object.assign(c, { active: false, slots: [], alertT: 0, patrolIndex: 0, patrolWait: 0, targetCount: c.baseCount || c.count });
    NOISES.length = 0; THREAT.pulse = 0; simSemilla(semilla); Object.assign(prog, { lvl: 1, xp: 0, kills: 0 });
    for (const [j, x] of [[players[0], -716], [otro, -722]]) Object.assign(j.st, { x, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, hp: 1e9, invuln: 0, dashT: 0, onGround: true });
    for (let f = 0; f < 600; f++) updCombat(1 / 60);
    return JSON.stringify([players.map(j => j.st.hp), enemies.map(e => [e.variant, e.x, e.z])]); };
  const a = correr(7), b = correr(7);
  const r = { enemigos: enemies.length, golpeados: players.filter(j => j.st.hp !== 1e9).length, repite: a === b }; removePlayer(otro); return r; })()`);
prueba('pelea', pelea.enemigos > 10 && pelea.golpeados === 2 && pelea.repite, pelea);

console.log(fallas ? `${fallas} prueba(s) de simulación fallaron` : 'simulación en Node OK');
process.exit(fallas ? 1 : 0);
