// Segunda parte de tests/sudario.js (--red): dos navegadores en una partida creada con ?jefe=sudario, con el servidor real.
// Los dos tienen que ver lo mismo que el servidor: la noche, la acción, el lugar, las máscaras, a quién tiene agarrado y la muerte.
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos'); // con Maipú entero: en la escena chica fallaba a veces
module.exports = async dice => {
  const [PORT] = await puertosLibres(1, 22); process.env.PORT = String(PORT); delete process.env.SIN_ENEMIGOS;
  const { partidas } = require('../server'), url = `http://127.0.0.1:${PORT}/?vocacion&jefe=sudario`;
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const espera = ms => new Promise(r => setTimeout(r, ms)), hasta = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await espera(40); } return null; };
  const abrir = async (boton, voc, dir = url) => {
    const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
    await p.goto(dir); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { setQuality('bajo'); setRes(640, 360); });
    await p.evaluate(() => { window.tiroPega = (e, ...r) => { if (!e) return; redTiro('pistol', [0, 0, -1], {}); ZR.con = 'pistol'; ZR.punto = [e.x, e.y + 1.4, e.z]; hitEnemy(e, ...r); ZR.punto = null; }; }); /* el servidor solo acepta golpes que salen de un tiro */ await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar'); return p;
  };
  try {
    const A = await abrir('#redCrear', 'ingeniero'), B = await abrir('#redUnirse', 'medica', `http://127.0.0.1:${PORT}/?vocacion`), sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    for (const j of [ja, jb]) { j.caida = null; Object.assign(j.st, { inmovil: false, hp: 100, invuln: 1e9 }); }
    const E = await hasta(() => w.enemigos.find(e => e.sud)), a = E.sud;
    const ver = p => p.evaluate(() => { const e = sudarioVivo(); if (!e || !e.zm.K) return null; return { id: e.id, acc: e.sud.acc, masc: e.sud.masc, preso: e.sud.presoId, x: e.x, z: e.z, m0: e.zm.K.h.m0.scale.x, hora: CICLO.ahora(), noche: CICLO.en(CICLO.ahora()).noche }; });
    const va = await hasta(() => ver(A)), vb = await hasta(() => ver(B));
    dice('redLoVenLosDosDeNoche', { ok: !!va && !!vb && va.id === E.id && vb.id === E.id && va.noche > 0.9 && vb.noche > 0.9 && Math.abs(va.hora - vb.hora) < 0.1, a: va, b: vb });
    const calma = () => hasta(() => { if (a.acc === 'anda') { a.pausa = 99; a.salta = 99; return true; } });
    // cada ataque se ve en los dos, con su marca
    for (const j of [ja, jb]) j.st.invuln = 1e9;
    const pon = (j, d) => Object.assign(j.st, { x: E.x - Math.sin(E.g.rotation.y) * d, z: E.z - Math.cos(E.g.rotation.y) * d, y: 0.05, vx: 0, vz: 0, hp: 100 });
    const acciones = p => p.evaluate(() => { window._v = new Set(); const f = () => { const e = sudarioVivo(); if (e) { _v.add(e.sud.acc); if (ZA.lista.length) _v.add('marca'); } requestAnimationFrame(f); }; f(); });
    await acciones(A); await acciones(B);
    const fijo = setInterval(() => { pon(ja, 7); pon(jb, 8); }, 5); await calma(); await espera(150); a.pausa = 0; await hasta(() => a.acc === 'recupera' && ['grita', 'gira'].includes(a.antes), 30000); await espera(400); clearInterval(fijo);
    const vistos = []; for (const p of [A, B]) vistos.push(await p.evaluate(() => [..._v]));
    dice('redVenLosAtaques', { ok: vistos.every(v => v.includes('marca') && (v.includes('grita') || v.includes('gira'))), vistos });
    const junto = await hasta(async () => { const [m, n] = [await ver(A), await ver(B)]; return m && n && Math.hypot(m.x - E.x, m.z - E.z) < 1.5 && Math.hypot(n.x - E.x, n.z - E.z) < 1.5; }, 8000); dice('redMismoLugar', { ok: !!junto });
    // agarra a A: B lo ve, y B lo suelta pegándole a los bracitos
    ja.st.invuln = 0; let preso = null;
    for (let k = 0; k < 4 && !preso; k++) { await calma(); const q = setInterval(() => { if (!a.preso) { pon(ja, 8); pon(jb, 9); jb.st.x += 9; ja.st.invuln = 0; ja.st.hp = 100; } }, 5); a.ult = ''; a.pausa = 0; await hasta(() => a.acc !== 'anda', 6000); preso = await hasta(() => a.preso && (a.acc === 'arrastra' || a.acc === 'traga'), 1600); clearInterval(q); }
    if (preso) a.preso.st.invuln = 1e9; const quien = a.preso === ja ? [A, ja, B, jb] : [B, jb, A, ja];
    const loVe = preso && await hasta(async () => (await ver(quien[2])).preso === quien[1].id && (await ver(quien[0])).preso === quien[1].id, 2500);
    let suelto = false; if (preso) { await hasta(() => a.acc === 'traga', 2000); a.brazo = E.max * 0.011; const q = setInterval(() => { Object.assign(quien[3].st, { x: E.x - Math.sin(E.g.rotation.y) * 7, z: E.z - Math.cos(E.g.rotation.y) * 7, y: 0.05 }); }, 5); await espera(250);
      for (let k = 0; k < 6 && a.acc === 'traga'; k++) { await quien[2].evaluate(() => tiroPega(sudarioVivo(), 30, 0, 1, 4, 0.1, players[0], 3)); await espera(180); } suelto = a.acc === 'duele'; clearInterval(q); }
    dice('redAgarraYElOtroLoSuelta', { ok: !!preso && !!loVe && suelto, preso: !!preso, loVe: !!loVe, suelto, acc: a.acc });
    for (const j of [ja, jb]) j.st.invuln = 1e9;
    // una máscara menos en los dos
    await calma(); a.mv[0] = 1; { const q = setInterval(() => pon(ja, 9), 5); await espera(300); for (let k = 0; k < 6 && a.masc & 1; k++) { await A.evaluate(() => tiroPega(sudarioVivo(), 30, 0, 1, 4, 0.1, players[0], 10)); await espera(180); } clearInterval(q); }
    const menos = await hasta(async () => { const [m, n] = [await ver(A), await ver(B)]; return m && n && !(m.masc & 1) && !(n.masc & 1) && m.m0 < 0.01 && n.m0 < 0.01; }, 4000); dice('redMascaraMenosEnLosDos', { ok: !(a.masc & 1) && !!menos });
    // se hunde y sale en otra parte: los dos lo siguen
    await calma(); const de = [E.x, E.z]; a.salta = 0; a.pausa = 99; Object.assign(ja.st, { x: 170, z: -180 }); Object.assign(jb.st, { x: 200, z: -120 }); await hasta(() => a.acc === 'surge', 12000); a.salta = 99;
    const alla = await hasta(async () => { const [m, n] = [await ver(A), await ver(B)]; return m && n && Math.hypot(m.x - E.x, m.z - E.z) < 1.5 && Math.hypot(n.x - E.x, n.z - E.z) < 1.5; }, 4000); dice('redReaparece', { ok: !!alla && Math.hypot(E.x - de[0], E.z - de[1]) > 20, salto: Math.round(Math.hypot(E.x - de[0], E.z - de[1])) });
    // muere para todos, con XP para los dos
    await calma(); const xp = [ja, jb].map(j => j.prog.lvl * 1e6 + j.prog.xp); const q = setInterval(() => { pon(ja, 8); pon(jb, 9); }, 5); await espera(300); E.hp = 1; await hasta(async () => { await A.evaluate(() => { const e = sudarioVivo(); if (e) tiroPega(e, 30, 0, 1, 4, 0.1, players[0], 2); }); await espera(150); return !w.enemigos.includes(E); }, 6000); clearInterval(q);
    const cae = await hasta(async () => (await A.evaluate(() => SUDV.caidos.length)) === 1 && (await B.evaluate(() => SUDV.caidos.length)) === 1, 4000), sube = [ja, jb].map((j, i) => j.prog.lvl * 1e6 + j.prog.xp > xp[i]);
    await espera(3500); dice('redMuereParaTodos', { ok: !!cae && sube.every(Boolean), cae, sube });
    const errs = [...A.errs, ...B.errs]; dice('redSinErrores', { ok: !errs.length, errs: errs.slice(0, 4) });
  } finally { await b.close(); }
};
