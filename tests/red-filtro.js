// «El filtro prestado» en la partida en red: dos navegadores con el servidor real, del subterráneo a Rubén. El segundo entra con la misión empezada. No saca fotos.
// Uso: node tests/red-filtro.js   (parte de npm run test:lento). Las reglas se prueban en tests/filtro.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redfil.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 47); process.env.PORT = String(PORT);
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
    A = await abrir('&mision=elisa-calma', '#redCrear', 'medica');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, f = () => w.mis.filtro, J = i => sala.jugadores[i];
    const hasta = async (n, q, t = 25000) => { paso = n; const fin = Date.now() + t; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 25000 }); };
    const poner = async (p, j, x, y, z) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 5000, invuln: 1e6, pm: y < -6 }); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 1.5, [x, z]); };
    const lado = (p, j, d) => poner(p, j, f().el.x + d, -4.2, f().el.z);
    await hasta('baja', () => f().fase === 1 && f().el); f().malos.forEach(e => { e.hp = 0; }); w.enemigos.splice(0, w.enemigos.length, ...w.enemigos.filter(e => e.hp > 0));
    await pag(A, 'se ve', () => FIL.e && FIL.e.zm.K && FIL.e.zm.K.player.visible && FIL.e.zm.beng.visible);
    B = await abrir('', '#redUnirse', 'ingeniero'); await hasta('entra B', () => J(1) && J(1).st); await wait(500);
    await lado(A, J(0), -2); await pag(A, 'E', () => useCur && useCur.txt.startsWith('MANTENER')); await A.evaluate(() => { red.med.maxima = 0; }); await A.keyboard.down('KeyE'); await hasta('calma', () => f().calma > 0.12);
    await poner(B, J(1), f().el.x + 2.2, -4.2, f().el.z); await pag(B, 'B la ve', () => FIL.e && FIL.e.zm.K && FIL.p.fase === 1 && FIL.p.calma > 0.1); prueba('calmaCompartida', f().manos.size === 1, +f().calma.toFixed(2));
    f().calma = 0.29; const llegan = () => A.evaluate(() => _t.some(t => String(t).startsWith('Van más para allá'))); await hasta('llegan', llegan); const n = f().malos.length; await A.keyboard.up('KeyE'); await hasta('suelta', () => !f().manos.size);
    f().malos.forEach(e => { e.hp = 0; }); w.enemigos.splice(0, w.enemigos.length, ...w.enemigos.filter(e => e.hp > 0)); prueba('llegan', n === 2, n);
    await lado(A, J(0), -2); await pag(A, 'E2', () => useCur && useCur.txt.startsWith('MANTENER')); f().nOla = 9; f().calma = 0.97; await A.keyboard.down('KeyE'); await hasta('llave', () => f().fase === 2); await A.keyboard.up('KeyE');
    await lado(B, J(1), 2); await pag(B, 'voto', () => !filVoto.hidden && useCur && useCur.alt && useCur.txt.startsWith('DEJARLA')); await B.keyboard.press('q'); await hasta('voto B', () => f().votos.size === 1); await pag(A, 'A ve el voto', () => FIL.p.votos.size === 1 && filVoto.innerText.includes('VOTARON 1 DE 2'));
    await A.evaluate(() => useCur.fn()); await hasta('decide', () => f().fase === 3); prueba('empateDecideElCreador', f().destino === 'ir', f().destino);
    await pag(B, 'se va', () => FIL.p.acc === 'va' && FIL.e && Math.hypot(FIL.e.zm.s.vx, FIL.e.zm.s.vz) > 0.5); prueba('seVaCaminando', true, 1);
    const R = await A.evaluate(() => CONFIG.ruben); await poner(A, J(0), R.x, R.y + 0.05, R.z + 1.8); await pag(A, 'ruben', () => escenas.current === 'metro-pm01' && useCur && useCur.txt.startsWith('RUBÉN')); const xp = await B.evaluate(() => xpTotal());
    await A.keyboard.press('q'); await A.keyboard.press('KeyE'); await hasta('hecha', () => f().fase === 4); await wait(700);
    const fin = await B.evaluate(xp => [FIL.p.fase, FIL.p.dijo, xpTotal() - xp, TUNEL.reja.y0, FIL.p.destino], xp); prueba('cierra', fin.join() === '4,no,450,-60,ir', fin);
  } catch (e) { fallas++; console.log('✗ redfil', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, FIL.p.fase, FIL.p.acc, _t.slice(-5)])); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
