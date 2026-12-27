// Tirones al jugar: la misma caminata por Pajaritos, ida y vuelta, y después entrar y salir del metro. Solo sirve en un PC con tarjeta; no juega, solo camina.
// Uso: node tests/caminata.js [--dir carpeta] [--modesto] [--chica]
//   --dir: otra copia del juego, para comparar antes y ahora · --modesto: procesador 2,5 veces más lento y 1920×1080 · --chica: 640×360, para revisar que la prueba corra
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const args = process.argv.slice(2), va = k => args.includes('--' + k), dir = va('dir') ? path.resolve(args[args.indexOf('--dir') + 1]) : path.resolve(__dirname, '..'), PLAZO = +process.env.PLAZO || 90000;
const IDA = [[92, -20], [20, 8], [-80, 8], [-232, 7], [-312, 7], [-391, 9]];
(async () => {
  const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const [w, h] = va('chica') ? [640, 360] : va('modesto') ? [1920, 1080] : [2560, 1440], p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
  await new Promise(r => s.once('listening', r));
  await p.addInitScript(() => { const o = window.requestAnimationFrame; window.requestAnimationFrame = f => o.call(window, t => { const a = performance.now(); f(t); window.__js = (window.__js || 0) + performance.now() - a; }); });
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=real&intro=no`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: PLAZO, polling: 250 });
    await p.evaluate(() => { setQuality('alto'); $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started, null, { timeout: PLAZO, polling: 250 });
    await p.waitForTimeout(12000);
    if (va('modesto')) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 2.5 });
    const mide = async (nom, f, x) => {
      await p.evaluate(() => { const F = window.__F = []; let u = performance.now(), j = __js, vivo = true; window.__fin = () => { vivo = false; }; const g = () => { const a = performance.now(); F.push([a - u, __js - j]); u = a; j = __js; if (vivo) requestAnimationFrame(g); }; requestAnimationFrame(g); });
      await f(x); const F = await p.evaluate(() => { __fin(); return __F.slice(2); }), D = F.map(q => q[0]).sort((m, n) => m - n), J = F.map(q => q[1]).sort((m, n) => m - n), v = (L, k) => L[Math.floor(L.length * k)].toFixed(1), n = t => D.filter(q => q > t).length, s = D.reduce((m, q) => m + q, 0) / 1e3;
      console.log(`${nom}: ${(D.length / s).toFixed(0)} fps · cuadro ${v(D, 0.5)} ms, p99 ${v(D, 0.99)}, peor ${D[D.length - 1].toFixed(0)} · más de 33 ms: ${n(33)}, de 50: ${n(50)}, de 100: ${n(100)} · detenido ${(D.reduce((m, q) => m + Math.max(0, q - 33), 0) / 1e3).toFixed(2)} s de ${s.toFixed(0)} · procesador ${v(J, 0.5)} ms`);
    };
    // a 10,5 m por segundo y mirando adelante: el lugar depende del reloj, así cada corrida pasa por lo mismo
    const anda = R => p.evaluate(R => new Promise(fin => { const s = __cv.st, L = [0]; for (let i = 1; i < R.length; i++) L.push(L[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])); const t0 = performance.now(); let y = 3;
      const g = () => { const u = (performance.now() - t0) / 1e3 * 10.5; if (u >= L[L.length - 1]) return fin(); let i = 1; while (u > L[i]) i++; const k = (u - L[i - 1]) / (L[i] - L[i - 1]), a = R[i - 1], c = R[i]; s.x = a[0] + (c[0] - a[0]) * k; s.z = a[1] + (c[1] - a[1]) * k; y = groundYAt(s.x, s.z, y); s.y = y + 0.05; y += 1; s.hp = 1e6; s.vx = s.vy = s.vz = 0; __cv.cam.yaw = Math.atan2(a[0] - c[0], a[1] - c[1]); requestAnimationFrame(g); }; g(); }), R);
    await mide('primera vez por la calle', anda, IDA); await mide('de vuelta', anda, [...IDA].reverse());
    await mide('entrar al metro', async () => { await p.evaluate(() => { escenas.enterMetro('base', true); }); await p.waitForTimeout(15000); });
    await mide('salir del metro', async () => { await p.evaluate(() => { escenas.exitMetro(true); }); await p.waitForTimeout(8000); });
  } catch (e) { errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'sin errores'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
