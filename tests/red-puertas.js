// Puertas en la partida en red, con dos navegadores de verdad: uno la abre con E, el otro la ve abrirse y puede cerrarla, y nadie atraviesa una cerrada.
// Uso: node tests/red-puertas.js   (parte de npm test). El servidor corre aquí mismo para poder dejar a los jugadores frente a una puerta.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('puertas');
const { crearPartidas } = require('../sim/partidas');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out', 'regresion'), wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
let fallas = 0; const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redPuertas.${n} ${JSON.stringify(d)}`); };
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
(async () => {
  const [PORT] = await puertosLibres(1, 12);
  const servidor = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
  await new Promise(r => servidor.listen(PORT, '127.0.0.1', r));
  const S = crearPartidas({ servidor, puerto: PORT, log: () => {}, enemigos: false });
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const abrir = async boton => {
    const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion&prueba=puertas`); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => setQuality('bajo'));
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`); await p.click('#elige .atleta'); await p.evaluate(() => document.getElementById('eligeEntrar').click());
    await p.waitForFunction(() => enRed, null, { timeout: 30000 }).catch(async e => { throw new Error('no entró: ' + await p.textContent('#redMsg') + ' ' + p.errs.join()); }); if (boton === '#redCrear') await p.click('#invitaCerrar'); return p;
  };
  try {
    const A = await abrir('#redCrear'), B = await abrir('#redUnirse'), sala = [...S.salas.values()][0], [ja, jb] = sala.jugadores;
    const id = await A.evaluate(() => { let best = null, bd = 1e9; puertasNumerar(); for (const u of DUS) for (const c of u.blds) for (const o of c.op) if (esPuerta(o) && o.l === 0 && o.s === 'f') { const id = c.pu0 + c.op.filter(esPuerta).indexOf(o), d = Math.hypot(c.cx + 190, c.cz); if (!PUE.traba[id] && !PUE.def[id] && d < bd) { bd = d; best = [id, c.cx, c.cz]; } } return best; });
    for (const j of [ja, jb]) Object.assign(j.st, { x: id[1], y: 14, z: id[2], vx: 0, vy: 0, vz: 0 });
    for (const p of [A, B]) await p.waitForFunction(i => PUE.act.has(i), id[0], { timeout: 30000 });
    const r = await A.evaluate(i => { const q = PUE.act.get(i); return { x: q.x, y: q.y, z: q.z, nx: q.nx, nz: q.nz }; }, id[0]);
    await wait(1500);
    const poner = async (j, p, d) => { Object.assign(j.st, { x: r.x - r.nx * d, y: r.y + 0.02, z: r.z - r.nz * d, vx: 0, vy: 0, vz: 0 }); await p.evaluate(q => { cam.yaw = Math.atan2(-q.nx, -q.nz); }, r); };
    const ver = p => p.evaluate(i => ({ abierta: puertaPasa(PUE.act.get(i)), k: PUE.act.get(i).k, aviso: hintEl.textContent, dentro: puertaAdentro(PUE.act.get(i), st) }), id[0]);
    await poner(ja, A, 1.3); await poner(jb, B, 3); await wait(700);
    await A.keyboard.down('KeyW'); await wait(900); await A.keyboard.up('KeyW'); const choca = await ver(A); // cerrada: ni en mi pantalla ni en el servidor
    await poner(ja, A, 1.3); await wait(500); await A.keyboard.press('KeyE'); for (const p of [A, B]) await p.waitForFunction(i => PUE.act.get(i).k > 0.97, id[0], { timeout: 20000 }).catch(() => {}); const a1 = await ver(A), b1 = await ver(B);
    prueba('abreParaLosDos', !choca.dentro && a1.abierta && b1.abierta && b1.k > 0.97, { chocaCerrada: !choca.dentro, A: a1, B: b1 });
    await B.screenshot({ path: path.join(OUT, 'red-puertas.png') });
    await A.evaluate(() => { red.med.maxima = red.med.correcciones = 0; }); await A.keyboard.down('KeyW'); await wait(900); await A.keyboard.up('KeyW'); await wait(400);
    const a2 = await ver(A), m = await A.evaluate(() => [red.med.correcciones, red.med.maxima]); prueba('cruzaSinTirones', a2.dentro && m[1] < 0.3, { dentro: a2.dentro, correcciones: m[0], mayor: +m[1].toFixed(3) });
    await poner(ja, A, -4); await poner(jb, B, 1.3); await wait(700); await B.keyboard.press('KeyE'); await wait(900); const a3 = await ver(A), b3 = await ver(B);
    prueba('elOtroLaCierra', !a3.abierta && !b3.abierta, { A: a3, B: b3 });
    // abrir y cerrar rápido: los dos y el servidor terminan igual
    for (let i = 0; i < 5; i++) { await B.keyboard.press('KeyE'); await wait(60); } await wait(700);
    const fin = [(await ver(A)).abierta, (await ver(B)).abierta, !!(sala.mundo.puertas.est.get(id[0])[0] & 1)]; prueba('rapidoQuedaIgual', new Set(fin).size === 1, fin);
    prueba('sinErrores', !A.errs.length && !B.errs.length, { A: A.errs.slice(0, 3), B: B.errs.slice(0, 3) });
  } catch (e) { prueba('termina', false, { error: e.message }); }
  await b.close(); console.log(fallas ? `${fallas} prueba(s) de puertas en red fallaron` : 'puertas en red OK'); process.exit(fallas ? 1 : 0);
})();
