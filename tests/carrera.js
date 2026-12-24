// Correr sin tirones y mangas de la primera persona: (a) girando la cámara o cambiando de lado a la carrera, la rodilla no salta de un cuadro a otro;
// (b) el rescatado que sigue va a velocidad pareja aunque el servidor avise 6 veces por segundo; (c) ninguna manga tapa media pantalla.
// Uso: node tests/carrera.js   (parte de npm run test:rapido). El reloj es simulado: no espera ni dibuja.
const { chromium } = require('playwright'), path = require('path');
let fallas = 0;
const prueba = (n, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} carrera.${n} ${JSON.stringify(r)}`); };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba', { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(async () => { probadorEntrar('ingeniero', 1); await trajePone(CUERPO, 1); window.T = performance.now() + 1000; performance.now = () => T; window.requestAnimationFrame = () => 0; renderPost = () => {}; setFP(false); });

    // saltos: cambios de velocidad de rodilla y tobillo (en el marco del cuerpo) de más de 12 cm entre dos cuadros a 144 por segundo. Antes: giro 109, zigzag 690
    prueba('piernas', await p.evaluate(() => {
      const tecla = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: 'Key' + c, key: c.toLowerCase(), bubbles: true })), v = () => new THREE.Vector3(), r = {};
      dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft', key: 'Shift', bubbles: true }));
      for (const caso of ['giro', 'zigzag']) {
        for (const c of 'WASD') tecla('keyup', c); tecla('keydown', 'W'); Object.assign(st, { x: 24, z: 12, y: 0.3, vx: 0, vz: 0, vy: 0 }); cam.yaw = 0;
        const A = {}, V = {}; let saltos = 0, n = 0;
        for (let i = 0; i < 576; i++) {
          T += 1000 / 144; st.sta = 100; st.hp = 999;
          if (caso === 'giro' && i >= 288 && i < 324) cam.yaw += 1.57 / 36;
          if (caso === 'zigzag' && i >= 288 && (i - 288) % 57 === 0) { const q = (i - 288) / 57 & 1; tecla('keyup', q ? 'A' : 'D'); tecla('keydown', q ? 'D' : 'A'); }
          frame(T); if (i < 260) continue;
          CUERPO.player.updateMatrixWorld(true); const inv = CUERPO.player.matrixWorld.clone().invert();
          for (const [q, l] of [['L', CUERPO.legL], ['R', CUERPO.legR]]) for (const h of ['kn', 'an']) {
            const a = l[h].getWorldPosition(v()).applyMatrix4(inv), id = q + h;
            if (A[id]) { const d = a.clone().sub(A[id]); if (V[id]) { n++; if (d.distanceTo(V[id]) > 0.12) saltos++; } V[id] = d; } A[id] = a; }
        }
        r[caso] = saltos; r.n = n;
      }
      for (const c of 'WASD') tecla('keyup', c); dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft', key: 'Shift', bubbles: true }));
      return { ok: r.giro <= 5 && r.zigzag <= 45, ...r };
    }));

    // el rescatado, con avisos disparejos: la velocidad dibujada no se aparta de la real
    prueba('rescatado', await p.evaluate(() => {
      const q = { x: 0, y: 0, z: 0 }, v = 6.5; let t = 0, z = 0, sig = 0, ant = null, min = 99, max = 0;
      for (let i = 0; i < 576; i++) { t += 1 / 144; z += v / 144; if (t >= sig) { rescAnota(q, 0, 0, z, t); sig = t + 0.167 + 0.02 * (i % 3 - 1); } rescAlcanza(q, t - RSC_.atraso);
        if (t > 1) { if (ant !== null) { const w = (q.z - ant) * 144; min = Math.min(min, w); max = Math.max(max, w); } ant = q.z; } }
      return { ok: min > v * 0.93 && max < v * 1.07, min: +min.toFixed(2), max: +max.toFixed(2), atraso: +(z - q.z).toFixed(2) };
    }));

    // el 95 % de cada manga queda a menos de 8 cm del hueso, y la del ingeniero no es un palito (Matías: «raquítico»)
    prueba('mangas', await p.evaluate(async () => {
      setFP(true); const r = {}; let ok = true;
      for (const [voc, n] of [['atleta', 3], ['ingeniero', 4], ['medica', 1], ['cantante', 4]]) {
        await probadorPone(voc, n); await trajePone(CUERPO, n); AR.id = 'pistol'; updCamera(1 / 60, { cx: 0, cy: 0 });
        const d = []; for (const m of fpBrazos.K.piel) { const g = m.geometry, P = g.attributes.position, H = g.userData.huesos, c = new THREE.Vector3(), e = m.skeleton.boneInverses[H.indexOf('elR')];
          for (const i of new Set(g.index.array)) if (P.getX(i) > 0) { c.fromBufferAttribute(P, i).applyMatrix4(e); d.push(Math.hypot(c.x, c.z)); } }
        d.sort((a, b) => a - b); const x = d[d.length * 0.95 | 0]; r[voc + n] = +(x * 100).toFixed(1); if (!(x < 0.08 && x > (voc === 'ingeniero' ? 0.06 : 0.05))) ok = false;
      }
      return { ok, ...r };
    }));
    prueba('sin errores', { ok: !errs.length, errs });
  } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de carrera fallaron` : 'carrera OK'); process.exit(fallas ? 1 : 0);
})();
