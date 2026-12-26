// Juega bien el final de una cacería (js/juego/caceria-final.js), para las pruebas de las reglas. Devuelve los segundos que tomó.
module.exports = `var acabaCaceria = (corre, CZ, JS, pone, max = 120, golpe = (e, j) => redEnMundo(j.sala.mundo, j.sala.jugadores, () => hitEnemy(e, 50, 1, 0, 4, 0, j))) => {
  let t = 0; const j = JS[0], D = () => CFN[CZ().quien], usa = q => j.usos.push(['caceria', q]);
  corre(max, () => {
    const p = CZ(), c = p.ci; if (p.fase !== CAZ_F.final) return false; t += 0.05;
    const [x, z] = CFIN[p.quien].punto(p.si, D()); if (p.quien !== 'ariete' || c.k === 4) JS.forEach((q, i) => { if (Math.hypot(q.st.x - x, q.st.z - z) > 1.6 + i) pone(q, x + (i ? 1 : 0), z + 1); });
    if (p.quien === 'ariete') { if (c.k === 4 && c.t > D().mira + 0.3) golpe(p.e, j); }
    else if (p.quien === 'ahogado') { const u = c.t % D().cada; if (c.k === 1 && !c.at.size) usa('toma'); else if (c.k === 2 && !c.ok && u > D().pausa[0] + 0.2 && u < D().pausa[1] - 0.2) usa('toca'); }
    else if (p.quien === 'horapunta') { const { f, canta, u } = cfhFrase(c, D()), L = c.to?.get(j.id) || []; if (c.k === 1 && u > canta + 0.5 + f[L.length % f.length]) j.usos.push(['caceria', 'toca', L.length ? f[L.length] + 0.1 : 0]); }
    else if (p.quien === 'tendido') { if (c.k === 1 && !c.ok && Math.abs(c.t - 1.2 - D().cuenta[c.n] * 3) < 0.06) usa('toca'); }
    else if (c.k === 1 && c.t > D().cada + 0.1) usa('toca');
  });
  return +t.toFixed(1);
};`;
