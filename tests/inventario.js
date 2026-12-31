// La mochila en cuadrícula: nada se encima, nada se pierde y lo guardado vuelve a su lugar. Corre en Node, sin pantalla.
// Uso: node tests/inventario.js   (parte de npm run test:rapido)
const { cargarMundo } = require('../sim/cargar-mundo');
const { evaluar } = cargarMundo();
const r = JSON.parse(evaluar(`(() => {
  const mal = [], si = (n, v) => { if (!v) mal.push(n); }, I = CONFIG.inventario, nueva = () => createMetroBackpack(nuevoEstado(), hpMax, enMax, () => {}, {});
  // casillas bien ocupadas: dentro, sin encimarse, montones dentro de su tope, y la suma igual a lo que hay fuera de las ranuras
  const sana = (n, B) => {
    const C = B.rejilla(), T = new Set(), suma = {};
    for (const p of C.piezas) {
      suma[p.id] = (suma[p.id] || 0) + p.n; si(n + ': montón ' + p.id, p.n > 0 && p.n <= I.piezas[p.id][2] || p.x < 0);
      if (p.x < 0) continue;
      const [w, h] = C.lados(p.id, p.r); si(n + ": dentro " + p.id, p.x + w <= I.ancho && p.y >= 0 && p.y + h <= C.alto);
      for (let x = p.x; x < p.x + w; x++) for (let y = p.y; y < p.y + h; y++) { si(n + ': encimada ' + p.id, !T.has(x + ',' + y)); T.add(x + ',' + y); }
    }
    for (const [id, q] of B.exportState().stock) si(n + ': cuenta ' + id, (suma[id] || 0) === (B.puesta(id) ? 0 : q));
  };
  const copia = B => JSON.parse(JSON.stringify(B.exportState())), foto = B => JSON.stringify([...B.exportState().stock].sort());

  let B = nueva(); si('todo tiene tamaño', Object.keys(B.items).every(id => I.piezas[id]));
  si('todo cabe en una mochila vacía', Object.entries(I.piezas).every(([, m]) => m[0] <= I.ancho && m[1] <= I.mochilas[0].alto));
  for (const v of ['atleta', 'ingeniero', 'medica', 'veterinario', 'grafitera', 'cantante']) { prog.voc = v; B = nueva(); B.begin(); sana('inicio ' + v, B); si('sin lugar al empezar ' + v, !B.rejilla().fuera); si('armas ' + v, armasMias().every(id => B.quantity(id))); }

  // mover, girar, trueque y montones
  prog.voc = 'veterinario'; B = nueva(); B.begin(); si('parte chica', B.rejilla().alto === 4 && B.maxWeight() >= 22); B.mejorar(2); let C = B.rejilla(); si('mochila grande', C.alto === 6); sana('mejorada', B);
  const de = id => C.piezas.findIndex(p => p.id === id), rifle = C.piezas[de('carabina')];
  si('fuera del borde no', !C.mover(de('carabina'), 7, 0, 0) && C.prueba(de('carabina'), -1, 0, 0) === null);
  si('gira', [...Array(I.ancho * C.alto).keys()].some(k => { const x = k % I.ancho, y = k / I.ancho | 0; return C.prueba(de('carabina'), x, y, 1) === 'libre' && C.mover(de('carabina'), x, y, 1) && rifle.x === x; }) && rifle.r === 1); sana('girada', B);
  const bot = C.piezas[de('medkit')], en = C.piezas[de('energy')], a = [bot.x, bot.y], b = [en.x, en.y];
  si('trueque', C.mover(de('medkit'), b[0], b[1], 0) && bot.x === b[0] && bot.y === b[1] && en.x === a[0] && en.y === a[1]); sana('trueque', B);

  // guardar y volver: mismos lugares. Gastar no mueve lo demás
  const d = copia(B), D = nueva(); D.importState(d); si('vuelve igual', JSON.stringify(copia(D).piezas) === JSON.stringify(d.piezas)); sana('vuelve', D);
  const antes = JSON.stringify(D.rejilla().piezas.filter(p => p.id !== 'medkit')); D.importState({ ...copia(D), stock: copia(D).stock.map(([id, q]) => [id, id === 'medkit' ? 1 : q]) });
  si('gastar no mueve', JSON.stringify(D.rejilla().piezas.filter(p => p.id !== 'medkit')) === antes); sana('gasta', D);

  // ranuras
  B = nueva(); B.begin(); si('guarda principal', B.sacarDeRanura('principal') && !B.ranura('principal') && B.quantity('cerrojo') === 1 && AR.id !== 'cerrojo'); sana('sin principal', B);
  const v = nueva(); v.importState(copia(B)); si('vacía sigue vacía', v.ranura('principal') === null); sana('vacía', v);
  si('cuerpo no queda vacío', !B.sacarDeRanura('cuerpo') && B.ranura('cuerpo') === 'tubo');
  si('ranura equivocada', !B.ponerEnRanura('cerrojo', 'secundaria') && !B.ponerEnRanura('cerrojo', 'chaleco') && !B.ponerEnRanura('medkit', 'principal'));
  si('equipa', B.use('carabina') && B.ranura('principal') === 'carabina' && AR.id === 'carabina'); sana('equipa', B);
  si('cambia', B.ponerEnRanura('cerrojo', 'principal') && B.ranura('principal') === 'cerrojo' && AR.id === 'cerrojo'); sana('cambia', B);
  B.add('vest'); si('chaleco', B.use('vest') && B.armor === 6 && B.chaleco === 'vest'); sana('chaleco', B); si('se saca el chaleco', B.sacarDeRanura('chaleco') && B.armor === 0); sana('sin chaleco', B);
  B.add('molotov', 2); B.add('bengalaMano', 1); B.ponerEnRanura('molotov', 'lanzable2'); si('lanzables cambian de lado', B.ranura('lanzable') === 'bengalaMano' && B.ranura('lanzable2') === 'molotov'); sana('lanzables', B);

  // llena: no entra más de lo que cabe, y si no hay lugar para lo que te sacas, nada cambia
  B = nueva(); B.begin(); for (let k = 0; k < 4; k++) for (const id in I.piezas) B.add(id, 999); sana('llena', B); si('llena sin sobras', !B.rejilla().fuera && B.weight() <= B.maxWeight() + 1e-6);
  const q0 = foto(B); for (let k = 0; k < 400; k++) { const L = B.rejilla().piezas; B.rejilla().mover(Math.floor(simRnd() * L.length), Math.floor(simRnd() * I.ancho), Math.floor(simRnd() * I.mochilas[0].alto), simRnd() < 0.5 ? 1 : 0); }
  sana('400 movimientos', B); si('nada se pierde al mover', foto(B) === q0); B.ordenar(); sana('ordenada', B); si('nada se pierde al ordenar', foto(B) === q0);
  for (const id in I.piezas) if (B.quantity(id) && B.items[id].kind === 'weapon') B.use(id); sana('equipar llena', B); si('nada se pierde al equipar', foto(B) === q0 && !B.rejilla().fuera);

  // partida vieja, sin cuadrícula, y datos rotos: entra todo
  const viejo = copia(B); delete viejo.piezas; const w = nueva(); w.importState(viejo); si('vieja completa', foto(w) === q0); sana('vieja', w);
  // los dos chalecos de antes quedan en uno, puesto y en su lugar del bolsillo; el de más, en chatarra
  const P = nueva(); P.begin(); const s1 = P.quantity('scrap'), dos = copia(P); dos.stock.push(['vest', 1], ['plates', 1], ['dardos', 5]); dos.equippedArmor = 'plates';
  const hoy = nueva(); hoy.importState(dos); si('chalecos de antes', hoy.quantity('vest') === 1 && hoy.chaleco === 'vest' && hoy.armor === 6 && hoy.quantity('scrap') === s1 + I.chalecoSobra && !hoy.exportState().stock.some(q => q[0] in CONFIG.cosasViejas)); sana('chalecos de antes', hoy);
  const bol = copia(P); bol.nivel = 1; bol.stock.push(['plates', 1]); bol.piezas = [...bol.piezas.filter(q => q[2] < 7), ['plates', 1, 7, 3, 0]]; const hb = nueva(); hb.importState(bol); si('sigue en el bolsillo', hb.bolsillo().cosas.some(q => q[0] === 'vest')); sana('bolsillo de antes', hb);
  si('ninguna vieja existe', Object.keys(CONFIG.cosasViejas).every(id => !I.piezas[id] && !CONFIG.armas[id] && !CONFIG.municion[id]));
  const roto = copia(B); roto.piezas = [['nada', 1, 0, 0, 0], ['medkit', 99, 0, 0, 0], ['scrap', 1, -5, 0, 0], null, ['scrap', 1, 0, 0, 0], ['circuit', 1, 0, 0, 0]]; const z = nueva(); z.importState(roto); si('rota completa', foto(z) === q0); sana('rota', z);
  // dejar una parte y dejar todo
  B = nueva(); B.begin(); B.add('scrap', 20); const s0 = B.quantity('scrap'); si('deja un montón', B.soltar('scrap', 5) && B.quantity('scrap') === s0 - 5); sana('deja', B); si('el tubo no se deja', !B.soltar('tubo') && B.quantity('tubo') === 1);
  // las armas del traje, las del personaje y la pistola se dejan, no vuelven solas al cargar, y una partida de antes las recibe
  { const kg = B.weight(), L = [...armasMias(), 'pistol']; si('las suyas se dejan', L.every(id => B.soltar(id)) && B.weight() < kg - 5 && AR.id === 'tubo' && !L.some(id => B.quantity(id))); sana('solo el tubo', B);
    const o = nueva(); o.importState(copia(B)); si('no vuelven solas', !L.some(id => o.quantity(id)) && o.ranura('cuerpo') === 'tubo'); sana('sin las suyas', o);
    const antes = copia(B); delete antes.libres; o.importState(antes); si('partida de antes', L.every(id => o.quantity(id))); }
  // cambiar de traje con el arma en el alijo no la duplica, y si se perdió, el traje trae otra
  { const T = (p, id, h, g) => { const r = trajeArmas(p, id, a => h.includes(a), a => g.includes(a)); return [r.sale, r.entra, r.igual, r.de.sin, r.a.sin, r.a.tenia].map(v => v === true ? 1 : v || 0).join(); }, P = (voc, trajes = {}) => ({ voc, trajes });
    const casos = { normal: [T(P('atleta'), 'ingeniero', ['subfusil'], []), 'subfusil,clavadora,0,0,0,0'], guardada: [T(P('atleta'), 'ingeniero', [], ['subfusil']), '0,clavadora,0,1,0,0'], alijo: [T(P('ingeniero', { atleta: { sin: true } }), 'atleta', ['clavadora'], ['subfusil']), 'clavadora,0,0,0,1,0'],
      perdida: [T(P('ingeniero', { atleta: { sin: true } }), 'atleta', ['clavadora'], []), 'clavadora,subfusil,0,0,0,0'], recuperada: [T(P('ingeniero', { atleta: { sin: true } }), 'atleta', ['clavadora', 'subfusil'], []), 'clavadora,subfusil,0,0,0,0'], suya: [T(P('atleta'), 'grafitera', ['subfusil', 'revolver'], []), 'subfusil,revolver,0,0,0,1'],
      medica: [T(P('atleta'), 'medica', ['subfusil'], ['pistol']), 'subfusil,0,0,0,0,0'], misma: [T(P('grafitera', { cantante: { sin: true } }), 'cantante', ['revolver'], ['revolver']), '0,revolver,1,1,0,0'] };
    for (const k in casos) si('traje ' + k + ' ' + casos[k][0], casos[k][0] === casos[k][1]); si('sin se guarda', trajesLimpio({ atleta: { sin: true } }).atleta.sin === true); }
  // bolsillo seguro: ordenar no lo toca, sigue siendo bolsillo con una mochila más grande, y vuelve con lo guardado
  B = nueva(); B.begin(); B.add('joyas', 1); C = B.rejilla(); si('al bolsillo', C.mover(C.piezas.findIndex(p => p.id === 'joyas'), 9, 3, 0) && B.bolsillo().cosas.join() === 'joyas,1');
  B.ordenar(); si('ordenar respeta el bolsillo', B.bolsillo().cosas.join() === 'joyas,1'); sana('bolsillo', B); B.mejorar(1); si('bolsillo al agrandar', B.bolsillo().cosas.join() === 'joyas,1'); sana('agrandada', B);
  // seis casillas (3×2): lo que se recoge solo no las usa mientras quede otro lugar, y una partida de cuando eran dos vuelve con todo en su sitio
  si('bolsillo de 6', I.bolsillo[0] * I.bolsillo[1] === 6);
  B = nueva(); B.begin(); B.add('joyas', 3); B.add('disco', 1); B.add('circuit', 20); si('lo recogido no cae al bolsillo', !B.bolsillo().cosas.length && !B.rejilla().fuera); sana('recogido', B);
  C = B.rejilla(); const pon = (id, x, y) => C.mover(C.piezas.findIndex(p => p.id === id), x, y, 0); si('caben en el bolsillo', pon('joyas', 9, 2) && pon('disco', 9, 3)); si('a medias no cuenta', pon('carabina', 4, 2) && B.bolsillo().cosas.length === 2);
  { const V = copia(B), o = nueva(); o.importState(V); si('la de antes vuelve igual', JSON.stringify(copia(o).piezas) === JSON.stringify(V.piezas) && foto(o) === foto(B) && o.bolsillo().cosas.length === 2); sana('la de antes', o); o.mejorar(2); si('sube con la mochila', o.bolsillo().cosas.length === 2); sana('la de antes, grande', o); }
  B = nueva(); B.begin(); B.add('joyas', 1); C = B.rejilla(); C.mover(C.piezas.findIndex(p => p.id === 'joyas'), 9, 3, 0); B.mejorar(1);
  const g = nueva(); g.importState(copia(B)); si('guarda la mochila', g.nivel === 1 && g.bolsillo().cosas.join() === 'joyas,1');
  // alijo: paga una vez, respeta los kilos y las mejoras gastan lo guardado
  const A = alijoNuevo({ stock: { herram: 1, conservas: 2, scrap: 25, oro: 9 }, nivel: 7 }); si('alijo leído', !A.stock.oro && A.nivel === 3); A.nivel = 0;
  si('mejora', !alijoMejora(A, 'mochila', 0) && alijoMejora(A, 'almacen', 0) && alijoTope(A) === 120 && JSON.stringify(A.stock) === '{"scrap":5}' && !alijoMejora(A, 'almacen', 1));
  const x = alijoXP('joyas', 1); si('paga una vez', x > 60 && alijoPaga(A, x) === x); A.sacado += x; si('no paga de nuevo', alijoPaga(A, x) === 0);
  // cada jefe deja dos piezas propias, menos La Hora Punta: ella deja cosas que ya existen
  si('íconos y mejoras', Object.values(I.valor).length === 11 + 2 * (Object.keys(CAZ_.jefes).length - 1) && [...I.mochilas.map(m => m.cuesta), ...CONFIG.base.alijoCuesta].every(c => !c || Object.keys(c).every(id => B.items[id])));
  // lo que elige la persona al pasar cosas de un lado a otro: la casilla donde cae, de qué montón sale, y lo que vuelve queda donde estaba
  { const Q = crearCuadricula(6, 10, id => I.piezas[id]), en = id => Q.piezas.filter(p => p.id === id).map(p => [p.n, p.x, p.y].join()).join(' '), pon = o => Q.ajustar(new Map(Object.entries(o))), s = I.piezas.scrap[2]; Q.recuerda = true;
    pon({ scrap: s }); Q.pide('scrap', 4, 5, 0); pon({ scrap: s + 3 }); si('cae en su casilla', en('scrap') === s + ',0,0 3,4,5');
    Q.saca(Q.piezas[0]); pon({ scrap: 3 }); si('sale del montón elegido', en('scrap') === '3,4,5');
    Q.pide('medkit', 4, 5, 0); pon({ scrap: 3, medkit: 1 }); si('la ocupada se corre', en('medkit') === '1,4,5' && en('scrap') === '3,0,0');
    pon({ scrap: 3 }); pon({ scrap: 3, medkit: 1 }); si('vuelve a su lugar', en('medkit') === '1,4,5');
    Q.pide('circuit', 9, 9, 0); pon({ scrap: 3, medkit: 1, circuit: 1 }); si('casilla que no existe', en('circuit') === '1,1,0');
    Q.pide('scrap', 5, 5, 0); Q.olvida(); pon({ scrap: 4, medkit: 1, circuit: 1 }); si('olvida', en('scrap') === '4,0,0'); }
  return JSON.stringify({ mal: [...new Set(mal)] });
})()`));
console.log((r.mal.length ? '✗' : '✔') + ' inventario ' + JSON.stringify(r));
process.exit(r.mal.length ? 1 : 0);
