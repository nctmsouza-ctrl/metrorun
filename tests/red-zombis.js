// Prueba de los enemigos en red (js/core/red-enemigos.js): dos navegadores en la misma sala, en el Portón del Templo, con el servidor real.
// Revisa que los dos vean los mismos zombis donde están, que los tiros los maten para ambos, que los zombis dañen y que las trampas no pasen.
// Uso: node tests/red-zombis.js   (parte de npm test). Fotos en tests/out/regresion/zombis-*.png
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos'); escenaChica('torre,plaza,feria');
const OUT = path.join(__dirname, 'out', 'regresion'); fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0;
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} zred.${nombre} ${JSON.stringify(det)}`); };
async function abrir(b, url, boton, vocacion) {
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(url + '?vocacion'); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  await p.evaluate(() => { setQuality('bajo'); setRes(640, 360); });
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .' + vocacion); await p.click('#eligeEntrar');
  await p.waitForFunction(() => enRed, null, { timeout: 60000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 14); process.env.PORT = String(PORT); delete process.env.SIN_ENEMIGOS;
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear', 'ingeniero'), B = await abrir(b, url, '#redUnirse', 'medica');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    const poner = (j, x, z) => Object.assign(j.st, { x, y: 0.05, z, vx: 0, vy: 0, vz: 0 });
    ja.st.invuln = jb.st.invuln = 1e9;
    poner(ja, -746, 19); poner(jb, -746, 23); ja.cola.length = jb.cola.length = 0;
    for (const p of [A, B]) await p.evaluate(() => { cam.yaw = -Math.PI / 2; cam.pitch = 0.2; });
    // por dónde pasó cada uno en el servidor: lo que se ve debe estar sobre ese camino, un poco atrás en el tiempo
    const camino = new Map(), graba = setInterval(() => { const h = Date.now(); for (const e of w.enemigos) { let l = camino.get(e.id); if (!l) camino.set(e.id, l = []); l.push([h, e.x, e.z]); if (l.length > 80) l.shift(); } }, 25);
    await wait(5000);
    const ver = p => p.evaluate(() => ({ h: Date.now(), l: enemies.filter(e => e.g.visible).map(e => [e.id, e.variant, e.x, e.z]) }));
    const [ra, rb] = await Promise.all([ver(A), ver(B)]), va = ra.l, vb = rb.l; clearInterval(graba); const mb = new Map(vb.map(e => [e[0], e]));
    const comunes = va.filter(e => mb.has(e[0])), med = (l, k) => +(l.sort((x, y) => x - y)[Math.floor(l.length * k)] ?? 99).toFixed(2);
    const fuera = [], atras = [];
    for (const { l, h } of [ra, rb]) for (const [id, , x, z] of l) {
      const c = (camino.get(id) || []).map(q => [Math.hypot(q[1] - x, q[2] - z), h - q[0]]).sort((p, q) => p[0] - q[0])[0]; if (!c) continue;
      fuera.push(c[0]); const L = camino.get(id), a = L[0], f = L[L.length - 1]; if (Math.hypot(a[1] - f[1], a[2] - f[2]) > 1.5) atras.push(c[1] / 1000); // solo los que caminan
    }
    prueba('mismos', va.length > 50 && comunes.length > va.length * 0.9 && comunes.every(e => e[1] === mb.get(e[0])[1]) && med(fuera, 0.95) < 0.4 && med(atras, 0.5) < 1,
      { enServidor: w.enemigos.length, veA: va.length, veB: vb.length, comunes: comunes.length, metrosFueraDelCamino: med(fuera, 0.95), segundosAtras: med(atras, 0.5), atraso: await A.evaluate(() => +ZR.atraso.toFixed(2)) });
    await A.screenshot({ path: path.join(OUT, 'zombis-a.png') });

    // A dispara de verdad (apunta con la cámara y aprieta el gatillo): mueren en el servidor y desaparecen de las dos pantallas
    await B.evaluate(() => { window._tiros = 0; const f = dispararArma; dispararArma = (j, ...a) => { if (!j.local) window._tiros++; return f(j, ...a); }; });
    for (const e of w.enemigos.filter(e => !e.isBoss).sort((p, q) => Math.hypot(p.x - ja.st.x, p.z - ja.st.z) - Math.hypot(q.x - ja.st.x, q.z - ja.st.z)).slice(0, 4)) e.hp = Math.min(e.hp, 12); // la prueba es de la red, no de cuánto aguantan
    const antes = await A.evaluate(() => prog.kills), xpB = jb.prog.xp + jb.prog.lvl * 1e6; let muertos = new Set(); const orig = w.muertes.push; w.muertes.push = function (...d) { for (const q of d) if (q[1] === ja.id) muertos.add(q[0]); return orig.apply(this, d); };
    await A.evaluate(async () => {
      const fin = performance.now() + 9000;
      empunar('bombeo', true); window._n = 0;
      while (performance.now() < fin) {
        const L = enemies.filter(e => e.g.visible && e.hp > 0 && !e.isBoss && !tapado(st.x, st.y + 1.38, st.z, e.x, e.y + e.h * 0.5, e.z)).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z));
        if (L[0]) { cam.yaw = Math.atan2(-(L[0].x - st.x), -(L[0].z - st.z)); cam.pitch = 0.12; }
        await new Promise(r => setTimeout(r, 60));
        if (AR.cd <= 0) { if (armaCargada() > 0) window._n += disparar() ? 1 : 0; else { recargar(); } }
      }
    });
    await wait(600);
    const ids = [...muertos], quedanA = await A.evaluate(l => l.filter(i => ZR.porId.has(i)).length, ids), quedanB = await B.evaluate(l => l.filter(i => ZR.porId.has(i)).length, ids);
    const ka = await A.evaluate(() => prog.kills) - antes, tb = await B.evaluate(() => window._tiros), disparos = await A.evaluate(() => window._n);
    prueba('mueren', ids.length >= 2 && !quedanA && !quedanB && ka === ids.length && tb > 1 && jb.prog.xp + jb.prog.lvl * 1e6 > xpB, { muertos: ids.length, quedanA, quedanB, contadosEnA: ka, disparos, tirosQueVeB: tb });
    const prA = await A.evaluate(() => [prog.lvl, prog.xp]); prueba('mismoNivel', prA[0] === ja.prog.lvl && prA[1] === ja.prog.xp, { navegador: prA, servidor: [ja.prog.lvl, ja.prog.xp] });
    await B.screenshot({ path: path.join(OUT, 'zombis-b.png') });

    // lanzables: A tira un molotov de verdad a un zombi; el fuego lo pone el servidor, quema allá, y los dos lo ven; el humo tapa la vista en el servidor
    ja.st.invuln = jb.st.invuln = 1e9; poner(ja, -746, 19); poner(jb, -746, 23); await wait(700);
    for (const e of w.enemigos) if (!e.isBoss) e.hp = e.max = 1e5;
    await A.evaluate(async () => {
      backpack.add('molotov', 2); window._mo = backpack.quantity('molotov'); empunar('molotov', true); AR.cd = 0;
      for (let i = 0; i < 100; i++) {
        const L = enemies.filter(e => e.g.visible && e.hp > 0 && Math.hypot(e.x - st.x, e.z - st.z) < 20 && !tapado(st.x, st.y + 1.38, st.z, e.x, e.y + e.h * 0.5, e.z)).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z));
        if (L[0]) { cam.yaw = Math.atan2(-(L[0].x - st.x), -(L[0].z - st.z)); cam.pitch = 0.2; await new Promise(r => setTimeout(r, 120)); if (disparar()) return; }
        await new Promise(r => setTimeout(r, 60));
      }
    });
    let fuego = null; for (let i = 0; i < 60 && !fuego; i++) { await wait(50); fuego = w.zonas.find(z => z.tipo === 'fuego'); }
    await wait(1500);
    const ve = p => p.evaluate(() => ZONAS.filter(z => z.tipo === 'fuego').map(z => [z.id, z.x, z.z, !!z.v])), [fa, fb] = [await ve(A), await ve(B)], quemados = w.enemigos.filter(e => e.quema > 0 || e.max === 1e5 && e.hp < 1e5 - 8).length;
    const gasto = await A.evaluate(() => _mo - backpack.quantity('molotov'));
    const igual = l => fuego && l.length === 1 && l[0][0] === fuego.id && Math.hypot(l[0][1] - fuego.x, l[0][2] - fuego.z) < 0.05 && l[0][3];
    await B.screenshot({ path: path.join(OUT, 'zombis-fuego-b.png') });
    prueba('molotov', !!fuego && fuego.j === ja && igual(fa) && igual(fb) && quemados > 0 && gasto === 1, { fuego: fuego && [fuego.x, fuego.z, fuego.dura], veA: fa, veB: fb, quemados, gasto });
    // quien lanza recibe lo mismo que pide, no más: uno a 600 m, uno que no es lanzable y una lluvia de veinte no valen
    await wait(1500); const z0 = w.zonas.length;
    await B.evaluate(() => { backpack.add('humo', 4); backpack.add('molotov', 1); ZR.zonas.push(['humo', st.x + 6, 0, st.z, 0]); }); await wait(250); const sinTirar = w.zonas.length === z0;
    await B.evaluate(() => { redTiro('molotov', [0, 0, -1], {}); ZR.zonas.push(['molotov', st.x + 600, 0, st.z, 0]); }); await wait(250); const lejosZ = w.zonas.length === z0;
    await B.evaluate(() => { for (const q of ['[["fusil",1,1,1,0]]', '[["__proto__",1,1,1,0]]', '[["humo",null,1,1,0]]', '"x"']) red.ws.send('{"t":"c","c":[],"q":' + q + '}'); for (let i = 0; i < 20; i++) { redTiro('humo', [0, 0, -1], {}); ZR.zonas.push(['humo', st.x + 6, 0, st.z, 0]); } }); await wait(700);
    const humos = w.zonas.filter(z => z.tipo === 'humo').length; prueba('trampasLanzables', sinTirar && lejosZ && humos >= 1 && humos <= 5, { sinTirar, lejosNoVale: lejosZ, deVeinteHumosQuedan: humos });

    // las grandes: El Recorrido llega solo por la avenida y La Camilla sale de su foco; los dos jugadores las ven en el mismo sitio, con el mismo gesto, y el mareo de la sonda llega al navegador
    ja.st.invuln = jb.st.invuln = 1e9; poner(ja, 4, 150); poner(jb, 4, 154); w.enemigos.length = 0; w.camps.forEach(c => { c.active = false; c.slots.length = 0; });
    const campsG = w.camps.splice(0), foco = { ...campsG[0], slots: [] }; w.camps.push(foco); Object.assign(foco, { x: 4, z: 138, pool: ['camilla'], baseCount: 1, targetCount: 1, radius: 3 }); w.rec = { espera: 0 };
    const G = { recorrido: 0, camilla: 0 }, vistos = { A: new Set(), B: new Set() }; let lejosG = 0, marT = 0; const saltos = [];
    for (let i = 0; i < 160; i++) {
      await wait(125); ja.st.invuln = i > 60 ? 0 : 1e9; ja.st.hp = 150;
      if (i % 24 === 12) for (const e of w.enemigos) if (e.grande) ja.golpes.push([e.id, 5, 0, 1, 0, 0]); // que sepan quién les disparó
      for (const k in G) if (w.enemigos.some(e => e.jx === k)) G[k]++;
      const [qa, qb] = await Promise.all([A, B].map(p => p.evaluate(() => [enemies.filter(e => e.grande && e.g.visible).map(e => [e.jx, e.x, e.z, e.pes && e.pes.acc, e.id]), st.marT || 0])));
      for (const [n, q] of [['A', qa], ['B', qb]]) for (const [k, x, z, acc, id] of q[0]) { vistos[n].add(k + ':' + acc); const r = w.enemigos.find(e => e.id === id); if (!r) continue; const d = Math.hypot(r.x - x, r.z - z); if (d > 6) saltos.push([i, n, k, id, acc, +d.toFixed(1)]); lejosG = Math.max(lejosG, d); }
      marT = Math.max(marT, qa[1]);
    }
    const va2 = [...vistos.A], vb2 = [...vistos.B], ven = L => ['recorrido', 'camilla'].every(k => L.some(q => q.startsWith(k)));
    prueba('grandes', G.recorrido > 0 && G.camilla > 0 && ven(va2) && ven(vb2) && lejosG < 12 && va2.length > 4, { G, saltos: saltos.slice(0, 12), servidor: w.enemigos.filter(e => e.pes).map(e => [e.jx, +e.x.toFixed(1), +e.z.toFixed(1), e.pes.acc, e.pes.x, +(e.pes.enojo || 0).toFixed(1)]), jugador: [ja.st.x, ja.st.z, ja.st.hp], veA: va2, veB: vb2, lejosMax: +lejosG.toFixed(1), mareoEnA: +marT.toFixed(1) });
    await A.screenshot({ path: path.join(OUT, 'zombis-grandes.png') });
    // La Hora Punta: sale sola a las 18:30 en el cruce, los dos la ven hacer lo mismo, y A se le trepa y le rompe una luz
    const t0G = w.t0, hi = await A.evaluate(() => CICLO.horaEn(0)); w.t0 = performance.now() - ((18.5 - hi + 24) % 24) / 24 * await A.evaluate(() => 86400 / ((CICLO.horaEn(1) - CICLO.horaEn(0)) * 3600)) * 1000;
    w.enemigos.length = 0; w.camps.length = 0; w.rec = { espera: 1e9 }; w.hor = { espera: 0, ya: false }; ja.caida = null; ja.st.hp = 150; ja.st.inmovil = false; poner(ja, 40, -8); poner(jb, 42, -6);
    const HV = { A: new Set(), B: new Set() }; let sube = 0, altoA = 0, luz = 7, H = null;
    for (let i = 0; i < 190; i++) {
      await wait(100); ja.st.invuln = jb.st.invuln = 1e9; H = w.enemigos.find(e => e.jx === 'horapunta'); if (!H) continue;
      if (i === 120) { H.pes.pausa = 99; if (H.pes.acc !== 'anda') { H.pes.acc = 'anda'; H.pes.t = 0; H.pes.n++; } const g = -H.g.rotation.y - Math.PI / 2; Object.assign(ja.st, { x: H.x - Math.cos(g) * 3.6, z: H.z - Math.sin(g) * 3.6, y: H.y + 1.4, vx: 0, vy: 0, vz: 0, onGround: false, agT: 0 }); }
      if (i === 150) for (let k = 0; k < 8; k++) ja.golpes.push([H.id, H.max * 0.01, 0, 1, 0, 0, 1]);
      if (H.pes.sube.has(ja)) sube++;
      const [qa, qb] = await Promise.all([A, B].map(p => p.evaluate(() => { const e = enemies.find(e => e.jx === 'horapunta' && e.g.visible); return [e && e.pes.acc, e && e.pes.x[1] & 7, e && e.isBoss, st.y]; })));
      if (qa[0]) { HV.A.add(qa[0]); luz = qa[1]; if (H.pes.sube.has(ja)) altoA = Math.max(altoA, qa[3]); } if (qb[0]) HV.B.add(qb[0]);
    }
    prueba('horaPunta', !!H && ['sale', 'anda', 'resaca'].every(k => HV.A.has(k) && HV.B.has(k)) && sube > 10 && altoA > 5 && (H.pes.x[1] & 7) === 6 && luz === 6, { veA: [...HV.A], veB: [...HV.B], sube, altoEnA: +altoA.toFixed(1), luces: H && H.pes.x[1], lucesEnA: luz });
    await A.screenshot({ path: path.join(OUT, 'zombis-horapunta.png') }); w.t0 = t0G; w.hor = { espera: 1e9, ya: true };
    w.enemigos.length = 0; w.camps.length = 0; w.camps.push(...campsG); w.rec = { espera: 1e9 }; ja.caida = null; ja.st.hp = 150; poner(ja, -746, 19); poner(jb, -746, 23); await wait(2500);

    // los zombis pegan: baja la vida en el servidor y en la pantalla; al llegar a 0 queda caído, y lo dejan
    ja.st.invuln = 0; const hp0 = ja.st.hp; let menor = 1e9;
    for (let i = 0; i < 300 && !ja.caida; i++) { menor = Math.min(menor, await A.evaluate(() => st.hp)); await wait(100); }
    await wait(700); const fin = await A.evaluate(() => ({ hp: st.hp, suelo: st.inmovil, arrastra: st.arrastra }));
    prueba('danan', menor < hp0 && !!ja.caida && fin.suelo && fin.arrastra && fin.hp === 0, { vidaAntes: hp0, vidaMinimaVista: menor, caida: ja.caida && ja.caida.k, final: fin });

    // trampas: un golpe enorme se recorta, uno a un enemigo que está a 600 m no vale, y la basura no bota al servidor
    poner(jb, -684, 22); await wait(800);
    const cerca = e => Math.hypot(e.x - jb.st.x, e.z - jb.st.z), jefe = w.enemigos.filter(e => !e.hu && !e.owner && e.jx !== 'balon' && e.jx !== 'polillas').sort((p, q) => cerca(p) - cerca(q))[0]; jefe.hp = jefe.max = 1e6;
    const pega = (id, d, tira) => B.evaluate(([id, d, tira]) => { const e = ZR.porId.get(id), p = e ? [e.x, e.y + 1, e.z] : [st.x, st.y + 1, st.z]; if (tira) redTiro('pistol', [0, 0, -1], {}); ZR.golpes.push([id, d, 0, 1, 0, 0, 0, ...p, 'pistol']); }, [id, d, tira]);
    poner(jb, jefe.x + 2.5, jefe.z); jb.st.y = jefe.y + 0.1; await wait(500); await pega(jefe.id, 50, false); await wait(300); const gratis = jefe.hp; await pega(jefe.id, 1e9, true); await wait(400); const bajo = 1e6 - jefe.hp;
    poner(jb, 24, 12); await wait(400); const h1 = jefe.hp; await pega(jefe.id, 50, true); await B.evaluate(id => { red.ws.send('{"t":"c","c":[],"g":[[1,null]],"s":[["__proto__",1,1,1,1,1]],"a":"constructor","r":"x","b":-5}'); }, jefe.id); await wait(400);
    prueba('trampas', gratis === 1e6 && bajo > 0 && bajo < 5000 && jefe.hp >= h1 && jb.arma !== 'constructor', { sinTiroNoVale: gratis === 1e6, recortadoA: Math.round(bajo), lejosNoVale: jefe.hp >= h1 });
    prueba('sinErrores', !A.errs.length && !B.errs.length, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; console.log('✗ zred:', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de enemigos en red fallaron` : 'enemigos en red OK · fotos en tests/out/regresion');
  process.exit(fallas ? 1 : 0);
})();
