// Montarse en El Ahogado de a dos: dos navegadores y el servidor real. Suben con las teclas, los dos se ven arriba, el golpe llega a la bomba y el corcoveo bota al que no se aferra.
// Uso: node tests/red-montar.js   (parte de npm run red). No saca fotos.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('modelos');
let fallas = 0;
const montaLocalDe = (e, s) => { const c = Math.cos(e.g.rotation.y), n = Math.sin(e.g.rotation.y), x = s.x - e.x, z = s.z - e.z; return [x * c - z * n, x * n + z * c]; };
const dice = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} montared.${nombre} ${JSON.stringify(det)}`); };
const hasta = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await new Promise(r => setTimeout(r, 40)); } return null; };
(async () => {
  const [PORT] = await puertosLibres(1, 31); process.env.PORT = String(PORT); delete process.env.SIN_ENEMIGOS;
  const { partidas } = require('../server'), url = `http://127.0.0.1:${PORT}/?vocacion&jefe=ahogado`; let b;
  try {
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding'] });
    const abrir = async (boton, voc) => {
      const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); p.setDefaultTimeout(120000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text().slice(0, 200)); });
      if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; renderPost = () => {}; } catch (e) { return setTimeout(f, 20); } }; f(); }); // sin tarjeta de video, sin dibujar
      await p.goto(url, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando')); await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
      await p.evaluate(s => document.querySelector(s).click(), boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
      await p.evaluate(s => document.querySelector(s).click(), '#elige .' + voc); await p.evaluate(() => $('eligeEntrar').click()); await p.waitForFunction(() => enRed); if (boton === '#redCrear') await p.evaluate(() => $('invitaCerrar').click()); return p;
    };
    const A = await abrir('#redCrear', 'atleta'), B = await abrir('#redUnirse', 'medica'), sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    const E = await hasta(() => w.enemigos.find(e => e.aho)), a = E.aho, vivos = () => { for (const j of [ja, jb]) Object.assign(j.st, { hp: 100, inmovil: false }); };
    const calma = () => { vivos(); a.pausa = 99; a.cambia = 99; a.monT = 99; if (!['anda', 'sacude', 'manoI', 'manoD'].includes(a.acc)) { a.acc = 'anda'; a.t = 0; a.n++; } }, fija = setInterval(calma, 10);
    for (const p of [A, B]) { await p.waitForFunction(() => enemies.some(e => e.aho && e.zm.K)); await p.evaluate(() => { window.T = {}; const g = readInput; readInput = () => Object.assign(g(), window.T); window.EA = () => enemies.find(e => e.aho); }); }
    // cada uno por su lado de la cola, con la tecla de usar
    const sube = async (p, j, x) => { const ya = () => a.mon && a.mon.some(m => m.j === j); const pone = setInterval(() => { if (ya() || j.st.agT > 0) return; const g = E.g.rotation.y, c = Math.cos(g), s = Math.sin(g); Object.assign(j.st, { x: E.x + x * c + 4.5 * s, z: E.z - x * s + 4.5 * c, y: E.y, vx: 0, vy: 0, vz: 0 }); }, 5);
      const pista = await p.waitForFunction(() => useCur && useCur.monta, null, { timeout: 15000, polling: 30 }).then(() => p.evaluate(() => hintEl.textContent), () => null); await p.evaluate(() => { doUse(); }); const ok = await hasta(ya, 5000); clearInterval(pone); return [!!ok, pista]; };
    const sa = await sube(A, ja, -1.6), sb = await sube(B, jb, 1.6); dice('subenLosDos', sa[0] && sb[0] && a.mon.length === 2, [sa, sb]);
    await hasta(() => a.mon.length === 2 && a.mon.every(m => m.t > 1.4), 6000);
    const ve = p => p.evaluate(() => { const e = EA(), K = [CUERPO, ...[...otros.values()].map(o => o.K)]; return K.map(k => { const q = k.hips.getWorldPosition(new THREE.Vector3()); return [montaEn(k), +(q.y - e.y).toFixed(2), +Math.hypot(q.x - e.x, q.z - e.z).toFixed(2), k.arma]; }); });
    const v = await hasta(async () => { const r = [await ve(A), await ve(B)]; return r.every(L => L.length === 2 && L.every(q => q[0] && q[1] > 2.8 && q[1] < 4.6 && q[2] < 4 && q[3] === 'tubo')) && r; }, 8000); dice('losDosSeVenArriba', !!v, v || [await ve(A), await ve(B)]);
    // sin saltos: en el PC propio el cuerpo va pegado a la criatura
    await A.evaluate(() => { window.S = 0; let n = 0, u; const q = new THREE.Vector3(), h = new THREE.Vector3(), f = () => { const e = EA(); CUERPO.hips.getWorldPosition(q); e.zm.K.h.chest.getWorldPosition(h); const d = q.distanceTo(h); if (u !== undefined && monVe) S = Math.max(S, Math.abs(d - u)); u = d; if (++n < 200) requestAnimationFrame(f); }; f(); });
    const bv = a.bv; await A.evaluate(() => { T.s1 = true; }); const pega = await hasta(() => a.bv < bv - 90, 9000); await A.evaluate(() => { T.s1 = false; });
    const n = a.mon.find(m => m.j === ja)?.n; dice('golpeaLaBomba', !!pega && n >= 2, { de: bv, a: a.bv, n }); dice('sinSaltos', await A.evaluate(() => S) < 0.35, await A.evaluate(() => S));
    dice('elOtroVeElGolpe', !!await hasta(() => B.evaluate(n => EA().aho.mon.some(m => m.id !== red.id && m.n >= n), n), 3000), n);
    // corcoveo: A se aferra, B no
    await A.evaluate(() => { T.sprintHeld = true; }); await new Promise(r => setTimeout(r, 500)); a.acc = 'sacude'; a.t = 0; a.n++; a.monN = 1;
    const cae = await hasta(() => !a.mon.some(m => m.j === jb), 6000), alto = jb.st.y - E.y; await hasta(() => a.acc !== 'sacude', 6000);
    dice('botaSoloAlQueNoSeAferra', !!cae && a.mon.some(m => m.j === ja) && ja.st.sta < 95, { cae, alto, arriba: a.mon.length, sta: ja.st.sta });
    dice('pisaSinTrabarse', !!await hasta(async () => await B.evaluate(() => !monVe && st.onGround && !(st.agT > 0) && !MONV.has(CUERPO)), 6000), await B.evaluate(() => [st.y, st.agT, MONV.size]));
    // la mano: con la tecla se cambia de lado y no lo agarra; si se queda, lo lanza adelante. Los dos ven lo mismo
    await A.evaluate(() => { T.sprintHeld = false; }); const lado = () => a.mon.find(m => m.j === ja)?.l, otro = f => B.evaluate(f), l = lado(), mano = () => { a.acc = lado() > 0 ? 'manoD' : 'manoI'; a.t = 0; a.n++; a.monN = 1; a.toma = false; };
    mano(); await hasta(() => a.t > 0.3, 3000); await A.evaluate(x => { T.ix = x; }, -l); const cruza = await hasta(() => lado() === -l, 3000); await A.evaluate(() => { T.ix = 0; });
    const veB = await hasta(() => otro(() => EA().aho.mon.find(m => m.id !== red.id)?.l).then(q => q === -l), 3000); await hasta(() => a.acc === 'anda', 6000); dice('seCambiaDeLado', !!cruza && !!veB && lado() === -l, { l, cruza, veB, sigue: a.mon.length });
    const hp = () => ja.st.hp; mano(); const gA = await hasta(() => A.evaluate(() => monVe && monVe.m.f === 2), 5000), gB = await hasta(() => otro(() => EA().aho.mon.some(m => m.f === 2)), 1500), suelta = await hasta(() => !a.mon.length && hp() > 0, 3000);
    const [lx, lz] = montaLocalDe(E, ja.st); dice('laManoLoLanza', !!gA && !!gB && !!suelta && lz < -1, { gA, gB, suelta, lx, lz }); await hasta(() => a.acc === 'anda', 6000);
    dice('caeYPisa', !!await hasta(() => A.evaluate(() => !monVe && st.onGround && !(st.agT > 0) && !MONV.has(CUERPO)), 6000), 0); ja.st.monE = 0; dice('vuelveASubir', (await sube(A, ja, -1.6))[0], 0); await hasta(() => a.mon.length && a.mon[0].t > 1.4, 5000);
    await A.evaluate(() => { T.sprintHeld = false; T.jumpPressed = true; }); const baja = await hasta(() => !a.mon.length, 3000); await A.evaluate(() => { T = {}; }); dice('saltaYSeBaja', !!baja && !!await hasta(() => A.evaluate(() => !monVe && st.onGround), 5000), !!baja);
    clearInterval(fija); dice('errores', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].slice(0, 4));
  } catch (e) { fallas++; console.log('✗ montared ' + e.message); }
  if (b) await b.close(); console.log(fallas ? 'FALLÓ: ' + fallas : 'TODO OK'); process.exit(fallas ? 1 : 0);
})();
