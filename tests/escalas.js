// La escala de City Point tiene la puerta de la calle trancada (cpTrancas): quien cae al fondo de la caja tiene que poder volver a subir caminando.
// Nació porque la barricada dejaba 45 cm frente al primer peldaño y un jugador quedó encerrado diez minutos.
// Uso: node tests/escalas.js   (parte de npm run test:rapido)
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
const r = evaluar(`(() => {
  const s = players[0].st, [e0, n0, e1] = CP_ESC, y = CP_F[1], X = e => pyX(e), Z = n => pyZ(n), u = CITYPOINT.u;
  if (u.st !== 2) { u.st = 1; while (!stepDU(u, performance.now(), 1e9)); }
  const pie = e0 + 4.3, tranca = Math.min(...qBoxes(X(pie), X(e1), Z(n0 + 2), Z(n0 + 1)).filter(b => b.y0 < y + 1 && b.y1 > y + 1.5 && b.x0 > X(pie) + 0.1).map(b => b.x0));
  const libre = tranca - X(pie), sale = [];
  // desde varios puntos del fondo: al pie del primer tramo y hacia arriba, sin saltar
  for (const [e, n] of [[pie + 0.5, n0 + 2.6], [pie + 0.2, n0 + 2.8], [e0 + 0.6, n0 + 2.7], [e0 + 2.6, n0 + 2.7]]) {
    Object.assign(s, { x: X(e), y: y + 0.01, z: Z(n), vx: 0, vy: 0, vz: 0, onGround: true, hp: 100, inmovil: false }); cam.yaw = players[0].cam.yaw = 0;
    const M = [[pie + 0.5, n0 + 2.6], [pie + 0.6, n0 + 0.85], [e0 + 0.8, n0 + 0.85], [e0 + 0.8, n0 + 2.4], [pie + 0.6, n0 + 2.4]]; let i = 0;
    for (let f = 0; f < 1500 && i < M.length; f++) { const dx = X(M[i][0]) - s.x, dz = Z(M[i][1]) - s.z, d = Math.hypot(dx, dz); if (d < 0.25) { i++; continue; } const k = Math.min(0.6, d); physics(1 / 60, { ix: dx / d * k, iz: -dz / d * k }); }
    sale.push([i, +(s.y - y).toFixed(2)]);
  }
  return { libre: +libre.toFixed(2), sale, piso: +(CP_F[2] - y).toFixed(2) };
})()`);
const ok = r.libre > 0.9 && r.sale.every(([i, y]) => i === 5 && Math.abs(y - r.piso) < 0.3);
console.log((ok ? 'OK' : 'FALLA') + ' escala trancada de City Point', JSON.stringify(r)); process.exit(ok ? 0 : 1);
