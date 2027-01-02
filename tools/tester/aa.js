/* Metrorunners · tools/tester/aa.js — mira la primera hora con vara de juego AA: fallas graves y cosas por mejorar. No mueve al bot. Lo inyecta hora.js después de hora-pagina.js. */
window.AA = (() => {
  const A = { mejoras: [], vistos: new Set(), etapa: '', tEtapa: 0, quieto: 0, x: 0, z: 0, sinBalas: 0 };
  const nota = (que, d, grav = 'media') => { const k = que + '|' + (window.HORA ? HORA.etapa : ''); if (A.vistos.has(k)) return; A.vistos.add(k); A.mejoras.push({ que, d, grav, T: Math.round(window.HORA ? HORA.T : 0), etapa: window.HORA ? HORA.etapa : '' }); };
  const texto = () => (document.body.innerText || '').replace(/\s+/g, ' ');
  A.mira = () => {
    if (!started) return;
    const s = texto(), m = /\bundefined\b|\bNaN\b|\[object |\bnull\b|\$\{|�/.exec(s);
    if (m) nota('texto roto en pantalla', s.slice(Math.max(0, m.index - 36), m.index + 36), 'alta');
    if (![st.x, st.y, st.z, st.hp].every(Number.isFinite)) nota('posición o vida no es número', String([st.x, st.y, st.z, st.hp]), 'alta');
    if (st.y < -40) nota('el jugador cayó bajo el mapa', [st.x, st.y, st.z].map(v => Math.round(v)).join(), 'alta');
    const etapa = window.HORA ? HORA.etapa : '';
    if (etapa !== A.etapa) { A.etapa = etapa; A.tEtapa = HORA ? HORA.T : 0; A.quieto = 0; }
    else if (etapa && etapa !== 'fin' && etapa !== 'catalina' && etapa !== 'torre' && etapa !== 'vocacion' && HORA && HORA.T - A.tEtapa > 240) nota('una etapa se alarga demasiado', etapa + ' · ' + Math.round(HORA.T - A.tEtapa) + ' s', 'alta');
    const mov = Math.hypot(st.x - A.x, st.z - A.z); A.x = st.x; A.z = st.z;
    if (started && !paused && !st.inmovil && !(window.MJ && MJ.g) && etapa && etapa !== 'huida' && etapa !== 'vocacion' && etapa !== 'fin') { A.quieto = mov < 0.04 ? A.quieto + 1 / 30 : 0; if (A.quieto > 18) nota('el jugador queda quieto demasiado', etapa, 'media'); }
    if (!enPM() && ciclo.aire?.cartucho && ciclo.aire.cartucho.seg < 20) nota('el aire llega casi a cero', Math.round(ciclo.aire.cartucho.seg) + ' s en ' + etapa, 'alta');
    const mun = AR?.id && ARMAS[AR.id]?.mun, cerca = enemies.filter(e => e.hp > 0 && Math.hypot(e.x - st.x, e.z - st.z) < 16).length;
    if (mun && typeof armaCargada === 'function' && !armaCargada() && !backpack.quantity(mun) && cerca) { A.sinBalas += 1 / 30; if (A.sinBalas > 4) nota('pelea sin munición', AR.id + ' · ' + etapa, 'media'); } else A.sinBalas = 0;
    if (st.inmovil && st.hp > 0 && !cerca && etapa !== 'huida') nota('cae sin una criatura cerca', etapa, 'alta');
    const uso = useCur ? String(typeof useCur.txt === 'function' ? useCur.txt() : useCur.txt) : '';
    if (uso && /\bundefined\b|\bNaN\b/.test(uso)) nota('el aviso de E sale roto', uso, 'alta');
    const toast = ($('toast') && !$('toast').hidden ? $('toast').innerText : '') || '';
    if (toast && /\bundefined\b|\bNaN\b|\[object /.test(toast)) nota('un aviso sale roto', toast.slice(0, 80), 'alta');
    if (etapa === 'vocacion' && esSobreviviente(prog.voc) && HORA && HORA.T - A.tEtapa > 220) nota('la llegada a PM-01 y el traje se alargan', 'sigue de sobreviviente a los ' + Math.round(HORA.T - A.tEtapa) + ' s', 'media');
    if (etapa === 'catalina' && HORA && HORA.T - A.tEtapa > 300) nota('el camino a Catalina se alarga', Math.round(HORA.T - A.tEtapa) + ' s', 'media');
    if ((etapa === 'torre' || etapa === 'voto') && !$('mmLugar')?.innerText?.trim()) nota('el lugar no se nombra en el HUD', etapa, 'baja');
  };
  A.cierra = () => {
    if (window.HORA && HORA.etapa !== 'fin') nota('la primera hora no llega al final', HORA.etapa || 'sin etapa', 'alta');
    if (window.HORA && HORA.caidas > 4) nota('un jugador familiarizado cae demasiado', HORA.caidas + ' caídas', 'media');
    if (window.HORA && HORA.T > 70 * 60) nota('la primera hora se pasa de tiempo', Math.round(HORA.T / 60) + ' min de juego', 'media');
    return A.mejoras;
  };
  return A;
})();
