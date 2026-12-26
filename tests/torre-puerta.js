// El final de la torre médica (js/juego/torre-puerta.js) en Node: bajar la cortina, los golpes, la tranca, la máquina de bebidas y la radio.
// Uso: node tests/torre-puerta.js
process.env.MAPA_PRUEBA = 'real';
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} puerta.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  RUT.ms = Infinity;
  for (const u of DUS) if ([PAJARITOS.u, PT.u, ...PAJARITOS.u2].includes(u)) while (!stepDU(u, performance.now(), 1e9));
  var C = CONFIG.avanzadas.torre, F = PTA_F, Q = PTA_Q, J = [players[0]], A;
  var va = (q, j = J[0]) => Object.assign(j.st, { x: q.x, y: 0.17, z: q.z, vx: 0, vy: 0, vz: 0, onGround: true });
  var sala = (n = 1) => { for (const e of enemies.slice()) removeEnemy(e); SEGURAS.length = 0; simSemilla(5); while (J.length < n) J.push(addPlayer()); while (J.length > n) removePlayer(J.pop());
    J.forEach(j => { Object.assign(j.st, { hp: 1e6, inmovil: false }); va(ptaP(2.75, -4), j); }); if (A) avanzadaCalmar(A); A = nuevaAvanzada('torre', { fase: 2, vencido: true, hechos: {} }); A.pta = ptaNueva(); const L = []; ptaParte(A, L); return L.map(e => e.t); };
  var LOG = [];
  var pasa = (s, cada) => { const L = []; for (let t = 0; t < s; t += 0.05) { J.forEach(j => { j.st.hp = 1e6; j.st.invuln = 1; }); pensarEnemigos(0.05); L.push(...avanzadaPaso(A, 0.05, J).map(e => e.t)); if (cada && cada(L) === false) break; } return L; };
  var usa = (que, j = J[0]) => avanzadaUsar(A, j, 'puerta', que);
  var baja = () => { va(Q.baja); usa('baja'); pasa(C && PTA_.baja + 0.5, () => A.pta.f === F.cae); };
  var llegan = () => pasa(30, () => ptaAfuera(A).length < 2 ? undefined : false);
  var libre = (q, y = 0.17) => !qBoxes(q.x - 1, q.x + 1, q.z - 1, q.z + 1).some(b => q.x + R > b.x0 && q.x - R < b.x1 && q.z + R > b.z0 && q.z - R < b.z1 && y + 1.5 > b.y0 && y + 0.3 < b.y1);
`);

prueba('elCaminoEstaLibre', `sala(); A.pta.f = F.aguanta; ptaCajas(A); const mal = []; for (const k of ['baja', 'afirma', 'pone', 'radio', 'tranca']) if (!libre(Q[k])) mal.push(k); // y todo el trecho que recorre la máquina, con quien la empuja detrás
  for (let i = 0; i <= 20; i++) { A.pta.maq = i / 20; PTA_CAJAS.k = -1; ptaCajas(A); const c = ptaMaq(A.pta), mias = new Set([...PTA_CAJAS.maq, ...PTA_CAJAS.cor]); if (!libre(ptaEmpuja(A.pta))) mal.push('empuja ' + i); if (i < 19 && qBoxes(c.x - 0.6, c.x + 0.6, c.z - 0.6, c.z + 0.6).some(b => !mias.has(b) && b.y1 > 0.5 && b.y0 < 1.5 && Math.abs((b.x0 + b.x1) / 2 - c.x) < 0.5 && Math.abs((b.z0 + b.z1) / 2 - c.z) < 0.5)) mal.push('choca ' + i); }
  return { ok: !mal.length, mal };`);

prueba('noSeGanaHastaLaPuerta', `const L = sala(); const g = avzGanada(A), v = avzVota(A), s = inSafe(C.x, C.z), otras = A.accesos.slice(1).every(c => c.vida > 0); pasa(10); return { ok: L.join() === 'puerta' && !g && !v && !s && otras && A.pta.f === F.cae && !avzOleada(A).length, L };`);

prueba('laCortinaCierraElPaso', `sala(); const cruza = () => { va(ptaP(2.75, -2)); const a = ptaP(0, 0), b = ptaP(0, 1); for (let i = 0; i < 90; i++) { J[0].cam.yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)); physics(1 / 60, { ix: 0, iz: 1 }); } const p = J[0].st, d = (p.x - ptaP(2.75, 0).x) * (b.x - a.x) + (p.z - ptaP(2.75, 0).z) * (b.z - a.z); return d > 0.6; };
  const antes = cruza(); baja(); const f = A.pta.f, despues = cruza(); return { ok: antes && f === F.aguanta && !despues, antes, f, despues };`);

prueba('sinNadieCedeYSeMeten', `sala(); baja(); va(ptaP(2.75, -6)); llegan(); const L = pasa(60, L => L.includes('pta_entran') ? false : undefined); const dentro = enemies.filter(e => e.ola === null && Math.hypot(e.x - Q.afirma.x, e.z - Q.afirma.z) < 4).length;
  return { ok: L.includes('pta_aviso') && L.filter(e => e === 'pta_golpe').length >= 3 && L.includes('pta_entran') && dentro > 0 && A.pta.f === F.aguanta && A.pta.cede < 0.6, L, dentro };`);

prueba('conLaEspaldaNoTermina', `sala(); baja(); const L = pasa(75, () => { if (A.pta.at.get(J[0].id) !== 'afirma') { va(Q.afirma); usa('afirma'); } }); // aguanta lo que quiera, pero a pulso no se resuelve
  return { ok: !L.includes('pta_entran') && L.filter(e => e === 'pta_golpe').length > 6 && A.pta.f === F.aguanta && A.pta.cede < 0.05 && L.filter(e => e === 'pta_frase').length === 3, golpes: L.filter(e => e === 'pta_golpe').length, cede: A.pta.cede };`);

prueba('elGolpeBotaLaTranca', `sala(); baja(); llegan(); va(Q.tranca); usa('tranca'); const lleva = A.cargas.get(J[0].id); const L = pasa(30, L => { if (A.pta.gol < 0.8 && A.pta.quedan) { if (A.pta.at.get(J[0].id) !== 'pone') { va(Q.pone); usa('pone'); } } if (L.includes('pta_cae')) return false; });
  const suelta = ptaTranca(A); return { ok: lleva === 'tranca' && L.includes('pta_cae') && !A.pta.tranca && !A.cargas.size && Math.hypot(suelta.x - Q.pone.x, suelta.z - Q.pone.z) < 1.3, L };`);

// jugando solo, a pie y sin adelantarse: afirma mientras vienen y corre entre tanda y tanda
prueba('unaPersonaPuede', `sala(); baja(); let t = 0, entran = 0, plan = 'tranca'; const j = J[0], V = 3.6, camina = (q, lento) => { const dx = q.x - j.st.x, dz = q.z - j.st.z, d = Math.hypot(dx, dz), v = Math.min(d, (lento ? 2.6 : V) * 0.05); if (d > 0.15) { if (d > 0.35) A.pta.at.delete(j.id); j.st.x += dx / d * v; j.st.z += dz / d * v; } return d < 0.35; };
  const L = pasa(240, L => { t += 0.05; const p = A.pta; if (p.f !== F.aguanta) return false; for (const e of enemies.slice()) if (e.ola === null) { entran++; removeEnemy(e); }
    const lleva = A.cargas.get(j.id), hay = p.at.get(j.id);
    if (p.quedan || p.gol < 2) { if (!lleva && p.cede > 0.45) { if (camina(Q.afirma) && hay !== 'afirma') usa('afirma'); return; } }
    if (!p.tranca) { if (!lleva) { if (camina(Q.tranca)) usa('tranca'); } else if (p.quedan || p.gol < 3) camina(ptaP(2.75, -2.4), true); else if (camina(Q.pone, true) && hay !== 'pone') usa('pone'); return; }
    const q = ptaEmpuja(p); if (camina(q) && hay !== 'empuja') usa('empuja'); });
  return { ok: A.pta.f === F.radio && L.includes('pta_tranca') && L.includes('pta_queda') && t > 25 && t < 200, t: Math.round(t), entran, golpes: L.filter(e => e === 'pta_golpe').length };`);

prueba('laMaquinaEsperaLaTranca', `sala(); baja(); A.pta.gol = 999; pasa(PTA_.maquina.seg + 4, () => { va(ptaEmpuja(A.pta)); if (A.pta.at.get(J[0].id) !== 'empuja') usa('empuja'); }); const a = A.pta.maq, tr = A.pta.traba; A.pta.tranca = true; pasa(PTA_.maquina.seg, () => { va(ptaEmpuja(A.pta)); if (A.pta.f === F.aguanta && A.pta.at.get(J[0].id) !== 'empuja') usa('empuja'); });
  return { ok: Math.abs(a - PTA_.maquina.espera) < 0.01 && tr === 'tranca' && A.pta.f === F.radio, a, tr };`);

prueba('entreDosSeReparten', `sala(2); va(Q.baja); usa('baja'); pasa(PTA_.baja + 1, () => A.pta.f === F.cae); A.cargas.set(J[1].id, 'tranca'); const L = pasa(40, L => { if (A.pta.at.get(J[0].id) !== 'afirma') { va(Q.afirma); usa('afirma'); } if (L.includes('pta_golpe') && A.pta.at.get(J[1].id) !== 'pone') { va(Q.pone, J[1]); usa('pone', J[1]); } if (A.pta.tranca) return false; });
  const r = { ok: A.pta.tranca && !L.includes('pta_cae') && A.pta.cede < 0.05, L }; sala(1); return r;`);

prueba('laRadioCierraLaMision', `sala(); baja(); Object.assign(A.pta, { f: F.radio, tranca: true, maq: 1 }); va(Q.radio); const L = usa('radio').map(e => e.t); pasa(0.2); const g = JSON.parse(JSON.stringify(avanzadaGuardada(A))), B = nuevaAvanzada('torre', g), vieja = nuevaAvanzada('torre', { fase: 2, vencido: true, hechos: {} });
  return { ok: L.join() === 'pta_radio,vencido' && avzGanada(A) && avzVota(A) && inSafe(C.x, C.z) && avzRotos(A) === 3 && avzGanada(B) && B.pta.f === F.hecha && avzGanada(vieja) && vieja.pta.f === F.vieja, L, g: g.pta };`);

prueba('aMediasSeRetoma', `sala(); baja(); const g = JSON.parse(JSON.stringify(avanzadaGuardada(A))), B = nuevaAvanzada('torre', g), S = misionesGuardadas({ torre: g }); va({ x: C.x + 400, z: C.z }); const L = pasa(PTA_.olvido + 1); return { ok: B.pta.f === F.cae && !avzGanada(B) && S.torre.pta === 1 && L.includes('pta_abierta') && A.pta.f === F.cae && !avzOleada(A).length, g: g.pta, L };`);
console.log(fallas ? `${fallas} prueba(s) de torre-puerta fallaron` : 'torre-puerta OK');
process.exit(fallas ? 1 : 0);
