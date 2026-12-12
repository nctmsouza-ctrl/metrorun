// Fotos del agarre de las armas, siempre con el mismo encuadre, para comparar antes y después:
// las 12 armas en tercera persona (reposo de frente y de perfil, apuntando de frente y de perfil) y en primera persona (reposo, apuntando y recargando).
// Uso: node tests/agarre.js <carpeta de salida> [tercera primera]   ·   AGARRE_VOC=medica (por defecto) elige la vocación
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const out = path.resolve(process.argv[2] || 'tests/out/agarre'), pide = process.argv.slice(3), va = k => !pide.length || pide.includes(k), VOC = process.env.AGARRE_VOC || 'medica';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/'));
  await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  const guarda = (n, d) => fs.writeFileSync(path.join(out, n + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
  const ids = process.env.AGARRE_IDS ? process.env.AGARRE_IDS.split(",") : await p.evaluate(() => ARMAS3D.ids); // AGARRE_IDS=fusil,pistol: solo esas armas
  if (va('tercera') || pide.includes('manos')) {
    await p.evaluate(VOC => {
      const E = window.__est = {};
      E.esc = () => { const e = new THREE.Scene(); e.background = new THREE.Color(0x6b7076); e.environment = scene.environment;
        e.add(new THREE.HemisphereLight(0xdfe6ea, 0x4a443c, 0.8));
        const luz = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); e.add(l); return l; };
        luz(0xfff1dc, 0.85, -3, 5, -4); luz(0xa9c4dd, 0.5, 3, 2.5, 2.5);
        const s = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: 0x777b80 })); s.rotation.x = -Math.PI / 2; e.add(s); return e; };
      E.foto = (e, cam, w, h) => { const r = renderer, s = new THREE.Vector2(); r.getSize(s); r.setRenderTarget(null); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
        r.render(e, cam); const d = r.domElement.toDataURL('image/jpeg', 0.92); r.setSize(s.x, s.y, false); return d; };
      E.cam = (x, y, z, ax, ay, az, f = 30) => { const c = new THREE.PerspectiveCamera(f, 1, 0.02, 80); c.position.set(x, y, z); c.lookAt(ax, ay, az); return c; };
      E.pone = (e, o) => { const K = iniciarPose(crearCuerpo(VOC)), s = nuevoEstado(); vestirArma(K, o.arma);
        Object.assign(s, { onGround: true, face: o.f, pface: o.f, x: 0, y: 0, z: 0 });
        for (let k = 0; k < 120; k++) { s.x = 0; s.z = 0; if (o.apunta) s.aimT = 1; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 0 }, { x: 0, y: 0, z: 0 }, false); }
        e.add(K.player); return K; };
      crearCuerpo(VOC); ARMAS3D.ids.forEach(id => ARMAS3D.malla(id));
    }, VOC);
    await p.waitForTimeout(1800);
    // [giro del personaje, apunta]: de frente (un poco girado, como en la foto de Matías) y por el lado del brazo que va adelante
    const TOMAS = { frente: [0.2, 0], perfil: [1.35, 0], 'apunta-frente': [0.35, 1], 'apunta-perfil': [1.5, 1] };
    if (va('tercera')) for (const id of ids) for (const [t, [f, apunta]] of Object.entries(TOMAS))
      guarda('t-' + id + '-' + t, await p.evaluate(([id, f, apunta]) => { const e = __est.esc(); __est.pone(e, { arma: id, f, apunta }); return __est.foto(e, __est.cam(0, 1.3, -2.3, 0, 1.12, 0, 28), 640, 640); }, [id, f, apunta]));
  }
  if (pide.includes('manos')) { // primer plano de las manos sobre el arma, por el frente y por arriba (solo si se pide)
    for (const id of ids) for (const [t, apunta, d] of [['frente', 0, [0.25, 0.12, -0.55]], ['arriba', 0, [-0.3, 0.45, -0.2]], ['apunta', 1, [-0.45, 0.1, -0.45]]])
      guarda('m-' + id + '-' + t, await p.evaluate(([id, apunta, d]) => { const e = __est.esc(), K = __est.pone(e, { arma: id, f: 0, apunta }); K.player.updateMatrixWorld(true);
        const c = K.armaG.localToWorld(new THREE.Vector3(0, 0.02, -0.1)); return __est.foto(e, __est.cam(c.x + d[0], c.y + d[1], c.z + d[2], c.x, c.y, c.z, 30), 640, 640); }, [id, apunta, d]));
  }
  if (va('primera')) {
    await p.click('#irSolo'); await p.click('#elige .' + VOC); await p.click('#eligeEntrar'); await p.waitForTimeout(1200);
    await p.evaluate(() => { Object.assign(st, { x: 24, z: 12, y: 0.16, vx: 0, vz: 0 }); st.hp = 9999; st.face = -0.55; cam.yaw = -0.55; cam.pitch = 0.05; cam.fx = 24; cam.fz = 12; enemies.length = 0; setFP(true); document.getElementById('help').style.visibility = 'hidden';
      clearInterval(window.__lim); window.__lim = setInterval(() => { enemies.length = 0; st.hp = 9999; }, 100); });
    await p.waitForTimeout(600);
    const foto = n => p.screenshot({ path: path.join(out, n + '.jpg'), quality: 90, type: 'jpeg', ...(process.env.AGARRE_ZOOM ? { clip: { x: 440, y: 260, width: 800, height: 450 } } : {}) }); // AGARRE_ZOOM=1: solo el cuadrante del arma
    for (const id of ids) {
      await p.evaluate(id => { AR.id = id; AR.rec = null; AR.apunta = false; window.__fij && clearInterval(window.__fij); }, id); await p.waitForTimeout(500); await foto('p-' + id + '-reposo');
      await p.evaluate(() => { window.__fij = setInterval(() => { AR.apunta = true; AR.ap = 1; }, 2); }); await p.waitForTimeout(500); await foto('p-' + id + '-apunta'); await p.evaluate(() => { clearInterval(window.__fij); AR.apunta = false; }); await p.waitForTimeout(300);
      await p.evaluate(() => { window.__fij = setInterval(() => { AR.rec = { t: 0.45 * 1.2, dur: 1.2 }; }, 8); }); await p.waitForTimeout(350); await foto('p-' + id + '-recarga');
      await p.evaluate(() => { clearInterval(window.__fij); AR.rec = null; });
    }
  }
  console.log(errs.length ? 'ERRORES ' + errs.join('\n') : 'sin errores'); await b.close();
})();
