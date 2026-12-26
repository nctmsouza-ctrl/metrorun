// «Último turno» en la partida en red: un navegador con ?mision=conductor y el servidor real, del túnel al andén. No saca fotos.
// Uso: node tests/red-conductor.js   (parte de npm run test:lento). Las reglas se prueban en tests/conductor.js.
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redcon.${nombre} ${JSON.stringify(det)}`); };
const PEA_CAMBIO = { lado: -0.2, d: 28 }; // CONFIG.conductor.pelea.cambio
(async () => {
  const [PORT] = await puertosLibres(1, 31); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, p, paso = 'abrir'; const errs = [];
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion&mision=conductor`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); setQuality('bajo'); setRes(480, 270); });
    await p.click('#redCrear'); await p.click('#elige .medica'); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); await p.click('#invitaCerrar');
    const sala = [...partidas.salas.values()][0], j = sala.jugadores[0], w = sala.mundo, c = () => w.mis.conductor, X = 1500, Z = 560;
    const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (n, f, a) => { paso = n; return p.waitForFunction(f, a, { timeout: 20000 }); };
    const poner = async (x, y, z) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 5000, invuln: 1e6 }); await pag('llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 1.5, [x, z]); };
    const tun = (l, d) => poner(X + l, 0.05, Z - d);
    const usar = async t => { paso = 'E ' + t; await p.waitForFunction(t => useCur && useCur.txt.includes(t), t, { timeout: 20000 }); await p.keyboard.press('KeyE'); };
    const mata = () => { for (const e of [...c().topos, ...c().malos]) e.hp = 0; w.enemigos.splice(0, w.enemigos.length, ...w.enemigos.filter(e => e.hp > 0)); };

    await hasta('entra', () => c().fase === 1); const ini = await p.evaluate(() => [escenas.current, conDentro(st), CON.g.derr.map(o => o.visible), MISR.conductor === CON.p, CON.g.varado.g.visible && Math.abs(conD(CON.g.varado.g.position) - CN_.tren.d - CN_.tren.coche / 2) < 0.1]);
    prueba('empiezaEnElTunel', ini[0] === 'superficie' && ini[1] && ini[2].every(Boolean) && ini[3] && ini[4], ini);
    await p.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 });
    await usar('VOLVER AL ANDÉN'); await hasta('sube', () => j.st.pm); await pag('anden', () => escenas.current === 'metro-pm01' && st.pm); await wait(800);
    await usar('ENTRAR AL TÚNEL'); await hasta('baja', () => !j.st.pm); await pag('tunel', () => escenas.current === 'superficie' && conDentro(st)); await wait(800);
    prueba('vaYVuelve', Math.abs(j.st.y) < 0.2, [j.st.x, j.st.y, j.st.z].map(v => +v.toFixed(1)));
    await usar('VOLVER AL ANDÉN'); await hasta('sube otra vez', () => j.st.pm); await pag('anden otra vez', () => escenas.current === 'metro-pm01' && st.pm); await wait(500);
    await poner(8.5, -22.35, -126); await p.evaluate(() => { cam.yaw = 0; }); await p.keyboard.down('KeyW'); await hasta('entra por la vía', () => !j.st.pm); await p.keyboard.up('KeyW'); await pag('tunel por la vía', () => escenas.current === 'superficie' && conDentro(st)); prueba('entraPorLaVia', true, [j.st.x, j.st.z].map(v => +v.toFixed(1))); await wait(800);
    await p.evaluate(() => { red.med.maxima = 0; }); await p.keyboard.down('KeyW'); await wait(1500); await p.keyboard.up('KeyW'); await wait(400);
    const anda = await p.evaluate(() => [+red.med.maxima.toFixed(3), +st.z.toFixed(1)]); prueba('caminaSinCorrecciones', anda[0] < 0.1 && anda[1] < 552, anda);
    await tun(3.4, 90); await hasta('sitio', () => c().fase === 2); await pag('se ven', () => enemies.filter(e => e.hu).length >= 4); await wait(1500);
    mata(); await wait(300); mata(); await hasta('limpio', () => c().fase === 3);
    await tun(0.6, 150); await usar('ABRIR LA CABINA'); await hasta('abre', () => c().fase === 4);
    await pag('donSeVe', () => CON.g.don && CON.g.don.K.player.visible && CON.g.don.K.player.parent === scene); const z0 = c().don.st.z; await wait(1500);
    prueba('donCamina', c().don.st.z > z0 + 1, +(c().don.st.z - z0).toFixed(1));
    c().don.humano.hp = 0; await hasta('cae', () => c().don.cae > 0); await poner(c().don.st.x + 1, 0.05, c().don.st.z);
    paso = 'levantar'; await p.waitForFunction(() => useCur && useCur.txt.includes('LEVANTAR A DON')); await p.keyboard.down('KeyE'); await hasta('dePie', () => c().don.cae === 0 && c().don.humano.hp > 0, 9000); await p.keyboard.up('KeyE');
    c().don.i = 4; c().don.st.x = X + 3.4; c().don.st.z = Z - 6; await tun(2, 5); await hasta('refugio', () => c().fase === 5);
    await tun(2.3, 40); paso = 'palanca'; await p.waitForFunction(() => useCur && useCur.txt.includes('PALANQUEAR')); await p.keyboard.down('KeyE'); await wait(2500); const ayuda = await p.evaluate(() => CON.g.ayuda1.K.player.visible && CON.g.ayuda2.K.player.visible); await p.keyboard.up('KeyE'); await wait(400);
    const v = c().derr[0]; await wait(600); prueba('palanquea', v > 0.04 && c().derr[0] === v && !c().manos.size && ayuda, { v, ayuda });
    c().derr = [1]; await pag('despejado', () => CON.g.derr.every(o => !o.visible) && TUNEL.cajas.every(b => b.y0 < -50)); await tun(-3, 40); prueba('pasaPorElDerrumbe', Math.abs(j.st.x - (X - 3)) < 0.1 && j.st.y < 0.3, +j.st.y.toFixed(2));
    // la pelea por el andén: el carro se ve venir, el cambio de vía lo vuelca y los últimos se van
    await tun(3, 12); await hasta('pelea', () => c().an === 2 && c().ca); await pag('se ve el carro', () => ANV.g.ca.g.visible && enemies.filter(e => e.hu).length >= 4 && TUNEL.carro.y0 === 0);
    c().ca[0] = 50; await tun(PEA_CAMBIO.lado + 1, PEA_CAMBIO.d); paso = 'cambio'; await p.waitForFunction(() => useCur && useCur.txt.includes('DESVIAR')); await p.keyboard.down('KeyE'); await hasta('cambia', () => c().cam >= 1, 15000); await p.keyboard.up('KeyE'); await tun(3.4, 6); c().ca[0] = 25;
    await hasta('vuelca', () => c().ca[2] === 2, 15000); await pag('se ve volcado', () => ANV.l && ANV.l.cae > 0.9 && Math.abs(ANV.l.l - 2.9) < 0.2); prueba('elCarroSeVuelca', true, c().ca);
    for (const e of c().topos.slice(2)) e.hp = 0; w.enemigos.splice(0, w.enemigos.length, ...w.enemigos.filter(e => e.hp > 0)); await hasta('se rinden', () => c().an === 3); for (const e of c().topos) e.z = Z - 72; await hasta('se van', () => c().an === 4, 40000); await pag('lo sabe', () => CON.p.an === 4 && CON.p.deja); prueba('losDejaronIr', c().deja, c().deja);
    await tun(2, 175); await hasta('campo', () => c().topos.length === 7);
    // el trato: se ve lo que cuesta antes de decidir, se paga con el alijo y nadie dispara
    await tun(0.5, 232); await pag('cajita', () => !TOPOV.caja.hidden && CON.p.calma); const antes = await p.evaluate(() => [TOPOV.caja.textContent, TOPOV.como]);
    Object.assign(w.alijo.stock, { conservas: 2, abrigo: 1, circuit: 4 }); await pag('alcanza', () => !Object.keys(topoFalta(ciclo.alijo)).length); await usar('CAMBIAR LA ZAPATA'); await hasta('trato', () => c().trato === 'cambio');
    await pag('luz', () => TOPOV.como === 'claro' && TOPOV.g.bat.visible && TOPOV.caja.hidden && TUNEL.focos.every(f => !f.luz || !f.luz.off)); const vida = j.st.hp;
    prueba('trato', /FALTA/.test(antes[0]) && antes[1] === '' && !w.alijo.stock.conservas, antes);
    await tun(9, 263); j.st.invuln = 0; await wait(2500); prueba('noAtacan', j.st.hp >= vida && c().topos.length === 7, j.st.hp); await usar('LLEVAR LA ZAPATA'); await hasta('toma', () => c().lleva === j.id); await pag('encima', () => CON.p.lleva === 0 && (players[0].fp || CON.g.zap[0].visible));
    await tun(3.4, 2); await usar('VOLVER AL ANDÉN'); await hasta('sube2', () => j.st.pm); await pag('anden2', () => escenas.current === 'metro-pm01'); await poner(3.6, -21.25, -98.8);
    await pag('donEnCasa', () => CON.g.don.K.player.visible && CON.g.don.K.player.parent === escenas.metroScene);
    await usar('ENTREGARLE'); await hasta('puesta', () => c().puesta); const xp = await p.evaluate(() => xpTotal()); await wait(500); const sinVer = await p.evaluate(() => !!(useCur && useCur.txt.includes('PROBAR'))); c().ver = 1; prueba('sinLaVerdadNoSePrueba', !sinVer, sinVer); await usar('PROBAR EL TREN'); await hasta('parte', () => c().fase === 6); await poner(8.5, -22.35, -95); await pag('tren', () => CON.g.tren.visible); await pag('lo sube al andén', () => st.x < 6 && st.y > -21.5); prueba('elTrenLoSubeAlAnden', j.st.x < 6 && j.st.y > -21.5, [j.st.x, j.st.y, j.st.z]); await hasta('lista', () => c().fase === 7, 25000); await wait(500); prueba('trenSeQueda', await p.evaluate(() => CON.g.tren.visible && CON.g.tren.position.z === -84 && CON.p.trato === 'cambio'), 1);
    await poner(12, -22.35, -95); await p.evaluate(() => { cam.yaw = Math.PI / 2; keys.KeyW = true; }); await wait(2000); await p.evaluate(() => { keys.KeyW = false; }); await wait(300); { const c1 = await p.evaluate(() => st.x); prueba('elTrenChoca', j.st.x > 9.9 && j.st.x < 10.6 && Math.abs(c1 - j.st.x) < 0.1, [j.st.x, c1]); }
    const fin = await p.evaluate(xp => [CON.p.fase, xpTotal() - xp, localStorage.getItem('cv_gs_v1')], xp); prueba('cierra', fin[0] === 7 && fin[1] === 420 && fin[2].includes('"marca":1') && !fin[2].includes('conductor'), fin.slice(0, 2));
  } catch (e) { fallas++; console.log('✗ redcon', paso, e.message.split('\n')[0]); try { console.log(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, CON.p.fase])); } catch (_) {} }
  // jugando solo, los atajos: decidir quitársela, y el túnel a oscuras
  try {
    const q = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); q.on('pageerror', e => errs.push(e.message));
    const abre = async m => { paso = m; await q.goto(`http://127.0.0.1:${PORT}/?vocacion&mision=${m}`, { timeout: 120000 }); await q.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await q.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); setQuality('bajo'); setRes(480, 270); prog.voc = 'medica'; startGame(false); }); await q.waitForFunction(() => conDentro(st), null, { timeout: 60000 }); };
    await abre('conductor-topos'); await q.evaluate(() => { st.invuln = 1e9; respawnAt(conX(0.5), 0.05, conZ(232), 0); }); await q.waitForFunction(() => useCur && useCur.alt && CON.p.calma, null, { timeout: 20000 }); await q.keyboard.press('KeyQ'); await q.waitForFunction(() => CON.p.trato === 'quita', null, { timeout: 8000 });
    const s1 = await q.evaluate(() => [CON.p.topos.length, topoOscuro(CON.p), localStorage.getItem('cv_gs_v1')]); prueba('soloDecide', s1[0] === 7 && !s1[1] && !s1[2].includes('conductor'), s1);
    await abre('conductor-quita'); await q.waitForFunction(() => TOPOV.como === 'oscuro', null, { timeout: 20000 }); prueba('soloAOscuras', await q.evaluate(() => TUNEL.focos.every(f => !f.luz || f.luz.off) && !CON.g.varado.g.visible), 1);
  } catch (e) { fallas++; console.log('✗ redcon solo', paso, e.message.split('\n')[0]); }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
