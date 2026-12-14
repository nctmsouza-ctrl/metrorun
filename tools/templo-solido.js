// Metrorunners · tools/templo-solido.js — auditor de solidez del Templo Votivo: toda superficie que se ve tiene que poder pisarse o chocar.
// Muestrea cada cara visible cada 0,4 m; una muestra es un HUECO si no hay un choque con su cara de arriba a ≤ 0,2 m (pisos, techos, mantos)
// o pegado a ella (muros). Con --genera escribe js/mundo/maipu-templo-solido.js con los choques que faltan, siguiendo la forma por tramos.
// Uso: node tools/templo-solido.js [--genera] [--v]
"use strict";
const fs = require("fs"), path = require("path"), armar = require("./templo-armar"), GEN = process.argv.includes("--genera"), V = process.argv.includes("--v");
const C = 0.4, TOL = 0.2, FINO = new Set(["VID", "OSC"]);
function muestras(R) { // S: pisables [i,j,y,zona,mat] en la grilla del mundo · M: paredes [x,y,z,nx,nz,...]
  const S = [], M = [];
  for (const z in R.TVB) { if (z === "lejos" || z === "det") continue; for (const m in R.TVB[z]) { if (m === "VID") continue; const B = R.TVB[z][m], p = B.p;
    let aire = false, ia = 0; for (let t = 0; t < B.i.length; t += 3) { while (ia < B.a.length && B.a[ia] <= t) { aire = !aire; ia++; } if (aire) continue; const [a, b, c] = [B.i[t] * 3, B.i[t + 1] * 3, B.i[t + 2] * 3], A = [p[a], p[a + 1], p[a + 2]], D = [p[b], p[b + 1], p[b + 2]], E = [p[c], p[c + 1], p[c + 2]];
      const u = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], v = [E[0] - A[0], E[1] - A[1], E[2] - A[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-5) continue; n = n.map(q => q / l);
      const id = z + "|" + m; if (n[1] < -0.25) continue;
      if (n[1] > 0.25) { const x0 = Math.min(A[0], D[0], E[0]), x1 = Math.max(A[0], D[0], E[0]), z0 = Math.min(A[2], D[2], E[2]), z1 = Math.max(A[2], D[2], E[2]), d = u[0] * v[2] - u[2] * v[0];
        for (let i = Math.ceil(x0 / C - 0.5); (i + 0.5) * C <= x1; i++) for (let j = Math.ceil(z0 / C - 0.5); (j + 0.5) * C <= z1; j++) { const qx = (i + 0.5) * C - A[0], qz = (j + 0.5) * C - A[2], s = (qx * v[2] - qz * v[0]) / d, r = (u[0] * qz - u[2] * qx) / d; if (s < -1e-6 || r < -1e-6 || s + r > 1 + 1e-6) continue; S.push([i, j, A[1] + u[1] * s + v[1] * r, id, n[1]]); } }
      else { const h = Math.hypot(n[0], n[2]), tx = -n[2] / h, tz = n[0] / h, P = [A, D, E].map(q => [q[0] * tx + q[2] * tz, q[1]]), o = [A[0] * n[0] + A[2] * n[2], n]; // en el plano de la pared
        const U0 = Math.min(...P.map(q => q[0])), U1 = Math.max(...P.map(q => q[0])), Y0 = Math.min(...P.map(q => q[1])), Y1 = Math.max(...P.map(q => q[1])); if (Y1 - Y0 < 0.1) continue;
        const e1 = [P[1][0] - P[0][0], P[1][1] - P[0][1]], e2 = [P[2][0] - P[0][0], P[2][1] - P[0][1]], d = e1[0] * e2[1] - e1[1] * e2[0]; if (Math.abs(d) < 1e-6) continue;
        for (let i = Math.ceil(U0 / C - 0.5); (i + 0.5) * C <= U1; i++) for (let j = Math.ceil(Y0 / C - 0.5); (j + 0.5) * C <= Y1; j++) { const a0 = (i + 0.5) * C, y = (j + 0.5) * C, q0 = a0 - P[0][0], q1 = y - P[0][1], s = (q0 * e2[1] - q1 * e2[0]) / d, r = (e1[0] * q1 - e1[1] * q0) / d; if (s < -1e-6 || r < -1e-6 || s + r > 1 + 1e-6) continue;
          const X = [0, 1, 2].map(k => A[k] + u[k] * s + v[k] * r); M.push([X[0], y, X[2], n[0] / h, n[2] / h, id, j]); } } } } }
  return { S, M };
}
function indice(boxes) { const G = new Map(), K = 2; for (const b of boxes) for (let i = Math.floor((b.x0 - 0.4) / K); i <= Math.floor((b.x1 + 0.4) / K); i++) for (let j = Math.floor((b.z0 - 0.4) / K); j <= Math.floor((b.z1 + 0.4) / K); j++) { const k = i * 4096 + j; let l = G.get(k); if (!l) G.set(k, l = []); l.push(b); } return (x, z) => G.get(Math.floor(x / K) * 4096 + Math.floor(z / K)) || []; }
function audita(R) {
  const { S, M } = muestras(R), q = indice(R.boxes), HS = [], HM = [], e = 0.06;
  for (const s of S) { const x = (s[0] + 0.5) * C, z = (s[1] + 0.5) * C, y = s[2]; let ok = false; for (const b of q(x, z)) { if (x < b.x0 - e || x > b.x1 + e || z < b.z0 - e || z > b.z1 + e) continue; if (Math.abs(b.y1 - y) <= TOL || (b.y0 < y + 0.1 && b.y1 > y)) { ok = true; break; } } if (!ok) HS.push(s); }
  for (const m of M) { const [x, y, z] = m; let ok = false; for (const b of q(x, z)) if (y > b.y0 - 0.25 && y < b.y1 + 0.25 && x > b.x0 - 0.3 && x < b.x1 + 0.3 && z > b.z0 - 0.3 && z < b.z1 + 0.3) { ok = true; break; } if (!ok) HM.push(m); }
  return { S, M, HS, HM };
}
function informe(t, A) { console.log(t, "pisables", A.S.length, "HUECOS", A.HS.length, "· paredes", A.M.length, "HUECOS", A.HM.length); if (!V) return; for (const [n, L, k] of [["pisable", A.HS, 3], ["pared", A.HM, 5]]) { const c = {}; for (const h of L) { const q = k === 3 ? [(h[0] + 0.5) * C, h[2], (h[1] + 0.5) * C] : h; const o = c[h[k]] || (c[h[k]] = { n: 0, e: [] }); if (o.n++ % 97 === 0 && o.e.length < 4) o.e.push([(q[0] + 863.3).toFixed(1), (30 - q[2]).toFixed(1), (q[1] - 4.05).toFixed(1)].join("/")); } for (const i in c) console.log("  ", n, i, c[i].n, c[i].e.join("  ")); } }
// choques que faltan: pisables, columnas que bajan hasta la celda vecina más baja (sin rendijas en las pendientes); paredes, tramos finos detrás de la cara
function genera(A) {
  const cel = new Map(), k = (i, j) => i * 8192 + j, O = []; for (const [i, j, y] of A.S) { const q = k(i, j); (cel.get(q) || cel.set(q, []).get(q)).push(y); }
  const capas = new Map(); // por alto (y base): conjunto de celdas, que se juntan en rectángulos
  for (const [i, j, y, , ny] of A.HS) { let b = y; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const h of cel.get(k(i + a, j + c)) || []) if (h < b && h > y - 2.2) b = h;
    const t = ny > 0.995 ? Math.round(y * 20) * 5 : Math.round(y * 5) * 20, f = Math.floor((b - 0.25) * 2.5) * 40, q = t + "," + f; (capas.get(q) || capas.set(q, new Set()).get(q)).add(k(i, j)); }
  const rect = (T, pon) => { for (const q of [...T].sort((a, b) => a - b)) { if (!T.has(q)) continue; let w = 1, d = 1; while (T.has(q + d)) d++; for (;;) { let ok = true; for (let z = 0; z < d; z++) if (!T.has(q + w * 8192 + z)) { ok = false; break; } if (!ok) break; w++; } for (let a = 0; a < w; a++) for (let z = 0; z < d; z++) T.delete(q + a * 8192 + z); const i = Math.floor((q + 4096) / 8192), j = q - i * 8192; pon(i, j, w, d); } };
  for (const [q, T] of capas) { const [t, f] = q.split(",").map(Number); rect(T, (i, j, w, d) => O.push([i * 40, (i + w) * 40, f, t, j * 40, (j + d) * 40])); }
  const D = new Map(), tapado = (x, y, z) => (D.get(Math.floor(x) * 4096 + Math.floor(z)) || []).some(b => y * 100 > b[2] - 25 && y * 100 < b[3] + 25 && x * 100 > b[0] - 28 && x * 100 < b[1] + 28 && z * 100 > b[4] - 28 && z * 100 < b[5] + 28);
  const pon = b => { O.push(b); for (let i = Math.floor(b[0] / 100 - 0.3); i <= Math.floor(b[1] / 100 + 0.3); i++) for (let j = Math.floor(b[4] / 100 - 0.3); j <= Math.floor(b[5] / 100 + 0.3); j++) { const q = i * 4096 + j; (D.get(q) || D.set(q, []).get(q)).push(b); } };
  for (const b of O) for (let i = Math.floor(b[0] / 100 - 0.3); i <= Math.floor(b[1] / 100 + 0.3); i++) for (let j = Math.floor(b[4] / 100 - 0.3); j <= Math.floor(b[5] / 100 + 0.3); j++) { const q = i * 4096 + j; (D.get(q) || D.set(q, []).get(q)).push(b); }
  // paredes a escuadra: rectángulos en su plano · las demás: columnas de 0,4 m
  const P = new Map(), W = new Map(); for (const m of A.HM) { const [x, y, z, nx, nz, , j] = m, e = Math.abs(nz) > 0.995 ? 1 : Math.abs(nx) > 0.995 ? 2 : 0;
    if (e) { const q = [e, Math.sign(e === 1 ? nz : nx), (e === 1 ? z : x).toFixed(2)].join(); (P.get(q) || P.set(q, new Set()).get(q)).add(k(Math.floor((e === 1 ? x : z) / C), j)); } else { const q = [x.toFixed(1), z.toFixed(1), nx.toFixed(1), nz.toFixed(1)].join(); (W.get(q) || W.set(q, []).get(q)).push(m); } }
  for (const [q, T] of P) { const [e, g, p] = q.split(",").map(Number); for (const t of [...T]) { const i = Math.floor((t + 4096) / 8192), j = t - i * 8192, a = (i + 0.5) * C; if (e === 1 ? tapado(a, (j + 0.5) * C, p) : tapado(p, (j + 0.5) * C, a)) T.delete(t); }
    rect(T, (i, j, w, d) => { const a = [i * 40, (i + w) * 40], c = [p * 100 - (g > 0 ? 12 : 0), p * 100 + (g > 0 ? 0 : 12)].map(Math.round); pon(e === 1 ? [...a, j * 40, (j + d) * 40, ...c] : [...c, j * 40, (j + d) * 40, ...a]); }); }
  for (const l of W.values()) { l.sort((a, b) => a[6] - b[6]); let c = null; const fin = () => { const [x, , z, nx, nz] = c.m, hx = Math.max(0.06, Math.abs(nz) * C / 2 + 0.02), hz = Math.max(0.06, Math.abs(nx) * C / 2 + 0.02), s = hx * Math.abs(nx) + hz * Math.abs(nz), X = x - nx * s, Z = z - nz * s; pon([X - hx, X + hx, c.a * C, (c.b + 1) * C, Z - hz, Z + hz].map(v => Math.round(v * 100))); };
    for (const m of l) { if (tapado(m[0], m[1], m[2])) continue; if (c && m[6] <= c.b + 1) c.b = m[6]; else { if (c) fin(); c = { a: m[6], b: m[6], m }; } } if (c) fin(); }
  return O;
}
const archivo = path.join(__dirname, "..", "js", "mundo", "maipu-templo-solido.js");
if (GEN) { const R = armar(true), A = audita(R); informe("ANTES:", A); const B = genera(A); for (let n = 0; n < 3; n++) { for (const b of B.slice(B.hechos || 0)) R.boxes.push({ x0: b[0] / 100, x1: b[1] / 100, y0: b[2] / 100, y1: b[3] / 100, z0: b[4] / 100, z1: b[5] / 100 }); B.hechos = B.length; const A2 = audita(R); if (!A2.HS.length && !A2.HM.length) break; B.push(...genera(A2)); }
  // cada choque: centro del recinto (−863,3 · 4,05 · 30) en cm; x0, ancho, y0, alto, z0, fondo en base 36
  const t = B.map(b => [b[0] + 100000, b[1] - b[0], b[2] + 1000, b[3] - b[2], b[4] + 100000, b[5] - b[4]].map(v => v.toString(36)).join(" ")), F = []; for (let i = 0; i < t.length; i += 60) F.push('"' + t.slice(i, i + 60).join(",") + '"');
  fs.writeFileSync(archivo, `/* Metrorunners · js/mundo/maipu-templo-solido.js — GENERADO por "node tools/templo-solido.js --genera": choques que siguen la forma de los\n   mantos, techos, cornisas y muros del Templo Votivo. No se edita a mano. [x0 ancho y0 alto z0 fondo] en centímetros y base 36. */\n"use strict";\nconst TEMPLO_SOLIDO=[\n${F.join(",\n")}];\nfunction tvSolido(){for(const l of TEMPLO_SOLIDO)for(const t of l.split(",")){const [x,w,y,h,z,d]=t.split(" ").map(v=>parseInt(v,36)/100);addBox(x-1000+w/2,y-10,z-1000+d/2,w,h,d,"b");}}\n`);
  console.log("choques generados", B.length, "KB", (fs.statSync(archivo).size / 1024).toFixed(0)); }
if (require.main === module) { const A = audita(armar()); informe("AHORA:", A); process.exit(A.HS.length + A.HM.length ? 1 : 0); }
