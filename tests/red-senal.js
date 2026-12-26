// «Señal» en la partida en red: dos navegadores con el servidor real, de la antena a lo que se le cuenta a Rubén. El segundo entra con la misión empezada. No saca fotos.
// Uso: node tests/red-senal.js   (parte de npm run test:lento). Las reglas se prueban en tests/senal.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
const LENTO = process.env.SIN_GPU ? 5 : 1; // sin tarjeta gráfica todo tarda más
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redsen.${nombre} ${JSON.stringify(det)}`); };
(async () => {
  const [PORT] = await puertosLibres(1, 53); process.env.PORT = String(PORT);
  const { partidas } = require('../server'); let b, paso = 'abrir', A, B; const errs = [];
  const abrir = async (q, boton, voc) => {
    const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
    p.setDefaultTimeout(30000 * LENTO); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:${PORT}/?vocacion${q}`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await p.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); setQuality('bajo'); setRes(480, 270); window._t = []; const f = toast; toast = (t, ...a) => { _t.push(t); return f(t, ...a); }; const g = radio; radio = (t, ...a) => { _t.push(a[0] || t); return g(t, ...a); }; });
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar');
    return p;
  };
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    A = await abrir('&mision=senal-antena', '#redCrear', 'medica');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, f = () => w.mis.senal, J = i => sala.jugadores[i];
    const hasta = async (n, q, t = 25000) => { paso = n; const fin = Date.now() + t * LENTO; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 25000 * LENTO }); };
    const poner = async (p, j, x, y, z) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 5000, invuln: 1e6, pm: y < -6 }); await pag(p, 'llega', ([x, z]) => Math.hypot(st.x - x, st.z - z) < 2, [x, z]); };
    const mata = () => { f().malos.forEach(e => { e.hp = 0; }); w.enemigos.splice(0, w.enemigos.length, ...w.enemigos.filter(e => e.hp > 0)); };
    const C = await A.evaluate(() => ({ S: SEN_, T: INT_.tablero, R: { ...CONFIG.ruben } })), Q = C.S.antena;
    await pag(A, 'E', () => useCur && useCur.txt.startsWith('MANTENER')); await A.evaluate(() => { red.med.maxima = 0; }); await A.keyboard.down('KeyE'); await hasta('conecta', () => f().fase === 3 && f().carga > 0.04); f().nOla = 9;
    const tope = setInterval(() => { f().carga = Math.min(f().carga, 0.5); }, 50); // que no termine mientras carga el otro navegador
    B = await abrir('', '#redUnirse', 'ingeniero'); await hasta('entra B', () => J(1) && J(1).st); mata(); await poner(B, J(1), Q.x - 3, Q.y + 0.1, Q.z - 4); await A.keyboard.up('KeyE'); await wait(300); await poner(A, J(0), Q.x - 1.5, Q.y + 0.1, Q.z); await A.keyboard.down('KeyE');
    await pag(B, 'B ve la antena', () => SEN.p.fase === 3 && SEN.g.templo && SEN.g.halo.visible); prueba('entraDespuesYLaVe', true, +f().carga.toFixed(2));
    await pag(B, 'B ve quién la sostiene', () => SEN.p.manos.size === 1 && [...SEN.poses.keys()].some(K => K !== CUERPO)); prueba('seVeQuienLaSostiene', !w.enemigos.some(e => e.sud), 1);
    clearInterval(tope); mata(); f().nOla = 9; f().carga = 0.97; await hasta('salió', () => f().agu > 0); await pag(B, 'B sabe que salió', () => SEN.p.agu > 0 && SEN.p.fase === 3); const limpia = setInterval(() => { if (f().fase === 3) mata(); }, 500); await hasta('pide más', () => f().agu > 11); const f0 = f().fase; await A.keyboard.up('KeyE'); await hasta('señal', () => f().fase === 4); clearInterval(limpia); prueba('terminaAlSoltarla', f0 === 3 && f().fin === 'suelta', f().fin); await pag(B, 'se oye', () => SEN.p.fase === 4 && _t.some(t => String(t).includes('repi'))); await pag(A, 'A también la oye', () => _t.some(t => String(t).includes('repi'))); prueba('seOyeEnLosDos', f().va.size === 2, f().va.size);
    // Kim se oye en las dos pantallas y se corta; la vuelta es tranquila: sin Elisa ni manada
    await hasta('kim', () => f().kim, 40000); for (const [n, p] of [['A', A], ['B', B]]) await pag(p, 'Kim en ' + n, () => _t.some(t => String(t).includes('Kim Balacera')) && _t.some(t => String(t).includes('desde la estación'))); prueba('kimEnLosDos', !f().eli && !f().malos.length, f().malos.length);
    await poner(A, J(0), 60, -6.8, -55); await hasta('A adentro', () => f().llego === 1); const f1 = f().fase; await poner(B, J(1), 61, -6.8, -56); await hasta('todos', () => f().fase === 5); prueba('esperaAlUltimo', f1 === 4 && !w.enemigos.some(e => e.sen), f1);
    const T = C.S.tren; await poner(A, J(0), T.x - 1, T.y + 0.05, T.z); await poner(B, J(1), T.x - 1, T.y + 0.05, T.z + 1); await pag(B, 'voto', () => !senVoto.hidden && useCur && useCur.alt); await B.keyboard.press('q'); await hasta('voto B', () => f().votos.size === 1); await pag(A, 'A vota', () => useCur && useCur.alt); await A.evaluate(() => useCur.fn()); await hasta('se sube', () => f().fase === 6); prueba('empateDecideElCreador', f().lleva === 'remedios', f().lleva);
    await pag(B, 'se ve arriba', () => SEN.g.cargas && SEN.g.cargas.remedios.position.y > -20 && SEN.g.cargas.herramientas.position.y < -21);
    const xp = await B.evaluate(() => xpTotal()); for (const [p, j, d] of [[A, J(0), 0], [B, J(1), 0.8]]) { await poner(p, j, C.T.x + d, C.T.y + 0.05, C.T.z + 1.3); await pag(p, 'colgar', () => useCur && useCur.txt.startsWith('COLGAR')); await p.evaluate(() => useCur.fn()); await wait(400); }
    await hasta('dos credenciales', () => f().cred.length === 2); await hasta('falta Rubén', () => f().fase === 7); const R = C.R;
    await poner(A, J(0), R.x - 1.7, R.y + 0.05, R.z - 0.6); await poner(B, J(1), R.x - 1.7, R.y + 0.05, R.z + 0.6); await pag(B, 'le cuentan', () => !senCuentaEl.hidden && useCur && useCur.alt); await B.keyboard.press('q'); await hasta('voto de B', () => f().votos.size === 1); await pag(A, 'A decide', () => useCur && useCur.alt); await A.evaluate(() => useCur.fn());
    await pag(B, 'la escena', () => SFI.t > 0 && _t.some(t => String(t).includes('tenía esto apagado'))); await pag(A, 'la escena en A', () => SFI.t > 0); const fin = await B.evaluate(xp => [SEN.p.fase, SEN.p.dice, SEN.p.cred.length, xpTotal() - xp, introNotaLista('grafitera'), SFI.k], xp); prueba('cierra', fin.join() === '8,cuenta,2,700,true,cuenta', fin);
  } catch (e) { fallas++; console.log('✗ redsen', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, SEN.p.fase, SEN.p.eli, _t.slice(-5)])); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
