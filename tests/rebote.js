// Luz que rebota (js/core/rebote.js y rebote-obrero.js), con números y sin fotos, en la escena chica: dos piezas cerradas hechas a mano, una con ampolleta y un muro rojo.
// Lee la escena tal como la dibuja Three, antes del postproceso. Uso: node tests/rebote.js   Falla si la luz atraviesa muros, si no rebota o si la calle cambia.
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const dir = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load') || /cambió el shader|THREE\.WebGLProgram|GL_INVALID/.test(m.text())) errs.push(m.text().slice(0, 900)); });
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r));
  const calcula = async (n = 7) => { const v = await p.evaluate(() => ++window.PEDIDO); await p.waitForFunction(([n, v]) => { if (window.VISTO !== v) { window.VISTO = v; window.CUENTA = 0; } return REBO.falla || reboteAndando() && !REBO.gen && window.CUENTA >= n && (L.luz.off || LP.some(p => p.src === L.luz && p.k > 0.95)) && RBU.rbP.value.y === 1; }, [n, v], { timeout: 60000, polling: 100 }); };
  try {
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba&intro=no&hora=23.5`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 90000, polling: 200 });
    await p.evaluate(() => { $('irSolo').click(); $('eligeEntrar').click(); }); await p.waitForFunction(() => started, null, { timeout: 90000, polling: 200 });
    await p.evaluate(() => {
      window.PEDIDO = window.VISTO = window.CUENTA = 0; paused = true; CONFIG.mundo.calidades.bajo.rebote = 1;
      const X = Math.round(st.x / 8) * 8, Z = Math.round(st.z / 8) * 8, Y = 40, mat = (c) => new THREE.MeshLambertMaterial({ color: c }); window.L = { X, Y, Z }; player.visible = dog.visible = false; LINT.on = false;
      // dos piezas de 6 × 3 × 6 m lado a lado, en el aire; la del poniente tiene la ampolleta y su muro sur es rojo; entre las dos, un muro con vano de puerta
      const caja = (x0, y0, z0, x1, y1, z1, c = 0xb0b0b0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat(c)); m.position.set(X + (x0 + x1) / 2, Y + (y0 + y1) / 2, Z + (z0 + z1) / 2); m.updateMatrix(); m.matrixAutoUpdate = false; m.updateMatrixWorld(true); scene.add(m); addBox(m.position.x, m.position.y - (y1 - y0) / 2, m.position.z, x1 - x0, y1 - y0, z1 - z0); return m; };
      caja(-6.2, -0.3, -3.2, 6.2, 0, 3.2); caja(-6.2, 3, -3.2, 6.2, 3.3, 3.2); caja(-6.3, 0, -3.2, -6, 3, 3.2); caja(6, 0, -3.2, 6.3, 3, 3.2); caja(-6, 0, -3.3, 6, 3, -3); caja(-6, 0, 3, 0, 3, 3.3, 0xd02010); caja(0, 0, 3, 6, 3, 3.3);
      caja(-0.12, 0, -3, 0.12, 3, -0.6); caja(-0.12, 0, 0.6, 0.12, 3, 3); caja(-0.12, 2.1, -0.6, 0.12, 3, 0.6);
      L.hoja = { id: -1, caja: { x0: X - 0.1, x1: X + 0.1, y0: Y, y1: Y + 2.1, z0: Z - 0.6, z1: Z + 0.6 } }; PUE.sala.est.set(-1, [0, 1]);
      INTR.push({ x0: X - 6, x1: X + 6, y0: Y - 0.5, y1: Y + 3, z0: Z - 3, z1: Z + 3 }); for (const q of LS) q.off = true; L.luz = { x: X - 4, y: Y + 2.6, z: Z, col: 0xffe0b0, k: 2, in: true }; LS.push(L.luz);
      const muestra = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), mat(0xffffff)); muestra.material.userData.liso = true; muestra.frustumCulled = false; scene.add(muestra); const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.FloatType }), ojo = new THREE.PerspectiveCamera(20, 1, 0.05, 2);
      // luz que recibe una tarjeta blanca puesta en (x,y,z) mirando hacia n; con directa=false, sin ampolletas
      L.mide = (x, y, z, n, directa = false) => { muestra.position.set(X + x, Y + y, Z + z); muestra.lookAt(X + x + n[0], Y + y + n[1], Z + z + n[2] + 1e-5); muestra.updateMatrixWorld(true); ojo.position.set(X + x + n[0] * 0.3, Y + y + n[1] * 0.3, Z + z + n[2] * 0.3); ojo.lookAt(muestra.position); ojo.updateMatrixWorld(true);
        const g = LP.map(p => p.l.intensity), so = [sunL.intensity, scene.fog.density, scene.background]; if (!directa) for (const p of LP) p.l.intensity = 0; sunL.intensity = 0; scene.fog.density = 0; const otros = scene.children.filter(o => o !== muestra && o.visible && !o.isLight); for (const o of otros) o.visible = false; muestra.visible = true;
        RBU.rbP.value.x = 1; renderer.setRenderTarget(rt); renderer.render(scene, ojo); const d = new Float32Array(64); renderer.readRenderTargetPixels(rt, 0, 0, 4, 4, d); renderer.setRenderTarget(null); reboteFin();
        for (const o of otros) o.visible = true; muestra.visible = false; LP.forEach((p, i) => { p.l.intensity = g[i]; }); [sunL.intensity, scene.fog.density] = so; return [d[20], d[21], d[22]].map(v => +v.toFixed(5)); };
      // el juego en pausa no mueve luces: aquí se mueven a mano, con la cámara dentro de la pieza
      const antes = rebotePrepara, luces = updLights; updLights = () => { }; // la escena las mueve también en pausa, desde el jugador que está 37 m más abajo: la ampolleta se prendía y apagaba mientras se leía
      rebotePrepara = (dt, m) => { camera.position.set(X - 2, Y + 1.5, Z); camera.updateMatrixWorld(true); luzInt = 1; luces(0.05); updZone(0.05); CICLO.aplicar(1); PUE.act.set(-1, L.hoja); antes(0.05, m); PUE.act.delete(-1); };
      const v0 = reboteNace; reboteNace = () => { v0(); const f = REBO.ob.onmessage; REBO.ob.onmessage = e => { if (e.data.t === 'luz') window.CUENTA++; f(e); }; }; REBO.forzar = true;
    });
    const lee = () => p.evaluate(() => { const m = L.mide, A = [0, 1, 0]; return { piso: m(-4, 0.05, 0, A), pisoCon: m(-4, 0.05, 0, A, true), otra: m(3, 0.05, -2, A), otraCon: m(3, 0.05, -2, A, true), haciaRojo: m(-3, 1, 2, [0, 0, 1]), haciaGris: m(-3, 1, -2, [0, 0, -1]), techo: m(-4, 2.9, -2, [0, -1, 0]), canal: LP.map(p => p.l.cvCanal || 0), gl: renderer.getContext().getError() }; });
    await calcula(); const R = { cerrada: await lee() };
    await p.evaluate(() => { PUE.sala.est.set(-1, [PB.abierta, 2]); }); await calcula(9); R.abierta = await lee();
    await p.evaluate(() => { L.luz.off = true; }); await calcula(7); R.apagada = await lee();
    // la linterna apuntando al muro rojo alumbra de rojo lo que tiene al lado
    R.linterna = await p.evaluate(async () => { const l = LINT.luz, { X, Y, Z } = L; const f = () => { l.position.set(X - 3, Y + 1.4, Z - 1); LINT.dir.set(0, 0, 1); l.intensity = CONFIG.linterna.fuerza; }; for (let i = 0; i < 40; i++) { f(); rebotePrepara(0.05, false); await new Promise(r => setTimeout(r, 25)); }
      l.intensity = CONFIG.linterna.fuerza; const c = l.intensity; l.intensity = 0; const r = L.mide(-3, 0.05, 1.5, [0, 1, 0]); return { r, pega: REBO.pega, c }; });
    // de día al aire libre, sobre el techo: la misma luz pareja que sin el rebote
    R.calle = await p.evaluate(() => { CICLO.ponerHora(12); LINT.luz.intensity = 0; for (let i = 0; i < 60; i++) rebotePrepara(0.05, false); }); await calcula(3);
    R.calle = await p.evaluate(() => { luzInt = 0; const con = L.mide(0, 4.5, 0, [0, 1, 0]), a = RBU.rbA.value; return { con, sin: [0, 1, 2].map(i => +(a[0].getComponent(i) + a[1].getComponent(i)).toFixed(5)) }; });
    R.capas = await p.evaluate(() => { const gl = renderer.getContext(); let n = 0; for (const q of renderer.info.programs) { let k = 0; for (let i = 0, N = gl.getProgramParameter(q.program, gl.ACTIVE_UNIFORMS); i < N; i++) { const u = gl.getActiveUniform(q.program, i); if ([gl.SAMPLER_2D, gl.SAMPLER_3D, gl.SAMPLER_CUBE, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_CUBE_SHADOW].includes(u.type)) k += u.size; } n = Math.max(n, k); } return n; });
    // apagarlo devuelve todo como estaba
    R.bajo = await p.evaluate(() => { CONFIG.mundo.calidades.bajo.rebote = 0; rebotePrepara(0.05, false); return RBU.rbP.value.x === 0 && REBO.ob === null && LP.every(p => p.l.cvCanal === 0); });
    console.log(JSON.stringify(R)); const s3 = v => v[0] + v[1] + v[2], pide = (n, ok) => { if (!ok) errs.push('falla: ' + n); }, { cerrada: C, abierta: A, apagada: O } = R;
    pide('la ampolleta tiene su mapa', C.canal.some(c => c > 0)); pide('rebota en la pieza', s3(C.techo) > s3(O.techo) * 1.5 && s3(C.piso) > s3(O.piso) * 1.3);
    pide('el muro rojo tiñe', C.haciaRojo[0] / (C.haciaRojo[1] + 1e-6) > 1.25 * C.haciaGris[0] / (C.haciaGris[1] + 1e-6));
    pide('la ampolleta no atraviesa el muro', s3(C.otraCon) - s3(C.otra) < 0.06 * (s3(C.pisoCon) - s3(C.piso)) && s3(C.pisoCon) > s3(C.piso) * 1.5); pide('al apagarla queda a oscuras', s3(O.piso) < 0.12 * s3(C.piso)); pide('la otra pieza queda a oscuras', s3(C.otra) < 1.15 * s3(O.otra));
    pide('al abrir la puerta entra luz', s3(A.otra) > s3(C.otra) * 1.03); pide('la linterna rebota en rojo', R.linterna.pega && s3(R.linterna.r) > s3(O.piso) * 1.1 && R.linterna.r[0] - O.piso[0] > 1.5 * (R.linterna.r[1] - O.piso[1]));
    pide('la calle no cambia', R.calle.con.every((v, i) => Math.abs(v / R.calle.sin[i] - 1) < 0.08)); pide('texturas por material (tope 16)', R.capas <= 16); pide('se apaga', R.bajo); if (C.gl || O.gl) errs.push('error de WebGL');
  } catch (e) { errs.push(e.message); }
  console.log([...new Set(errs)].join('\n') || 'rebote OK'); await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
