// El botín que se ve, en red: dos navegadores y el servidor real en City Point. Los dos ven lo mismo, lo que toma uno desaparece para el otro y nada se duplica.
// Uso: node tests/red-botin.js   (parte de npm run red; mapa real). FOTO=/tmp/x deja x-A.png y x-B.png. Las reglas: tests/botin-suelo.js.
process.env.SIN_ENEMIGOS = '1';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redbotin.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 60000) => { const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(60); } };
async function abrir(b, url, boton) {
  const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; window.__rp = renderPost; renderPost = () => { if (window.__dib) __rp(0.016); }; } catch (e) { return setTimeout(f, 20); } }; f(); });
  await p.goto(url + '?vocacion', { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 240000 });
  const clic = s => p.evaluate(s => document.querySelector(s).click(), s);
  await clic(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await clic('#elige .medica'); await clic('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 240000 });
  if (boton === '#redCrear') await clic('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 37); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: [...(process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear'), B = await abrir(b, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, J = sala.jugadores;
    const c = await A.evaluate(() => { const i = CAJAS.findIndex(c => c.id === 'cp-1-foto'), c = CAJAS[i]; return { i, x: c.x, y: c.y, z: c.z }; });
    const quietos = setInterval(() => J.forEach((j, n) => { j.cola.length = 0; Object.assign(j.st, { x: c.x + n * 0.3, y: c.y + 0.02, z: c.z, vx: 0, vy: 0, vz: 0, pm: false, hp: 100 }); }), 30);
    const ven = p => p.evaluate(i => SUV.ve.filter(q => q.i === i).map(q => [q.k, q.id, q.n, +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2)]), c.i), hay = (p, id) => p.evaluate(id => backpack.quantity(id), id);
    const iguales = async n => { const [a, d] = [await ven(A), await ven(B)]; return a.length === n && JSON.stringify(a) === JSON.stringify(d); };
    await hasta('el servidor lo llenó', () => w.suelo?.P[c.i]); const L = w.suelo.P[c.i].L; await hasta('los dos ven todo', () => iguales(L.length), 120000);
    prueba('losDosVenLoMismo', true, { n: L.length, L: await ven(A) });
    if (process.env.FOTO) for (const [n, p] of [['A', A], ['B', B]]) { await p.evaluate(() => { window.__dib = true; }); await wait(4000); await p.screenshot({ path: process.env.FOTO + '-' + n + '.png', timeout: 120000 }); await p.evaluate(() => { window.__dib = false; }); }

    // los dos piden la misma cosa en el mismo momento: la recibe uno solo
    const id = L[0][0], n = L[0][2], antes = await hay(A, id) + await hay(B, id);
    await Promise.all([A, B].map(p => p.evaluate(i => sueloPide(SUV.ve.find(q => q.i === i && q.k === 0)), c.i))); await hasta('se fue para los dos', () => iguales(L.length - 1)); await wait(400);
    const total = await hay(A, id) + await hay(B, id); prueba('noSeDuplica', total === antes + n && L[0][2] === 0, { id, n, antes, total });

    // B se lleva el resto de una vez, y A lo ve vacío; el mueble queda anotado como revisado para los dos
    const t0 = await B.evaluate(() => Object.values(SUV.red.P).length); await B.evaluate(async i => { for (const q of SUV.ve.filter(q => q.i === i)) { sueloPide(q); await new Promise(r => setTimeout(r, 60)); } }, c.i);
    await wait(900); const queda = L.reduce((s, q) => s + q[2], 0), a = await ven(A), d = await ven(B), nq = L.filter(q => q[2] > 0).length; prueba('AVeLoQueTomoB', a.length === nq && JSON.stringify(a) === JSON.stringify(d), { queda, nq, t0 });
    const abre = await Promise.all([A, B].map(p => p.evaluate(i => abreEn(CAJAS[i]) > 0, c.i))); prueba('revisadoParaLosDos', abre.every(v => v === !queda), abre);
    clearInterval(quietos); prueba('sinErrores', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].slice(0, 5));
  } catch (e) { fallas++; console.log('✗ redbotin', e.message.slice(0, 500)); } finally { if (b) await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) fallaron` : 'red-botin OK'); process.exit(fallas ? 1 : 0);
})();
