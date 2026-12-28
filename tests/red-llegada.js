// La llegada a PM-01 en la partida en red, con «El filtro» ya hecho: entre dos cuelgan las credenciales, le dan a la rueda y buscan su traje; cada uno ve lo que hace el otro.
// Uso: node tests/red-llegada.js   (parte de npm run test:lento). Las reglas se prueban en tests/intro.js.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica(); process.env.SIN_ENEMIGOS = '1';
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redllegada.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 37); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir'; const errs = [], P = [];
  const abre = async q => { const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); P.push(p); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${PORT}/${q}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 120000 }); await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); }); return p; };
  const hasta = async (n, f, t = 30000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó'); await wait(40); } };
  const pag = (p, n, f, a) => { paso = n; return p.waitForFunction(f, a, { timeout: 25000 }); };
  const entra = async (p, boton, voc) => { paso = 'entrar ' + voc; if (boton) await p.click(boton); await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); };
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const A = await abre(''); await entra(A, '#redCrear', 'vecina');
    const sala = [...partidas.salas.values()][0], I = sala.mundo.mis.intro, [a] = sala.jugadores;
    const B = await abre('?sala=' + sala.codigo); await entra(B, '', 'trabajador'); const jb = sala.jugadores[1]; if (await A.evaluate(() => !$('invita').hidden)) await A.click('#invitaCerrar');
    Object.assign(I, { fase: 4, unico: true, lleg: 1, cred: 0, gira: 0, lt: 0 }); for (const j of [a, jb]) { j.cola.length = 0; Object.assign(j.st, { x: 50.4, y: -6.8, z: -55, pm: true }); }
    for (const p of [A, B]) await p.evaluate(() => { TUNEL.on = true; introInstalar(); }); // la escena chica no trae la calle de la intro, y aquí solo se usa la base
    for (const p of [A, B]) await p.waitForFunction(() => st.pm && escenas.current === 'metro-pm01' && INT.p.lleg === 1 && INT.g?.tablero?.visible && Object.values(VECV.o).length === 10, null, { timeout: 40000 });
    a.st.invuln = jb.st.invuln = 1e4; const lleva = async (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: -6.8, z, vx: 0, vy: 0, vz: 0 }); };
    prueba('laCompuertaEspera', I.lleg === 1 && await A.evaluate(() => recAhi() && introLlegando()), I.lleg);
    I.lt = 99; await lleva(a, 50.4, -57.7); a.st.y = -6.8;
    // las cinco credenciales, entre los dos: cada una pasa por la mano de quien la cuelga, y el otro lo ve
    for (let i = 0; i < 5; i++) { const [p, j] = i % 2 ? [B, jb] : [A, a]; await lleva(j, 50.4 + i * 0.05, -57.75); j.st.y = -6.8; await lleva(i % 2 ? a : jb, 50, -55.6); (i % 2 ? a : jb).st.y = -6.8; await pag(p, 'colgar ' + i, () => { INT.lleg = INT_LLEGA_FIN; RADIO.cola.length = 0; radioAbrir(null); charlaCorta(); return useCur && /COLGAR/.test(useCur.txt); }); await hasta('colgada ' + i, async () => { if (I.cred <= i) { await p.evaluate(() => { RADIO.cola.length = 0; radioAbrir(null); }); await p.keyboard.press('KeyE', { delay: 60 }); await wait(400); } return I.cred === i + 1; }, 60000); if (!i) await pag(B, 'B ve la mano', () => RCB.cuelga && [...otros.values()][0].K.toca); }
    prueba('cuelganEntreLosDos', I.lleg === 2 && await A.evaluate(() => useCur?.txt !== 'x' && INT.p.cred === 5), I.lleg);
    await lleva(jb, 56.05, -85.1); jb.st.y = -6.8; await pag(B, 'la rueda', () => { charlaCorta(); return useCur && /RUEDA/.test(useCur.txt); }); await B.keyboard.down('KeyE'); await hasta('gira', () => I.gira > 0.1); const mano = await B.evaluate(() => !!CUERPO.toca && RCB.vel > 0.3); await lleva(a, 55, -82); a.st.y = -6.8; await pag(A, 'A la ve girar', () => RCB.vel > 0.3); await hasta('el turno', () => I.lleg === 3, 60000); await B.keyboard.up('KeyE'); prueba('laRuedaGiraEnLosDos', mano, I.gira);
    // el traje se busca en el vestidor, y hasta que los dos tengan el suyo la compuerta espera
    const viste = async (p, j, voc) => { await lleva(j, 60.9, -89.2); j.st.y = -6.8; await pag(p, 'vestidor ' + voc, () => { charlaCorta(); return useCur && /BUSCAR TU TRAJE/.test(useCur.txt); }); await p.keyboard.press('KeyE'); await pag(p, 'ventana', () => OFICIO.abierto); await p.click('#oficio label:has([value=' + voc + '])'); await p.click('#oficio [type=submit]'); await p.waitForFunction(v => prog.voc === v && CUERPO.voc === v, voc, { timeout: 60000 }); };
    await viste(A, a, 'medica'); await wait(500); const uno = I.lleg; await viste(B, jb, 'atleta'); await hasta('hecha la llegada', () => I.lleg === 4); await pag(A, 'compuerta abierta', () => !recAhi()); prueba('elVestidorDaElTraje', uno === 3 && a.vocacion === 'medica' && jb.vocacion === 'atleta', [uno, a.vocacion, jb.vocacion]);
    await lleva(a, 49.8, -57.4); a.st.y = -6.8; await pag(A, 'hablar', () => { charlaCorta(); return useCur && useCur.txt.includes('CREDENCIALES'); }); const n = await A.evaluate(() => { RCB.cola = []; RADIO.cola.length = 0; radioAbrir(null); return 1; }); await A.keyboard.press('KeyE'); await pag(A, 'credencial', () => RADIO.va && RADIO.va.quien === 'ELISA CATALÁN'); prueba('quedanLasCredenciales', true, n);

  } catch (e) { fallas++; console.log('✗ redllegada', paso, e.message.split('\n')[0]); for (const p of P) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, INT.p.fase, INT.t, INT.p.lleg, INT.p.cred, !!INT.g, INT.g?.tablero?.visible, Object.values(VECV.o).length, !!VECV.v, ciclo.on, typeof RCB, RCB?.lleg, INT.p.habla, recPuedeColgar(), !!RCB.cuelga, !!CHA.d, RCB.cola.length, paused, started, dlgPuedo(), !!DLGV?.d, INT.lleg, red.pausa, red.caida, useCur && useCur.txt, RADIO.va && RADIO.va.texto]))); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
