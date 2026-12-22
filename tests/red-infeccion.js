// Infección y enfermería en red, en la escena chica: dos navegadores y el servidor real. Ícono, distorsión, antídoto desde la mochila, mejora, cura y traer al caído.
// Uso: node tests/red-infeccion.js   (parte de npm run red). No saca fotos.
const { chromium } = require('playwright');
const { puertosLibres, escenaChica } = require('./puertos');
escenaChica();
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redinf.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 15000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(40); } };
async function abrir(b, url, boton) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(url + '?vocacion&prueba'); await p.waitForFunction(() => window.__cv, null, { timeout: 60000 });
  await p.evaluate(() => { window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; });
  await p.click(boton); if (boton === '#redUnirse') await p.fill('#redIp', url.replace('http://', '').replace('/', ''));
  await p.click('#elige .medica'); await p.click('#eligeEntrar');
  await p.waitForFunction(() => enRed, null, { timeout: 60000 });
  if (boton === '#redCrear') await p.click('#invitaCerrar');
  return p;
}
(async () => {
  const [PORT] = await puertosLibres(1, 23); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, A = await abrir(b, url, '#redCrear'), B = await abrir(b, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo;
    const ver = p => p.evaluate(() => ({ etapa: st.inf || 0, icono: !$('infec').hidden, e: $('infec').dataset.e, frenada: $('infec').classList.contains('frenada'), vista: matFinal.uniforms.inf.value }));

    // ---- A se infecta: lo ve él y no el otro; con un antídoto de la mochila se frena
    const antes = await A.evaluate(() => { const si = antidotoUsar(); backpack.add('antidoto', 2); return [si, backpack.use('antidoto'), backpack.quantity('antidoto')]; });
    ja.inf = { t: 200, fr: 0, pulso: 0 }; await hasta('etapa 2', async () => (await ver(A)).etapa === 2); await hasta('distorsión', async () => (await ver(A)).vista > 0.1);
    const va = await ver(A), vb = await ver(B), radio = await A.evaluate(() => [RADIO.va, ...RADIO.cola].some(m => m && /infect/.test(m.texto)));
    prueba('etapa', antes.join() === 'false,false,2' && va.icono && va.e === '2' && vb.etapa === 0 && !vb.icono && radio, { antes, va, vb, radio });
    const uso = await A.evaluate(() => backpack.use('antidoto')); await hasta('freno', () => ja.inf.fr > 0); await hasta('ícono frenado', async () => (await ver(A)).frenada);
    prueba('antidoto', uso && await A.evaluate(() => !backpack.use('antidoto') && backpack.quantity('antidoto') === 1), { fr: ja.inf.fr });

    // ---- se guarda con la partida del que la creó, para continuar igual
    const g = await A.evaluate(() => { cicloGuardar(); return ({ ...redGuardado(), inf: PJ.en.inf, arm: PJ.en.arm }).inf; }); prueba('guardado', g && g[0] >= 199 && g[1] > 200, g);

    // ---- la enfermería, por la tecla E: en nivel 1 no cura la infección; se mejora desde el alijo y en nivel 3 sí
    const C = await A.evaluate(() => [ENF_.x, ENF_.y + 0.2, ENF_.z]);
    const bajar = j => { j.cola.length = 0; Object.assign(j.st, { x: C[0], y: C[1], z: C[2], vx: 0, vy: 0, vz: 0, pm: true }); };
    bajar(ja); ja.st.hp = 20; await hasta('punto de uso', () => A.evaluate(() => escenas.current === 'metro-pm01' && !!useCur && useCur.txt === 'ENFERMERÍA' && !useCur.alt));
    const E = () => A.evaluate(() => doUse());
    await E(); await hasta('cura algo', () => ja.st.hp > 60); await wait(200); const n1 = [Math.round(ja.st.hp), !!ja.inf, await A.evaluate(() => _toasts.at(-1))];
    w.alijo.abre = { enfermeria: 2 }; // sus misiones ya hechas (tests/zonas.js)
    w.alijo.stock = { antibiot: 6, herram: 1, portatil: 1, circuit: 12, scrap: 50 }; await hasta('alijo', () => A.evaluate(() => ciclo.alijo.stock.antibiot === 6));
    for (const n of [1, 2]) { await A.evaluate(() => alijoMejoras().find(m => /Enfermería/.test(m.nombre)).hacer()); await hasta('nivel ' + (n + 1), () => A.evaluate(n => ciclo.alijo.enf === n, n)); }
    const k0 = await A.evaluate(() => [backpack.quantity('medkit'), backpack.quantity('venda')]);
    await hasta('Q', () => A.evaluate(() => !!useCur && !!useCur.alt && /FABRICAR/.test(useCur.txt))); await A.evaluate(() => redUsarTecla(-1));
    await hasta('fabrica', () => A.evaluate(k => backpack.quantity('venda') === k + 2, k0[1])); const k1 = await A.evaluate(() => [backpack.quantity('medkit'), backpack.quantity('venda')]);
    jb.caida = { k: 'caido', t: 50, lev: 0 }; jb.st.inmovil = jb.st.arrastra = true; jb.st.hp = 0;
    await hasta('avisa del caído', () => A.evaluate(() => !!useCur && /TRAER/.test(useCur.txt))); await E();
    await hasta('cura', async () => !ja.inf && !(await ver(A)).icono); await hasta('B en el refugio', () => B.evaluate(() => escenas.current === 'metro-pm01' && !st.inmovil && st.hp > 0 && $('caido').hidden));
    prueba('enfermeria', n1[0] === 70 && n1[1] && /NIVEL 3/.test(n1[2]) && k1[0] === k0[0] + 1 && Math.round(jb.st.hp) === 20 && !jb.caida, { n1, k0, k1, b: jb.st.hp });

    // ---- una venda da vida, y lo raro que mande un navegador no rompe la sala
    ja.st.hp = 50; await wait(1000); await hasta('herido', () => A.evaluate(() => Math.round(st.hp) === 50)); await A.evaluate(() => backpack.use('venda')); await hasta('venda', () => Math.round(ja.st.hp) === 65, 4000);
    await A.evaluate(() => red.ws.send('{"t":"c","c":[],"u":[["enfermeria","__proto__"],["enfermeria","fabrica",9],["alijo","mejora","enfermeria:-1"],["alijo","mejora","enfermeria"]]}')); await wait(300);
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1 && w.alijo.enf === 2, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, hp: st.hp, inf: st.inf }))), p.errs.slice(0, 4)); console.log('✗ redinf en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de infección en red fallaron` : 'infección en red OK'); process.exit(fallas ? 1 : 0);
})();
