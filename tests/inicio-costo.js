// Cuánto trabajo pide la pantalla de inicio por cuadro (llamadas de dibujo, triángulos y pasos del mundo de atrás). Cuenta, no mide tiempo: da igual en qué PC corra.
// Uso: node tests/inicio-costo.js   (2560×1440, sin fotos)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => {
    const N = window.__n = {}, G = WebGL2RenderingContext.prototype;
    const suma = (c, t) => { const n = N[c.canvas.id] || (N[c.canvas.id] = { ll: 0, tri: 0 }); n.ll++; n.tri += t; };
    for (const [f, k, inst] of [['drawElements', 1], ['drawArrays', 2], ['drawElementsInstanced', 1, 4], ['drawArraysInstanced', 2, 3]]) {
      const o = G[f]; G[f] = function (...a) { suma(this, a[0] === 4 ? a[k] / 3 * (inst ? a[inst] : 1) : 0); return o.apply(this, a); };
    }
  });
  await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/'));
  await p.waitForFunction(() => window.__cv && Object.keys(vistaPrevia.cuerpos).length === 6, null, { timeout: 90000 });
  // promedio y peor cuadro de los próximos n, por lienzo: "vista" es la cuadrilla, "c" es el mundo del juego
  const contar = n => p.evaluate(n => new Promise(fin => {
    const R = {}; let i = -1, mundo = 0; const o = hud; hud = dt => { mundo++; o(dt); };
    const f = () => {
      if (i >= 0) for (const c in __n) { const r = R[c] || (R[c] = { ll: 0, tri: 0, peorTri: 0, cuadros: 0 }), q = __n[c]; r.ll += q.ll; r.tri += q.tri; r.peorTri = Math.max(r.peorTri, q.tri); if (q.ll) r.cuadros++; }
      for (const c in __n) __n[c].ll = __n[c].tri = 0;
      if (++i < n) return requestAnimationFrame(f);
      hud = o; for (const c in R) { R[c].ll = Math.round(R[c].ll / n); R[c].tri = Math.round(R[c].tri / n); R[c].peorTri = Math.round(R[c].peorTri); }
      fin({ ...R, pasosDelMundo: mundo, porArmar: AQQ.length + (AQCUR ? 1 : 0) });
    };
    requestAnimationFrame(f);
  }), n);
  const r = { alAbrir: await contar(60) };
  await p.waitForFunction(() => typeof CUERPO !== 'undefined' && vistaPrevia.salto >= 64 && !AQQ.length && !AQCUR, null, { timeout: 60000 }).catch(() => { r.ojo = 'el mundo no terminó de armarse'; });
  r.portada = await contar(120);
  await p.click('#irSolo'); await p.waitForFunction(() => vistaPrevia.s && Math.abs(vistaPrevia.s.vz) < 1e-6 && Object.values(vistaPrevia.cuerpos).filter(C => C.K.player.visible).length === 1);
  r.elige = await contar(120); r.puntosDelLienzo = await p.evaluate(() => $('vista').width * $('vista').height);
  const gl = () => p.evaluate(() => ({ programas: renderer.info.programs.length, texturas: renderer.info.memory.textures }));
  r.antesDeEntrar = await gl(); await p.click('#eligeEntrar');
  await p.evaluate(() => new Promise(f => { let n = 0; const q = () => (++n > 10 ? f() : requestAnimationFrame(q)); q(); }));
  r.alEntrar = await gl(); r.jugando = await contar(30);
  if (r.portada.pasosDelMundo || r.elige.pasosDelMundo) errs.push('el mundo sigue trabajando detrás del menú');
  if (!r.jugando.c || r.jugando.c.cuadros < 29 || r.jugando.pasosDelMundo < 30) errs.push('el mundo no despertó al empezar a jugar');
  console.log(JSON.stringify(r, null, 1)); console.log(errs.join('\n') || 'sin errores');
  await b.close(); process.exit(errs.length ? 1 : 0);
})();
