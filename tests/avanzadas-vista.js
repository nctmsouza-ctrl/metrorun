// La torre médica jugada en el navegador: subir por fuera, poner todo, dar la corriente, y que siga encendida al volver a entrar.
// Uso: node tests/avanzadas-vista.js   (parte de npm run test:lento). No saca fotos. Las reglas se prueban en tests/avanzadas.js.
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/') + '?intro=no'; // sin la intro: parte jugando
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/modelos\/(radio|voces|sonidos)/.test(m.location().url)) errs.push(m.text()); }); // los audios no están en el repositorio
  const pasos = {}; let paso = 'abrir';
  const entrar = async () => { await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); };
  const hasta = (n, f, a, t = 45000) => { paso = n; return p.waitForFunction(f, a, { timeout: t }).then(() => { pasos[n] = true; }); };
  const ir = (x, y, z) => p.evaluate(([x, y, z]) => { ponerEn(st, x, y, z, 0); prog.lvl = 40; st.hp = hpMax(); }, [x, y, z]);
  // gana el minijuego apretando las teclas de verdad (las que pide la pantalla)
  const jugar = async () => {
    await hasta('minijuego', () => MJ.g && !mjEl.hidden);
    const tipo = await p.evaluate(() => MJ.g.tipo);
    for (let i = 0; i < 20 && await p.evaluate(() => !!MJ.g && !MJ.g.fin); i++) {
      if (tipo === 'diales') { const n = await p.evaluate(() => { MJ.g.t = 0; const g = MJ.g; g.ang = (g.ini + g.ancho / 2) % 1; g.gira = 0; return g.n; }); await p.keyboard.press('Space'); if (n === 2) break; }
      else await p.keyboard.press(await p.evaluate(() => { const g = MJ.g; g.t = 0; return g.tipo === 'letras' ? MJ_TECLAS.letras[g.sec[g.n]] : 'Digit' + (g.bornes.indexOf(g.n) + 1); }));
    }
    await hasta('cerro ' + tipo, () => !MJ.g && mjEl.hidden);
  };
  const usar = async txt => { await hasta('E ' + txt, t => useCur && useCur.txt.startsWith(t), txt); await p.evaluate(() => doUse()); };
  try {
    await entrar();
    await p.evaluate(() => { localStorage.clear(); startGame(false); });
    await hasta('apagada', () => AVZ.on && torreSinLuz() && LUCES_TORRE.length > 0 && LUCES_TORRE.every(l => l.off || l.emer) && LUCES_TORRE.some(l => l.off));
    const C = await p.evaluate(() => CONFIG.avanzadas.torre);
    const asc = await p.evaluate(() => { const u = USE.find(u => u.txt.startsWith('HUECO')); return { x: u.x, z: u.z }; });
    await ir(asc.x, 0.17, asc.z); await usar('HUECO'); await hasta('trepaPiso1', () => !AVZ.hueco && MT.piso(st.y) === 1 && avzNegro.hidden);
    await ir(C.bitacora.x, 0.17, C.bitacora.z); await usar('LEER'); await hasta('bitacora', () => AVZ.a.leida && /PISO \d Y \d/.test(avzFila.adentro.textContent));
    await ir(C.trepa.x, 0, C.trepa.z); await usar('SUBIR');
    // de cara a la fachada, W sube, quieto se queda, S baja hasta la calle, salto suelta, y desde arriba se baja
    const mira = () => Math.cos(st.face - AVZ.C.trepa.giro) > 0.99 && Math.abs(CUERPO.player.rotation.y - st.face) < 0.01;
    const escala = () => hasta('enEscala', () => AVZ.trepa && AVZ.trepa.fase === 'escala');
    const tecla = async (k, n, f, a) => { await p.keyboard.down(k); await hasta(n, f, a); await p.keyboard.up(k); };
    await escala(); await hasta('miraLaFachada', mira);
    await tecla('KeyW', 'sube', () => st.y > 6);
    const y0 = await p.evaluate(() => st.y); await p.waitForTimeout(200);
    await hasta('quietoNoSeMueve', y => Math.abs(st.y - y) < 0.05, y0);
    await tecla('KeyS', 'bajaALaCalle', () => !AVZ.trepa && st.trepa === null && st.onGround && st.y < 0.5);
    await usar('SUBIR'); await escala(); await tecla('KeyW', 'sube2', () => st.y > 4);
    await tecla('Space', 'suelta', () => !AVZ.trepa && st.trepa === null); await hasta('cae', () => st.onGround && st.y < 0.5);
    await ir(C.trepa.x, 0, C.trepa.z); await usar('SUBIR'); await escala();
    await tecla('KeyW', 'arriba', T => !AVZ.trepa && st.y > T - 0.5 && st.onGround, C.techo);
    await usar('BAJAR'); await escala(); await hasta('miraAlBajar', mira);
    await tecla('KeyS', 'bajaDesdeArriba', T => st.y < T - 4, C.techo);
    await tecla('KeyW', 'vuelveArriba', T => !AVZ.trepa && st.y > T - 0.5 && st.onGround, C.techo);
    for (const q of C.fusibles) { await ir(q.x, C.techo, q.z + (q.z < C.z ? 0.9 : -0.9)); await usar('REPONER'); await jugar(); await hasta('fusible ' + q.id, id => AVZ.a.hechos[id], q.id); }
    for (const q of C.baterias) {
      const d = await p.evaluate(id => avzBateria(AVZ.a, { id }), q.id); await ir(d.x + 0.3, d.y, d.z + 0.3); await hasta('zumba ' + q.id, () => AVZ.oido > 0.9);
      await usar('LEVANTAR'); await hasta('enLasManos', () => { // las palmas en las asas, sin arma a la vista ni disparo
        if (!AVZ.a.cargas.has(0) || avanzadaKilos() !== 8 || !CUERPO.bulto || CUERPO.bultoW < 1 || CUERPO.gunM && CUERPO.gunM.visible) return false;
        const m = cargaMide(CUERPO), n = AR.tiros; armasEntrada({ s1: true }); armasEntrada({ s1: false }); return m.der < 0.03 && m.izq < 0.03 && m.munR < 1.2 && AR.tiros === n && !AR.apretado;
      });
      await ir(C.tablero.x, 0.17, C.tablero.z - 1); await usar('INSTALAR'); await jugar(); await hasta('bateria ' + q.id, id => AVZ.a.hechos[id], q.id);
    }
    for (const q of C.accesos) {
      const id = q.id; await ir(q.x - 1.8, 0.17, q.z + (id === 'sur' ? 1.8 : 0));
      await p.evaluate(() => { for (const e of enemies.slice()) if (Math.hypot(e.x - st.x, e.z - st.z) < 6) removeEnemy(e); });
      await usar('CERRAR'); await jugar(); await hasta('cerrado ' + id, id => AVZ.a.accesos.find(c => c.q.id === id).vida > 0 && AVZ.p.c[id].visible, id);
    }
    await ir(C.tablero.x, 0.17, C.tablero.z - 1); await usar('PALANCA'); await jugar();
    await hasta('panel', () => !avzEl.hidden && /VUELVE/.test(avzTit.textContent), null, 8000);
    await p.evaluate(() => { AVZ.a.arranque = AVZ.C.arranque - 1; });
    await hasta('encendida', () => AVZ.a.fase === 2 && AVZ.luz === 9999 && LUCES_TORRE.every(l => !l.off));
    await hasta('llegaElJefe', () => AVZ.a.jefe && AVZ.a.jefe.zm.G && !AVZ.a.vencido && !AVZ.p.premio.visible && !inSafe(AVZ.C.x, AVZ.C.z));
    // pelea de verdad (hasta 60 s: con el PC ocupado el juego va más lento), dando vueltas cerca: solo importa que pase por varios ataques sin errores
    await p.evaluate(async () => { const E = AVZ.a.jefe, t0 = performance.now(); window._vio = new Set(); E.hp = E.max * 0.59;
      while (performance.now() - t0 < 60000 && !(_vio.size >= 6 && E.ari.fase === 2 && E.zm.nube)) { const k = (performance.now() - t0) / 1800; st.invuln = 1; st.hp = hpMax(); ponerEn(st, CONFIG.jefeAriete.pruebaEn.x + 9 + Math.cos(k) * 9, 0.17, CONFIG.jefeAriete.pruebaEn.z + Math.sin(k) * 9, null); _vio.add(E.ari.acc); await new Promise(r => setTimeout(r, 120)); } });
    await hasta('pelea', () => _vio.size >= 6 && AVZ.a.jefe.ari.fase === 2 && AVZ.a.jefe.zm.nube);
    await p.evaluate(async () => { while (AVZ.a.jefe && AVZ.a.jefe.hp > 0) { hitEnemy(AVZ.a.jefe, 1e6, 1, 0, 4, 0, players[0]); await new Promise(r => setTimeout(r, 50)); } }); /* avanzando como muro, de frente no recibe daño: se insiste */ await hasta('vencido', () => AVZ.a.vencido && !AVZ.a.jefe); /* se va herido: cae en su cacería, así que aquí no queda cuerpo */
    await p.evaluate(() => { for (const e of enemies.slice()) removeEnemy(e); });
    await ir(asc.x, 0.17, asc.z); await hasta('ascensorListo', () => { for (const e of enemies.slice()) if (Math.hypot(e.x - st.x, e.z - st.z) < 6) removeEnemy(e); /* con criaturas en la puerta no se usa */ if (useCur && useCur.txt === 'REVISAR LA CABINA') doUse(); /* primero, lo que quedó adentro */ return useCur && /ASCENSOR/.test(useCur.txt) && !/TRANCAR/.test(useCur.txt); }); await p.evaluate(() => doUse()); // puede haber quedado trancado: ahí se trepa por el hueco await hasta('ascensorSube', () => st.y > 5);
    await ir(C.premio.x, C.techo, C.premio.z + 1); await usar('ABRIR'); await hasta('premio', () => AVZ.a.premio);
    await entrar(); await p.evaluate(() => startGame(true));
    await hasta('sigueEncendida', () => AVZ.on && AVZ.a.fase === 2 && AVZ.a.premio && !torreSinLuz() && ptaVa(AVZ.a) && !inSafe(AVZ.C.x, AVZ.C.z)); // no es segura hasta cerrar la puerta de la esquina (red-puerta.js)
    paso = 'fin';
  } catch (e) { errs.push(paso + ': ' + e.message.split('\n')[0]); if (paso === 'pelea') errs.push(await p.evaluate(() => { const E = AVZ.a.jefe; return JSON.stringify({ vio: [...(window._vio || [])], E: E && [E.ari.acc, E.ari.fase, E.hp / E.max, E.x, E.z, E.ari.olvido], st: [st.x, st.z, st.hp, st.inmovil], nube: !!E?.zm.nube, paused, enemigos: enemies.length }); })); }
  await b.close();
  const malos = Object.keys(pasos).filter(k => !pasos[k]), ok = !errs.length && !malos.length && paso === 'fin';
  console.log(`${ok ? '✔' : '✗'} avanzadas-vista ${JSON.stringify({ pasos: Object.keys(pasos).length, malos, errores: errs })}`);
  process.exit(ok ? 0 : 1);
})();
