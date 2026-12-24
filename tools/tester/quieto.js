// Metrorunners · tools/tester/quieto.js — ¿sirve quedarse quieto disparando? La misma pelea con las mismas manos de novato, dos veces: clavado en un buen rincón y moviéndose.
// Sin navegador: usa las reglas y el mapa de verdad. Meta (2026-12-24): quieto cae en 7 de cada 10 o más; moviéndose, en 3 de cada 10 o menos.
// Uso: node tools/tester/quieto.js [partidas por caso, 12] [armas: pistol,bombeo] [casos: nacho,generador...]      Sirve también como módulo: tests/tactica.js
"use strict";
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../../sim/cargar-mundo').cargarMundo();
evaluar(`
  var J = players[0]; J.local = false; addXP = () => {}; var QM = { reacciona: 0.55, gira: 3.2, erra: 0.053, ve: 0.85, oye: 2.5, entre: 0.38 }; // el mismo NOVATO de nav.js
  var QCASOS = {
    catalina: { x: -41, y: 19.9, z: -122.2, lvl: 3, n: 7, tipos: ['apretados', 'atrasado'], sale: [[-66, -119.5], [-27.2, -111], [-53, -103]] },
    nacho: { ...RSC_.quienes.mecanico, lvl: 4, resc: 'mecanico' }, // con las reglas de verdad: sus tandas y sus entradas
    motor: { ...ZON_.misiones.taller[0].pasos[0].que[0], lvl: 7, zona: [0, 'toma'] },
    generador: { ...ZON_.misiones.taller[0].pasos[1], lvl: 8, zona: [1, 'prende'] },
    paradero: { x: 86, y: 0.15, z: 46, lvl: 2, n: 5, tipos: ['atrasado', 'apretados', 'manoteo'], lejos: 20 },
    plazoleta: { x: -82, y: 0, z: -195, lvl: 3, n: 5, tipos: ['atrasado', 'apretados', 'sirena'], lejos: 20 }
  };
  var qLibre = (x, z, y, r = 0.35) => !eOverlap({ r, h: 1.6, y, paso: 0.45 }, x, z);
  var qPiso = (x, z, y) => cuerpoSuelo(x, z, y, 0.2, 0.45);
  // el mejor rincón a menos de 9 m: el que tiene más lados tapados y aun así deja ver hacia afuera
  var qRincon = C => { let b = null, m = -1; for (let r = 0; r < 9; r += 0.7) for (let g = 0; g < 6.28; g += 0.4) { const x = C.x + Math.cos(g) * r, z = C.z + Math.sin(g) * r, y = qPiso(x, z, C.y); if (Math.abs(y - C.y) > 0.6 || !qLibre(x, z, y) || (C.resc || C.zona) && tapado(C.x, C.y + 1.9, C.z, x, y + 1.9, z)) continue; let t = 0, ab = 0; for (let k = 0; k < 16; k++) { const q = k * 0.3927, d = rayoMuro(x, y + 1.2, z, Math.cos(q), 0, Math.sin(q), 12); if (d < 1.6) t++; if (d > 6) ab++; } if (ab < 3) continue; const v = t - Math.max(0, t - 11) * 2; if (v > m) { m = v; b = { x, y, z }; } } return b || C; };
  var qPelea = (caso, mueve, arma, semilla, tope = 75) => {
    const C = QCASOS[caso], a = ARMAS[arma], st = J.st; ZA.clear(); ZONAS.length = 0; NOISES.length = 0; for (const e of enemies.slice()) removeEnemy(e); for (const c of CAMPS) { c.active = false; c.slots = []; } simSemilla(semilla * 97 + 5); RUT.en = RUT.pide = RUT.turno = null; if (typeof TAC !== 'undefined') TAC.nuevo(J);
    let sem = semilla * 7919 + 3; const az = () => (sem = sem * 16807 % 2147483647) / 2147483647, gau = () => { let s = 0; for (let i = 0; i < 6; i++) s += az(); return (s - 3) / 0.707; };
    const P = qRincon(C), hp = hpMax({ lvl: C.lvl }); J.prog.lvl = C.lvl; Object.assign(st, { x: P.x, y: P.y, z: P.z, vx: 0, vy: 0, vz: 0, onGround: true, hp: 1e6, invuln: 0, inmovil: false, pm: false, dashT: 0, agT: 0, mord: null, zafa: false, sigilo: false, face: 0 }); J.sinLuz = false;
    const mis = C.resc || C.zona, p = C.resc ? nuevoRescate() : C.zona ? Object.assign(nuevaZona(), { m: 'taller:0', paso: C.zona[0] }) : null; let L = [], fin = false; // p: la misión que corre
    if (mis) { const c = J.st.x; J.prog.lvl = C.lvl; Object.assign(J.st, { x: C.x, y: C.y, z: C.z }); if (C.resc) rescUsar(p, J, 'habla', C.resc); else { if (C.que || C.zona[1] === 'toma') { zonaOla(p, C, C.ola); p.oye = { x: P.x, z: P.z, t: ZON_.oyen }; } else { p.on = true; p.va = 0; p.ola = 2; } } Object.assign(J.st, { x: P.x, y: P.y, z: P.z }); }
    else for (let i = 0; i < C.n; i++) for (let k = 0; k < 20; k++) { let x, z; if (C.sale) [x, z] = C.sale[i % C.sale.length]; else { const g = az() * 6.28; x = P.x + Math.cos(g) * C.lejos; z = P.z + Math.sin(g) * C.lejos; } const e = spawnZombieAt(C.tipos[i % C.tipos.length], x + simRR(-1.2, 1.2) * (1 + k * 0.1), z + simRR(-1.2, 1.2) * (1 + k * 0.1), { lvl: C.lvl, y: C.y }); if (e) { e.leash = 70; L.push(e); break; } }
    const pasoMis = dt => { if (C.resc) { const q = p.q[C.resc]; rescOla(q, C.resc, dt, players, []); L = q.ola; fin = q.f !== RESC_FASE.ola; } else { fin = zonaPaso(p, dt, players).length > 0; L = p.L; if (C.zona[1] === 'toma') fin = !L.length; } };
    let mira = 0, blanco = null, desde = 0, tiro = 0, bala = a.cap, rec = 0, err = 0, ex = 0, ey = 0, t = 0, hpv = 0, dmg = 0, golpes = 0, dash = 0, vx = 0, vz = 0, xr = 0, R = [0, 0]; const dt = 1 / 30, acc = {}, vis = new Map(), detras = new Set();
    for (; t < tope && dmg < hp; t += dt) {
      if (mis) { pasoMis(dt); if (fin) break; }
      const V = L.filter(e => enemies.includes(e) && e.hp > 0); for (const e of enemies) if (!L.includes(e) && e.pes) V.push(e); if (!V.length && !mis) break;
      if (!mis) for (const e of V) if (Math.floor(t) !== Math.floor(t - dt)) { e.prov = Math.max(e.prov, 4); e.alert = Math.max(e.alert, 4); if (!e.obj || t < 1) { e.lastX = st.x; e.lastZ = st.z; e.lastY = st.y; } } // como la oleada de verdad (rescLlama)
      for (const e of V) if (vis.get(e) !== e.pes.n) { vis.set(e, e.pes.n); acc[e.pes.acc] = (acc[e.pes.acc] || 0) + 1; }
      // ---- las manos
      const an = e => { const d = Math.atan2(e.z - st.z, e.x - st.x) - mira; return Math.atan2(Math.sin(d), Math.cos(d)); }, D = e => Math.hypot(e.x - st.x, e.z - st.z);
      const v = V.filter(e => D(e) < 30 && (e === blanco || Math.abs(an(e)) < QM.ve || D(e) < QM.oye || dmg > hpv) && !tapado(st.x, st.y + 1.45, st.z, e.x, e.y + (e.air || 0) + e.h * 0.6, e.z)).sort((p, q) => D(p) - D(q))[0]; hpv = dmg;
      if (rec > 0 && (rec -= dt) <= 0) bala = a.modo === 'uno' ? Math.min(a.cap, bala + 1) : a.cap; if (bala <= 0 && rec <= 0) rec = a.recarga;
      if (v) {
        if (blanco !== v) { blanco = v; desde = t + QM.reacciona * (0.7 + 0.6 * az()); } if (t >= err) { err = t + 0.5; ex = gau() * QM.erra * (mueve && Math.hypot(vx, vz) > 1 ? 1.5 : 1); ey = gau() * QM.erra * 0.6; }
        if (t >= desde) { const g = clamp(an(v) + ex, -QM.gira * dt, QM.gira * dt); mira += g; const lim = a.auto ? 0.12 : 0.05;
          if (Math.abs(g) < Math.max(lim, 0) && t >= tiro && bala > 0 && !(rec > 0 && a.modo !== 'uno') && D(v) < a.alcance && !(a.auto && t % 1 > 0.6)) { const oy = st.y + alturaTiro(st), h = v.y + (v.air || 0) + v.h * 0.6 - oy, el = Math.atan2(h, D(v)) + ey, q = mira + (Math.abs(an(v) + ex) < lim ? ex * 0.5 : 0); st.face = -mira - Math.PI / 2; rec = a.modo === 'uno' ? 0 : rec; dispararArma(J, arma, [Math.cos(q) * Math.cos(el), Math.sin(el), Math.sin(q) * Math.cos(el)], { abanico: a.disp }); bala--; tiro = t + Math.max(a.cad, a.auto ? a.cad : QM.entre); } }
      } else { if (dmg > 0 && az() < 0.01) mira += 2; else mira += 0.5 * dt; }
      // ---- los pies: quieto no los usa. El que se mueve mantiene distancia, no se arrincona y se corre cuando algo le avisa
      if (mueve && st.agT <= 0) {
        if ((xr -= dt) <= 0) { xr = 0.25; let mj = -1e9; for (let k = 0; k <= 16; k++) { const g = k * 0.3927, s = k === 16 ? 0 : 3, x = st.x + Math.cos(g) * s, z = st.z + Math.sin(g) * s; let ok = 1; if (s) for (let u = 0.5; u <= s; u += 0.5) { const X = st.x + Math.cos(g) * u, Z = st.z + Math.sin(g) * u, y = qPiso(X, Z, st.y); if (!qLibre(X, Z, y) || Math.abs(y - st.y) > 0.6) { ok = 0; break; } } if (!ok) continue;
            let p = 0; for (const e of V) { const d = Math.hypot(e.x - x, e.z - z); p -= 30 / (d * d + 0.6); if (PES.corta.includes(e.pes.acc) || ['carga', 'empujon', 'bote', 'brinca', 'llora'].includes(e.pes.acc)) { const c = Math.cos(e.pes.dir), w = Math.sin(e.pes.dir), f = (x - e.x) * c + (z - e.z) * w, l = Math.abs((z - e.z) * c - (x - e.x) * w); if (f > -1 && f < 24 && l < 2) p -= (2 - l) * 5; } }
            for (const q of (typeof TAC !== 'undefined' ? TAC.caen : [])) { const d = Math.hypot(q.x - x, q.z - z); if (d < q.r + 0.6) p -= 14 * (1 - d / (q.r + 1)); } // lo que viene por el aire se ve
            let mu = 0; for (let q = 0; q < 8; q++) mu += Math.min(6, rayoMuro(x, st.y + 1, z, Math.cos(q * 0.785), 0, Math.sin(q * 0.785), 6)); p += mu * 0.12 - Math.hypot(x - P.x, z - P.z) * 0.06; if (k < 16 && R[0] * Math.cos(g) + R[1] * Math.sin(g) > 0.5) p += 0.5; if (p > mj) { mj = p; R = [Math.cos(g) * (s ? 1 : 0), Math.sin(g) * (s ? 1 : 0)]; } } }
        const cerca = Math.min(...V.map(D)), vel = cerca < 4 ? 7.5 : 4.6; vx = R[0] * vel; vz = R[1] * vel;
      } else vx = vz = 0;
      const mx = (vx + st.vx) * dt, mz = (vz + st.vz) * dt; if (qLibre(st.x + mx, st.z, st.y)) st.x += mx; else st.vx = 0; if (qLibre(st.x, st.z + mz, st.y)) st.z += mz; else st.vz = 0; st.y = qPiso(st.x, st.z, st.y); st.vx *= 0.88; st.vz *= 0.88; st.vy = 0; if (st.agT > 0) { st.agT -= dt; st.zafa = az() < 0.12; }
      st.invuln -= dt; updateNoises(dt); const h1 = st.hp; pensarEnemigos(dt); if (st.hp < h1) { dmg += h1 - st.hp; golpes++; }
      st.hp = 1e6; for (const e of V) if (D(e) < 9 && Math.abs(an(e)) > 1.9) detras.add(e.id);
    }
    return { cae: dmg >= hp, t: +t.toFixed(1), dano: Math.round(dmg / hp * 100), quedan: L.filter(e => enemies.includes(e)).length, detras: detras.size, acc };
  };`);
function mide(caso, mueve, arma, n, tope) {
  let cae = 0, dano = 0, t = 0, quedan = 0, detras = 0; const acc = {};
  for (let s = 1; s <= n; s++) { const r = evaluar(`qPelea('${caso}',${mueve},'${arma}',${s},${tope || (['nacho', 'motor', 'generador'].includes(caso) ? 150 : 75)})`); cae += r.cae; dano += r.dano; t += r.t; quedan += r.quedan; detras += r.detras; for (const k in r.acc) acc[k] = (acc[k] || 0) + r.acc[k]; }
  return { caso, mueve, arma, cae: +(cae / n).toFixed(2), dano: Math.round(dano / n), t: Math.round(t / n), quedan: +(quedan / n).toFixed(1), detras: +(detras / n).toFixed(1), acc };
}
module.exports = { evaluar, mide, CASOS: ['catalina', 'nacho', 'motor', 'generador', 'paradero', 'plazoleta'] };
if (require.main === module) {
  const { fork } = require('child_process');
  if (process.send) process.on('message', q => process.send(mide(...q)));
  else {
    const n = +process.argv[2] || 12, armas = process.argv[3] ? process.argv[3].split(',') : ['pistol', 'bombeo'], T = { 0: [0, 0], 1: [0, 0] }, cola = [], R = [];
    for (const a of armas) for (const c of process.argv[4] ? process.argv[4].split(',') : module.exports.CASOS) for (const m of [0, 1]) cola.push([c, m, a, n]);
    const total = cola.length, fin = () => {
      R.sort((a, b) => a.arma < b.arma ? -1 : a.arma > b.arma ? 1 : a.caso < b.caso ? -1 : a.caso > b.caso ? 1 : a.mueve - b.mueve);
      for (const r of R) { T[r.mueve][0] += r.cae; T[r.mueve][1]++; console.log(`${r.arma.padEnd(7)} ${r.caso.padEnd(10)} ${r.mueve ? 'se mueve' : 'quieto  '} cae ${(r.cae * 100).toFixed(0).padStart(3)} %  daño ${String(r.dano).padStart(3)} %  ${String(r.t).padStart(3)} s  quedan ${r.quedan}  por la espalda ${r.detras}` + (process.argv.includes('-v') ? ' ' + JSON.stringify(r.acc) : '')); }
      console.log(`TOTAL quieto cae ${(T[0][0] / T[0][1] * 100).toFixed(0)} % · moviéndose ${(T[1][0] / T[1][1] * 100).toFixed(0)} %`);
    };
    for (let i = 0; i < Math.min(4, require('os').cpus().length); i++) { const h = fork(__filename), da = () => cola.length ? h.send(cola.shift()) : h.kill(); h.on('message', r => { R.push(r); da(); if (R.length === total) fin(); }); da(); }
  }
}
