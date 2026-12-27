// El voto de la luz y la enfermería en red, con dos navegadores, el servidor real y el Maipú real; y la primera hora jugando sin servidor: orden de Rubén, notas, voto y guardado.
// Uso: node tests/red-primera-hora.js   (parte de npm run red). No saca fotos. Las reglas se prueban en tests/primera-hora.js.
process.env.MAPA_PRUEBA = 'real';
const { chromium } = require('playwright');
const { puertosLibres } = require('./puertos');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fallas = 0, paso = '';
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} redluz.${n} ${JSON.stringify(d)}`); };
const hasta = async (n, f, t = 20000) => { paso = n; const fin = Date.now() + t; while (!await f()) { if (Date.now() > fin) throw new Error('no llegó: ' + n); await wait(50); } };
async function pagina(b, url) {
  const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'commit', timeout: 120000 }); await p.waitForFunction(() => window.__cv, null, { timeout: 90000 }); await p.evaluate(() => { for (const q of Object.values(OFI_)) q.ronda = null; }); // quietos en su puesto: aquí se prueba el trato, no la ronda (tests/cuerpos-pm.js)
  await p.evaluate(() => { setQuality('bajo'); setRes(480, 270); window._toasts = []; const f = toast; toast = (t, ...a) => { _toasts.push(t); return f(t, ...a); }; const g = radio; radio = (t, ...a) => { _toasts.push(t); return g(t, ...a); }; });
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
  const [PORT] = await puertosLibres(1, 31); process.env.PORT = String(PORT); process.env.SIN_ENEMIGOS = '1';
  const { partidas } = require('../server'); let b;
  try {
    await wait(300);
    b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const url = `http://127.0.0.1:${PORT}/`, [A, B, C] = await Promise.all(['?vocacion&prueba=real&intro=no', '?vocacion&prueba=real&intro=no', '?solo&prueba=real&intro=no'].map(q => pagina(b, url + q))); // cargan a la vez
    await entra(A, url, '#redCrear'); await entra(B, url, '#redUnirse');
    const sala = [...partidas.salas.values()][0], [ja, jb] = sala.jugadores, w = sala.mundo, t = w.mis.torre;
    const va = (j, x, y, z, pm = false) => { j.cola.length = 0; Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, pm, hp: 1e5 }); };
    const xp = j => j.prog.lvl * 1e6 + j.prog.xp, x0 = [xp(ja), xp(jb)];

    // ---- la torre ya está ganada: los dos ven la cajita, B vota la avenida, A la torre, empatan y decide el anfitrión (A)
    const T = await A.evaluate(() => AVZ.C.tablero), E = await A.evaluate(() => CONFIG.enfermeria), LUZ = 'LUZ A LA TORRE', cajita = p => p.evaluate(() => votoEl.hidden ? '' : votoEl.textContent);
    t.fase = 2; t.vencido = true; va(ja, T.x, 0.17, T.z); va(jb, T.x, 0.17, T.z); const oscura = await A.evaluate(() => !pmLuz());
    for (const p of [A, B]) await hasta('cajita', async () => !!(await cajita(p)) && await p.evaluate(l => !!useCur && useCur.txt.startsWith(l), LUZ));
    await B.evaluate(() => redUsarTecla(-1)); await hasta('voto de B', () => t.votos.size === 1);
    await hasta('A ve la cuenta', async () => { const c = await cajita(A); return /AVENIDA · 1/.test(c) && /VOTARON 1 DE 2/.test(c); }); const antes = t.luz;
    await A.evaluate(() => { ciclo.aire.cartucho.seg = 60; doUse(); }); await hasta('luz', async () => t.luz === 'torre' && await A.evaluate(() => AVZ.a.luz) === 'torre' && await B.evaluate(() => AVZ.a.luz) === 'torre');
    await hasta('se cierra', async () => !(await cajita(A)) && !(await cajita(B))); await hasta('el filtro se llena', () => A.evaluate(() => ciclo.aire.cartucho.seg > 100));
    prueba('voto', antes === '' && await dijo(B, 'LUZ A LA TORRE'), { antes, luz: t.luz });
    // ---- B baja a PM-01: la enfermería se enciende para todos
    va(jb, E.x + 1, -6.8, E.z - 1, true); await hasta('enciende', () => t.enf === true); await hasta('queda', () => B.evaluate(() => AVZ.a.enf && LUZV.prende <= 0 && LUZV.va === true));
    await hasta('Rubén la ve', () => dijo(B, 'toda la mugre')); prueba('enfermeria', oscura && await A.evaluate(() => pmLuz()) && await dijo(B, 'toda la mugre'), { oscura });
    await hasta('se guarda', () => A.evaluate(() => { avanzadasGuardar(); const g = redGuardado().torre; return !!g && g.luz === 'torre' && g.enf === true; }));
    prueba('sinErrores', !A.errs.length && !B.errs.length && partidas.salas.size === 1, { A: A.errs.slice(0, 4), B: B.errs.slice(0, 4) }); await A.close(); await B.close();

    // ---- sin servidor: Rubén pide a Catalina, y la torre solo cuando ella llega; el voto por la avenida prende los focos de noche
    await C.click('#irSolo'); await C.click('#eligeEntrar'); await C.waitForFunction(() => started && AVZ.on, null, { timeout: 60000 }); const R = {};
    Object.assign(R, await C.evaluate(() => {
      const r = {}, vacia = () => { RADIO.cola.length = 0; radioAbrir(null); }, voces = () => [RADIO.va, ...RADIO.cola].filter(Boolean).map(m => m.voz).join(), D = RUBEN_RADIO.dichas; vacia(); D.clear();
      r.base = rubenCampana() + ':' + rubenEmpezo(); rubenAsigna(); r.primero = voces(); vacia(); rubenAsigna(); r.noRepite = voces();
      D.clear(); AVZ.a.hechos.x = true; rubenAsigna(); r.directo = voces(); delete AVZ.a.hechos.x; vacia();
      D.clear(); ciclo.alijo.gente.push('medica'); rescSuceso; rubenAsigna(); r.conElla = voces(); vacia(); D.clear(); AVZ.a.fase = 1; rubenAsigna(); r.conMotor = voces(); AVZ.a.fase = 0; vacia();
      introTablero(); r.notas = INT.g.tabNotas; AVZ.a.fase = 2; AVZ.a.vencido = true; D.clear(); introNotas(); r.tachada = INT.g.tabNotas; introCredencial(); introCredencial(); r.lee = [RADIO.va, ...RADIO.cola].filter(Boolean).map(m => m.texto).join(' | '); vacia();
      D.clear(); rubenTorreLista(); r.gana = voces(); vacia(); return r;
    }));
    await C.evaluate(T => { ponerEn(st, T.x, 0.17, T.z, 0); st.hp = 1e5; }, T); await hasta('solo: cajita', async () => /UNA SOLA VEZ/.test(await cajita(C)) && await C.evaluate(() => !!useCur && !!useCur.alt)); await C.evaluate(() => useCur.alt());
    await hasta('solo: avenida', () => C.evaluate(() => AVZ.a.luz === 'avenida' && GS.load().avanzadas[AVZ.C.guarda || 'torre'].luz === 'avenida')); await hasta('solo: ahora sí, que vuelvan', () => dijo(C, 'llega hasta la casa'));
    const noche = await C.evaluate(async () => { const F = LUZV.foco, a = !!F && F.g.visible; const en = CICLO.en; CICLO.en = (...x) => ({ ...en(...x), noche: 1 }); luzAvenida(); const n = F.L.every(l => !l.off); CICLO.en = (...x) => ({ ...en(...x), noche: 0 }); luzAvenida(); const d = F.L.every(l => l.off); CICLO.en = en; return [a, n, d, AVZ.p.emer.visible, AVZ.p.tubos.count, AVZ_LUZ.g.off, AVZ_LUZ.t.off]; });
    await C.evaluate(() => escenas.go('metro-pm01', { zone: 'base', instant: true })); await C.evaluate(E => ponerEn(st, E.x + 1, st.y, E.z - 1, 0), E);
    await hasta('solo: enciende', () => C.evaluate(() => AVZ.a.enf === true)); await hasta('solo: frase', () => dijo(C, 'toda la mugre'));  await hasta('solo: sigue Agua', () => C.evaluate(() => RUBEN_RADIO.dichas.has('asigna_bombeo')));
    // mientras habla de la cuadrilla, no muestra el tablero ni asigna: se perdía la orden si uno ya traía el traje puesto
    prueba('esperaATerminarDeHablar', ...await C.evaluate(() => { const D = RUBEN_RADIO.dichas, calla = () => { RADIO.cola.length = 0; radioAbrir(null); }, pasa = () => { for (let i = 0; i < 12; i++) updTablero(0.5); return D.has('tablero'); }, r = []; paused = false; delete ciclo.alijo.sigue; INT.p.fase = INT_F.hecha; D.delete('tablero'); calla(); INT.lleg = 5; r.push(pasa()); INT.lleg = INT_LLEGA_FIN; radio('x', 'x', '#fff', 'RUBÉN'); r.push(pasa()); calla(); r.push(pasa()); return [r.join() === 'false,false,true', r]; }));
    prueba('soloLaPrimeraHora', R.primero === 'asigna_catalina' && !R.noRepite && R.directo === 'asigna_torre' && R.conElla === 'asigna_torre' && !R.conMotor && R.gana === 'torre_lista,voto_luz' && R.notas !== R.tachada && /llave del fondo la ando trayendo yo/.test(R.lee) && noche.join() === 'true,true,true,true,0,true,false', { R, noche });
    // ---- ?mision=voto: parte en el tablero con la torre ganada y no toca lo guardado
    await C.evaluate(() => localStorage.setItem('cv_gs_v1', '{"v":1,"marca":7}')); await C.goto(url + '?solo&prueba=real&mision=voto', { waitUntil: 'commit', timeout: 120000 }); await C.waitForFunction(() => window.__cv, null, { timeout: 90000 });
    await C.evaluate(() => { localStorage.setItem('cv_gs_v1', '{"v":1,"marca":7}'); setQuality('bajo'); setRes(480, 270); }); await C.click('#irSolo'); await C.click('#eligeEntrar'); await C.waitForFunction(() => started, null, { timeout: 60000 });
    await hasta('prueba: cajita', async () => !!(await cajita(C)) && await C.evaluate(() => !!useCur && !!useCur.alt)); await C.evaluate(() => doUse()); await hasta('prueba: luz', () => C.evaluate(() => AVZ.a.luz === 'torre'));
    // la sala del generador se ilumina del lado del tablero, y el mensaje de la victoria no repite la vocación
    const conLuz = await C.evaluate(() => { const C = AVZ.C, l = AVZ_LUZ.g; return [!l.off, l.z > C.tablero.z, l.k === C.luzGana, AVZ_LUZ.t.off, avzTextoGanada({ autores: { arriba: 'medica', adentro: 'medica' } })]; });
    prueba('salaConLuz', conLuz.join() === 'true,true,true,true,La Torre es tuya. Arriba hay una caja.', { conLuz });
    prueba('directo', await C.evaluate(() => localStorage.getItem('cv_gs_v1') === '{"v":1,"marca":7}'), {});
    prueba('sinServidor', !C.errs.length, { errs: C.errs.slice(0, 4) });
  } catch (e) { fallas++; if (b) for (const p of b.contexts().flatMap(c => c.pages())) console.log(JSON.stringify(await p.evaluate(() => ({ toasts: window._toasts?.slice(-5), pos: [st.x, st.y, st.z], pm: st.pm, escena: escenas.current, usa: useCur && useCur.txt, luz: AVZ.a.luz, enf: AVZ.a.enf }))), p.errs.slice(0, 4)); console.log('✗ redluz en "' + paso + '":', e.stack); }
  if (b) await b.close();
  console.log(fallas ? `${fallas} prueba(s) de la luz en red fallaron` : 'luz en red OK'); process.exit(fallas ? 1 : 0);
})();
