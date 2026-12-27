// Se corta la conexión en medio de la partida: el servidor guarda el lugar, se vuelve con el secreto propio y no se pierde nada (corta y volver, sim/partidas.js).
// Uso: node tests/red-vuelve.js   (en test:rapido). Con --pagina, además en el juego de verdad: se le corta la conexión a la página y tiene que volver sola (js/core/red-vuelve.js).
const http = require('http'), WebSocket = require('ws');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('puertas');
const { crearPartidas } = require('../sim/partidas');
const { HUELLA, cargarMundo } = require('../sim/cargar-mundo');
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redVuelve.${nombre} ${JSON.stringify(det)}`); };
const hasta = async (f, ms = 8000) => { for (let t = 0; t < ms && !f(); t += 10) await new Promise(r => setTimeout(r, 10)); return !!f(); };

async function servidor() {
  const [puerto] = await puertosLibres(1, 8), s = http.createServer(); await new Promise((r, x) => s.on('error', x).listen(puerto, r));
  const copia = cargarMundo(), huella = copia.evaluar(HUELLA), v = copia.evaluar('RED_VERSION');
  const R = crearPartidas({ servidor: s, puerto, log: () => {}, enemigos: false, fijo: { url: 'https://x.y', clave: 'secreta', codigo: 'AMGS' } });
  const cliente = async () => {
    const ws = new WebSocket(`ws://127.0.0.1:${puerto}/red`), c = { ws, m: [], e: [] };
    ws.on('message', d => { const m = JSON.parse(d); (m.t === 'e' ? c.e : c.m).push(m); }); ws.on('error', () => {});
    await new Promise(r => ws.on('open', r));
    c.pide = async (m, ...t) => { ws.send(JSON.stringify({ v, huella, vocacion: 'medica', ...m })); let q; await hasta(() => q = c.m.find(k => t.includes(k.t) || k.t === 'error'), 60000); c.m = c.m.filter(k => k !== q); return q; };
    return c;
  };
  const crea = async c => c.pide({ t: 'crear', clave: 'secreta' }, 'dentro'), une = async c => c.pide({ t: 'unirse', codigo: 'AMGS' }, 'dentro');
  const vuelve = async (d, llave = d.llave, k = 0) => { const c = await cliente(); return [c, await c.pide({ t: 'volver', codigo: d.codigo, id: d.id, llave, k }, 'volvio')]; };

  const a = await cliente(), da = await crea(a), b = await cliente(), db = await une(b), sala = R.salas.get('AMGS'), jb = sala.jugadores[1];
  await hasta(() => b.e.length > 5);
  // de a dos: a "b" se le corta. Los demás siguen, su lugar espera, y lo que pasó mientras tanto se le cuenta al volver
  b.ws.send(JSON.stringify({ t: 'c', c: [[1, 0, 1, 0, 0, 0], [2, 0, 1, 0, 0, 0]] })); await hasta(() => jb.recibido === 2);
  // antes de notarse el corte ya se le estaban mandando cosas a una conexión muerta: también se le cuentan
  const oyo = sala.paso; sala.mundo.mis.ev.push({ t: 'antes-de-notarlo' }); await hasta(() => sala.hist.some(h => h[1].t === 'antes-de-notarlo'));
  b.ws.terminate(); await hasta(() => jb.ausente);
  await hasta(() => a.m.some(m => m.t === 'lista' && m.jugadores[1]?.aus)); const paso = sala.paso;
  prueba('guarda', sala.jugadores.length === 2 && R.conectados() === 2 && a.m.some(m => m.t === 'lista' && m.jugadores[1]?.aus), { conectados: R.conectados() });
  sala.mundo.mis.ev.push({ t: 'suceso-de-prueba' }); await hasta(() => sala.hist.length > 1 && sala.paso > paso + 10);
  const [falso, no] = await vuelve(db, 'otra'); falso.ws.close();
  prueba('sinSecretoNo', no.t === 'error' && !!jb.ausente, { dice: no.texto });
  const [b2, si] = await vuelve(db, undefined, oyo); await hasta(() => b2.e.length > 40);
  prueba('vuelve', si.t === 'volvio' && !jb.ausente && jb.id === db.id && sala.jugadores.length === 2 && b2.e[0].a === 2 && si.r === 2, { ack: b2.e[0]?.a });
  prueba('cuentaLoPerdido', b2.e.flatMap(e => e.me || []).filter(s => /prueba|notarlo/.test(s.t)).map(s => s.t).join() === 'antes-de-notarlo,suceso-de-prueba', b2.e.flatMap(e => e.me || []).map(s => s.t));
  prueba('todoDeNuevo', b2.e.some(e => e.mi) && b2.e.some(e => e.n !== undefined) && b2.e.some(e => e.ar), { llega: [...new Set(b2.e.flatMap(e => Object.keys(e)))].join() });
  // la conexión vieja quedó colgada y entra la nueva: la vieja se cierra, y no se lleva al jugador
  const [b3, otra] = await vuelve(db); await hasta(() => b2.ws.readyState === 3);
  prueba('cierraLaVieja', otra.t === 'volvio' && b2.ws.readyState === 3 && !jb.ausente && sala.jugadores.includes(jb), {});
  // el que cierra la página se va altiro
  b3.ws.send('{"t":"chao"}'); await hasta(() => sala.jugadores.length === 1); b3.ws.close();
  prueba('quienSeVaSeVa', sala.jugadores.length === 1, {});
  // solo y sin noticias, aunque la conexión no se haya cerrado: el mundo espera, los zombis no le pegan a quien no está
  const ja = sala.jugadores[0]; ja.callado = 200; ja.ws.callo = 1; const mudo = sala.paso; await new Promise(r => setTimeout(r, 200)); const espera = sala.paso <= mudo + 1; ja.ws.callo = 0;
  prueba('mudoEspera', espera && await hasta(() => sala.paso > mudo + 5), {});
  // solo: el mundo espera entero
  a.ws.terminate(); await hasta(() => sala.jugadores[0].ausente); const k = sala.paso; await new Promise(r => setTimeout(r, 200));
  const quieta = sala.paso === k && R.salas.has('AMGS'), [a2, sigue] = await vuelve(da); await hasta(() => sala.paso > k);
  prueba('soloEspera', quieta && sigue.t === 'volvio' && sala.paso > k, {});
  // el anfitrión empieza otra en vez de volver: le toca el mismo código, que es el de la invitación
  a2.ws.terminate(); await hasta(() => sala.jugadores[0].ausente); const n = await cliente(), dn = await crea(n);
  prueba('mismoCodigo', dn.codigo === 'AMGS' && R.salas.size === 1 && R.salas.get('AMGS') !== sala, { codigo: dn.codigo });
  // recarga con un amigo adentro: al continuar vuelve a la misma sala, con el mundo como va. Sin el secreto, o si el dueño sigue ahí, no
  const sale = c => { c.ws.send('{"t":"chao"}'); c.ws.close(); }, am = await cliente(), dam = await une(am), sd = R.salas.get('AMGS'), pide = (c, llave, mas) => c.pide({ t: 'crear', clave: 'secreta', suya: { codigo: 'AMGS', llave }, ...mas }, 'dentro');
  sd.mundo.alijo.stock.venda = 7; const o1 = await cliente(), adentro = await pide(o1, dn.llave), o1c = adentro.codigo; sale(o1);
  sale(n); await hasta(() => sd.jugadores.length === 1); const o2 = await cliente(), falsa = await pide(o2, 'otra'); sale(o2);
  // sin cupo abre otra; y si el corte todavía no se nota (su conexión vieja quedó muda), la reemplaza
  const relleno = []; while (sd.jugadores.length < 6) { const q = await cliente(); await une(q); relleno.push(q); }
  const o5 = await cliente(), llena = await pide(o5, dn.llave); sale(o5); relleno.forEach(sale); await hasta(() => sd.jugadores.length === 1);
  const o4 = await cliente(), nueva = await pide(o4, dn.llave, { intro: 1 }); sale(o4);
  const o3 = await cliente(), re = await pide(o3, dn.llave, { guardado: { alijo: { stock: { venda: 3 } }, pm: true } }); await hasta(() => o3.e.some(e => e.mi && e.mi.alijo));
  prueba('elDuenoVuelve', o1c !== 'AMGS' && falsa.codigo !== 'AMGS' && nueva.codigo !== 'AMGS' && re.codigo === 'AMGS' && re.id === 1 && sd.jugadores.map(j => j.id).sort().join() === '1,' + dam.id && o3.e.find(e => e.mi && e.mi.alijo).mi.alijo.stock.venda === 7 && sd.duena === re.llave, { o1c, falsa: falsa.codigo, nueva: nueva.codigo, re: re.codigo || re.texto, id: re.id });
  await hasta(() => sd.jugadores.find(j => j.id === 1).callado > 130); const o6 = await cliente(), muda = await pide(o6, re.llave); await hasta(() => o3.ws.readyState === 3);
  const o7 = await cliente(), rara = await pide(o7, muda.llave, { suya: { codigo: { toString: 1 }, llave: 'x' } }); sale(o7);
  prueba('elDuenoSinCupoYMudo', llena.t === 'dentro' && llena.codigo !== 'AMGS' && muda.codigo === 'AMGS' && muda.id === 1 && sd.jugadores.length === 2 && o3.ws.readyState === 3 && rara.t === 'dentro', { llena: llena.codigo || llena.texto, muda: muda.codigo || muda.texto, rara: rara.codigo || rara.texto });
  sale(am); sale(o6); await hasta(() => !R.salas.size);
  const [, tarde] = await vuelve(da); prueba('laVieja', tarde.t === 'error', { dice: tarde.texto });
  // pasó el minuto: se suelta
  const n2 = await cliente(); await crea(n2); n2.ws.terminate(); const s2 = R.salas.get('AMGS'); await hasta(() => s2.jugadores[0].ausente); s2.jugadores[0].ausente -= 61000;
  prueba('pasaElMinuto', await hasta(() => !R.salas.size) && R.conectados() <= 1, { conectados: R.conectados() });
  R.cerrar(); s.close();
}

async function pagina() {
  const { chromium } = require('playwright'), path = require('path'), { spawn } = require('child_process'), [puerto, pasa] = await puertosLibres(2, 8), net = require('net');
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: puerto, SIN_INTRO: '1', SIN_CALLE: '1' }, stdio: 'ignore' });
  // por medio va un puente que se puede cortar: así se corta de verdad, sin tocar la página
  const hilos = new Set(); let corta = false;
  const puente = net.createServer(c => { if (corta) return c.destroy(); const s = net.connect(puerto, '127.0.0.1'); hilos.add(c); c.on('error', () => {}); s.on('error', () => {}); c.pipe(s).pipe(c); c.on('close', () => { hilos.delete(c); s.destroy(); }); s.on('close', () => c.destroy()); }).listen(pasa);
  const corte = v => { corta = v; if (v) for (const c of hilos) c.destroy(); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  try {
    await hasta(() => { http.get(`http://127.0.0.1:${puerto}/estado`, r => { r.resume(); srv.listo = true; }).on('error', () => {}); return srv.listo; }, 30000);
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    // sin dibujar: aquí se mira la conexión, y sin tarjeta de video cada cuadro tarda segundos
    if (!process.env.FOTO) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; renderPost = () => {}; } catch (e) { requestAnimationFrame(f); } }; requestAnimationFrame(f); });
    await p.goto(`http://127.0.0.1:${pasa}/?intro=no`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => { $('redCrear').click(); $('eligeEntrar').click(); });
    await p.waitForFunction(() => enRed && started && red.med.mensajes > 5, null, { timeout: 60000 });
    await p.evaluate(() => $('invitaCerrar').click()); await p.waitForFunction(() => !paused && !red.pausa && enemies.length > 5, null, { timeout: 30000 }); // con la invitación abierta y solo, el mundo está en pausa
    const ve = () => p.evaluate(() => ({ x: st.x, y: st.y, z: st.z, veces: VUELVE.veces, caida: red.caida, aviso: !$('redCaida').hidden, txt: $('redCaidaTxt').textContent, enemigos: enemies.length, id: red.id }));
    const antes = await ve(); corte(true); await p.waitForFunction(() => !$('redCaida').hidden, null, { timeout: 20000 }); const durante = await ve();
    if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO });
    await p.evaluate(() => VUELVE.usos.push([1e9, [['torre', 'nada']]])); // algo que hice y no alcanzó a llegar
    corte(false); await p.waitForFunction(() => VUELVE.veces === 1, null, { timeout: 30000 }).catch(() => {});
    const n = await p.evaluate(() => red.med.mensajes); await p.waitForFunction(n => red.med.mensajes > n + 20, n, { timeout: 30000 }).catch(() => {}); const luego = await ve();
    prueba('pagina.avisa', durante.caida && durante.txt === 'Reconectando…', durante);
    prueba('pagina.vuelve', luego.veces === 1 && !luego.caida && !luego.aviso && luego.id === antes.id && luego.enemigos > 5 && Math.hypot(luego.x - antes.x, luego.y - antes.y, luego.z - antes.z) < 0.5, { antes, luego });
    prueba('pagina.repiteLoMio', await p.evaluate(() => VUELVE.usos.some(q => q[0] < 1e9 && q[1].some(u => u[1] === 'nada'))), {});
    srv.kill(); await p.waitForFunction(() => $('redCaida').hidden === false, null, { timeout: 20000 });
    prueba('pagina.servidorMuerto', (await ve()).txt === 'Reconectando…', {});
    await p.evaluate(() => { VUELVE.hasta = 0; }); await p.waitForFunction(() => $('redCaidaTxt').textContent === 'Se perdió la conexión' && !$('redRecargar').hidden, null, { timeout: 30000 }).catch(() => {});
    prueba('pagina.seRinde', (await ve()).txt === 'Se perdió la conexión', {}); prueba('pagina.sinErrores', !errs.length, errs.slice(0, 4));
  } finally { await b.close(); srv.kill(); puente.close(); corte(true); }
}
(async () => { try { await (process.argv.includes('--pagina') ? pagina() : servidor()); } catch (e) { fallas++; console.log('✗ redVuelve: ' + e.stack); } console.log(fallas ? fallas + ' fallaron' : 'red-vuelve OK'); process.exit(fallas ? 1 : 0); })();
