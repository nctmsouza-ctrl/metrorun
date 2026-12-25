// Cada arma con su sonido (ElevenLabs), con números y sin parlantes: que suene la toma que le toca, que ninguna variante se repita seguida, que las armas vayan de menos a más fuerte,
// que pegar en carne no suene a pegar en fierro y que una ráfaga no se quiebre. No juzga si suena bien. Uso: node tests/sonido-armas.js (~1 min; sin modelos/sonidos-eleven no hay nada que revisar)
"use strict";
const { abre } = require("../tools/tester/oido.js");
let mal = 0; const ve = (n, ok, d) => { if (!ok) mal++; console.log((ok ? "✔ " : "✗ ") + n + " " + JSON.stringify(d)); };
(async () => {
  const { p, cierra } = await abre();
  if (!await p.evaluate(async () => { await oGraba(0.1); return !!ELE.I; })) { console.log("(sin modelos/sonidos-eleven: nada que revisar)"); await cierra(); process.exit(0); }
  // 1. qué toma pide cada acción, y que exista
  const pide = await p.evaluate(async () => {
    const R = {}, S = new Set(), m = mueToca, cod = _armCapas; let L = [], C = 0;
    await oGraba(0.5, (t, i) => { if (i !== 5) return; mueToca = (k, ...a) => { L.push(k + (MUE.B[k] ? "" : "?")); S.add(k); MUE.n = 0; return m(k, ...a); }; _armCapas = c => { if (c.length > 1) C++; };
      const uno = (n, f) => { L = []; C = 0; MUE.sig = {}; f(); R[n] = L.join() + (C ? " CÓDIGO" : ""); };
      for (const id in ARMAS) { const a = ARMAS[id]; MUE.duro = false; uno(id + ".tiro", () => sfxArma(id, "tiro", 1)); if (a.ranura === "cuerpo") { uno(id + ".pega", () => sfxArma(id, "pega")); MUE.duro = true; uno(id + ".duro", () => sfxArma(id, "pega")); } if (a.modo === "cargador") [0, 1, 2].forEach(k => uno(id + ".paso" + k, () => sfxPaso(id, k))); if (a.modo === "uno") { uno(id + ".paso1", () => sfxPaso(id, 1)); uno(id + ".cierra", () => sfxArma(id, "cierra")); } if (a.mun) uno(id + ".seco", () => sfxArma(id, "seco")); }
      for (const [id, q] of [["molotov", "cae"], ["humo", "cae"], ["bengalaMano", "cae"], ["fuegos", "estalla"]]) uno(id + "." + q, () => sfxArma(id, q)); uno("pistol.sordo", () => sfxArma("pistol", "tiro", 1, 1, 1)); uno("pistol.saca", () => sfxArma("pistol", "saca")); uno("hacha.saca", () => sfxArma("hacha", "saca"));
      for (const q of ["muro", "suelo"]) uno("bala." + q, () => muePegaBala(q, 1, true)); for (const k of ["carneBala", "carneFuerte", "hueso", "cuerpoCae", "golpeRecibe"]) uno(k, () => sfx(k, { v: 1 }));
      mueToca = m; _armCapas = cod; });
    const suyas = Object.keys(ELE.I).filter(k => !ELE_VOCES.includes(k.split("_")[0]) && !/^(mus|pisa)_/.test(k));
    return { faltan: Object.entries(R).filter(([n, v]) => (!v || /[?]|CÓDIGO/.test(v)) && !/^marcadora.paso/.test(n)), sinUso: suyas.filter(k => !S.has(k)), pocas: suyas.filter(k => MUE.B[k].length < 3), tomas: suyas.reduce((a, k) => a + MUE.B[k].length, 0), mb: Math.round(Object.values(MUE.B).flat().reduce((a, b) => a + b.length * b.numberOfChannels * 4, 0) / 1e6) };
  });
  ve("cadaAccionConSuToma", !pide.faltan.length && !pide.sinUso.length && !pide.pocas.length, pide);
  // 2. volumen: todas las variantes de cada arma, por la salida del juego
  const vol = await p.evaluate(async () => {
    const IDS = ["carabina", "subfusil", "pistol", "revolver", "fusil", "bombeo", "cerrojo"], R = {}, N = 4, d = 0.8; oLimpia(); st.hp = hpMax();
    const g = await oGraba(0.5 + IDS.length * N * d, (t, i) => { if (!i) { AUD_FONDO.disconnect(); } st.invuln = 9; const k = i - 30; if (k >= 0 && k % 48 === 0 && k / 48 < IDS.length * N) sfxArma(IDS[k / 48 / N | 0], "tiro", 1); });
    IDS.forEach((id, n) => { const L = []; for (let j = 0; j < N; j++) { const a = 0.5 + (n * N + j) * d; L.push(oDB(g, a, a + 0.12)); } R[id] = [+(L.reduce((a, b) => a + b) / N).toFixed(1), +(Math.max(...L) - Math.min(...L)).toFixed(1)]; });
    return { R, pico: +g.i.reduce((a, v) => Math.max(a, Math.abs(v)), 0).toFixed(2) };
  });
  const V = Object.values(vol.R); ve("tiros.deMenosAMas", V.every(([x], i) => !i || x > V[i - 1][0] - 0.5) && V.at(-1)[0] - V[0][0] > 8 && V.every(q => q[1] < 7) && vol.pico < 0.98, vol);
  // 3. ráfagas de subfusil y fusil con impactos encima: no se quiebra y nunca suena dos veces seguidas la misma toma
  const raf = await p.evaluate(async () => {
    const T = {}, turno = mueTurno; mueTurno = (k, n) => { const x = turno(k, n); (T[k] ||= []).push(x); return x; };
    const g = await oGraba(4, (t, i) => { st.invuln = 9; if (i < 12) return; const f = i < 120; if (f ? i % 5 === 0 : i % 6 === 0) { sfxArma(f ? "subfusil" : "fusil", "tiro", 1); sfx(i % 4 ? "carneBala" : "carneFuerte", { v: 1 }); } if (i % 40 === 0) { MUE.duro = false; sfxArma("hacha", "pega"); sfx("hueso", { v: 1 }); } });
    mueTurno = turno; let topes = 0; for (let i = 0; i < g.i.length; i++) if (Math.abs(g.i[i]) > 0.99) topes++;
    return { seguidas: Object.values(T).reduce((a, L) => a + L.filter((x, i) => i && x === L[i - 1]).length, 0), sonaron: Object.fromEntries(Object.entries(T).map(([k, L]) => [k, new Set(L).size + "/" + MUE.B[k].length])), pico: +g.i.reduce((a, v) => Math.max(a, Math.abs(v)), 0).toFixed(2), topes };
  });
  ve("rafaga.noSeQuiebraNiRepite", !raf.seguidas && !raf.topes, raf);
  ve("sinErrores", !p.errs.length, [...new Set(p.errs)].slice(0, 3)); await cierra();
  console.log(mal ? mal + " fallas" : "sonido de armas OK"); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
