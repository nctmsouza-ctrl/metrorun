// Tirones al jugar: la misma caminata por Pajaritos, ida y vuelta, y después entrar y salir del metro. Solo sirve en un PC con tarjeta; no juega, solo camina.
// Uso: node tests/caminata.js [--dir carpeta] [--modesto] [--chica] [--menu segundos] [--entrada] [--base]
//   Si la tarjeta corta el dibujo o la imagen sale lisa, la corrida no vale y lo dice: en blanco corre rapidísimo.
//   --perfil: además, qué funciones ocupan el procesador y qué había detrás de los cinco peores tirones, de ida y de vuelta · --menu: espera eso en el menú antes de entrar · --entrada: solo los primeros 45 segundos después de entrar, que es lo que tarda en prepararse la calle · --base: entra directo a PM-01, como al continuar una partida · --dir: otra copia del juego, para comparar antes y ahora · --modesto: procesador 2,5 veces más lento y 1920×1080 · --chica: 640×360, para revisar que la prueba corra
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
    if (va('modesto')) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 2.5 });
    const mide = async (nom, f, x) => {
      await p.evaluate(() => { const F = window.__F = []; let u = performance.now(), j = __js, vivo = true; window.__fin = () => { vivo = false; }; const g = () => { const a = performance.now(); F.push([a - u, __js - j]); u = a; j = __js; if (vivo) requestAnimationFrame(g); }; requestAnimationFrame(g); });
      await f(x); const F = await p.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => { __fin(); ok(__F.slice(2)); })))), D = F.map(q => q[0]).sort((m, n) => m - n), J = F.map(q => q[1]).sort((m, n) => m - n), v = (L, k) => L[Math.floor(L.length * k)].toFixed(1), n = t => D.filter(q => q > t).length, s = D.reduce((m, q) => m + q, 0) / 1e3;
      console.log(`${nom}: ${(D.length / s).toFixed(0)} fps · cuadro ${v(D, 0.5)} ms, p99 ${v(D, 0.99)}, peor ${D[D.length - 1].toFixed(0)} · más de 33 ms: ${n(33)}, de 50: ${n(50)}, de 100: ${n(100)} · detenido ${(D.reduce((m, q) => m + Math.max(0, q - 33), 0) / 1e3).toFixed(2)} s de ${s.toFixed(0)} · procesador ${v(J, 0.5)} ms · los peores: ${D.slice(-6).reverse().map(q => q.toFixed(0)).join(' ')}`);
    };
    // a 10,5 m por segundo y mirando adelante: el lugar depende del reloj, así cada corrida pasa por lo mismo
    const anda = R => p.evaluate(R => new Promise(fin => { const s = __cv.st, L = [0]; for (let i = 1; i < R.length; i++) L.push(L[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])); const t0 = performance.now(); let y = 3;
      const g = () => { const u = (performance.now() - t0) / 1e3 * 10.5; if (u >= L[L.length - 1]) return fin(); let i = 1; while (u > L[i]) i++; const k = (u - L[i - 1]) / (L[i] - L[i - 1]), a = R[i - 1], c = R[i]; s.x = a[0] + (c[0] - a[0]) * k; s.z = a[1] + (c[1] - a[1]) * k; y = groundYAt(s.x, s.z, y); s.y = y + 0.05; y += 1; s.hp = 1e6; s.vx = s.vy = s.vz = 0; __cv.cam.yaw = Math.atan2(a[0] - c[0], a[1] - c[1]); requestAnimationFrame(g); }; g(); }), R);
    // ¿se está dibujando de verdad? El contexto sigue vivo y la imagen tiene de todo, no un solo color
    const seVe = async k => { const q = await p.evaluate(() => new Promise(f => requestAnimationFrame(() => { const gl = renderer.getContext(), c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); renderPost(0); x.drawImage(renderer.domElement, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add((d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3)); f([gl.isContextLost(), s.size]); }))); if (q[0] || q[1] < 12) errs.push(`NO VALE (${k}): ${q[0] ? 'la tarjeta cortó el dibujo' : 'imagen lisa, ' + q[1] + ' colores'}`); };
    const perfil = async f => { const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 500 }); await c.send('Profiler.start'); await f(); const { profile: P } = await c.send('Profiler.stop');
      const N = new Map(P.nodes.map(n => [n.id, n])), pad = new Map(), so = {}, tot = {}; for (const n of P.nodes) for (const h of n.children || []) pad.set(h, n.id); let suma = 0; const nom = n => (n.callFrame.functionName || '·') + ':' + n.callFrame.url.split('/').pop().split('?')[0] + ':' + (n.callFrame.lineNumber + 1);
      P.samples.forEach((id, i) => { const d = P.timeDeltas[i] / 1e3; suma += d; const v = new Set(); so[nom(N.get(id))] = (so[nom(N.get(id))] || 0) + d; for (let n = id; n; n = pad.get(n)) { const k = nom(N.get(n)); if (!v.has(k)) { v.add(k); tot[k] = (tot[k] || 0) + d; } } });
      const top = (M, n) => Object.entries(M).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, d]) => k + ' ' + (d / suma * 100).toFixed(1)).join(' · '); const tir = []; let ac = 0, M = {}, en = false; const cuadro = id => { for (let n = id; n; n = pad.get(n)) if (nom(N.get(n)).startsWith('frame:bucle')) return true; return false; }; P.samples.forEach((id, i) => { const d = P.timeDeltas[i + 1] / 1e3 || 0, c = cuadro(id); if (c !== en) { if (ac > 100) tir.push([ac, M]); ac = 0; M = {}; en = c; } if (N.get(id).callFrame.functionName === '(idle)') { if (ac > 100) tir.push([ac, M]); ac = 0; M = {}; return; } ac += d; const v = new Set(); for (let n = id; n; n = pad.get(n)) { const k = nom(N.get(n)); if (!v.has(k)) { v.add(k); M[k] = (M[k] || 0) + d; } } }); tir.sort((a, b) => b[0] - a[0]);
      for (const [t, m] of tir.slice(0, 5)) console.log(`  tirón de ${t.toFixed(0)} ms: ` + Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, d]) => k + ' ' + d.toFixed(0)).join(' > ')); console.log('  % solas: ' + top(so, 35) + '\n  % con lo que llaman: ' + top(tot, 60)); };
    const con = f => va('perfil') ? perfil(f) : f();
    // sin --menu entra apenas abre: es lo que hace quien está apurado o tiene un PC lento
    if (va('menu')) await p.waitForTimeout(args[args.indexOf('--menu') + 1] * 1e3);
    const calle = () => p.evaluate(() => `${['sin empezar', 'a medio preparar', 'preparada'][PREP.mundo]}, ${renderer.info.programs.length} programas (${renderer.info.programs.filter(q => !q.visto).length} por armar), ${PREP.tx.length} imágenes en fila, ${(performance.now() / 1e3).toFixed(0)} s desde que abrió`);
    console.log('al entrar, la calle está ' + await calle());
    await con(() => mide('recién entrado', async () => { await p.evaluate(() => { setQuality('alto'); $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started, null, { timeout: PLAZO, polling: 250 }); if (va('base')) await p.evaluate(() => { escenas.go('metro-pm01', { zone: 'base', instant: true }); }); await p.waitForTimeout(va('entrada') ? 45000 : 12000); }));
    console.log('después, ' + await calle()); await seVe('al partir'); if (va('entrada')) throw 0; const ida = () => mide('primera vez por la calle', anda, IDA); await con(ida); await seVe('en la calle'); const vuelve = () => mide('de vuelta', anda, [...IDA].reverse()); await con(vuelve); await seVe('al volver');
    await mide('entrar al metro', async () => { await p.evaluate(() => { escenas.enterMetro('base', true); }); await p.waitForTimeout(15000); }); await seVe('en el metro');
    await mide('salir del metro', async () => { await p.evaluate(() => { escenas.exitMetro(true); }); await p.waitForTimeout(8000); });
  } catch (e) { if (e) errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'sin errores'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
