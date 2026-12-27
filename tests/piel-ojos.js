// Ojos, piel y tela de cerca (js/juego/piel-ojos.js): todas las personas y Pesadillas con ojos los tienen abiertos, parpadean, miran y se cierran al caer; la piel se enrojece donde la sombra parte.
// Uso: node tests/piel-ojos.js   Abre el juego como archivo, sin servidor ni fotos: mide píxeles en un lienzo chico.
const { chromium } = require('playwright'), path = require('path');
const URL = 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba';
(async () => {
  const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let ok = false;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && /cuerpo|traje|modelo|trama|perro|manos|rubén|pesadilla|Shader|WebGLProgram/i.test(m.text())) errs.push(m.text().slice(0, 900)); });
    await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0;
      const d = { malos: [], personas: 0, ojos: 0 }, W = 160, H = 120, rt = new THREE.WebGLRenderTarget(W, H), esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(16, W / H, 0.01, 50), sol = new THREE.DirectionalLight(0xffffff, 0.8);
      esc.background = new THREE.Color(0x181818); esc.add(new THREE.AmbientLight(0xffffff, 0.4), sol); sol.position.set(1, 1, -2);
      const foto = () => { const B = new Uint8Array(W * H * 4); renderer.setRenderTarget(rt); renderer.render(esc, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, B); renderer.setRenderTarget(null); return B; };
      const cambia = (a, c, u = 20) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > u) n++; return n; };
      const mira = (c, f, l, x = 0) => { cam.position.copy(c).addScaledVector(f, l); cam.position.x += x; cam.lookAt(c); cam.updateMatrixWorld(); };
      const ahora = performance.now.bind(performance); let salto = 0; performance.now = () => ahora() + salto;
      // ---- gente: abierto contra cerrado. Con antiparras puestas el ojo queda detrás
      const TAPADOS = new Set(['manuel', 'ariel', 'rene', 'yasna', 'wilner', 'kevin', 'cristobal', 'bastian', 'daniela', 'maicol']), menos = [];
      for (const id of Object.keys(CONFIG.ojos.gente)) {
        const K = iniciarPose(crearCuerpo(id)); K.ojS = 0.3; await trajePone(K, 1); const m = K.piel[0], o = ojosLugar(id); esc.add(K.player); K.player.updateMatrixWorld(true);
        const c = new THREE.Vector3(0, o.y, -0.08).applyMatrix4(m.matrixWorld); mira(c, new THREE.Vector3(0, -0.32, -1).normalize(), 0.45); OJOS.fijo = 10; // un poco desde abajo: hay cascos y jockeys con visera
        salto = 0; const A = foto();
        K.rag = {}; salto = 9000; foto(); salto += 9000; const C = foto(), n = cambia(A, C); d.personas++; if (m.bindMatrixInverse.elements[3]) d.malos.push(id + ' deja sucia la matriz de los huesos');
        if (!TAPADOS.has(id)) { d.ojos++; menos.push(n); if (n < 60) d.malos.push(id + ' no abre los ojos: ' + n); }
        if (id === 'elisa') { // entre 6 y 27 parpadeos por minuto, y ninguno largo
          K.rag = null; salto += 9000; foto(); salto += 9000; let cierres = 0, seg = 0, peor = 0; for (let t = 0; t < 20; t += 0.06) { OJOS.fijo = t; const v = cambia(C, foto()) < n * 0.35; seg = v ? seg + 1 : 0; if (seg === 1) cierres++; peor = Math.max(peor, seg); } d.parpadeos = cierres; if (cierres < 2 || cierres > 9 || peor > 4) d.malos.push('parpadeo raro: ' + cierres + ' en 20 s, el más largo de ' + peor + ' cuadros');
          // la sombra de la cara, con la luz de lado, es más roja que la parte clara (menos que antes: con la piel de foto, un 8 % ya se veía colorada)
          sol.position.set(1, 0.1, -0.15); mira(c.clone().setY(c.y - 0.03), new THREE.Vector3(0, 0, -1), 0.9); const L = foto(), S = []; for (let i = 0; i < L.length; i += 4) if (L[i + 1] > 2 && L[i] > L[i + 1] * 1.3) S.push([L[i + 1], L[i] / L[i + 1]]); S.sort((a, c) => a[0] - c[0]);
          const me = L => L.reduce((a, q) => a + q[1], 0) / L.length, q = S.length; d.rojo = [+me(S.slice(q * 0.15, q * 0.45)).toFixed(2), +me(S.slice(q * 0.8)).toFixed(2)]; if (!(d.rojo[0] > d.rojo[1] * 1.05)) d.malos.push('la piel no se enrojece en la sombra: ' + d.rojo); sol.position.set(1, 1, -2);
        }
        esc.remove(K.player);
      }
      d.menosPixeles = Math.min(...menos);
      // ---- los demás cuerpos: el perro, Rubén, las manos y una vocación compilan con su material
      for (const voc of ['veterinario', 'cantante']) { const K = iniciarPose(crearCuerpo(voc)); await trajePone(K, 4); esc.add(K.player); K.player.updateMatrixWorld(true); mira(new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(0, 0, -1), 3); foto(); esc.remove(K.player); }
      // ---- Pesadillas: cada ojo marcado, con pupila, y la mirada se mueve
      for (const k in OJOS_TABLA.criaturas) {
        const T = OJOS_TABLA.criaturas[k]; await pesTrae(k); const V = PESV.L[k]; if (!V.listo) { d.malos.push(k + ' no carga'); continue; }
        const a = V.geo.attributes.cvOjo, D = V.tex.image.data, m = V.mallas[0]; T.forEach((q, i) => { let n = 0; for (let j = 0; j < a.count; j++) if (a.getW(j) === i + 1) n++; if (n < 50 || n > 115) d.malos.push(`${k}: el ojo ${i} tiene ${n} puntos; repetir node tools/ojos.js`); });
        for (let i = 0; i < V.n; i++) D.set([1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1], i * 16); V.tex.needsUpdate = true; scene.remove(m); esc.add(m); m.visible = true; m.geometry.instanceCount = 1; m.userData.fila.array[0] = 0.4; m.userData.fila.needsUpdate = true;
        let mejor = 0; for (let i = 0; i < T.length; i += 2) { const q = T[i], c = new THREE.Vector3((q[1] + T[i + 1][1]) / 2, q[2], q[3]), f = new THREE.Vector3(...q.slice(5)); mira(c, f, 0.9); OJOS.fijo = 5; const A = foto(); for (const t of [9, 14, 21]) { OJOS.fijo = t; mejor = Math.max(mejor, cambia(A, foto())); } }
        if (mejor < 20) d.malos.push(k + ' no mueve los ojos: ' + mejor); esc.remove(m); scene.add(m); m.visible = false; m.geometry.instanceCount = 0;
      }
      // ---- la tarjeta admite 16 imágenes por material, y en el mapa completo la luz que rebota suma dos o tres
      const TI = new Set([0x8b5e, 0x8b5f, 0x8b60, 0x8b62, 0x8dc1, 0x8dc4, 0x8dca, 0x8dcf, 0x8dd2, 0x8dd3]), hoja = s => s.seq ? s.seq.flatMap(hoja) : [s];
      renderer.render(scene, camera); d.imagenes = Math.max(...renderer.info.programs.map(q => hoja(q.getUniforms()).filter(u => TI.has(u.type)).reduce((n, u) => n + (u.size || 1), 0))); if (d.imagenes > 14) d.malos.push('un material usa ' + d.imagenes + ' imágenes');
      return d;
    });
    console.log(JSON.stringify(r)); if (errs.length) console.log([...new Set(errs)].slice(0, 4).join('\n')); ok = !r.malos.length && !errs.length;
  } catch (e) { console.log(e.message); }
  await b.close(); console.log(ok ? 'OK piel y ojos' : 'FALLA piel y ojos'); process.exit(ok ? 0 : 1);
})();
