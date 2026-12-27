// Diagnóstico pasajero (no va a main): ¿qué hace caer la tarjeta al empezar la cinemática? Uso: node tests/diag-blanco.js http://localhost:3055 [variante…]
process.env.DEBUG = 'pw:browser';
const lineas = []; const w0 = process.stderr.write.bind(process.stderr); process.stderr.write = (t, ...r) => { const s = String(t); for (const l of s.split('\n')) if (/gpu|exit_code|watchdog|d3d|angle|device|context/i.test(l) && !/--use-angle|<launching>/.test(l)) lineas.push(l.replace(/\x1b\[[0-9;]*m/g, '').slice(0, 1500)); return true; };
const { chromium } = require('playwright');
const PIEL = 'void cabPiel(inout vec3 c,inout vec3 n,vec3 vp){', RESTO = 'bool cabResto(inout vec3 c,inout float ru,inout vec3 n,mat3 M,vec3 ve){', OJO = 'void cabOjo(inout vec3 c,inout float ru,inout vec3 n,mat3 M,vec3 ve){';
const V = { base: [], sinCabezas: [['function cabezaPone(g,id){', 'return;']], sinArboles: [['function arbolesPlanta(){', 'return;']], sinVigilante: [],
  dibujo: [], // tras cada dibujo nuevo espera a la tarjeta y pregunta si se cayó: dice cuál fue
  sinPiel: [[PIEL, 'return;']], sinResto: [[RESTO, 'return false;']], sinOjo: [[OJO, 'return;']], sinRelieve: [['vec2 cabG(vec2 u){', 'return vec2(0.);']],
  sinFragmento: [[PIEL, 'return;'], [RESTO, 'return false;']], sinVertice: [['if(cvCara.w>2.5){', 'if(cvCara.w<-9.)']], sinTodoGLSL: [[PIEL, 'return;'], [RESTO, 'return false;'], ['if(cvCara.w>2.5){', 'if(cvCara.w<-9.)']],
  sinFlat: 'flat' };
(async () => {
  const [url, ...quiere] = process.argv.slice(2).filter(a => a !== '--cabezas');
  for (const v of quiere.length ? quiere : Object.keys(V)) {
    lineas.length = 0; const args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-logging=stderr']; if (v === 'sinVigilante') args.push('--disable-gpu-watchdog');
    const b = await chromium.launch({ args }); const r = { v }; let puestos = 0;
    try {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.setDefaultTimeout(90000);
      await p.route('**/js/parte-*.js*', async k => { const q = await k.fetch(); let t = await q.text(); if (V[v] === 'flat') { const n = t.split('flat varying vec3 ojU').length - 1; puestos += n; t = t.replaceAll('flat varying vec3 ojU', 'varying vec3 ojU'); }
        else for (const [a, c] of V[v]) if (t.includes(a)) { t = t.replace(a, () => a.startsWith('if(') ? c + '{' : a + c); puestos++; } await k.fulfill({ response: q, body: t }); });
      await p.goto(url + '/?solo&hora=12' + (process.argv.includes('--cabezas') ? '&cabezas' : ''), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'));
      r.gpu = await p.evaluate(mira => { window.__p = []; window.__cul = null;
        if (mira) { const G = renderer.getContext(), o0 = renderer.renderBufferDirect, ya = new Set(), ult = []; renderer.renderBufferDirect = function (c, s, g, m, o) {
          if (__cul || INT.p.fase !== 2) return o0.apply(this, arguments); const rt = renderer.getRenderTarget(), k = m.uuid + g.uuid + (rt ? rt.uuid : ''), r = o0.apply(this, arguments); if (ya.has(k)) return r; ya.add(k);
          const a = g.attributes, n = { o: o.name, tipo: o.type, padre: o.parent && o.parent.name, m: m.type + ' ' + m.name, cabeza: !!(g.userData && g.userData.cabeza), pelo: !!o.userData.pelo, n: a.position && a.position.count, idx: g.index && g.index.count, rt: rt && [rt.width, rt.height, rt.samples], at: Object.keys(a).join(), lod: g.userData && g.userData.lodG ? g.userData.lodG.indexOf(g) : null, clave: (renderer.properties && renderer.properties.get(m).currentProgram || {}).name };
          ult.push(n); if (ult.length > 5) ult.shift(); G.finish(); const e = G.getError(); if (e === 37442 || G.isContextLost()) __cul = { e, vistos: ya.size, n, ult: ult.slice(0, -1) }; else if (e) (window.__er = window.__er || []).push([e, n.m, n.o]); return r; }; } const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); canvas.addEventListener('webglcontextlost', () => __p.push('PERDIDO fase ' + INT.p.fase + ' t ' + INT.t.toFixed(1)));
        window.__peor = 0; let a = performance.now(); (function f() { const n = performance.now(); __peor = Math.max(__peor, n - a); a = n; requestAnimationFrame(f); })();
        document.getElementById('irSolo').click(); document.getElementById('eligeEntrar').click(); return g.getParameter(x.UNMASKED_RENDERER_WEBGL); }, v === 'dibujo');
      r.cambios = puestos; const t0 = Date.now();
      await p.waitForFunction(() => __p.length || INT.p.fase === 2 && INT.t > 4, null, { timeout: 60000 }).catch(() => { r.plazo = true; });
      Object.assign(r, await p.evaluate(() => ({ culpable: window.__cul, errores: (window.__er || []).slice(0, 5), perdido: __p, fase: INT.p.fase, t: +INT.t.toFixed(1), peorCuadroMs: Math.round(__peor), cabezas: Object.values(TRAJE.geo).filter(g => g.userData?.cabeza).length, arboles: !!(typeof ARB !== 'undefined' && ARB.m) })), { seg: (Date.now() - t0) / 1000 });
    } catch (e) { r.error = e.message.slice(0, 300); }
    r.navegador = lineas.filter(l => !/GL_CONTEXT_LOST_KHR/.test(l)).slice(-10); console.log(JSON.stringify(r, null, 1)); await b.close().catch(() => {});
  }
  process.exit(0);
})();
