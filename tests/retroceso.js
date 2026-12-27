// Tiras de fotos del retroceso, cuadro a cuadro y con el reloj detenido: cada fila es un arma y cada columna un instante tras el disparo.
// Uso: node tests/retroceso.js <carpeta> [arma,arma…] [vista: fp|apunta|corre|tercera|perfil] [cuadros: 0,2,5…] [vocación]   ·   ráfaga: RAFAGA=1   ·   acercar al arma: ZOOM=2
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [dir = 'tests/out/retroceso', armas = 'pistol,revolver,fusil,bombeo,cerrojo,ballesta', vista = 'fp', cuadros = '0,2,4,8,14,24,40', voc = 'medica'] = process.argv.slice(2);
const out = path.resolve(dir); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?solo&prueba=modelos&intro=no&hora=12');
  await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => startGame(false)); await p.waitForTimeout(1500);
  const d = await p.evaluate(async ({ armas, vista, cuadros, rafaga, zoom }) => {
    for (const id of armas) ARMAS3D.malla(id); await new Promise(r => setTimeout(r, 1500));
    window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 200));
    const paso = () => { enemies.length = 0; st.hp = 9999; frame(last + 1000 / 60); }, W = 400, H = /^(fp|apunta|corre)$/.test(vista) ? 225 : 300;
    if (vista === 'corre') Object.defineProperty(RT, 'corre', { get: () => 1, set() {} }); // corriendo con el arma baja
    const c = document.createElement('canvas'); c.width = W * cuadros.length; c.height = H * armas.length; const g = c.getContext('2d'); g.font = '15px sans-serif';
    const fp = /^(fp|apunta|corre)$/.test(vista);
    for (let f = 0; f < armas.length; f++) {
      const id = armas[f]; backpack.add(id); if (ARMAS[id].mun) { backpack.add(ARMAS[id].mun, 60); backpack.cargar(id, 99); }
      setFP(fp); empunar(id, true); Object.assign(AR, { cd: 0, rec: null, ap: 0 }); retroLimpia();
      Object.assign(st, { x: 24, z: 12, y: 0.16, vx: 0, vz: 0 }); const y = -0.55; st.face = st.pface = y; cam.yaw = y; cam.pitch = 0.05;
      for (let k = 0; k < 70; k++) { if (vista === 'apunta') { AR.apunta = true; AR.ap = 1; } if (!fp) st.aimT = 0.4; paso(); }
      let n = 0; AR.cd = 0;
      for (let k = 0; k <= cuadros[cuadros.length - 1]; k++) {
        if (k === 1 || rafaga && k > 1 && AR.cd <= 0) disparar();
        if (vista === 'apunta') { AR.apunta = true; AR.ap = 1; }
        paso();
        if (k !== cuadros[n]) continue;
        let q = renderer.domElement, sx = 0, sy = 0, sw = q.width, sh = q.height;
        if (fp && zoom) { sx = sw * (1 - 1 / zoom) * 0.62; sy = sh * (1 - 1 / zoom); sw /= zoom; sh /= zoom; }
        if (!fp) { // cámara aparte, quieta: se ve el cuerpo y no la vista
          const C = new THREE.PerspectiveCamera(26, W / H, 0.05, 400), a = st.face + (vista === 'perfil' ? -Math.PI / 2 : -2.5), t = st.y + 1.2;
          C.position.set(st.x - Math.sin(a) * 4, t + 0.1, st.z - Math.cos(a) * 4); C.lookAt(st.x, t, st.z); const luz = new THREE.PointLight(0xffffff, 1.6, 12); luz.position.copy(C.position); luz.position.y += 1; scene.add(luz);
          renderer.setRenderTarget(null); renderer.render(scene, C); scene.remove(luz); const an = sh * W / H; sx = (sw - an) / 2; sw = an; C.aspect = W / H;
          C.aspect = renderer.domElement.width / renderer.domElement.height; C.updateProjectionMatrix(); scene.add(luz); renderer.render(scene, C); scene.remove(luz);
        }
        g.drawImage(q, sx, sy, sw, sh, n * W, f * H, W, H); g.fillStyle = '#fff'; g.fillText(id + ' · ' + (k ? Math.round((k - 1) * 1000 / 60) + ' ms' : 'antes'), n * W + 8, f * H + 18); n++;
      }
    }
    return c.toDataURL('image/jpeg', 0.9);
  }, { armas: armas.split(','), vista, cuadros: cuadros.split(',').map(Number), rafaga: !!process.env.RAFAGA, zoom: +process.env.ZOOM || 0 });
  const f = path.join(out, vista + (process.env.RAFAGA ? '-rafaga' : '') + '-' + armas.split(',')[0] + '.jpg'); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
  console.log((errs.length ? 'ERRORES ' + errs.join('\n') : 'sin errores') + ' · ' + f); await b.close();
})();
