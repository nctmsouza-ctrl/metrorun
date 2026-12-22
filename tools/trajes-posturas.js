// Posturas de los trajes para medir qué atraviesa la ropa: viste cada cuerpo en el juego de verdad (?prueba, sin dibujar) y anota dónde queda cada vértice en 21 posturas.
// Lo usa tools/trajes-tapado.py. Uso: node tools/trajes-posturas.js <carpeta de salida> [--con] vocación...   (NIV=4 solo ese nivel · --con: con lo tapado ya aplicado, para comprobar)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), CON = process.argv.includes('--con'), [S, ...V] = process.argv.slice(2).filter(a => a !== '--con');
(async () => { const b = await chromium.launch({});
 const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (/traje|cuerpo/i.test(m.text()) && m.type() != 'log') console.log(m.text().slice(0, 300)); });
 await p.goto('file://' + R + '/index.html?prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
 await p.evaluate(con => { TRAJE.crudo = !con; window.b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  window.piel = m => { m.skeleton.update(); const g = m.geometry, P = g.attributes.position.array, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, n = P.length / 3, B = m.skeleton.boneMatrices, o = new Float32Array(n * 3), t = W instanceof Uint8Array ? 255 : W instanceof Uint16Array ? 65535 : 1;
   for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let X = 0, Y = 0, Z = 0, s = 0; for (let k = 0; k < 4; k++) { const w = W[i * 4 + k]; if (!w) continue; s += w; const e = I[i * 4 + k] * 16; X += w * (B[e] * x + B[e + 4] * y + B[e + 8] * z + B[e + 12]); Y += w * (B[e + 1] * x + B[e + 5] * y + B[e + 9] * z + B[e + 13]); Z += w * (B[e + 2] * x + B[e + 6] * y + B[e + 10] * z + B[e + 14]); } o[i * 3] = X / s; o[i * 3 + 1] = Y / s; o[i * 3 + 2] = Z / s; } return o; }; }, CON);
 for (const v of V) for (const n of (process.env.NIV || '1234')) { const r = await p.evaluate(async ([v, n]) => {
   const out = [], nom = [], e = new THREE.Scene(), arma = armasDe(v)[0]; let c, t, K;
   const toma = q => { K.player.updateMatrixWorld(true); const M = K.player.matrixWorld.clone().invert(), f = a => { const w = new THREE.Vector3(); for (let i = 0; i < a.length; i += 3) { w.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(M); a[i] = w.x; a[i + 1] = w.y; a[i + 2] = w.z; } return a; }; out.push(b64(f(piel(c))), b64(f(piel(t)))); nom.push(q); };
   const nuevo = async () => { K = iniciarPose(crearCuerpo(v)); await trajePone(K, n); [c, t] = K.piel; e.add(K.player); };
   await nuevo(); // reposo de modelo
   out.push(b64(new Float32Array(c.geometry.attributes.position.array)), b64(new Float32Array(t.geometry.attributes.position.array))); nom.push('modelo');
   const T = [['reposo', { q: 90 }], ['apunta', { q: 90, ap: 1 }], ['camina', { vel: 3, q: 80, mas: [14] }], ['trote', { vel: 7, q: 80, mas: [8, 8, 8] }], ['sprint', { vel: 10, sp: 1, q: 80, mas: [7, 7, 7] }], ['apuntaanda', { vel: 3, ap: 1, q: 80, mas: [14] }], ['salto', { vel: 7, q: 70, aire: 1 }], ['desliza', { vel: 9, q: 60, sl: 1 }], ['cae', { q: 60, sq: 1 }], ['sigilo', { vel: 2, q: 80, sig: 1, mas: [14] }]];
   for (const [q, o] of T) { await nuevo(); vestirArma(K, o.vel && q != 'apuntaanda' ? 'pistol' : arma); const s = nuevoEstado(), vel = o.vel || 0; Object.assign(s, { onGround: true, face: 0, pface: 0, x: 0, y: 0, z: 0, vz: -vel, phv: vel, sprinting: !!o.sp });
     const paso = () => { if (o.ap) s.aimT = 1; if (o.sq) s.sq = 0.72; if (o.sig) s.sigilo = true; s.z -= vel / 60; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: vel ? 1 : 0 }, s, false); };
     for (let k = 0; k < o.q; k++) { if (o.aire && k > o.q - 14) { s.onGround = false; s.vy = 4; s.y += 0.06; } if (o.sl && k > o.q - 25) s.sliding = true; paso(); } toma(q);
     (o.mas || []).forEach((m, i) => { for (let k = 0; k < m; k++) paso(); toma(q + (i + 2)); }); e.remove(K.player); }
   const H = c.geometry.userData.huesos, dom = g => { const I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, o = new Uint8Array(I.length / 4); for (let i = 0; i < o.length; i++) { let m = 0; for (let k = 1; k < 4; k++) if (W[i * 4 + k] > W[i * 4 + m]) m = k; o[i] = I[i * 4 + m]; } return o; };
   return { nom, out, ic: b64(new Uint32Array(c.geometry.index.array)), it: b64(new Uint32Array(t.geometry.index.array)), hc: H, ht: t.geometry.userData.huesos, dc: b64(dom(c.geometry)), dt: b64(dom(t.geometry)), cristal: c.geometry.userData.extras.cristal ?? null, uvc: b64(new Uint16Array(c.geometry.attributes.uv.array)), uvt: b64(new Uint16Array(t.geometry.attributes.uv.array)) };
  }, [v, +n]); fs.writeFileSync(path.join(S, v + n + '.json'), JSON.stringify(r)); console.log(v, n, r.nom.length); }
 await b.close(); })();
