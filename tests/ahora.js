// Qué toca hacer, dicho en la calle (js/juego/ahora-vista.js): cuándo sale, cuándo se calla, qué misión dice y la punta del minimapa.
// Uso: node tests/ahora.js   (SIN_GPU=1 en un equipo sin tarjeta de video). No saca fotos.
const path = require('path'), { chromium } = require('playwright');
let fallas = 0; const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} ahora.${n} ${JSON.stringify(d)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: process.env.SIN_GPU ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; renderPost = () => {}; } catch (e) { return setTimeout(f, 20); } }; f(); });
    await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?prueba=real&solo&intro=no', { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 240000 });
    await p.evaluate(() => $('irSolo').click()); await p.waitForTimeout(500); await p.evaluate(() => $('eligeEntrar').click()); await p.waitForFunction(() => started, null, { timeout: 240000 });
    // el bucle queda en pausa y los cuadros van a mano
    const r = await p.evaluate(() => {
      paused = true; const o = {}, A = ciclo.alijo, corre = s => { paused = false; RADIO.va = null; RADIO.cola.length = 0; for (let t = 0; t < s; t += 0.1) updAhora(0.1); paused = true; }, ve = () => AHV.el.hidden ? '' : AHV.el.innerText.replace(/\s+/g, ' ');
      const calle = () => { for (const e of enemies.slice()) removeEnemy(e); Object.assign(st, { x: 58, y: 0.2, z: -40, pm: false, hp: 100, inmovil: false }); }, elige = () => { const L = tabVer(); TABV.sigue = tableroSigue(A, L); TABV.aqui = ahoraAqui(L, TABV.sigue); };
      A.gente = ['medica']; A.sigue = 'r:mecanico'; calle(); elige(); st.pm = true; corre(4); o.base = ve(); st.pm = false; corre(1); o.pronto = ve(); corre(1.2); o.sale = ve(); o.t = AHV.t; corre(AHV.t + 0.3); o.seVa = ve(); corre(20); o.callada = ve();
      for (let i = 0; i < 400 && !ve(); i++) corre(0.5); o.repite = ve(); corre(AHV.t + 0.3);
      A.sigue = 'e:medica'; elige(); AVZ && (SALIDA.hidden = false); corre(3); o.panel = ve(); SALIDA.hidden = true; corre(2); o.cambia = ve(); SALIDA.hidden = false; corre(0.2); o.cede = ve(); SALIDA.hidden = true;
      paused = false; RADIO.va = { texto: 'x' }; A.sigue = 'r:mecanico'; elige(); for (let i = 0; i < 40; i++) updAhora(0.1); o.radio = ve(); paused = true;
      // la misión grande que está aquí mismo manda sobre la que se sigue en otra parte
      A.gente = []; const L0 = tabVer().find(q => q.id === 'r:mecanico'); Object.assign(st, { x: L0.donde.x + 8, z: L0.donde.z }); A.sigue = 'torre'; elige(); o.aqui = TABV.aqui.id; A.gente = ['mecanico']; A.sigue = 'e:mecanico'; Object.assign(st, { x: 36, z: 95 }); elige(); o.sigue = TABV.aqui.id;
      const q0 = tabRescate({ gente: [] }, tabMis(), 'mecanico'), q1 = tabRescate({ gente: [] }, tabMis(), 'medica'); o.aca = [q0.aca({ x: q0.donde.x + 30, z: q0.donde.z }), q0.aca({ x: 0, z: 0 }), q1.aca({ x: 60, z: 0 }), q1.aca({ x: q1.donde.x + 20, z: q1.donde.z })];
      const m = []; const c = new Proxy({}, { get: (q, k) => k === 'translate' ? (x, z) => m.push([x, z]) : () => {}, set: () => true }); Object.assign(st, { x: -300, z: 0 }); elige(); tableroMapa(c, x => 70 + (x - st.x) * 0.85, z => 70 + (z - st.z) * 0.85); o.punta = m[0];
      // buscar una pieza en tres lugares lejanos: una punta por lugar y los metros solo en la más cercana. El dorado es solo de lo que toca
      A.gente = ['medica', 'mecanico']; A.sigue = 'z:taller'; A.pz = {}; Object.assign(ZONV.p, nuevaZona(), { m: 'taller:0', paso: 0 }); pzNace(ZONV.p, A); m.length = 0; const metros = [], dora = []; const d = new Proxy({}, { get: (q, k) => k === 'translate' ? (x, z) => m.push([x, z]) : k === 'fillText' ? t => metros.push(t) : k === 'fill' ? () => dora.push(q.fillStyle) : () => {}, set: (q, k, v) => { q[k] = v; return true; } });
      Object.assign(st, { x: 60, z: 8 }); elige(); const X = x => 70 + (x - st.x) * 0.85, Z = z => 70 + (z - st.z) * 0.85; tableroMapa(d, X, Z); o.tres = [zonaFaltan().length, m.length, metros]; dora.length = 0; mapaPm(d, 70, 70); mapaOtra(d, 70, 70); datoSigno(d, 70, 70); o.otros = dora.includes(MAPA.ocre); mapaMeta(d, 70, 70); o.meta = dora.includes(MAPA.ocre);
      // el farol al lado de lo que se usa: prendido, sin tapar el paso, apagado al cumplir, y al reusarlo la luz se muda con él
      A.pend = []; A.enc = {}; Object.assign(PENV.p, nuevoPend()); Object.assign(ZONV.p, nuevaZona()); const far = q => { Object.assign(st, { x: q.x + 1, y: q.y, z: q.z + 1, pm: false }); for (let i = 0; i < 2; i++) updFarolMision(1); const f = FMV.L.filter(o => o.va)[0]; return f ? [f.k, f.g.visible, !f.luz.off, Math.hypot(f.luz.x - f.g.position.x, f.luz.z - f.g.position.z) < 0.01 && Math.hypot(f.luz.x - q.x, f.luz.z - q.z) < 2.5, LS.includes(f.luz)] : null; };
      const d1 = PEN_.lista[0].deja, d2 = PEN_.lista[1].deja, LS0 = LS.length; o.farol = [far(d1)]; A.pend = ['luis']; o.farol.push(far(d1), far(d2)); st.pm = true; updFarolMision(1); o.farol.push(FMV.L.some(o => o.va || o.g.visible), LS.length - LS0); st.pm = false;
      // la antena, la manivela y la aguja se mueven con lo que pasa, y quietas se quedan
      const cosa = (z, q) => { const [a, i] = z.split(':'), n = ZON_.misiones[a][i].pasos.findIndex(s => s.junto), s = ZON_.misiones[a][i].pasos[n]; Object.assign(st, { x: s.x + 1, y: s.y, z: s.z + 1, pm: false }); const p = Object.assign(nuevaZona(), { m: z, paso: n, on: !!q, q }); for (let k = 0; k < 40; k++) updCosasZona(0.05, p); const c = ZCO.L.find(c => c.m === z), g = c.gira ? c.gira.rotation : ZONV.g[z + ':' + n].g.userData.aguja.rotation; return [c.g.visible, +g.y.toFixed(2), +g.z.toFixed(2)]; };
      o.cosas = [cosa('anden:1', { v: 0 }), cosa('anden:1', { v: 2 }), cosa('anden:1', null), cosa('anden:0', null), cosa('anden:0', { u: true }), cosa('enfermeria:0', { v: 0 }), cosa('enfermeria:0', { v: 0.75 }), cosa('enfermeria:0', { v: 0 })]; st.pm = true; updCosasZona(0.05, ZONV.p); o.cosas.push(ZCO.L.some(c => c.g?.visible)); st.pm = false;
      // donde iba cada pendiente se ve de quién era: nada hundido en el mueble ni flotando, y el medio libre para dejar la cosa. Las velas prenden solo cuando se ven
      o.lugares = PEN_.lista.filter(q => PEND_LUGAR[q.id]).map(q => { const g = pendMueble(q.iba.prop), n = g.children.length, alto = new THREE.Box3().setFromObject(g).max.y, c = pendMalla(q.cosa), y = pendEncima(g); PEND_LUGAR[q.id](g); const L = g.children.slice(n); c.position.y = y; c.updateMatrixWorld(true); g.updateMatrixWorld(true); const C = new THREE.Box3().setFromObject(c).expandByScalar(-0.012), D = new THREE.Box3();
        const choca = L.filter(m => { const b = new THREE.Box3().setFromObject(m); D.union(b); return b.intersectsBox(C); }).length; return [q.id, choca, +(D.min.y - (q.iba.junto || ['patricio', 'teresa'].includes(q.id) ? 0 : q.id === 'raul' ? 0.98 : q.iba.prop === 'silla' ? alto : y)).toFixed(3)]; });
      // y donde se recoge: lo de alrededor no se mete en la cosa, no se hunde en el piso, y lo que cae del vestido se va con él
      o.origenes = PEN_.lista.filter(q => PEND_DEJA[q.id]).map(q => { const g = pendMueble(q.deja.prop), n = g.children.length, c = pendMalla(q.cosa); c.position.set(0, pendEncima(g), q.deja.en?.[2] || 0); c.updateMatrixWorld(true); const C = new THREE.Box3().setFromObject(c).expandByScalar(-0.012), k = c.children.length; PEND_DEJA[q.id](g, c); g.updateMatrixWorld(true); const D = new THREE.Box3();
        const choca = g.children.slice(n).filter(m => { D.union(new THREE.Box3().setFromObject(m)); return m.isGroup ? m.children.some(h => new THREE.Box3().setFromObject(h).intersectsBox(C)) : new THREE.Box3().setFromObject(m).intersectsBox(C); }).length; return [q.id, choca, +D.min.y.toFixed(3), c.children.length - k]; });
      const eq = PEN_.lista.find(q => q.id === 'elena'), LSv = () => PENV.g.elena.luz.off; Object.assign(st, { x: eq.iba.x, y: eq.iba.y, z: eq.iba.z, pm: false }); pendDibuja(eq, PENV.p, true, false); o.velas = [LSv()]; st.pm = true; pendDibuja(eq, PENV.p, true, false); o.velas.push(LSv()); st.pm = false;
      return o; });
    { const [a0, a1, a2, b0, b1, m0, m1, m2, base] = r.cosas; prueba('loQueSeUsaSeMueve', [a0, a1, b1, m1].every(q => q[0]) && a0[1] === 0 && Math.abs(a1[1] + 1.57) < 0.02 && a2[1] === a1[1] && b0[2] === 0 && b1[2] !== 0 && m0[2] > 2.1 && m1[2] < -1 && m2[2] > 2.1 && !base, r.cosas); }
    prueba('elLugarCuentaDeQuien', r.lugares.length === 11 && r.lugares.every(([, choca, y]) => !choca && y > -0.03 && y < 0.03) && r.velas[0] === false && r.velas[1] === true, [r.lugares, r.velas]);
    prueba('elOrigenCuentaDeQuien', r.origenes.length === 5 && r.origenes.every(([id, choca, y, cae]) => !choca && y > -0.02 && cae === (id === 'marta' ? 1 : 0)), r.origenes);
    { const [a, ya, c, base, luces] = r.farol; prueba('farolDondeSeUsa', a?.[0] === 'luisa' && a.slice(1).every(Boolean) && ya === null && c?.[0] === 'ivana' && c.slice(1).every(Boolean) && !base && luces <= 1, r.farol); }
    prueba('sale', !r.base && !r.pronto && /Rescatar a Nacho .*Mercado/.test(r.sale) && r.t > 5 && r.t < 14, r);
    prueba('noMolesta', !r.seVa && !r.callada && !r.panel && !r.cede && !r.radio && /Nacho/.test(r.repite) && /antibióticos .*farmacia/.test(r.cambia), { repite: r.repite, cambia: r.cambia });
    prueba('laQueEstaAqui', r.aqui === 'r:mecanico' && r.sigue === 'e:mecanico', { aqui: r.aqui, sigue: r.sigue });
    prueba('siYaLlegaste', /^Bajen por la rampa/.test(r.aca[0]) && !r.aca[1] && !r.aca[2] && /mesón/.test(r.aca[3]), r.aca);
    prueba('puntaEnElBorde', !!r.punta && Math.abs(Math.hypot(r.punta[0] - 70, r.punta[1] - 70) - 62) < 0.1 && r.punta[0] > 100, { punta: r.punta });
    prueba('unaPuntaPorLugar', r.tres[0] === 3 && r.tres[1] === 3 && r.tres[2].length === 1 && / m$/.test(r.tres[2][0]) && !r.otros && r.meta, { tres: r.tres, otros: r.otros, meta: r.meta });
    prueba('sinErrores', !errs.length, errs.slice(0, 4));
  } catch (e) { fallas++; console.log('✗ ahora ' + (e.stack || e.message).slice(0, 600)); } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de ahora fallaron` : 'ahora OK'); process.exit(fallas ? 1 : 0);
})();
