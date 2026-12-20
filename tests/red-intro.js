// «El filtro» en la partida en red: dos navegadores y el servidor real. Despiertan juntos, se salta la escena, corren, llegan y la familia los recibe;
// el que entra después aparece en el refugio, y con ?intro no se guarda nada. No saca fotos.
// Uso: node tests/red-intro.js   (parte de npm run test:lento). Las reglas se prueban en tests/intro.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redintro.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 37); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir'; const errs = [], P = [];
  const abre = async q => { const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); P.push(p); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${PORT}/${q}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 120000 }); await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); }); return p; };
  const hasta = async (n, f, t = 30000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó'); await wait(40); } };
  const pag = (p, n, f, a) => { paso = n; return p.waitForFunction(f, a, { timeout: 30000 }); };
  const entra = async (p, boton, voc) => { paso = 'entrar ' + voc; if (boton) await p.click(boton); await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); };
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const A = await abre(''); await entra(A, '#redCrear', 'medica');
    const sala = [...partidas.salas.values()][0], I = sala.mundo.mis.intro, [a] = sala.jugadores;
    prueba('abreEnEspera', I.fase === 1 && a.st.x > 170 && !(await A.evaluate(() => $('invita').hidden)), [I.fase, a.st.x]);
    const B = await abre('?sala=' + sala.codigo); await entra(B, '', 'ingeniero'); const jb = sala.jugadores[1];
    await pag(B, 'B espera', () => introCine() && !introEl.hidden); prueba('elAmigoDespiertaAlLado', Math.hypot(jb.st.x - a.st.x, jb.st.z - a.st.z) < 3 && I.fase === 1, [jb.st.x, jb.st.z]);
    await A.click('#invitaCerrar'); await hasta('cine', () => I.fase === 2); await pag(A, 'cine A', () => INT.t > 4 && CUERPO.tiende && INT.g.el.K.player.visible); await pag(B, 'cine B', () => INT.t > 3);
    const x0 = a.st.x; await A.keyboard.down('KeyW'); await wait(500); await A.keyboard.up('KeyW'); prueba('enLaEscenaNoSeMueve', a.st.x === x0, a.st.x - x0);
    await pag(A, 'todas las tomas', () => INT.t > 22.5 && !introCred.hidden);
    await A.keyboard.press('KeyE', { delay: 120 }); await pag(A, 'voto', () => INT.voto && INT.pidieron === 1 && /1 DE 2/.test(intSalta.textContent)); prueba('unoSoloNoSalta', I.fase === 2, I.fase);
    await B.keyboard.press('KeyE', { delay: 120 }); await hasta('huida', () => I.fase === 3); await pag(A, 'corre', () => INT.corrio && introEl.hidden && INT.dichas.has('corre') && RADIO.va && /SHIFT/.test(RADIO.va.texto));
    const h = await A.evaluate(() => [INT.g.bengalas.visible, ciclo.aire.cartucho.seg, canvas.style.filter, !CUERPO.tiende, enemies.length]); prueba('empiezaLaHuida', h[0] && h[1] <= 80 && h[1] > 70 && !h[2] && h[3] && h[4] >= 6, h);
    const z0 = a.st.z; await A.keyboard.down('ShiftLeft'); await A.keyboard.down('KeyW'); await wait(1500); await A.keyboard.up('KeyW'); await A.keyboard.up('ShiftLeft'); prueba('laCamaraMiraLaRuta', a.st.z > z0 + 4 && a.st.x < x0 - 1, [a.st.x - x0, a.st.z - z0]);
    const lleva = async (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.2, z, vx: 0, vy: 0, vz: 0 }); };
    for (const [x, z, ev] of [[150, -110, 'desliza'], [130, -80, 'salta'], [66, -51, 'ruben']]) { if (ev === 'ruben') { await lleva(a, 92, -62); await pag(A, 'corte', () => INT.dichas.has('corte')); await pag(A, 'se corta', () => INT.corte <= 0 && RADIO.va && RADIO.va.quien === 'SIN SEÑAL'); } await lleva(a, x, z); await pag(A, ev, ev => INT.dichas.has(ev), ev); }
    prueba('laRadioEnsena', true, 'desliza, salta, corte, ruben');
    const baja = async (p, j) => { await lleva(j, 46, -51); paso = 'escotilla'; await p.waitForFunction(() => useCur && useCur.pm === 0, null, { timeout: 30000 }); await p.keyboard.press('KeyE'); await hasta('en PM-01', () => j.st.pm); };
    await A.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 }); await baja(A, a); await wait(500); const sigue = I.fase; await B.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 }); await baja(B, jb); await hasta('hecha', () => I.fase === 4); prueba('terminaConTodosAdentro', sigue === 3, sigue);
    await pag(A, 'familia', () => INT.lleg > 2 && INT.g.marta.K.player.visible && INT.g.marta.K.player.parent === escenas.metroScene && INT.g.emilia.K.player.scale.y < 0.8 && RADIO.va && RADIO.va.quien === 'MARTA');
    await pag(A, 'guarda', () => GS.load()?.intro?.familia === true && redGuardado().intro.familia);
    await pag(A, 'conversa', () => { INT.lleg = Math.max(INT.lleg, 31.5); return INT.lleg >= INT_LLEGA_FIN; }); await lleva(a, 49.8, -57.4); a.st.y = -6.8; await pag(A, 'hablar', () => useCur && useCur.txt.includes('HABLAR CON MARTA')); const n = await A.evaluate(() => { RADIO.cola.length = 0; radioAbrir(null); return 1; }); await A.keyboard.press('KeyE'); await pag(A, 'charla', () => RADIO.va && RADIO.va.quien === 'MARTA'); prueba('laFamiliaSeQueda', true, n);
    const C = await abre('?sala=' + sala.codigo); await entra(C, '', 'atleta'); await pag(C, 'C en el refugio', () => st.pm && escenas.current === 'metro-pm01' && INT.p.familia && INT.g?.marta?.K.player.visible); prueba('elQueLlegaDespues', sala.jugadores[2].st.pm, 1);
    for (const p of P.splice(0)) await p.context().close(); await hasta('sala cerrada', () => !partidas.salas.size);
    // ?intro: con una partida guardada, no la toca. Saltarla entera deja en el refugio
    const D = await abre('?intro'); await D.evaluate(() => localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}')); await entra(D, '#redCrear', 'medica'); await D.click('#invitaCerrar'); await pag(D, 'cine D', () => INT.t > 1); await D.keyboard.down('KeyE'); await pag(D, 'salta todo', () => INT.p.fase === 4); await D.keyboard.up('KeyE');
    await pag(D, 'D en el refugio', () => st.pm && escenas.current === 'metro-pm01' && introEl.hidden && INT.g.marta.K.player.visible); await D.evaluate(() => cicloGuardar()); const g = await D.evaluate(() => localStorage.getItem('cv_gs_v1')); prueba('conIntroNoGuarda', g === '{"v":1,"marca":1}', g.slice(0, 60));
  } catch (e) { fallas++; console.log('✗ redintro', paso, e.message.split('\n')[0]); for (const p of P) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, INT.p.fase, INT.t, INT.lleg, [...INT.dichas].join(), useCur && useCur.txt, RADIO.va && RADIO.va.texto]))); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
