// La cinemática de «El filtro» cuadro a cuadro, sin dibujar: cada cosa va en la mano que la lleva, el cuerpo tendido toca la arena, nada salta y al terminar no queda nada puesto.
// Uso: node tests/intro-cine.js   Abre el juego como archivo, sin servidor ni fotos (~40 s).
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), RAIZ = path.join(__dirname, '..');
const URL = 'file:///' + path.join(RAIZ, 'index.html').replace(/\\/g, '/') + '?prueba=real&intro';
(async () => {
  const exe = process.env.CHROMIUM; // otro navegador, si el de Playwright no está instalado
  const b = await chromium.launch({ ...(exe && fs.existsSync(exe) ? { executablePath: exe } : {}), args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] : ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  let fallas = 0;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    // el reloj lo lleva la prueba: mientras carga, de a poco; después, un cuadro cada vez que se pide
    await p.addInitScript(() => { const real = performance.now.bind(performance); let v = null, Q = null; performance.now = () => v === null ? real() : v; window.requestAnimationFrame = f => Q ? Q.push(f) : setTimeout(() => f(real()), 1500); window.__congela = () => { v = real(); Q = []; }; window.__paso = ms => { v += ms; const L = Q; Q = []; for (const f of L) f(v); }; });
    await p.goto(URL, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && typeof introCine === 'function', null, { timeout: 120000 });
    const r = await p.evaluate(async () => {
      __congela(); renderPost = () => {}; const R = {}, ok = (n, v, d) => R[n] = [!!v, d], pausa = ms => new Promise(f => setTimeout(f, ms)), en = o => o.getWorldPosition(new THREE.Vector3()), r2 = v => +v.toFixed(2);
      $('irSolo').click(); await pausa(300); $('eligeEntrar').click();
      for (let n = 0; INT.fase !== INT_F.cine && n < 2500; n++) { __paso(33.34); if (n % 5 === 0) await pausa(0); }
      const mano = (K, s) => { const A = s > 0 ? K.armR : K.armL; A.wr.updateWorldMatrix(true, false); return A.wr.localToWorld(new THREE.Vector3(0, -0.09, 0)); }, V = {}, salta = [], piso = [], E = () => INT.g.el.K, cerca0 = camera.near;
      let n = 0, fuera = 0; const hasta = async t => { while (INT.t < t && INT.fase === INT_F.cine && n < 3000) { __paso(33.34); if (++n % 60 === 0) await pausa(0);
        for (const [k, o] of [['ella', E().head], ['yo', CUERPO.head], ['caderaElla', E().spine], ['caderaYo', CUERPO.spine]]) { const q = en(o), a = V[k]; if (a && q.distanceTo(a) > 0.4) salta.push([r2(INT.t), k, r2(q.distanceTo(a))]); V[k] = q; }
        if (INT.t > 0.1 && INT.t < INT_PARA) { const q = en(CUERPO.spine); piso.push([r2(INT.t), r2(q.y - groundYAt(q.x, q.z, st.y + 0.5))]); } if (INT_LUCES.length > 3) fuera++; } };
      await hasta(12.05); const F = INT.g; const m1 = mano(E(), 1).distanceTo(en(F.viejo));
      await hasta(14); const m2 = mano(E(), 1).distanceTo(en(F.filtro)); await hasta(17.6); const m3 = mano(E(), 1).distanceTo(en(F.jeringa));
      await hasta(19.4); const punta = cineAguja(E(), 0.09).distanceTo(en(CUERPO.chest)); await hasta(23.6); const m4 = mano(E(), 1).distanceTo(en(F.radio)); await hasta(26); const m5 = mano(CUERPO, 1).distanceTo(en(F.radio));
      ok('enLaMano', [m1, m2, m3, m4, m5].every(d => d < 0.16), [m1, m2, m3, m4, m5].map(r2)); ok('laAgujaEntraEnElPecho', punta < 0.25, r2(punta));
      await hasta(40); const alza = mano(E(), -1).y - en(E().head).y; ok('alzaLaBengala', alza > 0.05 && F.bengala.visible, r2(alza));
      await hasta(43); const h = en(E().head), encima = enemies.filter(e => !e.isBoss && Math.hypot(e.x - h.x, e.z - h.z) < 3.2).length; ok('laTapan', encima >= 6, encima);
      await hasta(60); { const mal = piso.filter(([t, y]) => y < 0.02 || y > (t < 26 ? 0.3 : 0.62)); ok('cuerpoEnLaArena', piso.length > 500 && !mal.length, [piso.length, ...mal.slice(0, 4), ...mal.slice(-2)]); } ok('nadaSalta', !salta.length, salta.slice(0, 6)); ok('sinLucesDeMas', !fuera, fuera);
      for (let i = 0; i < 4; i++) __paso(33.34); ok('quedaLimpio', INT.fase === INT_F.huida && !F.radio.visible && !F.jeringa.visible && F.suelo.every(q => !q.visible) && !INT_LUCES.length && CINE_FX.on === 0 && !CINE_FX.rayo && camera.near === INT_CERCA && CUERPO.head.scale.x === 1 && introEl.hidden, [INT.fase, camera.near, CINE_FX.on]);
      ok('rubenEnLaRadio', RADIO.va && RADIO.va.quien === 'RUBÉN' && INT.dichas.has('corre'), RADIO.va && RADIO.va.texto);
      ok('rubenCorrige', /IZQUIERDA/i.test(introCorrige(1.5, true, false)) && /DERECHA/i.test(introCorrige(-1.5, true, false)) && /vuelta/i.test(introCorrige(3, true, true)) && /Muévete/.test(introCorrige(0, false, true)) && !introCorrige(1.5, false, false));
      cam.yaw += Math.PI; let dijo = ''; for (let i = 0; i < 700 && !/vuelta/.test(dijo); i++) { __paso(33.34); if (RADIO.va) dijo = RADIO.va.texto; if (i % 60 === 0) await pausa(0); } ok('siMeDesvioAvisa', /vuelta/.test(dijo), dijo);
      return R;
    });
    for (const k in r) { if (!r[k][0]) fallas++; console.log((r[k][0] ? '✔' : '✗') + ' introcine.' + k + ' ' + JSON.stringify(r[k][1] ?? '')); }
    if (errs.length) { fallas++; console.log('✗ introcine.errores ' + JSON.stringify(errs.slice(0, 5))); }
  } catch (e) { fallas++; console.log('✗ introcine ' + e.message.split('\n')[0]); }
  await b.close(); console.log(fallas ? fallas + ' fallas' : 'introcine OK'); process.exit(fallas ? 1 : 0);
})();
