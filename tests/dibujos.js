// Cuánto pide dibujar el Maipú real en cuatro lugares: llamadas, triángulos y memoria, y qué materiales y objetos las piden. Cuenta, no mide tiempo ni saca fotos.
// Uso: node tests/dibujos.js [lugar...]   (plaza, pm01, templo, calle; ventana chica: las cuentas son las mismas que en 2K). Falla si un lugar se pasa de su tope
"use strict";
const { chromium } = require('playwright');
const path = require('path');
// lo más que puede pedir cada lugar, vista y sombra. Son 10 ms por cuadro para los 100 fps que pidió Matías: si una pieza nueva se pasa, se junta con juntarGrupo (js/mundo/lotes-juntos.js), no se sube el tope
const TOPE = { plaza: 500, calle: 660, templo: 290, pm01: 440 };
const LUGARES = { plaza: [92, -20, 0], calle: [-81, 40, 0.8], templo: [-560, 20, Math.PI / 2], pm01: null };
let igual = null;
const pide = process.argv.slice(2);
const t0 = Date.now(), paso = t => console.error(((Date.now() - t0) / 1000).toFixed(1) + ' s · ' + t);
// la misma imagen quieta dibujada como antes y como ahora: sombra guardada contra sombra completa, y lentes con transmission contra los del juego
function compara() {
  const W = 640, H = 360, rt = new THREE.WebGLRenderTarget(W, H), cam = camera.clone(), foto = () => { renderer.setRenderTarget(rt); renderer.render(scene, cam); const d = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, d); renderer.setRenderTarget(null); return d; };
  const dif = (a, b) => { let n = 0, s = 0, peor = 0; for (let i = 0; i < a.length; i += 4) { const q = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (q) { n++; s += q; peor = Math.max(peor, q); } } return { puntos: n, media: n ? +(s / n).toFixed(2) : 0, peor }; };
  const R = {}; cam.updateMatrixWorld(); SOMBRAS.clave = LEJOS.clave = ''; foto(); // la sombra guardada se hizo sin pintar
  const a = foto(); SOMBRAS.activa = false; const b = foto(); sunL.castShadow = false; const nada = foto(); sunL.castShadow = true; SOMBRAS.activa = true; foto(); const c = foto();
  R.sombra = dif(a, b); R.sombraVuelta = dif(a, c); R.sombraSeNota = dif(b, nada);
  let cr = null, malla = null; player.traverse(o => { if (Array.isArray(o.material)) { cr = o.material[1]; malla = o; } });
  if (cr) { const g = malla.geometry.groups[1], v = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3(); player.updateMatrixWorld(true);
    for (let i = g.start; i < g.start + g.count; i++) n.add(malla.getVertexPosition(malla.geometry.index.getX(i), v).applyMatrix4(malla.matrixWorld)); n.divideScalar(g.count);
    let mejor = null; for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4; cam.position.set(n.x + Math.sin(t) * 0.45, n.y + 0.03, n.z + Math.cos(t) * 0.45); cam.lookAt(n); cam.updateMatrixWorld();
      const nuevo = foto(), ant = cr.clone(); ant.onBeforeCompile = () => {}; ant.customProgramCacheKey = () => 'antes'; ant.blending = THREE.NormalBlending; ant.transmission = PGLB.cristal.paso; malla.material = [malla.material[0], ant]; const viejo = foto();
      malla.material = [malla.material[0], new THREE.MeshBasicMaterial({ visible: false })]; const sin = foto(); malla.material = [malla.material[0], cr]; ant.dispose();
      const d = { lente: dif(viejo, sin).puntos, ...dif(viejo, nuevo) }; if (!mejor || d.lente > mejor.lente) mejor = d; }
    R.lentes = mejor; }
  rt.dispose(); return R;
}
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/\.(mp3|ogg|wav|m4a|webm)$/.test(m.location().url)) errs.push(m.text() + ' ' + m.location().url); }); // los audios no están en GitHub
  // contar no necesita pintar: así corre igual de rápido sin tarjeta de video. Solo pinta para comparar imágenes
  await p.addInitScript(() => { window.__mudo = true; const G = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) { const o = G[k]; G[k] = function () { if (!window.__mudo) o.apply(this, arguments); }; }
    const e = G.getExtension; G.getExtension = function (n) { const x = e.call(this, n); if (n === 'WEBGL_multi_draw' && x && !x.__mudo) { x.__mudo = true; for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL']) { const o = x[k].bind(x); x[k] = (...a) => { if (!window.__mudo) o(...a); }; } } return x; }; });
  try {
    await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?solo&prueba=real&intro=no', { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 75000, polling: 250 }); paso('código cargado');
    await p.evaluate(() => { $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started, null, { timeout: 10000, polling: 250 });
    await p.evaluate(() => {
      const r = __cv.renderer, o = r.renderBufferDirect; window.__d = null;
      r.renderBufferDirect = function (cam, esc, geo, mat, obj, gr) {
        const c0 = r.info.render.calls, r1 = o.apply(this, arguments);
        if (__d && mat !== qMesh.material && r.info.render.calls > c0) {
          const paso = cam === sunL.shadow.camera ? 'sombra' : 'vista', q = __d[paso] || (__d[paso] = { ll: 0, tri: 0, por: {} });
          const n = Math.min(gr ? gr.count : Infinity, geo.drawRange.count, geo.index ? geo.index.count : geo.attributes.position.count) / 3 * (obj.isInstancedMesh ? obj.count : 1);
          let raiz = obj; while (raiz.parent && raiz.parent.parent) raiz = raiz.parent;
          const k = (obj.name || obj.userData.ch || raiz.name || obj.type) + ' · ' + (obj.material.name || obj.material.type || 'varios') + (obj.isInstancedMesh ? ' · inst' : '');
          const e = q.por[k] || (q.por[k] = [0, 0]); q.ll++; q.tri += n; e[0]++; e[1] += n;
        }
        return r1;
      };
    });
    paso('mapa listo'); await p.waitForFunction(() => PREP.mundo === 2, null, { timeout: 90000, polling: 500 }); const R = {};
    for (const k of Object.keys(LUGARES).filter(k => !pide.length || pide.includes(k))) {
      await p.evaluate(([k, l]) => {
        if (k === 'pm01') { escenas.enterMetro('base', true); return; }
        const s = __cv.st; s.x = l[0]; s.z = l[1]; s.y = groundYAt(l[0], l[1], 3) + 0.2; s.vx = s.vy = s.vz = 0; s.hp = 999; __cv.cam.fx = l[0]; __cv.cam.fz = l[1]; __cv.cam.yaw = l[2]; __cv.cam.pitch = 0.15;
      }, [k, LUGARES[k]]);
      await p.waitForFunction(() => !AQQ.length && !AQCUR, null, { timeout: 90000 }); await p.waitForTimeout(3000);
      R[k] = await p.evaluate(() => new Promise(fin => {
        const N = 10; let i = -15; const f = () => {
          if (i === 0) window.__d = {};
          if (i++ < N) return requestAnimationFrame(f);
          const d = window.__d, m = renderer.info.memory, s = {}; window.__d = null;
          for (const q in d) s[q] = { llamadas: Math.round(d[q].ll / N), triangulos: Math.round(d[q].tri / N),
            mayores: Object.entries(d[q].por).sort((a, b) => b[1][0] - a[1][0]).slice(0, 25).map(([n, e]) => Math.round(e[0] / N) + ' ll · ' + Math.round(e[1] / N) + ' tri · ' + n) };
          if (window.gc) gc();
          fin({ ...s, lugar: [st.x, st.y, st.z].map(Math.round), geometrias: m.geometries, texturas: m.textures, programas: renderer.info.programs.length, heapMB: Math.round(performance.memory.usedJSHeapSize / 1048576) });
        }; requestAnimationFrame(f);
      })); paso(k);
      const van = (R[k].vista?.llamadas || 0) + (R[k].sombra?.llamadas || 0); if (van > TOPE[k]) errs.push(`${k}: ${van} órdenes de dibujo por cuadro y el tope es ${TOPE[k]}`);
      if (k === 'plaza') { await p.evaluate(() => { window.__mudo = false; }); igual = await p.evaluate(compara); await p.evaluate(() => { window.__mudo = true; }); }
    }
    console.log(JSON.stringify(R, null, 1));
    if (!pide.length || pide.includes('plaza')) console.log(JSON.stringify(igual));
  } catch (e) { errs.push(e.message); }
  console.log(errs.join('\n') || 'sin errores'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
