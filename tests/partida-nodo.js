// Una partida entera en Node con el mapa real, para las pruebas que la recorren (campana.js, morir.js): abrir, guardar y cargar, poner a la gente, usar cosas y dejar pasar el tiempo.
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
const redGuardado = require('fs').readFileSync(require('path').join(__dirname, '../js/core/red.js'), 'utf8').match(/^function redGuardado\(\)\{[^]*?\n\}/m)[0]; // lo que manda el navegador al abrir una partida: red.js no se carga en Node
const N = +process.argv[2] || 1;
evaluar(`
  ${redGuardado}
  redServidor(); RUT.ms = 1e9; while (!besSueloPaso(50));
  { const c = msMer(40, 20); for (const u of DUS) if ([PAJARITOS.u, PT.u, ...PAJARITOS.u2].includes(u) || duDist(u, c[0], c[1]) < 30) { u.st = 1; AQQ.push(u); } while (AQQ.length && stepDU(AQQ[0], performance.now(), 1e5)) AQQ.shift(); }
  var W, J, LOG = [];
  var mundo = f => redEnMundo(W, J, f), M = () => W.mis;
  var abre = g => { simSemilla(7); W = redMundoNuevo(g); W.mis.calle.off = true; const antes = J; J = []; for (let i = 0; i < ${N}; i++) { const j = crearJugador(i + 1); Object.assign(j, { sala: { mundo: W, jugadores: J }, vocacion: 'ingeniero', nombre: 'J' + (i + 1), usos: [], golpes: [], cola: [], tiros: [], zonas: [], zonasVistas: new Set(), vistos: new Map(), ruido: 0, caidas: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: armGuardado() }); j.prog.voc = 'ingeniero'; if (antes) j.prog = antes[i].prog; J.push(j); en(j, 0, 0.2, 0); } W.jugadores = J; W.sala = { jugadores: J }; pasa(0.3); };
  // lo que queda escrito en el disco del que juega, y lo que de ahí manda para abrir la partida otra vez
  var guarda = () => { const m = M(), g = JSON.stringify({ avanzadas: { [AVZ_.torre.guarda || 'torre']: avanzadaGuardada(m.torre) }, estanque: estanqueGuardado(m.estanque), conductor: conGuardado(m.conductor), filtro: filGuardado(m.filtro), linea: linGuardado(m.linea), senal: senGuardado(m.senal), resc: rescGuardado(m.resc), ciclo: { alijo: { ...W.alijo, cart: [] } } }), l = GS.load; GS.load = () => JSON.parse(g); try { return JSON.parse(JSON.stringify(redGuardado())); } finally { GS.load = l; } };
  var en = (j, x, y, z) => Object.assign(j.st, { x, y, z, vx: 0, vy: 0, vz: 0, hp: 1e6, invuln: 1e9, inmovil: false, pm: y < -6, onGround: true });
  var va = (x, y, z) => { for (const j of J) en(j, x, y, z); }, vaA = (q, y = q.y ?? 0.17) => va(q.x, y, q.z);
  var usa = (mis, que, d, j = J[0]) => j.usos.push(d === undefined ? [mis, que] : [mis, que, d]);
  var todos = (mis, que, d) => { for (const j of J) usa(mis, que, d, j); };
  var pasa = (s, cada) => { const L = []; for (let t = 0; t < s; t += 0.05) { if (cada && cada(L) === false) break; for (const j of J) { j.st.hp = 1e6; j.st.agT = 0; } misionesPoner(W, 0.05); redPasoEnemigos(W, J, 0.05); redPasoMisiones(W, J, 0.05); for (const e of M().ev.splice(0)) L.push(e[0] + '.' + e[1].t); } LOG.push(...L); return L; };
  var juega = mis => { pasa(0.1); const m = M()[mis], w = m.trabajos.get(J[0].id); if (!w) return false; w.juego.t = 5; usa(mis, 'fin', 1); pasa(0.15); return !m.trabajos.has(J[0].id); };
  var sinNadie = salvo => mundo(() => { for (const e of enemies.slice()) if (e !== salvo && !e.jx && !e.ari && !e.aho && !e.sud && !e.ten && !e.hu) removeEnemy(e); });
  // qué dice el tablero: la que toca, las de la campaña que se pueden y las cacerías abiertas
  var CAMP = ['torre', 'estanque', 'linea', 'filtro', 'conductor', 'senal'];
  var tab = () => { MISR.torre = M().torre; const h = W.hora; W.hora = 0; const L = mundo(() => tableroLista(W.alijo, M())), s = tableroSigue(W.alijo, L); W.hora = h; return { toca: s && s.id, dice: s && typeof s.ahora() === 'string' && s.ahora().length > 9, donde: !!s && (!!s.donde || s.id[0] === 'r'), campana: CAMP.map(id => { const q = L.find(q => q.id === id); return q ? q.estado : '-'; }).join(), caza: Object.keys(CAZ_.jefes).filter(q => { const D = L.find(x => x.caza === q); return D.estado === 'hay'; }).join() }; };
  // guarda, carga y compara: el tablero tiene que decir lo mismo antes y después
  var vuelve = () => { va(0, 0.2, 0); pasa(1); const a = tab(); abre(guarda()); const b = tab(); return { igual: JSON.stringify(a) === JSON.stringify(b), ...b, ...(JSON.stringify(a) === JSON.stringify(b) ? {} : { antes: a }) }; };
  var espera = (r, toca, campana, caza) => ({ ok: r.igual && r.toca === toca && r.dice && r.donde && r.campana === campana && r.caza === caza, ...r });
  var rescata = o => { const q = M().resc.q[o], F = RESC_FASE; vaA(q); if (M().resc.r[o]) M().resc.r[o].vista = true; usa('resc', 'habla', o); pasa(0.2); pasa(400, () => { if (q.f !== F.ola) return false; mundo(() => { for (const e of q.ola) if (enemies.includes(e)) removeEnemy(e); }); }); if (q.f === F.adios) { todos('resc', 'adios', 'deja'); pasa(60, () => q.f === F.adios); }
    if (q.f !== F.sigue) return 'quedó en ' + q.f; if (q.de === null) { usa('resc', 'habla', o); pasa(0.1); } Object.assign(q, { x: RESC_PM.x + 1, z: RESC_PM.z + 1, y: 0.2, rastro: [] }); va(RESC_PM.x, 0.2, RESC_PM.z); pasa(3, () => q.f !== F.casa); return hayOficio(W.alijo, o); };
`);
module.exports = { evaluar, N };
