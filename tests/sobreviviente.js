// Quien eres antes de la vocación: se elige mujer u hombre y nombre, se entra en red, Rubén ofrece las vocaciones en PM-01, el otro jugador ve el cambio, y se guarda.
// Uso: node tests/sobreviviente.js [--foto carpeta]   Escena chica con los modelos, dos navegadores y el servidor real.
const { chromium } = require('playwright'), path = require('path');
const { puertosLibres, escenaChica } = require('./puertos');
escenaChica('modelos');
const FOTO = process.argv.includes('--foto') ? process.argv[process.argv.indexOf('--foto') + 1] : '', wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} sobreviviente.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
(async () => {
  const [PORT] = await puertosLibres(1, 31); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, foto = async (p, n) => { if (FOTO) await p.screenshot({ path: path.join(FOTO, n + '.png') }); };
    const pagina = async () => {
      const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.errs = [];
      p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text() + ' ' + m.location().url); });
      await p.goto(url + '?prueba=modelos'); await p.waitForFunction(() => window.__cv, null, { timeout: 60000 }); return p;
    };
    const [A, B] = await Promise.all([pagina(), pagina()]);

    // ---- el menú: dos opciones, foco en el nombre, y volver no pisa al personaje guardado
    await A.evaluate(() => { prog.voc = 'medica'; prog.nombre = 'Vieja'; prog.lvl = 9; saveProg(); });
    await A.click('#redCrear');
    const menu = await A.evaluate(() => ({ op: [...document.querySelectorAll('#eligeLista label')].map(l => l.className).join(), foco: document.activeElement.id, traje: $('eligeTraje').hidden, hab: $('eligeHab').textContent.includes('Rubén') }));
    await A.click('#elige .trabajador'); await A.evaluate(() => saveProg()); await A.click('#eligeVolver');
    const vuelta = await A.evaluate(() => [prog.voc, prog.nombre, prog.lvl, CUERPO.voc, JSON.parse(localStorage.getItem('cv_prog')).voc].join());
    prueba('menu', menu.op === 'vecina,trabajador' && menu.foco === 'eligeTuNombre' && menu.traje && menu.hab && vuelta === 'medica,Vieja,9,medica,medica', { menu, vuelta });

    // ---- cada uno entra con su cuerpo y su nombre (limpio)
    await A.click('#redCrear'); await A.click('#elige .vecina'); await A.fill('#eligeTuNombre', '  <b>Tatiana  Ñ'); await hasta('cuerpo del menú', () => A.evaluate(() => !!TRAJE.geo['vecina@1']?.userData.ok)); await wait(900); await foto(A, 'menu-vecina');
    await A.click('#elige .trabajador'); await wait(2500); await foto(A, 'menu-trabajador'); await A.click('#elige .vecina');
    await A.click('#eligeEntrar'); await A.waitForFunction(() => enRed, null, { timeout: 60000 }); await A.click('#invitaCerrar');
    await B.click('#redUnirse'); await B.fill('#redIp', `127.0.0.1:${PORT}`); await B.click('#elige .trabajador'); await B.fill('#eligeTuNombre', 'Lucho'); await B.click('#eligeEntrar'); await B.waitForFunction(() => enRed, null, { timeout: 60000 });
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores;
    await hasta('cuerpos en el juego', async () => (await Promise.all([A, B].map(p => p.evaluate(() => CUERPO.traje === 1 && [...otros.values()].length === 1 && [...otros.values()].every(o => o.K.traje === 1))))).every(Boolean));
    const ve = p => p.evaluate(() => { const o = [...otros.values()][0]; return [prog.voc, prog.nombre, o.vocacion, o.nombre, o.K.voc].join(); });
    prueba('entran', await ve(A) === 'vecina,bTatiana Ñ,trabajador,Lucho,trabajador' && await ve(B) === 'trabajador,Lucho,vecina,bTatiana Ñ,vecina', { a: await ve(A), b: await ve(B) });
    const sin = await A.evaluate(() => ({ armas: Object.keys(ARMAS).filter(k => backpack.quantity(k)).sort().join(), iconos: $('sks').style.display, hab: [1, 2, 3].map(i => trySkill(i)).some(Boolean), lvl: prog.lvl }));
    prueba('sinOficio', sin.armas === 'pistol,tubo' && sin.iconos === 'none' && !sin.hab && sin.lvl === 1, sin); await wait(500); await foto(A, 'calle');

    // ---- desde la calle el servidor no lo acepta; con Rubén, sí
    await A.evaluate(() => red.ws.send(JSON.stringify({ t: 'c', c: [], o: 'cantante' }))); await wait(400); const calle = ja.vocacion;
    const C = await A.evaluate(() => [CONFIG.ruben.x + 0.6, CONFIG.ruben.y + 0.3, CONFIG.ruben.z + 0.9]);
    ja.cola.length = 0; Object.assign(ja.st, { x: C[0], y: C[1], z: C[2], vx: 0, vy: 0, vz: 0, pm: true });
    await hasta('punto de Rubén', () => A.evaluate(() => escenas.current === 'metro-pm01' && /ELEGIR VOCACIÓN/.test(useCur?.txt || ''))); await hasta('Rubén llama', () => A.evaluate(() => ['oficio_ven', 'oficio_aqui'].some(k => RUBEN_RADIO.dichas.has(k))));
    await A.keyboard.press('KeyE'); await hasta('ventana', () => A.evaluate(() => OFICIO.abierto));
    await A.click('#oficio label:has([value=grafitera])'); await wait(1500); await foto(A, 'oficio');
    const cabe = []; for (const [w, h] of [[2560, 1440], [800, 450]]) { await A.setViewportSize({ width: w, height: h }); await wait(200); cabe.push(await A.evaluate(() => { const r = document.querySelector('#oficio section'); return r.scrollHeight <= r.clientHeight + 1 && r.scrollWidth <= r.clientWidth + 1; })); } await A.setViewportSize({ width: 1280, height: 720 });
    await A.keyboard.press('Escape'); const cierra = await A.evaluate(() => !OFICIO.abierto && !paused && prog.voc === 'vecina' && !!$('invCuerpo').closest('#backpack'));
    prueba('ventana', calle === 'vecina' && cabe.every(Boolean) && cierra, { calle, cabe, cierra });
    await A.evaluate(() => { backpack.add('medkit', 3); }); await A.keyboard.press('KeyE'); await hasta('ventana otra vez', () => A.evaluate(() => OFICIO.abierto)); await A.click('#oficio label:has([value=grafitera])'); await A.click('#oficio [type=submit]');
    await hasta('traje puesto', () => A.evaluate(() => prog.voc === 'grafitera' && CUERPO.voc === 'grafitera' && CUERPO.traje === 1 && !$('oficioVelo').className)); await hasta('B lo ve', () => B.evaluate(() => { const o = [...otros.values()][0]; return o.vocacion === 'grafitera' && o.K.voc === 'grafitera' && o.K.traje === 1; }));
    const con = await A.evaluate(() => ({ armas: armasMias().every(k => backpack.quantity(k)), kit: backpack.quantity('medkit'), iconos: $('sks').style.display, nombre: prog.nombre, ruben: useCur?.txt || '' }));
    prueba('conOficio', con.armas && con.kit === 5 && con.iconos === '' && con.nombre === 'bTatiana Ñ' && !/VOCACIÓN/.test(con.ruben) && ja.vocacion === 'grafitera' && ja.prog.voc === 'grafitera', con); await wait(900); await foto(A, 'traje');
// en el vestidor se cambia de traje: el servidor lo acepta solo en el refugio, cada traje lleva su nivel, y el otro ve el cuerpo elegido
    const pide = (p, o) => p.evaluate(o => red.ws.send(JSON.stringify({ t: 'c', c: [], o })), o); await A.evaluate(() => { prog.sexo = 'm'; }); await Promise.all([pide(A, 'medica'), pide(B, 'medica')]);
    await hasta('se cambió', () => A.evaluate(() => prog.voc === 'medica' && CUERPO.voc === 'medica' && CUERPO.traje === 1001 && !$('oficioVelo').className)); await hasta('B ve al médico', () => B.evaluate(() => { const o = [...otros.values()][0]; return o.vocacion === 'medica' && o.K.voc === 'medica' && o.K.traje === 1001; }));
    ja.prog.trajes.medica.lvl = 3; const cambio = { a: ja.vocacion, b: jb.vocacion, base: ja.prog.base, trajes: Object.keys(ja.prog.trajes).join(), arma: await A.evaluate(() => [backpack.quantity('recortada'), prog.base].join()) }; await A.evaluate(() => { prog.sexo = 'f'; }); await wait(1600); await pide(A, 'grafitera');
    await hasta('vuelve al suyo', () => A.evaluate(() => prog.voc === 'grafitera' && CUERPO.traje === 1 && !$('oficioVelo').className)); prueba('vestidorEnRed', cambio.a === 'medica' && cambio.b === 'trabajador' && cambio.base === 'grafitera' && cambio.trajes === 'grafitera,medica' && cambio.arma === '1,grafitera' && ja.prog.trajes.medica.lvl === 3 && ja.prog.voc === 'grafitera' && ja.traje % 1000 === 1, cambio);

    // ---- con el oficio puesto, el tablero de misiones: A elige una, le llega a B, y la marca del mapa se dibuja
    const T = await A.evaluate(() => [TAB_.x, TAB_.y + 0.05, TAB_.z]); ja.cola.length = 0; Object.assign(ja.st, { x: T[0], y: T[1], z: T[2], vx: 0, vy: 0, vz: 0 });
    await hasta('punto del tablero', () => A.evaluate(() => /TABLERO/.test(useCur?.txt || ''))); await A.keyboard.press('KeyE'); await hasta('tablero abierto', () => A.evaluate(() => TABLERO.abierto && !!TABV.pinto)); await foto(A, 'tablero');
    const primera = await A.evaluate(() => [document.querySelectorAll('#tablero label').length, document.querySelector('#tablero input:checked').value, document.querySelector('#tablero [type=submit]').disabled].join());
    const cabeT = []; for (const [w, h] of [[2560, 1440], [800, 450]]) { await A.setViewportSize({ width: w, height: h }); await wait(200); cabeT.push(await A.evaluate(() => { const r = document.querySelector('#tablero section'); return r.scrollHeight <= r.clientHeight + 1 && r.scrollWidth <= r.clientWidth + 1; })); } await A.setViewportSize({ width: 1280, height: 720 });
    await A.keyboard.press('KeyE'); await A.click('#tablero label:has([value="estanque"])'); await A.click('#tablero [type=submit]');
    await hasta('le llega a B', () => B.evaluate(() => ciclo.alijo.sigue === 'estanque')); await A.keyboard.press('KeyM'); await wait(400); await foto(A, 'tablero-mapa');
    const mapa = await A.evaluate(() => [BM.on, tableroSigue(ciclo.alijo, tabVer()).id, TABLERO.abierto].join()); await A.keyboard.press('KeyM');
    prueba('tablero', /^10,r:medica,false$/.test(primera) && cabeT.every(Boolean) && mapa === 'true,estanque,false' && sala.mundo.alijo.sigue === 'estanque', { primera, cabeT, mapa });

    // ---- al continuar siguen: ella con vocación y nombre
    const antes = A.errs.concat(B.errs); await A.evaluate(() => { cicloGuardar(); saveProg(); }); await A.reload(); await A.waitForFunction(() => window.__cv, null, { timeout: 60000 }); await A.click('#continueBtn'); await A.waitForFunction(() => enRed && started, null, { timeout: 60000 });
    await hasta('alijo de vuelta', () => A.evaluate(() => ciclo.alijo.sigue === 'estanque')); prueba('continuar', await A.evaluate(() => [prog.voc, prog.nombre].join()) === 'grafitera,bTatiana Ñ', await A.evaluate(() => [prog.voc, prog.nombre].join()));

    // ---- a un duelo se llega con vocación: el que lo crea la elige de entrada, y al que entra con el código se la piden
    await Promise.all([A, B].map(async p => { await p.goto(url + '?prueba=modelos'); await p.waitForFunction(() => window.__cv, null, { timeout: 60000 }); }));
    await A.click('#redDuelo'); await A.click('#elige .atleta'); const crea = await A.evaluate(() => $('eligeComo').hidden); await A.click('#eligeEntrar'); await A.waitForFunction(() => enRed, null, { timeout: 60000 }); const codigo = await A.evaluate(() => red.codigo);
    await B.click('#redUnirse'); await B.fill('#redIp', codigo); await B.click('#elige .trabajador'); await B.click('#eligeEntrar'); await hasta('pide vocación', () => B.evaluate(() => /duelo/.test($('redMsg').textContent) && !!document.querySelector('#elige .medica')));
    await B.click('#elige .medica'); await B.click('#eligeEntrar'); await B.waitForFunction(() => enRed, null, { timeout: 60000 }); prueba('duelo', crea && await B.evaluate(() => red.duelo && prog.voc === 'medica'), { crea });
    prueba('sinErrores', !antes.length && !A.errs.length, antes.concat(A.errs).slice(0, 5));
  } catch (e) { fallas++; console.log('✗ se detuvo en «' + paso + '»: ' + e.message); }
  finally { if (b) await b.close(); }
  console.log(fallas ? `✗ ${fallas} fallas` : 'sobreviviente OK'); process.exit(fallas ? 1 : 0);
})();
