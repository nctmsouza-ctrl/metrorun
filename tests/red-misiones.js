// Las misiones en red con dos navegadores en la misma sala y el servidor real: cada uno hace una parte, los dos ven lo mismo y los dos cobran.
// Uso: node tests/red-misiones.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/avanzadas.js, estanque.js.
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
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, m = sala.mundo.mis, C = await A.evaluate(() => CONFIG.avanzadas.torre), E = await A.evaluate(() => EV_P), GR = await A.evaluate(() => CONFIG.estanque.grua);
    const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
    const poner = async (p, j, x, y, z) => { await p.evaluate(() => { ciclo.aire.cartucho.seg = 600; }); j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 1e4 }); await hasta('llega', () => p.evaluate(([x, z]) => Math.hypot(st.x - x, st.z - z) < 1.5, [x, z])); };
    const usar = async (p, txt) => { paso = 'E ' + txt; await p.waitForFunction(t => useCur && useCur.txt.startsWith(t), txt, { timeout: 15000 }); await p.evaluate(() => doUse()); };
    const jugar = async p => {
      paso = 'minijuego'; await p.waitForFunction(() => MJ.g, null, { timeout: 8000 }); await wait(500);
      for (let i = 0; i < 20 && await p.evaluate(() => !!MJ.g && !MJ.g.fin); i++) await p.evaluate(() => { const g = MJ.g; if (!g) return; g.t = 0.1; if (g.tipo === 'diales') g.ang = (g.ini + g.ancho / 2) % 1; mjToca(g.tipo === 'letras' ? g.sec[g.n] : g.tipo === 'cables' ? g.bornes.indexOf(g.n) : 0); });
      await p.waitForFunction(() => !MJ.g, null, { timeout: 5000 });
    };
    const avisos = (p, t) => p.evaluate(t => _toasts.some(x => String(x).includes(t)), t);

    // ---- torre médica: sin ascensor; A sube por el hueco y por la fachada; el otro lo ve trepar
    const asc = await A.evaluate(() => { const u = USE.find(u => u.txt.startsWith('HUECO')); return { x: u.x, z: u.z, p1: MT.y(1) }; });
    await poner(A, ja, asc.x, 0.17, asc.z); await usar(A, 'HUECO'); await hasta('hueco', () => Math.abs(ja.st.y - asc.p1) < 0.3);
    await wait(900); const hueco = await A.evaluate(() => [st.y, avzNegro.hidden]);
    await poner(A, ja, C.trepa.x, 0, C.trepa.z); await poner(B, jb, C.trepa.x + 5, 0, C.trepa.z - 4);
    await A.evaluate(() => { red.med.maxima = 0; }); await usar(A, 'SUBIR'); await hasta('enEscala', () => ja.st.trF === 2);
    await A.keyboard.down('KeyW'); await hasta('sube', () => ja.st.y > 8); const loVe = await B.evaluate(() => { const o = [...otros.values()][0]; return o.s.trepa !== null && o.s.y > 2; });
    await hasta('arriba', () => !ja.st.trF && ja.st.y > C.techo - 0.5, 25000); await A.keyboard.up('KeyW');
    const desvio = await A.evaluate(() => red.med.maxima);
    prueba('subir', Math.abs(hueco[0] - asc.p1) < 0.3 && hueco[1] && loVe && desvio < 0.5, { hueco, loVe, mayorCorreccion: desvio });
    // ---- A pone los fusibles, B las baterías
    for (const q of C.fusibles) { await poner(A, ja, q.x, C.techo + 0.05, q.z + (q.z < C.z ? 0.9 : -0.9)); await usar(A, 'REPONER'); await jugar(A); await hasta('fusible ' + q.id, () => m.torre.hechos[q.id]); }
    let cargaVista = false;
    for (const q of C.baterias) {
      const l = m.torre.escondites[q.id]; await poner(B, jb, l.x + 0.3, l.y + 0.05, l.z + 0.3); await usar(B, 'LEVANTAR'); await hasta('carga', () => m.torre.cargas.get(jb.id) === q.id); await wait(400);
      cargaVista = await A.evaluate(id => !!otros.get(id).K.bulto, jb.id) && await B.evaluate(() => !!CUERPO.bulto);
      await poner(B, jb, C.tablero.x, 0.2, C.tablero.z - 1); await usar(B, 'INSTALAR'); await jugar(B); await hasta('bateria ' + q.id, () => m.torre.hechos[q.id]);
    }
    await wait(500); const ve = p => p.evaluate(() => [Object.keys(AVZ.a.hechos).length, AVZ.a.fase, avzFila.arriba.textContent].join()), va = await ve(A), vb = await ve(B);
    prueba('avanceComun', va === vb && va.startsWith('5,1') && cargaVista && await avisos(B, 'FUSIBLE 2 DE 3') && await avisos(A, 'BATERÍA 1 DE 2'), { va, vb, cargaVista });
    // ---- cerrar los tres accesos (chocan para los dos): llega el Ariete, lo ven los dos; vencido y con la corriente, paga
    for (const [p, j, i] of [[A, ja, 1], [B, jb, 2], [A, ja, 0]]) { const q = C.accesos[i]; await poner(p, j, q.x - 1.8, 0.2, q.z + (i ? 0 : 1.8)); await usar(p, 'BAJAR LA CORTINA'); if (i === 2) await A.waitForFunction(id => CTN.cuerpos.has(otros.get(id).K), jb.id, { timeout: 15000 }); /* el otro lo ve hacer fuerza */ await jugar(p); await hasta('acceso ' + q.id, () => m.torre.accesos[i].vida > 0); }
    await wait(400); const cajas = await A.evaluate(() => AVZ.a.accesos.map(c => c.vida > 0 && c.baja === 1 && c.cajas.every(b => b.y1 > b.y0)));
    await wait(1200); const z = m.torre.jefe, llega = await Promise.all([A, B].map(p => p.evaluate(() => !!arieteVivo() && AVZ.a.jefe === true && AVZ.a.fase === 1 && !AVZ.a.vencido)));
    z.hp = 0; await hasta('derrota', () => m.torre.vencido && m.torre.fase === 1); await wait(400); const derrota = await B.evaluate(() => AVZ.a.vencido && !AVZ.p.premio.visible);
    await poner(A, ja, C.tablero.x, 0.2, C.tablero.z - 1); await poner(B, jb, C.tablero.x + 3, 0.2, C.tablero.z - 3);
    await usar(A, 'PALANCA'); await jugar(A); await hasta('arranca', () => m.torre.arranque > 0);
    m.torre.arranque = C.arranque - 1; for (const c of m.torre.accesos) if (c.vida > 0) c.vida = 100; await hasta('encendida', () => m.torre.fase === 2); await wait(600);
    const fin = await Promise.all([A, B].map(p => p.evaluate(() => [AVZ.a.fase, torreSinLuz(), prog.lvl, prog.xp])));
    prueba('corriente', cajas.join() === 'true,true,true' && derrota && llega.every(Boolean) && [ja, jb].every((j, i) => fin[i].join() === [2, false, j.prog.lvl, j.prog.xp].join()) && !m.conductor.abierta, { cajas, llega, derrota, fin });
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
    const xp2 = jb.prog.xp + jb.prog.lvl * 1e6; await wait(500); const huye = await B.evaluate(() => EV.e.fase);
    // la pelea misma se prueba en tests/estanque.js. Se va por el desagüe y su tapa queda: A maneja la grúa y B engancha y calma la corriente
    await poner(A, ja, E.botonera.x - 0.6, pas, E.botonera.z); await poner(B, jb, E.gancho.x + 0.3, E.gancho.y + 0.05, E.gancho.z - 0.3); m.estanque.fue = m.estanque.dioTapa = true; // sin enemigos no hay jefe
    await hasta('desagüe', () => m.estanque.fase === 4); await hasta('lo ven los dos', async () => (await Promise.all([A, B].map(p => p.evaluate(() => EV.e.fase === 4 && EV.e.dioTapa)))).every(Boolean));
    const sostiene = async (p, txt) => { await p.waitForFunction(t => useCur && useCur.txt.includes(t), txt); await p.keyboard.down('e'); }, suelta = p => p.keyboard.up('e');
    m.estanque.gr = [GR.tapa[0], GR.tapa[1], -2.2]; await sostiene(A, 'TRAER LA GRÚA'); await hasta('llegó', () => m.estanque.paso === 1, 30000); await suelta(A);
    await sostiene(B, 'ENGANCHAR'); await wait(300); const vio = await A.evaluate(id => EV.e.at.get(id), jb.id); await hasta('enganchó', () => m.estanque.paso === 2, 30000); await suelta(B);
    m.estanque.gr = [GR.sobre[0], GR.sobre[1] - 0.3, -0.7]; await sostiene(A, 'LLEVAR LA TAPA'); await hasta('sobre', () => m.estanque.paso === 3, 30000);
    await poner(B, jb, E.valvulaB.x, pas, E.valvulaB.z - 0.7); await sostiene(B, 'CERRAR EL VOLANTE'); await hasta('calma', () => m.estanque.cal > 0.5, 30000); m.estanque.k = 0.9; await hasta('calzó', () => m.estanque.paso === 4, 30000); await suelta(B);
    m.estanque.k = 0.9; await hasta('destino', () => m.estanque.fase === 3, 30000); await suelta(A); await wait(500);
    await poner(B, jb, E.radio.x, E.radio.y + 0.05, E.radio.z - 0.7); await usar(B, 'LEVANTAR SU RADIO'); await hasta('radio', () => m.estanque.oida); await wait(300); const oye = await A.evaluate(() => EV.e.oida);
    prueba('tapaYGrua', vio === 'gancho' && oye && await B.evaluate(() => EV.e.destino) === 'grieta' && !!partidas.salas.values().next().value.mundo.alijo.agua, { vio, oye });
    prueba('estanque', agua[0] === agua[1] && huye === 2 && jb.prog.xp + jb.prog.lvl * 1e6 > xp2 && await B.evaluate(() => EV.e.fase) === 3, { agua, huye });

    // ---- trampas: pedir desde lejos, terminar un juego que no empezó y basura
    await A.evaluate(() => { ZR.usos.push(['torre', 'fin', 1], ['estanque', 'constructor'], ['torre', 'fusible', 'x']); red.ws.send('{"t":"c","c":[],"u":[["__proto__","x"],[1,2],null]}'); }); await wait(500);
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: (window._toasts || []).slice(-6), pos: [st.x, st.y, st.z].map(v => +v.toFixed(1)), usa: useCur && useCur.txt, mj: !!MJ.g, fase: AVZ.a.fase }))), p.errs.slice(0, 4)); console.log('✗ misred en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de misiones en red fallaron` : 'misiones en red OK');
  process.exit(fallas ? 1 : 0);
})();
