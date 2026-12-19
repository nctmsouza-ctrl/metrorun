// El Tendido (js/juego/jefe-tendido.js) y El Ahogado (js/juego/jefe-ahogado.js): reglas en Node, sin navegador.
// Uso: node tests/abominaciones.js
const { cargarMundo } = require('../sim/cargar-mundo');
let fallas = 0;
const dice = (nombre, r) => { if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} ${nombre} ${JSON.stringify(r)}`); };
const { evaluar } = cargarMundo();
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } dice(nombre, r); };
evaluar(`
  var J = players[0], E;
  var va = (x, z, y = 0, j = J) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, onGround: true });
  var sano = (j = J) => { j.st.hp = 1e6; j.st.invuln = 0; j.st.inmovil = false; j.st.pm = false; j.st.dashT = 0; j.st.agT = 0; j.st.zafa = false; };
  var limpia = () => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; c.calla = false; } simSemilla(7); players.length = 1; J.prog.lvl = 1; sano(); };
  var pasa = (s, cada, dt = 0.05) => { for (let t = 0; t < s; t += dt) { pensarEnemigos(dt); if (cada && cada(t) === false) break; } };
  var compa = voc => { const k = { id: 9, prog: { lvl: 1, voc, xp: 0 }, st: { ...J.st }, cam: { yaw: 0 } }; players.push(k); return k; };`);
// ---- El Tendido ----
prueba('tendido.techos', `const T = tenTechos(), con = T.filter(t => t.v.length).length; return { ok: T.length >= 15 && con >= 12, n: T.length, conSalto: con };`);
prueba('tendido.prueba', `limpia(); const p = CONFIG.jefeTendido.pruebaEn; return { ok: !ariTopa({r:0.5,h:2,pisa:0.5}, p.x, p.z), p };`);
prueba('tendido.nace', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); const r = [E.ten.acc, E.ten.sup]; pasa(TEN.corona * 1.6 + 0.2, () => sano()); const t = tenTechos()[E.ten.k];
  return { ok: r[0] === 'nace' && E.ten.sup === 1 && E.ten.acc !== 'nace' && Math.abs(E.air - t.y) < 0.1 && E.x > t.x0 && E.x < t.x1, r, ahora: [E.ten.acc, E.ten.sup, +E.air.toFixed(1)] };`);
prueba('tendido.rondaPorLasAlturas', `limpia(); va(-900, 0); const p = TEN.pruebaEn; E = tendidoLlega(true); va(-900, 0); const vis = {}, techos = new Set(); let calle = 0, mal = 0, n = 0;
  pasa(120, () => { sano(); vis[E.ten.acc] = (vis[E.ten.acc] || 0) + 1; if (E.ten.sup === 1) techos.add(E.ten.k); if (E.ten.sup === 0) calle++; if (!isFinite(E.x + E.z + E.air)) mal++; n++; });
  return { ok: !mal && techos.size >= 4 && vis.vuela > 0 && calle < n * 0.4, techos: techos.size, vis, calle: +(calle / n).toFixed(2) };`);
prueba('tendido.bajaYSube', `limpia(); va(-900, 0); E = tendidoLlega(true); pasa(3); va(-900, 0); const T = tenTechos(), t = T[E.ten.k], u = T.find(q => q !== t && !t.v.includes(q.i)) || T.find(q => q !== t);
  const l = tenLado(t, (u.x0 + u.x1) / 2, (u.z0 + u.z1) / 2), w = tenEnMuro(t, l, (u.x0 + u.x1) / 2, (u.z0 + u.z1) / 2, 0); E.ten.ruta = [{ ir: tenDentro(t, w.x, w.z, 2.6) }, { baja: l }, { sube: u.i }]; E.ten.salto = 99;
  const v = []; pasa(60, () => { sano(); if (v[v.length - 1] !== E.ten.acc) v.push(E.ten.acc); if (E.ten.acc === 'anda' && E.ten.sup === 1 && v.includes('pie')) return false; });
  return { ok: ['desciende', 'baja', 'pie'].every(k => v.includes(k)) && (v.includes('corona') || v.includes('aterriza')) && E.ten.sup === 1, v: v.join(' ') };`);
prueba('tendido.latigazoIzaYMuerde', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); pasa(2, () => sano()); E.ten.pausa = 99; E.ten.salto = 99; const o = tenOjo(E);
  let q = null; for (let k = 0; k < 60 && !q; k++) { const b = k * 0.31, x = o.x + Math.cos(b) * 14, z = o.z + Math.sin(b) * 14; if (!ariTopa({r:0.4,h:2,pisa:0.5}, x, z) && groundYAt(x, z) < 0.3 && !tapado(o.x, o.y, o.z, x, 1.2, z)) q = [x, z]; }
  if (!q) return { ok: false, sinLugar: true }; va(q[0], q[1]); tenEmpieza(E, 'latigo', J); const v = new Set(); let alto = 0; pasa(6, () => { J.st.invuln = 0; J.st.hp = Math.max(J.st.hp, 1e5); v.add(E.ten.acc); if (E.ten.acc === 'muerde') alto = Math.max(alto, J.st.y); if (E.ten.acc === 'anda') return false; });
  return { ok: v.has('iza') && v.has('muerde') && alto > 6 && J.st.hp < 1e6, v: [...v], alto: +alto.toFixed(1), dano: Math.round(1e6 - J.st.hp) };`);
prueba('tendido.companeroLoSuelta', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); pasa(2, () => sano()); E.ten.pausa = 99; E.ten.salto = 99; const k = compa('medica');
  E.ten.preso = J; E.ten.ax = J.st.x; E.ten.ay = 0; E.ten.az = J.st.z; E.ten.cabeza = 0; tenPoner(E, 'muerde'); E.ten.preso = J; E.ten.pica = 0; const h = E.max * TEN.sueltaVida / TEN.dano.cabeza + 5;
  hitEnemy(E, E.max * TEN.sueltaVida + 1, 0, 1, 4, 0, J, 1); const solo = E.ten.acc; hitEnemy(E, E.max * TEN.sueltaVida + 1, 0, 1, 4, 0, k, 1); players.length = 1; return { ok: solo === 'muerde' && E.ten.acc === 'chispazo' && !E.ten.preso, solo, ya: E.ten.acc };`);
prueba('tendido.desplome', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); pasa(2, () => sano()); E.ten.pausa = 99; E.ten.salto = 99; const B = E.ten.B;
  let q = null; for (let k = 0; k < 80 && !q; k++) { const b = k * 0.37, r = 10 + (k % 5) * 3, x = B.x + Math.cos(b) * r, z = B.z + Math.sin(b) * r; if (!ariTopa(E, x, z) && groundYAt(x, z) < 0.3) q = [x, z]; }
  if (!q) return { ok: false, sinLugar: true }; const f = huye => { E.ten.sup = 1; E.ten.B = { ...B }; tenCuerpo(E); tenPoner(E, 'anda'); va(q[0], q[1]); sano(); tenEmpieza(E, 'desplome', J); let calle = false; pasa(4, t => { J.st.invuln = 0; if (huye && t > 0.6) va(q[0] + 12, q[1]); if (E.ten.sup === 0) calle = true; if (E.ten.acc === 'anda') return false; }); return [Math.round(1e6 - J.st.hp), calle]; };
  const a = f(false), b = f(true); return { ok: a[0] > 20 && a[1] && b[0] === 0, quieto: a, huye: b };`);
prueba('tendido.bornesLoBotan', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z + 200, 60); E = tendidoLlega(true); pasa(2, () => sano()); va(E.x, E.z + 5, E.air + 12); const v = []; for (let i = 0; i < 3; i++) { hitEnemy(E, E.max * TEN.borneVida + 1, 0, 1, 4, 0, J, 10 + i); v.push(E.ten.acc); if (i < 2) pasa(TEN.chispazo + 0.1); }
  pasa(4, () => { if (E.ten.acc === 'derribado') return false; }); const h = E.hp; hitEnemy(E, 100, 0, 1, 4, 0, J, 0); return { ok: v[0] === 'chispazo' && v[2] === 'derriba' && E.ten.acc === 'derribado' && E.ten.sup === 0 && E.air === 0 && Math.round(h - E.hp) === Math.round(100 * TEN.dano.carcasa * TEN.derribadoMul), v, ahora: E.ten.acc };`);
prueba('tendido.peleaVariada', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); const v = {}; let ant = '', mal = 0;
  pasa(120, t => { sano(); if (!J.st.agT) va(p.x + Math.cos(t * 0.3) * 10, p.z + Math.sin(t * 0.3) * 6); if (E.ten.acc !== ant) v[ant = E.ten.acc] = (v[ant] || 0) + 1; if (!isFinite(E.x + E.air)) mal++; });
  return { ok: !mal && ['latigo', 'carga', 'salta'].filter(k => v[k]).length >= 2, v };`);
prueba('tendido.red', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); const q = {}, a = tendidoVer(enemies, q), b = tendidoVer(enemies, q); tenPoner(E, 'carga'); const c = tendidoVer(enemies, q); return { ok: a.length === 1 && b === undefined && TEN_ACC[c[0][2]] === 'carga', a: a[0] };`);
prueba('tendido.muere', `limpia(); const p = TEN.pruebaEn; va(p.x, p.z); E = tendidoLlega(true); pasa(2); const xp = xpEnemigo(E, J.prog); E.hp = 1; hitEnemy(E, 50, 0, 1, 1, 0, J, 1); return { ok: !enemies.includes(E) && !tendidoVivo() && xp > 150, xp };`);
// ---- El Ahogado ----
prueba('ahogado.tapasLibres', `const m = AHO.tapas.filter(t => ariTopa({ r: AHO.radio, h: 5, pisa: 1 }, t[0], t[1])); const p = AHO.pruebaEn; return { ok: !m.length && !ariTopa({r:0.5,h:2,pisa:0.5}, p.x, p.z), m };`);
prueba('ahogado.saleCuandoLlegas', `limpia(); va(-700, 0); for (let i = 0; i < 20; i++) ahogadoNoche(0.1); const antes = !!ahogadoVivo(); AHO_SOLO.espera = 0; va(AHO.pruebaEn.x, AHO.pruebaEn.z); ahogadoNoche(0.1); E = ahogadoVivo(); const v = []; pasa(4, () => { sano(); if (v[v.length - 1] !== E.aho.acc) v.push(E.aho.acc); });
  va(-700, 0); pasa(8, () => sano()); return { ok: !antes && v[0] === 'asoma' && v.includes('sale') && !ahogadoVivo(), v };`);
prueba('ahogado.tapaEmpuja', `limpia(); va(AHO.pruebaEn.x, AHO.pruebaEn.z); AHO_SOLO.espera = 0; E = ahogadoLlega(); const t = ahoTapa(E.aho.tapa); va(t.x + 1, t.z); pasa(AHO.asoma.aviso + 0.2, () => { J.st.invuln = 0; }); return { ok: J.st.hp < 1e6 && J.st.vy > 0, dano: Math.round(1e6 - J.st.hp) };`);
evaluar(`var FIJA = 0, varia0 = ariVariante; ariVariante = (a, k, n) => FIJA === null ? varia0(a, k, n) : a.vr = a.vars[k] = Math.min(n - 1, FIJA); // FIJA: qué remate toca (null: al azar)
  var listo = (x, z) => { limpia(); va(x, z); AHO_SOLO.espera = 0; E = ahogadoLlega(); E.x = x; E.z = z - 8; ahoPoner(E, 'anda'); E.aho.pausa = 99; E.aho.cambia = 99; E.g.rotation.y = -Math.atan2(J.st.z - E.z, J.st.x - E.x) - Math.PI / 2; return E; };
  var mide = (k, d, huye) => { listo(-162, 218); va(-162, 218 - 8 + d); E.g.rotation.y = -Math.atan2(J.st.z - E.z, J.st.x - E.x) - Math.PI / 2; ahoEmpieza(E, k, J); let t0 = 0; pasa(6, t => { J.st.invuln = 0; if (J.st.hp < 1e6 && !t0) t0 = t; if (huye) huye(t); if (E.aho.acc === 'anda') return false; }); return [Math.round(1e6 - J.st.hp), +t0.toFixed(2)]; };`);
prueba('ahogado.zarpazo', `const a = mide('zarpa', 4), b = mide('zarpa', 4, t => { if (t > 0.3) va(-162 + 9, 218); }); return { ok: a[0] > 10 && a[1] >= AHO.zarpazo.aviso - 0.06 && b[0] === 0, a, b };`);
prueba('ahogado.embiste', `const a = mide('embiste', 13), b = mide('embiste', 16, t => { if (t > 0.4) va(-162 + 7, 218 + 6); }); return { ok: a[0] > 10 && a[1] >= AHO.embiste.aviso && b[0] === 0, a, b };`);
prueba('ahogado.succionYVomito', `listo(-162, 218); va(-162, 218 + 2); ahoEmpieza(E, 'abre', J); const d0 = Math.hypot(J.st.x - E.x, J.st.z - E.z); let dmin = 99, agua = 0, aire = 1, boca = false; pasa(5, () => { J.st.invuln = 0; dmin = Math.min(dmin, Math.hypot(J.st.x - E.x, J.st.z - E.z)); agua = Math.max(agua, AHO_AGUA.length); if (AHO_AGUA[0]) aire = Math.max(aire, ahogadoAire(AHO_AGUA[0].x, 0, AHO_AGUA[0].z)); if (E.aho.acc === 'succiona') boca = ahogadoParte(E, 4, 1, J) === 'boca'; });
  return { ok: dmin < d0 - 2 && agua >= 3 && aire === AHO.vomito.aire && boca, d0: +d0.toFixed(1), dmin: +dmin.toFixed(1), agua };`);
prueba('ahogado.arrastreYRescate', `listo(-162, 218); va(-162, 218 - 5); const k = compa('medica'); va(-155, 212, 0, k); ahoEmpieza(E, 'agarra', J); const v = new Set(); let suelto = '';
  pasa(8, () => { sano(k); J.st.invuln = 0; J.st.hp = Math.max(J.st.hp, 1e5); v.add(E.aho.acc); if (E.aho.acc === 'ahoga' && !suelto) { hitEnemy(E, E.max * AHO.sueltaVida + 1, 0, 1, 4, 0, k, 1); suelto = E.aho.acc; } });
  players.length = 1; return { ok: v.has('arrastra') && v.has('ahoga') && suelto === 'hunde' && !J.st.agT, v: [...v], suelto };`);
prueba('ahogado.bomba', `listo(-162, 218); E.g.rotation.y += Math.PI; const h = E.hp; hitEnemy(E, E.max * AHO.bombaVida + 1, 0, 1, 4, 0, J, 2); const r = [E.aho.acc, E.aho.bomba, Math.round(h - E.hp)]; return { ok: r[0] === 'revienta' && !r[1] && ahoElige(E, J, 8) !== 'abre', r };`);
// ataques de agua y remates: pegan a quien se queda quieto y se esquivan como dice su marca
prueba('ahogado.remates', `const R = {}, lado = (v, desde = 0) => t => { if (t > desde) J.st.x = -162 + Math.min(9, (t - desde) * v); }, salta = (a, b) => t => { J.st.y = t > a && t < b ? 1.4 : 0; J.st.onGround = !J.st.y; };
  const par = (n, f, k, d, huye) => { FIJA = f; R[n] = [mide(k, d), mide(k, d, huye)]; FIJA = 0; };
  par('marea', 0, 'alza', 10, lado(6)); par('geiser', 0, 'geiser', 9, t => { J.st.x = -162 + t * 5; J.st.vx = 5; }); par('reves', 1, 'zarpa', 4, t => va(-162, 210 + 4 + Math.min(6, t * 8))); par('palma', 2, 'zarpa', 4, t => { va(-162, 210 + 4 + Math.min(4, t * 8)); if (t > 1.8) salta(1.8, 3)(t); }); par('bucea', 1, 'embiste', 12, t => { if (E.aho.acc === 'asoma') va(E.x + Math.min(6, E.aho.t * 7), E.z); });
  return { ok: Object.values(R).every(q => q[0][0] > 10 && !q[1][0]), R };`);
prueba('ahogado.chorroSeSalta', `FIJA = 1; const R = [0, 1].map(s => { listo(-162, 218); va(-162, 218 + 4); ahoPoner(E, 'succiona'); E.aho.t = AHO.succion.dura; const v = new Set(); pasa(3, () => { J.st.invuln = 0; J.st.y = s ? 1.4 : 0; J.st.onGround = !s; v.add(E.aho.acc); }); return [Math.round(1e6 - J.st.hp), v.has('chorro')]; }); FIJA = 0; return { ok: R[0][0] > 10 && R[0][1] && !R[1][0], R };`);
prueba('ahogado.peleaVariada', `FIJA = null; listo(-162, 218); E.aho.pausa = 1; E.aho.cambia = 20; const v = {}; let ant = ''; pasa(90, t => { J.st.hp = 1e6; J.st.invuln = 0; if (!J.st.agT) va(clamp(-162 + Math.cos(t * 0.4) * 8, -170, 10), clamp(218 + Math.sin(t * 0.4) * 6, 95, 265)); if (E.aho.acc !== ant) v[ant = E.aho.acc] = (v[ant] || 0) + 1; });
  FIJA = 0; const d = ['zarpa', 'reves', 'palma', 'embiste', 'bucea', 'abre', 'vomita', 'chorro', 'alza', 'geiser', 'agarra'].filter(k => v[k]); return { ok: d.length >= 8, distintos: d.length, v };`);
prueba('ahogado.red', `listo(-162, 218); const q = {}, a = ahogadoVer(enemies, q), b = ahogadoVer(enemies, q); ahoPoner(E, 'abre'); const c = jefxVer(enemies, q); return { ok: a.length === 1 && b === undefined && AHO_ACC[c.ahogado[0][2]] === 'abre', a: a[0] };`);
// ---- cómo se mueven (sin navegador: se arma el esqueleto en Node y se miden los huesos) ----
for (const a of ['js/juego/jefe-ariete-vista.js', 'js/juego/jefe-ariete-anim.js', 'js/juego/jefe-sudario-anim.js', 'js/juego/jefe-tendido-vista.js', 'js/juego/jefe-ahogado-vista.js'])
  evaluar(require('fs').readFileSync(require('path').join(__dirname, '..', a), 'utf8').replace(/^[ \t]*"use strict";/m, ''));
evaluar(`sfx = arieteOye = ariRetumba = () => {}; var _Wb = new THREE.Vector3();
  var vTen = E => { const m = E.zm; m.res = {}; for (const k of ['cab', 'cue', 'peso', 'gol']) m.res[k] = { x: 0, v: 0 }; const { raiz, h } = jefxEsqueleto(TEN_HUESOS, TEN_ORI); tenLuces(m, raiz, h); m.ap = null; m.vel = null; E.g.scale.setScalar(E.sc); };
  var vAho = E => { const m = E.zm; m.res = {}; for (const k of ['cab', 'pec', 'peso', 'pel', 'vel']) m.res[k] = { x: 0, v: 0 }; const { raiz, h } = jefxEsqueleto(AHO_HUESOS, AHO_ORI); ahoBoca2(m, raiz, h); m.ap = null; m.ini = 0; E.g.scale.setScalar(E.sc); };
  // punta de cada pie en el mundo y lo lejos que quedó de donde debía pisar
  var pieTen = (E, k) => { const h = E.zm.K.h, o = TEN_ORI['m' + k], q = TEN_PIE[k]; h['m' + k].localToWorld(_Wb.set(q[0] - o[0], q[1] - o[1], q[2] - o[2])); return _Wb.distanceTo(E.zm.ap[k].p); };`);
prueba('tendido.animPatasSePegan', `limpia(); va(-900, 0); E = tendidoLlega(true); vTen(E); let mal = 0, n = 0, peor = 0, suma = 0, bajo = 9, enPared = 0, enAire = 0; const T = tenTechos();
  for (let t = 0; t < 70; t += 1 / 60) { sano(); pensarEnemigos(1 / 60); tendidoAnima(E, 1 / 60); const a = E.ten; if (a.sup === 2) enPared++; if (a.sup === 3) enAire++;
    if (a.sup === 3 || ['agacha', 'aterriza', 'trepa', 'corona', 'desciende', 'pie', 'nace'].includes(a.acc)) continue;
    for (let k = 0; k < 8; k++) { const f = E.zm.ap[k]; if (!f.on) continue; const d = pieTen(E, k); if (!isFinite(d)) mal++; peor = Math.max(peor, d); suma += d; n++; }
    if (a.sup === 1) { E.zm.K.h.cuerpo.getWorldPosition(_Wb); bajo = Math.min(bajo, _Wb.y - T[a.k].y); } }
  const medio = suma / n; return { ok: !mal && medio < 0.15 && peor < 3.5 && bajo > 1.5 && enPared > 0, medio: +medio.toFixed(2), peor: +peor.toFixed(2), cuerpoSobreTecho: +bajo.toFixed(2), cuadrosPared: enPared, cuadrosAire: enAire };`);
prueba('ahogado.animGalope', `listo(-162, 218); vAho(E); let mal = 0, n = 0, peor = 0, suma = 0, pasos = 0; const ant = [];
  for (let t = 0; t < 30; t += 1 / 60) { J.st.hp = 1e6; J.st.invuln = 0; if (!J.st.agT) va(clamp(-162 + Math.cos(t * 0.4) * 9, -175, 15), clamp(218 + Math.sin(t * 0.4) * 7, 90, 270)); pensarEnemigos(1 / 60); if (!enemies.includes(E)) break; ahogadoAnima(E, 1 / 60);
    const m = E.zm, h = m.K.h; if (m.hund > 0.05 || !m.ap) continue;
    for (let i = 0; i < 2; i++) { const l = i ? 'R' : 'L', o = AHO_ORI['an' + l]; h['an' + l].localToWorld(_Wb.set(0, 0, 0)); const f = m.ap[i], d = Math.hypot(_Wb.x - f.p.x, _Wb.y - 0.27 - f.p.y, _Wb.z - f.p.z); if (!isFinite(d)) mal++; if (f.on) { peor = Math.max(peor, d); suma += d; n++; } if (f.on && ant[i] === false) pasos++; ant[i] = f.on; } }
  const medio = suma / Math.max(1, n); return { ok: !mal && n > 100 && medio < 0.45 && pasos > 10, medio: +medio.toFixed(2), peor: +peor.toFixed(2), pasos };`);
console.log(fallas ? `${fallas} prueba(s) fallaron` : 'abominaciones: todo bien'); process.exit(fallas ? 1 : 0);
