// Saca del juego dónde toma cada arma cada mano (ARMAS3D.agarre y AGARRE.TOMAS), para que tools/blender/manos_poses.py cierre los dedos sobre ella.
// Uso: node tools/manos-agarres.js > agarres.json
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], channel: process.env.CANAL || undefined }), p = await b.newPage();
  await p.goto('file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  const r = await p.evaluate(() => {
    const armas = {}, tomas = {};
    for (const id in ARMAS3D.INFO) { const a = ARMAS3D.agarre(id); armas[id] = { ...a, guina: AGARRE.guina(a) }; }
    for (const t in AGARRE.TOMAS) tomas[t] = AGARRE.TOMAS[t].map(q => { const e = new THREE.Matrix4().makeRotationFromQuaternion(q).elements; return [0, 1, 2].map(f => [0, 1, 2].map(c => e[c * 4 + f])); });
    return { armas, tomas, agD: CONFIG.manos.agD, agI: CONFIG.manos.agI };
  });
  console.log(JSON.stringify(r)); await b.close();
})();
