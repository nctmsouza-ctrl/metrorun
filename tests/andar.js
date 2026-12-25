// Andar y estar de pie: (a) al caminar y trotar la rodilla que carga se estira como la de una persona y el pie apoyado no resbala; (b) al girar en el lugar y al frenar, los pies dan pasos;
// (c) quieto, el cuerpo sigue vivo; (d) nada salta al pasar de una cosa a otra.   Uso: node tests/andar.js   (parte de npm run test:rapido). El reloj es simulado: no espera ni dibuja.
const { chromium } = require('playwright'), path = require('path');
let fallas = 0;
const prueba = (n, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} andar.${n} ${JSON.stringify(r)}`); };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba', { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0; setFP(false);
      const DT = 1 / 120, v = () => new THREE.Vector3(), g = x => Math.round(x * 57.3);
      window.A = { DT, v, g,
        cuerpo: async (voc, arma) => { const K = iniciarPose(crearCuerpo(voc)); if (arma) vestirArma(K, arma); await trajePone(K, 1); K.llevaT = 1; return K; },
        nuevo: () => Object.assign(nuevoEstado(), { onGround: true, x: 900, y: 0, z: 900, face: 0, pface: 0, sq: 1 }), // lejos del jugador: nadie lo mira
        paso: (K, s, q = {}) => { const { v = 0, ...e } = q; Object.assign(s, e); s.vx = -Math.sin(s.face) * v; s.vz = -Math.cos(s.face) * v; s.x += s.vx * DT; s.z += s.vz * DT; animarCuerpo(s, K, DT, { ix: 0, iz: v > 0.5 ? 1 : 0 }, s, false); K.player.updateMatrixWorld(true); },
        rodilla: l => { const a = l.th.getWorldPosition(v()), b = l.kn.getWorldPosition(v()), c = l.an.getWorldPosition(v()); return Math.PI - a.sub(b).angleTo(c.sub(b)); },
        suelo: l => l.to.getWorldPosition(v()).y < 3 * V + 0.012, rumbo: l => { const a = l.an.getWorldPosition(v()), b = l.to.getWorldPosition(v()); return Math.atan2(b.x - a.x, b.z - a.z); } };
    });

    // grados de la rodilla que carga a mitad del apoyo (antes: 34 caminando, 61 al trote) y lo más rápido que resbala el pie apoyado (m/s)
    prueba('rodillas', await p.evaluate(async () => {
      const r = {}; let ok = true;
      for (const [voc, arma] of [['atleta', 'fusil'], ['catalina', null]]) {
        const K = await A.cuerpo(voc, arma);
        for (const [n, vel, tope, e] of [['pasea', 1.3, 22, {}], ['camina', 2.5, 22, { camina: true }], ['trota', 6.5, 54, {}]]) {
          const s = A.nuevo(); for (let q = 0; q < 3; q += A.DT) A.paso(K, s, { v: Math.min(vel, q * 14), ...e });
          let medio = [9, 0], resb = 0, ant = null;
          for (let q = 0; q < 1.5; q += A.DT) { A.paso(K, s, { v: vel, ...e }); const S = K.sigPaso && K.sigPaso.on ? K.sigPaso : K.paso, u = S.fL / S.dur, t = K.legL.to.getWorldPosition(A.v());
            if (u < 1) { if (Math.abs(u - 0.45) < medio[0]) medio = [Math.abs(u - 0.45), A.rodilla(K.legL)]; if (ant && u > 0.25) resb = Math.max(resb, Math.hypot(t.x - ant.x, t.z - ant.z) / A.DT); ant = t; } else ant = null; }
          r[voc + '.' + n] = [A.g(medio[1]), +resb.toFixed(2)]; if (A.g(medio[1]) > tope || resb > 0.25) ok = false;
        }
      }
      return { ok, ...r };
    }));

    // giro de 90° en el lugar: grados que rota el pie pegado al suelo (antes, los 90). Frenar desde el trote: cm que se arrastran los pies (antes 88) y pasos que da para plantarse (desde que baja de 3,3 m/s)
    prueba('pies', await p.evaluate(async () => {
      const K = await A.cuerpo('atleta', 'fusil'), P = [K.legL, K.legR]; let s = A.nuevo(), an = null, gira = 0, arrastra = 0, pasos = 0;
      for (let q = 0; q < 1; q += A.DT) A.paso(K, s);
      for (let q = 0; q < 1.8; q += A.DT) { if (q < 0.8) s.face += Math.PI / 1.6 * A.DT; A.paso(K, s); const c = P.map(l => [A.suelo(l), A.rumbo(l)]); if (an) c.forEach((a, i) => { if (a[0] && an[i][0]) gira += Math.abs(giroCorto(a[1] - an[i][1])) / 2; }); an = c; }
      s = A.nuevo(); an = null; for (let q = 0; q < 2; q += A.DT) A.paso(K, s, { v: Math.min(6.5, q * 14) });
      for (let q = 0; q < 1.6; q += A.DT) { A.paso(K, s, { v: Math.max(0, 6.5 - q * 16) }); const c = P.map(l => [A.suelo(l), l.to.getWorldPosition(A.v())]); if (an && q > 0.2) c.forEach((a, i) => { if (a[0] && an[i][0]) arrastra += a[1].distanceTo(an[i][1]) * 100; if (a[0] && !an[i][0]) pasos++; }); an = c; }
      return { ok: A.g(gira) <= 20 && arrastra < 35 && pasos >= 1, gira: A.g(gira), arrastra: Math.round(arrastra), pasos };
    }));

    // 25 s quieto: cambia de pierna, mira a varios lados y hace algún gesto
    prueba('quieto', await p.evaluate(async () => {
      const K = await A.cuerpo('catalina', null), s = A.nuevo(), L = new Set(), G = new Set(); let a = 9, b = -9;
      for (let q = 0; q < 25; q += A.DT) { A.paso(K, s); L.add(K.vivo.a); if (K.vivo.g) G.add(K.vivo.g); const h = K.CJ.hdRY + K.CJ.chRY; a = Math.min(a, h); b = Math.max(b, h); }
      return { ok: L.size === 2 && G.size > 0 && b - a > 0.4 && b - a < 2.6, vista: A.g(b - a), gestos: [...G].join() };
    }));

    // de una cosa a otra: ninguna articulación de la pierna cambia de velocidad de golpe (cm entre dos cuadros a 120 por segundo) y la cadera no da saltos
    prueba('sin saltos', await p.evaluate(async () => {
      const K = await A.cuerpo('atleta', 'fusil'), s = A.nuevo(), Q = [K.legL.kn, K.legL.an, K.legR.kn, K.legR.an, K.hips], X = [], D = []; let peor = 0, en = '', cad = 0;
      const etapas = [['quieto', 1, 0], ['pasea', 1.5, 1.3], ['quieto', 1, 0], ['trota', 1.2, 6.5], ['para', 1, 0], ['corre', 1.6, 10.5], ['trota', 0.8, 6.5], ['para', 1.2, 0]]; let v = 0;
      for (const [n, dura, meta] of etapas) for (let q = 0; q < dura; q += A.DT) {
        v += Math.max(-24 * A.DT, Math.min(18 * A.DT, meta - v)); A.paso(K, s, { v, sprinting: v > 7 }); const inv = K.player.matrixWorld.clone().invert();
        Q.forEach((h, i) => { const a = h.getWorldPosition(A.v()).applyMatrix4(inv); if (X[i]) { const d = a.clone().sub(X[i]); if (D[i]) { const j = d.distanceTo(D[i]) * 100; if (i < 4 && j > peor) { peor = j; en = n + ' ' + q.toFixed(2) + ' ' + i; } if (i === 4) cad = Math.max(cad, Math.abs(d.y) * 100); } D[i] = d; } X[i] = a; });
      }
      return { ok: peor < 11 && cad < 3.5, peor: +peor.toFixed(1), en, cadera: +cad.toFixed(1) };
    }));
    prueba('sin errores', { ok: !errs.length, errs });
  } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de andar fallaron` : 'andar OK'); process.exit(fallas ? 1 : 0);
})();
