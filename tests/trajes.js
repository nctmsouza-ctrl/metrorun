// Pruebas de los trajes por nivel (js/juego/trajes.js, trajes-fisica.js y probador.js). Abre el juego como archivo, sin servidor.
// Uso: node tests/trajes.js [carga color agarre culata figura brazos cuelga reparte primera nivel probador]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const RAIZ = path.join(__dirname, '..'), URL = 'file:///' + path.join(RAIZ, 'index.html').replace(/\\/g, '/') + '?prueba';
const VOC = ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante'];
async function abrir(b, q = '', guardado) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && /traje|modelo|Shader|WebGLProgram/i.test(m.text())) errs.push(m.text().slice(0, 600)); });
  if (guardado) await p.addInitScript(g => { for (const k in g) localStorage.setItem(k, g[k]); }, guardado);
  await p.goto(URL + q.replace('?', '&')); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); return { p, errs };
}
const PRUEBAS = {
  // los 24 cargan, se ponen y se sacan sin dejar nada colgado; y lo que pesan
  async carga(b) {
    const { p, errs } = await abrir(b), r = await p.evaluate(async V => {
      const d = { puestos: 0, malos: [], tri: {}, huesosMax: 0 };
      for (const v of V) { const K = iniciarPose(crearCuerpo(v)), hijos = () => { let n = 0; K.player.traverse(() => n++); return n; }; await trajePone(K, 1); _trajeViste(K, 0); const n0 = hijos(); // el primer traje crea dos puntos vacíos que se reusan: se cuenta desde ahí
        for (let n = 1; n <= 4; n++) { await trajePone(K, n); const [c, t] = K.piel; d.tri[v] = (d.tri[v] || []).concat(t ? t.geometry.userData.lods ? t.geometry.index.count / 3 : t.geometry.index.count / 3 : 0); d.huesosMax = Math.max(d.huesosMax, t ? t.skeleton.bones.length : 0);
          if (K.traje === n && K.piel.length === 2 && c.material && [].concat(c.material)[0].map && t.material.side === THREE.DoubleSide && t.material.map && t.material.normalMap && t.material.roughnessMap && c.geometry.attributes.position.array.every(Number.isFinite)) d.puestos++; else d.malos.push(v + n); }
        _trajeViste(K, 0); if (hijos() !== n0 || K.piel.length !== 1) d.malos.push(v + ' sucio'); }
      return d;
    }, VOC); await p.close();
    const dir = path.join(RAIZ, 'modelos', 'trajes'), T = fs.readdirSync(dir), L = T.filter(f => f.endsWith('.js')), kb = f => Math.round(fs.statSync(path.join(dir, f)).size / 1024), MOLES = ['t_tendido_carne.js', 't_ahogado_carne.js', 't_sudario_carne.js', 't_ariete_carne.js', 't_p_horapunta.js'], mole = Math.max(...MOLES.map(kb)), peor = Math.max(...L.filter(f => !MOLES.includes(f)).map(kb)), /* jefes de 6 a 13 m: tope propio (ESTANDAR.md) */ base = f => f.replace(/\.\w+$/, '');
    // cada vocación con sus 4 trajes y sus 4 colores de cuerpo, y cada modelo con su empaquetado (y al revés): también los de la gente y las criaturas. trama.js son las fotos de tela de la gente (tools/texturas/gente.py), sin modelo propio
    const faltan = [...VOC.flatMap(v => [1, 2, 3, 4].map(n => `t_${v}_${n}.js`).concat([1, 2, 3, 4].map(n => `c_${v}_${n}.js`))).filter(f => !L.includes(f)), ...T.filter(f => /\.(glb|webp)$/.test(f) && !L.includes(base(f) + '.js')), ...L.filter(f => !/^(trama|cabeza|corte_.*|piel_[fm]_.*)\.js$/.test(f) && !T.includes(base(f) + '.glb') && !T.includes(base(f) + '.webp'))];
    return { ok: !errs.length && r.puestos === 24 && !r.malos.length && !faltan.length && peor < 3072 && mole < 5600, ...r, faltan, archivos: L.length, totalMB: +(L.reduce((a, f) => a + kb(f), 0) / 1024).toFixed(1), peorKB: peor, errores: errs };
  },
  // los colores: se dibujan sin error y cambian de verdad lo que se ve, sin tocar lo demás; se guardan por traje; el servidor no acepta uno que no existe; la espalda se pliega al apuntar
  async color(b) {
    const { p, errs } = await abrir(b, '', { cv_prog: JSON.stringify({ lvl: 80, xp: 0, kills: 0, voc: 'medica', tonos: [0, 99, 'x', 4] }) });
    const r = await p.evaluate(async V => {
      const d = { malos: [], poco: 1, mucho: 0 }, W = 96, H = 160, T = new THREE.WebGLRenderTarget(W, H), e = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, W / H, 0.1, 20), px = () => { const q = new Uint8Array(W * H * 4); renderer.setRenderTarget(T); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(e, c); renderer.readRenderTargetPixels(T, 0, 0, W, H, q); renderer.setRenderTarget(null); return q; };
      c.position.set(0, 1.1, -4.6); c.lookAt(0, 0.95, 0); e.add(new THREE.HemisphereLight(0xffffff, 0x888888, 2));
      d.lee = [prog.tonos.join(''), trajeMio()].join(' '); // 99 y 'x' no existen
      for (const v of V) for (const n of [1, 4]) { const K = iniciarPose(crearCuerpo(v)); e.add(K.player); await trajePone(K, n); const a = px(); await trajePone(K, trajeCodigo(n, 8)); const z = px(); let hay = 0, cambia = 0;
        for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { hay++; if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]) > 30) cambia++; } const q = cambia / hay; d.poco = Math.min(d.poco, +q.toFixed(3)); d.mucho = Math.max(d.mucho, +q.toFixed(3)); if (!(hay > 800 && q > 0.03 && q < 0.9)) d.malos.push([v, n, hay, q.toFixed(3)].join(' ')); e.remove(K.player); }
      tonoElige(4, 7); d.guarda = JSON.parse(localStorage.cv_prog).tonos.join(''); d.puesto = CUERPO.trajeQ; tonoElige(4, 1); d.cruz = CUERPO.trajeQ; // la médica no va de rojo
      const g = TRAJE.piezas['cantante@4']; d.pliega = !!g.attributes.cvAlto && !TRAJE.piezas['cantante@1'].attributes.cvAlto; trajeMira(1, false); d.baja = TRAJE.pliega.value; trajeMira(1, true); d.fp = TRAJE.pliega.value;
      return d; }, VOC); await p.close();
    return { ok: !errs.length && !r.malos.length && r.lee === '0004 44' && r.guarda === '0007' && r.puesto === 74 && r.cruz === 4 && r.pliega && r.baja === 1 && r.fp === 0, ...r, errores: errs };
  },
  // el agarre de las armas con cada traje: mismas exigencias que manoEnElArma (tests/regresion.js), con las armas propias, la pistola y el tubo
  async agarre(b) {
    const { p, errs } = await abrir(b), r = await p.evaluate(async V => {
      const d = { casos: 0, dentro: 0, cualDentro: '', palma: 0, cualPalma: '', muneca: 0, cualMuneca: '' }, e = new THREE.Scene();
      for (const v of V) for (let n = 1; n <= 4; n++) for (const id of [...armasDe(v), 'pistol', 'tubo']) for (const modo of ['reposo', 'camina', 'apunta', 'corre']) {
        const K = iniciarPose(crearCuerpo(v)), s = nuevoEstado(), A = ARMAS3D.agarre(id), vel = modo === 'camina' ? 3 : modo === 'corre' ? 10 : 0, cual = [v, n, id, modo].join(' ');
        await trajePone(K, n); vestirArma(K, id); e.add(K.player); Object.assign(s, { onGround: true, face: 0, pface: 0, x: 0, y: 0, z: 0, vz: -vel, phv: vel, sprinting: modo === 'corre' });
        for (let k = 0; k < 100; k++) { if (modo === 'apunta') s.aimT = 1; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: vel ? 1 : 0 }, { x: 0, y: 0, z: 0 }, false); }
        const m = agarreMide(K); e.remove(K.player); d.casos++;
        if (m.dentro > d.dentro) { d.dentro = m.dentro; d.cualDentro = cual; }
        if (modo !== 'corre') { const q = (m.dI - (A.atras || 0)) * 100, mu = Math.max(m.munR, m.munL); if (q > d.palma) { d.palma = +q.toFixed(2); d.cualPalma = cual; } if (mu > d.muneca) { d.muneca = +mu.toFixed(2); d.cualMuneca = cual; } }
      } return d;
    }, VOC); await p.close();
    return { ok: !errs.length && r.casos > 300 && r.dentro === 0 && r.palma < 3 && r.muneca < 1.5, ...r, errores: errs };
  },
  // la culata del arma larga pasa por sobre el antebrazo derecho, no a través: parado y caminando, con el primer traje y el último
  async culata(b) {
    const { p, errs } = await abrir(b), r = await p.evaluate(async V => {
      const d = { casos: 0, entra: -99, cual: '' }, e = new THREE.Scene(), v = new THREE.Vector3(), a = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Vector3(), inv = new THREE.Matrix4(), N = 6;
      for (const voc of V) for (const n of [1, 4]) for (const id of armasDe(voc).filter(x => /largo|corto/.test(ARMAS3D.agarre(x).porte))) for (const vel of [0, 3]) {
        const K = iniciarPose(crearCuerpo(voc)), s = nuevoEstado(); await trajePone(K, n); vestirArma(K, id); e.add(K.player); Object.assign(s, { onGround: true, face: 0, pface: 0, x: 0, y: 0, z: 0, vz: -vel, phv: vel });
        for (let k = 0; k < 80; k++) animarCuerpo(s, K, 1 / 60, { ix: 0, iz: vel ? 1 : 0 }, { x: 0, y: 0, z: 0 }, false);
        K.player.updateMatrixWorld(true); K.armR.el.getWorldPosition(a); K.armR.wr.getWorldPosition(c); const eje = c.sub(a), L = eje.length(), m = K.piel[0], g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, hu = g.userData.huesos.indexOf('elR'), R = Array.from({ length: N }, () => []); eje.normalize(); m.skeleton.update();
        const lugar = () => { v.sub(a); const u = v.dot(eje); return [Math.floor(u / L * N), Math.sqrt(Math.max(0, v.lengthSq() - u * u))]; }; // tramo del antebrazo y distancia a su eje
        for (let i = 0; i < g.attributes.position.count; i++) { let w = 0, t = 1e-9; for (let k = 0; k < 4; k++) { t += sw.array[i * 4 + k]; if (si.array[i * 4 + k] === hu) w += sw.array[i * 4 + k]; } if (w / t < 0.8) continue; v.fromBufferAttribute(g.attributes.position, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); const [j, x] = lugar(); if (R[j]) R[j].push(x); }
        const medio = R.map(x => x.sort((x, y) => x - y)[x.length >> 1] || 0.05); inv.copy(K.armaG.matrixWorld).invert(); d.casos++;
        K.armaG.traverse(o => { const P = o.isMesh && o.visible && o.geometry.attributes.position; if (P) for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (q.copy(v).applyMatrix4(inv).z < 0.07) continue; const [j, x] = lugar(), h = j >= 0 && j < N ? (medio[j] - x) * 100 : -99; if (h > d.entra) { d.entra = +h.toFixed(1); d.cual = [voc, n, id, vel ? 'camina' : 'parado'].join(' '); } } });
        e.remove(K.player);
      } return d;
    }, VOC); await p.close();
    return { ok: !errs.length && r.casos >= 24 && r.entra < 1.5, ...r, errores: errs };
  },
  // cada traje en el otro cuerpo (hombre o mujer): ningún punto inválido. Con uno solo, la pieza entera deja de dibujarse: los brazos desaparecieron así
  async figura(b) {
    const { p, errs } = await abrir(b), r = await p.evaluate(async V => {
      const d = { cuerpos: 0, malos: [] };
      for (const v of V) { const K = iniciarPose(crearCuerpo(v)); await trajePone(K, TRAJE_OTRO + 1); d.cuerpos++; for (const [i, m] of K.piel.entries()) for (const k of ['position', 'normal']) if (!m.geometry.attributes[k].array.every(Number.isFinite)) d.malos.push(v + (i ? ' piezas ' : ' cuerpo ') + k); }
      return d;
    }, VOC); await p.close();
    return { ok: !errs.length && r.cuerpos === 6 && !r.malos.length, ...r, errores: errs };
  },
  // los brazos de la médica, enteros del ruedo de la manga al codo: el recorte de lo tapado los hundía casi 3 cm y se veían flacos y rotos
  async brazos(b) {
    const { p, errs } = await abrir(b), r = await p.evaluate(async () => {
      const d = { vertices: 0, hundeMm: 0 };
      for (let n = 1; n <= 4; n++) { await trajeCarga('medica', n); const c = trajeClave('medica', n), g = TRAJE.geo[c], o = geoPiel('medica'), L = _trajeEnsancha(o, TRAJE.piezas[c].userData.extras.cuerpo), Y = o.attributes.position.array, P = g.attributes.position.array, I = o.attributes.skinIndex.array, W = o.attributes.skinWeight.array;
        for (let i = 0; i < Y.length / 3; i++) { let m = 0; for (let k = 1; k < 4; k++) if (W[i * 4 + k] > W[i * 4 + m]) m = k; if (!/^sh[LR]$/.test(o.userData.huesos[I[i * 4 + m]]) || Y[i * 3 + 1] > 1.065) continue;
          d.vertices++; d.hundeMm = Math.max(d.hundeMm, +(1000 * Math.hypot(P[i * 3] - L[i * 3], P[i * 3 + 1] - L[i * 3 + 1], P[i * 3 + 2] - L[i * 3 + 2])).toFixed(1)); } }
      return d;
    }); await p.close();
    return { ok: !errs.length && r.vertices > 500 && r.hundeMm < 3, ...r, errores: errs };
  },
  // lo que cuelga: corriendo, girando, saltando y deslizándose nunca se suelta, ni se estira, ni se dispara; y quieto se calma
  async cuelga(b) {
    const { p, errs } = await abrir(b), r = await p.evaluate(async V => {
      const d = { cadenas: 0, peorLargo: 0, peorQuieto: 0, cual: '', mueve: 0 }, v3 = new THREE.Vector3(), viento = CONFIG.trajes.viento;
      for (const v of V) for (let n = 1; n <= 4; n++) { const K = iniciarPose(crearCuerpo(v)), s = nuevoEstado(); await trajePone(K, n); if (!K.cuelga) continue; scene.add(K.player); K.player.position.copy(camera.position); const b0 = [camera.position.x, camera.position.z];
        Object.assign(s, { onGround: true, x: b0[0], y: 0, z: b0[1], face: 0, pface: 0 }); let antes = null;
        CONFIG.trajes.viento = viento;
        for (let k = 0; k < 640; k++) { const corre = k < 200; s.face = corre ? Math.sin(k / 25) * 2 : s.face; s.vx = corre ? -Math.sin(s.face) * 10 : 0; s.vz = corre ? -Math.cos(s.face) * 10 : 0; s.x += s.vx / 60; s.z += s.vz / 60; s.onGround = !(k > 80 && k < 130); s.y = s.onGround ? 0 : Math.sin((k - 80) / 50 * Math.PI) * 1.9; s.sliding = k > 150 && k < 190; if (k === 200) CONFIG.trajes.viento = 0; if (k === 400) Object.assign(K.vivo, { tP: 1e9, tM: 1e9, tG: 1e9, g: null, ve: false }); // el cuerpo deja de mirar y de hacer gestos: aquí se mide si la tela se calma
          animarCuerpo(s, K, 1 / 60, { ix: 0, iz: corre ? 1 : 0 }, s, false);
          for (const c of K.cuelga.L) for (let i = 1; i < c.n; i++) { const P = c.P, j = i * 3, l = Math.hypot(P[j] - P[j - 3], P[j + 1] - P[j - 2], P[j + 2] - P[j - 1]), e = Math.abs(l - c.d[i - 1].length()) / c.d[i - 1].length(); if (!(e <= d.peorLargo)) { d.peorLargo = +e.toFixed(3); d.cual = v + n + ' ' + c.q.h[0] + ' ' + k; }
            if (k > 60 && k < 200) { const R = c.R; d.mueve = Math.max(d.mueve, Math.hypot(P[j] - R[j], P[j + 1] - R[j + 1], P[j + 2] - R[j + 2])); } }
          if (k === 620) antes = K.cuelga.L.map(c => c.P.slice()); }
        K.cuelga.L.forEach((c, i) => { d.cadenas++; for (let j = 0; j < c.P.length; j++) { const q = Math.abs(c.P[j] - antes[i][j]); if (!(q <= d.peorQuieto)) { d.peorQuieto = +q.toFixed(4); d.cualQuieto = v + n + ' ' + c.q.h[0]; } } });
        scene.remove(K.player); }
      CONFIG.trajes.viento = viento; d.mueve = +d.mueve.toFixed(2);
      // convención de nombres (ESTANDAR.md) y paño que da la vuelta: seis cadenas de poncho, seis uniones
      d.nombres = ['capaa', 'ci0', 'cola1', 'dela', 'delantalb', 'abrigo2c', 'cadena', 'capa'].map(n => { const t = telaDe(n); return t.t ? t.t + ':' + t.grupo : '-'; }).join(' ');
      const ori = trajeOri(null), o = ori('chest'), cad = [...'abcdef'].map((l, i) => { const a = i * Math.PI / 3, x = [0, 1, 2].map(j => [Math.cos(a) * 0.3, o[1] - j * 0.15, Math.sin(a) * 0.3]); return { q: { h: ['poncho' + l + '0', 'poncho' + l + '1'], x, r: 0, a: 0.9, g: 1, t: 1, c: 1, v: 0 }, po: o }; }); d.vuelta = trajeCadenas(cad, ori).par.length; return d;
    }, VOC); await p.close();
    return { ok: !errs.length && r.cadenas > 20 && r.peorLargo < 0.35 && r.peorQuieto < 0.02 && r.mueve > 0.05 && r.vuelta === 6 && r.nombres === 'capa:capa cinta:null cinta:null delantal:del delantal:delantal abrigo:abrigo2 - capa:null', ...r, errores: errs };
  },
  // primera persona: los brazos llevan la manga y el antebrazo del traje, y nada más
  // ninguna hombrera queda pegada al pecho: las piezas enteras a un lado del torso van con el hombro
  async reparte(b) {
    const { p, errs } = await abrir(b), r = await p.evaluate(async V => {
      const d = { trajes: 0, hombro: 0, cual: [] }, C = TRAJE_REPARTE;
      for (const v of V) for (let n = 1; n <= 4; n++) { await trajeCarga(v, n); const g = TRAJE.piezas[trajeClave(v, n)], H = g.userData.huesos, P = g.attributes.position.array, I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, R = _trajePartes(g), pz = new Map(); d.trajes++;
        for (const i of new Set(g.index.array)) { let m = 0; for (let k = 1; k < 4; k++) if (W[i * 4 + k] > W[i * 4 + m]) m = k; const h = H[I[i * 4 + m]], k = R(i); let q = pz.get(k); if (!q) pz.set(k, q = { n: 0, x: 0, y: 0, z: 0, x0: 9, h: new Set() }); q.n++; q.x += P[i * 3]; q.y += P[i * 3 + 1]; q.z += P[i * 3 + 2]; q.x0 = Math.min(q.x0, Math.abs(P[i * 3])); q.h.add(h); }
        for (const q of pz.values()) { const cy = q.y / q.n, cz = q.z / q.n, hs = [...q.h];
          if (cy > C.hombro[2] && q.x0 > C.hombro[0] && Math.abs(cz) < C.hombro[3] && hs.some(h => C.torso.includes(h))) { d.hombro++; d.cual.push(v + n + ' hombro'); }
          } }
      return d;
    }, VOC); await p.close();
    return { ok: !errs.length && r.trajes === 24 && !r.hombro, ...r, errores: errs };
  },
  async primera(b) {
    const { p, errs } = await abrir(b); await p.evaluate(() => probadorEntrar('ingeniero', 4));
    const r = await p.evaluate(async V => { const d = { bien: 0, malos: [] }; setFP(true); started = true; paused = false;
      for (const v of V) for (const n of [1, 2, 4]) { await probadorPone(v, n); for (let i = 0; i < 40; i++) updCamera(1 / 60, { cx: 0, cy: 0 });
        const K = fpBrazos.K, g = fpArma.g, q = K && K.piel[1]; if (K && K.player.visible && (K.traje || 0) === n && (!n || q.geometry.index.count < 9000) && K.ikErr < 0.02 && !K.armaG.parent && K.sueltos.every(x => !x.visible)) d.bien++; else d.malos.push([v + n, K && K.traje, q && q.geometry.index.count, K && K.ikErr, K && K.player.visible].join(' ')); }
      return d; }, VOC); await p.waitForTimeout(300); await p.close();
    return { ok: !errs.length && r.bien === 18, ...r, errores: errs };
  },
  // al llegar al nivel se pone el traje; se guarda el elegido; no se puede llevar uno que no se ha ganado
  async nivel(b) {
    const { p, errs } = await abrir(b, '', { cv_prog: JSON.stringify({ lvl: 29, xp: 0, kills: 0, voc: 'medica' }) });
    const r = await p.evaluate(async () => { const d = { tope: CONFIG.jugador.nivelMax, antes: CUERPO.trajeQ }; d.tabla = [1, 9, 10, 29, 30, 49, 50, 79, 80].map(trajeDeNivel).join('');
      addXP(need(29)); d.lvl = prog.lvl; d.sube = CUERPO.trajeQ; await trajePone(CUERPO, trajeMio()); d.puesto = CUERPO.traje; prog.traje = 4; d.trampa = trajeMio(); prog.traje = 1; d.elige = trajeMio(); saveProg(); d.guarda = JSON.parse(localStorage.cv_prog).traje; for (let l = prog.lvl; l < 50; l++) addXP(need(l)); d.nuevo = [prog.lvl >= 50, prog.traje, trajeMio()].join(); return d; });
    await p.close(); return { ok: !errs.length && r.tope === 80 && r.tabla === '111122334' && r.antes === 1 && r.sube === 2 && r.puesto === 2 && r.trampa === 2 && r.elige === 1 && r.guarda === 1 && r.nuevo.startsWith('true,,'), ...r, errores: errs };
  },
  // el probador: se entra con el botón, se cambia con N y B, sin enemigos, y no toca lo guardado
  async probador(b) {
    const { p, errs } = await abrir(b, '', { cv_prog: JSON.stringify({ lvl: 5, xp: 3, kills: 0, voc: 'medica' }) }); await p.click('#irSolo'); const lee = () => p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())), antes = await lee();
    await p.click('#irProbador'); await p.waitForFunction(() => CUERPO.traje === 4, null, { timeout: 30000 }); const t1 = await p.textContent('#probTraje');
    await p.keyboard.press('KeyN'); await p.waitForFunction(() => CUERPO.voc === 'veterinario' && CUERPO.traje === 4 && dog.visible, null, { timeout: 30000 }); await p.keyboard.press('KeyB'); await p.waitForFunction(() => CUERPO.traje === 1, null, { timeout: 30000 });
    await p.keyboard.press('Shift+KeyB'); await p.waitForFunction(() => CUERPO.traje === 4, null, { timeout: 30000 }); await p.keyboard.press('KeyN'); await p.waitForFunction(() => CUERPO.voc === 'grafitera' && !dog.visible, null, { timeout: 30000 });
    const z = await p.evaluate(() => st.z); await p.keyboard.down('KeyW'); await p.waitForFunction(z => Math.abs(st.z - z) > 1, z, { timeout: 20000 }); await p.keyboard.up('KeyW');
    const r = await p.evaluate(() => ({ enemigos: enemies.length, lvl: prog.lvl, aire: ciclo.on })), igual = antes === await lee(); await p.close();
    return { ok: !errs.length && t1 === 'Cirujana de campo · nivel 80' && !r.enemigos && r.lvl === 5 && !r.aire && igual, t1, ...r, igual, errores: errs };
  }
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }); let fallas = 0;
  for (const n of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PRUEBAS)) { let r; try { r = await PRUEBAS[n](b); } catch (e) { r = { ok: false, error: e.message.slice(0, 900) }; } if (!r.ok) fallas++; const { ok, ...d } = r; console.log(`${ok ? '✔' : '✗'} trajes.${n} ${JSON.stringify(d)}`); }
  await b.close(); process.exit(fallas ? 1 : 0);
})();
