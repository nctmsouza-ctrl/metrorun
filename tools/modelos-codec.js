// Compresor de mallas de los modelos: el espejo de js/mundo/modelos-lector.js (mismo orden, mismas predicciones).
// Recibe una malla {P,N,U,K,Si,Sw (arreglos de enteros por vértice), T (índices), cortes, lods} y devuelve cabecera + bytes.
const fs = require('fs'), path = require('path'), vm = require('vm');
const lector = vm.createContext({ TextDecoder, SIN_DIBUJO: true });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'mundo', 'modelos-lector.js'), 'utf8') + '\nthis.X={CVM,cvmCtx,cvmAbre};', lector);
const { CVM, cvmCtx, cvmAbre } = lector.X;

function escritor() {
  const out = []; let low = 0, rango = 0xFFFFFFFF, cache = 0, n = 1;
  const sale = () => { if (low < 0xFF000000 || low > 0xFFFFFFFF) { const c = low > 0xFFFFFFFF ? 1 : 0; let b = cache; do { out.push((b + c) & 255); b = 255; } while (--n); cache = Math.floor(low / 16777216) & 255; } n++; low = (low % 16777216) * 256; };
  const bit = (C, i, b) => { const q = C[i], lim = (rango >>> 12) * q;
    if (!b) { rango = lim; C[i] = q + ((4096 - q) >> 4); } else { low += lim; rango -= lim; C[i] = q - (q >> 4); }
    while (rango < 16777216) { rango = (rango << 8) >>> 0; sale(); } };
  const sim = (C, nb, v) => { let m = 1; for (let i = nb - 1; i >= 0; i--) { const b = v >> i & 1; bit(C, m, b); m = m << 1 | b; } };
  const ent = (C, x) => { const z = x < 0 ? -2 * x - 1 : 2 * x, k = z ? 32 - Math.clz32(z) : 0; sim(C, 5, k); let v = 1;
    for (let i = k - 2; i >= 0; i--) { const b = z >> i & 1; bit(C, 32 + k * 8 + (i === k - 2 ? 1 : i === k - 3 ? 2 + (v & 1) : 4 + Math.min(i, 3)), b); v = v << 1 | b; } };
  return { bit, sim, ent, fin() { for (let i = 0; i < 5; i++) sale(); return Buffer.from(out); } };
}

// M: {np, wp (posición de cada copia), P, U, N, K, Si, Sw, T, cortes:[triángulo donde no se puede mezclar el orden], lods:[{T,cortes}], q, bn, sg}
function comprime(M, cara) {
  const E = escritor(), { F, V } = CVM, C = {}; for (const k of ['v', 'w0', 'w1', 'we', 'e', 've']) C[k] = cvmCtx();
  const cx = n => Array.from({ length: n }, () => cvmCtx()), cp = cx(6), cu = cx(4), cn = cx(4), cc = cx(4), cs = cvmCtx(), cj = cx(4), cwg = cx(8);
  const nw = M.wp.length, idP = new Int32Array(M.np).fill(-1), idW = new Int32Array(nw).fill(-1), P = new Int32Array(M.np * 3), U = new Int32Array(nw * 2), N = new Int32Array(nw * 2), K = new Uint8Array(nw * 4), Si = new Uint8Array(nw * 4), Sw = new Uint8Array(nw * 4);
  const cop = Array.from({ length: M.np }, () => []), mN = (1 << M.bn) - 1, o = [0, 0]; let ip = 0, iw = 0;
  const pos = (op, a, b, d, u) => { const i = idP[op] = ip++, t = d >= 0 ? 0 : 3; for (let k = 0; k < 3; k++) { P[i * 3 + k] = M.P[op * 3 + k]; E.ent(cp[t + k], P[i * 3 + k] - (d >= 0 ? P[a * 3 + k] + P[b * 3 + k] - P[d * 3 + k] : a >= 0 ? P[a * 3 + k] : i ? P[u * 3 + k] : 0)); } return i; };
  const copia = (ow, p, T, W, i) => { const w = idW[ow] = iw++, l = cop[p], h = l.length ? l[l.length - 1] : -1, r = i ? W[0] : w ? w - 1 : -1;
    if (i === 2) CVM.uv(P, M.q, T[0], T[1], T[2], U, W[0], W[1], M.sg, o); else { o[0] = r >= 0 ? U[r * 2] : 0; o[1] = r >= 0 ? U[r * 2 + 1] : 0; }
    const t = i === 2 ? 0 : 2; for (let k = 0; k < 2; k++) { U[w * 2 + k] = M.U[ow * 2 + k]; E.ent(cu[t + k], U[w * 2 + k] - o[k]); }
    if (cara || r < 0) CVM.cara(P, M.q, T[0], T[1], T[2], mN, o); else { o[0] = N[r * 2]; o[1] = N[r * 2 + 1]; }
    for (let k = 0; k < 2; k++) { N[w * 2 + k] = M.N[ow * 2 + k]; E.ent(cn[k], N[w * 2 + k] - o[k]); }
    const c = h >= 0 ? h : r; for (let k = 0; k < 4; k++) { K[w * 4 + k] = M.K[ow * 4 + k]; E.ent(cc[k], K[w * 4 + k] - (c >= 0 ? K[c * 4 + k] : 0)); }
    if (M.Si) { let ig = c >= 0; for (let k = 0; k < 4; k++) { Si[w * 4 + k] = M.Si[ow * 4 + k]; Sw[w * 4 + k] = M.Sw[ow * 4 + k]; if (c >= 0 && (Si[w * 4 + k] !== Si[c * 4 + k] || Sw[w * 4 + k] !== Sw[c * 4 + k])) ig = false; }
      if (c >= 0) E.bit(cs, h >= 0 ? 1 : 2, ig ? 0 : 1);
      if (!ig) for (let k = 0; k < 4; k++) { const j = Si[w * 4 + k], g = c >= 0 && Si[c * 4 + k] === j; E.sim(cj[k], M.bj || 6, j); if (k < 3) E.ent(cwg[k + (g ? 0 : 4)], Sw[w * 4 + k] - (g ? Sw[c * 4 + k] : 0)); } }
    l.push(w); return w; };

  function triangulos(TT, cortes) { // ordena para que cada triángulo comparta arista con uno reciente, y lo escribe
    const nt = TT.length / 3, hecho = new Uint8Array(nt), de = new Map(), clave = (a, b) => a * M.np + b, wp = M.wp, lim = [0, ...cortes, nt];
    for (let t = 0; t < nt; t++) for (let i = 0; i < 3; i++) { const k = clave(wp[TT[t * 3 + i]], wp[TT[t * 3 + (i + 1) % 3]]); (de.get(k) || de.set(k, []).get(k)).push(t * 3 + i); }
    const A = []; let ne = 0, nv = 0, ult = 0; const cv = new Int32Array(V).fill(-1), T = [0, 0, 0], W = [0, 0, 0];
    const vert = (op, a, b, d) => { const p = idP[op]; let s = 0, r;
      if (p < 0) { E.sim(C.v, 4, 0); r = pos(op, a, b, d, ult); }
      else { s = V + 1; for (let k = 1; k <= V; k++) if (cv[((nv - k) % V + V) % V] === p) { s = k; break; } E.sim(C.v, 4, s); if (s > V) E.ent(C.ve, p - ult); r = p; }
      if (s === 0 || s > V) cv[nv++ % V] = r; return ult = r; };
    const esq = (i, ow, prev) => { const p = T[i], l = cop[p], w = idW[ow], Cw = prev >= 0 ? C.w0 : C.w1;
      if (w < 0) { E.sim(Cw, 4, 1); return copia(ow, p, T, W, i); }
      if (w === (prev >= 0 ? prev : l[l.length - 1])) { E.sim(Cw, 4, 0); return w; }
      const s = l.indexOf(w) + 2; E.sim(Cw, 4, Math.min(s, 15)); if (s >= 15) E.ent(C.we, s - 15); return w; };
    const arista = (oa, ob, a, b, d, wa, wb) => { A[ne % F] = { oa, ob, a, b, d, wa, wb }; ne++; };
    for (let z = 0; z + 1 < lim.length; z++) { let sig = lim[z];
      for (let n = lim[z]; n < lim[z + 1]; n++) {
        let h = F, c = -1;
        for (let k = 0; k < Math.min(F, ne) && h === F; k++) { const e = A[(ne - 1 - k) % F]; for (const x of de.get(clave(e.ob, e.oa)) || []) { const t = x / 3 | 0; if (!hecho[t] && t >= lim[z] && t < lim[z + 1]) { h = k; c = x; break; } } }
        if (c < 0) { while (hecho[sig]) sig++; c = sig * 3; }
        const t = c / 3 | 0, w = [0, 1, 2].map(i => TT[t * 3 + (c + i) % 3]), p = w.map(x => wp[x]); hecho[t] = 1;
        E.sim(C.e, 6, h);
        if (h < F) { const e = A[(ne - 1 - h) % F]; T[0] = e.b; T[1] = e.a; T[2] = vert(p[2], e.b, e.a, e.d); W[0] = esq(0, w[0], e.wb); W[1] = esq(1, w[1], e.wa); W[2] = esq(2, w[2], -1); }
        else { T[0] = vert(p[0], -1, -1, -1); T[1] = vert(p[1], T[0], -1, -1); T[2] = vert(p[2], T[1], -1, -1); for (let i = 0; i < 3; i++) W[i] = esq(i, w[i], -1); arista(p[0], p[1], T[0], T[1], T[2], W[0], W[1]); }
        arista(p[2], p[0], T[2], T[0], T[1], W[2], W[0]); arista(p[1], p[2], T[1], T[2], T[0], W[1], W[2]);
      } }
  }
  triangulos(M.T, M.cortes); for (const l of M.lods) triangulos(l.T, l.cortes);
  return { bytes: E.fin(), np: ip, nw: iw, orden: idW }; // orden: qué número le toca en el juego a cada punto del .glb
}
module.exports = { comprime, cvmAbre, CVM };
