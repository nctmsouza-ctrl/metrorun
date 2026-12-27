// Metrorunners · tools/pesadillas-gente-puestos.js — reparte a la gente que La Hora Punta lleva encima: el ruedo, la espalda y los brazos. Lee su malla y escribe
// js/juego/pesadillas-horapunta-gente.js. Uso: node tools/pesadillas-gente-puestos.js malla.json (malla.json: p, n y sk son el lugar, la normal y los huesos con peso de cada vértice de PESV.L.horapunta; ori, su V.ori)
"use strict";
const fs = require("fs"), path = require("path"), { p: P, n: N, sk: S, ori: O } = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
let sd = 20261227; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
const mas = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), por = (a, k) => a.map(v => v * k), pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uni = a => por(a, 1 / (Math.hypot(...a) || 1));
const cru = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sac = (a, n) => mas(a, n, -pto(a, n)), dis = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// y: hacia dónde va la cabeza · z: su espalda (el frente es -z)
function giro(y, z) {
  y = uni(y); z = uni(sac(z, y)); const x = cru(y, z), m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], t = m[0] + m[4] + m[8]; let q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
  else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
  else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
  else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; }
  return q;
}
const due = i => S[i].slice().sort((a, b) => b[1] - a[1]), T = [], ya = [];
// zona: qué vértices sirven · n: cuántos · sep: m entre uno y otro · pone(p, n, hueso): {y, z, corre, k}
function reparte(sirve, n, sep, pone) {
  const L = P.map((_, i) => i).filter(sirve); let hay = 0;
  for (let k = 0; k < 60000 && hay < n; k++) {
    const i = L[R() * L.length | 0], p = P[i], nn = uni(N[i]); if (ya.some(q => dis(q.p, p) < Math.min(q.sep, sep))) continue; ya.push({ p, sep }); hay++;
    const D = due(i), a = D[0][0], b = (D[1] || D[0])[0], w = D[1] ? D[0][1] / (D[0][1] + D[1][1]) : 1, c = pone(p, nn, a), brazo = /^(sh|el)/.test(a), o = mas(p, c.corre), q = giro(c.y, c.z);
    T.push([R() * 10 | 0, a, +w.toFixed(2), b, ...[...o, ...q].map(v => +v.toFixed(3)), +c.k.toFixed(2), ...nn.map(v => +v.toFixed(3)), R() < (brazo ? 0.9 : 0.62) ? 1 : 0]);
  }
  return hay;
}
const UP = [0, 1, 0], azar = n => sac([rr(-1, 1), rr(-1, 1), rr(-1, 1)], n);
// se trepa: de guata contra ella, medio hundido, la cabeza hacia eje · sale: de espaldas a ella y hundido hasta la mitad, la cara y los brazos hacia afuera · asoma: medio cuerpo afuera, estirándose hacia arriba
const trepa = (n, eje, k, chueco, hondo) => ({ y: mas(uni(sac(eje, n)), azar(n), chueco), z: n, corre: por(n, hondo * k), k });
const sale = (n, eje, k, chueco) => ({ y: mas(mas(uni(sac(eje, n)), azar(n), chueco), n, 0.18), z: por(n, -1), corre: por(n, -0.04 * k), k });
const asoma = (n, eje, k) => { const y = uni(mas(mas(por(n, rr(0.3, 0.55)), eje, rr(0.8, 1.1)), azar(n), 0.12)); return { y, z: por(n, -1), corre: por(y, -0.3 * k), k }; };
const dom = i => due(i)[0][0], falda = i => /^(base|tr0|tr1|fa|g\d)/.test(dom(i)) && P[i][1] > 0.8 && P[i][1] < (P[i][2] < 0.4 ? 4.7 : 6) && Math.abs(uni(N[i])[1]) < 0.7;
const c1 = reparte(falda, 180, 0.46, (p, n) => { const u = R(); return u < 0.4 ? trepa(n, UP, rr(0.95, 1.2), 0.22, 0.04) : u < 0.8 ? sale(n, UP, rr(0.95, 1.2), 0.2) : asoma(n, UP, rr(1, 1.2)); });
const c2 = reparte(i => /^tr[123]/.test(dom(i)) && P[i][2] > 1 && P[i][1] > 5.5 && P[i][1] < 8.6 && Math.abs(P[i][0]) < 1.7, 18, 0.65, (p, n) => trepa(n, UP, rr(0.95, 1.15), 0.2, 0.04));
// los brazos: alineados con el hueso, apretados en el hombro y cada vez menos, más chicos y más hundidos hacia la muñeca
const c3 = ["L", "R"].map(l => { const s = O["sh" + l], e = O["el" + l], w = O["wr" + l], la = dis(s, e), lb = dis(e, w); // 0 hombro, 1 muñeca
  const va = i => { const h = dom(i) === "sh" + l, A = h ? s : e, B = h ? e : w, L = h ? la : lb; return Math.min(1, Math.max(0, ((h ? 0 : la) + pto(mas(P[i], A, -1), uni(mas(B, A, -1)))) / (la + lb))); };
  const u = new Map(P.map((_, i) => i).filter(i => dom(i) === "sh" + l || dom(i) === "el" + l).map(i => [P[i], va(i)]));
  return [[0.05, 0.45, 26, 0.38], [0.45, 0.7, 14, 0.42], [0.7, 0.88, 7, 0.45], [0.88, 1, 7, 0.32]].reduce((t, [de, a, n, sep]) => t + reparte(i => u.get(P[i]) >= de && u.get(P[i]) < a, n, sep, (p, nn, h) => {
    const v = u.get(p), eje = uni(h === "sh" + l ? mas(s, e, -1) : mas(e, w, -1)), k = 1 - 0.38 * v; return R() < 0.88 ? trepa(nn, eje, k, 0.12, 0.03 - 0.1 * v) : sale(nn, eje, k, 0.12);
  }), 0); }); // en la mano, nadie: tapan los dedos
fs.writeFileSync(path.join(__dirname, "../js/juego/pesadillas-horapunta-gente.js"), "/* generado por tools/pesadillas-gente-puestos.js: no editar. Los que La Hora Punta lleva encima: cuál, hueso, peso, otro hueso, lugar, giro, tamaño, hacia dónde da y si es pálida. */\n\"use strict\";\nconst HORA_GENTE=[" + T.map(t => JSON.stringify(t)).join(",\n") + "];\n");
console.log({ ruedo: c1, espalda: c2, brazos: c3, total: T.length });
