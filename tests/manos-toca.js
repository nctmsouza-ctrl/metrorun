// La mano llega a lo que se usa (js/juego/manos-toca.js), a las asas de lo que se carga (personajes-carga.js) y al cargador de los compañeros (recOtro, red-gestos.js).
// Uso: node tests/manos-toca.js   Abre el juego como archivo, sin servidor ni fotos.
const { chromium } = require('playwright'), path = require('path'), RAIZ = path.join(__dirname, '..');
const URL = 'file:///' + path.join(RAIZ, 'index.html').replace(/\\/g, '/') + '?prueba';
(async () => {
  const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let fallas = 0;
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; let reloj = 1e6; performance.now = () => reloj;
      const R = {}, ok = (n, v, d) => R[n] = [!!v, d], w = new THREE.Vector3(), cm = v => +(v * 100).toFixed(1);
      const nuevo = async voc => { const K = iniciarPose(crearCuerpo(voc)), s = Object.assign(nuevoEstado(), { onGround: true }); await trajePone(K, 1); vestirArma(K, 'fusil'); scene.add(K.player); return { K, s, pos: { x: 0, y: 0, z: 0 }, rec: 0 }; };
      const paso = (q, n, cada) => { for (let i = 0; i < n; i++) { reloj += 1000 / 60; if (q.rec) q.rec += 1 / 60; recOtro(q.K, q.rec, 1 / 60); animarCuerpo(q.s, q.K, 1 / 60, { ix: 0, iz: 0 }, q.pos, false); MANOS.mueve(q.K, 1 / 60); q.K.player.updateMatrixWorld(true); cada && cada(); } };
      const q = await nuevo('atleta'), { K } = q; paso(q, 90);
      const quieto = K.head.getWorldPosition(new THREE.Vector3());
      // botín a distintas alturas: la palma llega a menos de 6 cm, y al terminar el cuerpo vuelve a donde estaba
      { const D = {}; let peor = 0; for (const [n, y, z] of [['suelo', 0.12, 0.6], ['repisa', 0.86, 0.75], ['alto', 1.4, 0.7]]) {
        const T = tocaCosa(K, 0.08, y, -z); let m = 9; if (!T) { peor = 9; continue; } paso(q, 60, () => { if (T.w > 0.9 && T.u === 0) m = Math.min(m, tocaPalma(K, w).distanceTo(T.p)); }); D[n] = cm(m); peor = Math.max(peor, m); }
        const c = K.head.getWorldPosition(w).distanceTo(quieto); ok('botin', peor < 0.06 && !K.toca, D); ok('vuelve', c < 0.03, cm(c)); }
      // puertas: toma la manilla antes de que se mueva la hoja, y la suelta si se le va
      { const D = {}; let peor = 0; for (const m of ['casa', 'interior', 'doble']) { const [W, H] = PUW[m], r = { id: 1, tipo: m, k: 0, hojas: [{ x: -W / 2, y: 0, z: -0.6, g0: 0, dg: 1.7, w: W, h: H }] }, T = tocaPuerta(K, r, PA_.abrir); let c = 9;
        paso(q, Math.ceil((TOC_.va + TOC_.manilla) * 60), () => { if (T && T.w > 0.9) c = Math.min(c, tocaPalma(K, w).distanceTo(T.p)); }); r.k = 1; paso(q, 30); D[m] = cm(c); peor = Math.max(peor, c); }
        ok('puertas', peor < 0.06 && !K.toca, D); }
      // máquinas, tableros y cosas de misión: la palma queda sobre lo que se ve, no en el aire; sin nada al alcance no hay gesto
      { const D = {}; let peor = 0, malla = null; const G = new THREE.Group(); q.K.player.parent.add(G);
        for (const [n, y, w2, h, z, txt] of [['tablero', 1.1, 0.5, 0.8, 0.8, 'SUBIR EL AUTOMÁTICO'], ['mesa', 0.4, 1, 0.8, 0.9, 'PRENDER'], ['cosa', 0.9, 0.2, 0.2, 0.7, 'TOMAR · CAJA']]) {
          malla = new THREE.Mesh(new THREE.BoxGeometry(w2, h, 0.3), new THREE.MeshStandardMaterial()); malla.position.set(0, y, -z); G.add(malla); G.updateMatrixWorld(true);
          const T = tocaAparato(K, { x: 0, y: 0.3, z: -z, txt }); let m = 9; if (T) paso(q, 60, () => { if (T.w > 0.9 && T.u === 0) m = Math.min(m, tocaPalma(K, w).distanceTo(T.p)); }); D[n] = [T && T.tipo, cm(m), T && T.p.toArray().map(v => +v.toFixed(2)).join(), T && cm(T.falta), T && T.mun]; peor = Math.max(peor, m); malla.removeFromParent(); }
        const z0 = K.hips.position.z; ok('aparatos', peor < 0.07 && !K.toca && Math.abs(z0) < 1e-6, D);
        malla.position.z = -0.7; G.add(malla); G.updateMatrixWorld(true); const habla = tocaAparato(K, { x: 0, y: 0, z: -0.7, txt: 'HABLAR CON NACHO' }); G.removeFromParent(); ok('nadaQueTocar', !habla && !tocaBusca(K, { x: 0, y: 0, z: -0.7 }, new THREE.Group()), 0); }
      // lo que viaja por la red cae en el mismo punto y con la misma cara
      { let dp = 0, dn = 0, mal = 0; for (const tipo of GR_MANO) for (const n of [[0, 1, 0], [1, 0, 0], [0, 0, -1], [0.7, 0.7, 0], [-0.6, 0, -0.8]]) { const c = { x: -713.4, y: 3.2, z: 41 }, p = new THREE.Vector3(c.x + 0.83, c.y + 1.12, c.z - 0.61), N = new THREE.Vector3(...n).normalize(), a = manoCod(tipo, p, N, c), z = manoDecod(a, c); if (!redGestosValidos([a]) || z.tipo !== tipo) mal++; dp = Math.max(dp, z.p.distanceTo(p)); dn = Math.max(dn, z.n.angleTo(N)); }
        ok('viaja', !mal && dp < 0.01 && dn < 0.15 && redGestosValidos([[10]]), [cm(dp), +dn.toFixed(2), mal]); }
      // muy lejos o con las manos ocupadas no estira el brazo al aire
      K.recargando = 0.5; const ocupada = tocaCosa(K, 0, 1, -0.6); K.recargando = 0; ok('nada', !ocupada && !tocaCosa(K, 0, 1, -3), 0);
      // un compañero recarga: la mano va con el cargador y todo queda en su lugar al terminar
      { const D = {}; let peor = 0; for (const id of ['fusil', 'pistol', 'subfusil', 'bombeo', 'cerrojo', 'revolver', 'carabina', 'ballesta', 'clavadora']) { const a = ARMAS[id], A = ARMAS3D.agarre(id); vestirArma(K, id); paso(q, 40); q.rec = 0.001; let m = 0;
        paso(q, Math.round(a.recarga * (id === 'cerrojo' ? 2 : 1) * 60) - 1, () => { if (K.rv.mano > 0.95 && K.rv.baja < 0.05 && K.rv.pal < 0.05) { const c = _apoyoIzq(A, K.rv.mano, K.rv); if (c) m = Math.max(m, K.armL.wr.localToWorld(w.copy(K.agI)).distanceTo(K.gunM.localToWorld(c.clone()))); } });
        q.rec = 0; paso(q, 60); D[id] = cm(m); peor = Math.max(peor, m); if (K.rv.mano > 0.02 || K.recargando) { D[id] += ' no termina'; peor = 9; } }
        ok('recarga', peor < 0.09, D); }
      // lo que trae la mano va en la mano: abajo, el cargador nunca queda suelto en el aire
      { const D = {}; let peor = 0; for (const voc of ['medica', 'ingeniero', 'atleta']) { const q = await nuevo(voc), K = q.K; for (const id of ['fusil', 'subfusil', 'carabina']) { vestirArma(K, id); paso(q, 40); q.rec = 0.001; let m = 0;
        paso(q, Math.round(ARMAS[id].recarga * 60) - 1, () => { const o = K.armaG.userData.piezas.cargador; if (K.rv.trae && K.rv.mano > 0.97 && K.rv.baja > 0.3) m = Math.max(m, K.armL.wr.localToWorld(w.copy(K.agI)).distanceTo(K.armaG.localToWorld(K.rv.toma.p.clone().add(o.position)))); }); q.rec = 0; paso(q, 60); D[voc + ' ' + id] = cm(m); peor = Math.max(peor, m); } }
        ok('cargadorEnLaMano', peor > 0 && peor < 0.03, D); }
      // ballesta: la mano va en la cuerda mientras la tira, el virote sube en la mano y queda puesto
      { let cuerda = 0, traida = 0, enMano = 0; const g = () => K.armaG; vestirArma(K, 'ballesta'); paso(q, 40); q.rec = 0.001;
        paso(q, Math.round(ARMAS.ballesta.recarga * 60) - 1, () => { const R = K.rv, z = g().userData.ballesta.userData.z; if (!K.yemas) return; K.player.updateMatrixWorld(true); g().worldToLocal(K.armL.wr.localToWorld(w.copy(K.yemas))); if (R.cuerda > 0.05 && R.cuerda < 0.97) { traida = Math.max(traida, z + 0.245); cuerda = Math.max(cuerda, Math.abs(w.z - z)); } if (g().userData.cart?.visible) enMano++; }); const puesto = g().userData.virote.visible; q.rec = 0; paso(q, 60);
        ok('ballesta', traida > 0.14 && cuerda < 0.03 && enMano > 5 && puesto, { traida: cm(traida), cuerda: cm(cuerda), enMano, puesto }); }
      // las balas y cartuchos van entre las yemas del pulgar y el índice; el que ya va entrando al arma no cuenta: lo empuja el pulgar
      { const D = {}, y = new THREE.Vector3(), z = new THREE.Vector3(); let peor = 0; for (const id of ['bombeo', 'revolver', 'cerrojo']) { vestirArma(K, id); paso(q, 40); q.rec = 0.001; let m = 0;
        paso(q, Math.round(ARMAS[id].recarga * (id === 'cerrojo' ? 2 : 1) * 60) - 1, () => { const t = K.armaG.userData.cart, L = K.mano.L; if (!t || !t.visible || K.rv.mano < 0.9 || K.rv.entra > 0.4) return; K.player.updateMatrixWorld(true); y.set(0, 0, 0); for (const f of [0, 1]) y.addScaledVector(L.b[f * 3 + 2].localToWorld(z.copy(L.pos[f * 4 + 3])), 0.5); m = Math.max(m, K.armaG.localToWorld(z.copy(t.position)).distanceTo(y)); }); q.rec = 0; paso(q, 60); D[id] = cm(m); peor = Math.max(peor, m || 9); }
        ok('balaEntreLasYemas', peor < 0.035, D); }
      // después del tiro, otro acciona el cerrojo con la derecha sin que el arma dé un tirón, y la bomba con la izquierda
      { const y = new THREE.Vector3(), z = new THREE.Vector3(), g0 = new THREE.Vector3(); let lejos = 0, mueve = 0, corre = 0, abre = 0; vestirArma(K, 'cerrojo'); q.s.aimT = 0.3; paso(q, 60, () => { q.s.aimT = 0.3; }); K.player.updateMatrixWorld(true); K.armaG.getWorldPosition(g0); cargaTiro(K, 'cerrojo');
        paso(q, 90, () => { q.s.aimT = 0.3; K.player.updateMatrixWorld(true); const m = K.armaG.userData.piezas.manija, H = K.mano.R; abre = Math.max(abre, m.position.z); mueve = Math.max(mueve, K.armaG.getWorldPosition(z).distanceTo(g0)); g0.copy(z); if (cerrojoMano(K.tiro) < 0.97) return;
          y.set(0, 0, 0); for (const f of [0, 1]) y.addScaledVector(H.b[f * 3 + 2].localToWorld(z.set(0, -0.02, 0)), 0.5); lejos = Math.max(lejos, y.distanceTo(K.armaG.localToWorld(bolitaCerrojo(m, z)))); });
        const vuelve = K.gunM.position.distanceTo(K.gunB); vestirArma(K, 'bombeo'); paso(q, 40); cargaTiro(K, 'bombeo'); paso(q, 60, () => { corre = Math.max(corre, K.armaG.userData.piezas.guardamano.position.z); }); q.s.aimT = 0; paso(q, 60);
        ok('cargaTrasElTiro', lejos > 0 && lejos < 0.03 && mueve < 0.015 && abre > 0.07 && corre > 0.07 && vuelve < 0.002, { yemas: cm(lejos), arma: cm(mueve), abre: cm(abre), corre: cm(corre), vuelve: cm(vuelve) }); }
      // llevar cosas grandes, quieto y caminando: cada palma en su asa y la muñeca sin quebrarse; tres dedos o más tocan la barra
      { const D = {}; let peor = 0, mun = 0, toca = 5; for (const voc of ['atleta', 'ingeniero']) { const q = await nuevo(voc), K = q.K; for (const id of [...Object.keys(CONFIG.piezas.lista), 'rodete', 'bateria']) {
        cargarBulto(K, id === 'rodete' ? { malla: new THREE.Group(), asa: [0.34, 0, 0.13], radio: 0.025, parada: true } : id === 'bateria' ? { malla: new THREE.Group(), asa: [0.35, 0.14, 0] } : pzMano(id));
        for (const vz of [0, -2.5]) { q.s.vz = vz; paso(q, 40); const m = cargaMide(K), d = Math.max(m.der, m.izq), g = Math.max(m.munR, m.munL); if (d > 0.02 || g > 0.95) D[voc + ' ' + id + ' ' + vz] = [cm(d), +g.toFixed(2)]; peor = Math.max(peor, d); mun = Math.max(mun, g); }
        const f = K.bulto.dedos; if (!f) { D[id] = 'sin dedos'; toca = 0; } else { const n = [1, 2, 3, 4].filter(k => f[2 + k * 4] + f[3 + k * 4] + f[4 + k * 4] > 75).length; toca = Math.min(toca, n); if (n < 3) D[id] = f.map(v => Math.round(v)); } } cargarBulto(K, null); q.s.vz = 0; }
        ok('cargar', peor < 0.03 && mun < 1 && toca >= 3, [cm(peor), +mun.toFixed(2), toca, D]); }
      return R;
    });
    if (errs.length) r.errores = [false, errs.slice(0, 3)];
    for (const k in r) { if (!r[k][0]) fallas++; console.log((r[k][0] ? 'OK   ' : 'FALLA') + ' ' + k + ' ' + JSON.stringify(r[k][1])); }
  } finally { await b.close(); }
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
