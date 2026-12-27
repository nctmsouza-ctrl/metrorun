// Hace modelos/bestias/porton-lejos.bin: El Portón dormido en el techo del Templo, en una figura liviana para verlo desde cualquier parte de Maipú (js/juego/bestia-lejos.js).
// Toma el modelo de verdad en su postura de dormir, le pega el color a cada punto y lo simplifica. Hay que repetirlo si cambia el modelo o BES_ALTO.
// Uso: con el juego servido en una dirección, y meshoptimizer instalado aparte (npm i meshoptimizer en otra carpeta):
//   MESHOPT=/ruta/node_modules/meshoptimizer node tools/bestia-lejos.js http://127.0.0.1:3000 [triángulos]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , BASE = 'http://127.0.0.1:3000', TRI = '9000'] = process.argv;
(async () => {
  const { MeshoptSimplifier: M } = await import(path.join(process.env.MESHOPT || 'meshoptimizer', 'index.js')); await M.ready;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultTimeout(180000);
  await p.goto(BASE + '/index.html?solo&prueba=real&intro=no&mision=senal'); await p.waitForFunction(() => window.__cv);
  await p.evaluate(() => { setQuality('bajo'); setRes(160, 90); document.querySelector('#irSolo').click(); }); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#eligeEntrar').click());
  await p.waitForFunction(() => started && BESM.porton && BESM.porton.V && BESM.porton.V.duerme && BESM.porton.V.t > 3);
  await p.evaluate(() => { paused = true; const e = enemies.find(e => e.jx === 'porton'), P = e.bes.P, V = BESM.porton.V; P.g = null; P.b.suelta(); P._echa({}, 1.5); P.cabY = 0; for (let i = 0; i < 300; i++) { P.cuadro(1 / 30); besLocal(e); V.mueve(1 / 30); } }); // echado, como descansa entre una cosa y otra
  const n = await p.evaluate(() => {
    const V = BESM.porton.V, v = new THREE.Vector3(), P = [], C = [], I = [], M = []; V.m.gr.updateMatrixWorld(true);
    const lee = t => { const c = document.createElement('canvas'), w = c.width = 1024, h = c.height = 1024, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0, w, h); return { d: x.getImageData(0, 0, w, h).data, w, h }; }, hecho = new Map();
    // cuánto lo mueve la cabeza (0 a 1) y cuánto el cuerpo: las manos y los pies quedan donde están
    const pesa = n => /^(cabeza|hoja|rostro|crin)/.test(n) ? [1, 1] : /^cuello/.test(n) ? [[.25, .55, .8][n[6]], 1] : /^[RL][DT]/.test(n) ? [0, /[0h]$/.test(n) && !/d/.test(n) ? .75 : /[1c]$/.test(n) && !/d/.test(n) ? .35 : 0] : [0, 1], hu = V.m.mallas[0].skeleton.bones.map(b => pesa(b.name));
    const lin = q => { q /= 255; return q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4; };
    for (const o of V.m.mallas) {
      if (o.name.startsWith('bes_luz_')) continue; const g = o.geometry, a = g.attributes, m0 = P.length / 3, m = o.material.map; if (m && !hecho.has(m)) hecho.set(m, lee(m)); const T = hecho.get(m);
      for (let i = 0; i < a.position.count; i++) {
        v.fromBufferAttribute(a.position, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); P.push(v.x - BES_ALTO.x, v.y, v.z - BES_ALTO.z);
        { let c = 0, b = 0; for (let k = 0; k < 4; k++) { const w = a.skinWeight.getComponent(i, k), q = hu[a.skinIndex.getComponent(i, k)]; c += w * q[0]; b += w * q[1]; } M.push(c, b); }
        if (T) { const u = a.uv.getX(i), w = a.uv.getY(i), k = ((Math.min(T.h - 1, (w - Math.floor(w)) * T.h) | 0) * T.w + (Math.min(T.w - 1, (u - Math.floor(u)) * T.w) | 0)) * 4; C.push(lin(T.d[k]), lin(T.d[k + 1]), lin(T.d[k + 2])); } else C.push(0.1, 0.07, 0.05);
      }
      const x = g.index.array; for (let i = 0; i < x.length; i++) I.push(x[i] + m0);
    }
    window._B = [new Float32Array(P), new Float32Array(C), new Uint32Array(I), new Float32Array(M)].map(a => new Uint8Array(a.buffer)); return _B.map(a => a.length);
  });
  const trae = async k => { const L = []; for (let o = 0; o < n[k]; o += 3e6) L.push(Buffer.from(await p.evaluate(([k, o]) => { const u = _B[k].subarray(o, o + 3e6); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, [k, o]), 'base64')); const B = Buffer.concat(L); return B.buffer.slice(B.byteOffset, B.byteOffset + B.length); };
  const P = new Float32Array(await trae(0)), C = new Float32Array(await trae(1)), I = new Uint32Array(await trae(2)), W = new Float32Array(await trae(3)); await b.close();
  // junta los puntos que caen en el mismo lugar (las costuras del dibujo), con el color promedio
  const q = 0.02, mapa = new Map(), R = new Uint32Array(P.length / 3), p2 = [], c2 = [], ve = [], w2 = [];
  for (let i = 0; i < R.length; i++) { const k = Math.round(P[i * 3] / q) + ',' + Math.round(P[i * 3 + 1] / q) + ',' + Math.round(P[i * 3 + 2] / q); let j = mapa.get(k); if (j === undefined) { j = ve.length; mapa.set(k, j); p2.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); c2.push(0, 0, 0); ve.push(0); w2.push(W[i * 2], W[i * 2 + 1]); } for (let c = 0; c < 3; c++) c2[j * 3 + c] += C[i * 3 + c]; ve[j]++; R[i] = j; }
  for (let j = 0; j < ve.length; j++) for (let c = 0; c < 3; c++) c2[j * 3 + c] /= ve[j];
  const i2 = []; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [R[I[t]], R[I[t + 1]], R[I[t + 2]]]; if (a !== b && b !== c && a !== c) i2.push(a, b, c); }
  const pos = new Float32Array(p2), col = new Float32Array(c2); let [S, err] = M.simplifyWithAttributes(new Uint32Array(i2), pos, 3, col, 3, [0.4, 0.4, 0.4], null, TRI * 3, 0.05, ['Prune']);
  if (S.length > TRI * 3 * 1.15) { const [s2, e2] = M.simplifySloppy(S, pos, 3, null, TRI * 3, 0.05); console.log('atajo grueso', S.length / 3, e2); S = s2; }
  const N = new Float32Array(pos.length); for (let t = 0; t < S.length; t += 3) { const [a, b, c] = [S[t] * 3, S[t + 1] * 3, S[t + 2] * 3], u = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), w = [0, 1, 2].map(k => pos[c + k] - pos[a + k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v + k] += n[k]; }
  const usa = new Map(), orden = []; const X = Uint16Array.from(S, i => { if (!usa.has(i)) { usa.set(i, orden.length); orden.push(i); } return usa.get(i); }), n1 = orden.length; if (n1 > 65535) throw Error('muchos puntos');
  // cabecera: cuántos puntos y cuántos índices, y de cada eje el mínimo y el paso. Después puntos (u16), índices (u16), normales (i8), color (u8) y cuánto lo mueven la cabeza y el cuerpo (u8, u8)
  const min = [0, 1, 2].map(k => Math.min(...orden.map(i => pos[i * 3 + k]))), paso = [0, 1, 2].map(k => (Math.max(...orden.map(i => pos[i * 3 + k])) - min[k]) / 65535);
  const po = new Uint16Array(n1 * 3), no = new Int8Array(n1 * 3), co = new Uint8Array(n1 * 3), mu = new Uint8Array(n1 * 2); orden.forEach((i, j) => { for (let k = 0; k < 2; k++) mu[j * 2 + k] = Math.round(Math.min(1, w2[i * 2 + k]) * 255); const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) { po[j * 3 + k] = Math.round((pos[i * 3 + k] - min[k]) / paso[k]); no[j * 3 + k] = Math.round(N[i * 3 + k] / l * 127); co[j * 3 + k] = Math.round(Math.sqrt(col[i * 3 + k]) * 255); } });
  const cab = Buffer.alloc(32); cab.writeUInt32LE(n1, 0); cab.writeUInt32LE(X.length, 4); [...min, ...paso].forEach((v, i) => cab.writeFloatLE(v, 8 + i * 4));
  const sal = Buffer.concat([cab, ...[po, X, no, co, mu].map(a => Buffer.from(a.buffer))]); fs.writeFileSync(path.join(__dirname, '../modelos/bestias/porton-lejos.bin'), sal);
  console.log({ antes: i2.length / 3, triangulos: X.length / 3, puntos: n1, error: err, KB: Math.round(sal.length / 1024), min, max: min.map((m, k) => m + paso[k] * 65535) });
})().catch(e => { console.error(e); process.exit(1); });
