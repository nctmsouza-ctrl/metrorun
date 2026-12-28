/* El pasto con altura (js/mundo/pasto.js) crece solo donde el suelo es de pasto, nunca sobre un sendero, dentro de un muro ni bajo techo. Sin navegador. Uso: node tests/pasto.js */
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path");
const cajas = [{ x0: 8, x1: 10, z0: 0, z1: 12, y0: 3, y1: 3.2 }, { x0: 0, x1: 12, z0: 11, z1: 12, y0: 0, y1: 2 }]; // techo y muro
const mulberry = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const piso = (name, x0, x1, z0, z1, y, col) => ({ name, material: {}, geometry: { index: { array: [0, 1, 2, 0, 2, 3] }, attributes: { position: { array: [x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0] }, color: { array: [...col, ...col, ...col, ...col] } } } });
const c = vm.createContext({ console, Math, Map, SIN_DIBUJO: false, CONFIG: { mundo: { pasto: { cada: 0.2, lejos: 30, cuadro: 12, claro: 1.15 } } }, aRand: mulberry, qBoxes: () => cajas, lerp: (a, b, t) => a + (b - a) * t, clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
  BATM: [piso("G", 0, 12, 0, 12, 0.1, [0.36, 0.42, 0.23]), piso("G", 24, 36, 0, 12, 0.1, [0.5, 0.35, 0.2])], ALODM: [piso("", 3, 5, 0, 12, 0.12, [1, 1, 1])] });
const lee = n => fs.readFileSync(path.join(__dirname, "../js/mundo/" + n), "utf8");
vm.runInContext(lee("matas.js") + lee("pasto.js").replace('"use strict";', "") + ";CAIDO_SOBRE.push([1.5,6,1,0,1,1]);this.P={PASTO,pastoPrepara,pastoPlanta,pastoEn,pastoK,PASTO_MAX};", c);
const { PASTO, pastoPrepara, pastoPlanta, pastoEn, pastoK, PASTO_MAX } = c.P, fallas = [], ve = (k, t) => { if (!k) fallas.push(t); };
pastoPrepara();
const at = n => ({ array: new Float32Array(PASTO_MAX * n), itemSize: n, clearUpdateRanges() {}, addUpdateRange() {} }), o = { instanceMatrix: at(16), instanceColor: at(3), geometry: { attributes: { aCel: at(2) } }, boundingSphere: { center: { set() {} }, radius: 0 } };
pastoPlanta(0, 0, o);
ve(o.count > 200, "crecen matas en el prado"); ve(!PASTO.T.has(pastoK(2, 0)), "la tierra café no cuenta como prado");
let bajoPano = 0, sendero = 0, techo = 0, muro = 0, alto = 0;
for (let i = 0; i < o.count; i++) { const M = o.instanceMatrix.array, x = M[i * 16 + 12], y = M[i * 16 + 13], z = M[i * 16 + 14]; if (Math.abs(x - 1.5) < 1 && Math.abs(z - 6) < 1) bajoPano++; if (x > 3 && x < 5) sendero++; if (x > 8 && x < 10) techo++; if (z > 11) muro++; if (Math.abs(y - 0.1) > 1e-4) alto++; }
ve(!bajoPano, "no atraviesa un paño de muro caído: " + bajoPano); ve(!sendero, "sobre el sendero: " + sendero); ve(!techo, "bajo techo: " + techo); ve(!muro, "dentro del muro: " + muro); ve(!alto, "a otra altura que el suelo: " + alto);
ve(pastoEn([[0, 0, 0, 2, 2, 0, 0, 0, 2], 0, 3, 6], 0.5, 0.5) === 0.5, "alto en una ladera");
console.log(JSON.stringify({ matas: o.count, fallas })); process.exit(fallas.length ? 1 : 0);
