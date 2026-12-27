// La pierna quebrada de Hernán: tendido, en el suelo tras cargarlo y en la camilla, la canilla se queda en su lugar (antes el quiebre se le sumaba en cada cuadro y la pierna giraba sin parar).
// Y al cargarlo, las dos manos lo tocan (también las de primera persona, mire a donde mire), y al dejarlo o acostarlo queda derecho.
// Uso: node tests/hernan.js   (parte de npm run test:rapido). El reloj es simulado: no espera ni dibuja.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }); let ok = false;
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba', { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(() => {
      window.requestAnimationFrame = () => 0; herArma(); scene.add(HERV.K.player); HERV.grito = 9;
      const K = HERV.K, g = x => Math.round(x * 57.3), q0 = new THREE.Quaternion(), R = {}, malos = [];
      // s segundos tendido a fps cuadros: cuánto se mueve la canilla de un cuadro a otro y cuánto se aparta del muslo (grados)
      const tiende = (n, chueca, s, fps, topeSalto, topeAngulo) => {
        let salto = 0, max = 0; HERV.chueca = chueca;
        for (let i = 0; i < s * fps; i++) { q0.copy(K.legR.kn.quaternion); HERV.t += 1 / fps; HERV.grito += 1 / fps; herTendido(900, 0, 900, 0, 1 / fps); if (i > fps) { salto = Math.max(salto, q0.angleTo(K.legR.kn.quaternion)); max = Math.max(max, 2 * Math.acos(Math.min(1, Math.abs(K.legR.kn.quaternion.w)))); } }
        R[n] = { salto: +(salto * 57.3).toFixed(2), angulo: g(max) }; if (g(salto) > topeSalto || g(max) > topeAngulo) malos.push(n);
      };
      tiende('quebrada', 1, 10, 60, 2, 45); const a = K.legR.kn.quaternion.clone();
      tiende('quebrada144', 1, 10, 144, 2, 45); R.igualA144 = g(a.angleTo(K.legR.kn.quaternion)); if (R.igualA144 > 2) malos.push('depende de los fps');
      tiende('derecha', 0, 5, 60, 2, 10); // ya con las tablas: recta
      const C = iniciarPose(crearCuerpo('ingeniero')); scene.add(C.player); C.player.position.set(900, 0, 900); C.player.updateMatrixWorld(true);
      // cuánto le falta a cada palma para llegar a su lugar en el cuerpo de él (cm); con los brazos de la vista, girando la cámara
      const V3 = (...q) => new THREE.Vector3(...q), falta = B => [-1, 1].map(s => { const H = K, w = (s < 0 ? H.chest.localToWorld(V3(...HERV_.espalda)) : H.legL.th.localToWorld(V3(...HERV_.corva)).add(H.legR.th.localToWorld(V3(...HERV_.corva))).multiplyScalar(0.5)); return Math.round((s > 0 ? B.armR : B.armL).wr.localToWorld(V3(0, -0.085, 0)).distanceTo(w) * 100); });
      const F = iniciarPose(crearCuerpo('ingeniero')), ojo = new THREE.Group(); scene.add(ojo); ojo.add(F.player); F.player.position.set(0, -1.3, 0); R.manos = {};
      for (const y of [0, 1.5, 3, -2]) {
        C.player.rotation.y = y; C.bultoW = F.bultoW = 0; ojo.position.set(900, 1.5, 900); ojo.rotation.set(-0.6, y, 0, 'YXZ');
        for (let i = 0; i < 60; i++) { for (const B of [C, F]) for (const a of [B.armL, B.armR]) for (const h of [a.sh, a.el, a.wr]) h.quaternion.identity(); C.player.updateMatrixWorld(true); herEnBrazos(C, i / 60); K.player.updateMatrixWorld(true); herSujeta(C); herSujeta(F, C); }
        ojo.updateMatrixWorld(true); C.player.updateMatrixWorld(true); const m = R.manos[y] = [...falta(C), ...falta(F)]; if (Math.max(...m) > 5) malos.push('manos ' + y);
      }
      tiende('trasCargarlo', 0, 5, 60, 2, 10);
      R.ladeo = g(K.player.rotation.z); const a1 = K.head.getWorldPosition(V3()), a2 = K.hips.getWorldPosition(V3()); R.torcido = Math.round(Math.abs(a1.x - a2.x) * 100); if (R.ladeo || R.torcido > 4) malos.push('ladeado');
      return { R, malos };
    });
    ok = !r.malos.length && !errs.length; console.log(`${ok ? '✔' : '✗'} hernan.pierna ${JSON.stringify({ ...r, errs })}`);
  } finally { await b.close(); }
  process.exit(ok ? 0 : 1);
})().catch(e => { console.log('✗ hernan ' + e.message); process.exit(1); });
