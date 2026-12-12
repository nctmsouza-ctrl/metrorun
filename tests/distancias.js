// Fotos DENTRO del juego (noche, lluvia, luces reales) de cada vocación a 3, 8 y 15 m de la cámara, de frente y de espalda.
// Uso: node tests/distancias.js <carpeta de salida> [vocación...]   → <voc>-<3|8|15>m[-espalda].jpg (recorte centrado en el personaje)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const out = path.resolve(process.argv[2] || 'tests/out/distancias'), pide = process.argv.slice(3);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const W = 1920, H = 1080, p = await b.newPage({ viewport: { width: W, height: H } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/'));
  await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
  await p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' });   // sin HUD: solo el mundo
  const VOC = pide.length ? pide : ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante'];
  const [x, z, yaw] = JSON.parse(process.env.DIST_LUGAR || '[24,12,1.2]');
  for (const v of VOC) {
    await p.evaluate(v => elegirVocacion(v), v); await p.waitForTimeout(900);
    for (const lado of ['', '-espalda']) for (const d of [3, 8, 15]) {
      await p.evaluate(([x, z, yaw, d, esp]) => { const s = __cv.st; s.x = x; s.z = z; s.y = 0.16; s.vx = s.vz = 0; s.hp = 999; s.face = s.pface = yaw + (esp ? 0 : Math.PI) + 0.35;
        __cv.cam.yaw = yaw; __cv.cam.pitch = 0.12; __cv.P.camDist = d; __cv.cam.fx = x; __cv.cam.fz = z; }, [x, z, yaw, d, !!lado]);
      await p.waitForTimeout(1300);
      await p.evaluate(([yaw, esp]) => { const s = __cv.st; s.face = s.pface = yaw + (esp ? 0 : Math.PI) + 0.35; }, [yaw, !!lado]); await p.waitForTimeout(250);
      const h = Math.round(Math.min(H, 1.75 * H / d + 50)), w = Math.round(h * 0.7);   // recorte: el personaje mide ~1,7 m; más cerca, más grande en pantalla
      await p.screenshot({ path: path.join(out, v + '-' + d + 'm' + lado + '.jpg'), type: 'jpeg', quality: 92, clip: { x: Math.round(W / 2 - w / 2), y: Math.max(0, Math.round(H * 0.5 - h * 0.5)), width: w, height: Math.min(h, H) } });
    }
  }
  console.log(errs.join('\n') || 'sin errores'); await b.close();
})();
