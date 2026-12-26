// Segunda parte de tests/ariete.js (--red): dos navegadores en una partida creada con ?jefe=ariete, con el servidor real.
// Los dos tienen que ver lo mismo que el servidor: acción, fase, tanques, lugar y muerte; y el servidor no le cree a quien dice pegarle a un tanque desde adelante.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('modelos');
module.exports = async dice => {
  const [PORT] = await puertosLibres(1, 21); process.env.PORT = String(PORT); delete process.env.SIN_ENEMIGOS;
  const { partidas } = require('../server'), url = `http://127.0.0.1:${PORT}/?vocacion&jefe=ariete`;
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const hasta = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await new Promise(r => setTimeout(r, 40)); } return null; };
  const abrir = async (boton, voc) => {
    const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
    await p.goto(url); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { setQuality('bajo'); setRes(640, 360); });
    await p.evaluate(() => { window.tiroPega = (e, ...r) => { if (!e) return; redTiro('pistol', [0, 0, -1], {}); ZR.con = 'pistol'; ZR.punto = [e.x, e.y + 1.4, e.z]; hitEnemy(e, ...r); ZR.punto = null; }; }); /* el servidor solo acepta golpes que salen de un tiro */ await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar'); return p;
  };
  try {
    const A = await abrir('#redCrear', 'ingeniero'), B = await abrir('#redUnirse', 'medica'), sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    for (const j of [ja, jb]) { j.caida = null; Object.assign(j.st, { inmovil: false, hp: 100, invuln: 1e9 }); } // el jefe pudo botar a A mientras B cargaba
    const E = await hasta(() => w.enemigos.find(e => e.ari)), a = E.ari, ver = p => p.evaluate(() => { const e = arieteVivo(); return e && e.zm.G ? { id: e.id, acc: e.ari.acc, fase: e.ari.fase, tq: e.ari.tq.map(v => v > 0), hueso: [e.zm.G.tqL.scale.x, e.zm.G.tqR.scale.x], x: e.x, z: e.z, hp: e.hp } : null; });
    const va = await hasta(() => ver(A)), vb = await hasta(() => ver(B));
    dice('redLoVenLosDos', { ok: !!va && !!vb && va.id === E.id && vb.id === E.id, servidor: E.id, a: va?.id, b: vb?.id });
    // cada acción que empieza en el servidor se ve en los dos
    const S = new Map(), V = [new Set(), new Set()], pegado = [[], []];
    await Promise.all([A, B].map(p => p.evaluate(() => { window._acc = []; window._peg = []; let n = -1, ta = Date.now(); const f = () => { const e = arieteVivo(), h = Date.now(); if (h - ta > 90) _peg.push([ta, h]); ta = h; if (e && e.ari.n !== n) { n = e.ari.n; _acc.push([n, e.ari.acc, e.ari.fase]); } requestAnimationFrame(f); }; f(); })));
    const anota = setInterval(() => S.has(a.n + a.acc) || S.set(a.n + a.acc, Date.now()), 10); E.hp = E.max * 0.59;
    await hasta(() => a.fase === 2 && S.size > 14, 30000); clearInterval(anota);
    await hasta(async () => (await ver(A)).fase === 2 && (await ver(B)).fase === 2, 3000);
    for (const [i, p] of [A, B].entries()) for (const [n, acc] of await p.evaluate(() => _acc)) V[i].add(n + acc);
    for (const [i, p] of [A, B].entries()) pegado[i] = await p.evaluate(() => _peg);
    // lo que empezó mientras ese navegador estaba pegado (cuadro de más de 90 ms) no cuenta: no tuvo cuadro para verlo
    const justas = pegado.map(g => [...S].filter(([, t]) => !g.some(([x, y]) => t > x - 250 && t < y + 50)).map(([k]) => k)), en = V.map((q, i) => justas[i].filter(k => q.has(k)).length / justas[i].length), fb = [(await ver(A)).fase, (await ver(B)).fase];
    dice('redMismasAccionesYFase', { ok: en.every(q => q > 0.7) && V.every(q => [...q].every(k => S.has(k) || +k.match(/\d+/)[0] <= parseInt([...S.keys()][0]) || +k.match(/\d+/)[0] >= a.n - 1)) && fb.every(f => f === 2), vistas: en.map(q => +q.toFixed(2)), de: justas.map(j => j.length), fases: fb });
    // posición: quieto, los tres coinciden
    const q = await hasta(async () => { if (!['recupera', 'anda', 'aturdido', 'furia'].includes(a.acc)) return 0; const [m, n] = [await ver(A), await ver(B)]; return m && n && Math.hypot(m.x - E.x, m.z - E.z) < 1.6 && Math.hypot(n.x - E.x, n.z - E.z) < 1.6 && [m, n]; });
    dice('redMismoLugar', { ok: !!q });
    // lo que se mueve aparte (hojas de la frente, cara, sacos, tope…) llegó con su hueso y con vértices que pesan en él, entre lo duro y la carne
    const hu = await A.evaluate(() => { const n = {}; for (const g of [TRAJE.piezas[ARI_CLAVE], ariCarne]) { const H = g.userData.huesos, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array; for (let i = 0; i < I.length; i++) if (W[i]) n[H[I[i]]] = (n[H[I[i]]] || 0) + 1; } return n; }); dice('huesosPropios', { ok: ['tqL', 'tqR', 'tope', 'vast', 'ptaL', 'ptaR', 'x_c0', 'lonaL0'].every(k => hu[k] > 20), hu });
    // agarre: los dos ven a A en el puño, sin tirones en su propia pantalla, y después sale volando
    const quieta = () => hasta(() => ['anda', 'recupera'].includes(a.acc));
    await quieta(); a.pausa = 99; { const pone = setInterval(() => Object.assign(ja.st, { x: E.x - Math.sin(E.g.rotation.y) * 3.1, z: E.z - Math.cos(E.g.rotation.y) * 3.1, y: 0.05, vx: 0, vz: 0 }), 5); await new Promise(q => setTimeout(q, 700)); clearInterval(pone); await quieta(); } a.acc = 'sostiene'; a.antes = 'agarre'; a.t = 0; a.n++; a.preso = ja; a.y0 = 0; a.tira = undefined; ja.st.invuln = 1e9;
    await A.evaluate(() => { window._p = []; let t0 = performance.now(), ta = t0, px, py, pz; const f = () => { if (performance.now() - t0 < 1500) requestAnimationFrame(f); const e = arieteVivo(), q = player.position; const h = performance.now(); _p.push([q.y, px === undefined ? 0 : Math.hypot(q.x - px, q.y - py, q.z - pz) / Math.max(0.016, (h - ta) / 1000), e.ari.acc, Math.round(h - ta)]); ta = h; px = q.x; py = q.y; pz = q.z; }; f(); });
    const alto = await hasta(async () => await B.evaluate(id => { const o = otros.get(id); return o && o.pos.y > 1.5 ? +o.pos.y.toFixed(2) : 0; }, ja.id), 2500);
    await new Promise(r => setTimeout(r, 1600)); const ag = await A.evaluate(() => _p), lejos2 = Math.hypot(ja.st.x - E.x, ja.st.z - E.z);
    dice('redAgarre', { ok: !!alto && Math.max(...ag.map(q => q[0])) > 2 && ag.some(q => q[2] === 'sostiene') && lejos2 > 5 && Math.max(...ag.map(q => q[1])) < 120, loVeB: alto, loVeA: +Math.max(...ag.map(q => q[0])).toFixed(2), cuadroMs: Math.max(...ag.map(q => q[3])), mayorVelocidad: +Math.max(...ag.map(q => q[1])).toFixed(2), cae_a: +lejos2.toFixed(1) });
    // salto: los dos lo ven subir y caer donde el servidor dice
    await quieta(); a.fase = 2; E.hp = E.max * 0.55; a.pausa = 0; a.saltoT = 0; Object.assign(ja.st, { x: E.x + 21, z: E.z, y: 0.05, vx: 0, vz: 0, agT: 0 }); Object.assign(jb.st, { x: E.x + 21, z: E.z + 3, y: 0.05 });
    const vuelo = p => p.evaluate(() => new Promise(r => { let m = 0; const t = performance.now(), f = () => { const e = arieteVivo(); m = Math.max(m, e ? e.g.position.y : 0); if (m > 2.5 || performance.now() - t > 25000) r(+m.toFixed(1)); else requestAnimationFrame(f); }; f(); }));
    let giro = 0; // si a ese lado no hay dónde caer, se prueba otro
    const fuerza = setInterval(() => { if (a.acc === 'anda') { a.saltoT = 0; a.ult = 'embestida'; } else if (a.acc === 'recupera' && a.t < 0.02) { giro += 0.8; for (const j of [ja, jb]) Object.assign(j.st, { x: E.x + Math.cos(giro) * 21, z: E.z + Math.sin(giro) * 21, y: 0.05 }); } }, 5), su = await Promise.all([vuelo(A), vuelo(B)]); clearInterval(fuerza);
    await hasta(() => !E.air && a.acc !== 'vuela', 5000); const junto = await hasta(async () => { const [m, n] = [await ver(A), await ver(B)]; return m && n && Math.hypot(m.x - E.x, m.z - E.z) < 2 && Math.hypot(n.x - E.x, n.z - E.z) < 2; }, 6000);
    dice('redSalto', { ok: su.every(v => v >= 2.5) && !!junto, su, junto });
    // A le rompe un tanque por la espalda; desde adelante el servidor no lo acepta
    const detras = k => { const s = Math.sin(E.g.rotation.y), c = Math.cos(E.g.rotation.y); Object.assign(ja.st, { x: E.x + s * 4 * k, z: E.z + c * 4 * k, y: 0.05, vx: 0, vz: 0 }); }, pega = () => A.evaluate(() => tiroPega(arieteVivo(), 30, 0, 1, 4, 0.1, players[0], 2));
    a.tq[0] = 20; let mentira = true;
    for (let i = 0; i < 5; i++) { await hasta(() => a.acc === 'anda'); const fijo = setInterval(() => { detras(-1); }, 5); await pega(); await new Promise(r => setTimeout(r, 250)); clearInterval(fijo); if (a.tq[0] <= 0) mentira = false; }
    await hasta(async () => { const fijo = setInterval(() => detras(1), 5); await pega(); await new Promise(r => setTimeout(r, 250)); clearInterval(fijo); return a.tq[0] <= 0; });
    const roto = await hasta(async () => { const m = await ver(A), n = await ver(B); return !m.tq[0] && !n.tq[0] && m.tq[1] && n.tq[1] && m.hueso[0] < 0.01 && n.hueso[0] < 0.01 && [m.tq, n.tq]; }, 5000);
    dice('redTanqueRotoEnLosDos', { ok: mentira && a.tq[0] === 0 && !!roto, desdeAdelanteNo: mentira, servidor: a.tq.map(v => v > 0), roto });
    // muere para todos, con XP para los dos
    const xp = [ja, jb].map(j => j.prog.lvl * 1e6 + j.prog.xp); Object.assign(jb.st, { x: E.x + 12, z: E.z, y: 0.05 }); E.hp = 1; const fijo = setInterval(() => detras(1), 5); await hasta(async () => { await pega(); return !w.enemigos.includes(E); }); clearInterval(fijo);
    const cae = await hasta(async () => (await A.evaluate(() => ARI_CAIDOS.length)) === 1 && (await B.evaluate(() => ARI_CAIDOS.length)) === 1, 4000), sube = [ja, jb].map((j, i) => j.prog.lvl * 1e6 + j.prog.xp > xp[i]);
    dice('redMuereParaTodos', { ok: !!cae && sube.every(Boolean), cae, sube });
    const errs = [...A.errs, ...B.errs]; dice('redSinErrores', { ok: !errs.length, errs: errs.slice(0, 4) });
  } finally { await b.close(); }
};
