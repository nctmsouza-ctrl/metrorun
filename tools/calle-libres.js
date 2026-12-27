// Lugares de cacerías, jefes y misiones que se definen en js/juego (se cargan después del mapa) -> js/mundo/escenas-calle-libres.js, para que las escenas de calle no los tapen.
// Uso: node tools/calle-libres.js, cuando se agregue o mueva una huella, guarida o salida. tests/escenas-calle.js avisa si falta.
const fs = require('fs'), path = require('path'), { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
const L = evaluar(`(() => { const S = new Set(); for (const [x, z, g] of ecaLibres(CONFIG)) if (ljEn(MAIPU_LEJOS.R, x, z)) S.add(Math.round(x) + ',' + Math.round(z) + ',' + g); return [...S]; })()`).sort();
fs.writeFileSync(path.join(__dirname, '../js/mundo/escenas-calle-libres.js'), `/* Metrorunners · GENERADO por tools/calle-libres.js (no editar a mano). x, z y 1 si es guarida, seguidos: lugares que las escenas de calle dejan libres. Script clásico. */
"use strict";
const ECA_LIBRES=[
${L.reduce((o, p, i) => o + p + (i + 1 < L.length ? (i % 20 === 19 ? ',\n' : ',') : ''), '')}];
`);
console.log(L.length + ' lugares');
