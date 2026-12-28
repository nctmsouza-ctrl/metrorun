// La gente de PM-01 en una partida de a dos: los dos ven a las mismas personas en los mismos lugares, caminan hasta donde manda el servidor y queda guardado.
// Uso: node tests/red-vecinos.js   (parte de npm run red)
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos');
escenaChica();
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redvec.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 15000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
async function abrir(b, url, boton) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(url + '?vocacion&prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 60000 }); await p.evaluate(() => { for (const q of Object.values(OFI_)) q.ronda = null; }); // quietos en su puesto: aquí se prueba el trato, no la ronda (tests/cuerpos-pm.js)
  await p.evaluate(() => { window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; });
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .medica'); await p.click('#eligeEntrar');
  await p.waitForFunction(() => enRed, null, { timeout: 60000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 41); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear'), B = await abrir(b, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    const va = (j, q) => { j.cola.length = 0; Object.assign(j.st, { x: q[0], y: q[1] + 0.2, z: q[2], vx: 0, vy: 0, vz: 0, pm: true }); };
    // los dos en la base: ven a las mismas diez personas, en el mismo lugar, y nadie dentro de un mueble
    va(ja, [55, -6.85, -77]); va(jb, [55.5, -6.85, -76]);
    const lee = p => p.evaluate(() => ({ n: Object.values(VECV.o).filter(o => o.listo && o.K.player.visible).length, g: VECV.v && Object.fromEntries(Object.entries(VECV.v.g).map(([k, q]) => [k, q.en + q.k])), x: Object.fromEntries(Object.entries(VECV.o).map(([k, o]) => [k, [o.x, o.z]])) }));
    await hasta('los diez armados', async () => (await lee(A)).n === 10 && (await lee(B)).n === 10, 60000);
    const a1 = await lee(A), b1 = await lee(B);
    prueba('losMismosEnLosDos', JSON.stringify(a1.g) === JSON.stringify(b1.g) && Object.keys(a1.g).length === 10, a1.g);
    // el servidor manda a Eladio a otro lado: los dos lo ven caminar y llegar
    const v = w.vec, otro = v.g.eladio.en === 'compuerta' ? ['rincon', 5] : ['compuerta', 0]; Object.assign(v.g.eladio, { en: otro[0], k: otro[1], sale: v.dia + 0.2, min: v.dia + 0.2 }); v.foto = null;
    await hasta('camina', () => A.evaluate(() => VECV.o.eladio.fase === 'anda' && VECV.o.eladio.vel > 0.3), 30000);
    await hasta('llega en los dos', async () => (await Promise.all([A, B].map(p => p.evaluate(q => VECV.o.eladio.en === q && VECV.o.eladio.fase === 'hace', otro[0])))).every(Boolean), 90000);
    const a2 = await lee(A), b2 = await lee(B), d = Math.hypot(a2.x.eladio[0] - b2.x.eladio[0], a2.x.eladio[1] - b2.x.eladio[1]);
    prueba('llegaEnLosDos', d < 0.1, { d, en: otro.join('') });
    // lo que falta se nota en los dos: Norma abre una caja del alijo, la correa se paga una sola vez y Moisés tose
    Object.assign(v, { comida: 4, agua: 3, fan: 0.2, aire: 0.4 }); Object.assign(w.alijo.stock, { conservas: 2, scrap: 9 }); v.g.moises.d[2] = 0.7; v.foto = null;
    const cosas = p => p.evaluate(() => ({ latas: VEF.latas[0].count, comida: VECV.v.comida, fan: VECV.v.fan, agua: VEF.agua.filter(q => q.visible).length, pulmon: vefPulmon(VECV.v.g.moises), conservas: ciclo.alijo.stock.conservas, scrap: ciclo.alijo.stock.scrap || 0 }));
    await hasta('Norma abre una caja', async () => (await Promise.all([A, B].map(cosas))).every(q => q.latas > 10 && q.pulmon === 2 && q.conservas === 1), 20000);
    const c1 = await cosas(A), c2 = await cosas(B); prueba('laFaltaSeVeIgual', c1.latas === c2.latas && c1.agua === 1 && c2.agua === 1, [c1, c2]);
    await A.evaluate(() => misionPide('vecinos', 'correa')); await B.evaluate(() => misionPide('vecinos', 'correa'));
    await hasta('ventilador arreglado', async () => (await Promise.all([A, B].map(cosas))).every(q => q.fan > 0.5 && q.scrap === 1), 20000);
    prueba('laCorreaSePagaUnaVez', w.alijo.stock.scrap === 1 && v.fan < 0.6, { fan: v.fan, scrap: w.alijo.stock.scrap });
    await hasta('tose en los dos', async () => { for (const p of [A, B]) await p.evaluate(() => { const o = VECV.o.moises; if (!o.tos) o.tf = Math.min(o.tf ?? 1, 0.2); else window._tosio = true; }); return (await Promise.all([A, B].map(p => p.evaluate(() => !!window._tosio)))).every(Boolean); }, 60000);
    prueba('tose', true, 1);
    // muere alguien: los dos lo saben, su cama queda tapada con la vela prendida, y quien lo quería lo dice
    v.g.moises.d[2] = 1.2; v.g.moises.d[0] = 1.2; v.ult = -99; v.foto = null; await hasta('muere', () => !!v.g.moises.muere, 30000);
    for (const p of [A, B]) await p.evaluate(() => { cam.yaw += Math.PI; }); va(ja, [55, -6.85, -60]); va(jb, [55.5, -6.85, -60]);
    await hasta('la cama tapada', async () => (await Promise.all([A, B].map(p => p.evaluate(() => VED.cama.moises === 'tapada' && VED.vela.moises.visible && !VECV.o.moises.K.player.visible)))).every(Boolean), 60000);
    prueba('elDueloEnLosDos', (await Promise.all([A, B].map(p => p.evaluate(() => chaToca('isidora').tema?.[0])))).join() === 'd_moises,d_moises' && v.g.isidora.pena > 0, v.g.isidora.pena);
    // queda guardado en el PC de quien creó la partida
    const g = await A.evaluate(() => { cicloGuardar(); return { en: GS.load().ciclo.vec.g.eladio.en, n: Object.keys(redGuardado().vec.g).length }; });
    prueba('seGuarda', g.en === otro[0] && g.n === 10, g);
    const errs = [...A.errs, ...B.errs].filter(e => !/404/.test(e)); prueba('sinErrores', !errs.length, errs);
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, abierto: inventario.abierto, lista: [...document.querySelectorAll('#invFabrica li button')].map(q => q.textContent).slice(0, 12) }))), p.errs.slice(0, 4)); console.log('✗ redvec en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de la gente en red fallaron` : 'gente en red OK'); process.exit(fallas ? 1 : 0);
})();
