// Metrorunners · tools/maipu-lejos.js — arma js/mundo/maipu-lejos-datos*.js: calles, áreas y edificios reales alrededor del sector ya hecho,
// del Templo Votivo (x -960) al Estadio (x 900) y de z -440 a z 400. Uso: node tools/maipu-lejos.js
// Entradas (tools/datos-maipu/ampliado/): calles.json, uso.json, edif.json (OpenStreetMap, vía Overpass) y ms.json (huellas abiertas de
// edificios de Microsoft, 2026-02, ya en metros del juego). Ninguna trae el alto: se estima por tamaño y uso (ver pisos()).
"use strict";
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "datos-maipu", "ampliado"), OUT = path.join(__dirname, "..", "js", "mundo");
const LAT0 = -33.510661, LON0 = -70.757135, G = p => [(p.lon - LON0) * 92820 + 25, 12 - (p.lat - LAT0) * 111000];
const lee = f => JSON.parse(fs.readFileSync(path.join(D, f), "utf8")), osm = f => lee(f).elements;
const R = { x0: -961, x1: 899, z0: -440, z1: 400 }, VIEJO = [-275, 235, -220, 262], PARCHE = [161, 235, 10, 226]; // PARCHE: dentro del sector viejo, pero con calles nuevas
const en = (q, x, z) => x > q[0] && x < q[1] && z > q[2] && z < q[3], nuevo = (x, z) => !en(VIEJO, x, z) || en(PARCHE, x, z);
const dentro = (x, z, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) r = !r; } return r; };
const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return Math.abs(s / 2); };
const cen = P => { const n = P.length; return [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n]; };
const geos = e => (e.geometry ? [e.geometry] : (e.members || []).filter(m => m.role !== "inner" && m.geometry).map(m => m.geometry)).map(g => g.map(G));
const cierra = P => { const a = P[0], b = P[P.length - 1]; return Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05 ? P.slice(0, -1) : P; };
const dm = v => Math.round(v * 10); // decímetros
// ---- lo que no se pone: recintos que van hechos a mano (o que quedan vacíos a propósito) ----
const FUERA = {
  medialuna: [[224, -186], [296, -186], [296, -110], [224, -110]],           // ex Medialuna: sin edificios, sin enemigos y sin botín
  vereda: [[-516, 20], [-470, 20], [-470, 42], [-516, 42]],                  // huella falsa sobre la vereda de 5 de Abril (en la foto no hay nada)
  templo: [[-905, -95], [-545, -62], [-520, 20], [-560, 112], [-900, 125]],   // Templo Votivo (hilo propio)
};
// ---- calles: ancho total de calzada ----
const carr = t => +t.lanes || 0, ANCHO = { primary: t => (carr(t) || 2) * 3.3, secondary: t => (carr(t) || 2) * 3.2, tertiary: () => 7, unclassified: t => (carr(t) || 2) * 3.1, residential: () => 7,
  living_street: () => 5, busway: t => (carr(t) || 1) * 3.5, primary_link: () => 4 }, CL = { primary: 3, secondary: 3, busway: 3, tertiary: 2, unclassified: 1, residential: 1, living_street: 0, primary_link: 2 };
const calles = [], sendas = [];
for (const e of osm("calles.json")) { const h = e.tags.highway, P = geos(e)[0]; if (!P) continue;
  if (!P.some(p => p[0] > R.x0 - 60 && p[0] < R.x1 + 60 && p[1] > R.z0 - 60 && p[1] < R.z1 + 60)) continue;
  if (ANCHO[h]) calles.push([dm(ANCHO[h](e.tags)), CL[h], P.map(p => p.map(dm)).flat()]);
  else if (/footway|pedestrian|path|steps|cycleway/.test(h) && e.tags.footway !== "crossing" && !e.tags.area && P.some(p => nuevo(...p))) sendas.push([h === "pedestrian" ? 30 : 22, P.map(p => p.map(dm)).flat()]); }
const segD = (x, z, a, b, c, d) => { const u = c - a, v = d - b, l = u * u + v * v; let t = l ? ((x - a) * u + (z - b) * v) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a - t * u, z - b - t * v); };
const aCalle = (x, z) => { let m = 1e9; for (const [w, , P] of calles) for (let i = 0; i + 3 < P.length; i += 2) { const d = segD(x, z, P[i] / 10, P[i + 1] / 10, P[i + 2] / 10, P[i + 3] / 10) - w / 20; if (d < m) m = d; } return m; };
// ---- áreas: [tipo, [x,z,...]]  2 pasto, 9 cancha de pasto, 3 cancha de tierra, 4 asfalto de estacionamiento, 5 agua, 6 patio de hormigón, 7 pista ----
const areas = [], uso = osm("uso.json"), TIPO = t => t.leisure === "swimming_pool" ? 5 : t.leisure === "track" ? 7 : t.leisure === "pitch" ? (/(tennis|grass)/.test((t.sport || "") + (t.surface || "")) && t.surface !== "grass" ? 3 : 9) : t.leisure === "park" || t.landuse === "grass" || t.landuse === "recreation_ground" ? 2 :
  t.amenity === "parking" ? 4 : /school|university|college|kindergarten/.test(t.amenity || "") ? 6 : /stadium|sports_centre/.test(t.leisure || "") ? 6 : 0;
for (const e of uso) { const k = TIPO(e.tags || {}); if (k && !(e.tags || {}).building) for (const g of geos(e)) { const P = cierra(g); if (P.length > 2 && P.some(p => en([R.x0, R.x1, R.z0, R.z1], ...p) && nuevo(...p))) areas.push([k, P.map(p => p.map(dm)).flat(), area(P)]); } }
areas.sort((a, b) => (a[0] === 6 ? 0 : 1) - (b[0] === 6 ? 0 : 1) || b[2] - a[2]); // los recintos primero; lo chico pinta encima
// ---- edificios ----
const etiquetas = osm("edif.json").flatMap(e => geos(e).map(g => ({ P: cierra(g), t: e.tags || {} }))).filter(e => e.P.length > 2).map(e => Object.assign(e, { c: cen(e.P), a: area(e.P) }));
const escuelas = uso.filter(e => /school|university|college/.test((e.tags || {}).amenity || "")).flatMap(e => geos(e).map(cierra));
let nCalle = 0, nFuera = 0; const puestos = [], casas = [], vol = [];
const azar = (x, z) => { let h = (Math.round(x * 10) * 374761393 + Math.round(z * 10) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// rectángulo orientado más chico que cubre la planta
function caja(P) { let m = null; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const an = Math.atan2(P[i][1] - P[j][1], P[i][0] - P[j][0]), c = Math.cos(an), s = Math.sin(an); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const [x, z] of P) { const a = x * c + z * s, b = -x * s + z * c; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } const A = (a1 - a0) * (b1 - b0); if (!m || A < m.A) { const u = (a0 + a1) / 2, v = (b0 + b1) / 2; m = { A, w: a1 - a0, d: b1 - b0, an, x: u * c - v * s, z: u * s + v * c }; } } return m; }
const viejos = new Function(fs.readFileSync(path.join(OUT, "maipu-real-datos.js"), "utf8") + ";return MAIPU_REAL")().edificios.map(e => { const V = []; for (let i = 0; i < e[4].length; i += 2) V.push([e[4][i], e[4][i + 1]]); return V; });
const puntosCalle = calles.flatMap(([, , P]) => { const o = []; for (let i = 0; i + 3 < P.length; i += 2) { const n = Math.max(1, Math.ceil(Math.hypot(P[i + 2] - P[i], P[i + 3] - P[i + 1]) / 20)); for (let k = 0; k <= n; k++) o.push([(P[i] + (P[i + 2] - P[i]) * k / n) / 10, (P[i + 1] + (P[i + 3] - P[i + 1]) * k / n) / 10]); } return o; });
const huecos = new Set(lee("huecos.json")); // huellas libres dentro del sector viejo (tools/maipu-huecos.js)
function pone(P, t, hueco) { let [x, z] = cen(P); const A = area(P);
  if (A < 14 || !en([R.x0 + 3, R.x1 - 3, R.z0 + 3, R.z1 - 3], x, z) || !hueco && P.some(p => en([VIEJO[0] - 0.3, VIEJO[1] + 0.3, VIEJO[2] - 0.3, VIEJO[3] + 0.3], ...p) && !(p[0] > PARCHE[0] + 1 && p[1] > PARCHE[2] + 1 && p[1] < PARCHE[3] - 1))) return;
  if (en(PARCHE, x, z) && viejos.some(V => [...P, [x, z]].some(p => dentro(...p, V)) || V.some(p => dentro(...p, P)))) return; // en el parche mandan los edificios del sector viejo
  if (x > 229 && x < 248 && z > -101 && z < -34) return; // las casas de teja del estacionamiento ya van a mano
  if (Object.values(FUERA).some(F => dentro(x, z, F))) { nFuera++; return; }
  if (aCalle(x, z) < 1.2) { nCalle++; return; }
  const Q = caja(P), cq = Math.cos(Q.an), sq = Math.sin(Q.an), lleno = A / Q.A > 0.8 || A < 330; // una calle que pasa por adentro manda: ese edificio no va
  if (puntosCalle.some(([X, Z]) => Math.abs(X - x) < 90 && Math.abs(Z - z) < 90 && (lleno ? Math.abs((X - Q.x) * cq + (Z - Q.z) * sq) < Q.w / 2 && Math.abs(-(X - Q.x) * sq + (Z - Q.z) * cq) < Q.d / 2 : dentro(X, Z, P)))) { nCalle++; return; }
  const k = caja(P), esc = escuelas.some(E => dentro(x, z, E)), r = azar(x, z);
  // tipo: 0 bodega o cobertizo, 1 casa, 2 comercio, 3 colegio u oficina, 4 block de departamentos, 5 galpón
  const e = etiquetas.find(e => Math.hypot(e.c[0] - x, e.c[1] - z) < Math.max(4, Math.sqrt(A) * 0.35)), T = t || (e && e.t) || {}, lv = +T["building:levels"] || 0;
  const tipo = A < 32 ? 0 : esc || /school|public/.test(T.building || "") ? 3 : /apartments|residential/.test(T.building || "") && A > 180 ? 4 : /shop|bank|restaurant|fast_food|retail|commercial/.test([T.shop && "shop", T.amenity, T.building].join()) ? 2 : A < 330 ? 1 : A > 900 ? 5 : 2;
  const pisos = lv || (tipo === 1 ? (A < 130 && r < 0.42 ? 2 : 1) : tipo === 3 ? (r < 0.6 ? 2 : 1) : tipo === 4 ? 4 : tipo === 2 ? (r < 0.45 ? 2 : 1) : 1);
  // se corre hacia adentro si la huella pisa la calzada (la foto y las calles calzan con cerca de un metro de error)
  let w = k.w, d = k.d; if (A / k.A > 0.8 || A < 330) { for (let v = 0; v < 6; v++) { const c = Math.cos(k.an), s = Math.sin(k.an); let peor = 0.9, q = null; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]]) { const X = k.x + a * w / 2 * c - b * d / 2 * s, Z = k.z + a * w / 2 * s + b * d / 2 * c, m = aCalle(X, Z); if (m < peor) { peor = m; q = [X, Z]; } } if (!q) break; const L = Math.hypot(k.x - q[0], k.z - q[1]), m = Math.min(1, 0.95 - peor); k.x += (k.x - q[0]) / L * m; k.z += (k.z - q[1]) / L * m; if (v > 2) { w *= 0.94; d *= 0.94; } }
    casas.push([dm(k.x), dm(k.z), dm(w), dm(d), Math.round(((k.an * 180 / Math.PI) % 180) * 10), tipo, pisos]); }
  else { const S = P.filter((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 0.6; }); if (S.length > 2) vol.push([tipo, pisos, S.map(p => p.map(dm)).flat()]); }
  puestos.push({ P, c: [x, z], r: Math.sqrt(k.w * k.w + k.d * k.d) / 2 }); }
lee("ms.json").forEach((b, i) => pone(cierra(b.p), null, huecos.has(i)));
const ms = puestos.length; for (const e of etiquetas) if (!puestos.some(p => Math.hypot(p.c[0] - e.c[0], p.c[1] - e.c[1]) < (p.r + Math.sqrt(e.a) / 2) * 0.85)) pone(e.P, e.t);
// muros medianeros marcados en OSM, en tramos que no cruzan calles ni recintos reservados
const muros = []; for (const e of osm("muros.json")) { const P = geos(e)[0]; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (L < 1 || ![a, b, m].every(p => en([R.x0 + 2, R.x1 - 2, R.z0 + 2, R.z1 - 2], ...p) && !en(VIEJO, ...p) && aCalle(...p) > 0.8 && !Object.values(FUERA).some(F => dentro(...p, F)))) continue; muros.push([...a, ...b].map(dm)); } }
// cruces peatonales y árboles marcados en OSM
const nodos = osm("nodos.json"), cruces = nodos.filter(n => (n.tags || {}).highway === "crossing").map(G).filter(p => en([R.x0, R.x1, R.z0, R.z1], ...p) && nuevo(...p)).map(p => p.map(dm)).flat();
const semaf = nodos.filter(n => (n.tags || {}).highway === "traffic_signals").map(G).filter(p => en([R.x0, R.x1, R.z0, R.z1], ...p) && nuevo(...p)).map(p => p.map(dm)).flat();
const parad = nodos.filter(n => (n.tags || {}).highway === "bus_stop").map(G).filter(p => en([R.x0, R.x1, R.z0, R.z1], ...p) && nuevo(...p)).map(p => p.map(dm)).flat();
// ---- salida: texto compacto, líneas de menos de 1900 caracteres ----
const lin = L => { const o = []; let s = ""; for (const e of L) { const q = JSON.stringify(e); if (s.length + q.length > 1800) { o.push(s); s = ""; } s += (s ? "," : "") + q; } if (s) o.push(s); return "[\n    " + o.join(",\n    ") + "\n  ]"; };
const CAB = q => `/* Metrorunners · GENERADO por tools/maipu-lejos.js (no editar a mano). ${q}\n   Datos: OpenStreetMap (colaboradores de OSM, ODbL) y huellas de edificios de Microsoft (ODbL). Coordenadas en decímetros. Script clásico. */\n"use strict";\n`;
fs.writeFileSync(path.join(OUT, "maipu-lejos-datos.js"), CAB("Suelo del Maipú real alrededor del sector de la plaza.") + `const MAIPU_LEJOS={R:${JSON.stringify([R.x0, R.x1, R.z0, R.z1])},VIEJO:${JSON.stringify(VIEJO)},PARCHE:${JSON.stringify(PARCHE)},
  // [ancho, clase (0 pasaje, 1 calle, 2 colectora, 3 avenida), [x,z,...]]
  calles:${lin(calles)},
  sendas:${lin(sendas)},
  // [tipo, [x,z,...]]: 2 pasto, 9 cancha de pasto, 3 cancha de tierra, 4 estacionamiento, 5 agua, 6 patio de recinto, 7 pista
  areas:${lin(areas.map(a => [a[0], a[1]]))},
  // edificios de planta irregular: [tipo, pisos, [x,z,...]]
  vol:${lin(vol)},
  muros:${lin(muros)},
  cruces:${lin(cruces)},semaforos:${lin(semaf)},paraderos:${lin(parad)},casas:[]
};\n`);
casas.sort((a, b) => a[0] - b[0]); const M = Math.ceil(casas.length / 2);
[casas.slice(0, M), casas.slice(M)].forEach((c, i) => fs.writeFileSync(path.join(OUT, `maipu-lejos-casas${i + 1}.js`), CAB("[x, z, ancho, fondo, giro en décimas de grado, tipo, pisos].") + `MAIPU_LEJOS.casas.push(...${lin(c)});\n`));
console.log({ calles: calles.length, sendas: sendas.length, areas: areas.length, rectangulos: casas.length, irregulares: vol.length, deMicrosoft: ms, deOSM: puestos.length - ms, sobreCalle: nCalle, reservados: nFuera, muros: muros.length, cruces: cruces.length / 2 },
  fs.readdirSync(OUT).filter(f => /lejos/.test(f)).map(f => f + " " + (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + " KB").join(", "));
