// Metrorunners · tests/desniveles.js — los desniveles del Maipú real (maipu-relieve.js): se baja y se sube caminando, se llega al botín
// de abajo y el suelo no deja rendijas ni cajas al revés. Uso: node tests/desniveles.js
"use strict";
process.env.MAPA_PRUEBA = "real"; const m = require("../sim/cargar-mundo.js").cargarMundo(), J = s => JSON.parse(m.evaluar("JSON.stringify(" + s + ")")); let malo = 0;
const di = (ok, t) => { console.log((ok ? "✓ " : "✗ ") + t); if (!ok) malo++; };
// los muros y muebles de adentro se arman al acercarse: aquí se arman de una vez
m.evaluar(`(()=>{for(const u of DUS){if(!u.blds.some(b=>[320,325,215,216,217].includes(b.seed)))continue;u.S=aStore();u.cols=[];u.lights=[];u.puertas=[];AS=u.S;ACOL=u.cols;ALIT=u.lights;PUACUM=u.puertas;ACELL=-1;ACH="";for(const _ of duGen(u));AS=null;ACOL=null;ALIT=null;PUACUM=null;if(u.rel)relUnidad(u);boxes.push(...u.cols);}})()`);
const B = J("boxes.map(b=>[b.x0,b.x1,b.z0,b.z1,b.y0,b.y1])"), C = J("CONFIG.botin.cajas.map(c=>[c.id,c.x,c.y==null?0.15:c.y,c.z])");
di(!B.some(b => !(b[1] > b[0] && b[3] > b[2] && b[5] > b[4])), "sin cajas al revés");
// recorrido en celdas de 0,4 m: peldaño de 0,45, caída de hasta 1 m, 1,75 m libres de alto, cuerpo de 0,5 m
function camina([x0, x1, z0, z1], [ix, iy, iz]) {
  const S = 0.4, r = 0.25, nx = Math.round((x1 - x0) / S), nz = Math.round((z1 - z0) / S), G = Array.from({ length: nx * nz }, () => []);
  for (const b of B) { if (b[1] <= x0 || b[0] >= x1 || b[3] <= z0 || b[2] >= z1) continue;
    for (let i = Math.max(0, Math.floor((b[0] - r - x0) / S)); i <= Math.min(nx - 1, Math.floor((b[1] + r - x0) / S)); i++) for (let j = Math.max(0, Math.floor((b[2] - r - z0) / S)); j <= Math.min(nz - 1, Math.floor((b[3] + r - z0) / S)); j++) {
      const x = x0 + (i + .5) * S, z = z0 + (j + .5) * S; if (b[1] > x - r && b[0] < x + r && b[3] > z - r && b[2] < z + r) G[j * nx + i].push(b); } }
  // pies a la altura y: sube al apoyo más alto que no pase de y+0,45; null si algo le topa el cuerpo
  const pisa = (k, y) => { let p = -99; for (const b of G[k]) if (b[5] <= y + 0.45 && b[5] > p) p = b[5]; if (p < y - 1) return null; for (const b of G[k]) if (b[5] > p + 0.01 && b[4] < p + 1.75) return null; return p; };
  const V = new Map(), k0 = Math.floor((iz - z0) / S) * nx + Math.floor((ix - x0) / S), p0 = pisa(k0, iy + 0.3), Q = []; if (p0 == null) return { V, lleg: () => false };
  const pon = (k, y) => { const t = k + "|" + Math.round(y * 10); if (!V.has(t)) { V.set(t, y); Q.push([k, y]); } }; pon(k0, p0);
  while (Q.length) { const [k, y] = Q.pop(), i = k % nx, j = (k - i) / nx; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz) continue; const p = pisa(v * nx + u, y); if (p != null) pon(v * nx + u, p); } }
  const lleg = (x, y, z, d) => { d = d || 1; for (let i = Math.floor((x - d - x0) / S); i <= (x + d - x0) / S; i++) for (let j = Math.floor((z - d - z0) / S); j <= (z + d - z0) / S; j++) for (let q = -4; q <= 4; q++) if (V.has((j * nx + i) + "|" + (Math.round(y * 10) + q))) return true; return false; };
  return { V, lleg };
}
const va = (n, r, zona, P, caja) => { for (const [t, x, y, z] of P) di(r.lleg(x, y, z, 0.8), n + ": se llega a " + t); for (const [id, x, y, z] of C) if (x > zona[0] && x < zona[1] && z > zona[2] && z < zona[3] && (!caja || caja(id, y))) di(r.lleg(x, y, z, 1.4), n + ": se llega a la caja " + id); };
{ const Z = [104, 209, -236, -160], P = [["el pie de la escalera", 189, -2.85, -222], ["el anexo de la biblioteca", 192, -2.8, -204], ["Rapa Nui", 134, -0.75, -179], ["la gradería", 141, -1.1, -227.6]];
  va("Piscina, desde arriba", camina(Z, [189, 0.15, -232]), Z, P, (id, y) => y < -0.3); va("Piscina, de vuelta", camina(Z, [165, -2.85, -205]), Z, [["la calle de arriba", 189, 0.15, -232], ["el borde sur", 160, 0.15, -163]], () => false);
  const h = []; for (let x = 116; x < 207; x += 0.7) for (let z = -229.7; z < -164; z += 0.7) if (!B.some(b => b[0] <= x && b[1] > x && b[2] <= z && b[3] > z && b[5] > -3.2)) h.push([x, z]); di(!h.length, "Piscina: el suelo no tiene hoyos" + (h.length ? " " + JSON.stringify(h.slice(0, 4)) : "")); }
{ const Z = [300, 400, -310, -216], w = (a, b) => J("msMer(" + a + "," + b + ")"), r = (i, t) => J("msMundo(MSU.R[" + i + "]," + t + ",2.7)"), p = (n, q, y) => [n, q[0], y, q[1]], y = J("MSU.F");
  const P = [p("la sala", w(40, 20), y), p("la antesala", w(38, -5), y), p("la bodega", w(3, 52), y), p("la cámara de frío", w(16, 51), y), p("las bombas", w(58.7, 52), y), p("el generador", w(69.6, 51), y), p("el rincón sur poniente", w(2, 46), y), p("el refugio", w(76.8, 3), y)], s = (id, h) => h < -2;
  const a = r(0, -1.5), b = r(1, -1.5), e = w(14.8, 2);
  va("Mercado, rampa poniente", camina(Z, [a[0], 0.15, a[1]]), Z, P, s); va("Mercado, rampa oriente", camina(Z, [b[0], 0.15, b[1]]), Z, P, () => false); va("Mercado, escalera", camina(Z, [e[0], 0.2, e[1]]), Z, P, () => false);
  const q = w(30, 20); va("Mercado, de abajo hacia arriba", camina(Z, [q[0], y, q[1]]), Z, [p("la calle por el poniente", a, 0.15), p("la calle por el oriente", b, 0.15), p("la nave", e, 0.2)], () => false); }
{ const Z = [-1040, -540, -140, 270], L = J("TV_LUGARES"), r = camina(Z, [-552, 0.15, 21]); let n = 0; for (const [t, x, y, z] of L) if (y < 10 && x > Z[0] && x < Z[1] && z > Z[2] && z < Z[3]) { const ok = r.lleg(x, y, z, 1.2); n += ok; if (!ok) di(false, "Templo: no se llega a " + t + " " + [x, y, z].map(v => v.toFixed(1))); }
  di(n > 5, "Templo: se llega a " + n + " de " + L.length + " lugares desde el acceso (la torre, con celda más fina, en tools/templo-chequeo.js)");
  const q = (x, z) => +m.evaluar("pisoHondo(" + x + "," + z + ",1)").toFixed(2); console.log("alturas hacia el poniente", [-550, -620, -700, -764, -820, -890, -930, -1000].map(x => x + ": " + q(x, -100)).join(" · ")); }
process.exit(malo ? 1 : 0);
