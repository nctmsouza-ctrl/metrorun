// La gente de PM-01 lleva cuerpo propio: cada uno carga, queda entero, sin arma, camina sin deformarse, y el juego lo usa en la base y en los rescates.
// Uso: node tests/cuerpos-pm.js   Abre el juego como archivo, sin servidor ni fotos.
const { chromium } = require('playwright'), path = require('path');
const URL = 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); let ok = false;
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && /cuerpo|traje|modelo|Shader|WebGLProgram/i.test(m.text())) errs.push(m.text().slice(0, 400)); });
    await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(async () => {
      const d = { gente: {}, malos: [], menu: [...SOBREV.keys()].join() };
      for (const o in CONFIG.oficios) {
        const q = CONFIG.oficios[o], K = iniciarPose(crearCuerpo(q.cuerpo)), s = nuevoEstado(); await trajePone(K, q.traje);
        const m = K.piel[0], g = m && m.geometry; if (K.voc !== q.cuerpo || K.traje !== 1 || K.piel.length !== 1 || !g || !m.isSkinnedMesh) { d.malos.push(o + ' no carga'); continue; }
        const mt = [].concat(m.material)[0]; if (!mt.map || !mt.normalMap) d.malos.push(o + ' sin textura');
        if (K.arma || K.gunM.children.length) d.malos.push(o + ' armado');
        Object.assign(s, { onGround: true, vz: -2, phv: 2 }); scene.add(K.player); // camina 2 s: los vértices tienen que seguir cerca del cuerpo
        for (let k = 0; k < 120; k++) animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 1 }, s, false);
        K.player.updateMatrixWorld(true); m.skeleton.update(); const v = new THREE.Vector3(), B = new THREE.Box3(), P = g.attributes.position;
        for (let i = 0; i < P.count; i += 7) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); B.expandByPoint(m.localToWorld(v)); }
        const t = B.getSize(v); scene.remove(K.player); d.gente[q.nombre] = [t.x, t.y, t.z].map(n => +n.toFixed(2)).join('×');
        if (!(t.y > 1.45 && t.y < 2.1 && t.x < 1.2 && t.z < 1.5)) d.malos.push(o + ' deforme');
      }
      if (new Set(Object.values(CONFIG.oficios).map(q => q.cuerpo)).size !== Object.keys(CONFIG.oficios).length) d.malos.push('dos comparten cuerpo');
      // la ronda por su zona: se mueve, la mayor parte del tiempo está quieta y nunca se sale de la línea entre dos de sus puntos
      d.ronda = {};
      for (const o in CONFIG.oficios) {
        const q = CONFIG.oficios[o], R = q.ronda, vistos = new Set(); let anda = 0, n = 0, fuera = 0;
        if (!R) { d.malos.push(o + ' sin ronda'); continue; }
        for (let t = 0; t < 3000; t += 0.5, n++) {
          const w = oficioRonda(q, t, 1); vistos.add(w.x.toFixed(1) + ',' + w.z.toFixed(1)); if (w.vel) anda++;
          const cerca = Math.min(...R.flatMap(a => R.map(b => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((w.x - a[0]) * dx + (w.z - a[1]) * dz) / L)); return Math.hypot(w.x - a[0] - k * dx, w.z - a[1] - k * dz); })));
          fuera = Math.max(fuera, cerca);
        }
        d.ronda[o] = [vistos.size, +(anda / n).toFixed(2)];
        if (vistos.size < R.length || anda / n > 0.35 || fuera > 0.01) d.malos.push(o + ' ronda rara');
      }
      return d;
    });
    ok = !errs.length && !r.malos.length && Object.keys(r.gente).length === 3 && r.menu === 'vecina,trabajador';
    console.log((ok ? '✔' : '✗') + ' cuerpos-pm ' + JSON.stringify({ ...r, errores: errs }));
  } catch (e) { console.log('✗ cuerpos-pm ' + e.message); } finally { await b.close(); }
  process.exit(ok ? 0 : 1);
})();
