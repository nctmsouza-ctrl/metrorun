// La Torre Maipú jugada en el navegador: subir por fuera, poner todo, dar la corriente, y que siga encendida al volver a entrar.
// Uso: node tests/avanzadas-vista.js   (parte de npm run test:lento). No saca fotos. Las reglas se prueban en tests/avanzadas.js.
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const pasos = {}; let paso = 'abrir';
  const entrar = async () => { await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); };
  const hasta = (n, f, a, t = 45000) => { paso = n; return p.waitForFunction(f, a, { timeout: t }).then(() => { pasos[n] = true; }); };
  const ir = (x, y, z) => p.evaluate(([x, y, z]) => { ponerEn(st, x, y, z, 0); prog.lvl = 40; st.hp = hpMax(); }, [x, y, z]);
  const usar = async txt => { await hasta('E ' + txt, t => useCur && useCur.txt.startsWith(t), txt); await p.evaluate(() => doUse()); };
  try {
    await entrar();
    await p.evaluate(() => { localStorage.clear(); startGame(false); });
    await hasta('apagada', () => AVZ.on && torreSinLuz() && LUCES_TORRE.length > 30 && LUCES_TORRE.every(l => l.off) && Object.keys(MATB).some(k => k === 'E|torre'));
    const C = await p.evaluate(() => CONFIG.avanzadas.torre);
    await ir(C.x, 0.17, C.z - 9.6); await usar('ASCENSOR');
    pasos.sinAscensor = await p.evaluate(() => st.y < 1);
    await ir(C.trepa.x, 0, C.trepa.z); await usar('SUBIR');
    await hasta('arriba', T => !AVZ.trepa && st.y > T - 0.5 && st.onGround, C.techo);
    for (const q of C.fusibles) { await ir(q.x, C.techo, q.z + (q.z < C.z ? 0.9 : -0.9)); await usar('REPONER'); await hasta('fusible ' + q.id, id => AVZ.a.hechos[id], q.id); }
    for (const q of C.baterias) {
      await ir(q.x, 0.17, q.z + 0.7); await usar('LEVANTAR'); await hasta('sinPrincipal', () => AVZ.a.cargas.has(0) && armaInfo().ranura !== 'principal' && avanzadaKilos() === 8);
      await ir(C.tablero.x, 0.17, C.tablero.z + 1); await usar('INSTALAR'); await hasta('bateria ' + q.id, id => AVZ.a.hechos[id], q.id);
    }
    for (const [id, dx] of [['oeste', 1.4], ['este', -1.4]]) {
      const q = C.accesos.find(k => k.id === id); await ir(q.x + dx, 0.17, q.z);
      await p.evaluate(() => { for (const e of enemies.slice()) if (Math.hypot(e.x - st.x, e.z - st.z) < 6) removeEnemy(e); });
      await usar('CERRAR'); await hasta('cerrado ' + id, id => AVZ.a.accesos.find(c => c.q.id === id).vida > 0 && AVZ.p.c[id].visible, id);
    }
    await ir(C.tablero.x, 0.17, C.tablero.z + 1); await usar('PALANCA');
    await hasta('panel', () => !avzEl.hidden && /VUELVE/.test(avzTit.textContent), null, 8000);
    await p.evaluate(() => { AVZ.a.arranque = AVZ.C.arranque - 1; });
    await hasta('encendida', () => AVZ.a.fase === 2 && AVZ.luz === 9999 && LUCES_TORRE.every(l => !l.off));
    await ir(C.x, 0.17, C.z - 9.6); await usar('ASCENSOR'); await hasta('ascensorSube', () => st.y > 5);
    await ir(C.premio.x, C.techo, C.premio.z + 1); await usar('ABRIR'); await hasta('premio', () => AVZ.a.premio);
    await entrar(); await p.evaluate(() => startGame(true));
    await hasta('sigueEncendida', () => AVZ.on && AVZ.a.fase === 2 && AVZ.a.premio && !torreSinLuz() && inSafe(AVZ.C.x, AVZ.C.z));
    paso = 'fin';
  } catch (e) { errs.push(paso + ': ' + e.message.split('\n')[0]); }
  await b.close();
  const malos = Object.keys(pasos).filter(k => !pasos[k]), ok = !errs.length && !malos.length && paso === 'fin';
  console.log(`${ok ? '✔' : '✗'} avanzadas-vista ${JSON.stringify({ pasos: Object.keys(pasos).length, malos, errores: errs })}`);
  process.exit(ok ? 0 : 1);
})();
