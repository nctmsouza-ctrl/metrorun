// «Lo pendiente» en red con dos navegadores, el servidor real y el Maipú real: uno recoge, el otro entrega, los dos lo leen y cobran, y la racha es de cada uno.
// Uso: node tests/red-pendientes.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/pendientes.js y el cierre de la salida en tests/salida.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redpend.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 40000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
(async () => {
  const [PORT] = await puertosLibres(1, 37); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`;
    const pagina = async () => { const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); await p.goto(url + '?vocacion&prueba=real&intro=no', { waitUntil: 'commit', timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._dicho = []; const g = radio; radio = (t, ...a) => { _dicho.push(t); return g(t, ...a); }; }); return p; };
    const entra = async (p, boton) => { await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`); await p.click('#elige .medica'); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 90000 }); if (boton === '#redCrear') await p.click('#invitaCerrar'); };
    const [A, B] = await Promise.all([pagina(), pagina()]); await entra(A, '#redCrear'); await entra(B, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, q = await A.evaluate(() => PEN_.lista[0]), xp = j => j.prog.lvl * 1e6 + j.prog.xp, x0 = [xp(ja), xp(jb)];
    const va = (j, s) => { j.cola.length = 0; Object.assign(j.st, { x: s.x, y: s.y + 0.1, z: s.z, vx: 0, vy: 0, vz: 0, pm: false, hp: 1e5 }); };
    const usa = async (p, txt) => { await hasta('usar ' + txt, () => p.evaluate(t => !!useCur && useCur.txt === t, txt)); await p.evaluate(() => doUse()); }, lee = (p, t) => p.evaluate(s => _dicho.includes(s), t);
    w.alijo.gente.push('medica'); w.alijo.rev = (w.alijo.rev || 0) + 1;
    va(ja, q.deja); await usa(A, 'TOMAR · ' + q.deja.nombre); await hasta('recogido', () => w.mis.pend.f === 1);
    for (const p of [A, B]) await hasta('los dos lo leen', () => lee(p, q.halla));
    for (const p of [A, B]) await hasta('se ve dónde dejarlo', () => p.evaluate(id => PENV.p.f === 1 && PENV.p.k?.n === 0 && (st.pm || !PMV.el.hidden || !PMV.nuevo), q.id));
    for (const i of [0, 1, 2, 1]) { const [p, j] = i % 2 ? [B, jb] : [A, ja], n = w.mis.pend.k.n; va(j, q.puntos[i]); await usa(p, 'MARCAR EL PUNTO ' + (i + 1)); await hasta('marcado ' + i, () => w.mis.pend.k.n === n + 1); }
    va(jb, q.iba); await hasta('salen', () => w.mis.pend.L.length > 2); const n = w.mis.pend.L.length; await usa(B, q.iba.nombre);
    await hasta('cerrado', () => (w.alijo.pend || []).includes(q.id)); for (const p of [A, B]) await hasta('los dos leen el final', () => lee(p, q.fin));
    for (const p of [A, B]) await hasta('la lista llega a los dos', () => p.evaluate(id => ciclo.alijo.pend?.includes(id), q.id));
    const g = await A.evaluate(() => { cicloGuardar(); return redGuardado().alijo.pend; });
    prueba('entreDos', xp(ja) > x0[0] && xp(jb) > x0[1] && !w.mis.pend.L.length && g.join() === q.id, { n, g });
    const r = await Promise.all([A, B].map((p, i) => p.evaluate(i => { prog.sal = { r: i, m: i, n: i }; ciclo.salida = nuevaSalida(); ciclo.salida.t = 300; ciclo.salida.peso = -5; salidaCierra(ciclo.salida); return [prog.sal.r, !SALIDA.hidden || !TRIUNFO.hidden, SAL.metas.length > 0]; }, i)));
    prueba('rachaDeCadaUno', JSON.stringify(r) === '[[1,true,true],[2,true,true]]', r);
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; console.log(`✗ redpend en "${paso}": ${(e.stack || e.message).slice(0, 700)}`); }
  finally { await b?.close(); }
  console.log(fallas ? `${fallas} prueba(s) de pendientes en red fallaron` : 'pendientes en red OK'); process.exit(fallas ? 1 : 0);
})();
