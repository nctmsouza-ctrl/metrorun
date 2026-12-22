// Personaje propio: se entra con él a la partida de un amigo o a la propia, vuelve con lo que ganó, y se elige, lleva en archivo y borra desde el inicio.
// Uso: node tests/red-personajes.js   (parte de npm run red)
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('torre,plaza,feria');
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} personajes.${n} ${JSON.stringify(d)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 30); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'), url = `http://127.0.0.1:${PORT}/`; let b, paso = '';
  const hasta = async (n, f, t = 30000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await new Promise(r => setTimeout(r, 50)); } };
  try {
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const errs = [], cargar = async (p, q = '') => { await p.goto(url + q); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { setQuality('bajo'); setRes(320, 180); }); };
    const pagina = async () => { const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, acceptDownloads: true })).newPage(); p.setDefaultNavigationTimeout(90000); p.on('pageerror', e => errs.push(e.message)); await cargar(p); return p; };
    const sala = () => [...partidas.salas.values()][0], cierra = () => hasta('sala cerrada', () => !partidas.salas.size);
    const dentro = async p => { paso = 'dentro'; await p.waitForFunction(() => enRed && started, null, { timeout: 60000 }); };
    const crea = async (p, nombre) => { await p.click('#redCrear'); if (nombre) { await p.click('#elige .vecina'); await p.fill('#eligeTuNombre', nombre); } await p.click('#eligeEntrar'); await dentro(p); await p.click('#invitaCerrar'); };
    const une = async p => { await p.click('#redUnirse'); await p.fill('#redIp', sala().codigo); await p.click('#eligeEntrar'); await dentro(p); };
    const lleva = p => p.evaluate(() => ({ nombre: prog.nombre, voc: prog.voc, lvl: prog.lvl, xp: prog.xp, chatarra: backpack.quantity('scrap'), arma: JSON.stringify(ARMI), rep: ciclo.aire.repuestos.map(c => Math.round(c.seg)).join() }));
    const A = await pagina(), B = await pagina();

    // B tenía una partida de antes de este cambio: pasa a ser su primer personaje, con mochila y armas
    await B.evaluate(() => { const bag = backpack.exportState(); bag.stock = [...bag.stock.filter(([k]) => k !== 'scrap'), ['scrap', 3]]; localStorage.clear(); localStorage.setItem('cv_gs_v1', JSON.stringify({ v: 1, scene: 'superficie', bag, ciclo: { arm: { g: { pistol: 40 }, m: {} } } })); localStorage.setItem('cv_prog', JSON.stringify({ lvl: 31, xp: 7, kills: 2, voc: 'medica', nombre: 'Berta' })); });
    await cargar(B); const viejo = await B.evaluate(() => pjLee());
    prueba('antiguo', viejo.lista.length === 1 && viejo.lista[0].lvl === 31 && viejo.lista[0].nombre === 'Berta' && viejo.actual === viejo.lista[0].id, { n: viejo.lista.length });

    // entra con ella a la partida de A, gana cosas, y vuelven con ella; su propia partida no cambia
    await crea(A, 'Ana'); const gsB = await B.evaluate(() => localStorage.getItem('cv_gs_v1'));
    await une(B); const j = sala().jugadores[1], llego = await lleva(B);
    prueba('entraAjena', llego.nombre === 'Berta' && llego.voc === 'medica' && llego.lvl === 31 && llego.chatarra === 3 && /"pistol":40/.test(llego.arma) && j.prog.lvl === 31 && j.nombre === 'Berta' && j.vocacion === 'medica' && j.arm.g.pistol === 40, { llego, servidor: [j.prog.lvl, j.nombre, j.vocacion, j.arm.g.pistol] });
    await B.evaluate(() => { addXP(need(31) + 5); backpack.add('scrap', 2); backpack.add('cartucho', 1); }); await B.waitForFunction(() => ciclo.aire.repuestos.length === backpack.quantity('cartucho')); await B.evaluate(() => { ciclo.aire.repuestos[0].seg = 55; });
    const sale = await lleva(B); await cargar(B); await hasta('B salió', () => sala().jugadores.length === 1);
    const queda = await B.evaluate(() => [localStorage.getItem('cv_gs_v1'), pjActual().lvl, $('continueDonde').textContent]);
    prueba('vuelveConLoGanado', sale.lvl === 32 && sale.chatarra === 5 && queda[0] === gsB && queda[1] === 32 && /Berta.*nivel 32/.test(queda[2]), { sale, queda: queda.slice(1) });

    // la misma en su propia partida, y de vuelta en otra: igual a como salió
    await cargar(A); await cierra(); await B.click('#continueBtn'); await dentro(B); const propia = await lleva(B);
    prueba('enLaPropia', propia.lvl === 32 && propia.chatarra === 5 && propia.voc === 'medica' && propia.arma === sale.arma && propia.rep === sale.rep, { propia });
    prueba('sinBonoAjeno', await B.evaluate(() => { const s = ciclo.salida || nuevaSalida(); return s.xp === xpTotal(); }), {});
    await cargar(B); await cierra();

    // partida nueva con la misma: refugio de cero, personaje entero
    await crea(B); const nueva = await lleva(B); prueba('partidaNueva', nueva.lvl === 32 && nueva.chatarra === 5 && await B.evaluate(() => pjLee().lista.length) === 1, { nueva }); await cargar(B); await cierra();

    // el duelo va parejo y no toca al personaje
    const antes = await B.evaluate(() => JSON.stringify(pjLee())); await B.click('#redDuelo'); await B.click('#eligeEntrar'); await dentro(B); await B.evaluate(() => { addXP(5000); cicloGuardar(); });
    prueba('duelo', sala().jugadores[0].prog.lvl === 1 && await B.evaluate(() => JSON.stringify(pjLee())) === antes, {}); await cargar(B); await cierra();

    // archivo: sale de un navegador, entra en otro y sirve; basura y más de la cuenta, no
    await B.click('#irPersonajes'); const [baja] = await Promise.all([B.waitForEvent('download'), B.click('#pjGuardar')]), archivo = await baja.path();
    const C = await pagina(); await C.click('#irPersonajes'); await C.setInputFiles('#pjArchivo', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await C.waitForFunction(() => $('redMsg').classList.contains('mal'));
    await C.setInputFiles('#pjArchivo', { name: 'b.json', mimeType: 'application/json', buffer: require('fs').readFileSync(archivo) }); await C.waitForFunction(() => pjActual()?.nombre === 'Berta');
    const enC = await C.evaluate(() => ({ lvl: pjActual().lvl, bag: pjActual().bag.stock.find(([k]) => k === 'scrap')?.[1], marcado: document.querySelector('#eligeLista input:checked').closest('label').textContent }));
    prueba('archivo', baja.suggestedFilename() === 'metrorunners-berta.json' && enC.lvl === 32 && enC.bag === 5 && /Berta/.test(enC.marcado), enC);

    // lleno, con todo a la vista; se elige con cuál seguir y se borra a la segunda
    const lleno = await C.evaluate(() => { const q = pjActual(); for (let i = 0; i < 5; i++) pjPone({ ...q, id: pjId() + i, nombre: 'Copia ' + i, lvl: i + 1 }); return pjSube(JSON.stringify({ metrorunners: 'personaje', personaje: { ...q, id: 'otroid123' } })); });
    await C.click('#eligeVolver'); await C.click('#irPersonajes'); const cabe = [];
    for (const [w, h] of [[2560, 1440], [1280, 720], [800, 450]]) { await C.setViewportSize({ width: w, height: h }); cabe.push(await C.evaluate(() => { const r = [$('eligeLista'), $('eligeFicha'), $('elige').querySelector('header'), $('pjCargar')].map(e => e.getBoundingClientRect()); return r.every(q => q.bottom <= innerHeight + 1 && q.right <= innerWidth + 1) && r[2].bottom <= Math.min(r[0].top, r[1].top) + 1; })); }
    await C.setViewportSize({ width: 960, height: 540 });
    const n6 = await C.evaluate(() => document.querySelectorAll('#eligeLista label').length); await C.click('#eligeLista label:has-text("Copia 2")'); await C.click('#eligeEntrar'); const usa = await C.evaluate(() => [pjActual().nombre, prog.nombre, prog.lvl, $('elige').hidden].join());
    await C.click('#irPersonajes'); await C.click('#pjBorrar'); const una = await C.evaluate(() => pjLee().lista.length); await C.click('#pjBorrar'); const dos = await C.evaluate(() => [pjLee().lista.length, pjLee().lista.some(q => q.nombre === 'Copia 2'), !!pjActual()].join());
    prueba('elegirYBorrar', /Ya tienes 6/.test(lleno) && cabe.every(Boolean) && n6 === 6 && usa === 'Copia 2,Copia 2,3,true' && una === 6 && dos === '5,false,true', { lleno, cabe, n6, usa, una, dos });
    prueba('sinErrores', !errs.length, errs.slice(0, 4));
  } catch (e) { prueba('en "' + paso + '"', false, e.message.split('\n').slice(0, 2)); }
  if (b) await b.close(); console.log(fallas ? fallas + ' fallaron' : 'personajes OK'); process.exit(fallas ? 1 : 0);
})();
