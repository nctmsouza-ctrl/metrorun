// La feria libre y la cadena de frío en Node, sin navegador: la subida a la cámara, los toldos y las reglas de la carga.
// Uso: node tests/feria.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} feria.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  var J = players[0], S = J.st, C = CONFIG.posta;
  var paso = o => physics(1 / 60, { ix: 0, iz: 0, jumpPressed: false, jumpHeld: false, sprintHeld: false, ...o }, J);
  var va = (x, y, z) => { Object.assign(S, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 100, inmovil: false, onGround: false, sta: 100 }); J.cam.yaw = 0; for (let i = 0; i < 20; i++) paso({}); };
`);

prueba('chimeneaDeLaCamara', `va(-133, 0.1, -155.8); let d = 1; paso({ iz: d, jumpPressed: true, jumpHeld: true });
  for (let i = 0; i < 600; i++) { let j = false; if (S.wallTouch && S.vy < 3) { j = true; d = -d; } paso({ iz: d, jumpPressed: j, jumpHeld: true }); if (S.onGround && S.y > 5) return { ok: true }; }
  return { ok: false, y: S.y };`);

prueba('seCorrePorLosToldos', `va(-115.6, 2.82, -158.4); const ix = 0.75, iz = -0.66; let salto = false, doble = false;
  for (let i = 0; i < 300; i++) { let j = false; if (!salto && S.z > -156.4) j = salto = true; else if (salto && !doble && S.vy < 0) j = doble = true;
    paso({ ix, iz, sprintHeld: true, jumpPressed: j, jumpHeld: salto }); if (salto && S.onGround && !j) break; }
  return { ok: salto && Math.abs(S.y - 2.8) < 0.05 && S.z > -151.8, y: +S.y.toFixed(2), z: +S.z.toFixed(1) };`);

prueba('lugaresPisables', `const mal = []; for (const [n, q] of [['camara', C.camara], ['entrega', { x: C.entrega.x - 1.2, y: 0, z: C.entrega.z }], ...C.hieleras.map(h => [h.id, h])]) {
    va(q.x, q.y + 0.4, q.z); if (Math.abs(S.y - q.y) > 0.2 || Math.hypot(S.x - q.x, S.z - q.z) > 0.6) mal.push(n + ' ' + S.y.toFixed(2)); }
  return { ok: !mal.length, mal };`);

prueba('cargaDeFrio', `const p = nuevaPosta(); va(-124, 2.82, -157.8); const sale = postaTomar(p, J);
  const corre = s => { const L = []; for (let t = 0; t < s; t += 0.1) L.push(...postaPaso(p, J, 0.1)); return L; };
  corre(1); const arriba = C.frio - p.frio; va(-120, 0.1, -154); const L = corre(1), abajo = C.frio - p.frio - arriba;
  S.hp -= 10; const golpe = corre(0.1).includes('golpe'); const hielo = postaHielo(p, 'norte') && !postaHielo(p, 'norte');
  const fin = postaEntregar(p), espera = p.fase === 2 && !postaTomar(p, J); corre(C.espera + 1); const vuelve = p.fase === 0;
  postaTomar(p, J); const pierde = corre(C.frio + 1).includes('perdida') && p.fase === 0;
  return { ok: sale && abajo > arriba * 2 && L.includes('pisa') && golpe && hielo && fin && espera && vuelve && pierde, arriba: +arriba.toFixed(1), abajo: +abajo.toFixed(1) };`);

console.log(fallas ? `${fallas} prueba(s) de la feria fallaron` : 'feria OK');
process.exit(fallas ? 1 : 0);
