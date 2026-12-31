// Vestidor de PM-01: un traje por vocación, para mujer y hombre, con nivel propio. Lo guardado antes no se pierde, el arma baja se va con el traje, las grandes se quedan,
// los trajes se ven colgados y la ventana los cambia. Uso: node tests/vestidor.js [--foto carpeta]   (CHROMIUM=ruta si no está el de Playwright; ~1 min)
"use strict";
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const dir = path.resolve(__dirname, '..'), FOTO = process.argv.includes('--foto') ? process.argv[process.argv.indexOf('--foto') + 1] : '';
let fallas = 0; const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} vestidor.${n} ${JSON.stringify(d)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=' + (process.platform === 'win32' ? 'd3d11' : 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir)) return r.end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r));
  const p = await b.newPage({ viewport: FOTO ? { width: 1280, height: 720 } : { width: 800, height: 450 } }), errs = []; p.setDefaultTimeout(120000);
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/THREE\.WebGLProgram|GL_INVALID|cambió el shader|^traje /.test(m.text())) errs.push(m.text().slice(0, 400)); });
  const foto = async n => { if (FOTO) await p.screenshot({ path: path.join(FOTO, n + '.jpg'), type: 'jpeg', quality: 88 }); };
  try {
    // una partida de antes: atleta nivel 31, sin nada de trajes anotado
    await p.addInitScript(() => { if (!localStorage.getItem('cv_prog')) localStorage.setItem('cv_prog', JSON.stringify({ lvl: 31, xp: 40, kills: 7, voc: 'atleta', nombre: 'Vieja', traje: 1, tonos: [2, 0, 0, 0] })); });
    await p.goto(`http://127.0.0.1:${s.address().port}/index.html?solo&prueba=modelos&intro=no&hora=12`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__cv);
    const cuenta = await p.evaluate(() => {
      const d = {}, a = { voc: 'atleta', lvl: 31, xp: 40, traje: 1, tonos: [2, 0, 0, 0] }; trajesMigra(a); d.migra = [a.base, a.trajes.atleta.lvl, nivelTraje(a)].join();
      trajeCambia(a, 'ingeniero'); d.nuevo = [a.voc, a.base, nivelTraje(a), a.lvl, a.traje].join(); sumarXP(a, need(1) + need(2)); d.sube = [nivelTraje(a), a.lvl].join();
      trajeCambia(a, 'atleta'); d.vuelve = [nivelTraje(a), a.traje, a.tonos[0], a.trajes.ingeniero.lvl].join();
      d.basura = JSON.stringify(trajesLimpio({ atleta: { lvl: 999, xp: -4, traje: 9 }, __proto__: { lvl: 3 }, otro: { lvl: 5 }, medica: 'x' }));
      const v = { voc: 'vecina', lvl: 4, xp: 0, traje: null, tonos: null }; trajesMigra(v); d.sin = [v.base, Object.keys(v.trajes).length, nivelTraje(v)].join(); trajeCambia(v, 'medica'); d.primera = [v.base, nivelTraje(v)].join();
      d.figura = [figuraOtro('atleta', 'm'), figuraOtro('atleta', 'f'), figuraOtro('ingeniero', 'f'), figuraOtro('medica', null)].join(); d.malo = trajeCambia(v, 'vecina') || trajeCambia(v, 'constructor'); return d; });
    prueba('niveles', cuenta.migra === ',31,31' && cuenta.nuevo === 'ingeniero,atleta,1,31,' && cuenta.sube === '3,31' && cuenta.vuelve === '31,1,2,3' && cuenta.sin === ',0,4' && cuenta.primera === 'medica,1' && cuenta.figura === 'true,false,true,false' && !cuenta.malo && JSON.parse(cuenta.basura).atleta.lvl === 80 && Object.keys(JSON.parse(cuenta.basura)).join() === 'atleta', cuenta);

    await p.evaluate(() => { $('irSolo').click(); Object.assign(prog, pjProg(pjActual())); elegirVocacion(prog.voc); $('eligeEntrar').click(); }); await p.waitForFunction(() => started);
    await p.evaluate(() => { escenas.go('metro-pm01', { zone: 'base', instant: true }); Object.assign(st, { x: CONFIG.vestidor.x - 2.2, y: CONFIG.vestidor.y + 0.1, z: CONFIG.vestidor.z + 2.2, face: -Math.PI / 2 }); cam.yaw = -Math.PI / 2; cam.pitch = 0.08; });
    await p.waitForFunction(() => VESTIDOR.listos); await p.waitForTimeout(1500); await foto('colgados');
    const cuelga = await p.evaluate(() => ({ n: [...VESTIDOR.L].map(([v, q]) => v[0] + q.ropa.length).join(), txt: useCur?.txt, tonos: [...VESTIDOR.L.values()].filter(q => q.c).map(q => trajeTono(q.c)).join(''), voc: prog.voc, lvl: nivelTraje(), tri: [...VESTIDOR.L.values()].flatMap(q => q.ropa).reduce((t, m) => t + m.geometry.index.count / 3, 0) | 0,
      toca: (() => { const r = []; for (const [v, q] of VESTIDOR.L) for (const m of q.ropa) { const c = new THREE.Box3().setFromObject(m); if (c.min.y < CONFIG.vestidor.y) r.push(v + ' ' + (c.min.y - CONFIG.vestidor.y).toFixed(2)); } return r; })() }));
    prueba('colgados', cuelga.tonos === '00000' && cuelga.n === 'a0,i2,m2,v2,g2,c2' && /TRAJE/.test(cuelga.txt || '') && cuelga.lvl === 31 && !cuelga.toca.length && cuelga.tri < 200000, cuelga);

    // la ventana: de mujer a hombre, ponerse el de ingeniero, y volver
    const armas = () => p.evaluate(() => Object.keys(ARMAS).filter(k => backpack.quantity(k)).join());
    // se llama músico, o música si lleva el cuerpo de mujer; en ninguna parte de la ventana dice cantante
    await p.evaluate(() => useCur.fn()); await p.click('#oficio label:has([value=cantante])'); const musico = []; for (const c of ['m', 'f']) { await p.click('#oficio .figura label:has([value=' + c + '])'); await p.waitForTimeout(500); musico.push(await p.evaluate(() => $('oficio').querySelector('h3').textContent + (/cantante/i.test($('oficio').innerText) ? '!' : ''))); }
    await foto('musica'); prueba('musico', musico.join() === 'Músico,Música' && await p.evaluate(() => vocInfo('cantante').nombre === 'Músico'), musico); await p.click('#oficio .luego');
    const antes = await armas(); await p.evaluate(() => { backpack.gastar('subfusil'); backpack.gastar('subfusil'); useCur.fn(); }); await p.click('#oficio label:has([value=ingeniero])'); await p.waitForTimeout(1500); await foto('panel-hombre'); await p.click('#oficio .figura label:has([value=f])'); await p.waitForTimeout(1200); await foto('panel-mujer');
    const panel = await p.evaluate(() => { const r = $('oficio').querySelector('section'); return { cabe: r.scrollHeight <= r.clientHeight + 1 && r.scrollWidth <= r.clientWidth + 1, h3: r.querySelector('h3').textContent, nivel: r.querySelector('.nivel').textContent, armas: r.querySelector('.armas').textContent, boton: r.querySelector('[type=submit]').textContent, cerradas: [...r.querySelectorAll('li.porganar small')].map(q => q.textContent).join() }; });
    prueba('ventana', panel.cabe && panel.h3 === 'Ingeniera' && /nivel 1 /.test(panel.nivel) && /clavadora/.test(panel.armas) && /ballesta/.test(panel.armas), panel);
    await p.click('#oficio [type=submit]'); await p.waitForFunction(() => prog.voc === 'ingeniero' && CUERPO.voc === 'ingeniero' && CUERPO.traje === 1001 && !$('oficioVelo').className);
    const ing = await p.evaluate(() => ({ lvl: prog.lvl, tr: nivelTraje(), mano: AR.id, sub: backpack.quantity('subfusil'), cla: backpack.cargador('clavadora'), suya: backpack.quantity('ballesta'), fija: backpack.fija('tubo') && !backpack.fija('ballesta') && !backpack.fija('clavadora'), bala: prog.trajes.atleta.bala, vida: hpMax(), hab: habMia(1).nombre, nombre: vocNombre(prog.voc, trajeOtro(trajeMio())) }));
    prueba('cambia', ing.lvl === 31 && ing.tr === 1 && ing.mano === 'clavadora' && !ing.sub && ing.cla === 40 && ing.suya === 1 && ing.fija && ing.bala === 28 && ing.hab === 'Torreta de clavos' && ing.nombre === 'Ingeniera', ing);
    await p.waitForFunction(() => VESTIDOR.listos); await p.waitForTimeout(800); await foto('puesto');
    // las habilidades se ganan subiendo el traje: en el 1 hay una; al pasar al 3 llega la segunda, con su aviso
    const cerradas = () => p.evaluate(() => { hudHab(); return [...document.querySelectorAll('.sk.porganar')].map(d => d.querySelector('em').textContent).join(); }), una = await cerradas();
    await foto('cerradas');
    const gana = await p.evaluate(async () => { const no = trySkill(2), L = [], f = toast; toast = (t, ...r) => { L.push(t); f(t, ...r); }; HB.no = 0; trySkill(2); addXP(need(1) + need(2)); await new Promise(r => setTimeout(r, 1800)); toast = f; return { no, L, lvl: nivelTraje(), lista: habSuya(2) && !habSuya(4) && !habSuya(3) }; });
    const dos = await cerradas(); await foto('ganada'); await p.evaluate(() => { LIBRO.abrir('ver'); }); await p.waitForTimeout(500); await foto('libro'); await p.evaluate(() => { LIBRO.cerrar(); Object.assign(prog.trajes.ingeniero, { lvl: 1, xp: 0 }); });
    prueba('seGanan', panel.cerradas === 'nivel 3,nivel 5,nivel 8' && una === 'Nivel 5,Nivel 3,Nivel 8' && dos === 'Nivel 5,Nivel 8' && !gana.no && gana.lvl === 3 && gana.lista && gana.L.some(t => /^ARMA A PUNTO · SE GANA/.test(t)) && gana.L.some(t => /^HABILIDAD NUEVA: ARMA A PUNTO/.test(t)), { una, dos, ...gana, panel: panel.cerradas });
    // gana XP, y se guarda
    const g = await p.evaluate(() => { addXP(need(1) + 5); saveSession(); const q = JSON.parse(localStorage.getItem('cv_prog')), j = pjActual(); return [nivelTraje(), prog.lvl, q.trajes.ingeniero.lvl, q.base, q.sexo, j.trajes.ingeniero.lvl, j.trajes.atleta.lvl, j.sexo].join(); });
    prueba('guarda', g === '2,31,2,atleta,f,2,31,f', g);
    const v = await p.evaluate(async () => { const b0 = backpack.quantity('b9'); backpack.gastar('clavadora'); OFICIO.pone('atleta'); await new Promise(r => setTimeout(r, 900)); const d = [nivelTraje(), backpack.cargador('subfusil'), backpack.quantity('b9') - b0, backpack.quantity('clavadora'), prog.trajes.ingeniero.bala, prog.tonos[0]].join(); OFICIO.pone('ingeniero'); await new Promise(r => setTimeout(r, 900)); return d + ' ' + [backpack.cargador('clavadora'), nivelTraje(), backpack.quantity('subfusil')].join(); });
    prueba('vuelve', v === '31,28,0,0,39,2 39,2,0', v);
    // un arma que ya era del jugador no se la lleva el traje, y con la mochila llena no se cambia ni se pierde nada
    const suya = await p.evaluate(async () => { const esp = () => new Promise(r => setTimeout(r, 900)); backpack.add('revolver'); const tenia = backpack.quantity('revolver'); OFICIO.pone('grafitera'); await esp(); const a = [tenia, backpack.quantity('revolver'), backpack.quantity('clavadora')]; OFICIO.pone('atleta'); await esp(); return [...a, backpack.quantity('revolver'), backpack.quantity('pistol'), backpack.quantity('ballesta')].join(); });
    prueba('loSuyoQueda', suya === '1,1,0,1,1,1', suya);
    const llena = await p.evaluate(() => { for (const k of ['scrap', 'circuit', 'polvora', 'c12', 'b38', 'virotes']) backpack.add(k, 99); const x = JSON.stringify(backpack.exportState()), f = {}; for (const v of ['ingeniero', 'medica', 'veterinario', 'grafitera']) f[v] = backpack.armaTraje('subfusil', armaTraje(v), null, { probar: true }); return { igual: x === JSON.stringify(backpack.exportState()), f, fuera: backpack.rejilla().fuera, kg: +backpack.weight().toFixed(1) }; });
    prueba('mochilaLlena', llena.igual && !llena.fuera, llena);
    // el arma del traje se guarda en el alijo: no vuelve sola, no se duplica al cambiarse, y al sacarla sigue siendo del traje
    const alijo = await p.evaluate(async () => { const esp = () => new Promise(r => setTimeout(r, 900)), r = {}, S = ciclo.alijo.stock, n = () => [backpack.quantity('subfusil'), S.subfusil || 0].join('/');
      backpack.begin(); r.voc = prog.voc; r.guarda = [alijoMeter('subfusil', 1), alijoMeter('ballesta', 1), alijoMeter('pistol', 1), alijoMeter('tubo', 1)].join(); r.mano = AR.id; mochilaCantidad('scrap', 3); r.sigue = n();
      OFICIO.pone('ingeniero'); await esp(); r.otro = n() + ' ' + backpack.quantity('clavadora'); OFICIO.abrir('atleta'); r.texto = $('oficio').querySelector('.armas').textContent; OFICIO.cerrar(); OFICIO.pone('atleta'); await esp(); r.vuelve = n() + ' ' + backpack.quantity('clavadora') + ' ' + prog.trajes.atleta.sin;
      r.saca = alijoSacar('subfusil', 1) + ' ' + n(); OFICIO.pone('ingeniero'); await esp(); r.seVa = n(); OFICIO.pone('atleta'); await esp(); r.fin = n();
      for (const k of Object.keys(ARMAS)) { delete S[k]; if (k !== 'tubo') backpack.soltar(k); } dotacion(); r.ruben = backpack.quantity('pistol') + ' ' + (backpack.quantity('b9') > 0); return r; });
    prueba('alAlijo', alijo.voc === 'atleta' && alijo.guarda === '1,1,1,0' && alijo.mano === 'tubo' && alijo.sigue === '0/1' && alijo.otro === '0/1 1' && /subfusil 9 mm, en el alijo/.test(alijo.texto) && alijo.vuelve === '0/1 0 true' && alijo.saca === '1 1/0' && alijo.seVa === '0/0' && alijo.fin === '1/0' && alijo.ruben === '1 true', alijo);
    // el que ya eligió hombre al empezar
    const h = await p.evaluate(() => { elegirVocacion('trabajador'); return prog.sexo + ' ' + figuraOtro('medica', prog.sexo); }); prueba('sexoDelComienzo', h === 'm true', h);
    prueba('sinErrores', !errs.length, errs.slice(0, 5));
  } catch (e) { fallas++; console.log('✗ vestidor: ' + e.message.split('\n')[0], errs.slice(0, 5)); await foto('falla'); }
  await b.close(); s.close(); console.log(fallas ? `${fallas} FALLAS` : 'vestidor OK'); process.exit(fallas ? 1 : 0);
})();
