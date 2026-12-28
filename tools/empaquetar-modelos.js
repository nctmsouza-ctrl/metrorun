// Empaqueta los modelos .glb de modelos/ en modelos/modelos.js (base64), para que el juego
// los cargue también abriendo index.html con doble clic (file:// no permite leer archivos con fetch).
// Los .glb quedan intactos (son los originales de Blender); lo que se comprime es solo la copia que va en modelos.js:
// malla con tools/modelos-codec.js, versiones livianas con tools/modelos-lod.js y texturas en AVIF con ffmpeg (quedan guardadas en modelos/.cache).
// Uso: npm run modelos [nombre ...]   (después de regenerar un .glb con Blender; ver tools/blender/)
// modelos/ está en .agentignore: las IA no deben leer ese archivo (son datos, no código).
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { spawnSync } = require('child_process');
const { comprime, cvmAbre, CVM } = require('./modelos-codec'), { livianas } = require('./modelos-lod'), { relleno } = require('./modelos-relleno');
const dir = path.join(__dirname, '..', 'modelos'), cache = path.join(dir, '.cache');
const CRF = [20, 22, 24];      // calidad AVIF de [color, relieve, material]: menor = mejor
const BITS = { pos: 14, normal: 9, color: 5 }; // el color por vértice solo se ve mientras cargan las texturas
const LOD_DESDE = 2500;        // triángulos desde los que un objeto lleva versiones livianas

function leeGlb(f) {
  const b = fs.readFileSync(f), l = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + l)), o = 28 + l, me = j.meshes[0], p = me.primitives[0], A = p.attributes;
  const CT = { 5120: Int8Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const acc = k => { if (k == null) return null; const a = j.accessors[k], v = j.bufferViews[a.bufferView], T = CT[a.componentType], s = o + (v.byteOffset || 0) + (a.byteOffset || 0); if (!T) throw new Error(f + ': tipo de dato que el empaquetador no conoce'); return new T(new Uint8Array(b.subarray(s, s + a.count * NC[a.type] * T.BYTES_PER_ELEMENT)).buffer); };
  if (me.primitives.length !== 1 || (j.nodes || []).some(n => n.mesh === 0 && (n.matrix || n.translation || n.rotation || n.scale))) throw new Error(f + ': se espera una sola malla sin mover');
  return { pos: acc(A.POSITION), nor: acc(A.NORMAL), uv: acc(A.TEXCOORD_0), col: acc(A.COLOR_0), si: acc(A.JOINTS_0), sw: acc(A.WEIGHTS_0), ix: acc(p.indices), min: j.accessors[A.POSITION].min, max: j.accessors[A.POSITION].max,
    huesos: j.skins && A.JOINTS_0 != null ? j.skins[0].joints.map(i => j.nodes[i].name) : null, extras: me.extras, img: (j.images || []).map(i => { const v = j.bufferViews[i.bufferView], s = o + (v.byteOffset || 0); return { mime: i.mimeType, bytes: b.subarray(s, s + v.byteLength) }; }) };
}
// ancho de una imagen JPEG o WebP
function ancho(b) {
  if (b.toString('latin1', 0, 4) === 'RIFF') { const t = b.toString('latin1', 12, 16); return t === 'VP8 ' ? b.readUInt16LE(26) & 0x3fff : t === 'VP8L' ? (b.readUInt16LE(21) & 0x3fff) + 1 : b.readUIntLE(24, 3) + 1; }
  for (let i = 2; i < b.length;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) return b.readUInt16BE(i + 7); i += 2 + b.readUInt16BE(i + 2); }
}
// clase: el azul de esta imagen dice qué material es cada punto (js/juego/gente-trama.js). Comprimida como las demás, 7 de cada 100 puntos cambiaban de material: parches lisos en la lana, pelo en los anteojos.
// Antes se limpia, porque ya venía movido (es JPEG): entre las dos clases más cercanas gana la que más abunda alrededor. Y va con el color entero
// Después manda la malla: en cada isla de la textura con un material claro, todo es ese material (el del lado se colaba por el borde). El metal chico, como un botón, queda
function clases(jpg, G) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', jpg, '-f', 'image2pipe', '-c:v', 'ppm', '-'], { maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error('ffmpeg no pudo abrir la textura de materiales');
  const b = r.stdout, [W, H] = b.toString('latin1', 3, 24).split(/\s+/).map(Number), o = b.length - W * H * 3, R = 16, P = 20.4, N = 8, w = W + 1, S = new Uint32Array(w * (H + 1) * N); // S: cuántos puntos seguros de cada clase, sumados
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = b[o + (y * W + x) * 3 + 2] / P, k = Math.round(v), c = (y + 1) * w + x + 1; for (let e = 0; e < N; e++) S[c * N + e] = S[(c - 1) * N + e] + S[(c - w) * N + e] - S[(c - w - 1) * N + e] + (e === k && Math.abs(v - k) < 0.25 ? 1 : 0); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = o + (y * W + x) * 3 + 2, v = b[p] / P; if (v >= 7) continue; const a = Math.max(0, x - R), z = Math.min(W, x + R + 1), c = Math.max(0, y - R) * w, d = Math.min(H, y + R + 1) * w, k = Math.floor(v), n = e => e > 6 ? 0 : S[(d + z) * N + e] - S[(d + a) * N + e] - S[(c + z) * N + e] + S[(c + a) * N + e]; b[p] = Math.round((v - k < 0.15 ? k : v - k > 0.85 ? k + 1 : n(k) >= n(k + 1) ? k : k + 1) * P); }
  const u = G.uv, m = u instanceof Uint16Array ? 65535 : u instanceof Uint8Array ? 255 : 1, I = G.ix, pa = Int32Array.from({ length: u.length / 2 }, (_, i) => i), raiz = i => { while (pa[i] !== i) i = pa[i] = pa[pa[i]]; return i; }, de = new Int32Array(W * H).fill(-1), voto = new Map();
  for (let t = 0; t < I.length; t += 3) { pa[raiz(I[t])] = raiz(I[t + 1]); pa[raiz(I[t + 1])] = raiz(I[t + 2]); }
  for (let t = 0; t < I.length; t += 3) { const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap(e => [u[I[t + e] * 2] / m * W, u[I[t + e] * 2 + 1] / m * H]), D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay), r = raiz(I[t]); if (Math.abs(D) < 1e-9) continue;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= Math.min(H - 1, Math.max(ay, by, cy)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(W - 1, Math.max(ax, bx, cx)); x++) { const p = ((x + .5 - ax) * (cy - ay) - (cx - ax) * (y + .5 - ay)) / D, q = ((bx - ax) * (y + .5 - ay) - (x + .5 - ax) * (by - ay)) / D; if (p >= -.05 && q >= -.05 && p + q <= 1.05) de[y * W + x] = r; } }
  for (let i = 0; i < W * H; i++) if (de[i] >= 0) { let v = voto.get(de[i]); if (!v) voto.set(de[i], v = new Uint32Array(14)); v[Math.round(b[o + i * 3 + 2] / P)]++; }
  // lo mismo por pieza entera, juntando sus costuras: las islas chicas (el aro de unos anteojos) no alcanzan a votar bien solas
  const lug = new Map(), pz = pa.slice(), cab = i => { while (pz[i] !== i) i = pz[i] = pz[pz[i]]; return i; }, vp = new Map(), elige = v => { const n = v.reduce((a, c) => a + c, 0), k = v.indexOf(Math.max(...v)); if (k < 7 && v[k] > n * 0.75) return k; const b = v.slice(0, 7); return G.voc && b.reduce((a, c) => a + c, 0) > n * 0.6 ? b.indexOf(Math.max(...b)) : -1; };   // trajes de oficio: una placa repartida entre clases va entera a la que más tiene; si no, salía con pintas
  for (let i = 0; i < pz.length; i++) { const c = G.pos[i * 3] + '_' + G.pos[i * 3 + 1] + '_' + G.pos[i * 3 + 2], q = lug.get(c); if (q === undefined) lug.set(c, i); else pz[cab(i)] = cab(q); }
  for (const [r, v] of voto) { const c = cab(r), t = vp.get(c); if (t) v.forEach((x, e) => t[e] += x); else vp.set(c, v.slice()); }
  for (const [r, v] of voto) { const k = elige(vp.get(cab(r))); voto.set(r, k >= 0 ? k : elige(v)); }
  for (let v = 0; v < 3; v++) { const s = de.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (s[i] < 0) for (const j of [i - 1, i + 1, i - W, i + W]) if (s[j] >= 0) { de[i] = s[j]; break; } } } // un borde de 3 puntos: ahí mezcla la tarjeta
  for (let i = 0; i < W * H; i++) { const k = de[i] < 0 ? -1 : voto.get(de[i]), p = o + i * 3 + 2; if (k >= 0 && b[p] < 7 * P) b[p] = Math.round(k * P); }
  fs.writeFileSync(jpg, b);
}
function avif(im, k, crf = CRF[k], clase = false) {
  const h = crypto.createHash('sha1').update(im.bytes).update('v1-' + crf + (clase ? '-clase4' + (clase.voc ? 'w' : '') : '')).update(clase ? clase.uv : '').digest('hex'), f = path.join(cache, h + '.avif');
  if (!fs.existsSync(f)) {
    fs.mkdirSync(cache, { recursive: true });
    const t = path.join(os.tmpdir(), h + (({ 'image/webp': '.webp', 'image/png': '.png' })[im.mime] || '.jpg')); fs.writeFileSync(t, im.bytes); if (clase) clases(t, clase);
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...(clase ? ['-f', 'image2pipe', '-c:v', 'ppm'] : []), '-i', t, '-vf', 'scale=out_color_matrix=bt601:out_range=pc:flags=accurate_rnd+full_chroma_int+lanczos,format=' + (clase ? 'yuv444p' : 'yuv420p'), '-c:v', 'libaom-av1', '-still-picture', '1', '-cpu-used', '3', '-crf', String(crf), '-b:v', '0',
      '-color_range', 'pc', '-colorspace', 'smpte170m', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', f]);
    fs.unlinkSync(t); if (r.status !== 0) { fs.rmSync(f, { force: true }); throw new Error('ffmpeg no pudo pasar una textura a AVIF: ' + (r.error ? r.error.message : r.stderr)); }
  }
  const b = fs.readFileSync(f); return clase || b.length < im.bytes.length ? { mime: 'image/avif', bytes: b } : im; // limpia, va aunque pese más: la original tiene los materiales mezclados
}

// afina: {tri, error, crf} alivia la copia empaquetada (el .glb no se toca): limpia lo que ningún triángulo usa de cada textura (modelos-relleno.js), le da otra calidad AVIF
// a cada una y junta los triángulos que no se distinguen, sin correr nunca la superficie más que error (fracción del largo del modelo)
function menos(G, tri, error, giro = 5) {
  const n = G.pos.length / 3, ids = new Map(), P = [], wp = new Int32Array(n), q = [0, 1, 2].map(k => (G.max[k] - G.min[k]) / 65535);
  for (let i = 0; i < n; i++) { const p = [G.pos[i * 3], G.pos[i * 3 + 1], G.pos[i * 3 + 2]], c = p.join(); if (!ids.has(c)) { ids.set(c, ids.size); P.push(...p); } wp[i] = ids.get(c); }
  const T = livianas({ wp, P, q, np: ids.size, T: G.ix, U: G.uv, nor: G.nor, giro: Math.cos(giro * Math.PI / 180) }, [[tri, error]], () => 0)[0].T, va = new Map(), ix = Uint32Array.from(T, v => va.has(v) ? va.get(v) : (va.set(v, va.size), va.size - 1)), de = [...va.keys()];
  const saca = (A, z) => A && A.constructor.from({ length: de.length * z }, (_, i) => A[de[i / z | 0] * z + i % z]);
  return { ...G, ix, junta: Uint32Array.from(T), pos: saca(G.pos, 3), nor: saca(G.nor, 3), uv: saca(G.uv, 2), col: saca(G.col, 4), si: saca(G.si, 4), sw: saca(G.sw, 4) };
}

// textura sin el relleno del horno, como PNG
function limpia(im, G, listas) {
  const h = crypto.createHash('sha1').update(im.bytes).update(G.uv); listas.forEach(l => h.update(l)); const f = path.join(cache, h.digest('hex') + '.png');
  if (!fs.existsSync(f)) {
    fs.mkdirSync(cache, { recursive: true }); const t = f + '.origen'; fs.writeFileSync(t, im.bytes); const corre = (a, o) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 1e9, ...o }); if (r.status !== 0) throw new Error('ffmpeg no pudo limpiar una textura: ' + (r.error ? r.error.message : r.stderr)); return r.stdout; };
    const px = corre(['-i', t, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']), w = ancho(im.bytes); corre(['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', w + 'x' + px.length / 3 / w, '-i', '-', f], { input: relleno(px, w, px.length / 3 / w, G.uv, listas).px }); fs.unlinkSync(t);
  }
  return { mime: 'image/png', bytes: fs.readFileSync(f) };
}

function empaca(nombre, carpeta = dir, liviano = /^(p_|prop_|mano_)/.test(nombre), afina = {}) {
  let G = leeGlb(path.join(carpeta, nombre + '.glb')), imgs = G.img; const G0 = G; if (afina.tri) G = menos(G, afina.tri, afina.error, afina.giro);
  if (afina.crf) imgs = imgs.map(im => limpia(im, G0, [G0.ix, ...(afina.tri ? [G.junta] : [])]));
  G.voc = afina.voc;
  const n = G.pos.length / 3, img = imgs.map((im, k) => avif(im, k, afina.crf?.[k], k === 2 && afina.clase && G)), mP = (1 << BITS.pos) - 1, q = [0, 1, 2].map(k => (G.max[k] - G.min[k]) / mP);
  const bu = G.img.length ? Math.ceil(Math.log2(Math.max(...G.img.map(i => ancho(i.bytes))))) + 2 : 12, bk = G.img.length >= 3 ? BITS.color : 8, mU = (1 << bu) - 1, mK = (1 << bk) - 1;
  const M = { wp: new Int32Array(n), U: Array.from(G.uv, x => Math.round(x * mU / 65535)), N: new Int32Array(n * 2), K: Array.from(G.col, x => Math.round(x * mK / 255)), Si: G.si, Sw: G.sw, q, bn: BITS.normal, bj: G.huesos?.length > 128 ? 8 : G.huesos?.length > 64 ? 7 : 6, lods: [] }, ids = new Map(), P = [], o = [0, 0];
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map(k => Math.round(G.pos[i * 3 + k] * mP / 65535)), c = p.join(); if (!ids.has(c)) { ids.set(c, ids.size); P.push(...p); } M.wp[i] = ids.get(c);
    CVM.oct(G.nor[i * 3], G.nor[i * 3 + 1], G.nor[i * 3 + 2], (1 << BITS.normal) - 1, o); M.N[i * 2] = o[0]; M.N[i * 2 + 1] = o[1]; }
  M.P = P; M.np = ids.size; M.T = G.ix;
  const ex = G.extras || {}, nt = G.ix.length / 3, corte = ex.izq || ex.cristal; M.cortes = corte && corte / 3 < nt ? [corte / 3] : [];
  // hacia qué lado gira la textura respecto de la malla (igual en casi todos los triángulos)
  let s = 0; for (let t = 0; t < nt; t++) { const [a, b, c] = [0, 1, 2].map(i => G.ix[t * 3 + i]), x = (i, j, k) => M.U[i * 2 + k] - M.U[j * 2 + k]; s += Math.sign(x(b, a, 0) * x(c, a, 1) - x(b, a, 1) * x(c, a, 0)); } M.sg = s < 0 ? -1 : 1;
  // versiones livianas: personajes, sus manos y objetos; las armas siempre se ven de cerca
  if (liviano && nt >= LOD_DESDE) for (const l of livianas(M, [[0.4, 0.004], [0.2, 0.01]].map(([k, c]) => [Math.round(nt * k), c]), t => M.cortes.length && t >= M.cortes[0] ? 1 : 0))
    { const nc = M.cortes.length ? l.tris.filter(t => t < M.cortes[0]).length : 0; M.lods.push({ T: l.T, cortes: nc ? [nc] : [], cristal: M.cortes.length ? nc * 3 : undefined }); }
  const r = [0, 1].map(c => comprime(M, c)), cara = r[1].bytes.length < r[0].bytes.length ? 1 : 0, R = r[cara];
  const J = { p: R.np, w: R.nw, t: nt, min: G.min, paso: q, bu, bn: BITS.normal, bk, sg: M.sg, cara, huesos: G.huesos || undefined, extras: G.extras, lods: M.lods.length ? M.lods.map(l => ({ t: l.T.length / 3, cristal: l.cristal })) : undefined, img: img.map(i => [i.mime, i.bytes.length]) };
  const j = Buffer.from(JSON.stringify(J)), c = Buffer.alloc(8); c.writeUInt32LE(j.length, 0); c.writeUInt32LE(R.bytes.length, 4);
  const sale = Buffer.concat([c, j, R.bytes, ...img.map(i => i.bytes)]);
  comprueba(nombre, G, cvmAbre(new Uint8Array(sale)), M);
  return { sale, orden: R.orden, malla: R.bytes.length, img: img.reduce((a, i) => a + i.bytes.length, 0), nt, lods: M.lods.map(l => l.T.length / 3) };
}
// ida y vuelta: cada triángulo original tiene que volver, con sus esquinas en el mismo lugar, textura, normal y huesos (dentro del redondeo)
function comprueba(nombre, G, D, M) {
  const firma = (P, U, S, W, ix, t) => { const e = [0, 1, 2].map(i => { const v = ix[t * 3 + i]; return [P(v), U(v), S ? [0, 1, 2, 3].map(k => S[v * 4 + k] + ':' + W[v * 4 + k]).join() : ''].join('|'); }); return [0, 1, 2].map(m => e[m] + e[(m + 1) % 3] + e[(m + 2) % 3]).sort()[0]; }; // la menor de las tres vueltas: un triángulo con dos esquinas iguales puede volver empezando por la otra
  const mU = (1 << D.J.bu) - 1, pd = v => [0, 1, 2].map(k => Math.round((D.pos[v * 3 + k] - D.J.min[k]) / D.J.paso[k] || 0)).join(), ud = v => [0, 1].map(k => Math.round(D.uv[v * 2 + k] * mU / 65535)).join();
  const nt = G.ix.length / 3, corte = M.cortes[0] || nt, hay = [new Map(), new Map()];
  for (let t = 0; t < nt; t++) { const f = firma(v => [0, 1, 2].map(k => M.P[M.wp[v] * 3 + k]).join(), v => M.U[v * 2] + ',' + M.U[v * 2 + 1], G.si, G.sw, G.ix, t), h = hay[t < corte ? 0 : 1]; h.set(f, (h.get(f) || 0) + 1); }
  if (D.ix.length !== G.ix.length) throw new Error(nombre + ': cambió la cantidad de triángulos');
  for (let t = 0; t < nt; t++) { const f = firma(pd, ud, D.si, D.sw, D.ix, t), h = hay[t < corte ? 0 : 1], k = h.get(f); if (!k) throw new Error(nombre + ': el triángulo ' + t + ' no volvió igual'); h.set(f, k - 1); }
  M.lods.forEach((l, i) => { if (D.lods[i].ix.length !== l.T.length || D.lods[i].ix.some(v => v >= D.J.w)) throw new Error(nombre + ': versión liviana dañada'); });
}

module.exports = { empaca, avif }; // los trajes usan lo mismo: tools/empaquetar-trajes.js
if (require.main === module) {
// sus .glb siguen en modelos/, pero ningún archivo del juego los nombra: no se mandan. Para usar uno, sacarlo de aquí
const SIN_USO = new Set(['clima', 'demoledor', 'despensa', 'hidroponia', 'mesavet', 'monticulo', 'vajilla'].map(n => 'prop_' + n + '.glb'));
const glbs = fs.readdirSync(dir).filter(f => f.endsWith('.glb') && !SIN_USO.has(f)).sort(), suma = { malla: 0, img: 0 };
let out = '/* generado por tools/empaquetar-modelos.js: no editar ni leer (datos base64) */\nwindow.MODELOS_GLB={\n';
// con nombres (npm run modelos mano_piel): solo esos; los demás conservan su línea
const solo = process.argv.slice(2).filter(a => !a.startsWith('-')), antes = solo.length ? new Map(fs.readFileSync(path.join(dir, 'modelos.js'), 'utf8').split('\n').filter(l => /^"\w+":"/.test(l)).map(l => [l.slice(1, l.indexOf('"', 1)), l])) : null;
for (const f of glbs) {
  const n = f.replace(/\.glb$/, ''); if (antes && !solo.includes(n) && antes.has(n)) { out += antes.get(n) + '\n'; continue; }
  const r = empaca(n); suma.malla += r.malla; suma.img += r.img;
  if (process.argv.includes('-v')) console.log(n, 'malla ' + r.malla, 'texturas ' + r.img, 'triángulos ' + r.nt, r.lods.join('/'));
  out += JSON.stringify(n) + ':"' + r.sale.toString('base64') + '",\n';
}
out += '};\n';
fs.writeFileSync(path.join(dir, 'modelos.js'), out);
console.log('modelos/modelos.js · ' + glbs.length + ' modelos · ' + (Buffer.byteLength(out) / 1024).toFixed(0) + ' KB (mallas ' + (suma.malla / 1024 | 0) + ' KB, texturas ' + (suma.img / 1024 | 0) + ' KB)');
}
