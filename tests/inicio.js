// Fotos de la pantalla de inicio: portada, elección de vocación (todas) y unirse. → tests/out/inicio/
// Uso: node tests/inicio.js [ancho alto]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = path.join(__dirname, 'out', 'inicio'); fs.mkdirSync(out, { recursive: true });
  const W = +process.argv[2] || 1280, H = +process.argv[3] || 720;
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  const logs = []; p.on('pageerror', e => logs.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') logs.push('CON ' + m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?vocacion');
  await p.waitForFunction(() => window.__cv, null, { timeout: 30000 }); await p.waitForTimeout(3500);
  const foto = n => p.screenshot({ path: path.join(out, n + '.jpg'), quality: 90, type: 'jpeg' });
  await foto('portada');
  await p.click('#irSolo'); await p.waitForTimeout(1800); await foto('elige');
  for (const v of ['atleta', 'ingeniero', 'medica', 'veterinario', 'artista']) { await p.click('#eligeLista .' + v); await p.waitForTimeout(1600); await foto('elige-' + v); }
  await p.click('#elige .cantante'); await p.waitForTimeout(1600); await foto('elige-cantante');
  await p.click('#eligeVolver'); await p.waitForTimeout(1500); await foto('portada-vuelta');
  await p.click('#redUnirse'); await p.waitForTimeout(1500); await foto('unirse');
  console.log(logs.join('\n') || 'sin errores'); await b.close();
})();
