// Metrorunners · tests/cuerpo-cuerpo.js — jugando de verdad con el clic: serie de golpes, golpe cargado, punto débil, brazo en primera persona y escopeta de cerca.
// Uso: node tests/cuerpo-cuerpo.js   (CHROMIUM=ruta si no está el de Playwright; ~40 s)
"use strict";
const { abre } = require("../tools/tester/oido.js");
(async () => {
  const { p, cierra } = await abre(); let mal = 0;
  const R = await p.evaluate(() => {
    Object.defineProperty(document, "pointerLockElement", { configurable: true, get: () => canvas }); // el navegador suelta el mouse si la máquina va cargada, y sin él no hay clic derecho
    const R = {}, ok = (n, v, d) => R[n] = [!!v, d], paso = n => { for (let i = 0; i < n; i++) __paso(1000 / 60); }, b = enMano();
    for (const id of ["tubo", "machete", "hacha", "bombeo"]) if (!b.quantity(id)) b.add(id, 1); b.add("c12", 60);
    const pon = id => { oLimpia(); b.ponerEnRanura(id, ARMAS[id].ranura); empunar(id); AR.cd = AR.golpeT = 0; paso(30); };
    // pega hasta matar o s segundos; devuelve [segundo, daño, tipo]
    const pega = (id, k, d, s, der) => { pon(id); if (ARMAS[id].mun) b.cargar(id, 99); const e = oPon(k, d); e.piensa = 0; e.stun = 99; e.kbRes = 0; const g = []; let t = 0;
      while (e.hp > 0 && t < s) { mouseR = !!der && AR.carga < der && AR.golpe <= 0 && !g.length; mouseL = !der && (!ARMAS[id].mun || Math.floor(t * 30) % 2 === 0); const h = e.hp; paso(1); t += 1 / 60; st.hp = hpMax(); if (e.hp < h) g.push([+t.toFixed(2), Math.round(h - e.hp), AR.tipo && Object.keys(PEG).find(q => PEG[q] === AR.tipo), e.pes.parte]); }
      mouseL = mouseR = false; paso(10); return { g, muere: e.hp <= 0, t }; };
    setFP(true); cam.pitch = -0.35; // mira sobre la criatura: sin punto débil
    const S = {}; for (const id in ARMAS) if (ARMAS[id].serie) { /* el último golpe es el Balón reventando */ const n = ARMAS[id].serie.length, q = pega(id, "balon", 1.9, 6); S[id] = q.g.map(x => x[2]).join(); if (q.g.some((x, i) => i < q.g.length - 1 && x[2] !== ARMAS[id].serie[i % n])) S.mal = id; if (!q.muere) S.mal = id + " no mata"; }
    ok("serie", !S.mal, S);
    const c0 = pega("tubo", "balon", 1.9, 3, 0.35), c1 = pega("tubo", "balon", 1.9, 3, 1); ok("cargado", c0.g[0] && c1.g[0] && c1.g[0][1] > 1.4 * c0.g[0][1] && c1.g[0][1] > 60, [c0.g, c1.g]);
    pon("tubo"); mouseR = true; paso(3); mouseR = false; paso(60); ok("unToqueTambienCae", AR.carga === 0 && AR.golpeT <= 0.6 && AR.fuerte >= CONFIG.pelea.carga.minimo, [AR.carga, AR.fuerte]);
    pon("tubo"); mouseR = true; paso(20); empunar("bombeo"); paso(5); mouseR = false; ok("cambiarSueltaLaCarga", AR.carga === 0 && AR.id === "bombeo", AR.carga);
    cam.pitch = 0.12; const d = pega("tubo", "atrasado", 1.6, 2); ok("puntoDebil", d.g.some(x => x[3] === "debil") || d.muere, d.g);
    // el golpe entra con un paso si quedó apenas fuera de alcance; no si está lejos, si uno retrocede, ni contra el Ariete
    const paso1 = (d, atras, ariete) => { pon("hacha"); st.vx = st.vz = 0; const e = oPon("atrasado", d); e.piensa = 0; e.stun = 99; if (ariete) e.ari = {}; cam.yaw = Math.atan2(-(e.x - st.x), -(e.z - st.z)); const x = st.x, z = st.z; keys.KeyS = atras; golpear(armaInfo(), 0); const hacia = (e.x - x) / d, hz = (e.z - z) / d; paso(18); const r = +((st.x - x) * hacia + (st.z - z) * hz).toFixed(2); keys.KeyS = false; if (ariete) e.ari = null; AR.pasoE = null; paso(20); return r; };
    const P1 = [paso1(3.2), paso1(6), paso1(3.2, true), paso1(3.2, false, true)]; ok("elGolpeDaUnPaso", P1[0] > 0.4 && P1[0] < 1.6 && Math.abs(P1[1]) < 0.05 && P1[2] <= 0 && Math.abs(P1[3]) < 0.05, P1);
    // el antebrazo entra desde abajo a la derecha, en todos los golpes
    const alto = {}; for (const id of ["tubo", "machete", "hacha"]) { pon(id); let m = -9; for (let i = 0; i < 150; i++) { mouseL = i < 100; paso(1); const K = fpBrazos.K, v = new THREE.Vector3(), w = new THREE.Vector3(); K.player.updateWorldMatrix(true, true); K.armR.el.getWorldPosition(v); K.armR.wr.getWorldPosition(w); camera.worldToLocal(v); camera.worldToLocal(w); m = Math.max(m, v.y - w.y); } mouseL = false; alto[id] = +m.toFixed(2); }
    ok("brazoDesdeAbajo", Object.values(alto).every(v => v < 0.05), alto);
    cam.pitch = 0.05; const e4 = pega("bombeo", "apretados", 4, 3), e14 = pega("bombeo", "apretados", 14, 4); ok("escopeta", e4.g.length === 1 && e4.muere && e14.muere && e14.g.length <= 3, [e4.g, e14.g]);
    return R;
  });
  for (const k in R) { if (!R[k][0]) mal++; console.log((R[k][0] ? "✔ " : "✗ ") + k + (R[k][0] ? "" : " " + JSON.stringify(R[k][1]))); }
  if (p.errs.length) { mal++; console.log("✗ consola " + p.errs.join(" | ")); }
  await cierra(); console.log(mal ? mal + " falla(s) en cuerpo a cuerpo" : "cuerpo a cuerpo OK"); process.exit(mal ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
