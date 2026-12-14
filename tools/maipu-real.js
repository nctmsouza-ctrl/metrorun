// Metrorunners · tools/maipu-real.js — arma js/mundo/maipu-real-datos.js con la planta real del sector Plaza de Maipú.
// Entradas (tools/datos-maipu/): edificios_maipu.json (123 siluetas Overture con alturas), osm-calles.txt (calles de
// OpenStreetMap, ya en metros) y arboles.json (árboles del modelo .obj). Uso: node tools/maipu-real.js
// Ejes: el real tiene X al este e Y al norte, en metros. El juego: x al este, z al sur. El cruce Pajaritos × 5 de Abril
// (real -25, 12) queda en el origen del juego, como en el mapa de siempre: gx = xr + OX, gz = OZ - yr.
"use strict";
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "datos-maipu"), OUT = path.join(__dirname, "..", "js", "mundo", "maipu-real-datos.js");
const OX = 25, OZ = 12, G = p => [Math.round((p[0] + OX) * 100) / 100, Math.round((OZ - p[1]) * 100) / 100];
const datos = JSON.parse(fs.readFileSync(path.join(D, "edificios_maipu.json"), "utf8"));
const IGNORAR = new Set([119]); // duplica la silueta del 118 (guía, regla 5)
const PISOS_MATIAS = { 116: 3, 117: 2, 118: 6, 2: 5 }; // confirmados por Matías (2026-12-14); el alto no cambia

// ---- edificios: [id, categoría, alto (m), pisos, [x,z,...], rectángulos] con la planta pasada al juego ----
// rectángulos [x0,x1,z0,z1] alineados a los ejes que cubren la planta: cada uno será un edificio con fachada e interior
// (edificio() de muebles-publico.js). Si no cubren al menos el 85 % (planta girada o muy irregular), va vacío y el
// edificio queda como volumen cerrado con su planta exacta.
const enPoli = (x, z, P) => { let r = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) {
  const xi = P[i], zi = P[i + 1], xj = P[j], zj = P[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) r = !r; } return r; };
function rectangulos(P) {
  const S = 0.5, xs = P.filter((_, i) => i % 2 === 0), zs = P.filter((_, i) => i % 2), x0 = Math.min(...xs), z0 = Math.min(...zs);
  const nx = Math.ceil((Math.max(...xs) - x0) / S), nz = Math.ceil((Math.max(...zs) - z0) / S), c = new Uint8Array(nx * nz);
  let total = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (enPoli(x0 + (i + 0.5) * S, z0 + (j + 0.5) * S, P)) { c[j * nx + i] = 1; total++; }
  const out = []; let cubierto = 0;
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    // el rectángulo lleno más grande (método del histograma)
    const h = new Int32Array(nx); let best = null;
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) h[i] = c[j * nx + i] ? h[i] + 1 : 0;
      const st = [];
      for (let i = 0; i <= nx; i++) {
        const hi = i < nx ? h[i] : 0; let ini = i;
        while (st.length && st[st.length - 1][1] >= hi) { const [k, hk] = st.pop(); const a = hk * (i - k);
          if (hk && (!best || a > best.a)) best = { a, i0: k, i1: i, j0: j - hk + 1, j1: j + 1 }; ini = k; }
        st.push([ini, hi]);
      }
    }
    if (!best) break;
    const w = (best.i1 - best.i0) * S, d = (best.j1 - best.j0) * S;
    if (w < 5 || d < 5 || best.a < Math.max(160, total * 0.08)) break; // 40 m² y lados de 5 m como mínimo
    for (let j = best.j0; j < best.j1; j++) for (let i = best.i0; i < best.i1; i++) c[j * nx + i] = 0;
    cubierto += best.a;
    out.push([x0 + best.i0 * S, x0 + best.i1 * S, z0 + best.j0 * S, z0 + best.j1 * S].map(v => Math.round(v * 100) / 100));
    if (cubierto >= total * 0.97) break;
  }
  return cubierto >= total * 0.85 ? out : [];
}
const edificios = datos.edificios.filter(e => !IGNORAR.has(e.id)).map(e => {
  const P = e.planta.poligono_xy.map(G).flat();
  const pisos = PISOS_MATIAS[e.id] || e.pisos_estimados || 0;
  return [e.id, e.categoria, e.altura_m, pisos, P, pisos ? rectangulos(P) : []];
});

// ---- calles: ancho total de calzada por clase de vía (m) ----
const ANCHO = { P: n => (n || 2) * 3.3, S: n => (n || 2) * 3.2, T: () => 7, U: n => (n || 2) * 3.1, R: () => 7, L: () => 5,
  B: n => (n || 1) * 3.5, K: () => 6.5, V: () => 4 };
const vias = fs.readFileSync(path.join(D, "osm-calles.txt"), "utf8").trim().split(";").map(s => {
  const [k, pts] = s.split(":"); return { c: k[0], n: +k.slice(1) || 0, p: pts.trim().split(" ").map(q => G(q.split(",").map(Number))) };
});
const calles = vias.filter(v => ANCHO[v.c]).map(v => [Math.round(ANCHO[v.c](v.n) * 10) / 10, v.p.flat()]);
const parques = vias.filter(v => v.c === "A").map(v => v.p.flat());
const senderos = vias.filter(v => "fpsc".includes(v.c)).map(v => [v.c === "p" ? 0 : v.c === "s" ? 2.4 : 3, v.p.flat()]);

// ---- veredas: lo que no es calzada, en una grilla de 1 m, juntado en rectángulos (cajas "f" de 0,15 m) ----
const X0 = -275, X1 = 235, Z0 = -220, Z1 = 262, NX = X1 - X0, NZ = Z1 - Z0;
const tipo = new Uint8Array(NX * NZ).fill(1); // 0 calzada, 1 vereda, 2 plaza o parque
const dentro = (x, z, P) => { let r = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) {
  const xi = P[i], zi = P[i + 1], xj = P[j], zj = P[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) r = !r; } return r; };
const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; let t = l ? ((px - ax) * dx + (pz - az) * dz) / l : 0;
  t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, pz - az - t * dz); };
for (const [w, P] of calles) for (let i = 0; i + 3 < P.length; i += 2) {
  const ax = P[i], az = P[i + 1], bx = P[i + 2], bz = P[i + 3], r = w / 2;
  for (let z = Math.floor(Math.min(az, bz) - r); z <= Math.ceil(Math.max(az, bz) + r); z++)
    for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
      if (x < X0 || x >= X1 || z < Z0 || z >= Z1) continue;
      if (segD(x + 0.5, z + 0.5, ax, az, bx, bz) <= r) tipo[(z - Z0) * NX + (x - X0)] = 0;
    }
}
for (const P of parques) for (let z = Z0; z < Z1; z++) for (let x = X0; x < X1; x++)
  if (dentro(x + 0.5, z + 0.5, P)) tipo[(z - Z0) * NX + (x - X0)] = 2; // la plaza manda sobre la calzada de su borde
function rects(t) { // tramos por fila, luego une filas con el mismo tramo
  const abiertos = new Map(), out = [];
  for (let z = 0; z <= NZ; z++) {
    const fila = [];
    if (z < NZ) for (let x = 0; x < NX;) { if (tipo[z * NX + x] !== t) { x++; continue; } let e = x; while (e < NX && tipo[z * NX + e] === t) e++; fila.push(x + ":" + e); x = e; }
    const sig = new Set(fila);
    for (const [k, r] of abiertos) if (!sig.has(k)) { out.push([r[0] + X0, r[1] + X0, r[2] + Z0, z + Z0]); abiertos.delete(k); }
    for (const k of fila) if (!abiertos.has(k)) { const [a, b] = k.split(":").map(Number); abiertos.set(k, [a, b, z]); }
  }
  return out;
}
const veredas = rects(1), plazas = rects(2);
const arboles = JSON.parse(fs.readFileSync(path.join(D, "arboles.json"), "utf8"))
  .filter(a => a[3] > 1).map(a => [...G([a[0], a[1]]), a[2]]);

// una línea por elemento (o por tanda de elementos chicos): tests/check.js no acepta líneas de más de 2000 caracteres
const j = (v, n = 1) => { const L = []; for (let i = 0; i < v.length; i += n) L.push(v.slice(i, i + n).map(e => JSON.stringify(e)).join(","));
  return "[\n    " + L.join(",\n    ") + "\n  ]"; };
fs.writeFileSync(OUT, `/* Metrorunners · js/mundo/maipu-real-datos.js — GENERADO por tools/maipu-real.js (no editar a mano).
   Planta real del sector Plaza de Maipú (Overture Maps + OpenStreetMap, alturas del estudio de Matías), en metros del juego:
   x al este, z al sur, origen en el cruce Pajaritos × 5 de Abril. Script clásico. */
"use strict";
const MAIPU_REAL={
  // [id, categoría, alto en m, pisos, [x,z, x,z, ...], [[x0,x1,z0,z1], ...] rectángulos con fachada e interior]
  edificios:${j(edificios)},
  // [ancho de calzada, [x,z, ...]]
  calles:${j(calles)},
  parques:${j(parques)},
  // [ancho (0 = área), [x,z, ...]]
  senderos:${j(senderos)},
  // rectángulos [x0,x1,z0,z1] de vereda (1) y de plaza o parque (2), con solera de 0,15 m
  veredas:${j(veredas, 16)},
  plazas:${j(plazas, 16)},
  // [x, z, alto]
  arboles:${j(arboles, 16)}
};
`);
console.log("edificios", edificios.length, "con fachada", edificios.filter(e => e[5].length).length, "calles", calles.length, "veredas", veredas.length, "plazas", plazas.length, "árboles", arboles.length,
  (fs.statSync(OUT).size / 1024).toFixed(0) + " KB");
