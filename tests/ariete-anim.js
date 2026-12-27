// Cómo se mueve el Ariete, en números y sin abrir el navegador: arma su esqueleto en Node, hace que pelee de verdad y mide los huesos.
// Pies que no patinan, nada bajo el suelo, cada golpe llega donde dice su marca y ningún salto brusco entre poses. La usa tests/ariete.js.
const fs = require('fs'), path = require('path');
module.exports = (evaluar, prueba) => {
  for (const f of ['js/juego/golpes-vista.js', 'js/juego/jefe-ariete-vista.js', 'js/juego/jefe-ariete-anim.js', 'js/juego/manos-jefes.js']) evaluar(fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/^[ \t]*"use strict";/m, ''));
  evaluar(`
    arieteOye = ariRetumba = () => {};
    var W = new THREE.Vector3(), hu = (g, x, y, z) => { g.localToWorld(W.set(x || 0, y || 0, z || 0)); return [W.x, W.y, W.z]; };
    // el esqueleto con el ancho del traje del Ariete (hombros +0,17 y caderas +0,085), puesto en el enemigo que lleva las reglas
    var viste = E => { const K = crearCuerpo('ingeniero'), m = E.zm; for (const [A, P, s] of [[K.armL, K.legL, -1], [K.armR, K.legR, 1]]) { A.sh.position.set(s * (8.2 * V + 0.17), 8.5 * V, 0); P.th.position.x = s * (3.5 * V + 0.085); }
      m.K = K; m.pose = null; m.tqv = [1, 1]; m.pies = null; m.mn = undefined; E.g.add(K.player); E.g.scale.setScalar(E.sc); return K; };
    // puntos que importan, en metros del mundo, relativos al Ariete: a la derecha, alto, adelante
    var mide = E => { const K = E.zm.K, P = E.zm.P, pt = P ? P[ARI_I.pt] * 0.2 : 0; E.g.updateMatrixWorld(true); const c = Math.cos(E.g.rotation.y), s = Math.sin(E.g.rotation.y);
      const L = { tope: [K.armR.el, 0, -0.295 - 0.2475 - pt + 0.06, 0], puno: [K.armL.wr, 0, -0.1, 0], cabeza: [K.neck, 0, 0.12, 0], pecho: [K.chest, 0, 0, -0.22], cadera: [K.hips], rodI: [K.legL.kn], rodD: [K.legR.kn], tobI: [K.legL.an], tobD: [K.legR.an], ptaI: [K.legL.an, 0, -4 * V, -8 * V], ptaD: [K.legR.an, 0, -4 * V, -8 * V], codoD: [K.armR.el] }, o = {};
      for (const k in L) { const [x, y, z] = hu(...L[k]), dx = x - E.x, dz = z - E.z; o[k] = [dx * c - dz * s, y - (E.air || 0), -(dx * s + dz * c)].map(v => +v.toFixed(2)); } return o; };
    var cuadro = (E, dt) => { arieteAnima(E, dt); return mide(E); };`);
  if (!prueba) return;
  evaluar(`var M0 = { x: 4, z: 56 }, arma = (x, z) => { empieza(x, z); viste(E); listo(); for (const e of enemies.slice()) if (e !== E) removeEnemy(e); E.hp = E.max; };
    // pelea "s" segundos como en el juego (60 pasos) y le pasa cada cuadro a f
    var corre = (s, f) => { for (let t = 0; t < s; t += 1 / 60) { sano(); pensarEnemigos(1 / 60); if (!enemies.includes(E)) break; arieteAnima(E, 1 / 60); if (f(mide(E), t) === false) break; } };`);
  // el de la historia lleva piel; al que se caza, el cuerpo huesudo de antes
  prueba('dosCuerpos', `const r = {}, M = MISR.caceria; MISR.caceria = null; r.torre = ariHueso(); MISR.caceria = { fase: 1, quien: 'ariete' }; r.caza = ariHueso(); MISR.caceria = { fase: 1, quien: 'sudario' }; r.otra = ariHueso(); MISR.caceria = { fase: 0, quien: 'ariete' }; r.fin = ariHueso(); MISR.caceria = M;
    return { ok: !r.torre && r.caza && !r.otra && !r.fin, r };`);
  prueba('animPiesPlantados', `arma(4, 70); E.x = 4; E.z = 42; E.ari.pausa = 99; let pat = 0, sep = 0, pasos = 0, rod = 9, cad = [9, 0]; const ant = [null, null];
    corre(6, (m, t) => { va(4 + 14 * Math.sin(t * 0.5), 62 + t); E.ari.pausa = 99; E.zm.pies.forEach((f, i) => { const K = E.zm.K, w = hu(i ? K.legR.an : K.legL.an, 0, -4 * V, -5 * V), q = ant[i];
      if (f.on && q && q.on) pat = Math.max(pat, Math.hypot(w[0] - q.w[0], w[2] - q.w[2])); if (f.on && q && !q.on) pasos++; ant[i] = { on: f.on, w }; if (t > 1) sep = Math.max(sep, w[1]); });
      if (t > 1) { cad[0] = Math.min(cad[0], m.cadera[1]); cad[1] = Math.max(cad[1], m.cadera[1]); rod = Math.min(rod, m.rodI[1], m.rodD[1]); } });
    return { ok: pat < 0.04 && pasos >= 7 && cad[1] - cad[0] > 0.05 && rod > 0.4, patinaPorCuadro: +pat.toFixed(3), pasos, cadera: cad, rodilla: rod };`);
  prueba('animGolpesEnSuMarca', `const R = {}; const ve = (k, parte, quiere, d = 5) => { arma(4, 62); va(4, 48 + d); ataca(k, 4, 48); E.g.rotation.y = Math.PI; E.ari.saltoT = 0; let r = null, acc = E.ari.acc;
        corre(4, m => { J.st.invuln = 9; if (E.ari.acc === 'recupera' || k === 'barrido' && E.ari.t > T.barrido.aviso + T.barrido.dura / 2) { r = m[parte]; return false; } });
        R[k] = [r, +Math.hypot(...quiere.map((v, i) => v === null ? 0 : r[i] - v)).toFixed(2)]; };
    ve('martinete', 'tope', [0, 0.15, 2.7]); ve('piston', 'tope', [0, 1.6, 4.6]); ve('combo', 'puno', [0, 2, 3.3]); ve('barrido', 'tope', [null, 1, 4.6]); ve('arranca', 'puno', [null, 2.6, 3], 12);
    return { ok: Object.values(R).every(q => q[1] < 0.9), R };`);
  prueba('animPunoLleva', `arma(4, 62); va(4, 51); E.x = 4; E.z = 48; E.g.rotation.y = Math.PI; E.ari.dir = Math.PI / 2; arietePoner(E, 'sostiene'); E.ari.preso = J; E.ari.y0 = 0; let mal = 0, en = 0;
    corre(T.agarre.sostiene - 0.03, (m, t) => { const c = Math.cos(E.g.rotation.y), s = Math.sin(E.g.rotation.y), dx = J.st.x - E.x, dz = J.st.z - E.z, q = [dx * c - dz * s, J.st.y + 1.3, -(dx * s + dz * c)], d = Math.hypot(...q.map((v, i) => v - m.puno[i])); if (t > 0.12 && d > mal) { mal = d; en = t; } });
    return { ok: mal < 1, lejosDelPuno: +mal.toFixed(2), en: +en.toFixed(2) };`);
  prueba('animSinSaltosNiBajoTierra', `const peor = {}, hondo = {}; arma(4, 60); E.ari.fase = 2; let ant = null, sc = '';
    corre(70, (m, t) => { const b = t * 0.45, r = 5 + 6 * Math.sin(t * 0.31); va(clamp(E.x + Math.cos(b) * r, -8, 16), clamp(E.z + Math.sin(b) * r, 36, 76)); E.hp = E.max * 0.5; const k = E.ari.acc + (E.ari.acc === 'recupera' ? '<' + E.ari.antes : '');
      if (ant) for (const p in m) { const d = Math.hypot(...m[p].map((v, i) => v - ant[p][i])); if (d > (p.startsWith('pta') ? 1.4 : 2.2) || d > (peor[k] || [0])[0]) peor[k] = [+d.toFixed(2), p]; if (m[p].some(v => !Number.isFinite(v))) peor[k] = [99, p]; }
      for (const p of ['tope', 'puno', 'cabeza', 'rodI', 'rodD', 'pecho', 'codoD']) if (m[p][1] < (hondo[k] || [0.0])[0]) hondo[k] = [m[p][1], p]; ant = m; });
    return { ok: Object.entries(peor).every(([k, q]) => q[0] < (q[1].startsWith('pta') ? 1.4 : k === 'aturdido' ? 2.6 : 2.2)) /* aturdido: el golpe seco contra un muro */ && Object.values(hondo).every(q => q[0] > -0.35), peor, hondo };`);
  prueba('animCae', `arma(4, 60); E.hp = 0; E.ari.acc = 'muere'; E.ari.n = -9; let r = 9, m; for (let t = 0; t < 3.5; t += 1 / 60) { E.ari.t = t; m = cuadro(E, 1 / 60); if (t > 0.9 && t < 1.8) r = Math.min(r, (m.rodI[1] + m.rodD[1]) / 2); }
    return { ok: r < 0.45 && m.cabeza[1] < 1.5 && m.pecho[1] > 0.1 && m.pecho[1] < 0.9, rodillas: +r.toFixed(2), final: m };`);
};
