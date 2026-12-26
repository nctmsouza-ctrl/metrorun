// El final de la torre médica en la partida en red: dos navegadores con el servidor real; uno afirma la cortina y el otro cruza la tranca. No saca fotos.
// Uso: node tests/red-puerta.js   (parte de npm run test:lento). Las reglas se prueban en tests/torre-puerta.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redpta.${nombre} ${JSON.stringify(det)}`); };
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
    A = await abrir('', '#redCrear', 'medica');
    const sala = [...partidas.salas.values()][0], w = sala.mundo, t = () => w.mis.torre, f = () => t().pta, J = i => sala.jugadores[i];
    const hasta = async (n, q, t = 40000) => { paso = n; const fin = Date.now() + t; while (!await q()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const pag = (p, n, q, a) => { paso = n; return p.waitForFunction(q, a, { timeout: 40000 }); };
    const poner = async (p, j, q) => { j.cola.length = 0; Object.assign(j.st, { ...q, y: 0.17, vx: 0, vy: 0, vz: 0, hp: 5000, invuln: 1e6, pm: false }); await pag(p, 'llega', q => Math.hypot(st.x - q.x, st.z - q.z) < 1.2, q); };
    B = await abrir('', '#redUnirse', 'ingeniero'); await hasta('entra B', () => J(1) && J(1).st); await wait(500);
    const Q = await A.evaluate(() => JSON.parse(JSON.stringify(PTA_Q))), empuja = () => A.evaluate(() => ptaEmpuja(AVZ.a.pta));
    await hasta('sin intro', () => { w.mis.intro.on = false; return true; }); Object.assign(t(), { fase: 2, vencido: true, asc: 'abre' }); f().f = 1;
    await poner(A, J(0), Q.baja); await poner(B, J(1), await A.evaluate(() => ptaP(2.2, -4)));
    await pag(A, 'E cadena', () => useCur && useCur.txt.startsWith('MANTENER · COLGARSE')); await A.keyboard.down('KeyE'); await pag(B, 've colgarse', () => { const o = [...otros.values()][0]; return AVZ.a.pta.at.get([...otros.keys()][0]) === 'baja' && o.K.gesto; });
    await hasta('cerrada', () => f().f === 2); await A.keyboard.up('KeyE'); await pag(B, 'cortina en B', () => AVZ.a.pta.f === 2 && PTA_CAJAS.cor[0].y0 === 0); prueba('cerrada', t().accesos[1].vida > 0, t().accesos.map(c => c.vida));
    // A afirma y B trae la tranca y la cruza, aunque golpeen
    f().gol = 6; await poner(A, J(0), Q.afirma); await pag(A, 'E afirma', () => useCur && useCur.txt.startsWith('MANTENER · AFIRMARLA')); await A.keyboard.down('KeyE'); await hasta('afirma', () => f().at.get(J(0).id) === 'afirma');
    await poner(B, J(1), Q.tranca); await pag(B, 'E tranca', () => useCur && useCur.txt.startsWith('SACAR LA TRANCA')); await B.keyboard.press('e'); await hasta('lleva', () => t().cargas.get(J(1).id) === 'tranca');
    await pag(A, 'la ve en sus manos', () => { const o = [...otros.values()][0]; return o.tranca && o.K.bulto === o.tranca; }); await pag(B, 'en las suyas', () => AVZ.enManos === PTAV.manos);
    await poner(B, J(1), Q.pone); await pag(B, 'E cruza', () => useCur && useCur.txt.startsWith('MANTENER · CRUZAR')); await B.keyboard.down('KeyE'); await hasta('pone', () => f().at.get(J(1).id) === 'pone'); f().quedan = 1; f().gol = 0.05;
    await hasta('puesta', () => f().tranca); await B.keyboard.up('KeyE'); prueba('conAlguienAfirmandoNoSeCae', !t().cargas.size && f().cede === 0 && f().n > 0, [f().cede, f().n]);
    await pag(B, 'golpe en B', () => _t.some(x => /TRANCA ENTRÓ/.test(x))); await A.keyboard.up('KeyE'); await hasta('suelta', () => !f().at.size);
    f().maq = 0.97; f().gol = 20; await poner(B, J(1), await A.evaluate(() => ptaP(1.9, -3.6))); await pag(A, 'máquina en A', () => AVZ.a.pta.maq > 0.96); await poner(A, J(0), await empuja());
    await pag(A, 'E empuja', () => useCur && useCur.txt.startsWith('MANTENER Y CAMINAR')); await A.keyboard.down('KeyE'); await hasta('queda', () => f().f === 3); await A.keyboard.up('KeyE');
    await poner(B, J(1), Q.radio); await pag(B, 'E radio', () => useCur && useCur.txt.startsWith('RECOGER')); const xp = await A.evaluate(() => xpTotal()); await B.keyboard.press('e'); await hasta('ganada', () => f().f === 4);
    await pag(A, 'gana A', () => avzGanada(AVZ.a) && _t.some(x => /GANADA|es de ustedes/.test(x))); await wait(600); const fin = await A.evaluate(xp => [xpTotal() - xp > 100, inSafe(AVZ.C.x, AVZ.C.z), avzVota(AVZ.a), PTAV.poses.size, !!CUERPO.gesto], xp); prueba('gananLosDos', fin.join() === 'true,true,true,0,false', fin);
  } catch (e) { fallas++; console.log('✗ redpta', paso, e.message.split('\n')[0]); for (const p of [A, B]) try { console.log(await p.evaluate(() => [escenas.current, st.x, st.y, st.z, useCur && useCur.txt, AVZ.a.fase, AVZ.a.pta.f, _t.slice(-5)])); } catch (_) {} }
  prueba('sinErrores', !errs.length, errs.slice(0, 5));
  if (b) await b.close(); process.exit(fallas ? 1 : 0);
})();
