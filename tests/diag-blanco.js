// Diagnóstico pasajero (no va a main): ¿qué hace caer la tarjeta al empezar la cinemática? Uso: node tests/diag-blanco.js http://localhost:3055 [variante…]
process.env.DEBUG = 'pw:browser';
const lineas = []; const w0 = process.stderr.write.bind(process.stderr); process.stderr.write = (t, ...r) => { const s = String(t); for (const l of s.split('\n')) if (/gpu|exit_code|watchdog|d3d|angle|device|context/i.test(l) && !/--use-angle|<launching>/.test(l)) lineas.push(l.replace(/\x1b\[[0-9;]*m/g, '').slice(0, 260)); return true; };
const { chromium } = require('playwright');
const V = { base: [], sinCabezas: [['function cabezaPone(g,id){', 'return;']], sinArboles: [['function arbolesPlanta(){', 'return;']], sinVigilante: [] };
(async () => {
  const [url, ...quiere] = process.argv.slice(2);
  for (const v of quiere.length ? quiere : Object.keys(V)) {
    lineas.length = 0; const args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-logging=stderr']; if (v === 'sinVigilante') args.push('--disable-gpu-watchdog');
    const b = await chromium.launch({ args }); const r = { v }; let puestos = 0;
    try {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.setDefaultTimeout(90000);
      await p.route('**/js/parte-*.js*', async k => { const q = await k.fetch(); let t = await q.text(); for (const [a, c] of V[v]) if (t.includes(a)) { t = t.replace(a, a + c); puestos++; } await k.fulfill({ response: q, body: t }); });
      await p.goto(url + '/?solo&hora=12', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'));
      r.gpu = await p.evaluate(() => { window.__p = []; const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); canvas.addEventListener('webglcontextlost', () => __p.push('PERDIDO fase ' + INT.p.fase + ' t ' + INT.t.toFixed(1)));
        window.__peor = 0; let a = performance.now(); (function f() { const n = performance.now(); __peor = Math.max(__peor, n - a); a = n; requestAnimationFrame(f); })();
        document.getElementById('irSolo').click(); document.getElementById('eligeEntrar').click(); return g.getParameter(x.UNMASKED_RENDERER_WEBGL); });
      r.cambios = puestos; const t0 = Date.now();
      await p.waitForFunction(() => __p.length || INT.p.fase === 2 && INT.t > 4, null, { timeout: 60000 }).catch(() => { r.plazo = true; });
      Object.assign(r, await p.evaluate(() => ({ perdido: __p, fase: INT.p.fase, t: +INT.t.toFixed(1), peorCuadroMs: Math.round(__peor), cabezas: Object.values(TRAJE.geo).filter(g => g.userData?.cabeza).length, arboles: !!(typeof ARB !== 'undefined' && ARB.m) })), { seg: (Date.now() - t0) / 1000 });
    } catch (e) { r.error = e.message.slice(0, 300); }
    r.navegador = lineas.slice(-12); console.log(JSON.stringify(r, null, 1)); await b.close().catch(() => {});
  }
  process.exit(0);
})();
