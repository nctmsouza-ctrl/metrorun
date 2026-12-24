// Conversar con un líder en la partida en red: dos navegadores con el servidor real. Respuestas con el teclado, el voto de la sala, lo que lee el compañero, la tijera y la alianza. No saca fotos.
// Uso: node tests/red-dialogos.js   (parte de npm run test:lento). Las reglas se prueban en tests/dialogos.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} reddlg.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 59); process.env.PORT = String(PORT);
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
    const lid = F.lid.bomberos, osv = () => w.hum?.c[0]?.sl.map(s => s.e).find(e => e && e.hu.cuerpo === 'osvaldo');
    F.bomberos[0] = 62; lid.cura = 'soledad'; w.hora = 12; pon(J(0), -314, 150); pon(J(1), -318, 150); await hasta('despiertan', osv, 60000);
    for (const p of [A, B]) await p.evaluate(() => setInterval(() => { if (!st.inmovil) ciclo.aire.cartucho.seg = 600; }, 200));
    const e = osv(), junto = async (p, j, d, g = 0) => { const r = e.g.rotation.y + g, x = e.x - Math.sin(r) * d, z = e.z - Math.cos(r) * d; pon(j, x, z); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 2, [x, z]); };
    const dice = p => p.evaluate(() => [$('charla').hidden, $('charla').querySelector('p').textContent, [...document.querySelectorAll('#charla li span')].map(s => s.firstChild.textContent)]);
    const espera = (p, t) => pag(p, 'dice ' + t, t => !$('charla').hidden && $('charla').querySelector('p').textContent.includes(t), t);
    const mantiene = async (p, k, q) => { await p.keyboard.down(k); await hasta('mantiene ' + k, q); await p.keyboard.up(k); };
    // hola: nombre de quien vendó, tres respuestas que caben en la pantalla, y el 1 no dispara
    await junto(A, J(0), 2.4); await junto(B, J(1), 3.4, 0.7); await pag(A, 'A ve a Osvaldo', () => useCur?.txt === 'HABLAR CON OSVALDO'); await A.keyboard.press('e'); await espera(A, 'vendaste a Soledad');
    const h = await dice(A), caja = await A.evaluate(() => { const r = $('charla').getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left >= s.left, r.right <= s.right, r.bottom <= s.bottom, r.top >= s.top + s.height * 0.35, $('backpack').hidden]; });
    await espera(B, 'vendaste a Soledad'); const b1 = await dice(B); const bala = await A.evaluate(() => { AR.antesBalas = JSON.stringify(ARMI); return !!keys.Digit1; });
    await A.keyboard.press('1'); await espera(A, 'La tiene la Ximena'); prueba('hola', h[2].length === 3 && caja.every(Boolean) && b1[2].length === 0 && !bala && await A.evaluate(() => !keys.Digit1), { h, caja, b1 });
    await A.keyboard.press('1'); await espera(A, 'No para mí'); for (const p of [A, B]) await pag(p, 'los dos lo anotan', () => _t.some(t => t.startsWith('ANOTADO')) && comLid(0).pedido); prueba('pedido', lid.pedido === 1 && !J(0).dlg, await A.evaluate(() => { BM.on = true; drawBigMap(); BM.on = false; return 1; }));
    // entregarla y votar: una pulsación corta no basta; B vota que no y queda igual, después que sí
    F.tij = 1; await pag(A, 'llega la tijera', () => comMemoria().tij === 1); await A.keyboard.press('e'); await espera(A, 'lo conozco'); await A.keyboard.press('1'); await espera(A, '¿vas tú?');
    await A.keyboard.press('1'); await wait(300); const corta = !w.hum.voto && !!J(0).dlg; await mantiene(A, '1', () => !!w.hum.voto); await espera(A, 'Convérsenlo'); await pag(B, 'B ve el voto', () => !$('votoCom').hidden);
    const v = await B.evaluate(() => $('votoCom').textContent); await mantiene(B, '2', () => !w.hum.voto); const no = !lid.ali; await espera(A, 'ni entre ustedes'); await pag(B, 'se cierra', () => $('votoCom').hidden);
    await A.keyboard.press('e'); await espera(A, '¿vas tú?'); await mantiene(A, '1', () => !!w.hum.voto); await pag(B, 'B vota', () => dlgVotando()); await mantiene(B, '1', () => !w.hum.voto); await espera(A, 'también es de ustedes');
    for (const p of [A, B]) await pag(p, 'los dos son aliados', () => comAliado(0) && _t.some(t => t === 'SON ALIADOS DE LOS BOMBEROS')); prueba('alianza', corta && no && lid.ali === 1 && v.includes('QUIERE ALIARSE CON LOS BOMBEROS'), v);
    // la carpa del estadio se arma y se puede tomar; guardar lleva la alianza; cambiar cosas abre la lista de siempre
    const g = await A.evaluate(() => { saveSession(); cicloGuardar(); const g = redGuardado().alijo.com; return [g.lid.bomberos.ali, g.tij, DLGV.tijera.g.visible, DLGV.tijera.g.children.length === 8]; });
    await pag(A, 'se fue el texto', () => $('charla').hidden); await A.keyboard.press('e'); await espera(A, 'nadie te va a apurar'); await A.keyboard.press('2'); await pag(A, 'se abre la lista', () => inventario.abierto && document.querySelectorAll('#invFabrica li').length > 3); await A.evaluate(() => closeBackpack()); prueba('guardado', g.join() === '1,2,false,true', g);
    // cae lejos: llegan dos y lo levanta uno de ellos
    const [x, z] = await A.evaluate(() => CALLE_LUGARES.slice().sort((p, q) => Math.hypot(p[0] - 60, p[1] - 60) - Math.hypot(q[0] - 60, q[1] - 60))[0]); pon(J(0), x, z); pon(J(1), x + 90, z); await pag(A, 'A llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 2, [x, z]); J(0).ciclo[3] = 1; J(0).avisoDesmayo = false; await hasta('cae', () => !!J(0).caida); J(0).ciclo[3] = 0;
    await pag(A, 'los ve venir', () => enemies.some(e => e.hu && ['soledad', 'rodrigo'].includes(e.hu.cuerpo))); await hasta('lo levantan', () => !J(0).caida, 50000); await pag(A, 'sabe quién fue', () => _t.some(t => /^TE LEVANTÓ .+ · BOMBEROS$/.test(t))); prueba('socorro', !J(0).st.inmovil, await A.evaluate(() => _t.slice(-3)));
  } catch (e) { fallas++; console.log('✗ reddlg', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(JSON.stringify(await p.evaluate(() => [st.x, st.z, useCur && useCur.txt, ciclo.alijo.com, DLGV.d, DLGV.voto, _t.slice(-6)]))); } catch (q) { /* no alcanzó a abrir */ } }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
