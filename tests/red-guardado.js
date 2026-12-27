// Un solo modo de juego: la partida que crea este PC se guarda, se continúa, se pausa estando solo, y la de un amigo no toca lo guardado.
// Uso: node tests/red-guardado.js   (parte de npm run red)
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica();
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} guardado.${n} ${JSON.stringify(d)}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [PORT] = await puertosLibres(1, 24); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'), url = `http://127.0.0.1:${PORT}/`; let b, paso = '';
  const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
  try {
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const errs = [], cargar = async p => { await p.goto(url); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { setQuality('bajo'); setRes(640, 360); }); };
    const pagina = async () => { const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); await cargar(p); return p; };
    const sala = () => [...partidas.salas.values()][0], cierra = async () => hasta('sala cerrada', () => !partidas.salas.size);
    const entra = async (p, boton) => { await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`); if (boton !== '#continueBtn') await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed && started, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar'); };
    // partida nueva: nivel 1; se avanza y se guarda
    const A = await pagina();
    prueba('menu', await A.evaluate(() => $('irSolo').hidden && $('continueBtn').hidden), {});
    await entra(A, '#redCrear'); let s = sala(), m = s.mundo.mis; const C = await A.evaluate(() => CONFIG.avanzadas.torre);
    m.torre.hechos[C.fusibles[0].id] = 'medica'; m.torre.escondites && 0; m.estanque.sello = true; m.estanque.nivel = 2; s.mundo.alijo.stock = { cartucho: 2 }; s.mundo.alijo.cart = [50, 70];
    const esc = JSON.stringify(m.torre.escondites); await wait(600);
    await A.evaluate(() => { addXP(need(1) + 5); backpack.add('medkit', 1); ciclo.aire.cartucho.seg = 77; ciclo.tGuardar = 0; }); await wait(400);
    const antes = await A.evaluate(() => ({ lvl: prog.lvl, xp: prog.xp, kit: backpack.quantity('medkit') }));
    // pausa estando solo: el mundo se detiene y al volver sigue sin corregir
    // El navegador avisa en su próximo cuadro, y recién entrando a la sala uno puede tardar casi 1 s: se espera el aviso, no un tiempo fijo
    const avisa = v => hasta(v ? 'aviso de pausa' : 'aviso de seguir', () => !!s.jugadores[0].pausa === v, 5000);
    await A.evaluate(() => togglePanel()); await avisa(true); const k = s.paso; await wait(700); const quieto = s.paso === k; await A.evaluate(() => { red.med.maxima = 0; togglePanel(); }); await avisa(false); await wait(700);
    prueba('pausa', quieto && s.paso > k + 20 && await A.evaluate(() => red.med.maxima) < 0.1, { quieto, pasos: s.paso - k });
    // cambiar de pestaña estando solo también detiene el mundo, aunque la página escondida no corra cuadros; al volver espera en Ajustes
    const esconde = v => A.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); if (v) { window._raf = requestAnimationFrame; window._cola = []; window.requestAnimationFrame = f => _cola.push(f); } document.dispatchEvent(new Event('visibilitychange')); if (!v) { window.requestAnimationFrame = _raf; _cola.forEach(f => _raf(f)); } }, v);
    await esconde(true); await avisa(true); const kf = s.paso; await wait(700); const quieto2 = s.paso === kf; await esconde(false); await wait(300); const ajustes = await A.evaluate(() => paused && panel.classList.contains('on')); await A.evaluate(() => togglePanel()); await avisa(false);
    prueba('otraVentana', quieto2 && ajustes, { quieto2, ajustes });
    // y sigue detenido si mientras tanto se corta la conexión y vuelve sola; al volver, Ajustes
    await esconde(true); await avisa(true); const veces = await A.evaluate(() => VUELVE.veces); Object.assign(s.jugadores[0].prog, { lvl: antes.lvl, xp: antes.xp }); /* el nivel lo lleva el servidor, y al volver manda el suyo */ s.jugadores[0].ws.terminate(); await hasta('reconecta', () => A.evaluate(v => VUELVE.veces > v && !red.caida, veces), 15000); await avisa(true); const kc = s.paso; await wait(700); const quieto3 = s.paso === kc; await esconde(false); await wait(400);
    const trasCorte = await A.evaluate(() => paused && panel.classList.contains('on')); await A.evaluate(() => togglePanel()); await avisa(false); prueba('otraVentanaYCorte', quieto3 && trasCorte, { quieto3, trasCorte });
    // Esc suelta el mouse y nada más llega a la página: abre Ajustes y detiene, también con un minijuego abierto, que espera
    await A.evaluate(() => document.exitPointerLock()); await A.evaluate(async () => { for (let i = 0; i < 40 && !document.pointerLockElement; i++) { lockPtr(); await new Promise(r => setTimeout(r, 100)); } minijuegoAbrir(nuevoJuego('letras', 'medica', 0), 'PRUEBA', () => '', () => {}, 'torre', () => {}); });
    await A.evaluate(() => { document.exitPointerLock(); }); await avisa(true); const tMJ = await A.evaluate(() => MJ.g && MJ.g.t); await wait(700); const tecla = await A.evaluate(t0 => ({ abre: panel.classList.contains('on'), espera: !!MJ.g && MJ.g.t === t0 }), tMJ); await A.evaluate(() => { minijuegoCerrar(); togglePanel(); }); await avisa(false);
    prueba('esc', tecla.abre && tecla.espera, tecla);
    // continuar: todo como estaba
    await cargar(A); await cierra(); await entra(A, '#continueBtn'); s = sala(); m = s.mundo.mis; await wait(800);
    const ve = await A.evaluate(() => ({ lvl: prog.lvl, xp: prog.xp, kit: backpack.quantity('medkit'), aire: ciclo.aire.cartucho.seg, hechos: Object.keys(AVZ.a.hechos).length, sello: EV.e.sello, nivel: EV.e.nivel, alijo: ciclo.alijo.stock.cartucho, cart: ciclo.alijo.cart.map(c => c.seg) }));
    prueba('continuar', ve.lvl === antes.lvl && ve.xp === antes.xp && ve.kit === antes.kit && ve.aire < 78 && ve.aire > 60 && ve.hechos === 1 && ve.sello && ve.nivel === 2 && ve.alijo === 2 && ve.cart.join() === '50,70' && JSON.stringify(m.torre.escondites) === esc && s.jugadores[0].prog.lvl === antes.lvl, { antes, ve });
    // un amigo entra con su personaje: su partida guardada no cambia, él sí avanza (tests/red-personajes.js), y con dos la pausa ya no detiene
    const B = await pagina(); await B.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); localStorage.setItem('cv_prog', '{"lvl":9,"xp":3}'); }); await cargar(B); await entra(B, '#redUnirse');
    await B.evaluate(() => { addXP(9999); cicloGuardar(); avanzadasGuardar(); estanqueGuardar(); saveSession(); }); await A.evaluate(() => togglePanel()); await wait(400); const k2 = s.paso; await wait(500);
    const lB = await B.evaluate(() => [localStorage.getItem('cv_gs_v1'), JSON.parse(localStorage.getItem('cv_prog')).lvl]);
    prueba('amigo', lB[0] === '{"v":1,"marca":1}' && lB[1] > 9 && s.paso > k2 + 15, { lB, anda: s.paso - k2 }); await A.evaluate(() => togglePanel()); await B.close();
    // desde el refugio, y basura en lo guardado
    await hasta('solo', () => s.jugadores.length === 1); await A.evaluate(() => { const g = GS.load(), t = g.avanzadas[AVZ.C.guarda]; g.scene = 'metro-pm01'; t.hechos.zzz = 'x'; t.fase = 99; g.ciclo.alijo.stock.oro = 1e9; localStorage.setItem('cv_gs_v1', JSON.stringify(g)); started = false; ciclo.on = false; });
    await cargar(A); await cierra(); await entra(A, '#continueBtn'); s = sala(); await wait(800);
    prueba('refugio', s.jugadores[0].st.pm && await A.evaluate(() => escenas.current === 'metro-pm01' && st.pm) && s.mundo.mis.torre.fase === 0 && !s.mundo.mis.torre.hechos.zzz && !s.mundo.alijo.stock.oro, { fase: s.mundo.mis.torre.fase });
    // partida nueva otra vez, con otro personaje: parte de cero y deja copia de la anterior
    await cargar(A); await cierra(); await A.click('#redCrear'); await A.click('#elige .vecina'); await A.click('#eligeEntrar'); await A.waitForFunction(() => enRed && started, null, { timeout: 60000 }); await A.click('#invitaCerrar'); await wait(500);
    const n = await A.evaluate(() => ({ lvl: prog.lvl, kit: backpack.quantity('medkit'), hechos: Object.keys(AVZ.a.hechos).length, copia: !!localStorage.getItem('cv_gs_antes'), pjs: pjLee().lista.map(q => q.lvl).join() }));
    prueba('nueva', n.lvl === 1 && n.kit < antes.kit && n.hechos === 0 && n.copia && n.pjs === antes.lvl + ',1', n);
    prueba('sinErrores', !errs.length, errs.slice(0, 4));
  } catch (e) { prueba('en "' + paso + '"', false, e.message.split('\n')[0]); }
  if (b) await b.close(); console.log(fallas ? fallas + ' fallaron' : 'guardado OK'); process.exit(fallas ? 1 : 0);
})();
