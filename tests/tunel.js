// Prueba de npm run tunel sin salir a internet: un cloudflared simulado (este mismo archivo) da un enlace y se revisa lo que hace el servidor.
// No prueba Cloudflare de verdad. Uso: node tests/tunel.js   (parte de npm test)
if (process.argv[2] === 'tunnel') { // papel de cloudflared
  if (process.env.CF_LLENO) { console.error('quick tunnel provisioning failed with status 429'); process.exit(1); }
  console.error('INF |  https://prueba-simulada.trycloudflare.com  |');
  setTimeout(() => console.error('INF Registered tunnel connection connIndex=0'), 1500); setInterval(() => {}, 1000); return;
}
const { spawn } = require('child_process'), path = require('path'), WebSocket = require('ws');
const { puertosLibres } = require('./puertos');
const VERSION = +/RED_VERSION=(\d+)/.exec(require('fs').readFileSync(path.join(__dirname, '../js/core/red-comun.js'), 'utf8'))[1];
let PORT, OTRO; const ROOT = path.resolve(__dirname, '..'), wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0; const prueba = (n, ok, det = {}) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} tunel.${n} ${JSON.stringify(det)}`); };
const CF = { Host: 'prueba-simulada.trycloudflare.com', Origin: 'https://prueba-simulada.trycloudflare.com', 'Cf-Connecting-Ip': '203.0.113.7' };
function cliente(headers = {}) {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/red`, { headers }), c = { ws, m: {} };
  ws.on('message', d => { const m = JSON.parse(d); c.m[m.t] = m; }); ws.on('error', e => { c.falla = e.message; });
  c.pide = async (m, tipos) => { for (let i = 0; i < 100 && ws.readyState === 0; i++) await wait(20); c.m = {}; ws.send(JSON.stringify(Object.assign({ v: VERSION, vocacion: 'atleta', huella: c.huella }, m)));
    for (let i = 0; i < 400; i++) { for (const t of tipos) if (c.m[t]) return c.m[t]; await wait(25); } return {}; };
  return c;
}
(async () => {
  [PORT, OTRO] = await puertosLibres(2, 12);
  const srv = spawn(process.execPath, ['server.js', '--tunel'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), CLOUDFLARED: __filename } });
  let sale = ''; srv.stdout.on('data', d => { sale += d; }); srv.stderr.on('data', d => { sale += d; });
  const hasta = async re => { for (let i = 0; i < 200 && !re.test(sale); i++) await wait(50); return re.test(sale); };
  try {
    await hasta(/listening/);
    const huella = require('../sim/cargar-mundo').cargarMundo().evaluar('redHuella()');
    const a = cliente(); a.huella = huella;
    const da = await a.pide({ t: 'crear' }, ['dentro', 'error']);
    prueba('enlace', await hasta(/Túnel listo: https:\/\/prueba-simulada/)); await wait(200);
    const ips = (a.m.ips || da).ips || [];
    prueba('anfitrionVeEnlace', ips[0] && ips[0].url === 'https://prueba-simulada.trycloudflare.com', ips[0]);
    const pagina = r => fetch(`http://127.0.0.1:${PORT}/${r}`).then(x => x.status);
    const abiertas = await Promise.all(['', 'js/parte-0.js', 'css/game.css', 'vendor/three.min.js', 'modelos/modelos.js', 'img/retratos/athlete.jpg'].map(pagina));
    const cerradas = await Promise.all(['ROADMAP.md', 'package.json', 'server.js', 'sim/partidas.js', '.git/config', '.claude/settings.json', 'node_modules/ws/package.json', 'js/..%2fserver.js', 'js/%2e%2e/server.js'].map(pagina));
    prueba('soloElJuego', abiertas.every(s => s === 200) && cerradas.every(s => s >= 400), { abiertas, cerradas });
    const b = cliente(CF); b.huella = huella;
    const r = []; for (const m of [{ t: 'crear' }, { t: 'unirse' }, { t: 'unirse', codigo: 'ZZZZ' }]) r.push((await b.pide(m, ['dentro', 'error'])).texto);
    prueba('pideCodigo', r.every(Boolean), r);
    const db = await b.pide({ t: 'unirse', codigo: da.codigo }, ['dentro', 'error']);
    prueba('entraConCodigo', db.codigo === da.codigo && db.ips.length === 1 && !!db.ips[0].url, { ips: db.ips });
    const c = cliente({ ...CF, Origin: 'https://otro-sitio.example' }); await wait(500);
    prueba('otroSitioNo', !!c.falla, { falla: c.falla });
    a.ws.close(); b.ws.close();
    // Cloudflare saturado: se explica qué hacer y el juego sigue abierto para las otras redes
    const s2 = spawn(process.execPath, ['server.js', '--tunel'], { cwd: ROOT, env: { ...process.env, PORT: String(OTRO), CLOUDFLARED: __filename, CF_LLENO: '1' } });
    let t2 = ''; s2.stdout.on('data', d => { t2 += d; }); for (let i = 0; i < 100 && !/demasiados pedidos/.test(t2); i++) await wait(50);
    const sigue = await fetch(`http://127.0.0.1:${OTRO}/`).then(x => x.ok, () => false); s2.kill();
    prueba('saturado', /demasiados pedidos/.test(t2) && sigue, { sigue });
  } catch (e) { fallas++; console.log('✗ tunel: ' + e.stack + '\n' + sale); }
  srv.kill();
  console.log(fallas ? `${fallas} prueba(s) del túnel fallaron` : 'túnel (simulado) OK');
  process.exit(fallas ? 1 : 0);
})();
