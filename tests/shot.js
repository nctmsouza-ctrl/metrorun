// Capturas del juego sin abrir el navegador.
// Uso: node tests/shot.js '[[x,z,yaw,pitch,dist],...]'   → tests/out/shot0.png, shot1.png...
// Sin argumentos: vista de aparición (cruce Pajaritos × 5 de Abril).
// Opciones por variable de entorno: SHOT_W y SHOT_H (tamaño, por defecto 1280×720; 2560×1440 para revisar en 2K),
// SHOT_DIR (carpeta de salida dentro de tests/out), SHOT_SIN_HUD=1 (solo la escena, sin barras ni ayuda).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = path.join(__dirname, 'out', process.env.SHOT_DIR || ''); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); // GPU: sin ella salen colores falsos y un cuadro negro en la esquina
  const p = await b.newPage({ viewport: { width: +process.env.SHOT_W || 1280, height: +process.env.SHOT_H || 720 } });
  const logs = []; p.on('pageerror', e => logs.push('ERR ' + e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + (process.env.SHOT_QUERY || '')); // SHOT_QUERY=?procedural para comparar
  await p.waitForFunction(() => window.__cv, null, { timeout: 30000 }); await p.waitForTimeout(2500);
  await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
  if (process.env.SHOT_SIN_HUD) await p.addStyleTag({ content: 'body > *:not(#stage), #stage > *:not(#c) { visibility: hidden !important; }' });
  if (process.env.SHOT_PRE) await p.evaluate(process.env.SHOT_PRE); // preparación de depuración antes de las fotos
  const spots = JSON.parse(process.argv[2] || '[[24,12,-0.55,0.22,6]]'); let i = 0;
  for (const [x, z, yaw, pitch, dist, y] of spots) {
    await p.evaluate(([x, z, yaw, pitch, dist, y]) => { const s = __cv.st; s.x = x; s.z = z; s.y = y == null ? 0.16 : y; s.vx = s.vz = 0; s.hp = 999;
      __cv.cam.yaw = yaw; __cv.cam.pitch = pitch == null ? 0.2 : pitch; __cv.P.camDist = dist || 5; __cv.cam.fx = x; __cv.cam.fz = z; }, [x, z, yaw, pitch, dist, y]);
    await p.waitForTimeout(2000); await p.screenshot({ path: path.join(out, 'shot' + (i++) + '.png') });
  }
  if (process.env.SHOT_EVAL) console.log(JSON.stringify(await p.evaluate(process.env.SHOT_EVAL))); // expresión de depuración
  const info = await p.evaluate(() => ({ boxes: __cv.boxes.length, camps: __cv.CAMPS.length, fires: __cv.FIRES.length }));
  console.log(JSON.stringify(info)); console.log(logs.join('\n') || 'sin errores'); await b.close();
})();
