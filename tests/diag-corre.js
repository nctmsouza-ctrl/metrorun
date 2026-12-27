// Pasajero (no va a main): recorre la cinemática entera y el comienzo de la huida, y dice si la tarjeta aguanta. Uso: node tests/diag-corre.js http://localhost:3055
const { chromium } = require('playwright'), os = require('os'), path = require('path'), fs = require('fs');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'metro-corre-')), b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), errs = [], r = { fotos: [] };
  try {
    const p = await b.newPage({ viewport: { width: +(process.argv.filter(x => /^\d+$/.test(x))[0] || 1280), height: +(process.argv.filter(x => /^\d+$/.test(x))[1] || 720) } }); p.setDefaultTimeout(90000); p.on('pageerror', e => errs.push(e.message.slice(0, 200))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
    await p.goto(process.argv[2] + '/?solo&hora=12' + (process.argv.includes('--cabezas') ? '&cabezas' : ''), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'));
    await p.evaluate(() => { window.__p = []; canvas.addEventListener('webglcontextlost', () => __p.push('PERDIDO fase ' + INT.p.fase + ' t ' + INT.t.toFixed(1))); document.getElementById('irSolo').click(); document.getElementById('eligeEntrar').click(); });
    const t0 = Date.now(); let n = 0;
    for (const [f, t] of [[2, -9], [2, -3], [2, 5], [2, 20], [2, 35], [2, 50], [3, 0]]) {
      await p.waitForFunction(([f, t]) => __p.length || INT.p.fase > f || INT.p.fase === f && INT.t >= t, [f, t], { timeout: 60000 }); const foto = path.join(dir, `${++n}.png`); await p.screenshot({ path: foto }); r.fotos.push(foto); if (await p.evaluate(() => __p.length)) break; }
    await p.waitForTimeout(15000); const foto = path.join(dir, 'huida.png'); await p.screenshot({ path: foto }); r.fotos.push(foto);
    Object.assign(r, await p.evaluate(() => ({ perdido: __p, sinTarjeta: renderer.getContext().isContextLost(), fase: INT.p.fase, version: RED_VERSION, cabezas: Object.values(TRAJE.geo).filter(g => g.userData?.cabeza).length })), { seg: (Date.now() - t0) / 1000 });
  } catch (e) { r.error = e.message.slice(0, 300); }
  r.errores = [...new Set(errs)].slice(0, 8); console.log(JSON.stringify(r, null, 1)); await b.close(); process.exit(0);
})();
