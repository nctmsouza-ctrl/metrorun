// Metrorunners · tools/maipu-templo.js — arma js/mundo/maipu-templo-datos.js: el suelo del recinto del Templo Votivo
// (sin la calzada de las calles vecinas, que arma el mapa real), su borde y sus árboles reales. Entrada: tools/datos-maipu/templo/osm.json (OpenStreetMap, © sus colaboradores,
// ODbL), ya en metros del juego (x al este, z al sur). Uso: node tools/maipu-templo.js
"use strict";
const fs = require("fs"), path = require("path");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "datos-maipu/templo/osm.json"), "utf8"));
const OUT = path.join(__dirname, "..", "js", "mundo", "maipu-templo-datos.js");
const X0 = -930, X1 = -275, Z0 = -255, Z1 = 290, NX = X1 - X0, NZ = Z1 - Z0;
const R1 = v => Math.round(v * 10) / 10;
const caja = P => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < P.length; i += 2) { a = Math.min(a, P[i]); b = Math.max(b, P[i]); c = Math.min(c, P[i + 1]); d = Math.max(d, P[i + 1]); } return [a, b, c, d]; };
const dentro = (x, z, P) => { let r = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) {
  const xi = P[i], zi = P[i + 1], xj = P[j], zj = P[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) r = !r; } return r; };
const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; let t = l ? ((px - ax) * dx + (pz - az) * dz) / l : 0;
  t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, pz - az - t * dz); };
const toca = P => { const b = caja(P); return b[1] > X0 && b[0] < X1 && b[3] > Z0 && b[2] < Z1; };

// ---- recinto del templo (polígono de OSM) ----
const rec = D.vias.find(w => w.t.tourism === "attraction" && w.t.name === "Templo Votivo de Maipú").p;
// ---- calles: ancho de calzada por clase ----
const ANCHO = { primary: n => (n || 2) * 3.3, secondary: n => (n || 2) * 3.2, tertiary: () => 7, unclassified: n => (n || 2) * 3.1, residential: () => 7,
  living_street: () => 5, busway: n => (n || 1) * 3.5, primary_link: () => 4.5, service: () => 4 };
const calles = D.vias.filter(w => ANCHO[w.t.highway] && toca(w.p) && !(w.t.highway === "service" && dentro((w.p[0] + w.p[2]) / 2, (w.p[1] + w.p[3]) / 2, rec)))
  .map(w => ({ w: ANCHO[w.t.highway](+w.t.lanes || 0), p: w.p.map(R1), eje: /primary$|secondary|tertiary|residential/.test(w.t.highway) ? (w.t.oneway === "yes" ? 1 : 2) : 0 }));
// ---- 0 calzada · 1 vereda o manzana · 2 recinto (lo arma maipu-templo-explanada.js) ----
const tipo = new Uint8Array(NX * NZ).fill(1);
for (const { w, p: P } of calles) for (let i = 0; i + 3 < P.length; i += 2) {
  const ax = P[i], az = P[i + 1], bx = P[i + 2], bz = P[i + 3], r = w / 2;
  for (let z = Math.floor(Math.min(az, bz) - r); z <= Math.ceil(Math.max(az, bz) + r); z++) for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++)
    if (x >= X0 && x < X1 && z >= Z0 && z < Z1 && segD(x + 0.5, z + 0.5, ax, az, bx, bz) <= r) tipo[(z - Z0) * NX + x - X0] = 0;
}
for (let z = Z0; z < Z1; z++) for (let x = X0; x < X1; x++) { const k = (z - Z0) * NX + x - X0; if (tipo[k] && dentro(x + 0.5, z + 0.5, rec)) tipo[k] = 2; }
// restos de 1 o 2 celdas entre calzadas: son asfalto
for (let v = 0; v < 2; v++) for (let z = 1; z < NZ - 1; z++) for (let x = 1; x < NX - 1; x++) { const k = z * NX + x; if (!tipo[k]) continue;
  const n = !tipo[k - 1] + !tipo[k + 1] + !tipo[k - NX] + !tipo[k + NX]; if (n >= 3) tipo[k] = 0; }
function rects(t) {
  const ab = new Map(), out = [];
  for (let z = 0; z <= NZ; z++) {
    const f = [];
    if (z < NZ) for (let x = 0; x < NX;) { if (tipo[z * NX + x] !== t) { x++; continue; } let e = x; while (e < NX && tipo[z * NX + e] === t) e++; f.push(x + ":" + e); x = e; }
    const s = new Set(f);
    for (const [k, r] of ab) if (!s.has(k)) { out.push([r[0] + X0, r[1] + X0, r[2] + Z0, z + Z0]); ab.delete(k); }
    for (const k of f) if (!ab.has(k)) { const [a, b] = k.split(":").map(Number); ab.set(k, [a, b, z]); }
  }
  return out;
}
const arboles = D.puntos.filter(p => p.t.natural === "tree" || p.t.genus).map(p => [R1(p.p[0]), R1(p.p[1]), /Phoenix/.test(p.t.genus || "") ? 1 : /Schinus/.test(p.t.genus || "") ? 2 : 0, +p.t.height || 0]);
const faroles = D.puntos.filter(p => p.t.highway === "street_lamp").map(p => p.p.map(R1));
const j = (v, n = 1) => { const L = []; for (let i = 0; i < v.length; i += n) L.push(v.slice(i, i + n).map(e => JSON.stringify(e)).join(",")); return "[\n    " + L.join(",\n    ") + "\n  ]"; };
const Q = rects(2);
fs.writeFileSync(OUT, `/* Metrorunners · js/mundo/maipu-templo-datos.js — GENERADO por tools/maipu-templo.js (no editar a mano).
   Suelo, borde y árboles reales del recinto del Templo Votivo (OpenStreetMap, ODbL), en metros del juego. Script clásico. */
"use strict";
const TEMPLO_DATOS={
  // rectángulos [x0,x1,z0,z1] del recinto, sin las calles que lo rodean
  recinto:${j(Q, 24)},
  // [x, z, tipo (0 común, 1 palmera, 2 pimiento), alto si se sabe]
  arboles:${j(arboles, 16)},
  faroles:${j(faroles, 16)},
  borde:${j(rec.map(R1), 40)}
};
`);
console.log("recinto", Q.length, "árboles", arboles.length, (fs.statSync(OUT).size / 1024).toFixed(0) + " KB");
