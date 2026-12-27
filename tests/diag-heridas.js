// Pasajero (no va a main): hiere a dos criaturas y a cuatro jefes con el shader nuevo de heridas; dice si la tarjeta aguanta, los errores de shader y deja una foto de cada uno. Uso: node tests/diag-heridas.js http://127.0.0.1:PUERTO [--lento]
const { chromium } = require('playwright'), os = require('os'), path = require('path'), fs = require('fs');
(async () => {
  const lento = process.argv.includes('--lento'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'metro-heridas-')), errs = [], r = { fotos: [], criaturas: {} }; // --lento: sin tarjeta de video, solo para revisar la prueba
  const b = await chromium.launch(lento ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] } : { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }), tope = lento ? 500000 : 90000, t0 = Date.now();
  try {
    const p = await b.newPage({ viewport: lento ? { width: 480, height: 270 } : { width: 1280, height: 720 } }); p.setDefaultTimeout(tope); p.on('console', m => { if (m.type() === 'error' && /shader|ERROR|WebGL/i.test(m.text())) errs.push(m.text().slice(0, 400)); }); p.on('pageerror', e => errs.push(e.message.slice(0, 200))); p.on('console', m => (m.type() === 'error' || /shader|program|WebGL/i.test(m.text())) && errs.push(m.text().slice(0, 200)));
    await p.goto(process.argv[2] + '/?solo&intro=no&hora=12', { waitUntil: 'domcontentloaded', timeout: tope }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'));
    await p.evaluate(async () => { window.__p = []; canvas.addEventListener('webglcontextlost', () => __p.push('PERDIDO con ' + AR.id)); startGame(false); await pesTrae('apretados'); setFP(true); });
    await p.waitForFunction(() => PREP.mundo === 2);
    await p.evaluate(() => { Object.assign(st, { x: 230, z: -130, y: groundYAt(230, -130) + 0.02, vx: 0, vz: 0 }); cam.yaw = 0; cam.pitch = 0.02; setInterval(() => { st.hp = hpMax(); st.invuln = 1; }, 50); });
    const solo = (process.argv.find(a => a.startsWith('--solo=')) || '').slice(7);
    for (const k of solo ? solo.split(',') : ['apretados', 'balon', 'ariete', 'tendido', 'ahogado', 'sudario']) {
      const programas = await p.evaluate(() => renderer.info.programs.length);
      const heridas = await p.evaluate(async k => {
        for (const e of enemies.slice()) removeEnemy(e); if (PESP[k]) await pesTrae(k);
        const D = PESP[k] ? 2.6 : 8, e = spawnZombieAt(k, st.x, st.z - D, { lvl: 5, forzar: true }); e.stun = 99; e.max = e.hp = 1e6;
        const t = performance.now(); while (!PESP[k] && !e.zm.piel && performance.now() - t < 30000 && !__p.length) await new Promise(q => setTimeout(q, 100));
        const sale = e.aho && setInterval(() => { e.aho.acc = 'anda'; e.aho.t = 0; }, 30); await new Promise(q => setTimeout(q, sale ? 5000 : 1500)); let n = 0; // el Ahogado nace hundido
        for (let i = 0; i < 6 && !__p.length; i++) { if (GOLPE.da(e, e.x + (i % 3 - 1) * e.h * 0.08, e.y + (e.air || 0) + e.h * (0.4 + 0.05 * i), e.z + D * 0.6, 0, 0, -1, 100)) n++; await new Promise(q => setTimeout(q, 400)); }
        clearInterval(sale); return n; }, k);
      const foto = path.join(dir, k + '.png'); await p.screenshot({ path: foto, timeout: tope }); r.fotos.push(foto);
      r.criaturas[k] = { heridas, programasNuevos: await p.evaluate(n => renderer.info.programs.length - n, programas) };
      if (await p.evaluate(() => __p.length)) break;
    }
    Object.assign(r, await p.evaluate(() => ({ perdido: __p, sinTarjeta: renderer.getContext().isContextLost(), version: RED_VERSION })));
  } catch (e) { r.error = e.message.slice(0, 300); }
  r.seg = (Date.now() - t0) / 1000; r.errores = [...new Set(errs)].slice(0, 8); console.log(JSON.stringify(r, null, 1)); await b.close(); process.exit(0);
})();
