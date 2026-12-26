// El escuadrón de City Point en red (js/juego/pesadillas-citypoint.js): el servidor lo mueve y el navegador lo tiene que ver en el mismo sitio, con el mismo gesto y la misma forma.
// Uso: node tests/red-citypoint.js   (parte de npm test). CHROMIUM=ruta y SIN_GPU=1 en una máquina sin tarjeta de video: no dibuja, solo compara.
const { chromium } = require('playwright'), { puertosLibres, escenaChica } = require('./puertos'); escenaChica();
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [PORT] = await puertosLibres(1, 17); process.env.PORT = String(PORT); delete process.env.SIN_ENEMIGOS;
  const { partidas } = require('../server'), errs = []; let b, fallas = 0;
  try {
    await wait(300);
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => errs.push(e.message));
    if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; renderPost = () => {}; } catch (e) { return setTimeout(f, 20); } }; f(); });
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion`); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    for (const s of ['redCrear', 'eligeEntrar']) { await p.evaluate(s => document.getElementById(s).click(), s); await wait(500); }
    await p.waitForFunction(() => enRed, null, { timeout: 60000 }); await p.evaluate(() => invitaCerrar.click()); // solo y con un panel abierto, el mundo espera
    await wait(500); const w = [...partidas.salas.values()][0].mundo, j = [...partidas.salas.values()][0].jugadores[0], F = { ...w.camps[0] };
    for (const k of ['cortina', 'abrazo', 'ovillo', 'pliegue', 'tabique']) {
      w.enemigos.length = 0; w.camps.length = 0; w.camps.push(Object.assign({}, F, { x: 4, z: k === 'tabique' ? 145.5 : 142, pool: [k], baseCount: 1, targetCount: 1, radius: 2, active: false, slots: [] }));
      const camino = new Map(), ve = new Set(), hace = new Set(); let lejos = 0, forma = 0, n = 0, luz = 0;
      const fin = Date.now() + 11000; while (Date.now() < fin) {
        await wait(60); j.st.hp = 150; j.st.invuln = 1e9; if (Date.now() < fin - 10000) Object.assign(j.st, { x: 4, z: 150, y: 0.05, vx: 0, vz: 0 });
        for (const e of w.enemigos) if (e.jx === k) { const l = camino.get(e.id) || camino.set(e.id, []).get(e.id); l.push([e.x, e.z]); if (l.length > 40) l.shift(); hace.add(e.pes.acc); e.prov = 5; e.lastX = j.st.x; e.lastZ = j.st.z; e.lastY = j.st.y; } // sabe dónde está: la que nacía de espaldas no lo veía y se quedaba quieta los 11 s
        const L = await p.evaluate(k => enemies.filter(e => e.jx === k && e.g.visible).map(e => [e.id, e.x, e.z, e.pes.acc, e.h, !!e.caja, !!(e.zm && e.zm.K)]), k);
        for (const [id, x, z, acc, h, caja, cuerpo] of L) { const l = camino.get(id); if (!l) continue; n++; ve.add(acc); if (Math.min(...l.map(q => Math.hypot(q[0] - x, q[1] - z))) > 0.8) lejos++; if (!(h > 0.1 && h < 3.2)) forma++; if (cuerpo) luz++; }
      }
      const faltan = [...hace].filter(a => !ve.has(a)), ok = n > 20 && lejos < n * 0.05 && !forma && luz > n * 0.5 && ve.size >= 3 && faltan.length <= 1; if (!ok) fallas++;
      console.log(`${ok ? '✔' : '✗'} red.${k}`, JSON.stringify({ vistas: n, lejos, forma, conCuerpo: luz, gestos: [...ve], faltan }));
    }
  } catch (e) { fallas++; console.log('✗ ' + e.message); }
  if (errs.length) { fallas++; console.log('✗ errores', [...new Set(errs)].slice(0, 4)); }
  if (b) await b.close(); console.log(fallas ? fallas + ' fallas' : 'City Point en red OK'); process.exit(fallas ? 1 : 0);
})();
