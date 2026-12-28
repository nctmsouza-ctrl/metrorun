// Utilería de los locales: modelos escaneados de Poly Haven (CC0) alivianados y con todas sus fotos en una sola lámina.
// Uso: node tools/utileria/arma.mjs <carpeta con <modelo>/m.gltf en 1k> <meshoptimizer/index.js>   · después: python3 tools/utileria/lamina.py <carpeta>
// Escribe modelos/utileria.js: por forma, posición (Int16 sobre su caja), normal (Int8), uv en la lámina (Uint16) e índices (Uint16), en base64.
import fs from "fs"; import path from "path"; import { pathToFileURL } from "url";
const [, , DIR, MO] = process.argv, { MeshoptSimplifier: S } = await import(pathToFileURL(path.resolve(MO)).href); await S.ready;
// [modelo, nombre en el juego, triángulos, giro (rad) para que mire hacia +z, tamaño, qué partes (texto en el nombre de su material)]; el orden es su celda en la lámina de 4 columnas
export const L = JSON.parse(fs.readFileSync(new URL("./lista.json", import.meta.url)));
const N = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, C = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const mul = (a, b) => { const o = Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
const local = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]; };
const sale = {};
L.forEach(([m, nom, tri, giro, esc = 1, solo = ""], cel) => {
  const g = JSON.parse(fs.readFileSync(path.join(DIR, m, "m.gltf"))), B = g.buffers.map(b => fs.readFileSync(path.join(DIR, m, b.uri)));
  const lee = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], T = N[a.componentType], c = C[a.type], o = (v.byteOffset || 0) + (a.byteOffset || 0), p = v.byteStride || c * T.BYTES_PER_ELEMENT, r = new T(a.count * c), b = B[v.buffer]; for (let k = 0; k < a.count; k++) r.set(new T(b.buffer.slice(b.byteOffset + o + k * p, b.byteOffset + o + k * p + c * T.BYTES_PER_ELEMENT)), k * c); return r; };
  const P = [], Q = [], U = [], I = [], cg = Math.cos(giro), sg = Math.sin(giro);
  const anda = (i, M) => { const n = g.nodes[i], W = mul(M, local(n));
    if (n.mesh != null) for (const p of g.meshes[n.mesh].primitives) { if (/glass|vidrio/i.test(g.materials[p.material].name) || !g.materials[p.material].name.includes(solo)) continue; // el vidrio, roto hace años
      const v = lee(p.attributes.POSITION), q = lee(p.attributes.NORMAL), u = lee(p.attributes.TEXCOORD_0), b = P.length / 3;
      for (let k = 0; k < v.length; k += 3) { const t = (x, y, z, w) => { const r = [0, 1, 2].map(e => W[e] * x + W[4 + e] * y + W[8 + e] * z + W[12 + e] * w); return [r[0] * cg + r[2] * sg, r[1], -r[0] * sg + r[2] * cg]; };
        P.push(...t(v[k], v[k + 1], v[k + 2], 1).map(q => q * esc)); const r = t(q[k], q[k + 1], q[k + 2], 0), l = Math.hypot(...r) || 1; Q.push(r[0] / l, r[1] / l, r[2] / l); }
      for (const x of u) U.push(x); for (const k of lee(p.indices)) I.push(k + b); }
    for (const h of n.children || []) anda(h, W); };
  for (const r of g.scenes[g.scene || 0].nodes) anda(r, local({}));
  // hay trozos con su uv corrida un número entero de láminas: cada uno vuelve a la suya
  const pa = Array.from({ length: P.length / 3 }, (_, k) => k), raiz = k => { while (pa[k] !== k) k = pa[k] = pa[pa[k]]; return k; }; for (let k = 0; k < I.length; k += 3) { pa[raiz(I[k])] = raiz(I[k + 1]); pa[raiz(I[k + 1])] = raiz(I[k + 2]); }
  for (const e of [0, 1]) { const m = new Map(); for (let k = 0; k < pa.length; k++) { const r = raiz(k), q = m.get(r) || [0, 0]; q[0] += U[k * 2 + e]; q[1]++; m.set(r, q); } for (let k = 0; k < pa.length; k++) { const q = m.get(raiz(k)); U[k * 2 + e] -= Math.floor(q[0] / q[1]); } }
  let fuera = 0; for (const x of U) if (x < -0.002 || x > 1.002) fuera++;
  // al centro de su base (el ventilador, colgado de su punta)
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k++) { mn[k % 3] = Math.min(mn[k % 3], P[k]); mx[k % 3] = Math.max(mx[k % 3], P[k]); }
  const c = [(mn[0] + mx[0]) / 2, nom === "ventilador" ? mx[1] : mn[1], (mn[2] + mx[2]) / 2], pos = new Float32Array(P.map((v, k) => v - c[k % 3])), at = new Float32Array(P.length / 3 * 5);
  for (let k = 0; k < P.length / 3; k++) { at.set([Q[k * 3], Q[k * 3 + 1], Q[k * 3 + 2], U[k * 2], U[k * 2 + 1]], k * 5); }
  const baja = f => S.simplifyWithAttributes(new Uint32Array(I), pos, 3, at, 5, [0.35, 0.35, 0.35, 1, 1], null, tri * 3, 0.2, f);
  let [J, err] = baja([]); if (J.length > tri * 3.6) [J, err] = baja(["Permissive"]); // los que vienen con cada cara suelta
  const [mapa, n] = S.compactMesh(J), p2 = new Float32Array(n * 3), q2 = new Int8Array(n * 3), u2 = new Uint16Array(n * 2), dim = Math.max(...pos.map(Math.abs)), x0 = cel % 4, y0 = cel >> 2;
  mapa.forEach((d, k) => { if (d === 0xffffffff) return; for (let e = 0; e < 3; e++) { p2[d * 3 + e] = pos[k * 3 + e]; q2[d * 3 + e] = Math.round(at[k * 5 + e] * 127); }
    const f = v => Math.min(1, Math.max(0, v)) * (510 / 512) + 1 / 512; u2[d * 2] = (x0 + f(U[k * 2])) / 4 * 65535; u2[d * 2 + 1] = (y0 + f(U[k * 2 + 1])) / Math.ceil(L.length / 4) * 65535; });
  const b = t => Buffer.from(t.buffer, t.byteOffset, t.byteLength).toString("base64");
  sale[nom] = { s: +dim.toFixed(5), t: [0, 1, 2].map(e => +(mx[e] - mn[e]).toFixed(3)), p: b(new Int16Array(Array.from(p2, v => Math.round(v / dim * 32767)))), n: b(q2), u: b(u2), i: b(new Uint16Array(J)) };
  console.log(nom, "de", I.length / 3, "a", J.length / 3, "tri,", n, "puntos, error", err.toFixed(4), "medidas", sale[nom].t.join(" × "), fuera ? "UV FUERA " + fuera : "");
});
const o = new URL("../../modelos/utileria.js", import.meta.url); fs.writeFileSync(o, "/* generado por tools/utileria/arma.mjs: no editar ni leer. Modelos de Poly Haven (CC0) */\nconst UTILERIA_GLB={\n" + Object.entries(sale).map(([k, v]) => k + ":" + JSON.stringify(v)).join(",\n") + "\n};\n"); console.log((fs.statSync(o).size / 1024).toFixed(0) + " KB");
