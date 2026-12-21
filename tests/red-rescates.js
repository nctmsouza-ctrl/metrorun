// Rescates en red con dos navegadores, el servidor real y el Maipú real: uno rescata a la médica, los dos la ven caminar, los dos cobran y los dos la encuentran en PM-01. Y lo mismo sin servidor.
// Uso: node tests/red-rescates.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/rescates.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redresc.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
async function pagina(b, url) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'commit', timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { for (const q of Object.values(OFI_)) q.ronda = null; }); // quietos en su puesto: aquí se prueba el trato, no la ronda (tests/cuerpos-pm.js)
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
  const [PORT] = await puertosLibres(1, 29); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, [A, B, C] = await Promise.all(['?vocacion&prueba=real&intro=no', '?vocacion&prueba=real&intro=no', '?solo&prueba=real&intro=no'].map(q => pagina(b, url + q))); // cargan a la vez
    await entra(A, url, '#redCrear'); await entra(B, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, q = w.mis.resc.q.medica;
    const va = (j, x, y, z, pm = false) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, pm, hp: 1e5 }); };
    const xp = j => j.prog.lvl * 1e6 + j.prog.xp, x0 = [xp(ja), xp(jb)];

    // ---- hablarle trae la oleada; los dos ven su cuerpo
    va(ja, q.x + 1, 0.3, q.z); va(jb, q.x + 8, 0.3, q.z);
    for (const p of [A, B]) await hasta('cuerpo', () => p.evaluate(() => !!RESCV.c.medica && RESCV.c.medica.K.player.visible));
    await hasta('hablar', () => A.evaluate(() => !!useCur && useCur.txt === 'HABLAR CON CATALINA')); await A.evaluate(() => doUse());
    await hasta('oleada', () => q.f === 1 && w.enemigos.length >= 7); await hasta('los dos la oyen', async () => await dijo(A, 'sirena del oxígeno') && await dijo(B, 'sirena del oxígeno'));
    prueba('oleada', await A.evaluate(() => enemies.length > 0), { n: w.enemigos.length });

    // ---- sin Pesadillas, sigue al que le habló; su lugar llega a los dos
    w.enemigos.length = 0; await hasta('libre', () => q.f === 2 && q.de === ja.id); va(ja, q.x + 9, 0.3, q.z); const z0 = q.x;
    await hasta('camina', () => q.x > z0 + 4); const ve = p => p.evaluate(() => { const v = RESCV.p.q.medica; return [v.x, v.z, v.de]; });
    for (const p of [A, B]) await hasta('se ve donde está', async () => { const v = await ve(p); return Math.hypot(v[0] - q.x, v[1] - q.z) < 0.6 && v[2] === ja.id; });
    const txt = await A.evaluate(() => rescMio(RESCV.p.q.medica)), otro = await B.evaluate(() => rescMio(RESCV.p.q.medica));
    prueba('sigue', txt && !otro, { x: q.x, de: q.de });

    // ---- cerca del portón y con su guía abajo, entra: los dos cobran y los dos la ven en su puesto
    va(ja, 48.6, -6.39, -55.6, true); va(jb, 48.6, -6.39, -55.6, true); Object.assign(q, { x: 50, y: 0, z: -52, de: ja.id });
    for (const p of [A, B]) { await hasta('ya está', () => dijo(p, 'CATALINA, MÉDICA, YA ESTÁ EN PM-01')); await hasta('en su puesto', () => p.evaluate(() => escenas.current === 'metro-pm01' && !!OFIV.medica && OFIV.medica.K.player.visible && !RESCV.c.medica.K.player.visible), 40000); }
    const m = await A.evaluate(() => [OFI_.medica.x, OFI_.medica.y, OFI_.medica.z]); va(jb, m[0] - 0.9, m[1] + 0.2, m[2], true);
    await hasta('tienda', () => B.evaluate(() => !!useCur && useCur.txt === 'HABLAR CON CATALINA')); await B.evaluate(() => doUse());
    const L = await B.evaluate(() => [...document.querySelectorAll('#invFabrica li button')].map(q => q.textContent));
    const g = await A.evaluate(() => { cicloGuardar(); return redGuardado().alijo.gente; });
    prueba('rescatada', xp(ja) > x0[0] && xp(jb) > x0[1] && /Encargo · Antibióticos/.test(L[1]) && await dijo(B, 'Siéntate') && g.includes('medica'), { L, g });
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
    await A.close(); await B.close();

    // ---- sin servidor: las mismas reglas, y se guarda
    await C.click('#irSolo'); await C.click('#eligeEntrar'); await C.waitForFunction(() => started, null, { timeout: 60000 });
    await C.evaluate(() => { const q = RESCV.p.q.mecanico; ponerEn(st, q.x + 1, 0.3, q.z, 0); st.hp = 1e5; });
    await hasta('solo: hablar', () => C.evaluate(() => !!useCur && useCur.txt === 'HABLAR CON NACHO')); await C.evaluate(() => doUse());
    await hasta('solo: oleada', () => C.evaluate(() => RESCV.p.q.mecanico.f === 1)); await C.evaluate(() => { for (const e of enemies.slice()) removeEnemy(e); });
    await hasta('solo: libre', () => C.evaluate(() => RESCV.p.q.mecanico.f === 2));
    await C.evaluate(() => { const q = RESCV.p.q.mecanico; Object.assign(q, { x: 67.9, y: 0, z: -52 }); });
    await hasta('solo: en casa', () => C.evaluate(() => ciclo.alijo.gente.includes('mecanico') && GS.load().ciclo.alijo.gente.includes('mecanico')));
    await C.evaluate(() => toggleBigMap()); await wait(300); await C.evaluate(() => toggleBigMap());
    prueba('sinServidor', !C.errs.length, { errs: C.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, resc: rescFoto(RESCV.p) }))), p.errs.slice(0, 4)); console.log('✗ redresc en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de rescates en red fallaron` : 'rescates en red OK'); process.exit(fallas ? 1 : 0);
})();
