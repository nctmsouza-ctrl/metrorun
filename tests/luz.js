// Mide con números la luz del Maipú real (sin sacar fotos): en cada lugar y hora lee la imagen final y resume claros, oscuros y contraste entre sol y sombra.
// Uso: node tests/luz.js [carpeta del juego] [lugar,lugar] [hora,hora]   Falla si algo sale negro, quemado o con sombreados que no compilan.
"use strict";
const { chromium } = require('playwright'), path = require('path');
const LUGARES = { plaza: [92, -20, 0], calle: [-81, 40, 0.8], templo: [-560, 20, Math.PI / 2], pm01: null };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')), lug = (process.argv[3] || Object.keys(LUGARES).join()).split(','), horas = (process.argv[4] || '12,19.4,23.5').split(',').map(Number);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load')) errs.push(m.text().slice(0, 600)); });
  // las fotos se piden por http: el lector de archivos del navegador no deja subirlas a la tarjeta
  const http = require('http'), fs = require('fs'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r));
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=real&intro=no`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 240000, polling: 250 });
    await p.evaluate(() => { $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started, null, { timeout: 60000, polling: 250 });
    await p.evaluate(() => { POSTFX.grano = 0; });
    const R = {};
    for (const k of lug) for (const h of k === 'pm01' ? [12] : horas) {
      await p.evaluate(([k, l, h]) => { CICLO.ponerHora(h); if (k === 'pm01') { if (!escenas.active || !escenas.active.indoor) escenas.enterMetro('base', true); return; }
        const s = __cv.st; s.x = l[0]; s.z = l[1]; s.y = groundYAt(l[0], l[1], 3) + 0.2; s.vx = s.vy = s.vz = 0; s.hp = 999; __cv.cam.fx = l[0]; __cv.cam.fz = l[1]; __cv.cam.yaw = l[2]; __cv.cam.pitch = 0.15; }, [k, LUGARES[k], h]);
      await p.waitForFunction(() => !AQQ.length && !AQCUR, null, { timeout: 240000 });
      R[k + ' ' + h] = await p.evaluate(() => new Promise(fin => { let i = 0; const f = () => { if (++i < 14) return requestAnimationFrame(f);
        renderPost(0); const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, d = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, d);
        const L = [], c = [0, 0, 0], z = [0, 0, 0]; let sat = 0; for (let j = 0; j < d.length; j += 4) { const l = d[j] * .299 + d[j + 1] * .587 + d[j + 2] * .114; L.push(l); c[0] += d[j]; c[1] += d[j + 1]; c[2] += d[j + 2]; sat += Math.max(d[j], d[j + 1], d[j + 2]) - Math.min(d[j], d[j + 1], d[j + 2]); z[(j / 4 / W / H * 3) | 0] += l; }
        const n = L.length, m = L.reduce((a, b) => a + b) / n, q = L.sort((a, b) => a - b); fin({ media: +m.toFixed(1), desv: +Math.sqrt(q.reduce((a, b) => a + (b - m) ** 2, 0) / n).toFixed(1), p5: q[n * .05 | 0] | 0, p25: q[n * .25 | 0] | 0, p50: q[n * .5 | 0] | 0, p75: q[n * .75 | 0] | 0, p95: q[n * .95 | 0] | 0, p99: q[n * .99 | 0] | 0, rgb: c.map(v => Math.round(v / n)).join(), color: +(sat / n).toFixed(1), 'suelo/medio/cielo': z.map(v => Math.round(v / n * 3)).join() }); }; requestAnimationFrame(f); }));
      const r = R[k + ' ' + h]; console.log((k + ' ' + h).padEnd(12), JSON.stringify(r)); if (r.p99 < 12) errs.push(`${k} ${h}: imagen negra`); if (r.p50 > 235) errs.push(`${k} ${h}: imagen quemada`);
    }
  } catch (e) { errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'sin errores'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
