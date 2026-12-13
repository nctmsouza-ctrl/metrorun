// Modelos comprimidos (modelos/modelos.js): todos abren con sus tres texturas, el paquete cabe en su tope y las versiones livianas entran de lejos y salen de cerca.
// Uso: node tests/modelos.js   (abre index.html con file://, sin servidor)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const raiz = path.join(__dirname, '..'), TOPE_MB = 20;
(async () => {
  const mb = fs.statSync(path.join(raiz, 'modelos', 'modelos.js')).size / 1e6, b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || /no se pud/.test(m.text())) errs.push(m.text()); });
  await p.goto('file:///' + path.join(raiz, 'index.html').replace(/\\/g, '/')); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  const r = await p.evaluate(async () => {
    const malos = [], nombres = Object.keys(MODELOS_GLB);
    for (const n of nombres) {
      const g = glbGeometry(n), u = g.userData, pos = g.attributes.position;
      let mal = !g.index.count || !(g.boundingSphere.radius > 0.01 && g.boundingSphere.radius < 20) || g.index.array.some(i => i >= pos.count) || (u.lods || []).some(l => !l.ix.count || l.ix.count >= g.index.count);
      for (const im of u.img || []) try { (await createImageBitmap(new Blob([im.bytes], { type: im.mime }))).close(); } catch (e) { mal = true; }
      if (mal) malos.push(n);
    }
    // un cuerpo y el estante a 3, 25 y 60 m de una cámara propia: completa, liviana, la más liviana, y de vuelta a la completa
    const pasos = {}, re = new THREE.WebGLRenderer(), cam = new THREE.PerspectiveCamera(62, 1.8, 0.1, 200); re.setSize(160, 90);
    for (const [n, m] of [['cuerpo', crearCuerpo('medica').player], ['estante', conLOD(new THREE.Mesh(glbGeometry('prop_estante'), new THREE.MeshBasicMaterial()))]]) {
      const s = new THREE.Scene(); s.add(m); let k = m; m.traverse(o => { if (o.geometry && o.geometry.userData.lods) k = o; });
      pasos[n] = [3, 25, 60, 3].map(d => { cam.position.set(0, 1, d); cam.updateMatrixWorld(); re.render(s, cam); re.render(s, cam); return k.geometry.index.count / 3; });
    }
    re.dispose(); return { n: nombres.length, malos, pasos };
  });
  await b.close();
  const baja = ([a, b, c, d]) => a > b && b > c && d === a, ok = !errs.length && !r.malos.length && Object.values(r.pasos).every(baja) && mb <= TOPE_MB;
  console.log((ok ? '✓' : '✗') + ' modelos · ' + mb.toFixed(1) + ' MB de ' + TOPE_MB + ' · ' + JSON.stringify({ ...r, errores: errs })); process.exit(ok ? 0 : 1);
})();
