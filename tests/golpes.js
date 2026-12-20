// Metrorunners · tests/golpes.js — en el Maipú real: niebla solo en los bordes, edificios enteros, cuerpo suelto al morir, sangre, tiro a la cabeza y barra de jefe.
// Uso: node tests/golpes.js
"use strict";
const path = require("path"), { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files"] }), p = await b.newPage({ viewport: { width: 960, height: 540 } }), errs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" || /WebGLProgram/.test(m.text())) errs.push(m.text().slice(0, 600)); });
  await p.goto("file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/") + "?solo&prueba=real&intro=no", { waitUntil: "commit", timeout: 90000 });
  await p.waitForFunction(() => window.__cv, null, { timeout: 120000 });
  const r = await p.evaluate(() => {
    const R = {}, ok = (n, v, d) => R[n] = [!!v, d];
    // niebla: nada en medio del mapa, muro al mirar hacia afuera, y la arena del duelo queda libre
    const B = CONFIG.mundo.nieblaBorde.real, q = [nieblaBorde(224, -125, -800, 20), nieblaBorde(800, 0, B.x1 + 60, 0), nieblaBorde(1500, -200, 1520, -200), nieblaBorde(0, B.z0 - 30, 0, B.z0 - 50)];
    ok("niebla", q[0] === 0 && q[1] > 0.9 && q[2] === 0 && q[3] > 0.55 && q[3] < 0.65, q.map(v => +v.toFixed(2)));
    // desde la plaza no se apaga ningún edificio
    st.x = 224; st.z = -125; camera.position.set(224, 6, -125); CICLO.aplicar && CICLO.aplicar(0); scene.fog.density = CONFIG.mundo.densidadNiebla; updArq(0.3, true);
    const tapados = ALODM.filter(m => !m.visible && !m.userData.cerca && !/^@tv/.test(m.userData.ch || "")).length; ok("edificios", !tapados && typeof LEJANAS === "undefined", tapados);
    renderPost(0.016);
    // sombras: el recuadro sigue al jugador (hasta 18 m adelante) y avanza de a puntos enteros; panderetas y rejas con su material propio
    const eje = () => { const d = LUZ_DIR.clone().normalize(), a = new THREE.Vector3(d.z, 0, -d.x).normalize(); return sunTarget.position.dot(a) / ((sunL.shadow.camera.right - sunL.shadow.camera.left) / sunL.shadow.mapSize.x); };
    updShadow(224, -125); const s0 = eje(), lejosS = Math.hypot(sunTarget.position.x - 224, sunTarget.position.z + 125); updShadow(224.37, -124.2); const s1 = eje(), q0 = sunL.position.toArray().join(); updShadow(224.38, -124.21); ok("sombras", sunL.parent === scene && sunL.shadow.map && lejosS < 26 && q0 === sunL.position.toArray().join() && Math.abs(s1 - s0 - Math.round(s1 - s0)) < 1e-2, [+lejosS.toFixed(2), +(s1 - s0).toFixed(3)]);
    const hay = k => BATM.some(m => m.name === k); ok("panderetas y rejas", hay("LJ_PAN") && hay("LJ_FIE") && ["fierro", "pand"].every(k => ALODM.some(m => m.material === AQM[k] || m.material === AQM[k + "#"])), [hay("LJ_PAN"), hay("LJ_FIE"), Object.keys(AQM).filter(k => /^(fierro|pand)/.test(k))]);
    // cuerpo suelto: cae, se queda quieto del todo, sobre el piso, y vuelve a pararse
    const K = CUERPO, w = new THREE.Vector3(), y = g => g.getWorldPosition(w).y, pos = { x: -300, y: 0.15, z: -9 }, s = Object.assign({}, st, pos, { vx: 4, vz: 0, vy: 0, inmovil: false, arrastra: false, onGround: true, sliding: false, flipT: 0, skidT: 0, dashT: 0, trepa: null, face: 0.6 }), an = n => { for (let i = 0; i < n; i++) animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 0 }, pos, false); K.player.updateMatrixWorld(true); };
    an(20); s.inmovil = true; s.vx = 0; an(320); const a = [...K.rag.p], h = [y(K.head), y(K.hips), y(K.legL.kn), y(K.legR.an)]; an(60); const quieto = K.rag.fin && a.every((v, i) => v === K.rag.p[i]);
    ok("ragdoll", quieto && h.every(v => v > 0.13 && v < 0.75), h.map(v => +v.toFixed(2)));
    s.arrastra = true; s.vx = 0.6; an(60); const gatea = !K.rag && K.caeW === 1; s.inmovil = s.arrastra = false; s.vx = 0; an(120); ok("se para", gatea && y(K.head) > 1.3 && !K.ragSal && Math.abs(K.hips.position.z) < 1e-6, +y(K.head).toFixed(2));
    // sangre y señal: el tiro al cuerpo sangra sin señal; a la cabeza, las dos cosas; la plancha del Ariete no sangra
    const vivas = () => SANGRE._.G.filter(g => g.t > 0).length, gasta = () => { for (let i = 0; i < 200; i++) SANGRE.upd(0.02); }, e = { x: 0, z: 0, y: 0, h: 1.7 };
    camera.position.set(-300, 2, -5); SANGRE.tiro(e, -300, 1.2, -9, 1, 0, 0, false, 0); const n1 = vivas(), m0 = +SANGRE._.mk.style.opacity || 0; gasta(); const manchas = SANGRE._.D.reduce((n, d) => n + d.L.filter(m => m.t > 0).length, 0);
    SANGRE.tiro(e, -300, 1.6, -9, 1, 0, 0, true, 0); SANGRE.marca(); const n2 = vivas(), m1 = +SANGRE._.mk.style.opacity; gasta(); SANGRE.tiro({ ari: {} }, -300, 1.2, -9, 1, 0, 0, false, 0);
    ok("sangre", n1 > 4 && n2 > n1 && !m0 && m1 === 1 && !vivas() && manchas > 0 && !(+SANGRE._.mk.style.opacity), [n1, n2, manchas]);
    ok("cabeza", enCabeza({ ari: {} }, true, 1) && !enCabeza({ ari: {} }, true, 0) && enCabeza({}, true, 0) && !enCabeza({}, false, 0) && enCabeza({ jx: "tendido" }, false, 1) && !enCabeza({ jx: "tendido" }, true, 0));
    // barra: solo el jefe que pelea
    const z = Object.assign(arieteLlega(), { x: st.x + 6, z: st.z, y: st.y }), bb = document.getElementById("bossbar"); z.prov = 0; hud(0.05); const antes = bb.hidden; z.prov = 8; hud(0.05); const en = !bb.hidden && bb.getBoundingClientRect().height < 40; const comun = spawnZombieAt("apretados", st.x + 2, st.z, { forzar: true }); comun.prov = 8; z.hp = 0; hud(0.05); ok("barra", antes && en && bb.hidden && !comun.hb.visible, [antes, en, bb.hidden]);
    renderPost(0.016); return R;
  });
  let mal = errs.length; for (const k in r) { console.log(r[k][0] ? "✓" : "✗", k, JSON.stringify(r[k][1] ?? "")); if (!r[k][0]) mal++; } if (errs.length) console.log([...new Set(errs)].join("\n"));
  await b.close(); process.exit(mal ? 1 : 0);
})();
