// Qué partes de cada modelo son pelo: escribe js/juego/caras-tabla.js, que lee js/juego/caras.js. Repetir al volver a hornear a alguien. Uso: node tools/caras.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({}), p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + R + '/index.html?prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  const T = await p.evaluate(async () => {
    window.requestAnimationFrame = () => 0; const r = {};
    for (const id of Object.keys(CONFIG.caras.de)) {
      await _trajeArchivo('p_' + id); const g = glbGeometry('p_' + id), G = _trajePartes(g), I = g.index.array, U = g.attributes.uv, H = g.userData.huesos, si = g.attributes.skinIndex.array, Z = new Map();
      const abre = async k => { const q = g.userData.img[k], im = await createImageBitmap(new Blob([q.bytes], { type: q.mime })), c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, w, h).data;
        return (V, j) => V.map(i => D[(Math.min(h - 1, U.getY(i) * h | 0) * w + Math.min(w - 1, U.getX(i) * w | 0)) * 4 + j]).sort((a, b) => a - b)[V.length * 0.6 | 0]; }, color = await abre(0), mat = await abre(2);
      for (const i of new Set(I)) if (/^(head|hair)$/.test(H[si[i * 4]])) { const k = G(i); (Z.get(k) || Z.set(k, []).get(k)).push(i); }
      { let n = 0; const G0 = G(0); while (G(n) === G0) n++; r[id] = [n, [], []]; } // la cabeza es la primera parte
      for (const V of Z.values()) { // el pelo: clase 6 en la gente del lore (azul 122); en PM-01, aspereza 0,5 sin metal
        if (V.length < 100) continue; const ve = mat(V, 1), az = mat(V, 2);
        if (Math.abs(az - 122) < 7 || az < 7 && Math.abs(ve - 128) < 5) { r[id][1].push(Math.min(...V)); r[id][2].push([0, 1, 2].map(j => color(V, j).toString(16).padStart(2, '0')).join('')); } }
    }
    return r;
  });
  await b.close();
  fs.writeFileSync(path.join(R, 'js/juego/caras-tabla.js'), `/* Metrorunners · js/juego/caras-tabla.js — hecho por tools/caras.js; no editar. Por persona, cuántos puntos tiene su cabeza (van primero), un punto de cada parte de su modelo que es pelo y el color de cada una. */\n"use strict";\nconst CARAS_TABLA=${JSON.stringify(T)};\n`);
  console.log(JSON.stringify(T));
})();
