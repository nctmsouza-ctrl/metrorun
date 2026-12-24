// El sonido del lugar, con números y sin parlantes: cada piso suena distinto, el eco cambia con el recinto, cada criatura tiene su voz y la música sube con el peligro y vuelve a bajar.
// Uso: node tests/sonido-lugar.js [piso]      (1 min; con "piso" además lee la plaza real: 1 min más; en el contenedor, CHROMIUM=ruta del navegador)
"use strict";
const { abre } = require("../tools/tester/oido.js");
let mal = 0; const ve = (n, ok, d) => { if (!ok) mal++; console.log((ok ? "✔ " : "✗ ") + n + " " + JSON.stringify(d)); };
(async () => {
  const { p, cierra } = await abre();
  await p.evaluate(() => {
    // energía por bandas (dB sobre el total), para comparar timbres
    window.oBandas = (g, a, b) => { const n = 4096, r = new Float64Array(7), F = [80, 200, 450, 1000, 2200, 5000, 12000]; for (let q = Math.round(a * 48000); q + n < Math.min(g.i.length, b * 48000); q += n) for (let k = 0; k < 7; k++) for (const m of [0.8, 1, 1.25]) { const w = 2 * Math.PI * F[k] * m / 48000, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { const s = (g.i[q + i] + g.d[q + i]) + c * s1 - s2; s2 = s1; s1 = s; } r[k] += s1 * s1 + s2 * s2 - c * s1 * s2; } const T = r.reduce((x, y) => x + y, 0) || 1; return [...r].map(v => Math.max(-40, 10 * Math.log10(v / T + 1e-9))); };
    window.callado = () => { AUD_FONDO.gain.cancelScheduledValues(0); AUD_FONDO.disconnect(); };
    window.minimo = B => { const K = Object.keys(B); let m = [99]; K.forEach((a, i) => K.slice(i + 1).forEach(b => { const d = B[a].reduce((s, v, k) => s + Math.abs(v - B[b][k]), 0) / 7; if (d < m[0]) m = [+d.toFixed(1), a, b]; })); return m; };
  });

  // 1. pisos
  const pisos = await p.evaluate(async () => { const B = {}, D = {}, C = PISO_CLASES.slice(1), t0 = 0.5; oLimpia(); const g = await oGraba(t0 + C.length * 2, (t, i) => { if (!i) callado(); st.invuln = 9; const k = i - 30; if (k >= 0 && k % 24 === 0) { const n = k / 120 | 0; if (n < C.length) { ECO.lugar = "abierto"; sfx("step", { v: 0.8, piso: C[n] }); } } });
    C.forEach((k, n) => { const J = MUE.B["pisa_" + k].flatMap(b => [...b.getChannelData(0)]); B[k] = oBandas({ i: J, d: J }, 0, J.length / 48000); D[k] = oDB(g, t0 + n * 2, t0 + n * 2 + 1.9); }); return { dB: D, parecidos: minimo(B) }; });
  const V = Object.values(pisos.dB); ve("pasos.cadaPisoDistinto", pisos.parecidos[0] > 1.3 && Math.max(...V) - Math.min(...V) < 9 && Math.min(...V) > -60, pisos);

  // 2. eco: el mismo paso en cada recinto. Cola: lo que queda entre 0,25 y 0,8 s, contra el golpe
  const eco = await p.evaluate(async () => { const m = {}; for (const l of ["abierto", "calle", "interior", "pasillo", "sala", "tunel"]) { oLimpia(); const real = ecoMide, turno = mueTurno; ecoMide = () => l; mueTurno = () => 0; const g = await oGraba(2, (t, i) => { if (!i) callado(); st.invuln = 9; if (i === 48) sfx("step", { v: 1, piso: "hormigon" }); }); ecoMide = real; mueTurno = turno; m[l] = +(oDB(g, 1.02, 1.6) - oDB(g, 0.8, 0.95)).toFixed(1); } return m; });
  ve("eco.creceConElRecinto", eco.pasillo > eco.interior + 3 && eco.sala > eco.interior + 3 && eco.tunel > eco.abierto + 6 && eco.tunel < -8, eco);
  const mide = await p.evaluate(() => { const L = {}, caja = (w, l, h) => (x, y, z, dx, dy, dz, m) => dy ? Math.min(m, h) : Math.min(m, Math.abs(dx) > 1e-6 ? w / 2 / Math.abs(dx) : 1e9, Math.abs(dz) > 1e-6 ? l / 2 / Math.abs(dz) : 1e9); for (const [n, ...c] of [["pieza", 4, 5, 2.6], ["pasillo", 2.2, 24, 2.6], ["sala", 20, 26, 6], ["calle", 16, 200, 99], ["campo", 300, 300, 99]]) { L[n] = ecoMide(0, 1.5, 0, caja(...c)); } return L; });
  ve("eco.reconoceElLugar", mide.pieza === "interior" && mide.pasillo === "pasillo" && mide.sala === "sala" && mide.calle === "calle" && mide.campo === "abierto", mide);

  // 3. voces: la de ronda y la de caza de cada una, a 8 m. El timbre se compara con todas sus variantes juntas
  const voz = await p.evaluate(async () => { const T = ["apretados", "atrasado", "balon", "sirena", "dearriba", "jauria", "polillas", "manoteo"], R = {}; for (const q of ["voz", "caza"]) { const B = {}, D = {}, agudo = {}; let e; oLimpia(); const g = await oGraba(0.5 + T.length * 2.6, (t, i) => { if (!i) callado(); st.invuln = 9; const k = (i - 30) / 156; if (k >= 0 && k < T.length && k === (k | 0)) { oLimpia(); e = { x: st.x - Math.sin(cam.yaw) * 8, z: st.z - Math.cos(cam.yaw) * 8, y: st.y, h: 1.8, zm: {}, pes: { k: T[k] } }; pesVoz(e, q, CONFIG.oido.voz[q === "voz" ? "ronda" : "caza"]); } });
      T.forEach((k, n) => { const a = 0.5 + n * 2.6; { const J = MUE.B[q + "_" + k].flatMap(b => [...b.getChannelData(0)]); B[k] = oBandas({ i: J, d: J }, 0, J.length / 48000); } D[k] = oDB(g, a, a + 1.2); agudo[k] = Math.round(100 * (10 ** (B[k][5] / 10) + 10 ** (B[k][6] / 10))); }); R[q] = { dB: D, parecidos: minimo(B), agudoPct: Math.max(...Object.values(agudo)) }; } return R; });
  ve("voces.cadaUnaLaSuya", voz.voz.parecidos[0] > 1.6 && voz.caza.parecidos[0] > 1.6, voz); ve("voces.ningunaAguda", voz.voz.agudoPct < 12 && voz.caza.agudoPct < 12, { ronda: voz.voz.agudoPct, caza: voz.caza.agudoPct });

  const turnos = await p.evaluate(() => { let seguidas = 0, antes = 0, u = -1; for (let m = 0; m < 200; m++) { const S = new Set(); for (let i = 0; i < 8; i++) { const x = mueTurno("prueba", 8); if (x === u) seguidas++; u = x; S.add(x); } if (S.size < 8) antes++; } return { seguidas, antes, variantes: Object.fromEntries(["voz_atrasado", "caza_atrasado", "ataca_atrasado", "pisa_asfalto"].map(k => [k, (MUE.B[k] || []).length])), temas: ELE.I ? ELE.I.mus_choque : 1 }; });
  ve("nadaSeRepite", !turnos.seguidas && !turnos.antes, turnos);
  if (await p.evaluate(() => !!ELE.I)) { const propia = await p.evaluate(async () => { const S = [], m = mueToca; mueToca = (k, ...a) => { S.push(k); return m(k, ...a); }; oLimpia(); await oGraba(3, (t, i) => { if (i === 5) window.__e = oPon("atrasado", 7); if (i === 30) { __e.pes.pausa = 99; pegaVoz(__e, "dolorMob", 0.3); } if (i === 80) pesOye(__e, "grunido", 1, { aviso: 1 }); if (i === 140) pegaVoz(__e, "muereMob", 0.4); }); mueToca = m; oLimpia(); return S; }); ve("voces.dolorAtaqueYMuerte", ["dolor", "ataca", "muere"].every(q => propia.includes(q + "_atrasado")), propia); }

  // 4. música: nada cerca, una que ronda, tres que cazan, y se acaba
  const mus = await p.evaluate(async () => { const L = []; let E = []; MUS_VOL = 0.35; const g = await oGraba(40, (t, i) => { if (!i) { callado(); oLimpia(); } st.hp = hpMax(); st.invuln = 9;
      if (i === 240) { oLimpia(); E = [oPon("apretados", 14)]; } if (i === 720) E = [E[0], oPon("atrasado", 8, 60), oPon("jauria", 7, -60), oPon("apretados", 6, 150)]; if (i === 1500) { oLimpia(); E = []; }
      for (const e of E) { e.piensa = 9; e.pes.pausa = 99; e.zm.ronT = 99; e.zm.vioT = 99; e.prov = i >= 720 ? 9 : 0; } }, () => PEL.k); const k = s => +L_(s).toFixed(2), L_ = s => g.L[s * 60 | 0]; for (let s = 2; s < 40; s += 3) L.push([s, k(s), oDB(g, s, s + 1)]); let sube = 720; while (g.L[sube] < 0.52 && sube < 1500) sube++; return { L, sube: +((sube - 720) / 60).toFixed(1), pico: g.i.reduce((a, v) => Math.max(a, Math.abs(v)), 0) }; });
  const en = s => mus.L.find(q => q[0] === s); ve("musica.sigueElPeligro", en(2)[1] === 0 && en(11)[1] > 0.05 && en(11)[1] < 0.55 && en(23)[1] > 0.75 && mus.sube < 2.5 && en(38)[1] < 0.1 && (en(14)[2] + en(17)[2] + en(20)[2] + en(23)[2]) / 4 > en(11)[2] + 4 && mus.pico < 0.95, mus);
  const cine = await p.evaluate(() => { const f = INT.p.fase; INT.p.fase = INT_F.cine; oPon("apretados", 6).prov = 9; const hay = introCine(), m = peligroMide(); INT.p.fase = f; oLimpia(); return hay ? m : -1; }); ve("musica.calladaEnLaCinematica", cine === 0, cine);
  ve("sinErrores", !p.errs.length, [...new Set(p.errs)].slice(0, 3)); await cierra();
  console.log(mal ? mal + " fallas" : "sonido del lugar OK"); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
