// Cámara de Bombeo 3 (js/mundo/estanque.js y js/juego/estanque.js) en Node, sin navegador: el pozo, el recorrido y el guardado.
// Uso: node tests/estanque.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} estanque.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  var C = CONFIG.estanque, HOYO = C.hoyo, J = players[0], E;
  var limpia = () => { for (const e of enemies.slice()) removeEnemy(e); simSemilla(7); Object.assign(J.prog, { lvl: 3, voc: 'atleta' }); Object.assign(J.st, { hp: 1e6, inmovil: false, peso: 0 }); return E = nuevoEstanque(); };
  var va = (u, v, y) => { Object.assign(J.st, { x: esqX(u), y, z: esqZ(v), vx: 0, vy: 0, vz: 0, onGround: true, sliding: false }); };
  var pasa = s => { const L = []; for (let t = 0; t < s; t += 0.05) L.push(...estanquePaso(E, 0.05)); return L.map(e => e.t); };
  var teclaBuena = g => g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : mjEnMarca(g) ? 0 : -1;
  var juega = () => { const L = [], w = E.trabajos.get(J.id); if (!w) throw Error('no empezó el minijuego'); for (let t = 0; t < 15 && E.trabajos.has(J.id); t += 0.05) { const k = teclaBuena(w.juego); if (k >= 0) mjTecla(w.juego, k); L.push(...pasa(0.05)); } return L; };
  // camina (y salta si se le pide) hacia un punto del pozo; devuelve dónde quedó
  var camina = (u, v, s, salta) => { for (let f = 0; f < s * 60; f++) { const dx = esqX(u) - J.st.x, dz = esqZ(v) - J.st.z, d = Math.hypot(dx, dz); if (d < 0.25 && J.st.onGround) break;
      J.cam.yaw = Math.atan2(-dx, -dz); const sal = salta && salta(); physics(1 / 60, { ix: 0, iz: d < 0.25 ? 0 : Math.min(1, d), jumpPressed: sal && J.st.onGround, jumpHeld: sal }); estanqueNada(E, J.st, 1 / 60, sal); }
    return { u: +(J.st.x - HOYO.x0).toFixed(2), v: +(J.st.z - HOYO.z0).toFixed(2), y: +J.st.y.toFixed(2) }; };
  var en = (p, u, v, y) => Math.hypot(p.u - u, p.v - v) < 0.6 && Math.abs(p.y - y) < 0.35;
`);

prueba('pozoAbierto', `const sobre = qBoxes(esqX(10), esqX(10.2), esqZ(7), esqZ(7.2)).filter(b => b.x0 < esqX(10.1) && b.x1 > esqX(10.1) && b.z0 < esqZ(7.1) && b.z1 > esqZ(7.1));
  const techo = Math.max(...sobre.map(b => b.y1)); return { ok: Math.abs(techo - C.fondo) < 0.01, techo };`);

prueba('deLaCalleAlPasillo', `limpia(); va(10.2, -3, 0.15); camina(10.2, -0.25, 4); camina(10.2, 1.2, 4); const arriba = camina(10.8, 1.2, 3); const abajo = camina(19.5, 1.2, 8); const vuelta = camina(10.2, 1.2, 8); camina(10.2, -0.2, 4); const calle = camina(10.2, -3, 4);
  return { ok: en(abajo, 19.5, 1.2, C.pasillo) && en(calle, 10.2, -3, 0.15), arriba, abajo, vuelta, calle };`);

prueba('escalerasDeLasPiscinas', `limpia(); va(8, 22.7, C.fondo); const a = camina(19, 22.7, 9); va(36, 22.7, C.fondo); const b = camina(25, 22.7, 9);
  return { ok: en(a, 19, 22.7, C.pasillo) && en(b, 25, 22.7, C.pasillo), a, b };`);

prueba('barandaFrenaZombi', `limpia(); const e = spawnZombieAt('apretados', esqX(20), esqZ(-2), { lvl: 1, forzar: true }); for (let f = 0; f < 300; f++) { e.vx = 0; e.vz = 2; moveEnemy(e, 1 / 60); } const z = +(e.z - HOYO.z0).toFixed(2); removeEnemy(e); return { ok: z < 0, z };`);

prueba('recorridoCompleto', `limpia(); const paso = [];
  va(30, 8, C.fondo); paso.push(estanqueUsar(E, J, 'rodete') === 'agua');                                  // la B tiene agua
  paso.push(estanqueUsar(E, J, 'palanca') === 'falta');
  estanqueUsar(E, J, 'compuertaA'); pasa(8); paso.push(E.nivel === 2 && estanqueVacia(E, 1));
  va(18.8, 13, C.pasillo); const isla = camina(8, 13, 9); paso.push(en(isla, 8, 13, C.pasillo + 0.55));   // la balsa llena lleva al sello
  estanqueUsar(E, J, 'sello'); va(30, 8, C.fondo); estanqueUsar(E, J, 'rodete'); paso.push(E.lleva.has(J.id));
  va(5.4, 8, C.fondo); paso.push(estanqueUsar(E, J, 'bomba') === 'agua');
  estanqueUsar(E, J, 'compuertaB'); estanqueUsar(E, J, 'compuertaB'); pasa(20); paso.push(estanqueVacia(E, 0));
  estanqueUsar(E, J, 'bomba'); const armar = juega(); paso.push(E.fase === 1 && armar.includes('armada') && !E.lleva.size);
  va(25.4, 13, C.pasillo); const isla2 = camina(36, 13, 9); paso.push(en(isla2, 36, 13, C.pasillo + 0.55));
  estanqueUsar(E, J, 'palanca'); const partir = juega(); const horda = enemies.length; paso.push(E.fase === 2 && partir.includes('revienta') && horda > 0);
  for (const e of enemies.slice()) removeEnemy(e);
  const huye = pasa(20); paso.push(estanqueAguaEn(E, esqX(22), 0, esqZ(2)) > C.pasillo + 1);                       // el agua tapa el pasillo
  va(10.2, -3, 0.15); const fin = pasa(1); paso.push(E.fase === 3 && fin.includes('andando'));
  pasa(30); paso.push(Math.abs(E.balsa[0] - C.balsa[1]) < 0.01);
  return { ok: paso.every(Boolean), paso: paso.map(Number).join(''), isla, isla2, horda };`);

prueba('huidaNadando', `limpia(); E.fase = 2; E.balsa = [C.huida.agua + 0.25, C.huida.agua + 0.25]; va(24, 13, C.pasillo); estanqueBalsas(E);
  const nadar = () => true; camina(24, 1.2, 8, nadar); camina(19, 1.2, 8, nadar); camina(10.2, 1.2, 14, nadar); camina(10.2, -0.2, 6, nadar); const calle = camina(10.2, -3, 4, () => J.st.y < 0);
  const L = pasa(0.1); return { ok: E.fase === 3 && calle.y > -0.1, calle, L };`);

prueba('ahogaYSeCorta', `limpia(); E.fase = 2; E.balsa = [-1, -1]; va(30, 8, C.fondo); const L = pasa(C.ahogo.aire + C.ahogo.cada + 0.2); va(10.2, -40, 0.15); const M = pasa(0.1);
  return { ok: L.includes('ahogo') && M.includes('apagada') && E.fase === 1, fase: E.fase };`);

prueba('guardado', `limpia(); Object.assign(E, { fase: 2, sello: true, leida: true, nivel: 2 }); const g = estanqueGuardado(E), n = nuevoEstanque(JSON.parse(JSON.stringify(g))); const h = nuevoEstanque({ fase: 3, nivel: 0, premio: true });
  return { ok: n.fase === 1 && n.sello && n.nivel === 2 && n.balsa[0] === C.balsa[2] && h.fase === 3 && h.nivel === C.nivelInicial && h.premio, g };`);

// lo mismo en el Maipú real, que es el mapa que se juega: ahí el pozo está en otro lugar y nada debe taparlo
if (!process.env.MAPA_PRUEBA) { console.log('— en el Maipú real'); if (require('child_process').spawnSync(process.execPath, [__filename], { stdio: 'inherit', env: { ...process.env, MAPA_PRUEBA: 'real' } }).status) fallas++; }
process.exit(fallas ? 1 : 0);
