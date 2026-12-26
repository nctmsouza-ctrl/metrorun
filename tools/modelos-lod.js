// Versiones livianas de una malla (LOD): junta vértices vecinos partiendo por donde menos se nota (error cuadrático), sin crear vértices nuevos:
// cada versión es solo otra lista de triángulos sobre los mismos vértices. Las costuras de textura y los bordes se corren a lo largo de sí mismos.
// M: {np, wp, P, q, T, U, mU (textura: 0..mU)} · metas: [triángulos, error]: baja hasta esa cantidad, pero nunca corre la superficie ni la textura más que el error
// (con nor y giro, tampoco el sombreado más que ese ángulo, en coseno) (fracción del largo del modelo; una pieza suelta más chica que el doble de eso, como un perno, desaparece) · grupo(t): triángulos de grupos distintos (vidrio) no se mezclan
function livianas(M, metas, grupo) {
  const { wp, np } = M, X = new Float64Array(np * 3); for (let i = 0; i < np * 3; i++) X[i] = M.P[i] * M.q[i % 3];
  const T = Int32Array.from(M.T), nt = T.length / 3, vivo = new Uint8Array(nt).fill(1), de = Array.from({ length: np }, () => new Set()), Q = new Float64Array(np * 10), ver = new Int32Array(np), peso = new Float64Array(np);
  const normal = (a, b, c, o) => { const u = [0, 0, 0], v = [0, 0, 0]; for (let k = 0; k < 3; k++) { u[k] = X[b * 3 + k] - X[a * 3 + k]; v[k] = X[c * 3 + k] - X[a * 3 + k]; } o[0] = u[1] * v[2] - u[2] * v[1]; o[1] = u[2] * v[0] - u[0] * v[2]; o[2] = u[0] * v[1] - u[1] * v[0]; return Math.hypot(o[0], o[1], o[2]); };
  const plano = (p, n, d, w) => { const v = [n[0], n[1], n[2], d]; let k = p * 10; peso[p] += w; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) Q[k++] += v[i] * v[j] * w; };
  const n = [0, 0, 0], cuenta = new Map(); let total = 0;
  for (let t = 0; t < nt; t++) { const p = [0, 1, 2].map(i => wp[T[t * 3 + i]]);
    if (p[0] === p[1] || p[1] === p[2] || p[0] === p[2]) { vivo[t] = 0; continue; }
    total++; for (const x of p) de[x].add(t);
    const l = normal(...p, n); if (l > 1e-14) { const u = n.map(x => x / l), d = -(u[0] * X[p[0] * 3] + u[1] * X[p[0] * 3 + 1] + u[2] * X[p[0] * 3 + 2]); for (const x of p) plano(x, u, d, l); }
    for (let i = 0; i < 3; i++) { const a = T[t * 3 + i], b = T[t * 3 + (i + 1) % 3], k = wp[a] < wp[b] ? wp[a] * np + wp[b] : wp[b] * np + wp[a]; const e = cuenta.get(k) || cuenta.set(k, []).get(k); e.push([t, a, b]); } }
  // bordes abiertos y costuras: un plano parado sobre la arista, para que no se muevan de lugar
  for (const e of cuenta.values()) { const s = e.length === 2 && new Set([e[0][1], e[0][2], e[1][1], e[1][2]]).size === 2; if (s) continue;
    for (const [t, a, b] of e) { const A = wp[a], B = wp[b], l = normal(...[0, 1, 2].map(i => wp[T[t * 3 + i]]), n); if (l < 1e-14) continue;
      const d = [0, 1, 2].map(k => X[B * 3 + k] - X[A * 3 + k]), m = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], L = Math.hypot(...m); if (L < 1e-14) continue;
      const u = m.map(x => x / L), h = -(u[0] * X[A * 3] + u[1] * X[A * 3 + 1] + u[2] * X[A * 3 + 2]), w = (d[0] ** 2 + d[1] ** 2 + d[2] ** 2) * (e.length === 1 ? 4 : 0.5); plano(A, u, h, w); plano(B, u, h, w); } }
  const costo = (a, b) => { const x = X[b * 3], y = X[b * 3 + 1], z = X[b * 3 + 2], q = i => Q[a * 10 + i] + Q[b * 10 + i]; return Math.max(0, q(0) * x * x + q(4) * y * y + q(7) * z * z + q(9) + 2 * (q(1) * x * y + q(2) * x * z + q(3) * x + q(5) * y * z + q(6) * y + q(8) * z)); };
  // montón ordenado por costo
  const H = [], sube = i => { while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const saca = () => { const r = H[0], u = H.pop(); if (H.length) { H[0] = u; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < H.length && H[c][0] < H[m][0]) m = c; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return r; };
  const vecinos = a => { const s = new Set(); for (const t of de[a]) for (let i = 0; i < 3; i++) { const p = wp[T[t * 3 + i]]; if (p !== a) s.add(p); } return s; };
  const mete = a => { for (const b of vecinos(a)) { const l = Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]); H.push([costo(a, b) + 1e-9 * l * l, a, b, ver[a], ver[b]]); sube(H.length - 1); } };
  // cuánto se correría la textura en el lugar de a (en distancia de la malla) si sus triángulos pasan a usar b
  const corre = (a, ts, va) => {
    const mejor = new Map();
    for (const [t, ia] of ts) {
      const w = [0, 1, 2].map(i => T[t * 3 + i]), vieja = w[ia], A0 = normal(...w.map(x => wp[x]), n); w[ia] = va.get(vieja); const p = w.map(x => wp[x]), l = normal(...p, n) ** 2; if (l < 1e-24) continue;
      const bar = [0, 1, 2].map(i => { const x = [p[0], p[1], p[2]]; x[i] = a; normal(...x, n2); return (n[0] * n2[0] + n[1] * n2[1] + n[2] * n2[2]) / l; }), m = Math.min(...bar), g = bar.map(x => Math.max(0, x)), s = g[0] + g[1] + g[2];
      const uv = [0, 1].map(k => (g[0] * M.U[w[0] * 2 + k] + g[1] * M.U[w[1] * 2 + k] + g[2] * M.U[w[2] * 2 + k]) / s - M.U[vieja * 2 + k]), o = [0, 1, 2].map(i => T[t * 3 + i]);
      const au = Math.abs((M.U[o[1] * 2] - M.U[o[0] * 2]) * (M.U[o[2] * 2 + 1] - M.U[o[0] * 2 + 1]) - (M.U[o[1] * 2 + 1] - M.U[o[0] * 2 + 1]) * (M.U[o[2] * 2] - M.U[o[0] * 2])), e = au > 0 ? Math.hypot(...uv) * Math.sqrt(A0 / au) : 0;
      let gira = false; if (M.nor) { const v = [0, 1, 2].map(k => g[0] * M.nor[w[0] * 3 + k] + g[1] * M.nor[w[1] * 3 + k] + g[2] * M.nor[w[2] * 3 + k]), z = [0, 1, 2].map(k => M.nor[vieja * 3 + k]); gira = v[0] * z[0] + v[1] * z[1] + v[2] * z[2] < M.giro * Math.hypot(...v) * Math.hypot(...z); }
      if (!mejor.has(vieja) || mejor.get(vieja)[0] < m) mejor.set(vieja, [m, gira ? Infinity : e]);
    }
    return Math.max(0, ...[...mejor.values()].map(x => x[1]));
  };
  let tope = 0; const n2 = [0, 0, 0], junta = (a, b) => { // a se va a b; cada copia de a tiene que tener a qué copia de b irse por una arista propia
    const va = new Map(), gr = new Set(), lados = new Set();
    for (const t of de[a]) { gr.add(grupo(t)); const w = [0, 1, 2].map(i => T[t * 3 + i]), ia = w.findIndex(x => wp[x] === a), ib = w.findIndex(x => wp[x] === b); if (ib >= 0) { if (va.has(w[ia]) && va.get(w[ia]) !== w[ib]) return false; va.set(w[ia], w[ib]); lados.add(t); } }
    if (gr.size > 1) return false;
    for (const t of de[a]) if (grupo(t) !== grupo([...lados][0])) return false;
    const va_ = vecinos(a); let comun = 0; for (const x of vecinos(b)) if (va_.has(x)) comun++; if (comun > lados.size) return false; // no cerrar túneles
    const ts = []; for (const t of de[a]) { if (lados.has(t)) continue; const w = [0, 1, 2].map(i => T[t * 3 + i]), ia = w.findIndex(x => wp[x] === a); if (!va.has(w[ia])) return false; ts.push([t, ia]);
      const p = w.map(x => wp[x]), l = normal(...p, n); p[ia] = b; const m = normal(...p, n2); if (n[0] * n2[0] + n[1] * n2[1] + n[2] * n2[2] < 0.25 * l * m) return false; }
    if (corre(a, ts, va) > tope) return false;
    for (const t of [...de[a]]) { if (lados.has(t)) { vivo[t] = 0; total--; for (let i = 0; i < 3; i++) de[wp[T[t * 3 + i]]].delete(t); } else for (let i = 0; i < 3; i++) if (wp[T[t * 3 + i]] === a) { T[t * 3 + i] = va.get(T[t * 3 + i]); de[b].add(t); } }
    for (let k = 0; k < 10; k++) Q[b * 10 + k] += Q[a * 10 + k]; peso[b] += peso[a];
    de[a].clear(); ver[a]++; ver[b]++; return true; };
  // piezas sueltas: tamaño de cada una
  const raiz = Int32Array.from({ length: np }, (_, i) => i), R = i => { while (raiz[i] !== i) i = raiz[i] = raiz[raiz[i]]; return i; }, caja = new Map(), lado = b => Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]);
  for (let t = 0; t < nt; t++) for (let i = 1; i < 3; i++) raiz[R(wp[T[t * 3]])] = R(wp[T[t * 3 + i]]);
  const todo = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (let p = 0; p < np; p++) { const r = R(p), c = caja.get(r) || caja.set(r, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]).get(r); for (const b of [c, todo]) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], X[p * 3 + k]); b[k + 3] = Math.max(b[k + 3], X[p * 3 + k]); } }
  const out = [];
  for (const [meta, error] of metas) {
    tope = error * lado(todo); H.length = 0; for (let a = 0; a < np; a++) mete(a); // con más error permitido, vuelven a probarse las que no se pudo
    for (let t = 0; t < nt; t++) { const p = wp[T[t * 3]]; if (vivo[t] && lado(caja.get(R(p))) < 2 * tope) { vivo[t] = 0; total--; for (let i = 0; i < 3; i++) de[wp[T[t * 3 + i]]].delete(t); } }
    while (total > meta && H.length) { const [, a, b, x, y] = saca(); if (ver[a] !== x || ver[b] !== y || !de[a].size || costo(a, b) > tope * tope * 0.35 * (peso[a] + peso[b])) continue; if (junta(a, b)) { mete(b); for (const v of vecinos(b)) { const l = Math.hypot(X[v * 3] - X[b * 3], X[v * 3 + 1] - X[b * 3 + 1], X[v * 3 + 2] - X[b * 3 + 2]); H.push([costo(v, b) + 1e-9 * l * l, v, b, ver[v], ver[b]]); sube(H.length - 1); } } }
    const L = []; for (let t = 0; t < nt; t++) if (vivo[t]) L.push(t);
    out.push({ tris: L, T: L.flatMap(t => [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]) });
  }
  return out;
}
module.exports = { livianas };
