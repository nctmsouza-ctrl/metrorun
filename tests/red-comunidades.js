// La memoria de las comunidades en la partida en red: dos navegadores con el servidor real. Hablar, llevarles algo, cambiar, enojarlos y que levanten a un caído. No saca fotos.
// Uso: node tests/red-comunidades.js   (parte de npm run test:lento). Las reglas se prueban en tests/comunidades.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redcom.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 58); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir', A, B; const errs = [];
  const abrir = async (boton, voc) => {
    const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !(m.location().url || '').endsWith('sonidos/lista.json')) errs.push(m.text() + ' ' + (m.location().url || '')); });
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._t = []; const g = radio, h = toast; radio = (t, ...a) => { _t.push(a[0] || t); return g(t, ...a); }; toast = (t, ...a) => { _t.push(t); return h(t, ...a); }; });
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar');
    return p;
  };
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    A = await abrir('#redCrear', 'medica'); B = await abrir('#redUnirse', 'veterinario');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, J = i => sala.jugadores[i], F = w.alijo.com;
    const hasta = async (n, q, t = 25000) => { paso = n; const fin = Date.now() + t; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 25000 }); };
    const pon = (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.1, z, vx: 0, vy: 0, vz: 0, hp: 1000, invuln: 1e6, pm: false }); };
    const guardias = () => w.hum?.c[0]?.sl.filter(s => s.e && s.puesto && s.g === 0).map(s => s.e) || [];
    w.hora = 12; pon(J(0), -314, 150); pon(J(1), -318, 150); await hasta('despiertan', () => guardias().length > 3, 60000); w.hora = 12;
    // uno que tenga suelo parejo y libre delante; e: siempre el mismo
    const e = guardias()[0], frente = d => [e.x - Math.sin(e.g.rotation.y) * d, e.z - Math.cos(e.g.rotation.y) * d], ir = async (p, j, d) => { const [x, z] = frente(d); pon(j, x, z); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 2, [x, z]); };
    for (const p of [A, B]) await p.evaluate(() => setInterval(() => { if (!st.inmovil) ciclo.aire.cartucho.seg = 600; }, 200)); // que no se queden sin aire mientras carga
    const linea = (p, t) => p.evaluate(t => { const q = [...document.querySelectorAll('#invFabrica li button')].find(q => q.textContent.includes(t)); if (!q || q.disabled) return false; q.click(); return true; }, t);
    await ir(A, J(0), 2.4); await pag(A, 'A le puede hablar', () => useCur?.txt.startsWith('HABLAR CON'));
    const alto = [await A.evaluate(() => _t.filter(t => FAMA.dice.alto.includes(t)).length), await B.evaluate(() => _t.filter(t => FAMA.dice.alto.includes(t)).length)];
    await A.evaluate(() => { const [, q] = comPedido(0); for (const id in q) backpack.add(id, q[id]); useCur.fn(); });
    const panel = await A.evaluate(() => [inventario.abierto, $('invOtro').hidden, $('invDicho').textContent, document.querySelectorAll('#invFabrica li').length]), da = await linea(A, 'Lo que les falta');
    for (const p of [A, B]) await pag(p, 'los dos ven la fama', () => ciclo.alijo.com.bomberos[0] === 12); const quedan = await A.evaluate(() => { const [, q] = comPedido(0); return Object.keys(q).reduce((n, id) => n + backpack.quantity(id), 0); });
    prueba('hablar', alto[0] === 1 && alto[1] === 0 && panel[0] && panel[1] && panel[2].length > 10 && panel[3] === 1 && da && quedan === 0 && w.hum.c[0].ira === undefined, { alto, panel, da, quedan });
    F.bomberos[0] = 24; F.bomberos[1] = {}; await pag(A, 'nuevo pedido', () => !comHoy(0, 'pedido') && comFama(0) === 24); const q = await A.evaluate(() => { const [, q] = comPedido(0); for (const id in q) backpack.add(id, q[id]); return q; }); await A.waitForTimeout(100); await linea(A, 'Lo que les falta');
    await pag(A, 'cambian', () => comNivel(0) === 1 && document.querySelectorAll('#invFabrica li').length === 4); const chatarra = await A.evaluate(() => { backpack.add('scrap', 8); inventario.refrescar(); return backpack.quantity('scrap'); });
    const hacha = await linea(A, 'Hacha'); await pag(A, 'llega el hacha', n => backpack.quantity('hacha') === 1 && backpack.quantity('scrap') === n - 8, chatarra); await A.evaluate(() => closeBackpack());
    for (const p of [A, B]) await pag(p, 'los dos se enteran', () => _t.some(t => t.includes('BOMBEROS · YA LOS RECONOCEN'))); prueba('trueque', hacha, q);
    // el mapa grande y el chico, con ellos ahí
    await A.evaluate(() => { BM.on = true; drawBigMap(); BM.on = false; }); prueba('guardado', await A.evaluate(() => { saveSession(); const g = redGuardado().alijo.com; return g && g.bomberos[0] >= 36; }), 1);
    // cae al lado: lo levanta uno de ellos
    for (let k = 0; k < 12; k++) { const a = e.g.rotation.y + k * 0.524, x = e.x - Math.sin(a) * 2.4, z = e.z - Math.cos(a) * 2.4; if (await A.evaluate(q => !tapado(...q) && !eOverlap({ r: 0.4, h: 1.8, y: 0.2 }, q[3], q[5]), [e.x, e.y + 1.2, e.z, x, e.y + 1.2, z])) { pon(J(0), x, z); break; } } // del mismo lado del muro
    await wait(500); J(0).ciclo[3] = 1; J(0).avisoDesmayo = false; await hasta('cae', () => !!J(0).caida); J(0).ciclo[3] = 0;
    await pag(A, 'A está en el suelo', () => st.inmovil); await hasta('lo levantan', () => !J(0).caida, 40000); await pag(A, 'A sabe quién fue', () => _t.some(t => /^TE LEVANTÓ .+ · BOMBEROS$/.test(t))); prueba('levanta', !J(0).st.inmovil, await A.evaluate(() => _t.slice(-3)));
    // B les dispara: se acaba para los dos
    await ir(B, J(1), 6); F.bomberos[0] = 40; J(1).golpes.push([e.id, e.max * 0.6, 0, 1, 1, 0, 0]); for (const p of [A, B]) await pag(p, 'los dos ven la pelea', () => COM_RED.ira[0] === 0); await hasta('disparan', () => w.hum.c[0].gr[0].est === 'combate');
    await pag(A, 'ya no conversan', () => !COMV.e); prueba('traicion', F.bomberos[0] === 1, [F.bomberos[0], await A.evaluate(() => _t.slice(-3))]);
  } catch (e) { fallas++; console.log('✗ redcom', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, ciclo.alijo.com?.bomberos, COM_RED.ira, _t.slice(-6)]))); } catch (q) { /* no alcanzó a abrir */ } }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
