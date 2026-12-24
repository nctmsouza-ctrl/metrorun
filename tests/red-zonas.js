// Niveles de zona en red con dos navegadores, el servidor real y el Maipú real: uno acepta la misión de Catalina, los dos ven sus puntos, y al entregarla la enfermería se puede mejorar y cambia para los dos. Y lo mismo sin servidor.
// Uso: node tests/red-zonas.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/zonas.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redzonas.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
async function pagina(b, url) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('response', r => { if (r.status() === 404 && !/modelos\/sonidos\//.test(r.url())) p.errs.push('404 ' + r.url()); /* los audios grabados no van en git */ }); p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'commit', timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  await p.evaluate(() => { for (const q of Object.values(OFI_)) q.ronda = null; }); // quietos en su puesto: aquí se prueba el trato, no la ronda (tests/cuerpos-pm.js)
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; const g = radio; radio = (t, ...a) => { _toasts.push(t); return g(t, ...a); }; });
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
  const [PORT] = await puertosLibres(1, 31); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, [A, B, C] = await Promise.all(['?vocacion&prueba=real&intro=no', '?vocacion&prueba=real&intro=no', '?solo&prueba=real&intro=no'].map(q => pagina(b, url + q))); // cargan a la vez
    await entra(A, url, '#redCrear'); await entra(B, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, z = w.mis.zona, m = await A.evaluate(() => ZON_.misiones.enfermeria[0]);
    const va = (j, q, pm = false) => { j.cola.length = 0; Object.assign(j.st, { x: q.x, y: q.y + 0.1, z: q.z, vx: 0, vy: 0, vz: 0, pm, hp: 1e5 }); }, limpia = () => { w.enemigos.length = 0; };
    const ofi = await A.evaluate(() => ({ ...OFI_.medica })), junto = { x: ofi.x - 0.9, y: ofi.y + 0.1, z: ofi.z }, xp = j => j.prog.lvl * 1e6 + j.prog.xp, x0 = [xp(ja), xp(jb)];
    const usa = async (p, txt) => { await hasta('usar ' + txt, () => p.evaluate(t => !!useCur && useCur.txt === t, txt), 40000); await p.evaluate(() => doUse()); };
    w.alijo.gente.push('medica'); w.alijo.rev = (w.alijo.rev || 0) + 1;

    // ---- se la pide a Catalina; mientras tanto la mejora sale trancada
    va(ja, junto, true); await usa(A, 'HABLAR CON CATALINA');
    const L = await A.evaluate(() => [...document.querySelectorAll('#invFabrica li button')].map(q => q.textContent)), tr = await A.evaluate(() => { const q = alijoMejoras().find(k => k.que === 'enfermeria'); return [q.puede, q.nota]; });
    await A.evaluate(() => oficioLista('medica')[0].hacer()); await hasta('aceptada', () => z.m === 'enfermeria:0');
    for (const p of [A, B]) await hasta('la oyen', () => dijo(p, 'esterilizador'));
    prueba('acepta', /Turno de noche/.test(L[0]) && tr[0] === false && /Primero, la misión de Catalina/.test(tr[1]), { L: L[0], tr });

    // ---- los tres puntos, repartidos entre los dos; cada uno desaparece para ambos
    const P = m.pasos[0].que;
    for (let i = 0; i < P.length; i++) { const [j, p] = i % 2 ? [jb, B] : [ja, A]; va(j, P[i]); await usa(p, 'TOMAR · ' + P[i].nombre); await hasta('tomado', () => z.paso === 1 || !!z.h[P[i].id]); limpia(); }
    for (const p of [A, B]) await hasta('paso 2 en pantalla', () => p.evaluate(() => ZONV.p.paso === 1 && ZONV.g['enfermeria:0:1'].g.visible && !ZONV.g['enfermeria:0:agua'].g.visible));

    // ---- prender y aguantar
    const s = m.pasos[1]; va(ja, s); va(jb, s); await usa(B, s.nombre); await hasta('prendido', () => z.on); await hasta('llegan', () => w.enemigos.length >= s.n + 1);
    const n = w.enemigos.length; z.t = s.dura - 0.5; limpia(); for (const p of [A, B]) await hasta('listo', () => dijo(p, 'ya está frío'));

    // ---- de vuelta: los dos cobran, se paga la mejora y la enfermería cambia para los dos
    va(ja, junto, true); va(jb, { ...junto, z: junto.z + 1.2 }, true); await usa(A, 'HABLAR CON CATALINA');
    for (const p of [A, B]) await hasta('cumplida', () => dijo(p, 'MISIÓN CUMPLIDA'));
    Object.assign(w.alijo.stock, await A.evaluate(() => ENF_.cuesta[1])); w.alijo.rev = (w.alijo.rev || 0) + 1;
    await hasta('se puede pagar', () => A.evaluate(() => alijoMejoras().find(q => q.que === 'enfermeria').puede)); await A.evaluate(() => alijoMejoras().find(q => q.que === 'enfermeria').hacer());
    for (const p of [A, B]) await hasta('se ve en nivel 2', () => p.evaluate(() => ciclo.alijo.enf === 1 && ZONAS_NIVEL.enfermeria.g[0].visible && !ZONAS_NIVEL.enfermeria.g[1].visible));
    const g = await A.evaluate(() => { cicloGuardar(); return redGuardado().alijo.abre; });
    prueba('cumple', xp(ja) > x0[0] && xp(jb) > x0[1] && g.enfermeria === 1, { n, g });
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
    await A.close(); await B.close();

    // ---- sin servidor: las mismas reglas, se marca en el mapa y se guarda
    await C.click('#irSolo'); await C.click('#eligeEntrar'); await C.waitForFunction(() => started, null, { timeout: 60000 });
    await C.evaluate(() => { ciclo.alijo.gente.push('medica'); Object.assign(ZONV.p, { m: 'enfermeria:0' }); const q = zonaPasoDe(ZONV.p).que[0]; ponerEn(st, q.x, q.y + 0.1, q.z, 0); st.hp = 1e5; });
    await usa(C, 'TOMAR · ' + P[0].nombre); await hasta('solo: tomado', () => C.evaluate(() => zonaFaltan().length === 2 && enemies.length > 0));
    await C.evaluate(() => toggleBigMap()); await wait(300); await C.evaluate(() => toggleBigMap());
    await C.evaluate(() => { zonaSigue(ZONV.p); zonaSigue(ZONV.p); ZONV.p.m = ''; ciclo.alijo.abre = { enfermeria: 1 }; cicloGuardar(); });
    // cada zona nueva por su tecla: dormir y mandar el tren; y todo lo que cambia de nivel aparece
    await C.evaluate(() => { const A = ciclo.alijo; A.gente.push('maquinista'); A.stock.bencina = 1; escenas.go('metro-pm01', { zone: 'base', instant: true }); });
    // sin servidor: Catalina limpia un cartucho vacío, las habitaciones suben pagando y el nivel de la enfermería alarga el filtro
    const K = await C.evaluate(() => { const A = ciclo.alijo, m = OFI_.medica; ponerEn(st, m.x - 0.9, m.y + 0.1, m.z, 0); st.pm = true; A.stock.cartucho = 1; A.cart = [nuevoCartucho('basico', 0)]; A.stock.venda = 1; const n = ciclo.aire.repuestos.length, l = oficioLista('medica').find(q => /^Limpiar/.test(q.nombre)), puede = l.puede; l.hacer();
      const h = () => alijoMejoras().find(q => q.que === 'habitaciones'); Object.assign(A.stock, h().cost); const hab = [h().puede, h().nota]; h().hacer(); const enf = alijoMejoras().find(q => q.que === 'enfermeria'); Object.assign(A.stock, enf.cost); alijoMejoras().find(q => q.que === 'enfermeria').hacer(); const r = [puede, ciclo.aire.repuestos.length - n, ciclo.aire.repuestos.at(-1)?.seg, A.stock.cartucho || 0, A.cart.length, ...hab, A.habitaciones, A.enf]; A.habitaciones = 0; return r; });
    await hasta('solo: filtro', () => C.evaluate(() => st.filtro === 0.95)); prueba('catalinaYHabitaciones', K.join() === 'true,1,120,0,0,true,,1,1', K);
    await C.evaluate(() => { const q = ZON_.habitaciones.camas[1]; ponerEn(st, q[0], -6.8, q[1], 0); }); await hasta('solo: litera', () => C.evaluate(() => !!useCur && /^DESCANSAR/.test(useCur.txt))); await C.evaluate(() => doUse());
    await hasta('solo: descanso', () => C.evaluate(() => st.descanso === ZON_.habitaciones.aire[0]));
    await C.evaluate(() => { const q = OFI_.maquinista; ponerEn(st, q.x + 1, q.y + 0.1, q.z, 0); }); await usa(C, 'HABLAR CON DON WASHINGTON');
    const T = await C.evaluate(() => oficioLista('maquinista').map(q => q.nombre)); await C.evaluate(() => { oficioLista('maquinista').find(q => q.nombre === 'Mandar el tren').hacer(); });
    await hasta('solo: tren', () => C.evaluate(() => ciclo.alijo.viaje > 0 && oficioLista('maquinista').some(q => q.nombre === 'El tren anda afuera')));
    await C.evaluate(() => { for (const z of ['enf', 'taller', 'habitaciones', 'anden']) ciclo.alijo[z] = 2; }); await hasta('solo: nivel 3 a la vista', () => C.evaluate(() => Object.values(ZONAS_NIVEL).length === 4 && Object.values(ZONAS_NIVEL).every(z => z.g.length === 2 && z.g.every(g => g.visible && g.children.length > 0))));
    prueba('zonasNuevas', T.some(t => /^Misión · Vía libre/.test(t)) && T.some(t => /Tren de nivel 2/.test(t)), T);
    prueba('sinServidor', !C.errs.length && await C.evaluate(() => GS.load().ciclo.alijo.abre.enfermeria === 1), { errs: C.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, zona: zonaFoto(ZONV.p) }))), p.errs.slice(0, 4)); console.log('✗ redzonas en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de zonas en red fallaron` : 'zonas en red OK'); process.exit(fallas ? 1 : 0);
})();
