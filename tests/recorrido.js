// Recorrido por todos los hitos de MAIPU_DATA: una foto frente a la puerta de cada uno,
// errores de consola y revisión de que la línea de acceso no esté tapada por colisiones.
// Uso: npm run recorrido   → tests/out/recorrido/<id>.png + hoja de resultados en consola.
// Convención observada: door.face es hacia donde miras al ENTRAR (afuera = lo opuesto).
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
  const lms = await p.evaluate(() => __cv.MAIPU_DATA.landmarks.map(l => ({ id: l.id, c: l.center, doors: l.doors || [] })));
  const AFUERA = { n: [0, 1], s: [0, -1], e: [-1, 0], w: [1, 0] };
  const malos = [];
  for (const l of lms) {
    const d = l.doors[0] || { x: l.c.x, z: l.c.z + 20, face: 'n' };
    const f = AFUERA[d.face] || [0, 1];
    cur = l.id;
    const r = await p.evaluate(([d, f]) => {
      const y0 = d.y || 0;
      const tapa = (x, z) => __cv.boxes.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y0 < y0 + 1.6 && b.y1 > y0 + 0.4);
      const acceso = [2, 4, 6, 9].map(k => tapa(d.x + f[0] * k, d.z + f[1] * k) ? 1 : 0);
      const s = __cv.st, px = d.x + f[0] * 7, pz = d.z + f[1] * 7;
      s.x = px; s.z = pz; s.y = y0 + 0.16; s.vx = s.vz = 0; s.hp = 999;
      __cv.cam.yaw = Math.atan2(f[0], f[1]); __cv.cam.pitch = 0.18; __cv.P.camDist = 7; __cv.cam.fx = px; __cv.cam.fz = pz;
      return { acceso, label: d.label || '' };
    }, [d, f]);
    await p.waitForTimeout(1800);
    await p.screenshot({ path: path.join(OUT, l.id + '.png') });
    const ok = !r.acceso.some(Boolean);
    if (!ok) malos.push(l.id);
    console.log((ok ? '✔ ' : '✘ ') + l.id.padEnd(22) + ' acceso ' + JSON.stringify(r.acceso) + '  ' + r.label);
  }
  console.log('\n' + lms.length + ' hitos · acceso tapado: ' + (malos.join(', ') || 'ninguno') + ' · errores: ' + errs.length);
  if (errs.length) console.log([...new Set(errs)].slice(0, 30).join('\n'));
  console.log('fotos en ' + OUT);
  await b.close();
})();
