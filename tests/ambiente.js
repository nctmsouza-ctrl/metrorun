// Ambiente vivo con números y sin fotos: cables que se mecen, ceniza y papeles que no entran bajo techo, y charcos que salpican y ondean. En la plaza real, de día.
// Uso: node tests/ambiente.js (1 min)
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const dir = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load') || /cambió el shader|THREE\.WebGLProgram|GL_INVALID/.test(m.text())) errs.push(m.text().slice(0, 900)); });
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r));
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=real&intro=no&hora=12`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 240000, polling: 250 });
    await p.evaluate(() => { $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started && CENIZA.m, null, { timeout: 60000, polling: 250 });
    const R = await p.evaluate(() => {
      paused = true; const R = {}, W = 480, H = 270, rt = new THREE.WebGLRenderTarget(W, H), cam = camera.clone(), T = WIND_U.uTime; cam.layers.enableAll();
      // dibuja solo lo que se le pide, sobre un fondo de color; devuelve los puntos
      const foto = (ms, bg = 0xff00ff) => { const vis = [], todo = scene.children.slice(), fondo = scene.background, niebla = scene.fog; for (const o of todo) { vis.push(o.visible); if (!o.isLight && !ms.includes(o)) o.visible = false; } for (const m of ms) m.visible = true;
        scene.background = new THREE.Color(bg); scene.fog = null; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); const d = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, d); renderer.setRenderTarget(null);
        todo.forEach((o, i) => o.visible = vis[i]); scene.background = fondo; scene.fog = niebla; renderer.shadowMap.autoUpdate = true; return d; };
      const dif = (a, b, u = 12) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > u) n++; return n; };
      const mallas = m => { const l = []; scene.traverse(o => { if (o.isMesh && o.material === m) l.push(o); }); return l; }, mira = (a, c) => { cam.position.set(...a); cam.lookAt(...c); cam.updateMatrixWorld(true); };
      const vacio = foto([]);
      // 1. cables: el más largo de cerca se mueve al pasar el tiempo; con la perilla en 0 queda quieto; las puntas no pesan nada
      { const C = mallas(MATB.PZ_CAB); let mejor = null, punta = 1; for (const m of C) { const P = m.geometry.attributes.position, U = m.geometry.attributes.uv; const I = m.geometry.index, D = m.geometry.drawRange, fin = Math.min(I.count, D.start + D.count); for (let k = D.start; k < fin; k++) { const i = I.getX(k), w = U.getX(i); // solo los puntos de este lote: comparte búfer con los demás (juntarBufer)
          punta = Math.min(punta, w % 1); if (!mejor || w > mejor.w && P.getY(i) > 2.5) mejor = { w, m, q: [P.getX(i), P.getY(i), P.getZ(i)] }; } }
        const q = mejor.q; mira([q[0] + 2, q[1] - 0.6, q[2] + 2], q); T.value = 40; const a = foto([mejor.m]); T.value = 41.3; const c = foto([mejor.m]); R.cables = C.length; R.cable = dif(a, vacio); R.cableSeMueve = dif(a, c); R.punta = +punta.toFixed(3); }
      // 2. un charco a cielo abierto, lejos de murallas
      let mejor = null; for (const l of AGUA.G.values()) for (const c of l) { const y = comSuelo(c.x, c.z); if (Math.abs(y) > 0.4 || Math.min(c.a, c.b) < 0.3 || techoAlto(c.x, c.z) > y + 0.4) continue; const d = Math.hypot(c.x, c.z); if (!mejor || d < mejor.d) mejor = { c, y, d }; } const { c, y } = mejor;
      const ve = (dx = 0) => { camera.position.set(c.x + dx, y + 1.7, c.z + 4); }, paso = n => { for (let i = 0; i < n; i++) { T.value += 0.033; updCenizaPapeles(0.033); } }; ve(); Object.assign(st, { x: c.x, y, z: c.z, vx: 0, vz: 0 }); paso(60);
      // 3. ceniza: se ve a cielo abierto, cae, y bajo techo no hay ninguna
      { mira([camera.position.x, camera.position.y, camera.position.z], [c.x, y + 1.5, c.z - 10]); const a = foto([CENIZA.m]); T.value += 0.2; CENIZA.U.uDer.value.y -= 0.1; const e = foto([CENIZA.m]), A = TECHO.A.slice(); TECHO.A.fill(999); TECHO.tex.needsUpdate = true; const t = foto([CENIZA.m]); TECHO.A.set(A); TECHO.tex.needsUpdate = true; R.ceniza = dif(a, vacio); R.cenizaSeMueve = dif(a, e); R.cenizaBajoTecho = dif(t, vacio); R.faltanMirar = A.filter(v => v >= 900).length; }
      // 4. papeles: un minuto y medio de viento. Ninguno se pierde, ni flota sin volar, ni queda dentro de un muro
      { let raro = 0, dentro = 0, flota = 0, n = 0, vuelan = 0, m = 0; const X = PAPEL.L.map(p => [p.x, p.z]); for (let k = 0; k < 270; k++) { paso(10); for (const p of PAPEL.L) { if (!p.hay) continue; n++; if (!Number.isFinite(p.x + p.y + p.z + p.a + p.b + p.c + p.al)) raro++; if (p.vuela) vuelan++; else if (Math.abs(p.y - papelPiso(p.x, p.z, p.y)) > 0.05) flota++; for (const b of qBoxes(p.x, p.x, p.z, p.z)) if (p.x > b.x0 + 0.02 && p.x < b.x1 - 0.02 && p.z > b.z0 + 0.02 && p.z < b.z1 - 0.02 && p.y > b.y0 && p.y < b.y1 - 0.2) { dentro++; break; } } }
        PAPEL.L.forEach((p, i) => { if (Math.hypot(p.x - X[i][0], p.z - X[i][1]) > 0.5) m++; }); R.papeles = { n: PAPEL.L.filter(p => p.hay).length, raro, dentro: +(dentro / n * 100).toFixed(2), flota: +(flota / n * 100).toFixed(2), vuelan: +(vuelan / n * 100).toFixed(1), semovieron: m }; }
      { const p = PAPEL.L.find(p => p.hay && !p.vuela); p.seco = 0; papelEmpuja(p.x + 0.3, p.y, p.z, 6, 0); R.empuja = p.vuela; }
      // 5. pisar el charco: salpica, ondea y no salpica al lado ni en el aire
      { parts.forEach(p => p.on = false); const n = () => parts.filter(p => p.on && p.tipo === SALPICA).length, q = CHARCO.n; R.seco = charcoPie(c.x + c.ux * (c.a + 1), y + 3, c.z, 3, 0, 1) || n() > 0;
        const G = mallas(MATB.PZ_AGU); AGUA.lluvia.value = 0; for (const o of AGUA.ondas.value) o.w = 0; mira([c.x, y + 1.1, c.z + 1.2], [c.x, y, c.z]); const a = foto(G); R.pisa = charcoPie(c.x, y, c.z, 3, 0, 1); R.gotas = n(); for (let i = 0; i < 4; i++) aguaPaso(0.05, false); const e = foto(G); R.agua = dif(a, vacio); R.onda = dif(a, e, 6);
        AGUA.lluvia.value = 1; for (const o of AGUA.ondas.value) o.w = 0; R.lluvia = dif(a, foto(G), 6); for (let i = 0; i < 40; i++) updParts(0.033); R.gotasDespues = n();
        // un cuerpo que corre por encima, con su animación de siempre; y una caída
        Object.assign(st, { x: c.x, y, z: c.z, vx: 0, vz: 6, face: 0, onGround: true, sliding: false, sigilo: false, camina: false }); const k = CHARCO.n; for (let i = 0; i < 90; i++) animarCuerpo(st, CUERPO, 0.016, { ix: 0, iz: 1 }, st, true); R.pasos = CHARCO.n - k;
        st.vz = 0; st.onGround = false; st.vy = -7; charcoCuerpo(st, 0.016); st.onGround = true; st.vy = 0; const w = CHARCO.n; charcoCuerpo(st, 0.016); R.caida = CHARCO.n - w; R.hechas = CHARCO.n - q; }
      for (let i = 0; i < 2; i++) renderPost(0.05); R.gl = renderer.getContext().getError(); return R;
    });
    console.log(JSON.stringify(R));
    const pide = (n, ok) => { if (!ok) errs.push('falla: ' + n); }, P = R.papeles;
    pide('los cables se ven y se mecen', R.cables > 5 && R.cable > 50 && R.cableSeMueve > 30 && R.punta === 0); pide('la ceniza se ve y cae', R.ceniza > 60 && R.cenizaSeMueve > 60); pide('no cae ceniza bajo techo', R.cenizaBajoTecho === 0 && R.faltanMirar === 0);
    pide('papeles en la calle', P.n > 25 && P.raro === 0 && P.semovieron > 5 && P.vuelan > 1 && P.vuelan < 70); pide('papeles dentro de muros o flotando', P.dentro < 0.5 && P.flota < 0.5); pide('correr al lado los levanta', R.empuja);
    pide('salpica solo en el agua', R.pisa && !R.seco && R.gotas > 10 && R.gotasDespues === 0); pide('ondas de la pisada y de la lluvia', R.agua > 500 && R.onda > 50 && R.lluvia > 50); pide('correr y caer en un charco', R.pasos >= 3 && R.pasos <= 9 && R.caida === 1); if (R.gl) errs.push('error de WebGL ' + R.gl);
  } catch (e) { errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'ambiente OK'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
