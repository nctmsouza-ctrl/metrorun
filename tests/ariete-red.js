// Segunda parte de tests/ariete.js (--red): dos navegadores en una partida creada con ?jefe=ariete, con el servidor real.
// Los dos tienen que ver lo mismo que el servidor: acción, fase, tanques, lugar y muerte; y el servidor no le cree a quien dice pegarle a un tanque desde adelante.
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
module.exports = async dice => {
  const [PORT] = await puertosLibres(1, 21); process.env.PORT = String(PORT); delete process.env.SIN_ENEMIGOS;
  const { partidas } = require('../server'), url = `http://127.0.0.1:${PORT}/?jefe=ariete`;
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const hasta = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await new Promise(r => setTimeout(r, 40)); } return null; };
  const abrir = async (boton, voc) => {
    const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
    await p.goto(url); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { setQuality('bajo'); setRes(640, 360); });
    await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', `127.0.0.1:${PORT}`);
    await p.click('#elige .' + voc); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 60000 }); if (boton === '#redCrear') await p.click('#invitaCerrar'); return p;
  };
  try {
    const A = await abrir('#redCrear', 'ingeniero'), B = await abrir('#redUnirse', 'medica'), sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    for (const j of [ja, jb]) { j.caida = null; Object.assign(j.st, { inmovil: false, hp: 100, invuln: 1e9 }); } // el jefe pudo botar a A mientras B cargaba
    const E = await hasta(() => w.enemigos.find(e => e.ari)), a = E.ari, ver = p => p.evaluate(() => { const e = arieteVivo(); return e && e.zm.G ? { id: e.id, acc: e.ari.acc, fase: e.ari.fase, tq: e.ari.tq.map(v => v > 0), hueso: [e.zm.G.tqL.scale.x, e.zm.G.tqR.scale.x], x: e.x, z: e.z, hp: e.hp } : null; });
    const va = await hasta(() => ver(A)), vb = await hasta(() => ver(B));
    dice('redLoVenLosDos', { ok: !!va && !!vb && va.id === E.id && vb.id === E.id, servidor: E.id, a: va?.id, b: vb?.id });
    // cada acción que empieza en el servidor se ve en los dos
    const S = new Set(), V = [new Set(), new Set()]; let lejos = 0;
    await Promise.all([A, B].map(p => p.evaluate(() => { window._acc = []; let n = -1; const f = () => { const e = arieteVivo(); if (e && e.ari.n !== n) { n = e.ari.n; _acc.push([n, e.ari.acc, e.ari.fase]); } requestAnimationFrame(f); }; f(); })));
    const anota = setInterval(() => S.add(a.n + a.acc), 10); E.hp = E.max * 0.59;
    await hasta(() => a.fase === 2 && [...S].length > 14, 30000); clearInterval(anota);
    await hasta(async () => (await ver(A)).fase === 2 && (await ver(B)).fase === 2, 3000);
    for (const [i, p] of [A, B].entries()) for (const [n, acc] of await p.evaluate(() => _acc)) V[i].add(n + acc);
    const en = V.map(q => [...S].filter(k => q.has(k)).length / S.size), fb = [(await ver(A)).fase, (await ver(B)).fase];
    dice('redMismasAccionesYFase', { ok: en.every(q => q > 0.7) && V.every(q => [...q].every(k => S.has(k) || +k.match(/\d+/)[0] < 3 || +k.match(/\d+/)[0] >= a.n - 1)) && fb.every(f => f === 2), vistas: en.map(q => +q.toFixed(2)), de: S.size, fases: fb });
    // posición: quieto, los tres coinciden
    const q = await hasta(async () => { if (!['recupera', 'anda', 'aturdido', 'furia'].includes(a.acc)) return 0; const [m, n] = [await ver(A), await ver(B)]; return m && n && Math.hypot(m.x - E.x, m.z - E.z) < 1.6 && Math.hypot(n.x - E.x, n.z - E.z) < 1.6 && [m, n]; });
    dice('redMismoLugar', { ok: !!q });
    // A le rompe un tanque por la espalda; desde adelante el servidor no lo acepta
    const detras = k => { const s = Math.sin(E.g.rotation.y), c = Math.cos(E.g.rotation.y); Object.assign(ja.st, { x: E.x + s * 4 * k, z: E.z + c * 4 * k, y: 0.05, vx: 0, vz: 0 }); }, pega = () => A.evaluate(() => hitEnemy(arieteVivo(), 30, 0, 1, 4, 0.1, players[0], 2));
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
