// El edificio de los vecinos: se sube por la escalera, se entra a los recintos con uso y se llega a las dos cajas. Corre en Node, sin pantalla.
// Uso: node tests/vecinos.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
const r = JSON.parse(evaluar(`(() => {
  const b = VEC.b, mal = [], out = {}; if (!b) return JSON.stringify({ mal: ['no está el edificio'] });
  const u = DUS.find(u => u.blds.includes(b)); if (u.st !== 2) { let n = 0; while (!stepDU(u, performance.now(), 50) && ++n < 4000); }
  const PA = 0.15, RA = 0.3, W = Math.ceil(30 / PA), H = Math.ceil(19 / PA), ox = b.cx - 15, oz = b.cz - 9.5, qs = [...qBoxes(ox, ox + 30, oz, oz + 19)].filter(q => !q.pu);
  const id = (x, z) => Math.round((z - oz) / PA) * W + Math.round((x - ox) / PA), mundo = (a, c) => [b.cx + b.W / 2 - a, b.cz + b.D / 2 - c];
  for (let li = 0; li < 3; li++) {
    const y = b.lv[li].y + 0.15, t = new Uint8Array(W * H);
    for (const q of qs) if (q.y1 > y + 0.45 && q.y0 < y + 1.7) for (let i = Math.max(0, Math.ceil((q.x0 - RA - ox) / PA)); i <= Math.min(W - 1, (q.x1 + RA - ox) / PA); i++) for (let j = Math.max(0, Math.ceil((q.z0 - RA - oz) / PA)); j <= Math.min(H - 1, (q.z1 + RA - oz) / PA); j++) t[j * W + i] = 1;
    const cola = [id(...mundo(5, 7.5))]; while (cola.length) { const c = cola.pop(); if (c < 0 || c >= W * H || t[c]) continue; t[c] = 2; cola.push(c - 1, c + 1, c - W, c + W); }
    const llega = (x, z, r) => { for (let a = -r; a <= r; a += PA) for (let c = -r; c <= r; c += PA) if (t[id(x + a, z + c)] === 2) return true; return false; };
    const esc = mundo(1, 8); if (!llega(...esc, 0.6)) mal.push('escalera ' + li);
    b.lv[li].rooms.slice(3).forEach(r => {
      const a = mundo(r.u1, r.v1), c = mundo(r.u0, r.v0), n = qs.filter(q => q.y0 < y + 0.4 && q.y1 > y + 0.3 && q.y1 < y + 2.3 && q.x0 > a[0] && q.x1 < c[0] && q.z0 > a[1] && q.z1 < c[1]).length;
      (out[r.uso] || (out[r.uso] = [])).push(n); if (n < 2 && r.uso !== 'llegada' && r.uso !== 'enfermos') mal.push('vacío ' + li + ' ' + r.uso);
      if (!llega((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 1.2)) mal.push('cerrado ' + li + ' ' + r.uso);
    });
    for (const q of CONFIG.botin.cajas) if (q.vecinos === li) { if (Math.abs(q.y - y) > 0.02) mal.push('alto ' + q.id + ' ' + y); if (!llega(q.x, q.z, 0.5)) mal.push('caja ' + q.id); }
  }
  return JSON.stringify({ mal, out });
})()`));
console.log((r.mal.length ? '✗' : '✔') + ' vecinos ' + JSON.stringify(r));
process.exit(r.mal.length ? 1 : 0);
