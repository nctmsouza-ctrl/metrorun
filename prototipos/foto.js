// Fotos del prototipo visual. Uso: node prototipos/foto.js [cam,hud;cam,hud...]   → prototipos/fotos/visionN.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = path.join(__dirname, 'fotos'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const shots = (process.argv[2] || '1,1;2,0;3,0').split(';').map(s => s.split(','));
  for (const [cam, hud] of shots) {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
    const logs = []; p.on('pageerror', e => logs.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ' ' + m.text()); });
    const t0 = Date.now();
    await p.goto('file://' + path.join(__dirname, 'metro-vision.html') + `?cam=${cam}&hud=${hud}&pr=${process.env.PR || 1.5}` + (isNaN(cam) ? `&estilo=${cam}` : ''));
    await p.waitForFunction(() => window.__frames > 12, null, { timeout: 240000 });
    const gl = await p.evaluate(() => { const g = document.getElementById('c').getContext('webgl2') || document.getElementById('c').getContext('webgl'); const d = g && g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?'; });
    const f = path.join(out, (isNaN(cam) ? `estilo-${cam}.png` : `vision-cam${cam}${hud === '1' ? '-hud' : ''}.png`));
    await p.screenshot({ path: f });
    console.log(f, ((Date.now() - t0) / 1000).toFixed(1) + 's', gl, logs.slice(0, 6).join(' | ') || 'sin errores');
    await p.close();
  }
  await b.close();
})();
