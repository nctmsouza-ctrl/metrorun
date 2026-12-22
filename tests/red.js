// Prueba del servidor de partidas (sim/partidas.js) sin navegador: salas, cupo, errores, autoridad y descarte de trampas.
// Uso: node tests/red.js   (parte de npm test). La prueba con dos navegadores y mala conexión es tests/red-navegadores.js.
const http = require('http'), WebSocket = require('ws');
const { crearPartidas, origenPermitido, direcciones } = require('../sim/partidas');
const { HUELLA, cargarMundo } = require('../sim/cargar-mundo');
const { puertosLibres } = require('./puertos');
let PORT; const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} red.${nombre} ${JSON.stringify(det)}`); };

function cliente(origin) {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/red`, origin ? { origin } : {}), c = { ws, msgs: [], e: null, seq: 0 };
  ws.on('message', d => { const m = JSON.parse(d); if (m.t === 'e') c.e = m; else c.msgs.push(m); });
  c.abierto = new Promise((r, x) => { ws.on('open', r); ws.on('error', x); });
  c.di = m => ws.send(JSON.stringify(m));
  c.espera = async t => { for (let i = 0; i < 1000; i++) { const k = c.msgs.findIndex(m => t.includes(m.t)); if (k >= 0) return c.msgs.splice(k, 1)[0]; await wait(10); } throw new Error('sin respuesta: ' + t); };
  c.entra = async m => { await c.abierto; c.di(Object.assign({ v: VERSION, vocacion: 'medica', huella }, m)); return c.espera(['dentro', 'error']); };
  // aprieta W durante "n" pasos, a "porEnvio" comandos por mensaje
  c.camina = async (n, porEnvio = 1, extra = {}) => { const t0 = performance.now(); let k = 0;
    while (k < n) { while (k < n && performance.now() - t0 >= k * 1000 / 60 / (extra.prisa || 1)) { const l = []; for (let i = 0; i < porEnvio; i++, k++) l.push([++c.seq, 0, 1, 0, 0, 0]); c.di({ t: 'c', c: l }); } await wait(4); } };
  return c;
}
let huella, VERSION;
(async () => {
  [PORT] = await puertosLibres(1, 8);
  const servidor = http.createServer(); await new Promise((r, x) => servidor.on('error', x).listen(PORT, r));
  const R = crearPartidas({ servidor, puerto: PORT, log: () => {}, enemigos: false });
  const copia = cargarMundo(); huella = copia.evaluar(HUELLA); VERSION = copia.evaluar('RED_VERSION');
  try {
    const a = cliente(), b = cliente();
    await b.abierto; const sinSala = await b.entra({ t: 'unirse' });
    const da = await a.entra({ t: 'crear', vocacion: 'atleta' });
    const prep = a.msgs.some(m => m.t === 'preparando');
    const malas = [await b.entra({ t: 'unirse', huella: 'otra' }), await b.entra({ t: 'unirse', v: 99 }), await b.entra({ t: 'unirse', vocacion: 'mago' }), await b.entra({ t: 'unirse', codigo: 'ZZZZ' })];
    const db = await b.entra({ t: 'unirse', codigo: da.codigo.toLowerCase() });
    prueba('salas', sinSala.t === 'error' && da.t === 'dentro' && prep && /^[A-Z2-9]{4}$/.test(da.codigo) && malas.every(m => m.t === 'error') && db.t === 'dentro' && db.codigo === da.codigo && db.id !== da.id, { codigo: da.codigo, sinSala: sinSala.texto, malas: malas.map(m => m.t) });

    await wait(100); const l = b.msgs.filter(m => m.t === 'lista').pop();
    prueba('vocaciones', JSON.stringify(l.jugadores.map(j => j.vocacion)) === '["atleta","medica"]', l.jugadores);

    // trajes y su color: cada uno ve el del otro, y nadie lleva uno que su nivel no le da
    { const c = cliente(), dc = await c.entra({ t: 'unirse', codigo: da.codigo, lvl: 35, traje: 4 }), ve = () => b.msgs.filter(m => m.t === 'lista').pop().jugadores.find(j => j.id === dc.id).traje; await wait(100); const v = [ve()];
      for (const w of [1, 9, 'x', 0, 54, 12, 992]) { c.di({ t: 'c', c: [], w }); await wait(60); v.push(ve()); } c.ws.close(); await wait(100);
      prueba('trajes', v.join() === '2,1,2,2,1,52,2,2', v); } // 54: azul, con el traje que su nivel deja; la médica no va de óxido (12) y el color 99 no existe

    // los dos quedan separados, el servidor mueve a "a" y "b" lo ve
    const z0 = a.e.y[2], sep = Math.hypot(a.e.y[0] - b.e.y[0], a.e.y[2] - b.e.y[2]);
    await a.camina(90); await wait(150);
    const avance = z0 - a.e.y[2], visto = b.e.o[0];
    prueba('mueve', sep > 1 && avance > 5 && avance < 12 && a.e.a === 90 && visto[0] === da.id && Math.abs(visto[3] - a.e.y[2]) < 1e-9, { separacion: +sep.toFixed(2), metros: +avance.toFixed(2), ultimoComando: a.e.a });

    // trampa: mandar comandos 4 veces más rápido no lo hace avanzar más rápido que el reloj del servidor; y la basura se ignora
    const z1 = b.e.y[2], t1 = performance.now();
    await b.camina(480, 4, { prisa: 4 }); b.ws.send('{{{'); b.di({ t: 'c', c: [[1, 9, 9, 0, 0, 0], [null], [b.seq + 1, 0, 5, 0, 0, 0], 'x'] }); b.di([]); b.di(null);
    const seg = (performance.now() - t1) / 1000, m = z1 - b.e.y[2]; // en ~2 s: como mucho ~3 s de trote
    prueba('trampa', m < 6.5 * (seg + 1.2) && b.ws.readyState === 1, { segundos: +seg.toFixed(2), metros: +m.toFixed(1), normal: +(6.5 * seg).toFixed(1) });

    // ascensor de la Torre Maipú (USE 3 = planta baja): desde lejos no hace nada; al lado, sube al piso 1 y el piso lo sostiene
    R.salas.get(da.codigo).mundo.mis.torre.fase = 2; // con corriente
    const ja = R.salas.get(da.codigo).jugadores[0], usar = async () => { a.di({ t: 'c', c: [[++a.seq, 0, 0, 0, 0, 3]] }); await a.camina(1); await wait(120); return a.e.y[1]; };
    const lejos = await usar(); Object.assign(ja.st, { x: -81.5, y: 0.17, z: -238.6, vx: 0, vy: 0, vz: 0 });
    const cerca = await usar(); for (let i = 0; i < 40; i++) a.di({ t: 'c', c: [[++a.seq, 0, 0, 0, 0, 0]] }); await wait(600);
    prueba('ascensor', lejos < 1 && cerca > 5 && Math.abs(a.e.y[1] - 6.1) < 0.2, { lejos, cerca, despues: a.e.y[1] });

    // puertas: abre para todos, de lejos no se puede (y al que la pidió se le recuerda cómo está), y los golpes tienen cadencia
    const L = copia.evaluar(`(() => { puertasNumerar(); const elegir = (traba, def, extra) => { for (const u of DUS) for (const b of u.blds) for (const o of b.op) if (esPuerta(o) && o.l === 0 && o.s === 'f') { const id = b.pu0 + b.op.filter(esPuerta).indexOf(o); if (PUE.traba[id] === traba && PUE.def[id] === def && Math.hypot(b.cx + 190, b.cz) < 200 && (!extra || extra(id))) return [id, u]; } };
      return [[0, 0], [PC_.persiana, 0]].map(([t, d]) => { const [id, u] = elegir(t, d); stepDU(u, performance.now(), 1e9); const r = PUE.act.get(id); return [id, r.x, r.y, r.z, r.nx, r.nz]; }); })()`);
    const sala = R.salas.get(da.codigo), poner = (j, [, x, y, z, nx, nz], d) => Object.assign(j.st, { x: x - nx * d, y: y + 0.02, z: z - nz * d, vx: 0, vy: 0, vz: 0 }), anota = {};
    for (const [k, c] of [['a', a], ['b', b]]) { anota[k] = []; c.ws.on('message', d => { const m = JSON.parse(d); if (m.p) anota[k].push(...m.p); }); }
    const jb = sala.jugadores[1], quieto = async (c, n, u = 0) => { c.di({ t: 'c', c: Array.from({ length: n }, (_, i) => [++c.seq, 0, 0, 0, 0, i ? 0 : u]) }); await wait(250); };
    poner(ja, L[0], 1.2); poner(jb, L[0], 40); await wait(1500); const orden = 100000 + L[0][0] * 4;
    await quieto(a, 2, orden + 1); const abiertaParaTodos = anota.a.join() === L[0][0] + ',3' && anota.b.join() === anota.a.join();
    anota.a.length = anota.b.length = 0; await quieto(b, 2, orden); const rechazo2 = anota.b.join() === L[0][0] + ',3' && !anota.a.length;
    const golpe = (c, arma, v, n) => c.di({ t: 'c', c: [[++c.seq, 0, 0, 0, 0, 0]], s: Array.from({ length: n }, () => [arma, v[4], 0, v[5], 1, 0]) });
    poner(ja, L[1], 1.2); await wait(2000); golpe(a, 'tubo', L[1], 12); await wait(200); const vida = sala.mundo.puertas.vida.get(L[1][0]);
    await wait(900); anota.b.length = 0; golpe(a, 'barra', L[1], 1); await wait(250); const levantada = anota.b.join() === L[1][0] + ',3';
    prueba('puertas', abiertaParaTodos && rechazo2 && vida === 88 && levantada, { abiertaParaTodos, deLejosNo: rechazo2, trasDoceGolpesJuntos: vida, levantada });

    // sin noticias: el servidor le suelta las teclas y queda quieto
    await wait(2600); const q = Math.hypot(b.e.y[3], b.e.y[5]);
    prueba('silencio', q < 0.01, { velocidad: q });

    // el PC del anfitrión se traba 0,9 s (dos veces) mientras se juega: los comandos juntados se aplican luego y no queda una cola pegada
    { const jc = R.salas.get(da.codigo).jugadores[0]; let prox = performance.now();
      const manda = async ms => { let cola = 1e9; const t = performance.now(); while (performance.now() - t < ms) { while (prox < performance.now()) { prox += 1000 / 60; a.di({ t: 'c', c: [[++a.seq, 0, 0, 0, 0, 0]] }); } cola = Math.min(cola, jc.cola.length); await wait(4); } return cola; };
      await manda(1500); jc.credito = 1; // jugando normal casi no hay crédito juntado
      for (let v = 0; v < 2; v++) { const t = performance.now(); while (performance.now() - t < 900); await manda(2500); }
      const cola = await manda(400); prueba('colaTrasTraba', cola <= 4, { enCola: cola }); }

    const mas = []; for (let i = 0; i < 4; i++) { const c = cliente(); mas.push([c, (await c.entra({ t: 'unirse' })).t]); }
    const extra = cliente(), llena = await extra.entra({ t: 'unirse' });
    prueba('cupo', mas.every(x => x[1] === 'dentro') && llena.t === 'error', { dentro: 2 + mas.length, septimo: llena.texto });

    // segunda sala: aparte de la primera
    const d2 = await extra.entra({ t: 'crear' }); await wait(120);
    prueba('aisladas', d2.codigo !== da.codigo && extra.e.o.length === 0 && a.e.o.length === 5, { otrosEnLaNueva: extra.e.o.length, otrosEnLaPrimera: a.e.o.length });

    const ajeno = cliente('https://sitio-cualquiera.example'), rechazo = await ajeno.abierto.then(() => false, () => true);
    prueba('origen', rechazo && origenPermitido('http://192.168.1.5:3000', 'x') && origenPermitido('file://', 'x') && !origenPermitido('http://10.mal.example', 'x'), { rechazo });

    const dir = (address, internal = false) => [{ address, family: 'IPv4', internal }];
    const ips = direcciones({ 'Loopback': dir('127.0.0.1', true), 'Wi-Fi': dir('192.168.1.20'), 'vEthernet (WSL)': dir('172.20.0.1'), 'Tailscale': dir('100.101.2.3'), 'Ethernet 3': dir('25.10.20.30'), 'ZeroTier One [abc]': dir('10.147.17.5'), 'Ethernet': dir('169.254.1.1') });
    prueba('direcciones', ips.map(i => i.tipo + ' ' + i.ip).join() === 'Hamachi 25.10.20.30,ZeroTier 10.147.17.5,Tailscale 100.101.2.3,Red local 192.168.1.20' && origenPermitido('http://25.10.20.30:3000', 'x') && origenPermitido('http://100.101.2.3:3000', 'x') && !origenPermitido('http://100.12.2.3:3000', 'x'), ips.map(i => i.tipo));

    for (const c of [a, b, extra, ...mas.map(x => x[0])]) c.ws.close();
    await wait(200); prueba('cierre', R.salas.size === 0, { salas: R.salas.size });
  } catch (e) { fallas++; console.log('✗ red: ' + e.stack); }
  console.log(fallas ? `${fallas} prueba(s) de red fallaron` : 'servidor de partidas OK');
  process.exit(fallas ? 1 : 0);
})();
