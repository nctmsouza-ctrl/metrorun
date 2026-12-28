// El alijo con el mouse, en una partida del servidor y con un compañero: cada cosa queda donde se suelta, sigue ahí al volver a abrir y se avisa si otro se la llevó.
// Uso: node tests/alijo.js   (abre un navegador)
process.env.MAPA_PRUEBA = 'real'; process.env.SIN_CALLE = '1'; process.env.PORT = process.env.PORT || String(20000 + Math.floor(Math.random() * 9000)); process.env.FALLAS_LOG = require('path').join(require('os').tmpdir(), 'fallas-alijo.log');
const { chromium } = require('playwright'), { partidas } = require('../server'), WS = require('ws');
const PORT = process.env.PORT;
(async () => {
  const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await nav.newPage({ viewport: { width: 1280, height: 720 } }); p.setDefaultTimeout(150000);
  let fallas = 0; const errores = []; p.on('pageerror', e => errores.push(e.message));
  const prueba = (n, ok, r) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} alijo.${n} ${JSON.stringify(r)}`); };
  await p.addInitScript(() => Object.defineProperty(document, 'hasFocus', { value: () => true }));
  await p.goto(`http://127.0.0.1:${PORT}/?vocacion`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv);
  // el compañero es solo una conexión: abre la sala y la página entra
  const yo = await p.evaluate(() => ({ v: RED_VERSION, huella: redHuella() })), c = new WS(`ws://127.0.0.1:${PORT}/red`);
  await new Promise((ok, no) => { c.on('open', () => c.send(JSON.stringify({ t: 'crear', ...yo, vocacion: 'medica', nombre: 'Ana', lvl: 3, xp: 0, codigo: '' }))); c.on('message', m => { m = JSON.parse(m); if (m.t === 'dentro') ok(); if (m.t === 'error') no(new Error(m.texto)); }); });
  setInterval(() => c.readyState === 1 && c.send('{"t":"c","c":[]}'), 200);
  const s = [...partidas.salas.values()][0]; await p.evaluate(k => { $('redUnirse').click(); $('redIp').value = k; $('eligeEntrar').click(); }, s.codigo);
  await p.waitForFunction(() => enRed && started && red.med.mensajes > 5);
  await p.evaluate(() => { renderPost = () => {}; }); // sin tarjeta de video cada movimiento del mouse esperaba un cuadro entero
  const A = s.mundo.alijo, amigo = s.jugadores[0], [x, z] = await p.evaluate(() => CONFIG.volver.reservas.usa), y = await p.evaluate(() => escenas.metroBase.levels.base);
  Object.assign(A.stock, { scrap: 20, circuit: 11, medkit: 3, revolver: 1 });
  setInterval(() => s.jugadores.forEach((j, i) => Object.assign(j.st, { x: x + i, y, z: z - 1.5, vx: 0, vy: 0, vz: 0, pm: true, hp: 100, inmovil: false })), 30);
  await p.waitForFunction(() => st.pm && ciclo.alijo.stock.scrap >= 20 && Math.abs(st.z - CONFIG.volver.reservas.usa[1] + 1.5) < 0.2);
  // el lugar: el aviso sale frente al mueble y no desde la enfermería, que está detrás
  const lugar = await p.evaluate(() => { const u = escenas.get('metro-pm01').interactables.find(i => /^ALIJO/.test(i.txt)), z = st.z, r = { frente: u.si() }; st.z = u.z + 2; r.detras = u.si(); st.z = z; r.choca = PMR.cajas.some(b => b.x0 <= u.x && b.x1 >= u.x && b.z0 > u.z && b.z0 < u.z + 1); updReservas(true); r.ve = RES_.hay.filter(([id]) => RESV[id].visible).map(q => q[0]).join(); return r; });
  prueba('mueble', lugar.frente && !lugar.detras && lugar.choca && lugar.ve === 'remedios,electronica,cajon', lugar);
  await p.evaluate(() => { localStorage.removeItem('cv_alijo'); alijoAbrir(); });
  const donde = (ban, id) => p.evaluate(([b, i]) => { const q = (b ? alijoCuad : backpack.rejilla()).piezas.find(p => p.id === i && p.x >= 0); return q ? [q.x, q.y] : null; }, [ban, id]);
  const punto = (ban, cx, cy) => p.evaluate(([b, X, Y]) => { const e = $(b ? 'invOtroCampo' : 'invCampo').getBoundingClientRect(), k = e.width / (b ? CONFIG.inventario.bandeja : CONFIG.inventario.ancho); return [e.left + k * (X + 0.5), e.top + k * (Y + 0.5)]; }, [ban, cx, cy]);
  const toma = async (ban, id, b2, X, Y) => { const a = await punto(ban, ...await donde(ban, id)), q = await punto(b2, X, Y); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, { steps: 3 }); await p.mouse.move(...q, { steps: 3 }); };
  const hay = (ban, id, X, Y) => p.waitForFunction(([b, i, X, Y]) => (b ? alijoCuad : backpack.rejilla()).piezas.some(q => q.id === i && q.x === X && q.y === Y), [ban, id, X, Y], { timeout: 20000 }).then(() => true, () => false);
  const lleva = async (n, ban, id, b2, X, Y) => { await toma(ban, id, b2, X, Y); await p.mouse.up(); prueba(n, await hay(b2, id, X, Y), await donde(b2, id)); };
  await lleva('mueveDentro', 1, 'circuit', 1, 4, 4);
  await lleva('sacaALaCasilla', 1, 'revolver', 0, 4, 2);
  // apretar O con algo agarrado lo suelta; un arma soltada en su ranura llega a ella
  await toma(1, 'medkit', 1, 3, 5); await p.keyboard.press('KeyO'); await p.mouse.move(500, 300); await p.mouse.up();
  prueba('ordenarAgarrando', await p.evaluate(() => !document.querySelector('.fantasma:not([hidden])')), errores);
  A.stock.revolver = 1; await p.evaluate(() => { backpack.soltar('revolver'); inventario.refrescar(); }); await p.waitForFunction(() => alijoCuad.piezas.some(q => q.id === 'revolver'));
  await toma(1, 'revolver', 1, 2, 5); const ran = await p.evaluate(() => { const e = document.querySelector('[data-r="secundaria"]').getBoundingClientRect(); return [e.left + e.width / 2, e.top + e.height / 2]; }); await p.mouse.move(...ran, { steps: 3 }); await p.mouse.up();
  prueba('aLaRanura', await p.waitForFunction(() => backpack.ranura('secundaria') === 'revolver', null, { timeout: 20000 }).then(() => true, () => false), ran);
  const mia = await p.evaluate(() => backpack.rejilla().piezas.find(q => CONFIG.municion[q.id]).id);
  await lleva('guardaEnLaCasilla', 0, mia, 1, 1, 3);
  await p.waitForFunction(id => ciclo.alijo.stock[id] > 0, mia);
  const foto = () => p.evaluate(() => JSON.stringify(alijoCuad.exportar())), antes = await foto();
  await p.evaluate(() => { closeBackpack(); alijoAbrir(); }); prueba('sigueAlReabrir', await foto() === antes, antes);
  await p.evaluate(() => { closeBackpack(); alijoCuad.cargar([]); alijoPuesto = false; alijoAbrir(); }); prueba('sigueOtroDia', await foto() === antes, antes);
  // el compañero se lleva lo que tengo agarrado
  await toma(1, 'scrap', 1, 2, 5); amigo.usos.push(['alijo', 'saca', 'scrap:20']);
  const dice = await p.waitForFunction(() => /lo sacaron antes/.test($('invFicha').textContent), null, { timeout: 20000 }).then(() => true, () => false); await p.mouse.up();
  prueba('otroSeLoLlevo', dice && !await donde(1, 'scrap'), dice);
  prueba('sinErrores', !errores.length, errores);
  await nav.close(); console.log(fallas ? `${fallas} fallaron` : 'alijo OK'); process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
