// Pantalla dividida (dividida.html): la mitad del teclado crea la partida, la del mando entra sola a la misma sala con un mando
// de mentira, y cada mitad recibe solo lo suyo (el mando no mueve a la izquierda, el teclado no mueve a la derecha).
// Uso: node tests/red-dividida.js
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const { puertosLibres, vigilar } = require('./puertos');
const ROOT = path.resolve(__dirname, '..'), wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0; const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} dividida.${n} ${JSON.stringify(d)}`); };

(async () => {
  const [PORT] = await puertosLibres(1, 20);
  const srv = vigilar(spawn(process.execPath, [path.join(ROOT, 'server.js')], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), SIN_ENEMIGOS: '1' }), stdio: 'ignore' }), PORT);
  let b;
  try {
    for (let i = 0; i < 50; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) break; } catch (e) {} await wait(200); }
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
    const p = await (await b.newContext({ viewport: { width: 1280, height: 540 } })).newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    // mando de mentira en la página de afuera: la derecha lo lee de ahí
    await p.addInitScript(() => { if (window.parent !== window) return; window.__pad = { index: 0, id: 'prueba', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
      Object.defineProperty(navigator, 'getGamepads', { value: () => [window.__pad], configurable: true }); });
    await p.goto(`http://127.0.0.1:${PORT}/dividida`);
    const L = p.frame({ url: /dividida=teclado/ });
    await L.waitForFunction(() => window.__cv, null, { timeout: 120000 });
    await L.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
    prueba('izquierda sin mando', await L.evaluate(() => DIVIDIDA === 'teclado' && navigator.getGamepads().length === 0), {});
    await L.click('#redCrear'); await L.click('#elige .atleta'); await L.click('#eligeEntrar');
    await L.waitForFunction(() => enRed, null, { timeout: 30000 }); await L.click('#invitaCerrar');
    const codigo = await L.evaluate(() => red.codigo);
    let R = null; for (let i = 0; i < 40 && !R; i++) { R = p.frames().find(f => /dividida=mando/.test(f.url())); if (!R) await wait(250); }
    prueba('derecha va a la sala', !!R && R.url().includes('sala=' + codigo), { url: R && R.url() });
    await R.waitForFunction(() => window.__cv && !document.getElementById('elige').hidden, null, { timeout: 120000 });
    await R.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
    prueba('derecha muda y sin guardar', await R.evaluate(() => DIVIDIDA === 'mando' && isAudioMuted() && (localStorage.setItem('cv_x', '1'), localStorage.getItem('cv_x') === null)), {});
    await wait(500); await p.evaluate(() => { __pad.buttons[0].pressed = true; }); await wait(300); await p.evaluate(() => { __pad.buttons[0].pressed = false; });
    await R.waitForFunction(() => enRed, null, { timeout: 30000 });
    await L.waitForFunction(() => red.jugadores.length === 2, null, { timeout: 10000 }).catch(() => {});
    prueba('dos jugadores en la sala', await L.evaluate(() => red.jugadores.length) === 2 && await R.evaluate(c => red.codigo === c, codigo), {});
    await wait(1500);
    const pos = f => f.evaluate(() => [st.x, st.z]);
    let l0 = await pos(L), r0 = await pos(R);
    await p.keyboard.down('KeyW'); await wait(900); await p.keyboard.up('KeyW');
    let l1 = await pos(L), r1 = await pos(R), d = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);
    prueba('teclado mueve solo la izquierda', d(l0, l1) > 0.5 && d(r0, r1) < 0.2, { izq: d(l0, l1).toFixed(2), der: d(r0, r1).toFixed(2) });
    await wait(1500); l0 = await pos(L); r0 = await pos(R);
    await p.evaluate(() => { __pad.axes[1] = -1; }); await wait(900); await p.evaluate(() => { __pad.axes[1] = 0; });
    l1 = await pos(L); r1 = await pos(R);
    prueba('mando mueve solo la derecha', d(r0, r1) > 0.5 && d(l0, l1) < 0.2, { izq: d(l0, l1).toFixed(2), der: d(r0, r1).toFixed(2) });
    prueba('sin errores', !errs.length, errs.slice(0, 3));
  } catch (e) { fallas++; console.log('✗ dividida', e.message); }
  finally { if (b) await b.close(); srv.kill(); }
  console.log(fallas ? `${fallas} fallas` : 'dividida OK'); process.exit(fallas ? 1 : 0);
})();
