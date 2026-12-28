// Prueba de que una falla no bota la partida: el servidor sigue con todas las salas, la pantalla sigue dibujando y queda anotado en el registro.
// Uso: node tests/fallas.js   (parte de npm run test:rapido)
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process'), WebSocket = require('ws');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('puertas');
const { crearRegistro } = require('../sim/registro'), { crearPartidas } = require('../sim/partidas');
const { HUELLA, cargarMundo } = require('../sim/cargar-mundo');
const { chromium } = require('playwright');
const wait = ms => new Promise(r => setTimeout(r, ms)), CARPETA = fs.mkdtempSync(path.join(os.tmpdir(), 'fallas-'));
const hasta = async (que, f, ms = 20000) => { const t = Date.now(); while (!await f()) { if (Date.now() - t > ms) throw new Error('no llegó: ' + que); await wait(20); } };
let fallas = 0; const prueba = (n, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} fallas.${n} ${JSON.stringify(det)}`); };
const nuevo = (n, mas = {}) => { const archivo = path.join(CARPETA, n + '.log'); return Object.assign(crearRegistro({ archivo, log: () => {}, estricto: false, ...mas }), { lee: () => fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8').trim().split('\n') : [] }); };

function registro() {
  const r = nuevo('solo'); for (let i = 0; i < 1000; i++) r.anota('a', 'se repite');
  r.deNavegador({ que: 'x\ny'.padEnd(5000, 'z'), donde: 7 }); r.deNavegador(null); r.deNavegador({ que: 3 });
  const L = r.lee(); prueba('sinLlenarElDisco', L.length === 5 && /1000 veces/.test(L[3]) && L[4].length < 700, L.map(l => l.length));
  for (let i = 0; i < 700; i++) r.deNavegador({ que: 'basura ' + i }); r.anota('servidor, x', 'la que importa'); prueba('loDeAfueraNoTapa', /la que importa/.test(r.lee().pop()) && r.lee().length < 80, r.lee().length);
  let salta = false; try { nuevo('estricto', { estricto: true }).cuida('x', () => { throw new Error('mal'); }); } catch (e) { salta = true; } prueba('enPruebasSalta', salta, {});
}
async function servidorSigue() {
  const [PORT] = await puertosLibres(1, 8), servidor = http.createServer(); await new Promise((r, x) => servidor.on('error', x).listen(PORT, r));
  const reg = nuevo('servidor'), R = crearPartidas({ servidor, puerto: PORT, log: () => {}, enemigos: false, registro: reg }), M = cargarMundo();
  const entra = async m => { const ws = new WebSocket(`ws://127.0.0.1:${PORT}/red`), c = { ws }; ws.on('message', d => { const m = JSON.parse(d); c[m.t] = m; }); await new Promise((r, x) => { ws.on('open', r); ws.on('error', x); }); ws.send(JSON.stringify({ v: M.evaluar('RED_VERSION'), vocacion: 'medica', huella: M.evaluar(HUELLA), ...m })); await hasta('entrar', () => c.dentro || c.error); return c; };
  try {
    const a = await entra({ t: 'crear' }), b = await entra({ t: 'crear' }), rota = R.salas.get(a.dentro.codigo);
    await hasta('los dos juegan', () => a.e && b.e);
    // la misión de una sala se rompe entera: las dos salas siguen recibiendo su mundo y se puede caminar
    Object.defineProperty(rota.mundo.mis, 'torre', { configurable: true, get() { throw new Error('misión rota'); } });
    await hasta('se anota', () => reg.lee().some(l => /misión rota/.test(l)));
    const x = [a.e.k, b.e.k], z = a.e.y.slice(); let n = 0; const anda = setInterval(() => a.ws.send(JSON.stringify({ t: 'c', c: [[++n, 0, 1, 0, 0, 0]] })), 16);
    await hasta('camina', () => a.e.k > x[0] + 60 && b.e.k > x[1] + 60 && a.e.a > 30); clearInterval(anda);
    prueba('laPartidaSigue', a.ws.readyState === 1 && b.ws.readyState === 1 && a.e.y.some((v, i) => Math.abs(v - z[i]) > 0.5) && reg.lee().length <= 12, { avisos: reg.lee().length, dice: reg.lee()[0].slice(25, 160) });
    // una que se cae al mandarle a uno: el otro sigue recibiendo y las muertes no se acumulan
    const c = await entra({ t: 'unirse', codigo: b.dentro.codigo }), sb = R.salas.get(b.dentro.codigo), jb = sb.jugadores[0]; await hasta('c juega', () => c.e); Object.defineProperty(jb, 'caidas', { get() { throw new Error('uno roto'); } }); sb.mundo.muertes.push([1, 1, {}]);
    await wait(100); const k = c.e.k; await hasta('c sigue', () => c.e.k > k + 30); prueba('unoNoCortaALosDemas', !sb.mundo.muertes.length, { de: k, a: c.e.k });
    a.ws.close(); b.ws.close(); c.ws.close();
  } finally { R.cerrar(); servidor.close(); }
}
async function pantallaSigue() {
  const [PORT] = await puertosLibres(1, 8), archivo = path.join(CARPETA, 'pagina.log'), lee = () => fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8') : '';
  const srv = spawn(process.execPath, ['server.js'], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: String(PORT), FALLAS_LOG: archivo } });
  await new Promise(r => srv.stdout.on('data', d => /listening/.test(d) && r()));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--mute-audio'] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } });
    await p.goto(`http://127.0.0.1:${PORT}/?prueba=puertas&solo`); await p.waitForFunction(() => window.__cv, null, { timeout: 45000 });
    // una misión que falla en cada cuadro: la cámara, el HUD y el dibujo de más abajo siguen corriendo
    const r = await p.evaluate(async () => {
      const espera = f => new Promise(r => { const t = performance.now(), i = setInterval(() => { if (f() || performance.now() - t > 30000) { clearInterval(i); r(); } }, 30); });
      started = true; paused = false; vistaPrevia.cubre = false; let vistas = 0, malas = 0; const H = hud; hud = dt => { vistas++; H(dt); }; updRescates = () => { malas++; throw new Error('escena rota'); };
      await espera(() => malas > 4); const de = vistas; await espera(() => vistas > de + 4); return { malas, vistas };
    });
    await hasta('llega al servidor', () => /updRescates: escena rota/.test(lee()));
    await p.evaluate(() => { console.error('THREE.WebGLProgram: Shader Error de prueba'); Promise.reject(new Error('promesa suelta')); setTimeout(() => { throw new Error('error suelto'); }, 0); });
    const malo = await fetch(`http://127.0.0.1:${PORT}/fallas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{mal' }), ajeno = await fetch(`http://127.0.0.1:${PORT}/fallas`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://otra.example' }, body: '{"que":"ajeno"}' });
    prueba('puertaCerrada', malo.status === 400 && !(await malo.text()) && ajeno.status === 403 && !lee().includes('ajeno'), [malo.status, ajeno.status]);
    await p.evaluate(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, NaN, 0, 0, 1, 0], 3)); const m = new THREE.Mesh(g); m.name = 'malaDePrueba'; scene.add(m); g.computeBoundingSphere(); scene.remove(m); });
    await hasta('la forma inválida dice cuál es', () => /malos 1 de 9 desde 4 .*malaDePrueba/.test(lee())); prueba('formaInvalidaConNombre', true, lee().split('\n').find(l => /malaDePrueba/.test(l)).slice(25, 420));
    await hasta('lo demás también', () => ['Shader Error de prueba', 'promesa suelta', 'error suelto'].every(t => lee().includes(t)));
    prueba('laPantallaSigue', r.vistas > 4 && lee().split('escena rota').length <= 3, { ...r, dice: lee().split('\n').find(l => /escena rota/.test(l)).slice(25, 260) });
  } finally { await b.close(); srv.kill(); }
}
(async () => {
  try { registro(); await servidorSigue(); await pantallaSigue(); } catch (e) { fallas++; console.log('✗ fallas ' + e.stack); }
  fs.rmSync(CARPETA, { recursive: true, force: true });
  console.log(fallas ? `${fallas} prueba(s) de fallas no pasaron` : 'fallas OK'); process.exit(fallas ? 1 : 0);
})();
