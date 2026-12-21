// Los bultos en red, en la escena chica: dos navegadores y el servidor real. Uno deja, el otro lo ve y lo saca; lo que no cabe vuelve; los dos piden lo mismo a la vez; armas con su desgaste.
// Uso: node tests/red-bultos.js   (parte de npm run red). No saca fotos.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos');
escenaChica();
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redbul.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 10000) => { const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
async function abrir(b, url, boton) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/lista\.json/.test(m.location().url)) p.errs.push(m.text()); });
  await p.goto(url + '?vocacion&prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 60000 });
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .medica'); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 31); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear'), B = await abrir(b, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    const va = (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.2, z, vx: 0, vy: 0, vz: 0, pm: false }); };
    va(ja, 24, 12); va(jb, 25, 12); for (const p of [A, B]) await hasta('en la calle', () => p.evaluate(() => escenas.current === 'superficie' && Math.hypot(st.x - 24.5, st.z - 12) < 2));
    const hay = (p, id) => p.evaluate(id => backpack.quantity(id), id), ven = p => p.evaluate(() => BULTOS.map(b => [b.n, Object.fromEntries(b.band.Q)]));
    const mismos = async q => { const s = JSON.stringify(q); return JSON.stringify(await ven(A)) === s && JSON.stringify(await ven(B)) === s; };

    const s0 = await A.evaluate(() => { backpack.add('scrap', 9); const n = backpack.quantity('scrap'); bultoDejar('scrap', 4); return n; });
    await hasta('los dos ven el bulto', () => mismos([[1, { scrap: 4 }]])); prueba('losDosVen', await hay(A, 'scrap') === s0 - 4, { A: await ven(A), B: await ven(B) });

    // B lo abre como en el juego y toma todo
    await hasta('B lo tiene a mano', () => B.evaluate(() => !!useCur && useCur.txt === 'BULTO')); const b0 = await hay(B, 'scrap');
    await B.evaluate(() => doUse()); await hasta('abierto', () => B.evaluate(() => inventario.abierto)); await B.keyboard.press('KeyT');
    await hasta('B lo sacó', async () => await hay(B, 'scrap') === b0 + 4); await hasta('se fue para los dos', () => mismos([]));
    // con la bandeja aún abierta, vuelve a dejar: sigue en la misma
    await B.evaluate(() => { bultoAbierto.band.meter('scrap', 2); }); await hasta('bulto nuevo', () => mismos([[2, { scrap: 2 }]]));
    const misma = await B.evaluate(() => BULTOS[0].band === bultoAbierto.band && inventario.abierto); await B.evaluate(() => closeBackpack()); prueba('sacaElOtro', misma, { misma });

    // los dos piden lo mismo en el mismo momento: solo uno lo recibe
    const antes = await hay(A, 'scrap') + await hay(B, 'scrap'); await Promise.all([A, B].map(p => p.evaluate(() => { const q = BULTOS[0].band; q.ajusta(); q.sacar(q.cuad.piezas[0], 2); })));
    await hasta('vacío', () => mismos([])); await wait(300); const total = await hay(A, 'scrap') + await hay(B, 'scrap'); prueba('noSeDuplica', total === antes + 2, { antes, total });

    // cartuchos con su aire, y un arma gastada con su silenciador
    ja.arm.g.pistol = 77; ja.arm.m.pistol = ['silenciador'];
    await A.evaluate(() => { ciclo.aire.repuestos.length = 0; const k = backpack.quantity('cartucho'); if (k) backpack.soltar('cartucho', k); backpack.add('cartucho', 1); ciclo.aire.repuestos.push(nuevoCartucho('basico', 41)); bultoDejar('cartucho', 1); });
    await A.evaluate(() => { if (!backpack.quantity('revolver')) backpack.darArma('revolver'); bultoDejar('revolver', 1); }); ja.arm.g.revolver = 33; // llega antes que el pedido
    await hasta('los dos', async () => { const q = (await ven(B))[0]; return q && q[1].cartucho === 1 && q[1].revolver === 1; });
    await B.evaluate(() => { const k = backpack.quantity('cartucho'); if (k) backpack.soltar('cartucho', k); ciclo.aire.repuestos.length = 0; const q = BULTOS[0].band; q.ajusta(); for (const p of q.cuad.piezas.slice()) q.sacar(p, p.n); });
    await hasta('B los tiene', async () => await hay(B, 'revolver') === 1 && await hay(B, 'cartucho') === 1); const seg = await B.evaluate(() => ciclo.aire.repuestos.map(c => Math.round(c.seg)));
    prueba('aireYDesgaste', seg.join() === '41' && jb.arm.g.revolver === 33 && !ja.arm.g.revolver, { seg, B: jb.arm.g, A: ja.arm.g });

    // trampas: cosas que no existen, lejos, más de las que hay; y lleno, vuelve lo que no cupo
    await hasta('nada', () => mismos([]));
    await A.evaluate(() => { for (const q of ['__proto__:1:0:0', 'scrap:-3:0:0', 'scrap:1.5:0:0', 'nada:1:0:0']) misionPide('bulto', 'pon', q); misionPide('bulto', 'saca', '9:scrap:1'); }); await wait(400); const basura = (w.bultos || []).length;
    await A.evaluate(() => { misionPide('bulto', 'pon', 'medkit:2:0:0'); }); await hasta('dejado', () => mismos([[(w.bultos[0] || {}).n, { medkit: 2 }]]));
    va(jb, 60, 12); await wait(500); const m0 = await hay(B, 'medkit'); await B.evaluate(() => { const b = BULTOS[0]; misionPide('bulto', 'saca', b.n + ':medkit:1'); }); await wait(400); const lejos = await hay(B, 'medkit') === m0 && w.bultos[0].Q.medkit === 2;
    prueba('trampas', !basura && lejos, { basura, lejos });
    const c0 = await A.evaluate(() => { window._no = 0; const f = bultoLlega; bultoLlega = e => { if (e.t === 'bultoNo') _no += e.n; return f(e); }; misionPide('bulto', 'pon', 'almadena:1:0:0'); for (let i = 0; i < 40; i++) misionPide('bulto', 'pon', 'medkit:9:0:0'); return 1; });
    await hasta('lleno', () => A.evaluate(() => _no > 0)); prueba('lleno', !!c0, { dentro: w.bultos[0].Q, vuelve: await A.evaluate(() => _no) });
    prueba('sinErrores', !A.errs.length && !B.errs.length, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; console.log('✗ redbul:', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de bultos en red fallaron` : 'bultos en red OK'); process.exit(fallas ? 1 : 0);
})();
