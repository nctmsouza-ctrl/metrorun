// Benchmark de arranque y rendimiento. Uso: node tests/arranque.js [url=http://localhost:3000/] [etiqueta]
// Mide: tiempo hasta window.__cv, perfil de CPU por función durante la carga, tirones de los primeros 5 s,
// materiales/texturas/programas y si los materiales crecen al entrar y salir de campamentos.
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://localhost:3000/', tag = process.argv[3] || '';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  await p.goto(url); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  const listo = await p.evaluate(() => Math.round(performance.now()));
  const { profile } = await cdp.send('Profiler.stop');
  // tiempo propio por función (agrupado por nombre)
  const self = {}, byId = new Map(profile.nodes.map(n => [n.id, n]));
  const dts = profile.timeDeltas; for (let i = 0; i < profile.samples.length; i++) { const n = byId.get(profile.samples[i]); const cf = n.callFrame; const k = (cf.functionName || "(anónima)") + (true ? "@" + cf.url.split("/").pop() + ":" + cf.lineNumber + ":" + cf.columnNumber : ""); self[k] = (self[k] || 0) + (dts[i] || 0) / 1000; }
  const top = Object.entries(self).filter(([k]) => !/^\((idle|program|garbage collector)\)$/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + Math.round(v));
  const gc = Math.round(self['(garbage collector)'] || 0);
  // primeros 60 cuadros con el menú abierto (aquí caía el bloqueo de 400 ms de updArq)
  const menu = await p.evaluate(() => new Promise(res => { const d = []; let last = performance.now(); const f = () => { const t = performance.now(); d.push(t - last); last = t; if (d.length < 60) requestAnimationFrame(f); else res(d); }; requestAnimationFrame(f); }));
  const menuTot = Math.round(menu.reduce((a, b) => a + b, 0)), menuMax = Math.round(Math.max(...menu));
  await p.click('#irSolo'); await p.click('#eligeEntrar');
  const frames = await p.evaluate(() => new Promise(res => { const d = []; let last = performance.now(); const t0 = last; const f = () => { const t = performance.now(); d.push(t - last); last = t; if (t - t0 < 5000) requestAnimationFrame(f); else res(d); }; requestAnimationFrame(f); }));
  frames.sort((a, b) => a - b);
  const mats = () => p.evaluate(() => { const s = new Set(); __cv.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => s.add(m)); }); const i = __cv.renderer.info; return { mat: s.size, tex: i.memory.textures, geo: i.memory.geometries, prog: i.programs.length, calls: i.render.calls }; });
  const m0 = await mats();
  // ciclo de campamento: acercarse y alejarse 3 veces del primero, para ver si se acumulan materiales
  const camp = await p.evaluate(() => { const k = __cv.CAMPS[0]; return [k.x, k.z]; });
  for (let r = 0; r < 3; r++) for (const off of [0, 300]) {
    await p.evaluate(([x, z]) => { const s = __cv.st; s.x = x; s.z = z; s.y = 0.2; __cv.cam.fx = x; __cv.cam.fz = z; }, [camp[0] + 8 + off, camp[1] + 8]);
    await p.waitForTimeout(1500);
  }
  const m1 = await mats();
  const heap = await p.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0);
  console.log(JSON.stringify({ tag, listoMs: listo, menu60: { totalMs: menuTot, maxMs: menuMax, listoMasMenu: listo + menuTot }, gcMs: gc, topMs: top,
    cuadros: { n: frames.length, p50: +frames[frames.length >> 1].toFixed(1), p95: +frames[Math.floor(frames.length * .95)].toFixed(1), max: Math.round(frames[frames.length - 1]), sobre50: frames.filter(x => x > 50).length },
    antes: m0, trasCampamentos: m1, heapMB: heap, errores: errs }, null, 1));
  await b.close();
})();
