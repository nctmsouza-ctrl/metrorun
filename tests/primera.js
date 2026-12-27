// Primera persona con cuerpo: al mirar abajo se ven piernas y traje, el pecho nunca tapa la vista, hay sombra propia y los pies pisan firme;
// los gestos de curarse y recargar empiezan, terminan y se cortan solos sin cambiar la cura ni los tiempos.
// Uso: node tests/primera.js   (parte de npm run test:rapido). Reloj simulado; no guarda fotos: cuenta casillas de un dibujo chico.
const { chromium } = require('playwright'), path = require('path');
let fallas = 0;
const prueba = (n, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} primera.${n} ${JSON.stringify(r)}`); };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba', { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => {
      window.T = performance.now() + 1000; performance.now = () => T; window.requestAnimationFrame = () => 0; renderPost = () => {};
      window.corre = (n, fn) => { for (let i = 0; i < n; i++) { T += 1000 / 60; st.hp = Math.max(st.hp, 30); st.sta = 100; fn && fn(i); frame(T); } };
      window.tecla = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c, key: c, bubbles: true }));
      window.pone = () => { Object.assign(st, { x: 24, z: 12, y: 0.3, vx: 0, vz: 0, vy: 0 }); cam.yaw = 0; };
      // qué parte (%) de la pantalla ocupa lo que cumple f, sin nada más dibujado
      window.cubre = f => {
        const W = 64, H = 36, rt = new THREE.WebGLRenderTarget(W, H), old = [], vis = [], esc = player.parent, bg = esc.background, fog = esc.fog, m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
        esc.background = new THREE.Color(0); esc.fog = null;
        esc.traverse(o => { if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine) || !o.visible) return; if (o.isMesh && f(o)) { old.push([o, o.material]); o.material = m; } else { vis.push(o); o.visible = false; } });
        const B = new Uint8Array(W * H * 4); let n = 0; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(esc, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, H, B); renderer.setRenderTarget(null);
        for (const [o, q] of old) o.material = q; for (const o of vis) o.visible = true; esc.background = bg; esc.fog = fog; rt.dispose();
        for (let i = 0; i < B.length; i += 4) if (B[i] > 99) n++; return +(n / W / H * 100).toFixed(1); };
    });

    for (const [voc, n] of [['ingeniero', 3], ['medica', 4], ['cantante', 1]]) prueba('cuerpo ' + voc + n, await p.evaluate(async ([voc, n]) => {
      probadorEntrar(voc, n); await trajePone(CUERPO, n); setFP(true); pone(); const v = o => o.userData.fpVista, r = {};
      cam.pitch = 0; corre(40); r.frente = cubre(v); cam.pitch = 0.5; corre(30); r.medio = cubre(v);
      cam.pitch = 1.2; corre(40); r.abajo = cubre(v);
      // corriendo y girando de golpe, mirando al frente: nada del cuerpo se cruza
      cam.pitch = 0; tecla('keydown', 'KeyW'); tecla('keydown', 'ShiftLeft'); r.corre = 0; corre(60, i => { if (i === 30) cam.yaw += 1.5; if (i % 10 === 9) r.corre = Math.max(r.corre, cubre(v)); }); tecla('keyup', 'KeyW'); tecla('keyup', 'ShiftLeft');
      setFP(false); corre(3); let capa = 0; player.traverse(o => { if (o.layers.mask !== 1) capa++; }); r.vuelve = capa === 0 && player.visible && !FPC.vista.some(m => m.visible);
      return { ok: r.frente === 0 && r.medio === 0 && r.corre === 0 && r.abajo > 5 && r.vuelve, ...r };
    }, [voc, n]));

    prueba('pies', await p.evaluate(() => {
      setFP(true); pone(); cam.pitch = 1.1; corre(60); const w = () => ['L', 'R'].map(k => CUERPO['leg' + k].an.getWorldPosition(new THREE.Vector3())); let a = w(), patina = 0, pasos = 0, t = [1, 1];
      corre(150, i => { cam.yaw += 1.6 / 150; }); a = w(); // gira despacio en el lugar: cada pie está quieto o dando un paso
      corre(90, () => { cam.yaw += 0.012; const c = w(); FPC.pie.forEach((f, k) => { if (f.t < 1 && t[k] >= 1) pasos++; else if (f.t >= 1 && t[k] >= 1) patina = Math.max(patina, Math.hypot(c[k].x - a[k].x, c[k].z - a[k].z)); t[k] = f.t; }); a = c; });
      return { ok: pasos >= 2 && patina < 0.02, pasos, patina: +patina.toFixed(3) };
    }));

    // mirando abajo, el brazo izquierdo sale de su hombro y pasa por delante del tronco, el arma no se mete en la guata y la palma no se despega; bajando la vista nada salta
    prueba('brazos', await p.evaluate(async () => {
      const r = { mal: [] }, v = new THREE.Vector3(), q = new THREE.Vector3(), inv = new THREE.Matrix4(); setFP(true);
      const hondo = () => { const K = fpBrazos.K, T = CUERPO.torso; let h = 0; camera.updateMatrixWorld(true); player.updateMatrixWorld(true); inv.copy(CUERPO.chest.matrixWorld).invert();
        const mira = () => { q.copy(v).project(camera); if (Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && q.z < 1) h = Math.max(h, _dentro(T, ...v.applyMatrix4(inv).toArray(), 0)); };
        for (const m of K.piel) { const P = m.geometry.attributes.position; m.skeleton.update(); let k = 0; for (const i of new Set(m.geometry.index.array)) if (!(k++ % 5)) { m.applyBoneTransform(i, v.fromBufferAttribute(P, i)); v.applyMatrix4(m.matrixWorld); mira(); } }
        fpArma.g.traverse(m => { if (!m.isMesh || m.parent === fpArma.manos || !m.geometry.attributes.position) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 9) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); mira(); } }); return h; };
      for (const [voc, n] of [['ingeniero', 1], ['ingeniero', 4], ['medica', 4], ['vecina', 0]]) { probadorEntrar(voc, n); await trajePone(CUERPO, n); setFP(true); pone();
        for (const id of ['bombeo', 'fusil', 'pistol', 'tubo', 'ballesta']) { empunar(id, true); let salto = 0, prev = null; cam.pitch = 0.3; corre(40);
          corre(60, () => { cam.pitch += 1.1 / 60; const c = camera.worldToLocal(fpBrazos.K.armL.el.getWorldPosition(new THREE.Vector3())); if (prev) salto = Math.max(salto, c.distanceTo(prev)); prev = c; });
          for (const pi of [0.9, 1.2, 1.43]) { cam.pitch = pi; corre(30); const h = hondo(), c = _apoyoIzq(ARMAS3D.agarre(id), 0), K = fpBrazos.K, d = K.armL.wr.localToWorld(K.agI.clone()).distanceTo(fpArma.g.localToWorld(c.clone()));
            // el codo mira abajo, afuera o atrás del cuerpo: para arriba o para adelante se ve quebrado al revés
            const [S, E, W] = ['sh', 'el', 'wr'].map(k => CUERPO.chest.worldToLocal(K.armL[k].getWorldPosition(new THREE.Vector3()))), eje = W.clone().sub(S).normalize(), co = E.sub(S); co.addScaledVector(eje, -co.dot(eje)).normalize(); const quiebra = co.y > -0.4;
            if (h > 0.025 || d > 0.02 || quiebra) r.mal.push([voc + n, id, pi, +h.toFixed(3), +d.toFixed(3), +co.y.toFixed(2)]); }
          r.salto = Math.max(r.salto || 0, +salto.toFixed(3)); if (salto > 0.06) r.mal.push([voc + n, id, 'salto', +salto.toFixed(3)]); } }
      probadorEntrar('ingeniero', 1); await trajePone(CUERPO, 1);
      return { ok: !r.mal.length, ...r };
    }));

    prueba('sombra', await p.evaluate(() => {
      setQuality('medio'); pone(); cam.pitch = 1.1; corre(20);
      const lee = () => { const W = 64, H = 36, rt = new THREE.WebGLRenderTarget(W, H), B = new Uint8Array(W * H * 4), c = camera.children.map(q => q.visible), v = FPC.vista.map(m => m.visible);
        camera.children.forEach(q => { if (!q.isLight) q.visible = false; }); FPC.vista.forEach(m => m.visible = false); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, W, H, B); renderer.setRenderTarget(null);
        camera.children.forEach((q, i) => q.visible = c[i]); FPC.vista.forEach((m, i) => m.visible = v[i]); return B; };
      const A = lee(), g = []; player.traverse(m => { if (m.isMesh && m.castShadow) { g.push(m); m.castShadow = false; } }); const B = lee(); for (const m of g) m.castShadow = true;
      let n = 0; for (let i = 0; i < A.length; i += 4) if (B[i] + B[i + 1] + B[i + 2] - A[i] - A[i + 1] - A[i + 2] > 4) n++;
      setQuality('bajo'); return { ok: n > 30, casillas: n };
    }));

    prueba('curarse', await p.evaluate(() => {
      const r = {}, obj = o => { for (let q = o; q; q = q.parent) if (q.userData.gesto && q.userData.gesto !== 'faja') return true; return false; }, faja = o => o.userData.gesto === 'faja';
      pone(); setFP(true); cam.pitch = 0.1; empunar('fusil', true); corre(60); backpack.add('medkit', 3); backpack.add('venda', 2);
      const antes = backpack.quantity('medkit'); st.hp = 40; const usado = backpack.use('medkit'); r.alTiro = usado && backpack.quantity('medkit') === antes - 1 && (enRed ? ZR.cura > 0 : st.hp > 40);
      corre(51); r.inyector = cubre(obj); r.llega = +(_ge.m.falta || 0).toFixed(3); corre(90); r.termina = !GES.id && GES.mano === 0 && cubre(obj) === 0;
      st.hp = 40; ZR.cura = 0; backpack.use('venda'); corre(80); r.venda = cubre(faja); corre(90); r.queda = GES.venda > 0 && !GES.id; GES.venda = 0.01; corre(3); r.seVa = cubre(faja) === 0;
      // recargar o apuntar mandan: el gesto se corta y el arma vuelve en un cuarto de segundo
      gestoPide('medkit'); corre(40); const iba = GES.id; AR.rec = { t: 0, dur: 2.1, tope: 30, conBala: true }; corre(15); r.corta = iba === 'medkit' && !GES.id && GES.v < 0.05; AR.rec = null;
      gestoPide('medkit'); AR.rec = { t: 0, dur: 9, tope: 30, conBala: true }; corre(200); r.caduca = !GES.id && !GES.pide; AR.rec = null; corre(30);
      setFP(false); corre(10); gestoPide('medkit'); corre(51); r.tercera = GES.id === 'medkit' && _ge.m.K === CUERPO && _ge.m.falta < 0.03; corre(90);
      { const n = CAEN.length; gestoPide('medkit'); let sube = -9, baja = 9; for (let i = 0; i < 80; i++) { corre(1); const y = CUERPO.armL.wr.getWorldPosition(new THREE.Vector3()).y - CUERPO.chest.getWorldPosition(new THREE.Vector3()).y; if (i < 34) sube = Math.max(sube, y); else if (i < 55) baja = Math.min(baja, y); } corre(20); r.pierna = [+sube.toFixed(2), +baja.toFixed(2), CAEN.length - n]; CAEN.splice(0).forEach(c => c.G.removeFromParent()); r.enPierna = sube > 0.05 && baja < -0.2 && r.pierna[2] === 1; }
      return { ok: r.alTiro && r.inyector > 0.2 && r.llega < 0.02 && r.termina && r.venda > 0.8 && r.queda && r.seVa && r.corta && r.caduca && r.tercera && r.enPierna, ...r };
    }));

    prueba('recargar', await p.evaluate(() => {
      const r = { mal: [] }; setFP(true); pone(); cam.pitch = 0.1;
      for (const id of ['fusil', 'subfusil', 'pistol', 'carabina', 'clavadora']) for (const conBala of [false, true]) {
        empunar(id, true); corre(30); const D = ARMAS[id].recarga, n0 = CAEN.length, K = fpBrazos.K; let prev = null, salto = 0, dp = 9, t = 0; AR.rec = { t: 0, dur: D, tope: 5, conBala };
        corre(Math.ceil(D * 60) + 25, () => { if (AR.rec) t++; K.player.updateMatrixWorld(true); fpArma.g.updateWorldMatrix(true, true); const h = fpArma.g.worldToLocal(K.armL.wr.localToWorld(K.agI.clone())); if (prev) salto = Math.max(salto, h.distanceTo(prev)); prev = h; const P = RV.toma?.tira?.fp; if (P && RV.pal > 0.95) dp = Math.min(dp, h.distanceTo(P.p)); });
        AR.rec = null; const c = fpArma.g.userData.piezas.cargador;
        if (CAEN.length - n0 !== (conBala ? 0 : 1) || salto > 0.09 || (!!REC_PAL[id] && !conBala) !== dp < 0.08 || !c.visible || RV.mano > 0.01 || Math.abs(t / 60 - D) > 0.05) r.mal.push([id, conBala, CAEN.length - n0, +salto.toFixed(3), +dp.toFixed(3), c.visible, t]); }
      // lo vacío queda apoyado en el suelo, no flotando ni enterrado, y se limpia solo
      corre(60); const q = new THREE.Vector3(); r.suelo = CAEN.map(c => { let y = 9; c.G.updateMatrixWorld(true); c.G.traverse(m => { if (m.isMesh) { const P = m.geometry.attributes.position; for (const i of new Set(m.geometry.index?.array || P.array.keys())) if (i < P.count) y = Math.min(y, m.localToWorld(q.fromBufferAttribute(P, i)).y); } }); return +(y - c.piso).toFixed(3); });
      const n = CAEN.length; for (const c of CAEN) c.t = 999; corre(2); r.limpia = n === 5 && CAEN.length === 0;
      return { ok: !r.mal.length && r.limpia && r.suelo.every(y => Math.abs(y) < 0.012), ...r };
    }));
    prueba('habilidades', await p.evaluate(() => { // la izquierda hace el gesto a la vista, sin saltos, suelta lo que lleva y vuelve al arma
      const r = { mal: [] }, G = CONFIG.habGestos; setFP(true); pone(); cam.pitch = 0; empunar('fusil', true); corre(60);
      for (const id in G.gestos) { const B = fpBrazos.K, m = () => { camera.updateMatrixWorld(true); return camera.worldToLocal(B.armL.wr.getWorldPosition(new THREE.Vector3())); }, a = m(); let q = a, lejos = 0, salto = 0, lleva = 0, ve = 0;
        habGestoParte(CUERPO, id); corre(Math.ceil((G.gestos[id].dura + 0.6) * 60), () => { const n = m(); lejos = Math.max(lejos, n.distanceTo(a)); salto = Math.max(salto, n.distanceTo(q)); q = n; const v = n.clone().applyMatrix4(camera.projectionMatrix); if (n.distanceTo(a) > 0.1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) ve++; if (B.hagTrae && B.hagTrae.visible) lleva++; });
        if (!(lejos > 0.12 && salto < 0.2 && ve > 8 && q.distanceTo(a) < 0.03 && !(B.hagTrae && B.hagTrae.visible)) || CUERPO.hag || !!lleva !== !!(G.gestos[id].trae && G.trae[CUERPO.voc])) r.mal.push([id, +lejos.toFixed(2), +salto.toFixed(3), ve, +q.distanceTo(a).toFixed(3), lleva]); }
      return { ok: !r.mal.length, ...r }; }));
    prueba('golpes', await p.evaluate(() => { // cuando el golpe cuenta y al terminarlo, el puño y el arma siguen a la vista; y el arma no se queda clavada en el aire
      const r = { mal: [] }, q = new THREE.Vector3(); setFP(true); pone(); cam.pitch = 0;
      for (const id of ['tubo', 'machete', 'hacha']) { empunar(id, true); corre(40); for (const tipo of new Set(ARMAS[id].serie)) { AR.cd = 0; AR.golpeT = 0; AR.serie = ARMAS[id].serie.indexOf(tipo); golpear(ARMAS[id]); let ve = 0, n = 0, quieta = 0, a = null;
        corre(Math.ceil(AR.golpeD * 60) + 5, () => { const u = AR.golpeT > 0 ? avanceGolpe() : 0; if (u < 0.3 || u > 0.6) return; n++; camera.updateMatrixWorld(true); fpBrazos.K.armR.wr.getWorldPosition(q).project(camera); if (Math.abs(q.x) < 1 && Math.abs(q.y) < 1) ve++; const e = fpArma.g.rotation.toArray().slice(0, 3); if (a && Math.hypot(...e.map((x, i) => x - a[i])) < 1e-4) quieta++; a = e; });
        if (!(n > 5 && ve === n && quieta < 3)) r.mal.push([id, tipo, n, ve, quieta]); } corre(40); }
      return { ok: !r.mal.length, ...r }; }));
    prueba('sin errores', { ok: !errs.length, errs: errs.slice(0, 3) });
  } finally { await b.close(); }
  console.log(fallas ? `primera: ${fallas} falla(s)` : 'primera OK'); process.exit(fallas ? 1 : 0);
})();
