// Peso de los cuerpos: la rodilla no da latigazos corriendo, el jugador acusa los golpes hacia donde lo empujan, y las Pesadillas se inclinan al doblar y miran a quien tienen cerca.
// Uso: node tests/peso.js
"use strict";
const path = require("path"), { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files"] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 400)); });
  await p.goto("file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/") + "?solo&prueba=modelos&intro=no", { waitUntil: "commit", timeout: 90000 });
  await p.waitForFunction(() => window.__cv, null, { timeout: 120000 });
  const r = await p.evaluate(async () => {
    const R = {}, ok = (n, v, d) => R[n] = [!!v, d], r2 = v => +v.toFixed(2), dt = 1 / 120, S = new THREE.Scene(); started = false;
    const cuerpo = voc => { const K = iniciarPose(crearCuerpo(voc)); vestirArma(K, "fusil"); S.add(K.player); return K; }, nuevo = () => Object.assign(nuevoEstado(), { onGround: true, x: 0, y: 0, z: 0, face: 0, pface: 0, sq: 1 });
    const paso = (K, s, vz, e) => { Object.assign(s, e); s.vz = vz; s.x += s.vx * dt; s.z += vz * dt; animarCuerpo(s, K, dt, { ix: 0, iz: Math.abs(vz) > 0.5 ? 1 : 0 }, s, false); };
    // corriendo derecho, ninguna rodilla gira más rápido de lo que se puede (rad/s). Antes: 41 a 51 al trotar
    for (const [n, vel, tope] of [["trote", 6.5, 42], ["sprint", 10.5, 26]]) { const V = {};
      for (const voc of ["atleta", "ingeniero", "medica", "veterinario", "grafitera", "cantante"]) { const K = cuerpo(voc), s = nuevo(); let a = null, m = 0;
        for (let q = 0; q < 4; q += dt) { paso(K, s, -Math.min(vel, q * 14), { sprinting: vel > 7 }); const k = K.legL.kn.rotation.x; if (q > 3) m = Math.max(m, Math.abs(k - a) / dt); a = k; } V[voc] = Math.round(m); S.remove(K.player); }
      ok("rodilla." + n, Object.values(V).every(v => v < tope) && V.atleta < 25, V); }
    // golpes: por cada lado, el tronco cede hacia allá y después vuelve
    { const K = cuerpo("atleta"), D = {}, w = new THREE.Vector3(), cab = s => { K.player.updateMatrixWorld(true); K.head.getWorldPosition(w); return [w.x - s.x, w.z - s.z, w.y]; };
      for (const [n, dx, dz] of [["atras", 0, 1], ["adelante", 0, -1], ["derecha", 1, 0], ["izquierda", -1, 0]]) { const s = nuevo(); K.golpe = null; for (let i = 0; i < 180; i++) paso(K, s, 0); const a = cab(s); golpeCuerpo(K, dx, dz, 1); let m = 0;
        for (let i = 0; i < 40; i++) { paso(K, s, 0); const c = cab(s); m = Math.max(m, (c[0] - a[0]) * dx + (c[1] - a[1]) * dz); } for (let i = 0; i < 360; i++) paso(K, s, 0); D[n] = [r2(m), Math.abs(K.golpe.x.x) + Math.abs(K.golpe.z.x) < 0.01 && !K.golpe.hay]; }
      ok("golpe.cede", Object.values(D).every(d => d[0] > 0.1 && d[0] < 0.6 && d[1]), D);
      // lo botan: vuela sin control, se hunde al caer y vuelve a quedar de pie
      const s = nuevo(); K.golpe = null; for (let i = 0; i < 180; i++) paso(K, s, 0); const y0 = K.hips.position.y; golpeCuerpo(K, 0, 1, 1); let va = 0, baja = 9, vz = 9; s.onGround = false; s.vy = 6;
      for (let i = 0; i < 420; i++) { if (!s.onGround) { s.vy -= 24 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.onGround = true; } } else { vz = Math.max(0, vz - 20 * dt); baja = Math.min(baja, K.hips.position.y); } paso(K, s, vz); va = Math.max(va, K.golpe.va); }
      ok("golpe.bota", va > 0.8 && y0 - baja > 0.06 && Math.abs(K.hips.position.y - y0) < 0.04 && Math.abs(K.hips.position.z) < 1e-3, [r2(va), r2(y0 - baja), r2(K.hips.position.y - y0)]);
      // golpe fuerte de frente: suelta la izquierda y después la vuelve a tomar; con uno chico o apuntando, no. Y la física no lo da vuelta: retrocede mirando a quien le pegó, quieto o corriendo
      { const R = {}; for (const [n, k, ap] of [["fuerte", 1, 0], ["chico", 0.3, 0], ["apunta", 1, 1]]) { const s = nuevo(); K.golpe = null; for (let i = 0; i < 200; i++) paso(K, s, 0, ap ? { aimT: 1 } : {}); golpeCuerpo(K, 0, 1, k); let m = 0; for (let i = 0; i < 180; i++) { paso(K, s, 0, ap ? { aimT: 1 } : {}); m = Math.max(m, K.suelta || 0); } R[n] = [r2(m), r2(K.suelta || 0)]; }
        ok("golpe.sueltaUnaMano", R.fuerte[0] > 0.8 && R.fuerte[1] < 0.02 && R.chico[0] < 0.05 && R.apunta[0] < 0.05, R);
        const G = {}, era = { ...st }; for (const [n, iz, inv] of [["quieto", 0, 0.55], ["corriendo", 1, 0.55], ["sinGolpe", 0, 0]]) { Object.assign(st, { vx: 0, vz: 6, vy: 0, face: 0, aimT: 0, invuln: inv, onGround: true, skidT: 0, dashT: 0 }); const y0 = cam.yaw; cam.yaw = 0; let g = 0; for (let i = 0; i < 12; i++) { physics(1 / 60, { ix: 0, iz, jumpHeld: false }, players[0]); g = Math.max(g, Math.abs(giroCorto(st.face))); } cam.yaw = y0; G[n] = r2(g); } Object.assign(st, era);
        ok("golpe.noDaLaEspalda", G.quieto < 0.05 && G.corriendo < 0.3 && G.sinGolpe > 1, G); }
      // agarrado por una criatura: patalea si está alzado, pisa si no, y al soltarlo vuelve a su postura. Botado: queda tendido y tocando el suelo, con el arma, y se para. La física lo baja al suelo aunque lo boten en el aire
      { const pose = () => [K.legL.th.rotation.x, K.legR.th.rotation.x, K.armL.sh.rotation.x, K.chest.rotation.y], var_ = L => r2(Math.max(...L[0].map((_, i) => Math.max(...L.map(v => v[i])) - Math.min(...L.map(v => v[i])))));
        const P = {}; for (const [n, y] of [["piso", 0], ["aire", 1.2]]) { const s = nuevo(), L = []; K.golpe = K.preso = null; for (let i = 0; i < 180; i++) paso(K, s, 0); const h0 = K.hips.position.y; let roce = 0;
          for (let i = 0; i < 200; i++) { s.y = y; paso(K, s, 0, { agT: 0.12, onGround: false }); if (i > 60) { L.push(pose()); K.player.updateMatrixWorld(true); roce = Math.max(roce, Math.abs(cuerpoBajo(K) - s.y)); } } s.y = 0; for (let i = 0; i < 240; i++) paso(K, s, 0, { agT: 0, onGround: true }); P[n] = [var_(L), r2(roce), r2(K.hips.position.y - h0), r2(K.suelta || 0)]; }
        ok("preso.forcejea", P.piso[0] > 0.4 && P.piso[1] < 0.03 && P.aire[0] > 0.6 && [P.piso, P.aire].every(v => Math.abs(v[2]) < 0.03 && v[3] < 0.02), P);
        const B = {}; for (const [n, dz] of [["espalda", 1], ["boca", -1]]) { const s = nuevo(); K.golpe = K.preso = null; for (let i = 0; i < 180; i++) paso(K, s, 0); const h0 = K.hips.position.y, c0 = cab(s)[2]; golpeCuerpo(K, 0, dz, 0.8); s.agT = 0.9; s.onGround = false; let c = 9, roce = 0, arma = 1;
          for (let i = 0; i < 480; i++) { if (s.agT > 0) { s.agT -= dt; s.onGround = !(s.agT > 0); } paso(K, s, 0); const h = cab(s); c = Math.min(c, h[2]); if (i > 20 && s.agT > 0) roce = Math.max(roce, Math.abs(cuerpoBajo(K))); if (!K.gunM.visible) arma = 0; } B[n] = [r2(c), r2(roce), arma, r2(cab(s)[2] - c0), r2(K.hips.position.y - h0), !!K.para || !!K.tumba]; }
        ok("preso.botado", Object.values(B).every(v => v[0] < 0.55 && v[1] < 0.12 && v[2] && Math.abs(v[3]) < 0.04 && Math.abs(v[4]) < 0.03 && !v[5]), B);
        // la mano libre se aferra al brazo de la criatura si le alcanza, y la suelta si se aleja
        { const g = new THREE.Object3D(), h = { elL: new THREE.Object3D(), wrL: new THREE.Object3D() }, e = { x: 0, z: -1.2, y: 0, g, zm: { K: { h } } }; g.add(h.elL, h.wrL); S.add(g); h.elL.position.set(-0.15, 1.35, -0.75); h.wrL.position.set(-0.15, 1.3, -0.15); g.updateMatrixWorld(true);
          const s = nuevo(), m = new THREE.Vector3(), D = [], de = enemies.slice(); K.golpe = K.preso = null; for (let i = 0; i < 120; i++) paso(K, s, 0); enemies.push(e); let lejos = 0;
          for (let i = 0; i < 260; i++) { if (i === 200) { g.position.z = -3; g.updateMatrixWorld(true); } paso(K, s, 0, { agT: 0.12 }); K.player.updateMatrixWorld(true); K.armL.wr.getWorldPosition(m); if (i > 60 && i < 200) D.push(Math.hypot(m.x + 0.15, m.y - 1.33)); if (i === 259) lejos = K.preso.ma.w; }
          enemies.splice(enemies.indexOf(e), 1); S.remove(g); for (let i = 0; i < 90; i++) paso(K, s, 0, { agT: 0 }); ok("preso.seAferra", Math.max(...D) < 0.2 && lejos === 0 && enemies.length === de.length, [r2(Math.max(...D)), r2(lejos)]); }
        // abatido con el arma en la mano: ni al caer salta a la espalda; al darse vuelta para arrastrarse nunca se para ni se entierra
        { const V = {}, w = new THREE.Vector3(), u = new THREE.Vector3(); for (let n = 0; n < 4; n++) { const s = nuevo(), C = K; C.golpe = C.preso = null; C.lleva = { principal: "fusil" }; try { accCuelga(C, C.lleva); } catch (e) {} for (let i = 0; i < 180; i++) paso(C, s, 0); s.face = s.pface = 0;
          let salto = 0, alto = 0, hondo = 9, tendido = 0, antes = null, ca = 0, h0 = null; for (let i = 0; i < 420; i++) { s.inmovil = true; if (i >= 200) s.arrastra = true; paso(C, s, i >= 200 ? -0.3 : 0); C.player.updateMatrixWorld(true);
            if (i < 60) { const g = C.colgadas?.principal?.g; const q = g && g.visible ? g : C.gunM; q.getWorldPosition(w); if (antes) salto = Math.max(salto, w.distanceTo(u)); u.copy(w); antes = 1; }
            if (i >= 200) { C.head.getWorldPosition(w); alto = Math.max(alto, w.y); const y = C.hips.getWorldPosition(w).y; if (h0 !== null) ca = Math.max(ca, Math.abs(y - h0)); h0 = y; if (i > 215) hondo = Math.min(hondo, cuerpoBajo(C)); } else if (i === 199) tendido = cuerpoBajo(C); }
          V[n] = [r2(salto), r2(alto), r2(hondo - Math.min(tendido, -0.06)), r2(ca)]; // hondo: cuánto más abajo que tendido y quieto (la espalda apoyada ya mide 17 cm bajo el piso: el radio del pecho es mayor que el pecho)
          s.inmovil = s.arrastra = false; for (let i = 0; i < 260; i++) paso(C, s, 0); C.sinArma = false; }
          // al empezar a arrastrarse no salta al aire (subía 15 cm en dos cuadros) ni entierra los pies; con caídas repetibles, porque cada una deja otra postura
          const Q = [0, 0, 9], azar = Math.random; for (let n = 0; n < 24; n++) { let sm = 1000 + n * 77; Math.random = () => { sm = sm * 16807 % 2147483647; return sm / 2147483647; }; const s = nuevo(), C = K; C.golpe = C.preso = null; for (let i = 0; i < 60; i++) paso(C, s, 0); s.face = s.pface = 0;
            let h0 = 0; for (let i = 0; i < 262; i++) { s.inmovil = true; if (i >= 200) s.arrastra = true; paso(C, s, i >= 200 ? -0.3 : 0); if (i < 199) continue; C.player.updateMatrixWorld(true); const h = C.hips.getWorldPosition(w).y; if (i === 199) h0 = h; else if (i <= 206) Q[0] = Math.max(Q[0], h - h0);
              if (i >= 200) { const b = Math.min(...[C.legL, C.legR].flatMap(l => [l.an.getWorldPosition(w).y, l.to.getWorldPosition(w).y])); Q[2] = Math.min(Q[2], b); if (b < 0) Q[1]++; } }
            s.inmovil = s.arrastra = false; for (let i = 0; i < 260; i++) paso(C, s, 0); C.sinArma = false; } Math.random = azar;
          ok("abatido.noSaltaAlArrastrarse", Q[0] < 0.05 && Q[1] === 0, Q.map(r2));
          ok("abatido.seDaVuelta", Object.values(V).every(v => v[0] < 0.2 && v[1] < 0.75 && v[2] > -0.03), V); }
        // en el suelo ni el arma larga ni el fierro quedan enterrados, y al pararse de espaldas la mano izquierda carga el peso
        { const C = K, s = nuevo(), w = new THREE.Vector3(), q = new THREE.Quaternion(); C.golpe = C.preso = null; C.lleva = { principal: "fusil", cuerpo: "tubo" }; accCuelga(C, C.lleva); for (let i = 0; i < 180; i++) paso(C, s, 0); const H = { cae: 9, vuelta: 9 };
          for (let i = 0; i < 420; i++) { s.inmovil = true; s.arrastra = i >= 200; paso(C, s, i >= 200 ? -0.3 : 0); C.player.updateMatrixWorld(true); if (i < 80) continue;
            for (const r of ["principal", "cuerpo"]) { const g = C.colgadas[r], b = new THREE.Box3().setFromObject(ARMAS3D.malla(g.id)); g.g.getWorldQuaternion(q); const y = g.g.getWorldPosition(w).y; for (const z of [b.min.z, b.max.z]) { const v = y + new THREE.Vector3(0, 0, z).applyQuaternion(q).y, f = i < 200 ? "cae" : "vuelta"; H[f] = Math.min(H[f], v); } } }
          for (const k in H) H[k] = r2(H[k]); ok("abatido.armasSobreElSuelo", H.cae > -0.03 && H.vuelta > -0.06, H);
          s.inmovil = s.arrastra = false; for (let i = 0; i < 260; i++) paso(C, s, 0); C.sinArma = false; for (let i = 0; i < 60; i++) paso(C, s, 0); C.golpe = C.preso = null; golpeCuerpo(C, 0, 1, 0.8); s.agT = 0.9; let mano = 0, pie = 0;
          for (let i = 0; i < 180; i++) { s.agT = Math.max(0, s.agT - dt); paso(C, s, 0); C.player.updateMatrixWorld(true); const u = C.para ? C.para.u : 0; if (u > 0.12 && u < 0.36) mano = Math.max(mano, C.armL.wr.getWorldPosition(w).y); if (u > 0.4 && u < 0.7) pie = Math.max(pie, C.legR.an.getWorldPosition(w).y); }
          ok("preso.separaConLaMano", mano < 0.22 && pie < 0.2, [r2(mano), r2(pie)]); }
        // al caer después de volar da un paso: los pies se separan y después se juntan
        { const s = nuevo(), a = new THREE.Vector3(), c = new THREE.Vector3(), D = () => { K.player.updateMatrixWorld(true); K.legL.an.getWorldPosition(a); K.legR.an.getWorldPosition(c); return Math.abs(a.z - c.z); }; K.golpe = K.preso = null; for (let i = 0; i < 180; i++) paso(K, s, 0); golpeCuerpo(K, 0, 1, 1); let vz = 6, m = 0; s.onGround = false; s.vy = 6;
          for (let i = 0; i < 300; i++) { if (!s.onGround) { s.vy -= 24 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.onGround = true; } } else { vz = Math.max(0, vz - 26 * dt); if (vz < 1 && i < 160) m = Math.max(m, D()); } paso(K, s, vz); } ok("golpe.frenaConUnPaso", m > 0.3 && D() < 0.25, [r2(m), r2(D())]); }
        // al frenar del trote clava un pie adelante y después los junta; al caer de un salto parado, lo mismo y más abierto
        { const s = nuevo(), a = new THREE.Vector3(), c = new THREE.Vector3(), D = () => { K.player.updateMatrixWorld(true); K.legL.an.getWorldPosition(a); K.legR.an.getWorldPosition(c); return [Math.abs(a.z - c.z), Math.abs(a.x - c.x)]; }; K.golpe = K.preso = null; for (let i = 0; i < 120; i++) paso(K, s, -5.4); let v = 5.4, m = 0;
          for (let i = 0; i < 200; i++) { v = Math.max(0, v - 26 * dt); paso(K, s, -v); if (!v && i < 40) m = Math.max(m, D()[0]); } const f = D()[0]; ok("frena.clavaUnPie", m > 0.3 && f < 0.25, [r2(m), r2(f)]);
          const q0 = D(); s.onGround = false; s.vy = 7; let z = 0, x = 0, n = 0; for (let i = 0; i < 260; i++) { if (!s.onGround) { s.vy -= 24 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.onGround = true; } } else n++; paso(K, s, 0); if (n > 12 && n < 30) { const d = D(); z = Math.max(z, d[0]); x = Math.max(x, d[1]); } } const e = D(); ok("cae.abreLosPies", z > 0.18 && x > q0[1] + 0.05 && e[0] < 0.25, [r2(z), r2(x), r2(q0[1]), r2(e[0])]); }
        const era = { ...st }, piso = groundYAt(st.x, st.z, st.y); Object.assign(st, { y: piso + 1.5, vy: 0, agT: 0.8, onGround: false }); for (let i = 0; i < 36; i++) physics(1 / 60, { ix: 0, iz: 0 }, players[0]); const cae = r2(st.y - piso); Object.assign(st, { y: piso + 1.5, vy: 0 }); for (let i = 0; i < 30; i++) { st.agT = 0.12; physics(1 / 60, { ix: 0, iz: 0 }, players[0]); } const cuelga = r2(st.y - piso); Object.assign(st, era);
        ok("preso.caeSiNadieLoSostiene", Math.abs(cae) < 0.02 && cuelga > 1.45, [cae, cuelga]); }
      // otro jugador: la red solo trae su velocidad; correr y frenar no parecen golpe
      const o = nuevo(); K.golpe = null; let falso = 0; for (let q = 0; q < 4; q += dt) { paso(K, o, -(q < 2 ? Math.min(10.5, q * 24) : Math.max(0, 10.5 - (q - 2) * 24)), { sprinting: q < 2 }); if (K.golpe.hay) falso++; } for (let i = 0; i < 6; i++) paso(K, o, 11); ok("golpe.otros", !falso && K.golpe.hay && K.golpe.fx < 0, [falso, K.golpe.hay]); S.remove(K.player); }
    // Pesadillas: quietas, la cabeza va hacia quien está al lado; corriendo en curva, se inclinan hacia adentro
    const T = Object.keys(PES_PESO); await Promise.all(T.map(k => pesTrae(k))); const X = st.x, Z = st.z - 6, q0 = new THREE.Quaternion(), M = {}, C = {}; let mal = 0, mal2 = 0;
    for (const k of T) { for (const e of enemies.slice()) removeEnemy(e); const e = spawnZombieAt(k, X, Z, { lvl: 1, forzar: true }), nac = [st.x, st.z]; e.air = 0; e.pes.acc = "anda"; e.prov = 9; e.g.rotation.y = 0; e.g.visible = true; camera.position.set(X, 1.6, Z + 6); camera.lookAt(X, 1.2, Z); camera.updateMatrixWorld(true);
      const pon = () => { e.g.position.set(e.x, e.y, e.z); }, ca = PES_PESO[k].cab[0][1], anda = (n, f) => { let m = 0; for (let i = 0; i < n; i++) { f && f(i); pon(); JEFX[k].anima(e, 1 / 60, 0); m += e.zm.K ? (() => { e.g.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0, -1).applyQuaternion(e.zm.K.h[ca].getWorldQuaternion(q0)); return Math.atan2(-v.x, -v.z); })() : 0; } return m / n; };
      const g = l => { st.x = X - l * 5; st.z = Z - 4; anda(90); return anda(240); }, iz = g(1), de = g(-1); M[k] = [r2(iz), r2(de)]; if (iz - de < 0.7) mal++;
      st.x = nac[0]; st.z = nac[1]; let gi = 0; anda(150, () => { gi += 1.4 / 60; e.g.rotation.y = gi; e.x -= Math.sin(gi) * 5 / 60; e.z -= Math.cos(gi) * 5 / 60; camera.position.set(e.x, 1.6, e.z + 6); camera.lookAt(e.x, 1.2, e.z); camera.updateMatrixWorld(true); }); let s = 0; const raiz = PESP[k].raiz; anda(120, () => { gi += 1.4 / 60; e.g.rotation.y = gi; e.x -= Math.sin(gi) * 5 / 60; e.z -= Math.cos(gi) * 5 / 60; camera.position.set(e.x, 1.6, e.z + 6); camera.lookAt(e.x, 1.2, e.z); camera.updateMatrixWorld(true); s += e.zm.R[raiz][2] / 120; });
      C[k] = r2(s); if (!(s > 0.04 && s < 0.35)) mal2++; }
    ok("pesadillas.miran", !mal, M); ok("pesadillas.seInclinan", !mal2, C); return R;
  });
  let mal = errs.length; for (const k in r) { console.log(r[k][0] ? "✔" : "✗", "peso." + k, JSON.stringify(r[k][1])); if (!r[k][0]) mal++; } if (errs.length) console.log([...new Set(errs)].join("\n"));
  await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
