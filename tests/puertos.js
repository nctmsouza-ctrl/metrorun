// Puertos para las pruebas: libres y distintos en cada corrida, para que dos carpetas (worktrees) puedan probar a la vez.
// Con un puerto fijo, el segundo en llegar terminaba probando contra el servidor del otro. PUERTO_PRUEBAS=3900 los fija a mano.
const net = require('net');
async function puertosLibres(n, desde = 0) {
  const base = Number(process.env.PUERTO_PRUEBAS);
  if (base) return Array.from({ length: n }, (_, i) => base + desde + i);
  const s = await Promise.all(Array.from({ length: n }, () => new Promise((r, x) => { const t = net.createServer().on('error', x).listen(0, () => r(t)); })));
  const p = s.map(t => t.address().port);
  await Promise.all(s.map(t => new Promise(r => t.close(r))));
  return p;
}
// si el servidor propio se cierra antes de tiempo, la prueba debe decirlo en vez de seguir contra otro
function vigilar(srv, puerto) { srv.on('exit', c => { if (c) { console.log(`✗ el servidor de la prueba se cerró solo (código ${c}, puerto ${puerto}): ¿puerto ocupado?`); process.exit(1); } }); return srv; }
// llamar antes de require('../server') o cargarMundo: servidor y navegadores usan la escena chica más las zonas pedidas, p. ej. 'torre,plaza'
function escenaChica(zonas = '') { process.env.MAPA_PRUEBA = zonas; }
process.env.SIN_INTRO = '1'; // las partidas de prueba parten jugando; tests/red-intro.js la vuelve a poner
process.env.SIN_CALLE = '1'; // sin eventos al azar en la calle: tests/red-calle.js los prende
module.exports = { puertosLibres, vigilar, escenaChica };
