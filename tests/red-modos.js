// Las defensas con acción propia (js/juego/zonas-modos.js) y el dato de Rubén (dato.js) en red, con dos navegadores, el servidor real y el Maipú real: lo que hace uno, le pasa a los dos.
// Uso: node tests/red-modos.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/zonas.js y tests/pendientes.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redmodos.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
async function pagina(b, url) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('response', r => { if (r.status() === 404 && !/modelos\/sonidos\//.test(r.url())) p.errs.push('404 ' + r.url()); /* los audios grabados no van en git */ }); p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'commit', timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  await p.evaluate(() => { for (const q of Object.values(OFI_)) q.ronda = null; }); // quietos en su puesto: aquí se prueba el trato, no la ronda (tests/cuerpos-pm.js)
  await p.evaluate(() => { setQuality('bajo'); setRes(256, 144); window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; const g = radio; radio = (t, ...a) => { _toasts.push(t); return g(t, ...a); }; });
  return p;
}
async function entra(p, url, boton) {
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .medica'); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 90000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
const dijo = (p, r) => p.evaluate(s => _toasts.some(t => new RegExp(s).test(t)), r);
(async () => {
  const [PORT] = await puertosLibres(1, 33); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, [A, B] = await Promise.all([0, 1].map(() => pagina(b, url + '?vocacion&prueba=real&intro=no')));
    await entra(A, url, '#redCrear'); await entra(B, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, z = w.mis.zona;
    const va = (j, q, pm = false) => { j.cola.length = 0; Object.assign(j.st, { x: q.x, y: q.y + 0.1, z: q.z, vx: 0, vy: 0, vz: 0, pm, hp: 1e5 }); }, limpia = () => { w.enemigos.length = 0; };
    const usa = async (p, txt) => { await hasta('usar ' + txt, () => p.evaluate(t => !!useCur && useCur.txt.startsWith(t), txt), 40000); await p.evaluate(() => doUse()); };
    w.alijo.gente.push('medica', 'mecanico');
    const E = await A.evaluate(() => { const x = -726, z = 33; return { x, y: groundYAt(x, z, 0.5), z }; });

    // ---- el purificador limpia el aire a los dos, y el dato de Rubén es el mismo para ambos: lo toma uno, cobran los dos
    z.m = 'habitaciones:1'; z.paso = 0; z.on = false; z.q = null; await hasta('sale el purificador', () => z.z?.id === 'purificador'); va(ja, E); va(jb, { ...E, x: E.x + 3 }); Object.assign(z.z, { e: 1, j: ja.id, v: true });
    for (const p of [A, B]) await hasta('aire limpio', () => p.evaluate(() => aireEntorno(st.x, st.y, st.z).limpio)); va(jb, { ...E, x: E.x + 14 }); await hasta('lejos no', () => B.evaluate(() => !aireEntorno(st.x, st.y, st.z).limpio)); z.m = ''; z.z = null;
    await hasta('hay dato', () => w.alijo.dat); const D = await Promise.all([A, B].map(async p => { await hasta('lo sabe', () => p.evaluate(() => datoCual(ciclo.alijo) >= 0)); return p.evaluate(() => { const i = datoCual(ciclo.alijo), c = CAJAS[i]; return { i, x: c.x, y: c.y || 0, z: c.z, n: ciclo.alijo.dat.n }; }); }));
    va(ja, D[0]); await hasta('puesto', () => w.suelo.P[D[0].i]?.d > 0); limpia(); const g0 = w.suelo.P[D[0].i].g; await hasta('A lo ve', () => A.evaluate(([i, g]) => SUV.red.P[i]?.g === g, [D[0].i, g0])); va(ja, D[0]); await A.evaluate(([i, g]) => misionPide('botin', 'toma', [i, g, 0, 1].join(':')), [D[0].i, g0]);
    for (const p of [A, B]) await hasta('sale otro', () => p.evaluate(n => ciclo.alijo.dat.n === n, D[0].n + 1)); await hasta('A sabe que fue suyo', () => dijo(A, 'ERA EL DATO')); await hasta('B sabe que lo encontraron', () => dijo(B, 'ENCONTRARON EL DATO')); prueba('datoDeADos', D[0].i === D[1].i, D); limpia();

    // ---- cortar la caja entre dos: A mantiene E y a los dos les avanza; al soltar se detiene. Después, el tablero de luz: lo sube B y se entera A
    const pone = async (m, paso) => { w.alijo.gente = ['medica', 'mecanico', 'maquinista']; Object.assign(z, { m, paso, on: false, t: 0, z: null, q: null }); const s = await A.evaluate(([m, k]) => zonaMis(m).pasos[k], [m, paso]); va(ja, s); va(jb, s); return s; };
    const tecla = (p, si) => p.evaluate(v => { keys.KeyE = v; }, si);
    const caja = await pone('taller:1', 1); await usa(A, 'CORTAR LA CAJA DE EVIDENCIAS'); await hasta('prendida', () => z.on && z.q); await tecla(A, true); await usa(A, 'MANTENER · CORTAR'); await hasta('corta', () => z.t > 2); limpia();
    await hasta('B lo ve', () => B.evaluate(() => !ZMV.el.hidden && ZONV.p.q.u && ZONV.p.t > 1)); await tecla(A, false); await hasta('suelta', () => !z.manos.size && !z.q.u); const t0 = z.t; await wait(600); const quieto = z.t === t0; limpia();
    const luz = await pone('enfermeria:1', 1); await usa(B, 'PRENDER EL REFRIGERADOR'); await hasta('enfría', () => z.on && z.q); z.t = luz.dura * 0.3; await hasta('se corta para los dos', async () => await A.evaluate(() => ZONV.p.q?.f) && await B.evaluate(() => ZONV.p.q?.f && zonaFaltan().length === 2)); va(jb, luz.tablero); limpia(); await usa(B, 'SUBIR EL AUTOMÁTICO'); await hasta('vuelve', () => !z.q.f); await hasta('A se entera', () => A.evaluate(() => ZONV.p.q && !ZONV.p.q.f)); limpia();
    await hasta('B recibe el aviso', () => dijo(B, 'VOLVIÓ LA LUZ'));
    prueba('defensasDeADos', quieto && caja.calla && !(await dijo(A, 'VOLVIÓ LA LUZ')), { t0, quieto });
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, usa: useCur && useCur.txt, zona: zonaFoto(ZONV.p) }))), p.errs.slice(0, 4)); console.log('✗ redmodos en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de modos en red fallaron` : 'modos en red OK'); process.exit(fallas ? 1 : 0);
})();
