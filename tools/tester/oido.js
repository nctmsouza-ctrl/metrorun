// Metrorunners · tools/tester/oido.js — el oído del tester: graba lo que suena en una pelea y lo mide, sin parlantes ni tarjeta de video. El juego avanza a pasos de 1/60 s junto con un
// audio que se calcula aparte (OfflineAudioContext), así la grabación sale igual en cualquier computador. Mide también lo que se ve al pelear: cámara, señales y cuerpos.
// Uso: node tools/tester/oido.js [carpeta de salida] [escena]      (CHROMIUM=ruta si no está el de Playwright) → un .wav por escena y medidas.json
// No juzga si suena bien: eso lo dice Matías. Sin modelos/sonidos (fuera del repositorio) se oyen los sonidos por código y los libres.
"use strict";
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../.."), SR = 48000, PASO = 1 / 60;
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
async function abre(Q = "?solo&prueba=modelos&intro=no", raiz = RAIZ) {
  const S = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(raiz)) return r.end(); fs.readFile(process.env.SIN_ELEVEN && f.includes("sonidos-eleven") ? "" : f, (e, d) => { r.writeHead(e ? 404 : 200, { "Content-Type": TIPO[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(0, "127.0.0.1");
  await new Promise(r => S.once("listening", r));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--mute-audio"] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultTimeout(280000); p.errs = [];
  p.on("pageerror", e => p.errs.push((e.stack || e.message).slice(0, 400)));
  await p.addInitScript(({ SR }) => {
    // reloj propio
    const real = performance.now.bind(performance), sT = window.setTimeout.bind(window), cT = window.clearTimeout.bind(window); let v = null, Q = [], ids = 1e6; const TT = new Map();
    performance.now = () => v === null ? real() : v;
    window.requestAnimationFrame = f => { if (v === null) return sT(() => f(real()), 120); Q.push(f); return 1; };
    window.setTimeout = (f, ms, ...a) => { if (v === null || typeof f !== "function") return sT(f, ms, ...a); const id = ids++; TT.set(id, { t: v + (ms || 0), f: () => f(...a) }); return id; };
    window.clearTimeout = id => TT.has(id) ? TT.delete(id) : cT(id);
    window.__congela = async () => { v = real(); while (!Q.length) await new Promise(r => sT(r, 10)); }; // el cuadro que venía en camino entra a la cola: sin él, __paso no mueve nada
    window.__paso = ms => { v += ms; for (const [id, q] of [...TT]) if (q.t <= v) { TT.delete(id); q.f(); } const L = Q; Q = []; for (const f of L) f(v); };
    // el audio del juego se calcula aparte: cada escena parte con uno nuevo
    window.__nuevoAudio = s => { const c = new OfflineAudioContext(2, Math.round(SR * s), SR); c.__sigue = c.resume.bind(c); c.resume = () => Promise.resolve(); return window.__ac = c; };
    window.AudioContext = window.webkitAudioContext = function () { return window.__ac; };
  }, { SR });
  await p.goto("http://127.0.0.1:" + S.address().port + "/index.html" + Q, { waitUntil: "commit" }); await p.waitForFunction(() => window.__cv, null, { timeout: 280000 });
  await p.evaluate(async PASO => {
    window.renderPost = renderPost = () => {}; const T = ["apretados", "atrasado", "balon", "sirena", "jauria", "manoteo"]; await Promise.all(T.map(k => pesTrae(k)));
    startGame(false); await __congela(); for (let i = 0; i < 30; i++) __paso(PASO * 1000);
    window.__carga = async () => { while (!Object.keys(MUE.pide).length) await fetch("modelos/sonidos-libres/lista.json"); await Promise.all(Object.values(MUE.pide)); for (const k in PES_T) eleCriatura(k); await Promise.all(Object.values(ELE.abre)); window.__carga = null; };
    window.__temas = async () => { for (let i = 0; i < 400 && ![1, 2, 3].every(n => PEL.listo[n]); i++) { [1, 2, 3].forEach(musicaPide); await fetch("modelos/sonidos-libres/lista.json"); await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); } }; // sin reloj: el del juego está detenido
    window.oLimpia = () => { for (const e of enemies.slice()) removeEnemy(e); st.hp = hpMax(); st.vx = st.vz = st.vy = 0; st.invuln = 0; st.shake = 0; };
    // pone una criatura (callada, salvo op.voces) a d metros, en el ángulo a visto desde la cámara (0 al frente, 90 a la derecha, 180 atrás)
    window.oPon = (k, d, a = 0, op = {}) => { const g = cam.yaw - a * Math.PI / 180, x = st.x - Math.sin(g) * d, z = st.z - Math.cos(g) * d, e = spawnZombieAt(k, x, z, { lvl: 1, forzar: true, ...op }); e.g.rotation.y = Math.atan2(st.x - x, st.z - z) + Math.PI; if (e.zm && !op.voces) e.zm.vioT = e.zm.ronT = 1e9; e.obj = players[0]; return e; };
    // graba s segundos: guion(t, i) se llama antes de cada paso
    window.oGraba = async (s, guion, anota) => {
      const c = __nuevoAudio(s); AC = AUD_MASTER = AUD_SALE = AUD_NOISE = AUD_AMB = null; AUD_ARM = null; if (typeof AUD_LADO !== "undefined") AUD_LADO.reinicia(); for (let i = 0; i < _pegaT.length; i++) _pegaT[i] = 0;
      Object.assign(MUE, { sig: {}, son: null, n: 0, amb: {} }); initAudio(); await window.__carga?.(); await __temas(); const N = Math.floor(s / PASO), L = [];
      const uno = i => { if (guion) guion(i * PASO, i); __paso(PASO * 1000); if (anota) L.push(anota(i * PASO)); if (i + 1 < N) c.suspend((i + 1) * PASO).then(() => { uno(i + 1); c.__sigue(); }); };
      uno(0); const b = await c.startRendering(); return { L, i: b.getChannelData(0), d: b.getChannelData(1) };
    };
    // energía (dB) entre a y b segundos; canal: "i", "d" o los dos
    window.oDB = (g, a, b, canal) => { const p = Math.round(a * 48000), q = Math.min(g.i.length, Math.round(b * 48000)); let s = 0; for (let k = p; k < q; k++) s += canal === "i" ? g.i[k] ** 2 : canal === "d" ? g.d[k] ** 2 : (g.i[k] ** 2 + g.d[k] ** 2) / 2; return +(10 * Math.log10(s / (q - p) + 1e-12)).toFixed(1); };
    window.oWav = g => { const n = g.i.length, u = new DataView(new ArrayBuffer(44 + n * 4)), t = (o, s) => [...s].forEach((c, i) => u.setUint8(o + i, c.charCodeAt(0))); t(0, "RIFF"); u.setUint32(4, 36 + n * 4, true); t(8, "WAVEfmt "); u.setUint32(16, 16, true); u.setUint16(20, 1, true); u.setUint16(22, 2, true); u.setUint32(24, 48000, true); u.setUint32(28, 192000, true); u.setUint16(32, 4, true); u.setUint16(34, 16, true); t(36, "data"); u.setUint32(40, n * 4, true);
      for (let k = 0; k < n; k++) for (const [o, a] of [[0, g.i], [2, g.d]]) u.setInt16(44 + k * 4 + o, Math.max(-1, Math.min(1, a[k])) * 32767, true); let s = ""; const B = new Uint8Array(u.buffer); for (let k = 0; k < B.length; k += 32768) s += String.fromCharCode(...B.subarray(k, k + 32768)); return btoa(s); };
  }, PASO);
  return { b, p, cierra: async () => { await b.close(); S.close(); } };
}
module.exports = { abre };
if (require.main === module) (async () => {
  const sale = process.argv[2] || path.join(RAIZ, "tests/out/oido"); fs.mkdirSync(sale, { recursive: true });
  const pide = process.argv[3], TODAS = ["lado", "acierto", "golpe", "vacia", "aviso", "pelea"];
  if (!pide) { const { spawn } = require("child_process"); let mal = 0; await Promise.all(TODAS.map(n => new Promise(r => spawn(process.execPath, [__filename, sale, n], { stdio: "inherit" }).on("exit", c => { mal += c ? 1 : 0; r(); })))); // cada escena, en su navegador y todas a la vez
    fs.writeFileSync(path.join(sale, "medidas.json"), JSON.stringify(Object.assign({}, ...TODAS.map(n => path.join(sale, n + ".json")).filter(f => fs.existsSync(f)).map(f => JSON.parse(fs.readFileSync(f)))), null, 1)); process.exit(mal ? 1 : 0); }
  const { p, cierra } = await abre(), M = {}, guarda = (n, r) => { if (r.wav) for (const k in r.wav) fs.writeFileSync(path.join(sale, k + ".wav"), Buffer.from(r.wav[k], "base64")); M[n] = r.m; console.log(n, JSON.stringify(r.m)); };
  // 1. ¿se oye de qué lado viene? El mismo aviso a la derecha, al frente, a la izquierda y atrás
  if (pide === "lado") guarda("lado", await p.evaluate(async () => { const m = {}, W = {}; for (const [n, a] of [["frente", 0], ["derecha", 90], ["atras", 180], ["izquierda", 270]]) { oLimpia(); let e; const g = await oGraba(1.3, (t, i) => { if (!i) { e = oPon("atrasado", 9, a); e.piensa = 0; } if (i === 12) { e.pes.acc = "carga"; pesSuena(e); e.pes.acc = "anda"; } st.hp = hpMax(); }); m[n] = { difDerIzq: +(oDB(g, 0.2, 0.8, "d") - oDB(g, 0.2, 0.8, "i")).toFixed(1), dB: oDB(g, 0.2, 0.8) }; W["lado-" + n] = oWav(g); } return { m, wav: W }; }));
  // 2. ¿se distingue acertar de fallar, y matar de herir? Un tiro al aire, uno que hiere y uno que mata
  if (pide === "acierto") guarda("acierto", await p.evaluate(async () => { const m = {}, W = {}; empunar("pistol", true);
    for (const [n, hp] of [["falla", 0], ["hiere", 1e4], ["mata", 5]]) { oLimpia(); let e; const g = await oGraba(1.2, (t, i) => { if (!i && hp) { e = oPon("apretados", 7); e.hp = e.max = hp; } if (i === 18) { if (hp) sfxPegaBala("carne", e.x, 1.2, e.z); if (hp) hitEnemy(e, 16, 0, -1, 1, 0.12, players[0]); } st.hp = hpMax(); st.invuln = 9; });
      m[n] = [oDB(g, 0.3, 0.4), oDB(g, 0.4, 0.6), oDB(g, 0.6, 1)]; W["acierto-" + n] = oWav(g); } return { m, wav: W }; }));
  // 3. recibir un golpe: el mismo daño del frente, de atrás y de un lado; y uno chico contra uno grande
  if (pide === "golpe") guarda("golpe", await p.evaluate(async () => { const m = {}; const ve = () => { const v = new THREE.Vector3(); camera.updateMatrixWorld(); camera.getWorldDirection(v); return [Math.atan2(-v.x, -v.z), Math.asin(v.y), camera.rotation.z, flashK, camera.position.x, camera.position.y, camera.position.z, document.getElementById("flash").dataset.a || ""]; };
    for (const [n, a, x] of [["frente", 0, 1], ["derecha", 90, 1], ["atras", 180, 1], ["izquierda", 270, 1], ["chico", 0, 0.4], ["grande", 0, 3]]) { oLimpia(); let e; const g = await oGraba(1, (t, i) => { if (!i) { e = oPon("apretados", 2.4, a); e.pes.pausa = 99; } if (i === 18) { st.invuln = 0; pesPega(e, players[0], x); } }, ve);
      const q = g.L.slice(17), b = g.L[16], r = q.map(v => [(v[0] - b[0]) * 57.3, (v[1] - b[1]) * 57.3]); m[n] = { vida: hpMax() - st.hp | 0, giroVista: [0, 1].map(k => +Math.max(...r.map(v => Math.abs(v[k]))).toFixed(2)), destello: +Math.max(...q.map(v => v[3])).toFixed(2), corre: +(100 * Math.max(...q.map(v => Math.hypot(v[4] - b[4], v[5] - b[5], v[6] - b[6])))).toFixed(1), senal: q.map(v => v[7]).find(v => v) || "nada", dB: oDB(g, 0.3, 0.6) }; } return { m }; }));
  // 4. sin balas: ¿cuánto tarda en volver a poder pegar?
  if (pide === "vacia") guarda("vacia", await p.evaluate(async () => { const m = {}; for (const id of ["pistol"]) { oLimpia(); const b = enMano(); empunar(id, true); const C = b.cargador(id), a = ARMAS[id]; b.soltar(a.mun, b.quantity(a.mun)); while (b.cargador(id) > 1) b.gastar(id); let cambia = null, clic = 0; await oGraba(4, (t, i) => { st.hp = hpMax(); AR.pide = 0; if (i > 20 && i % 15 === 0) { AR.apretado = false; armasEntrada({ s1: 1 }); clic++; armasEntrada({ s1: 0 }); } if (cambia === null && AR.id !== id) cambia = +(t - 0.5).toFixed(2); }); m[id] = { clics: clic, cambiaSola: cambia ?? "nunca", queda: AR.id, reserva: b.quantity(a.mun), cargador: b.cargador(id), C }; b.add(a.mun, 60); } return { m }; }));
  // 5. ¿el aviso de un ataque pasa el ruido de fondo? Cada uno solo, a 9 m, grabado con el ambiente y sin él: dB sobre el ambiente que queda mientras suena
  if (pide === "aviso") guarda("aviso", await p.evaluate(async () => {
    const L = [["apretados", "frenada"], ["apretados", "jalon"], ["atrasado", "patea"], ["atrasado", "carga"], ["balon", "panza"], ["sirena", "alza"], ["manoteo", "encoge"]], m = {}, u = new Float32Array(1024), hay = typeof AUD_FONDO !== "undefined", n = L.length; let an, e = null;
    const corre = calla => { const F = []; return oGraba(0.8 + n * 1.6, (t, i) => { st.hp = hpMax(); st.invuln = 9;
      if (!i && calla) { if (hay) AUD_FONDO.gain.value = 0; else for (const k of ["rainG", "windG", "genG", "tunG", "runG"]) AUD_AMB[k].disconnect(); } if (!i && hay && !calla) { an = AC.createAnalyser(); an.fftSize = 1024; AUD_FONDO.connect(an); }
      if (hay && calla) AUD_FONDO.gain.cancelScheduledValues(0), AUD_FONDO.disconnect(); if (an && !calla) { an.getFloatTimeDomainData(u); F[i] = u.reduce((a, x) => a + x * x, 0) / 1024; }
      const k = (i - 48) / 96; if (k >= 0 && k < n && k === (k | 0)) { oLimpia(); e = oPon(L[k][0], 9, 60); e.pes.acc = L[k][1]; pesSuena(e); e.pes.acc = "anda"; } if (e) { e.piensa = 9; e.pes.pausa = 99; } }).then(g => [g, F]); };
    const [a] = await corre(true), [b, F] = await corre(false), base = oDB(b, 0.5, 0.78), E = (p, q) => F.slice(p, q).reduce((x, y) => x + y, 0) / (q - p);
    L.forEach(([k, c], j) => { const t = 0.8 + j * 1.6, f = hay ? base + 10 * Math.log10(E(t * 60 + 3 | 0, t * 60 + 27 | 0) / E(30, 46)) : base; m[k + "." + c] = +(oDB(a, t, t + 0.4) - f).toFixed(1); });
    const V = Object.values(m); m.fondo = base; m.media = +(V.reduce((x, y) => x + y, 0) / n).toFixed(1); m.peor = Math.min(...V); return { m }; }));
  // 6. una pelea: 4 criaturas alrededor, ráfagas; nada se satura
  if (pide === "pelea") guarda("pelea", await p.evaluate(async () => { oLimpia(); empunar("pistol", true); const av = [], tiros = [], s0 = pesSuena; pesSuena = e => { if (PES.corta.includes(e.pes.acc) || e.pes.acc === "patea") av.push([AC.currentTime, e]); s0(e); }; let an, bajo = []; const u = new Float32Array(1024), oye = i => { if (typeof AUD_FONDO === "undefined") return; if (!i) { an = AC.createAnalyser(); an.fftSize = 1024; AUD_FONDO.connect(an); } an.getFloatTimeDomainData(u); bajo[i] = u.reduce((a, x) => a + x * x, 0) / 1024 * AUD_MASTER.gain.value ** 2; }, solo = await oGraba(2.5, (t, i) => { oye(i); st.hp = hpMax(); }), fondo = oDB(solo, 1.5, 2.4), ref = bajo.slice(90, 144); bajo = []; const g = await oGraba(16, (t, i) => { oye(i); if (!i) [0, 100, 180, 260].forEach((a, k) => { const e = oPon(["apretados", "atrasado", "atrasado", "apretados"][k], 9, a, { voces: true }); e.hp = e.max = 1e4; e.prov = 20; }); st.hp = hpMax(); if (i % 100 < 50 && i % 14 === 0) { const b = enMano(); b.cargar(AR.id, 5); AR.cd = 0; if (disparar()) tiros.push(t); } });
    pesSuena = s0; const libre = av.map(q => q[0]).filter(t => t < 15 && !tiros.some(x => x > t - 0.25 && x < t + 0.5)); return { m: { avisos: av.length, tiros: tiros.length, fondo, tiro: tiros.length ? Math.round(tiros.reduce((a, t) => a + oDB(g, t, t + 0.08), 0) / tiros.length * 10) / 10 : 0, aviso: libre.length ? Math.round(libre.reduce((a, t) => a + oDB(g, t, t + 0.4), 0) / libre.length * 10) / 10 : 0, fondoAlAvisar: bajo.length ? Math.round(libre.reduce((a, t) => { const L = bajo.slice(t * 60 | 0, (t + 0.4) * 60 | 0); return a + 10 * Math.log10(L.reduce((x, y) => x + y, 0) / L.length + 1e-12); }, 0) / libre.length * 10 + 10 * (fondo - 10 * Math.log10(ref.reduce((x, y) => x + y, 0) / ref.length + 1e-12))) / 10 : "igual", difDerIzq: +(oDB(g, 0, 16, "d") - oDB(g, 0, 16, "i")).toFixed(1), pico: +g.i.reduce((n, x) => Math.max(n, Math.abs(x)), 0).toFixed(2), recorta: g.i.reduce((n, x) => n + (Math.abs(x) > 1), 0) }, wav: { pelea: oWav(g) } }; }).catch(e => ({ m: { error: e.message.slice(0, 300) } })));
  if (p.errs.length) console.log("ERRORES", [...new Set(p.errs)].slice(0, 5).join("\n"));
  fs.writeFileSync(path.join(sale, pide + ".json"), JSON.stringify(M)); await cierra();
})();
