// Lo que se deja listo antes de aparecer (js/core/preparar.js): el otro hilo abre lo mismo que el juego, y ningún arreglo de los tirones de la huida se echa atrás.
// Uso: node tests/preparar.js     (1 min)
"use strict";
const path = require("path"), { chromium } = require("playwright");
(async () => {
  const exe = process.env.CHROMIUM, b = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: [...(process.platform === "win32" ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]), "--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 320, height: 180 } }), errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto("file:///" + path.resolve(__dirname, "..", "index.html").replace(/\\/g, "/") + "?solo&prueba=modelos&intro=no", { waitUntil: "commit", timeout: 90000 });
  await p.waitForFunction(() => window.__cv, null, { timeout: 120000 });
  const r = await p.evaluate(async () => {
    const R = {}, ok = (n, v, d) => { R[n] = [!!v, d]; }, n = "a_" + Object.keys(CONFIG.armas).find(k => hasModel("a_" + k)), claves = () => new Set(renderer.info.programs.map(q => q.cacheKey));
    const igual = (a, b) => a === b || a && b && a.length === b.length && a.every((v, i) => v === b[i]);
    // la malla abierta en el otro hilo es la misma, y se usa una sola vez
    const A = cvmAbre(cvmBytes(MODELOS_GLB[n])); await glbAdelanta(n); const B = GLB_LISTO[n];
    ok("otroHilo", B && ["pos", "nor", "uv", "ix"].every(k => igual(A[k], B[k])) && A.img.length === B.img.length && A.img.every((m, i) => igual(m.bytes, B.img[i].bytes)), { modelo: n, abierta: !!B });
    glbGeometry(n); ok("seUsaUnaVez", !GLB_LISTO[n]);
    // el arma que se toma otra vez no pide otro programa
    const K = iniciarPose(crearCuerpo("ingeniero")), arma = Object.keys(CONFIG.armas)[0]; const de = () => { const L = []; vestirArma(K, arma); K.player.traverse(m => { if (m.material) for (const q of [].concat(m.material)) L.push(q.customProgramCacheKey()); }); return L.join("\n").length; };
    const c1 = de(), c2 = (de(), de()); ok("armaMismoPrograma", c1 === c2, { primera: c1, tercera: c2 });
    // copiar el arma del que cae: sin los datos, que vuelven a su lugar
    const o = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); o.add(h); const u = h.userData = { foto: 1 }, c = introCopia(o); ok("copiaLiviana", c.children[0].geometry === h.geometry && !("foto" in c.children[0].userData) && h.userData === u);
    // una Pesadilla que dice estar lista se dibuja sin armar nada
    await pesTrae("apretados"); const V = PESV.L.apretados, antes = claves(); await programas(V.mallas[0]); const nuevas = [...claves()].filter(k => !antes.has(k)); ok("listaDeVerdad", V.listo && !nuevas.length && renderer.info.programs.every(q => !q.program || q.isReady()), { nuevas: nuevas.length });
    // la gente pasa delante de las imágenes del mundo que esperan: sin cuerpo, el arma y las manos quedaban solas
    { const cola = PREP.tx.splice(0), t = i => Object.assign(new THREE.Texture(), { name: i }); texturaSube(t("pared")); texturaSube(t("cuerpo"), true); texturaSube(t("ropa"), true); texturaSube(t("piso")); ok("laGentePrimero", PREP.tx.map(q => q[0].name).join() === "cuerpo,ropa,pared,piso", PREP.tx.map(q => q[0].name)); PREP.tx.splice(0, 4, ...cola); }
    // la gente entra entera: cuerpo y manos ya están armados cuando se viste, la cara nueva poco después, y nada suyo espera en la puerta
    { const K = iniciarPose(crearCuerpo("catalina")); await trajePone(K, 1); await TRAJE.geo["catalina@1"].userData.cara; const faltan = []; K.player.traverse(m => { if (m.isSkinnedMesh) for (const q of [].concat(m.material)) if (!PUERTA.ya.get(q)?.has(puertaFirma(m.geometry, q, m, false, scene)) && !PUERTA.ya.get(q)?.has(puertaFirma(m.geometry, q, m, false, escenas.metroScene))) faltan.push(m.userData.parte || (m.userData.pelo ? "pelo" : m.geometry.attributes.position.count)); }); ok("genteEntera", K.traje && !faltan.length, { faltan }); }
    // si a la cara nueva le falta algo, el cuerpo entero se ve con la de antes: vestido y sin cabeza, nunca
    { const u = TRAJE.geo["catalina@1"].userData, m = u.cabeza.partes[0].userData.mat, k = -7; puertaPone(PUERTA.va, m, k); u.falta = [[m, k]]; const a = puertaFalta(u); PUERTA.va.get(m).delete(k); ok("nadieSinCabeza", a && !puertaFalta(u) && /started/.test(u.espera + ""), { a }); }
    // un ataque avisado en el piso usa los programas ya hechos
    let normales = 0; AVPS.cal.traverse(m => { if (m.geometry?.attributes.normal) normales++; }); ok("avisosComoLosDeVerdad", !normales, { normales });
    // lo que nadie previó espera afuera, se arma aparte y después se dibuja sin armar nada más
    const nue = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.31, defines: { STANDARD: '', RARO: 7 } })), k = puertaFirma(nue.geometry, nue.material, nue, false); const no = !PUERTA.ya.get(nue.material);
    PUERTA.cola.push({ S: scene, som: false, m: nue.material, k, o: nue }); puertaPaso(5); const espera = !puertaVacia() || PUERTA.ya.get(nue.material)?.has(k); for (let i = 0; i < 400 && !puertaVacia(); i++) await espera_(25); const L1 = claves(); await programas(nue);
    ok("puertaDejaPasar", no && espera && puertaVacia() && PUERTA.ya.get(nue.material).has(k) && [...claves()].every(q => L1.has(q))); const inst = new THREE.InstancedMesh(nue.geometry, nue.material, 2); ok("puertaDistingue", puertaFirma(inst.geometry, inst.material, inst, false) !== k);
    // el mueble repetido es uno solo, y lo que ya se tomó no vuelve a quedar guardado
    const p = Object.keys(MODELOS_GLB).find(k => k.startsWith("prop_")), [g1, m1] = muebleGLB(p), [g2, m2] = muebleGLB(p); await glbAdelanta(p); ok("muebleUnaVez", g1 === g2 && m1 === m2 && !GLB_LISTO[p], { modelo: p });
    // estrenar de a pocos: lo que no cabe en este cuadro entra en los siguientes, sin que falte nada
    const G = new THREE.Group(), M = new THREE.MeshBasicMaterial(), ver = o => PUERTA.visto[0].has(o), rt = renderer.getRenderTarget(), tope = CONFIG.mundo.estrenoMs, S = new THREE.Scene(); for (let i = 0; i < 5; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(), M); q.frustumCulled = false; G.add(q); } S.add(G);
    CONFIG.mundo.estrenoMs = -1; const van = []; for (let i = 0; i < 2; i++) { puertaDeAPocos(() => { renderer.setRenderTarget(rtS); renderer.render(S, camera); renderer.setRenderTarget(rt); }); van.push(G.children.filter(ver).length); } CONFIG.mundo.estrenoMs = tope;
    CONFIG.mundo.estrenoMs = 1e4; puertaDeAPocos(() => { renderer.setRenderTarget(rtS); renderer.render(S, camera); renderer.setRenderTarget(rt); }); CONFIG.mundo.estrenoMs = tope; ok("estrenaDeAPocos", van[0] === 0 && G.children.every(ver) && !PUERTA.falta && !PUERTA.tope, { van });
    // las imágenes de una criatura que nadie ve dejan la tarjeta, con una copia chica en su lugar, y vuelven completas e iguales cuando hay una
    { await pesTrae("apretados"); const m = PESV.L.apretados.mt, d = m.map.cvDuerme, C = CONFIG.mundo.duerme, seg = C.seg, ini = started, rt = new THREE.WebGLRenderTarget(128, 128), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial()), E = new THREE.Scene(), cam = new THREE.OrthographicCamera(-0.1, 0.1, 0.1, -0.1, 0, 2), fase = INT.p.fase; cam.position.z = 1; E.add(q); const vivas = enemies.splice(0), todas = DUE.L; DUE.L = [d]; started = true; INT.p.fase = 0;
      const foto = x => { q.material.map = x; q.material.needsUpdate = true; const pc = puertaCierra; puertaCierra = () => false; renderer.setRenderTarget(rt); renderer.render(E, cam); renderer.setRenderTarget(null); puertaCierra = pc; const v = new Uint8Array(128 * 128 * 4); renderer.readRenderTargetPixels(rt, 0, 0, 128, 128, v); return v; }, dif = (a, b) => a.reduce((s, v, i) => Math.max(s, Math.abs(v - b[i])), 0);
      const pasa = async e => { const t = performance.now(); while (d.est !== e && performance.now() - t < 15000) { enemies.length = 0; if (e === "chica") d.visto = -1e6; prepPaso(); await espera_(20); } return d.est === e; };
      const A = [m.map, m.normalMap].map(foto); C.seg = 2; d.visto = -1e6; const duerme = await pasa("chica"), B = [m.map, m.normalMap].map(foto); C.seg = 1e5; DUE.t = performance.now(); duermeVe(m); const vuelve = await pasa("grande"), D = [m.map, m.normalMap].map(foto);
      ok("duermeYVuelve", !!d && duerme && vuelve && dif(A[0], B[0]) > 8 && dif(A[0], D[0]) === 0 && dif(A[1], D[1]) === 0, { duerme, vuelve, chica: A.map((a, i) => dif(a, B[i])), devuelta: A.map((a, i) => dif(a, D[i])) }); C.seg = seg; started = ini; INT.p.fase = fase; enemies.push(...vivas); DUE.L = todas; rt.dispose(); }
    // en la espera de la intro se dibuja una vez lo escondido y lo que queda a la espalda, y después todo vuelve a como estaba
    { const D = CONFIG.intro.despierta, pon = (x, g) => { const q = new THREE.Mesh(new THREE.BoxGeometry(), M), p = new THREE.Group(); p.add(q); p.visible = g; p.position.set(x, 0, D.z); p.updateMatrixWorld(true); scene.add(p); return { p, q }; }, A = pon(D.x, false), B = pon(D.x + 9e3, false), antes = INT.listo; let vio = null; INT.listo = { prog: 2 };
    introEnsaya(() => { vio = [A.p.visible, A.q.frustumCulled, B.p.visible]; }); ok("ensayaIntro", vio[0] && !vio[1] && !vio[2] && !A.p.visible && A.q.frustumCulled && !B.p.visible, { vio }); INT.listo = antes; scene.remove(A.p, B.p); }
    // un lote quieto no se visita en cada cuadro, pero si alguien lo mueve y avisa se recalcula, y entra o no en la imagen igual que cualquier malla
    { const q = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2).translate(5, 0, -20), M); q.matrixAutoUpdate = false; scene.add(q); scene.updateMatrixWorld(); const F = new THREE.Frustum(), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 100), P = new THREE.Matrix4(), mira = y => { cam.rotation.y = y; cam.updateMatrixWorld(true); return F.setFromProjectionMatrix(P.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsObject(q); };
    const a = [mira(0), mira(Math.PI)]; q.position.z = 40; q.updateMatrix(); scene.updateMatrixWorld(); const b = [mira(0), mira(Math.PI)]; ok("lotesQuietos", a[0] && !a[1] && !b[0] && b[1] && q.matrixWorld.elements[14] === 40, { a, b }); scene.remove(q); }
    // Three recibe la lista corta: lo quieto fuera de cámara no va, salvo que se pida (introEnsaya), y la escena queda entera después
    { const q = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), M), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 50), rt = new THREE.WebGLRenderTarget(8, 8), n0 = scene.children.length; q.position.set(0, 0, 500); q.geometry.translate(0, 0, 500); q.position.set(0, 0, 0); q.matrixAutoUpdate = false; scene.add(q);
      const va = () => { renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); return ESL.corta.includes(q); }, a = va(); q.frustumCulled = false; const b = [...Array(ESL_VECES)].some(va); q.frustumCulled = true; cam.position.z = 510; const c = va(); scene.remove(q); const d = va(); ok("listaCorta", !a && b && c && !d && scene.children.length === n0 && !ESL.todas, { a, b, c, d }); rt.dispose(); }
    // un vidrio que se ve por los dos lados se dibuja en dos pasadas, y sus dos programas se buscan una sola vez (tools/empaquetar-three.js); alguien fuera de la imagen y sin sombra en ella no se recorre
    { const m = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.5, side: THREE.DoubleSide }), v = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), m), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 100), rt = new THREE.WebGLRenderTarget(8, 8), g = new THREE.Group(); v.position.set(0, 500, 490); cam.position.set(0, 500, 500); g.position.set(0, 500, 2500); g.add(new THREE.Mesh(v.geometry, m)); g.cvN = 30; g.cvCuerpo = { x: 0, y: 500, z: 2500, h: 2 }; scene.add(v, g);
      const va = () => { renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); }; va(); va(); const n = m.version; va(); va(); const igual = m.version === n && m.side === THREE.DoubleSide, lejos = !ESL.corta.includes(g); m.needsUpdate = true; va(); const cambia = m.version > n + 1; g.position.z = 490; va(); const cerca = ESL.corta.includes(g); scene.remove(v, g); rt.dispose(); ok("vidriosYAusentes", igual && lejos && cambia && cerca, { igual, lejos, cambia, cerca }); }
    // a quien está lejos no se le dibuja la sombra, porque no cae en el cuadro; al de cerca y al jefe grande, siempre
    { const t = sunTarget.position, l = Math.hypot(LUZ_DIR.x, LUZ_DIR.z), pon = (d, h) => { const e = { x: t.x + LUZ_DIR.z / l * d, y: t.y, z: t.z - LUZ_DIR.x / l * d, h, g: new THREE.Group() }; enemies.push(e); return e; }, L = [pon(30, 2), pon(900, 2), pon(900, 60)], F = sombraFuera(), q = L.map(e => F.includes(e.g)); for (const g of F) g.visible = true; for (const e of L) enemies.splice(enemies.indexOf(e), 1); ok("sombraSoloDeCerca", !q[0] && q[1] && !q[2], { q }); }
    return R;
  });
  let mal = 0; for (const k in r) { if (!r[k][0]) mal++; console.log(`${r[k][0] ? "✔" : "✗"} preparar.${k}`, JSON.stringify(r[k][1] || {})); }
  for (const e of errs) { mal++; console.log("✗ " + e); }
  console.log(mal ? mal + " fallas" : "preparar: todo bien"); await b.close(); process.exit(mal ? 1 : 0);
})();
