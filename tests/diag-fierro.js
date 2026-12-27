// Pasajero (no va a main): mancha el hacha, el machete y el tubo a la vista y pega un golpe de verdad con cada uno; dice si la tarjeta aguanta y si hubo errores de shader. Uso: node tests/diag-fierro.js http://localhost:3055
const { chromium } = require('playwright'), os = require('os'), path = require('path'), fs = require('fs');
(async () => {
  const lento = process.argv.includes('--lento'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'metro-fierro-')), errs = [], r = { fotos: [], armas: {} }; // --lento: sin tarjeta de video, solo para revisar la prueba
  const b = await chromium.launch(lento ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] } : { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }), tope = lento ? 500000 : 90000, t0 = Date.now();
  try {
    const p = await b.newPage({ viewport: lento ? { width: 480, height: 270 } : { width: 1280, height: 720 } }); p.setDefaultTimeout(tope); p.on('pageerror', e => errs.push(e.message.slice(0, 200))); p.on('console', m => (m.type() === 'error' || /shader|program|WebGL/i.test(m.text())) && errs.push(m.text().slice(0, 200)));
    await p.goto(process.argv[2] + '/?solo&intro=no&hora=12', { waitUntil: 'domcontentloaded', timeout: tope }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'));
    await p.evaluate(async () => { window.__p = []; canvas.addEventListener('webglcontextlost', () => __p.push('PERDIDO con ' + AR.id)); startGame(false); await pesTrae('apretados'); setFP(true); });
    await p.waitForFunction(() => PREP.mundo === 2);
    await p.evaluate(() => { Object.assign(st, { x: 230, z: -130, y: groundYAt(230, -130) + 0.02, vx: 0, vz: 0 }); cam.yaw = 0; cam.pitch = 0.02; setInterval(() => { st.hp = hpMax(); st.invuln = 1; }, 50); });
    for (const id of ['hacha', 'machete', 'tubo']) {
      await p.evaluate(id => { if (!backpack.quantity(id)) backpack.add(id); empunar(id, true); }, id);
      const listo = await p.waitForFunction(id => __p.length || FIERRO._[id]?.listo, id, { timeout: lento ? 300000 : 30000 }).then(() => true, () => false);
      const programas = await p.evaluate(() => renderer.info.programs.length);
      // un golpe de verdad a unos Apretados, y después el arma manchada del todo
      const pego = await p.evaluate(async id => { for (const e of enemies.slice()) removeEnemy(e); const e = spawnZombieAt('apretados', st.x + 0.1, st.z - 1.7, { lvl: 12, forzar: true }); e.stun = 99; const h = e.hp; AR.cd = 0; mouseL = true; await new Promise(q => setTimeout(q, 80)); const t = performance.now(); while (e.hp === h && performance.now() - t < 20000 && !__p.length) await new Promise(q => setTimeout(q, 50)); mouseL = false; return e.hp < h; }, id);
      await p.evaluate(id => FIERRO.pega(id, 9), id); await p.waitForTimeout(lento ? 20000 : 1500);
      const foto = path.join(dir, id + '.png'); await p.screenshot({ path: foto, timeout: tope }); r.fotos.push(foto);
      r.armas[id] = Object.assign({ listo, pego, programasNuevos: await p.evaluate(n => renderer.info.programs.length - n, programas) }, await p.evaluate(id => ({ mancha: FIERRO._[id]?.k, usaCopia: fpArma.g.children[0].material === FIERRO._[id]?.mat }), id));
      if (await p.evaluate(() => __p.length)) break;
    }
    Object.assign(r, await p.evaluate(() => ({ perdido: __p, sinTarjeta: renderer.getContext().isContextLost(), version: RED_VERSION })));
  } catch (e) { r.error = e.message.slice(0, 300); }
  r.seg = (Date.now() - t0) / 1000; r.errores = [...new Set(errs)].slice(0, 8); console.log(JSON.stringify(r, null, 1)); await b.close(); process.exit(0);
})();
