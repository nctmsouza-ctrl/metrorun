// Los eventos de la calle en pantalla: dos navegadores con el servidor real, y después uno jugando solo. El llamado, la marca, la persona, darle un cartucho, acompañarla, la carnada y los bultos. No saca fotos.
// Uso: node tests/red-calle.js   (parte de npm run test:lento; con "red" o "solo" al final corre esa mitad). Las reglas se prueban en tests/calle.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
delete process.env.SIN_CALLE;
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0; const parte = process.argv[2] || '';
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redcalle.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 59); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir', A, B; const errs = [];
  const pagina = async (url, alto = 450) => {
    const p = await (await b.newContext({ viewport: { width: 800, height: alto } })).newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !(m.location().url || '').endsWith('sonidos/lista.json')) errs.push(m.text() + ' ' + (m.location().url || '')); });
    await p.goto(`http://127.0.0.1:${PORT}/${url}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._t = []; const g = radio, h = toast; radio = (t, ...a) => { _t.push((a[2] || '') + ': ' + (a[0] || t)); return g(t, ...a); }; toast = (t, ...a) => { _t.push(t); return h(t, ...a); }; setInterval(() => { if (!st.inmovil) ciclo.aire.cartucho.seg = 600; }, 200); });
    return p;
  };
  const abrir = async (boton, voc) => {
    const p = await pagina('?vocacion');
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar');
    return p;
  };
  const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 30000 }); };
  const usos = (p, t) => p.evaluate(t => _t.filter(q => q.includes(t)).length, t);
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    if (parte !== 'solo') {
    A = await abrir('#redCrear', 'medica'); B = await abrir('#redUnirse', 'veterinario');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, C = w.mis.calle, J = i => sala.jugadores[i];
    const hasta = async (n, q, t = 25000) => { paso = n; const fin = Date.now() + t; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pon = (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.2, z, vx: 0, vy: 0, vz: 0, hp: 1000, invuln: 1e6, pm: false }); };
    const saca = async tipo => { C.va = tipo; C.ev = null; C.prox = 0; C.f = 1e3; pon(J(0), 60, -12); pon(J(1), 62, -12); await hasta('sale ' + tipo, () => { w.hora = 12; if (!C.ev) w.enemigos.length = 0; return C.ev?.tipo === tipo; }, 40000); C.va = null; C.prox = 1e9; return C.ev; };
    const llega = async (p, i, e, d = 1.4) => { pon(J(i), e.x + d, e.z); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 2, [e.x + d, e.z]); };

    // el que se queda sin aire: los dos oyen, uno le da su cartucho
    let e = await saca('sinaire');
    for (const p of [A, B]) await pag(p, 'oyen y lo ven en el mapa', () => CALV.f?.tipo === 'sinaire' && _t.some(t => t.startsWith('RUBÉN: ') && / metros|al lado/.test(t)) && _t.some(t => t.startsWith(calNombre(CALV.f).toUpperCase())));
    await A.evaluate(() => { drawBigMap(); drawBigMap(); });
    await llega(A, 0, e); await llega(B, 1, e, -1.4); for (const p of [A, B]) await pag(p, 'lo ven', () => CALV.K?.player.visible && useCur?.txt.startsWith('DARLE UN CARTUCHO'));
    await A.evaluate(() => useCur.fn()); const sin = await usos(A, 'NECESITAS UN CARTUCHO');
    const antes = await A.evaluate(() => { backpack.add('cartucho', 2); ciclo.aire.repuestos.push(nuevoCartucho('basico'), nuevoCartucho('basico')); useCur.fn(); return [backpack.quantity('cartucho'), ciclo.aire.repuestos.length]; });
    await pag(A, 'lo aceptan', () => CALV.f.f === CAL_F.va && !CALV.da); await pag(B, 'B se entera', () => CALV.f.f === CAL_F.va && _t.some(t => t.includes('Era el tuyo')));
    prueba('cartucho', sin === 1 && antes[0] === 1 && antes[1] === 1 && w.alijo.com[Object.keys(w.alijo.com).filter(k => Array.isArray(w.alijo.com[k]))[e.ci]][0] === 15, { sin, antes });
    // con la persona ya servida, el que insiste recupera el suyo
    await B.evaluate(() => { backpack.add('cartucho', 1); CALV.da = nuevoCartucho('basico', 77); backpack.soltar('cartucho', 1); calPideRegla('aire', CALV.f.id); });
    await pag(B, 'vuelve', () => !CALV.da && backpack.quantity('cartucho') === 1 && ciclo.aire.repuestos.at(-1).seg === 77); prueba('vuelve', true, 1);
    // se para y se va corriendo, a la vista de los dos, hasta que nadie lo ve
    { const de = [e.x, e.z]; for (const p of [A, B]) await pag(p, 'lo ven correr', ([x, z]) => CALV.K && CALV.f.p[4] === 0 && Math.hypot(CALV.q.x - x, CALV.q.z - z) > 6 && Math.hypot(CALV.s.vx, CALV.s.vz) > 2 && !useCur?.txt.startsWith('DARLE'), de);
      await hasta('se fue', () => C.ev !== e); for (const p of [A, B]) await pag(p, 'ya no está', () => !CALV.f && !CALV.K); prueba('se va', true, 1); }

    // rescate: salen, se le salva y lo acompaña A
    e = await saca('auxilio'); for (const p of [A, B]) await pag(p, 'nuevo llamado', id => CALV.f?.id === id, e.id);
    await llega(A, 0, e, 14); await llega(B, 1, e, 3); await hasta('lo cercan', () => e.f === 1); const n = e.L.length; await pag(A, 'las ve', () => enemies.length > 2);
    for (const q of w.enemigos) q.hp = 0; w.enemigos.length = 0; const vacia = setInterval(() => { if (e.f < 3) w.enemigos.length = 0; }, 20); await hasta('queda libre', () => e.f === 2); clearInterval(vacia);
    await llega(A, 0, e); await pag(A, 'lo acompaña', () => useCur?.txt.startsWith('ACOMPAÑAR AL METRO')); await A.evaluate(() => useCur.fn());
    await pag(A, 'A lo guía', () => useCur?.txt.startsWith('PEDIRLE QUE ESPERE')); await llega(B, 1, e, 1); await pag(B, 'B lo ve guiado', () => useCur?.txt.startsWith('PEDIRLE QUE TE SIGA'));
    const x0 = e.q.x; for (let i = 0; i < 10; i++) { const s = J(0).st; e.q.rastro.push([s.x + i * 0.7, s.y, s.z]); } pon(J(0), J(0).st.x + 7, J(0).st.z); await pag(B, 'B lo ve caminar', x => Math.abs(CALV.q.x - x) > 1.5, x0);
    { const P = await A.evaluate(() => ({ x: RESC_PM.x, z: RESC_PM.z })); e.q.de = null; e.q.rastro = []; await llega(A, 0, P, 12); await llega(B, 1, P, 13); Object.assign(e.q, { x: P.x + 2, z: P.z }); } // ya en el portón
    await hasta('llega', () => !C.ev); for (const p of [A, B]) { await pag(p, 'se va', () => !CALV.f && !CALV.K); await pag(p, 'agradece', () => _t.some(t => t.includes('Desde aquí conozco el camino'))); }
    prueba('rescate', n >= 5, { n, xp: await A.evaluate(() => prog.xp) });

    // la carnada y el bulto de cada uno
    e = await saca('trampa'); for (const p of [A, B]) await pag(p, 'señal sin nombre', () => CALV.caja && NOCV.cajas.some(c => c.id === 'c' + CALV.caja) && _t.some(t => t.startsWith('SEÑAL SIN NOMBRE')));
    await llega(A, 0, e); await llega(B, 1, e, -1.4); await pag(A, 'salta', () => _t.some(t => t.includes('Gracias por venir'))); const m = e.L.length; w.enemigos.length = 0;
    const cosas = []; for (const p of [A, B]) { await pag(p, 'puede abrir', () => useCur?.txt === 'REVISAR LAS COSAS'); cosas.push(await p.evaluate(() => { useCur.fn(); const k = Object.keys(NOCV.cajas[0].band.contents?.() || {}).length || NOCV.cajas[0].band.Q?.size; closeBackpack(); return k; })); }
    pon(J(0), 60, -12); pon(J(1), 62, -12); for (const p of [A, B]) await pag(p, 'se recoge', () => !CALV.f && !NOCV.cajas.length); prueba('trampa', m >= 4 && cosas.every(c => c > 1), { m, cosas });

    // la grabación: un círculo, y al abrir el bolso se borra
    e = await saca('grabacion'); for (const p of [A, B]) await pag(p, 'círculo', () => !!CALV.f?.zona); await A.evaluate(() => drawBigMap());
    await llega(A, 0, e); w.enemigos.length = 0; await pag(A, 'bolso', () => useCur?.txt === 'ABRIR EL BOLSO'); await A.evaluate(() => { useCur.fn(); closeBackpack(); }); await pag(B, 'ya no se busca', () => CALV.f.f === CAL_F.fin && !CALV.f.zona); prueba('grabacion', true, 1);

    // el cerco: suena para los dos
    e = await saca('cerco'); for (const p of [A, B]) await pag(p, 'golpes', () => !!CALV.fierro); await pag(A, 'terminan', () => !CALV.fierro); await hasta('salen', () => !C.ev || C.ev.f === 1); prueba('cerco', !!C.ev && C.ev.L.length >= 3, C.ev?.L.length);
    await A.close(); await B.close(); A = B = null;
    }
    if (parte !== 'red') {
    // jugando solo, sin servidor
    const S = A = await pagina('?solo&prueba=real&calle=auxilio');
    await S.evaluate(() => { if (!started) { document.querySelector('#elige .medica')?.click(); $('eligeEntrar').click(); } }); await pag(S, 'parte', () => started);
    await S.evaluate(() => { window._ir = (x, z) => { st.x = PS.x = x; st.z = PS.z = z; st.y = PS.y = 0.2; st.vx = st.vz = st.vy = 0; }; setInterval(() => { st.hp = 1000; }, 50); _ir(60, -12); });
    await pag(S, 'sale solo', () => CALV.f?.tipo === 'auxilio' && _t.some(t => t.startsWith('RUBÉN'))); await S.evaluate(() => _ir(CALV.q.x + 12, CALV.q.z));
    await pag(S, 'lo cercan solo', () => CALV.f.f === 1 && CALV.K); await S.evaluate(() => { window._m = setInterval(() => { for (const e of enemies.slice()) removeEnemy(e); }, 20); }); await pag(S, 'libre solo', () => CALV.f.f === 2);
    await S.evaluate(() => _ir(CALV.q.x + 1.2, CALV.q.z)); await pag(S, 'usar solo', () => useCur?.txt.startsWith('ACOMPAÑAR')); await S.evaluate(() => useCur.fn()); await pag(S, 'guía solo', () => CALV.f.f === 3 && useCur?.txt.startsWith('PEDIRLE QUE ESPERE'));
    await S.evaluate(() => { drawBigMap(); CAL_SOLO.ev.yo.humano.hp = 1; }); prueba('solo', await S.evaluate(() => prog.xp > 0 && ciclo.alijo.com !== undefined), await S.evaluate(() => _t.slice(-4)));
    }
  } catch (e) { fallas++; console.log('✗ redcalle', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, CALV.f, _t.slice(-6)]))); } catch (q) { /* no alcanzó a abrir */ } }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
