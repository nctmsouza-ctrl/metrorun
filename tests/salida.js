// El cierre de cada salida, la racha y la meta cercana en el juego de verdad (js/juego/salida.js), y la pizarra de PM-01 (pendientes-vista.js).
// Uso: node tests/salida.js   (mapa real, sin fotos; FOTO=/tmp/x deja x-panel.png y x-pizarra.png). Las reglas están en tests/pendientes.js.
const { chromium } = require('playwright'), path = require('path');
let fallas = 0; const prueba = (n, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} salida.${n} ${JSON.stringify(det)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    // sin tarjeta de video (SIN_GPU=1) no se dibuja: cada cuadro tarda segundos
    if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; window.__rp = renderPost; renderPost = () => { if (window.__dib) __rp(0.016); }; } catch (e) { return setTimeout(f, 20); } }; f(); });
    await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?prueba=real&solo&intro=no', { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 240000 });
    const en = f => p.evaluate(f); await en(() => { $('irSolo').click(); }); await p.waitForTimeout(500); await en(() => $('eligeEntrar').click()); await p.waitForFunction(() => started, null, { timeout: 240000 });
    // el juego corre a mano: el bucle solo, sin dibujar, haría lo mismo pero a los tirones
    await en(() => { paused = true; ciclo.alijo.gente = ['medica']; ciclo.alijo.stock = { scrap: 5 }; ciclo.alijo.dat = { n: 0, s: 77 }; ciclo.fuera = true; cicloSalir(); prog.sal = salLimpia(); });
    const a = await en(() => { ciclo.salida.t = 400; metaRevisa(); const m = SAL.metas.find(m => m.falta.scrap || m.falta.tela || Object.keys(m.falta).length), id = Object.keys(m.falta)[0], dice0 = metaDice(backpack.items[id].name); backpack.add(id, 1); const dice = metaDice(backpack.items[id].name), nada = metaDice('algo que no existe'); addXP(120); backpack.add('circuit', 1); recogido([backpack.items[id].name]); const lin = $('recogido').innerHTML;
      ciclo.fuera = false; cicloLlegar(); return { metas: SAL.metas.slice(0, 3).map(m => [m.nombre, m.falta]), id, dice, nada, lin: /<small>/.test(lin), r: prog.sal, ve: !SALIDA.hidden, texto: SALIDA.innerText }; });
    prueba('cierra', a.ve && a.r.r === 1 && a.r.n === 1 && /Racha/.test(a.texto) && /Falta poco/.test(a.texto) && /Luis/.test(a.texto) && !/undefined|NaN/.test(a.texto), a);
    prueba('loRecogidoAvisa', /^(faltan? \d+ para|completo para|ya alcanza)/.test(a.dice) && !a.nada && a.lin, { dice: a.dice, lin: a.lin });
    const cabe = await en(() => { const s = SALIDA.getBoundingClientRect(), m = $('mm').getBoundingClientRect(), u = $('uf')?.getBoundingClientRect(); const r = { arma: s.bottom < $('arma').getBoundingClientRect().top, arriba: s.top >= m.bottom - 1, dentro: s.bottom < innerHeight && s.right <= innerWidth, s: [s.top, s.bottom, s.width] }; avzEl.hidden = false; r.tapa = getComputedStyle(SALIDA).display === 'none'; avzEl.hidden = true; return r; });
    prueba('cabe', cabe.arma && cabe.arriba && cabe.dentro && cabe.tapa, cabe);
    if (process.env.FOTO) await p.waitForTimeout(1500), await p.screenshot({ path: process.env.FOTO + '-panel.png', timeout: 120000 });
    const seVa = await en(() => { paused = false; updSalida(VOL_.cierre.dura + 1); paused = true; return SALIDA.hidden; });
    // una salida de un minuto sin nada no suma ni corta
    const corta = await en(() => { ciclo.fuera = true; cicloSalir(); ciclo.salida.t = 20; ciclo.fuera = false; cicloLlegar(); return prog.sal.r; });
    const muere = await en(() => { prog.sal = { r: 3, m: 3, n: 5 }; ciclo.fuera = true; cicloSalir(); backpack.add('scrap', 3); soltarBolsa(); const r = { al: prog.sal.r, bolsa: ciclo.bolsa?.racha }; recogerBolsa(); r.vuelve = prog.sal.r; r.m = prog.sal.m; r.guardado = GS.load()?.prog?.sal || null; return r; });
    prueba('racha', seVa && corta === 1 && muere.al === 0 && muere.bolsa === 3 && muere.vuelve === 3 && muere.m === 3, { seVa, corta, muere });
    // lo de la compuerta: una vez por cada salida que contó, y según la racha
    const comp = await en(() => { const n = () => backpack.quantity('cartucho'), r = []; prog.sal = { r: 2, m: 2, n: 6, g: 5 }; ciclo.fuera = true; const a = n(); salidaCompuerta(); r.push(n() - a, prog.sal.g); salidaCompuerta(); r.push(n() - a); prog.sal = { r: 0, m: 2, n: 7, g: 6 }; salidaCompuerta(); r.push(n() - a, prog.sal.g); return r; });
    prueba('compuerta', comp.join() === '1,6,1,1,6' && /Te espera/.test(a.texto) && /Con una más/.test(a.texto) && /El dato/.test(a.texto), comp);
    const vieja = await en(() => { ciclo.salida = { xp: xpTotal(), peso: 0, ref: 100 }; ciclo.fuera = false; cicloLlegar(); return true; });
    prueba('partidaVieja', vieja, vieja);
    // después de morir se sale con lo mínimo, una sola vez; lo que hay en el alijo cuenta y con la mochila armada no dan nada
    const dota = await en(() => { const guarda = ciclo.alijo.stock, vacia = () => mochilaPoner(backpack.exportState().stock.filter(([id]) => ARMAS[id])), veces = () => { const L = dotacion(); return L.length; }; ciclo.alijo.stock = {}; vacia(); const a = veces(), b = veces(), m = backpack.exportState().stock.filter(([id]) => MUNI[id] || id === 'venda'); ciclo.alijo.stock = Object.fromEntries([...Object.keys(MUNI), 'medkit'].map(id => [id, 999])); vacia(); const c = veces(); ciclo.alijo.stock = guarda; return { a, b, c, m, caja: /SAQUEAR/.test(createMetroReal.toString()) }; });
    prueba('dotacion', dota.a > 1 && dota.b === 0 && dota.c === 0 && dota.m.some(([id]) => id === 'venda') && !dota.caja, dota);
    const mapa = await en(() => { const c = document.createElement('canvas').getContext('2d'), t = []; c.fillText = x => t.push(x); st.pm = false; metaMapa(c, x => x, z => z); pendMapa(c, x => x, z => z, true); return { t, n: SAL.lugares.length }; });
    prueba('mapaMarca', mapa.t.some(x => /PENDIENTE DE/.test(x)) && (mapa.n > 0 || mapa.t.length === 1), mapa);
    // un pendiente entero, a solas
    const pend = await en(() => { const q = pendCual(ciclo.alijo), J = players[0], va = s => Object.assign(st, { x: s.x, y: s.y, z: s.z, pm: false }); paused = false; va(q.deja); updPend(0.1); const ve = PENV.g[q.id + ':toma'].g.visible, usa = USE.find(u => u.txt === 'TOMAR · ' + q.deja.nombre); const si = usa.si(); usa.fn(); va(q.iba); for (let i = 0; i < 6; i++) updPend(0.1); const salen = PENV.p.L.length, u2 = USE.find(u => u.txt === q.iba.nombre && u.x === q.iba.x), si2 = u2.si(), xp = xpTotal(); u2.fn(); paused = true; return { ve, si, salen, si2, listo: ciclo.alijo.pend, xp: xpTotal() - xp, quedan: PENV.p.L.length }; });
    prueba('unPendiente', pend.ve && pend.si && pend.salen > 2 && pend.si2 && pend.listo.length === 1 && pend.xp >= 100 && !pend.quedan, pend);
    // cada defensa de las mejoras en pantalla: el panel dice qué falta y la tecla hace lo suyo
    const modos = await en(() => { const r = {}; paused = false; for (const [z, i, m] of [['taller', 1, 'mano'], ['enfermeria', 0, 'presion'], ['enfermeria', 1, 'fusible'], ['anden', 0, 'mano'], ['anden', 1, 'gira']]) { const k = ZON_.misiones[z][i].pasos.findIndex(s => s.modo), s = ZON_.misiones[z][i].pasos[k], o = s.tablero || s, u = USE.find(q => q.txt.endsWith(s.hace) && q.x === o.x); ciclo.alijo.gente = ['medica', 'mecanico', 'maquinista']; Object.assign(ZONV.p, nuevaZona(), { m: z + ':' + i, paso: k }); Object.assign(st, { x: s.x, y: s.y, z: s.z, pm: false }); zonaHace('prende'); ZONV.p.q.v = m === 'gira' ? 0 : 0.7; if (m === 'fusible') { ZONV.p.q.f = true; Object.assign(st, { x: o.x, z: o.z }); } useCur = u; keys.KeyE = m === 'mano'; const si = u.si(); u.fn(); updZonasPM(0.1); r[z + i] = [si, !ZMV.el.hidden, zmTit.textContent, zmVa.textContent, m === 'mano' ? ZONV.p.q.u : m === 'fusible' ? !ZONV.p.q.f : m === 'presion' ? ZONV.p.q.v < 0.1 : ZONV.p.q.v === 1]; keys.KeyE = false; updZonasPM(0.1); if (ZONV.p.manos.size) r[z + i].push('sigue'); } Object.assign(ZONV.p, nuevaZona()); updZonasPM(0.1); paused = true; r.cierra = ZMV.el.hidden; for (const e of enemies.slice()) removeEnemy(e); return r; });
    prueba('defensas', Object.values(modos).every(q => q === true || q.length === 5 && q.every(Boolean)) && modos.cierra, modos);
    const piz = await en(() => { const T = VOL_.pizarra; ciclo.alijo.pend = PEN_.lista.slice(0, 5).map(q => q.id); prog.sal = { r: 4, m: 6, n: 17 }; PENV.pinto = ''; pendPinta(); const M = 0.3, x = [T.x - 0.9, T.x + 0.9]; return { pinto: PENV.pinto, caja: PMR.cajas.filter(b => b.x1 > x[0] && b.x0 < x[1] && b.z1 > T.z - M && b.z0 < T.z + M && b.y1 > T.y + 0.3 && b.y0 < T.y + 1.9).length }; });
    prueba('pizarra', piz.pinto.length > 10 && piz.caja === 1, piz);
    if (process.env.FOTO) { await en(() => { const T = VOL_.pizarra; Object.assign(st, { pm: true, x: T.x + 1, y: T.y, z: T.z - 3.2 }); window.__mira = true; }); await p.screenshot({ path: process.env.FOTO + '-pizarra.png', timeout: 120000 }); }
    prueba('sinErrores', !errs.length, errs.slice(0, 5));
  } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de salida fallaron` : 'salida OK'); process.exit(fallas ? 1 : 0);
})().catch(e => { console.log('✗ salida', e.message.slice(0, 600)); process.exit(1); });
