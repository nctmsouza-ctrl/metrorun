// Taller y trueque en red, en la escena chica: dos navegadores y el servidor real. Panel del banco, mejora, fabricar, reparar, silenciador, arma rota, tienda de Nacho, encargo y rescate.
// Uso: node tests/red-taller.js   (parte de npm run red). No saca fotos.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos');
escenaChica();
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redtal.${n} ${JSON.stringify(d)}`); };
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
  const [PORT] = await puertosLibres(1, 27); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear'), B = await abrir(b, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    const va = (j, q) => { j.cola.length = 0; Object.assign(j.st, { x: q[0], y: q[1] + 0.2, z: q[2], vx: 0, vy: 0, vz: 0, pm: true }); };
    const [banco, armero, medica] = await A.evaluate(() => [[TAL_.x, -6.85, TAL_.z], [OFI_.mecanico.x - 0.9, OFI_.mecanico.y, OFI_.mecanico.z], [OFI_.medica.x - 0.9, OFI_.medica.y, OFI_.medica.z]]);
    const usa = t => hasta('punto ' + t, () => A.evaluate(t => escenas.current === 'metro-pm01' && !!useCur && useCur.txt.startsWith(t), t));
    const lista = p => p.evaluate(() => ({ titulo: $('backpackTitle').textContent, h3: document.querySelector('#invFabrica h3').textContent, L: [...document.querySelectorAll('#invFabrica li button')].map(q => q.textContent) }));
    const aprieta = (...t) => A.evaluate(t => { const q = [...document.querySelectorAll('#invFabrica li button')].find(q => { const lee = q.textContent + [...q.querySelectorAll('[aria-label]')].map(c => c.ariaLabel); return t.every(k => lee.includes(k)); }); if (!q || q.disabled) return false; q.click(); return true; }, t);
    const pone = s => { w.alijo.stock = s; };

    // ---- el banco abre el taller; subir de nivel cambia la lista para los dos
    va(ja, banco); va(jb, banco); await usa('TALLER'); await A.evaluate(() => doUse());
    await hasta('panel', () => A.evaluate(() => inventario.abierto)); const l1 = await lista(A);
    w.alijo.abre = { taller: 2 }; // sus misiones ya hechas (tests/zonas.js)
    for (const n of [1, 2]) { pone({ rota: 4, herram: 1, pieza: 1, circuit: 20, scrap: 45 }); await hasta('materiales ' + n, () => aprieta('Taller de nivel ' + (n + 1))); await hasta('nivel en los dos ' + n, async () => await A.evaluate(n => ciclo.alijo.taller === n, n) && await B.evaluate(n => ciclo.alijo.taller === n, n)); }
    const l3 = await lista(A);
    prueba('niveles', l1.titulo === 'Taller · nivel 1' && l1.h3 === 'Reparar y fabricar' && l1.L.some(t => /Chaleco liviano/.test(t)) && !l1.L.some(t => /Balas/.test(t)) && l3.L.some(t => /Balas 9 mm ×50/.test(t)) && l3.L.some(t => /Silenciador/.test(t)), { l1, n3: l3.L.length });

    // ---- fabricar balas y poner un silenciador: se gasta el alijo compartido y el arma cambia
    pone({ scrap: 60, polvora: 10, circuit: 20, rota: 1 }); const b0 = await A.evaluate(() => backpack.quantity('b9')), ruido = await A.evaluate(() => armaMia('pistol').ruido);
    await hasta('fabrica', () => aprieta('Balas 9 mm ×50')); await hasta('balas', () => A.evaluate(n => backpack.quantity('b9') === n + 50, b0));
    await hasta('silenciador', () => aprieta('Silenciador · Pistola 9 mm')); await hasta('arma con silenciador', () => A.evaluate(r => armaMia('pistol').ruido < r, ruido));
    await hasta('cargador', () => aprieta('Cargador ampliado · Pistola 9 mm')); await hasta('arma con cargador', () => A.evaluate(() => armaMia('pistol').cap > ARMAS.pistol.cap));
    const m = await A.evaluate(() => ({ estado: armaEstado('pistol'), cabe: (backpack.cargar('pistol', 99), backpack.cargador('pistol')) })), otro = await B.evaluate(() => [armaMia('pistol') === ARMAS.pistol, ciclo.alijo.stock.polvora]);
    prueba('fabricar', /Silenciador/.test(m.estado) && m.cabe > 16 && otro[0] && otro[1] === 8 && w.alijo.stock.polvora === 8 && ja.arm.m.pistol.length === 2, { m, otro });

    // ---- pasar munición: con Y va la del arma que el otro tiene en la mano; lo que no le cabe vuelve
    await A.evaluate(() => closeBackpack()); await B.evaluate(() => empunar('pistol', true)); await hasta('A ve su pistola', () => A.evaluate(() => [...otros.values()][0].K.arma === 'pistol' && !!pasaA()));
    const cuenta = p => p.evaluate(() => backpack.quantity('b9')), pa = await cuenta(A), pb = await cuenta(B); await A.keyboard.press('KeyY');
    await hasta('llega', async () => await cuenta(B) > pb); const pa1 = await cuenta(A), pb1 = await cuenta(B);
    await B.evaluate(() => backpack.add('b9', backpack.room('b9') - 5)); const pb2 = await cuenta(B); await A.evaluate(() => munPasa('b9')); await hasta('vuelve lo que no cabe', async () => await cuenta(A) === pa1 - 5);
    prueba('pasar', pa - pa1 === pb1 - pb && pb1 - pb === 32 && await cuenta(B) === pb2 + 5, { pa, pa1, pb, pb1 });

    // ---- arma rota: el aviso llega a su PC, no dispara y el servidor no acepta sus tiros; se repara con chatarra
    ja.arm.g.pistol = await A.evaluate(() => TAL_.dura.pistol); await hasta('rota', () => A.evaluate(() => armRota(ARMI, 'pistol')));
    const rota = await A.evaluate(() => { closeBackpack(); empunar('pistol', true); AR.cd = 0; const z = escenas.active; const q = backpack.cargador('pistol'); Object.defineProperty(z, 'combat', { value: true, configurable: true, writable: true }); const d = disparar(); z.combat = false; return [d, backpack.cargador('pistol') === q, _toasts.at(-1)]; });
    ja.ruido = 0; await A.evaluate(() => red.ws.send('{"t":"c","c":[],"s":[["pistol",0,0,-1,1,20]]}')); await wait(300); const sinRuido = ja.ruido;
    await usa('TALLER'); await A.evaluate(() => doUse()); await hasta('repara', () => aprieta('Reparar · Pistola 9 mm')); await hasta('reparada', () => A.evaluate(() => !armRota(ARMI, 'pistol') && armGasto(ARMI, 'pistol') === 0));
    prueba('rota', rota[0] === false && rota[1] && /ROTA/.test(rota[2]) && sinRuido === 0 && !ja.arm.g.pistol, { rota, sinRuido });

    // ---- Nacho: trueque y encargo con XP para los dos; la médica aparece al rescatarla
    await A.evaluate(() => closeBackpack()); w.alijo.gente.push('mecanico'); va(ja, armero); await usa('HABLAR CON NACHO'); await A.evaluate(() => doUse()); const t1 = await lista(A);
    pone({ scrap: 8, bencina: 1, libros: 1 }); const p0 = await A.evaluate(() => backpack.quantity('polvora')), x0 = [ja.prog.xp + ja.prog.lvl * 1e6, jb.prog.xp + jb.prog.lvl * 1e6];
    await hasta('trueque', () => aprieta('Pólvora ×4', 'Chatarra')); await hasta('pólvora', () => A.evaluate(n => backpack.quantity('polvora') === n + 4, p0));
    await hasta('encargo', () => aprieta('Encargo')); await hasta('cumplido', async () => await B.evaluate(() => _toasts.some(t => /ENCARGO CUMPLIDO/.test(t))) && ja.prog.xp + ja.prog.lvl * 1e6 > x0[0] && jb.prog.xp + jb.prog.lvl * 1e6 > x0[1]);
    await hasta('el encargo siguiente', async () => (await lista(A)).L.some(t => /Encargo.*Maestranza/.test(t)));
    const cuerpo = await A.evaluate(() => !!OFIV.mecanico && OFIV.mecanico.K.player.visible && !OFIV.medica);
    prueba('trueque', t1.titulo === 'Nacho, mecánico' && t1.h3 === 'Trueque' && /Encargo/.test(t1.L[0]) && cuerpo, { t1, cuerpo });
    await A.evaluate(() => closeBackpack()); va(ja, medica); await wait(400); const antes = await A.evaluate(() => !!useCur && /CATALINA/.test(useCur.txt));
    w.alijo.gente.push('medica'); await usa('HABLAR CON CATALINA'); await hasta('cuerpo de la médica', () => A.evaluate(() => !!OFIV.medica && OFIV.medica.K.player.visible));
    prueba('rescate', !antes, { antes });

    // ---- se guarda con la partida del que la creó; el chaleco llega al servidor; lo raro no rompe la sala
    const g = await A.evaluate(() => { backpack.add('vest', 1); backpack.ponerEnRanura('vest', 'chaleco'); cicloGuardar(); return ({ ...redGuardado(), inf: PJ.en.inf, arm: PJ.en.arm }); }); await hasta('chaleco', () => ja.armadura === 4);
    await A.evaluate(() => red.ws.send('{"t":"c","c":[],"u":[["taller","__proto__","x"],["taller","hace",1e9],["taller","mod","pistol:__proto__"],["taller","cambia","__proto__:0"],["taller","repara"],["alijo","mejora","taller"],["alijo","mejora","__proto__:0"]]}')); await wait(300);
    prueba('guardado', g.alijo.taller === 2 && g.alijo.enc.mecanico === 1 && g.alijo.gente.includes('medica') && g.arm.m.pistol.length === 2, { taller: g.alijo.taller, gente: g.alijo.gente, arm: g.arm });
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1 && w.alijo.taller === 2, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });

    // ---- sin servidor: las mismas reglas con el alijo propio, y lo que no cabe queda en él
    const C = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); C.errs = []; C.on('pageerror', e => C.errs.push(e.message));
    await C.goto(url + '?solo&prueba'); await C.waitForFunction(() => window.__cv, null, { timeout: 60000 }); await C.evaluate(() => { for (const q of Object.values(OFI_)) q.ronda = null; }); await C.click('#irSolo'); await C.click('#eligeEntrar'); await C.waitForFunction(() => started, null, { timeout: 60000 });
    const solo = await C.evaluate(() => { ciclo.alijo.abre = { taller: 2 };
      const A = ciclo.alijo, r = { gente: A.gente.join() }; Object.assign(st, { x: TAL_.x - 0.5, y: -6.85, z: TAL_.z, pm: true });
      A.stock = { ...TAL_.cuesta[1] }; alijoMejoras().find(m => m.que === 'taller').hacer(); r.nivel = tallerNivel(A);
      A.stock = { scrap: 12, polvora: 2 }; const n = backpack.quantity('b9'); tallerPide('hace', String(TAL_.hace.findIndex(q => q.id === 'b9'))); r.b9 = backpack.quantity('b9') - n + (A.stock.b9 || 0);
      ARMI.g.pistol = TAL_.dura.pistol; tallerPide('repara', 'pistol'); r.arregla = armGasto(ARMI, 'pistol') === 0 && A.stock.scrap === 2; ARMI.g.pistol = 40; cicloGuardar(); return r;
    });
    prueba('sinServidor', solo.gente === '' && solo.nivel === 2 && solo.b9 === 50 && solo.arregla && !C.errs.length, { solo, errs: C.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, abierto: inventario.abierto, lista: [...document.querySelectorAll('#invFabrica li button')].map(q => q.textContent).slice(0, 12) }))), p.errs.slice(0, 4)); console.log('✗ redtal en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) del taller en red fallaron` : 'taller en red OK'); process.exit(fallas ? 1 : 0);
})();
