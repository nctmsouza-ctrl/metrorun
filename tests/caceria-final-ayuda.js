// Juega bien el final de una cacería (js/juego/caceria-final.js), para las pruebas de las reglas. Devuelve los segundos que tomó.
module.exports = `var acabaCaceria = (corre, CZ, JS, pone, max = 120, golpe = (e, j) => redEnMundo(j.sala.mundo, j.sala.jugadores, () => hitEnemy(e, 50, 1, 0, 4, 0, j))) => {
  let t = 0; const j = JS[0], D = () => CFN[CZ().quien], usa = q => j.usos.push(['caceria', q]);
  corre(max, () => {
    const p = CZ(), c = p.ci; if (p.fase !== CAZ_F.final) return false; t += 0.05;
    const C = D(), q = p.quien, e = p.e, F = CFIN[q], [x, z] = F.punto(p.si, C, e), va = q === 'ariete' ? 0 : c.k === (q === 'ahogado' ? 1 : q === 'sudario' ? 0 : 2), ve = q === 'horapunta' && c.k === 1;
    if (va || ve || c.k === F.fin) JS.forEach((q, i) => { if (Math.hypot(q.st.x - x, q.st.z - z) > 1.9 + i) pone(q, x + (i ? 1 : 0), z + 1); });
    if (c.k === F.fin) { if (c.t > C.mira + 0.3) golpe(e, j); }
    else if (q === 'ahogado') { if (va && c.t > C.oye[0] + 0.3) usa('toca'); }
    else if (q === 'tendido') { if (va && Math.abs(c.t - cftTres(c, C)) < 0.06) usa('toca'); }
    else if (q === 'sudario') { if (va && c.t > C.cada + 0.1 && SUD_NOMBRA.includes(e.sud.acc)) usa('toca'); }
    else if (q === 'horapunta' && va && !c.at.size) usa('toma');
  });
  return +t.toFixed(1);
};
// el que cae en su final sigue siendo enemigo: ataca, las balas no le entran, no avanza si nadie hace nada, hacerlo a destiempo no cuenta, y si no le dan el último golpe vuelve a pelear.
// Deja a JS dentro del final. gira: pasos de quien pelea dando vueltas. Devuelve lo que falló
var finalEnemigo = (corre, CZ, JS, pone, pega, gira) => {
  const q = CZ().quien, C = CFN[q], F = CFIN[q], e = CZ().e, c = () => CZ().ci, usa = u => JS[0].usos.push(['caceria', u]), hp0 = e.hp, mal = [], ataques = new Set(), PELEA = q === 'horapunta' ? 1 : 0; let duele = 0, bala = 0, t = 0;
  const G = gira(CZ().si.x, CZ().si.z, 11), pelea = s => corre(s, () => { G(); JS.forEach(j => { j.st.invuln = 0; if (j.st.hp < 1e6 - 1) duele = 1; }); if (c().k === PELEA) ataques.add(cazCuerpo(e).acc); if (e.hp > 0) pega(e, 1e9); bala = Math.max(bala, hp0 - e.hp); });
  pelea(45); JS.forEach(j => { j.st.invuln = 1e9; }); if (bala) mal.push(['le entran las balas', bala]); if (!duele) mal.push('no hace daño'); if (ataques.size < 5) mal.push(['no pelea', [...ataques].join()]); if (c().n) mal.push(['avanzó solo', c().n]);
  // a destiempo: el silbido antes de que termine, la palanca antes del tres, el nombre cuando no ataca, la guitarra cuando no canta
  corre(25, () => { const [x, z] = F.punto(CZ().si, C, e), a = cazCuerpo(e).acc; if (q === 'sudario' || c().k >= 1) pone(JS[0], x + 1, z + 1); if (q === 'ahogado' ? c().k === 1 && c().t < C.oye[0] - 0.1 : q === 'tendido' ? c().k === 2 && c().t < cftTres(c(), C) - C.antes - 0.1 : q === 'sudario' ? a === 'duele' && cazCuerpo(e).t < 0.4 || a === 'disuelve' : c().k !== 2 && c().t < C.pelea - 0.5) { usa('toca'); usa('toma'); } }); if (c().n) mal.push(['contó a destiempo', c().n]);
  t = acabaCaceria(corre, CZ, JS, pone, 150, () => {}); // hasta que queda quieto, y nadie le da el último golpe
  if (!CZ().fase) mal.push('cayó solo');
  return { mal, ve: [...ataques].join(), k: c()?.k, n: c()?.n };
};`;
