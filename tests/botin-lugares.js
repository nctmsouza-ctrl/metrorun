// Los armarios de armas y las cajas fijas de CONFIG en el mapa real, en Node: que se llegue caminando y que nada los atraviese ni los tape.
// Nació porque el armario de deportes quedó encerrado y nadie podía sacar el arco ni la marcadora.
// Las del Templo (tv-) se suben por andamios y escalas de caracol: las revisa tools/templo-chequeo.js.
// Uso: node tests/botin-lugares.js   (parte de npm run test:rapido)
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
const r = evaluar(`(() => {
  const mal = [], P = 0.2, R = 35;
  const alto = (x0, x1, z0, z1, a, b) => qBoxes(x0, x1, z0, z1).filter(q => q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1 && q.y1 > a && q.y0 < b);
  // caminando desde el frente del mueble hay que poder alejarse R metros
  const sale = (x, y, z) => {
    const k = (a, b) => Math.round(a / P) + ',' + Math.round(b / P), v = new Set([k(x, z)]), C = [[x, y, z]];
    for (let i = 0; i < C.length; i++) { const [a, b, c] = C[i];
      for (const [p, q] of [[P, 0], [-P, 0], [0, P], [0, -P]]) { const X = a + p, Z = c + q; if (v.has(k(X, Z))) continue; v.add(k(X, Z));
        const Y = groundYAt(X, Z, b + 0.6); if (Y > b + 0.7 || Y < b - 1.5 || alto(X - 0.3, X + 0.3, Z - 0.3, Z + 0.3, Y + 0.6, Y + 1.7).length) continue;
        if (Math.hypot(X - x, Z - z) > R) return true; C.push([X, Y, Z]); } }
    return false; };
  const lista = [...ARMARIOS.map(c => ({ c, arm: true })), ...CAJAS.filter(c => !c.id.startsWith('tv-') && Object.keys(c.da || {}).length).map(c => ({ c }))];
  for (const { c, arm } of lista) {
    for (const u of DUS) if (u.st !== 2 && duDist(u, c.x, c.z) < 20) { u.st = 1; while (!stepDU(u, performance.now(), 1e9)); }
    const y = c.y || 0, p = arm ? c : lugarContraMuro(c.x, y, c.z, BOT.lugares[c.lugar].mide), s = Math.sin(p.giro), k = Math.cos(p.giro), n = (arm ? 'armario ' : 'caja ') + c.id;
    if (arm) { const gira = Math.abs(s) > 0.7, a = gira ? 0.24 : 0.52, b = gira ? 0.52 : 0.24;
      // su propio choque es una caja más: con cualquier otra, algo lo atraviesa
      const x = alto(c.x - a, c.x + a, c.z - b, c.z + b, y + 0.15, y + 1.9).length; if (x !== 1) mal.push(n + ': lo atraviesan ' + (x - 1)); }
    const X = c.x + s, Z = c.z + k, F = arm ? [X, Z] : [p.x + s * 0.8, p.z + k * 0.8], Y = groundYAt(F[0], F[1], y + 0.6);
    if (Math.abs(Y - y) > 0.3) mal.push(n + ': su piso está a ' + (Y - y).toFixed(2));
    else if (!sale(F[0], Y, F[1])) mal.push(n + ': no se llega caminando');
  }
  return { n: lista.length, mal };
})()`);
console.log(r.mal.length ? 'FALLA' : 'OK', r.n + ' lugares', r.mal.join(' | '));
process.exit(r.mal.length || r.n < 18 ? 1 : 0);
