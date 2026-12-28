// Caras y pelo de la gente (js/juego/caras.js): cada persona tiene su línea y su tabla, ninguna cara se repite, nada queda roto y los mechones están puestos y se van de lejos.
// Uso: node tests/caras.js   Abre el juego como archivo, sin servidor ni fotos.
const { chromium } = require('playwright'), path = require('path');
const URL = 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba';
(async () => {
  const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let ok = false;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && /cuerpo|Shader|WebGLProgram/i.test(m.text())) errs.push(m.text().slice(0, 600)); });
    await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0;
      CONFIG.caras.nueva = true;
      const d = { malos: [], personas: 0, conPelo: 0, mechones: 0, ms: 0 }, formas = [], ms = [], F = { caraPone, peloPone };
      caraPone = (g, id) => { const t = performance.now(); F.caraPone(g, id); ms.push(performance.now() - t); }; peloPone = (g, id) => { const t = performance.now(); for (const _ of F.peloPone(g, id)); ms[ms.length - 1] += performance.now() - t; };
      const rt = new THREE.WebGLRenderTarget(64, 64), esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 0.01, 50); esc.add(new THREE.AmbientLight(0xffffff, 1)); cam.position.set(0, 1.5, -2); cam.lookAt(0, 1.5, 0);
      for (const id of Object.keys(CONFIG.ojos.gente)) {
        const T = CARAS_TABLA[id]; if (!CONFIG.caras.de[id] || !T) { if (cuerpoEntero(id) && hasModel('p_' + id)) d.malos.push(id + ' sin cara: línea en config-caras.js y node tools/caras.js'); continue; }
        const K = iniciarPose(crearCuerpo(id)); await trajePone(K, 1); const m = K.piel[0], g = m.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, c = g.attributes.cvCara; d.personas++;
        if (!c) { d.malos.push(id + ' sin cvCara'); continue; }
        let roto = 0; for (let i = 0; i < P.length; i++) if (!isFinite(P[i]) || !isFinite(N[i])) roto++; if (roto) d.malos.push(id + ' con puntos rotos: ' + roto);
        const u = g.userData.cabeza; if (!u) { d.malos.push(id + ' sin la cabeza nueva (cabeza.js)'); continue; }
        formas.push([id, CONFIG.caras.de[id].sexo, P.slice(u.desde * 3, (u.desde + CABEZA.d.nv) * 3), caraLugar(id)]);
        // ojos: abren lo normal y, cerrados, la pestaña de arriba llega a la de abajo sin meterse en el globo
        const cp = g.attributes.cvPar.array, D = CABEZA.d; u.ojos.forEach((o, e) => { if (o.T - o.B < 0.4 || o.T - o.B > 1.1) d.malos.push(id + ' abre raro un ojo: ' + (o.T - o.B).toFixed(2));
          let baja = 9; for (let i = 0; i < D.nv; i++) { if (D.tipo[i] !== 2 || D.uv[i * 2 + 1] > 9000) continue; const j = (u.desde + i) * 3, x = (P[j] - o.c.x) / o.r.x, z = (P[j + 2] - o.c.z) / o.r.z; if (Math.abs(x) > 0.35 || z > 0) continue; baja = Math.min(baja, (P[j + 1] + cp[j + 1] - o.c.y) / o.r.y); } if (baja > o.B + 0.12) d.malos.push(id + ' no cierra un ojo: ' + (baja - o.B).toFixed(2)); });
        // la cola de caballo: con sus huesos, y entera de arriba abajo (la correa de la máscara la partía en dos)
        if ((corteDe(id) || [''])[0].startsWith('ponytail') && g.userData.corte) { d.colas = (d.colas || 0) + 1; const q = g.userData.corte.g.attributes.position.array; if (!K.cuelga?.L.some(c => c.q.h[0] === 'coleta0')) d.malos.push(id + ' con la cola tiesa');
          for (let y = 1.26; y < 1.46; y += 0.03) { let z = 0; for (let i = 0; i < q.length; i += 3) if (Math.abs(q[i + 1] - y) < 0.015 && Math.abs(q[i]) < 0.05) z = Math.max(z, q[i + 2]); if (z < 0.115) { d.malos.push(id + ' con la cola cortada a ' + y.toFixed(2) + ': ' + z.toFixed(3)); break; } } }
        if (u.nariz) { let y = -9, z = 0; for (const i of new Set(g.index.array)) if (i < u.desde || i >= u.desde + D.nv + u.ng * 2) if (Math.abs(P[i * 3]) < 0.02 && P[i * 3 + 2] < -0.08 && P[i * 3 + 1] < u.nariz[1] + 0.025 && P[i * 3 + 1] > y) { y = P[i * 3 + 1]; z = P[i * 3 + 2]; } d.panos = (d.panos || 0) + 1; if (y < u.nariz[1] || z < u.nariz[2] - 0.02) d.malos.push(id + ' con la nariz fuera del pañuelo o el paño inflado: ' + [y - u.nariz[1], z - u.nariz[2]].map(q => q.toFixed(3))); }
        if (u.gorro) { d.gorros = (d.gorros || 0) + 1; const n = P.length / 3, mal = Object.keys(g.attributes).filter(k => g.attributes[k].count !== n), usa = new Set(g.index.array); if (mal.length || [...usa].some(i => i >= n)) d.malos.push(id + ' con el gorro a medio partir: ' + mal); if (![...usa].some(i => i >= u.desde + D.nv + u.ng * 2)) d.malos.push(id + ' con el gorro sin redondear (gorroFino, cortes.js)'); }
        // el corte: que haya cargado y que nada quede dentro del cráneo ni lejos de la cabeza
        if (corteDe(id)) { const k = g.userData.corte; if (!k) d.malos.push(id + ' sin su corte de pelo (cortes.js)'); else { const q = k.g.attributes.position.array; let r = 0; for (let i = 0; i < q.length; i += 3) if (!(Math.hypot(q[i], q[i + 2]) < 0.3)) r++; if (r) d.malos.push(id + ' con el pelo roto: ' + r); } }
        const h = m.children.find(o => o.userData.pelo); esc.add(K.player); K.player.updateMatrixWorld(true); renderer.setRenderTarget(rt); renderer.render(esc, cam);
        if (T[1].length) { d.conPelo++; if (!h) d.malos.push(id + ' sin mechones'); else { const q = h.geometry, n = q.index.count / 24, A = q.attributes.position.array; d.mechones = Math.max(d.mechones, n | 0); if (A.some(x => !isFinite(x))) d.malos.push(id + ' con mechones rotos'); q.computeBoundingBox(); const s = q.boundingBox.getSize(new THREE.Vector3()); if (s.x > 0.4 || s.y > 0.6) d.malos.push(id + ' con mechones sueltos: ' + s.toArray().map(x => x.toFixed(2)));
          const L = g.userData.lodG; if (L && L.length > 1) { cam.position.z = -40; cam.updateMatrixWorld(); for (let i = 0; i < 3; i++) renderer.render(esc, cam); if (m.geometry === L[0] || h.visible) d.malos.push(id + ' lleva mechones de lejos'); cam.position.z = -2; cam.updateMatrixWorld(); for (let i = 0; i < 3; i++) renderer.render(esc, cam); if (!h.visible) d.malos.push(id + ' pierde los mechones de cerca'); } } }
        renderer.setRenderTarget(null); esc.remove(K.player);
      }
      { // K.sonrie mueve la boca y, al quitarla, la cara vuelve
        const K = iniciarPose(crearCuerpo('catalina')); await trajePone(K, 1); esc.add(K.player); K.player.updateMatrixWorld(true); const y = caraLugar('catalina').vuelve(1.42) * K.player.scale.y, a = new Uint8Array(64 * 64 * 4), reloj = performance.now; let t = reloj.call(performance); performance.now = () => t; OJOS.fijo = 1.1; K.ojS = 0.37;
        cam.position.set(0, y, -0.45); cam.fov = 10; cam.updateProjectionMatrix(); cam.lookAt(0, y, 0); cam.updateMatrixWorld(); const boca = v => { K.sonrie = v; renderer.setRenderTarget(rt); for (let i = 0; i < 40; i++) { t += 100; renderer.render(esc, cam); } renderer.readRenderTargetPixels(rt, 0, 0, 64, 64, a); return a.slice(); };
        const seria = boca(0), rie = boca(1), otra = boca(0), dif = (A, B) => { let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) > 6) n++; return n; }; d.sonrisa = [dif(seria, rie), dif(seria, otra)]; if (!(d.sonrisa[0] > 60) || d.sonrisa[1] > 5) d.malos.push('la sonrisa no se ve o no se va: ' + d.sonrisa); performance.now = reloj; renderer.setRenderTarget(null); esc.remove(K.player); }
      { // la cara que se tiene al frente en primera persona prende la luz de relleno, y al irse o pasar a tercera la luz vuelve a su sitio
        const antes = [pfill.position.toArray(), pfill.color.getHex(), pfill.distance].join(), K = iniciarPose(crearCuerpo('catalina')), on = FPC.on, en = camera.position.clone(), giro = camera.quaternion.clone(); camera.position.set(0, 1.6, 0); camera.lookAt(0, 1.6, -1); K.player.position.set(0, 0, -1); K.player.updateMatrixWorld(true); esc.add(K.player);
        const pasa = (n, ve) => { for (let i = 0; i < n; i++) { if (ve) caraCerca(K); caraLuz(0.05); } }; FPC.on = true; pfill.intensity = 0; pasa(40, true); const de = pfill.getWorldPosition(new THREE.Vector3()).distanceTo(K.head.getWorldPosition(new THREE.Vector3())); d.charla = [+pfill.intensity.toFixed(2), +de.toFixed(2)];
        if (!(pfill.intensity > CONFIG.caras.charla.luz * 0.9) || !(de < 1.2)) d.malos.push('la cara de quien se tiene al frente no se aclara'); FPC.on = false; pasa(1, true); if ([pfill.position.toArray(), pfill.color.getHex(), pfill.distance].join() !== antes) d.malos.push('la luz de relleno no vuelve al jugador');
        FPC.on = on; camera.position.copy(en); camera.quaternion.copy(giro); esc.remove(K.player);
      }
      // cuánto cambia una cara de otra del mismo sexo, en mm (promedio de la parte de adelante)
      d.parecidas = 9; const iguales = []; for (let a = 0; a < formas.length; a++) for (let e = 0; e < a; e++) { const [A, sa, X, L] = formas[a], [B, sb, Y, M] = formas[e]; if (sa !== sb || X.length !== Y.length) continue; let s = 0, n = 0; for (let i = 0; i < X.length; i += 3) { const y = L.y(X[i + 1]); if (y < 1.36 || y > 1.52 || X[i + 2] > -0.04) continue; s += Math.hypot(X[i] / L.x - Y[i] / M.x, y - M.y(Y[i + 1]), X[i + 2] / L.x - Y[i + 2] / M.x) * 1000; n++; } s /= n; if (s < 0.5) iguales.push(A + '/' + B + ' ' + s.toFixed(2)); if (s < d.parecidas) { d.parecidas = +s.toFixed(2); d.par = A + '/' + B; } }
      if (iguales.length) d.malos.push('caras casi iguales: ' + iguales.join(', ')); ms.sort((a, c) => a - c); d.ms = [ms[ms.length >> 1] | 0, ms[ms.length - 1] | 0];
      return d;
    });
    ok = !errs.length && !r.malos.length && r.personas >= 45; console.log((ok ? '✔' : '✗') + ' caras ' + JSON.stringify({ ...r, errores: [...new Set(errs)] }));
  } catch (e) { console.log('✗ caras ' + e.message); } finally { await b.close(); }
  process.exit(ok ? 0 : 1);
})();
