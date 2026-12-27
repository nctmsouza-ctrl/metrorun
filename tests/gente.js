// La gente del lore lleva cuerpo propio (CONFIG.gente): cada uno carga, camina sin deformarse, va armado, pesa lo que debe y nadie se repite en una patrulla ni en la intro.
// Uso: node tests/gente.js   Abre el juego como archivo, sin servidor ni fotos.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), RAIZ = path.join(__dirname, '..');
const URL = 'file:///' + path.join(RAIZ, 'index.html').replace(/\\/g, '/') + '?prueba';
(async () => {
  const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let ok = false;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && /cuerpo|traje|modelo|Shader|WebGLProgram|retratos/i.test(m.text())) errs.push(m.text().slice(0, 400)); });
    await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; // el juego se queda quieto: aquí solo importan los cuerpos
      const formas = {}, d = { cuerpos: 0, tri: 0, parecidos: 99, malos: [] }, GENTE = Object.entries(CONFIG.gente).filter(q => q[0] !== 'vecinos').map(q => q[1]), todos = GENTE.flatMap(g => Object.keys(g));
      if (new Set([...todos, ...CUERPOS_PM, ...SOBREV.keys()]).size !== todos.length + CUERPOS_PM.size + SOBREV.size) d.malos.push('ids repetidos');
      for (const id of todos) {
        const K = iniciarPose(crearCuerpo(id)), s = nuevoEstado(); try { await trajePone(K, 1); } catch (e) { d.malos.push(id + ' no carga'); continue; } vestirArma(K, 'fusil');
        const m = K.piel[0], g = m && m.geometry; if (K.voc !== id || K.traje !== 1 || K.piel.length !== 1 || !m.isSkinnedMesh) { d.malos.push(id + ' no carga'); continue; }
        const mt = [].concat(m.material)[0], tri = (g.index ? g.index.count : g.attributes.position.count) / 3; d.cuerpos++; d.tri = Math.max(d.tri, tri);
        if (!mt.map || !mt.normalMap) d.malos.push(id + ' sin textura'); if (!mt.userData.trama || !TRAMA.tex.value) d.malos.push(id + ' sin trama de tela'); if (K.arma !== 'fusil' || !ACTITUD[id]) d.malos.push(id + ' sin arma o postura'); if (tri > (g.userData.cabeza ? 32000 : 25000)) d.malos.push(id + ' ' + tri + ' triángulos');
        Object.assign(s, { onGround: true, vz: -2, phv: 2 }); scene.add(K.player);
        for (let k = 0; k < 60; k++) animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 1 }, s, false);
        K.player.updateMatrixWorld(true); m.skeleton.update(); const v = new THREE.Vector3(), B = new THREE.Box3(), P = g.attributes.position;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); B.expandByPoint(m.localToWorld(v)); }
        const C = CONFIG.contextura[id]; if (!C || Math.abs(K.player.scale.y - C.alto) > 1e-6) d.malos.push(id + ' sin su contextura');
        for (let i = 0; i < P.array.length; i++) if (!Number.isFinite(P.array[i])) { d.malos.push(id + ' puntos inválidos'); break; }
        const S = _TORSO[K.clave]; formas[id] = [C.alto * 10, S.ax[8] * 60, S.zf[4] * 60, K.armR.sh0.x * 60, K.lx * 60];
        B.getSize(v); scene.remove(K.player); if (!(v.y > 1.45 * C.alto && v.y < 2.35 && v.x < 1.3 && v.z < 1.5)) d.malos.push(id + ' deforme ' + [v.x, v.y, v.z].map(n => n.toFixed(2)));
      }
      // en cada grupo no hay dos siluetas iguales: alto, ancho, guata, hombros y piernas
      for (const G of GENTE) { const L = Object.keys(G).filter(k => formas[k]); L.forEach((a, i) => L.slice(i + 1).forEach(b => { const q = Math.hypot(...formas[a].map((n, k) => n - formas[b][k])); d.parecidos = Math.min(d.parecidos, +q.toFixed(2)); if (q < 0.4) d.malos.push(a + ' y ' + b + ' tienen la misma silueta'); })); }
      // en cada grupo, los ocho de una guardia son personas distintas; en Los Topos caben los siete del campamento
      for (const c of COMUNIDADES) { const n = c.cfg.id === 'topos' ? 7 : 8; for (let g = 0; g < 4; g++) if (new Set(Array.from({ length: n }, (_, i) => humCuerpo(c.cfg.id, g, i))).size !== n) d.malos.push(c.cfg.id + ' se repite'); }
      const E = introElenco(), I = [introCuerpo('el', E.lider, 2), ...[0, 1, 2, 3].map(introCuaUno)].map(c => c.K.voc); d.intro = I.join(); if (d.intro !== Object.keys(CONFIG.gente.runners).join()) d.malos.push('intro');
      return d;
    });
    for (const id of r.intro.split(',')) if (!fs.existsSync(path.join(RAIZ, 'img/retratos/runner-' + id + '.jpg'))) r.malos.push('sin retrato ' + id);
    ok = !errs.length && !r.malos.length && r.cuerpos === 42; console.log((ok ? '✔' : '✗') + ' gente ' + JSON.stringify({ ...r, errores: errs }));
  } catch (e) { console.log('✗ gente ' + e.message); } finally { await b.close(); }
  process.exit(ok ? 0 : 1);
})();
