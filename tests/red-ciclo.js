// Refugio PM-01, alijo, caer y levantarse, dardo que cura y las habilidades del Veterinario en red: dos navegadores en la misma sala y el servidor real.
// Uso: node tests/red-ciclo.js   (parte de npm run red). No saca fotos. 
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos'); // con Maipú entero: en la escena chica el refugio da correcciones de red de ~0,1 m que aquí no existen
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} cicred.${nombre} ${JSON.stringify(det)}`); };
async function abrir(b, url, boton, vocacion) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(url + '?vocacion', { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; });
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .' + vocacion); await p.click('#eligeEntrar');
  await p.waitForFunction(() => enRed, null, { timeout: 60000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 22); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b, paso = '';
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear', 'medica'), B = await abrir(b, url, '#redUnirse', 'veterinario');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    for (const p of [A, B]) await p.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":1}'); });
    const hasta = async (n, f, t = 15000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
    const poner = async (p, j, x, y, z) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, pm: false }); await hasta('llega', () => p.evaluate(([x, z]) => Math.hypot(st.x - x, st.z - z) < 1.5, [x, z])); };
    const usar = async (p, txt, q) => { paso = 'E ' + txt; await p.waitForFunction(t => useCur && useCur.txt.startsWith(t), txt, { timeout: 15000 }); await p.evaluate(q => q ? redUsarTecla(-1) : doUse(), q); };
    const en = p => p.evaluate(() => [escenas.current, escenas.metroBase.zone, st.pm, +st.y.toFixed(1)].join());

    // ---- bajar los dos, caminar sin correcciones, ver al otro abajo y volver a subir
    for (const p of [A, B]) await p.evaluate(() => { window._gap = []; let u = performance.now(); (function f() { const h = performance.now(); if (h - u > 1500) _gap.push([Math.round(h - u), escenas.current, +st.y.toFixed(1)]); u = h; requestAnimationFrame(f); })(); });
    for (const p of [A, B]) await p.waitForFunction(() => prepararRefugio.listo); // compila el refugio a los 4 s de entrar
    const boca = await A.evaluate(() => CIERRE.boca); // al pie de la escalera, frente a la compuerta
    await poner(A, ja, boca.x, boca.y + 0.1, boca.z); await poner(B, jb, boca.x, boca.y + 0.1, boca.z + 1.5);
    await usar(A, 'COMPUERTA'); await hasta('baja A', () => ja.st.pm); await usar(B, 'COMPUERTA'); await hasta('baja B', () => jb.st.pm); await wait(700);
    const abajo = [await en(A), await en(B)], suelo = [ja.st.y, jb.st.y, ja.st.onGround];
    await A.evaluate(() => { red.med.maxima = 0; window._n = red.med.correcciones; }); for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) { await A.keyboard.down(k); await wait(700); await A.keyboard.up(k); } await wait(400);
    const anda = await A.evaluate(() => ({ corr: +red.med.maxima.toFixed(3), n: red.med.correcciones - window._n, dif: 0, x: st.x, z: st.z })); anda.dif = +Math.hypot(anda.x - ja.st.x, anda.z - ja.st.z).toFixed(3);
    const ve = await B.evaluate(() => { const o = [...otros.values()][0]; return o.K.player.parent === escenas.metroScene && Math.abs(o.pos.y - st.y) < 1; });
    const pasos = [];
    for (const [i, t] of [[1, 'COMPUERTA · Salir']]) {
      const d = await A.evaluate(i => PMR.pasos[i].de, i); ja.cola.length = 0; Object.assign(ja.st, { x: d.x - 0.6, y: d.y + 0.2, z: d.z, vx: 0, vy: 0, vz: 0 }); await wait(400); await usar(A, t); await wait(700); pasos.push(await en(A));
    }
    prueba('refugio', abajo.every(q => q.startsWith('metro-pm01,base,true')) && suelo[2] && anda.corr < 0.1 && anda.dif < 0.05 && ve && pasos.map(q => q.split(',')[1]).join() === 'surface' && pasos[0].startsWith('superficie'), { abajo, suelo, anda, ve, pasos });

    // ---- alijo de la sala: A guarda, B saca
    const M = await A.evaluate(() => { const i = escenas.get('metro-pm01').interactables.find(u => u.txt.startsWith('ALIJO')); return { x: i.x, y: i.y, z: i.z }; });
    for (const p of [A, B]) await p.waitForFunction(() => prepararRefugio.listo); // compila el refugio a los 4 s de entrar
    await poner(A, ja, boca.x, boca.y + 0.1, boca.z); await usar(A, 'COMPUERTA'); await hasta('A abajo', () => ja.st.pm);
    for (const j of [ja, jb]) { j.cola.length = 0; Object.assign(j.st, { x: M.x - 1, y: M.y + 0.2, z: M.z }); } await wait(500);
    await A.evaluate(() => { backpack.add('scrap', 9); backpack.add('cartucho', 1); }); await wait(200); await A.evaluate(() => { ciclo.aire.repuestos[0].seg = 77; });
    const tenia = await A.evaluate(() => backpack.quantity('scrap')), xp0 = ja.prog.xp; await usar(A, 'ALIJO'); await A.evaluate(() => { closeBackpack(); alijoDescargar(); }); await hasta('guardado', () => w.alijo.stock.scrap === tenia); await wait(500);
    const b0 = await B.evaluate(() => [ciclo.alijo.stock.scrap, backpack.quantity('scrap')]); await B.evaluate(() => { alijoSacar('scrap', 5); alijoSacar('cartucho', 1); }); await hasta('sacado', () => !w.alijo.stock.cartucho); await wait(500);
    const b1 = await B.evaluate(() => [ciclo.alijo.stock.scrap, backpack.quantity('scrap'), ciclo.aire.repuestos.some(c => c.seg === 77)]), axp = await A.evaluate(() => [backpack.quantity('scrap'), prog.xp]);
    prueba('alijo', b0[0] === tenia && b1[0] === tenia - 5 && b1[1] === b0[1] + 5 && b1[2] && axp[0] === 0 && axp[1] === ja.prog.xp && ja.prog.xp > xp0, { tenia, b0, b1, axp });

    // ---- la XP que se contó en un solo lado: manda el servidor, y no se suma dos veces
    const cuenta = async () => { const n = sala.mundo && ja.prog; return [await A.evaluate(() => [prog.lvl, prog.xp]), [n.lvl, n.xp]]; };
    await A.evaluate(() => { addXP(5000); }); const sola = await cuenta(); ja.xpAlijo = (ja.xpAlijo || 0) + 30; await hasta('baja', () => A.evaluate(() => red.med.xp.length)); await wait(300); const baja = await cuenta();
    ja.prog.xp += 7; await wait(500); const sube = await cuenta(), med = await A.evaluate(() => red.med.xp);
    prueba('xpDelServidor', sola[0][0] > sola[1][0] && String(baja[0]) === String(baja[1]) && String(sube[0]) === String(sube[1]) && String(med) === '-5000,7', { sola, baja, sube, med });

    // ---- B cae en combate y A lo levanta manteniendo la tecla
    await poner(A, ja, -716, 0.1, 20); await poner(B, jb, -716, 0.1, 21.2); await wait(900);
    jb.st.hp = 0.001; jb.st.invuln = 0; jb.golpeTest = 1; await A.evaluate(() => 0);
    const botar = () => { jb.caida = { k: 'caido', t: 40, lev: 0 }; jb.st.inmovil = jb.st.arrastra = true; jb.st.hp = 0; };
    botar(); await hasta('B en el suelo', () => B.evaluate(() => st.inmovil && ciclo.aire.caido > 0 && !$('caido').hidden)); await wait(400);
    // el cuerpo tarda en terminar de caer según los cuadros por segundo: se espera a que esté tendido en vez de mirar a una hora fija
    const tendido = await A.waitForFunction(() => (K => !!K.rag && K.head.getWorldPosition(new THREE.Vector3()).y - K.player.position.y < 0.9)([...otros.values()][0].K), null, { timeout: 4000 }).then(() => true, () => false);
    const aviso = [await A.evaluate(() => hintEl.textContent), tendido];
    const px = { ...jb.st }; await B.keyboard.down('KeyW'); await hasta('gatea', () => Math.hypot(jb.st.x - px.x, jb.st.z - px.z) > 0.45, 5000); await B.keyboard.up('KeyW'); const gatea = +Math.hypot(jb.st.x - px.x, jb.st.z - px.z).toFixed(2), quieto = gatea > 0.4 && gatea < 1.3;
    { const f = jb.st.face; await poner(A, ja, jb.st.x - Math.sin(f) * 1.7, 0.1, jb.st.z - Math.cos(f) * 1.7 - 1.2); await wait(700); } // al lado de la cabeza, lejos de los pies
    await A.keyboard.down('KeyE'); await hasta('arrodillado', () => B.evaluate(() => [...otros.values()][0].K.reW > 0.9)); await hasta('de pie', () => !jb.caida && jb.st.hp > 0, 6000); await A.keyboard.up('KeyE'); await hasta('B se entera', () => B.evaluate(() => !st.inmovil && $('caido').hidden));
    const pie = await B.evaluate(() => [st.inmovil, Math.round(st.hp), $('caido').hidden, ciclo.aire.cartucho.seg >= 60]);
    prueba('levantar', aviso[0].includes('LEVANTAR') && aviso[1] && quieto && pie[0] === false && pie[1] > 10 && pie[2] && pie[3], { aviso, gatea, pie });

    // ---- el dardo de la Médica lo cura
    jb.st.hp = 30; await wait(200);
    await A.evaluate(() => { const o = [...otros.values()][0], d = [o.pos.x - st.x, o.pos.y + 0.9 - st.y - 1.38, o.pos.z - st.z], l = Math.hypot(...d); dispararArma(players[0], DARDO, d.map(v => v / l)); });
    await hasta('cura', () => jb.st.hp > 50, 5000); await wait(200); prueba('dardo', Math.round(jb.st.hp) === 55 && await B.evaluate(() => Math.round(st.hp)) === 55, { hp: jb.st.hp });

    // ---- el Veterinario suelta la jauría: la zona la crea el servidor y los dos la ven
    jb.prog.trajes.veterinario = { lvl: 20, xp: 0 }; await B.evaluate(() => { prog.trajes.veterinario = { ...prog.trajes.veterinario, lvl: 20 }; HB.ult = 100; st.cd[3] = 0; trySkill(3); }); /* se gana con el traje en nivel 8 */ const ven = p => p.evaluate(() => ZONAS.some(z => z.tipo === 'jauria' && z.v && z.v.perros.length === 3));
    await hasta('jauría', async () => await ven(A) && await ven(B), 5000); prueba('jauria', await B.evaluate(() => HB.ult < 100 && st.cd[3] > 0), {});

    // ---- un compresor de la calle: con E, +40 % del filtro para B una sola vez; A todavía tiene el suyo
    const cq = await B.evaluate(() => AIRE_.compresores.puntos[0]); await poner(B, jb, cq.x + Math.sin(cq.giro) * 1.2, 0.2, cq.z + Math.cos(cq.giro) * 1.2); await wait(400);
    await B.evaluate(() => { ciclo.aire.cartucho.seg = 100; }); await usar(B, 'COMPRESOR'); await hasta('carga', () => B.evaluate(() => ciclo.aire.cartucho.seg > 300), 5000);
    const co = await B.evaluate(() => { const s = ciclo.aire.cartucho.seg; misionPide('aire', 'compresor', AIRE_.compresores.puntos[0].id); return [Math.round(s)]; }); await wait(600);
    co.push(await B.evaluate(() => [Math.round(ciclo.aire.cartucho.seg), !!useCur && useCur.txt.startsWith('COMPRESOR')]), await A.evaluate(() => ciclo.comp.size));
    prueba('compresor', co[0] > 330 && co[0] <= 340 && co[1][0] <= co[0] && !co[1][1] && co[2] === 0, co);

    // ---- B se queda sin aire, nadie lo ayuda, muere y vuelve en PM-01; su bolsa queda arriba
    await poner(B, jb, -700, 0.1, 20); await wait(400);
    await B.evaluate(() => { backpack.add('scrap', 3); ciclo.aire.repuestos.length = 0; mochilaCantidad('cartucho', 0); ciclo.aire.cartucho.seg = 0; ciclo.aire.ahogo = 0.2; });
    await hasta('desmayo', () => jb.caida && jb.caida.k === 'desmayo'); await wait(300); const des = await B.evaluate(() => [st.inmovil, ciclo.aire.desmayo > 50, CIC.pide]); jb.caida.t = 0.1;
    await hasta('muere', () => jb.caida && jb.caida.k === 'muerto'); jb.caida.t = 0.5; await hasta('vuelve', () => !jb.caida && jb.st.pm); await hasta('escena', () => B.evaluate(() => escenas.current === 'metro-pm01')); await wait(300);
    const fin = await B.evaluate(() => [escenas.current, st.inmovil, !!ciclo.bolsa, ciclo.aire.cartucho.seg > 200, backpack.quantity('scrap'), $('caido').hidden]);
    prueba('muerte', des.join() === 'true,true,false' && fin.join() === 'metro-pm01,false,true,true,0,true', { des, fin });
    // ---- nada de esto toca la partida guardada de jugar solo, ni las trampas rompen la sala
    await A.evaluate(() => red.ws.send('{"t":"c","c":[],"v":[1,"x",0,0],"u":[["alijo","saca","__proto__:5"],["alijo","pon","scrap:-4"],["cura","dardo",99],["alijo","pon",7]]}')); await wait(400);
    const gs = await Promise.all([A, B].map(p => p.evaluate(() => localStorage.getItem('cv_gs_v1'))));
    const pegado = (await Promise.all([A, B].map(p => p.evaluate(() => _gap.filter(g => g[1] !== 'superficie'))))).flat(); prueba('entraSinCongelarse', !pegado.length, pegado);
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1 && gs[1] === '{"v":1,"marca":1}' /* la partida guardada del invitado no se toca */, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4), gs });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-6), pos: [st.x, st.y, st.z].map(v => +v.toFixed(1)), pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, red: enRed, msg: $('redMsg').textContent }))), p.errs.slice(0, 4)); console.log('✗ cicred en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de ciclo en red fallaron` : 'ciclo en red OK');
  process.exit(fallas ? 1 : 0);
})();
