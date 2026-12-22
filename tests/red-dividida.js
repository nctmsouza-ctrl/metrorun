// Pantalla dividida (dividida.html): la mitad del teclado crea la partida, la del mando entra sola a la misma sala con un mando
// de mentira, y cada mitad recibe solo lo suyo (el mando no mueve a la izquierda, el teclado no mueve a la derecha), también después de pasar
// por el probador de trajes, en los menús y con los dos jugando a la vez. Al final, que un jugador solo use teclado y mando como siempre.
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
    // mando de mentira: como el de verdad, el navegador se lo entrega a la página de afuera y también a cada mitad
    const pad = () => { window.__pad = window.parent !== window ? window.parent.__pad : { index: 0, id: 'prueba', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
      Navigator.prototype.getGamepads = () => [window.__pad, null, null, null];
      addEventListener('load', () => { const e = new Event('gamepadconnected'); e.gamepad = window.__pad; dispatchEvent(e); }); }; // una sola vez, como el de verdad: repetido con un botón apretado, el juego cuenta dos toques
    await p.addInitScript(pad);
    await p.goto(`http://127.0.0.1:${PORT}/dividida`);
    const L = p.frame({ url: /dividida=teclado/ });
    await L.waitForFunction(() => window.__cv, null, { timeout: 120000 });
    await L.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
    prueba('izquierda sin mando', await L.evaluate(() => DIVIDIDA === 'teclado' && navigator.getGamepads().length === 0), {});
    // ida y vuelta al probador: recarga la página dentro del marco, y tiene que seguir siendo la mitad del teclado
    await L.click('#redCrear'); await L.click('#irProbador'); await L.waitForFunction(() => PROBADOR.on);
    await L.evaluate(() => { $('probSalir').click(); }).catch(() => {}); await wait(1500); await L.waitForFunction(() => window.__cv && !PROBADOR.on, null, { timeout: 120000 }); await L.evaluate(() => { setQuality('bajo'); setRes(480, 270); }); await wait(1700);
    prueba('sigue sin mando tras el probador', await L.evaluate(() => DIVIDIDA === 'teclado' && gpId === null), { url: L.url() });
    await L.click('#redCrear'); await L.click('#elige .vecina'); await L.click('#eligeEntrar');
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
    // los dos a la vez: el teclado aguanta apretado mientras la derecha abre y recorre sus menús (que enfocan botones)
    const toca = async i => { await p.evaluate(i => { __pad.buttons[i].pressed = true; }, i); await wait(160); await p.evaluate(i => { __pad.buttons[i].pressed = false; }, i); await wait(160); };
    await L.evaluate(() => { window.__blur = 0; addEventListener('blur', () => __blur++); }); await p.keyboard.down('KeyS'); await wait(200); l0 = await pos(L);
    await toca(9); const abierto = await R.evaluate(() => MENU_NAV.capa()?.id); const focos = new Set(); for (const i of [13, 13, 13, 12]) { await toca(i); focos.add(await R.evaluate(() => { const L = [...document.querySelectorAll('#panel button,#panel input,#panel select')]; return L.indexOf(document.activeElement); })); }
    const sigue = await L.evaluate(() => [!!keys.KeyS, __blur, MENU_NAV.capa()?.id || '']); await toca(1); const cerrado = await R.evaluate(() => MENU_NAV.capa()?.id || ''); await p.keyboard.up('KeyS'); l1 = await pos(L);
    prueba('menú de la derecha no corta a la izquierda', abierto === 'panel' && !cerrado && focos.size > 1 && !focos.has(-1) && sigue.join() === 'true,0,' && d(l0, l1) > 1, { abierto, cerrado, focos: [...focos], sigue, anduvo: d(l0, l1).toFixed(2) });
    const menus = () => L.evaluate(() => [FP, postura, AR.id, MENU_NAV.capa()?.id || '', inventario.abierto, cam.yaw, cam.pitch].join()); await wait(600); const m0 = await menus(); await p.evaluate(() => { __pad.axes[2] = 0.8; }); for (const i of [5, 1, 15, 13, 1, 0, 7]) await toca(i); await p.evaluate(() => { __pad.axes[2] = 0; });
    prueba('los botones no tocan a la izquierda', m0 === await menus(), { m0 });
    prueba('sin errores', !errs.length, errs.slice(0, 3));
    // fuera de la dividida, un jugador solo usa los dos
    await p.close(); const u = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); await u.addInitScript(pad);
    await u.goto(`http://127.0.0.1:${PORT}/`); await u.waitForFunction(() => window.__cv, null, { timeout: 120000 }); await u.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
    await u.click('#redCrear'); await u.click('#elige .vecina'); await u.click('#eligeEntrar'); await u.waitForFunction(() => enRed, null, { timeout: 30000 }); await u.click('#invitaCerrar'); await wait(1500);
    const solo = async (a, z) => { const x = await pos(u); await a(); await wait(800); await z(); const y = await pos(u); await wait(500); return +d(x, y).toFixed(2); };
    const T = await solo(() => u.keyboard.down('KeyW'), () => u.keyboard.up('KeyW')), M = await solo(() => u.evaluate(() => { __pad.axes[1] = 1; }), () => u.evaluate(() => { __pad.axes[1] = 0; }));
    prueba('un jugador solo usa teclado y mando', T > 0.5 && M > 0.5 && await u.evaluate(() => DIVIDIDA === '' && gpId === 0), { teclado: T, mando: M });
  } catch (e) { fallas++; console.log('✗ dividida', e.message); }
  finally { if (b) await b.close(); srv.kill(); }
  console.log(fallas ? `${fallas} fallas` : 'dividida OK'); process.exit(fallas ? 1 : 0);
})();
