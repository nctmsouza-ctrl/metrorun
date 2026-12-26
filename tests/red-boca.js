// Cómo abre y cómo cierra «Último turno» en la partida en red: dos navegadores con el servidor real, La Hora Punta en la boca del metro y lo que cuenta Rubén. No saca fotos.
// Uso: node tests/red-boca.js   (parte de npm run test:lento). Las reglas se prueban en tests/conductor.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redboca.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 53); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir', A, B; const errs = [];
  const abrir = async (q, boton, voc) => {
    const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion${q}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); setQuality('bajo'); setRes(480, 270); window._t = []; const f = toast; toast = (t, ...a) => { _t.push(t); return f(t, ...a); }; const g = radio; radio = (t, ...a) => { _t.push(a[0] || t); return g(t, ...a); }; });
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar');
    return p;
  };
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    A = await abrir('&mision=turno-aire', '#redCrear', 'medica');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, f = () => w.mis.conductor, J = i => sala.jugadores[i];
    const hasta = async (n, q, t = 40000) => { paso = n; const fin = Date.now() + t; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 40000 }); };
    const poner = async (p, j, x, y, z) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 5000, invuln: 1e6, pm: y < -6 }); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 1.5, [x, z]); };
    const jefa = () => w.enemigos.find(e => e.jx === 'horapunta'), limpia = () => w.enemigos.splice(0, w.enemigos.length, ...w.enemigos.filter(e => e.jx === 'horapunta'));
    const M = await A.evaluate(() => ({ T: BTU.timbre, S: BTU.sujeta, seg: [BTU.suelta, BTU.silencio], R: CONFIG.ruben }));
    B = await abrir('', '#redUnirse', 'ingeniero'); await hasta('entra B', () => J(1) && J(1).st); await wait(500);
    // sale para los dos, a la hora que pone la misión
    await poner(A, J(0), 44, 0.2, -10); await poner(B, J(1), 30, 0.2, -10); await hasta('sale', () => f().bo === 1 && jefa()); await pag(B, 'la ven', () => enemies.some(e => e.jx === 'horapunta') && Math.abs(CICLO.ahora() - BTU.hora) < 0.3); await hasta('de pie', () => jefa().pes.acc !== 'sale'); limpia();
    // A toca el timbre: se le abre el pecho en las dos pantallas y el timbre queda cargándose
    await poner(A, J(0), M.T.x, 0.2, M.T.z + 1); await pag(A, 'E timbre', () => useCur && useCur.txt === 'TOCAR EL CIERRE DE PUERTAS' && !useCur.aviso); await A.keyboard.press('e'); await hasta('timbre', () => f().timT > 0);
    await pag(B, 'pecho abierto', () => enemies.find(e => e.jx === 'horapunta')?.pes.acc === 'resaca'); await pag(A, 'se carga', () => useCur && useCur.txt === 'EL TIMBRE SE ESTÁ CARGANDO'); prueba('timbreParaLosDos', await B.evaluate(() => _t.some(t => String(t).includes('TOCÓ EL TIMBRE'))), +f().timT.toFixed(1));
    // casi vencida: vuelve, sujeta la boca y el mismo timbre la suelta
    const e = jefa(); e.hp = e.max * 0.08; f().bo = 2; e.pes.acc = 'vuelve'; e.pes.t = 0; e.pes.n++; e.x = M.S.x; e.z = M.S.z + 2; await pag(B, 'sujeta', () => enemies.find(e => e.jx === 'horapunta')?.pes.acc === 'sujeta'); limpia();
    await pag(B, 'la gente', () => _t.includes('LA GENTE') || _t.some(t => String(t).includes('Ya abrieron'))); await poner(B, J(1), M.T.x, 0.2, M.T.z + 1); await pag(B, 'E cierre', () => useCur && useCur.txt === 'TOCAR EL CIERRE DE PUERTAS' && !useCur.aviso); await B.keyboard.press('e'); await hasta('suelta', () => f().bo === 3);
    await pag(A, 'silencio', () => BTV.sil > 2 && bocaMuda()); await hasta('golpes', () => f().bo === 4 && !jefa()); await pag(A, 'aviso', () => _t.some(t => String(t).startsWith('ALGUIEN GOLPEA'))); await pag(B, 'abierto', () => conAbierta() && !CON.p.hor); prueba('silencioYGolpes', w.hora !== 18.6, w.hora ?? null);
    // con todo listo, Rubén lo cuenta una vez para la sala, y recién ahí se puede probar el tren
    Object.assign(f(), { fase: 5, derr: [1], an: 4, puesta: true }); limpia(); await A.waitForFunction(() => prepararRefugio.listo, null, { timeout: 90000 });
    for (const [p, j, d] of [[A, J(0), -1], [B, J(1), -1.8]]) { await poner(p, j, M.R.x + d, M.R.y + 0.05, M.R.z); await pag(p, 'en la base', () => escenas.current === 'metro-pm01' && st.pm); }
    await pag(A, 'E Rubén', () => useCur && useCur.txt === 'ESCUCHAR A RUBÉN'); await A.keyboard.press('e'); await hasta('cuenta', () => f().verT > 0); await pag(B, 'B lo oye', () => BTV.verT > 0 && !(useCur && useCur.txt === 'ESCUCHAR A RUBÉN'));
    f().verT = 63.5; await hasta('terminó', () => f().ver === 1); await pag(B, 'casillero', () => btvAbierto() && KIMV.puerta.rotation.y < -1.2); prueba('laVerdadParaLosDos', true, f().ver);
  } catch (e) { fallas++; console.log('✗ redboca', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, FIL.p.fase, FIL.p.acc, _t.slice(-5)])); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
