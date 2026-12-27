// Prueba de la partida en red con dos navegadores y mala conexión simulada: 150 ms de ida y vuelta y 5 % de paquetes perdidos.
// Mide lo que siente cada uno: cuánto tarda en responder su propio personaje, cuánto lo corrige el servidor y cómo ve al otro.
// Uso: node tests/red-navegadores.js   (parte de npm test). Fotos en tests/out/regresion/red-*.png
// WebSocket viaja por TCP, que reenvía lo perdido: una pérdida no borra mensajes, los atrasa (y a los que vienen detrás).
// Por eso el intermediario imita cada pérdida como un atraso extra de un reenvío rápido (ida y vuelta + 50 ms) que frena toda la fila.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const net = require('net'), path = require('path'), fs = require('fs');
const { puertosLibres, vigilar } = require('./puertos');
let PORT, MALA; const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'out', 'regresion'); fs.mkdirSync(OUT, { recursive: true });
const IDA_VUELTA = 150, PERDIDA = 0.05, REENVIO = 50, wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, perdidos = 0, paquetes = 0, red = { ida: 0, perdida: 0 };
const prueba = (nombre, ok, det) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} red2.${nombre} ${JSON.stringify(det)}`); };
let semilla = 12345; const azar = () => { semilla = (semilla * 1103515245 + 12345) & 0x7fffffff; return semilla / 0x7fffffff; };

// intermediario: cada trozo sale "ida" ms después, en orden; una pérdida atrasa ese trozo y los siguientes
function intermediario() {
  const tubo = (a, b) => { const fila = []; let libre = 0;
    const suelta = () => { while (fila.length && fila[0][0] <= performance.now() + 0.5) { const d = fila.shift()[1]; if (b.writable) b.write(d); } if (fila.length) setTimeout(suelta, Math.max(1, fila[0][0] - performance.now())); };
    a.on('data', d => {
      let sale = performance.now() + red.ida; paquetes++;
      if (red.perdida && azar() < red.perdida) { perdidos++; sale += IDA_VUELTA + REENVIO; }
      libre = Math.max(libre, sale); fila.push([libre, d]); if (fila.length === 1) setTimeout(suelta, Math.max(1, libre - performance.now())); }); // una sola fila: TCP nunca entrega desordenado
    a.on('close', () => b.destroy()); a.on('error', () => {}); };
  return net.createServer(c => { const s = net.connect(PORT, '127.0.0.1'); c.setNoDelay(true); s.setNoDelay(true); tubo(c, s); tubo(s, c); }).listen(MALA);
}

async function abrir(b, boton, vocacion) {
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${MALA}/?vocacion`, { timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 });
  await p.selectOption('#qual', 'bajo').catch(() => {}); await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); });
  await p.click(boton); if (boton === '#redUnirse') { await p.fill('#redIp', ''); await p.type('#redIp', `127.0.0.1:${MALA}`); }
  if (vocacion === 'cantante') await p.click('#eligeLista .artista'); await p.click('#elige .' + vocacion); await p.click('#eligeEntrar');
  await p.waitForFunction(() => enRed, null, { timeout: 30000 });
  if (boton === '#redCrear') { p.invita = await p.evaluate(() => [...document.querySelectorAll('#invitaLista code')].map(c => c.textContent)); await p.click('#invitaCerrar'); }
  return p;
}

(async () => {
  [PORT, MALA] = await puertosLibres(2, 10);
  const srv = vigilar(spawn(process.execPath, [path.join(ROOT, 'server.js')], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), SIN_ENEMIGOS: '1' }), stdio: 'ignore' }), PORT);
  const tubo = intermediario(); let b;
  try {
    for (let i = 0; i < 50; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) break; } catch (e) {} await wait(200); }
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const A = await abrir(b, '#redCrear', 'atleta'), B = await abrir(b, '#redUnirse', 'cantante');
    await B.waitForFunction(() => [...otros.values()].some(o => o.K.player.visible), null, { timeout: 10000 });
    await A.waitForFunction(() => [...otros.values()].some(o => o.K.player.visible), null, { timeout: 10000 });
    prueba('entran', /2\/6/.test(await A.textContent('#redInfo')) && /Atleta/.test(await B.textContent('#redInfo')) && await A.evaluate(() => CUERPO.voc === 'atleta' && [...otros.values()][0].K.voc === 'cantante') && A.invita.every(u => /^http:\/\/[\d.]+:\d+\/\?sala=[A-Z2-9]{4}$/.test(u)), { invitaciones: A.invita.length, info: (await B.textContent('#redInfo')).split('\n') });
    await wait(2500); red = { ida: IDA_VUELTA / 2, perdida: PERDIDA }; await wait(1500);
    await Promise.all([A, B].map(p => p.evaluate(() => {
      const m = red.med; Object.assign(m, { correcciones: 0, maxima: 0, suma: 0, mensajes: 0 });
      // registro por cuadro: mi posición, cómo veo al otro y cuándo respondió mi personaje a la tecla
      const R = window.__R = { yo: [], otro: [], resp: [], largos: 0 }; let antes = performance.now(), tecla = 0;
      addEventListener('keydown', e => { if (e.code === 'KeyW' && !e.repeat) tecla = performance.now(); });
      const f = () => { const t = performance.now(), o = [...otros.values()][0]; if (t - antes > 100) R.largos++; antes = t;
        if (tecla && Math.hypot(st.vx, st.vz) > 0.2) { R.resp.push(t - tecla); tecla = 0; }
        R.yo.push([t, st.x, st.y, st.z]); if (o && o.s.sigilo) R.sigilo = true; if (o && o.s.camina) R.camina = true; if (o) R.otro.push([t, o.pos.x, o.pos.y, o.pos.z]); requestAnimationFrame(f); }; requestAnimationFrame(f);
    })));
    const t0 = Date.now(), p0 = [paquetes, perdidos];
    // 14 s de juego real con el teclado: correr, esprintar, saltar, deslizarse y cambiar de rumbo, cada uno por su lado
    const jugar = async (p, lado) => { const k = p.keyboard;
      for (let v = 0; v < 4; v++) {
        await k.down('KeyW'); await wait(700); await k.down('ShiftLeft'); await wait(500); await k.press('Space', { delay: 120 }); await wait(700);
        await k.down(lado); await wait(350); await k.up(lado); await k.down('KeyC'); await wait(250); await k.up('KeyC'); await k.up('ShiftLeft');
        await k.up('KeyW'); await k.press('KeyZ'); await k.down('KeyS'); await wait(300); await k.press('KeyZ'); await wait(300); await k.press('KeyZ'); await k.up('KeyS'); await wait(450);
      } };
    await Promise.all([jugar(A, 'KeyD'), jugar(B, 'KeyA')]);
    await A.screenshot({ path: path.join(OUT, 'red-a.png') }); await B.screenshot({ path: path.join(OUT, 'red-b.png') });
    await wait(1800);
    const d = await Promise.all([A, B].map(p => p.evaluate(() => ({ med: red.med, R: window.__R, x: st.x, y: st.y, z: st.z, otro: [...otros.values()][0].pos, pend: red.pend.length, atraso: [...otros.values()][0].atraso }))));
    const r2 = v => +v.toFixed(3), camino = l => l.slice(1).reduce((s, q, i) => s + Math.hypot(q[1] - l[i][1], q[3] - l[i][3]), 0);
    prueba('conexionMala', perdidos > p0[1], { segundos: (Date.now() - t0) / 1000, idaVueltaMs: IDA_VUELTA, paquetes: paquetes - p0[0], perdidos: perdidos - p0[1], tardanzaServidorMs: d.map(x => Math.round(x.med.ida)) });
    for (const [n, x, otro] of [['A', d[0], d[1]], ['B', d[1], d[0]]]) {
      const resp = x.R.resp.map(Math.round), peor = Math.max(...resp), m = x.med;
      prueba('respondeAlInstante' + n, resp.length >= 3 && resp.sort((a, b) => a - b)[resp.length >> 1] < 60, { ms: resp, peor, ojo: 'incluye esperar al siguiente cuadro' });
      prueba('correcciones' + n, m.maxima < 0.5 && m.correcciones < m.mensajes * 0.05, { estados: m.mensajes, corregidos: m.correcciones, mayorMetros: r2(m.maxima), promedioMetros: r2(m.correcciones ? m.suma / m.correcciones : 0) });
      prueba('sigiloDelOtro' + n, x.R.sigilo === true && x.R.camina === true, {});
      // cuánto se mueve el otro en mi pantalla, el mayor salto entre dos cuadros y si al final está donde él cree
      let salto = 0, bruscos = 0; const o = x.R.otro; for (let i = 1; i < o.length; i++) { const dt = (o[i][0] - o[i - 1][0]) / 1000; if (dt < 0.05) { const m = Math.hypot(o[i][1] - o[i - 1][1], o[i][3] - o[i - 1][3]); salto = Math.max(salto, m); if (m > 0.6) bruscos++; } }
      const real = camino(otro.R.yo), veo = camino(o), fin = Math.hypot(x.otro.x - otro.x, x.otro.y - otro.y, x.otro.z - otro.z);
      prueba('veAlOtro' + n, veo > 15 && Math.abs(veo - real) < real * 0.03 && salto < 1 && bruscos <= 3 && fin < 0.05, { caminoReal: r2(real), caminoVisto: r2(veo), mayorSaltoEntreCuadros: r2(salto), saltosBruscos: bruscos, cuadros: o.length, atraso: r2(x.atraso), diferenciaAlFinal: r2(fin) });
    }
    // y cuando sí hay diferencia: se lo corre 40 cm a propósito mientras camina. Debe volver a coincidir sin que se note un tirón en pantalla
    await A.keyboard.down('KeyS'); await wait(500);
    const corre = await A.evaluate(async () => { const m = red.med, n = m.correcciones; m.maxima = 0; let antes = null, tiron = 0; const fin = performance.now() + 900; st.x += 0.4; PS.x += 0.4; red.err.x -= 0.4;
      while (performance.now() < fin) { await new Promise(r => requestAnimationFrame(r)); if (antes && last - antes[0] < 40) tiron = Math.max(tiron, Math.abs(IP.x - antes[1])); antes = [last, IP.x]; }
      return { veces: m.correcciones - n, metros: m.maxima, tiron, falta: Math.abs(red.err.x) }; });
    await A.keyboard.up('KeyS');
    prueba('corrigeSuave', corre.veces >= 1 && corre.metros > 0.3 && corre.metros < 0.6 && corre.tiron < 0.3 && corre.falta < 0.01, Object.fromEntries(Object.entries(corre).map(([k, v]) => [k, r2(v)])));
    // corte de 1,5 s mientras corre: al volver la conexión los dos coinciden otra vez
    await A.keyboard.down('KeyW'); red.ida = 1500; await wait(200); red.ida = IDA_VUELTA / 2; await wait(2200); await A.keyboard.up('KeyW'); await wait(1500);
    // sinConfirmar: el mínimo durante 1 s, porque en cualquier instante puede haber además una pérdida nueva en camino
    const trasCorte = await Promise.all([A.evaluate(async () => { let p = 1e9; for (let i = 0; i < 40; i++) { p = Math.min(p, red.pend.length); await new Promise(r => setTimeout(r, 25)); } return [st.x, st.z, p, red.caida]; }), B.evaluate(() => { const o = [...otros.values()][0].pos; return [o.x, o.z]; })]);
    const lejosCorte = Math.hypot(trasCorte[0][0] - trasCorte[1][0], trasCorte[0][1] - trasCorte[1][1]);
    prueba('corte', lejosCorte < 0.05 && trasCorte[0][2] < 40 && !trasCorte[0][3], { diferencia: r2(lejosCorte), sinConfirmar: trasCorte[0][2] });
    // ascensor de la torre médica: lo valida el servidor y el otro lo ve arriba
    await A.evaluate(() => { red.med.maxima = 0; });
    const subida = await B.evaluate(async () => { const n = USE.findIndex(u => /PLANTA BAJA/.test(u.txt)) + 1; red.usar = n; await new Promise(r => setTimeout(r, 900)); return st.y; }); // lejos del ascensor: el servidor no lo deja
    prueba('ascensorDeLejos', subida < 3, { altura: r2(subida) });
    const solo = await B.evaluate(() => [localStorage.getItem('cv_gs_v1'), (saveSession(), localStorage.getItem('cv_gs_v1')), enemies.length]);
    prueba('noPisaPartidaSolo', solo[0] === solo[1] && solo[2] === 0, { enemigos: solo[2] });
    await B.goto('about:blank'); await A.waitForFunction(() => otros.size === 0, null, { timeout: 5000 }).catch(() => {});
    prueba('salida', await A.evaluate(() => otros.size === 0 && /1\/6/.test(document.getElementById('redInfo').textContent)), {});
    const errores = [...A.errs]; // lo de después es el navegador contando que no pudo volver a un servidor apagado
    srv.kill(); await A.waitForFunction(() => !document.getElementById('redCaida').hidden, null, { timeout: 8000 }).catch(() => {});
    prueba('caidaDelAnfitrion', await A.evaluate(() => !document.getElementById('redCaida').hidden), {});
    prueba('sinErrores', !errores.length && !B.errs.length, { A: errores.slice(0, 4), B: B.errs.slice(0, 4) });
  } catch (e) { fallas++; console.log('✗ red2: ' + e.stack); }
  finally { if (b) await b.close(); srv.kill(); tubo.close(); }
  console.log(fallas ? `${fallas} prueba(s) de red con navegadores fallaron` : 'partida en red con dos navegadores OK · fotos en tests/out/regresion');
  process.exit(fallas ? 1 : 0);
})();
