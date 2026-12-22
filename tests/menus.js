// Prueba de los menús: portada, vocación, Ajustes, teclas, mando, e invitar y entrar a una sala con errores claros. Cuenta los pasos del invitado y del anfitrión.
// Uso: node tests/menus.js   (escena chica, sin fotos)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), { puertosLibres, vigilar } = require('./puertos');
const ROOT = path.resolve(__dirname, '..'), wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0; const prueba = (n, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} menus.${n} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT, MUERTO] = await puertosLibres(2, 12), URL0 = `http://127.0.0.1:${PORT}/`;
  const srv = vigilar(spawn(process.execPath, [path.join(ROOT, 'server.js')], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), MAPA_PRUEBA: '', SIN_ENEMIGOS: '1' }, stdio: 'ignore' }), PORT); let b;
  try {
    for (let i = 0; i < 50; i++) { try { if ((await fetch(URL0)).ok) break; } catch (e) {} await wait(200); }
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const errs = [], abre = async (q = '') => {
      const c = await b.newContext({ viewport: { width: 1280, height: 720 } }); await c.grantPermissions(['clipboard-read', 'clipboard-write']);
      const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL0 + q); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); return p; };
    const p = await abre(), en = f => p.evaluate(f), t = k => p.keyboard.press(k), foco = () => en(() => document.activeElement.id || document.activeElement.value || document.activeElement.textContent);

    // portada: una sola "Nueva partida", se maneja con Tab, flechas, Enter y Esc, y todo cabe
    const botones = await en(() => [...document.querySelectorAll('#menuInicio nav button')].filter(e => e.getClientRects().length).map(e => e.textContent)), f0 = await foco();
    await t('ArrowDown'); const f1 = await foco(); await t('Tab'); const f2 = await foco(); await t('ArrowUp'); await t('ArrowUp'); await t('Enter');
    const elige = await en(() => !$('elige').hidden); await t('Escape'); const vuelve = await en(() => $('elige').hidden && !$('menuInicio').hidden), f3 = await foco();
    prueba('portada', botones.join() === 'Nueva partida,Unirse,Personajes,Duelo,Pantalla divididaTeclado y mando en este PC,Ajustes' && [f0, f1, f2, f3].join() === 'redCrear,redUnirse,irPersonajes,redCrear' && elige && vuelve && !/cyber/i.test(await en(() => document.title + document.body.innerText)), { botones, focos: [f0, f1, f2, f3], elige, vuelve });

    // vocación: qué hace cada una, trajes cerrados con su nivel, cabe en pantalla y se recuerda
    await p.goto(URL0 + '?vocacion'); await p.waitForFunction(() => window.__cv); await p.click('#redUnirse'); await p.click('#elige .artista'); await p.click('#elige .cantante');
    const cabe = []; for (const [w, h] of [[2560, 1440], [1280, 720], [800, 450]]) { await p.setViewportSize({ width: w, height: h }); await wait(150); cabe.push(await en(() => { $('redMsg').textContent = 'x '.repeat(70); const r = [...document.querySelectorAll('#elige *')].filter(e => e.getClientRects().length && e.type !== 'radio').map(e => e.getBoundingClientRect()); return Math.max(...r.map(q => q.bottom)) <= innerHeight && Math.max(...r.map(q => q.right)) <= innerWidth && $('elige').querySelector('header').getBoundingClientRect().bottom <= $('eligeFicha').getBoundingClientRect().top; })); }
    await p.setViewportSize({ width: 1280, height: 720 });
    const trajes = await en(() => [...document.querySelectorAll('#eligeTraje label')].map(l => l.textContent + (l.firstChild.disabled ? '' : '*'))), desc = await en(() => [...$('eligeLista').querySelectorAll('small')].every(s => s.textContent) && $('eligeDesc').getClientRects().length === 1 && $('eligeDesc').textContent);
    await p.reload(); await p.waitForFunction(() => window.__cv); await p.click('#redCrear'); const recuerda = await en(() => prog.voc + document.querySelector('#eligeRamas input:checked').value);
    prueba('vocacion', cabe.every(Boolean) && trajes.join() === 'Telonera*,Vocalistanivel 30,Giranivel 50,Estelarnivel 80' && desc && recuerda === 'cantantecantante', { cabe, trajes, desc, recuerda }); await t('Escape');

    // Ajustes desde la portada: se aplican sin recargar, se guardan, se restablecen; Teclas vuelve a Ajustes y Esc va saliendo
    await p.click('#irAjustes'); await p.selectOption('#distSel', 'corta'); await p.selectOption('#qual', 'bajo'); const r = { aplica: await en(() => CONFIG.mundo.radioInteriorVer === 42 && QUAL === 'bajo' && $('start').inert) };
    await p.reload(); await p.waitForFunction(() => window.__cv); r.guarda = await en(() => CONFIG.mundo.radioInteriorVer === 42 && $('distSel').value === 'corta' && QUAL === 'bajo');
    await p.click('#irAjustes'); await p.click('#reset'); r.fabrica = await en(() => CONFIG.mundo.radioInteriorVer === 70 && QUAL === CONFIG.mundo.calidad && !localStorage.cv_dist && $('qual').value === QUAL);
    await p.click('[data-sec=camara]'); await en(() => { const i = inputs.sens[0]; i.value = 2; i.dispatchEvent(new Event('input')); }); r.sens = await en(() => P.sens === 2); await p.click('#reset'); r.sensFab = await en(() => P.sens === P_DEF.sens);
    await p.click('#verLibro'); r.libro = await en(() => LIBRO.abierto && document.querySelectorAll('#libro .grupos h3').length === 5 && document.querySelectorAll('#libro [data-accion]').length === TECLAS.length);
    await p.click('#libro [data-accion=KeyR]'); await t('KeyP'); r.tecla = await en(() => teclaVe('KeyR') === 'P' && /KeyP/.test(localStorage.cv_teclas)); await en(() => teclasRestaura());
    await t('Escape'); r.esc1 = await en(() => !LIBRO.abierto && panel.classList.contains('on')); await t('Escape'); r.esc2 = await en(() => !panel.classList.contains('on') && !$('start').inert && document.activeElement.id === 'irAjustes');
    prueba('ajustes', Object.values(r).every(Boolean), r);

    // mando: cruceta, A y B
    await en(() => { window._b = Array(17).fill(false); const g = { index: 0, id: 'x', axes: [0, 0, 0, 0], get buttons() { return _b.map(q => ({ pressed: q })); } }; navigator.getGamepads = () => [g]; }); await wait(150);
    const bot = async i => { await p.evaluate(i => { _b[i] = true; }, i); await wait(120); await p.evaluate(i => { _b[i] = false; }, i); await wait(120); };
    const m = [await foco()]; await bot(12); m.push(await foco()); await bot(13); await bot(0); m.push(await en(() => panel.classList.contains('on'))); await bot(13); await bot(13); await bot(1); m.push(await en(() => panel.classList.contains('on')));
    prueba('mando', m.join() === 'irAjustes,irDividida,true,false', m); await p.context().close();

    // anfitrión: Nueva partida (1), Empezar (2), Copiar invitación (3), Jugar (4), todo con Enter
    const A = await abre(); await A.keyboard.press('Enter'); await A.keyboard.press('Enter'); await A.waitForFunction(() => enRed && !$('invita').hidden, null, { timeout: 60000 });
    const codigo = await A.textContent('#invitaCodigo'), hayRed = await A.evaluate(() => red.ips.length > 0); let texto = `Metrorunners · sala ${codigo} · ${URL0}?sala=${codigo}`, copia = null;
    if (hayRed) { await A.keyboard.press('Enter'); await A.waitForFunction(() => document.activeElement.id === 'invitaCerrar'); copia = await A.evaluate(() => navigator.clipboard.readText()); }
    await A.keyboard.press('Enter'); await wait(100);
    prueba('anfitrion', (!hayRed || new RegExp(`^Metrorunners · sala ${codigo} · http://[\\d.]+:${PORT}/\\?sala=${codigo}$`).test(copia)) && await A.evaluate(() => $('invita').hidden && !paused), { codigo, copia, pasos: 4 });

    // invitado: con el enlace, abrir (1) y Enter (2); pegando, Unirse (1), pegar (2), Enter (3)
    const t0 = Date.now(), B = await abre('?sala=' + codigo), sinCampo = await B.evaluate(() => $('redDatos').hidden && $('eligeTitulo').textContent); await B.keyboard.press('Enter'); await B.waitForFunction(() => enRed, null, { timeout: 30000 }); const seg = (Date.now() - t0) / 1000;
    const C = await abre(); const entra = async v => { await C.click('#redUnirse'); await C.fill('#redIp', v); await C.keyboard.press('Enter'); };
    const falla = async (v, ms = 9000) => { await entra(v); await C.waitForFunction(() => $('redMsg').classList.contains('mal'), null, { timeout: ms }); const x = await C.textContent('#redMsg'); await C.keyboard.press('Escape'); return x; };
    const e = { vacio: await falla('AB'), codigo: await falla('ZZZZ'), caido: await falla(`127.0.0.1:${MUERTO} ABCD`) };
    await C.evaluate(() => { const s = WebSocket.prototype.send; window._s = s; WebSocket.prototype.send = function (d) { return s.call(this, d.replace(/"v":\d+/, '"v":1')); }; }); e.version = await falla(codigo); await C.evaluate(() => { WebSocket.prototype.send = _s; });
    await entra(texto); await C.waitForFunction(() => enRed, null, { timeout: 30000 }); const D = await abre(); await D.click('#redUnirse'); await D.fill('#redIp', codigo.toLowerCase()); await D.keyboard.press('Enter'); await D.waitForFunction(() => enRed, null, { timeout: 30000 });
    const juntos = await A.evaluate(() => red.jugadores.length);
    prueba('invitado', sinCampo === 'Sala ' + codigo && juntos === 4 && seg < 30, { conEnlace: 2, pegando: 3, segundos: seg, juntos });
    prueba('errores', /4 letras/.test(e.vacio) && /No existe la sala ZZZZ/.test(e.codigo) && /No responde 127/.test(e.caido) && /versión/.test(e.version) && Object.values(e).every(x => x.length < 100), e);
    prueba('lectura', await A.evaluate(() => { const b = 'http://1.2.3.4:3001', f = (s, d, c) => { const r = redInvitacion(s, b); return d === null ? r === null : r && r.dir === d && r.codigo === c; };
      return f('abcd', 'ws://1.2.3.4:3001/red', 'ABCD') && f('25.3.46.16:3001 K7MN', 'ws://25.3.46.16:3001/red', 'K7MN') && f('ven, para jugar: http://25.3.46.16:3001/?unirse=K7MN', 'ws://25.3.46.16:3001/red', 'K7MN') && f('https://a-b.trycloudflare.com/?sala=K7MN', 'wss://a-b.trycloudflare.com/red', 'K7MN') && f('25.3.46.16', 'ws://25.3.46.16:3000/red', '') && f('hola', null); }), {});
    prueba('sinErrores', !errs.length, errs);
  } catch (e) { fallas++; console.log('✗ menus: ' + e.stack); } finally { if (b) await b.close(); srv.kill(); }
  console.log(fallas ? `${fallas} prueba(s) de menús fallaron` : 'menús OK'); process.exit(fallas ? 1 : 0);
})();
