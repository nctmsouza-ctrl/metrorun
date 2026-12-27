// Habilidades en red: dos navegadores en la misma sala y el servidor real. A pasa por las seis vocaciones y aprieta las tres teclas de cada una.
// Uso: node tests/red-habilidades.js   (parte de npm run red). No saca fotos.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica();
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} habred.${nombre} ${JSON.stringify(det)}`); };
async function abrir(b, url, boton, vocacion) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; renderPost = () => {}; } catch (e) { return setTimeout(f, 20); } }; f(); }); // sin tarjeta de video, sin dibujar
  await p.goto(url + '?vocacion'); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 90000 });
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .' + vocacion); await p.click('#eligeEntrar');
  await p.waitForFunction(() => enRed, null, { timeout: 60000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 26); process.env.PORT = String(PORT); delete process.env.SIN_ENEMIGOS;
  const { partidas } = require('../server'); let b, paso = '';
  try {
    await wait(300);
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: [...(process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear', 'atleta'), B = await abrir(b, url, '#redUnirse', 'medica');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    const hasta = async (n, f, t = 8000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const poner = (j, x, z) => { j.cola.length = 0; Object.assign(j.st, { x, y: 0.05, z, vx: 0, vy: 0, vz: 0, hp: 100 }); };
    ja.st.invuln = jb.st.invuln = 1e9; poner(ja, -746, 19); poner(jb, -746, 23);
    await hasta('enemigos a la vista', () => A.evaluate(() => enemies.filter(e => e.g.visible).length > 5 && Math.hypot(st.x + 746, st.z - 19) < 3), 20000);
    const ve = (p, tipo) => p.evaluate(t => ZONAS.some(z => z.tipo === t && z.v), tipo);
    // el gancho: con la tecla y un techo en la mira, los dos lados llegan al mismo punto y el otro ve el cable
    const gancho = async () => {
      ja.st.agT = 0; poner(ja, 60, 0); poner(jb, 62, 0); await hasta('llegan a la calle', () => A.evaluate(() => Math.hypot(st.x - 60, st.z) < 0.3 && st.onGround && !(st.agT > 0) && !red.usar)); await hasta('el otro lo ve', () => B.evaluate(id => Math.hypot(otros.get(id).s.x - 60, otros.get(id).s.z) < 1, ja.id));
      const hay = await A.evaluate(() => { st.cd.fill(0); st.gaR = 0; for (let g = 0; g < 6.28; g += 0.1) for (let p = -0.05; p < 1; p += 0.05) { const r = ganchoDonde(st, ...ganchoLee(ganchoCodigo([-Math.sin(g) * Math.cos(p), Math.sin(p), -Math.cos(g) * Math.cos(p)]))); if (r?.a && r.a[1] > 4) { cam.yaw = g; cam.pitch = -p; return r.a; } } return null; });
      if (!hay) return false;
      await hasta('la mira apunta al techo', () => A.evaluate(() => ganchoDonde(st, ...ganchoLee(ganchoCodigo(habMira(HAB.ingeniero.definitiva.alcance).d)))?.a?.[1] > 4)); await A.evaluate(() => { red.med.maxima = 0; }); await A.keyboard.press('Digit3', { delay: 60 }); await hasta('el gancho parte', () => ja.st.gaF > 0 || ja.st.gaR > 0);
      const cable = await B.waitForFunction(id => otros.get(id).K.gancho, ja.id, { timeout: 4000, polling: 20 }).then(() => true, () => false);
      await hasta('el gancho llega', () => !ja.st.gaF && ja.st.onGround && ja.st.y > 3); await wait(500);
      const alto = ja.st.y, y = await A.evaluate(() => [st.y, red.med.maxima]), bien = cable && Math.abs(y[0] - alto) < 0.1 && y[1] < 0.3; poner(ja, -746, 19); poner(jb, -746, 23); await wait(900);
      return bien && { y: +alto.toFixed(1), corr: +y[1].toFixed(3) };
    };
    for (const voc of ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante']) {
      w.zonas.length = 0; for (const p of [A, B]) await p.evaluate(() => { while (ZONAS.length) zonaBorra(0); });
      ja.vocacion = ja.prog.voc = voc; poner(ja, -746, 19); (ja.prog.trajes ||= {})[voc] = { lvl: 20, xp: 0 }; await A.evaluate(v => { prog.trajes[v] = { ...prog.trajes[v], lvl: 20 }; elegirVocacion(v); }, voc); await wait(500); // con el traje en nivel 20 están todas ganadas
      const d = {};
      for (const [k, tecla] of [['tactica', 'KeyQ'], ['comodidad', 'Digit2'], ['definitiva', 'Digit3']]) {
        paso = voc + ' ' + k;
        if (voc === 'veterinario' && k === 'comodidad') { d[k] = 'no tiene'; continue; }
        if (voc === 'ingeniero' && k === 'definitiva') { d[k] = await gancho(); continue; }
        const i = ['', 'tactica', 'comodidad', 'definitiva'].indexOf(k), zona = await A.evaluate(([i]) => {
          st.en = 100; HB.ult = 100; st.cd.fill(0); st.viT = 0; if (prog.voc === 'medica') st.hp = 40;
          const e = enemies.filter(e => e.g.visible && e.hp > 0).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0];
          if (e) cam.yaw = Math.atan2(-(e.x - st.x), -(e.z - st.z)); cam.pitch = 0.35; return habMia(i)?.zona || null;
        }, [i]);
        if (voc === 'medica') ja.st.hp = 40;
        await wait(250); const x0 = [ja.st.x, ja.st.z]; await A.keyboard.press(tecla, { delay: 60 });
        const uso = await A.waitForFunction(i => st.cd[i] > 0, i, { timeout: 2500 }).then(() => true, () => false);
        if (zona && uso) { await hasta(voc + ' ' + zona, async () => w.zonas.some(z => z.tipo === zona) && await ve(A, zona) && await ve(B, zona)); d[k] = zona; } else d[k] = uso;
        if (voc === 'atleta' && i === 1) { await wait(600); d.avanza = +Math.hypot(ja.st.x - x0[0], ja.st.z - x0[1]).toFixed(1); }
        await wait(500);
      }
      // la que está a prueba: el quiebre mueve; la placa y el camuflaje se ven en los dos navegadores y se van solos o a golpes
      const extra = { atleta: 'quT', ingeniero: 'plN', grafitera: 'camT' }[voc];
      if (extra) {
        paso = voc + ' extra'; poner(ja, -746, 19); await wait(300); await A.evaluate(() => { st.cd.fill(0); red.med.maxima = 0; }); const x0 = [ja.st.x, ja.st.z]; await A.keyboard.press('KeyB', { delay: 60 });
        await hasta(voc + ' ' + extra, () => ja.st[extra] > 0); d.extra = +ja.st[extra].toFixed(1);
        if (voc === 'atleta') { await wait(700); d.quiebre = +Math.hypot(ja.st.x - x0[0], ja.st.z - x0[1]).toFixed(1); d.corr = await A.evaluate(() => +red.med.maxima.toFixed(3)); if (!(d.quiebre > 1.5 && d.corr < 0.3)) d.extra = 0; }
        else {
          const que = extra === 'plN' ? 'placa' : 'camu', cuerpo = p => p.evaluate(([q, id]) => !!(q && (id === null ? CUERPO : otros.get(id).K)[q]), [que, p === A ? null : ja.id]);
          await hasta(voc + ' se ve', async () => await cuerpo(A) && await cuerpo(B));
          if (extra === 'plN') ja.st.plN = 0; else ja.st.camT = 0.1;
          await hasta(voc + ' se va', async () => !(await cuerpo(A)) && !(await cuerpo(B)));
        }
      } else d.extra = 1;
      prueba(voc, d.tactica && d.comodidad && d.definitiva && d.extra && (voc !== 'atleta' || d.avanza > 2), d);
    }
    // la tirolesa de otro sirve a cualquiera: B se sube y llega al otro lado
    w.zonas.length = 0; const { x, z } = { x: 44, z: -10 }; poner(ja, x, z); poner(jb, x, z); ja.vocacion = ja.prog.voc = 'atleta'; await A.evaluate(() => elegirVocacion('atleta')); await wait(900);
    await A.evaluate(([x, z]) => { st.cd.fill(0); habPide('comodidad', x, 0, z, [x, 0, z + 22]); }, [x, z]);
    await B.waitForFunction(() => useCur && useCur.txt === 'TIROLESA', null, { timeout: 8000 }); await B.evaluate(() => { red.med.maxima = 0; }); await B.keyboard.press('KeyE', { delay: 60 });
    await hasta('cruza', () => Math.abs(jb.st.z - z - 22) < 1.5 && !jb.st.tiZ); await wait(400); const corr = await B.evaluate(() => +red.med.maxima.toFixed(3));
    prueba('tirolesaDeOtro', corr < 0.3, { corr });
    prueba('sinErrores', !A.errs.length && !B.errs.length, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; console.log('✗ habred', paso, e.message); if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(p.errs.slice(0, 4)), JSON.stringify(await p.evaluate(() => [st.x, st.y, st.z, useCur && useCur.txt, prog.voc]))); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de habilidades en red fallaron` : 'habilidades en red OK'); process.exit(fallas ? 1 : 0);
})();
