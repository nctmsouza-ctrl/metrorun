// Rescates en red con dos navegadores, el servidor real y el Maipú real: uno rescata a la médica, los dos la ven caminar, los dos cobran y los dos la encuentran en PM-01. Y lo mismo sin servidor.
// Uso: node tests/red-rescates.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/rescates.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redresc.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
async function pagina(b, url) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('response', r => { if (r.status() === 404 && !/modelos\/sonidos\//.test(r.url())) p.errs.push('404 ' + r.url()); /* los audios grabados no van en git */ }); p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'commit', timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { for (const q of Object.values(OFI_)) q.ronda = null; }); // quietos en su puesto: aquí se prueba el trato, no la ronda (tests/cuerpos-pm.js)
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; const g = radio; radio = (t, ...a) => { _toasts.push(t); return g(t, ...a); }; const h = radioContesta; radioContesta = (t, ...a) => { _toasts.push(t); return h(t, ...a); }; });
  return p;
}
async function entra(p, url, boton) {
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .medica'); await p.click('#eligeEntrar'); await p.waitForFunction(() => enRed, null, { timeout: 90000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
const dijo = (p, r) => p.evaluate(s => _toasts.some(t => new RegExp(s).test(t)), r);
(async () => {
  const [PORT] = await puertosLibres(1, 29); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, [A, B] = await Promise.all([1, 2].map(() => pagina(b, url + '?vocacion&prueba=real&intro=no'))); // cargan a la vez
    await entra(A, url, '#redCrear'); await entra(B, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, q = w.mis.resc.q.medica;
    const va = (j, x, y, z, pm = false) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, pm, hp: 1e5 }); };
    const xp = j => j.prog.lvl * 1e6 + j.prog.xp, x0 = [xp(ja), xp(jb)];

    // ---- el rastro es de los dos: A lee la receta, B se entera por Rubén; el mapa marca el Teatro, que es la pista que sigue, y no a ella
    const F = await A.evaluate(() => RSC_.quienes.medica.pistas[0]); va(ja, F.x + 1.3, 0.3, F.z); va(jb, 100, 0.3, 100);
    await hasta('la receta', () => A.evaluate(() => !!useCur && useCur.txt === 'LEER LA RECETA')); await A.evaluate(() => doUse());
    await hasta('A la lee', () => dijo(A, 'Desrosiers')); await hasta('B se entera', () => dijo(B, 'Se fue al Teatro'));
    const sabe = p => p.evaluate(() => [RESCV.p.r.medica.pistas.join(), RESCV.p.r.medica.vista, (x => x === RSC_.quienes.medica.hacia[1][0] ? 'teatro' : x === RESCV.p.q.medica.x ? 'ella' : x)(tabVer().find(q => q.id === 'r:medica').donde.x)]);
    const s1 = [await sabe(A), await sabe(B)], guarda = await A.evaluate(() => redGuardado().resc.medica.pistas.join());
    // los papeles descansan sobre algo: a menos de 5 cm de una superficie dibujada
    const apoyo = []; for (const i of [0, 1, 2]) {
      const P = await A.evaluate(i => RSC_.quienes.medica.pistas[i], i); va(ja, P.x + (i === 1 ? 0 : 1.3), 0.3, P.z + (i === 1 ? 1.4 : 0)); await hasta('llega a la pista ' + i, () => A.evaluate(([x, z]) => Math.hypot(st.x - x, st.z - z) < 2 && DUS.every(u => u.st === 2 || duDist(u, x, z) > 12) && !!RASTV.g, [P.x, P.z]), 40000); await wait(700);
      apoyo.push(await A.evaluate(P => { const m = !!P.muro, o = new THREE.Vector3(P.x + (m ? 0.6 : 0), P.y + (m ? 0 : 0.4), P.z), R = new THREE.Raycaster(o, new THREE.Vector3(m ? -1 : 0, m ? 0 : -1, 0), 0, 3); const L = []; for (const u of DUS) if (u.meshes) L.push(...u.meshes); const h = R.intersectObjects(L, false)[0]; return h ? +(h.distance - (m ? 0.6 : 0.4)).toFixed(3) : null; }, P));
    }
    prueba('rastro', s1.every(s => s.join() === 'farmacia,false,teatro') && guarda === 'farmacia' && apoyo.every(d => d !== null && Math.abs(d) < 0.05), { s1, guarda, apoyo });

    // ---- hablarle trae la oleada; los dos ven su cuerpo
    va(ja, q.x - 1, q.y + 0.1, q.z); va(jb, q.x - 5, q.y + 0.1, q.z + 1);
    for (const p of [A, B]) await hasta('cuerpo', () => p.evaluate(() => !!RESCV.c.medica && RESCV.c.medica.K.player.visible));
    for (const p of [A, B]) await hasta('queda marcada', async () => (await sabe(p)).join() === 'farmacia,true,ella');
    await hasta('hablar', () => A.evaluate(() => !!useCur && useCur.txt === 'HABLAR CON CATALINA')); await A.evaluate(() => doUse());
    await hasta('los dos la oyen', async () => await dijo(A, 'Cuiden esa entrada') && await dijo(B, 'Cuiden esa entrada')); const callada = q.ola?.length || 0;
    await hasta('oleada', () => q.f === 1 && q.h.antes >= 17 && w.enemigos.length >= 7, 60000); await hasta('los dos oyen el grito', async () => await dijo(A, 'La pierna, la pierna') && await dijo(B, 'La pierna, la pierna'));
    prueba('oleada', callada === 0 && await A.evaluate(() => enemies.length > 0), { n: w.enemigos.length });

    // ---- sin Pesadillas, sigue al que le habló; su lugar llega a los dos
    // botada la oleada, la sala decide con ella: cada uno ve el voto del otro, y con los dos de acuerdo parte la escena
    w.enemigos.length = 0; va(ja, q.x - 1.4, q.y + 0.1, q.z + 0.6); va(jb, q.x - 1.4, q.y + 0.1, q.z + 1.8); for (const p of [A, B]) await hasta('decidir', () => { w.enemigos.length = 0; return p.evaluate(() => RESCV.p.q.medica.f === RESC_FASE.adios && useCur?.txt.startsWith('LLEVARLO EN BRAZOS')); }, 60000);
    await A.evaluate(() => useCur.fn()); await hasta('voto ajeno', () => B.evaluate(() => [...RESCV.p.q.medica.votos.values()].join() === 'carga' && RESCV.p.q.medica.votoT > 0)); const suelto = q.trato; await B.evaluate(() => useCur.fn());
    for (const p of [A, B]) await hasta('se decidió', () => p.evaluate(() => RESCV.p.r.medica.trato === 'carga')); prueba('despedida', suelto === '' && q.trato === 'carga', { suelto, trato: q.trato });
    // A levanta a Hernán: los dos lo ven en sus brazos, sin arma, y Catalina va con ellos
    await hasta('libre', () => q.f === 2); va(ja, q.h.x - 0.6, q.y + 0.1, q.h.z + 0.6); await hasta('levantar', () => A.evaluate(() => useCur?.txt === 'LEVANTAR A HERNÁN')); await A.evaluate(() => useCur.fn());
    const lleva = (p, id) => p.evaluate(id => { const h = RESCV.p.q.medica.h; return h.e === 1 && h.j === id && HERV.K.player.visible && (id ? !!otros.get(id).K.bulto : !!CUERPO.bulto && !!pzLleva(players[0])); }, id);
    await hasta('A lo lleva', () => lleva(A, 0)); await hasta('B lo ve en brazos de A', () => lleva(B, ja.id));
    va(ja, q.x - 9, q.y + 0.1, q.z + 1.2); const z0 = q.x;
    await hasta('camina', () => q.x < z0 - 4 && Math.abs(q.y - 19.9) < 0.3); const ve = p => p.evaluate(() => { const v = RESCV.p.q.medica; return [v.x, v.z, v.de]; });
    for (const [p, id] of [[A, 0], [B, ja.id]]) await hasta('se ve donde está', async () => { const v = await ve(p); return Math.hypot(v[0] - q.x, v[1] - q.z) < 0.6 && (v[2] === ja.id || v[2] === id); });
    // lo deja en el suelo para pelear y lo toma B
    await A.evaluate(() => pzSoltar()); for (const p of [A, B]) await hasta('en el suelo', () => p.evaluate(() => { const h = RESCV.p.q.medica.h; return h.e === 2 && Math.hypot(HERV.K.player.position.x - h.x, HERV.K.player.position.z - h.z) < 1.2; })); await hasta('A con las manos libres', () => A.evaluate(() => !CUERPO.bulto && !pzLleva(players[0])));
    va(jb, q.h.x - 0.6, q.h.y + 0.1, q.h.z); await hasta('B levanta', () => B.evaluate(() => useCur?.txt === 'LEVANTAR A HERNÁN')); await B.evaluate(() => useCur.fn()); await hasta('A lo ve en brazos de B', () => lleva(A, jb.id)); const otro = await A.evaluate(() => rescMio(RESCV.p.q.medica));
    prueba('sigue', q.h.j === jb.id && q.h.aire < 480, { x: q.x, de: q.de, otro, h: q.h });

    // ---- cerca del portón y con su guía abajo, entra: los dos cobran y los dos la ven en su puesto
    va(ja, 48.6, -6.39, -55.6, true); va(jb, 48.6, -6.39, -55.6, true); Object.assign(q, { x: 50, y: 0, z: -52, de: jb.id });
    for (const p of [A, B]) { await hasta('ya está', () => dijo(p, 'CATALINA, MÉDICA, YA ESTÁ EN PM-01')); await hasta('en su puesto', () => p.evaluate(() => escenas.current === 'metro-pm01' && !!OFIV.medica && OFIV.medica.K.player.visible && !RESCV.c.medica.K.player.visible), 40000); }
    va(jb, 53.2, -6.75, -66.6, true); await hasta('acostarlo', () => B.evaluate(() => useCur?.txt === 'ACOSTAR A HERNÁN'), 20000); await B.evaluate(() => useCur.fn());
    for (const p of [A, B]) await hasta('en la camilla', () => p.evaluate(() => RESCV.p.q.medica.h.e === 3 && HERV.K.player.visible && HERV.K.player.parent === escenas.metroScene && HERV.frazada.visible && !HERV.cil.visible)); prueba('hernan', !jb.inmovil && await dijo(A, 'HERNÁN ESTÁ A SALVO'), q.h);
    const m = await A.evaluate(() => [OFI_.medica.x, OFI_.medica.y, OFI_.medica.z]); va(jb, m[0] - 0.9, m[1] + 0.2, m[2], true);
    await hasta('tienda', () => B.evaluate(() => !!useCur && useCur.txt === 'HABLAR CON CATALINA')); await B.evaluate(() => doUse());
    const L = await B.evaluate(() => [...document.querySelectorAll('#invFabrica li button')].map(q => q.textContent));
    const g = await A.evaluate(() => { cicloGuardar(); return redGuardado().alijo.gente; });
    prueba('rescatada', xp(ja) > x0[0] && xp(jb) > x0[1] && L.some(l => /Encargo · Los antibióticos/.test(l)) && g.includes('medica') && await A.evaluate(() => redGuardado().resc.medica.trato === 'carga'), { L, g });
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
    await A.close(); await B.close();

    // ---- el atajo ?mision=catalina-piso, sin servidor: de pie en el último piso, con las tres pistas y sin guardar
    const D = await pagina(b, url + '?solo&prueba=real&intro=no&mision=catalina-piso'); await D.click('#irSolo'); await D.click('#eligeEntrar'); await D.waitForFunction(() => started, null, { timeout: 60000 }); await wait(4000);
    const d = await D.evaluate(() => ({ y: +st.y.toFixed(2), piso: [...RESCV.p.r.medica.pistas], n: enemies.filter(e => e.y > 19).length, g: !!GS.load()?.resc }));
    await D.evaluate(() => { for (const e of enemies.slice()) removeEnemy(e); st.hp = 1e5; const q = RESCV.p.q.medica; ponerEn(st, q.x - 1, q.y + 0.1, q.z, 0); }); await hasta('atajo: hablar', () => D.evaluate(() => !!useCur && useCur.txt === 'HABLAR CON CATALINA'));
    prueba('atajo', Math.abs(d.y - 19.9) < 0.1 && d.piso.length === 3 && d.n > 0 && !d.g && !D.errs.length, { d, e: D.errs.slice(0, 4) }); await D.close();

    // ---- sin servidor: las mismas reglas, y se guarda
    const C = await pagina(b, url + '?solo&prueba=real&intro=no'); await C.click('#irSolo'); await C.click('#eligeEntrar'); await C.waitForFunction(() => started, null, { timeout: 60000 });
    await C.evaluate(() => { const q = RESCV.p.q.mecanico; ponerEn(st, q.x - 1, q.y + 0.1, q.z, 0); st.hp = 1e5; });
    await hasta('solo: hablar', () => C.evaluate(() => !!useCur && useCur.txt === 'HABLAR CON NACHO')); await C.evaluate(() => doUse());
    await hasta('solo: oleada', () => C.evaluate(() => RESCV.p.q.mecanico.f === 1)); // Nacho aguanta tres tandas: se bota cada una hasta que queda libre
    await hasta('solo: libre', () => C.evaluate(() => { st.hp = 1e5; const q = RESCV.p.q.mecanico; if (q.f === 1) for (const e of q.ola.slice()) removeEnemy(e); return q.f === 2; }), 60000);
    await C.evaluate(() => { const q = RESCV.p.q.mecanico; Object.assign(q, { x: 67.9, y: 0, z: -52 }); });
    await hasta('solo: en casa', () => C.evaluate(() => ciclo.alijo.gente.includes('mecanico') && GS.load().ciclo.alijo.gente.includes('mecanico')));
    await C.evaluate(() => toggleBigMap()); await wait(300); await C.evaluate(() => toggleBigMap());
    prueba('sinServidor', !C.errs.length, { errs: C.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, resc: rescFoto(RESCV.p) }))), p.errs.slice(0, 4)); console.log('✗ redresc en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de rescates en red fallaron` : 'rescates en red OK'); process.exit(fallas ? 1 : 0);
})();
