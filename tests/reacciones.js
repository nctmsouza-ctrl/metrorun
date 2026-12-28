// Cómo acusan los tiros las Pesadillas y los jefes (js/juego/golpes-vista.js): herida donde pega, se doblan y vuelven, tropiezan, pierden partes. Con los modelos de verdad, en la escena chica.
// Uso: node tests/reacciones.js
"use strict";
const path = require("path"), { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files"] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on("pageerror", e => errs.push(e.message + (e.stack || "").split("\n")[1])); p.on("console", m => { if (m.type() === "error" || /WebGLProgram|pesadilla |ahogado:|tendido:|sudario:|Ariete:/i.test(m.text())) errs.push(m.text().slice(0, 900)); });
  await p.goto("file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/") + "?solo&prueba=modelos&intro=no", { waitUntil: "commit", timeout: 90000 });
  await p.waitForFunction(() => window.__cv, null, { timeout: 120000 });
  const r = await p.evaluate(async () => {
    const R = {}, ok = (n, v, d) => R[n] = [!!v, d], T = ["apretados", "atrasado", "balon", "sirena", "dearriba", "jauria", "manoteo"], r2 = v => +v.toFixed(2);
    await Promise.all([...T, "camilla"].map(k => pesTrae(k)));
    started = false; // el bucle del juego no avanza: los pasos los da la prueba
    const X = st.x, Z = st.z - 6, dt = 1 / 60, mira = () => { camera.position.set(st.x, 1.6, st.z); camera.lookAt(X, 1.2, Z); camera.updateMatrixWorld(true); };
    const nace = k => { for (const e of enemies.slice()) removeEnemy(e); const e = spawnZombieAt(k, X, Z, { lvl: 1, forzar: true }); e.x = X; e.z = Z; e.air = 0; e.g.position.set(X, e.y, Z); e.g.rotation.y = Math.PI; e.g.visible = true; mira(); for (let i = 0; i < 30; i++) JEFX[k].anima(e, dt, 0); return e; };
    const tiro = (e, y, dmg, dx = 0, cab) => GOLPE.da(e, X - dx * 0.8, e.y + y, Z + 0.9, dx, 0, -1, dmg, cab);
    const giro = e => Math.max(0, ...Object.values(e.zm.gol.s).flatMap(q => q.slice(0, 3).map(Math.abs)), ...e.zm.gol.c.slice(0, 2).map(Math.abs)), mano = e => Math.max(0, ...Object.values(e.zm.gol.L).flatMap(q => q.slice(0, 3).map(Math.abs)));
    for (const k of T) {
      const e = nace(k), h = e.h; e.max = e.hp = 1e4; let mal = 0, ms = 0; const G = [];
      for (const dmg of [16, 95]) {
        e.zm.gol = null; const t0 = performance.now(), q = tiro(e, h * 0.55, dmg); ms = Math.max(ms, performance.now() - t0); if (!q) { mal++; continue; }
        if (Math.hypot(q.x - X, q.z - Z) > 1.6 || Math.abs(q.y - e.y - h * 0.55) > 0.5) mal++;
        let m = 0; for (let i = 0; i < 40; i++) { JEFX[k].anima(e, dt, 0); m = Math.max(m, giro(e), mano(e)); } for (let i = 0; i < 120; i++) JEFX[k].anima(e, dt, 0); G.push(r2(m), r2(Math.max(giro(e), mano(e))));
      }
      const her = e.zm.her ? [0, 1, 2, 3].filter(i => e.zm.her[i * 4 + 3] > 0).length : 0;
      ok(k + ".seDobla", !mal && her >= 1 && G[0] > 0.03 && G[2] > G[0] * 1.4 && G[1] < 0.03 && G[3] < 0.03, { mal, her, G, ms: r2(ms) });
      // la parte cortada: el cuerpo que cae la pierde y el trozo termina en el suelo
      const f = nace(k), K = f.zm.K, n0 = GOLPE.trozos.length, V = K.V; const cortes = GOLPE._.CORTE[k].c, faltan = cortes.filter(c => V.idx[c] === undefined);
      const c0 = V.idx[cortes[0]]; f.zm.ult = { t: performance.now() / 1000, i: c0, dmg: 95, cab: true, d: new THREE.Vector3(0, 0, -1) }; const az = Math.random; Math.random = () => 0.5; pesCae(f); Math.random = az;
      const c = PESV.caidos[PESV.caidos.length - 1], z = GOLPE.trozos[GOLPE.trozos.length - 1]; for (let i = 0; i < 400; i++) { pesCaidos(dt); GOLPE.upd(dt); SANGRE.upd(dt); }
      const piso = groundYAt(X, Z);
      ok(k + ".pierde", !faltan.length && GOLPE.trozos.length === n0 + 1 && z.quieto && c.sin.size && z.A.y - piso < 0.4 && z.B.y - piso < 0.4 && z.A.y >= piso && z.D.every(Number.isFinite) && c.D.every(Number.isFinite), { faltan, huesos: z && z.L.length, y: z && [r2(z.A.y - piso), r2(z.B.y - piso)], largo: z && r2(z.l), t: z && r2(z.t) });
      GOLPE.trozos.length = 0; PESV.caidos.length = 0;
    }
    { // un brazo, estando viva; y no pierde dos veces el mismo
      const e = nace("apretados"), K = e.zm.K, i = K.V.idx.elL; e.zm.ini = 1; const w = new THREE.Vector3(); let n = 0;
      for (let q = 0; q < 14; q++) { e.g.updateMatrixWorld(true); w.setFromMatrixPosition(K.B[K.V.idx.wrL].matrixWorld); GOLPE.da(e, w.x, w.y, w.z + 0.6, 0, 0, -1, e.max * 0.1 + 20); for (let j = 0; j < 20; j++) JEFX.apretados.anima(e, dt, 0); n = Math.max(n, GOLPE.trozos.length); }
      ok("brazoVivo", K.sin && K.sin.has(i) && e.hp > 0 && n <= 2, { trozos: n, hp: e.hp }); renderPost(0.016);
    }
    { // tropieza de verdad: se detiene, y no vuelve a hacerlo enseguida
      const e = nace("atrasado"); e.hp = e.max = 1000; hitEnemy(e, 100, 0, 1, 0, 0); const a = e.stun; hitEnemy(e, 250, 0, 1, 0, 0); const d = e.stun; e.stun = 0; hitEnemy(e, 320, 0, 1, 0, 0); ok("tropieza", a < 0.3 && d >= 0.5 && e.stun < 0.3, [a, d, e.stun].map(r2));
    }
    { // por el camino del juego: disparar y pegar de verdad deja herida, mata y suelta algo
      const e = nace("atrasado"), w = new THREE.Vector3(), J = players[0], tira = id => { e.g.updateMatrixWorld(true); w.setFromMatrixPosition(e.zm.K.h.ca.matrixWorld); const oy = st.y + alturaTiro(st), d = [w.x - st.x, w.y + 0.06 - oy, w.z - st.z], l = Math.hypot(...d); dispararArma(J, id, d.map(v => v / l), {}); };
      st.hp = 100; const n0 = GOLPE.trozos.length, az = Math.random; tira("pistol"); const her = !!e.zm.her; Math.random = () => 0.4; for (let i = 0; i < 12 && enemies.includes(e); i++) tira("cerrojo"); Math.random = az;
      const f = nace("jauria"); f.hp = f.max = 1e4; f.x = st.x; f.z = st.z - 1.5; f.g.position.set(f.x, f.y, f.z); f.zm.ini = 0; JEFX.jauria.anima(f, dt, 0); dispararArma(J, "machete", [0, 0, -1], {}); updCombat(dt); updZonas(dt);
      ok("disparando", her && !enemies.includes(e) && GOLPE.trozos.length > n0 && f.zm.her, { her, trozos: GOLPE.trozos.length - n0, machete: !!f.zm.her });
    }
    { // se ve: con heridas hay más rojo oscuro en la pantalla, y sin errores al dibujar. Luz 1: con la luz lineal, 3 quema la imagen. Los tres tiros van al cuerpo: más arriba, según se mecía, uno daba en la válvula
      const e = nace("balon"); const gl = renderer.getContext(), W = 640, H = 360; camera.position.z -= 1.5; camera.updateMatrixWorld(true); /* delante del personaje: su cabeza tapaba la imagen */ const rojo = () => { pesDibuja(); renderer.setRenderTarget(null); renderer.render(scene, camera); const q = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, q); let n = 0; for (let i = 0; i < q.length; i += 4) if (q[i] > 14 && q[i] > q[i + 1] * 2.2 && q[i] > q[i + 2] * 2.2) n++; return n; };
      const L = new THREE.AmbientLight(0xffffff, 1); scene.add(L); const a = rojo(); for (const [x, y] of [[0, 1], [0.25, 1], [-0.25, 1.1]]) GOLPE.da(e, X + x, e.y + y, Z + 1, 0, 0, -1, 95); const d = rojo(); scene.remove(L); ok("seVenLasHeridas", d > a + 40, [a, d]);
    }
    for (const [k, trae] of [["ariete", arieteLlega], ["sudario", sudarioLlega], ["tendido", tendidoLlega], ["ahogado", ahogadoLlega]]) {
      for (const e of enemies.slice()) removeEnemy(e); const e = spawnZombieAt(k, X, Z - 4, { lvl: 1, forzar: true }); if (!e) { ok(k, false, "no nace"); continue; }
      e.g.position.set(e.x, e.y + (e.air || 0), e.z); e.g.visible = true; mira(); const t0 = performance.now(); while (!e.zm.piel && performance.now() - t0 < 30000) await new Promise(q => setTimeout(q, 50));
      const A = e.ari || e.sud || e.ten || e.aho; A.acc = "anda"; A.t = 9; let q = null, ms = 0, error = ""; try { for (let i = 0; i < 90; i++) zAnimate(e, dt, 0); const y = e.y + (e.air || 0) + e.h * 0.5; for (let i = 0; i < 8; i++) { const t1 = performance.now(); q = GOLPE.da(e, e.x, y, e.z + 3, 0, 0, -1, e.max * 0.01) || q; ms = performance.now() - t1; } for (let i = 0; i < 60; i++) zAnimate(e, dt, 0); renderer.render(scene, camera); } catch (x) { error = x.message + (x.stack || "").split("\n")[1]; }
      const H = e.zm.piel ? e.zm.piel.U.jGol.value.filter(v => v.w > 0).length : -1; ok(k + ".herido", q && !error && (H > 0 || k === "ariete") && Math.abs(q.x - e.x) < 1, { H, error, ms: r2(ms), en: q && [q.x - e.x, q.y - e.y, q.z - e.z].map(r2) });
      const p = CLAVO.pone(e, "ballesta", [0, 0, -72], "", ARMAS3D.geoVirote(), PR.mat); CLAVO.anda(dt); const m = CLAVO.L.at(-1)?.g.matrix.elements, d = m && Math.hypot(m[12] - GOLPE._.RES.w.x, m[13] - GOLPE._.RES.w.y, m[14] - GOLPE._.RES.w.z); ok(k + ".clavado", p && d < 0.8, d && r2(d)); removeEnemy(e); CLAVO.anda(dt);
    }
    { // el virote queda en el cuerpo, se va con el muerto y al final vuelve al suelo: ninguno se pierde ni se duplica
      let e = nace("atrasado"); for (let i = 0; i < 12 && (tiro(e, e.h * 0.55, 1), e.zm.K.V.nom[GOLPE._.RES.i] !== "hips"); i++) e = nace("atrasado"); // 1 de cada 20 veces el brazo cruza por delante y el virote queda en la mano, que cuelga lejos del cuerpo: acá se mide el del tronco
      while (CLAVO.L.length) CLAVO.L.pop(); const n0 = CLAVADAS.length; e.hp = e.max = 1e4; const pon = () => { tiro(e, e.h * 0.55, 60); return CLAVO.pone(e, "ballesta", [0, 0, -72], "virotes", ARMAS3D.geoVirote(), PR.mat); }, lejos = (x, z) => { const m = CLAVO.L[0]?.g.matrix.elements; return m ? Math.hypot(m[12] - x, m[14] - z) : 99; };
      const p1 = pon(); CLAVO.anda(dt); const d1 = lejos(e.x, e.z); for (let i = 0; i < 560; i++) CLAVO.anda(dt); const solto = CLAVADAS.length - n0, q1 = CLAVO.L.length;
      const p2 = pon(); pesCae(e); removeEnemy(e); for (let i = 0; i < 200; i++) { pesCaidos(dt); CLAVO.anda(dt); } const c = PESV.caidos.at(-1), d2 = lejos(c.x, c.z); for (let i = 0; i < 700; i++) { pesCaidos(dt); CLAVO.anda(dt); }
      ok("virote", p1 && p2 && d1 < 0.9 && d2 < 1.4 && solto === 1 && q1 === 0 && !CLAVO.L.length && CLAVADAS.length - n0 === 2 && CLAVADAS.slice(n0).every(f => Number.isFinite(f.y) && Math.abs(f.y - groundYAt(f.x, f.z)) < 0.6), { d1: r2(d1), d2: r2(d2), solto, q1, quedan: CLAVO.L.length, suelo: CLAVADAS.length - n0 });
    }
    { const v = GOLPE._.PZ.filter(b => b.t > 0); for (let i = 0; i < 200; i++) GOLPE.upd(dt); ok("pedazos", v.length > 0 && v.every(b => Number.isFinite(b.p.y) && b.p.y > -1), v.length); }
    renderPost(0.016); return R;
  });
  let mal = errs.length; for (const k in r) { console.log(r[k][0] ? "✓" : "✗", k, JSON.stringify(r[k][1] ?? "")); if (!r[k][0]) mal++; } if (errs.length) console.log([...new Set(errs)].join("\n"));
  await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
