// La cacería del Ahogado en la partida en red: dos navegadores con el servidor real, de la primera huella al trofeo. No saca fotos.
// Uso: node tests/red-caceria.js   (parte de npm run test:lento). Las reglas se prueban en tests/caceria.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redcaz.${nombre} ${JSON.stringify(det)}`); };
// juega el final como en tests/caceria-final-ayuda.js, pero al ritmo del servidor
const CARGA = require('../sim/cargar-mundo').cargarMundo(); CARGA.evaluar(require('./caceria-final-ayuda'));
const acabar = CARGA.evaluar(`(p, JS) => acabaCaceria((max, paso) => paso(), () => p, JS, (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, z, y: groundYAt(x, z) + 0.05, vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e6 }); }, 120, (e, j) => j.golpes.push([e.id, 50, 0, 1, 1, 0, 0]))`);
(async () => {
  const [PORT] = await puertosLibres(1, 57); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir', A, B; const errs = [];
  const abrir = async (q, boton, voc) => {
    const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !(m.location().url || '').endsWith('sonidos/lista.json')) errs.push(m.text() + ' ' + (m.location().url || '')); });
    if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; renderPost = () => {}; } catch (e) { return setTimeout(f, 20); } }; f(); }); // sin tarjeta de video, sin dibujar
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion${q}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 90000 });
    await p.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); setQuality('bajo'); setRes(480, 270); window._t = []; const g = radio; radio = (t, ...a) => { _t.push(a[0] || t); return g(t, ...a); }; });
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar');
    return p;
  };
  try {
    await wait(300);
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: [...(process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    A = await abrir('&mision=caceria', '#redCrear', 'medica'); B = await abrir('', '#redUnirse', 'veterinario');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, f = () => w.mis.caceria, J = i => sala.jugadores[i], jefe = () => w.enemigos.find(e => e.aho && e.hp > 0);
    const hasta = async (n, q, t = 25000) => { paso = n; const fin = Date.now() + t; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 25000 }); };
    const poner = async (p, j, x, y, z) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e6, pm: y < -6 }); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 2.5, [x, z]); };
    const juntos = async (x, z) => { await poner(A, J(0), x, 0.3, z); await poner(B, J(1), x + 1.2, 0.3, z); };
    await pag(B, 'B ve la primera huella', () => CAZ.p.fase === 1 && CAZ.huellas.length === 3 && CAZ.huellas[0].visible && !CAZ.huellas[1].visible);
    const circulo = await B.evaluate(() => cazZona(CAZ.p)); let guia = null;
    for (let i = 0; i < 3; i++) {
      const [x, z] = f().ch[i]; await juntos(x, z); const p = i % 2 ? B : A;
      if (i === 1) guia = await B.evaluate(() => { HB.guia = null; HB.olfT = 0; const x = st.x, e = enemies.splice(0); st.x += 14; perroOlfato(0.01); st.x = x; enemies.push(...e); const L = HB.guia?.L, m = cazMeta(CAZ.p); return L ? Math.round(Math.hypot(L.at(-1)[0] - m[0], L.at(-1)[1] - m[1])) : null; });
      await pag(p, 'E en la huella ' + i, () => useCur && useCur.txt === 'EXAMINAR'); await p.evaluate(() => useCur.fn()); await hasta('huella ' + i, () => f().n === i + 1);
    }
    await pag(A, 'A lo cuenta', () => CAZ.p.n === 3); prueba('huellas', circulo[2] === 80 && guia !== null && guia < 4, { circulo, guia });
    for (const p of [A, B]) await pag(p, 'ven al jefe', () => enemies.some(e => e.aho)); prueba('unSoloJefe', w.enemigos.filter(e => e.aho).length === 1, 1);
    const M = J(0);
    const pega = (d, zona = 0) => { const e = jefe(); if (e) M.golpes.push([e.id, d, 0, 1, 1, 0, zona]); };
    M.prog.lvl = 40; // que cada golpe valga harto
    const cerca = () => { const e = jefe(); if (e) for (const [i, j] of [J(0), J(1)].entries()) Object.assign(j.st, { x: e.x + Math.sin(e.g.rotation.y) * 6 + i, z: e.z + Math.cos(e.g.rotation.y) * 6, hp: 1e6, invuln: 1e6 }); };
    await hasta('rompe la bomba', () => { cerca(); pega(4000, 2); return f().rota; }, 60000);
    await hasta('huye', () => { cerca(); pega(1e5); return f().fase === 3; }, 60000); const v = f().vida;
    for (const p of [A, B]) await pag(p, 'ven el agua', () => CAZ.p.fase === 3 && CAZ.agua && !enemies.some(e => e.aho)); prueba('huye', v > 0.3 && v <= 0.3301, v);
    const G = await A.evaluate(() => CAZ_.jefes.ahogado.guaridas[CAZ.p.g]); await juntos(G.x + 6, G.z);
    for (const p of [A, B]) await pag(p, 'lo ven en su guarida', () => enemies.some(e => e.aho && !e.aho.bomba)); await hasta('se rinde', () => { cerca(); pega(1e5); return f().fase === 5; }, 60000);
    for (const p of [A, B]) await pag(p, 'ven su final', () => CAZ.p.fase === 5 && CAZ.p.ci); await hasta('cae', () => { acabar(f(), [J(0), J(1)]); return f().fase === 0; }, 200000); // las reglas del final, en tests/caceria.js
    for (const p of [A, B]) await pag(p, 'queda anotado', () => CAZ.p.fase === 0 && CAZ.p.caidos.includes('ahogado')); prueba('finalEnLosDos', f().caidos.join() === 'ahogado', f().caidos);
    const L = w.bultos || []; prueba('piezas', L.length === 1 && JSON.stringify(L[0].Q) === '{"goma":12,"valvula":6}', L.map(b => b.Q));
    for (const p of [A, B]) await pag(p, 'ven el bulto', () => BULTOS.some(b => b.band.Q.get('goma') === 12));
    await juntos(L[0].x, L[0].z); await A.evaluate(() => { const b = BULTOS.find(b => b.n); misionPide('bulto', 'saca', b.n + ':goma:6'); }); await B.evaluate(() => { const b = BULTOS.find(b => b.n); misionPide('bulto', 'saca', b.n + ':goma:20'); });
    await pag(A, 'A lleva', () => backpack.quantity('goma') === 6); await pag(B, 'B lleva', () => backpack.quantity('goma') === 6); await wait(500);
    prueba('cadaUnoLoSuyo', JSON.stringify(L[0]?.Q) === '{"valvula":6}', [await A.evaluate(() => backpack.quantity('goma')), await B.evaluate(() => backpack.quantity('goma')), L[0]?.Q]);
    // el banco de trabajo: la tela, y el otro ve el trofeo
    w.alijo.stock = { goma: 6, valvula: 3 }; w.alijo.taller = 1; const T = await A.evaluate(() => [TAL_.x, TAL_.y, TAL_.z]); await poner(A, J(0), T[0], -6.65, T[2]); await poner(B, J(1), T[0] + 1.5, -6.65, T[2] - 1);
    await pag(A, 'taller 2', () => ciclo.alijo.taller === 1 && ciclo.alijo.stock.goma === 6); await A.evaluate(() => tallerAbrir()); await pag(A, 'sale en la lista', () => [...document.querySelectorAll('#invFabrica li button')].some(q => q.textContent.includes('Tela encerada') && !q.disabled));
    const listas = await A.evaluate(() => [...document.querySelectorAll('#invFabrica li button')].filter(q => /Sellos|Tela/.test(q.textContent)).length); await A.evaluate(() => [...document.querySelectorAll('#invFabrica li button')].find(q => q.textContent.includes('Tela encerada')).click());
    await pag(A, 'encerada', () => ARMI.t === 1 && CUERPO.trofeo && CUERPO.trofeo.visible && st.filtro < enfFiltro(ciclo.alijo)); await pag(B, 'B ve el trofeo', () => [...otros.values()][0].K.trofeo?.visible);
    // afuera de la ropa en las seis vocaciones y sus cuatro trajes, y sin quedar volando
    const D = await B.evaluate(async () => { const r = {}; for (const v of ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante']) for (let n = 1; n < 5; n++) { const K = crearCuerpo(v); await trajePone(K, n); cazTrofeo(K, true); r[v + n] = K.trofeo ? +cazSitio(K).d.toFixed(3) : null; } return r; });
    prueba('trofeo', listas > 1 && Object.values(D).every(d => d >= 0.12 && d < 0.34), { listas, D });
    const g = await A.evaluate(() => localStorage.getItem('cv_gs_v1')); prueba('noGuarda', JSON.parse(g).marca === 1 && !JSON.parse(g).ciclo, g.slice(0, 80));
  } catch (e) { fallas++; console.log('✗ redcaz', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, CAZ.p.fase, CAZ.p.n, ARMI, _t.slice(-5)]))); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
