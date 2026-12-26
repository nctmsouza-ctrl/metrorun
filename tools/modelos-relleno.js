// Limpia lo que nadie ve de una textura horneada: los puntos que ningún triángulo usa (el horno los llena de retazos que pesan tanto como la piel)
// quedan como una mancha suave que sale de los bordes de las islas. Lo que se ve no cambia ni un punto, y el AVIF pesa bastante menos.
// px: RGB de 8 bits, ancho × alto · uv: 0..65535 · listas: listas de triángulos que comparten esos uv · margen: puntos alrededor de cada isla que no se tocan
function relleno(px, ancho, alto, uv, listas, margen = 3) {
  const n = ancho * alto; let usa = new Uint8Array(n);
  for (const T of listas) for (let t = 0; t < T.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map(i => [uv[T[t + i] * 2] / 65535 * ancho - 0.5, uv[T[t + i] * 2 + 1] / 65535 * alto - 0.5]), d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(ancho - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(alto - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    // con un punto de holgura por lado: la textura se lee mezclando los vecinos
    const L = [[a, b], [b, c], [c, a]].map(([p, q]) => { const s = d < 0 ? -1 : 1, X = -(q[1] - p[1]) * s, Y = (q[0] - p[0]) * s; return [X, Y, -(X * p[0] + Y * p[1]) + Math.abs(X) + Math.abs(Y)]; });
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (L.every(l => l[0] * x + l[1] * y + l[2] >= 0)) usa[y * ancho + x] = 1;
  }
  const visto = usa.reduce((s, x) => s + x, 0) / n;
  for (let m = 0; m < margen; m++) { const u = usa.slice(); for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) { const i = y * ancho + x; if (!usa[i] && (x && usa[i - 1] || x < ancho - 1 && usa[i + 1] || y && usa[i - ancho] || y < alto - 1 && usa[i + ancho])) u[i] = 1; } usa = u; }
  // baja: promedios de lo usado, cada vez a la mitad · sube: cada hueco toma el promedio de más abajo, mezclado
  const N = [{ w: ancho, h: alto, c: Float32Array.from(px), p: Float32Array.from(usa) }];
  while (Math.max(N.at(-1).w, N.at(-1).h) > 1) { const { w, h, c, p } = N.at(-1), W = w + 1 >> 1, H = h + 1 >> 1, C = new Float32Array(W * H * 3), Q = new Float32Array(W * H);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = (y >> 1) * W + (x >> 1), k = p[i]; if (k) { Q[j] += k; for (let e = 0; e < 3; e++) C[j * 3 + e] += c[i * 3 + e] * k; } }
    for (let j = 0; j < Q.length; j++) if (Q[j]) { for (let e = 0; e < 3; e++) C[j * 3 + e] /= Q[j]; Q[j] = Math.min(1, Q[j]); } N.push({ w: W, h: H, c: C, p: Q }); }
  for (let l = N.length - 2; l >= 0; l--) { const { w, h, c, p } = N[l], B = N[l + 1];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (p[i]) continue; const u = Math.max(0, Math.min(B.w - 1, (x - 0.5) / 2)), v = Math.max(0, Math.min(B.h - 1, (y - 0.5) / 2)), a = u | 0, b = v | 0, a1 = Math.min(B.w - 1, a + 1), b1 = Math.min(B.h - 1, b + 1), f = u - a, g = v - b;
      for (let e = 0; e < 3; e++) c[i * 3 + e] = (B.c[(b * B.w + a) * 3 + e] * (1 - f) + B.c[(b * B.w + a1) * 3 + e] * f) * (1 - g) + (B.c[(b1 * B.w + a) * 3 + e] * (1 - f) + B.c[(b1 * B.w + a1) * 3 + e] * f) * g; } }
  const out = Buffer.from(px); for (let i = 0; i < n; i++) if (!usa[i]) for (let e = 0; e < 3; e++) out[i * 3 + e] = Math.round(N[0].c[i * 3 + e]);
  return { px: out, visto };
}
module.exports = { relleno };
