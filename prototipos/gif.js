// Captura la toma animada (?estilo=juego) cuadro a cuadro y arma un GIF.
// Uso: node prototipos/gif.js [fps=12] [segundos=6]   → prototipos/fotos/cuatro-vocaciones.gif
// Prueba rápida de cuadros sueltos: node prototipos/gif.js probar 1.7 3.0
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => {
  const out = path.join(__dirname, 'fotos'), dir = path.join(out, 'cuadros'); fs.mkdirSync(dir, { recursive: true });
  const probar = process.argv[2] === 'probar';
  const fps = probar ? 0 : +(process.argv[2] || 12), dur = +(process.argv[3] || 6);
  const times = probar ? process.argv.slice(3).map(Number) : Array.from({ length: Math.round(fps * dur) }, (_, i) => i / fps);
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const logs = []; p.on('pageerror', e => logs.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'metro-vision.html') + '?estilo=juego&pr=1.25');
  await p.waitForFunction(() => window.__frames > 12 && window.__tick, null, { timeout: 240000 });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
  let i = 0;
  for (const t of times) {
    await p.evaluate(t => new Promise(r => { window.__T = t; requestAnimationFrame(() => requestAnimationFrame(r)); }), t);
    await p.screenshot({ path: path.join(dir, (probar ? 'probar-' + t : String(i).padStart(3, '0')) + '.png') }); i++;
  }
  await b.close();
  console.log(i + ' cuadros', logs.slice(0, 5).join(' | ') || 'sin errores');
  if (!probar) {
    execFileSync('python', [path.join(__dirname, 'gif.py'), dir, path.join(out, 'cuatro-vocaciones.gif'), String(fps)], { stdio: 'inherit' });
  }
})();
