// Metrorunners · tests/lejos.js — el suelo ampliado del Maipú real: nada construido sobre la calzada ni en los lugares que van vacíos,
// y ninguna casa genérica metida en algo hecho a mano. Uso: node tests/lejos.js
"use strict";
process.env.MAPA_PRUEBA = "real"; const m = require("../sim/cargar-mundo.js").cargarMundo(), J = s => JSON.parse(m.evaluar("JSON.stringify(" + s + ")")); let malo = 0;
const di = (ok, t) => { console.log((ok ? "✓ " : "✗ ") + t); if (!ok) malo++; };
const L = J("MAIPU_LEJOS"), B = J("boxes.map(b=>[b.x0,b.x1,b.z0,b.z1,b.y0,b.y1,b.tag,relEn((b.x0+b.x1)/2,(b.z0+b.z1)/2)])"), altas = B.filter(b => b[5] > 0.5), losas = B.filter(b => b[6] === "f" && Math.abs(b[5] - 0.15 - b[7]) < 0.06);
di(L.casas.length > 1500 && L.calles.length > 300, L.casas.length + " casas y " + L.calles.length + " calles");
const sobre = (x, z) => losas.some(b => x > b[0] - 0.6 && x < b[1] + 0.6 && z > b[2] - 0.6 && z < b[3] + 0.6);
const caidas = L.casas.filter(c => !sobre(c[0] / 10, c[1] / 10)); di(!caidas.length, "todas las casas están sobre una manzana, no en la calle" + (caidas.length ? ": " + JSON.stringify(caidas.slice(0, 5)) : ""));
const en = (b, q) => b[0] < q[1] && b[1] > q[0] && b[2] < q[3] && b[3] > q[2];
di(!altas.some(b => en(b, [238, 282, -171, -125])), "la ex Medialuna sigue vacía");
di(!L.casas.some(c => c[0] > -8900 && c[0] < -5600 && c[1] > -600 && c[1] < 1000), "el recinto del Templo está libre para su hilo");
const t = []; for (const [w, , P] of L.calles) for (let i = 0; i + 3 < P.length; i += 2) { const x = (P[i] + P[i + 2]) / 20, z = (P[i + 1] + P[i + 3]) / 20; if (x < -955 || x > 893 || z < -434 || z > 394 || (x > -280 && x < 240 && z > -225 && z < 267)) continue; const b = altas.find(b => x > b[0] && x < b[1] && z > b[2] && z < b[3] && b[4] < 1.8); if (b) t.push([x, z, b]); }
di(!t.length, "ninguna calle nueva está tapada" + (t.length ? ": " + JSON.stringify(t.slice(0, 5)) : "")); process.exit(malo ? 1 : 0);
