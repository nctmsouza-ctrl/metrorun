// Pasajero (no va a main): El Portón en la tarjeta de verdad. Mira la figura lejana desde la calle y después al de verdad con su bruma, de lejos, de cerca y asomado. Dice si la tarjeta aguanta, los errores de shader y el peor cuadro de cada tramo, con una foto de cada uno. Uso: node tests/diag-porton.js http://localhost:3055
const { chromium } = require('playwright'), os = require('os'), path = require('path'), fs = require('fs');
(async () => {
  const lento = process.argv.includes('--lento'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'metro-porton-')), errs = [], r = { tramos: {} }; // --lento: sin tarjeta de video, solo para revisar la prueba
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: lento ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }), tope = lento ? 500000 : 90000, t0 = Date.now();
  try {
    const p = await b.newPage({ viewport: lento ? { width: 480, height: 270 } : { width: 1280, height: 720 } }); p.setDefaultTimeout(tope); p.on('pageerror', e => errs.push(e.message.slice(0, 300))); p.on('console', m => (m.type() === 'error' || /shader|program|WebGL|porton-lejos/i.test(m.text())) && errs.push(m.text().slice(0, 300)));
    await p.goto(process.argv[2] + '/?solo&intro=no&hora=12', { waitUntil: 'domcontentloaded', timeout: tope }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'));
    await p.evaluate(() => {
      window.__p = []; window.__c = { peor: 0, n: 0, t: 0 }; canvas.addEventListener('webglcontextlost', () => __p.push('PERDIDO')); startGame(false);
      let a = performance.now(); const f = t => { const d = t - a; a = t; if (d > 0) { __c.peor = Math.max(__c.peor, d); __c.n++; __c.t += d; } requestAnimationFrame(f); }; requestAnimationFrame(f);
      window.__va = (x, z) => { Object.assign(st, { pm: 0, x, z, y: groundYAt(x, z) + 0.02, vx: 0, vz: 0 }); cam.yaw = Math.atan2(-(BES_ALTO.x - x), -(BES_ALTO.z - z)); cam.pitch = -Math.atan2(48, Math.hypot(BES_ALTO.x - x, BES_ALTO.z - z)); };
      setFP(true); setInterval(() => { st.hp = hpMax(); st.invuln = 1; }, 50);
    });
    await p.waitForFunction(() => PREP.mundo === 2);
    // un tramo: ponerse, esperar a que se vea lo que toca, mirarlo un rato y sacar la foto
    const tramo = async (n, x, z, ve, seg) => {
      const q = r.tramos[n] = {}; await p.evaluate(([x, z]) => { __c = { peor: 0, n: 0, t: 0 }; __va(x, z); }, [x, z]);
      q.seVe = await p.waitForFunction(ve, null, { timeout: lento ? 300000 : 45000 }).then(() => true, () => false);
      Object.assign(q, await p.evaluate(() => { const o = { peorAlEntrar: Math.round(__c.peor) }; __c = { peor: 0, n: 0, t: 0 }; return o; }));
      await p.waitForTimeout((lento ? 3 : 1) * seg * 1000);
      Object.assign(q, await p.evaluate(() => ({ peorDespues: Math.round(__c.peor), medio: Math.round(__c.t / Math.max(1, __c.n) * 10) / 10, lejana: !!(BESL.g && BESL.g.visible), deVerdad: !!(BESM.porton && BESM.porton.V && BESM.porton.V.m.gr.visible), programas: renderer.info.programs.length, perdido: __p.length })));
      q.foto = path.join(dir, n + '.png'); await p.screenshot({ path: q.foto, timeout: tope }); return !q.perdido;
    };
    const real = () => __p.length || BESM.porton && BESM.porton.V && BESM.porton.V.m.gr.visible;
    await tramo('lejana', -500, 30, () => __p.length || BESL.g && BESL.g.visible, 8) && await tramo('deVerdad', -640, 30, real, 6) && await tramo('deCerca', -735, 62, real, 6)
      && (await p.evaluate(() => { const P = enemies.find(e => e.jx === 'porton')?.bes?.P; if (P) P.g = P._su_asoma(1); return !!P; }) ? await tramo('asomado', -725, 62, real, 13) : (r.tramos.asomado = 'no encontré a la bestia'));
    Object.assign(r, await p.evaluate(() => ({ perdido: __p, sinTarjeta: renderer.getContext().isContextLost(), version: RED_VERSION })));
  } catch (e) { r.error = e.message.slice(0, 300); }
  r.seg = Math.round((Date.now() - t0) / 1000); r.errores = [...new Set(errs)].slice(0, 10); console.log(JSON.stringify(r, null, 1)); await b.close(); process.exit(0);
})();
