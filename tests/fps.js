// FPS sin límite de vsync en puntos fijos. Uso: node tests/fps.js [url=http://localhost:3000/] [etiqueta]
// Mide ms por cuadro (media y p95) y draw calls del render principal y del reflejo.
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://localhost:3000/', tag = process.argv[3] || '';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  await p.waitForTimeout(2000); await p.click('#irSolo'); await p.click('#eligeEntrar');
  // contar draw calls por pasada: la escena principal y cualquier otra cámara sobre la misma escena (reflejo)
  await p.evaluate(() => { const r = __cv.renderer, o = r.render.bind(r); window.__dc = { main: 0, otra: 0 };
    r.render = (s, c) => { o(s, c); if (s === __cv.scene) { if (c === __cv.camera) __dc.main = r.info.render.calls; else __dc.otra = r.info.render.calls; } }; });
  const puntos = { inicio: [24, 12, -0.55], avenida: [-81, 40, 0.8], barrio: [94, -248, 2.2], campamento: null };
  const res = {};
  for (const [k, v] of Object.entries(puntos)) {
    const pos = v || await p.evaluate(() => { const c = __cv.CAMPS[0]; return [c.x + 9, c.z + 9, 0.785]; });
    await p.evaluate(([x, z, yaw]) => { const s = __cv.st; s.x = x; s.z = z; s.y = 0.2; s.vx = s.vz = s.vy = 0; __cv.cam.fx = x; __cv.cam.fz = z; __cv.cam.yaw = yaw; __cv.cam.pitch = 0.25; }, pos);
    await p.waitForTimeout(4000);
    res[k] = await p.evaluate(() => new Promise(r => { const d = []; let last = performance.now(); const t0 = last;
      const f = () => { const t = performance.now(); d.push(t - last); last = t; if (t - t0 < 3000) requestAnimationFrame(f); else { d.sort((a, b) => a - b); const m = d.reduce((a, b) => a + b, 0) / d.length;
        r({ fps: Math.round(1000 / m), ms: +m.toFixed(2), p95: +d[Math.floor(d.length * .95)].toFixed(1), dcPrincipal: __dc.main, dcReflejo: __dc.otra }); } };
      requestAnimationFrame(f); }));
  }
  console.log(JSON.stringify({ tag, ...res, errores: errs }));
  await b.close();
})();
