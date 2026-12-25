// Recorrido por todos los lugares de MAIPU_DATA: una foto de cada uno desde afuera y los errores de consola.
// Uso: npm run recorrido   → tests/out/recorrido/<id>.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, 'out', 'recorrido');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; let cur = 'inicio';
  p.on('pageerror', e => errs.push('[' + cur + '] ERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('[' + cur + '] consola ' + m.text().slice(0, 200)); });
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await p.waitForFunction(() => window.__cv, null, { timeout: 30000 }); await p.waitForTimeout(2500);
  await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
  const lms = await p.evaluate(() => __cv.MAIPU_DATA.landmarks.map(l => ({ id: l.id, name: l.name, b: l.bounds })));
  const malos = [];
  for (const l of lms) {
    cur = l.id;
    // por los cuatro lados, de más cerca a más lejos: el primer sitio libre desde donde se ve el lugar
    const ok = await p.evaluate(b => {
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      for (const m of [10, 14, 18, 24]) for (const [x, z] of [[cx, b.z1 + m], [b.x1 + m, cz], [cx, b.z0 - m], [b.x0 - m, cz]]) {
        const y = groundYAt(x, z, 1); if (y > 1.5 || qBoxes(x - 1, x + 1, z - 1, z + 1).some(q => q.x1 > x - 1 && q.x0 < x + 1 && q.z1 > z - 1 && q.z0 < z + 1 && q.y0 < y + 4 && q.y1 > y + 0.5)) continue;
        const s = __cv.st; Object.assign(s, { x, z, y: y + 0.05, vx: 0, vz: 0, hp: 999 });
        __cv.cam.yaw = Math.atan2(x - cx, z - cz); __cv.cam.pitch = 0.05; __cv.P.camDist = 7; __cv.cam.fx = x; __cv.cam.fz = z; return true;
      }
      return false;
    }, l.b);
    await p.waitForTimeout(3000);
    if (ok) await p.screenshot({ path: path.join(OUT, l.id + '.png') }); else malos.push(l.id);
    console.log((ok ? '✔ ' : '✘ ') + l.id.padEnd(22) + l.name);
  }
  console.log('\n' + lms.length + ' lugares · sin sitio para la foto: ' + (malos.join(', ') || 'ninguno') + ' · errores: ' + errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 30).join('\n'));
  console.log('fotos en ' + OUT);
  await b.close();
})();
