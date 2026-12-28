// «El filtro» en la partida en red: dos navegadores y el servidor real. Despiertan juntos, se salta la escena, corren, llegan y Rubén los recibe sabiendo que los cinco no volvieron;
// el que entra después aparece en el refugio, y con ?intro no se guarda nada. No saca fotos.
// Uso: node tests/red-intro.js   (parte de npm run test:lento). Las reglas se prueban en tests/intro.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos'); delete process.env.SIN_INTRO;
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0; const INT_AIRE = 210; // CONFIG.intro.aire.de
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redintro.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 37); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir'; const errs = [], P = [];
  const abre = async q => { const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); P.push(p); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${PORT}/${q}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 120000 }); await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); }); return p; };
  const hasta = async (n, f, t = 30000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó'); await wait(40); } };
  const pag = (p, n, f, a) => { paso = n; return p.waitForFunction(f, a, { timeout: 60000 }); };
  const entra = async (p, boton, voc) => { paso = 'entrar ' + voc; if (boton) await p.click(boton); await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); };
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const A = await abre(''); await entra(A, '#redCrear', 'vecina');
    const sala = [...partidas.salas.values()][0], I = sala.mundo.mis.intro, [a] = sala.jugadores;
    prueba('abreEnEspera', I.fase === 1 && a.st.x < -700 && !(await A.evaluate(() => $('invita').hidden)), [I.fase, a.st.x]);
    const B = await abre('?sala=' + sala.codigo); await entra(B, '', 'trabajador'); const jb = sala.jugadores[1];
    await pag(B, 'B espera', () => introCine() && !introEl.hidden); prueba('elAmigoDespiertaAlLado', Math.hypot(jb.st.x - a.st.x, jb.st.z - a.st.z) < 3 && I.fase === 1, [jb.st.x, jb.st.z]);
    await A.click('#invitaCerrar'); await hasta('cine', () => I.fase === 2); await pag(A, 'cine A', () => INT.t > 4 && CUERPO.tiende && INT.g.el.K.player.visible); await pag(B, 'cine B', () => INT.t > 3);
    const x0 = a.st.x; await A.keyboard.down('KeyW'); await wait(500); await A.keyboard.up('KeyW'); prueba('enLaEscenaNoSeMueve', a.st.x === x0, a.st.x - x0);
    await pag(A, 'todas las tomas', () => INT.t > 9 && INT.t < 13);
    // el cuerpo de espaldas y Elisa encima, sin RCP: las manos llegan a donde van, y los jefes a la vista
    const M = () => A.evaluate(() => { const w = o => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); }, p = w(CUERPO.chest), E = INT.g.el.K, m = [w(E.armL.wr), w(E.armR.wr)], caja = new THREE.Box3().setFromObject(player, true), ve = v => { v.project(camera); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1.2 && v.z < 1; }; camera.updateMatrixWorld(); return { manos: m.map(q => +Math.hypot(q.x - p.x, q.z - p.z).toFixed(2)), alto: [p.y, ...m.map(q => q.y)].map(v => +(v - st.y).toFixed(2)), cabeza: +((w(CUERPO.head).x - st.x) * -Math.sin(st.face) + (w(CUERPO.head).z - st.z) * -Math.cos(st.face)).toFixed(2), piso: +(caja.min.y - groundYAt(st.x, st.z, st.y + 0.5)).toFixed(2), cuerpos: [p.clone(), w(E.head)].map(ve), cua: [0, 1, 2, 3].filter(i => { const K = INT.g['cua' + i].K; return K.player.visible && K.armaG; }).length, jefes: enemies.filter(e => e.isBoss).length, veo: enemies.filter(e => e.isBoss && ve(new THREE.Vector3(e.x, e.y + (e.air || 0) + 2, e.z))).length, anda: enemies.length }; });
    const m1 = await M(); prueba('tomaDeAfuera', m1.cua === 4 && m1.cabeza > 1.1 && m1.cuerpos.every(Boolean) && m1.jefes === 5 && m1.veo >= 3, m1);
    await pag(A, 'la radio', () => INT.t > 25.2); prueba('laRadioPasaAMiMano', await A.evaluate(() => INT.g.radio.visible && INT.g.radio.getWorldPosition(new THREE.Vector3()).distanceTo(CUERPO.armR.wr.getWorldPosition(new THREE.Vector3())) < 0.2)); // el resto de la escena, en tests/intro-cine.js
    await pag(A, 'todas las tomas', () => INT.t > 28.3); const m2 = await M(); prueba('seVenLosCinco', m2.veo >= 4, m2.veo);
    const D2 = p => p.evaluate(() => { const K = INT.g.el.K, h = new THREE.Vector3(); K.head.getWorldPosition(h); return { alto: +(h.y - groundYAt(h.x, h.z, 1)).toFixed(2), encima: enemies.filter(e => !e.isBoss && Math.hypot(e.x - h.x, e.z - h.z) < 3.2).length, x: +h.x.toFixed(1), z: +h.z.toFixed(1) }; });
    await pag(A, 'lo devoran', () => INT.t > 57.3 && INT.t < 58.9); const [c1, c2] = [await D2(A), await D2(B)]; prueba('loDevoran', c1.alto < 0.6 && c1.encima >= 6 && c2.encima >= 6 && Math.hypot(c1.x - c2.x, c1.z - c2.z) < 1.5, [c1, c2]);
    { const f = p => p.evaluate(() => [0, 1, 2, 3].map(i => { const c = INT.g['cua' + i], v = introCuaDonde(i, new THREE.Vector3()); return [c.K.voc, c.K.player.visible && c.s.inmovil && v.y - groundYAt(v.x, v.z, 1) < 0.5]; })), [ca, cb] = [await f(A), await f(B)]; prueba('caenLosCuatro', [ca, cb].every(L => L.map(q => +q[1]).join() === '1,1,0,0') && JSON.stringify(ca) === JSON.stringify(cb) && new Set(ca.map(q => q[0])).size === 4, [ca, cb]); }
    await A.keyboard.press('KeyE', { delay: 120 }); await pag(A, 'voto', () => INT.voto && INT.pidieron === 1 && /1 DE 2/.test(intSalta.textContent)); prueba('unoSoloNoSalta', I.fase === 2, I.fase);
    await B.keyboard.press('KeyE', { delay: 120 }); await hasta('huida', () => I.fase === 3); await pag(A, 'corre', () => INT.corrio && introEl.hidden && INT.dichas.has('corre') && RADIO.va && /SHIFT/.test(RADIO.va.texto));
    const h = await A.evaluate(() => [DRON.on && DRON.g.visible, ciclo.aire.cartucho.seg, canvas.style.filter, !CUERPO.tiende, enemies.length]); prueba('empiezaLaHuida', h[0] && h[1] <= INT_AIRE && h[1] > INT_AIRE - 8 && !h[2] && h[3] && h[4] >= 6, h);
    const z0 = a.st.z; await A.keyboard.down('ShiftLeft'); await A.keyboard.down('KeyW'); await wait(1500); await A.keyboard.up('KeyW'); await A.keyboard.up('ShiftLeft'); prueba('laCamaraMiraLaRuta', a.st.x > x0 + 4, [a.st.x - x0, a.st.z - z0]);
    const lleva = async (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.2, z, vx: 0, vy: 0, vz: 0 }); };
    a.st.invuln = jb.st.invuln = 1e4;
    for (const [x, z, ev] of [[-660, 39, 'salta'], [-560, 33, 'desliza'], [-340, 8, 'marcas'], [-15, -9, 'ruben']]) { if (ev === 'ruben') { await lleva(a, -180, 7); await pag(A, 'elisa', () => INT.dichas.has('elisa') && RADIO.va && RADIO.va.quien === 'RUBÉN'); } await lleva(a, x, z); await pag(A, ev, ev => INT.dichas.has(ev), ev); }
    { await A.evaluate(() => { INT.aire = 0; }); await pag(A, 'sin aire', () => INT.caidas === 1 && INT.aire > 10 && !ciclo.aire.ahogo); a.st.invuln = 1e4; const f = await A.evaluate(() => [st.x, introVa_m(st.x, st.z)]); prueba('sinAireVuelveAlTramo', Math.abs(a.st.x - f[0]) < 3 && a.st.hp > 90 && !a.caida && !a.st.inmovil, [a.st.x, ...f]); }
    prueba('laRadioEnsena', true, 'desliza, salta, elisa, ruben');
    const baja = async (p, j) => { await lleva(j, 65, -76.6); j.st.y = -6.8; paso = 'compuerta'; await p.waitForFunction(() => useCur && useCur.pm === 0, null, { timeout: 30000 }); await p.keyboard.press('KeyE'); await hasta('en PM-01', () => j.st.pm); };
    await A.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 }); await baja(A, a); await wait(500); const sigue = I.fase; await B.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 }); await baja(B, jb); await hasta('hecha', () => I.fase === 4); prueba('terminaConTodosAdentro', sigue === 3, sigue);
    await pag(A, 'llegada', () => INT.lleg > 2 && INT.g.tablero.visible && INT.g.tablero.parent === escenas.metroScene && RADIO.va && RADIO.va.quien === 'RUBÉN'); prueba('rubenEnPersona', await A.evaluate(() => RADIO.el.dataset.modo === 'persona' && RUBEN_RADIO.el.hidden), 1);
    await pag(A, 'guarda', () => GS.load()?.intro?.unico === true && redGuardado().intro.unico);
    await pag(A, 'conversa', () => { INT.lleg = Math.max(INT.lleg, INT_LLEGA_FIN - 0.5); return INT.lleg >= INT_LLEGA_FIN; }); I.lt = 99; await lleva(a, 50.4, -57.7); a.st.y = -6.8;
    // las cinco credenciales, entre los dos: cada una pasa por la mano de quien la cuelga, y el otro lo ve
    for (let i = 0; i < 5; i++) { const [p, j] = i % 2 ? [B, jb] : [A, a]; await lleva(j, 50.4 + i * 0.05, -57.75); j.st.y = -6.8; await lleva(i % 2 ? a : jb, 50, -55.6); (i % 2 ? a : jb).st.y = -6.8; await pag(p, 'colgar ' + i, () => { INT.lleg = INT_LLEGA_FIN; RADIO.cola.length = 0; radioAbrir(null); charlaCorta(); return useCur && /COLGAR/.test(useCur.txt); }); await p.keyboard.press('KeyE'); await hasta('colgada ' + i, () => I.cred === i + 1); if (!i) await pag(B, 'B ve la mano', () => RCB.cuelga && [...otros.values()][0].K.toca); }
    prueba('cuelganEntreLosDos', I.lleg === 2 && await A.evaluate(() => useCur?.txt !== 'x' && INT.p.cred === 5), I.lleg);
    await lleva(jb, 56.05, -85.1); jb.st.y = -6.8; await pag(B, 'la rueda', () => { charlaCorta(); return useCur && /RUEDA/.test(useCur.txt); }); await B.keyboard.down('KeyE'); await hasta('gira', () => I.gira > 0.1); const mano = await B.evaluate(() => !!CUERPO.toca && RCB.vel > 0.3); await lleva(a, 55, -82); a.st.y = -6.8; await pag(A, 'A la ve girar', () => RCB.vel > 0.3); await hasta('el turno', () => I.lleg === 3, 60000); await B.keyboard.up('KeyE'); prueba('laRuedaGiraEnLosDos', mano, I.gira);
    // el traje se busca en el vestidor, y hasta que los dos tengan el suyo la compuerta espera
    const viste = async (p, j, voc) => { await lleva(j, 60.9, -89.2); j.st.y = -6.8; await pag(p, 'vestidor ' + voc, () => { charlaCorta(); return useCur && /BUSCAR TU TRAJE/.test(useCur.txt); }); await p.keyboard.press('KeyE'); await pag(p, 'ventana', () => OFICIO.abierto); await p.click('#oficio label:has([value=' + voc + '])'); await p.click('#oficio [type=submit]'); await p.waitForFunction(v => prog.voc === v && CUERPO.voc === v, voc, { timeout: 60000 }); };
    await viste(A, a, 'medica'); await wait(500); const uno = I.lleg; await viste(B, jb, 'atleta'); await hasta('hecha la llegada', () => I.lleg === 4); await pag(A, 'compuerta abierta', () => !recAhi()); prueba('elVestidorDaElTraje', uno === 3 && a.vocacion === 'medica' && jb.vocacion === 'atleta', [uno, a.vocacion, jb.vocacion]);
    await lleva(a, 49.8, -57.4); a.st.y = -6.8; await pag(A, 'hablar', () => { charlaCorta(); return useCur && useCur.txt.includes('CREDENCIALES'); }); const n = await A.evaluate(() => { RCB.cola = []; RADIO.cola.length = 0; radioAbrir(null); return 1; }); await A.keyboard.press('KeyE'); await pag(A, 'credencial', () => RADIO.va && RADIO.va.quien === 'ELISA CATALÁN'); prueba('quedanLasCredenciales', true, n);
    const C = await abre('?sala=' + sala.codigo); await entra(C, '', 'vecina'); await pag(C, 'C en el refugio', () => st.pm && escenas.current === 'metro-pm01' && INT.p.unico && INT.g?.tablero?.visible); prueba('elQueLlegaDespues', sala.jugadores[2].st.pm, 1);
    for (const p of P.splice(0)) await p.context().close(); await hasta('sala cerrada', () => !partidas.salas.size);
    // ?intro: con una partida guardada, no la toca. Saltarla entera deja en el refugio
    const D = await abre('?intro'); await D.evaluate(() => localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}')); await entra(D, '#redCrear', 'vecina'); await D.click('#invitaCerrar'); await pag(D, 'cine D', () => INT.t > 1); await D.keyboard.down('KeyE'); await pag(D, 'salta todo', () => INT.p.fase === 4); await D.keyboard.up('KeyE');
    await pag(D, 'D en el refugio', () => st.pm && escenas.current === 'metro-pm01' && introEl.hidden && INT.g.tablero.visible); await D.evaluate(() => cicloGuardar()); const g = await D.evaluate(() => localStorage.getItem('cv_gs_v1')); prueba('conIntroNoGuarda', g === '{"v":1,"marca":1}', g.slice(0, 60));
  } catch (e) { fallas++; console.log('✗ redintro', paso, e.message.split('\n')[0]); for (const p of P) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, INT.p.fase, INT.t, INT.lleg, [...INT.dichas].join(), useCur && useCur.txt, RADIO.va && RADIO.va.texto]))); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
