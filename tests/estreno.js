// Nada se dibuja antes de que la tarjeta tenga listo su programa: esperarlo detiene el juego (hasta 2 s en un PC modesto). Imita una tarjeta que tarda 3 s en armar cada uno, entra apenas abre el menú y camina.
// Uso: node tests/estreno.js     (1 min y medio)
"use strict";
const path = require("path"), { spawn } = require("child_process"), { chromium } = require("playwright");
const PUERTO = "4797", TARDA = 3000, TOPE = 3; // TOPE: esperas que se aceptan en toda la caminata
(async () => {
  const s = spawn(process.execPath, ["server.js"], { cwd: path.join(__dirname, ".."), env: { ...process.env, PORT: PUERTO }, stdio: "ignore" }); let mal = 0;
  const exe = process.env.CHROMIUM, b = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: process.platform === "win32" ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const ok = (n, v, d) => { if (!v) mal++; console.log(`${v ? "✔" : "✗"} estreno.${n}`, d); };
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.setDefaultTimeout(120000); p.on("pageerror", e => ok("sinErrores", false, e.message));
    await p.addInitScript(tarda => {
      const G = WebGL2RenderingContext.prototype, T = new WeakMap(), { linkProgram, getProgramParameter, getProgramInfoLog, getExtension } = G, listo = x => performance.now() - T.get(x) > tarda; window.__antes = [];
      G.getExtension = function (n) { return n === "KHR_parallel_shader_compile" ? { COMPLETION_STATUS_KHR: 0x91B1 } : getExtension.call(this, n); };
      G.linkProgram = function (x) { T.set(x, performance.now()); return linkProgram.call(this, x); };
      G.getProgramParameter = function (x, k) { return k === 0x91B1 ? listo(x) : getProgramParameter.call(this, x, k); };
      G.getProgramInfoLog = function (x) { if (!listo(x) && window.__dibuja) window.__antes.push(window.__dibuja()); return getProgramInfoLog.call(this, x); }; // Three lo pide la primera vez que usa el programa
      for (const k of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) G[k] = () => {}; // sin tarjeta, dibujar de verdad es lo único lento
    }, TARDA);
    for (let i = 0; ; i++) try { await p.goto(`http://127.0.0.1:${PUERTO}/?solo&prueba=real&intro=no`, { waitUntil: "commit" }); break; } catch (e) { if (i > 40) throw e; await new Promise(r => setTimeout(r, 250)); }
    await p.waitForFunction(() => window.__cv);
    await p.evaluate(() => {
      let q = null; const f = renderer.renderBufferDirect; renderer.renderBufferDirect = function (c, S, g, m, o) { const a = q; q = o; try { return f.apply(this, arguments); } finally { q = a; } };
      window.__dibuja = () => (q ? [q.name || q.type, q.parent?.name || q.parent?.type, [].concat(q.material)[0]?.type].join(" ") : "otro"); __antes.length = 0; $("irSolo").click(); $("eligeEntrar").click();
    });
    await p.waitForFunction(() => started); const espera = f => p.waitForFunction(f, null, { timeout: 40000 }).then(() => true, () => false);
    const tapado = await espera(() => PUERTA.entra && +getComputedStyle($("sceneFade")).opacity === 1 && getComputedStyle($("sceneFade").firstElementChild).display === "block"), abre = tapado && await espera(() => PUERTA.entra === false && +getComputedStyle($("sceneFade")).opacity < 0.05 && !$("sceneFade").classList.contains("entra")); ok("fundidoAlEntrar", tapado && abre, { tapado, abre });
    await p.evaluate(() => new Promise(fin => { const t0 = performance.now(), g = () => { const u = (performance.now() - t0) / 1e3 * 10.5; if (u > 420) return fin(); st.x = 30 - u; st.z = 8; requestAnimationFrame(g); }; g(); }));
    // un amigo que se une mientras el anfitrión espera la intro: al partir la cinemática con la calle a medias, vuelve el fundido
    const amigo = await p.evaluate(() => { const f = INT.p.fase, m = PREP.mundo; PREP.mundo = 1; PUERTA.entra = null; puertaEntrada(); INT.p.fase = INT_F.espera; const a = puertaEntrada(); INT.p.fase = f; const b = puertaEntrada(); PREP.mundo = m; return [a, b]; }); ok("fundidoDelAmigo", !amigo[0] && amigo[1], amigo);
    const L = await p.evaluate(() => __antes); ok("nadaSinPrograma", L.length <= TOPE, L);
  } catch (e) { ok("corre", false, e.message); }
  await b.close(); s.kill(); console.log(mal ? mal + " fallas" : "estreno: todo bien"); process.exit(mal ? 1 : 0);
})();
