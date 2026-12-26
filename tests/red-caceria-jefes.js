// Las cacerías de los demás jefes en la partida en red: dos navegadores con el servidor real, de la primera huella a la muerte, y los trofeos. No saca fotos.
// Uso: node tests/red-caceria-jefes.js [ariete…]   (parte de npm run test:lento). Las reglas se prueban en tests/caceria-jefes.js; la del Ahogado, en red-caceria.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redjefes.${nombre} ${JSON.stringify(det)}`); };
// juega el final como en tests/caceria-final-ayuda.js, pero al ritmo del servidor
const CARGA = require('../sim/cargar-mundo').cargarMundo(); CARGA.evaluar(require('./caceria-final-ayuda'));
const acabar = () => CARGA.evaluar(`(p, JS) => acabaCaceria((max, paso) => paso(), () => p, JS, (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, z, y: groundYAt(x, z) + 0.05, vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e6 }); }, 120, (e, j) => j.golpes.push([e.id, 50, 0, 1, 1, 0, 0]))`);
(async () => {
  const [PORT] = await puertosLibres(1, 58); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir', A, B; const errs = [];
  setInterval(() => { for (const s of partidas.salas.values()) for (const j of s.jugadores) if (j.st) j.st.hp = j.st.invuln = 1e6; }, 50); // nadie cae mientras carga el otro
 
  const abrir = async (q, boton, voc) => {
    const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !(m.location().url || '').endsWith('sonidos/lista.json')) errs.push(m.text() + ' ' + (m.location().url || '')); });
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion${q}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); setQuality('bajo'); setRes(480, 270); window._t = []; const g = radio; radio = (t, ...a) => { _t.push(a[0] || t); return g(t, ...a); }; });
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar');
    return p;
  };
  const PARTE = { ariete: { zonas: [2, 3], rota: e => e.ari.tq.every(t => t <= 0) }, tendido: { zonas: [10, 11, 12], alto: 9, rota: e => !e.ten.bornes }, sudario: { zonas: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19], rota: e => !e.sud.masc }, horapunta: { zonas: [1, 2, 3], libre: true, rota: () => true } }, quien = CARGA.evaluar('cazQuien');
  const pide = process.argv.slice(2), QUIENES = Object.keys(PARTE).filter(q => !pide.length || pide.includes(q));
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    for (const q of QUIENES) {
      const antes = new Set(partidas.salas.keys()), K = q, P = PARTE[q]; A = await abrir('&mision=caceria-' + q, '#redCrear', 'medica'); B = await abrir('', '#redUnirse', 'veterinario');
      const sala = [...partidas.salas].find(([k]) => !antes.has(k))[1], w = sala.mundo, f = () => w.mis.caceria, J = i => sala.jugadores[i], jefe = () => w.enemigos.find(e => quien(e) === K && e.hp > 0), prueba2 = (n, ok, d) => prueba(q + '.' + n, ok, d); prueba2('hora', q === 'ariete' || q === 'horapunta' ? w.hora == null : w.hora === 0, w.hora ?? null);
      const hasta = async (n, g, t = 25000) => { paso = q + ' ' + n; const fin = Date.now() + t; while (!await g()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
      const pag = (p, n, g, a) => { paso = q + ' ' + n; return p.waitForFunction(g, a, { timeout: 25000 }); };
      const poner = async (p, j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.3, z, vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e6, pm: false }); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 2.5, [x, z]); }, juntos = async (x, z) => { await poner(A, J(0), x, z); await poner(B, J(1), x + 1.2, z); };
      await pag(B, 'B ve la primera huella', q => CAZ.p.fase === 1 && CAZ.p.quien === q && CAZ.huellas.length === 3 && CAZ.huellas[0].visible && !CAZ.huellas[1].visible, q);
      for (let i = 0; i < 3; i++) { const [x, z] = f().ch[i], p = i % 2 ? B : A; await juntos(x, z); await pag(p, 'E en la huella ' + i, () => useCur && useCur.txt === 'EXAMINAR'); await p.evaluate(() => useCur.fn()); await hasta('huella ' + i, () => f().n === i + 1); }
      for (const p of [A, B]) await pag(p, 'ven al jefe', K => enemies.some(e => cazQuien(e) === K), K); prueba2('unSoloJefe', w.enemigos.filter(e => quien(e) === K).length === 1, 1);
      const M = J(0), pega = (d, zona = 0) => { const e = jefe(); if (e) M.golpes.push([e.id, d, 0, 1, 1, 0, zona]); }; M.prog.lvl = 40;
      const cerca = () => { const e = jefe(); if (e) for (const [i, j] of [J(0), J(1)].entries()) Object.assign(j.st, { x: e.x + Math.sin(e.g.rotation.y) * 7 + i, z: e.z + Math.cos(e.g.rotation.y) * 7, hp: 1e6, invuln: 1e6, ...(P.alto ? { y: e.y + (e.air || 0) + P.alto, vy: 0 } : {}) }); }; let n = 0;
      await hasta('le rompe la parte', () => { cerca(); if (jefe()) pega(jefe().max * 0.03, P.zonas[n++ % P.zonas.length]); return f().rota || P.libre && f().fase === 3; }, 90000);
      await hasta('huye', () => { cerca(); pega(1e5); return f().fase === 3; }, 90000); const v = f().vida;
      for (const p of [A, B]) await pag(p, 'ven el rastro', K => CAZ.p.fase === 3 && CAZ.agua && CAZ.agua.children.length > 8 && !enemies.some(e => cazQuien(e) === K), K); prueba2('huye', v > 0.3 && v <= 0.3301, v);
      const G = await A.evaluate(() => cazCasa(CAZ.p)); await juntos(G.x + 6, G.z); await hasta('en su guarida', () => f().fase === 4 && P.rota(jefe()));
      for (const p of [A, B]) await pag(p, 'lo ven en su guarida, con la parte rota', K => enemies.some(e => cazQuien(e) === K), K); await hasta('se rinde', () => { cerca(); pega(1e5); return f().fase === 5; }, 90000);
      // el final, entre los dos y a la vista de los dos (reglas en tests/caceria-jefes.js)
      const vio = await Promise.all([A, B].map(p => p.evaluate(() => { const v = window._v = { fase: 0, k: new Set(), caido: false }; setInterval(() => { if (CAZ.p.fase === 5) { v.fase = 5; if (CAZ.p.ci) v.k.add(CAZ.p.ci.k); } if (_t.length) v.caido ||= !!(CAZ.p.caidos && CAZ.p.caidos.length); }, 100); return 1; }))), FIN = acabar(q);
      await hasta('cae', () => { FIN(f(), [J(0), J(1)]); return f().fase === 0; }, 200000); await wait(1500);
      const V = await Promise.all([A, B].map(p => p.evaluate(() => [_v.fase, _v.k.size, CAZ.p.caidos.join()]))); prueba2('finalEnLosDos', vio.length === 2 && V.every(x => x[0] === 5 && x[1] >= 2 && x[2] === q), V);
      const L = w.bultos || [], D = await A.evaluate(q => CAZ_.jefes[q].suelta, q); prueba2('piezas', L.length === 1 && JSON.stringify(L[0].Q) === JSON.stringify({ [D.comun[0]]: 2 * D.comun[1], [D.rara[0]]: 2 * D.rara[1] }), L.map(b => b.Q));
      for (const p of [A, B]) await pag(p, 'ven el bulto', ([id, n]) => BULTOS.some(b => b.band.Q.get(id) === 2 * n), D.comun); await juntos(L[0].x, L[0].z);
      for (const p of [A, B]) await p.evaluate(([id, n]) => { const b = BULTOS.find(b => b.n); window._cabe = Math.min(n, backpack.room(id)); misionPide('bulto', 'saca', b.n + ':' + id + ':' + _cabe); }, D.comun); for (const p of [A, B]) await pag(p, 'cada quien lleva lo suyo', ([id]) => _cabe >= 2 && backpack.quantity(id) === _cabe, D.comun);
      const oido = await A.evaluate(() => _t.length); prueba2('cabeEnLaMochila', true, await A.evaluate(() => _cabe)); prueba2('ruben', oido > 0, oido); if (q === 'sudario') { // suelto, fuera de su cacería: El Ahogado se va herido y ninguno de los dos lo ve caer
        const C = await A.evaluate(() => [AHO.centro.x, AHO.centro.z]), aho = () => w.enemigos.find(e => e.aho && e.hp > 0); await juntos(...C); await hasta('sale el Ahogado', aho, 60000); const id = aho().id;
        for (const p of [A, B]) { await pag(p, 'ven al Ahogado', () => enemies.some(e => e.aho)); await p.evaluate(() => { window._s = []; const g = toast, z = zCorpse; toast = (t, ...a) => { _s.push(t); return g(t, ...a); }; zCorpse = e => { if (e.aho) _s.push('cadáver'); return z(e); }; }); }
        await hasta('se va', () => { const e = aho(); if (e) { Object.assign(M.st, { x: e.x + 5, z: e.z }); M.golpes.push([e.id, 1e6, 0, 1, 1, 0, 0]); } return !w.enemigos.some(e => e.id === id); }, 90000);
        for (const p of [A, B]) await pag(p, 'desaparece', () => !enemies.some(e => e.aho)); const S = await Promise.all([A, B].map(p => p.evaluate(() => _s))); prueba2('escapaHerido', S.every(l => l.some(t => /SE FUE, HERIDO/.test(t)) && !l.some(t => /DERROTADO|cadáver/.test(t))) && !f().caidos.includes('ahogado'), S);
      } if (q !== QUIENES.at(-1)) { await A.close(); await B.close(); }
    }
    // todos los trofeos a la vez, en las seis vocaciones y sus cuatro trajes: afuera de la ropa, sin quedar volando y sin tocarse
    const T = await B.evaluate(async () => { const mal = []; let n = 0, peor = 0; const todos = Object.values(TAL_.trajes).reduce((n, D) => n | D.bit, 0); for (const v of ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante']) for (let t = 1; t < 5; t++) { const K = crearCuerpo(v); await trajePone(K, t); cazTrofeo(K, todos); const L = K.trofeo.children.filter(o => o.visible); n = L.length; L.forEach((o, i) => { const d = Math.hypot(o.position.x, o.position.z); peor = Math.max(peor, d); if (d < 0.12 || Math.abs(d - cazSitio(K, i).d - 0.014) > 0.001 || d > 0.4) mal.push([v, t, i, +d.toFixed(3)]); for (const u of L.slice(0, i)) if (o.position.distanceTo(u.position) < 0.075) mal.push([v, t, i, 'juntos', +o.position.distanceTo(u.position).toFixed(3)]); }); cazTrofeo(K, 1); if (K.trofeo.children.filter(o => o.visible).length !== 1) mal.push([v, t, 'uno']); cazTrofeo(K, 0); if (K.trofeo.visible) mal.push([v, t, 'sin']); } return { mal, n, todos, peor }; });
    prueba('trofeos', !T.mal.length && T.n === T.todos.toString(2).replace(/0/g, '').length, T);
  } catch (e) { fallas++; console.log('✗ redjefes', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(JSON.stringify(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, CAZ.p.fase, CAZ.p.ci ? [CAZ.p.ci.k, CAZ.p.ci.n] : CAZ.p.n, ARMI, _t.slice(-5)]))); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
