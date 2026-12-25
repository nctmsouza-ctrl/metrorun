// Pelear con todo el cuerpo: quien apunta o pega se planta sin que le resbalen los pies, el golpe parte en la cadera, y al frenar el cuerpo se echa atrás.
// Uso: node tests/pelea.js
"use strict";
const path = require("path"), { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files"] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 400)); });
  await p.goto("file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/") + "?solo&prueba=modelos&intro=no", { waitUntil: "commit", timeout: 90000 });
  await p.waitForFunction(() => window.__cv, null, { timeout: 120000 });
  const r = await p.evaluate(() => {
    const R = {}, ok = (n, v, d) => R[n] = [!!v, d], r2 = v => +v.toFixed(2), dt = 1 / 120, S = new THREE.Scene(), w = new THREE.Vector3(), VOC = ["atleta", "ingeniero", "medica", "veterinario", "grafitera", "cantante"]; started = false;
    const cuerpo = (voc, arma) => { const K = iniciarPose(crearCuerpo(voc)); vestirArma(K, arma); S.add(K.player); return K; }, nuevo = () => Object.assign(nuevoEstado(), { onGround: true, x: 0, y: 0, z: 0, face: 0, pface: 0, sq: 1 });
    const paso = (K, s, vz, e, inp) => { Object.assign(s, e); s.vz = vz; s.z += vz * dt; animarCuerpo(s, K, dt, inp || { ix: 0, iz: Math.abs(vz) > 0.5 ? 1 : 0 }, s, false); K.player.updateMatrixWorld(true); };
    const pies = K => [K.legL, K.legR].map(l => l.an.getWorldPosition(w).toArray());
    // apoyado: a menos de 4 mm de su altura de reposo. Devuelve lo que se corrió en ese cuadro
    const corre = (a, q, piso) => Math.max(...q.map((c, i) => a && Math.max(c[1], a[i][1]) < piso + 0.004 ? Math.hypot(c[0] - a[i][0], c[2] - a[i][2]) : 0));
    const golpe = (K, s, tipo, dur, f) => { const G = PEG[tipo]; for (let t = 0; t < dur; t += dt) { K.golpeQ = G; K.golpeK = Math.max(0.001, t / dur); paso(K, s, 0); f && f(t / dur); } K.golpeK = 0; };
    { const D = {}, E = {}, G = {}; let malA = 0, malP = 0;
      for (const voc of VOC) {
        const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 240; i++) paso(K, s, 0); const h0 = K.hips.position.y, piso = pies(K)[0][1]; let a = null, res = 0;
        for (let i = 0; i < 240; i++) { paso(K, s, 0, { aimT: 0.3 }); const q = pies(K); res += corre(a, q, piso); a = q; }
        const q = pies(K), sep = q[1][2] - q[0][2], baja = h0 - K.hips.position.y;
        for (let i = 0; i < 480; i++) paso(K, s, 0, { aimT: 0 }); const f = pies(K);
        D[voc] = [r2(sep), r2(baja), r2(res), r2(Math.abs(f[1][2] - f[0][2]))]; if (!(sep > 0.25 && baja > 0.02 && res < 0.03 && K.fir.w < 0.01 && Math.abs(K.hips.position.z) < 1e-3)) malA++; S.remove(K.player);
        const T = cuerpo(voc, "tubo"), z = nuevo(); for (let i = 0; i < 240; i++) paso(T, z, 0);
        for (const tipo of ["derecha", "reves", "punta", "remate"]) { let g0 = 0, g1 = 0, ad = 0, rs = 0, an = null, uC = 0, uB = 0, mC = 0, mB = 0, pC = T.hips.rotation.y, pB = T.armR.sh.rotation.x;
          golpe(T, z, tipo, 0.55, u => { const g = T.hips.rotation.y; g0 = Math.min(g0, g); g1 = Math.max(g1, g); ad = Math.max(ad, -T.hips.position.z); const q = pies(T); rs += corre(an, q, piso); an = q;
            if (u > 0.17 && u < 0.5) { const c = Math.abs(g - pC), b2 = Math.abs(T.armR.sh.rotation.x - pB); if (c > mC) { mC = c; uC = u; } if (b2 > mB) { mB = b2; uB = u; } } pC = g; pB = T.armR.sh.rotation.x; });
          (E[tipo] = E[tipo] || {})[voc] = [r2(g1 - g0), r2(ad), r2(rs)]; if (!(g1 - g0 > (tipo === "remate" ? 0.25 : 0.5) && ad > 0.08 && rs < 0.05)) malP++; if (tipo === "derecha") G[voc] = [r2(uC), r2(uB)]; }
        for (let i = 0; i < 480; i++) paso(T, z, 0); if (T.fir.w > 0.01) malP++; S.remove(T.player); }
      ok("apuntar.plantado", !malA, D); ok("pegar.cadera", !malP, E); ok("pegar.cadenaDelCuerpo", Object.values(G).every(g => g[0] <= g[1] + 0.02), G); }
    { const D = {}; let mal = 0; // frenar en seco desde trote y sprint, con el pie en cualquier punto del paso
      for (const voc of VOC) for (const v0 of [6.5, 10.5]) { const K = cuerpo(voc, "fusil"); let rod = 0, atras = 0, ade = 0, fin = 0;
        for (let f = 0; f < 6; f++) { const s = nuevo(); for (let i = 0; i < 300 + f * 6; i++) paso(K, s, -v0, { sprinting: v0 > 7 }); let v = v0, k0 = null;
          for (let i = 0; i < 90; i++) { v = Math.max(0, v - (v > P.runSpeed ? P.frenoSprint : P.friction) * dt); paso(K, s, -v, { sprinting: false }, { ix: 0, iz: 0 }); const k = [K.legL.kn.rotation.x, K.legR.kn.rotation.x]; if (k0) rod = Math.max(rod, ...k.map((x, j) => Math.abs(x - k0[j]) / dt)); k0 = k;
            K.head.getWorldPosition(w); const hz = w.z; K.hips.getWorldPosition(w); atras = Math.max(atras, hz - w.z); if (v < 5) ade = Math.max(ade, ...pies(K).map(c => w.z - c[2])); }
          const q = pies(K); fin = Math.max(fin, ...q.map(c => Math.hypot(c[0], c[2] - s.z))); }
        D[voc + v0] = [Math.round(rod), r2(atras), r2(ade), r2(fin)]; if (!(rod < 55 && atras > 0.1 && ade > 0.15 && fin < 0.35)) mal++; S.remove(K.player); }
      ok("frenar.echadoAtras", !mal, D); }
    return R;
  });
  let mal = errs.length; for (const k in r) { console.log(r[k][0] ? "✔" : "✗", "pelea." + k, JSON.stringify(r[k][1])); if (!r[k][0]) mal++; } if (errs.length) console.log([...new Set(errs)].join("\n"));
  await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
