// Qué tiros y golpes acepta el servidor (js/core/red-tiros.js): munición, cargador, cadencia, muros, enemigo atrasado y habilidades. En Node, sin navegador.
// Uso: node tests/tiros.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = '';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (nombre, f) => { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n')[1] }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} ${nombre}${r.ok ? '' : ' ' + JSON.stringify(r)}`); };
evaluar(`
  redServidor(); var W, J, E, paso, real, X = 9000, Z = 9000; // lejos del mapa: ahí no hay más muros que los de la prueba
  var sala = (voc = 'atleta', mun = {}) => { W = redMundoNuevo(); W.camps = []; J = Object.assign(crearJugador(1), { vocacion: voc, usos: [], golpes: [], tiros: [], arm: armNueva(), recibido: 0, ack: 0 }); J.prog.voc = voc; Object.assign(J.st, { x: X, y: 0, z: Z, hp: 100 }); paso = 0; real = 1000;
    E = { id: 7, hp: 1e6, x: X, y: 0, z: Z - 10, r: 0.5, h: 1.8 }; W.enemigos.push(E); anda(1); municionAvisa(J, mun, []); };
  var anda = s => { for (let i = 0; i < Math.round(s * 60); i++) { paso++; real += 1 / 60; J.recibido++; J.ack++; tirosReloj(J, 1, real); redPasoTiros(W, [J], paso, paso % 3 === 0); } };
  var tira = (id, n = 1) => { let k = 0; for (let i = 0; i < n; i++) if (tiroVale(W, J, [id, 0, 0, -1, 1, 10], paso)) k++; return k; };
  var golpe = (id, d = 10, x = E.x, y = 1.2, z = E.z + 0.5) => { golpesLlegan(J, [[E.id, d, 0, -1, 0, 0, 0, x, y, z, id]], paso); anda(0.05); return J.golpes.splice(0).map(g => Math.round(g[1])); };
`);
prueba('sinBalasNoHayTiro', `sala('atleta', { b9: 3 }); const L = []; for (let i = 0; i < 6; i++) { L.push(tira('pistol')); anda(0.3); } return { ok: L.join() === '1,1,1,0,0,0', L };`);
prueba('cargadorYRecarga', `sala('atleta', { b9: 200 }); let a = 0; for (let i = 0; i < 21; i++) { a += tira('pistol'); anda(0.16); } anda(1.3); const b = tira('pistol'); return { ok: a === 16 && b === 1, a, b };`);
prueba('cadencia', `sala('atleta', { b9: 200 }); const de = tira('subfusil', 20); let n = 0; for (let i = 0; i < 60; i++) { anda(1 / 60); n += tira('subfusil', 3); } return { ok: de <= 4 && n >= 10 && n <= 14, de, n };`);
// cada arma, disparada y recargada como en el juego, no pierde ni un tiro
prueba('jugandoNormalNoSePierdeNada', `const mal = []; for (const id in ARMAS) { const a = ARMAS[id], k = tiroMun(id); sala('ingeniero', k ? { [k]: TIR_TOPE[k] } : {}); let n = a.cap || 0, van = 0, t = 0; const N = Math.min(60, k ? TIR_TOPE[k] : 60);
  for (; van < N; van++) { if (a.mun && n <= 0) { const r = a.modo === 'uno' ? 1 : a.cap; anda(a.recarga); n = r; } if (!tira(id)) { mal.push(id + ':' + van); break; } n--; anda(a.cad * Math.min(1, a.cadAfin || 1)); } } return { ok: !mal.length, mal };`);
// un corte de red de 1 s: los mensajes llegan juntos, cada uno con sus comandos
prueba('corteDeRed', `sala('atleta', { b556: 100 }); for (let i = 0; i < 30; i++) { real += 1 / 60; } let k = 0; for (let i = 0; i < 8; i++) { J.recibido += 6; tirosReloj(J, 6, real); k += tira('fusil'); } return { ok: k === 8, k };`);
prueba('municionQueAparece', `sala('atleta', { b9: 0 }); const T = TIR_TOPE.b9, q = J.tir; municionAvisa(J, { b9: T }, []); const a = q.hay.b9; for (let i = 0; i < 5; i++) { q.hay.b9 = 0; municionAvisa(J, { b9: T }, []); } const b = q.hay.b9; anda(6); const c = q.hay.b9; municionAvisa(J, { b9: 10 }, []); municionAvisa(J, { b9: 50 }, []); return { ok: a === T && b < T * 0.35 && c > b && c < T * 0.5 && q.hay.b9 === 50, T, a, b, c, d: q.hay.b9 };`);
prueba('avisoInvalido', `const v = [municionValida({ b9: 5 }), municionValida({ b9: -1 }), municionValida({ b9: 1e9 }), municionValida({ __proto__: 1, nada: 1 }), municionValida([1]), municionValida({ b9: 1.5 }), municionValida(null), municionValida({ molotov: 2 })]; return { ok: v.join() === 'true,false,false,false,false,false,false,true', v };`);
prueba('golpeNecesitaTiro', `sala('atleta', { b9: 50 }); const a = golpe('pistol').length; tira('pistol'); const b = golpe('pistol', 1e9), c = golpe('pistol').length; tira('pistol'); anda(1); const d = golpe('pistol').length; return { ok: !a && b.length === 1 && b[0] < 200 && !c && !d, a, b, c, d };`);
prueba('muroDePorMedio', `sala('atleta', { b9: 50, flechas: 9 }); const r = []; tira('pistol'); r.push(golpe('pistol').length); const m = addBox(X, 0, Z - 5, 6, 4, 0.4, 'b'); anda(0.3); tira('pistol'); r.push(golpe('pistol').length); tira('arco'); r.push(golpe('arco').length); E.x = J.st.x + 1; E.z = Z - 1; anda(1.5); tira('tubo'); r.push(golpe('tubo', 10, E.x, 1.1, E.z).length); m.y0 = m.y1 = -60; E.x = X; E.z = Z - 10; anda(1.5); tira('pistol'); r.push(golpe('pistol').length); return { ok: r.join() === '1,0,0,1,1', r };`);
// un punto inventado delante del muro no sirve si el enemigo no pasó por ahí; donde estaba hace medio segundo, sí
prueba('dondeLoVio', `sala('atleta', { b9: 50 }); tira('pistol'); const a = golpe('pistol', 10, X, 1.2, Z - 4).length; E.x += 6; anda(0.5); tira('pistol'); const b = golpe('pistol', 10, X, 1.2, Z - 9.5).length; anda(1.5); tira('pistol'); const c = golpe('pistol', 10, X, 1.2, Z - 9.5).length; return { ok: !a && b === 1 && !c, a, b, c };`);
prueba('alcance', `sala('atleta', { c12: 9 }); E.z = Z - 60; anda(1.5); tira('recortada'); const a = golpe('recortada').length; tira('tubo'); const b = golpe('tubo').length; return { ok: !a && !b, a, b };`);
prueba('flechaTarda', `sala('atleta', { flechas: 9 }); E.z = Z - 70; anda(1.5); tira('arco'); anda(1.4); const a = golpe('arco', 58).length; return { ok: a === 1, a };`);
prueba('habilidades', `sala('cantante'); E.z = Z - 5; anda(1.5); const a = golpe('', 1e9), m = addBox(X, 0, Z - 3, 6, 4, 0.4, 'b'), b = golpe('').length; m.y0 = m.y1 = -60; let n = 0; for (let i = 0; i < 60; i++) n += golpe('').length; sala('medica'); const c = golpe('').length; sala('veterinario'); E.z = Z - 30; anda(1.5); const d = golpe('', 45).length; return { ok: a.length === 1 && a[0] < 60 && !b && n < 35 && !c && d === 1, a, b, n, c, d };`);
prueba('lanzables', `sala('atleta', { molotov: 2 }); const z = ['molotov', X, 0, Z, 0], a = tiroZona(J, z), t = [tira('molotov')]; anda(1); t.push(tira('molotov')); anda(1); t.push(tira('molotov')); const b = [tiroZona(J, z), tiroZona(J, z), tiroZona(J, z)]; return { ok: !a && t.join() === '1,1,0' && b.join() === 'true,true,false', a, t, b };`);
prueba('formatoDelGolpe', `const g = [7, 1, 0, 1, 0, 0, 0, 1, 1, 1, 'pistol'], v = [redGolpesValidos([g]), redGolpesValidos([g.slice(0, 7)]), redGolpesValidos([[...g.slice(0, 10), '__proto__']]), redGolpesValidos([[...g.slice(0, 9), null, 'pistol']]), redGolpesValidos([[...g.slice(0, 10), '']])]; return { ok: v.join() === 'true,false,false,false,true', v };`);
console.log(fallas ? `${fallas} prueba(s) de tiros fallaron` : 'tiros OK');
process.exit(fallas ? 1 : 0);
