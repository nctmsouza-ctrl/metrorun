// Metrorunners · tools/tester/hora.js — juega la primera hora completa contra el servidor de verdad, sin dibujar y con el reloj acelerado. Deja un informe por pasada.
// Uso: node tools/tester/hora.js [--veces 10] [--jugadores 1|2] [--escala 3] [--voc ingeniero,medica,…] [--minutos 75] [--dir carpeta] [--mano novato|experto|supremo] [--aa]
// --mano experto: alguien familiarizado con este tipo de juegos. --mano supremo: se sabe el juego y no pierde tiempo. --aa: además anota lo que no llega a calidad AA. Sin esas opciones sigue el novato de siempre.
// Una pasada sirve si llega al final sin fallas: errores de JavaScript, el bot trabado, criaturas flotando o en un muro, textos rotos, algo que no se puede usar. Morir no es falla: vuelve y sigue.
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), net = require('net');
const RAIZ = path.join(__dirname, '../..'), op = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const VECES = +op('veces', 1), N = +op('jugadores', 1), K = +op('escala', 3), VOC = op('voc', 'ingeniero,medica,atleta,veterinario,grafitera,cantante').split(','), MIN = +op('minutos', 75), DIR = op('dir', path.join(RAIZ, 'tests/out/hora')), MANO = op('mano', 'novato'), AA = process.argv.includes('--aa');
const espera = ms => new Promise(r => setTimeout(r, ms)), puerto = () => new Promise(r => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
// reloj de la página: mientras carga va normal; con __vivo(K) corre K veces más rápido y sin dibujar. corre(s, cada) espera s segundos de juego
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
async function entra(b, url, voc, codigo, log) {
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.setDefaultTimeout(150000); p.errores = [];
  p.on('pageerror', e => p.errores.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/status of (404|204)/.test(m.text())) p.errores.push(m.text().slice(0, 300)); });
  p.on('close', () => log('página cerrada')); await p.addInitScript(RELOJ); await p.goto(url + (codigo ? '?sala=' + codigo : ''), { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && typeof introCine === 'function' && typeof RESCV === 'object'); log('cargó la página');
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window.__dibuja = renderPost; renderPost = () => {}; });
  if (!codigo) await p.click('#redCrear'); else if (await p.isVisible('#redUnirse')) await p.click('#redUnirse');
  await p.evaluate(() => { $('eligeTuNombre').value = 'Bot'; }); await p.click('#eligeEntrar'); log('entrando'); await p.waitForFunction(() => started && enRed, null, { timeout: 180000, polling: 500 }); log('adentro');
  for (const f of ['pies', 'nav', 'hora-pagina'].concat(AA ? ['aa'] : [])) await p.addScriptTag({ path: path.join(__dirname, f + '.js') });
  await p.evaluate(({ K, voc, mano }) => { window.MANO = mano === 'supremo' ? SUPREMO : mano === 'experto' ? EXPERTO : NOVATO; HORA.voc = voc; HORA.mano = mano; __vivo(K); }, { K, voc, mano: MANO }); return p;
}
async function pasada(n) {
  const P = await puerto(), url = `http://127.0.0.1:${P}/`, t0 = Date.now(), voc = VOC[n % VOC.length], F = path.join(DIR, `pasada-${N}j-${String(n + 1).padStart(2, '0')}`), sal = []; let b;
  const srv = spawn(process.execPath, ['--require', path.join(__dirname, 'escala.js'), 'server.js'], { cwd: RAIZ, env: { ...process.env, PORT: P, ESCALA: K, MAPA_PRUEBA: 'real', VIGIA: F + '.vigia.json' } }); for (const s of [srv.stdout, srv.stderr]) s.on('data', d => sal.push(String(d)));
  const R = { pasada: n + 1, jugadores: N, voc, mano: MANO, ok: false, fallas: [], mejoras: [] }, log = s => fs.appendFileSync(F + '.txt', s + '\n'); fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F + '.txt', '');
  const foto = async (p, nom) => { await p.evaluate(() => { if (window.__dibuja) { renderPost = window.__dibuja; try { renderPost(1 / 30); } catch (e) {} renderPost = () => {}; } }).catch(() => {}); await p.screenshot({ path: nom, type: 'jpeg', quality: 72 }).catch(() => {}); };
  try {
    for (let i = 0; i < 100 && !/listening/.test(sal.join('')); i++) await espera(100);
    b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const J = [await entra(b, url, voc, '', log)]; if (N > 1) { const cod = await J[0].evaluate(() => red.codigo); J.push(await entra(b, url, VOC[(n + 1) % VOC.length], cod, log)); await J[1].evaluate(id => { HORA.sigueA = id; }, await J[0].evaluate(() => red.id)); }
    if (await J[0].isVisible('#invitaCerrar')) await J[0].click('#invitaCerrar'); // recién aquí parte la escena: con todos adentro
    let fin = false; const uno = async (p, i) => { while (!fin) { const r = await p.evaluate(() => HORA.juega(20)); for (const l of r.L) log(`J${i + 1} ${l}`); p.r = r; if (i === 0 && (r.etapa === 'fin' || r.trabado || r.T > MIN * 60) || r.trabado) fin = true; } };
    await Promise.all(J.map(uno)); const r = J[0].r; Object.assign(R, { etapa: r.etapa, minutosDeJuego: +(r.T / 60).toFixed(1), nivel: r.nivel, golpes: J.map(p => p.r.golpes), caidas: J.map(p => p.r.caidas) });
    J.forEach((p, i) => { R.fallas.push(...p.r.fallas.map(f => ({ jugador: i + 1, ...f })), ...[...new Set(p.errores)].map(e => ({ jugador: i + 1, que: 'error', d: e }))); }); R.atraso = await Promise.all(J.map(p => p.evaluate(() => Math.round(__atraso / 1000))));
    if (AA) { R.mejoras = await J[0].evaluate(() => window.AA ? AA.cierra() : []); fs.writeFileSync(F + '-aa.json', JSON.stringify({ etapa: R.etapa, minutosDeJuego: R.minutosDeJuego, caidas: R.caidas, fallas: R.fallas, mejoras: R.mejoras }, null, 1)); }
    if (R.etapa !== 'fin') R.fallas.push({ que: 'no terminó', d: R.etapa }); for (const [i, p] of J.entries()) if (R.fallas.length) await foto(p, F + '-j' + (i + 1) + '.jpg');
    const e = sal.join('').split('\n').filter(l => /error|excep|at .*\.js/i.test(l)); if (e.length || srv.exitCode !== null) R.fallas.push({ que: 'servidor', d: e.slice(0, 4).join(' ') || 'se cerró' }); R.ok = !R.fallas.length;
  } catch (e) { R.fallas.push({ que: "prueba", d: e.message.slice(0, 400) }); if (b) for (const c of b.contexts()) await c.pages()[0].screenshot({ path: F + "-error.jpg", type: "jpeg", timeout: 20000 }).catch(() => {}); } finally { if (b) await b.close().catch(() => {}); srv.kill(); }
  R.minutosReales = +((Date.now() - t0) / 60000).toFixed(1); fs.writeFileSync(F + '.json', JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); return R.ok;
}
(async () => { let seguidas = 0; for (let n = 0; n < VECES; n++) { seguidas = await pasada(n) ? seguidas + 1 : 0; console.log(`seguidas sin fallas: ${seguidas}`); } process.exit(seguidas >= VECES ? 0 : 1); })();
