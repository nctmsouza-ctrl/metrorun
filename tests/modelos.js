// Modelos comprimidos (modelos/modelos.js): todos abren con sus tres texturas, el paquete cabe en su tope y las versiones livianas entran de lejos y salen de cerca.
// Uso: node tests/modelos.js   (abre index.html con file://, sin servidor)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const raiz = path.join(__dirname, '..'), TOPE_MB = 22;
(async () => {
  const mb = fs.statSync(path.join(raiz, 'modelos', 'modelos.js')).size / 1e6, b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || /no se pud/.test(m.text())) errs.push(m.text()); });
  await p.goto('file:///' + path.join(raiz, 'index.html').replace(/\\/g, '/') + '?prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  const r = await p.evaluate(async () => {
    const malos = [], nombres = Object.keys(MODELOS_GLB).filter(n => !/^c_/.test(n)); // c_*: imágenes de color de los trajes (tests/trajes.js), no son mallas
    for (const n of nombres) {
      const g = glbGeometry(n), u = g.userData, pos = g.attributes.position;
      let mal = !g.index.count || !(g.boundingSphere.radius > 0.01 && g.boundingSphere.radius < 20) || g.index.array.some(i => i >= pos.count) || (u.lods || []).some(l => !l.ix.count || l.ix.count >= g.index.count);
      for (const im of u.img || []) try { (await createImageBitmap(new Blob([im.bytes], { type: im.mime }))).close(); } catch (e) { mal = true; }
      if (mal) malos.push(n);
    }
    // un cuerpo y el estante a 3, 25 y 60 m de una cámara propia: completa, liviana, la más liviana, y de vuelta a la completa
    const pasos = {}, re = new THREE.WebGLRenderer(), cam = new THREE.PerspectiveCamera(62, 1.8, 0.1, 200); re.setSize(160, 90);
    for (const [n, m] of [['cuerpo', crearCuerpo('medica').player], ['estante', conLOD(new THREE.Mesh(glbGeometry('prop_estante'), new THREE.MeshBasicMaterial()))]]) {
      const s = new THREE.Scene(); s.add(m); let k = 0; m.traverse(o => { if (!k && o.geometry && o.geometry.userData.lods) k = o; }); // el primero: el cuerpo, no la mano
      pasos[n] = [3, 25, 60, 3].map(d => { cam.position.set(0, 1, d); cam.updateMatrixWorld(); re.render(s, cam); re.render(s, cam); return k.geometry.index.count / 3; });
    }
    // la ropa conserva su color: el abrigo petróleo del veterinario bajo una luz amarilla y fuerte no se vuelve verde (sin la corrección el azul cae a 0,66 del verde) ni se quema
    const s = new THREE.Scene(), K = crearCuerpo('veterinario'), M = K.piel[0].geometry.userData.mat, px = new Uint8Array(160 * 90 * 4); let az = 0, ve = 0, n = 0;
    for (let i = 0; i < 200 && !M.map; i++) await new Promise(f => setTimeout(f, 50));
    s.add(K.player, new THREE.AmbientLight(0xffe890, 2.5)); cam.position.set(0, 1, 3); cam.updateMatrixWorld(); re.render(s, cam); re.getContext().readPixels(0, 0, 160, 90, 6408, 5121, px);
    for (let i = 0; i < px.length; i += 4) if (px[i + 1] > px[i] * 1.5 && px[i + 1] > 40) { n++; ve += px[i + 1]; az += px[i + 2]; }
    const ropa = { n, verde: Math.round(ve / n), azul: Math.round(az / n) };
    re.dispose(); return { n: nombres.length, malos, pasos, ropa };
  });
  await b.close();
  const baja = ([a, b, c, d]) => a > b && b > c && d === a, ok = !errs.length && !r.malos.length && Object.values(r.pasos).every(baja) && r.ropa.n > 50 && r.ropa.azul > r.ropa.verde * 0.9 && r.ropa.verde < 160 && mb <= TOPE_MB;
  console.log((ok ? '✓' : '✗') + ' modelos · ' + mb.toFixed(1) + ' MB de ' + TOPE_MB + ' · ' + JSON.stringify({ ...r, errores: errs })); process.exit(ok ? 0 : 1);
})();
