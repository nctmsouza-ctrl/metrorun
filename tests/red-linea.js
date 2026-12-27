// «La línea» en la partida en red: dos navegadores con el servidor real; uno corta abajo y el otro une y sostiene arriba, hasta la luz. No saca fotos.
// Uso: node tests/red-linea.js   (parte de npm run test:lento). Las reglas se prueban en tests/linea.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redlin.${nombre} ${JSON.stringify(det)}`); };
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
    A = await abrir('&mision=linea', '#redCrear', 'medica');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, f = () => w.mis.linea, J = i => sala.jugadores[i], Q = { x: 2.2, y: 0.2, z: -69.8 };
    const hasta = async (n, q, t = 40000) => { paso = n; const fin = Date.now() + t; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 40000 }); };
    const poner = async (p, j, q) => { j.cola.length = 0; Object.assign(j.st, { ...q, vx: 0, vy: 0, vz: 0, hp: 5000, invuln: 1e6, pm: false }); await pag(p, 'llega', q => Math.hypot(st.x - q.x, st.z - q.z) < 1.2, q); };
    const limpia = () => w.enemigos.splice(0, w.enemigos.length, ...w.enemigos.filter(e => e.ten)), quita = setInterval(limpia, 300);
    B = await abrir('', '#redUnirse', 'ingeniero'); await hasta('entra B', () => J(1) && J(1).st); await wait(500);
    const E = await A.evaluate(() => [LIN_.empalmes[1], LIN_.puntas[2], LIN_.radio].map(q => ({ x: q.x, y: q.y + 0.05, z: q.z })));
    await poner(A, J(0), Q); await pag(A, 'Nacho', () => useCur && useCur.txt === 'HABLAR CON NACHO' && LIN.nac); await A.keyboard.press('e'); await hasta('parte', () => f().fase === 1);
    await pag(B, 'noche', () => LIN.p.fase === 1 && Math.abs(CICLO.ahora() - LIN_.hora) < 0.3); prueba('nochePareja', true, 1);
    // A corta y B une: la postura de cada uno se ve en la otra pantalla
    f().n = 1; await pag(A, 'E corta', () => useCur && useCur.txt.startsWith('MANTENER · CORTAR')); await A.keyboard.down('KeyE'); await hasta('A corta', () => f().mano === J(0).id);
    await poner(B, J(1), E[0]); await pag(B, 'E une', () => useCur && useCur.txt.startsWith('MANTENER · UNIR')); await B.keyboard.down('KeyE'); await hasta('B une', () => f().une.size === 1 && f().un[1] > 0.05);
    await pag(B, 've cortar', () => { const o = [...otros.values()][0]; return LIN.p.mano === [...otros.keys()][0] && o.K.gesto && o.K.gesto.que === 'corta' && CUERPO.gesto && CUERPO.gesto.que === 'une'; }); prueba('posturasCruzadas', true, 1);
    await hasta('unido', () => f().fase === 2, 60000); await B.keyboard.up('KeyE'); await hasta('viene', () => f().e); await pag(B, 'se ve', () => { const e = linTen(); return e && e.zm.K; }); prueba('sale', f().cortada, f().e.ten.acc);
    f().vencido = true; await hasta('sostiene', () => f().fase === 3 && f().e && f().e.ten.acc === 'sostiene', 60000);
    f().pu = [1, 1, 0]; await poner(B, J(1), E[1]); await pag(B, 'E hueco', () => useCur && useCur.txt.startsWith('MANTENER · EMPALMAR')); await B.keyboard.down('KeyE'); await hasta('B sostiene', () => f().at.get(J(1).id) === 2 && f().pu[2] > 0.03);
    await pag(A, 'A lo ve', () => { const o = [...otros.values()][0]; return LIN.p.at.get([...otros.keys()][0]) === 2 && o.K.gesto && o.K.gesto.que === 'une'; }); f().pu[2] = 0.97; await hasta('releva', () => f().fase === 4); await B.keyboard.up('KeyE'); await A.keyboard.up('KeyE');
    prueba('nachoNoSuelta', f().cortada, f().e && f().e.ten.acc);
    await poner(B, J(1), E[2]); await pag(B, 'radio', () => useCur && useCur.txt === 'ESCUCHAR SU RADIO'); await B.keyboard.press('e'); await hasta('oida', () => f().oida);
    await pag(A, 'decide', () => useCur && useCur.alt && useCur.txt.startsWith('DAR LA CORRIENTE')); const xp = await B.evaluate(() => xpTotal()); await A.keyboard.press('q'); await hasta('destino', () => f().fase >= 5);
    await pag(B, 'luz en B', () => LIN.luzT > 0.5 && GFU.uMaipu.value.w > 0); prueba('losDosVenLaLuz', f().destino === 'baja', f().destino);
    await hasta('hecha', () => f().fase === 6, 60000); await pag(B, 'cierra en B', () => LIN.p.fase === 6 && LIN.luzT === -1); const fin = await B.evaluate(xp => [LIN.p.fase, LIN.p.destino, xpTotal() - xp >= 700, LIN.luzT], xp); prueba('cierra', fin.join() === '6,baja,true,-1' && w.alijo.stock.cobre >= 6, fin);
    clearInterval(quita);
  } catch (e) { fallas++; console.log('✗ redlin', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, LIN.p.fase, LIN.p.mano, _t.slice(-5)])); } catch (_) {} }
  const manda = await A.evaluate(() => { const g = localStorage.getItem(GS.key); localStorage.setItem(GS.key, JSON.stringify({ v: 1, linea: { fase: 6, n: 3, destino: 'baja', oida: true } })); const r = [redGuardado().linea?.fase, MISR.linea === LIN.p]; localStorage.setItem(GS.key, g || ''); return r; }); prueba('loAvanzadoVaALaSala', manda[0] === 6 && manda[1], manda);
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
