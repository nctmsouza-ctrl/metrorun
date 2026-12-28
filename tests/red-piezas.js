// Las piezas con nombre del taller en red, con dos navegadores, el servidor real y el Maipú real: la pista, quién la lleva, soltarla, instalarla y que el taller suba para los dos.
// Uso: node tests/red-piezas.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/zonas.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redpiezas.${n} ${JSON.stringify(d)}`); };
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
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, z = w.mis.zona, P = await A.evaluate(() => ({ L: PZA_.lista.prensa.lugares, T: Object.fromEntries(['prensa', 'generador'].map(k => { const q = pzDonde(k); return [k, { x: q.x, y: -6.85, z: q.z }]; })) }));
    const va = (j, q, pm = false) => { j.cola.length = 0; Object.assign(j.st, { x: q.x, y: q.y + 0.1, z: q.z, vx: 0, vy: 0, vz: 0, pm, hp: 1e5 }); }, limpia = () => { w.enemigos.length = 0; };
    const usa = async (p, txt) => { await hasta('usar ' + txt, () => p.evaluate(t => !!useCur && useCur.txt.startsWith(t), txt), 40000); await p.evaluate(() => doUse()); };
    w.alijo.gente.push('mecanico'); w.alijo.pzl = { prensa: 1 }; z.m = 'taller:0';

    // ---- el papel del lugar equivocado les dice a los dos dónde está
    va(ja, P.L[0]); await usa(A, 'LEER EL CARTÓN'); for (const p of [A, B]) await hasta('se enteran', () => p.evaluate(() => ZONV.p.z?.v && zonaFaltan().length === 1 && zonaFaltan()[0].nombre === PZA_.lista.prensa.lugares[1].nombre));
    prueba('pista', await dijo(B, 'ferretería del poniente'), { l: z.z.l });

    // ---- A la levanta: B la ve en sus manos, A anda más lento y no la puede tomar otro
    va(ja, P.L[1]); va(jb, P.L[1]); await usa(A, 'LEVANTAR'); await hasta('en las manos', () => z.z.e === 1 && z.z.j === ja.id); const n = w.enemigos.length; limpia();
    await hasta('A la lleva', () => A.evaluate(() => !!CUERPO.bulto && pzKilos() === 38 && !!pzFP())); await hasta('B la ve', () => B.evaluate(id => !!otros.get(id).K.bulto && !CUERPO.bulto && !pzKilos(), ja.id));
    await hasta('le pesa', () => ja.ciclo[0] > 1); const otro = await B.evaluate(() => !!useCur && /LEVANTAR/.test(useCur.txt)), acepta = ja.st.peso >= 1;
    prueba('cargaAUno', n >= 5 && !otro && acepta, { n, otro, peso: ja.st.peso });

    // ---- la suelta con E lejos de todo y la toma B; se desconecta y queda en el suelo
    const E = await A.evaluate(() => { const x = -726, z = 33; return { x, y: groundYAt(x, z, 0.5), z }; }); va(ja, E); va(jb, { ...E, x: E.x + 1 }); await hasta('pisa', () => z.z.x < -700);
    await hasta('nada cerca', () => A.evaluate(() => !useCur && st.x < -700)); await A.evaluate(() => doUse()); await hasta('en el suelo', () => z.z.e === 2); await hasta('B la ve en el suelo', () => B.evaluate(() => PZV.suelo.prensa[0].visible)); await hasta('A sin bulto', () => A.evaluate(() => !CUERPO.bulto));
    await usa(B, 'LEVANTAR'); await hasta('la lleva B', () => z.z.e === 1 && z.z.j === jb.id); await hasta('A la ve en B', () => A.evaluate(id => !!otros.get(id).K.bulto, jb.id));

    // ---- en el refugio: B la instala y queda a la vista para los dos; con la última, el taller sube solo
    va(ja, P.T.generador, true); va(jb, P.T.prensa, true); await usa(B, 'INSTALAR LA PRENSA'); for (const p of [A, B]) await hasta('puesta', () => p.evaluate(() => ciclo.alijo.pz.prensa === 1 && PZV.puestas.prensa.visible && ZONV.p.paso === 1 && !CUERPO.bulto));
    z.paso = 2; await hasta('sale el generador', () => z.z?.id === 'generador'); Object.assign(z.z, { e: 1, j: ja.id }); await usa(A, 'INSTALAR EL GENERADOR');
    for (const p of [A, B]) { await hasta('nivel 2', () => p.evaluate(() => ciclo.alijo.taller === 1 && PZV.puestas.generador.visible && tallerLista().some(q => q.id === 'b9'))); await hasta('lo dice', () => dijo(p, 'SUBIÓ EL TALLER A NIVEL 2')); }
    const g = await A.evaluate(() => { cicloGuardar(); return redGuardado().alijo; }); prueba('subeSolo', g.taller === 1 && g.pz.prensa === 1 && g.pz.generador === 1 && g.abre.taller === 1, { pz: g.pz, abre: g.abre });

    // ---- se va el que la llevaba: queda en el suelo para el otro
    z.m = 'taller:1'; z.paso = 0; await hasta('sale el torno', () => z.z?.id === 'torno'); va(jb, E); va(ja, E); Object.assign(z.z, { e: 1, j: jb.id, v: true }); await hasta('la pisa', () => z.z.x < -700); await B.close(); await hasta('queda', () => z.z.e === 2, 30000); await usa(A, 'LEVANTAR EL TORNO'); await hasta('la toma A', () => z.z.e === 1 && z.z.j === ja.id);
    prueba('siSeVa', true, z.z);
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, usa: useCur && useCur.txt, zona: zonaFoto(ZONV.p) }))), p.errs.slice(0, 4)); console.log('✗ redpiezas en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de piezas en red fallaron` : 'piezas en red OK'); process.exit(fallas ? 1 : 0);
})();
