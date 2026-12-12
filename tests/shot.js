// Capturas del juego sin abrir el navegador.
// Uso: node tests/shot.js '[[x,z,yaw,pitch,dist],...]'   → tests/out/shot0.png, shot1.png...
// Sin argumentos: vista de aparición (cruce Pajaritos × 5 de Abril).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); // GPU: sin ella salen colores falsos y un cuadro negro en la esquina
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const logs = []; p.on('pageerror', e => logs.push('ERR ' + e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + (process.env.SHOT_QUERY || '')); // SHOT_QUERY=?procedural para comparar
  await p.waitForFunction(() => window.__cv, null, { timeout: 30000 }); await p.waitForTimeout(2500);
  await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
  const spots = JSON.parse(process.argv[2] || '[[24,12,-0.55,0.22,6]]'); let i = 0;
  for (const [x, z, yaw, pitch, dist, y] of spots) {
    await p.evaluate(([x, z, yaw, pitch, dist, y]) => { const s = __cv.st; s.x = x; s.z = z; s.y = y == null ? 0.16 : y; s.vx = s.vz = 0; s.hp = 999;
      __cv.cam.yaw = yaw; __cv.cam.pitch = pitch == null ? 0.2 : pitch; __cv.P.camDist = dist || 5; __cv.cam.fx = x; __cv.cam.fz = z; }, [x, z, yaw, pitch, dist, y]);
    await p.waitForTimeout(2000); await p.screenshot({ path: path.join(out, 'shot' + (i++) + '.png') });
  }
  const info = await p.evaluate(() => ({ boxes: __cv.boxes.length, camps: __cv.CAMPS.length, fires: __cv.FIRES.length }));
  console.log(JSON.stringify(info)); console.log(logs.join('\n') || 'sin errores'); await b.close();
})();
