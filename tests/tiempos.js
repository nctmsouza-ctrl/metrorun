// Cuánto demora cada parte del cuadro en la tarjeta gráfica y en el procesador, en el Maipú real. Solo sirve en un PC con tarjeta; no saca fotos.
// Uso: node tests/tiempos.js [lugar...] [--pruebas] [--perfil] [--chica]
//   lugares: plaza, porton (la explanada, de noche), calle (5 de Abril), chacabuco, templo, pm01, noche (la plaza a las 23) · --pruebas: apaga las partes de a una y dice cuánto baja la escena
//   --prof: compara formatos de profundidad con suavizado: cuánto demoran y si la imagen queda igual
//   --tirones: 20 s por lugar; cuántos cuadros se demoran y qué pasaba en los peores · --alterna: con y sin lotes juntos, turnándose sobre la misma escena
//   --perfil: qué funciones ocupan el procesador · --chica: 640×360, para revisar que la prueba corra
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs'), { execSync } = require('child_process');
const dir = path.resolve(__dirname, '..'), args = process.argv.slice(2), va = k => args.includes('--' + k);
const LUGARES = { plaza: [92, -20, 0, 13], porton: [68, -42, 0, 21], calle: [-237, -40, -1.835, 13], chacabuco: [-15, -169, 1.504, 13], templo: [-560, 20, Math.PI / 2, 13], noche: [92, -20, 0, 23], pm01: null };
const pide = args.filter(k => k in LUGARES), t0 = Date.now(), paso = t => console.error(((Date.now() - t0) / 1000).toFixed(1) + ' s · ' + t);
// bota de la tarjeta las imágenes que solo usan piezas escondidas (las pesadillas que no están, la calle desde PM-01): dice si lo que frena es la memoria de video. Al volver a verse se suben solas
const SUELTA = `(()=>{const V=new Set(),E=new Set(),ahora=escenas.renderScene||scene,ve=(o,v,S)=>{v=v&&o.visible&&!(o.isInstancedMesh&&!o.count);for(const m of [].concat(o.material||[]))for(const k in m)if(m[k]&&m[k].isTexture)(v?V:E).add(m[k]);for(const h of o.children)ve(h,v);};for(const S of new Set([scene,escenas.metroScene]))if(S)ve(S,S===ahora);const F=new Set([...V].map(t=>t.source));for(const t of E)if(!V.has(t)&&!F.has(t.source)&&!t.isRenderTargetTexture)t.dispose();})()`;
const PONE_MARCA = `if(!PROF.L.length){profJunta(escenas.metroScene.children.find(o=>o.children.length>200),(()=>{const L=[];escenas.metroScene.traverse(o=>{if(o.name==="unida"&&profSirve(o))L.push(o);});return L;})());for(const m of [...BATM,...ALODM])if(m.parent===scene&&profSirve(m))profMarca(m);}for(const q of PROF.L)q.layers.set(0)`;
const PLAZO = +process.env.PLAZO || 90000, tarjeta = () => { try { return execSync('nvidia-smi --query-gpu=utilization.gpu,clocks.gr,memory.used,memory.total,power.draw --format=csv,noheader', { encoding: 'utf8' }).trim(); } catch (e) { return 'sin nvidia-smi'; } };
(async () => {
  console.log('tarjeta antes de partir (uso, reloj, memoria): ' + tarjeta());
  const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: va('chica') ? { width: 640, height: 360 } : { width: 2560, height: 1440 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load') || /THREE\.WebGLProgram|GL_INVALID/.test(m.text())) errs.push(m.text().slice(0, 600)); });
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
  await new Promise(r => s.once('listening', r));
  await p.addInitScript(() => { const o = window.requestAnimationFrame; window.requestAnimationFrame = f => o.call(window, t => { const a = performance.now(); f(t); window.__js = (window.__js || 0) + performance.now() - a; }); });
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=real&intro=no`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: PLAZO, polling: 250 }); paso('código cargado');
    await p.evaluate(() => { setQuality('alto'); $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started, null, { timeout: PLAZO, polling: 250 });
    console.log(await p.evaluate(() => {
      const gl = renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), inf = gl.getExtension('WEBGL_debug_renderer_info');
      // un reloj por parte. No se pueden anidar: la sombra corta el de la escena y lo retoma
      const M = window.__m = { on: false, s: {}, cola: [], act: null, cuadros: 0, ext: !!ext };
      const abre = k => { if (!M.on || !ext) return; const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); M.act = { q, k }; }, cierra = () => { if (!M.act) return; gl.endQuery(ext.TIME_ELAPSED_EXT); M.cola.push(M.act); M.act = null; };
      M.lee = () => { M.cola = M.cola.filter(({ q, k }) => { if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return true; if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) M.s[k] = (M.s[k] || 0) + gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); return false; }); };
      const NOM = new Map([[matAO, 'contacto'], [matAire, 'aire'], [matAOBlur, 'limpieza'], [matBright, 'brillo'], [matBlur, 'brillo'], [matFinal, 'final'], [matFXAA, 'bordes']]);
      const dib = renderer.render; renderer.render = function (e, c) { const mio = !M.act; if (mio) abre(e === qScene ? NOM.get(qMesh.material) || 'otra' : 'escena'); dib.call(this, e, c); if (mio && M.on && e !== qScene) M.dib = (M.dib || 0) + this.info.render.calls; if (mio) cierra(); };
      const som = renderer.shadowMap.render; renderer.shadowMap.render = function (...a) { const k = M.act && M.act.k; if (k) { cierra(); abre('sombra'); } som.apply(this, a); if (k) { cierra(); abre(k); } };
      const post = renderPost; renderPost = dt => { const a = performance.now(); post(dt); M.post = (M.post || 0) + performance.now() - a; if (M.on) M.cuadros++; if (ext) M.lee(); };
      M.mide = ms => new Promise(fin => { M.s = {}; M.cuadros = 0; M.on = false; setTimeout(() => { M.on = true; M.s = {}; M.cuadros = 0; M.post = 0; M.dib = 0; window.__js = 0; const a = performance.now(), dts = []; let u = a; const f = t => { dts.push(t - u); u = t; if (performance.now() - a < ms) return requestAnimationFrame(f);
          M.on = false; const n = M.cuadros, js = window.__js, po = M.post, T = performance.now() - a; const espera = () => { M.lee(); if (M.cola.length && performance.now() - a < ms + 3000) return setTimeout(espera, 20);
            const r = { fps: +(n / T * 1000).toFixed(1), dibujos: Math.round(M.dib / n) }; let g = 0; for (const k in M.s) { r[k] = +(M.s[k] / n).toFixed(2); g += M.s[k] / n; } dts.sort((x, y) => x - y); fin({ ...r, TARJETA: +g.toFixed(2), PROCESADOR: +(js / n).toFixed(2), deEsoDibujar: +(po / n).toFixed(2), peor1: +dts[Math.floor(dts.length * 0.99)].toFixed(1) }); }; espera(); }; requestAnimationFrame(f); }, 700); });
      return (inf ? gl.getParameter(inf.UNMASKED_RENDERER_WEBGL) : '?') + ' · ' + RW + '×' + RH + ' · calidad ' + QUAL + ' · reloj ' + !!ext;
    }));
    paso('mapa listo'); await p.waitForFunction(() => typeof PREP === 'undefined' || PREP.mundo === 2, null, { timeout: PLAZO, polling: 500 }).catch(() => paso('la ciudad no terminó de prepararse')); await p.waitForTimeout(12000);
    for (const k of pide.length ? pide : Object.keys(LUGARES)) {
      await p.evaluate(([k, l]) => { if (k === 'pm01') { escenas.enterMetro('base', true); return; }
        CICLO.ponerHora(l[3]); const s = __cv.st; s.x = l[0]; s.z = l[1]; s.y = groundYAt(l[0], l[1], 3) + 0.2; s.vx = s.vy = s.vz = 0; s.hp = 1e6; __cv.cam.fx = l[0]; __cv.cam.fz = l[1]; __cv.cam.yaw = l[2]; __cv.cam.pitch = 0.15; }, [k, LUGARES[k]]);
      await p.waitForFunction(() => !AQQ.length && !AQCUR, null, { timeout: PLAZO }); await p.waitForTimeout(12000);
      const ms = va('chica') ? 1500 : 3000, mide = () => p.evaluate(ms => __m.mide(ms), ms), base = await mide(), otra = await mide();
      console.log('\n' + k + ' ' + JSON.stringify(base) + '\n  otra vez ' + JSON.stringify(otra) + '\n  tarjeta ahora: ' + tarjeta() + ' · luces que alumbran ' + await p.evaluate(() => { let n = 0; ((escenas.renderScene) || scene).traverse(o => { if (o.isPointLight && o.visible) n++; }); return n; }));
      if (va('prof')) { await p.evaluate(() => { window.__rp = resizePost; window.__v = null; resizePost = () => { __rp(); if (__v) { rtS.stencilBuffer = __v[0]; rtS.resolveStencilBuffer = __v[1]; rtS.depthTexture.format = THREE[__v[2]]; rtS.depthTexture.type = THREE[__v[3]]; } }; paused = true;
          // el mismo cuadro quieto (sin avanzar el tiempo), leído antes del último paso
          window.__foto = () => { for (let i = 0; i < 3; i++) renderPost(0); const d = new Uint8Array(RW * RH * 4); renderer.readRenderTargetPixels(rtC, 0, 0, RW, RH, d); return d; }; });
        const V = [['antes: 24 bits con stencil', [true, true, 'DepthStencilFormat', 'UnsignedInt248Type']], ['24 con stencil sin bajarlo', [true, false, 'DepthStencilFormat', 'UnsignedInt248Type']], ['24 sin stencil (el del juego)', [false, false, 'DepthFormat', 'UnsignedIntType']], ['32 sin stencil', [false, false, 'DepthFormat', 'FloatType']]];
        // todas las fotos seguidas, sin que el juego avance entre una y otra
        const D = await p.evaluate(V => { let ref = null; return [V[0], ...V].map(v => { __v = v; resizePost(); const f = __foto(); if (!ref) { ref = f; return ''; } let n = 0, m = 0, g = 0; for (let i = 0; i < f.length; i++) { const q = Math.abs(f[i] - ref[i]); if (q) { n++; if (q > 8) g++; if (q > m) m = q; } } return 'valores distintos ' + (n / f.length * 100).toFixed(4) + ' %, mayor ' + m + ', de más de 8: ' + g; }).slice(1); }, V.map(v => v[1]));
        for (let i = 0; i < V.length; i++) { await p.evaluate(v => { __v = v; resizePost(); }, V[i][1]); const r = await mide(); console.log('  ' + V[i][0].padEnd(30) + 'escena ' + r.escena + '  TARJETA ' + r.TARJETA + '  procesador ' + r.PROCESADOR + '  fps ' + r.fps + '  · ' + D[i]); }
        await p.evaluate(() => { __v = null; resizePost = __rp; resizePost(); paused = false; }); }
      if (va('pruebas')) for (const [nom, pon, saca] of [
        ['sin rebote', 'window.__r=rebotePrepara;rebotePrepara=(a,b)=>{__r(a,b);RBU.rbP.value.set(0,0,0,0);}', 'rebotePrepara=__r'],
        ['suavizado 2 en vez de 4', 'CONFIG.mundo.calidades.alto.muestras=2;resizePost()', 'CONFIG.mundo.calidades.alto.muestras=4;resizePost()'],
        ['sin suavizado', 'CONFIG.mundo.calidades.alto.muestras=0;resizePost()', 'CONFIG.mundo.calidades.alto.muestras=4;resizePost()'],
        ['mitad de puntos', 'setRes(RW/2,RH/2)', 'ajustarRes()'],
        ['sin sombras que se mueven', 'window.__c=[];scene.traverse(o=>{if(o.castShadow&&!o.isLight&&!SOMBRAS.fijas.includes(o)){__c.push(o);o.castShadow=false;}})', 'for(const o of __c)o.castShadow=true'],
        ['sin transparentes', 'window.__c=[];(escenas.renderScene||scene).traverse(o=>{if(o.visible&&o.material&&[].concat(o.material)[0].transparent){__c.push(o);o.layers.disableAll();}})', 'for(const o of __c)o.layers.set(0)'],
        ['todo de un color', '(escenas.renderScene||scene).overrideMaterial=window.__o=window.__o||new THREE.MeshBasicMaterial()', '(escenas.renderScene||scene).overrideMaterial=null'],
        ['lo de más cerca primero', 'renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id)', 'renderer.setOpaqueSort(null)'],
        ['otra vez normal', '0', '0'],
        ['marca de profundidad', PONE_MARCA, 'for(const q of PROF.L)q.layers.disableAll()'],
        ['otra vez normal', '0', '0'],
        ['marca otra vez', PONE_MARCA, 'for(const q of PROF.L)q.layers.disableAll()'],
        ['otra vez normal', '0', '0'],
        ['suelta lo que no se ve', SUELTA, '0'],
        ['suelta, otra vez', '0', '0']]) {
        await p.evaluate(pon); const r = await mide(); await p.evaluate(saca); console.log('  ' + nom.padEnd(28) + 'escena ' + r.escena + '  sombra ' + r.sombra + '  TARJETA ' + r.TARJETA + '  fps ' + r.fps + '  peor1 ' + r.peor1 + (nom.startsWith('suelta') ? '  ' + tarjeta() : '')); }
      if (va('tirones')) console.log('  tirones ' + JSON.stringify(await p.evaluate(() => new Promise(fin => {
        const F = [], a = performance.now(), i = renderer.info, foto = () => ({ js: window.__js, po: __m.post, so: SOMBRAS.clave, le: LEJOS.clave, me: performance.memory ? performance.memory.usedJSHeapSize : 0, pr: i.programs.length, tx: i.memory.textures, ge: i.memory.geometries, aq: AQQ.length + (AQCUR ? 1 : 0), en: enemies.length });
        let u = a, x = foto(); const f = t => { const y = foto(), d = performance.now() - u; u += d;
          F.push({ d: +d.toFixed(1), seg: +((u - a) / 1000).toFixed(1), js: +(y.js - x.js).toFixed(1), dibujar: +(y.po - x.po).toFixed(1), sombra: y.so !== x.so, sombraLejos: y.le !== x.le, basuraMB: +((x.me - y.me) / 1048576).toFixed(1), programas: y.pr - x.pr, texturas: y.tx - x.tx, geometrias: y.ge - x.ge, interior: y.aq, enemigos: y.en - x.en }); x = y;
          if (u - a < 20000) return requestAnimationFrame(f); const o = F.slice(1).sort((p, q) => q.d - p.d), v = k => o[Math.floor(o.length * k)].d; fin({ fps: +(F.length / 20).toFixed(1), mediana: v(0.5), peor1: v(0.01), mas33: o.filter(q => q.d > 33).length, mas50: o.filter(q => q.d > 50).length, peores: o.slice(0, 10) }); };
        requestAnimationFrame(f); }))).replace(/\},\{/g, '},\n    {'));
      if (va('alterna')) { const R = { con: [], sin: [] }; await p.evaluate(() => { window.__l = [...BATM, ...ALODM].filter(m => m.cvLote).map(m => [m, m.cvLote]); });
        for (let i = 0; i < 12; i++) { const c = i % 4 === 0 || i % 4 === 3; await p.evaluate(c => { for (const [m, k] of __l) m.cvLote = c ? k : undefined; }, c); R[c ? 'con' : 'sin'].push(await mide()); } await p.evaluate(() => { for (const [m, k] of __l) m.cvLote = k; });
        for (const k in R) { const q = c => R[k].map(r => r[c]).sort((x, y) => x - y), md = c => { const v = q(c); return ((v[2] + v[3]) / 2).toFixed(2); }; console.log('  ' + k + ' lotes juntos: fps ' + md('fps') + ' (' + q('fps').join(' ') + ') · procesador ' + md('PROCESADOR') + ' · dibujar ' + md('deEsoDibujar') + ' · tarjeta ' + md('TARJETA') + ' · peor1 ' + q('peor1').join(' ')); } }
      if (va('perfil')) { const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 }); await c.send('Profiler.start'); await p.waitForTimeout(4000); const { profile: P } = await c.send('Profiler.stop');
        const N = new Map(P.nodes.map(n => [n.id, n])), pad = new Map(), so = new Map(), tot = new Map(); for (const n of P.nodes) for (const h of n.children || []) pad.set(h, n.id); let suma = 0;
        const nom = n => (n.callFrame.functionName || '(sin nombre)') + ' ' + n.callFrame.url.split('/').pop() + ':' + (n.callFrame.lineNumber + 1);
        P.samples.forEach((id, i) => { const d = P.timeDeltas[i] / 1000; suma += d; const v = new Set(); let n = id; so.set(nom(N.get(id)), (so.get(nom(N.get(id))) || 0) + d); while (n) { const k = nom(N.get(n)); if (!v.has(k)) { v.add(k); tot.set(k, (tot.get(k) || 0) + d); } n = pad.get(n); } });
        const top = (M, n) => [...M].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, d]) => '    ' + (d / suma * 100).toFixed(1).padStart(5) + ' %  ' + k).join('\n'); console.log('  solas:\n' + top(so, 22) + '\n  con lo que llaman:\n' + top(tot, 45)); }
      paso(k);
    }
  } catch (e) { errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'sin errores'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
