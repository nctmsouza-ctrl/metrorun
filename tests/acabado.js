// Fotos de estudio para comparar el acabado visual: personajes, armas, zombis, abominaciones, mochila y HUD, siempre con el mismo encuadre.
// Uso: node tests/acabado.js <carpeta de salida> [personajes armas zombis fp juego menu]   (sin lista: todas)
// No mide fluidez: solo cuenta triángulos y llamadas de dibujo.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const out = path.resolve(process.argv[2] || 'tests/out/acabado'), pide = process.argv.slice(3), va = k => !pide.length || pide.includes(k);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + (process.env.ACABADO_QUERY || '')); // ACABADO_QUERY=?procedural: personajes y armas armados por código (el antes)
  await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  const guarda = (n, d) => fs.writeFileSync(path.join(out, n + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
  await p.evaluate(() => {
    const E = window.__est = {};
    E.esc = () => { const e = new THREE.Scene(); e.background = new THREE.Color(0x6b7076); e.environment = scene.environment;
      e.add(new THREE.HemisphereLight(0xdfe6ea, 0x4a443c, 0.75));
      const luz = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); e.add(l); return l; };
      const k = luz(0xfff1dc, 0.85, -3, 5, -4); k.castShadow = true; Object.assign(k.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: 0.1, far: 20 }); k.shadow.mapSize.set(2048, 2048); k.shadow.normalBias = 0.02;
      luz(0xa9c4dd, 0.5, 3, 2.5, 2.5);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: 0x777b80 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; e.add(s); return e; };
    E.foto = (e, cam, w = 1600, h = 900) => { const r = renderer, s = new THREE.Vector2(); r.getSize(s); r.setRenderTarget(null); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      r.render(e, cam); const i = { tri: r.info.render.triangles, dib: r.info.render.calls }, d = r.domElement.toDataURL('image/jpeg', 0.92); r.setSize(s.x, s.y, false); return { d, i }; };
    E.cam = (x, y, z, ax, ay, az, f = 30) => { const c = new THREE.PerspectiveCamera(f, 1, 0.02, 80); c.position.set(x, y, z); c.lookAt(ax, ay, az); return c; };
  });
  const VOC = ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante'];
  if (va('personajes')) {
    await p.evaluate(VOC => VOC.forEach(v => crearCuerpo(v)), VOC); await p.waitForTimeout(1200); // las texturas de cada modelo se decodifican aparte: se les da tiempo antes de la foto
    for (const [n, o] of Object.entries({ frente: { f: 0.45 }, espalda: { f: Math.PI + 0.5 }, corriendo: { f: 1.35, v: 9 }, caminando: { f: 0.9, v: 2 }, salto: { f: 0.9, v: 7, salto: 1 }, cerca: { f: 0.4, cerca: 1 }, detalle: { f: 0.35, cerca: 2 } })) {
      const r = await p.evaluate(([VOC, o]) => { const e = __est.esc();
        VOC.forEach((v, i) => { const K = iniciarPose(crearCuerpo(v)), s = nuevoEstado(), x = (i - 2.5) * (o.cerca === 2 ? 0.66 : o.cerca ? 0.78 : 1.18); Object.assign(s, { onGround: !o.salto, face: o.f, pface: o.f, x, y: o.salto ? 0.5 : 0, z: 0 }); if (o.salto) s.vy = 3;
          const V = o.v || 0; s.vx = -Math.sin(o.f) * V; s.vz = -Math.cos(o.f) * V; s.phv = V; s.runT = 3; s.phase = i * 1.05; if (V > 8) s.sprinting = true;
          for (let k = 0; k < 90; k++) { s.x = x; s.z = 0; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: V ? 1 : 0 }, { x, y: s.y, z: 0 }, false); for (const q of ['L', 'R']) { K.FL[q].lock = null; K.FL[q].w = 0; } }
          e.add(K.player); });
        return __est.foto(e, o.cerca === 2 ? __est.cam(0, 1.42, -2.5, 0, 1.2, 0, 26) : o.cerca ? __est.cam(0, 1.5, -4.6, 0, 1.28, 0, 24) : __est.cam(0, 1.35, -7.4, 0, 0.92, 0, 29)); }, [VOC, o]);
      guarda('personajes-' + n, r.d); console.log(n, JSON.stringify(r.i));
    }
  }
  if (va('caras') || va('agarre') || va('accesorios')) { // primeros planos: la cara de cada vocación y las manos sobre el arma (reposo y apuntando, por los dos lados)
    await p.evaluate(VOC => { VOC.forEach(v => crearCuerpo(v)); ARMAS3D.ids.forEach(id => ARMAS3D.malla(id));
      __est.pone = (e, v, o) => { const K = iniciarPose(crearCuerpo(v)), s = nuevoEstado(), x = o.x || 0; if (o.arma) vestirArma(K, o.arma);
        Object.assign(s, { onGround: true, face: o.f, pface: o.f, x, y: 0, z: 0 });
        for (let k = 0; k < 120; k++) { s.x = x; s.z = 0; if (o.apunta) s.aimT = 1; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 0 }, { x, y: 0, z: 0 }, false); }
        e.add(K.player); return K; }; }, VOC);
    await p.waitForTimeout(1500);
    if (va('caras')) for (const v of VOC) for (const [n, f, cx] of [['', 0.4, 0], ['-perfil', 1.45, 0]]) {
      const r = await p.evaluate(([v, f]) => { const e = __est.esc(); __est.pone(e, v, { f }); return __est.foto(e, __est.cam(0, 1.52, -1.0, 0, 1.47, 0, 24), 900, 900); }, [v, f]);
      guarda('cara-' + v + n, r.d);
    }
    if (va('accesorios')) for (const v of VOC) for (const [n, f, c] of [['frente', 0.0, [0, 1.45, -0.7, 0, 1.5, 0]], ['tres4', 0.6, [0, 1.45, -0.7, 0, 1.5, 0]], ['perfil', 1.4, [0, 1.47, -0.75, 0, 1.5, 0]]]) { // primerísimo plano de gafas y máscara
      const r = await p.evaluate(([v, f, c]) => { const e = __est.esc(); __est.pone(e, v, { f }); return __est.foto(e, __est.cam(...c, 24), 1000, 760); }, [v, f, c]);
      guarda('acc-' + v + '-' + n, r.d);
    }
    if (va('agarre')) {
      const TOMAS = { reposo: [0.5, 0, [-0.1, 1.2, -1.45, 0.02, 1.02, 0]], apunta: [-0.45, 1, [0.25, 1.42, -2.0, 0.25, 1.3, 0]], 'apunta-izq': [1.0, 1, [-0.15, 1.42, -1.75, -0.15, 1.3, 0]] };
      const lista = [];
      for (const v of VOC) lista.push([v, null, 'agarre-' + v]);
      for (const id of await p.evaluate(() => ARMAS3D.ids)) lista.push([process.env.ACABADO_VOC || 'veterinario', id, 'arma-' + id]);
      for (const [v, arma, n] of lista) for (const [t, [f, apunta, c]] of Object.entries(TOMAS)) {
        const r = await p.evaluate(([v, arma, f, apunta, c]) => { const e = __est.esc(); __est.pone(e, v, { f, apunta, arma }); return __est.foto(e, __est.cam(...c, 26), 800, 800); }, [v, arma, f, apunta, c]);
        guarda(n + '-' + t, r.d);
      }
    }
  }
  if (va('armas')) for (const parte of [0, 1]) { // de a trece
    const r = await p.evaluate(parte => { const e = __est.esc(); e.children.pop();
      ARMAS3D.ids.slice(parte * 12, parte ? 99 : 12).forEach((id, i) => { const g = ARMAS3D.malla(id), k = { pistol: 1.9, dardosCorta: 1.7, clavadora: 1.5, recortada: 1.4, subfusil: 1.4, marcadora: 1.3 }[id] || 1; if (ARMAS3D.tensar) ARMAS3D.tensar(g, 0, true);
        g.scale.setScalar(k); g.rotation.set(0, Math.PI / 2 + 0.25, 0); g.position.set((i % 4 - 1.5) * -1.15 + (-ARMAS3D.INFO[id].boca * 0.35 + 0.1) * k, 1.55 - Math.floor(i / 4) * 0.72, 0); e.add(g); });
      return __est.foto(e, __est.cam(0, 0.9, -4.4, 0, 0.83, 0, 30)); }, parte);
    guarda('armas' + (parte ? 2 : ''), r.d); console.log('armas', JSON.stringify(r.i));
  }
  if (va('zombis')) {
    for (const [n, ab] of [['zombis', 0], ['abominaciones', 1], ['zombis-cerca', 2]]) {
      const r = await p.evaluate(ab => { const cerca = ab === 2; if (cerca) ab = 0; const e = __est.esc(), L = cerca ? ["walker", "runner", "spitter", "guardia", "enfermera"] : ab ? Z_ABOM : Z_TIPOS, antes = enemies.splice(0), cam = cerca ? __est.cam(0.3, 1.7, -4.4, 0.3, 1.25, 0, 30) : ab ? __est.cam(0, 4.5, -19, 0, 2.6, 0, 33) : __est.cam(0, 2.6, -9.5, 0, 1.15, 0, 31);
        const por = ab ? 4 : 10, filas = Math.ceil(L.length / por);
        L.forEach((v, i) => { const zm = zModel(v), q = { zm, g: zm.g, hp: 1 }, I = zInfo(v), f = Math.floor(i / por); zm.t = i * 1.3; for (let k = 0; k < 20; k++) zAnimate(q, 1 / 30, i % 2 ? I.speed : I.speed * 0.5);
          zm.g.scale.setScalar(I.sc); zm.g.position.set((i % por - (cerca ? 2 : (por - 1) / 2)) * (ab ? 4.2 : cerca ? 0.8 : 1.05) + (f ? 0.5 : 0), ab ? 0 : 0, f * (ab ? 5 : 1.7)); zm.g.rotation.y = ab ? 0.35 : 0.4; enemies.push(q); });
        const c0 = [camera.position.clone(), camera.quaternion.clone()]; camera.position.copy(cam.position); camera.quaternion.copy(cam.quaternion); camera.updateMatrixWorld(true); zDibujar();
        const M = scene.children.filter(m => m.isInstancedMesh && m.userData.cabe); for (const m of M) e.add(m);
        const r = __est.foto(e, cam); for (const m of M) scene.add(m); camera.position.copy(c0[0]); camera.quaternion.copy(c0[1]); enemies.length = 0; enemies.push(...antes); return r; }, ab);
      guarda(n, r.d); console.log(n, JSON.stringify(r.i));
    }
  }
  if (va('menu')) { await p.click('#irSolo'); await p.click('#elige .ingeniero'); await p.waitForTimeout(700); await p.screenshot({ path: path.join(out, 'menu-vocacion.jpg'), quality: 92, type: 'jpeg' }); await p.click('#eligeVolver'); }
  if (va('fp') || va('juego') || va('disparo') || va('distancia')) {
    await p.click('#irSolo'); await p.click('#elige .' + (process.env.ACABADO_VOC || 'veterinario')); await p.click('#eligeEntrar'); // ACABADO_VOC=ingeniero: primera persona y juego con otra vocación await p.waitForTimeout(1200);
    const poner = (x, z, yaw, pitch, dist) => p.evaluate(([x, z, yaw, pitch, dist]) => { Object.assign(st, { x, z, y: 0.16, vx: 0, vz: 0 }); st.hp = 60; st.face = yaw; cam.yaw = yaw; cam.pitch = pitch; P.camDist = dist; cam.fx = x; cam.fz = z; }, [x, z, yaw, pitch, dist]);
    const foto = n => p.screenshot({ path: path.join(out, n + '.jpg'), quality: 92, type: 'jpeg' });
    if (va('juego')) {
      await poner(24, 12, -0.55, 0.22, 4); await p.waitForTimeout(1500); await foto('juego-tercera');
      await p.keyboard.press('KeyI'); await p.waitForTimeout(400); await foto('mochila'); await p.keyboard.press('KeyI'); await p.waitForTimeout(300);
      await p.evaluate(() => { const c = CAMPS[0]; Object.assign(st, { x: c.x + 13, z: c.z + 13, y: 0.2 }); st.hp = 9999; cam.yaw = 0.785; cam.pitch = 0.2; cam.fx = st.x; cam.fz = st.z; P.camDist = 5; }); await p.waitForTimeout(3500); await foto('juego-horda');
      console.log('horda', JSON.stringify(await p.evaluate(() => { renderer.setRenderTarget(rtS); renderer.render(scene, camera); return { vivos: enemies.length, tri: renderer.info.render.triangles, dib: renderer.info.render.calls }; })));
    }
    if (va('distancia')) { // las seis vocaciones dentro del juego (noche, lluvia, post-proceso), a distancia de juego: de frente a 15 m, de espaldas corriendo a 8 m y caminando a 5 m
      for (const [n, D, giro, V, sep] of [['distancia-15m', 15, Math.PI + 0.35, 0, 1.5], ['distancia-8m', 8, 0.25, 9, 1.15], ['distancia-5m', 5, -0.3, 2, 0.8]]) {
        await poner(24, 12, -0.55, 0.12, 4); await p.evaluate(() => { enemies.length = 0; });
        await p.evaluate(([VOC, D, giro, V, sep]) => { for (const k of window.__dist || []) scene.remove(k); window.__dist = [];
          const yaw = cam.yaw, dx = -Math.sin(yaw), dz = -Math.cos(yaw), lx = Math.cos(yaw), lz = -Math.sin(yaw), d = D - 4, f = yaw + giro;
          VOC.forEach((v, i) => { const K = iniciarPose(crearCuerpo(v)), s = nuevoEstado(), u = (i - 2.5) * sep + (i > 2 ? 1 : -1) * 3.2 / D, x = st.x + dx * d + lx * u, z = st.z + dz * d + lz * u; // hueco al medio: el jugador no tapa a nadie
            Object.assign(s, { onGround: true, face: f, pface: f, x, y: st.y, z }); s.vx = -Math.sin(f) * V; s.vz = -Math.cos(f) * V; s.phv = V; s.runT = 3; s.phase = i * 1.05; if (V > 8) s.sprinting = true;
            for (let k = 0; k < 90; k++) { s.x = x; s.z = z; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: V ? 1 : 0 }, { x, y: s.y, z }, false); for (const q of ['L', 'R']) { K.FL[q].lock = null; K.FL[q].w = 0; } }
            scene.add(K.player); window.__dist.push(K.player); });
          clearInterval(window.__dti); window.__dti = setInterval(() => { CUERPO.player.visible = false; if (window.DOG && DOG.g) DOG.g.visible = false; }, 8); }, [VOC, D, giro, V, sep]);
        await p.waitForTimeout(1300); await foto(n);
      }
      await p.evaluate(() => { clearInterval(window.__dti); for (const k of window.__dist) scene.remove(k); CUERPO.player.visible = true; });
    }
    if (va('disparo')) { // efectos del tiro (solo lo que se ve): se repite la llamarada en cada cuadro para que salga en la foto
      const tirar = id => p.evaluate(id => { AR.id = id; AR.rec = null; clearInterval(window.__fxi); let n = 0;
        window.__fxi = setInterval(() => { const b = bocaArma(), d = [-Math.sin(cam.yaw) * Math.cos(cam.pitch), -Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch)]; if (n++ % 4 === 0) FXT.tiro(ARMAS[id], b.x, b.y, b.z, d); else FXT.tiro({ mun: 'x' }, 0, 0, 0, d); AR.patada = 0.6; }, 16); }, id);
      await poner(24, 12, -0.55, 0.12, 3.2); await p.evaluate(() => { enemies.length = 0; AR.apunta = true; }); await tirar('fusil'); await p.waitForTimeout(900); await foto('disparo-tercera');
      await p.evaluate(() => setFP(true)); await p.waitForTimeout(500);
      for (const id of ['fusil', 'recortada', 'pistol']) { await tirar(id); await p.waitForTimeout(700); await foto('disparo-fp-' + id); }
      await p.evaluate(() => { clearInterval(window.__fxi); AR.apunta = false; setFP(false); });
    }
    if (va('fp')) {
      await poner(24, 12, -0.55, 0.05, 4); await p.evaluate(() => { enemies.length = 0; }); await p.waitForTimeout(300);
      await p.evaluate(() => setFP(true)); await p.waitForTimeout(500);
      for (const id of await p.evaluate(() => ARMAS3D.ids)) { // sin disparar: solo el arma en la mano, con el mismo encuadre
        await p.evaluate(id => { AR.id = id; AR.rec = null; }, id); await p.waitForTimeout(450); await foto('fp-' + id);
      }
    }
  }
  console.log(errs.length ? 'ERRORES ' + errs.join('\n') : 'sin errores'); await b.close();
})();
