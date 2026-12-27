// Los encargos en red con dos navegadores, el servidor real y el Maipú real: uno busca, el otro toma, cualquiera entrega y los dos cobran; el bidón y la corriente se ven igual en los dos.
// Uso: node tests/red-encargos.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/encargos.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redenc.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 40000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
(async () => {
  const [PORT] = await puertosLibres(1, 37); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`;
    const pagina = async () => { const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); await p.goto(url + '?vocacion&prueba=real&intro=no', { waitUntil: 'commit', timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._dicho = []; window._toasts = []; const T = toast; toast = (t, ...a) => { _toasts.push(t); return T(t, ...a); }; const g = radio; radio = (t, ...a) => { _dicho.push(t); return g(t, ...a); }; }); return p; };
    const entra = async (p, boton) => { await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`); await p.click('#elige .medica'); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 90000 }); if (boton === '#redCrear') await p.click('#invitaCerrar'); };
    const [A, B] = await Promise.all([pagina(), pagina()]); await entra(A, '#redCrear'); await entra(B, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, q = await A.evaluate(() => ENC_.lista.medica[0]), b2 = await A.evaluate(() => ENC_.lista.mecanico[0]), t3 = await A.evaluate(() => ({ x: 84, y: 0.2, z: 133 })), OFIS = await A.evaluate(() => OFI_), xp = j => j.prog.lvl * 1e6 + j.prog.xp, x0 = [xp(ja), xp(jb)];
    const va = (j, s) => { j.cola.length = 0; Object.assign(j.st, { x: s.x, y: s.y + 0.1, z: s.z, vx: 0, vy: 0, vz: 0, pm: false, hp: 1e5 }); };
    const usa = async (p, txt) => { await hasta('usar ' + txt, () => p.evaluate(t => !!useCur && useCur.txt === t && (doUse(), true), txt)); }, lee = (p, t) => p.evaluate(s => _dicho.includes(s), t);
    w.alijo.gente.push('medica', 'mecanico'); w.alijo.rev = (w.alijo.rev || 0) + 1; const E = w.mis.enca, pm = (j, o) => { va(j, OFIS[o]); j.st.pm = true; };
    // el de Catalina: uno mira, el otro toma y el primero entrega
    va(ja, q.deja); await usa(A, q.deja.nombre); await hasta('ya se sabe', () => E.medica.k.v === 1); for (const p of [A, B]) await hasta('se ve en los dos', () => p.evaluate(() => ENCV.p.medica.k?.v === 1));
    va(jb, q.iba); await usa(B, q.iba.nombre); await hasta('está todo', () => E.medica.f === 1); for (const p of [A, B]) await hasta('lo oyen los dos', () => lee(p, q.halla));
    await hasta('A sabe que está todo', () => A.evaluate(() => ENCV.p.medica.f === 1)); pm(ja, 'medica'); await usa(A, 'HABLAR CON CATALINA'); await hasta('cumplido el de Catalina', () => w.alijo.enc.medica === 1); for (const p of [A, B]) await hasta('el final, en los dos', () => p.evaluate(() => _toasts.some(t => /ENCARGO CUMPLIDO · CATALINA/.test(t))));
    prueba('entreDos', xp(ja) > x0[0] && xp(jb) > x0[1] && !E.medica.f, { enc: w.alijo.enc });
    // el bidón: lo lleva uno, el otro ve quién y cuánto queda
    va(jb, b2.deja); await hasta('cerca', () => B.evaluate(() => !!useCur && /BIDÓN/.test(useCur.txt) && (doUse(), true))); await hasta('en las manos', () => E.mecanico.k.e === 1);
    await hasta('lo ven', async () => await B.evaluate(() => ENCV.p.mecanico.k.j === 0 && pzLleva(players[0])?.nombre === 'EL BIDÓN') && await A.evaluate(id => ENCV.p.mecanico.k.j === id, jb.id));
    E.mecanico.k.l = 0.8; await hasta('el nivel viaja', async () => { for (const p of [A, B]) if (!await p.evaluate(() => ENCV.p.mecanico.k.l === 0.8)) return false; return true; }); pm(jb, 'mecanico'); await usa(B, 'HABLAR CON NACHO'); await hasta('cumplido el de Nacho', () => w.alijo.enc.mecanico === 1);
    await hasta('el alijo llega a A', () => A.evaluate(() => ciclo.alijo.enc?.mecanico === 1)); const g = await A.evaluate(() => { cicloGuardar(); return redGuardado().alijo.enc; }); prueba('bidon', g.medica === 1 && g.mecanico === 1 && w.alijo.stock.bencina === 1, { g });
    // el siguiente: la corriente se ve igual en los dos
    va(ja, t3); va(jb, t3); const luz = []; for (let i = 0; i < 12; i++) { const ve = p => p.evaluate(() => ENCV.p.mecanico.k.v?.join('')), a = await ve(A), b = await ve(B), c = await ve(A); luz.push([a, b, b === c ? b : a].join('=')); await wait(250); }
    prueba('corriente', luz.filter(l => { const [, b, c] = l.split('='); return b && b === c; }).length >= 9 && new Set(luz).size > 2, luz);
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++;  console.log(`✗ redenc en "${paso}": ${(e.stack || e.message).slice(0, 700)}`); }
  finally { await b?.close(); }
  console.log(fallas ? `${fallas} prueba(s) de encargos en red fallaron` : 'encargos en red OK'); process.exit(fallas ? 1 : 0);
})();
