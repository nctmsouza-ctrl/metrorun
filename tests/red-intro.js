// «El filtro» en la partida en red: dos navegadores y el servidor real. Despiertan juntos, se salta la escena, corren, llegan y Rubén pregunta por los cinco que no volvieron;
// el que entra después aparece en el refugio, y con ?intro no se guarda nada. No saca fotos.
// Uso: node tests/red-intro.js   (parte de npm run test:lento). Las reglas se prueban en tests/intro.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos'); delete process.env.SIN_INTRO;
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
    const A = await abre(''); await entra(A, '#redCrear', 'vecina');
    const sala = [...partidas.salas.values()][0], I = sala.mundo.mis.intro, [a] = sala.jugadores;
    prueba('abreEnEspera', I.fase === 1 && a.st.x < -700 && !(await A.evaluate(() => $('invita').hidden)), [I.fase, a.st.x]);
    const B = await abre('?sala=' + sala.codigo); await entra(B, '', 'trabajador'); const jb = sala.jugadores[1];
    await pag(B, 'B espera', () => introCine() && !introEl.hidden); prueba('elAmigoDespiertaAlLado', Math.hypot(jb.st.x - a.st.x, jb.st.z - a.st.z) < 3 && I.fase === 1, [jb.st.x, jb.st.z]);
    await A.click('#invitaCerrar'); await hasta('cine', () => I.fase === 2); await pag(A, 'cine A', () => INT.t > 4 && CUERPO.tiende && INT.g.el.K.player.visible); await pag(B, 'cine B', () => INT.t > 3);
    const x0 = a.st.x; await A.keyboard.down('KeyW'); await wait(500); await A.keyboard.up('KeyW'); prueba('enLaEscenaNoSeMueve', a.st.x === x0, a.st.x - x0);
    await pag(A, 'todas las tomas', () => INT.t > 11 && INT.t < 13);
    // el cuerpo de espaldas y Elisa encima, sin RCP: las manos llegan a donde van, y los jefes a la vista
    const M = () => A.evaluate(() => { const w = o => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); }, p = w(CUERPO.chest), E = INT.g.el.K, m = [w(E.armL.wr), w(E.armR.wr)], caja = new THREE.Box3().setFromObject(player, true), ve = v => { v.project(camera); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1.2 && v.z < 1; }; camera.updateMatrixWorld(); return { manos: m.map(q => +Math.hypot(q.x - p.x, q.z - p.z).toFixed(2)), alto: [p.y, ...m.map(q => q.y)].map(v => +(v - st.y).toFixed(2)), cabeza: +((w(CUERPO.head).x - st.x) * -Math.sin(st.face) + (w(CUERPO.head).z - st.z) * -Math.cos(st.face)).toFixed(2), piso: +(caja.min.y - groundYAt(st.x, st.z, st.y + 0.5)).toFixed(2), cuerpos: [p.clone(), w(E.head)].map(ve), falta: [INT.mano.faltaR, INT.mano.faltaL].map(v => +v.toFixed(2)), cua: [0, 1, 2, 3].filter(i => { const K = INT.g['cua' + i].K; return K.player.visible && K.armaG; }).length, jefes: enemies.filter(e => e.isBoss).length, veo: enemies.filter(e => e.isBoss && ve(new THREE.Vector3(e.x, e.y + (e.air || 0) + 2, e.z))).length, anda: enemies.length }; });
    const m1 = await M(); prueba('tomaDeAfuera', m1.falta.every(d => d < 0.12) && m1.cua === 4 && m1.cabeza > 1.1 && m1.cuerpos.every(Boolean) && m1.jefes === 5 && m1.veo >= 3 && Math.abs(m1.piso) < 0.08, m1);
    await pag(A, 'el filtro', () => INT.t > 14.95 && INT.t < 15.8); const mf = await A.evaluate(() => { const F = INT.g.filtro.position, d = a => { a.wr.updateWorldMatrix(true, false); return +a.wr.localToWorld(new THREE.Vector3(0, -0.08, 0)).distanceTo(F).toFixed(2); }, E = INT.g.el.K, v = F.clone().project(camera); return { d: [d(E.armL), d(E.armR)], veo: Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.8 }; }); prueba('lasDosManosEnElFiltro', mf.veo && mf.d.every(q => q < 0.12), mf);
    await pag(A, 'todas las tomas', () => INT.t > 23 && !introCred.hidden); const m2 = await M(); prueba('seVenLosCinco', m2.veo >= 4, m2.veo);
    const D2 = p => p.evaluate(() => { const K = INT.g.el.K, h = new THREE.Vector3(); K.head.getWorldPosition(h); const v = h.clone().project(camera); return { alto: +(h.y - groundYAt(h.x, h.z, 1)).toFixed(2), encima: enemies.filter(e => !e.isBoss && Math.hypot(e.x - h.x, e.z - h.z) < 3.2).length, veo: Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9 && v.z < 1, x: +h.x.toFixed(1), z: +h.z.toFixed(1) }; });
    await pag(A, 'lo devoran', () => INT.t > 38 && INT.t < 39.5); const [c1, c2] = [await D2(A), await D2(B)]; prueba('loDevoran', c1.alto < 0.6 && c1.encima >= 6 && c2.encima >= 6 && c1.veo && c2.veo && Math.hypot(c1.x - c2.x, c1.z - c2.z) < 1.5, [c1, c2]);
    { const f = p => p.evaluate(() => [0, 1, 2, 3].map(i => { const c = INT.g['cua' + i], v = introCuaDonde(i, new THREE.Vector3()); return [c.K.voc, c.s.inmovil && v.y - groundYAt(v.x, v.z, 1) < 0.5]; })), [ca, cb] = [await f(A), await f(B)]; prueba('caenLosCuatro', [...ca, ...cb].every(q => q[1]) && JSON.stringify(ca) === JSON.stringify(cb) && new Set(ca.map(q => q[0])).size === 4, [ca, cb]); }
    await A.keyboard.press('KeyE', { delay: 120 }); await pag(A, 'voto', () => INT.voto && INT.pidieron === 1 && /1 DE 2/.test(intSalta.textContent)); prueba('unoSoloNoSalta', I.fase === 2, I.fase);
    await B.keyboard.press('KeyE', { delay: 120 }); await hasta('huida', () => I.fase === 3); await pag(A, 'corre', () => INT.corrio && introEl.hidden && INT.dichas.has('corre') && RADIO.va && /SHIFT/.test(RADIO.va.texto));
    const h = await A.evaluate(() => [INT.g.bengalas.visible, ciclo.aire.cartucho.seg, canvas.style.filter, !CUERPO.tiende, enemies.length]); prueba('empiezaLaHuida', h[0] && h[1] <= 26 && h[1] > 19 && !h[2] && h[3] && h[4] >= 6, h);
    const z0 = a.st.z; await A.keyboard.down('ShiftLeft'); await A.keyboard.down('KeyW'); await wait(1500); await A.keyboard.up('KeyW'); await A.keyboard.up('ShiftLeft'); prueba('laCamaraMiraLaRuta', a.st.x > x0 + 4, [a.st.x - x0, a.st.z - z0]);
    const lleva = async (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.2, z, vx: 0, vy: 0, vz: 0 }); };
    a.st.invuln = jb.st.invuln = 1e4;
    for (const [x, z, ev] of [[-660, 39, 'salta'], [-560, 33, 'desliza'], [-340, 8, 'marcas'], [-15, -9, 'ruben']]) { if (ev === 'ruben') { await lleva(a, -180, 7); await pag(A, 'corte', () => INT.dichas.has('corte')); await pag(A, 'se corta', () => INT.corte <= 0 && RADIO.va && RADIO.va.quien === 'FIN DE LA CINTA'); } await lleva(a, x, z); await pag(A, ev, ev => INT.dichas.has(ev), ev); }
    { await A.evaluate(() => { INT.aire = 0; }); await pag(A, 'sin aire', () => INT.caidas === 1 && INT.aire > 10 && !ciclo.aire.ahogo); a.st.invuln = 1e4; const f = await A.evaluate(() => [st.x, introVa_m(st.x, st.z)]); prueba('sinAireVuelveALaBengala', Math.abs(a.st.x - f[0]) < 3 && a.st.hp > 90 && !a.caida && !a.st.inmovil, [a.st.x, ...f]); }
    prueba('laRadioEnsena', true, 'desliza, salta, corte, ruben');
    const baja = async (p, j) => { await lleva(j, 65, -76.6); j.st.y = -6.8; paso = 'compuerta'; await p.waitForFunction(() => useCur && useCur.pm === 0, null, { timeout: 30000 }); await p.keyboard.press('KeyE'); await hasta('en PM-01', () => j.st.pm); };
    await A.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 }); await baja(A, a); await wait(500); const sigue = I.fase; await B.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 }); await baja(B, jb); await hasta('hecha', () => I.fase === 4); prueba('terminaConTodosAdentro', sigue === 3, sigue);
    await pag(A, 'llegada', () => INT.lleg > 2 && INT.g.tablero.visible && INT.g.tablero.parent === escenas.metroScene && RADIO.va && RADIO.va.quien === 'RUBÉN'); prueba('rubenEnPersona', await A.evaluate(() => RADIO.el.dataset.modo === 'persona' && RUBEN_RADIO.el.hidden), 1);
    await pag(A, 'guarda', () => GS.load()?.intro?.unico === true && redGuardado().intro.unico);
    await pag(A, 'conversa', () => { INT.lleg = Math.max(INT.lleg, INT_LLEGA_FIN - 0.5); return INT.lleg >= INT_LLEGA_FIN; }); await lleva(a, 49.8, -57.4); a.st.y = -6.8; await pag(A, 'hablar', () => useCur && useCur.txt.includes('CREDENCIALES')); const n = await A.evaluate(() => { RADIO.cola.length = 0; radioAbrir(null); return 1; }); await A.keyboard.press('KeyE'); await pag(A, 'credencial', () => RADIO.va && RADIO.va.quien === 'ELISA CATALÁN'); prueba('quedanLasCredenciales', true, n);
    { const R = await A.evaluate(() => [CONFIG.ruben.x + 0.6, CONFIG.ruben.y + 0.3, CONFIG.ruben.z + 0.9]); await lleva(a, R[0], R[2]); a.st.y = R[1]; await pag(A, 'vocación tras la intro', () => useCur && /ELEGIR VOCACIÓN/.test(useCur.txt) && RUBEN_RADIO.dichas.has('oficio_aqui') && !RUBEN_RADIO.dichas.has('oficio_ven')); await A.keyboard.press('KeyE'); await pag(A, 'ventana', () => OFICIO.abierto); await A.click('#oficio label:has([value=medica])'); await A.click('#oficio [type=submit]'); await pag(A, 'traje', () => prog.voc === 'medica' && CUERPO.voc === 'medica'); prueba('rubenDaLaVocacion', a.vocacion === 'medica', a.vocacion); }
    const C = await abre('?sala=' + sala.codigo); await entra(C, '', 'vecina'); await pag(C, 'C en el refugio', () => st.pm && escenas.current === 'metro-pm01' && INT.p.unico && INT.g?.tablero?.visible); prueba('elQueLlegaDespues', sala.jugadores[2].st.pm, 1);
    for (const p of P.splice(0)) await p.context().close(); await hasta('sala cerrada', () => !partidas.salas.size);
    // ?intro: con una partida guardada, no la toca. Saltarla entera deja en el refugio
    const D = await abre('?intro'); await D.evaluate(() => localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}')); await entra(D, '#redCrear', 'vecina'); await D.click('#invitaCerrar'); await pag(D, 'cine D', () => INT.t > 1); await D.keyboard.down('KeyE'); await pag(D, 'salta todo', () => INT.p.fase === 4); await D.keyboard.up('KeyE');
    await pag(D, 'D en el refugio', () => st.pm && escenas.current === 'metro-pm01' && introEl.hidden && INT.g.tablero.visible); await D.evaluate(() => cicloGuardar()); const g = await D.evaluate(() => localStorage.getItem('cv_gs_v1')); prueba('conIntroNoGuarda', g === '{"v":1,"marca":1}', g.slice(0, 60));
  } catch (e) { fallas++; console.log('✗ redintro', paso, e.message.split('\n')[0]); for (const p of P) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, INT.p.fase, INT.t, INT.lleg, [...INT.dichas].join(), useCur && useCur.txt, RADIO.va && RADIO.va.texto]))); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
