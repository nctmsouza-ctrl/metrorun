// Prueba del servidor de internet (ENLACE y CLAVE en server.js, tools/servidor/): crea solo quien tiene la clave, un amigo entra con el enlace de siempre y nadie saca un código probando.
// No prueba Caddy ni el servidor de verdad. Uso: node tests/servidor-fijo.js   (parte de npm test)
const { spawn, spawnSync } = require('child_process'), path = require('path'), WebSocket = require('ws');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica();
const { cargarMundo, HUELLA } = require('../sim/cargar-mundo');
const ROOT = path.resolve(__dirname, '..'), wait = ms => new Promise(r => setTimeout(r, ms)), URL_ = 'https://203.0.113.9', CLAVE = 'clave-de-prueba';
let fallas = 0; const prueba = (n, ok, det = {}) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} servidorFijo.${n} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 30), M = cargarMundo(), base = { v: M.evaluar('RED_VERSION'), huella: M.evaluar(HUELLA), vocacion: 'medica' };
  const env = { ...process.env, PORT: String(PORT), ENLACE: URL_, CLAVE, CODIGO: 'MAPU' };
  const cliente = (ip, inventa = '') => { // como llega por Caddy: el Host del enlace y la dirección al final de X-Forwarded-For
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/red`, { headers: { Host: '203.0.113.9', Origin: URL_, 'X-Forwarded-For': inventa + ip } }), c = { ws, m: [] };
    ws.on('message', d => c.m.push(JSON.parse(d))); ws.on('error', e => { c.falla = e.message; });
    c.pide = async m => { for (let i = 0; i < 100 && ws.readyState === 0; i++) await wait(20); c.m.length = 0; if (c.falla) return { falla: c.falla }; ws.send(JSON.stringify({ ...base, ...m })); for (let i = 0; i < 600; i++) { const r = c.m.find(q => q.t === 'dentro' || q.t === 'error'); if (r) return r; await wait(20); } return {}; };
    return c;
  };
  const sinClave = spawnSync(process.execPath, ['server.js'], { cwd: ROOT, env: { ...env, CLAVE: 'corta' }, timeout: 20000 });
  prueba('sinClaveNoParte', sinClave.status === 1, { status: sinClave.status });
  const srv = spawn(process.execPath, ['server.js'], { cwd: ROOT, env, stdio: 'ignore' });
  try {
    for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}/estado`)).ok) break; } catch (e) {} await wait(100); }
    const amigo = cliente('198.51.100.2'), jefe = cliente('198.51.100.1');
    const cerrada = await amigo.pide({ t: 'unirse', codigo: 'MAPU' }), roba = [await amigo.pide({ t: 'crear' }), await amigo.pide({ t: 'crear', clave: 'otra-clave' }), await amigo.pide({ t: 'crear', clave: { length: 15 } })];
    prueba('soloConClave', roba.every(r => /solo crea partidas/.test(r.texto)) && /todavía no entra/.test(cerrada.texto), { cerrada: cerrada.texto, roba: roba.map(r => r.texto) });
    const d = await jefe.pide({ t: 'crear', clave: CLAVE }), e = await amigo.pide({ t: 'unirse', codigo: 'MAPU' });
    prueba('mismoEnlace', d.codigo === 'MAPU' && e.t === 'dentro' && e.codigo === 'MAPU' && [d, e].every(q => q.ips.length === 1 && q.ips[0].url === URL_), { crea: d.codigo || d.texto, entra: e.t, ips: e.ips });
    const est = r => fetch(`http://127.0.0.1:${PORT}/estado`, r).then(async x => x.ok ? (await x.json()).conectados : x.status);
    prueba('estadoSoloLocal', await est() === 2 && await est({ headers: { 'X-Forwarded-For': '198.51.100.7' } }) === 404, {});
    // probar códigos: se corta aunque cambie de conexión o invente direcciones; el amigo sigue jugando
    let r; for (let i = 0; i < 21; i++) { const c = cliente('198.51.100.9', `10.0.0.${i}, `); r = await c.pide({ t: 'unirse', codigo: 'ZZZ' + 'ABCDEFGHJKMNPQRSTUVWX'[i] }); c.ws.close(); }
    const tarde = await cliente('198.51.100.9').pide({ t: 'crear', clave: CLAVE }), otro = await cliente('198.51.100.10').pide({ t: 'unirse', codigo: 'MAPU' });
    prueba('noSePruebaCodigos', /Demasiados/.test(r.texto) && /Demasiados/.test(tarde.texto) && otro.t === 'dentro' && amigo.ws.readyState === 1, { r: r.texto, otro: otro.t });
    const L = Array.from({ length: 14 }, () => cliente('198.51.100.20')); await wait(600);
    prueba('pocasPorDireccion', L.filter(c => c.falla).length === 2, { rechazadas: L.filter(c => c.falla).length });
  } catch (e) { fallas++; console.log('✗ servidorFijo: ' + e.stack); }
  srv.kill();
  console.log(fallas ? `${fallas} prueba(s) del servidor de internet fallaron` : 'servidor de internet OK');
  process.exit(fallas ? 1 : 0);
})();
