// La cinemática de «El filtro» cuadro a cuadro, sin dibujar: cada cosa va en la mano que la lleva, el cuerpo tendido toca la arena, nada salta y al terminar no queda nada puesto.
// Uso: node tests/intro-cine.js   Abre el juego como archivo, sin servidor ni fotos (~40 s).
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), RAIZ = path.join(__dirname, '..');
const URL = 'file:///' + path.join(RAIZ, 'index.html').replace(/\\/g, '/') + '?prueba=real&intro';
(async () => {
  const exe = process.env.CHROMIUM; // otro navegador, si el de Playwright no está instalado
  const b = await chromium.launch({ ...(exe && fs.existsSync(exe) ? { executablePath: exe } : {}), args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] : ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  let fallas = 0;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    // el reloj lo lleva la prueba: mientras carga, de a poco; después, un cuadro cada vez que se pide
    await p.addInitScript(() => { const real = performance.now.bind(performance); let v = null, Q = null; performance.now = () => v === null ? real() : v; window.requestAnimationFrame = f => Q ? Q.push(f) : setTimeout(() => f(real()), 1500); window.__congela = () => { v = real(); Q = []; }; window.__paso = ms => { v += ms; const L = Q; Q = []; for (const f of L) f(v); }; });
    await p.goto(URL, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__cv && typeof introCine === 'function', null, { timeout: 120000 });
    const r = await p.evaluate(async () => {
      __congela(); renderPost = () => {}; const R = {}, ok = (n, v, d) => R[n] = [!!v, d], pausa = ms => new Promise(f => setTimeout(f, ms)), en = o => o.getWorldPosition(new THREE.Vector3()), r2 = v => +v.toFixed(2);
      $('irSolo').click(); await pausa(300); $('eligeEntrar').click();
      for (let n = 0; INT.fase !== INT_F.cine && n < 2500; n++) { __paso(33.34); if (n % 5 === 0) await pausa(0); }
      const mano = (K, s) => { const A = s > 0 ? K.armR : K.armL; A.wr.updateWorldMatrix(true, false); return A.wr.localToWorld(new THREE.Vector3(0, -0.09, 0)); }, V = {}, salta = [], piso = [], E = () => INT.g.el.K, cerca0 = camera.near;
      const latigo = [], hacia = [], codoA = {}; // el codo no salta de un cuadro a otro ni se dobla hacia el cuerpo
      const doblez = (k, K) => { K.player.updateMatrixWorld(true); for (const [A, s] of [[K.armR, 1], [K.armL, -1]]) { const en = o => K.chest.worldToLocal(o.getWorldPosition(new THREE.Vector3())).sub(A.sh.position), e = en(A.el), d = en(A.wr).normalize(), q = codoA[k + s]; if (q && q.distanceTo(e) > 0.3) latigo.push([r2(INT.t), k, s]); codoA[k + s] = e.clone(); e.addScaledVector(d, -e.dot(d)); if (e.length() > 0.05 && e.x * s / e.length() < -0.45) hacia.push(k + ' ' + r2(INT.t)); } };
      const codo = [], dobles = [], pasoCam = []; let camA = null; // el brazo de ella contra su tronco, y mis brazos de primera persona mientras se me ve entero
      const brazo = () => { const K = E(), w = new THREE.Vector3(), e = new THREE.Vector3(), q = new THREE.Vector3(), en = (o, v) => K.chest.worldToLocal(o.getWorldPosition(v)); K.player.updateMatrixWorld(true); let pen = 0;
        for (const A of [K.armR, K.armL]) { en(A.el, e); en(A.wr, w); for (const k of [0, 0.25, 0.5, 0.75]) { q.copy(e).lerp(w, k); pen = Math.max(pen, _dentro(K.torso, q.x, q.y, q.z, 0.03)); } } return pen; };
      setFP(true); let n = 0, fuera = 0; const hasta = async t => { while (INT.t < t && INT.fase === INT_F.cine && n < 3600) { __paso(33.34); if (++n % 60 === 0) await pausa(0);
        for (const [k, o] of [['ella', E().head], ['yo', CUERPO.head], ['caderaElla', E().spine], ['caderaYo', CUERPO.spine]]) { const q = en(o), a = V[k]; if (a && q.distanceTo(a) > 0.4) salta.push([r2(INT.t), k, r2(q.distanceTo(a))]); V[k] = q; }
        if (INT.t > 0.1 && INT.t < INT_PARA) { const q = en(CUERPO.spine); piso.push([r2(INT.t), r2(q.y - groundYAt(q.x, q.z, st.y + 0.5))]); } if (INT_LUCES.length > 3) fuera++;
        if (INT.t > 3 && INT.t < INT_PARA) { if (INT.t < 19 || INT.t > 21) doblez('ella', E()); else delete codoA.ella1; doblez('yo', CUERPO); if (INT.t < 27) for (let i = 0; i < 4; i++) doblez('runner' + i, INT.g['cua' + i].K); }
        if (INT.t > 3 && INT.t < INT_PARA) { const h = brazo(); if (h > 0.02) codo.push([r2(INT.t), r2(h)]); }
        if (INT.fase === INT_F.cine && (fpArma.g?.visible || fpBrazos.K?.player.visible)) dobles.push(r2(INT.t)); if (INT.fase === INT_F.cine && INT.t > 56.3 && !player.visible && (INT.g.filtro.visible || INT.g.radio.visible)) dobles.push(['flota', r2(INT.t)]);
        if (INT.t > 56.3) { if (camA && camA.distanceTo(camera.position) > 0.6) pasoCam.push([r2(INT.t), r2(camA.distanceTo(camera.position))]); camA = camera.position.clone(); } } };
      const muertes = [], muere0 = introMuerte; { const va = {}; introMuerte = (i, ...q) => { const u = q[3]; if (!(i in va)) muertes.push(i); else if (u < va[i]) muertes.push('otra vez ' + i); va[i] = u; return muere0(i, ...q); }; }
      const alza = [];
      const vuela = []; await hasta(-9); vuela.push(INT.g.suelo[3].position.y - INT.O.y); await hasta(-4.8); vuela.push(INT.g.suelo[3].position.y - INT.O.y, INT.g.suelo[3].position.distanceTo(cineS(INT.O, ...INT_SUELO[3], 0.05))); ok('caeLaBengala', vuela[0] > 10 && vuela[1] < 0.3 && vuela[2] < 0.2, vuela.map(r2));
      let salto = 0; while (INT.t < 0.4) { await hasta(INT.t + 0.02); salto = Math.max(salto, INT.g.cua1.s.y - groundYAt(INT.g.cua1.s.x, INT.g.cua1.s.z, 0.5)); } ok('unoMeSalta', salto > 1, r2(salto));
      ok('elReloj', Math.abs(introHora(introT(30)) - 30) < 1e-6 && Math.abs(introHora(INT_DURA) - INT_.cine) < 1e-6 && introRitmo(INT_HIELO[0] + 1) < 0.05 && introHora(0) === INT_.reloj.de, r2(INT_DURA));
      { let mal = 0, antes = -99; for (let T = 0; T <= INT_DURA; T += 1 / 120) { const t = introHora(T); if (t < antes) mal++; antes = t; } ok('elRelojNoRetrocede', !mal && INT_.reloj.lentos[1][0] === 19.17, mal); } // nada se ve dos veces
      await hasta(12.05); const F = INT.g; const m1 = mano(E(), 1).distanceTo(en(F.viejo));
      await hasta(14); const m2 = mano(E(), 1).distanceTo(en(F.filtro)); await hasta(17.6); const m3 = mano(E(), 1).distanceTo(en(F.jeringa));
      await hasta(18.55); while (INT.t < 19.12) { await hasta(INT.t + 0.02); const K = E(); K.player.updateMatrixWorld(true); const h = K.chest.worldToLocal(mano(K, 1)); alza.push([r2(INT.t), r2(h.x), r2(h.y), r2(h.z)]); }
      ok('laJeringaEnAltoVaDelante', alza.length > 5 && alza.every(q => q[3] < -0.12) && Math.max(...alza.map(q => q[2])) > 0.3, alza.filter((q, i) => i % 6 === 0)); // el brazo sube por delante del pecho, nunca hacia la espalda
      await hasta(19.4); const punta = cineAguja(E(), 0.09).distanceTo(en(CUERPO.chest)); await hasta(23.6); const m4 = mano(E(), 1).distanceTo(en(F.radio)); await hasta(26); const m5 = mano(CUERPO, 1).distanceTo(en(F.radio));
      ok('enLaMano', [m1, m2, m3, m4, m5].every(d => d < 0.16), [m1, m2, m3, m4, m5].map(r2)); ok('laAgujaEntraEnElPecho', punta < 0.25, r2(punta));
      // las cuatro muertes: el puño del Ariete lleva a Manuel, el cable sube a Marín, El Ahogado arrastra a Ariel y El Sudario se lleva a Giuliano; el arma y la luz quedan, y la luz se apaga
      const cua = i => F['cua' + i], alto = i => en(cua(i).K.chest).y - INT.O.y, jefe = k => enemies.find(e => e.jk === k), lejos = (i, e) => Math.hypot(cua(i).s.x - e.x, cua(i).s.z - e.z), M = {}, visto = i => cua(i).K.player.visible, caen = INT_.caen;
      await hasta(caen.ariete.t + 0.7); M.manuelArriba = alto(0); M.manuelEnElPuno = lejos(0, jefe('ariete')); M.balas0 = cua(0).K.gunM.visible; await hasta(caen.ariete.t + 2.9); M.manuelCae = alto(0); M.manuelSuelto = !!cua(0).K.rag;
      await hasta(caen.tendido.t + 1.3); M.marinArriba = alto(1); M.cable = jefe('tendido').zm.K.lat.visible; await hasta(caen.ahogado.t + 0.02); M.marinCae = alto(1);
      const x0 = en(cua(2).K.head); await hasta(caen.ahogado.t + 2.2); M.arrastra = x0.distanceTo(en(cua(2).K.head)); M.tendido = alto(2); await hasta(caen.sudario.t + 1); const luz = F.fierros[3].luz; M.luzQueda = luz.visible; await hasta(caen.sudario.t + 2.22); M.luzMuere = !luz.visible; M.seFueron = !visto(2) && !visto(3); M.fierros = F.fierros.filter(o => o && o.visible && Math.abs(o.position.y - o.piso) < 0.1).length;
      ok('muereCadaUno', M.manuelArriba > 3 && M.manuelEnElPuno < 4 && M.balas0 && M.manuelCae < 0.6 && M.manuelSuelto && M.marinArriba > 3 && M.cable && M.marinCae < 0.7 && M.arrastra > 3 && M.tendido < 0.9 && M.luzQueda && M.luzMuere && M.seFueron && M.fierros === 4, Object.fromEntries(Object.entries(M).map(([k, v]) => [k, typeof v === 'number' ? r2(v) : v])));
      ok('cadaMuerteUnaVez', muertes.join() === '0,1,2,3', muertes);
      await hasta(45.5); ok('soloQuedaElla', [0, 1, 2, 3].every(i => !cua(i).K.faroE?.visible && !F.suelo[i].visible) && F.el.K.faroE.visible);
      await hasta(47.6); const sube = mano(E(), -1).y - en(E().head).y; ok('alzaLaBengala', sube > 0.05 && F.bengala.visible, r2(sube));
      await hasta(51); const h = en(E().head), encima = enemies.filter(e => !e.isBoss && Math.hypot(e.x - h.x, e.z - h.z) < 3.2).length; ok('laTapan', encima >= 6, encima);
      await hasta(54.8); ok('titulo', +introTit.style.opacity === 1 && camera.position.distanceTo(en(CUERPO.head)) < 4, introTit.style.opacity);
      await hasta(60); { const mal = piso.filter(([t, y]) => y < 0.02 || y > (t < 26 ? 0.3 : 0.62)); ok('cuerpoEnLaArena', piso.length > 500 && !mal.length, [piso.length, ...mal.slice(0, 4), ...mal.slice(-2)]); } ok('codoFueraDelCuerpo', !codo.length, codo.slice(0, 8)); ok('elCodoNoSalta', !latigo.length, latigo.slice(0, 6)); ok('codoHaciaAfuera', hacia.length < 40, [hacia.length, ...hacia.slice(0, 8)]); ok('sinBrazosDobles', !dobles.length, dobles.slice(0, 4)); ok('laCamaraEntraSuave', !pasoCam.length, pasoCam); ok('nadaSalta', !salta.length, salta.slice(0, 6)); ok('sinLucesDeMas', !fuera, fuera);
      for (let i = 0; i < 4; i++) __paso(33.34); ok('alCorrerSusBrazos', fpBrazos.K?.player.visible && (FPC.on || !player.visible), [FPC.on, player.visible, !!fpBrazos.K?.player.visible]); // en primera persona van los brazos de la vista y, con cuerpo propio, una copia sin brazos (primera-cuerpo.js) setFP(false); __paso(33.34); { const f = CUERPO.filtroE, v = CUERPO.voc; ok('correConSuFiltro', f && f.visible && f.parent === CUERPO.head && CUERPO.radioE.visible && player.visible, v); CUERPO.voc = 'medica'; INT.p.fase = INT_F.hecha; introFiltros(false); ok('conVocacionSeLoSaca', !f.visible && !CUERPO.radioE.visible); CUERPO.voc = v; INT.p.fase = INT_F.huida; introFiltros(false); } ok('quedaLimpio', INT.fase === INT_F.huida && !F.radio.visible && !F.jeringa.visible && F.suelo.every(q => !q.visible) && !INT_LUCES.length && CINE_FX.on === 0 && !CINE_FX.rayo && camera.near === INT_CERCA && CUERPO.head.scale.x === 1 && introEl.hidden, [INT.fase, camera.near, CINE_FX.on]);
      ok('nadaQueda', !INT.lento && introTit.style.opacity === '0' && ['balas', 'contra', 'halo'].every(k => !F[k] || !F[k].visible) && !F.fierros?.[3]?.luz.visible && Math.abs(F.cua0.K.player.rotation.x) < 0.01 && F.suelo.every(b => !b.visible), [INT.lento, introTit.style.opacity]);
      ok('rubenEnLaRadio', RADIO.va && RADIO.va.quien === 'RUBÉN' && INT.dichas.has('corre'), RADIO.va && RADIO.va.texto);
      ok('rubenCorrige', /IZQUIERDA/i.test(introCorrige(1.5, true, false)) && /DERECHA/i.test(introCorrige(-1.5, true, false)) && /vuelta/i.test(introCorrige(3, true, true)) && /Muévete/.test(introCorrige(0, false, true)) && !introCorrige(1.5, false, false));
      cam.yaw += Math.PI; let dijo = ''; for (let i = 0; i < 700 && !/vuelta/.test(dijo); i++) { __paso(33.34); if (RADIO.va) dijo = RADIO.va.texto; if (i % 60 === 0) await pausa(0); } ok('siMeDesvioAvisa', /vuelta/.test(dijo), dijo);
      return R;
    });
    for (const k in r) { if (!r[k][0]) fallas++; console.log((r[k][0] ? '✔' : '✗') + ' introcine.' + k + ' ' + JSON.stringify(r[k][1] ?? '')); }
    if (errs.length) { fallas++; console.log('✗ introcine.errores ' + JSON.stringify(errs.slice(0, 5))); }
  } catch (e) { fallas++; console.log('✗ introcine ' + e.message.split('\n')[0]); }
  await b.close(); console.log(fallas ? fallas + ' fallas' : 'introcine OK'); process.exit(fallas ? 1 : 0);
})();
