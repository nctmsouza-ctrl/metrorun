// Metrorunners · tools/tester/misiones.js — el bot supremo recorre las misiones de la campaña y las cacerías, jugando solo, con el reloj acelerado.
// Uso: node tools/tester/misiones.js [--cual bombeo,linea,…] [--escala 3] [--minutos 25] [--dir carpeta] [--aa]
// Cada una parte en su atajo ?mision= y se juega con teclas. Morir no corta: vuelve y sigue. Se traba o un error de JavaScript sí es falla.
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), net = require('net');
const RAIZ = path.join(__dirname, '../..'), op = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const TODAS = ['bombeo', 'linea', 'elisa-porton', 'turno-aire', 'senal', 'caceria', 'caceria-ariete', 'caceria-tendido', 'caceria-sudario', 'caceria-horapunta'];
const CUAL = op('cual', TODAS.join(',')).split(',').filter(Boolean), K = +op('escala', 3), MIN = +op('minutos', 25), DIR = op('dir', path.join(RAIZ, 'tests/out/misiones')), AA = process.argv.includes('--aa');
const espera = ms => new Promise(r => setTimeout(r, ms)), puerto = () => new Promise(r => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const RELOJ = () => {
  const real = performance.now.bind(performance), d0 = Date.now(), t0 = real(), sT = setTimeout.bind(window), cT = clearTimeout.bind(window), sI = setInterval.bind(window), cI = clearInterval.bind(window), TT = new Map(), vivos = new Map(), C = new Set(); let v = null, Q = null, ids = 1e6;
  performance.now = () => v === null ? real() : v; Date.now = () => Math.round(d0 + performance.now() - t0);
  window.requestAnimationFrame = f => { if (Q) { Q.push(f); return 1; } return sT(() => f(real()), 200); };
  window.setInterval = (f, ms, ...a) => { if (v === null) { const id = sI(f, ms, ...a); vivos.set(id, [f, ms, a]); return id; } const id = ids++; TT.set(id, { t: v + (ms || 0), f: () => f(...a), cada: ms || 1 }); return id; };
  window.setTimeout = (f, ms, ...a) => { if (v === null || typeof f !== 'function') return sT(f, ms, ...a); const id = ids++; TT.set(id, { t: v + (ms || 0), f: () => f(...a) }); return id; };
  window.clearTimeout = window.clearInterval = id => { if (TT.has(id)) TT.delete(id); else { cT(id); cI(id); vivos.delete(id); } };
  const lanza = e => sT(() => { throw e; }), paso = ms => {
    v += ms; for (const [id, q] of [...TT]) if (TT.has(id) && q.t <= v) { if (q.cada) q.t = Math.max(v, q.t + q.cada); else TT.delete(id); try { q.f(); } catch (e) { lanza(e); } }
    const L = Q; Q = []; for (const f of L) try { f(v); } catch (e) { lanza(e); }
    for (const c of [...C]) { c.n--; let fin = c.n <= 0; try { if (c.cada && c.cada(c.i++ / 30) === true) fin = true; } catch (e) { lanza(e); fin = true; } if (fin) { C.delete(c); c.r(c.i / 30); } }
  };
  window.__vivo = K => {
    v = real(); Q = []; for (const [id, [f, ms, a]] of vivos) { cI(id); TT.set(id, { t: v + ms, f: () => f(...a), cada: ms || 1 }); } vivos.clear();
    let prox = real(); window.__atraso = 0; const tic = () => { let n = 0; while (real() >= prox && n++ < 4) { paso(1000 / 30); prox += 1000 / 30 / K; } if (real() - prox > 300) { window.__atraso += real() - prox; prox = real(); } sT(tic, Math.max(0, prox - real())); }; tic();
  };
  window.corre = (s, cada) => new Promise(r => C.add({ n: Math.max(1, Math.round(s * 30)), i: 0, cada, r }));
};
async function una(que) {
  const P = await puerto(), F = path.join(DIR, que), sal = [], t0 = Date.now(); let b, srv;
  const R = { mision: que, ok: false, fallas: [] }, log = s => fs.appendFileSync(F + '.txt', s + '\n'); fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F + '.txt', '');
  try {
    srv = spawn(process.execPath, ['server.js'], { cwd: RAIZ, env: { ...process.env, PORT: P, MAPA_PRUEBA: 'real' } }); for (const s of [srv.stdout, srv.stderr]) s.on('data', d => sal.push(String(d)));
    for (let i = 0; i < 100 && !/listening/.test(sal.join('')); i++) await espera(100);
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio', '--disable-background-timer-throttling'] });
    const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.setDefaultTimeout(180000); p.errores = [];
    p.on('pageerror', e => p.errores.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/status of (404|204)/.test(m.text())) p.errores.push(m.text().slice(0, 300)); else if (m.type() === 'log' && /^MIS /.test(m.text())) log(m.text().slice(4)); });
    await p.addInitScript(RELOJ); await p.goto(`http://127.0.0.1:${P}/?solo&prueba=real&intro=no&vocacion&mision=${que}`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv && typeof introCine === 'function', null, { timeout: 180000 });
    await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window.__dibuja = renderPost; renderPost = () => {}; });
    await p.evaluate(() => { $('irSolo').click(); }); await p.waitForSelector('#eligeEntrar', { timeout: 30000 });
    await p.evaluate(() => { const n = $('eligeTuNombre'); if (n) n.value = 'Bot'; prog.voc = 'ingeniero'; if (typeof elegirVocacion === 'function') elegirVocacion('ingeniero'); $('eligeEntrar').click(); });
    await p.waitForFunction(() => started, null, { timeout: 180000, polling: 400 }); log('adentro');
    for (const f of ['pies', 'nav', 'misiones-pagina'].concat(AA ? ['aa'] : [])) await p.addScriptTag({ path: path.join(__dirname, f + '.js') });
    await p.evaluate(({ K, que }) => { MIS.arma(que); __vivo(K); }, { K, que });
    let r; for (let i = 0; i < 400; i++) { r = await p.evaluate(() => MIS.juega(8)); if (r.fin || r.trabado || r.T > MIN * 60) break; }
    Object.assign(R, { etapa: r.etapa, minutosDeJuego: +(r.T / 60).toFixed(1), golpes: r.golpes, caidas: r.caidas, fin: r.fin });
    R.fallas.push(...r.fallas, ...[...new Set(p.errores)].map(e => ({ que: 'error', d: e })));
    if (!r.fin) R.fallas.push({ que: 'no terminó', d: r.etapa });
    if (AA) R.mejoras = await p.evaluate(() => window.AA ? AA.mejoras : []);
    if (R.fallas.length) await p.screenshot({ path: F + '.jpg', type: 'jpeg', quality: 70 }).catch(() => {});
    R.ok = !R.fallas.length;
  } catch (e) { R.fallas.push({ que: 'prueba', d: String(e.message || e).slice(0, 400) }); }
  finally { if (b) await b.close().catch(() => {}); if (srv) srv.kill(); }
  R.minutosReales = +((Date.now() - t0) / 60000).toFixed(1); fs.writeFileSync(F + '.json', JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); return R.ok;
}
(async () => { let bien = 0; for (const q of CUAL) if (await una(q)) bien++; console.log(`terminadas: ${bien} de ${CUAL.length}`); process.exit(bien === CUAL.length ? 0 : 1); })();
