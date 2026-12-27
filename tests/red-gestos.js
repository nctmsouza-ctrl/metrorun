// Lo que uno hace con las manos lo ven los demás: dos navegadores en la misma sala y el servidor real. A recarga, pega, lanza y se cura; B mira su cuerpo.
// Uso: node tests/red-gestos.js   (parte de npm run red). No saca fotos.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('modelos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} gestosred.${nombre} ${JSON.stringify(det)}`); };
async function abrir(b, url, boton, vocacion) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; renderPost = () => {}; } catch (e) { return setTimeout(f, 20); } }; f(); }); // sin tarjeta de video, sin dibujar
  await p.goto(url + '?vocacion', { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 120000 });
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
  await p.evaluate(s => document.querySelector(s).click(), boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.evaluate(s => document.querySelector(s).click(), '#elige .' + vocacion); await p.evaluate(() => $('eligeEntrar').click());
  await p.waitForFunction(() => enRed, null, { timeout: 90000 });
  if (boton === '#redCrear') await p.evaluate(() => $('invitaCerrar').click());
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 27); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear', 'atleta'), B = await abrir(b, url, '#redUnirse', 'medica');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores;
    for (const [j, x] of [[ja, 60], [jb, 63]]) { j.st.invuln = 1e9; j.cola.length = 0; Object.assign(j.st, { x, y: 0.05, z: 0, vx: 0, vy: 0, vz: 0, hp: 60 }); }
    await wait(1500);
    await B.evaluate(id => { window.MAX = {}; const o = otros.get(id); window.O = o; const g = gestosOtro; gestosOtro = (q, t, dt) => { g(q, t, dt); const K = q.K, M = window.MAX; M.rec = Math.max(M.rec || 0, K.recargando || 0); M.golpe = Math.max(M.golpe || 0, K.golpeQ && !K.golpeArriba ? K.golpeK : 0); M.arriba = Math.max(M.arriba || 0, K.golpeArriba ? K.golpeK : 0); M.lanza = Math.max(M.lanza || 0, ARMAS[K.arma]?.lanza ? K.golpeK : 0); M.cura = Math.max(M.cura || 0, K.ges.mano); M.muslo = M.muslo || K.ges.pierna; M.mano = Math.max(M.mano || 0, K.rv.mano); }; }, ja.id);
    const vio = async (n, haz, listo, t = 25000) => { await B.evaluate(() => { window.MAX = {}; }); const h = await A.evaluate(haz); const ok = await B.waitForFunction(listo, null, { timeout: t, polling: 30 }).then(() => true, () => false); prueba(n, ok, [h, await B.evaluate(() => window.MAX)]); };
    const da = await A.evaluate(() => { const m = enMano(); for (const id of ['fusil', 'tubo', 'molotov']) { try { if (!m.quantity(id)) m.add(id, id === 'molotov' ? 3 : 1); } catch (e) {} m.sacarDeRanura(ARMAS[id].ranura); m.ponerEnRanura(id, ARMAS[id].ranura); } m.add(ARMAS.fusil.mun, 60); m.cargar('fusil', -m.cargador('fusil')); st.hp = 60; empunar('fusil'); return [AR.id, m.cargador('fusil')]; }); await wait(1200);
    await vio('recarga', () => { AR.cd = 0; return [recargar(), AR.id, zonaCombate()]; }, () => MAX.rec > 0.8 && MAX.mano > 0.6);
    await wait(2500);
    prueba('lleva', await B.evaluate(() => O.K.lleva?.principal === 'fusil' && O.K.lleva?.cuerpo === 'tubo'), await B.evaluate(() => O.K.lleva));
    await vio('habilidad', () => { habGesto('atleta', 3); return GRY.hab; }, () => O.K.hag && O.K.hag.id === 'ruge' && O.K.hag.w > 0.5); await wait(1500);
    await vio('cura', () => { gestoPide('medkit'); return GES.pide; }, () => MAX.cura > 0.9 && MAX.muslo);
    await wait(2000); await A.evaluate(() => empunar('tubo')); await wait(1200);
    await vio('golpe', () => { AR.cd = 0; const g = armasEntrada; window.quita = () => { armasEntrada = g; }; let n = 0; armasEntrada = i => g({ ...i, s1: n++ < 3 }); return AR.id; }, () => MAX.golpe > 0.6);
    await A.evaluate(() => quita()); await wait(1200);
    await vio('cargado', () => { const g = armasEntrada, t = performance.now(); window.quita = () => { armasEntrada = g; }; let ya = false; armasEntrada = i => { ya = ya || AR.carga >= 0.9 || performance.now() - t > 20000; g({ ...i, ap: !ya }); }; return AR.id; }, () => MAX.arriba > 0.2 && MAX.golpe > 0.5);
    await A.evaluate(() => quita()); await wait(1000); await A.evaluate(() => empunar('molotov')); await wait(1200);
    await vio('lanza', () => { const g = armasEntrada, t = performance.now(); window.quita = () => { armasEntrada = g; }; armasEntrada = i => g({ ...i, s1: performance.now() - t < 700 }); return AR.id; }, () => MAX.lanza > 0.6);
    await A.evaluate(() => quita()); await wait(1200);
    // la mano en una máquina: B la ve apoyada en el mismo punto, sin buscarlo
    await A.evaluate(() => empunar('fusil')); await wait(2500); await A.waitForFunction(() => !_tocaCorta(CUERPO, true), null, { timeout: 30000 }).catch(() => {}); // con la máquina cargada todavía estaba cambiando de arma
    for (const [p, f] of [[A, () => CUERPO.ag], [B, () => O.K.ag]]) await p.waitForFunction(f, null, { timeout: 60000 }).catch(() => {}); // hasta que carga su cuerpo
    const mano = await A.evaluate(() => { const c = CUERPO.player.position, f = cam.yaw, x = c.x - Math.sin(f) * 0.8, z = c.z - Math.cos(f) * 0.8, m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.9, 0.3), new THREE.MeshStandardMaterial()); m.position.set(x, c.y + 1.1, z); m.rotation.y = f; scene.add(m); m.updateMatrixWorld(true);
      let q = null; const g = tocaApoya; tocaApoya = (K, p, ...r) => { q = p.toArray(); return g(K, p, ...r); }; const T = tocaAparato(CUERPO, { x, z, txt: 'PRENDER' }); tocaApoya = g; return [T && T.tipo, q, !!CUERPO.ag]; });
    await B.evaluate(p => { MAX = {}; const g = gestosOtro; gestosOtro = (q, t, dt) => { const T = q.K.toca; if (T && T.w > 0.9 && !T.suelta) { q.K.player.updateMatrixWorld(true); const d = tocaPalma(q.K, new THREE.Vector3()).distanceTo(T.p), e = T.p.distanceTo(new THREE.Vector3(...p)); MAX.apoyo = Math.min(MAX.apoyo ?? 9, d); MAX.punto = Math.min(MAX.punto ?? 9, e); } g(q, t, dt); }; }, mano[1] || [0, 0, 0]);
    await B.waitForFunction(() => MAX.apoyo < 0.07, null, { timeout: 15000, polling: 30 }).catch(() => {}); await wait(1500);
    const ap = await B.evaluate(() => [MAX.apoyo, MAX.punto, !!O.K.toca, O.hace.mano]); prueba('manoEnLaMaquina', mano[0] === 'palma' && ap[0] < 0.07 && ap[1] < 0.15 && !ap[2] && !ap[3], [mano, ap]);
    prueba('vuelveAReposo', await B.evaluate(() => !O.K.golpeK && !O.K.recargando && !O.K.ges.id), await B.evaluate(() => [O.K.golpeK, O.K.recargando, O.K.ges.id]));
    // un aviso mal hecho no pasa ni corta a nadie
    const n = sala.jugadores.length; await A.evaluate(() => { for (const k of ['x', [[99]], [[1, -5]], [[1, 1e9]], [{}], Array(20).fill([5])]) red.ws.send(JSON.stringify({ t: 'c', c: [], k })); }); await wait(400);
    prueba('avisoMalo', sala.jugadores.length === n && ja.hace.length === 0, [n, ja.hace.length]);
    prueba('errores', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].slice(0, 4));
  } catch (e) { fallas++; console.log('✗ gestosred ' + e.message); }
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
