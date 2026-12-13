// Saca de un .glb los triángulos sin área (dos esquinas en el mismo punto una vez comprimido): el empaquetador de modelos no los acepta.
// Uso: node tools/blender/jefes/limpiar.js modelos/trajes/t_ingeniero_ariete.glb   (después de ariete.py y antes de npm run trajes ariete)
const fs = require('fs'), f = process.argv[2], b = fs.readFileSync(f), l = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + l)), o = 28 + l;
const p = j.meshes[0].primitives[0], A = k => { const a = j.accessors[k], v = j.bufferViews[a.bufferView]; return { a, s: o + (v.byteOffset || 0) + (a.byteOffset || 0) }; };
const P = A(p.attributes.POSITION), I = A(p.indices), T = I.a.componentType === 5125 ? 4 : 2, lee = i => T === 4 ? b.readUInt32LE(I.s + i * 4) : b.readUInt16LE(I.s + i * 2);
const pos = v => [0, 1, 2].map(k => Math.round(b.readUInt16LE(P.s + v * (j.bufferViews[P.a.bufferView].byteStride || 6) + k * 2) * 16383 / 65535)).join();
let n = 0; const antes = I.a.count;
for (let i = 0; i < antes; i += 3) { const v = [lee(i), lee(i + 1), lee(i + 2)], q = v.map(pos); if (q[0] === q[1] || q[1] === q[2] || q[0] === q[2]) continue; for (const x of v) { T === 4 ? b.writeUInt32LE(x, I.s + n * 4) : b.writeUInt16LE(x, I.s + n * 2); n++; } }
I.a.count = n; let s = Buffer.from(JSON.stringify(j)); s = Buffer.concat([s, Buffer.alloc((4 - s.length % 4) % 4, 32)]);
const r = b.subarray(20 + l), h = Buffer.from(b.subarray(0, 20)); h.writeUInt32LE(20 + s.length + r.length, 8); h.writeUInt32LE(s.length, 12); fs.writeFileSync(f, Buffer.concat([h, s, r]));
console.log('triángulos', antes / 3, '->', n / 3);
