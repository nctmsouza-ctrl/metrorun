// La primera salida, en pantalla: la linterna no quema el muro de al lado, la cámara no cruza muros y el aviso de «E ·» no tapa a quien habla.
// (Que los jefes de la noche esperen a Catalina está en primera-hora.js.)
// Mide con el juego quieto, sin fotos. Uso: node tests/primera-salida.js   (unos 40 s; en el contenedor, CHROMIUM=ruta del navegador)
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const dir = path.resolve(__dirname, '..');
let fallas = 0; const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} salida.${n} ${JSON.stringify(d)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r));
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.setDefaultTimeout(150000);
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/THREE\.WebGLProgram|GL_INVALID|cambió el shader/.test(m.text())) errs.push(m.text().slice(0, 600)); });
  try {
    // el juego corre a mano: sin cuadros propios, solo los que pide la prueba
    await p.addInitScript(() => { const q = []; window.requestAnimationFrame = f => q.push(f); window.PASO = () => { for (const f of q.splice(0)) f(performance.now()); }; });
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=real&intro=no&hora=23.5`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { polling: 200 });
    await p.evaluate(() => { $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => { PASO(); return started; }, null, { polling: 200 });

    // cámara: quien juega parado en muchos rincones de City Point, el Teatro y la farmacia, mirando a los cuatro lados
    const cam_ = await p.evaluate(() => {
      paused = true; const inp = { ix: 0, iz: 0, cx: 0, cy: 0 }; let s = 7, n = 0, cruza = 0, cuerpo = 0, desvio = 0; const v = new THREE.Vector3(), rn = () => (s = s * 16807 % 2147483647) / 2147483647, mal = [];
      for (const [x0, y, z0] of [[-40.3, 19.9, -122.8], [-49.4, 19.9, -120.6], [60.8, 0.2, -184], [-16.6, 0.15, -158], [-27.6, 4.9, -98.6]]) {
        for (const u of DUS) if (duDist(u, x0, z0) < 30 && u.st !== 2) { u.st = 1; while (!stepDU(u, performance.now(), 1e9)); }
        for (let k = 0; k < 16; k++) {
          const x = x0 + (rn() - 0.5) * 9, z = z0 + (rn() - 0.5) * 9; if (pointInBox(x, y + 0.9, z, 0.33) || pointInBox(x, y + 1.5, z, 0.33) || !bajoTecho(x, y, z, y + 6)) continue;
          for (let a = 0; a < 4; a++) {
            Object.assign(st, { x, y, z, vx: 0, vy: 0, vz: 0 }); Object.assign(cam, { fx: x, fz: z, fy: y + 1.08, yaw: a * 1.5708 + 0.2, pitch: 0.1, curDist: null }); camInt = 1; player.visible = true;
            for (let i = 0; i < 12; i++) updCamera(0.05, inp); n++; const c = camera.position, d = Math.hypot(c.x - cam.fx, c.z - cam.fz);
            if (tapado(cam.fx, cam.fy + 0.2, cam.fz, c.x, c.y, c.z) || pointInBox(c.x, c.y, c.z, 0.02)) { cruza++; mal.push([x, y, z, a].map(v => +v.toFixed(2))); } if (d < 0.6 && player.visible) cuerpo++;
            camera.getWorldDirection(v); desvio = Math.max(desvio, Math.abs(Math.asin(v.y) + cam.pitch) * 57.3); // grados entre lo que se apunta y lo que se ve
          } } }
      return { n, cruza, cuerpo, desvio: +desvio.toFixed(1), mal: mal.slice(0, 5) }; });
    prueba('camaraNoCruzaMuros', cam_.n > 100 && !cam_.cruza && !cam_.cuerpo && cam_.desvio < 8, cam_);

    // linterna: una pared blanca al frente, a varias distancias, sin otra luz. Promedio de lo que se ve, porque la pared lleva manchas (acabado.js). 1 = blanco
    const luz = await p.evaluate(() => {
      const X = -40, Y = 80, Z = -120, m = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshLambertMaterial({ color: 0xb8b8b8 })), ojo = new THREE.PerspectiveCamera(10, 1, 0.1, 60), rt = new THREE.WebGLRenderTarget(48, 48, { type: THREE.FloatType }), l = LINT.luz, R = {};
      m.frustumCulled = false; scene.add(m); for (const o of scene.children) if (o !== m && !o.isLight && o !== l.target) o.visible = false; for (const q of LP) q.l.intensity = 0; sunL.intensity = 0; scene.fog.density = 0; scene.background = null; pluces.visible = false;
      ojo.position.set(X, Y, Z); ojo.lookAt(X, Y, Z - 1); l.position.set(X, Y, Z); l.target.position.set(X, Y, Z - 10); l.target.updateMatrixWorld(); l.intensity = CONFIG.linterna.fuerza; Object.assign(THREE.LUZ, CONFIG.mundo.luzLineal.luces); reboteFin();
      for (const d of [2, 4, 8, 16, 24]) { m.position.set(X, Y, Z - d); renderer.setRenderTarget(rt); renderer.render(scene, ojo); const v = new Float32Array(9216); renderer.readRenderTargetPixels(rt, 0, 0, 48, 48, v); let t = 0; for (let i = 1; i < 9216; i += 4) t += v[i]; R[d] = +(t / 2304).toFixed(3); }
      renderer.setRenderTarget(null); return R; });
    prueba('linternaNoQuema', luz[2] < 1 && luz[4] < 1.35 && Math.max(...Object.values(luz)) < 1.65 && luz[8] > 0.25 && luz[24] > 0.02 && luz[2] > luz[24], luz);

    // aviso y texto: alguien habla en persona y hay algo que usar al lado
    const caja = await p.evaluate(() => {
      escenas.go('metro-pm01', { zone: 'base', instant: true }); st.x = CONFIG.ruben.x + CONFIG.ruben.cerca + 5; radio('', 'La primera regla de afuera es el aire. La segunda es volver. Si la aguja pasa la mitad, se dan la vuelta, aunque falte poco.', '#7ae8ff', 'RUBÉN'); if (RADIO.va?.quien !== 'RUBÉN') radioAbrir(RADIO.cola.pop()); radioLetras(999);
      hintEl.style.display = 'block'; hintEl.textContent = 'E · HABLAR CON RUBÉN'; const q = e => e.getBoundingClientRect(), a = q(RADIO.el), h = q(hintEl), t = q(RADIO.quien);
      const r = { modo: RADIO.el.dataset.modo, texto: [a.top, a.bottom].map(Math.round), aviso: [h.top, h.bottom].map(Math.round), quien: RADIO.quien.textContent, cinta: Math.round(t.right) <= Math.round(a.right) }; radioAbrir(null); r.baja = Math.round(q(hintEl).top); return r; });
    prueba('avisoNoTapaElTexto', caja.modo === 'persona' && caja.aviso[1] <= caja.texto[0] && caja.cinta && caja.quien.includes('GUARDIA') && caja.baja > caja.aviso[0], caja);

    // El De Arriba lo tiene tomado: se lee cómo soltarse; suelto, no. Y en plena huida Rubén no encarga a Catalina
    const ag = await p.evaluate(() => { escenas.go('superficie', { instant: true }); Object.assign(st, { x: -38, y: 16.4, z: -119, vx: 0, vy: 0, vz: 0, agT: 0.12 }); const e = spawnZombieAt('dearriba', -38, -118.4, { lvl: 1, y: 16.4, forzar: true }), ve = () => hintEl.style.display === 'block' && /SUÉLTATE/.test(hintEl.textContent); paused = false; e.pes.acc = 'arrastra'; e.x = st.x; e.z = st.z + 0.7; updUse(); const si = ve(), txt = hintEl.textContent; st.agT = 0; updUse(); const no = ve(); removeEnemy(e);
      const f = INT.p.fase; INT.p.fase = INT_F.huida; RESCV.dicho = false; RESCV.calle = 99; rescAvisa(1); const calla = !RESCV.dicho && !RESCV.calle; INT.p.fase = f; paused = true; return { si, txt, no, calla }; });
    prueba('comoSoltarse', ag.si && !ag.no, ag); prueba('enLaHuidaNoEncarga', ag.calla, ag.calla);

    // en la oleada de Catalina lo que dicen los demás espera, y al partir se oye. Antes se colaba un aviso vacío que congelaba el dibujo
    const ra = await p.evaluate(() => { const q = RESCV.p.q.medica; RADIO.cola.length = 0; radioAbrir(null); RESE.espera.length = 0; Object.assign(st, { x: q.x, y: q.y, z: q.z + 1 }); q.f = RESC_FASE.ola; radio('hola', 'Se quedó esperando.', '#fff', 'RUBÉN'); const r = { calla: !RADIO.va };
      for (let i = 0; i < 20; i++) reseCuadro(0.05); r.guarda = RESE.espera.map(m => m[1]); q.f = RESC_FASE.sigue; RESE.calla = 0; reseCuadro(0.05); r.dice = RADIO.va?.texto; r.cola = RADIO.cola.length; radio(); radio('', ''); r.vacio = RADIO.cola.length; updRadio(0.1); q.f = RESC_FASE.espera; radioAbrir(null); return r; });
    // un aviso urgente corta a quien habla: si no se alcanzó a leer, se repite después; si ya se leyó, no; lo de PM-01 no vuelve
    const co = await p.evaluate(() => { const f = (quien, t) => { RADIO.cola.length = 0; radioAbrir(null); radio('a', 'Traje mi maletín. Con esto se puede empezar.', '#d8cfae', quien); updRadio(t); radio('u', '¡Cuidado!', '#ff5060', 'RUBÉN'); const r = [RADIO.va.texto, RADIO.cola.length]; RADIO.cola.length = 0; radioAbrir(null); return r.join(); }; return [f('CATALINA', 0.2), f('CATALINA', 3), f('PM-01', 0.2)]; });
    prueba('loCortadoSeRepite', co.join('|') === '¡Cuidado!,1|¡Cuidado!,0|¡Cuidado!,0', co);
    // lo que ofrece Catalina se ve entero al abrir, sin bajar por la lista
    const of = await p.evaluate(() => { const pa = paused; paused = false; ciclo.alijo.gente.push('medica'); oficioAbrir('medica'); const u = document.querySelector('#invFabrica ul'), U = u.getBoundingClientRect(), B = [...u.querySelectorAll('button')], P = document.querySelector('#backpack section').getBoundingClientRect(); const r = { n: B.length, ve: B.filter(b => b.getBoundingClientRect().bottom <= U.bottom + 1).length, cabe: P.top >= 0 && P.bottom <= innerHeight }; closeBackpack(); paused = pa; ciclo.alijo.gente.pop(); RADIO.cola.length = 0; radioAbrir(null); return r; });
    prueba('ofertasALaVista', of.n > 4 && of.ve === of.n && of.cabe, of);
    // «El Tendido, a 100 metros»: al entrar a la base se calla y sigue lo que esperaba; en la calle se queda
    const ca = await p.evaluate(() => { const f = donde => { RADIO.cola.length = 0; radioAbrir(null); RUBAT.calle = rubenComenta('El Tendido, al sur.', true); radio('b', 'Falta la luz.', '#ffcf8a', 'RUBÉN'); if (donde !== escenas.current) escenas.enterBase(true); updRadio(0.1); const r = RADIO.va.texto; if (escenas.current !== 'superficie') escenas.exitMetro(true); RADIO.cola.length = 0; radioAbrir(null); RUBAT.calle = ''; return r; }; return [f('superficie'), f('metro-pm01')]; });
    prueba('jefeDeLaCalleNoEntra', ca.join('|') === 'El Tendido, al sur.|Falta la luz.', ca);
    // a quien le hablas te contesta altiro; Rubén retoma si no se alcanzó a leer, y lo urgente no se corta
    const ct = await p.evaluate(() => { const f = (t, col) => { RADIO.cola.length = 0; radioAbrir(null); radio('r', 'Ahora falta la luz de la torre médica.', col, 'RUBÉN', ''); updRadio(t); radio('q', 'Saludo viejo.', '#d8cfae', 'CATALINA'); radioContesta('Falta un esterilizador.', '#d8cfae', 'CATALINA'); const r = [RADIO.va.quien, ...RADIO.cola.map(m => m.quien)].join('>'); RADIO.cola.length = 0; radioAbrir(null); return r; }; return [f(0.2, '#ffcf8a'), f(3, '#ffcf8a'), f(0.2, '#ff5060')]; });
    prueba('contestaAltiro', ct.join('|') === 'CATALINA>RUBÉN|CATALINA|RUBÉN>CATALINA', ct);
    prueba('avisosEsperanACatalina', ra.calla && ra.guarda.join() === 'Se quedó esperando.' && ra.dice === 'Se quedó esperando.' && !ra.cola && !ra.vacio, ra);
  } catch (e) { prueba('corre', false, e.message.slice(0, 600)); }
  prueba('sinErrores', !errs.length, errs.slice(0, 3)); await b.close(); s.close(); process.exit(fallas ? 1 : 0);
})();
