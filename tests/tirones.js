// Dónde se pega el juego al empezar: abre una partida nueva como la abre un jugador (servidor, menú, cinemática y huida hasta PM-01) y anota cada cuadro lento con su causa.
// Uso: node tests/tirones.js [--sincine] [--menu] [--chica] [--todo] [--perfil]     (unos 5 min; con --sincine, 3)
//   --sincine: se salta la cinemática · --menu: termina al empezar la huida · --chica: 320×180, para revisar cuentas donde no hay tarjeta · --todo: lista más cuadros · --perfil: qué funciones corrían en los lentos
// Los milisegundos solo valen en el PC, con nadie usándolo. No se salta nada ni sube la vida: corre por la ruta y, si cae, vuelve como cualquiera.
"use strict";
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const { puertosLibres } = require('./puertos'), RAIZ = path.resolve(__dirname, '..'), va = k => process.argv.includes('--' + k), t0 = Date.now(), paso = t => console.error(((Date.now() - t0) / 1000).toFixed(0) + ' s · ' + t);
const LENTO = 50; // ms: desde aquí un cuadro se siente como tirón

// dentro de la página, antes que el juego: cuánto demora cada llamada a la tarjeta y qué cuadro la hizo
function espia() {
  const T = window.__t = { F: [], fase: 'carga', x: {}, nue: 0 }, ya = () => performance.now();
  const suma = (k, ms) => { T.x[k] = (T.x[k] || 0) + ms; }, G = WebGL2RenderingContext.prototype;
  const mide = (k, L) => { for (const f of L) { const o = G[f]; if (o) G[f] = function (...a) { const i = ya(); try { return o.apply(this, a); } finally { suma(k, ya() - i); } }; } };
  mide('programas', ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation']);
  mide('texturas', ['texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'texStorage2D', 'texStorage3D', 'generateMipmap', 'compressedTexSubImage2D']);
  mide('geometria', ['bufferData', 'bufferSubData']); mide('espera', ['readPixels', 'getBufferSubData', 'finish', 'clientWaitSync', 'getError', 'checkFramebufferStatus']);
  mide('dibujar', ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']);
  const raf = window.requestAnimationFrame; let ult = 0, act = null;
  window.requestAnimationFrame = f => raf.call(window, t => {
    if (act !== t) { act = t; const n = ya(), r = window.renderer_ && window.renderer_(); T.F.push({ a: ult, d: n - ult, fase: T.fase, js: T.js || 0, x: T.x, pr: r ? r.info.programs.length : 0, tx: r ? r.info.memory.textures : 0 }); ult = n; T.x = {}; T.js = 0; }
    const i = ya(); f(t); T.js = (T.js || 0) + ya() - i;
  });
}
const FASES = { espera: 1, cine: 2, huida: 3 };
(async () => {
  const [PORT] = await puertosLibres(1, 41), env = { ...process.env, PORT: String(PORT) }; delete env.SIN_INTRO; delete env.MAPA_PRUEBA;
  const srv = spawn(process.execPath, ['server.js'], { cwd: RAIZ, env, stdio: 'pipe' }); let dicho = ''; srv.stdout.on('data', d => { dicho += d; }); srv.stderr.on('data', d => { dicho += d; });
  for (let i = 0; i < 600 && !/listening/.test(dicho); i++) await new Promise(r => setTimeout(r, 100));
  const exe = process.env.CHROMIUM, win = process.platform === 'win32', b = await chromium.launch({ ...(exe && fs.existsSync(exe) ? { executablePath: exe } : {}), args: win ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const errs = []; let sale = 0;
  try {
    const p = await b.newPage({ viewport: va('chica') ? { width: 320, height: 180 } : { width: 2560, height: 1440 } }); p.on("pageerror", e => errs.push(e.stack));
    await p.addInitScript(espia); const c = await p.context().newCDPSession(p);
    if (va('perfil')) { await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 1000 }); await c.send('Profiler.start'); }
    const PLAZO = 240000, fase = f => p.evaluate(f => { __t.fase = f; }, f), espera = (f, a) => p.waitForFunction(f, a, { timeout: PLAZO, polling: 100 });
    await p.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'commit' });
    await espera(() => window.__cv); await p.evaluate(() => { window.renderer_ = () => renderer; setQuality('alto'); // con qué nombre quedó cada programa nuevo, y quién lo pidió
      window.__p = []; const A = renderer.info.programs, o = A.push; A.push = function (q) { __p.push([performance.now(), q.name + ' ' + q.type, q.cacheKey, new Error().stack.split('\n').slice(2, 14).map(l => (/at (\S+)/.exec(l) || [])[1]).filter(n => n && !/three|^[a-zA-Z]{1,2}$/.test(n)).join('<')]); return o.call(this, q); };
      const k = performance.now(); (function __marca() { while (performance.now() - k < 40); })(); window.__k = k; });
    paso('menú'); await fase('menú'); await espera(() => vistaPrevia.lista && vistaPrevia.mundoDescansa()).catch(() => paso('el menú no terminó de cargar'));
    await p.waitForTimeout(3000); paso('elige'); await fase('elige'); await p.evaluate(() => $('redCrear').click()); await p.waitForTimeout(3000);
    await fase('espera'); await p.evaluate(() => $('eligeEntrar').click()); await espera(() => started); await p.evaluate(() => { if (!$('invita').hidden) $('invitaCerrar').click(); });
    await espera(() => INT.p.fase >= INT_F.cine); paso('cinemática'); await fase('cine');
    if (va('sincine')) { await p.waitForTimeout(4000); await p.evaluate(() => introSalta('escena')); }
    await espera(() => INT.p.fase >= INT_F.huida); paso('huida'); await fase('huida');
    // corre por la ruta: aprieta W y Shift y mira al frente de la ruta. La física, los choques y los jefes son los de siempre
    await p.evaluate(() => { const o = readInput; let quieto = 0, x = 0, z = 0; window.__iba = setInterval(() => { if (enMetro(players[0]) || escenas.current !== 'superficie') return; const u = introVa_m(st.x, st.z), q = introEn(Math.min(INT_TOTAL, u + 9)); cam.yaw = Math.atan2(-(q.x - st.x), -(q.z - st.z)); keys.KeyW = keys.ShiftLeft = true;
      quieto = Math.hypot(st.x - x, st.z - z) < 0.3 ? quieto + 1 : 0; x = st.x; z = st.z; keys.Space = quieto > 3 && quieto % 4 < 2; }, 100); });
    const h0 = Date.now(); while (Date.now() - h0 < (va('menu') ? 1000 : 200000)) { const q = await p.evaluate(() => ({ u: Math.round(introVa_m(st.x, st.z)), t: Math.round(INT_TOTAL), f: INT.p.fase, c: INT.caidas })); if (q.f !== FASES.huida || q.u > q.t - 6) { paso('llegó: ' + JSON.stringify(q)); break; } if ((Date.now() - h0) % 20000 < 1100) paso(JSON.stringify(q)); await p.waitForTimeout(1000); }
    await p.waitForTimeout(1500);
    const R = await p.evaluate(() => { clearInterval(__iba); return { F: __t.F, P: __p, k: __k, gpu: (() => { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })(), r: RW + '×' + RH }; });
    console.log(R.gpu + ' · ' + R.r);
    for (const f of [...new Set(R.F.map(q => q.fase))]) {
      const L = R.F.filter(q => q.fase === f), o = L.map(q => q.d).sort((a, b) => a - b), T = o.reduce((a, d) => a + d, 0), len = L.filter(q => q.d >= LENTO).sort((a, b) => b.d - a.d);
      console.log(`\n${f}: ${(T / 1000).toFixed(1)} s · mediana ${o[o.length >> 1].toFixed(1)} ms · más de 33: ${o.filter(d => d > 33).length} · de ${LENTO}: ${len.length} · de 100: ${o.filter(d => d >= 100).length} · peor ${o[o.length - 1].toFixed(0)} · detenido ${(len.reduce((a, q) => a + q.d, 0) / 1000).toFixed(1)} s`);
      for (const q of len.slice(0, va('todo') ? 60 : 14)) { const pr = R.P.filter(s => s[0] >= q.a && s[0] < q.a + q.d);
        console.log(`  ${(q.a / 1000).toFixed(1)} s  ${q.d.toFixed(0)} ms (js ${q.js.toFixed(0)})  ${Object.entries(q.x).filter(e => e[1] > 2).sort((a, b) => b[1] - a[1]).map(e => e[0] + ' ' + e[1].toFixed(0)).join(' · ')}${pr.length ? '  +' + pr.length + ' programas: ' + [...new Set(pr.map(s => s[1] + ' ' + s[3].slice(0, 90)))].slice(0, 5).join(' | ') : ''}`); }
    }
    fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true }); 
    if (va('perfil')) { const { profile: Q } = await c.send('Profiler.stop'), N = new Map(Q.nodes.map(n => [n.id, n])), pad = new Map(); for (const n of Q.nodes) for (const h of n.children || []) pad.set(h, n.id);
      let t = Q.startTime / 1000, k0 = null; const S = Q.samples.map((id, i) => { t += Q.timeDeltas[i] / 1000; if (k0 === null && N.get(id).callFrame.functionName === '__marca') k0 = t; return [t, id, Q.timeDeltas[i] / 1000]; }), de = k0 - R.k;
      const len = R.F.filter(q => q.d >= LENTO && q.fase !== 'carga'), M = {}; let i = 0; for (const [t, id, d] of S) { const u = t - de; while (i < len.length && u > len[i].a + len[i].d) i++; if (i >= len.length) break; if (u < len[i].a) continue; const v = new Set(), W = M[len[i].fase] = M[len[i].fase] || new Map(); let n = id; while (n) { const q = N.get(n).callFrame, k = (q.functionName || '(sin nombre)') + ' ' + q.url.split('/').pop().split('?')[0] + ':' + (q.lineNumber + 1); if (!v.has(k)) { v.add(k); W.set(k, (W.get(k) || 0) + d); } n = pad.get(n); } }
      for (const f in M) console.log('\nen los lentos de ' + f + ' (ms, con lo que llaman):\n' + [...M[f]].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, d]) => '  ' + d.toFixed(0).padStart(6) + '  ' + k).join('\n')); }
    fs.writeFileSync(path.join(__dirname, 'out', 'tirones.json'), JSON.stringify(R));
  } catch (e) { errs.push(e.stack || e.message); }
  console.log('\n' + ([...new Set(errs)].join('\n') || 'sin errores')); sale = errs.length ? 1 : 0; await b.close(); srv.kill(); process.exit(sale);
})();
