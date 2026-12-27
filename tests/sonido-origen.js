// Ningún sonido sin origen: todo sfx() que pide el juego existe, y lo que pasa en el mapa (torre, ascensor, andén, bomba, alarma, trueno) sale de su lugar y no de adentro de la cabeza.
// Uso: node tests/sonido-origen.js      (1 min; en el contenedor, CHROMIUM=ruta del navegador)
"use strict";
const { abre } = require("../tools/tester/oido.js"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "..");
let mal = 0; const ve = (n, ok, d) => { if (!ok) mal++; console.log((ok ? "✔ " : "✗ ") + n + " " + JSON.stringify(d)); };
const archivos = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? archivos(path.join(d, f.name)) : f.name.endsWith(".js") ? [path.join(d, f.name)] : []);
(async () => {
  const pide = {};
  for (const f of archivos(path.join(R, "js"))) for (const m of fs.readFileSync(f, "utf8").matchAll(/\b(?:sfx|sfxEn|avzEn|\w+Oye)\((?:e,)?"(\w+)"/g)) (pide[m[1]] ||= new Set()).add(path.basename(f));
  const { p, cierra } = await abre();
  const r = await p.evaluate(async K => {
    const d = {}, avisa = console.warn; let L = [];
    // 1. todos existen: ninguno llega al final de sfx() sin nada que tocar
    const g = await oGraba(6, (t, i) => { if (i === 2) { for (const k of K) sfx(k, { v: 0.01 }); d.faltan = [...AUD_FALTA].filter(k => k !== "ataca"); } if (i > 2 && i % 10 === 0) oLimpia(); }); void g;
    // 2. cada suceso suena desde su lugar. Se anota de dónde salió cada nota; sin lugar: AUD_A vacío
    const t0 = tone, n0 = _noiseBurst, m0 = mueToca, anota = k => { const o = AUD_A && AUD_LADO.L.find(b => b.g === AUD_A)?.o; L.push([k, o ? { x: o.x, z: o.z } : null, AUD_A ? '' : ' ' + new Error().stack.split('\n').slice(3, 6).map(q => q.trim().split(' ')[1]).join(' < '), AUD_A && !o]); }; // el último: un resto de la escena anterior, con un canal que ya no está
    tone = (...a) => { anota("tono"); t0(...a); }; _noiseBurst = (...a) => { anota("ruido"); n0(...a); }; mueToca = (k, ...a) => { anota(k); return m0(k, ...a); };
    const prueba = async (n, q, dist, f, s = 1.4) => { const v = {}; await oGraba(s, (t, i) => { if (i === 0) { st.x = q.x + dist; st.z = q.z; if (q.y !== undefined) st.y = q.y; } st.invuln = 9; st.vx = st.vz = st.vy = 0; if (i % 4 === 0) oLimpia(); if (i === 4) { L = []; f(); } });
      const S = L.filter(x => !x[3] && !/^(respira|agitado|pisa_|filtroAgotado|voz_|caza_|corazon)/.test(x[0])), ahi = S.filter(x => x[1] && Math.hypot(x[1].x - q.x, x[1].z - q.z) < 9); v.ahi = ahi.length; v.sinLugar = [...new Set(S.filter(x => !x[1]).map(x => x[0] + (x[2] || '')))]; d[n] = v; };
    radio = radioAbrir = () => {}; // el clic de la radio es de uno: no cuenta
    const C = AVZ_.torre, T = AVZ.C.tablero, acc = AVZ.a.accesos[0].q, j = players[0];
    await prueba("cierre", acc, 14, () => { const k = AVZ.a.vencido; AVZ.a.vencido = true; avzContar([{ t: "cerrado", j, q: acc }]); AVZ.a.vencido = k; });
    await prueba("entran", acc, 14, () => avzContar([{ t: "cae", q: acc }]));
    await prueba("ariete", avzPorDonde(AVZ.C), 20, () => avzContar([{ t: "jefe" }]), 1.6);
    await prueba("corriente", T, 12, () => avzContar([{ t: "encendida" }]));
    const A = { x: C.ascensor.x, z: C.ascensor.z };
    await prueba("campanilla", A, 10, () => ascSuceso({ t: "piso", n: 5 }));
    await prueba("ascensorAbre", A, 10, () => ascSuceso({ t: "abre" }));
    await prueba("alarma", { x: 40, z: 40 }, 25, () => { NOCV.alarma = { x: 40, z: 40, queda: 0.8, t: 0 }; }); NOCV.alarma = null;
    await prueba("derrumbe", { x: conX(0), y: 0.1, z: conZ(CN_.derrumbes[0]) }, 6, () => conSuceso({ t: "libre", n: 1 }));
    await prueba("carro", { x: conX(PEA_CA.lado), y: 0.1, z: conZ(PEA_CA.d) }, 6, () => andenSuceso({ t: "asalto" }));
    await prueba("timbre", BTU.timbre, 12, () => btvSuceso({ t: "timbre", mio: true }));
    // la emboscada: los fierros los golpea una que está ahí; sin nadie, no suena
    { const o = { x: 30, y: 0.2, z: 40 }, da = con => { let e = null; return async () => { await prueba(con ? "emboscada" : "emboscadaSola", { ...o, x: o.x + 30 }, -30, () => { if (con) { e = spawnZombieAt("atrasado", st.x + 30, st.z, { lvl: 1, forzar: true }); if (e.zm) e.zm.vioT = e.zm.ronT = 1e9; } const otra = spawnZombieAt("atrasado", st.x + 12, st.z + 3, { lvl: 1, forzar: true }); if (otra?.zm) otra.zm.vioT = otra.zm.ronT = 1e9; CALV.fierro = { a: 0, L: con ? [e.id] : [-5], n: 0, t: 0 }; calFierro(0.1); CALV.fierro = null; }, 0.4); }; }; await da(true)(); await da(false)(); }
    { FIL.e = { x: st.x + 6, y: st.y, z: st.z, h: 1.7 }; const q = { x: FIL.e.x, z: FIL.e.z }; await prueba("elisa", q, -6, () => filRespira(1)); FIL.e = null; }
    // 3. el ascensor trancado: golpean unas pocas veces y se rinden
    { const a = AVZ.a, antes = a.asc, on = AVZ.on; let n = 0; const real = ascGolpe, E = AVZ_.ascensor.golpes, cuando = []; AVZ.on = true; a.asc = "tranca"; let t = 0; ASC.golpes = null; await oGraba(0.3, (s, i) => { if (!i) { st.x = A.x; st.z = A.z + 6; st.y = 0.17; } });
      const tn = tone; tone = (...q) => { if (q[0] === 92) { n++; cuando.push(+t.toFixed(1)); } tn(...q); };
      const esp = () => { for (let i = 0; i < 60 * 40; i++) { t = i / 60; updAscensor(1 / 60); } };
      esp(); d.guardado = n; ascSuceso({ t: "tranca", j }); esp(); d.golpes = { n, cuando, de: E.length }; tone = tn; 
      n = 0; tone = (...q) => { if (q[0] === 92) n++; tn(...q); }; ascSuceso({ t: "tranca", j }); for (let i = 0; i < 90; i++) updAscensor(1 / 60); const dejo = n; st.y = 15; updAscensor(1 / 60); st.y = 0.17; esp(); d.seFue = { dejo, alVolver: n - dejo }; tone = tn; a.asc = antes; AVZ.on = on; }
    // 4. el trueno: primero el relámpago, después el ruido, del mismo lado
    { let luz = 0, suena = -1, ruido = null; const tr = _trueno, dm = CIELO_RAYO.demora; _trueno = v => { suena = tEsc; ruido = AUD_A ? AUD_LADO.L.find(b => b.g === AUD_A).o : null; tr(v); }; let tEsc = 0; CIELO_RAYO.demora = [1, 1.2];
      await oGraba(2, (t, i) => { tEsc = t; if (i === 5) cieloRayo(0); if (t < 0.8) { skyDome.update(1 / 60); luz = Math.max(luz, skyDome.material.uniforms.uRayo.value.z); } }); for (let i = 0; i < 80; i++) skyDome.update(1 / 60);
      d.trueno = { luz: +luz.toFixed(2), apaga: skyDome.material.uniforms.uRayo.value.z, suena: +suena.toFixed(2), lado: ruido && ruido.x > st.x + 20 }; 
      let bajo = 0; _trueno = () => bajo++; CIELO_RAYO.demora = [0.1, 0.1]; const real = escenas; await oGraba(0.5, (t, i) => { if (i === 2) cieloRayo(0); if (i === 5) escenas = Object.create(real, { current: { value: "metro-pm01" } }); if (i === 11) escenas = real; }); d.trueno.bajoTierra = bajo; CIELO_RAYO.demora = dm; _trueno = tr; }
    // 5. canales: el mismo punto no gasta uno por vez, y lo largo conserva el suyo
    await oGraba(6.5, (t, i) => { oLimpia(); if (i === 0) { AUD_LADO.reinicia(); audDesde({ x: 1, y: 1, z: 1 }, () => {}, 6); } if (i % 6 === 0) for (let k = 0; k < 5; k++) audDesde({ x: 20 + k * 3, y: 1, z: 5 }, () => {}); if (t < 5.7) { d.canales = AUD_LADO.L.length; d.largo = AUD_LADO.L[0].o.x; } });
    tone = t0; _noiseBurst = n0; mueToca = m0; console.warn = avisa; return d;
  }, Object.keys(pide));
  ve("todosExisten", !r.faltan.length, r.faltan.map(k => k + ": " + [...(pide[k] || [])].join(" ")));
  for (const n of ["cierre", "entran", "ariete", "corriente", "campanilla", "ascensorAbre", "alarma", "derrumbe", "carro", "timbre", "emboscada", "elisa"]) ve("lugar." + n, r[n].ahi > 0 && !r[n].sinLugar.length, r[n]);
  ve("emboscada.sinNadieCalla", r.emboscadaSola.ahi === 0 && !r.emboscadaSola.sinLugar.length, r.emboscadaSola);
  ve("ascensor.seRinden", r.guardado === 0 && r.golpes.n === r.golpes.de, [r.guardado, r.golpes]);
  ve("ascensor.alVolverCalla", r.seFue.dejo > 0 && r.seFue.alVolver === 0, r.seFue);
  ve("trueno.bajoTierraNo", r.trueno.bajoTierra === 0, r.trueno.bajoTierra);
  ve("canales", r.canales < 14 && r.largo === 1, [r.canales, r.largo]);
  ve("trueno.seVeYDespuesSuena", r.trueno.luz > 0.2 && r.trueno.apaga === 0 && r.trueno.suena > 1 && r.trueno.lado, r.trueno);
  ve("sinErrores", !p.errs.length, [...new Set(p.errs)].slice(0, 3)); await cierra();
  console.log(mal ? mal + " fallas" : "sonido con origen OK"); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
