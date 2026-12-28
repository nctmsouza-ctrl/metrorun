// Ninguna acción solo con los brazos: cambiar de arma guarda una y saca la otra sin saltos, recargar y saltar mueven el cuerpo, y caer de más alto hunde más.
// Uso: node tests/acciones.js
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
    const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), RAN = { principal: "fusil", secundaria: "pistol", cuerpo: "tubo" };
    { const D = {}; let mal = 0; // cambiar de arma: nada aparece de golpe, y lo que no está en la mano se ve colgado
      for (const voc of VOC) { const K = cuerpo(voc, "pistol"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 120; i++) paso(K, s, 0);
        const tip = g => g.localToWorld(v1.set(0, 0, 0)).toArray(), donde = () => { const o = {}; for (const r in RAN) { const c = K.colgadas[r].g; o[r] = K.armaG.visible && K.arma === RAN[r] ? tip(K.armaG) : c.visible ? tip(c) : null; } return o; };
        let salto = 0, falta = 0, doble = 0, a = donde(), n = 0;
        for (const id of ["fusil", "tubo", "pistol", "tubo", "fusil", "pistol"]) { armaCambia(K, id); for (let i = 0; i < 90; i++) { paso(K, s, 0); accCuelga(K, K.lleva); const q = donde(); for (const r in RAN) { if (!q[r]) falta++; else if (a[r]) salto = Math.max(salto, Math.hypot(...q[r].map((c, k) => c - a[r][k])) / dt); if (K.arma === RAN[r] && K.armaG.visible && K.colgadas[r].g.visible) doble++; } a = q; } if (K.arma !== id || K.cambio) n++; }
        D[voc] = [r2(salto), falta, doble, n]; if (!(salto < 32 && !falta && !doble && !n)) mal++; S.remove(K.player); }
      ok("cambio.nadaAparece", !mal, D); }
    { const K = cuerpo("medica", "pistol"), s = nuevo(); for (let i = 0; i < 60; i++) paso(K, s, 0); armaCambia(K, "fusil"); for (let i = 0; i < 6; i++) paso(K, s, 0); armaCambia(K, "tubo"); for (let i = 0; i < 90; i++) paso(K, s, 0); const a = K.arma;
      armaCambia(K, "fusil"); paso(K, s, 0); s.inmovil = true; for (let i = 0; i < 6; i++) paso(K, s, 0); ok("cambio.seArrepiente", a === "tubo" && K.arma === "fusil" && !K.cambio && K.armaG.visible, [a, K.arma]); S.remove(K.player); }
    { const D = {}; let mal = 0; // recargar: baja, mira el arma, y vuelve entero
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 240; i++) paso(K, s, 0); const h0 = K.hips.position.y, c0 = K.head.getWorldDirection(v1).y;
        for (let i = 0; i < 120; i++) { K.recargando = 0.001 + i / 121; if (i === 40) accRecarga(K, 1); paso(K, s, 0); if (i === 60) D[voc] = [r2(h0 - K.hips.position.y), r2(Math.abs(K.head.getWorldDirection(v1).y - c0))]; } K.recargando = 0; for (let i = 0; i < 480; i++) paso(K, s, 0);
        D[voc].push(r2(Math.abs(h0 - K.hips.position.y))); if (!(D[voc][0] > 0.03 && D[voc][1] > 0.25 && D[voc][2] < 0.02)) mal++; S.remove(K.player); }
      ok("recarga.cuerpoEntero", !mal, D); }
    { const D = {}; let mal = 0; // caer: las rodillas reciben, más mientras más alto, y los pies no se entierran
      for (const voc of VOC) { const o = []; let piso = 9; for (const h of [1.2, 4]) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 120; i++) paso(K, s, 0); const h0 = K.hips.position.y; s.y = h; s.onGround = false; s.vy = 0; let hondo = 0;
          for (let i = 0; i < 240; i++) { if (!s.onGround) { s.vy -= P.gravity * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.onGround = true; } } paso(K, s, 0); if (s.onGround) { s.vy = 0; hondo = Math.max(hondo, h0 - K.hips.position.y); piso = Math.min(piso, ...pies(K).map(c => c[1])); } }
          o.push(r2(hondo)); S.remove(K.player); }
        D[voc] = [...o, r2(piso)]; if (!(o[0] > 0.04 && o[1] > o[0] + 0.08 && piso > 0.05)) mal++; }
      ok("caer.conPeso", !mal, D); }
    { const D = {}; let mal = 0; // en el aire nada queda tieso: de despegar a caer, el cuerpo cambia en cada décima de segundo, parado y corriendo
      for (const voc of VOC) { D[voc] = []; for (const v of [0, -7]) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 120; i++) paso(K, s, v); s.onGround = false; s.vy = P.jumpVel; s.y = 0.001; let quieto = 9, a = null;
          const J = () => [K.legL.th, K.legL.kn, K.legR.th, K.legR.kn, K.spine, K.chest, K.head, K.armR.sh].map(o => o.rotation.x);
          for (let i = 0; !s.onGround && i < 200; i++) { s.vy -= P.gravity * dt; s.y += s.vy * dt; if (s.y <= 0) break; if (i % 12 === 0) { const j = J(); if (a) quieto = Math.min(quieto, j.reduce((t, x, k) => t + Math.abs(x - a[k]), 0)); a = j; } paso(K, s, v); }
          D[voc].push(r2(quieto)); if (!(quieto > 0.25)) mal++; S.remove(K.player); } }
      ok("salto.nuncaTieso", !mal, D); }
    { const D = {}; let mal = 0; // deslizarse: baja, apoya la palma, no queda tieso, y sale sin saltos hasta correr. La voltereta parte y termina estirada
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 180; i++) paso(K, s, -9); const J = () => [K.legL.th, K.legL.kn, K.legR.th, K.legR.kn, K.spine, K.chest, K.head].map(o => o.rotation.x), alto = K.hips.position.y;
        let bajo = 9, palma = 9, quieto = 9, tiron = 0, a = null, h = null, v = 9; s.sliding = true;
        for (let i = 0; i < 180; i++) { if (i === 110) s.sliding = false; v = s.sliding ? 11 - i * dt * 5 : 9; paso(K, s, -v); const y = K.head.getWorldPosition(v1).y; if (h !== null && i > 1) tiron = Math.max(tiron, Math.abs(y - h) / dt); h = y;
          if (i > 25 && i < 108) { bajo = Math.min(bajo, K.hips.position.y); palma = Math.min(palma, Math.abs(K.armL.wr.localToWorld(v2.copy(K.agI)).y - 0.035)); if (i % 12 === 0) { const j = J(); if (a) quieto = Math.min(quieto, j.reduce((t, x, k) => t + Math.abs(x - a[k]), 0)); a = j; } } }
        const vuelve = Math.abs(K.hips.position.y - alto); s.onGround = false; s.vy = 6; s.jt = 4; s.flipDir = -1; s.flipDur = s.flipT = 0.6; let o = 0; const R = []; for (let i = 0; i < 70; i++) { s.vy -= P.gravity * dt; s.y += s.vy * dt; paso(K, s, 4); R.push(K.legL.kn.rotation.x); }
        const V = [-R[8], -Math.min(...R), -R[69]]; D[voc] = [r2(bajo), r2(palma), r2(quieto), r2(tiron), r2(vuelve), ...V.map(r2), !!K.des];
        if (!(bajo < 0.4 && palma < 0.06 && quieto > 0.12 && tiron < 9 && vuelve < 0.12 && V[1] > V[0] + 0.6 && V[1] > V[2] + 0.6 && !K.des)) mal++; S.remove(K.player); }
      ok("desliza.cuerpoEntero", !mal, D); }
    { const D = {}; let mal = 0; // contra el suelo: deslizándose ninguna bota queda enterrada, y al rodar algo del cuerpo siempre lo toca y nada flota
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 120; i++) paso(K, s, -9); s.sliding = true; let bota = 9, flota = 0, hunde = 9; const bajo = () => Math.min(...[K.head, K.chest, K.hips, K.legL.kn, K.legR.kn, K.legL.an, K.legR.an, K.legL.to, K.legR.to].map(o => o.getWorldPosition(v1).y));
        for (let i = 0; i < 115; i++) { paso(K, s, -(11 - i * dt * 6)); if (i > 20) bota = Math.min(bota, K.legL.to.getWorldPosition(v1).y, K.legL.an.getWorldPosition(v2).y - 0.04); } s.sliding = false; for (let i = 0; i < 90; i++) paso(K, s, -9);
        s.flipDir = 1; s.flipDur = s.flipT = 0.5; for (let i = 0; i < 60; i++) { paso(K, s, -9); if (i > 8 && i < 56) { const y = bajo(); flota = Math.max(flota, y); hunde = Math.min(hunde, y); } } D[voc] = [r2(bota), r2(flota), r2(hunde)]; if (!(bota > 0.02 && flota < 0.32 && hunde > 0.0)) mal++; S.remove(K.player); }
      ok("suelo.niFlotaNiSeEntierra", !mal, D); }
    { const D = {}; let mal = 0; // lanzar: la mano parte atrás y sobre el hombro, suelta adelante y en alto, y la cadera va con ella
      for (const voc of VOC) { const K = cuerpo(voc, "molotov"), s = nuevo(), m = u => { K.golpeK = u; for (let i = 0; i < 24; i++) paso(K, s, 0); K.player.updateMatrixWorld(true); const h = K.head.getWorldPosition(v1).clone(), w = K.armR.wr.getWorldPosition(v2); return [r2(w.y - h.y), r2(h.z - w.z), r2(K.hips.position.z)]; };
        for (let i = 0; i < 60; i++) paso(K, s, 0); const a = m(0.27), b = m(0.57), c = m(0.74); K.golpeK = 0; D[voc] = [a, b, c]; if (!(a[0] > -0.22 && a[1] < 0.05 && b[0] > -0.12 && b[1] > 0.2 && c[0] < b[0] - 0.25 && b[2] < a[2] - 0.12)) mal++; S.remove(K.player); }
      ok("lanza.sobreElHombro", !mal, D); }
    { const D = {}; let mal = 0; // la correa: pegada a la ropa, sin meterse, y con el arma en la mano o en la espalda sigue puesta
      for (const voc of VOC) { const K = cuerpo(voc, "pistol"), s = nuevo(), n = []; for (const ar of ["pistol", "fusil"]) { K.lleva = { principal: "fusil", secundaria: "pistol", cuerpo: null }; if (K.arma !== ar) armaCambia(K, ar); for (let i = 0; i < 90; i++) { paso(K, s, 0); accCuelga(K, K.lleva); } const m = K.correa && K.correa.m; n.push(!!m && m.visible, m ? K.correa.v : -1); }
        const p = K.correa ? K.correa.m.geometry.attributes.position.array : [NaN]; D[voc] = n; if (!(n[0] && n[1] === 1 && n[2] && n[3] === 0 && p.every(Number.isFinite))) mal++; S.remove(K.player); }
      ok("correa.siemprePuesta", !mal, D); }
    { const D = {}; let mal = 0; // la correa pasa sobre el hombro, cerca del cuello: en el plano del arma se metía en el brazo
      for (const voc of VOC) { const K = cuerpo(voc, "pistol"); K.lleva = { principal: "fusil", secundaria: "pistol", cuerpo: null }; accCuelga(K, K.lleva); const O = PR.ORI.chest, G = K.correa.G.P0; let alto = -9, x = 0; for (let i = 0; i < G.length; i += 3) if (G[i + 1] > alto) { alto = G[i + 1]; x = G[i] - O[0]; }
        D[voc] = [r2(x), r2(alto - O[1])]; if (!(x > 0.04 && x < 0.2 && alto - O[1] > 0.12)) mal++; S.remove(K.player); }
      ok("correa.sobreElHombro", !mal, D); }
    { const D = {}; let mal = 0; // el golpe no depende de qué arma tuvo antes en la mano: codo y muñeca no arrastran giros
      for (const voc of VOC) { const da = antes => { const K = cuerpo(voc, antes), s = nuevo(); for (let i = 0; i < 60; i++) paso(K, s, 0); K.golpeK = 0; if (antes !== "tubo") vestirArma(K, "tubo"); K.golpeQ = PEG.derecha; for (let i = 1; i < 40; i++) { K.golpeK = i / 66; paso(K, s, 0, {}); } const r = [K.armR.el.rotation.y, K.armR.el.rotation.z, K.armR.wr.rotation.y, K.armR.wr.rotation.z]; S.remove(K.player); return r; };
        const [t, f, q] = ["tubo", "fusil", "pistol"].map(da); D[voc] = r2(Math.max(...t.map((v, i) => Math.max(Math.abs(v - f[i]), Math.abs(v - q[i]))))); if (D[voc] > 0.02) mal++; }
      ok("golpe.sinGiroViejo", !mal, D); }
    { const D = {}; let mal = 0; // escala: la mano y la bota apoyadas están en su peldaño y no se mueven de ahí, subiendo y bajando; siempre hay una mano firme
      const T = TREPAS[0], M = trepaDe(T.q), P = escalaTranco(0), px = T.q.x + M.fx * P.lejos, pz = T.q.z + M.fz * P.lejos;
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); s.x = T.q.x + M.fx * 0.22; s.z = T.q.z + M.fz * 0.22; s.face = s.pface = M.g; s.trF = 2; s.y = 3; s.onGround = false; let lejos = 0, corre = 0, pocos = 9; const de = {};
        for (let i = 0; i < 360; i++) { s.y += (i < 180 ? 1.8 : -1.8) * dt; s.trepa = i * dt; paso(K, s, 0); if (i < 40) continue; let n = 0, firme = false;
          for (const l of [-1, 1]) for (const que of ["mano", "pie"]) { const E = CONFIG.acciones.escala, Q = escalaPaso(s.y, E[que], l < 0 ? 0 : 1, P, 99, que === "pie" ? E.pisa : E.agarra), k = que + l; if (que === "mano" && !(Q.t > 0)) firme = true; if (Q.t > 0) { de[k] = null; continue; } n++; const o = que === "pie" ? (l < 0 ? K.legL : K.legR).an : (l < 0 ? K.armL : K.armR).wr, c = o.getWorldPosition(v1);
            lejos = Math.max(lejos, Math.abs(c.y - Q.y - (que === "pie" ? E.suela : -E.muneca)), Math.hypot(c.x - px, c.z - pz) - 0.26); if (de[k]) corre = Math.max(corre, c.distanceTo(de[k])); de[k] = de[k] || c.clone(); } pocos = Math.min(pocos, firme ? n : 0); }
        s.trF = 0; s.trepa = null; s.y = 0; s.onGround = true; for (let i = 0; i < 240; i++) paso(K, s, 0); const h = K.head.getWorldPosition(v1).y; D[voc] = [r2(lejos), r2(corre), pocos, r2(h)]; if (!(lejos < 0.06 && corre < 0.06 && pocos >= 1 && h > 1.3 && !K.esc)) mal++; S.remove(K.player); }
      ok("escala.agarraPeldanos", !mal, D); }
    { const D = {}; let mal = 0; // al tomar la escala el arma no salta a la espalda: la lleva la mano hasta su lugar, sin pasar sobre la cabeza, y después esa mano toma el peldaño
      const T = TREPAS[0], M = trepaDe(T.q);
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), G = new THREE.Vector3(), H = new THREE.Vector3(); K.lleva = { principal: "fusil", secundaria: "pistol", cuerpo: null }; accCuelga(K, K.lleva); for (let i = 0; i < 90; i++) paso(K, s, 0);
        s.x = T.q.x + M.fx * 0.22; s.z = T.q.z + M.fz * 0.22; s.face = s.pface = M.g; for (let i = 0; i < 20; i++) paso(K, s, 0); s.trF = 2; s.trepa = 0; s.onGround = false; let mano = 0, sobre = -9, salto = 0, lugar = 9, a = null, vista = 0;
        for (let i = 0; i < 72; i++) { s.y += 0.8 * dt; s.trepa = i * dt; paso(K, s, 0); K.player.updateMatrixWorld(true); const c = K.colgadas.principal.g, en = K.armaG.visible && !c.visible; if (en === c.visible) vista++; const g = K.chest.worldToLocal((en ? K.armaG : c).getWorldPosition(G)); if (en) { mano++; sobre = Math.max(sobre, K.armR.wr.getWorldPosition(H).y - K.head.getWorldPosition(v1).y); } else if (a && lugar > 8) lugar = g.distanceTo(a);
          const h = K.chest.worldToLocal(K.armR.wr.getWorldPosition(H)); if (K._h) salto = Math.max(salto, h.distanceTo(K._h)); K._h = h.clone(); a = g.clone(); }
        const Q = K.cambio || K.guardo; D[voc] = [mano, r2(sobre), r2(lugar), r2(salto), vista, !!Q]; if (!(mano > 25 && mano < 50 && sobre < 0.25 && lugar < 0.05 && salto < 0.1 && !vista)) mal++; S.remove(K.player); }
      ok("escala.guardaElArma", !mal, D); }
    { const D = {}; let mal = 0; // pararse: de espaldas o boca abajo, la cabeza sube sin saltos, nada queda enterrado y termina de pie con el arma en la mano
      for (const voc of VOC) { D[voc] = []; for (const gatea of [0, 1]) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); const alto = K.head.getWorldPosition(v1).y; s.inmovil = true; s.arrastra = !!gatea; for (let i = 0; i < 300; i++) paso(K, s, gatea ? -0.6 : 0); s.inmovil = s.arrastra = false;
          let salto = 0, hunde = 9, a = K.head.getWorldPosition(new THREE.Vector3()).clone(); for (let i = 0; i < 240; i++) { paso(K, s, 0); const c = K.head.getWorldPosition(v1); salto = Math.max(salto, c.distanceTo(a) / dt); a.copy(c); if (i > 8) hunde = Math.min(hunde, cuerpoBajo(K)); }
          const q = [r2(salto), r2(hunde), r2(alto - a.y), K.armaG.visible]; D[voc].push(q); if (!(salto < 9 && hunde > -0.06 && Math.abs(q[2]) < 0.06 && q[3] && !K.para)) mal++; S.remove(K.player); } }
      ok("pararse.sinSaltos", !mal, D); }
    { const D = {}; let mal = 0; // al pararse de espaldas la mano izquierda toma el arma larga antes de quedar derecho; el revés del tubo nunca queda congelado después de pasar
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), c = ARMAS3D.agarre("fusil").c; for (let i = 0; i < 90; i++) paso(K, s, 0); s.inmovil = true; for (let i = 0; i < 300; i++) paso(K, s, 0); s.inmovil = false; let lejos = 0;
        for (let i = 0; i < 240; i++) { paso(K, s, 0); if (K.para && K.para.u > 0.84 && K.para.u < 0.97) { let m = 9; const a = K.armL.wr.getWorldPosition(v1); for (let z = 0; z < 0.26; z += 0.02) m = Math.min(m, v2.set(c[0], c[1], c[2] + z).applyMatrix4(K.gunM.matrixWorld).distanceTo(a)); lejos = Math.max(lejos, m); } } D[voc] = r2(lejos); if (!(lejos < 0.098)) mal++; S.remove(K.player); }
      ok("pararse.tomaElArma", !mal, D);
      const K = cuerpo("atleta", "tubo"), s = nuevo(), h = new THREE.Vector3(); let a = null, menos = 9; for (let i = 0; i < 90; i++) paso(K, s, 0); K.golpeQ = PEG.reves; for (let i = 1; i < 60; i++) { K.golpeK = i / 60; paso(K, s, 0); K.player.worldToLocal(K.armR.wr.getWorldPosition(h)); if (i === 30) a = h.clone(); if (i === 42) menos = h.distanceTo(a); } S.remove(K.player); ok("golpe.revesNoSeCongela", menos > 0.08, r2(menos)); }
    { const D = {}; let mal = 0; // caer con el tubo: el fierro se va hacia adelante y la izquierda lo suelta para equilibrar; después lo vuelve a tomar
      for (const voc of VOC) { const K = cuerpo(voc, "tubo"), s = nuevo(), d = new THREE.Vector3(), q = new THREE.Quaternion(), alza = () => Math.asin(d.set(0, 0, -1).applyQuaternion(K.gunM.getWorldQuaternion(q)).y), manos = () => K.armL.wr.getWorldPosition(v1).distanceTo(K.armR.wr.getWorldPosition(v2)); for (let i = 0; i < 120; i++) paso(K, s, 0); const a0 = alza(), m0 = manos(); s.y = 1.2; s.onGround = false; s.vy = 0; let baja = 0, abre = 0;
        for (let i = 0; i < 200; i++) { if (!s.onGround) { s.vy -= P.gravity * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.onGround = true; } } paso(K, s, 0); if (s.onGround) { s.vy = 0; baja = Math.max(baja, a0 - alza()); abre = Math.max(abre, manos() - m0); } }
        D[voc] = [r2(baja), r2(abre), r2(Math.abs(alza() - a0)), r2(Math.abs(manos() - m0))]; if (!(baja > 0.4 && abre > 0.15 && D[voc][2] < 0.1 && D[voc][3] < 0.05)) mal++; S.remove(K.player); }
      ok("caer.losBrazosAcusan", !mal, D); }
    { const T = TREPAS[0], M = trepaDe(T.q), K = cuerpo("atleta", "fusil"), s = nuevo(); s.x = T.q.x + M.fx * 0.22; s.z = T.q.z + M.fz * 0.22; s.face = s.pface = M.g; s.trF = 2; s.y = 2; s.onGround = false; let a = 9, b = -9, v = 0, an = 0; // trepar: manos y piernas a un ritmo que se entiende, y el tronco las sigue
      for (let i = 0; i < 120; i++) { s.y += 4 * dt; s.trepa = i * dt; paso(K, s, 0); if (i < 40) continue; a = Math.min(a, K.chest.rotation.y); b = Math.max(b, K.chest.rotation.y); const g = Math.sign(K.armL.wr.getWorldPosition(v1).y - K.armR.wr.getWorldPosition(v2).y); if (an && g !== an) v++; an = g; }
      S.remove(K.player); const h = v / (80 * dt); ok("escala.ritmoYTronco", h < 7 && b - a > 0.3, [r2(h), r2(b - a)]); }
    { const D = {}; let mal = 0; // pararse tras ser botado: sube parejo, sin quedarse detenido a media subida ni bajar
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); s.inmovil = true; for (let i = 0; i < 300; i++) paso(K, s, 0); s.inmovil = false; const H = []; for (let i = 0; i < 240; i++) { paso(K, s, 0); if (K.para) H.push([K.para.u, K.hips.getWorldPosition(v1).y]); }
        const en = u => (H.find(h => h[0] >= u) || H[H.length - 1])[1], T = [0.44, 0.54, 0.64, 0.74, 0.84].map(en), sube = T.slice(1).map((y, i) => y - T[i]); D[voc] = sube.map(r2); if (!(Math.min(...sube) > 0.015)) mal++; S.remove(K.player); }
      ok("pararse.subeParejo", !mal, D); }
    { const D = {}; let mal = 0; // al pararse, la izquierda empuja en la rodilla de adelante y la bota de atrás no se arrastra: queda clavada, se levanta y da el paso
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); s.inmovil = true; for (let i = 0; i < 300; i++) paso(K, s, 0); s.inmovil = false; let mano = 9, corre = 0, alza = -9, p0 = null;
        for (let i = 0; i < 240; i++) { paso(K, s, 0); const u = K.para ? K.para.u : -1; if (u > 0.62 && u < 0.7) mano = Math.min(mano, K.armL.wr.getWorldPosition(v1).distanceTo(K.legR.kn.getWorldPosition(v2))); if (u > 0.6 && u < 0.97) { const p = K.legL.an.getWorldPosition(v1); p0 = p0 || p.clone(); if (u < 0.67) corre = Math.max(corre, Math.hypot(p.x - p0.x, p.z - p0.z)); else alza = Math.max(alza, p.y - p0.y); } }
        D[voc] = [r2(mano), r2(corre), r2(alza)]; if (!(mano < 0.2 && corre < 0.03 && alza > 0.02)) mal++; S.remove(K.player); }
      ok("pararse.empujaYDaElPaso", !mal, D); }
    { const D = {}; let mal = 0; // caer abatido caminando: el cuerpo queda tendido, no plegado con los pies junto al pecho (180 es derecho), y el fierro descansa en el suelo, también al arrastrarse
      for (const voc of VOC) { D[voc] = []; for (let n = 0; n < 3; n++) { const K = cuerpo(voc, "fusil"), s = nuevo(), punta = () => K.colgadas.cuerpo.g.localToWorld(v1.set(0, 0, -fierroLargo("tubo"))).y; K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 100 + n * 14; i++) paso(K, s, -2); s.inmovil = s.arrastra = true; for (let i = 0; i < 300; i++) paso(K, s, 0);
          const c = K.chest.getWorldPosition(new THREE.Vector3()), h = K.hips.getWorldPosition(new THREE.Vector3()); c.sub(h); const a = Math.min(...[K.legL, K.legR].map(L => c.angleTo(L.an.getWorldPosition(v1).sub(h)) * 57.3)), y = punta(); for (let i = 0; i < 360; i++) paso(K, s, -0.6);
          const q = [Math.round(a), r2(y), r2(punta())]; D[voc].push(q); if (!(a > 85 && Math.abs(y) < 0.12 && Math.abs(q[2]) < 0.12)) mal++; S.remove(K.player); } }
      ok("abatido.quedaTendido", !mal, D); }
    { const D = {}; let mal = 0; // el herido que espera ayuda se nota vivo (cabeza y piernas se mueven, sin temblar ni irse de donde cayó), el muerto no; y el arma larga queda en el suelo, no sobre la espalda
      for (const voc of VOC) { D[voc] = []; for (const vivo of [1, 0]) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 110; i++) paso(K, s, -2); s.inmovil = true; s.arrastra = !!vivo; for (let i = 0; i < (vivo ? 260 : 720); i++) paso(K, s, 0); // el muerto a veces termina de acomodarse recién a los 3 o 4 s
          const G = [K.head, K.legL.an, K.legR.an], A = G.map(g => g.getWorldPosition(new THREE.Vector3())), a = A.map(c => c.clone()), M = [0, 0, 0], h = K.hips.getWorldPosition(new THREE.Vector3()), q0 = K.head.getWorldQuaternion(new THREE.Quaternion()); let rap = 0, gira = 0;
          for (let i = 0; i < 960; i++) { paso(K, s, 0); G.forEach((g, j) => { const c = g.getWorldPosition(v1); rap = Math.max(rap, c.distanceTo(a[j]) / dt); a[j].copy(c); M[j] = Math.max(M[j], c.distanceTo(A[j])); }); gira = Math.max(gira, K.head.getWorldQuaternion(q1).angleTo(q0)); }
          const g = K.colgadas.principal.g.getWorldPosition(v2).y, va = K.hips.getWorldPosition(v1).distanceTo(h), q = [r2(gira), r2(Math.max(M[1], M[2])), r2(rap), r2(va), r2(g)]; D[voc].push(q);
          if (!(g < 0.14 && va < 0.2 && (vivo ? gira > 0.3 && Math.max(M[1], M[2]) > 0.025 && rap < 2 : gira < 0.02 && M[1] < 0.02))) mal++; S.remove(K.player); } }
      ok("abatido.seNotaVivo", !mal, D); }
    { const D = {}; let mal = 0; // pararse tras ser abatido: el arma larga sale del suelo recién cuando la mano llega a ella, no salta, no pasa por la espalda y termina en la mano. Y al darlo vuelta el cuerpo rueda pegado al suelo
      for (const voc of VOC) { D[voc] = []; for (const ayuda of [0, 1]) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 110; i++) paso(K, s, -2); s.inmovil = s.arrastra = true; for (let i = 0; i < 260; i++) paso(K, s, 0);
          let alto = 0; if (ayuda) { K.ayuda = 1; for (let i = 0; i < 300; i++) { paso(K, s, 0); alto = Math.max(alto, K.hips.getWorldPosition(v1).y); } K.ayuda = 0; } else for (let i = 0; i < 300; i++) paso(K, s, -0.6);
          const g = () => K.armaG.visible ? K.gunM : K.colgadas.principal.g, a = g().getWorldPosition(new THREE.Vector3()), y0 = a.y; s.inmovil = s.arrastra = false; let salto = 0, mano = -1, doble = 0;
          for (let i = 0; i < 300; i++) { paso(K, s, 0); const c = g().getWorldPosition(v1); if (i) salto = Math.max(salto, c.distanceTo(a) / dt); a.copy(c); if (mano < 0 && c.y > y0 + 0.06) mano = K.armR.wr.getWorldPosition(v2).distanceTo(c); if (K.armaG.visible === K.colgadas.principal.g.visible) doble++; }
          const q = [r2(salto), r2(mano), r2(alto), doble, K.armaG.visible && !K.cambio]; D[voc].push(q); if (!(salto < 6 && mano >= 0 && mano < 0.34 && alto < 0.32 && !doble && q[4])) mal++; S.remove(K.player); } }
      ok("pararse.recogeElArma", !mal, D); }
    { const D = {}; let mal = 0; // reanimar de a dos: el caído no gira hasta que alcanzan a tocarlo, y al levantarse de espaldas la mano se queda clavada en el suelo mientras lo sostiene
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), q0 = new THREE.Quaternion(); for (let i = 0; i < 110; i++) paso(K, s, -2); s.inmovil = s.arrastra = true; for (let i = 0; i < 260; i++) paso(K, s, 0); K.ayuda = 1; let solo = 0, gira = 0; K.hips.getWorldQuaternion(q0);
        for (let i = 0; i < 300; i++) { paso(K, s, 0); const a = K.hips.getWorldQuaternion(q1).angleTo(q0); if (i < 0.45 / dt) solo = Math.max(solo, a); else gira = Math.max(gira, a); } gira = Math.max(gira, v1.set(0, 0, -1).applyQuaternion(q1).y * 2); K.ayuda = 0; s.inmovil = s.arrastra = false; let p0 = null, corre = 0, n = 0;
        for (let i = 0; i < 300 && K.para !== null || !i; i++) { paso(K, s, 0); const w = K.armL.wr.getWorldPosition(v1); if (K.para && K.para.u > 0.11 && K.para.u < 0.23) { p0 = p0 || w.clone(); corre = Math.max(corre, w.distanceTo(p0)); n++; } }
        D[voc] = [r2(solo), r2(gira), r2(corre), n]; if (!(solo < 0.15 && gira > 1.2 && corre < 0.04 && n > 20)) mal++; S.remove(K.player); }
      ok("reanimar.esperaYSeApoya", !mal, D); }
    { const D = {}; let mal = 0; // levantar a otro: el caído no se desliza mientras lo dan vuelta ni salta al empezar a pararse, la mano llega a su hombro o su cadera, y al pararse lo sujetan del brazo
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), O = cuerpo("medica", "fusil"), o = nuevo(), en = () => typeof yaceEn === "function" ? yaceEn(K, { x: s.x, y: s.y, z: s.z }, s.face) : { p: { x: s.x, y: s.y, z: s.z }, face: s.face }; for (let i = 0; i < 90; i++) paso(K, s, 0); s.inmovil = s.arrastra = true; for (let i = 0; i < 260; i++) paso(K, s, 0);
        o.x = s.x + 1.3; o.z = s.z - 0.6; o.face = o.pface = Math.PI / 2; for (let i = 0; i < 60; i++) paso(O, o, 0); const h0 = K.hips.getWorldPosition(new THREE.Vector3()), a = K.head.getWorldPosition(new THREE.Vector3()); let corre = 0, salto = 0, toca = 9, sujeta = 9;
        const cerca = L => Math.min(...L.flatMap(g => [O.armL.wr, O.armR.wr].map(w => w.getWorldPosition(v1).distanceTo(g.getWorldPosition(v2)))));
        for (let i = 0; i < 460; i++) { const va = i < 240; K.ayuda = va; O.rea = va ? en() : null; if (!va) s.inmovil = s.arrastra = false; paso(K, s, 0); paso(O, o, 0); const c = K.head.getWorldPosition(v1); salto = Math.max(salto, c.distanceTo(a) / dt); a.copy(c); if (va) corre = Math.max(corre, Math.hypot(K.hips.getWorldPosition(v1).x - h0.x, v1.z - h0.z));
          if (va && O.reT > 0.3 && O.reT < 0.8) toca = Math.min(toca, cerca([K.armL.sh, K.armR.sh, K.legL.th, K.legR.th])); if (K.para && K.para.u > 0.35 && K.para.u < 0.6) sujeta = Math.min(sujeta, cerca([K.armL.sh, K.armR.sh, K.armL.el, K.armR.el])); }
        D[voc] = [r2(corre), r2(salto), r2(toca), r2(sujeta)]; if (!(corre < 0.25 && salto < 8 && toca < 0.2 && sujeta < 0.25)) mal++; S.remove(K.player); S.remove(O.player); }
      ok("reanimar.dondeCayo", !mal, D); }
    { const D = {}; let mal = 0, n = 0; // cortar una acción a la mitad: la cabeza, las manos, la cadera y los pies nunca aparecen en otra parte de un cuadro a otro
      const H = 1 / 60, anda = (K, s, v) => { s.vz += (-v - s.vz) * (1 - Math.exp(-9 * H)); s.z += s.vz * H; if (!s.onGround) { s.vy -= P.gravity * H; s.y += s.vy * H; if (s.y <= 0) { s.y = 0; s.vy = 0; s.onGround = true; } } if (s.flipT > 0) s.flipT -= enRed ? H : 0; animarCuerpo(s, K, H, { ix: 0, iz: v ? 1 : 0 }, s, false); K.player.updateMatrixWorld(true); };
      const salta = s => { s.onGround = false; s.vy = P.jumpVel; s.y = 0.001; }, rueda = s => { s.flipDir = 1; s.flipDur = s.flipT = 0.5; };
      const casos = { "pararse y deslizarse": [30, 9, s => s.sliding = true, 1], "pararse y rodar": [30, 8, rueda, 1], "pararse y saltar": [30, 7, salta, 1], "pararse a medias y saltar": [30, 7, salta, 1, 40], "correr y quedarse": [60, 0, s => 0, 0], "voltereta que termina antes": [40, 5, s => { salta(s); rueda(s); s.y = 1; }, 0] };
      for (const c in casos) { const [t, v, f, abatido, tras = 0] = casos[c], K = cuerpo("atleta", "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 40; i++) anda(K, s, abatido ? 0 : 7); if (abatido) s.inmovil = s.arrastra = true; for (let i = 0; i < t; i++) anda(K, s, abatido ? 0 : 7);
        s.inmovil = s.arrastra = false; for (let i = 0; i < tras; i++) anda(K, s, 0); f(s); const G = [K.head, K.armL.wr, K.armR.wr, K.hips, K.legL.an, K.legR.an], X = G.map(() => []); const mide = () => G.forEach((g, j) => X[j].push(g.getWorldPosition(v1).clone().sub(v2.set(s.x, s.y, s.z)))); mide(); let peor = 0;
        for (let i = 0; i < 60; i++) { if (c.startsWith("voltereta") && i === 14) s.flipT = 0; anda(K, s, v); mide(); } for (const L of X) for (let i = 2; i < L.length - 1; i++) peor = Math.max(peor, L[i].distanceTo(L[i - 1]) - Math.max(L[i - 1].distanceTo(L[i - 2]), L[i + 1].distanceTo(L[i])));
        D[c] = r2(peor); if (!(peor < 0.3)) mal++; S.remove(K.player); }
      ok("nada.saltaDeUnCuadroAOtro", !mal, D); }
    { const T = TREPAS[0], M = trepaDe(T.q), D = {}; let mal = 0; // pasar el borde de la escala: siempre hay una bota apoyada, las dos no pasan juntas por el aire, y el cuerpo sube sin saltos
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), A = [new THREE.Vector3(), new THREE.Vector3()], N = [new THREE.Vector3(), new THREE.Vector3()]; s.x = T.q.x + M.fx * 0.22; s.z = T.q.z + M.fz * 0.22; s.face = s.pface = M.g; s.trF = 2; s.y = T.techo - 1.5; s.onGround = false; let aire = 0, salto = 0, junta = 0, y0 = null;
        for (let i = 0; i < 90; i++) { s.y = Math.min(T.techo + 0.3, s.y + 1.8 * dt); s.trepa = i * dt; paso(K, s, 0); }
        const n = Math.round(0.7 / dt), x0 = s.x, z0 = s.z, y1 = s.y; for (let i = 1; i <= n; i++) { const t = i / n; s.trF = 3; s.trU = t; s.x = x0 + ((T.q.xTecho ?? T.q.x) - x0) * t; s.z = z0 + ((T.q.zTecho ?? T.q.z) - z0) * t; s.y = y1 + (T.techo - y1) * t; paso(K, s, 0);
          [K.legL, K.legR].forEach((L, j) => L.an.getWorldPosition(N[j])); const h = K.hips.getWorldPosition(v1).y; if (i > 1 && t < 0.9) { const v = N.map((a, j) => a.distanceTo(A[j]) / dt); aire = Math.max(aire, Math.min(...v)); salto = Math.max(salto, Math.abs(h - y0) / dt); } junta = Math.max(junta, N[0].distanceTo(N[1])); y0 = h; A[0].copy(N[0]); A[1].copy(N[1]); }
        D[voc] = [r2(aire), r2(salto), r2(junta)]; if (!(aire < 2.5 && salto < 5 && junta > 0.4)) mal++; S.remove(K.player); }
      ok("escala.pasaElBorde", !mal, D); }
    { const T = TREPAS[0], M = trepaDe(T.q), D = {}; let mal = 0; // arriba de la escala las dos manos quedan en los fierros (antes una se quedaba en el aire a 28 cm) y los pies en peldaños distintos
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); s.x = T.q.x + M.fx * 0.22; s.z = T.q.z + M.fz * 0.22; s.face = s.pface = M.g; s.trF = 2; s.y = T.techo - 1.5; s.onGround = false;
        for (let i = 0; i < 130; i++) { s.y = Math.min(T.techo + 0.3, s.y + 1.8 * dt); s.trepa = i * dt; paso(K, s, 0); }
        const E = escalaDe(s), rx = Math.cos(E.g), rz = -Math.sin(E.g), m = [[-1, K.armL], [1, K.armR]].map(([l, A]) => { A.wr.getWorldPosition(v1); return Math.hypot(v1.x - E.x - rx * l * E.P.lados, v1.z - E.z - rz * l * E.P.lados); }), p = Math.abs(K.legL.an.getWorldPosition(v1).y - K.legR.an.getWorldPosition(v2).y);
        D[voc] = [...m.map(r2), r2(p)]; if (!(Math.max(...m) < 0.16 && p > 0.2)) mal++; S.remove(K.player); }
      ok("escala.manosEnLosFierros", !mal, D); }
    { const D = {}; let mal = 0; // al terminar de pararse la izquierda vuelve al arma de a poco: antes saltaba en un cuadro
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), h = new THREE.Vector3(), a = new THREE.Vector3(); for (let i = 0; i < 90; i++) paso(K, s, 0); s.inmovil = true; for (let i = 0; i < 300; i++) paso(K, s, 0); s.inmovil = false; let salto = 0, va = 0;
        for (let i = 0; i < 240; i++) { paso(K, s, 0); K.gunM.worldToLocal(K.armL.wr.getWorldPosition(h)); if (K.para && K.para.u > 0.8) va = 1; if (va && i) salto = Math.max(salto, h.distanceTo(a)); a.copy(h); } D[voc] = r2(salto); if (!(va && salto < 0.065)) mal++; S.remove(K.player); }
      ok("pararse.manoSinSalto", !mal, D); }
    { const D = {}; let mal = 0; // agachado, cada pisada llega al tronco: el pecho cabecea y gira
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), q = new THREE.Quaternion(), d = new THREE.Vector3(), R = [9, -9, 9, -9]; s.sigilo = true; for (let i = 0; i < 360; i++) { paso(K, s, 1.6); if (i < 200) continue; d.set(0, 0, -1).applyQuaternion(K.chest.getWorldQuaternion(q)); const g = Math.atan2(-d.x, -d.z), c = Math.asin(d.y); R[0] = Math.min(R[0], g); R[1] = Math.max(R[1], g); R[2] = Math.min(R[2], c); R[3] = Math.max(R[3], c); }
        D[voc] = [r2(R[1] - R[0]), r2(R[3] - R[2])]; if (!(D[voc][0] > 0.12 && D[voc][1] > 0.06)) mal++; S.remove(K.player); }
      ok("agachado.elTroncoAcompana", !mal, D); }
    { const K = cuerpo("atleta", "tubo"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); K.golpeQ = PEG.reves; let a = 9, b = -9; for (let i = 1; i < 60; i++) { K.golpeK = i / 60; paso(K, s, 0); a = Math.min(a, K.hips.position.x); b = Math.max(b, K.hips.position.x); } S.remove(K.player); ok("golpe.revesPasaElPeso", b - a > 0.05, r2(b - a)); }
    { const D = {}; let mal = 0; // en el suelo el arma cuelga a la vista, y al pararse la mano la recoge: siempre está en un solo lugar
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 90; i++) paso(K, s, 0); s.inmovil = true; let nada = 0, dos = 0, saca = 0; for (let i = 0; i < 540; i++) { if (i === 200) s.inmovil = false; paso(K, s, 0); if (K.cambio || K.para?.rec?.k > 0) saca++; if (!i) continue; const c = K.espalda && K.espalda.id === "fusil" ? K.espalda.g : K.colgadas.principal.g, m = K.armaG.visible && K.gunM.visible; if (!m && !c.visible) nada++; if (m && c.visible) dos++; }
        D[voc] = [nada, dos, saca]; if (nada || dos || saca < 30 || K.cambio || !K.armaG.visible) mal++; S.remove(K.player); }
      ok("pararse.sacaElArma", !mal, D); }
    const distGuarda = K => { const c = ARMAS3D.agarre(K.arma).c; return K.armL.wr.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(c[0], c[1], c[2]).applyMatrix4(K.gunM.matrixWorld)); }; // de la muñeca izquierda al guardamano
    { const D = {}; let mal = 0; // pararse apurado: el rifle viene con el cuerpo (quedaba metros atrás), si corre no se levanta arqueado con la cadera arriba y el pecho atrás, y si apunta el brazo libre no vuela sobre la cabeza
      const H = 1 / 60; for (const voc of VOC) for (const va of [7, 0]) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); const anda = v => { s.vz += (-v - s.vz) * (1 - Math.exp(-9 * H)); s.z += s.vz * H; if (!s.inmovil && !va) s.aimT = 1; animarCuerpo(s, K, H, { ix: 0, iz: v ? 1 : 0 }, s, false); K.player.updateMatrixWorld(true); }; for (let i = 0; i < 40; i++) anda(0);
        s.inmovil = s.arrastra = true; for (let i = 0; i < 240; i++) anda(0); s.inmovil = s.arrastra = false; let lejos = 0, arco = 0, vuela = -9; for (let i = 0; i < 70; i++) { anda(va); const h = K.hips.getWorldPosition(v1), hy = h.y - s.y, q = K.colgadas.principal.g, g = q.visible ? q : K.gunM; lejos = Math.max(lejos, g.getWorldPosition(v2).distanceTo(h)); if (hy > 0.5) arco = Math.max(arco, K.chest.getWorldPosition(v2).z - h.z - (v2.y - h.y)); if (K.para) vuela = Math.max(vuela, K.armL.wr.getWorldPosition(v2).y - K.head.getWorldPosition(v1).y); }
        D[voc + va] = [r2(lejos), r2(arco), r2(vuela)]; if (!(lejos < 1.3 && (!va || arco < 0.22) && (va || vuela < 0.2))) mal++; S.remove(K.player); }
      ok("pararse.apurado", !mal, D); }
    { const D = {}; let mal = 0; // lo botaron y se para apuntando: no salta como resorte, la izquierda toma el rifle antes de terminar y queda en guardia, no con los pies juntos
      const H = 1 / 60; for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); const anda = () => { if (s.agT > 0) s.agT = Math.max(0, s.agT - H); else if (K.para) s.aimT = 1; animarCuerpo(s, K, H, { ix: 0, iz: 0 }, s, false); K.player.updateMatrixWorld(true); }; for (let i = 0; i < 60; i++) anda();
        s.agT = 1; for (let i = 0; i < 200 && !K.para; i++) anda(); let dura = 0, mano = 9, pies = 9; for (let i = 0; i < 100; i++) { anda(); if (K.para) { dura += H; if (K.para.u > 0.75) mano = Math.min(mano, distGuarda(K)); } else { const a = K.legL.an.getWorldPosition(v1), b = K.legR.an.getWorldPosition(v2); pies = Math.min(pies, Math.hypot(a.x - b.x, a.z - b.z)); } }
        D[voc] = [r2(dura), r2(mano), r2(pies)]; if (!(dura > 0.55 && mano < 0.2 && pies > 0.25)) mal++; S.remove(K.player); }
      ok("pararse.apuntando", !mal, D); }
    { const D = {}; let mal = 0; // doblar en seco y quiebre, con la física del juego: la cadera no se va al suelo, los pies no se entierran, y en el quiebre las piernas se mueven (era una estatua que resbalaba)
      const H = 1 / 60, X = [[0, 1, 1, -1, 0], [0, 1, 1, 1, 0], [1, 0, 0, -1, 0], [0, 1, 0, 0, 0]]; for (const voc of VOC) { const R = []; for (const [ax, az, sp, bx, bz] of X) { const K = cuerpo(voc, "fusil"), s = nuevo(), j = { st: s, cam: { yaw: 0, pitch: 0 }, fp: false }, q = !bx; let i = { ix: ax, iz: az, sprintHeld: !!sp }, baja = 9, hunde = 0, abre = [9, -9]; const px = s.x, pz = s.z, py = s.y;
        for (let n = 0; n < 150; n++) { if (n === 100) { if (q) { s.quT = 0; quiebreSalta(s, 0, -1, 0); } else i = { ix: bx, iz: bz, sprintHeld: !!sp }; } s.sta = 100; const x = s.x, z = s.z; s.x = px; s.y = py; s.z = pz; s.onGround = true; physics(H, i, j); s.x = x + s.vx * H; s.z = z + s.vz * H; s.y = py; s.onGround = true; animarCuerpo(s, K, H, i, s, false); K.player.updateMatrixWorld(true);
          if (n >= 100) { baja = Math.min(baja, (K.hips.getWorldPosition(v1).y - py) / (K.alto || 1)); hunde = Math.min(hunde, cuerpoBajo(K) - py); if (n < 118) { const g = K.legL.th.rotation.z - K.legR.th.rotation.z; abre = [Math.min(abre[0], g), Math.max(abre[1], g)]; } } }
        R.push(r2(baja), r2(hunde)); if (!(baja > 0.5 && hunde > -0.05 && (!q || abre[1] - abre[0] > 0.5))) mal++; if (q) R.push(r2(abre[1] - abre[0])); S.remove(K.player); } D[voc] = R; }
      ok("quiebre.noSeVaAlSuelo", !mal, D); }
    { const D = {}; let mal = 0; // media vuelta a toda carrera: el cuerpo gira mientras derrapa y sigue por el mismo lado (antes quedaba quieto y daba la vuelta en dos cuadros), y termina mirando hacia donde corre
      const H = 1 / 60, q4 = new THREE.Quaternion(); for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), j = { st: s, cam: { yaw: 0, pitch: 0 }, fp: false }; let i = { ix: 0, iz: 1, sprintHeld: true }, a = null, mayor = 0, vuelve = 0, lado = 0, der = 0, hunde = 0, fin = 0; const px = s.x, pz = s.z, py = s.y;
        for (let n = 0; n < 190; n++) { if (n === 100) i = { ix: 0, iz: -1, sprintHeld: true }; s.sta = 100; const x = s.x, z = s.z; s.x = px; s.y = py; s.z = pz; s.onGround = true; physics(H, i, j); s.x = x + s.vx * H; s.z = z + s.vz * H; s.y = py; s.onGround = true; animarCuerpo(s, K, H, i, s, false); K.player.updateMatrixWorld(true);
          const y = K.player.rotation.y; if (a !== null && n >= 100) { const d = giroCorto(y - a); lado = lado || (Math.abs(d) > 0.02 ? Math.sign(d) : 0); mayor = Math.max(mayor, Math.abs(d)); vuelve = Math.max(vuelve, -d * lado); if (s.skidT > 0) der += Math.abs(d); hunde = Math.min(hunde, cuerpoBajo(K) - py); fin = Math.abs(giroCorto(y - Math.PI)); } a = y; }
        D[voc] = [r2(der), r2(mayor), r2(vuelve), r2(hunde), r2(fin)]; if (!(der > 1 && mayor < 0.35 && vuelve < 0.1 && hunde > -0.05 && fin < 0.05)) mal++; S.remove(K.player); }
      ok("quiebre.mediaVuelta", !mal, D); }
    { const D = {}; let mal = 0; // abatido mientras corre: cae suelto (antes se saltaba la caída y se tendía tieso, como tabla), el rifle no salta de las manos a la espalda y todo queda en el suelo; al arrastrarse después, se arrastra
      const H = 1 / 60; for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); let w = 9; const anda = () => { if (s.inmovil) s.vz = -Math.max(w, -s.vz - 40 * H); else s.vz = -w; s.z += s.vz * H; animarCuerpo(s, K, H, { ix: 0, iz: w ? 1 : 0 }, s, false); K.player.updateMatrixWorld(true); }; for (let i = 0; i < 60; i++) anda();
        w = 0; s.inmovil = s.arrastra = true; let suelto = 0, rapido = 0, dobla = 0, a = null; for (let i = 0; i < 120; i++) { anda(); if (K.rag) suelto++; const q = K.colgadas.principal.g, g = (q.visible ? q : K.gunM).getWorldPosition(new THREE.Vector3()); if (a) rapido = Math.max(rapido, g.distanceTo(a) / H); a = g; if (i < 20) dobla = Math.max(dobla, 2 * Math.acos(Math.min(1, Math.abs(K.legL.kn.quaternion.w))), 2 * Math.acos(Math.min(1, Math.abs(K.legR.kn.quaternion.w)))); }
        const alto = K.hips.getWorldPosition(v1).y - s.y; w = 0.9; for (let i = 0; i < 30; i++) anda(); D[voc] = [suelto, r2(rapido), r2(dobla), r2(alto), !!K.rag]; if (!(suelto > 110 && rapido < 20 && dobla > 1.2 && alto < 0.3 && !K.rag)) mal++; S.remove(K.player); }
      ok("abatido.caeCorriendo", !mal, D); }
    { const D = {}; let mal = 0; // rodar corriendo: la izquierda se apoya en el suelo y no resbala, el arma nunca pasa bajo el piso, y sale agachado con un pie bien atrás del otro
      const H = 1 / 60; for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); const anda = () => { s.z += s.vz * H; if (enRed && s.flipT > 0) s.flipT -= H; animarCuerpo(s, K, H, { ix: 0, iz: 1 }, s, false); K.player.updateMatrixWorld(true); }; s.vz = -7; for (let i = 0; i < 60; i++) anda();
        s.flipDir = 1; s.flipAxis = 0; s.flipDur = s.flipT = 0.5; let toca = 0, arma = 9, p = null, cad = 0, pies = 0; for (let i = 0; i < 32; i++) { anda(); const m = K.armL.wr.getWorldPosition(new THREE.Vector3()); if (p && m.y - s.y < 0.08 && p.y - s.y < 0.08 && Math.hypot(m.x - p.x, m.z - p.z) / H < 1.5) toca++; p = m;
          for (const z of [-fierroLargo("fusil"), 0.3]) arma = Math.min(arma, v1.set(0, 0, z).applyMatrix4(K.gunM.matrixWorld).y - s.y); if (i === 29) { cad = K.hips.getWorldPosition(v1).y - s.y; pies = Math.abs(K.legL.an.getWorldPosition(v1).z - K.legR.an.getWorldPosition(v2).z); } }
        D[voc] = [toca, r2(arma), r2(cad), r2(pies)]; if (!(toca >= 2 && arma > -0.02 && cad < 0.62 && pies > 0.15)) mal++; S.remove(K.player); }
      ok("rodar.apoyaLaMano", !mal, D); }
    { const D = {}; let mal = 0; // rodar en el piso: el hombro recibe junto con la nuca (de frente, la cabeza quedaba 26 cm más abajo) y termina derecho
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 5); s.flipT = s.flipDur = 0.5; s.flipAxis = 0; s.flipDir = 1; let dif = 9; for (let i = 0; i < 90; i++) { paso(K, s, 5); if (s.flipT > 0.16 && s.flipT < 0.4) dif = Math.min(dif, K.head.localToWorld(v1.set(0, 3 * V, V)).y - 0.17 - (K.armR.sh.getWorldPosition(v2).y - 0.1)); }
        D[voc] = [r2(dif), r2(Math.abs(K.flipG.rotation.y) + Math.abs(K.flipG.rotation.z))]; if (!(dif > -0.1 && D[voc][1] === 0)) mal++; S.remove(K.player); }
      ok("rodada.porElHombro", !mal, D); }
    { const D = {}; let mal = 0; // levantar a otro de lejos: camina hasta él (no se desliza), guarda el arma, se arrodilla a su lado y vuelve
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 90; i++) paso(K, s, 0); const q = { p: { x: s.x - 0.5, y: s.y, z: s.z - 2.4 }, face: 1.9 }; let rap = 0, nada = 0, llega = 9, rod = 0, a = K.player.position.clone();
        for (let i = 0; i < 720; i++) { K.rea = i < 360 ? q : null; paso(K, s, 0); rap = Math.max(rap, K.player.position.distanceTo(a) / dt); a.copy(K.player.position); const c = K.espalda && K.espalda.id === "fusil" ? K.espalda.g : K.colgadas.principal.g; if ((K.armaG.visible && K.gunM.visible) === c.visible) nada++;
          if (i === 359) { rod = K.reW; llega = Math.hypot(a.x - (q.p.x - Math.sin(q.face) * 1.1), a.z - (q.p.z - Math.cos(q.face) * 1.1)); } }
        const v = Math.hypot(a.x - s.x, a.z - s.z); D[voc] = [r2(rap), nada, r2(rod), r2(llega), r2(v)]; if (!(rap < 4.2 && !nada && rod > 0.98 && Math.abs(llega - 0.5) < 0.05 && v < 0.01 && K.armaG.visible && !K.cambio)) mal++; S.remove(K.player); }
      ok("reanimar.camina", !mal, D); }
    { const D = {}; let mal = 0; // levantar a otro: empuja con el tronco y la cadera, y cada tanto le busca el pulso en el cuello; la venda la da con los hombros, con la tira a la vista y el cañón hacia abajo, sin tapar la cara
      const ahora = performance.now, E = CONFIG.acciones.reanima.escucha; let reloj = E.cada * 1000 * 50; performance.now = () => reloj; try {
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), q = { p: { x: s.x - 0.5, y: s.y, z: s.z - 1.2 }, face: 1.9 }; K.lleva = { ...RAN }; accCuelga(K, K.lleva); const anda = () => { reloj += dt * 1000; paso(K, s, 0); };
        K.rea = q; for (let i = 0; i < 240; i++) anda(); let a = 9, b = -9, cu = 0, salto = 0, h = K.head.getWorldPosition(new THREE.Vector3()), p = h.clone(); const fx = -Math.sin(q.face), fz = -Math.cos(q.face);
        for (let i = 0; i < E.cada / dt; i++) { anda(); K.head.getWorldPosition(h); a = Math.min(a, h.y); b = Math.max(b, h.y); salto = Math.max(salto, h.distanceTo(p)); p.copy(h); const m = [K.armL, K.armR].map(A => { A.wr.getWorldPosition(v1); return (v1.x - q.p.x) * fx + (v1.z - q.p.z) * fz; }); cu = Math.max(cu, Math.abs(m[0] - m[1])); }
        K.rea = null; for (let i = 0; i < 200; i++) anda();
        K.ges = gesNuevo(); gesParte(K.ges, "venda", K.arma, false); let g0 = 9, g1 = -9, tira = 0, alto = -9; for (let i = 0; i < 2.8 / dt; i++) { gesAvanza(K.ges, dt, false, K); anda(); gestoManos(K, false); if (K.ges.gira > 0.1 && K.ges.gira < 1.9) { g0 = Math.min(g0, K.chest.rotation.y); g1 = Math.max(g1, K.chest.rotation.y); if (K.gesTi && K.gesTi.visible) tira++; K.gunM.updateWorldMatrix(true, false); alto = Math.max(alto, v1.set(0, 0, -1).transformDirection(K.gunM.matrixWorld).y); } }
        D[voc] = [r2(b - a), r2(cu), r2(salto), r2(g1 - g0), tira, r2(alto)]; if (!(b - a > 0.07 && cu > 0.18 && salto < 0.05 && g1 - g0 > 0.2 && tira > 30 && alto < -0.5 && !K.gesTi.visible)) mal++; S.remove(K.player); }
      } finally { performance.now = ahora; }
      ok("reanimar.trabajaYVenda", !mal, D); }
    { const D = {}; let mal = 0; // las compresiones: los hombros casi sobre las manos, los brazos estirados todo el rato, y el pecho del otro baja con ellas y vuelve a su lugar. Y si llega por la cabeza no le pasa por encima
      const ahora = performance.now, E = CONFIG.acciones.reanima.escucha; let reloj = E.cada * 1000 * 50; performance.now = () => reloj; const w = [0, 1, 2].map(() => new THREE.Vector3()); try {
      for (const voc of VOC) { const O = cuerpo("atleta", "fusil"), o = nuevo(), K = cuerpo(voc, "fusil"), s = nuevo(); o.inmovil = o.arrastra = true; for (let i = 0; i < 120; i++) { reloj += dt * 1000; paso(O, o, 0); }
        O.ayuda = 1; reloj += dt * 1000; paso(O, o, 0); let q = yaceEn(O, { x: o.x, y: o.y, z: o.z }, o.face), fx = -Math.sin(q.face), fz = -Math.cos(q.face), cx = q.p.x + fx * 1.1, cz = q.p.z + fz * 1.1; s.x = cx + fx * 1.5; s.z = cz + fz * 1.5; let codo = 999, lejos = 0, a = 9, b = -9, encima = 9, z0 = 9, z1 = -9;
        for (let i = 0; i < 620; i++) { reloj += dt * 1000; K.rea = q = yaceEn(O, { x: o.x, y: o.y, z: o.z }, o.face); fx = -Math.sin(q.face); fz = -Math.cos(q.face); cx = q.p.x + fx * 1.1; cz = q.p.z + fz * 1.1; paso(O, o, 0); paso(K, s, 0); const P = K.player.position; if (Math.abs((P.x - cx) * fx + (P.z - cz) * fz) < 0.6) encima = Math.min(encima, Math.abs((P.x - cx) * fz - (P.z - cz) * fx));
          const fa = reloj / 1000 % E.cada; if (!(K.reT > 1.5) || fa < 0.5 || fa > E.cada - E.dura) continue; K.player.updateMatrixWorld(true); for (const A of [K.armL, K.armR]) { A.sh.getWorldPosition(w[0]); A.el.getWorldPosition(w[1]); A.wr.getWorldPosition(w[2]); lejos = Math.max(lejos, Math.hypot(w[0].x - w[2].x, w[0].z - w[2].z)); a = Math.min(a, w[2].y); b = Math.max(b, w[2].y); codo = Math.min(codo, w[0].sub(w[1]).angleTo(w[2].sub(w[1])) * 57.3); } z0 = Math.min(z0, O.chest.position.z); z1 = Math.max(z1, O.chest.position.z); }
        O.ayuda = 0; K.rea = null; o.inmovil = o.arrastra = false; for (let i = 0; i < 60; i++) { reloj += dt * 1000; paso(O, o, 0); }
        D[voc] = [r2(codo), r2(lejos), r2(b - a), r2(z1 - z0), r2(encima), r2(Math.abs(O.chest.position.z))]; if (!(codo > 128 && lejos < 0.3 && b - a > 0.05 && z1 - z0 > 0.05 && encima > 0.3 && Math.abs(O.chest.position.z) < 1e-6)) mal++; S.remove(K.player); S.remove(O.player); }
      } finally { performance.now = ahora; }
      ok("reanimar.pesoEnElPecho", !mal, D); }
    { const D = {}; let mal = 0; // se para con ayuda: con el pecho ya derecho la cadera sigue en el suelo, los pies no se mueven mientras sube, nada salta, termina en su lugar, y quien ayuda lo tira de la mano sin soltarla, con un pie adelante y otro atrás que no resbalan. El arma va en la mano, afuera de las piernas y sin pasar bajo el suelo. Y al arrodillarse la cadera nunca cae de golpe
      const ahora = performance.now; let reloj = 200000; performance.now = () => reloj; const w = [0, 1, 2, 3].map(() => new THREE.Vector3()); try {
      for (const voc of VOC) { const O = cuerpo(voc, "fusil"), o = nuevo(), K = cuerpo("medica", "fusil"), s = nuevo(); O.lleva = { ...RAN }; accCuelga(O, O.lleva); o.x += 3; s.x = o.x + 1.2; s.z = o.z; const anda = () => { reloj += dt * 1000; paso(O, o, 0); paso(K, s, 0); }; o.inmovil = o.arrastra = true; for (let i = 0; i < 120; i++) anda();
        let cae = 0, y = null; O.ayuda = 1; for (let i = 0; i < 240; i++) { K.rea = yaceEn(O, { x: o.x, y: o.y, z: o.z }, o.face); anda(); const h = K.hips.getWorldPosition(w[0]).y; if (y !== null && K.reW > 0) cae = Math.max(cae, (y - h) / dt); y = h; }
        O.ayuda = 0; K.rea = null; o.inmovil = o.arrastra = false; let cad = 9, pie = 0, salta = 0, mano = 0, p0 = null, c0 = null, punta = 9, lado = 9, abre = 9, suelo = 0, resbala = 0, f0 = null, fijo0 = null;
        for (let i = 0; i < 6 / dt; i++) { anda(); O.player.updateMatrixWorld(true); K.player.updateMatrixWorld(true); const u = O.para ? O.para.u : -1, c = O.head.getWorldPosition(w[1]), h = O.hips.getWorldPosition(w[2]); if (c0) salta = Math.max(salta, c.distanceTo(c0) / dt); c0 = c.clone(); if (u < 0) continue;
          if (cad === 9 && c.y - h.y > 0.4 * (O.alto || 1)) cad = h.y - o.y; const f = O.legR.an.getWorldPosition(w[3]); if (u > 0.36 && u < 0.75) { p0 = p0 || f.clone(); pie = Math.max(pie, f.distanceTo(p0)); }
          if (u > 0.52 && u < 0.84) mano = Math.max(mano, O.armL.wr.getWorldPosition(w[0]).distanceTo(K.armR.wr.getWorldPosition(w[3])));
          const R = O.para && O.para.rec, g = R && (R.k >= 1 ? O.gunM : O.colgadas.principal.g); if (g && u > 0.05) { g.updateWorldMatrix(true, false); punta = Math.min(punta, w[0].set(0, 0, -fierroLargo("fusil")).applyMatrix4(g.matrixWorld).y - o.y); if (u > 0.45 && u < 0.84) lado = Math.min(lado, (w[0].x - O.player.position.x) * Math.cos(O.player.rotation.y) - (w[0].z - O.player.position.z) * Math.sin(O.player.rotation.y)); }
          if (u > 0.55 && u < 0.88) { const f = [K.legL, K.legR].map(L => L.an.getWorldPosition(new THREE.Vector3())), fijo = [0, 1].map(j => !(K.levP && K.levP.o[j].t < 1)); if (fijo[0] && fijo[1]) abre = Math.min(abre, Math.hypot(f[0].x - f[1].x, f[0].z - f[1].z)); suelo = Math.max(suelo, Math.min(f[0].y, f[1].y) - s.y); if (f0) f.forEach((p, j) => { if (fijo[j] && fijo0[j]) resbala = Math.max(resbala, Math.hypot(p.x - f0[j].x, p.z - f0[j].z) / dt); }); f0 = f; fijo0 = fijo; } }
        const lugar = Math.hypot(O.player.position.x - o.x, O.player.position.z - o.z); D[voc] = [r2(cad), r2(pie), r2(salta), r2(mano), r2(lugar), r2(cae), r2(punta), r2(lado), r2(abre), r2(suelo), r2(resbala)]; if (!(punta > -0.03 && lado > 0.25 && abre > 0.28 && suelo < 0.12 && resbala < 0.9 && cad < 0.25 && pie < 0.04 && salta < 6 && mano < 0.18 && lugar < 0.02 && cae < 2)) mal++; S.remove(K.player); S.remove(O.player); }
      } finally { performance.now = ahora; }
      ok("reanimar.seParaConAyuda", !mal, D); }
    { const D = {}; let mal = 0; // si quien ayuda se va corriendo a medio tirar, el otro igual se para, nada salta y las manos se sueltan
      const ahora = performance.now; let reloj = 200000; performance.now = () => reloj; const w = [0, 1].map(() => new THREE.Vector3()); try {
      for (const voc of ["atleta", "ingeniero", "cantante"]) for (const corta of [0.3, 0.45, 0.65]) { const O = cuerpo(voc, "fusil"), o = nuevo(), K = cuerpo("medica", "fusil"), s = nuevo(); o.x += 3; s.x = o.x + 1.2; s.z = o.z; const anda = () => { reloj += dt * 1000; s.x += s.vx * dt; paso(O, o, 0); paso(K, s, Math.hypot(s.vx, s.vz) > 0.3 ? 1 : 0); }; o.inmovil = o.arrastra = true; for (let i = 0; i < 120; i++) anda();
        O.ayuda = 1; for (let i = 0; i < 200; i++) { K.rea = yaceEn(O, { x: o.x, y: o.y, z: o.z }, o.face); anda(); } O.ayuda = 0; K.rea = null; o.inmovil = o.arrastra = false; let cab = 0, man = 0, a = null, b = null;
        for (let i = 0; i < 4.5 / dt; i++) { if (O.para && O.para.u > corta) s.vx = 4; anda(); O.player.updateMatrixWorld(true); const c = O.head.getWorldPosition(w[0]), m = O.armL.wr.getWorldPosition(w[1]); if (a) { cab = Math.max(cab, c.distanceTo(a) / dt); man = Math.max(man, m.distanceTo(b) / dt); } a = c.clone(); b = m.clone(); }
        const alto = a.y - o.y; D[voc + corta] = [r2(cab), r2(man), r2(alto), !!O.para]; if (!(cab < 6 && man < 9 && alto > 1.1 && !O.para)) mal++; S.remove(K.player); S.remove(O.player); }
      } finally { performance.now = ahora; }
      ok("reanimar.loSueltan", !mal, D); }
    { const D = {}; let mal = 0; // aterrizar: el cañón no se entierra
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); s.y = 4; s.onGround = false; s.vy = 0; let y = 9; for (let i = 0; i < 200; i++) { if (!s.onGround) { s.vy -= P.gravity * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.onGround = true; } } paso(K, s, 0); if (s.onGround) { s.vy = 0; y = Math.min(y, K.armaG.localToWorld(v1.set(0, 0, -ARMAS3D.INFO.fusil.boca)).y); } }
        D[voc] = r2(y); if (!(y > 0.02)) mal++; S.remove(K.player); }
      ok("caer.canonLibre", !mal, D); }
    { const D = {}; let mal = 0; // despegue parado: se agacha con las botas en el piso y después empuja; corriendo no se atrasa
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); const h0 = K.hips.getWorldPosition(v1).y; s.onGround = false; s.vy = P.jumpVel; let hondo = 0, piso = 9, lejos = 0; for (let i = 0; i < 48; i++) { s.vy -= P.gravity * dt; s.y += s.vy * dt; paso(K, s, 0); hondo = Math.max(hondo, h0 - K.hips.getWorldPosition(v1).y); piso = Math.min(piso, ...pies(K).map(c => c[1])); if (i > 36) lejos = Math.max(lejos, Math.abs(K.rig.position.y + K.flipG.position.y)); }
        D[voc] = [r2(hondo), r2(piso), r2(lejos)]; if (!(hondo > 0.08 && piso > 0.03 && lejos < 0.01)) mal++; S.remove(K.player); }
      ok("salto.conImpulso", !mal, D); }
    { const D = {}; let mal = 0; // habilidades: el cuerpo hace el gesto y vuelve; la mano llega a donde dice, sin saltos, el cañón no se entierra y las botas no se mueven
      const G = CONFIG.habGestos, ids = Object.values(G.de).flat().filter(Boolean); for (const id of ids) if (!G.gestos[id] && id !== "pincha") { mal++; D[id] = "no existe"; }
      for (const voc of VOC) for (const id of new Set(G.de[voc].filter(q => G.gestos[q]))) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); const pie = K.legL.an.getWorldPosition(new THREE.Vector3()).clone(), h0 = K.head.getWorldPosition(v1).clone();
        const a = K.armL.wr.getWorldPosition(new THREE.Vector3()).clone(), de = a.clone(), pe = () => K.chest.worldToLocal(K.armL.wr.getWorldPosition(new THREE.Vector3())), p0 = pe(); let lejos = 0, salto = 0, patina = 0, boca = 9, mueve = 0; habGestoParte(K, id); const n = Math.ceil((G.gestos[id].dura + 0.5) / dt);
        for (let i = 0; i < n; i++) { paso(K, s, 0); K.player.updateMatrixWorld(true); const m = K.armL.wr.getWorldPosition(v1); lejos = Math.max(lejos, m.distanceTo(de)); salto = Math.max(salto, m.distanceTo(a) / dt); a.copy(m); mueve = Math.max(mueve, K.head.getWorldPosition(v2).distanceTo(h0)); patina = Math.max(patina, K.legL.an.getWorldPosition(v2).distanceTo(pie)); boca = Math.min(boca, K.armaG.localToWorld(v2.set(0, 0, -ARMAS3D.INFO.fusil.boca)).y); }
        D[voc + "." + id] = [r2(lejos), r2(salto), r2(mueve), r2(patina), r2(boca), r2(pe().distanceTo(p0))]; /* la vuelta de la mano se mide desde el pecho: de pie, el cuerpo cambia el peso de pierna por azar */ if (!(lejos > 0.2 && salto < 17 && mueve > 0.04 && patina < 0.12 && boca > 0 && !K.hag && pe().distanceTo(p0) < 0.08 && !(K.hagTrae && K.hagTrae.visible))) { mal++; D[voc + "." + id].push("MAL"); } S.remove(K.player); }
      ok("habilidades.cuerpoEntero", !mal, D); }
    { const D = {}; let mal = 0; // sacar el arma larga: sube por sobre el hombro derecho y baja al frente, sin cruzar el cuerpo ni teletransportarse
      for (const voc of VOC) { const K = cuerpo(voc, "pistol"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 90; i++) paso(K, s, 0); armaCambia(K, "fusil"); let alto = -9, rap = 0, a = null, n = 0;
        for (let i = 0; i < 110; i++) { paso(K, s, 0); accCuelga(K, K.lleva); if (K.arma !== "fusil" || !K.armaG.visible) continue; const g = K.armaG.getWorldPosition(v1), h = K.armR.sh.getWorldPosition(v2); alto = Math.max(alto, g.y - h.y); if (a) rap = Math.max(rap, g.distanceTo(a) / dt); a = g.clone(); n++; }
        D[voc] = [r2(alto), r2(rap), n]; if (!(alto > 0.03 && rap < 9 && !K.cambio)) mal++; S.remove(K.player); }
      ok("cambio.porElHombro", !mal, D); }
    { const D = {}; let mal = 0; // apuntar: la culata sube al hombro (antes quedaba en el pecho, a 4 cm), la cara baja hacia la mira y la izquierda alcanza el arma sin torcer la muñeca
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0); const y0 = K.head.getWorldPosition(v1).y; for (let i = 0; i < 90; i++) { s.aimT = 1; paso(K, s, 0); } K.player.updateMatrixWorld(true); const c = ARMAS3D.agarre("fusil").cul, cu = K.gunM.localToWorld(v1.set(0, c[0], c[1])).y - K.armR.sh.getWorldPosition(v2).y, ba = y0 - K.head.getWorldPosition(v2).y;
        D[voc] = [r2(cu), r2(ba), r2(K.ikErr), r2(K.munL)]; if (!(cu > 0.07 && ba > 0.04 && K.ikErr < 0.01 && K.munL < 1.1)) mal++; S.remove(K.player); }
      ok("apunta.culataAlHombro", !mal, D); }
    { const D = {}; let mal = 0; // apuntando, la cara va con la mira: ni al piso al avanzar, ni hacia el lado por las miradas de reposo; y el tronco no se dobla en dos
      for (const voc of VOC) for (const arma of ["fusil", "pistol"]) { const K = cuerpo(voc, arma), s = nuevo(); let dobla = 0, cae = 0, lado = 0, v = 0; for (let i = 0; i < 90; i++) paso(K, s, 0); if (K.vivo) { K.vivo.tx = 0.8; K.vivo.tM = 9; } for (let i = 0; i < 40; i++) paso(K, s, 0);
        for (let i = 0; i < 180; i++) { s.aimT = 1; if (i > 60) v = Math.min(5.4, v + 25 * dt); s.acc = i > 60 && v < 5.4 ? 25 : 0; paso(K, s, -v, null, { ix: 0, iz: v ? 1 : 0 }); if (i < 30) continue; K.player.updateMatrixWorld(true);
          const d = K.neck.getWorldPosition(v1).sub(K.hips.getWorldPosition(v2)); dobla = Math.max(dobla, Math.atan2(-d.z, d.y)); const h = v1.set(0, 0, -1).applyQuaternion(K.head.getWorldQuaternion(q1)); cae = Math.max(cae, -Math.asin(h.y)); lado = Math.max(lado, Math.abs(Math.atan2(h.x, -h.z))); }
        D[voc + "." + arma] = [r2(dobla), r2(cae), r2(lado)]; if (!(dobla < 0.5 && cae < 0.35 && lado < 0.2)) mal++; S.remove(K.player); }
      ok("apunta.vistaAlFrente", !mal, D); }
    { const D = {}; let mal = 0; // el hombro de la manga gira menos que el brazo (si no, se abre en punta) y el reparto no pierde peso; el arma sube con partida suave, y disparando, de inmediato
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), G = geoPiel(voc), copia = new THREE.BufferGeometry(); for (const k in G.attributes) copia.setAttribute(k, G.attributes[k]); copia.setIndex(G.index); copia.userData = { huesos: G.userData.huesos }; deltoidesViste(K, voc, copia); if (CONFIG.deltoides.gira[voc]) deltoidesPone(copia); const giro = q => 2 * Math.acos(Math.min(1, Math.abs(q.w))); for (let i = 0; i < 60; i++) paso(K, s, 0);
        const sube = pat => { K.apuntaW = K.apuntaV = 0; const o = []; for (let i = 0; i < 40; i++) { s.aimT = 1; K.patada = pat; paso(K, s, 0); o.push(K.apuntaW); } K.patada = 0; return o; }, a = sube(0), b = sube(1), t = o => (o.findIndex(x => x > 0.9) + 1) * dt;
        K.player.updateMatrixWorld(true); const parte = giro(K.armL.sh2.quaternion) / giro(K.armL.sh.quaternion);
        let peor = 0, usa = 0; for (const g of [copia]) { const H = g.userData.huesos, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, uno = W instanceof Uint8Array ? 255 : W instanceof Uint16Array ? 65535 : 1, j = H ? H.indexOf("shL2") : -1; if (j < 0) continue;
          for (let i = 0; i < W.length; i += 4) { let t = 0, u = 0; for (let k = 0; k < 4; k++) { t += W[i + k]; if (I[i + k] === j) u += W[i + k]; } if (u) { usa++; peor = Math.max(peor, Math.abs(t / uno - 1)); } } }
        D[voc] = [r2(parte), usa, r2(peor), r2(a[1]), r2(t(a)), r2(t(b))]; const con = CONFIG.deltoides.gira[voc]; if (!((con ? parte < 0.8 && usa > 40 : parte > 0.99 && !usa) && peor < 0.03 && a[1] < 0.35 && t(a) < 0.25 && t(b) < 0.1)) mal++; S.remove(K.player); }
      ok("apunta.hombroYSubida", !mal, D); }
    { const D = {}; let mal = 0; // el fierro de la cadera se mece al trotar, no se dispara, y quieto vuelve a su lugar
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(); K.lleva = { ...RAN }; accCuelga(K, K.lleva); for (let i = 0; i < 60; i++) paso(K, s, 0); const g = K.colgadas.cuerpo.g, q0 = accLugar(K, K.colgadas.cuerpo.id).q; let mas = 0, salto = 0; q1.copy(g.quaternion);
        for (let i = 0; i < 150; i++) { paso(K, s, -5.2, null, { ix: 0, iz: 1 }); mas = Math.max(mas, g.quaternion.angleTo(q0)); salto = Math.max(salto, g.quaternion.angleTo(q1) / dt); q1.copy(g.quaternion); }
        for (let i = 0; i < 200; i++) paso(K, s, 0); D[voc] = [r2(mas), r2(salto), r2(g.quaternion.angleTo(q0))]; if (!(mas > 0.04 && mas < 0.75 && salto < 14 && D[voc][2] < 0.06)) mal++; S.remove(K.player); }
      ok("fierro.seMece", !mal, D); }

    // la cadera y las piernas siguen al arma: al subirla el cuerpo se carga, al bajarla se endereza y vuelve a mirar al frente, sin tirones
    { const D = {}; let mal = 0;
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), va = (t, ap) => { let sal = 0, y0 = K.hips.position.y; for (let i = 0; i < t / dt; i++) { s.aimT = ap ? 0.3 : 0; paso(K, s, 0, {}); sal = Math.max(sal, Math.abs(K.hips.position.y - y0)); y0 = K.hips.position.y; } return sal; };
        va(1.5, false); va(1.2, true); const y = K.hips.position.y, g = K.hips.rotation.y, sal = va(0.7, false), sube = K.hips.position.y - y, gira = K.hips.rotation.y - g;
        if (!(sube > 0.012 && gira > 0.12 && sal < 0.008)) mal++; D[voc] = [r2(sube * 100), r2(gira), r2(sal * 1000)]; S.remove(K.player); }
      ok("apunta.cuerpoSigue", !mal, D); }

    // el hacha y el golpe fuerte del tubo van a dos manos: la izquierda no se despega del mango mientras pega, ni salta; el tubo normal sigue siendo de una
    { const D = {}; let mal = 0;
      for (const voc of VOC) for (const [id, q] of [["hacha", "derecha"], ["hacha", "remate"], ["tubo", "remate"]]) { const K = cuerpo(voc, id), s = nuevo(); for (let i = 0; i < 90; i++) paso(K, s, 0, {}); let lejos = 0, salto = 0, n = 0, en = 0, a = null; K.golpeQ = PEG[q];
        for (let i = 1; i < 100; i++) { K.golpeK = i / 100; paso(K, s, 0, {}); const F = DOS_.armas[id], m = K.armL.wr.localToWorld(v1.copy(K.agI)), g = K.gunM.localToWorld(v2.set(0, 0, F.z)), d = m.distanceTo(g); K.chest.worldToLocal(K.armL.el.getWorldPosition(m)); if (a && i > 12) salto = Math.max(salto, m.distanceTo(a)); a = m.clone(); if (i > 14 && i < 95) { if (d > lejos) { lejos = d; en = i; } n++; } }
        K.golpeK = 0; for (let i = 0; i < 60; i++) paso(K, s, 0, {}); if (!(lejos < 0.015 && salto < 0.09 && n > 70 && !K.dosW)) mal++; (D[voc] = D[voc] || []).push([r2(lejos * 100), r2(salto * 100), en]); S.remove(K.player); }
      const K = cuerpo("atleta", "tubo"); K.golpeK = 0.3; K.golpeQ = PEG.derecha; ok("golpe.dosManos", !mal && !dosManosDe(K), D); S.remove(K.player); }

    // con algo pesado el cuerpo se va tras el arma: la cadera se sigue hundiendo después de pegar y vuelve sola. Con el machete, casi nada. El hacha no atraviesa el suelo
    { const D = {}; let mal = 0;
      const pega = (voc, arma, q) => { const K = cuerpo(voc, arma), s = nuevo(), Y = []; let bajo = 9; K.golpeQ = PEG[q]; const N = q === "remate" ? 72 : 57;
        const uno = mide => { for (let i = 1; i < N; i++) { K.golpeK = i / N; paso(K, s, 0, {}); if (!mide) continue; Y.push(K.hips.position.y); K.player.updateMatrixWorld(true); K.gunM.traverse(o => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (let k = 0; k < P.count; k += 5) bajo = Math.min(bajo, v1.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld).y - K.player.position.y); }); } K.golpeK = 0; for (let i = 0; i < 40; i++) paso(K, s, 0, {}); };
        for (let i = 0; i < 60; i++) paso(K, s, 0, {}); uno(false); const h0 = K.hips.position.y; uno(true); // el primero lo deja en guardia; se mide el segundo
        const r = [r2((Y[Math.round(N * 0.33)] - Math.min(...Y)) * 100), r2(Math.abs(K.hips.position.y - h0) * 100), r2(bajo * 100)]; S.remove(K.player); return r; };
      for (const voc of VOC) { const h = pega(voc, "hacha", "derecha"), f = pega(voc, "hacha", "remate"), m = pega(voc, "machete", "derecha"); if (!(h[0] > 3 && f[0] > 3 && h[0] > m[0] * 1.5 && h[1] < 2 && f[1] < 2 && f[2] > -4 && h[2] > -4)) mal++; D[voc] = [h, f, m]; }
      ok("golpe.pesaEnElCuerpo", !mal, D); }

    // el arma larga cuelga de la correa: al pegar resbala hacia el cañón y gira un poco, sin saltos, y vuelve a su lugar; la correa va con ella. A una mano, el pie de atrás gira sobre la punta, que no se mueve
    { const D = {}; let mal = 0;
      for (const voc of VOC) { const K = cuerpo(voc, "tubo"), s = nuevo(); K.lleva = { principal: "fusil", secundaria: "pistol", cuerpo: "tubo" }; accCuelga(K, K.lleva); for (let i = 0; i < 90; i++) paso(K, s, 0, {});
        const L = () => K.colgadas.principal.g, u = accLugar(K, "fusil"), q0 = L().quaternion.clone(), pun = () => K.legR.to.getWorldPosition(new THREE.Vector3()); let gira = 0, salto = 0, baja = 0, a = q0.clone(), talon = 0, anda = 0, p0 = null; K.golpeQ = PEG.derecha; for (let i = 1; i < 57; i++) { K.golpeK = i / 57; paso(K, s, 0, {}); } K.golpeK = 0; for (let i = 0; i < 40; i++) paso(K, s, 0, {}); a.copy(L().quaternion); // el primero lo deja en guardia
        for (let i = 1; i < 57; i++) { K.golpeK = i / 57; paso(K, s, 0, {}); K.player.updateMatrixWorld(true); const q = L().quaternion; gira = Math.max(gira, q.angleTo(u.q)); baja = Math.max(baja, u.p.y - L().position.y); salto = Math.max(salto, q.angleTo(a)); a.copy(q); talon = Math.max(talon, K.legR.an.getWorldPosition(v1).y - s.y); const t = K.golpeK; if (t > 0.35 && t < 0.6) { const p = pun(); if (p0) anda = Math.max(anda, Math.hypot(p.x - p0.x, p.z - p0.z)); p0 = p0 || p; } }
        K.golpeK = 0; for (let i = 0; i < 200; i++) paso(K, s, 0, {}); const fin = L().quaternion.angleTo(q0), hueso = K.fusilH.quaternion.clone().multiply(u.q).angleTo(L().quaternion);
        D[voc] = [r2(gira), r2(salto), r2(fin), r2(hueso), r2(baja * 100), r2(talon * 100), r2(anda * 100)]; if (!(gira > 0.04 && gira < 0.5 && salto < 0.08 && fin < 0.06 && hueso < 0.01 && baja > 0.02 && talon > 0.1 && anda < 0.03)) mal++; S.remove(K.player); }
      ok("fusil.cuelgaYPieEmpuja", !mal, D); }

    // plantado respira y pasa el peso, pero el cañón no se mueve de donde apunta
    { const D = {}; let mal = 0;
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), Y = [], C = []; for (let i = 0; i < 600; i++) { s.aimT = 0.3; paso(K, s, 0, {}); if (i > 200) { Y.push(K.chest.getWorldPosition(w).y); C.push(v1.set(0, 0, -1).applyQuaternion(K.gunM.getWorldQuaternion(q1)).clone()); } }
        const sube = Math.max(...Y) - Math.min(...Y), can = Math.max(...C.map(c => c.angleTo(C[0]))); if (!(sube > 0.006 && sube < 0.04 && can < 0.01)) mal++; D[voc] = [r2(sube * 100), +can.toFixed(4)]; S.remove(K.player); }
      ok("apunta.respira", !mal, D); }

    // una cinta no se quiebra entre un tramo y el siguiente, ni sale disparada al apartarla del cuerpo
    { const t = CONFIG.trajes.telas.cinta, c = { P: new Float64Array([0, 0, 0, 0, -1, 0, 1, -1, 0]), R: new Float64Array([0, 0, 0, 0, -1, 0, 0, -2, 0]), l: [1, 1] }; _trajeDobla(c, 2, t.dobla);
      const a = Math.atan2(c.P[6] - c.P[3], -(c.P[7] - c.P[4])), l = Math.hypot(c.P[6] - c.P[3], c.P[7] - c.P[4]);
      ok("cinta.noSeQuiebra", Math.abs(a - t.dobla) < 0.01 && Math.abs(l - 1) < 1e-6 && t.calma > 0.5, [r2(a), r2(l)]); }
    { const D = {}; let mal = 0; // agacharse: el tronco se inclina junto con la cadera y sin saltos (antes quedaba tieso 0,3 s y caía de golpe), y al pararse termina como estaba
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), ang = () => K.CJ.spRX + K.CJ.chRX; for (let i = 0; i < 90; i++) paso(K, s, 0); const a0 = ang(), h0 = K.hips.getWorldPosition(v1).y; let salto = 0, a = a0, medio = 0; s.sigilo = true; for (let i = 0; i < 90; i++) { paso(K, s, 0); salto = Math.max(salto, Math.abs(ang() - a) / dt); a = ang(); if (i === Math.round(0.24 / dt)) medio = a; } const fin = a, h1 = K.hips.getWorldPosition(v1).y; s.sigilo = false; for (let i = 0; i < 120; i++) paso(K, s, 0);
        D[voc] = [r2((medio - a0) / (fin - a0)), r2(salto), r2(h0 - h1), r2(K.hips.getWorldPosition(v1).y - h0)]; if (!(D[voc][0] > 0.6 && salto < 6 && h0 - h1 > 0.2 && Math.abs(D[voc][3]) < 0.03)) mal++; S.remove(K.player); }
      ok("agacharse.troncoYCadera", !mal, D); }
    { const D = {}; let mal = 0; // fusil: al trotar no apunta al suelo; al partir a fondo sube de a poco; al frenar no queda parado sobre la cabeza ni el cuerpo cae arrodillado
      for (const voc of VOC) { const K = cuerpo(voc, "fusil"), s = nuevo(), sube = () => Math.asin(v1.set(0, 0, -1).applyQuaternion(K.armaG.getWorldQuaternion(q1)).y), alto = () => K.hips.getWorldPosition(v2).y - s.y; let v = 0, trota = 9, gira = 0, frena = -9, baja = 0;
        for (let i = 0; i < 60; i++) paso(K, s, 0); const h0 = alto(), va = hasta => { const q = v < hasta ? 25 : -24; s.acc = Math.abs(v - hasta) < 0.3 ? 0 : q; v = s.acc ? v + q * dt : hasta; paso(K, s, -v, null, { ix: 0, iz: hasta ? 1 : 0 }); };
        for (let i = 0; i < 240; i++) { va(5.2); if (i > 120) trota = Math.min(trota, sube()); } let a = sube(); for (let i = 0; i < 180; i++) { va(9); const b = sube(); gira = Math.max(gira, (b - a) / dt); a = b; }
        for (let i = 0; i < 90; i++) { va(0); frena = Math.max(frena, sube()); baja = Math.max(baja, h0 - alto()); }
        D[voc] = [r2(trota), r2(gira), r2(frena), r2(baja)]; if (!(trota > -0.55 && gira < 14 && frena < 1.15 && baja < 0.17)) mal++; S.remove(K.player); }
      ok("carrera.armaYFrenada", !mal, D); }
    return R;
  });
  let mal = errs.length; for (const k in r) { console.log(r[k][0] ? "✔" : "✗", "acciones." + k, JSON.stringify(r[k][1])); if (!r[k][0]) mal++; } if (errs.length) console.log([...new Set(errs)].join("\n"));
  await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
