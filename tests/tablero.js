// Tablero de misiones de PM-01 (js/juego/tablero.js) en Node y con el mapa real.
// Uso: node tests/tablero.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} ${nombre}${r.ok ? '' : ' ' + JSON.stringify(r)}`); };
evaluar(`
  redServidor(); var nombreDe = c => Object.keys(c).join(); var W, J, A;
  var sala = (n = 1) => { W = redMundoNuevo(); A = W.alijo; J = Array.from({ length: n }, (_, i) => Object.assign(crearJugador(i + 1), { sala: { mundo: W, jugadores: J }, usos: [], golpes: [], ciclo: [0, 0, 0, 0, 0], arm: armNueva() })); for (const j of J) Object.assign(j.st, { x: TAB_.x, y: TAB_.y, z: TAB_.z, pm: true }); };
  var L = () => tableroLista(A, W.mis), de = id => L().find(q => q.id === id), sigue = () => tableroSigue(A, L())?.id;
  var elige = (j, id) => { W.mis.ev.length = 0; j.usos.push(['tablero', 'sigue', id]); redPasoCiclo(W, J, 0.05); return W.mis.ev.filter(e => e[1].t === 'sigue').length; };
`);
// siempre hay una que toca, en el orden de Rubén, y cada estado sabe qué decir
prueba('siempreHayUnaQueToca', `sala(); const r = [], dice = () => L().filter(q => q.estado !== 'hecha').every(q => (q.estado === 'falta' ? q.antes : q.ahora()) && typeof q.paga() === 'string' && !/undefined|NaN/.test(q.ahora() + q.paga() + q.nombre)), ok = []; const v = () => { r.push(sigue()); ok.push(dice()); };
  v(); ok.push(!de('conductor') && !de('z:anden')); r.push(de('z:enfermeria').estado); W.mis.torre.fase = 2; W.mis.torre.vencido = true; v(); ok.push(!de('filtro') && !de('conductor')); W.mis.estanque.fase = 3; v(); ok.push(!de('filtro')); A.gente.push('mecanico'); W.mis.linea.abierta = true; v(); W.mis.linea.fase = 6; W.mis.linea.destino = 'linea'; v(); ok.push(!de('conductor') && tableroVale('filtro') && tableroVale('senal')); W.mis.filtro.fase = 4; W.mis.conductor.abierta = true; v(); ok.push(!!de('z:anden') && !de('senal')); W.mis.conductor.fase = CON_FASE.hecha; W.mis.senal.abierta = true; v(); ok.push(!!de('senal').donde); W.mis.senal.fase = 5; v(); ok.push(de('senal').estado === 'hecha'); A.gente.push('medica'); v();
  A.gente.push('maquinista'); for (const z in ZON_.misiones) { v(); A.abre[z] = 1; if (z === 'taller') A[z] = 1; v(); A[SALAS[z][0]] = 1; A.abre[z] = 2; if (z !== 'taller') v(); A[SALAS[z][0]] = 2; } v(); for (const o in OFI_) A.enc[o] = OFI_[o].encargos.length; v(); A.pend = PEN_.lista.map(q => q.id); v();
  const e = 'r:medica,falta,estanque,r:mecanico,linea,filtro,conductor,senal,r:medica,z:enfermeria,' + ['enfermeria', 'taller', 'anden'].flatMap(z => ['z:' + z, 'z:' + z, ...(z === 'taller' ? [] : ['z:' + z])]) + ',e:medica,pend,'; return { ok: r.join() === e && ok.every(Boolean), r: r.join(), ok2: ok.join() };`);
prueba('eligeYLaZonaQuedaAceptada', `sala(2); A.gente.push('medica'); const a = elige(J[1], 'estanque'), s = sigue(), b = elige(J[0], 'z:enfermeria'), m = W.mis.zona.m, c = elige(J[0], 'z:taller'), n = elige(J[0], 'conductor'), v = elige(J[0], 'no'), w = elige(J[0], { a: 1 }); return { ok: a === 1 && s === 'estanque' && b === 1 && m === 'enfermeria:0' && de('z:enfermeria').estado === 'va' && !c && !n && !v && !w && A.sigue === 'z:enfermeria', a, s, b, m, c, n, v, w };`);
prueba('soloAlLado', `sala(); J[0].st.x += 9; const a = elige(J[0], 'torre'); J[0].st.x -= 9; J[0].st.pm = false; const b = elige(J[0], 'torre'); J[0].st.pm = true; J[0].st.inmovil = true; const c = elige(J[0], 'torre'); return { ok: !a && !b && !c && !A.sigue, a, b, c };`);
// se guarda con el alijo, no acepta cualquier cosa, y si la elegida se cumple toca la que sigue
prueba('seGuarda', `sala(); const g = s => alijoNuevo({ stock: {}, sigue: s }).sigue, r = [g('estanque'), g('r:medica'), g('z:__proto__'), g('x:medica'), g(7), g(undefined)]; A.sigue = 'torre'; W.mis.torre.fase = 2; W.mis.torre.vencido = true; r.push(sigue()); return { ok: JSON.stringify(r) === JSON.stringify(['estanque', 'r:medica', undefined, undefined, undefined, undefined, 'estanque']), r };`);
// parado al borde del mando: no tapa el paso y se llega a usarlo
prueba('sePuedeLlegar', `const t = TAB_, b = PMR.cajas.filter(b => b.x1 > t.x - 0.35 && b.x0 < t.x + 0.35 && b.z1 > t.z - 0.35 && b.z0 < t.z + 0.35 && b.y1 > t.y + 0.4 && b.y0 < t.y + 1.7), T = PMR.cajas.some(b => Math.abs((b.x0 + b.x1) / 2 - t.pie.x) < 0.01 && Math.abs((b.z0 + b.z1) / 2 - t.pie.z) < 0.01); return { ok: !b.length && T, b, T };`);
// a la vista: lo que se puede hacer y una sola de las que faltan; la Cámara de Bombeo espera a la torre, salvo que ya la hayan elegido
prueba('noTodasDeGolpe', `sala(); const T = L(), M = tableroMuestra(A, T), ids = M.map(q => q.id); A.sigue = 'estanque'; const e = tableroMuestra(A, L()).some(q => q.id === 'estanque'); A.sigue = ''; return { ok: M.length <= 6 && M.length < T.length && M.filter(q => q.estado === 'falta').length === 1 && ids.includes('r:medica') && !ids.includes('estanque') && e, todas: T.length, ids, e };`);
console.log(fallas ? `${fallas} prueba(s) del tablero fallaron` : 'tablero OK');
process.exit(fallas ? 1 : 0);
