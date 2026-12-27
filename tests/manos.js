// Manos con dedos (js/juego/manos.js) y gente en el suelo (personajes-tirado.js): cada quien tiene su mano, los dedos toman el arma, nada salta entre cuadros,
// quien se arrastra planta las manos y quien reanima las pone en el pecho del caído, que queda de espaldas.
// Uso: node tests/manos.js   Abre el juego como archivo, sin servidor ni fotos.
const { chromium } = require('playwright'), path = require('path'), RAIZ = path.join(__dirname, '..');
const URL = 'file:///' + path.join(RAIZ, 'index.html').replace(/\\/g, '/') + '?prueba';
(async () => {
  const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let fallas = 0;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; let reloj = 1e6; performance.now = () => reloj;
      const R = {}, ok = (n, v, d) => R[n] = [!!v, d], G = 180 / Math.PI, w = new THREE.Vector3(), pos = { x: 0, y: 0, z: 0 };
      const nuevo = async (voc, tr = 1) => { const K = iniciarPose(crearCuerpo(voc)), s = Object.assign(nuevoEstado(), { onGround: true }); await trajePone(K, tr); scene.add(K.player); return { K, s, pos: { ...pos } }; };
      const paso = ({ K, s, pos }, n, cada) => { for (let i = 0; i < n; i++) { reloj += 1000 / 60; pos.x += s.vx / 60; pos.z += s.vz / 60; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 0 }, pos, false); if (K.mano) MANOS.mueve(K, 1 / 60); K.player.updateMatrixWorld(true); cada && cada(); } };
      const en = o => o.getWorldPosition(new THREE.Vector3());
      // todos tienen mano: jugadores, gente de PM-01 y del lore
      const malos = [], gente = Object.values(CONFIG.gente).flatMap(g => Object.keys(g)); for (const v of [...VOCACIONES_T(), ...CUERPOS_PM, ...SOBREV.keys(), ...gente]) if (!MANOS.estilo(v)) malos.push(v);
      ok('todos', !malos.length, malos);
      // al cambiar de traje no queda nada colgado, y la mano vieja del modelo ya no está
      { const q = await nuevo('medica', 0), n = () => { let k = 0; q.K.armR.wr.traverse(() => k++); return k; }, n0 = n(); await trajePone(q.K, 2); _trajeViste(q.K, 0); const g = q.K.piel[0].geometry, H = g.userData.huesos, wr = H.indexOf('wrR'); let vieja = 0;
        for (const i of new Set(g.index.array)) if (g.attributes.position.getY(i) < 0.65 && g.attributes.skinIndex.getX(i) === wr && g.attributes.skinWeight.getX(i) > 0.6) vieja++;
        ok('limpio', n() === n0 && !vieja && q.K.mano.m.skeleton.bones.length === 34, [n0, n(), vieja]); scene.remove(q.K.player); }
      // cada arma tiene su postura, con tantas izquierdas como formas de tomarla, y las yemas quedan cerca de la empuñadura
      { const mal = []; for (const id of Object.keys(CONFIG.armas)) { const t = MANOS_TABLA[id], A = ARMAS3D.agarre(id); if (!t || t.d.length !== 21 || (A.c && (!t.i || t.i.length !== AGARRE.TOMAS[A.tomas || 'guardamano'].length)) || (!A.dedG && !t.g)) mal.push(id); }
        const q = await nuevo('atleta'), L = {}; for (const id of ['pistol', 'fusil', 'tubo']) { vestirArma(q.K, id); q.s.aimT = 1; paso(q, 90, () => { q.s.aimT = 1; }); const h = en(q.K.gunM); L[id] = Math.max(...[2, 3, 4].map(f => en(q.K.mano.R.b[f * 3 + 2]).distanceTo(h) * 100)).toFixed(1); if (L[id] > 9) mal.push(id + ' suelta'); }
        ok('armas', !mal.length, [mal, L]); scene.remove(q.K.player); }
      // parado con el arma en las manos, ningún codo tiembla: cuadros en que se corre más de 1 cm (antes, cientos)
      { const mal = [], a = en, dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); for (const [v, tr, id] of [['medica', 1, 'fusil'], ['medica', 1, 'ballesta'], ['medica', 3, 'fusil'], ['cantante', 3, 'clavadora'], ['cantante', 1, 'subfusil'], ['atleta', 3, 'subfusil']]) {
        const q = await nuevo(v, tr); vestirArma(q.K, id); paso(q, 150); let l = null, r = null, n = 0; paso(q, 400, () => { const L = { ...a(q.K.armL.el) }, D = { ...a(q.K.armR.el) }; if (l && (dist(l, L) > 0.01 || dist(r, D) > 0.01)) n++; l = L; r = D; }); if (n) mal.push(v + tr + ' ' + id + ' ' + n); scene.remove(q.K.player); }
        ok('codo quieto', !mal.length, mal); }
      // lo mismo en primera persona, derecho y mirando un poco hacia abajo: la muñeca izquierda no se mueve respecto del arma (el hombro y la toma se perseguían, 6 cm)
      { const mal = [], pi = cam.pitch, era = prog.voc; prog.voc = CUERPO.voc; setFP(true);
        for (const id of ['clavadora', 'subfusil', 'carabina', 'fusil']) for (const c of [0, 0.55]) { cam.pitch = c; empunar(id, true); let u = null, m = 0; for (let i = 0; i < 100; i++) { updFpArma(1 / 60, 0); scene.updateMatrixWorld(true); if (i < 70) continue; const p = fpArma.g.worldToLocal(fpBrazos.K.armL.wr.getWorldPosition(new THREE.Vector3())); if (u) m = Math.max(m, u.distanceTo(p)); u = p; } if (!(m < 0.003)) mal.push(id + ' ' + c + ' ' + (m * 100).toFixed(1)); }
        cam.pitch = pi; prog.voc = era; ok('muñeca quieta en primera', !mal.length, mal); }
      // trepando en primera persona: el arma se guarda y cada mano que está tomada queda en su peldaño (antes subía con las dos en el arma)
      { const q = TREPAS[0].q, D = trepaDe(q), antes = { x: st.x, y: st.y, z: st.z, face: st.face }, mal = []; let n = 0, peor = 0; setFP(true); Object.assign(st, { x: q.x, z: q.z, y: 0.1, face: D.g }); cam.yaw = D.g; cam.pitch = 0; const era = prog.voc; prog.voc = CUERPO.voc; empunar('fusil', true); updFpArma(0.1, 0); if (!trepaEmpezar(st, 1, 0)) mal.push('no parte');
        for (let i = 0; i < 90; i++) { torreMover(st, 1 / 60, { ix: 0, iz: 1 }, CUERPO.voc); animarCuerpo(st, CUERPO, 1 / 60, { ix: 0, iz: 1 }, st, true); camera.position.set(st.x, st.y + 1.48, st.z); camera.rotation.set(0, D.g, 0); updFpArma(1 / 60, 0); scene.updateMatrixWorld(true); if (i < 40) continue; if (fpArma.g.visible) { mal.push('arma a la vista'); break; }
          for (const l of [-1, 1]) { const M = escalaDe(st), A = escalaPaso(st.y, ESC_.mano, l < 0 ? 0 : 1, M.P, M.n); if (A.t > 0) continue; n++; peor = Math.max(peor, Math.abs((l < 0 ? fpBrazos.K.armL : fpBrazos.K.armR).wr.getWorldPosition(new THREE.Vector3()).y - A.y + ESC_.muneca)); } }
        torreSuelta(st); Object.assign(st, antes); prog.voc = era; ok('trepa en primera', !mal.length && n > 20 && peor < 0.02, [mal, n, +peor.toFixed(3)]); }
      // abatido y levantando a otro en primera persona: el arma no se ve y las muñecas quedan sobre el suelo o sobre el pecho del caído (antes seguía de pie con el arma)
      { const mal = [], era = prog.voc, antes = { ...st }, yw = cam.yaw, pi = cam.pitch, re = reanimaA, q = { x: 0, y: 0, z: 0 }; setFP(true); prog.voc = CUERPO.voc; Object.assign(st, { x: 0, y: 0, z: 0, vx: 0, vz: 0, onGround: true, face: 0 }); cam.yaw = cam.pitch = 0; Object.assign(IP, { x: 0, y: 0, z: 0 });
        const cuadros = n => { for (let i = 0; i < n; i++) { CUERPO.rea = reanimaA(); animarCuerpo(st, CUERPO, 1 / 60, { ix: 0, iz: 0 }, IP, true); const o = manosOjo({}); camera.position.set(IP.x + o.x, (st.inmovil ? 0.4 : 1.48) + o.y, IP.z + o.z); camera.rotation.set(-cam.pitch, cam.yaw, 0, 'YXZ'); updFpArma(1 / 60, 0); } scene.updateMatrixWorld(true); }, mano = B => B.wr.getWorldPosition(new THREE.Vector3());
        st.inmovil = true; cuadros(90); for (const B of [fpBrazos.K.armL, fpBrazos.K.armR]) { const v = mano(B); if (fpArma.g.visible || !fpBrazos.K.player.visible || Math.abs(v.y - CONFIG.primera.abatido.palma) > 0.03) mal.push('suelo ' + v.y.toFixed(2)); }
        st.inmovil = false; cuadros(120); if (!fpArma.g.visible) mal.push('no recupera el arma'); const pac = { x: 0.7, y: 0, z: -1.6 }; reanimaA = () => ({ p: pac, face: Math.PI }); cuadros(150);
        for (const B of [fpBrazos.K.armL, fpBrazos.K.armR]) { const v = mano(B), d = Math.hypot(v.x - pac.x, v.z - (pac.z + 1.1)); if (fpArma.g.visible || !fpBrazos.K.player.visible || d > 0.12 || v.y > 0.47 || v.y < 0.1) mal.push('pecho ' + d.toFixed(2) + ' ' + v.y.toFixed(2)); }
        reanimaA = () => null; cuadros(120); if (!fpArma.g.visible) mal.push('no vuelve de levantar'); reanimaA = re; Object.assign(st, antes); cam.yaw = yw; cam.pitch = pi; prog.voc = era; ok('abatido y levantando en primera', !mal.length, mal); }
      // del suelo a la reanimación y de pie: giro máximo por cuadro de dedos y cuerpo, sin contar la caída suelta
      { const q = await nuevo('ingeniero'), m = await nuevo('medica'), { K, s } = q, D = K.mano.R.b.concat(K.mano.L.b), C = ragGrupos(K).filter(g => ![K.hips].includes(g)), salto = (L, F) => { let a = 0, c = -1; L.forEach((g, i) => { if (F[i]) { const x = F[i].angleTo(g.quaternion) * G; if (x > a) { a = x; c = i; } F[i].copy(g.quaternion); } else F[i] = g.quaternion.clone(); }); return [a, c]; };
        const Fd = [], Fc = []; let alto = 0, dedo = 0, cuerpo = 0, cual = '', fase = '', desliza = 0, planta = 0, ant = null; const mide = () => { dedo = Math.max(dedo, salto(D, Fd)[0]); const [a, c] = salto(C, Fc); if (a > cuerpo) { cuerpo = a; cual = fase + ' ' + c; } };
        vestirArma(K, 'pistol'); paso(q, 60, mide); alto = en(K.head).y; fase = 'cae'; s.inmovil = true; paso(q, 200, () => { dedo = Math.max(dedo, salto(D, Fd)[0]); }); salto(C, Fc);
        fase = 'arrastra'; s.arrastra = true; s.vz = -1.1; paso(q, 95, mide); // lo que dura darse vuelta (ragdoll.vuelta)
        paso(q, 240, () => { mide(); const y = en(K.armR.wr), c = (K.caeF / (2 * Math.PI) + 0.5) % 1; if (c < TIR_.apoyo - 0.08 && c > 0.06) { if (ant) desliza = Math.max(desliza, Math.hypot(y.x - ant.x, y.z - ant.z) * 100); planta = Math.max(planta, Math.abs(y.y - TIR_.muneca) * 100); ant = y; } else ant = null; });
        ok('arrastre', desliza < 2 && planta < 4, { desliza: +desliza.toFixed(2), alto: +planta.toFixed(1) });
        fase = 'reanima'; s.vz = 0; paso(q, 30, mide); Object.assign(m.pos, { x: 0.7, z: q.pos.z - 1 }); m.K.rea = { p: q.pos, face: s.face }; K.ayuda = true; let lejos = 0, juntas = 0, queda = 0, cuello = 0, empuja = 0;
        paso(q, 150, () => { mide(); paso(m, 1); reloj -= 1000 / 60; });
        paso(q, 180, () => { mide(); paso(m, 1); reloj -= 1000 / 60; const c = en(K.chest), a = en(m.K.armR.wr), b = en(m.K.armL.wr); const da = Math.hypot(a.x - c.x, a.z - c.z), db = Math.hypot(b.x - c.x, b.z - c.z), oye = tirEscucha(); queda = Math.max(queda, Math.min(da, db)); if (oye === 0) { empuja++; lejos = Math.max(lejos, da); juntas = Math.max(juntas, a.distanceTo(b)); } else if (oye > 0.98) cuello = Math.max(cuello, a.distanceTo(b)); }); // empujando, las dos juntas; escuchando, una se queda en el pecho y la otra va al cuello
        const cielo = w.set(0, 0, -1).transformDirection(K.chest.matrixWorld).y; ok('reanima', lejos < 0.32 && juntas < 0.12 && empuja > 60 && queda < 0.32 && cuello > 0.2 && cuello < 0.4 && cielo > 0.8, { lejos: +lejos.toFixed(2), juntas: +juntas.toFixed(3), empuja, queda: +queda.toFixed(2), cuello: +cuello.toFixed(2), cielo: +cielo.toFixed(2) });
        fase = 'se para'; s.inmovil = s.arrastra = K.ayuda = false; paso(q, 120, mide); const y = en(K.head).y; ok('se para', y > alto - 0.06 && Math.abs(K.player.rotation.z) < 1e-6 && Math.abs(K.player.rotation.x) < 1e-6, [+alto.toFixed(2), +y.toFixed(2)]);
        ok('saltos', dedo <= 6.01 && cuerpo < 13, { dedo: +dedo.toFixed(1), cuerpo: +cuerpo.toFixed(1), cual }); }
      return R;
      function VOCACIONES_T() { return ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante']; }
    });
    for (const k in r) { if (!r[k][0]) fallas++; console.log((r[k][0] ? '✔' : '✗') + ' manos.' + k + ' ' + JSON.stringify(r[k][1])); } if (errs.length) { fallas++; console.log('✗ errores ' + errs.join(' | ')); }
  } catch (e) { fallas++; console.log('✗ manos ' + e.message); } finally { await b.close(); }
  process.exit(fallas ? 1 : 0);
})();
