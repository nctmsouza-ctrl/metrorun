// El piso avisa los golpes de las criaturas (js/juego/avisos-piso.js y avisos-piso-pieles.js): cada ataque tiene su señal, cubre justo la zona que pega, se siente adentro y no afuera, y no deja restos.
// Uso: node tests/avisos-piso.js   (escena chica, sin fotos)
const { chromium } = require('playwright');
const path = require('path');
let fallas = 0; const prueba = (n, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} avisos-piso.${n} ${JSON.stringify(det)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?prueba&solo&intro=no'); await p.waitForFunction(() => window.__cv && !$('start').classList.contains('cargando'), null, { timeout: 90000 });
    await p.click('#irSolo'); await p.click('#eligeEntrar'); await p.waitForFunction(() => started, null, { timeout: 90000 });
    const r = await p.evaluate(() => {
      window.requestAnimationFrame = () => 0; ZA.clear(); for (const e of enemies.slice()) removeEnemy(e); // el tiempo lo da la prueba
      const pasa = s => { for (let t = 0; t < s; t += 0.05) ZA.update(0.05); }, X = 4, Z = 60, n0 = scene.children.length, R = {}; pasa(2);
      const e = spawnZombieAt('ariete', X, Z, { lvl: 1, forzar: true }), antes = scene.children.length + 1; // la malla de las piedras queda para la próxima
      const siente = (l, m, a = 0) => { Object.assign(st, { x: X + Math.cos(a) * l - Math.sin(a) * m, z: Z + Math.sin(a) * l + Math.cos(a) * m, y: groundYAt(X, Z), shake: 0 }); AVPS.L.forEach(q => q.paso(0.9)); avpPaso(0.01); return st.shake > 0; };
      const mide = (nombre, z, dentro, fuera) => { const borde = z.R.filter(q => q.b); R[nombre] = { dentro: dentro.every(q => siente(...q)), fuera: !fuera.some(q => siente(...q)), piedras: borde.length }; z.pega(); avpPaso(5); };
      mide('circulo', avpCirculo({ x: X, z: Z, r: 3 }), [[0, 0], [2.8, 0], [0, -2.8]], [[3.2, 0], [0, 3.2]]);
      mide('banda', avpBanda({ x: X, z: Z, a: 0.7, len: 10, w: 1.5 }), [[0.3, 0, 0.7], [9.7, 1.3, 0.7]], [[-0.4, 0, 0.7], [10.4, 0, 0.7], [5, 1.8, 0.7]]);
      mide('abanico', avpMedia({ x: X, z: Z, a: 0.7, r: 6, abre: 1.2 }), [[5.7, 0, 0.7], [4, 2, 0.7]], [[1, 2, 0.7], [-0.4, 0, 0.7], [6.4, 0, 0.7]]);
      for (const piel of ['agua', 'rasgo', 'niebla']) mide(piel, avpCirculo({ x: X, z: Z, r: 3, piel }), [[0, 0], [2.8, 0]], [[3.3, 0]]);
      mide('media', avpMedia({ x: X, z: Z, a: 0.7, r: 5 }), [[4.7, 0, 0.7], [0.3, 4, 0.7]], [[-0.4, 0, 0.7], [5.4, 0, 0.7]]);
      const base = { x: X, z: Z, a: 0, wind: 0.5, dmg: 1 }, A = { franja: { len: 12, w: 1.9, v: 20, frena: 0 }, piston: { len: 8, w: 1.2 }, mazo: { r: 3.8 }, garra: { len: 4.6, w: 1.25 }, puno: { r: 1.9, push: 0 }, cornada: { r: 3, sube: 0 },
        barre: { a0: 0, giro: -3.14, r: 6, dura: 0.4, salta: 0.9, push: 0 }, demole: { r: 3.6, y: 0, x0: X, y0: 0, z0: Z, alto: 5, dura: 0.6, ry: 0 }, grietas: { n: 4, desde: 2, paso: 2.5, cada: 0.1, r: 1.7 }, rieles: { n: 5, abre: 0.3, len: 13, w: 0.95, entre: 0.4 },
        puertas: { len: 7, sep: 4.2, cierra: 0.4 }, racimo: { donde: [{ x: X, y: 0, z: Z }], r: 3.4, junta: 0, tope: 1 }, suelo: { y: 0, r: 10, dura: 0.6, cada: 0.6, alto: 0.9, col: 0x9ad8ff } }, sin = [], pinta = [];
      st.invuln = 99; const color = () => scene.children.some(m => m.visible && m.name !== 'quema' /* lo que deja el rayo ya caído: no avisa */ && m.material && m.material.type === 'MeshBasicMaterial' && m.material.transparent && Math.hypot(m.position.x - X, m.position.z - Z) < 15 && !antesDe.has(m)), antesDe = new Set(scene.children);
      for (const k in A) { ZA[k](e, { ...base, ...A[k] }); ZA.update(0.25); if (!AVPS.L.length) sin.push(k); if (color()) pinta.push(k); pasa(4); if (ZA.lista.length || AVPS.L.length) pinta.push(k + ' no termina'); }
      ZA.trozo(e, X, 0, Z, { x: X, y: 5, z: Z, r: 1.7, t: 0.6, arco: 2, dmg: 1 }); ZA.update(0.2); if (!AVPS.L.length) sin.push('trozo'); pasa(3);
      ZA.onda(X, Z, { max: 8, v: 10, dmg: 1, h: 0.7 }); ZA.update(0.3); if (!AVPS.L.some(q => q.ola) || color()) sin.push('onda'); pasa(3);
      // las demás: cada una con su reacción, sin color
      removeEnemy(e); const otra = (k, L) => { const q = spawnZombieAt(k, X, Z, { lvl: 1, forzar: true }); if (!q) { sin.push(k + ' no llega'); return; } for (const n in L) { ZA[n](q, { ...base, ...L[n] }); ZA.update(0.25); const v = AVPS.L.filter(z => (z.o.piel || 'losa') === L[n].espera); if (!v.length) sin.push(k + '.' + n); if (color()) pinta.push(k + '.' + n); pasa(4); if (ZA.lista.length || AVPS.L.length) pinta.push(k + '.' + n + ' no termina'); } removeEnemy(q); };
      const racimo = espera => ({ ...A.racimo, espera }), suelo = espera => ({ ...A.suelo, espera });
      otra('sudario', { garfio: { len: 12, w: 1.5, espera: 'rasgo' }, dedos: { a0: 0, r: 9, dura: 1, salta: 0.9, push: 0, espera: 'rasgo' }, rayo: { len: 26, dur: 1, sweep: 2, mudo: true, espera: 'losa' }, racimo: racimo('agua'), suelo: suelo('niebla') });
      otra('ahogado', { tapa: { r: 2, espera: 'agua' }, zarpa: { r: 6.4, abre: 1.6, push: 0, espera: 'agua' }, embiste: { len: 12, w: 1.6, espera: 'agua' }, vomito: { largo: 13, abre: 0.9, r: 3.2, dura: 0.5, charco: 2, espera: 'agua' }, geiser: { r: 1.75, alto: 6, sube: 0, espera: 'agua' }, marea: { len: 14, w: 3.5, v: 12, h: 1.2, espera: 'agua' }, racimo: racimo('agua'), suelo: suelo('agua') }); otra('tendido', { cable: { len: 12, w: 1.4, y: 0, espera: 'losa' }, desplome: { r: 6.5, y: 0, push: 0, espera: 'losa' }, arcos: { donde: [{ x: X, y: 0, z: Z }, { x: X + 5, y: 0, z: Z, r: 2, t0: 0.4 }], r: 3.2, entre: 0.1, espera: 'losa' },
        vivo: { len: 11, w: 0.6, ancho: 1.4, y: 0, dura: 2, cada: 0.7, pica: 1, espera: 'losa' }, estaca: { r: 2, y: 0, push: 0, pata: 1, espera: 'losa' }, postes: { n: 3, R: 6.4, r: 1.4, y: 0, carga: 0.5, cierra: 0.8, vuelve: false, alto: 0.75, poste: 1, espera: 'losa' }, racimo: racimo('losa'), suelo: suelo('losa') }); tendidoCaidos(5); tendidoCaidos(29); // los rayos que cayeron y el suelo que quemaron, que se borra solo
      for (const [k, espera] of [['apretados', 'losa'], ['balon', 'niebla']]) { ZA.arroja({ k, x: X, y: 2, z: Z, tx: X + 4, ty: 0, tz: Z, rx: X + 4, rz: Z, T: 1, r: TAC_.saca[k].r, dmg: 1 }); ZA.update(0.3); if (!AVPS.L.some(z => (z.o.piel || 'losa') === espera)) sin.push(k + '.arroja'); pasa(4); }
      const h = spawnZombieAt('horapunta', X, Z, { lvl: 1, forzar: true }), hor = (k, t) => { h.pes.x = [horPunto(0, 5, 0, 0), 7]; pesPoner(h, k); h.pes.t = t; horaMarcas(h, 1); ZA.update(0.05); if (!AVPS.L.length) sin.push('horapunta.' + k); pesPoner(h, 'anda'); pesPoner(h, 'anda'); pasa(1); if (AVPS.L.length) pinta.push('horapunta.' + k + ' no termina'); };
      horaMarcasArma(); hor('alza', PES_T.horapunta.alza * 0.8); hor('barre', 0.1); hor('palmas', PES_T.horapunta.palmas + 0.2); removeEnemy(h); scene.remove(HMA.luz);
      const e2 = spawnZombieAt('ariete', X, Z, { lvl: 1, forzar: true }); ZA.mazo(e2, { ...base, r: 3.8 }); ZA.update(0.2); ZA.clear(); pasa(1); // cortado a la mitad
      return { R, sin, pinta, restos: scene.children.length - antes, vivas: AVPS.L.length + AVPS.n };
    });
    for (const k in r.R) prueba(k, r.R[k].dentro && r.R[k].fuera && (k === 'niebla' || r.R[k].piedras > 15), r.R[k]);
    prueba('todosAvisanSinPintar', !r.sin.length && !r.pinta.length, { sinAviso: r.sin, pintan: r.pinta });
    prueba('noDejaRestos', r.restos <= 0 && !r.vivas, { restos: r.restos, vivas: r.vivas });
    prueba('sinErrores', !errs.length, errs);
  } finally { await b.close(); }
  console.log(fallas ? `${fallas} prueba(s) de avisos del piso fallaron` : 'avisos del piso: todo bien'); process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
