// Pruebas de regresiÃ³n: abren el juego en un Chromium invisible y revisan que lo bÃ¡sico siga funcionando.
// Uso: npm test   (o node tests/regresion.js archivo exploracion campana hud para correr solo algunas)
// Levanta su propio servidor (server.js) en el puerto 3107, asÃ­ que no hace falta tener nada abierto.
// Fotos en tests/out/regresion/. Sale con cÃ³digo 1 si alguna prueba falla (para que cualquier IA lo note).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const PORT = 3107, URL = `http://127.0.0.1:${PORT}/`, ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'out', 'regresion'); fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));

async function abrir(b, url = URL) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  return { p, errs };
}

const PRUEBAS = {
  // abrir index.html con doble clic (file://), sin servidor
  async archivo(b) {
    const { p, errs } = await abrir(b, 'file:///' + path.join(ROOT, 'index.html').replace(/\\/g, '/'));
    await p.close(); return { ok: !errs.length, errores: errs };
  },
  // modo exploraciÃ³n: caminar, saltar, mapa grande (M) y panel de ajustes (T)
  async exploracion(b) {
    const { p, errs } = await abrir(b);
    await p.click('#start .go'); await p.waitForTimeout(800);
    const s0 = await p.evaluate(() => [__cv.st.x, __cv.st.z]);
    await p.keyboard.down('KeyW'); await p.waitForTimeout(1200); await p.keyboard.up('KeyW');
    const s1 = await p.evaluate(() => [__cv.st.x, __cv.st.z]);
    await p.waitForTimeout(400); await p.keyboard.press('Space'); // altura mÃ¡xima en el segundo siguiente (medir en un solo instante fallaba si la PC iba lenta)
    const salto = await p.evaluate(async () => { let m = 0; const t = performance.now(); while (performance.now() - t < 1000) { m = Math.max(m, __cv.st.y); await new Promise(r => requestAnimationFrame(r)); } return m; }); await p.waitForTimeout(400);
    await p.keyboard.press('KeyM'); await p.waitForTimeout(300); const mapa = await p.evaluate(() => getComputedStyle(document.getElementById('bm')).display); await p.keyboard.press('KeyM');
    await p.keyboard.press('KeyT'); await p.waitForTimeout(300); const panel = await p.evaluate(() => document.getElementById('panel').classList.contains('on')); await p.keyboard.press('KeyT');
    await p.screenshot({ path: path.join(OUT, 'exploracion.png') }); await p.close();
    const camino = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]);
    return { ok: !errs.length && camino > 1 && salto > 0.3 && mapa === 'block' && panel, camino: +camino.toFixed(1), salto: +salto.toFixed(2), mapa, panel, errores: errs };
  },
  // campaÃ±a: empieza en la base PM-01 (bajo Plaza de MaipÃº), recorre galerÃ­a y andÃ©n, sale a la plaza y las oleadas empiezan;
  // al volver a la base las oleadas quedan en pausa. (El viaje a la estaciÃ³n 2 estÃ¡ desconectado a propÃ³sito, ver ROADMAP Claude 22.)
  async campana(b) {
    const { p, errs } = await abrir(b);
    await p.evaluate(() => { CONFIG.oleadas.prueba = false; CONFIG.oleadas.primeraEspera = 1; }); await p.click('[data-character=medic]'); await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => { const C = __cv.campaign, B = __cv.backpack, w = ms => new Promise(r => setTimeout(r, ms)), out = {};
      const go = re => { const pt = C.points.find(pt => re.test(pt.txt)); if (pt) pt.fn(); return !!pt; };
      out.inicio = document.getElementById('campaignObjective').textContent;
      for (const pt of C.points.slice()) if (!pt.used && /revisar/i.test(pt.txt)) { try { pt.fn(); } catch (e) {} }
      if (B.quantity('pistol')) B.use('pistol'); out.armado = B.armed;
      out.recorrido = [go(/subir a la galer/i), go(/bajar al and/i), go(/volver a la galer/i)].every(Boolean);
      await w(2500); out.zombisAbajo = __cv.enemies.length;            // armado pero bajo tierra: no debe empezar nada
      go(/salir a plaza/i); for (let t = 0; t < 60 && !__cv.enemies.length; t++) await w(250); await w(500); // la PC de pruebas puede ir lenta
      out.zombisArriba = __cv.enemies.length; out.objetivo = document.getElementById('campaignObjective').textContent;
      go(/entrar al refugio/i); await w(600);
      out.ocultosAbajo = __cv.enemies.every(e => !e.g.visible);
      return out; });
    await p.screenshot({ path: path.join(OUT, 'campana-base.png') }); await p.close();
    return Object.assign({ ok: !errs.length && r.armado && r.recorrido && r.zombisAbajo === 0 && r.zombisArriba > 0 && /oleada/i.test(r.objetivo) && r.ocultosAbajo, errores: errs }, r);
  },
  // HUD en combate: oleada de prueba con jefes, barra del jefe, aviso, retrato, mochila (I) y ajustes (T)
  async hud(b) {
    const { p, errs } = await abrir(b);
    await p.evaluate(() => { CONFIG.oleadas.primeraEspera = 1; CONFIG.oleadas.prueba = true; }); await p.click('[data-character=medic]'); await p.waitForTimeout(1500);
    await p.evaluate(() => { const C = __cv.campaign, B = __cv.backpack;
      for (const pt of C.points.slice()) if (!pt.used && /armer|pistol/i.test(pt.txt)) { try { pt.fn(); } catch (e) {} }
      if (B.quantity('pistol')) B.use('pistol');
      const out = C.points.find(pt => /salir a plaza/i.test(pt.txt)); if (out) out.fn(); }); // las oleadas son en la superficie
    await p.waitForTimeout(4000);
    await p.evaluate(() => { __cv.st.hp *= 0.62; const e = __cv.enemies.find(e => e.boss) || __cv.enemies.find(e => e.abom); if (e) e.hp = e.max * 0.55; });
    await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'hud-campana.png') });
    const r = await p.evaluate(() => ({ zombis: __cv.enemies.length, barraJefe: !document.getElementById('bossbar').hidden, jefe: document.getElementById('bbn').textContent, rol: document.getElementById('pwrap').dataset.role }));
    await p.keyboard.press('KeyI'); await p.waitForTimeout(500); await p.screenshot({ path: path.join(OUT, 'hud-mochila.png') }); await p.keyboard.press('KeyI');
    await p.keyboard.press('KeyT'); await p.waitForTimeout(500); await p.screenshot({ path: path.join(OUT, 'hud-ajustes.png') }); await p.keyboard.press('KeyT');
    await p.close();
    return Object.assign({ ok: !errs.length && r.zombis > 0 && r.barraJefe && !!r.jefe && r.rol === 'medic', errores: errs }, r);
  }
};

(async () => {
  const pedidas = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PRUEBAS);
  const srv = spawn(process.execPath, [path.join(ROOT, 'server.js')], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT) }), stdio: 'ignore' });
  let fallas = 0, b;
  try {
    for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) break; } catch (e) {} await wait(200); }
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
    for (const n of pedidas) {
      if (!PRUEBAS[n]) { console.log(`âœ˜ ${n}: no existe (hay: ${Object.keys(PRUEBAS).join(', ')})`); fallas++; continue; }
      let r; try { r = await PRUEBAS[n](b); } catch (e) { r = { ok: false, error: e.message }; }
      if (!r.ok) fallas++;
      const { ok, ...det } = r; console.log(`${ok ? 'âœ”' : 'âœ˜'} ${n} ${JSON.stringify(det)}`);
    }
  } finally { if (b) await b.close(); srv.kill(); }
  console.log(fallas ? `${fallas} prueba(s) fallaron` : `todas las pruebas pasaron Â· fotos en ${path.relative(ROOT, OUT)}`);
  process.exit(fallas ? 1 : 0);
})();

