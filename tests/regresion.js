// Pruebas de regresión: abren el juego en un Chromium invisible y revisan que lo básico siga funcionando.
// Uso: node tests/regresion.js [nombres]   --chica: solo las de la escena chica (npm run test:rapido)   --resto: las demás (npm test)
// Levanta su propio servidor (server.js) en un puerto libre (tests/puertos.js), así que no hace falta tener nada abierto.
// Fotos en tests/out/regresion/. Sale con código 1 si alguna prueba falla (para que cualquier IA lo note).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const { puertosLibres, vigilar } = require('./puertos');
let PORT, URL; const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'out', 'regresion'); fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));

async function abrir(b, url = URL) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  // SIN_GPU=1: en una máquina sin tarjeta de video el andén del menú tarda segundos por cuadro; se revisa todo menos el dibujo
  if (process.env.SIN_GPU) await p.addInitScript(() => { const f = () => { try { vistaPrevia.compila = true; } catch (e) { requestAnimationFrame(f); } }; requestAnimationFrame(f); });
  await p.goto(url, { timeout: 90000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); if (!/[?&]prueba/.test(url)) await p.waitForTimeout(1500);
  return { p, errs };
}

// Cada prueba carga solo lo que necesita. Por defecto, la escena chica (?prueba: suelo plano, sin Maipú ni modelos; js/core/arranque.js).
// ZONAS: lo que se le suma a la escena chica. COMPLETAS: las que revisan Maipú entero o la escena del menú; van con el juego completo.
const ZONAS = { acabadoPersonajes: 'modelos', carrera: 'modelos', rumbo: 'modelos', parkour: 'modelos', manoEnElArma: 'modelos', cambioDeArma: 'modelos', retroceso: 'modelos', armasPulidas: 'modelos', puertas: 'puertas' };
const COMPLETAS = new Set(['archivo', 'inicio', 'techos', 'nodeIgualNavegador', 'calidad', 'resolucion', 'manifiestoMaipu', 'campamentos', 'semilla', 'vocacion', 'aire']);
const PRUEBAS = {
  // F4: vista de depuración de la física. Con una criatura cerca dibuja cajas, cuerpos y la grilla pisable, escribe lo que piensa y al apagarla no deja nada
  async depurarFisica(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started);
    await p.evaluate(() => { const s = __cv.st; spawnZombieAt(Object.keys(PES_T)[0], s.x + 6, s.z + 3, { lvl: 1, forzar: true }); addBox(s.x + 3, 0, s.z - 3, 2, 2, 2); });
    await p.keyboard.press('F4'); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const g = scene.getObjectByName('depurarFisica'), n = g ? g.children.map(o => o.geometry.attributes.position ? o.geometry.attributes.position.count : 0) : []; return { n, texto: (document.getElementById('depurarFisica') || {}).textContent || '' }; });
    await p.keyboard.press('F4'); await p.waitForTimeout(100);
    const quedo = await p.evaluate(() => !!scene.getObjectByName('depurarFisica') || !!document.getElementById('depurarFisica'));
    await p.close();
    const ok = r.n.length === 4 && r.n[0] > 0 && r.n[1] > 0 && r.n[3] > 0 && /criaturas/.test(r.texto) && !quedo && !errs.length;
    return { ok, vertices: r.n, quedo, errores: errs };
  },
  // texturas de fotos: las llevan todos los edificios, a su escala, con el desgaste pintado por posición; lo cerrado (LJ_MAT) usa esos mismos materiales
  async edificiosFotos(b) {
    const { p, errs } = await abrir(b);
    await p.evaluate(() => Object.keys(EDF).forEach(k => amat(k, true)));
    await p.waitForFunction(() => Object.keys(EDF).every(k => { const m = amat(k, true); return [m.map, m.normalMap, m.roughnessMap].every(t => t.image.src) && Math.abs(m.map.repeat.x * EDF[k][1] - ATS[k]) < 1e-6; }), null, { timeout: 15000 });
    const cerrados = await p.evaluate(() => { ljMateriales(); return Object.keys(LJ_MAT).every(k => EDF[LJ_MAT[k]] && MATB[k] === amat(LJ_MAT[k])); });
    const desgaste = await p.evaluate(() => Object.keys(EDF_TIPO).every(k => 'EDF_C' in amat(k, true).defines));
    await p.close(); return { ok: cerrados && desgaste && !errs.length, cerrados, desgaste, errores: errs };
  },
  // calzada y pastelones con fotos: color y relieve puestos, y la escala de la calzada avisada al desgaste (VR_M)
  async suelosFotos(b) {
    const { p, errs } = await abrir(b);
    await p.evaluate(() => { pzMateriales(); vrMateriales(); });
    const listo = m => m.map.image.src && /suelos/.test(m.map.image.src) && m.normalMap.image.src;
    await p.waitForFunction(`(${listo})(floor.material) && (${listo})(MATB.VR_BAL) && (${listo})(MATB.PZ_ASF)`, null, { timeout: 15000 });
    const escala = await p.evaluate(() => Math.abs(+floor.material.defines.VR_M - SUELO_M.calzada) < 1e-3);
    await p.close(); return { ok: escala && !errs.length, escala, errores: errs };
  },
  // abrir index.html con doble clic (file://), sin servidor
  async archivo(b) {
    const { p, errs } = await abrir(b, 'file:///' + path.join(ROOT, 'index.html').replace(/\\/g, '/'));
    await p.close(); return { ok: !errs.length, errores: errs };
  },
  // exploración en superficie: caminar, saltar, mapa grande (M) y panel de ajustes (T)
  async exploracion(b) {
    const { p, errs } = await abrir(b);
    // espera 30 cuadros dibujados tras JUGAR: sin esto, un tirón de arranque (PC cargado) hacía fallar la prueba al azar
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.evaluate(() => new Promise(r => { let n = 0; const f = () => (++n >= 30 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
    const s0 = await p.evaluate(() => [__cv.st.x, __cv.st.z]);
    await p.keyboard.down('KeyW'); await p.waitForTimeout(1200);
    // la tarjeta de video puede congelar el juego 1 s o más mientras prepara materiales la primera vez: se espera el avance, no el reloj
    await p.waitForFunction(([x, z]) => Math.hypot(__cv.st.x - x, __cv.st.z - z) > 1, s0, { timeout: 8000 }).catch(() => {});
    await p.keyboard.up('KeyW');
    const s1 = await p.evaluate(() => [__cv.st.x, __cv.st.z]);
    await p.waitForTimeout(400); await p.keyboard.down('Space'); await p.waitForTimeout(120); await p.keyboard.up('Space');
    const salto = await p.evaluate(async () => { let m = 0; const t = performance.now(); while (performance.now() - t < 1000) { m = Math.max(m, __cv.st.y); await new Promise(r => requestAnimationFrame(r)); } return m; }); await p.waitForTimeout(400);
    await p.keyboard.press('KeyM'); await p.waitForTimeout(300); const mapa = await p.evaluate(() => getComputedStyle(document.getElementById('bm')).display); await p.keyboard.press('KeyM');
    await p.keyboard.press('KeyT'); await p.waitForTimeout(300); const panel = await p.evaluate(() => document.getElementById('panel').classList.contains('on')); await p.keyboard.press('KeyT');
    await p.screenshot({ path: path.join(OUT, 'exploracion.png') }); await p.close();
    const camino = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]);
    return { ok: !errs.length && camino > 1 && salto > 0.3 && mapa === 'block' && panel, camino: +camino.toFixed(1), salto: +salto.toFixed(2), mapa, panel, errores: errs };
  },
  // gestor de escenas y refugio PM-01: entrar desde superficie, recorrer Base/Galería/Andén, usar mochila/GS y salir a Maipú intacta
  async refugio(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const E = __cv.escenas, B = __cv.backpack;
      const hijosAntes = __cv.scene.children.length;
      const envCityAntes = __cv.scene.environment;
      E.go('metro-pm01', { zone: 'base', instant: true });
      const enBase = E.current === 'metro-pm01' && E.active.indoor && !E.active.combat && E.metroBase.zone === 'base' && E.renderScene === E.metroScene;
      const envMetroOk = !!E.metroScene.environment && E.metroScene.environment !== envCityAntes;
      E.go('metro-pm01', { zone: 'mezz', instant: true });
      const enGaleria = E.metroBase.zone === 'mezz';
      E.go('metro-pm01', { zone: 'platform', instant: true });
      const enAnden = E.metroBase.zone === 'platform';
      E.go('metro-pm01', { zone: 'base', instant: true });
      // ida y vuelta de mochila y GS
      B.add('pistol', 1); B.use('pistol');
      __cv.saveSession();
      const gsRaw = GS.load();
      B.importState({ stock: [], equippedWeapon: null, equippedArmor: null, calibration: 0 });
      const cargado = !!gsRaw && gsRaw.scene === 'metro-pm01' && B.importState(gsRaw.bag) && B.armed && B.quantity('pistol') === 1;
      GS.clear();
      E.go('superficie', { instant: true });
      const enSuperficie = E.current === 'superficie' && E.renderScene === __cv.scene
        && __cv.scene.children.length === hijosAntes && __cv.scene.environment === envCityAntes;
      return { enBase, enGaleria, enAnden, envMetroOk, cargado, enSuperficie, colisionesMetro: E.stats().metroColliders };
    });
    await p.screenshot({ path: path.join(OUT, 'refugio-salida.png') }); await p.close();
    return Object.assign({ ok: !errs.length && r.enBase && r.enGaleria && r.enAnden && r.envMetroOk && r.cargado && r.enSuperficie && r.colisionesMetro >= 10, errores: errs }, r);
  },
  // mochila en cuadrícula, con el mouse de verdad, teclado y un mando de mentira: arrastrar, girar, equipar, comparar; nada se sale del panel
  async inventario(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started && !paused);
    await p.evaluate(() => { prog.voc = 'veterinario'; backpack.begin(); backpack.mejorar(2); backpack.add('vest'); backpack.add('carabina'); });
    await p.keyboard.press('KeyI'); await p.waitForFunction(() => inventario.abierto);
    const mal = [], si = (n, v) => { if (!v) mal.push(n); };
    const centro = q => p.evaluate(q => { const r = (q.r ? document.querySelector(`[data-r="${q.r}"]`) : document.querySelector(`#invCampo [data-p="${backpack.rejilla().piezas.findIndex(x => x.id === q.id)}"]`)).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, q);
    const lugar = id => p.evaluate(id => { const q = backpack.rejilla().piezas.find(x => x.id === id); return q && [q.x, q.y, q.r]; }, id);
    const casilla = (x, y) => p.evaluate(([x, y]) => { const r = document.getElementById('invCampo').getBoundingClientRect(), c = r.width / CONFIG.inventario.ancho; return [r.x + (x + 0.5) * c, r.y + (y + 0.5) * c]; }, [x, y]);
    const lleva = async (de, a, tecla) => { await p.mouse.move(...de); await p.mouse.down(); await p.mouse.move(de[0] + 12, de[1] + 4); await p.mouse.move(...a, { steps: 4 }); if (tecla) await p.keyboard.press(tecla); await p.mouse.up(); };
    // medidas: todo dentro del panel y las ranuras no pisan la cuadrícula
    const med = await p.evaluate(() => { const q = s => document.querySelector(s).getBoundingClientRect(), S = q('#backpack section'), m = [];
      for (const s of ['#backpack header', '#invIzq', '#invCuerpo', '#invDer', '#invCampo', '#invAbajo', '#invAyuda']) { const r = q(s); if (r.left < S.left || r.right > S.right + 1 || r.top < S.top || r.bottom > S.bottom + 1 || r.width < 20 || r.height < 8) m.push(s + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); }
      if (q('#invDer').right > q('#invCampo').left) m.push('ranuras sobre la cuadrícula'); if (S.height > innerHeight || S.width > innerWidth) m.push('panel más grande que la pantalla'); return m; });
    mal.push(...med);
    // arrastrar a una casilla, y girar en el aire
    await lleva(await centro({ id: 'medkit' }), await casilla(9, 5)); si('arrastra', String(await lugar('medkit')) === '9,5,0');
    await lleva(await centro({ id: 'vest' }), await casilla(40, 5)); const v0 = await lugar('vest'); si('soltar afuera no mueve', !!v0);
    const hueco = await p.evaluate(() => { const C = backpack.rejilla(), i = C.piezas.findIndex(q => q.id === 'carabina'); for (let x = 0; x < C.ancho; x++) for (let y = 0; y < 2; y++) if (C.prueba(i, x, y, 1) === 'libre') return [x, y]; });
    await lleva(await centro({ id: 'carabina' }), await casilla(hueco[0], hueco[1] + 2), 'KeyR'); si('gira', (await lugar('carabina'))?.[2] === 1);
    // ficha con comparación, y a la ranura
    await p.mouse.click(...await centro({ id: 'carabina' })); const ficha = await p.evaluate(() => document.getElementById('invFicha').innerText);
    si('compara', /Carabina/.test(ficha) && /Comparado con Rifle de cerrojo/.test(ficha) && /▼/.test(ficha) && /▲/.test(ficha));
    const alto = await p.evaluate(() => { const f = document.getElementById('invFicha'); return f.scrollHeight <= f.clientHeight + 1; }); si('la ficha cabe', alto);
    await lleva(await centro({ id: 'carabina' }), await centro({ r: 'principal' })); si('equipa arrastrando', await p.evaluate(() => backpack.ranura('principal') === 'carabina' && AR.id === 'carabina' && backpack.quantity('cerrojo') === 1));
    await p.waitForTimeout(450); await p.mouse.dblclick(...await centro({ id: 'vest' })); si('doble clic', await p.evaluate(() => backpack.chaleco === 'vest'));
    await lleva(await centro({ r: 'chaleco' }), await casilla(6, 4)); si('de la ranura a la mochila', await p.evaluate(() => backpack.chaleco === null) && !!await lugar('vest'));
    // lo que se deja queda en un bulto en el suelo
    await p.mouse.click(...await centro({ id: 'scrap' })); await p.click('#invFicha .dejar'); si('deja en el suelo', await p.evaluate(() => backpack.quantity('scrap') === 0 && BULTOS.length === 1 && BULTOS[0].band.Q.get('scrap') === 4));
    // teclado: O ordena, flechas y Enter mueven
    await p.keyboard.press('KeyO'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter');
    const id0 = await p.evaluate(() => backpack.rejilla().piezas.find(q => q.x === 0 && q.y === 0).id); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); si('teclado', (await lugar(id0))?.[1] === 4);
    // mando: cruceta, A, X (equipa) y B (cierra)
    await p.evaluate(() => { window._gp = { index: 0, id: 'prueba', axes: [0, 0, 0, 0], buttons: [...Array(17)].map(() => ({ pressed: false })) }; navigator.getGamepads = () => [_gp]; gpId = 0; });
    const cuadros = () => p.evaluate(() => new Promise(r => { let n = 0; const f = () => ++n > 4 ? r() : requestAnimationFrame(f); f(); })); const boton = async i => { await p.evaluate(i => { _gp.buttons[i].pressed = true; }, i); await cuadros(); await p.evaluate(i => { _gp.buttons[i].pressed = false; }, i); await cuadros(); };
    await cuadros(); await boton(13); si('ayuda del mando', /RB ordena/.test(await p.evaluate(() => document.getElementById('invAyuda').textContent)));
    for (let i = 0; i < 12; i++) await boton(14); await boton(12); await boton(12); await boton(2); si('mando saca la principal', await p.evaluate(() => backpack.ranura('principal') === null && !!AR.id));
    await boton(1); si('mando cierra', await p.evaluate(() => !inventario.abierto && !paused)); si('personaje a la vista', await p.evaluate(() => !invCuerpo.falla && !!invCuerpo.K));
    // saquear: se descubre de a una con el mundo andando, se elige arrastrando o con T, lo que queda sigue ahí, y un golpe cierra
    await p.evaluate(() => { backpack.begin(); window._c = { rotulo: 'FARMACIA', tabla: 'medical', abre: 0 }; abrirMueble(_c, () => ({ medkit: 1, antibiot: 2, herram: 1, bencina: 1, scrap: 6 }), 300); });
    si('tapado y andando', await p.evaluate(() => inventario.sigue && _c.band.cuad.piezas.every(q => q.oculta) && document.querySelectorAll('#invOtro .tapada').length === 5));
    await p.waitForFunction(() => _c.band.cuad.piezas.every(q => !q.oculta));
    const enOtro = id => p.evaluate(id => { const r = document.querySelector(`#invOtro [data-b="${_c.band.cuad.piezas.findIndex(x => x.id === id)}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
    const sal = await p.evaluate(() => { const q = s => document.querySelector(s).getBoundingClientRect(), S = q('#backpack section'); return ['#invBandeja', '#invCampo', '#invIzq', '#invDer'].filter(s => { const r = q(s); return r.left < S.left || r.right > S.right + 1 || r.bottom > S.bottom + 1 || r.width < 60; }).concat(q('#invBandeja').right > q('#invCampo').left ? ['bandeja sobre la mochila'] : []); }); mal.push(...sal);
    await lleva(await enOtro('antibiot'), await casilla(9, 3)); si('al bolsillo arrastrando', await p.evaluate(() => backpack.bolsillo().cosas.join() === 'antibiot,2' && !_c.band.Q.has('antibiot')));
    await p.waitForTimeout(450); await p.mouse.dblclick(...await enOtro('herram')); si('doble clic toma', await p.evaluate(() => backpack.quantity('herram') === 1));
    const ot = await p.evaluate(() => { const r = document.getElementById('invOtro').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await lleva(await centro({ id: 'herram' }), ot); si('se devuelve', await p.evaluate(() => backpack.quantity('herram') === 0 && _c.band.Q.get('herram') === 1));
    await p.keyboard.press('KeyT'); si('T toma todo lo que cabe', await p.evaluate(() => (backpack.quantity('bencina') || backpack.quantity('herram')) && backpack.weight() <= backpack.maxWeight() + 1e-6 && !backpack.rejilla().fuera));
    await p.keyboard.press('KeyE'); si('E cierra', await p.evaluate(() => !inventario.abierto && !paused));
    await p.evaluate(() => { _c.band.Q.set('libros', 1); abrirCaja(_c); }); si('lo que queda sigue', await p.evaluate(() => inventario.abierto && _c.band.Q.get('libros') === 1));
    await p.evaluate(() => { st.hp -= 5; }); await p.waitForFunction(() => !inventario.abierto, null, { timeout: 5000 }).catch(() => mal.push('un golpe cierra'));
    // morir: se pierde todo menos el bolsillo
    si('al morir queda el bolsillo', await p.evaluate(() => { soltarBolsa(); return backpack.quantity('antibiot') === 2 && backpack.quantity('scrap') === 0 && backpack.bolsillo().cosas.join() === 'antibiot,2' && ciclo.bolsa.stock.some(q => q[0] === 'scrap'); }));
    // lo puesto también se pierde (chaleco, arma ajena y sus balas), lo de la vocación queda en su ranura, y la bolsa lo devuelve como estaba
    const muerte = await p.evaluate(() => {
      const mal = [], ve = (n, v) => { if (!v) mal.push(n); }, B = backpack, foto = () => JSON.stringify([[...B.exportState().stock].sort(), B.exportState().ranuras, B.chaleco, B.cargador('fusil')]);
      B.begin(); B.mejorar(2); ciclo.bolsa = null; for (const id of ['fusil', 'machete', 'revolver']) B.darArma(id); B.add('vest'); B.add('humo', 2); B.add('joyas', 2); for (const id of ['machete', 'vest', 'fusil']) B.use(id);
      B.gastar('fusil'); const C = B.rejilla(), va = (id, x, y) => C.mover(C.piezas.findIndex(q => q.id === id), x, y, 0); const enBol = [va('revolver', 7, 4), va('joyas', 9, 5), B.chaleco, AR.id].join(); ve('al bolsillo ' + enBol, enBol === 'true,true,vest,fusil');
      const antes = foto(), nivel = prog.lvl, propias = ['tubo', 'pistol', ...armasMias()], bol = JSON.stringify(B.bolsillo());
      soltarBolsa(); const queda = B.exportState().stock.map(q => q[0]).sort().join();
      ve('queda ' + queda, queda === [...propias, 'revolver', 'joyas'].sort().join()); ve('bolsillo igual', JSON.stringify(B.bolsillo()) === bol); ve('sin chaleco', !B.chaleco && B.armor === 0);
      ve('arma propia en la mano', AR.id === B.ranura('principal') && propias.includes(AR.id) && !!B.ranura('cuerpo')); ve('nivel', prog.lvl === nivel);
      ciclo.bolsa = JSON.parse(JSON.stringify(ciclo.bolsa)); recogerBolsa(); ve('vuelve igual ' + foto() + ' / ' + antes, !ciclo.bolsa && foto() === antes);
      // una bolsa guardada antes de este cambio, y otra que no cabe entera
      ciclo.bolsa = { x: 0, y: 0, z: 0, stock: [['circuit', 3], ['yanoexiste', 1]], cart: [] }; recogerBolsa(); ve('bolsa vieja', !ciclo.bolsa && B.quantity('circuit') >= 3);
      ciclo.bolsa = { x: 0, y: 0, z: 0, stock: [['bencina', 12]], cart: [] }; recogerBolsa(); ve('el resto queda', ciclo.bolsa && ciclo.bolsa.stock[0][1] + B.quantity('bencina') === 12); ciclo.bolsa = null; ponerBolsa();
      return mal;
    }); mal.push(...muerte.map(m => 'morir: ' + m));
    await p.evaluate(() => saveSession());
    si('guardada con lugares', await p.evaluate(() => GS.load().bag.piezas.length > 0));
    await p.close(); return { ok: !errs.length && !mal.length, mal, errores: errs };
  },
  // libro de habilidades (K): las de cada vocación con su ícono; cambiar teclas, choque con intercambio, recordar y restaurar
  async libro(b) {
    const { p, errs } = await abrir(b); await p.click('#irSolo'); await p.click('#elige .medica'); await p.click('#eligeEntrar'); await p.waitForTimeout(600);
    const r = {}, en = f => p.evaluate(f), clic = l => p.click(`#libro [data-accion="${l}"]`);
    await p.keyboard.press('KeyK'); r.abre = await en(() => LIBRO.abierto && paused && document.querySelectorAll('#libro article').length === 3);
    r.vocaciones = await en(async () => { const mal = []; for (const b of document.querySelectorAll('#libro .vocs button')) { b.click(); for (const i of document.querySelectorAll('#libro article img')) { await i.decode().catch(() => mal.push(i.src)); } const n = document.querySelectorAll('#libro article').length; if (n < 3 || document.querySelectorAll('#libro article .que p').length !== n * 2) mal.push(b.textContent); } return mal.join(); });
    await p.click('#libro .vocs button:nth-child(3)'); await clic('KeyQ'); await p.keyboard.press('KeyP'); r.libre = await en(() => teclaVe('KeyQ') + document.querySelector('.sk [data-t=KeyQ]').textContent);
    await clic('Digit2'); await p.keyboard.press('KeyR'); r.choque = await en(() => teclaVe('Digit2') + document.querySelectorAll('#libro footer button').length); await p.click('#libro footer button'); r.cambio = await en(() => teclaVe('Digit2') + teclaVe('KeyR'));
    await clic('Digit3'); await p.keyboard.press('Escape'); r.cancela = await en(() => teclaVe('Digit3') + LIBRO.abierto);
    await p.keyboard.press('Escape'); r.cierra = await en(() => !LIBRO.abierto && !paused); await en(() => { st.hp = 40; st.en = 100; st.cd.fill(0); });
    await p.keyboard.press('KeyQ', { delay: 80 }); await p.waitForTimeout(150); const q = await en(() => st.cd[1] > 0); await p.keyboard.press('KeyP', { delay: 80 }); await p.waitForTimeout(150); r.usa = !q && await en(() => st.cd[1] > 0);
    await p.reload(); await p.waitForFunction(() => window.__cv); r.recuerda = await en(() => teclaVe('KeyQ') + teclaVe('Digit2') + teclaVe('KeyR')); await en(() => teclasRestaura()); r.restaura = await en(() => teclaVe('KeyQ') + teclaVe('Digit2') + teclaVe('KeyR')); await p.close();
    const bien = r.abre && !r.vocaciones && r.libre === 'PP' && r.choque === '22' && r.cambio === 'R2' && r.cancela === '3true' && r.cierra && r.usa && r.recuerda === 'PR2' && r.restaura === 'Q2R';
    return { ok: !errs.length && bien, ...r, errores: errs };
  },
  // HUD limpio, retrato, mochila (I) y ajustes (T)
  async hud(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const rol = await p.evaluate(() => document.getElementById('pwrap').dataset.role);
    // la vida se ve siempre y avisa cuando queda poca; el arma aparece al usarla y se va sola
    const aparece = await p.evaluate(() => {
      const uf = document.getElementById('uf'), arma = document.getElementById('arma'), pasa = () => { for (let i = 0; i < 80; i++) hud(0.1); };
      const ve = () => [getComputedStyle(uf).opacity === '1' && uf.classList.contains('baja') ? 'baja' : getComputedStyle(uf).opacity === '1' ? 'vida' : '', arma.classList.contains('ve') ? 'arma' : ''].join();
      const hp = st.hp, en = st.en; pasa(); const calma = ve();
      st.hp = hpMax() * 0.4; hud(0.1); const baja = ve(), largo = document.getElementById('hp').style.width; st.hp = hp; hud(0.1); const sana = ve();
      AR.mira = true; hud(0.1); AR.mira = false; const apunta = ve(); pasa(); const luego = ve();
      st.en = 5; hud(0.1); const sinEnergia = document.querySelectorAll('.sk:not(.lista)').length > 0; st.en = en;
      return { ok: [calma, baja, sana, apunta, luego].join('|') === 'vida,|baja,|vida,|vida,arma|vida,' && largo === '40%' && sinEnergia && getComputedStyle(document.getElementById('skills')).opacity === '1', calma, baja, sana, apunta, luego, largo, sinEnergia };
    });
    await p.keyboard.press('KeyI'); await p.waitForTimeout(300);
    const mochilaAbierta = await p.evaluate(() => !document.getElementById('backpack').hidden);
    await p.screenshot({ path: path.join(OUT, 'hud-mochila.png') });
    await p.keyboard.press('KeyI'); await p.waitForTimeout(200);
    await p.keyboard.press('KeyT'); await p.waitForTimeout(300);
    const ajustesAbiertos = await p.evaluate(() => document.getElementById('panel').classList.contains('on'));
    await p.screenshot({ path: path.join(OUT, 'hud-ajustes.png') });
    await p.keyboard.press('KeyT'); await p.close();
    return { ok: !errs.length && aparece.ok && rol === 'vet' && mochilaAbierta && ajustesAbiertos, aparece, rol, mochilaAbierta, ajustesAbiertos, errores: errs };
  },
  // acabado de personajes: textura horneada puesta, postura distinta por vocación (solo dibujo: no mueve al jugador) y manos de primera persona modeladas
  async acabadoPersonajes(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(async () => {
      const V = ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante'], d = { tex: {}, pose: {}, manos: {} }, K = {};
      for (const v of V) { K[v] = iniciarPose(crearCuerpo(v)); ARMAS3D.manos('fusil', v); }
      await new Promise(r => setTimeout(r, 2000)); // las imágenes de cada modelo se decodifican aparte
      for (const v of V) {
        const [m, ...vidrio] = [].concat(K[v].piel[0].material); d.tex[v] = !!(m.map && m.normalMap && m.roughnessMap) && vidrio.every(x => x.map); // cuerpo y, desde v8, vidrio de las gafas
        const s = nuevoEstado(); Object.assign(s, { onGround: true, x: 0, y: 0, z: 0 }); const foto = () => JSON.stringify([s.x, s.y, s.z, s.vx, s.vz]), antes = foto();
        for (let k = 0; k < 120; k++) animarCuerpo(s, K[v], 1 / 60, { ix: 0, iz: 0 }, { x: 0, y: 0, z: 0 }, false);
        d.pose[v] = [+K[v].CJ.chRX.toFixed(3), +K[v].CJ.thRZ.toFixed(3), antes === foto()];
        const g = ARMAS3D.manos('fusil', v), g1 = ARMAS3D.manos('pistol', v); d.manos[v] = [g.children.length, g1.children.length, !!(g.children[0] && g.children[0].material.map)].join();
      }
      return d;
    });
    await p.close();
    const posturas = new Set(Object.values(r.pose).map(x => x[0] + '/' + x[1])).size;
    const ok = !errs.length && Object.values(r.tex).every(Boolean) && posturas === 6 && Object.values(r.pose).every(x => x[2]) && r.pose.ingeniero[1] > r.pose.atleta[1] + 0.05
      && r.pose.atleta[0] < r.pose.ingeniero[0] && Object.values(r.manos).every(x => x === '2,1,true');
    return { ok, ...r, posturas, errores: errs };
  },
  // carrera (solo dibujo): de 3 m/s al tope, la punta del pie apoyado no patina, los pasos por segundo no pasan de lo fijado, la rodilla sube y el talón
  // llega al glúteo en sprint, y los pies no se hunden en el suelo. Mide un segundo a velocidad constante, en línea recta y en curva
  async carrera(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const d = { tabla: [], patina: 0, cual: '', hunde: 0, pasos: 0, medio: 0 }, w = new THREE.Vector3(), esc = new THREE.Scene();
      for (const voc of ['medica', 'ingeniero', 'atleta']) for (const giro of [0, 0.8]) for (const vel of [1.2, 1.8, 2, 2.5, 3, 4.5, 6.5, 8.5, 10.5, 11.4]) { // 1,2 y 1,8: agachado · 2 y 2,5: caminando
        const K = iniciarPose(crearCuerpo(voc)), s = nuevoEstado(); esc.add(K.player); Object.assign(s, { onGround: true, face: 0, pface: 0, x: 0, y: 0, z: 0, phv: vel, sprinting: vel > 7, sigilo: vel < 2, camina: vel === 2 || vel === 2.5 });
        const dt = 1 / 60, F = { L: null, R: null }, m = { patina: 0, hunde: 0, muslo: 0, rodilla: 0, cad: 1e9, caM: 0 }; let f0 = 0;
        for (let k = 0; k < 240; k++) {
          s.face += giro * dt; s.vx = -Math.sin(s.face) * vel; s.vz = -Math.cos(s.face) * vel; s.x += s.vx * dt; s.z += s.vz * dt;
          animarCuerpo(s, K, dt, { ix: 0, iz: 1 }, { x: s.x, y: 0, z: s.z }, false); K.player.updateMatrixWorld(true);
          if (k === 180) f0 = s.phase; if (k < 180) continue;
          for (const l of ['L', 'R']) { const leg = K['leg' + l]; leg.to.getWorldPosition(w); m.hunde = Math.max(m.hunde, 3 * V - w.y);
            const S = vel < 3 ? K.sigPaso : K.paso, q = S['f' + l] / S.dur; if (voc === 'medica' && vel === 10.5 && !giro && q > 0.4 && q < 0.6) d.medio = Math.max(d.medio, -leg.kn.rotation.x);
            if (q < 1 && q > (vel < 3 ? S.talon : -1)) { if (!F[l]) F[l] = w.clone(); else m.patina = Math.max(m.patina, Math.hypot(w.x - F[l].x, w.z - F[l].z)); } else F[l] = null;
            m.muslo = Math.max(m.muslo, leg.th.rotation.x + K.hips.rotation.x); m.rodilla = Math.max(m.rodilla, -leg.kn.rotation.x); }
          m.cad = Math.min(m.cad, K.hips.position.y); m.caM = Math.max(m.caM, K.hips.position.y);
        }
        const pasos = (s.phase - f0) / Math.PI / (59 * dt), c = x => +(x * 100).toFixed(1); esc.remove(K.player);
        if (voc === 'medica') d.tabla.push([vel, giro, 'pasos/s ' + pasos.toFixed(2), 'patina ' + c(m.patina), 'hunde ' + c(m.hunde), 'muslo ' + m.muslo.toFixed(2), 'rodilla ' + m.rodilla.toFixed(2), 'cadera ' + c(m.cad) + '-' + c(m.caM)].join(' · '));
        if (m.patina > d.patina) { d.patina = m.patina; d.cual = voc + ' ' + vel + ' ' + giro; } d.hunde = Math.max(d.hunde, m.hunde); d.pasos = Math.max(d.pasos, pasos);
        if (voc === 'medica' && vel === 1.8 && !giro) { d.sigilo = m.caM; d.sigRebote = m.caM - m.cad; d.sigRodilla = m.rodilla; } if (voc === 'medica' && vel === 2.5 && !giro) d.camina = m.cad; if (voc === 'medica' && vel === 10.5 && !giro) { d.cadera = m.cad; d.muslo = m.muslo; d.rodilla = m.rodilla; }
      }
      return d;
    });
    await p.close();
    return { ok: !errs.length && r.patina < 0.03 && r.hunde < 0.03 && r.pasos < 4.8 && r.muslo > 1 && r.rodilla > 1.9 && r.medio < 0.8 && r.cadera > 0.73 && r.sigilo < 0.55 && r.sigRebote < 0.03 && r.sigRodilla > 1.57 && r.camina > 0.7, ...r, errores: errs };
  },
  // rumbo (solo dibujo): apuntando al frente y moviéndose hacia los ocho lados, la punta del pie apoyado no patina, el paso avanza hacia donde va el cuerpo
  // (un pie en el aire adelanta al apoyado en ese rumbo), el pecho sigue al frente, las piernas no se atraviesan y al cambiar de lado nada da un salto
  async rumbo(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const d = { tabla: [], patina: 0, cual: '', hunde: 0, zancada: 9, pecho: 0, cerca: 9, salto: 0, cualSalto: '', nan: 0 }, w = new THREE.Vector3(), u = new THREE.Vector3(), esc = new THREE.Scene(), dt = 1 / 60;
      const nuevo = (voc, vel) => { const K = iniciarPose(crearCuerpo(voc)), s = nuevoEstado(); vestirArma(K, 'carabina'); esc.add(K.player); Object.assign(s, { onGround: true, face: 0, pface: 0, x: 0, y: 0, z: 0, phv: vel, sprinting: vel > 7, sigilo: vel < 2, camina: vel === 2.5 }); return [K, s]; };
      const anda = (K, s, vel, g) => { s.aimT = 1; s.vx = -Math.sin(g) * vel; s.vz = -Math.cos(g) * vel; s.x += s.vx * dt; s.z += s.vz * dt; animarCuerpo(s, K, dt, { ix: 0, iz: 1 }, { x: s.x, y: 0, z: s.z }, false); K.player.updateMatrixWorld(true); };
      for (const voc of ['medica', 'ingeniero']) for (const vel of [1.8, 2.5, 4.5, 6.5, 10.5]) for (const gr of [0, 45, 90, 135, 180, -135, -90, -45]) {
        const [K, s] = nuevo(voc, vel), g = gr * Math.PI / 180, F = {}, m = { patina: 0, hunde: 0, min: 9, max: -9, pecho: 0, cerca: 9 };
        for (let k = 0; k < 200; k++) {
          anda(K, s, vel, g); if (k < 120) continue;
          const S = vel < 3 ? K.sigPaso : K.paso, P2 = {};
          for (const l of ['L', 'R']) { K['leg' + l].to.getWorldPosition(w); P2[l] = [w.x, w.y, w.z]; m.hunde = Math.max(m.hunde, 3 * V - w.y); if (!(w.x === w.x)) d.nan++;
            const f = S['f' + l] / S.dur, q = S.at > 0.5 ? 1 - f : f, ap = f < 1 && q > (vel < 3 ? S.talon : -1), av = -(w.x - s.x) * Math.sin(g) - (w.z - s.z) * Math.cos(g); m.min = Math.min(m.min, av); m.max = Math.max(m.max, av);
            if (ap) { if (!F[l]) F[l] = w.clone(); else m.patina = Math.max(m.patina, Math.hypot(w.x - F[l].x, w.z - F[l].z)); } else F[l] = null; }
          K.legL.an.getWorldPosition(w); K.legR.an.getWorldPosition(u); m.cerca = Math.min(m.cerca, w.distanceTo(u));
          K.chest.getWorldDirection(w); m.pecho += Math.atan2(w.x, w.z) / 80;
        }
        const c = x => +(x * 100).toFixed(1); esc.remove(K.player);
        if (voc === 'medica') d.tabla.push([vel, gr, 'patina ' + c(m.patina), 'hunde ' + c(m.hunde), 'pies ' + c(m.min) + ' a ' + c(m.max), 'pecho ' + m.pecho.toFixed(2), 'tobillos ' + c(m.cerca)].join(' · '));
        if (m.patina > d.patina) { d.patina = m.patina; d.cual = voc + ' ' + vel + ' ' + gr; } d.hunde = Math.max(d.hunde, m.hunde); d.cerca = Math.min(d.cerca, m.cerca); if (vel > 3) d.zancada = Math.min(d.zancada, m.max, -m.min); if (gr) d.pecho = Math.max(d.pecho, Math.abs(m.pecho - (d['p' + voc + vel] || 0))); else d['p' + voc + vel] = m.pecho;
      }
      // cambios de lado: cuánto se mueve un pie respecto del cuerpo en un cuadro, comparado con la velocidad
      for (const [de, a] of [[90, -90], [0, 90], [90, 135], [0, 180], [135, -135]]) { const [K, s] = nuevo('medica', 6.5); let ant = null;
        for (let k = 0; k < 150; k++) { const t = Math.min(1, Math.max(0, (k - 90) / 14)), A = de * Math.PI / 180, B = a * Math.PI / 180, vx = lerp(Math.sin(A), Math.sin(B), t), vz = lerp(Math.cos(A), Math.cos(B), t); anda(K, s, 6.5 * Math.hypot(vx, vz), Math.atan2(vx, vz));
          const f = ['L', 'R'].map(l => { K['leg' + l].to.getWorldPosition(w); return [w.x - s.x, w.y, w.z - s.z]; }); if (ant && k > 60) for (const i of [0, 1]) { const v = Math.hypot(...f[i].map((x, j) => x - ant[i][j])); if (v > d.salto) { d.salto = v; d.cualSalto = de + '>' + a + ' ' + k; } } ant = f; } esc.remove(K.player); }
      for (const k in d) if (k.startsWith('pm') || k.startsWith('pi')) delete d[k]; return d;
    });
    await p.close();
    return { ok: !errs.length && !r.nan && r.patina < 0.04 && r.hunde < 0.03 && r.zancada > 0.15 && r.pecho < 0.15 && r.cerca > 0.07 && r.salto < 0.4, ...r, errores: errs };
  },
  // carrera propia de cada vocación (solo dibujo), con la física de verdad: arranca, dobla, frena, salta y cae corriendo. El pie apoyado no patina ni se hunde, ninguna parte salta
  // de un cuadro a otro (tope 8 m/s: al caer, el cuerpo venía bajando a 9 y sigue bajando con los pies ya en el suelo), al arrancar y al caer la cadera baja y vuelve, al caer el paso sigue de inmediato, y con 30 o 144 cuadros se mueve igual
  async parkour(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const w = new THREE.Vector3(), esc = new THREE.Scene(), sale = {};
      for (const [voc, hz] of [['atleta', 60], ['atleta', 30], ['atleta', 144], ['ingeniero', 60], ['medica', 60], ['veterinario', 60], ['grafitera', 60], ['cantante', 60]]) {
        const K = iniciarPose(crearCuerpo(voc)), s = nuevoEstado(), dt = 1 / hz, F = {}, A = {}, m = { patina: 0, cuando: '', hunde: 0, hundeEn: '', salto: 0, saltoEn: '', nan: 0, arranque: 9, inclina: 0, sprint: 0, caida: 9, despues: 0, enPaso: 0, ladea: 0, frena: -9, vuelo: 0 };
        esc.add(K.player); Object.assign(s, { onGround: true, face: 0, pface: 0, x: 0, y: 0, z: 0, phv: 0, lead: 1 });
        // 0-0,5 quieto · 0,5 arranca con Shift · 2,5 a 3,1 dobla · 4 salta · cae cerca de 4,7 · 6 suelta todo
        let aire = false, tCae = 0;
        for (let k = 0; k < 7 * hz; k++) {
          const t = k * dt, anda = t > 0.5 && t < 6, j = { st: s, cam: { yaw: 0 }, fp: false };
          if (t > 4 && !aire && !tCae) { aire = true; s.onGround = false; s.vy = 9; }
          const hv0 = Math.hypot(s.vx, s.vz), hv = anda ? Math.min(10.5, hv0 + (hv0 < 6.5 ? 24 : 4) * dt) : t >= 6 ? Math.max(0, hv0 - 20 * dt) : 0, giro = t > 2.5 && t < 3.1 ? 2.4 : 0;
          s.face += giro * dt; s.sprinting = anda && hv > 6.5; s.vx = -Math.sin(s.face) * hv; s.vz = -Math.cos(s.face) * hv; s.x += s.vx * dt; s.z += s.vz * dt;
          if (aire) { s.y += s.vy * dt; s.vy -= 32 * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; s.onGround = true; aire = false; tCae = t; s.sq = 0.74; } }
          if (!aire) { s.sqv += (1 - s.sq) * 180 * dt; s.sqv *= Math.max(0, 1 - 14 * dt); s.sq += s.sqv * dt; }
          animarCuerpo(s, K, dt, { ix: 0, iz: anda ? 1 : 0 }, { x: s.x, y: s.y, z: s.z }, false); K.player.updateMatrixWorld(true);
          const R = K.paso, yc = K.hips.position.y, tr = -(K.spine.rotation.x + K.chest.rotation.x), en = t.toFixed(2);
          for (const l of ['L', 'R']) { const g = K['leg' + l]; g.to.getWorldPosition(w); if (w.x !== w.x) m.nan++; if (s.onGround && 3 * V - w.y > m.hunde) { m.hunde = 3 * V - w.y; m.hundeEn = en; }
            if (s.onGround && R.on && R.g > 0.9 && R['f' + l] < R.dur && t - tCae > 0.1) { if (!F[l]) F[l] = w.clone(); else { const q = Math.hypot(w.x - F[l].x, w.z - F[l].z); if (q > m.patina) { m.patina = q; m.cuando = en; } } } else F[l] = null; }
          for (const n of ['head', 'chest', 'hips']) { K[n].getWorldPosition(w); const q = [w.x - s.x, w.y - s.y, w.z - s.z]; if (A[n]) { const v = Math.hypot(...q.map((x, i) => x - A[n][i])) / dt; if (v > m.salto) { m.salto = v; m.saltoEn = n + ' ' + en; } } A[n] = q; }
          if (t > 0.5 && t < 0.9) { m.arranque = Math.min(m.arranque, yc); m.inclina = Math.max(m.inclina, tr); } if (t > 2 && t < 2.5) { m.sprint += yc / (0.5 * hz); m.vuelo = Math.max(m.vuelo, (Math.PI - R.dur) / s.omS); }
          if (t > 2.8 && t < 3.1) m.ladea = Math.max(m.ladea, Math.abs(K.hips.rotation.z)); if (t > 6) m.frena = Math.max(m.frena, -tr);
          if (tCae && t - tCae < 0.35) m.caida = Math.min(m.caida, yc); if (tCae && !m.enPaso && R.on) m.enPaso = t - tCae + dt; if (tCae && t - tCae > 0.8 && t < 6) m.despues = Math.max(m.despues, yc);
        }
        esc.remove(K.player); for (const k in m) if (typeof m[k] === 'number') m[k] = +m[k].toFixed(3); sale[voc + hz] = m;
      }
      return sale;
    });
    await p.close(); const a = r.atleta60, L = Object.values(r), i = r.ingeniero60;
    const ok = L.every(m => !m.nan && m.patina < 0.05 && m.hunde < 0.04 && m.salto < 8 && m.arranque < m.sprint - 0.03 && m.inclina > 0.45 && m.inclina < 0.95 && m.caida < m.sprint - 0.05 && m.despues > m.sprint - 0.03 && m.enPaso < 0.06)
      && [r.atleta30, r.atleta144].every(m => Math.abs(m.arranque - a.arranque) < 0.03 && Math.abs(m.caida - a.caida) < 0.03)
      && i.caida < a.caida - 0.015 && r.grafitera60.ladea > i.ladea + 0.08 && a.vuelo > i.vuelo; // y se distinguen: el ingeniero cae más hondo, la grafitera dobla más ladeada, la atleta vuela más
    return { ok: !errs.length && ok, ...r, errores: errs };
  },
  // agarre de armas (solo dibujo): para TODAS las armas × 6 vocaciones, en reposo, caminando, apuntando y corriendo: ningún vértice de antebrazo o mano
  // dentro del tronco, la palma izquierda en su apoyo (salvo lo que el arma le deja correrse), muñecas sin torcer (menos de 1,5 rad), corriendo
  // la derecha no suelta el arma larga y la izquierda bracea (y la vuelve a tomar al apuntar), nada de esto mueve al jugador, las armas llevan su textura y un arma sin puntos de agarre recibe el de su tipo
  async manoEnElArma(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(async () => {
      const V = ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante'], d = { casos: 0, armas: 0, dentro: 0, peorDentro: '', peorPalma: 0, cualPalma: '', peorMuneca: 0, cualMuneca: '', quieto: true, dosManosCorre: 1, suelta: 1, braceo: 9, retoma: 0, tex: true, defecto: true };
      const ids = ARMAS3D.ids.filter(id => ARMAS3D.INFO[id]); d.armas = ids.length;
      for (const id of ids) ARMAS3D.malla(id);
      const conTex = () => ids.every(id => { const m = ARMAS3D.malla(id).children[0].material; return m.map && m.normalMap && m.roughnessMap; });   // espera la carga real (tope 15 s), no un tiempo fijo
      for (let k = 0; k < 150 && !conTex(); k++) await new Promise(r => setTimeout(r, 100));
      d.tex = conTex();
      const esc = new THREE.Scene();
      for (const v of V) for (const id of ids) for (const modo of ['reposo', 'camina', 'apunta', 'corre']) {
        const K = iniciarPose(crearCuerpo(v)), s = nuevoEstado(), A = ARMAS3D.agarre(id); vestirArma(K, id); esc.add(K.player); Object.assign(s, { onGround: true, face: 0, pface: 0, x: 0, y: 0, z: 0 });
        const vel = modo === 'camina' ? 3 : modo === 'corre' ? 10 : 0; s.vz = -vel; s.phv = vel; if (modo === 'corre') s.sprinting = true;
        const foto = () => JSON.stringify([s.x, s.y, s.z, s.vx, s.vz, s.hp]), antes = foto(), cual = v + ' ' + id + ' ' + modo;
        for (let k = 0; k < 100; k++) { if (modo === 'apunta') s.aimT = 1; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: vel ? 1 : 0 }, { x: 0, y: 0, z: 0 }, false); }
        const m = agarreMide(K); esc.remove(K.player);
        if (m.dentro > d.dentro) { d.dentro = m.dentro; d.peorDentro = cual; }
        if (modo === 'corre') { if (AGARRE.PORTE[A.porte].cor) { d.dosManosCorre = Math.min(d.dosManosCorre, K.ikW);
          if (ARMAS3D.INFO[id].tipo === 'dos' && id !== 'ballesta') { d.suelta = Math.min(d.suelta, K.suelta); const w = new THREE.Vector3(); let a = 9, z = -9;
            for (let k = 0; k < 30; k++) { animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 1 }, { x: 0, y: 0, z: 0 }, false); K.player.updateMatrixWorld(true); K.chest.worldToLocal(K.armL.wr.getWorldPosition(w)); a = Math.min(a, w.z); z = Math.max(z, w.z);
              const q = agarreMide(K); if (q.dentro > d.dentro) { d.dentro = q.dentro; d.peorDentro = cual + ' ' + k; } }
            d.braceo = Math.min(d.braceo, z - a); for (let k = 0; k < 30; k++) { s.aimT = 1; animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 1 }, { x: 0, y: 0, z: 0 }, false); } d.retoma = Math.max(d.retoma, K.suelta); } } }
        else {
          const sobra = m.dI - (A.atras || 0); if (sobra > d.peorPalma) { d.peorPalma = sobra; d.cualPalma = cual; }
          const mu = Math.max(m.munR || 0, m.munL || 0); if (mu > d.peorMuneca) { d.peorMuneca = mu; d.cualMuneca = cual; }
        }
        if (antes !== foto()) d.quieto = false; d.casos++;
      }
      // un arma que no declara puntos de agarre recibe el de su tipo y no rompe nada
      const P = x => !!(x && AGARRE.PORTE[x.porte] && x.fp);
      ARMAS3D.INFO.__p1 = { tipo: 'golpe' }; ARMAS3D.INFO.__p2 = { tipo: 'dos' }; ARMAS3D.INFO.__p3 = { tipo: 'golpe', lanzable: true };
      d.defecto = P(ARMAS3D.agarre('__p0')) && ARMAS3D.agarre('__p1').porte === 'suelta' && ARMAS3D.agarre('__p2').porte === 'largo' && ARMAS3D.agarre('__p3') === ARMAS3D.AG_DEF.lanzable;
      for (const k of ['__p0', '__p1', '__p2', '__p3']) { delete ARMAS3D.INFO[k]; delete ARMAS3D.AG[k]; }
      d.peorPalma = +(d.peorPalma * 100).toFixed(2); d.peorMuneca = +d.peorMuneca.toFixed(2); d.dosManosCorre = +d.dosManosCorre.toFixed(2); return d;
    });
    await p.close();
    return { ok: !errs.length && r.tex && r.quieto && r.defecto && r.armas >= 12 && r.casos === r.armas * 24 && r.dentro === 0 && r.peorPalma < 3 && r.dosManosCorre > 0.9 && r.suelta > 0.95 && r.braceo > 0.25 && r.retoma < 0.05 && r.peorMuneca > 0 && r.peorMuneca < 1.5, ...r, errores: errs };
  },
  // cambiar de arma a mitad de un gesto (solo dibujo): desde cada arma, apuntando, recargando o las dos cosas seguidas, se pasa a cada una de las otras,
  // en tercera y en primera persona. Nada puede lanzar un error (pasar de apuntar un arma larga al tubo detenía el dibujo) ni dejar el arma o los brazos sin número
  async cambioDeArma(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 200));
      started = true; paused = false;
      for (const c of CAMPS) { c.active = false; c.slots = []; } for (const e of enemies.slice()) removeEnemy(e);
      const ids = Object.keys(ARMAS), d = { armas: ids.length, casos: 0, caidas: [], malos: [] }, dt = 1 / 60, inp = { ix: 0, iz: 0 };
      for (const id of ids) ARMAS3D.malla(id);
      await new Promise(r => setTimeout(r, 1500));
      const paso = n => { for (let i = 0; i < n; i++) { updArmas(dt); animate(dt, inp); updCamera(dt, { cx: 0, cy: 0 }); } };
      const num = K => [K.gunM, K.armR.sh, K.armR.el, K.armR.wr, K.armL.sh, K.armL.el, K.armL.wr].every(o => [o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.position.x, o.position.y, o.position.z].every(Number.isFinite));
      for (const fp of [false, true]) for (const fase of ['apunta', 'recarga', 'ambos']) for (const a of ids) for (const z of ids) {
        if (a === z) continue;
        const cual = a + ' → ' + z + ' ' + fase + (fp ? ' pp' : ''); d.casos++;
        try {
          setFP(fp); AR.apunta = false; AR.ap = 0; st.aimT = 0; empunar(a, true); AR.cd = 0; paso(2);
          const rec = () => { if (ARMAS[a].mun) AR.rec = { t: 0, dur: Math.max(1, ARMAS[a].recarga || 1), tope: armaCargada() }; };
          if (fase !== 'recarga') { AR.apunta = true; paso(12); }
          if (fase !== 'apunta') { rec(); paso(fase === 'ambos' ? 4 : 12); }
          empunar(z, true); paso(8);
          const g = fp ? fpArma.g : CUERPO.armaG;
          if (AR.id !== z || !g || g.userData.id !== z || !num(CUERPO) || (fp && fpBrazos.K && !num(fpBrazos.K))) d.malos.push(cual);
        } catch (e) { if (d.caidas.length < 12) d.caidas.push(cual + ': ' + e.message); else d.caidas.n = (d.caidas.n || 12) + 1; }
      }
      AR.apunta = false; AR.rec = null; setFP(false);
      d.caidasTotal = d.caidas.n || d.caidas.length; d.malos = d.malos.slice(0, 12); return d;
    });
    await p.close();
    return { ok: !errs.length && r.armas >= 12 && r.casos === r.armas * (r.armas - 1) * 6 && !r.caidasTotal && !r.malos.length, ...r, errores: errs };
  },
  // elegir vocación en solitario: viste el cuerpo, queda guardada, y cada una trae sus tres habilidades (HUD y ayuda)
  async vocacion(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); const r = {};
    for (const v of ['atleta', 'ingeniero', 'medica', 'veterinario', 'artista', 'cantante']) {
      await p.click('#elige .' + v);
      r[v] = await p.evaluate(() => { hudHab(); const t = HRAN.slice(1).map(k => HAB[prog.voc][k].nombre.toLowerCase()); return [prog.voc, CUERPO.voc, vistaPrevia.K.voc, t.every(n => $('eligeHab').textContent.includes(n) && $('ayudaHab').textContent.includes(n)), document.querySelectorAll('.sk').length].join(); });
    }
    await p.screenshot({ path: path.join(OUT, 'vocacion.png') });
    await p.click('#eligeEntrar'); await p.waitForTimeout(300);
    const juega = await p.evaluate(() => started && !paused && !vistaPrevia.viva);
    await p.reload(); await p.waitForFunction(() => window.__cv);
    const recordada = await p.evaluate(() => [prog.voc, CUERPO.voc].join()); await p.close();
    const bien = Object.entries(r).every(([v, t]) => { const e = v === 'artista' ? 'grafitera' : v; return t === [e, e, e, true, 3].join(); });
    return { ok: !errs.length && bien && juega && recordada === 'cantante,cantante', r, juega, recordada, errores: errs };
  },
  // pantalla de inicio: el andén de PM-01 con la cuadrilla tapa el juego, están las seis vocaciones, la elegida da un paso al frente, se gira arrastrando,
  // Volver regresa a la portada y al empezar a jugar la escena se apaga
  async inicio(b) {
    const { p, errs } = await abrir(b); await p.waitForFunction(() => Object.keys(vistaPrevia.cuerpos).length === 8);
    const portada = await p.evaluate(() => [vistaPrevia.viva, vistaPrevia.cubre, vistaPrevia.fase, Object.keys(vistaPrevia.cuerpos).length, !!vistaPrevia.perro, $('start').dataset.fase].join());
    await p.screenshot({ path: path.join(OUT, 'inicio-portada.png') });
    await p.click('#irSolo'); await p.click('#elige .ingeniero');
    const quietos = () => p.waitForFunction(() => vistaPrevia.salto > 0 && Object.values(vistaPrevia.cuerpos).every(C => C.s.vz === 0 && [0, 1.15].includes(+(C.s.z - C.L[1]).toFixed(2)))); await p.waitForTimeout(300); await quietos();
    const paso = await p.evaluate(() => { const C = vistaPrevia.cuerpos.ingeniero, V = vistaPrevia.cuerpos.veterinario; return [vistaPrevia.fase, vistaPrevia.elegida, +(C.s.z - C.L[1]).toFixed(2), +(V.s.z - V.L[1]).toFixed(2)].join(); });
    // de cerca queda solo la elegida; el perro, solo con el veterinario; y de pie los pies no se arrastran
    const solos = () => p.evaluate(() => Object.values(vistaPrevia.cuerpos).filter(C => C.K.player.visible).map(C => C.id).join('+') + (vistaPrevia.perro.visible ? '+perro' : ''));
    const espera = t => p.waitForFunction(t => Object.values(vistaPrevia.cuerpos).filter(C => C.K.player.visible).map(C => C.id).join() === t, t);
    await espera('ingeniero'); const sinPerro = await solos();
    await p.click('#elige .veterinario'); await espera('veterinario'); const conPerro = await solos(); await p.click('#elige .ingeniero'); await espera('ingeniero');
    const pies = await p.evaluate(() => { let peor = 0; const w = new THREE.Vector3();
      for (const v of Object.keys(vistaPrevia.LUGAR)) { const K = iniciarPose(crearCuerpo(v)), s = Object.assign(nuevoEstado(), { onGround: true, x: 0, y: 0, z: 0, face: 0, pface: 0 }); const a = [null, null];
        for (let k = 0; k < 900; k++) { animarCuerpo(s, K, 1 / 60, { ix: 0, iz: 0 }, s, false); if (k < 60) continue; K.player.updateMatrixWorld(true);
          // al cambiar de pierna levanta el pie y da un paso: eso vale. Apoyado (a menos de 3 mm de su altura) no se corre ni se hunde
          [K.legL.an, K.legR.an].forEach((g, i) => { const q = g.getWorldPosition(w).toArray(); if (a[i] && q[1] - a[i][1] > 0.003) { a[i] = [0, a[i][1], 0, 1]; return; }
            if (!a[i] || a[i][3]) a[i] = [q[0], a[i] ? a[i][1] : q[1], q[2], 0]; q.forEach((n, j) => { peor = Math.max(peor, Math.abs(n - a[i][j])); }); }); } }
      return +peor.toFixed(4); });
    const f0 = await p.evaluate(() => vistaPrevia.s.face); await p.mouse.move(640, 400); await p.mouse.down(); await p.mouse.move(760, 400, { steps: 6 }); await p.mouse.up();
    const giro = await p.evaluate(f0 => vistaPrevia.s.face - f0, f0);
    await p.screenshot({ path: path.join(OUT, 'inicio-elige.png') });
    await p.click('#eligeVolver'); await p.waitForFunction(() => Math.abs(vistaPrevia.cuerpos.ingeniero.s.z - vistaPrevia.cuerpos.ingeniero.L[1]) < 0.001);
    const vuelta = await p.evaluate(() => [vistaPrevia.fase, $('menuInicio').hidden, $('elige').hidden, +Math.abs(vistaPrevia.cuerpos.ingeniero.s.z - vistaPrevia.cuerpos.ingeniero.L[1]).toFixed(2)].join());
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(300);
    const juega = await p.evaluate(() => [started, vistaPrevia.viva, vistaPrevia.cubre, !!vistaPrevia.grupo.parent, prog.voc].join()); await p.close();
    const ok = !errs.length && sinPerro === 'ingeniero' && conPerro === 'veterinario+perro' && pies < 0.005 && portada === 'true,true,portada,8,true,portada' && paso === 'elige,ingeniero,1.15,0' && giro > 1 && vuelta === 'portada,false,true,0' && juega === 'true,false,false,false,ingeniero';
    return { ok, portada, paso, sinPerro, conPerro, pies, giro: +giro.toFixed(2), vuelta, juega, errores: errs };
  },
  // techos: parado en la azotea de un edificio (dentro del pretil) se está afuera, con luz de exterior y lluvia; en la planta baja y en un piso intermedio del mismo edificio, adentro
  async techos(b) {
    const { p, errs } = await abrir(b); await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
    const L = await p.evaluate(() => { const o = {}, L = []; // solo donde el centro del edificio tiene azotea al aire libre: sin otro interior encima (la torre médica sobre el mall)
      for (const r of INTR) { const x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2; if (r.y0 > 0.4 || r.y1 < 3 || INTR.some(q => q !== r && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && q.y1 > r.y1)) continue; (o[r.kind] = o[r.kind] || []).push(r); }
      for (const k in o) { o[k].sort((a, b) => Math.hypot((a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2) - Math.hypot((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2)); for (const r of o[k].slice(0, 2)) L.push([k, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, r.y1]); } return L; });
    const r = {}, mal = [];
    for (const [k, x, z, y1] of L) {
      await p.evaluate(([x, z, y1]) => { Object.assign(st, { x, z, y: y1 + 3, vx: 0, vz: 0, vy: 0 }); st.hp = 9999; }, [x, z, y1]);
      await p.waitForFunction(() => st.onGround, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500);
      const d = await p.evaluate(() => { const y = st.y, o = { y: +y.toFixed(1), techo: inInterior(), luz: +luzInt.toFixed(2), sol: +sunL.intensity.toFixed(2) };
        st.y = 0.4; o.abajo = inInterior(); st.y = y > 9 ? y - 5 : 0.4; o.medio = inInterior(); st.y = y; return o; });
      if (d.y < y1 * 0.6) continue; // cayó a un patio: ese no tiene azotea en el centro
      r[k + '@' + Math.round(x) + ',' + Math.round(z)] = d;
      if (d.y < 3 || d.techo || d.luz > 0.05 || d.sol < 0.6 || !d.abajo || !d.medio) mal.push(k);
    }
    await p.screenshot({ path: path.join(OUT, 'techos.png') }); await p.close();
    return { ok: !errs.length && !mal.length, mal, r, errores: errs };
  },
  // día y noche: a cada hora cambian luz, niebla y brillo del cielo sin errores del sombreador; de noche queda como antes
  async ciclo(b) {
    const { p, errs } = await abrir(b); await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
    const r = {};
    for (const h of [1, 6.5, 13, 19.5]) {
      await p.evaluate(h => CICLO.ponerHora(h), h); await p.waitForTimeout(700);
      r[h] = await p.evaluate(() => {
        // brillo medio de la mitad de arriba de la imagen (el cielo), leído en el mismo cuadro en que se dibuja
        renderPost(0);
        const c = document.createElement('canvas'); c.width = 32; c.height = 18; const x = c.getContext('2d');
        x.drawImage(renderer.domElement, 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 9).data;
        let l = 0; for (let i = 0; i < d.length; i += 4) l += (d[i] + d[i + 1] + d[i + 2]) / 765;
        return { cielo: +(l / (d.length / 4)).toFixed(3), sol: +sunL.intensity.toFixed(2), niebla: +scene.fog.density.toFixed(4) };
      });
    }
    // las luces de ventana (noche:1) solo alumbran de noche, y el reflector de PM-01 apunta a la base y de noche se ve más que de día
    Object.assign(r, await p.evaluate(() => {
      const l = LP[0], s0 = l.src, i0 = l.l.intensity, a = {}; l.src = { in: 1, noche: 1 };
      for (const [n, h] of [['noche', 1], ['dia', 13]]) { CICLO.ponerHora(h); l.l.intensity = 1; CICLO.aplicar(1); a[n] = +l.l.intensity.toFixed(2); updBaliza(); a['foco_' + n] = +BALIZA.material.opacity.toFixed(2); }
      l.src = s0; l.l.intensity = i0; const c = camera.position, u = Math.atan2(BALIZA.position.x - c.x, BALIZA.position.z - c.z) - Math.atan2(BALIZA_XZ.x - c.x, BALIZA_XZ.z - c.z);
      return { ventana: a, apunta: Math.abs(Math.sin(u)) < 0.01 };
    }));
    Object.assign(r, await p.evaluate(() => ({ luna: 0.72 * (1 + CONFIG.cielo.luz.lunaExtra), bruma: CONFIG.mundo.densidadNiebla })));
    await p.close();
    const ok = !errs.length && r[13].cielo > r[1].cielo * 2 && r[13].cielo < 0.85 && Math.abs(r[1].sol - r.luna) < 0.02 && r[1].niebla === r.bruma && r[13].niebla < r[1].niebla && r[19.5].sol < r[13].sol && r.ventana.noche > 0.9 && r.ventana.dia < 0.05 && r.ventana.foco_noche > r.ventana.foco_dia && r.apunta;
    return { ok, r, errores: errs };
  },
  // dirección del WebSocket: cifrada y sin puerto por https (túnel de Cloudflare), y con el puerto de npm start para una IP a secas
  async direccionRed(b) {
    const { p, errs } = await abrir(b);
    const casos = { 'https://uno-dos.trycloudflare.com/?unirse=ABCD': 'wss://uno-dos.trycloudflare.com/red', 'uno-dos.trycloudflare.com': 'wss://uno-dos.trycloudflare.com/red', 'https://juego.example': 'wss://juego.example/red',
      '25.10.20.30': 'ws://25.10.20.30:3000/red', ' http://192.168.1.20:3005/?unirse=ABCD ': 'ws://192.168.1.20:3005/red', 'http://127.0.0.1:3000': 'ws://127.0.0.1:3000/red', 'hola mundo': null, '': null };
    const r = await p.evaluate(l => l.map(t => redDireccion(t)), Object.keys(casos)); await p.close();
    const malas = Object.values(casos).map((v, i) => [v, r[i]]).filter(([v, x]) => v !== x);
    return { ok: !errs.length && !malas.length, casos: r.length, malas, errores: errs };
  },
  // movilidad: correr en diagonal contra un edificio no sube al techo, y rampa del corredor sube a Y=0.42
  async movilidad(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const s = __cv.st, cam = __cv.cam;
      const muro = boxes.find(bx => bx.tag === 'b' && bx.y1 - bx.y0 >= 4 && Math.hypot((bx.x0 + bx.x1) / 2 - s.x, (bx.z0 + bx.z1) / 2 - s.z) < 80);
      let maxY = 0;
      if (muro) {
        s.x = muro.x0 - 2.0; s.y = 0; s.z = (muro.z0 + muro.z1) / 2; s.vx = s.vz = s.vy = 0; s.onGround = true;
        cam.yaw = -Math.PI / 2;
        for (let f = 0; f < 90; f++) { physics(1 / 60, { ix: 0.3, iz: 1, sprintHeld: true }); if (s.y > maxY) maxY = s.y; }
      }
      addBox(0, 0, 91, 3, 0.42, 40, 'p'); // un andén de 42 cm: se sube caminando
      s.x = 0; s.y = 0; s.z = 69.5; s.vx = s.vz = s.vy = 0; s.onGround = true; cam.yaw = Math.PI;
      for (let f = 0; f < 90; f++) physics(1 / 60, { ix: 0, iz: 1 });
      return { muro: !!muro, maxY: +maxY.toFixed(3), andenY: +s.y.toFixed(3) };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && r.muro && r.maxY < 1.5 && r.andenY >= 0.35 && r.andenY <= 0.5, errores: errs }, r);
  },
  // lista de jugadores: players[0] envuelve al jugador local y la física mueve a otro sin tocar el estado local
  async jugadores(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const { players, addPlayer, removePlayer, st, cam } = __cv;
      const local = players.length === 1 && players[0].st === st && players[0].cam === cam && players[0].prog === __cv.prog;
      const otro = addPlayer();
      // mismo punto de partida y misma entrada: los dos deben terminar exactamente en el mismo lugar
      Object.assign(st, { x: 24, y: 0.01, z: 12, vx: 0, vy: 0, vz: 0 });
      Object.assign(otro.st, JSON.parse(JSON.stringify(st))); otro.cam.yaw = cam.yaw;
      const entrada = f => ({ ix: f > 40 ? 0.5 : 0, iz: 1, sprintHeld: f > 20, jumpPressed: f === 60, jumpHeld: f >= 60 && f < 70 });
      const antes = JSON.stringify(st);
      for (let f = 0; f < 120; f++) physics(1 / 60, entrada(f), otro);
      const localIntacto = JSON.stringify(st) === antes;
      for (let f = 0; f < 120; f++) physics(1 / 60, entrada(f));
      const avance = Math.hypot(otro.st.x - 24, otro.st.z - 12);
      const iguales = st.x === otro.st.x && st.y === otro.st.y && st.z === otro.st.z;
      while (addPlayer());
      const tope = players.length;
      for (const j of players.slice(1)) removePlayer(j);
      return { local, localIntacto, avance: +avance.toFixed(1), iguales, tope, quedan: players.length, localProtegido: !removePlayer(players[0]) };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && r.local && r.localIntacto && r.avance > 5 && r.iguales && r.tope === 6 && r.quedan === 1 && r.localProtegido, errores: errs }, r);
  },
  // objetivo de los enemigos con 2 jugadores: elige al más cercano, no cambia por poco, ignora a quien está a salvo y daña solo a su objetivo
  async objetivos(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const { players, addPlayer, removePlayer, enemies, CAMPS, spawnEnemy } = __cv;
      const a = players[0], c = addPlayer();
      const pon = (j, x, z) => { Object.assign(j.st, { x, y: 0.01, z, vx: 0, vy: 0, vz: 0, hp: 100, invuln: 0, dashT: 0, onGround: true }); };
      for (const e of enemies.slice()) removeEnemy(e);
      // primer tramo de 4 × 16 m sin obstáculos en Av. Los Pajaritos (fuera de la zona segura)
      const X = 0; let Z = 25; while (Z < 300 && qBoxes(X - 2, X + 2, Z - 3, Z + 13).some(k => k.y1 > 0.1)) Z++;
      const e = spawnEnemy('apretados', X, Z, 1);
      if (!e) return { sinEnemigo: true };
      pon(a, X, Z + 10); pon(c, X, Z + 4);
      const cercano = elegirObjetivo(e).j === c;
      pon(a, X, Z + 3.5); const mantiene = elegirObjetivo(e).j === c;   // apenas más cerca: no cambia
      pon(a, X, Z + 1.5); const cambia = elegirObjetivo(e).j === a;     // mucho más cerca: cambia
      pon(a, 200, -120); const ignoraSeguro = elegirObjetivo(e).j === c; // a está en zona segura
      // golpe cuerpo a cuerpo: solo al objetivo
      pon(c, X, Z + 0.9); e.g.rotation.y = Math.PI; e.pes.pausa = 0; e.stun = 0;
      const hpA = a.st.hp; for (let i = 0; i < 150; i++) pesPiensa(e, 1 / 60);
      const danaObjetivo = c.st.hp < 100 && a.st.hp === hpA;
      // ataque de área: golpea a los dos si los dos están dentro
      pon(a, X, Z + 1); pon(c, X, Z - 1); ZA.estalla({ x: X, y: 1, z: Z, r: 3, dmg: 10 });
      const areaAmbos = a.st.hp < 100 && c.st.hp < 100;
      ZA.clear(); removeEnemy(e);
      // un campamento lejano despierta por el segundo jugador
      pon(a, 24, 12); const lejos = CAMPS.find(k => Math.hypot(k.x - 24, k.z - 12) > 400);
      pon(c, lejos.x, lejos.z); c.st.invuln = 999; a.st.invuln = 999; updCamps(1 / 60);
      const despierta = lejos.active;
      removePlayer(c); updCamps(1 / 60); updCombat(1 / 60);
      return { cercano, mantiene, cambia, ignoraSeguro, danaObjetivo, areaAmbos, despierta, duerme: !lejos.active };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && Object.keys(r).length === 8 && Object.values(r).every(Boolean), errores: errs }, r);
  },
  // semilla: la misma semilla repite exactamente la misma pelea (aunque partículas y sonido usen Math.random)
  async semilla(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const { st, enemies, CAMPS, perception, THREAT, simSemilla } = __cv;
      const pelea = semilla => {
        ZA.clear(); for (const e of enemies.slice()) removeEnemy(e);
        for (const c of CAMPS) Object.assign(c, { active: false, slots: [], alertT: 0, patrolIndex: 0, patrolWait: 0, vacia: 0, targetCount: c.baseCount || c.count });
        Object.assign(__cv.prog, { lvl: 1, xp: 0, prof: null, kills: 0 }); // subir de nivel cura: el progreso también es estado inicial
        perception.NOISES.length = 0; THREAT.pulse = 0; enemyId = 0; RUT.cel.clear(); RUT.viejo = 0; RUT.ms = Infinity; simSemilla(semilla); // rutas: mismo turno y sin el tope de reloj
        TAC.nuevo(players[0]); Object.assign(st, { x: -716, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, hp: 1e9, invuln: 0, dashT: 0, onGround: true });
        for (let i = 0; i < 360; i++) updCombat(1 / 60);
        return JSON.stringify([st.hp, enemies.map(e => [e.variant, e.x, e.z, e.cool, e.atkIdx])]);
      };
      const a = pelea(7), a2 = pelea(7), c = pelea(8);
      return { vivos: enemies.length, golpeado: st.hp < 1e9, repite: a === a2, cambia: a !== c };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && r.vivos > 10 && r.golpeado && r.repite && r.cambia, errores: errs }, r);
  },
  // primer cuadro con marca de tiempo anterior a la carga: antes daba dt negativo, las piernas quedaban en 1e27 y el juego se congelaba al correr
  async cuadroAtrasado(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; // un solo cuadro, sin abrir un segundo bucle
      try { frame(last - 1300); } finally { window.requestAnimationFrame = raf; }
      return { giro: Math.max(Math.abs(legL.th.rotation.x), Math.abs(legR.th.rotation.x)) };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && r.giro < 10, errores: errs }, r);
  },
  // el mapa armado en Node (sim/cargar-mundo.js) tiene las mismas colisiones que el del navegador, y caminar da el mismo recorrido
  async nodeIgualNavegador(b) {
    const { cargarMundo, HUELLA } = require('../sim/cargar-mundo');
    const recorrido = `(() => { const s = players[0].st; players[0].cam.yaw = -0.55;
      Object.assign(s, { x: 24, y: 0.01, z: 12, vx: 0, vy: 0, vz: 0, face: 0, sta: 100, onGround: false });
      for (let f = 0; f < 240; f++) physics(1 / 60, { ix: f > 150 ? 0.6 : 0, iz: 1, sprintHeld: f > 60, jumpPressed: f === 90, jumpHeld: f >= 90 && f < 100 });
      return [s.x, s.y, s.z]; })()`;
    const { evaluar } = cargarMundo(), nodo = { huella: evaluar(HUELLA), fin: evaluar(recorrido) };
    const { p, errs } = await abrir(b);
    const nav = { huella: await p.evaluate(HUELLA), fin: await p.evaluate(recorrido) };
    await p.close();
    const dif = Math.max(...nodo.fin.map((v, i) => Math.abs(v - nav.fin[i])));
    return { ok: !errs.length && nodo.huella === nav.huella && dif < 1e-6, huellaNode: nodo.huella, huellaNavegador: nav.huella, diferenciaMetros: dif, errores: errs };
  },
  // postura por toques: Z camina, Z otra vez agacha, Z otra vez vuelve; sprint, salto y deslizar la cancelan; con el mando, B hace lo mismo a paso lento
  async postura(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started && !paused);
    const r = await p.evaluate(() => {
      const raf = window.requestAnimationFrame, pads = navigator.getGamepads, L = []; let pad = null;
      window.requestAnimationFrame = () => 0; navigator.getGamepads = () => [pad];
      const ve = () => { const i = readInput(); return i.camina ? 1 : i.sigilo ? 2 : 0; }, tecla = c => { pressedK[c] = keys[c] = true; const v = ve(); keys[c] = false; ve(); return v; };
      try {
        for (const k in keys) keys[k] = false; st.vx = st.vz = 0; ve();
        const ciclo = [tecla('KeyZ'), tecla('KeyZ'), tecla('KeyZ'), ve()].join(''), corta = ['ShiftLeft', 'Space', 'KeyC'].map(c => { tecla('KeyZ'); const a = tecla('KeyZ'); return a + '' + tecla(c); }).join();
        const B = on => { pad = { index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: on && i === 1 })) }; return ve(); };
        B(false); const mando = [B(true), B(false), B(true), B(false), B(true), B(false)].join(''); st.vz = -6; const desliza = B(true) === 0 && (B(false), pad.buttons[1].pressed = true, readInput().slidePressed); st.vz = 0;
        return { ciclo, corta, mando, desliza };
      } finally { window.requestAnimationFrame = raf; navigator.getGamepads = pads; }
    });
    await p.close();
    return { ok: !errs.length && r.ciclo === '1200' && r.corta === '20,20,20' && r.mando === '112200' && r.desliza, ...r, errores: errs };
  },
  // monitores rápidos: cada pulsación de salto (Espacio) y deslizamiento (C) responde una vez, sin importar los Hz
  async pulsaciones(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const raf = window.requestAnimationFrame, s = __cv.st, N = 12, res = {};
      const suelta = () => { for (const k in keys) keys[k] = false; for (const k in pressedK) delete pressedK[k]; };
      // avanza el bucle real del juego (frame) con la hora de un monitor de "hz"; la tecla se aprieta en distintos momentos entre dos pasos de física
      const intento = (hz, tecla, fase) => {
        suelta(); acc = fase / N / 60;
        Object.assign(s, { x: 24, y: 0, z: 12, vx: 0, vy: 0, vz: tecla === 'KeyC' ? -7 : 0, onGround: true, buffer: 0, coyote: 0, airJumps: 1, sliding: false, slideT: 0, jt: 0, flipT: 0, sta: 100, exh: false, invuln: 999 });
        if (tecla === 'KeyC') keys.KeyW = true;
        let veces = 0, antes = false;
        for (let f = 0; f < hz / 5; f++) {
          if (f === 2) { keys[tecla] = true; pressedK[tecla] = true; }
          frame(last + 1000 / hz);
          const ahora = tecla === 'Space' ? !s.onGround : s.sliding;
          if (ahora && !antes) veces++; antes = ahora;
        }
        return veces === 1 && s.airJumps === 1; // una sola vez: la pulsación guardada no gasta también el doble salto
      };
      window.requestAnimationFrame = () => 0;
      try {
        for (const hz of [60, 75, 144]) for (const [n, t] of [['salto', 'Space'], ['desliza', 'KeyC']]) {
          let ok = 0; for (let k = 0; k < N; k++) if (intento(hz, t, k)) ok++;
          res[n + hz] = ok + '/' + N;
        }
        // lo apretado en pausa no salta al volver
        suelta(); Object.assign(s, { vx: 0, vy: 0, vz: 0, y: 0, onGround: true, sliding: false }); paused = true; pressedK.Space = true;
        frame(last + 7); paused = false; let salta = false;
        for (let f = 0; f < 10; f++) { frame(last + 1000 / 60); if (!s.onGround) salta = true; }
        res.pausaLimpia = !salta;
      } finally { window.requestAnimationFrame = raf; suelta(); last = performance.now(); acc = 0; }
      return res;
    });
    await p.close();
    const { pausaLimpia, ...tasas } = r;
    return Object.assign({ ok: !errs.length && pausaLimpia && Object.values(tasas).every(v => v === '12/12'), errores: errs }, r);
  },
  // calidad: abrir ajustes (T), cambiar entre alto/medio/bajo y persistir en localStorage
  async calidad(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    await p.keyboard.press('KeyT'); await p.waitForTimeout(300);
    const seq = [];
    for (const q of ['alto', 'bajo', 'medio']) {
      await p.selectOption('#qual', q); await p.waitForTimeout(200);
      seq.push(await p.evaluate(() => localStorage.getItem('cv_calidad')));
    }
    await p.keyboard.press('KeyT'); await p.close();
    return { ok: !errs.length && seq.join(',') === 'alto,bajo,medio', seq, errores: errs };
  },
  // resolución: parte con los puntos reales de la ventana y en calidad alta, sigue a la ventana, respeta el tope y recuerda lo elegido en el panel
  async resolucion(b) {
    const { p, errs } = await abrir(b);
    const ver = () => p.evaluate(() => __cv.renderer.domElement.width + 'x' + __cv.renderer.domElement.height);
    const r = { calidad: await p.evaluate(() => QUAL) };
    for (const [w, h] of [[2560, 1440], [1920, 1080], [3840, 2160]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300); r['v' + h] = await ver(); }
    await p.setViewportSize({ width: 2560, height: 1440 });
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    await p.keyboard.press('KeyT'); await p.selectOption('#res', '1080'); await p.waitForTimeout(200); r.elegida = await ver();
    await p.reload(); await p.waitForFunction(() => window.__cv, null, { timeout: 60000 }); await p.waitForTimeout(300);
    r.recordada = await ver() + ' ' + await p.evaluate(() => document.getElementById('res').value);
    await p.close();
    return { ok: !errs.length && r.calidad === 'alto' && r.v1440 === '2560x1440' && r.v1080 === '1920x1080' && r.v2160 === '2560x1440' && r.elegida === '1920x1080' && r.recordada === '1920x1080 1080', ...r, errores: errs };
  },
  // manifiesto de Plaza de Maipú: zonas, recintos icónicos, puertas, botín alineado con mochila e interiores
  async manifiestoMaipu(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const M = __cv.MAIPU_MAP, B = __cv.backpack;
      const sum = M.summary();
      const bagIds = new Set(Object.keys(B.items));
      let botinOk = true;
      for (const lm of M.landmarks) {
        if (!LOOT_TABLES[lm.lootTable]) botinOk = false;
        const item = rollLoot(lm.lootTable, () => 0.35);
        if (!item || !bagIds.has(item.id)) botinOk = false;
      }
      const metro = M.metroEntrance();
      // cada lugar se encuentra parándose en su centro (o en uno más chico que está adentro), y las zonas de adentro ganan a la de afuera
      const lugares = M.landmarks.every(l => { const q = M.landmarkAt(l.center.x, l.center.z), a = b => (b.x1 - b.x0) * (b.z1 - b.z0); return q && (q === l || a(q.bounds) < a(l.bounds)); });
      const clinica = M.landmarkAt(-50, -110), torre = M.landmarkAt(-30, 50);
      const intrSync = M.interiors.length === __cv.INTR.length && M.interiors.length > 0;
      return {
        sum,
        botinOk,
        metroOk: metro && Math.abs(metro.x - 67.9) < 0.2 && Math.abs(metro.z + 57.6) < 0.2 && metro.sceneTarget === 'metro-pm01',
        lugares,
        clinicaOk: clinica && clinica.id === 'clinica-pajaritos' && M.lootTableAt(-50, -110) === 'medical',
        torreOk: torre && torre.id === 'torre-medica' && M.dangerAt(-30, 50) === 4,
        intrSync
      };
    });
    await p.close();
    return Object.assign({
      ok: !errs.length && r.sum.zones === 8 && r.sum.landmarks >= 17 && r.botinOk && r.metroOk && r.lugares && r.clinicaOk && r.torreOk && r.intrSync,
      errores: errs
    }, r);
  },
  // gamepad Xbox: ejes, botones y acciones D-pad no regresionan
  async gamepad(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const pad = {
        index: 0, id: 'Xbox 360 Controller (wired)', connected: true,
        axes: [0.65, -0.72, 0.4, -0.3],
        buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: [0, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 15].includes(i), value: 1 }))
      };
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
      const i = readInput();
      return {
        move: i.ix > 0.4 && i.iz > 0.4,
        camera: i.cx < -0.2 && i.cy < -0.1,
        jump: i.jumpHeld && i.jumpPressed,
        skills: i.s1 && i.s2 && i.s3 && i.s4 && i.ap && i.recarga && i.cambia,
        actions: i.usePressed && i.backpackPressed && i.mapPressed && i.panelPressed
      };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && r.move && r.camera && r.jump && r.skills && r.actions, errores: errs }, r);
  },
  // armas: equipo de cada vocación, todas disparan y suenan, modelo en la mano y en primera persona, entrada de teclado y mouse
  async armas(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    // con el juego corriendo: X cambia de arma, clic dispara la pistola una sola vez, R recarga y la munición sale en pantalla
    await p.evaluate(() => { for (const e of enemies.slice()) removeEnemy(e); empunar('pistol', true); window._b0 = armaCargada(); });
    await p.mouse.move(640, 360); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
    const clic = await p.evaluate(() => _b0 - armaCargada());
    await p.keyboard.press('KeyR'); await p.waitForFunction(() => armaCargada() === 16 || armaCargada() === 15 && !AR.rec, null, { timeout: 8000 }).catch(() => {});
    const teclado = await p.evaluate(() => ({ llena: armaCargada() >= 15, hud: document.querySelector('#arma').innerText.replace(/\s+/g, ' ') }));
    await p.keyboard.press('KeyX'); await p.waitForTimeout(300); teclado.cambio = await p.evaluate(() => AR.id);
    const r = await p.evaluate(() => {
      const kits = {}, sinModelo = [], sinSonido = [], fallan = [];
      let sonidos = 0; const crea = AC.createGain.bind(AC); AC.createGain = () => { sonidos++; return crea(); };
      for (const voc of Object.keys(PR.VOC).filter(v => v !== 'perro')) {
        prog.voc = voc; vestirCuerpo(CUERPO, voc); backpack.begin();
        kits[voc] = Object.keys(ARMAS).filter(id => backpack.quantity(id));
        if (!armasMias().every(id => backpack.quantity(id)) || kits[voc].length !== new Set([...armasMias(), 'tubo', 'pistol']).size || ARMAS[AR.id].ranura !== 'principal') fallan.push('kit ' + voc);
      }
      for (const id of Object.keys(ARMAS)) {
        prog.voc = (ARMAS[id].voc || ['veterinario'])[0]; vestirCuerpo(CUERPO, prog.voc); backpack.begin(); if (!backpack.quantity(id)) { backpack.add(id); if (ARMAS[id].mun) { backpack.add(ARMAS[id].mun, ARMAS[id].cap + 20); backpack.cargar(id, 99); } } empunar(id, true); Object.assign(AR, { cd: 0, golpe: 0, vuelve: 0 });
        for (const fp of [false, true]) { setFP(fp); animate(1 / 60, { ix: 0, iz: 0 }); updCamera(1 / 60, { cx: 0, cy: 0 });
          const g = fp ? fpArma.g : CUERPO.armaG; if (!g || !g.visible || !g.parent || g.userData.id !== id || !g.children[0].geometry.attributes.position.count) sinModelo.push(id + (fp ? ' pp' : '')); }
        setFP(false); sonidos = 0; const a = armaCargada(), ok = disparar();
        if (!ok || ARMAS[id].mun && armaCargada() !== a - 1) fallan.push('disparo ' + id);
        if (!sonidos) sinSonido.push(id);
        if (ARMAS[id].mun) { backpack.gastar(id); sonidos = 0; AR.rec = null; if (!recargar() || !sonidos) sinSonido.push('recarga ' + id); }
      }
      return { kits, sinModelo, sinSonido, fallan };
    });
    await p.screenshot({ path: path.join(OUT, 'armas.png') }); await p.close();
    return Object.assign({ ok: !errs.length && clic === 1 && teclado.llena && /PISTOLA|Pistola/.test(teclado.hud) && teclado.cambio !== 'pistol' && !r.sinModelo.length && !r.sinSonido.length && !r.fallan.length, clic, teclado, errores: errs }, r);
  },
  // reglas de las armas, paso a paso y con el juego detenido: un enemigo quieto a distancia conocida en plena calle
  async armasReglas(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 200));
      const mal = [], s = players[0].st, cm = players[0].cam, B = backpack, si = (n, v) => { if (!v) mal.push(n); };
      started = true; paused = false; simSemilla(3);
      for (const c of CAMPS) { c.active = false; c.slots = []; }
      const limpia = () => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const q of VUELO) q.a = false; while (CLAVADAS.length) scene.remove(CLAVADAS.pop().m); while (ZONAS.length) zonaBorra(0); };
      const lugar = () => { Object.assign(s, { x: -716, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e6, onGround: true, sliding: false, dashT: 0, flipT: 0, aimT: 0, sprinting: false }); };
      const zombi = (d, hp = 1e5) => { limpia(); const e = spawnEnemy('apretados', s.x, s.z - d, 1); e.hp = e.max = hp; e.speed = 0; return e; };
      const simple = d => Object.assign(zombi(d), { jx: null, pes: null }); // blanco sin puntos débiles propios: la cabeza es la altura
      const mira = (e, alto = 0.5) => { const ox = s.x, oy = s.y + 1.38, oz = s.z, y = e.y + e.h * alto; camera.position.set(ox, oy, oz); camera.lookAt(e.x, y, e.z); camera.updateMatrixWorld(true); };
      const usa = (id, voc) => { prog.voc = voc || (ARMAS[id].voc || ['veterinario'])[0]; B.begin(); if (!B.quantity(id)) B.add(id); if (ARMAS[id].mun) { B.add(ARMAS[id].mun, 60); B.cargar(id, 99 ); } empunar(id, true);
        Object.assign(AR, { cd: 0, ap: 1, apunta: false, rec: null, autoRec: 0, subida: 0, apretado: false, pide: 0, tensando: false, tens: 0 }); };
      const pasa = t => { for (let f = 0; f < t * 60; f++) { updArmas(1 / 60); } };
      // daño: todas le pegan a un enemigo a 1,2 m (cuerpo a cuerpo) u 8 m
      const dano = {};
      for (const id of Object.keys(ARMAS)) { lugar(); usa(id); const e = zombi(ARMAS[id].ranura === 'cuerpo' ? 1.2 : 8); mira(e); AR.ap = 1; disparar(); pasa(0.8); dano[id] = Math.round(1e5 - e.hp); si('daño ' + id, e.hp < 1e5); si('finito ' + id, Number.isFinite(e.hp)); }
      // cabeza: el doble
      lugar(); usa('cerrojo'); let e = simple(10); mira(e, 0.5); disparar(); const cuerpo = 1e5 - e.hp; usa('cerrojo'); e = simple(10); mira(e, 0.92); disparar(); si('cabeza', Math.abs((1e5 - e.hp) / cuerpo - 2) < 0.01);
      for (const id of ['clavadora', 'arco']) { usa(id); e = simple(6); mira(e, 0.92); disparar(); pasa(0.5); si('cabeza ' + id, Math.abs(1e5 - e.hp - 2 * ARMAS[id].dano) < 0.01); }
      // una pared de verdad del mapa cubre al enemigo, también del tubo
      { const libre = (x, z) => { limpia(); const q = spawnEnemy('apretados', x, z, 1); return !!q && Math.hypot(q.x - x, q.z - z) < 0.3; };
        const m = boxes.find(b => b.tag === 'b' && b.y1 - b.y0 >= 4 && b.y0 < 0.1 && b.x1 - b.x0 > 4 && b.z1 - b.z0 > 0.2 && b.z1 - b.z0 < 12 && Math.hypot(b.x0 + 716, b.z0 - 20) > 60 && libre((b.x0 + b.x1) / 2, b.z0 - 0.5)), x = (m.x0 + m.x1) / 2;
        for (const id of ['fusil', 'clavadora', 'recortada', 'tubo']) { Object.assign(s, { x, z: m.z1 + 0.5, y: 0.01 }); usa(id); limpia(); e = spawnEnemy('apretados', x, m.z0 - 0.5, 1); e.hp = e.max = 1e5; mira(e); disparar(); pasa(0.6); si('atraviesa pared ' + id, e.hp === 1e5); }
        lugar(); }
      // cargador entero: pistola vacía, con 5 de reserva; sin reserva no recarga
      usa('pistol'); while (B.cargador('pistol')) B.gastar('pistol'); AR.cd = 0; e = zombi(10); mira(e); const r0 = B.quantity('b9'); si('vacía no dispara', disparar() === false && AR.rec); pasa(1.3); si('cargador', B.cargador('pistol') === 15 && B.quantity('b9') === r0 - 15 && !AR.rec);
      si('recámara', recargar() === true); pasa(1.4); si('15+1', B.cargador('pistol') === 16 && recargar() === false);
      // cambiar de arma a media recarga la cancela y no pierde balas
      B.gastar('pistol'); B.gastar('pistol'); const antes = B.quantity('b9'); recargar(); pasa(0.5); cambiarArma(); pasa(2); si('cambio corta recarga', AR.id !== 'pistol' && B.quantity('b9') === antes && B.cargador('pistol') === 14);
      // bombeo: de a uno, el Ingeniero de a dos, y se corta disparando
      const bombeo = voc => { usa('bombeo', voc); while (B.cargador('bombeo')) B.gastar('bombeo'); AR.cd = 0; recargar(); pasa(0.6); return B.cargador('bombeo'); };
      si('bombeo de a uno', bombeo('atleta') === 1); si('bombeo ingeniero', bombeo('ingeniero') === 2); e = zombi(6); mira(e); AR.cd = 0; si('corta recarga', AR.rec && disparar() === true && !AR.rec && B.cargador('bombeo') === 1);
      // recortada: corriendo solo la recarga la Artista
      const corta = voc => { usa('recortada', voc); B.gastar('recortada'); B.gastar('recortada'); recargar(); s.vx = 8; pasa(1.8); s.vx = 0; return B.cargador('recortada'); };
      si('recortada quieto', corta('medica') === 0); si('recortada artista', corta('grafitera') === 2); si('recortada cantante', corta('cantante') === 2);
      // semiautomática: mantener el clic dispara una vez; la automática sigue
      const manten = id => { usa(id); lugar(); e = zombi(10); mira(e); const n = B.cargador(id); for (let f = 0; f < 30; f++) { armasEntrada({ s1: true }); updArmas(1 / 60); } armasEntrada({ s1: false }); return n - B.cargador(id); };
      si('semi', manten('pistol') === 1); const rafaga = manten('fusil'); si('ráfaga', rafaga >= 4 && rafaga <= 6);
      // arco: tensar y soltar; sin tensar no sale
      usa('arco'); e = zombi(12); mira(e); armasEntrada({ s1: true }); updArmas(1 / 60); armasEntrada({ s1: false }); si('arco sin tensar', B.cargador('arco') === 1);
      for (let f = 0; f < 50; f++) { armasEntrada({ s1: true }); updArmas(1 / 60); mira(e); } armasEntrada({ s1: false }); pasa(0.5); si('arco', e.hp < 1e5);
      // sueño, pintura y ruido
      usa('dardosLarga'); e = zombi(10); mira(e); disparar(); pasa(0.5); si('duerme vet', e.stun > 5); usa('dardosLarga', 'atleta'); e = zombi(10); mira(e); disparar(); pasa(0.5); si('duerme otros', e.stun > 2 && e.stun <= 3);
      usa('marcadora'); e = zombi(8); mira(e); disparar(); pasa(0.5); si('pintura', e.pint > 6); const h0 = e.hp; hitEnemy(e, 100, 0, 1, 0, 0); si('+10 %', Math.abs(h0 - e.hp - 110) < 0.01);
      const ruido = id => { usa(id); NOISES.length = 0; e = zombi(8); mira(e); disparar(); return NOISES.length ? Math.max(...NOISES.map(n => n.r || n.radius || 0)) : 0; };
      si('ruido', ruido('cerrojo') === 130 && ruido('arco') === 4 && ruido('marcadora') === 15);
      // dardo médico: cura a un compañero
      const am = addPlayer(); Object.assign(am.st, { x: s.x, y: 0.01, z: s.z - 8, hp: 10 }); limpia(); usa('dardosCorta', 'medica'); camera.position.set(s.x, 1.39, s.z); camera.lookAt(s.x, 1, s.z - 8); camera.updateMatrixWorld(true); disparar(); pasa(0.5); si('cura', am.st.hp === 35); removePlayer(am);
      // el tiro es independiente del jugador local: dispara otro, con su vocación, sin gastar lo mío (lo usará el servidor)
      { const o = addPlayer(); Object.assign(o.st, { x: s.x, y: 0.01, z: s.z, hp: 100 }); o.prog.voc = 'veterinario'; usa('fusil', 'medica'); const c = B.cargador('fusil');
        for (const id of Object.keys(ARMAS)) { e = zombi(ARMAS[id].ranura === 'cuerpo' ? 1.2 : 8); const y = e.y + e.h * 0.5 - 1.39, l = Math.hypot(e.x - s.x, y, e.z - s.z); si('otro dispara ' + id, dispararArma(o, id, [(e.x - s.x) / l, y / l, (e.z - s.z) / l], { dist: l }) === true); pasa(0.6); si('otro daña ' + id, e.hp < 1e5); if (id === 'dardosLarga') si('otro duerme', e.stun > 5); }
        si('otro no gasta lo mío', B.cargador('fusil') === c); si('tiro inválido', dispararArma(o, 'nada', [0, 0, -1]) === false && dispararArma(o, 'fusil', [NaN, 0, 0]) === false); removePlayer(o); }
      // guardar y cargar; partida vieja con armas de energía; cambio de vocación hasta llenar la mochila
      usa('fusil'); B.gastar('fusil'); const bolsa = JSON.parse(JSON.stringify(B.exportState())), c0 = B.cargador('fusil'); B.begin(); B.importState(bolsa); si('guarda', B.cargador('fusil') === c0 && AR.id === 'fusil');
      prog.voc = 'ingeniero'; B.begin(); si('vieja', B.importState({ stock: [['pistol', 1], ['coil', 1], ['nailer', 1], ['cells', 40], ['medkit', 2]], equippedWeapon: 'coil' }) && AR.id === 'cerrojo' && B.quantity('clavadora') && B.quantity('bombeo') && B.quantity('tubo') && B.quantity('medkit') === 2);
      for (const v of ['atleta', 'medica', 'veterinario', 'grafitera', 'ingeniero', 'atleta', 'cantante', 'medica']) { const d = JSON.parse(JSON.stringify(B.exportState())); prog.voc = v; B.importState(d); si('cambia a ' + v, armasMias().every(id => B.quantity(id)) && armasMias().includes(AR.id) && B.weight() <= B.maxWeight() + 1e-9); }
      // en el suelo del juego: munición que sueltan
      usa('fusil'); const m0 = B.quantity('b556') + B.quantity('b9') + B.quantity('dardos'); B.gastar('fusil'); for (let i = 0; i < 30; i++) { e = zombi(6, 1); hitEnemy(e, 50, 0, 1, 0, 0); } si('suelta', B.quantity('b556') + B.quantity('b9') + B.quantity('dardos') > m0);
      limpia(); return { mal, dano, rafaga };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && !r.mal.length, errores: errs }, r);
  },
  // retroceso: cada arma patea lo que le toca por cartucho y peso, la mira vuelve a su sitio sin pelear con la mano, el tiro se abre y se cierra,
  // y todo da lo mismo a 30, 60, 120, 144 y 240 cuadros por segundo. Nada de esto viaja al servidor
  async retroceso(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 300));
      const mal = [], si = (n, v) => { if (!v) mal.push(n); }, B = backpack, azar0 = Math.random, g = x => x * 180 / Math.PI, r2 = x => +x.toFixed(3);
      started = true; paused = false; for (const c of CAMPS) { c.active = false; c.slots = []; } for (const e of enemies.slice()) removeEnemy(e);
      const usa = (id, voc) => { prog.voc = voc || 'atleta'; B.begin(); if (!B.quantity(id)) B.add(id); if (ARMAS[id].mun) { B.add(ARMAS[id].mun, 60); B.cargar(id, 99); } empunar(id, true);
        Object.assign(AR, { cd: 0, ap: 0, apunta: false, rec: null, autoRec: 0, apretado: false, pide: 0, tensando: false, tens: 0, mira: false, golpeT: 0 });
        Object.assign(st, { x: -716, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, hp: 1e6, onGround: true, sliding: false, dashT: 0, flipT: 0, aimT: 0, sprinting: false }); cam.pitch = 0; cam.yaw = 1; retroLimpia(); };
      const tiro = id => { Math.random = () => 0.5; retroTiro(id, ARMAS[id]); Math.random = azar0; }; // el azar, quieto solo durante el disparo
      // un solo disparo: lo más que sube la mira, lo más que retrocede el arma y dónde termina
      const uno = (id, hz = 60, voc, seg = 3) => { usa(id, voc); const d = { sube: 0, atras: 0, alza: 0, cuando: 0, curva: [] }; tiro(id);
        for (let i = 1; i <= seg * hz; i++) { retroAnda(1 / hz); const s = -cam.pitch; if (s > d.sube) { d.sube = s; d.cuando = i / hz; } d.atras = Math.max(d.atras, Math.abs(RT.z.x)); d.alza = Math.max(d.alza, Math.abs(RT.rx.x));
          if (i % (hz / (hz === 144 ? 24 : 30)) === 0) d.curva.push([cam.pitch, cam.yaw, RT.z.x, RT.rx.x, RT.cuerpo.x]); }
        d.fin = Math.abs(cam.pitch) + Math.abs(cam.yaw - 1); return d; };
      const tabla = {};
      for (const id of Object.keys(RDATO)) { const d = uno(id); tabla[id] = [r2(RDATO[id].E), r2(g(d.sube)), r2(d.atras * 100), r2(g(d.alza))]; si('patea ' + id, d.sube > 0 && d.atras > 0); si('vuelve ' + id, d.fin < 1e-3); si('no salta ' + id, d.cuando >= 0.03); }
      const armasTiro = Object.keys(ARMAS).filter(id => ARMAS[id].mun); si('todas tienen dato', armasTiro.every(id => RDATO[id]));
      const orden = ['marcadora', 'carabina', 'clavadora', 'subfusil', 'pistol', 'fusil', 'revolver', 'cerrojo', 'bombeo', 'recortada'];
      for (let i = 1; i < orden.length; i++) si(orden[i - 1] + ' < ' + orden[i], tabla[orden[i - 1]][1] < tabla[orden[i]][1]);
      si('dardos casi nada', tabla.dardosLarga[1] < 0.1 && tabla.dardosCorta[1] < 0.1);
      // mismos movimientos a cualquier velocidad de dibujo
      let hz = 0; for (const id of ['pistol', 'fusil', 'cerrojo', 'recortada', 'arco']) { const A = uno(id, 240).curva, C = uno(id, 30).curva, D = uno(id, 60).curva, E = uno(id, 120).curva;
        for (const X of [C, D, E]) X.forEach((v, i) => v.forEach((q, k) => { hz = Math.max(hz, Math.abs(q - A[i][k])); }));
        const F = uno(id, 144), G = uno(id, 60); si('144 Hz ' + id, Math.abs(F.sube - G.sube) < 0.02 * G.sube + 1e-4 && F.fin < 1e-3); }
      si('igual a todo Hz', hz < 1.5e-3);
      // ráfaga: se acumula, la Médica la aguanta mejor, y todo vuelve
      const rafaga = (id, voc, n = 20) => { usa(id, voc); let m = 0; for (let k = 0; k < n; k++) { tiro(id); for (let i = 0; i < Math.round(ARMAS[id].cad * 60); i++) { retroAnda(1 / 60); m = Math.max(m, -cam.pitch); } } const flor = retroAbre(), w = Math.abs(RT.lado); for (let i = 0; i < 240; i++) retroAnda(1 / 60); return { m, flor, lado: w, fin: Math.abs(cam.pitch) + Math.abs(cam.yaw - 1), cierra: retroAbre() }; };
      const fA = rafaga('fusil', 'atleta'), fM = rafaga('fusil', 'medica'), sA = rafaga('subfusil', 'atleta');
      si('ráfaga sube', g(fA.m) > 5 * tabla.fusil[1]); si('médica', fM.m < 0.65 * fA.m); si('subfusil bajo fusil', sA.m < fA.m); si('ráfaga vuelve', fA.fin < 1e-3 && fM.fin < 1e-3 && sA.fin < 1e-3);
      si('se abre y se cierra', fA.flor > 0.011 && fA.flor <= CONFIG.retroceso.abre.tope + 1e-9 && fA.cierra < 1e-4 * 3);
      // la mano del jugador: si corrige todo, la mira no se mueve después; si corrige la mitad, vuelve justo la otra mitad y termina donde apuntaba; si sube a propósito, se queda donde la dejó
      const mano = frac => { usa('cerrojo'); tiro('cerrojo'); for (let i = 0; i < 6; i++) retroAnda(1 / 60); const s = RT.sube + RT.faltaP, q = frac < 0 ? 0.2 : 0; for (let i = 0; i < 5; i++) { cam.pitch += s * Math.max(0, frac) / 5 - q / 5; retroAnda(1 / 60); } const trasMano = cam.pitch; let max = trasMano; for (let i = 0; i < 240; i++) { retroAnda(1 / 60); max = Math.max(max, cam.pitch); } return { trasMano, fin: cam.pitch, max }; };
      const todo = mano(1), mitad = mano(0.5), arriba = mano(-1);
      si('corrige todo', todo.max < 0.004); si('corrige mitad', Math.abs(mitad.fin) < 0.004); si('mira a propósito', Math.abs(arriba.fin + 0.2) < 1e-3);
      // cien tiros seguidos con pausas: nada de deriva; y mirando al cielo no empuja la vista hacia abajo
      usa('pistol'); for (let k = 0; k < 100; k++) { tiro('pistol'); for (let i = 0; i < 9; i++) retroAnda(1 / 60); } for (let i = 0; i < 300; i++) retroAnda(1 / 60); const deriva = Math.abs(cam.pitch) + Math.abs(cam.yaw - 1); si('sin deriva', deriva < 1e-3);
      usa('recortada'); cam.pitch = PMIN(); tiro('recortada'); for (let i = 0; i < 240; i++) retroAnda(1 / 60); si('tope arriba', Math.abs(cam.pitch - PMIN()) < 1e-3);
      // dispersión: apuntar cierra; caminar, saltar y deslizarse abren; afinidades
      const abre = (id, o, voc) => { usa(id, voc); Object.assign(st, o); AR.ap = o.ap || 0; const k = dispersion(ARMAS[id]); st.vx = 0; st.onGround = true; st.sliding = false; return k; };
      for (const id of ['pistol', 'fusil', 'cerrojo', 'subfusil', 'ballesta']) { const q = abre(id, {}); si('apuntar ' + id, abre(id, { ap: 1 }) < q); si('moverse ' + id, abre(id, { vx: 8 }) > q); si('deslizarse ' + id, abre(id, { vx: 8, sliding: true }) > abre(id, { vx: 8 })); si('saltar ' + id, abre(id, { onGround: false }, id === 'subfusil' ? 'medica' : 'atleta') > q); }
      si('atleta en el aire', Math.abs(abre('subfusil', { onGround: false }, 'atleta') - abre('subfusil', {}, 'atleta')) < 1e-9);
      const pena = id => abre(id, { vx: 8 }, 'medica') - abre(id, {}, 'medica'); si('corriendo bien', Math.max(pena('pistol'), pena('subfusil'), pena('bombeo'), pena('recortada')) < pena('fusil') && pena('fusil') < pena('cerrojo'));
      // la respiración no mueve la mira de verdad, y con mira telescópica se nota más
      usa('cerrojo'); AR.ap = 1; AR.mira = false; let sinM = 0, conM = 0; for (let i = 0; i < 900; i++) { retroAnda(1 / 60); sinM = Math.max(sinM, Math.abs(retroRespira()[0])); } AR.mira = true; for (let i = 0; i < 900; i++) { retroAnda(1 / 60); conM = Math.max(conM, Math.abs(retroRespira()[0])); } si('respira', conM > 1.5 * sinM && sinM > 0 && cam.pitch === 0 && cam.yaw === 1); AR.mira = false;
      // perillas en cero: nada se mueve
      const C0 = { ...CONFIG.retroceso }; Object.assign(CONFIG.retroceso, { camara: 0, modelo: 0, dispersion: 0 }); const cero = uno('recortada'); si('perillas en cero', cero.sube === 0 && cero.atras === 0 && retroAbre() === 0); Object.assign(CONFIG.retroceso, C0);
      // piezas: la corredera, el guardamano, la manija, el tambor y las palancas se separan del modelo y vuelven a su lugar; las manos siguen firmes
      vestirCuerpo(CUERPO, 'medica'); await trajePone(CUERPO, 1); // como al elegir personaje: los brazos en primera persona esperan al traje del cuerpo
      const piezas = {}; for (const id of Object.keys(PIEZAS).filter(id => PIEZAS[id].some(q => !REC_PIEZA.has(q[0])))) { usa(id, 'medica'); setFP(true); for (let i = 0; i < 20; i++) { animate(1 / 60, { ix: 0, iz: 0 }); updArmas(1 / 60); updCamera(1 / 60, { cx: 0, cy: 0 }); }
        const q = Object.fromEntries(Object.entries(fpArma.g.userData.piezas || {}).filter(([k]) => !REC_PIEZA.has(k))), pos = () => Object.values(q).map(m => [m.position.x, m.position.y, m.position.z]), p0 = pos(), mueve = Object.keys(q).map(() => 0); AR.cd = 0; disparar(); let palma = 0;
        for (let i = 0; i < 110; i++) { updArmas(1 / 60); animate(1 / 60, { ix: 0, iz: 0 }); updCamera(1 / 60, { cx: 0, cy: 0 }); pos().forEach((v, k) => { mueve[k] = Math.max(mueve[k], Math.hypot(v[0] - p0[k][0], v[1] - p0[k][1], v[2] - p0[k][2])); }); const E = fpBrazos.K; if (i === 0) si('brazos a la vista ' + id, E && E.player.visible && !Array.isArray(E.piel[0].material) && E.piel[0].geometry.index.count > 300); palma = Math.max(palma, E ? E.ikErr : 0); if (![fpArma.g.position.x, fpArma.g.rotation.x, camera.position.x, camera.quaternion.w].every(Number.isFinite)) mal.push('número ' + id); }
        const fin = pos(); piezas[id] = Object.keys(q).map((k, i) => k + ' ' + (mueve[i] * 100).toFixed(1)).join(', ') + ' · palma ' + (palma * 100).toFixed(1);
        si('piezas ' + id, Object.keys(q).length >= PIEZAS[id].filter(q => !REC_PIEZA.has(q[0])).length && mueve.every(v => v > 0.005)); si('piezas vuelven ' + id, id === 'revolver' || fin.every((v, k) => Math.hypot(v[0] - p0[k][0], v[1] - p0[k][1], v[2] - p0[k][2]) < 1e-3)); setFP(false); }
      // red: el tiro viaja igual que antes, sin datos nuevos
      const red0 = JSON.stringify([RED_VERSION, RED_FIS, RED_VER]); si('nada en la red', !/flor|sube|racha/.test(red0));
      return { mal, tabla, hz: +hz.toExponential(1), rafagaGrados: [g(fA.m), g(fM.m), g(sA.m)].map(r2), piezas };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && !r.mal.length, errores: errs }, r);
  },
  // datos coherentes, patrón de retroceso, miras alineadas, recarga visible en las manos, marcas de bala y sonido de cada tiro (medido, no escuchado)
  async armasPulidas(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 300));
      const mal = [], si = (n, v) => { if (!v) mal.push(n); }, B = backpack, r2 = x => +x.toFixed(2), fuego = Object.keys(ARMAS).filter(id => ARMAS[id].mun), d = { dps: {}, mira: {}, recarga: {}, son: {} };
      started = true; paused = false; for (const c of CAMPS) { c.active = false; c.slots = []; } for (const e of enemies.slice()) removeEnemy(e);
      vestirCuerpo(CUERPO, 'medica'); await trajePone(CUERPO, 1);
      const usa = id => { prog.voc = 'medica'; B.begin(); if (!B.quantity(id)) B.add(id); if (ARMAS[id].mun) { B.add(ARMAS[id].mun, 60); B.cargar(id, 99); } empunar(id, true);
        Object.assign(AR, { cd: 0, ap: 0, apunta: false, rec: null, autoRec: 0, apretado: false, pide: 0, tensando: false, tens: 0, mira: false, golpeT: 0 });
        Object.assign(st, { x: -716, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, hp: 1e6, onGround: true, sliding: false, sigilo: false, dashT: 0, flipT: 0, aimT: 0, sprinting: false }); cam.pitch = 0; cam.yaw = 1; retroLimpia(); };
      const paso = (n, f) => { for (let i = 0; i < n; i++) { updArmas(1 / 60); animate(1 / 60, { ix: 0, iz: 0 }); updCamera(1 / 60, { cx: 0, cy: 0 }); if (f) f(i); } };
      // tabla: con la recarga incluida, ninguna de fuego queda fuera de la franja; dos armas con la misma bala pegan parecido
      const grupo = {};
      for (const id of fuego) { const a = ARMAS[id], bala = a.dano * (a.perdigones || 1), carga = a.modo === 'uno' ? a.recarga * a.cap : a.recarga; d.dps[id] = Math.round(bala * a.cap / (a.cad * (a.cap - 1) + carga + (a.tensar || 0)));
        if (a.ruido >= 50) si('dps ' + id, d.dps[id] >= 35 && d.dps[id] <= 130); (grupo[a.mun] = grupo[a.mun] || []).push(a.dano);
        si('pasos ' + id, a.pasos && a.pasos.every((t, i) => t < a.recarga && (!i || t > a.pasos[i - 1])) && a.pasos.every((t, i) => a.modo === 'uno' && !i || SFX_ARMA[id].recarga[i]?.length)); si('patrón ' + id, CONFIG.retroceso.patron[id] || RDATO[id].cuerda || a.duerme); }
      for (const m in grupo) si('misma bala ' + m, Math.max(...grupo[m]) <= 1.3 * Math.min(...grupo[m]));
      // patrón: dos ráfagas iguales se van al mismo lado; agachado patea menos
      const rafaga = (id, sig) => { usa(id); st.sigilo = !!sig; let m = 0; const L = []; for (let k = 0; k < 12; k++) { retroTiro(id, ARMAS[id]); for (let i = 0; i < 6; i++) { retroAnda(1 / 60); m = Math.max(m, -cam.pitch); } L.push(cam.yaw - 1); } return { m, L }; };
      for (const id of ['fusil', 'subfusil']) { const a = rafaga(id).L, c = rafaga(id).L, alto = Math.max(...a.map(Math.abs)); si('patrón se repite ' + id, a.every((v, i) => Math.abs(v - c[i]) < 0.6 * alto)); }
      si('agachado', rafaga('fusil', true).m < 0.85 * rafaga('fusil').m);
      // miras: el alto del arma en la línea del cañón queda justo bajo el centro de la pantalla, sin taparlo
      setFP(true); const v = new THREE.Vector3();
      for (const id of fuego) { if (ARMAS[id].mira || ARMAS3D.INFO[id].tipo === 'arco' || id === 'marcadora') continue; // cerrojo: mira telescópica; arco y marcadora no tienen miras
        usa(id); AR.ap = 1; AR.apunta = true; paso(60, () => { AR.apunta = true; }); camera.updateMatrixWorld(true); let alto = -9;
        fpArma.g.traverse(m => { if (!m.isMesh || !m.visible || m.parent === fpArma.manos || m === fpArma.manos) return; const P = m.geometry.attributes.position, I = m.geometry.index; for (let i = 0; i < (I ? I.count : P.count); i++) { v.fromBufferAttribute(P, I ? I.getX(i) : i); if (Math.abs(v.x) > 0.007) continue; m.localToWorld(v); camera.worldToLocal(v); if (v.z < -0.2) alto = Math.max(alto, Math.atan2(v.y, -v.z) * 57.3); } });
        // mira de aro (se mira por el hueco): el borde de arriba pasa sobre el centro, así que se busca con rayos lo primero que tapa bajando desde el hueco
        if (ARMAS3D.INFO[id].mira[2] != null) { alto = -9; const ray = new THREE.Raycaster(), M = []; ray.near = 0.05; fpArma.g.traverse(m => { let o = m, manos = false; for (; o; o = o.parent) manos = manos || o === fpArma.manos; if (m.isMesh && m.visible && !manos) M.push(m); });
          for (let g = 0.4; g > -2; g -= 0.02) { ray.set(camera.getWorldPosition(new THREE.Vector3()), new THREE.Vector3(0, Math.tan(g / 57.3), -1).normalize().transformDirection(camera.matrixWorld)); if (ray.intersectObjects(M, false).length) { alto = g; break; } } }
        d.mira[id] = r2(alto); si('mira ' + id, alto < 0.05 && alto > -1.6); }
      // recarga en las manos: el cargador sale con la mano izquierda y vuelve a su lugar; la recortada, el tambor y el cerrojo se abren
      const pieza = { pistol: 'cargador', subfusil: 'cargador', fusil: 'cargador', carabina: 'cargador', clavadora: 'cargador', recortada: 'canones', revolver: 'tambor', cerrojo: 'manija' };
      for (const id of fuego) { usa(id); while (armaCargada() > 0) B.gastar(id); B.add(ARMAS[id].mun, 30); paso(90); const q = pieza[id] && fpArma.g.userData.piezas?.[pieza[id]]; if (pieza[id]) si('pieza ' + id, q);
        const p0 = q ? q.position.clone() : null, r0 = q ? q.rotation.x : 0; let sale = 0, gira = 0, mano = 0, salto = 0, ant = null, n = 0; recargar(); const total = ARMAS[id].recarga * (ARMAS[id].modo === 'uno' ? 2.5 : 1);
        paso(Math.ceil(total * 60) - 2, () => { n++; if (q) { sale = Math.max(sale, q.position.distanceTo(p0)); gira = Math.max(gira, Math.abs(q.rotation.x - r0)); } const K = fpBrazos.K; if (K && ARMAS3D.agarre(id).c) { mano = Math.max(mano, RV.mano); const h = K.armL.wr.getWorldPosition(new THREE.Vector3()); camera.worldToLocal(h); if (ant) salto = Math.max(salto, h.distanceTo(ant)); ant = h; } });
        AR.rec = null; paso(60); const vuelve = q && id !== 'revolver' ? q.position.distanceTo(p0) : 0; d.recarga[id] = [r2(sale * 100), r2(gira), r2(mano), r2(salto * 100)];
        if (q) si('sale ' + id, sale > 0.03 || gira > 0.3); if (id !== 'pistol') si('vuelve ' + id, vuelve < 2e-3); if (ARMAS3D.agarre(id).car) si('mano ' + id, mano > 0.9); if (id !== 'arco') si('mano salta ' + id, salto < 0.1); si('números ' + id, [fpArma.g.position.y, fpArma.g.rotation.x, camera.position.y].every(Number.isFinite)); }
      setFP(false);
      // marcas: una pared grande y el suelo las reciben; a lo más las que caben
      const uno = boxes.find(q => q.y1 - q.y0 > 2 && q.x1 - q.x0 > 2 && q.z1 - q.z0 > 0.1); usa('fusil'); camera.position.set(0, 1.5, 0); const cuenta = () => IMPACTO._.L.filter(Boolean).length, n0 = cuenta();
      IMPACTO.bala(1, 0, 1, [0.6, -0.8, 0], ARMAS.fusil, 0); si('marca en el suelo', cuenta() === n0 + 1);
      if (uno) { const c = IMPACTO._.cara((uno.x0 + uno.x1) / 2, (uno.y0 + uno.y1) / 2, uno.z1, [0, 0, -1]); si('normal de la pared', c && c.n[2] === 1 && c.grande); } else d.sinPared = true;
      for (let i = 0; i < 200; i++) IMPACTO.bala(1, 0, 1, [0.6, -0.8, 0], ARMAS.bombeo, 0); si('tope de marcas', cuenta() === 64); IMPACTO.upd(50); si('se borran', cuenta() === 0);
      // sonido: cada tiro se calcula sin parlante y se mide su fuerza; con silenciador baja a cerca de la mitad
      const real = [AC, AUD_MASTER, AUD_ARM, AUD_MUTED], limpia = () => { AUD_ARM = null; AUD_LADO.L = []; ecoReinicia(); }, mide = async f => { limpia(); AC = new OfflineAudioContext(2, 48000 * 1.2, 48000); AUD_MASTER = AC.createGain(); AUD_MASTER.connect(AC.destination); f(); const Z = await AC.startRendering(), N = Z.length; let pico = 0, e = 0, cola = 0; for (const c of [0, 1]) { const X = Z.getChannelData(c); for (let i = 0; i < N; i++) { pico = Math.max(pico, Math.abs(X[i])); if (i < 14400) e += X[i] * X[i] / 2; else cola += X[i] * X[i] / 2; } } return [pico, Math.sqrt(e / 14400), Math.sqrt(cola / (N - 14400))]; }; // los dos oídos: el sonido tiene lado
      AUD_MUTED = false; AUD_NOISE = AUD_NOISE || _mkNoiseBuffer(new OfflineAudioContext(1, 1, 48000));
      for (const id of fuego) { const q = await mide(() => sfxArma(id, 'tiro', 1)); d.son[id] = q.map(x => +x.toFixed(3)); si('suena ' + id, q[0] > 0.04 && q[0] < 1.8 && Number.isFinite(q[1])); }
      for (const id of CONFIG.taller.mods.silenciador.en) { if (id === 'carabina') continue; let s = 0, n = 0; for (let k = 0; k < 8; k++) { s += (await mide(() => sfxArma(id, 'tiro', 1, 1, 0.35)))[1]; n += (await mide(() => sfxArma(id, 'tiro', 1)))[1]; } d.son[id + ' sil'] = +(s / n).toFixed(2); si('silenciador ' + id, s < 0.62 * n); } // el tono de cada tiro es al azar: se compara el promedio de ocho
      si('más fuerte', d.son.cerrojo[1] > d.son.pistol[1] && d.son.pistol[1] > d.son.carabina[1]);
      const lejos = await mide(() => sfxArma('fusil', 'tiro', 1, 0.2)); si('de lejos', lejos[1] < 0.4 * d.son.fusil[1]);
      camera.position.set(st.x, 1.5, st.z); // quien oye es el jugador: la cámara, junto a él como en el juego
      for (const t of ['carne', 'muro', 'suelo']) { _pegaT.fill(0); const q = await mide(() => { _pegaT.fill(-1); sfxPegaBala(t, camera.position.x + 3, 1, camera.position.z); }); si('pega ' + t, q[0] > 0.02); }
      limpia(); [AC, AUD_MASTER, AUD_ARM, AUD_MUTED] = real;
      return { mal, ...d };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && !r.mal.length, errores: errs }, r);
  },
  // las trece de la segunda tanda: lo propio de cada una, los lanzables de principio a fin (con las teclas), los armarios y lo que sueltan los enemigos
  async armasNuevas(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(async () => {
      window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 200));
      const mal = [], s = players[0].st, B = backpack, si = (n, v) => { if (!v) mal.push(n); }, d = {};
      started = true; paused = false; simSemilla(5);
      for (const c of CAMPS) { c.active = false; c.slots = []; }
      const limpia = () => { ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); for (const q of VUELO) q.a = false; while (CLAVADAS.length) scene.remove(CLAVADAS.pop().m); while (ZONAS.length) zonaBorra(0); NOISES.length = 0; };
      const lugar = () => Object.assign(s, { x: -716, y: 0.01, z: 20, vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e6, onGround: true, sliding: false, dashT: 0, flipT: 0, aimT: 0, sprinting: false });
      const pone = (x, z, hp = 1e5) => { const e = spawnEnemy('manoteo', x, z, 1); e.hp = e.max = hp; e.speed = 0; return e; }, zombi = (m, hp) => { limpia(); return pone(s.x, s.z - m, hp); };
      const mira = (x, y, z) => { camera.position.set(s.x, s.y + 1.38, s.z); camera.lookAt(x, y, z); camera.updateMatrixWorld(true); }, a = e => mira(e.x, e.y + e.h * 0.5, e.z);
      const usa = (id, voc) => { lugar(); prog.voc = voc || 'medica'; B.begin(); if (!B.quantity(id)) B.add(id, ARMAS[id].lanza ? 2 : 1); const m = ARMAS[id].mun; if (m) { B.add(m, 60); B.cargar(id, 99); } empunar(id, true); Object.assign(AR, { cd: 0, ap: 1, rec: null, autoRec: 0, apretado: false, pide: 0, golpe: 0, golpeT: 0, vuelve: 0, prep: false }); };
      const pasa = t => { for (let f = 0; f < t * 60; f++) updArmas(1 / 60); };
      const clic = (t, der) => { for (let f = 0; f < t * 60; f++) { armasEntrada({ s1: true, ap: der && f > t * 30 }); updArmas(1 / 60); } armasEntrada({ s1: false }); updArmas(1 / 60); };
      let e, e2;
      // cada una tiene su sonido propio: disparo o golpe, y recarga si lleva munición
      for (const id of ['machete', 'baston', 'hacha', 'barra', 'almadena', 'revolver', 'pistBengala', 'carabina', 'ballesta', 'molotov', 'bengalaMano', 'fuegos', 'humo']) {
        const S = SFX_ARMA[id], A = ARMAS[id]; si('sonido ' + id, S && S.tiro && (A.mun ? S.recarga : A.lanza ? S.cae : S.pega));
        usa(id); e = zombi(A.ranura === 'cuerpo' ? 1.2 : 8); a(e); disparar(); pasa(0.9); si('ruido ' + id, NOISES.some(n => n.r === A.ruido) || A.lanza && A.ruido < 5);
      }
      // almádena: le pega a los dos que están juntos; el machete, solo al de adelante
      const junto = id => { usa(id, 'ingeniero'); e = zombi(1.2); e2 = pone(s.x + 2.1, s.z - 1.2); a(e); disparar(); pasa(1); return [e.hp < 1e5, e2.hp < 1e5]; };
      si('almádena en área', junto('almadena').join() === 'true,true'); si('machete a uno', junto('machete').join() === 'true,false');
      // barra: el Ingeniero golpea más seguido
      const cad = voc => { usa('barra', voc); disparar(); return AR.cd; }; si('barra ingeniero', Math.abs(cad('ingeniero') / cad('medica') - ARMAS.barra.cadAfin) < 0.01);
      // bastón: empuja más que el machete
      const empuja = id => { usa(id); e = zombi(1.2); a(e); const z = e.z; disparar(); pasa(0.5); return Math.hypot(e.vx || 0, e.vz || 0, (e.kx || 0), (e.kz || 0)) + Math.abs(e.z - z); }; d.empuje = [empuja('baston'), empuja('machete')].map(v => +v.toFixed(2)); si('bastón empuja', d.empuje[0] > d.empuje[1] * 1.5);
      // revólver: de a una, 6 y nunca 7
      usa('revolver'); si('revólver 6', B.cargador('revolver') === 6); while (B.cargador('revolver')) B.gastar('revolver'); recargar(); pasa(0.7); si('revólver de a una', B.cargador('revolver') === 1); pasa(5); si('revólver lleno', B.cargador('revolver') === 6 && !AR.rec && !recargar());
      // .22: mantener dispara una; ballesta: una y a recargar
      usa('carabina'); e = zombi(10); a(e); clic(0.5); si('.22 semi', B.cargador('carabina') >= 9);
      usa('ballesta'); e = zombi(20); a(e); const v0 = B.quantity('virotes'); disparar(); pasa(0.6); si('ballesta', 1e5 - e.hp >= 92 && B.cargador('ballesta') === 0); recargar(); pasa(2.8); si('ballesta recarga', B.cargador('ballesta') === 1 && B.quantity('virotes') === v0 - 1);
      { let n = 0; for (let i = 0; i < 100; i++) { usa('ballesta'); e = zombi(6); a(e); disparar(); for (let f = 0; f < 12; f++) updVuelo(1 / 60); n += CLAVADAS.length; } d.virotesRecuperables = n; si('virotes 70 %', n > 55 && n < 85); }
      usa('ballesta'); limpia(); clavar(s.x, 0.1, s.z, [0, -1, 0], 'virotes'); { const n = B.quantity('virotes'); for (const c of CLAVADAS) { c.x = s.x; c.z = s.z; } B.gastar('ballesta'); updClavadas(); si('recoge virote', B.quantity('virotes') === n + 1 && !CLAVADAS.length); }
      // pistola de bengalas: al suelo deja luz 30 s que atrae; a un enemigo lo deja ardiendo
      usa('pistBengala'); limpia(); mira(s.x, 0, s.z - 14); disparar(); pasa(1); si('bengala al suelo', ZONAS.length === 1 && ZONAS[0].tipo === 'bengalaTiro' && ZONAS[0].dura === 30 && NOISES.some(n => n.r === 40 && n.type === 'world'));
      e = pone(s.x, s.z - 24); si('distrae', !enemyCanSee(e, 24, s) && zonaCiega(e, s, 24)); si('de cerca te ve igual', !zonaCiega(e, s, 8)); pasa(30); si('bengala se apaga', !ZONAS.length);
      usa('pistBengala'); e = zombi(8); a(e); disparar(); pasa(0.3); { const h = e.hp; pasa(2); d.arde = Math.round(h - e.hp); si('enemigo arde', d.arde > 15); }
      // molotov con las teclas: G la saca, mantener muestra la curva, soltar la lanza; quema a los que están en el fuego y no a los de lejos
      usa('molotov'); empunar('pistol', true); B.gastar('molotov'); armasEntrada({ lanzable: true }); si('G la saca', AR.id === 'molotov' && B.cargador('molotov') === 1);
      e = zombi(9); e2 = pone(s.x + 9, s.z - 9); mira(e.x, 0.2, e.z); clic(0.4, true); si('clic derecho se arrepiente', B.quantity('molotov') === 1 && !AR.prep); mira(e.x, 0.2, e.z);
      for (let f = 0; f < 20; f++) { armasEntrada({ s1: true }); updArmas(1 / 60); } si('curva', AR.prep && curvaEl.visible && Math.hypot(curvaAro.position.x - e.x, curvaAro.position.z - e.z) < 1.5);
      armasEntrada({ s1: false }); pasa(2); si('fuego', ZONAS.some(z => z.tipo === 'fuego') && 1e5 - e.hp > 15 && e2.hp === 1e5); si('se gastó', !B.quantity('molotov') && AR.id === 'pistol'); pasa(11); { const h = e.hp; pasa(3); si('el fuego se apaga', !ZONAS.length && e.hp === h); }
      const dura = voc => { usa('molotov', voc); limpia(); mira(s.x, 0, s.z - 8); disparar(); pasa(1.5); return ZONAS[0] && ZONAS[0].dura; }; si('molotov artista', dura('medica') === 9 && dura('grafitera') === 13.5 && dura('cantante') === 13.5);
      // bengala de mano 60 s · fuegos: mecha y después 150 m de ruido · humo: tapa la vista y se disipa
      usa('bengalaMano'); limpia(); mira(s.x, 0, s.z - 10); disparar(); pasa(2); si('bengala de mano', ZONAS[0] && ZONAS[0].dura === 60 && ZONAS[0].v.luz && NOISES.some(n => n.r === 28));
      usa('fuegos'); limpia(); mira(s.x, 0, s.z - 14); disparar(); pasa(1.2); const callado = !NOISES.some(n => n.r === 150); pasa(2); si('fuegos', callado && NOISES.some(n => n.r === 150)); pasa(8); si('fuegos terminan', !ZONAS.length);
      usa('humo'); limpia(); e = pone(s.x, s.z - 16); e.face = Math.PI; const ve = () => { let v = false; for (const f of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { e.face = f; if (e.g) e.g.rotation.y = f; v = v || enemyCanSee(e, 16, s); } return v; };
      const antes = ve(); mira(s.x, 0, s.z - 8); disparar(); pasa(3); const tapa = ve(); si('humo tapa', antes && !tapa); pasa(20); si('humo se va', ve());
      // dos tipos a la vez; guardar y cargar los conserva
      usa('humo'); B.add('molotov', 2); B.add('fuegos', 1); si('dos a la vez', B.ranura('lanzable') === 'humo' && B.ranura('lanzable2') === 'molotov'); armasEntrada({ lanzable: true }); si('G pasa al otro', AR.id === 'molotov');
      { const g = JSON.parse(JSON.stringify(B.exportState())); B.begin(); B.importState(g); si('guarda lanzables', B.quantity('humo') === 2 && B.quantity('molotov') === 2 && B.quantity('fuegos') === 1 && B.ranura('lanzable2') === 'molotov' && !ARMAS[AR.id].lanza); }
      // la Artista arma molotov sin banco; el resto no
      const receta = voc => { prog.voc = voc; B.begin(); B.add('scrap', 4); openBackpack(); const li = [...document.querySelectorAll('#invFabrica li')].find(l => /Molotov/.test(l.textContent)), bt = li && li.querySelector('button'); if (bt) bt.click(); closeBackpack(); return B.quantity('molotov'); };
      si('receta', receta('grafitera') === 1 && receta('atleta') === 0);
      // dejar un arma ajena hace lugar; las propias no se dejan
      usa('hacha', 'medica'); si('dejar', B.soltar('hacha') && !B.quantity('hacha') && B.quantity(AR.id) && !B.soltar('pistol'));
      // armarios: se llega con la tecla E, dan un arma, quedan vacíos y se reponen; entre todos y los enemigos están las trece
      const salen = new Set(); limpia(); d.armarios = {};
      for (const c of ARMARIOS) { prog.voc = 'medica'; B.begin(); const sn = Math.sin(c.giro), cs = Math.cos(c.giro); Object.assign(s, { x: c.x + sn * 0.95, z: c.z + cs * 0.95, y: c.y + 0.01 }); const x0 = s.x, z0 = s.z; for (let f = 0; f < 20; f++) physics(1 / 60, { ix: 0, iz: 0 }); updUse(); const cerca = Math.hypot(s.x - x0, s.z - z0) < 0.3 && useCur && useCur.propia;
        const n = B.weight(); if (useCur) useCur.fn(); for (const q of [...c.band.cuad.piezas]) c.band.sacar(q, q.n); closeBackpack(); const arma = c.armas.find(id => B.quantity(id) && !armasDe('medica').includes(id) && id !== 'tubo'); const w = B.weight(); if (useCur) useCur.fn(); closeBackpack(); d.armarios[c.id] = arma; si('armario ' + c.id, cerca && arma && w > n && B.weight() === w && abreEn(c) > 200); c.abre = 0; for (const id of [...c.armas, ...Object.keys(c.da)]) salen.add(id); }
      for (const L of Object.values(CONFIG.arsenal.suelta)) for (const id of L) salen.add(id);
      d.sinOrigen = Object.keys(ARMAS).filter(id => !ARMAS[id].voc && !['tubo', 'pistol'].includes(id) && !salen.has(id)); si('todas se consiguen', !d.sinOrigen.length);
      lugar(); usa('pistol'); e = zombi(6, 1); e.isBoss = true; const w0 = Object.keys(ARMAS).filter(id => B.quantity(id)).length; sueltaEquipo(e, B); si('jefe suelta', Object.keys(ARMAS).filter(id => B.quantity(id)).length === w0 + 1); e.isBoss = false;
      limpia(); return { mal, ...d };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && !r.mal.length, errores: errs }, r);
  },
  // Director de amenaza: activa focos cercanos y escala los grupos por peligro
  async director(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(1000);
    const r = await p.evaluate(() => {
      const activos = __cv.CAMPS.filter(c => c.active);
      const escalado = activos.some(c => c.targetCount > c.baseCount);
      const objetivo = activos.reduce((n, c) => n + (c.targetCount || 0), 0);
      return {
        max: CONFIG.campamentos.director.maxActivos,
        activos: activos.length,
        escalado,
        objetivo,
        vivos: __cv.enemies.length,
        pressure: __cv.THREAT.pressure
      };
    });
    await p.close();
    return Object.assign({
      ok: !errs.length && r.max >= 60 && r.activos >= 1 && r.escalado && r.objetivo >= r.vivos && r.pressure > 0,
      errores: errs
    }, r);
  },
  // percepción: el motor publica ruido y visión para los estados de investigación
  async percepcion(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const P = __cv.perception;
      P.NOISES.length = 0;
      P.emitNoise(__cv.st.x, __cv.st.z, 40, 'shot');
      const n = P.NOISES[P.NOISES.length - 1];
      const vision = typeof P.enemyCanSee === 'function';
      return { noise: !!n && n.type === 'shot' && n.r === 40 && n.life > 0, vision, queue: P.NOISES.length };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && r.noise && r.vision && r.queue === 1, errores: errs }, r);
  },
  // grupos: patrulla, alerta compartida y puntos de flanqueo por campamento
  async grupos(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const c = __cv.CAMPS.find(x => x.active);
      const G = __cv.groups;
      const antes = c && c.alertT || 0;
      if (c) G.campAlert(c, __cv.st.x, __cv.st.z, 5);
      return {
        patrol: !!c && c.patrol.length >= 4,
        alert: !!c && c.alertT > antes,
        groupApi: typeof G.campAlert === 'function' && typeof G.updateCampGroups === 'function',
        slots: !!c && c.slots.length >= c.targetCount
      };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && r.patrol && r.alert && r.groupApi && r.slots, errores: errs }, r);
  },
  // campamentos MMORPG de Pesadillas y asedio del Templo Votivo
  async campamentos(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const s = __cv.st;
      const camps = __cv.CAMPS;
      const sinViejos = typeof makeRat === 'undefined' && typeof makeDrone === 'undefined';
      const temploHostil = !inSafe(-808, 16) && inSafe(100, -90);
      const campsTemplo = camps.filter(c => c.temple).length;
      s.invuln = 999; s.x = -802; s.y = 0; s.z = 16; s.vx = s.vz = s.vy = 0;
      for (let i = 0; i < 35; i++) updCombat(0.1);
      CONFIG.pantalla.barraJefe = true; // encendida de fábrica; solo se ve mientras el jefe pelea
      hud(0.05);
      const activos = __cv.enemies.length;
      const jefes = __cv.enemies.filter(e => e.isBoss).map(e => e.name);
      const bb = document.getElementById('bossbar');
      const bossVisible = !bb.hidden;
      return { sinViejos, temploHostil, totalCamps: camps.length, campsTemplo, activos, jefes, bossVisible };
    });
    await p.screenshot({ path: path.join(OUT, 'templo-asedio.png') }); await p.close();
    return Object.assign({
      ok: !errs.length && r.sinViejos && r.temploHostil && r.totalCamps >= 25 && r.campsTemplo >= 5 && r.activos >= 8 && !r.jefes.length && !r.bossVisible,
      errores: errs
    }, r);
  },
  // Rubén por radio: da la misión al partir y al ganar la torre, un holograma por frase y por partida, pegado a la ventanita y sin tapar nada; la voz está apagada: los videos van mudos (copias sin audio, que no van en el repositorio) y sin ellos sale el retrato
  async radioRuben(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started && AVZ.on);
    await p.waitForFunction(() => Object.values(RUBEN_RADIO.vids).length === 2 && Object.values(RUBEN_RADIO.vids).every(v => v.falla || v.readyState >= 2), null, { timeout: 30000 });
    const r = await p.evaluate(() => {
      const R = RUBEN_RADIO, voces = () => [RADIO.va, ...RADIO.cola].filter(Boolean).map(m => m.voz).join(), vacia = () => { RADIO.cola.length = 0; radioAbrir(null); }, a = AVZ.a;
      AVZ.C.guarda = 'torreMedica'; AVZ.prueba = false; let piso = null; rubenPiso = () => piso; // la escena chica no trae la torre médica: se hace como si estuviera
      const videos = Object.values(R.vids).filter(v => !v.falla).length, muda = !CONFIG.radio.vozRuben && Object.values(R.vids).every(v => v.muted && v.loop);
      vacia(); rubenRadioNueva(); const antes = voces() === ''; rubenPaso(5.1); const parte = voces() === 'asigna_torre';
      const holo = document.getElementById('rubenHolo'), rad = document.getElementById('radio');
      holo.style.transition = 'none'; const q = holo.getBoundingClientRect(), w = rad.getBoundingClientRect(), S = document.getElementById('stage').getBoundingClientRect();
      const tapa = ['uf', 'skills', 'mm', 'redInfo', 'arma', 'bossbar', 'keys'].filter(id => { const o = document.getElementById(id)?.getBoundingClientRect(); return o && o.width && q.left < o.right && o.left < q.right && q.top < o.bottom && o.top < q.bottom; });
      const lugar = !holo.hidden && q.bottom <= w.top && w.top - q.bottom < 20 && q.width < S.width * 0.16 && !tapa.length;
      rubenSalida(); const unaVez = voces() === 'asigna_torre';
      radio('X', 'Corta.', '#ff5060'); const corta = RADIO.va.texto === 'Corta.' && !R.va && voces() === ',asigna_torre';
      vacia(); R.dichas.clear(); rubenDice('entra_torre'); updRadio(0.5); const escribe = RADIO.dicho.textContent.length === 20 && R.vids.entra_torre.muted && (videos ? R.vids.entra_torre : R.foto).style.display === '';
      vacia(); for (const v of Object.values(R.vids)) v.falla = true; R.dichas.delete('piso6'); rubenDice('piso6'); const sinVideo = R.foto.style.display === '' && R.va === 'piso6'; vacia();
      R.dichas.delete('piso6'); R.dichas.delete('entra_torre'); piso = 0; rubenPaso(0.1); piso = 6; rubenPaso(0.1); const torre = voces() === 'entra_torre,piso6'; vacia();
      a.fase = 2; a.vencido = true; rubenTorreLista(); const dichoTorre = voces(), sigue = dichoTorre === 'torre_lista,voto_luz,luz_vuelve'; vacia();
      const textos = Object.values(RUBEN_GUION).every(g => g.txt);
      return { videos, tapa, dichoTorre, medidas: [q.bottom, w.top, q.width, S.width, holo.style.bottom].map(x => +x || x), pruebas: { muda, escribe, antes, torre, parte, lugar, unaVez, corta, sinVideo, sigue, textos } };
    });
    const foto = await p.evaluate(() => RUBEN_RADIO.foto.naturalWidth > 0), pedidos = await p.evaluate(() => performance.getEntriesByType('resource').filter(q => /modelos\/radio\/ruben/.test(q.name)).length);
    await p.close(); return Object.assign({ ok: foto && !pedidos && !errs.length && Object.values(r.pruebas).every(Boolean), foto, pedidos, errores: errs }, r);
  },
  // Rubén atento (ruben-atento.js): jefe que se acerca, reto por el filtro, compañero caído y comentarios contados
  async radioAtenta(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started && AVZ.on && ciclo.salida); // la salida se anota en el primer cuadro jugado
    const r = await p.evaluate(() => {
      paused = true; // el juego quieto: los pasos los da la prueba
      const A = RUBEN_AT, s = st, vacia = () => { RADIO.cola.length = 0; radioAbrir(null); }, dice = () => [RADIO.va, ...RADIO.cola].filter(Boolean).map(m => m.texto).join(' | '), pruebas = {}, dicho = [], intro = INT.p;
      const toma = () => { const t = dice(); vacia(); if (t) dicho.push(t); return t; };
      AVZ.C.guarda = 'torreMedica'; AVZ.prueba = false; prog.voc = 'medica'; INT.p = null; enemies.length = 0; NOC.k = 0; RUBEN_RADIO.inicio = 0; for (const k in RUBEN_GUION) RUBEN_RADIO.dichas.add(k);
      s.hp = hpMax(); s.inmovil = false; s.x = 700; s.z = 300; ciclo.nivel = 0; ciclo.aire.ahogo = 0; vacia(); rubenAtentoNuevo();
      // un jefe a 90 m: avisa una vez, con rumbo y urgente; al verlo de cerca espera la tregua y recién ahí da la otra pista
      const jefe = { isBoss: true, sud: { acc: 'anda' }, hp: 10, max: 10, x: s.x, z: s.z - 90, prov: 0 }; enemies.push(jefe);
      rubenPaso(0.1); pruebas.viene = RADIO.va?.urge && /Sudario.*|.*Sudario/.test(dice()) && dice().includes('al norte, a 90 metros') && !RUBEN_RADIO.va; toma(); rubenPaso(0.1); pruebas.unaVez = !toma();
      jefe.z = s.z - 40; rubenPaso(0.1); pruebas.tregua = !toma(); rubenPaso(A.tregua + 1); rubenPaso(0.1); pruebas.deCerca = toma() === RUBEN_GUION.jefe_sudario1.txt;
      jefe.avisada = 0; jefe.z = s.z - 90; jefe.sud.acc = 'oculto'; RUBAT.vino = {}; rubenPaso(0.1); pruebas.oculto = !toma(); enemies.length = 0;
      pruebas.rumbos = [[90, 0], [0, 90], [-90, 0], [70, -70], [3, 3]].map(([x, z]) => rubenDonde(s.x + x, s.z + z).split(',')[0]).join() === 'al oriente,al sur,al poniente,al nororiente,al lado tuyo';
      // filtro: el 25 % lo dice él; si no vuelve, reta hasta tres veces; si vuelve, se calla
      ciclo.salida.ref = 100; ciclo.aviso = 1; ciclo.calla = 0; radioAire(0.1, 24, 0, 500); pruebas.cuarto = RUBEN_DICE.aire.includes(toma());
      const retos = d => { let n = 0; for (let i = 0; i < 6; i++) { radioAire(A.aireCada + 1, 24, 0, d(i)); if (toma()) n++; } return n; };
      pruebas.vuelve = retos(i => 500 - (i + 1) * (A.aireAvance + 5)) === 0; pruebas.reta = retos(() => 500) === 3; RUBAT.aire = null; pruebas.casa = retos(() => 20) === 0;
      radioAire(0.1, 90, 0, 500); ciclo.nivel = 0;
      // compañero caído: quién y dónde; sin repetir al mismo; con quien no se ve, basta el aviso corto
      otros.set(77, { id: 77, s: { pm: false }, pos: { x: 350, y: 0, z: -252 } }); red.jugadores.push({ id: 77, nombre: 'Dana' }); s.x = 350; s.z = -172;
      pruebas.cae = rubenCaido(77, 'caido') && /Dana.*en el Mercado, al norte, a 80 metros/.test(dice()) && RADIO.va.urge; toma(); pruebas.caeUnaVez = !rubenCaido(77, 'caido') && !rubenCaido(78, 'caido') && !toma(); otros.delete(77); red.jugadores.pop();
      // ambiente: en 20 min parado en el Mercado de noche habla poco y no repite; con una criatura cerca, nada
      const rato = n => { let k = []; for (let i = 0; i < n; i++) { rubenPaso(1); const t = toma(); if (t) k.push(t); } return k; };
      rubenAtentoNuevo(); s.x = 350; s.z = -252; NOC.k = 1; const L = rato(1200); pruebas.ambiente = L.length === 4 && new Set(L).size === 4 && RUBEN_LUGARES.find(q => q.id === 'mercado').txt.includes(L[0]) && L.slice(1).every(t => RUBEN_DICE.noche.includes(t));
      rubenAtentoNuevo(); enemies.push({ hp: 5, x: s.x + 5, z: s.z, prov: 0 }); pruebas.conMiedo = !rato(400).length; enemies.length = 0;
      rubenAtentoNuevo(); s.x = -800; s.z = 20; NOC.k = 0; pruebas.tormenta = RUBEN_DICE.tormenta.includes(rato(A.primero + 10)[0]);
      const todas = [...Object.values(RUBEN_DICE).flat(), ...RUBEN_LUGARES.flatMap(q => q.txt)]; pruebas.cortas = todas.every(t => t.length <= 125) && !dicho.some(t => /[{}]|undefined|NaN/.test(t));
      INT.p = intro; // el juego sigue dibujando y la lee
      return { ok: Object.values(pruebas).every(Boolean), pruebas, largas: todas.filter(t => t.length > 125), dicho };
    });
    await p.close(); return Object.assign(r, { ok: r.ok && !errs.length, errores: errs });
  },
  // pantalla limpia: al pegar no salen números, barra ni nombre, y solo pasan los avisos imprescindibles
  async pantallaLimpia(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started);
    const r = await p.evaluate(() => {
      const s = __cv.st; s.invuln = 999;
      const e = spawnZombieAt('apretados', s.x + 2, s.z, { forzar: true });
      const golpe = () => { hitEnemy(e, 5, 1, 0); dibujarEnemigo(e); hud(0.05); };
      const textos = () => [...document.querySelectorAll('.dn')].filter(d => d.style.display !== 'none').length;
      golpe();
      const limpio = textos() === 0 && !e.hb.visible && !e.hf.visible && !e.lb.visible && document.getElementById('bossbar').hidden && e.g.scale.x === e.sc;
      toast('CUALQUIERA'); const callado = document.getElementById('toast').textContent !== 'CUALQUIERA';
      // radio: ventanita aparte, de a uno, letra a letra; lo urgente corta al que habla y al final se va sola
      const re = document.getElementById('radio'), dicho = () => document.getElementById('radioDicho').textContent;
      RADIO.cola.length = 0; radioAbrir(null);
      radio('AIRE AL 25 %', ''); updRadio(0.1); const letra = !re.hidden && dicho() === 'AIRE';
      radio('B', 'Segundo aviso.'); radio('B', 'Segundo aviso.'); const espera = RADIO.cola.length === 1 && RADIO.va.texto === 'AIRE AL 25 %';
      updRadio(1); const a = re.getBoundingClientRect(), S = document.getElementById('stage').getBoundingClientRect();
      const tapa = ['uf', 'skills', 'mm', 'redInfo', 'arma', 'bossbar', 'keys'].filter(id => { const q = document.getElementById(id)?.getBoundingClientRect(); return q && q.width && a.left < q.right && q.left < a.right && a.top < q.bottom && q.top < a.bottom; });
      const chica = a.width > 0 && a.width < S.width * 0.3 && a.height < S.height * 0.15 && a.right < S.left + S.width * 0.35;
      radio('C', 'Te quedaste sin aire.', '#ff5060'); const urge = RADIO.va.texto === 'Te quedaste sin aire.' && RADIO.cola.length === 1;
      updRadio(60); const sigue = RADIO.va.texto === 'Segundo aviso.'; updRadio(60);
      const aire = letra && espera && !tapa.length && chica && urge && sigue && re.hidden && typeof AIRE_.radioVoz === 'undefined';
      Object.assign(CONFIG.pantalla, { textosFlotantes: true, barrasEnemigos: true, nombresEnemigos: true });
      golpe();
      const vuelve = textos() > 0 && e.hb.visible && e.lb.visible;
      return { limpio, callado, aire, vuelve };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && Object.values(r).every(Boolean), errores: errs }, r);
  },
  // aire: gasta más en el Templo que en la plaza, nada en PM-01; distancia, esfuerzo, altura, interior y peso; costo de volver y cambio de cartucho
  async aire(b) {
    const { p, errs } = await abrir(b);
    const r = await p.evaluate(() => {
      const quieto = { vx: 0, vz: 0, onGround: true, airJumps: 1, dashT: 0, sprinting: false }, trota = { ...quieto, vx: 6.5 };
      const en = (x, z, s = trota, y = 0, base = false) => aireGasto(s, aireEntorno(x, y, z, base));
      const plaza = en(200, -120), templo = en(-780, 20), r2 = n => +n.toFixed(3);
      const casa = MAIPU_DATA.interiors.find(i => i.landmarkId !== 'templo-votivo' && i.kind !== 'temple'), nave = MAIPU_DATA.interiors.find(i => i.landmarkId === 'templo-votivo');
      const dentro = i => aireEntorno((i.x0 + i.x1) / 2, i.y0 + 0.5, (i.z0 + i.z1) / 2);
      const e = aireEntorno(0, 0, 25), g = s => aireGasto(s, e) / aireGasto(trota, e);
      // un minuto de reloj en la plaza gasta 30 s de filtro trotando; en la base, nada
      const a = nuevoAire(), eb = aireEntorno(44, -12, -52, true), ep = aireEntorno(44, 0, -100);
      for (let i = 0; i < 600; i++) airePaso(a, trota, eb, 0.1, {});
      const base = a.cartucho.seg; for (let i = 0; i < 600; i++) airePaso(a, trota, ep, 0.1, {});
      // cambio: 2,5 s quieto; el usado vuelve a la mochila con lo que le quedaba
      const c = nuevoAire(); c.cartucho.seg = 50; c.repuestos.push(nuevoCartucho('militar')); const ev = [];
      for (let i = 0; i < 24; i++) ev.push(...airePaso(c, quieto, ep, 0.1, { mantiene: true })); const antes = ev.length;
      for (let i = 0; i < 3; i++) ev.push(...airePaso(c, quieto, ep, 0.1, { mantiene: true }));
      const lleno = { ...trota, peso: 1 };
      // física: con la mochila llena se corre al 80 % y no hay doble salto
      const j = addPlayer(), corre = peso => { Object.assign(j.st, { x: 24, y: 0.01, z: 12, vx: 0, vy: 0, vz: 0, peso }); let v = 0; for (let f = 0; f < 60; f++) { physics(1 / 60, { ix: 0, iz: 1 }, j); v = Math.max(v, Math.hypot(j.st.vx, j.st.vz)); } return v; };
      const v0 = corre(0), v1 = corre(1), sinDoble = j.st.airJumps === 0; corre(0.5); const conDoble = j.st.airJumps === 1; removePlayer(j);
      return {
        plaza: r2(plaza), templo: r2(templo), enBase: en(44, -52, trota, -12, true), base, plaza60: r2(600 - a.cartucho.seg),
        esfuerzo: [r2(g(quieto)), r2(g({ ...trota, sprinting: true })), r2(g(lleno))],
        interior: !!casa && dentro(casa).interior, templo04: nave ? r2(aireGasto(trota, dentro(nave)) / aireGasto(trota, { ...dentro(nave), templo: false, interior: false })) : 'sin interior',
        techo: r2(en(0, 25, trota, 9) / en(0, 25)), costo: r2(aireVolver({ medio: 1 }, 100)), nivel: [aireNivel(100, 50), aireNivel(70, 50), aireNivel(40, 50)].join(''),
        cambio: antes === 0 && ev[0] === 'cambio' && c.cartucho.tipo === 'militar' && c.repuestos.length === 1 && c.repuestos[0].seg < 50,
        frena: r2(v1 / v0), sinDoble, conDoble
      };
    });
    await p.close();
    return Object.assign({
      ok: !errs.length && r.templo > r.plaza * 2.5 && r.enBase === 0 && r.base === 600 && r.plaza60 === 30 && r.esfuerzo.join() === '0.8,1.25,1.2' && r.interior
        && (r.templo04 === 0.4 || r.templo04 === 'sin interior') && r.techo === 0.85 && r.costo === 24 && r.nivel === '012' && r.cambio && Math.abs(r.frena - 0.8) < 0.02 && r.sinDoble && r.conDoble, errores: errs
    }, r);
  },
  // desmayo: sin aire → ahogo con tos → desmayado 60 s → muerte con bolsa → reaparece en PM-01 → recoge la bolsa; caído en combate y segundo aliento
  async desmayo(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; // el tiempo lo avanza la prueba
      const s = __cv.st, B = __cv.backpack, corre = seg => { for (let t = 0; t < seg; t += 0.1) updCiclo(0.1); };
      Object.assign(s, { x: 24, y: 0, z: 30, vx: 0, vy: 0, vz: 0, onGround: true, invuln: 999 }); updCiclo(0.01);
      B.add('pistol'); B.use('pistol'); B.add('scrap', 10); B.add('recortada');
      while (B.cargador('pistol') > 3) B.gastar('pistol'); cambiarArma(); const mano = AR.id, kit = [...armasMias(), 'tubo', 'pistol'], b90 = B.quantity('b9');
      ciclo.aire.cartucho.seg = 0; updCiclo(0.1);
      const ahogo = ciclo.aire.ahogo > 0 && !s.inmovil && s.regen === 0.5, tos = NOISES.some(n => n.type === 'tos' && n.r === 12);
      corre(10.2); const desmayo = ciclo.aire.desmayo > 55 && s.inmovil;
      // desmayado solo se arrastra (CONFIG: 1,1 m/s) y no salta
      const x = s.x; for (let f = 0; f < 30; f++) physics(1 / 60, { ix: 0, iz: 1, jumpPressed: true }); const zCae = s.z, gatea = Math.hypot(s.x - x, zCae - 30), arrastra = gatea > 0.1 && gatea < 0.6 && s.y < 0.1;
      openBackpack(); const sinMochila = document.getElementById('backpack').hidden;
      corre(60.5); const muerte = ciclo.aire.muerto > 25 && s.hp === 0, bolsa = !!ciclo.bolsa && ciclo.bolsa.stock.some(([id, q]) => id === 'scrap' && q === 14) && Math.abs(ciclo.bolsa.z - zCae) < 0.1;
      const puesto = B.armed && B.quantity('pistol') === 1 && B.quantity('scrap') === 0, guardada = !!GS.load().ciclo.bolsa;
      const sinRegalo = kit.every(id => B.quantity(id) === 1) && B.cargador('pistol') === 3 && B.quantity('b9') === 0 && B.quantity('recortada') === 0 && AR.id === mano && mano !== 'pistol';
      corre(30.5); const reaparece = escenas.current === 'metro-pm01' && s.hp > 0 && !s.inmovil && ciclo.aire.cartucho.seg === filtroLleno();
      escenas.go('superficie', { instant: true }); updCiclo(0.1);
      Object.assign(s, { x: ciclo.bolsa.x, y: ciclo.bolsa.y, z: ciclo.bolsa.z }); updUse(); const punto = !!useCur && /MOCHILA/.test(useCur.txt); doUse();
      const recogida = !ciclo.bolsa && B.quantity('recortada') === 1 && [b90, b90 + CONFIG.municion.b9.suelta * CONFIG.base.dotacion].includes(B.quantity('b9')) && B.quantity('scrap') === 14 && B.quantity('medkit') === 2 && !USE.some(u => /TU MOCHILA/.test(u.txt));
      // vida 0: caído 40 s, los enemigos lo dejan; se levanta una sola vez con 30 % de vida gastando un botiquín
      s.invuln = 0; s.hp = 1; hurt(50); updCiclo(0.1); const caido = ciclo.aire.caido > 39 && s.hp === 0 && escenas.current === 'superficie';
      keys[CONFIG.aire.teclaCartucho] = true; corre(8.3); keys[CONFIG.aire.teclaCartucho] = false;
      const aliento = !s.inmovil && Math.abs(s.hp - hpMax() * 0.3) < 0.01 && B.quantity('medkit') === 1;
      s.invuln = 0; s.hp = 1; hurt(50); keys[CONFIG.aire.teclaCartucho] = true; corre(9); keys[CONFIG.aire.teclaCartucho] = false; const unaVez = ciclo.aire.caido > 0;
      window.requestAnimationFrame = raf; requestAnimationFrame(frame);
      return { ahogo, tos, desmayo, arrastra, sinMochila, muerte, bolsa, puesto, guardada, sinRegalo, reaparece, punto, recogida, caido, aliento, unaVez };
    });
    await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'caido.png') });
    await p.close();
    return Object.assign({ ok: !errs.length && Object.values(r).every(Boolean), errores: errs }, r);
  },
  // teclaCartucho: con el teclado de verdad, la tecla de CONFIG mantenida cambia el cartucho; R (recargar) no lo toca
  async teclaCartucho(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(600);
    const tecla = await p.evaluate(() => {
      Object.assign(__cv.st, { x: 24, y: 0, z: 30, vx: 0, vy: 0, vz: 0, onGround: true, invuln: 999 });
      updCiclo(0.01); __cv.backpack.add('cartucho', 1); updCiclo(0.01); ciclo.aire.cartucho.seg = 50; return CONFIG.aire.teclaCartucho;
    });
    const seg = () => p.evaluate(() => ciclo.aire.cartucho.seg);
    await p.keyboard.down('KeyR'); await p.waitForTimeout(4000); await p.keyboard.up('KeyR'); const conR = await seg();
    await p.keyboard.down(tecla); const cambio = await p.waitForFunction(() => ciclo.aire.cartucho.seg > 200, null, { timeout: 20000 }).then(() => true, () => false); await p.keyboard.up(tecla);
    const texto = await p.evaluate(() => document.getElementById('teclaFiltro').textContent);
    await p.close();
    return { ok: !errs.length && conR <= 50 && cambio && tecla.endsWith(texto), tecla, texto, conR: Math.round(conR), cambio, errores: errs };
  },
  // alijo: descargar pasa materiales y suministros (no las armas ni la munición que usan), paga XP una sola vez, respeta los 60 kg, se guarda y deja sacar; bono por volver con aire
  async alijo(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const B = __cv.backpack, s = __cv.st, total = () => xpTotal();
      updCiclo(0.01); B.add('pistol'); B.use('pistol'); B.add('cartucho', 2); B.add('clavos', 10); updCiclo(0.01); ciclo.aire.repuestos[0].seg = 100;
      addXP(20); const x0 = total(); escenas.enterBase(true); updCiclo(0.01); const bono = total() - x0 === 3;
      const A = escenas.getInteractables().find(u => /ALIJO/.test(u.txt)); Object.assign(s, { x: A.x, y: A.y, z: A.z }); updUse();
      doUse(); const abierto = inventario.abierto && inventario.sigue; closeBackpack();
      const punto = useCur === A && abierto, kg0 = B.weight(), b9 = B.quantity('b9'), armas0 = B.exportState().stock.filter(([id]) => ARMAS[id]).length, x1 = total(); useCur.alt(); const kg = kg0 - B.weight();
      const municion = b9 > 0 && B.quantity('b9') === b9, armas = armas0 === 4 && B.exportState().stock.filter(([id]) => ARMAS[id]).length === 4;
      const descarga = ['medkit', 'energy', 'scrap', 'circuit', 'cartucho', 'clavos'].every(id => B.quantity(id) === 0 && ciclo.alijo.stock[id] > 0) && B.quantity('pistol') === 1 && B.armed;
      const xp = kg > 4 && Math.abs(total() - x1 - kg * 4) < 5, guardado = GS.load().ciclo.alijo.stock.scrap === 4 && !GS.load().bag.stock.some(([id]) => id === 'scrap');
      const usado = alijoSacar('cartucho', 1) === 1 && ciclo.aire.repuestos.length === 1 && ciclo.aire.repuestos[0].seg === 100;
      alijoSacar('scrap', 4); const x2 = total(); alijoDescargar(); const sinTruco = total() === x2;
      ciclo.alijo.stock.scrap = 180; B.add('scrap', 30); alijoDescargar(); const tope = alijoPeso() <= 60.001 && B.quantity('scrap') > 0;
      // mejorar: se paga con lo guardado, y arriba se lleva más
      ciclo.alijo.stock = { abrigo: 2, scrap: 12, joyas: 1 }; const kgMax = B.maxWeight(); alijoMejoras().find(m => /Mochila/.test(m.nombre)).hacer();
      const mejora = B.nivel === 1 && B.maxWeight() > kgMax && ciclo.alijo.stock.scrap === 2 && !ciclo.alijo.stock.abrigo && GS.load().bag.nivel === 1;
      return { bono, punto, municion, armas, descarga, xp, guardado, usado, sinTruco, tope, mejora };
    });
    await p.keyboard.press('KeyE'); await p.waitForTimeout(200);
    const abre = await p.evaluate(() => inventario.abierto && inventario.sigue && paused && !document.getElementById('invFabrica').hidden); await p.screenshot({ path: path.join(OUT, 'alijo.png') });
    await p.keyboard.press('KeyE'); await p.waitForTimeout(200);
    const cierra = await p.evaluate(() => !paused && document.getElementById('backpack').hidden);
    await p.screenshot({ path: path.join(OUT, 'alijo-lugar.png') }); await p.close();
    return Object.assign({ ok: !errs.length && abre && cierra && Object.values(r).every(Boolean), abre, cierra, errores: errs }, r);
  },
  // botín: cada material tiene de dónde salir; una salida a las cajas cercanas trae chatarra y un cartucho, y en PM-01 se fabrica con eso
  async botin(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const B = __cv.backpack, s = __cv.st, mal = [], si = (n, v) => { if (!v) mal.push(n); };
      const MAT = ['scrap', 'circuit', 'cartucho', 'energy'];
      // de dónde sale cada uno: fijo en alguna caja y también al azar de la tabla de algún enemigo
      for (const id of MAT) {
        si('caja da ' + id, CONFIG.botin.cajas.some(c => c.da[id]) || CONFIG.botin.cajas.some(c => LOOT_TABLES[c.tabla].some(i => i.id === id)));
        si('enemigo da ' + id, MAIPU_MAP.landmarks.some(l => LOOT_TABLES[l.lootTable].some(i => i.id === id)));
      }
      si('tablas', [...CONFIG.botin.cajas.map(c => c.tabla), ...CONFIG.arsenal.cajas.map(c => c.botin)].every(t => LOOT_TABLES[t]));
      updCiclo(0.01);
      const kg = [+B.weight().toFixed(1)];
      const antes = Object.fromEntries(MAT.map(id => [id, B.quantity(id)]));
      // las tres cajas cercanas, llegando a cada una y apretando E
      const balas = () => B.exportState().stock.reduce((n, [id, q]) => n + (CONFIG.municion[id] ? q : 0), 0), b0 = balas();
      for (const c of CAJAS.slice(0, 3)) {
        Object.assign(s, { x: c.x + 1, y: 0.2, z: c.z }); for (let f = 0; f < 20; f++) physics(1 / 60, { ix: 0, iz: 0 }); updUse();
        si('se llega a ' + c.id, useCur && /SAQUEAR/.test(useCur.txt)); if (useCur) useCur.fn(); if (!inventario.sigue) mal.push('no abre ' + c.id); else { for (const q of [...c.band.cuad.piezas].filter(q => B.items[q.id].kind !== 'valor')) c.band.sacar(q, q.n); closeBackpack(); }
        const w = B.weight(); if (useCur) useCur.fn(); closeBackpack(); si('queda revisada ' + c.id, B.weight() === w && abreEn(c) > 200);
      }
      updCiclo(0.01);
      si('trae balas', balas() > b0);
      const trae = Object.fromEntries(MAT.map(id => [id, B.quantity(id) - antes[id]]));
      kg.push(+B.weight().toFixed(1), B.maxWeight());
      si('trae chatarra', trae.scrap >= 7); si('trae cartucho', trae.cartucho >= 1 && ciclo.aire.repuestos.length === B.quantity('cartucho'));
      // de vuelta en el banco: con la chatarra traída (sin contar la inicial) se fabrica
      escenas.enterBase(true); updCiclo(0.01); openBackpack(true);
      const li = [...document.querySelectorAll('#invFabrica li')].find(l => /9 mm/.test(l.textContent)), n0 = B.quantity('b9'), sc = B.quantity('scrap');
      const boton = li && li.querySelector('button'); if (boton) boton.click();
      si('fabrica', B.quantity('b9') > n0 && B.quantity('scrap') === sc - 2 && sc >= 7); closeBackpack();
      // cada clase de lugar tiene su tabla y da lo suyo: salud siempre trae botiquín, lo militar es lo que más balas da
      for (const k in CONFIG.botin.lugares) si('tabla de ' + k, LOOT_TABLES[CONFIG.botin.lugares[k].tabla]);
      si('clases', lugarDe({ rotulo: 'FARMACIA', tabla: 'civic' }) === 'salud' && lugarDe({ rotulo: 'CASA', tabla: 'medical' }) === 'salud' && lugarDe({ rotulo: 'FERRETERÍA', tabla: 'workshop' }) === 'taller' && lugarDe({ rotulo: 'TEMPLO', tabla: 'military' }) === 'militar');
      const saca = (rotulo, tabla, id) => { let n = 0; for (let i = 0; i < 20; i++) { n += contenidoCaja({ rotulo, tabla }, B)[id] > 0; } return n; };
      for (const [id] of B.exportState().stock) if (!ARMAS[id]) mochilaCantidad(id, 0);
      si('salud da botiquín', saca('FARMACIA', 'medical', 'medkit') === 20);
      // enemigos: muchas muertes dejan material, y nunca armas
      for (const id of MAT) if (B.quantity(id)) mochilaCantidad(id, 0);
      const armas = () => B.exportState().stock.filter(([id]) => ARMAS[id]).length, a0 = armas(), c0 = B.quantity('circuit') + B.quantity('scrap') + B.quantity('energy') + B.quantity('medkit') + B.quantity('cartucho');
      for (let i = 1; i <= 60; i++) sueltaBotin({ id: i, x: -81, z: -90, y: 0, isBoss: false });
      si('enemigos dejan material', B.quantity('circuit') + B.quantity('scrap') + B.quantity('energy') + B.quantity('medkit') + B.quantity('cartucho') > c0 && armas() === a0);
      si('botones de prueba ocultos', ['lvlup', 'wipe', 'copy'].every(id => !document.getElementById(id).checkVisibility()));
      return { mal, trae, kg };
    });
    await p.close();
    return Object.assign({ ok: !errs.length && !r.mal.length, errores: errs }, r);
  },
  // audio, controles seguros (R no teletransporta, Esc cierra panel), bajada suave y resorte de cámara
  async puertas(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(800);
    // arma el edificio de una puerta de cada tipo y deja al jugador frente a ella; "tecla" es la E de verdad
    await p.evaluate(() => {
      if (!PUE.def) puertasNumerar();
      const elegir = (traba, def, extra) => { for (const u of DUS) for (const b of u.blds) for (const o of b.op) if (esPuerta(o) && o.l === 0 && o.s === 'f') {
        const id = b.pu0 + b.op.filter(esPuerta).indexOf(o); if (PUE.traba[id] === traba && PUE.def[id] === def && Math.hypot(b.cx + 190, b.cz) < 200 && (!extra || extra(id))) return [id, u]; } };
      window.ir = async (traba, def, d = 1.3, extra) => { const e = elegir(traba, def, extra); if (!e) return null; const [id, u] = e;
        Object.assign(st, { x: (u.x0 + u.x1) / 2, z: (u.z0 + u.z1) / 2, y: 12, vx: 0, vy: 0, vz: 0 }); for (let i = 0; i < 400 && !PUE.act.has(id); i++) await new Promise(r => setTimeout(r, 100));
        const r = window.PTA = PUE.act.get(id); if (!r) return null; frente(d); await new Promise(r => setTimeout(r, 300)); return id; };
      window.frente = d => { const r = window.PTA; Object.assign(st, { x: r.x - r.nx * d, z: r.z - r.nz * d, y: r.y + 0.02, vx: 0, vy: 0, vz: 0, hp: 1e6 }); cam.yaw = Math.atan2(-r.nx, -r.nz); };
      // camina 1,5 s hacia adentro y dice si pasó el umbral
      window.pasa = () => { frente(1.3); for (let f = 0; f < 90; f++) physics(1 / 60, { ix: 0, iz: 1 }); return puertaAdentro(PTA, st); };
      window.pega = (id, n) => { frente(1.3); for (let i = 0; i < n; i++) tubazo(players[0], id, ARMAS[id], [PTA.nx, 0, PTA.nz], {}); return puertaCod(PTA.id); };
    });
    const E = async () => { await p.keyboard.press('KeyE'); await p.waitForTimeout(150); return p.evaluate(() => puertaCod(PTA.id)); };
    const r = {};
    // cerrada sin llave: no deja pasar, E la abre, se pasa, con alguien en el umbral no se cierra, y E la cierra
    r.hay = await p.evaluate(() => ir(0, 0)); r.choca = !(await p.evaluate(() => pasa())); await p.evaluate(() => frente(1.3)); await p.waitForTimeout(150);
    r.abre = !!((await E()) & 1); await p.waitForFunction(() => PTA.k > 0.98, null, { timeout: 20000 }).catch(() => {}); r.giro = await p.evaluate(() => PTA.k); r.cruza = await p.evaluate(() => pasa());
    r.ocupada = await p.evaluate(() => { frente(0); return puertaUsar(st, PTA.id, PA_.cerrar) === false && !!(puertaCod(PTA.id) & 1); });
    await p.evaluate(() => frente(1.3)); await p.waitForTimeout(150); r.cierra = !((await E()) & 1);
    // con llave: E no la abre; el buzón da la de repuesto; con ella abre. Desde adentro siempre se puede salir
    r.llave = await p.evaluate(() => ir(PC_.llave, 0, 1.3, id => PUE.repuesto[id])); r.trabada = !((await E()) & 1);
    r.repuesto = await p.evaluate(() => { const b = PTA.buzon; if (!b) return 'sin buzón'; puertaUsar(st, PTA.id, PA_.buzon); return !!(puertaCod(PTA.id) & PB.llave); }); await p.waitForTimeout(100); r.abreConLlave = !!((await E()) & 1);
    r.desdeAdentro = await p.evaluate(() => { PUE.sala.est.delete(PTA.id); frente(-1.2); return puertaUsar(st, PTA.id, PA_.abrir) && puertaPasa(PTA); });
    // la llave principal: la llevaba un vecino que murió cerca
    r.principal = await p.evaluate(() => { PUE.sala.est.delete(PTA.id); for (let i = 0; i < 60; i++) puertaLlave({ x: PTA.x + 5, z: PTA.z }); return !!(puertaCod(PTA.id) & PB.llave); });
    // herramientas: hacha rompe la hoja en 2, barra hace saltar la cerradura en 2, barra levanta la persiana en 1, almádena bota los tablones en 1, tubo en varios
    r.hacha = await p.evaluate(() => { PUE.sala.est.delete(PTA.id); const a = pega('hacha', 1), b = pega('hacha', 1); return !a && !!(b & PB.rota) && pasa(); });
    r.barra = await p.evaluate(() => { PUE.sala.est.delete(PTA.id); const c = pega('barra', 2); return !!(c & PB.abierta) && !(c & PB.rota); });
    r.tubo = await p.evaluate(() => { PUE.sala.est.delete(PTA.id); return !pega('tubo', 5) && !!(pega('tubo', 1) & PB.rota); });
    r.tablones = await p.evaluate(() => ir(PC_.tablones, 0)); r.almadena = await p.evaluate(() => { const c = pega('almadena', 1); return !!(c & PB.libre) && !puertaPasa(PTA); });
    r.persiana = await p.evaluate(() => ir(PC_.persiana, 0)); r.levanta = await p.evaluate(() => !!(pega('barra', 1) & PB.abierta) && pasa());
    // un zombi enojado la echa abajo, pero tarda
    r.zombi = await p.evaluate(async () => { await ir(0, 0); PUE.sala.est.delete(PTA.id); let s = 0; while (!(puertaCod(PTA.id) & PB.rota) && s < 60) { puertaEmpujar(PTA, 0.05); s += 0.05; } return +s.toFixed(1); });
    r.repetidas = await p.evaluate(() => { let n = 0; for (const u of DUS) for (const q of u.puertas || []) if (PUE.act.get(q.id) !== q && u.st === 2) n++; return n; });
    await p.screenshot({ path: path.join(OUT, 'puertas.png') }); await p.close();
    const si = ['choca', 'abre', 'cruza', 'ocupada', 'cierra', 'trabada', 'repuesto', 'abreConLlave', 'desdeAdentro', 'principal', 'hacha', 'barra', 'tubo', 'almadena', 'levanta'];
    return { ok: !errs.length && si.every(k => r[k] === true) && Math.abs(r.giro - 1) < 0.03 && r.zombi > 8 && r.zombi < 30 && !r.repetidas, fallan: si.filter(k => r[k] !== true), ...r, errores: errs };
  },
  async audioYControles(b) {
    const { p, errs } = await abrir(b);
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForTimeout(700);
    // T abre ajustes y pausa; Escape lo cierra y reanuda
    await p.keyboard.press('KeyT'); await p.waitForTimeout(200);
    const abrio = await p.evaluate(() => document.getElementById('panel').classList.contains('on'));
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    const cerroEsc = await p.evaluate(() => !document.getElementById('panel').classList.contains('on'));
    // R en la calle NO reinicia posición
    const posAntes = await p.evaluate(() => { __cv.st.x = 18; __cv.st.z = 22; return [__cv.st.x, __cv.st.z]; });
    await p.keyboard.press('KeyR'); await p.waitForTimeout(200);
    const posDespues = await p.evaluate(() => [__cv.st.x, __cv.st.z]);
    const rNoReinicia = Math.hypot(posDespues[0] - posAntes[0], posDespues[1] - posAntes[1]) < 0.5;
    // volumen/silencio, bajada suave de rampa (stepDown) y resorte de cámara
    const r = await p.evaluate(() => {
      const A = __cv.audio, s = __cv.st, cam = __cv.cam;
      A.setAudioVol(0.5);
      const volOk = Math.abs(A.getAudioVol() - 0.5) < 0.02 && localStorage.getItem('cv_vol') === '0.50';
      const m1 = A.toggleMute();
      const m2 = A.toggleMute();
      A.sfx('step', { v: 0.7 }); A.sfx('land', { imp: 7 }); A.sfx('shoot'); A.updAudio(0.05);
      // bajar tres gradas de 14 cm sin perder onGround
      for (let k = 0; k < 3; k++) addBox(0, 0, 74.4 - k * 1.2, 3, 0.42 - k * 0.14, 1.2, 'p');
      s.x = 0; s.y = 0.42; s.z = 74.3; s.vx = s.vz = s.vy = 0; s.onGround = true; cam.yaw = 0;
      let aireFrames = 0, minY = s.y;
      for (let f = 0; f < 55; f++) { physics(1 / 60, { ix: 0, iz: 1 }); if (!s.onGround) aireFrames++; if (s.y < minY) minY = s.y; }
      const bajoRampa = minY < 0.08 && aireFrames === 0;
      // resorte suave de cámara
      cam.curDist = 6;
      updCamera(1 / 60, { cx: 0, cy: 0 });
      const camOk = Number.isFinite(cam.curDist) && cam.curDist > 0.5;
      return { volOk, muteOk: m1 === true && m2 === false, bajoRampa, aireFrames, minY: +minY.toFixed(3), camOk };
    });
    await p.close();
    return Object.assign({
      ok: !errs.length && abrio && cerroEsc && rNoReinicia && r.volOk && r.muteOk && r.bajoRampa && r.camOk,
      abrio, cerroEsc, rNoReinicia, errores: errs
    }, r);
  }
};

(async () => {
  const args = process.argv.slice(2), nombres = args.filter(a => a[0] !== '-');
  const pedidas = nombres.length ? nombres : Object.keys(PRUEBAS).filter(n => { const chica = !ZONAS[n] && !COMPLETAS.has(n); return args.includes('--chica') ? chica : args.includes('--resto') ? !chica : true; });
  [PORT] = await puertosLibres(1, 7); const BASE = URL = `http://127.0.0.1:${PORT}/?solo&intro=no`;
  const srv = vigilar(spawn(process.execPath, [path.join(ROOT, 'server.js')], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT) }), stdio: 'ignore' }), PORT);
  let fallas = 0, b;
  try {
    for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) break; } catch (e) {} await wait(200); }
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
    for (const n of pedidas) {
      if (!PRUEBAS[n]) { console.log(`✗ ${n}: no existe (hay: ${Object.keys(PRUEBAS).join(', ')})`); fallas++; continue; }
      URL = COMPLETAS.has(n) ? BASE : BASE + '&prueba=' + (ZONAS[n] || ''); const t0 = Date.now();
      let r; try { r = await PRUEBAS[n](b); } catch (e) { r = { ok: false, error: e.message }; }
      if (!r.ok) fallas++;
      const { ok, ...det } = r; console.log(`${ok ? '✔' : '✗'} ${n} ${((Date.now() - t0) / 1000).toFixed(1)}s ${JSON.stringify(det)}`);
    }
  } finally { if (b) await b.close(); srv.kill(); }
  console.log(fallas ? `${fallas} prueba(s) fallaron` : `todas las pruebas pasaron · fotos en ${path.relative(ROOT, OUT)}`);
  process.exit(fallas ? 1 : 0);
})();
