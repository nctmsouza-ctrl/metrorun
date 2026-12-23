// Dónde están los ojos: mide en los modelos ya cargados por el juego el centro, el radio y hacia dónde mira cada ojo de las Pesadillas, y el color del párpado de cada persona.
// Escribe js/juego/ojos-tabla.js, que lee js/juego/piel-ojos.js. Repetir al cambiar una cabeza. Uso: node tools/ojos.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({}), p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + R + '/index.html?prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  const r = await p.evaluate(async () => {
    window.requestAnimationFrame = () => 0;
    // las cabezas miran a -z; en la camilla cada una va girada (tools/blender/pesadillas/camilla.py, cabezas)
    const FRENTE = { camilla: [[0, 0.1, -0.995], [0, 0.296, 0.955], [0, 0.05, -0.999]] }, A = new THREE.Vector3(), redondo = (a, n) => a.map(x => +x.toFixed(n));
    const criaturas = {}, piel = {};
    for (const k of Object.keys(CONFIG.ojos.criaturas)) {
      await _trajeArchivo('t_p_' + k); const g = glbGeometry('t_p_' + k), P = g.attributes.position, I = g.index.array, H = g.userData.huesos, G = _trajePartes(g), Z = new Map(), si = g.attributes.skinIndex.array, L = criaturas[k] = [];
      for (const i of new Set(I)) { const q = G(i); (Z.get(q) || Z.set(q, []).get(q)).push(i); }
      for (const V of Z.values()) {
        const h = H[si[V[0] * 4]]; if (!/^x_c\d/.test(h) || V.length < 50 || V.length > 110) continue;
        const bx = new THREE.Box3(); for (const i of V) bx.expandByPoint(A.fromBufferAttribute(P, i)); const t = bx.getSize(new THREE.Vector3()), c = bx.getCenter(new THREE.Vector3()), ra = (t.x + t.y + t.z) / 6;
        if (Math.max(t.x, t.y, t.z) > 1.25 * Math.min(t.x, t.y, t.z) || ra < 0.009 || ra > 0.026) continue;
        const f = FRENTE[k]?.[+h.slice(3)] || [0, 0, -1]; L.push([+h.slice(3), ...redondo(c.toArray(), 4), +ra.toFixed(4), ...f]);
      }
      L.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    }
    const lee = t => { const c = document.createElement('canvas'), w = c.width = t.image.width, h = c.height = t.image.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0); const d = x.getImageData(0, 0, w, h).data; return (u, v) => { const q = (Math.min(h - 1, v * h | 0) * w + Math.min(w - 1, u * w | 0)) * 4; return [d[q], d[q + 1], d[q + 2]]; }; };
    for (const id of Object.keys(CONFIG.ojos.gente)) {
      await trajeCarga(id, 1); const g = TRAJE.geo[trajeClave(id, 1)], P = g.attributes.position, U = g.attributes.uv, I = g.index.array, T = lee(g.userData.tex[0]), M = lee(g.userData.tex[2]), o = ojosLugar(id), S = [];
      for (const s of [-1, 1]) for (const [dx, dy] of [[-0.006, -0.0125], [0, -0.0135], [0.006, -0.0125], [0.012, -0.011], [-0.004, 0.0125], [0.004, 0.0125]]) {
        const x = s * (o.x + dx * o.cab), y = o.y + dy * o.cab; let me = null;
        for (let i = 0; i < I.length; i += 3) { const a = I[i], c = I[i + 1], d = I[i + 2], x0 = P.getX(d), y0 = P.getY(d), ax = P.getX(a) - x0, ay = P.getY(a) - y0, bx = P.getX(c) - x0, by = P.getY(c) - y0, D = ax * by - bx * ay; if (Math.abs(D) < 1e-14) continue;
          const u = ((x - x0) * by - bx * (y - y0)) / D, v = (ax * (y - y0) - (x - x0) * ay) / D, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue;
          const z = u * P.getZ(a) + v * P.getZ(c) + w * P.getZ(d), q = [u * U.getX(a) + v * U.getX(c) + w * U.getX(d), u * U.getY(a) + v * U.getY(c) + w * U.getY(d)], m = M(...q); if (z > -0.02 || !(Math.abs(m[2] - 80) < 9 || m[1] > 135 && m[1] < 160 && m[2] < 8)) continue; if (!me || z < me[0]) me = [z, T(...q)]; }
        if (me) S.push(me[1]); }
      piel[id] = S.length < 4 ? null : [0, 1, 2].map(c => S.map(q => q[c]).sort((a, b) => a - b)[S.length >> 1]).map(x => x.toString(16).padStart(2, '0')).join('');
    }
    return { criaturas, piel };
  });
  await b.close();
  const filas = Object.entries(r.criaturas).map(([k, L]) => ` ${k}:${JSON.stringify(L)}`).join(',\n');
  fs.writeFileSync(path.join(R, 'js/juego/ojos-tabla.js'), `/* Metrorunners · js/juego/ojos-tabla.js — hecho por tools/ojos.js; no editar. criaturas: por ojo, [cabeza, centro x, y, z, radio, hacia dónde da x, y, z] en la postura de armado; piel: color del párpado de cada persona. */
"use strict";
const OJOS_TABLA={criaturas:{\n${filas}},\n piel:${JSON.stringify(r.piel)}};\n`);
  for (const [k, L] of Object.entries(r.criaturas)) { console.log(k, L.length); L.forEach(q => console.log('  ', q.join(' '))); } console.log(JSON.stringify(r.piel));
})();
