// Pasajero (no va a main): cuánto demora la tarjeta en armar los programas de la cara nueva, y qué parte pesa. Uso: node tests/diag-prog.js http://localhost:PUERTO
const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2], r = {};
  const b = await chromium.launch(process.platform === 'win32' ? { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache'] } : { executablePath: process.env.CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultTimeout(200000); p.on('console', m => /^(traje|cabeza|cuerpo|cara)/.test(m.text()) && console.log('AVISO', m.text().slice(0, 200))); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)));
    // qué llamada detiene la página y cuánto tarda cada programa en estar listo
    await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype, L = window.__lento = [], G = window.__prog = [], CS = 0x91B1;
      for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value !== 'function') continue; const f = d.value;
        P[k] = function (...a) { const t = performance.now(), r = f.apply(this, a), q = performance.now() - t; if (q > 150) L.push([k, Math.round(t), Math.round(q), window.__que, (new Error().stack || '').split('\n').slice(2, 6).map(x => x.trim().split(/[ /]/).slice(1).join(' ').slice(-60)).join(' < ')]);
          if (k === 'linkProgram') { const S = this.getAttachedShaders(a[0]).map(x => f2(this, x)), s = S.join(''); G.push({ gl: this, p: a[0], t0: t, n: /#define CABEZA/.test(s) ? (/#define CAB_PIEL/.test(s) ? 'cabeza-piel' : 'cabeza-resto') : /cvHebra/.test(s) ? 'corte' : /caPiel/.test(s) ? 'gente' : 'otro', l: s.length, S }); } return r; }; }
      const f2 = (g, x) => g.getShaderSource(x);
      setInterval(() => { for (const q of G) if (!q.t1) { try { if (!q.gl.getExtension('KHR_parallel_shader_compile') || !q.gl.isProgram(q.p)) q.t1 = -1; else if (q.gl.getProgramParameter(q.p, CS)) q.t1 = performance.now(); } catch (e) { q.t1 = -1; } } }, 100); });
    await p.goto(url + '/?prueba&cabezas', { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForFunction(() => window.__cv);
    const F = await p.evaluate(async () => { window.requestAnimationFrame = () => 0; const N = []; for (const v of ['catalina', 'nacho']) trajePone(iniciarPose(crearCuerpo(v)), 1).then(() => N.push(v + ' ok'), e => N.push(e.message)); window.__N = N;
      const t = performance.now(); while (performance.now() - t < 90000 && ['cabeza-piel', 'cabeza-resto', 'corte'].some(n => !__prog.some(q => q.n === n))) await new Promise(f => setTimeout(f, 300));
      return __prog.map(q => [q.n, ...q.S]); });
    r.hay = F.map(q => q[0] + ' ' + q.length); r.cab = F.map(q => [q[2]?.indexOf('cabLee'), q[2]?.length].join());
    const uno = n => F.find(q => q[0] === n), V = [], sin = (s, ...L) => L.reduce((s, [a, b]) => { if (!s.includes(a)) throw new Error('no está: ' + a); return s.split(a).join(b); }, s);
    const P = uno('cabeza-piel'), R = uno('cabeza-resto'), C = uno('corte'), G = uno('gente');

    V.push(['piel entera', P[1], P[2]]);
    const q = (n, src, ...L) => { try { V.push([n, src[1], sin(src[2], ...L)]); } catch (e) { r[n] = e.message; } };
    q('piel sin caPiel', P, ['caPiel(diffuseColor.rgb,', 'if(false)caPiel(diffuseColor.rgb,']);
    q('piel sin cabPiel', P, ['cabPiel(diffuseColor.rgb,', 'if(false)cabPiel(diffuseColor.rgb,']);
    q('piel sin las dos', P, ['caPiel(diffuseColor.rgb,', 'if(false)caPiel(diffuseColor.rgb,'], ['cabPiel(diffuseColor.rgb,', 'if(false)cabPiel(diffuseColor.rgb,']);
    q('piel sin nacimiento', P, ['if(caRz<.026)', 'if(false)']);
    q('piel sin cabG', P, ['vec2 g=cabG(caF);', 'vec2 g=vec2(0.);']);
    if (R) { V.push(['resto entero', R[1], R[2]]); q('resto sin ojo', R, ['else cabOjo(c,ru,n,M,ve);', '']); }
    if (C) V.push(['corte', C[1], C[2]]); if (G) V.push(['gente de antes', G[1], G[2]]); V.push(['piel entera otra vez', P[1], P[2].replace('void main() {', 'void main() { float otro=1.;')]);
    r.largo = Object.fromEntries(V.map(v => [v[0], v[2].length]));
    r.ms = await p.evaluate(async V => { const g = document.createElement('canvas').getContext('webgl2'), x = g.getExtension('KHR_parallel_shader_compile'), o = {}; g.getExtension('EXT_color_buffer_float');
      for (const [n, v, f] of V) { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); g.attachShader(p, q); } const t = performance.now(); g.linkProgram(p);
        while (x && !g.getProgramParameter(p, x.COMPLETION_STATUS_KHR) && performance.now() - t < 60000) await new Promise(f => setTimeout(f, 20)); const a = performance.now() - t, ok = g.getProgramParameter(p, g.LINK_STATUS); o[n] = [Math.round(a), Math.round(performance.now() - t), ok ? 'bien' : String(g.getProgramInfoLog(p)).slice(0, 200)]; }
      return o; }, V);
    r.juego = await p.evaluate(() => __prog.map(q => [q.n, q.l, Math.round(q.t0), q.t1 ? Math.round(q.t1 - q.t0) : '-'].join(' ')));
  } catch (e) { r.error = e.message.slice(0, 500); }
  console.log(JSON.stringify(r, null, 1)); await b.close(); process.exit(0);
})();
