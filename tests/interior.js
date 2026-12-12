// Fotos de interiores sin el personaje ni el HUD.
// Uso: node tests/interior.js '[[x,z,yaw,pitch,dist,y],...]' [prefijo]   → tests/out/<prefijo>N.png
// Sin argumentos lista recintos amoblados (tipo, centro en el mundo) para elegir dónde fotografiar.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); // GPU: sin ella salen colores falsos y un cuadro negro en la esquina
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const logs = []; p.on('pageerror', e => logs.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') logs.push('CONSOLE ' + m.text()); });
  if (process.env.FP) await p.addInitScript(() => localStorage.setItem("cv_fp", "1"));
  await p.goto('file://' + path.resolve(__dirname, '..', process.env.FILE || 'index.html'));
  await p.waitForFunction(() => window.__cv, null, { timeout: 30000 }); await p.waitForTimeout(2500);
  await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
  await p.evaluate(() => { for (const o of [__cv.player, __cv.dog]) if (o && o.visible != null) Object.defineProperty(o, 'visible', { get: () => false, set: () => {} }); __cv.camera.children.forEach(o => Object.defineProperty(o, 'visible', { get: () => false, set: () => {} })); document.querySelectorAll('canvas').forEach(c => { if (c.width < 700) c.style.display = 'none'; }); });
  await p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' });
  if (process.argv[2] === "rooms") {
    const [qx, qz, rad] = JSON.parse(process.argv[3]);
    const L = await p.evaluate(([qx, qz, rad]) => { const F = { n: [-1, 0, 0, -1], s: [1, 0, 0, 1], e: [0, 1, -1, 0], w: [0, -1, 1, 0] }, o = [], seen = new Set();
      for (const b of __cv.DUS.flatMap(u => u.blds)) { if (!b.lv || seen.has(b) || Math.hypot(b.cx - qx, b.cz - qz) > rad) continue; seen.add(b); const m = F[b.face], FO = [b.cx - m[0] * b.W / 2 - m[2] * b.D / 2, b.cz - m[1] * b.W / 2 - m[3] * b.D / 2];
        const W = (u, v) => [FO[0] + m[0] * u + m[2] * v, FO[1] + m[1] * u + m[3] * v];
        b.lv.forEach((l, li) => l.rooms.forEach(r => { const c = W((r.u0 + r.u1) / 2, (r.v0 + r.v1) / 2), a = W(r.u0, r.v0), z = W(r.u1, r.v1);
          o.push([r.t, li, +(l.y + 0.15).toFixed(2), c.map(v => +v.toFixed(1)), [Math.min(a[0], z[0]), Math.min(a[1], z[1]), Math.max(a[0], z[0]), Math.max(a[1], z[1])].map(v => +v.toFixed(1)), +(r.u1 - r.u0).toFixed(1) + "x" + (r.v1 - r.v0).toFixed(1)].join(" ")); })); }
      return o; }, [qx, qz, rad]);
    console.log(L.join(String.fromCharCode(10))); await b.close(); return;
  }
  if (!process.argv[2]) {
    const L = await p.evaluate(() => __cv.DUS.flatMap(u => u.blds).slice(0, 2000).map(b => { if (!b || !b.lv) return null;
      const t = {}; b.lv.forEach(l => l.rooms.forEach(r => t[r.t] = (t[r.t] || 0) + 1)); return [Math.round(b.cx), Math.round(b.cz), b.W, b.D, b.face, b.lv.length, JSON.stringify(t)]; }).filter(Boolean));
    console.log(L.map(x => x.join(' ')).join('\n')); await b.close(); return;
  }
  // formato alternativo: ["C", camX, camZ, mirarX, mirarZ, pisoY, pitch] → cámara en (camX,camZ) mirando a (mirarX,mirarZ)
  const spots = JSON.parse(process.argv[2]).map(q => { if (q[0] !== "C") return q; const [, cx, cz, tx, tz, y, pt] = q, yaw = Math.atan2(cx - tx, cz - tz), d = 0.35; return [cx - d * Math.sin(yaw), cz - d * Math.cos(yaw), yaw, pt == null ? 0.18 : pt, d, y]; }), pre = process.argv[3] || 'int'; let i = 0;
  for (const [x, z, yaw, pitch, dist, y] of spots) {
    await p.evaluate(([x, z, yaw, pitch, dist, y]) => { const s = __cv.st; s.x = x; s.z = z; s.y = y == null ? 0.16 : y; s.vx = s.vz = 0; s.hp = 999;
      __cv.cam.yaw = yaw; __cv.cam.pitch = pitch == null ? 0.2 : pitch; __cv.P.camDist = dist || 5; __cv.cam.fx = x; __cv.cam.fz = z; }, [x, z, yaw, pitch, dist, y]);
    await p.waitForTimeout(+(process.env.WAIT||2500));
    const ci = await p.evaluate(() => { const c = __cv.camera, d = new c.position.constructor(); c.getWorldDirection(d); return [c.position.x, c.position.y, c.position.z, d.x, d.z, __cv.st.x, __cv.st.z].map(v => +v.toFixed(2)); }); console.log("cam", JSON.stringify(ci));
    await p.screenshot({ path: path.join(out, pre + (i++) + '.png') });
  }
  console.log(logs.join('\n') || 'sin errores'); await b.close();
})();
