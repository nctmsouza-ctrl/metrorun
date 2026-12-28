// Las misiones largas en dos salidas (js/juego/tramos.js) en Node y con el mapa real: dónde se parte cada una, qué se dice, que lo hecho sobreviva a cerrar el juego, y la llave para deshacerlo.
// Uso: node tests/tramos.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = 'real';
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} tramos.${nombre} ${JSON.stringify(r)}`); };
evaluar(`
  redServidor(); var W, M;
  var nuevo = () => { tramoNuevo(); W = redMundoNuevo(); M = W.mis; };
  // cómo está cada misión justo antes y justo después de su primera mitad, y con la segunda empezada
  var CASOS = {
    estanque: { antes: () => { M.estanque = nuevoEstanque(); }, corte: () => { M.estanque.fase = 1; }, despues: () => { M.estanque.fase = 4; }, abre: () => { M.estanque = nuevoEstanque(JSON.parse(JSON.stringify(estanqueGuardado(M.estanque)))); } },
    conductor: { antes: () => { M.conductor = nuevoConductor({ abierta: true, bo: 4 }); }, corte: () => { M.conductor.fase = CON_FASE.refugio; }, despues: () => { M.conductor.derr = [1]; }, abre: () => { M.conductor = nuevoConductor(JSON.parse(JSON.stringify(conGuardado(M.conductor)))); } },
    senal: { antes: () => { M.senal = nuevaSenal({}); M.senal.abierta = true; }, corte: () => { M.senal.fase = SEN_F.sube; M.senal.ani = 1; }, despues: () => { M.senal.fase = SEN_F.conecta; }, abre: () => { M.senal = nuevaSenal(JSON.parse(JSON.stringify(senGuardado(M.senal)))); } } };
  var DONDE = { estanque: TAB_EV, senal: SEN_.portal }, ALLA_ = { x: 900, z: 900, y: 0 };
  var ahi = id => id === 'conductor' ? { x: conX(2), y: 0.05, z: conZ(3) } : { x: DONDE[id].x + 5, y: 0, z: DONDE[id].z };
  var ve = id => tableroLista(W.alijo, M).find(q => q.id === id) || (id === 'conductor' ? tabConductor(W.alijo, M) : id === 'senal' ? tabSenal(M) : tabEstanque(W.alijo, M));
  var paso = (s, pm) => tramoPaso(M, DONDE, s, pm);
`);
for (const id of ['estanque', 'conductor', 'senal']) prueba(id, `nuevo(); const C = CASOS['${id}'], id = '${id}', r = [], a = ahi(id), P = tabPm(); C.antes(); r.push(paso(a, false), /salida 1 de 2$/.test(ve(id).nombre), /Avance guardado/.test(ve(id).ahora()));
  C.corte(); r.push(paso(a, false), /salida 1 de 2$/.test(ve(id).nombre), /Avance guardado/.test(ve(id).ahora()), Math.hypot(ve(id).donde.x - P.x, ve(id).donde.z - P.z) < 1, tramoCierre(M)?.length === 2);
  r.push(paso(ALLA_, true) === id, /salida 2 de 2$/.test(ve(id).nombre), /Avance guardado/.test(ve(id).ahora()), tramoCierre(M));
  r.push(paso(a, false), /salida 2 de 2$/.test(ve(id).nombre)); // al volver al lugar no se ofrece de nuevo
  // cerrar y abrir el juego con la primera hecha: parte en la segunda, y con lo mismo que quedaba por hacer
  const orden = ve(id).ahora(); C.abre(); tramoNuevo(); paso(P, true); r.push(ve(id).ahora() === orden, /salida 2 de 2$/.test(ve(id).nombre));
  return { ok: JSON.stringify(r) === JSON.stringify(['', true, false, '', true, true, true, true, true, true, false, null, '', true, true, true]), r };`);
prueba('seguirDeLargo', `const mal = []; for (const id in CASOS) { nuevo(); const C = CASOS[id]; C.antes(); paso(ahi(id), false); C.corte(); paso(ahi(id), false); C.despues(); if (paso(ahi(id), false) || /Avance guardado/.test(ve(id).ahora()) || !/salida 2 de 2$/.test(ve(id).nombre) || paso(tabPm(), true)) mal.push(id); } return { ok: !mal.length, mal };`);
prueba('soloLasLargas', `nuevo(); const L = tableroLista(W.alijo, M).filter(q => / de 2$/.test(q.nombre)).map(q => q.id), F = [tabTorre(W.alijo, M), tabFiltro(M), tabLinea(W.alijo, M)].filter(q => / de 2$/.test(q.nombre)); return { ok: L.every(id => CASOS[id]) && !F.length, L };`);
prueba('laLlaveLoDeshace', `const mal = []; TRM_.on = false; for (const id in CASOS) { nuevo(); CASOS[id].antes(); const a = ve(id).nombre; CASOS[id].corte(); paso(ahi(id), false); if (/ de 2$/.test(a + '|' + ve(id).nombre) || / de 2$/.test(a) || /Avance guardado/.test(ve(id).ahora()) || tramoCierre(M)) mal.push(id); } TRM_.on = true; return { ok: !mal.length, mal };`);
console.log(fallas ? `${fallas} prueba(s) de tramos fallaron` : 'tramos OK'); process.exit(fallas ? 1 : 0);
