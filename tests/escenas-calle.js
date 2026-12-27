// Escenas de calle (js/mundo/escenas-calle.js) en Node, sin navegador: dejan libre la huida y los lugares con nombre, y el servidor las arma siempre igual.
// Uso: node tests/escenas-calle.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
const r = evaluar(`(() => {
  const C = CONFIG.mundo.escenas, L = ECALLE.puestas, fallas = [], ve = (k, t) => { if (!k) fallas.push(t); };
  ve(L.length > 200, 'hay ' + L.length + ' escenas');
  const P = CONFIG.intro.ruta; let peor = 99;
  for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k <= 60; k++) { const x = P[i][0] + (P[i + 1][0] - P[i][0]) * k / 60, z = P[i][1] + (P[i + 1][1] - P[i][1]) * k / 60; for (const q of L) peor = Math.min(peor, Math.hypot(q.x - x, q.z - z)); }
  ve(peor >= C.paso, 'una escena a ' + peor.toFixed(1) + ' m de la huida');
  for (const p of CONFIG.aire.compresores.puntos) ve(L.every(q => Math.hypot(q.x - p.x, q.z - p.z) > C.libre), 'tapa el compresor ' + p.id);
  for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z) < C.separa) ve(false, 'dos encimadas en ' + L[i].x.toFixed(0) + ', ' + L[i].z.toFixed(0));
  ve(comLibre(CONFIG.jugador.inicio.x, CONFIG.jugador.inicio.z, CONFIG.jugador.inicio.y), 'tapa donde se aparece');
  for (const [x, z] of ecaLibres(CONFIG)) { const q = L.find(q => Math.hypot(q.x - x, q.z - z) < C.libre - 0.8); if (q) ve(false, 'tapa ' + x + ', ' + z + ' (correr tools/calle-libres.js)'); }
  let h = 0; for (const b of boxes) for (const v of [b.x0, b.x1, b.y0, b.y1, b.z0, b.z1]) h = Math.imul(h ^ Math.round(v * 1000), 16777619) >>> 0;
  return { escenas: L.length, aLaHuida: +peor.toFixed(1), choques: boxes.length, huella: h, fallas };
})()`);
console.log(JSON.stringify(r)); process.exit(r.fallas.length ? 1 : 0);
