// Metrorunners · tools/tester/escala.js — reloj acelerado para el servidor del juego: node --require ./tools/tester/escala.js server.js con ESCALA=3. Lo usa hora.js.
const K = Number(process.env.ESCALA) || 1, real = performance.now.bind(performance), t0 = real(), d0 = Date.now(), sT = setTimeout, sI = setInterval;
performance.now = () => t0 + (real() - t0) * K;
Date.now = () => Math.round(d0 + (real() - t0) * K);
global.setTimeout = (f, ms, ...a) => sT(f, (ms || 0) / K, ...a);
global.setInterval = (f, ms, ...a) => sI(f, Math.max(1, (ms || 0) / K), ...a);
// VIGIA=archivo: cada 2 s deja ahí cómo ve el servidor a cada jugador, para compararlo con lo que ve su navegador
if (process.env.VIGIA) sI(() => {
  const P = process.mainModule && process.mainModule.exports.partidas; if (!P) return;
  const L = [...P.salas.values()].flatMap(s => s.jugadores.map(j => ({ paso: s.paso, id: j.id, st: j.st, cola: j.cola.length, credito: +j.credito.toFixed(1), deuda: j.deuda, callado: j.callado, ack: j.ack, caida: j.caida })));
  require('fs').writeFileSync(process.env.VIGIA, JSON.stringify(L));
}, 2000);
