// Mirar y disparar hacia arriba: en primera y tercera persona la vista llega casi vertical, sube sin saltos, la cámara no baja del suelo,
// el cuerpo no tapa la mira y el tiro da en un blanco alto (jefes del tamaño del Templo).
// Uso: node tests/arriba.js   (parte de npm run test:rapido; CHROMIUM=ruta si no está el de Playwright). Reloj simulado, sin fotos.
const { chromium } = require('playwright'), path = require('path');
let fallas = 0;
const prueba = (n, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} arriba.${n} ${JSON.stringify(r)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?prueba', { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => {
      window.T = performance.now() + 1000; performance.now = () => T; window.requestAnimationFrame = () => 0; renderPost = () => {};
      Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => canvas });
      window.corre = (n, fn) => { for (let i = 0; i < n; i++) { T += 1000 / 60; st.hp = 100; fn && fn(i); frame(T); } };
      window.sube = () => Math.asin(camera.getWorldDirection(new THREE.Vector3()).y); // cuánto mira hacia arriba (rad)
      probadorEntrar('ingeniero', 1);
    });
    for (const [n, fp, ap] of [['tercera', false, false], ['tercera apuntando', false, true], ['primera', true, false]]) prueba(n, await p.evaluate(([fp, ap]) => {
      setFP(fp); empunar('pistol', true); Object.assign(st, { x: 24, z: 12, y: 0.3, vx: 0, vz: 0, vy: 0 }); cam.yaw = 0; cam.pitch = 0.2; mouseR = ap; corre(70);
      // el mouse sube 1,5 rad por segundo
      let salto = 0, bajo = 9, tapa = 0, antes = sube(); const v = new THREE.Vector3();
      corre(80, () => { mouseR = ap; dispatchEvent(new MouseEvent('mousemove', { movementY: -0.025 / (0.0028 * P.sens * (1 - AR.ap * 0.4)) })); });
      const llega = sube(); cam.pitch = 0.2; corre(60, () => { mouseR = ap; }); antes = sube();
      for (let i = 0; i < 70; i++) { cam.pitch = Math.max(PMIN(), cam.pitch - 0.025); corre(1, () => { mouseR = ap; }); const a = sube(); salto = Math.max(salto, Math.abs(a - antes)); antes = a; bajo = Math.min(bajo, camera.position.y - st.y);
        if (!fp && a > 0.5) { CUERPO.head.getWorldPosition(v).project(camera); if (v.y > -0.15) tapa++; } }
      // blancos altos justo en la mira, a 45° y a 75°: el tiro les da
      const da = []; for (const g of [0.785, 1.31]) { cam.pitch = -g; corre(40, () => { mouseR = ap; cam.pitch = -g; });
        const d = camera.getWorldDirection(new THREE.Vector3()), c = camera.position, e = { hp: 1e6, x: c.x + d.x * 20, y: c.y + d.y * 20 - 0.6, z: c.z + d.z * 20, r: 0.6, h: 1.2, air: 0 }, viejo = impacto, disp = dispersion; let dio = false;
        impacto = (j, q) => { dio = q === e; }; dispersion = () => 0; enemies.push(e); AR.cd = 0; AR.rec = null; enMano().cargar('pistol', 5); const tiro = zonaCombate() ? disparar() : dispararArma(players[0], 'pistol', apuntar(st.x, st.y + alturaTiro(st), st.z, armaInfo().alcance, 0).d, {}); enemies.splice(enemies.indexOf(e), 1); impacto = viejo; dispersion = disp; da.push(!!tiro && dio); }
      mouseR = false; return { ok: llega > 1.35 && salto < 0.06 && bajo > 0.2 && !tapa && da.every(Boolean), llega: +llega.toFixed(2), salto: +salto.toFixed(3), bajo: +bajo.toFixed(2), tapa, da };
    }, [fp, ap]));
    prueba('sin errores', { ok: !errs.length, errs });
  } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de mirar arriba fallaron` : 'mirar arriba OK'); process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
