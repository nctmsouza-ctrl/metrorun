// Las misiones en red con dos navegadores en la misma sala y el servidor real: cada uno hace una parte, los dos ven lo mismo y los dos cobran.
// Uso: node tests/red-misiones.js [horapunta: solo esa]   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/avanzadas.js, estanque.js y feria.js.
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos'); // con Maipú entero: en la escena chica fallaba a veces
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} misred.${nombre} ${JSON.stringify(det)}`); };
async function abrir(b, url, boton, vocacion) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(url + '?vocacion'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; const g = radio; radio = (t, ...a) => { _toasts.push(t); return g(t, ...a); }; });
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .' + vocacion); await p.click('#eligeEntrar');
  await p.waitForFunction(() => enRed, null, { timeout: 60000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 18); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b, paso = '';
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear', 'ingeniero'), B = await abrir(b, url, '#redUnirse', 'medica');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, m = sala.mundo.mis, C = await A.evaluate(() => CONFIG.avanzadas.torre), E = await A.evaluate(() => EV_P);
    const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
    const poner = async (p, j, x, y, z) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 1e4 }); await hasta('llega', () => p.evaluate(([x, z]) => Math.hypot(st.x - x, st.z - z) < 1.5, [x, z])); };
    const usar = async (p, txt) => { paso = 'E ' + txt; await p.waitForFunction(t => useCur && useCur.txt.startsWith(t), txt, { timeout: 15000 }); await p.evaluate(() => doUse()); };
    const jugar = async p => {
      paso = 'minijuego'; await p.waitForFunction(() => MJ.g, null, { timeout: 8000 }); await wait(500);
      for (let i = 0; i < 20 && await p.evaluate(() => !!MJ.g && !MJ.g.fin); i++) await p.evaluate(() => { const g = MJ.g; if (!g) return; g.t = 0.1; if (g.tipo === 'diales') g.ang = (g.ini + g.ancho / 2) % 1; mjToca(g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : 0); });
      await p.waitForFunction(() => !MJ.g, null, { timeout: 5000 });
    };
    const avisos = (p, t) => p.evaluate(t => _toasts.some(x => String(x).includes(t)), t);

    if (process.argv[2] !== 'horapunta') {
    // ---- Torre: sin ascensor; A sube por el hueco y por la fachada; el otro lo ve trepar
    await poner(A, ja, C.x, 0.17, C.z - 9.6); await usar(A, 'HUECO'); await hasta('hueco', () => Math.abs(ja.st.y - 6.1) < 0.3);
    await wait(900); const hueco = await A.evaluate(() => [st.y, avzNegro.hidden]);
    await poner(A, ja, C.trepa.x, 0, C.trepa.z); await poner(B, jb, C.trepa.x + 5, 0, C.trepa.z - 4);
    await A.evaluate(() => { red.med.maxima = 0; }); await usar(A, 'SUBIR'); await hasta('enEscala', () => ja.st.trF === 2);
    await A.keyboard.down('KeyW'); await hasta('sube', () => ja.st.y > 8); const loVe = await B.evaluate(() => { const o = [...otros.values()][0]; return o.s.trepa !== null && o.s.y > 2; });
    await hasta('arriba', () => !ja.st.trF && ja.st.y > C.techo - 0.5, 25000); await A.keyboard.up('KeyW');
    const desvio = await A.evaluate(() => red.med.maxima);
    prueba('subir', Math.abs(hueco[0] - 6.1) < 0.3 && hueco[1] && loVe && desvio < 0.5, { hueco, loVe, mayorCorreccion: desvio });
    // ---- A pone los fusibles, B las baterías
    for (const q of C.fusibles) { await poner(A, ja, q.x, C.techo + 0.05, q.z + (q.z < C.z ? 0.9 : -0.9)); await usar(A, 'REPONER'); await jugar(A); await hasta('fusible ' + q.id, () => m.torre.hechos[q.id]); }
    let cargaVista = false;
    for (const q of C.baterias) {
      const l = m.torre.escondites[q.id]; await poner(B, jb, l.x, l.y + 0.05, l.z + (l.z < C.z ? 1 : -1)); await usar(B, 'LEVANTAR'); await hasta('carga', () => m.torre.cargas.get(jb.id) === q.id); await wait(400);
      cargaVista = await A.evaluate(id => !!otros.get(id).K.bulto, jb.id) && await B.evaluate(() => !!CUERPO.bulto);
      await poner(B, jb, C.tablero.x, 0.2, C.tablero.z + 0.8); await usar(B, 'INSTALAR'); await jugar(B); await hasta('bateria ' + q.id, () => m.torre.hechos[q.id]);
    }
    await wait(500); const ve = p => p.evaluate(() => [Object.keys(AVZ.a.hechos).length, AVZ.a.fase, avzFila.arriba.textContent].join()), va = await ve(A), vb = await ve(B);
    prueba('avanceComun', va === vb && va.startsWith('5,1') && cargaVista && await avisos(B, 'FUSIBLE 2 DE 3') && await avisos(A, 'BATERÍA 1 DE 2'), { va, vb, cargaVista });
    // ---- cerrar los tres accesos (chocan para los dos): llega el Ariete, lo ven los dos; vencido y con la corriente, la Torre está ganada
    for (const [p, j, i] of [[A, ja, 1], [B, jb, 2], [A, ja, 0]]) { const q = C.accesos[i]; await poner(p, j, q.x + (i === 1 ? 1.6 : i ? -1.6 : 0), 0.2, q.z - (i ? 0 : 1.6)); await usar(p, 'CERRAR'); await jugar(p); await hasta('acceso ' + q.id, () => m.torre.accesos[i].vida > 0); }
    await wait(400); const cajas = await A.evaluate(() => AVZ.a.accesos.map(c => c.vida > 0 && c.caja.y1 > 1));
    await wait(1200); const z = m.torre.jefe, llega = await Promise.all([A, B].map(p => p.evaluate(() => !!arieteVivo() && AVZ.a.jefe === true && AVZ.a.fase === 1 && !AVZ.a.vencido)));
    z.hp = 0; await hasta('derrota', () => m.torre.vencido && m.torre.fase === 1); await wait(400); const derrota = await B.evaluate(() => AVZ.a.vencido && !AVZ.p.premio.visible);
    await poner(A, ja, C.tablero.x, 0.2, C.tablero.z + 0.8); await poner(B, jb, C.x, 0.2, C.z - 5);
    const xp = [ja, jb].map(j => j.prog.xp + j.prog.lvl * 1e6); await usar(A, 'PALANCA'); await jugar(A); await hasta('arranca', () => m.torre.arranque > 0);
    m.torre.arranque = C.arranque - 1; for (const c of m.torre.accesos) if (c.vida > 0) c.vida = 100; await hasta('encendida', () => m.torre.fase === 2); await wait(600);
    const fin = await Promise.all([A, B].map(p => p.evaluate(() => [AVZ.a.fase, torreSinLuz(), prog.lvl, prog.xp])));
    prueba('corriente', cajas.join() === 'true,true,true' && derrota && llega.every(Boolean) && [ja, jb].every((j, i) => j.prog.xp + j.prog.lvl * 1e6 > xp[i] && fin[i].join() === [2, false, j.prog.lvl, j.prog.xp].join()), { cajas, llega, derrota, fin });
    await poner(A, ja, C.premio.x, C.techo + 0.05, C.premio.z + 1); await usar(A, 'ABRIR'); await wait(200); await poner(B, jb, C.premio.x, C.techo + 0.05, C.premio.z - 1); await usar(B, 'ABRIR');
    prueba('premioDeCadaUno', await A.evaluate(() => AVZ.a.premio) && await B.evaluate(() => AVZ.a.premio), {});

    // ---- Cámara de Bombeo: A maneja el agua, B arma la bomba; los dos arrancan del agua
    const pas = -3.95;
    await poner(A, ja, E.sello.x, E.sello.y + 0.05, E.sello.z + 0.6); await usar(A, 'TOMAR EL SELLO'); await hasta('sello', () => m.estanque.sello);
    await poner(A, ja, E.compuertaA.x, pas, E.compuertaA.z + 0.7); await usar(A, 'GIRAR'); await hasta('A llena', () => m.estanque.nivel === 2 && m.estanque.balsa[1] < -8.55, 30000);
    await poner(B, jb, E.rodete.x + 0.8, -8.95, E.rodete.z); await usar(B, 'LEVANTAR EL RODETE'); await hasta('rodete', () => m.estanque.lleva.has(jb.id));
    await poner(B, jb, E.compuertaB.x - 1, pas, E.compuertaB.z - 1.5); await poner(A, ja, E.compuertaB.x, pas, E.compuertaB.z - 0.7); for (let i = 1; i >= 0; i--) { await usar(A, 'GIRAR'); await hasta('baja', () => m.estanque.nivel === i); }
    await hasta('A seca', () => m.estanque.balsa[0] < -8.55, 30000); await wait(300);
    const agua = (await Promise.all([A, B].map(p => p.evaluate(() => EV.e.balsa.map(v => +v.toFixed(1)).join()))));
    await poner(B, jb, E.bomba.x + 1, -8.95, E.bomba.z); await usar(B, 'ARMAR'); await jugar(B); await hasta('armada', () => m.estanque.fase === 1);
    await poner(A, ja, E.palanca.x - 0.8, E.palanca.y + 0.05, E.palanca.z); await usar(A, 'PALANCA'); await jugar(A); await hasta('revienta', () => m.estanque.fase === 2);
    const xp2 = jb.prog.xp + jb.prog.lvl * 1e6; await wait(500); const huye = await B.evaluate(() => EV.e.fase); await poner(A, ja, -78, 0.1, 160); await hasta('andando', () => m.estanque.fase === 3); await wait(500);
    prueba('estanque', agua[0] === agua[1] && huye === 2 && jb.prog.xp + jb.prog.lvl * 1e6 > xp2 && await B.evaluate(() => EV.e.fase) === 3, { agua, huye });

    // ---- Feria: A lleva, B lo ve y cobra igual
    const Q = await A.evaluate(() => CONFIG.posta); await poner(B, jb, Q.entrega.x - 4, 0.1, Q.entrega.z); await poner(A, ja, Q.camara.x, Q.camara.y + 0.05, Q.camara.z + 0.8); await usar(A, 'SACAR'); await hasta('toma', () => m.posta.fase === 1); await wait(400);
    const espalda = await B.evaluate(() => POSTA.g.encima.visible), noPuede = await B.evaluate(() => !POSTA.usos.some(u => u.txt.startsWith('ENTREGAR') && u.si())), xp3 = jb.prog.xp + jb.prog.lvl * 1e6;
    await poner(A, ja, Q.entrega.x - 1, 0.1, Q.entrega.z); await usar(A, 'ENTREGAR'); await hasta('entrega', () => m.posta.fase === 2); await wait(400);
    prueba('feria', espalda && noPuede && jb.prog.xp + jb.prog.lvl * 1e6 > xp3 && await avisos(B, 'LLEGARON'), { espalda, noPuede });
    }
    // ---- La Hora Punta: B la pide abajo, entre los dos prenden todo, la jefa la ven ambos y los dos cobran
    const R = await A.evaluate(() => CONFIG.tren), tr = m.tren, baja = async (p, j, v) => { j.st.pm = v; await (v ? poner(p, j, 49, -6.8, -54) : poner(p, j, 30, 0.1, 4)); await hasta('escena', () => p.evaluate(v => escenas.current === (v ? 'metro-pm01' : 'superficie'), v)); };
    await baja(A, ja, true); await baja(B, jb, true); const en = (p, j, q) => poner(p, j, q.x, q.y + 0.05, q.z + 0.9);
    await en(B, jb, R.ruben); await usar(B, 'HABLAR'); await hasta('pide', () => tr.fase === 1);
    for (const [p, j, q] of [[A, ja, R.tableros[0]], [B, jb, R.tableros[1]], [A, ja, R.tableros[2]]]) { tr.pasa = 20; await en(p, j, q); await usar(p, 'PRENDER'); await hasta('tablero ' + q.id, () => tr.tab[q.id]); }
    const oscuro = await Promise.all([A, B].map(p => p.waitForFunction(() => TREN.p.fase === 2 && TREN.apaga === 0, null, { timeout: 8000 }).then(() => true, () => false))); tr.pasa = 0.1; await hasta('barrida', () => tr.fase === 3);
    await baja(A, ja, false); await baja(B, jb, false);
    for (const q of R.parlantes) { await en(A, ja, q); await usar(A, 'PRENDER'); await hasta('parlante ' + q.id, () => tr.par[q.id]); }
    await en(B, jb, R.bocas[0]); await usar(B, 'DESPERTARLA'); await hasta('jefa', () => tr.fase === 5); await wait(600);
    const laVen = await Promise.all([A, B].map(p => p.evaluate(() => enemies.some(e => e.jx === 'horapunta')))), xp4 = jb.prog.xp + jb.prog.lvl * 1e6; tr.jefa.hp = 0; sala.mundo.enemigos.splice(sala.mundo.enemigos.indexOf(tr.jefa), 1); await hasta('vence', () => tr.fase === 6); await wait(500);
    prueba('horaPunta', oscuro.every(Boolean) && laVen.every(Boolean) && jb.prog.xp + jb.prog.lvl * 1e6 > xp4 && await avisos(A, 'dejó bajar') && await avisos(B, 'dejó bajar'), { oscuro, laVen });
    // ---- trampas: pedir desde lejos, terminar un juego que no empezó y basura
    await A.evaluate(() => { ZR.usos.push(['torre', 'fin', 1], ['posta', 'entrega'], ['estanque', 'constructor'], ['torre', 'fusible', 'x']); red.ws.send('{"t":"c","c":[],"u":[["__proto__","x"],[1,2],null]}'); }); await wait(500);
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: _toasts.slice(-6), pos: [st.x, st.y, st.z].map(v => +v.toFixed(1)), usa: useCur && useCur.txt, mj: !!MJ.g, fase: AVZ.a.fase }))), p.errs.slice(0, 4)); console.log('✗ misred en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de misiones en red fallaron` : 'misiones en red OK');
  process.exit(fallas ? 1 : 0);
})();
