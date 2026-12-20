// Prueba de colocación: arma el mapa real en Node (sin navegador) anotando cada pieza sólida que se pone y quién la puso,
// y revisa que el mobiliario no quede en la calzada, dentro de un edificio, encima de otra cosa ni flotando.
// Uso: node tests/colocacion.js [--lista]   (parte de npm test; --lista imprime todas las fallas, no solo las primeras)
//   Para mirar una falla en el juego: npm run shot -- "[[x, z, 0.6, 0.45, 14]]"
// Qué es "vereda": cualquier losa de piso (cajas "f" bajas: lotes, veredas, bandejones) o suelo vestido (plaza, patio de trenes).
// Lo que no pisa eso está en el asfalto. Solo las barricadas y los escombros tienen permiso para estar ahí.
const { cargarMundo } = require('../sim/cargar-mundo');

// constructores que dan nombre a lo que ponen (el "quién")
const AUTORES = ['streetDress', 'roadLamps', 'roadRubble', 'busCorridor', 'streetLamp', 'buildKiosk', 'buildCheckpoint', 'buildSurvivorSign',
  'lamp', 'crate', 'jersey', 'sandbags', 'sandbagRow', 'wire', 'rubble', 'rubblePile', 'modelPile', 'spoilHeap', 'brokenSlab', 'watchtower',
  'sandbagsRing', 'tent', 'fire', 'shrub', 'storeBay', 'house', 'slab', 'lotSlab', 'fillBlock', 'buildPlaza', 'buildCivic', 'buildMercado',
  'buildEstadio', 'buildCampus', 'buildTemplo', 'buildRail', 'buildCentro', 'buildRim', 'buildTorre', 'buildSurface', 'paintRoads', 'veredasDeBorde', 'buildFeria'];
// obstáculos que sí pueden estar en la calzada (es un mundo en ruinas): barricadas, sacos, alambradas, escombros y la feria libre
const EN_CALZADA_OK = /jersey|sandbag|wire|rubble|roadRubble|modelPile|spoilHeap|brokenSlab|paintRoads|buildFeria/;
// objetos que se arman de una vez con varias piezas: se revisan como conjunto (que la base toque el suelo)
const CONJUNTOS = ['buildKiosk', 'buildCheckpoint', 'buildSurvivorSign'];

const PIEZAS = [], EDIFICIOS = [], TRONCOS = [], CAJAS = new Map(), pila = [];
const hecho = new Set();
let conjunto = 0, nConj = 0, cajas = null;
const B = g => cajas || (cajas = require('vm').runInContext('boxes', g)); // "boxes" es un const del juego, no una propiedad del global
function envolver(g, nombre, antes, despues) {
  if (hecho.has(nombre) || typeof g[nombre] !== 'function') return;
  hecho.add(nombre);
  const f = g[nombre], esConj = CONJUNTOS.includes(nombre);
  g[nombre] = function (...a) {
    pila.push(nombre);
    const previo = conjunto; if (esConj) conjunto = ++nConj;
    const n0 = despues ? B(g).length : 0;
    try { if (antes) antes(a, g); const r = f.apply(this, a); if (despues) despues(a, g, n0); return r; }
    finally { pila.pop(); conjunto = previo; }
  };
}
const autor = () => pila.filter(n => n !== 'box' && n !== 'rbox' && n !== 'addBox' && n !== 'tree' && n !== 'regB').join('>') || 'suelto';
function alCargar(archivo, g) {
  for (const n of AUTORES) envolver(g, n);
  const pieza = (x0, x1, z0, z1, y0, y1) => PIEZAS.push({ x0, x1, z0, z1, y0, y1, de: autor(), conj: conjunto });
  envolver(g, 'box', a => { const [x, y, z, w, h, d] = a; pieza(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y + h); });
  envolver(g, 'rbox', a => { const [x, y, z, w, h, d, ang] = a, c = Math.abs(Math.cos(ang)), s = Math.abs(Math.sin(ang)), ex = (c * w + s * d) / 2, ez = (s * w + c * d) / 2;
    pieza(x - ex, x + ex, z - ez, z + ez, y, y + h); });
  // un árbol solo cuenta si de verdad se plantó (deja su caja de tronco)
  envolver(g, 'tree', null, (a, g, n0) => { if (B(g).length > n0) TRONCOS.push({ x: a[0], z: a[1], y: a[3] || 0, de: autor(), caja: B(g)[n0] }); });
  envolver(g, 'regB', a => { const b = a[0], ns = b.face === 'n' || b.face === 's', w = ns ? b.W : b.D, d = ns ? b.D : b.W;
    EDIFICIOS.push({ x0: b.cx - w / 2, x1: b.cx + w / 2, z0: b.cz - d / 2, z1: b.cz + d / 2, tipo: b.kind || 'casa' }); });
  envolver(g, 'addBox', null, (a, g, n0) => { for (let i = n0; i < B(g).length; i++) CAJAS.set(B(g)[i], autor()); });
}

const t0 = performance.now();
const { evaluar } = cargarMundo(alCargar);
const mundo = evaluar('({MR,DG,boxes,qBoxesSurface,onMR,onDG,sueloVestido,HOYOS,WX0,WX1,WZ0,WZ1})');
const LISTA = process.argv.includes('--lista');

const buf = [];
function losa(x, z) {
  let alto = 0;
  for (const b of mundo.qBoxesSurface(x - 0.01, x + 0.01, z - 0.01, z + 0.01, buf))
    if (b.tag === 'f' && b.y0 > -0.5 && b.y1 < 1.2 && b.x0 <= x && b.x1 >= x && b.z0 <= z && b.z1 >= z) alto = Math.max(alto, b.y1);
  // dentro de una excavación no hay calle ni losa: lo que está ahí tiene su propio suelo, más abajo
  const hondo = mundo.HOYOS.some(h => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1);
  return alto || (hondo || mundo.sueloVestido(x, z) ? 0.03 : 0);
}
const cerca = (x0, x1, z0, z1) => mundo.qBoxesSurface(x0, x1, z0, z1, []).filter(b => b.tag !== 'f' && b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1);
const en = p => `(${((p.x0 + p.x1) / 2).toFixed(1)}, ${((p.z0 + p.z1) / 2).toFixed(1)})`;
module.exports = { PIEZAS, EDIFICIOS, TRONCOS, CAJAS, mundo, losa, evaluar };
if (require.main !== module) return;

let fallas = 0;
function prueba(nombre, malas, det) {
  const ok = malas.length === 0; if (!ok) fallas++;
  console.log(`${ok ? '✔' : '✗'} colocacion.${nombre} ${JSON.stringify(Object.assign({ fallas: malas.length }, det))}`);
  for (const m of LISTA ? malas : malas.slice(0, 8)) console.log('    ' + m);
  if (!LISTA && malas.length > 8) console.log(`    … y ${malas.length - 8} más (node tests/colocacion.js --lista)`);
}
// piezas que apoyan en el suelo: base a menos de 0,6 m, con cuerpo (no láminas) y de tamaño de objeto (no muros ni losas). Pasados los 1400 m está el túnel de la misión, que no tiene calles
const apoyadas = PIEZAS.filter(p => p.x0 < 1400 && p.y0 <= 0.6 && p.y1 - p.y0 >= 0.3 && Math.max(p.x1 - p.x0, p.z1 - p.z0) <= 8 && !/(^|>)(slab|lotSlab)$/.test(p.de));

// 1. nada en la calzada: el centro de cada pieza apoyada pisa vereda o suelo vestido (salvo barricadas y escombros)
{
  const malas = [];
  for (const p of apoyadas) {
    if (EN_CALZADA_OK.test(p.de)) continue;
    if (!losa((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2)) malas.push(`${p.de} ${en(p)} alto ${(p.y1 - p.y0).toFixed(1)} m: está sobre el asfalto`);
  }
  for (const t of TRONCOS) if (!losa(t.x, t.z)) malas.push(`árbol de ${t.de} (${t.x.toFixed(1)}, ${t.z.toFixed(1)}): está sobre el asfalto`);
  prueba('nadaEnLaCalzada', malas, { piezas: apoyadas.length, arboles: TRONCOS.length });
}

// 2. postes, faroles y semáforos (cajas "l"): fuera de las vías, sobre vereda y sin atravesar otra caja
{
  const malas = [], postes = mundo.boxes.filter(b => b.tag === 'l');
  for (const l of postes) {
    const x = (l.x0 + l.x1) / 2, z = (l.z0 + l.z1) / 2;
    if (!losa(x, z)) { malas.push(`poste ${en(l)}: está sobre el asfalto`); continue; }
    for (const b of cerca(l.x0, l.x1, l.z0, l.z1)) {
      if (b === l) continue;
      const ox = Math.min(l.x1, b.x1) - Math.max(l.x0, b.x0), oz = Math.min(l.z1, b.z1) - Math.max(l.z0, b.z0), oy = Math.min(l.y1, b.y1) - Math.max(l.y0, b.y0);
      if (ox > 0.05 && oz > 0.05 && oy > 0.3) { malas.push(`poste ${en(l)}: atraviesa una caja de ${CAJAS.get(b) || '?'} (${(b.x1 - b.x0).toFixed(1)}×${(b.z1 - b.z0).toFixed(1)}×${(b.y1 - b.y0).toFixed(1)} m)`); break; }
    }
  }
  prueba('postesBienPuestos', malas, { postes: postes.length });
}

// 3. nada del mobiliario dentro de un edificio: ninguna pieza ajena con el centro dentro de la planta de una casa, bloque o edificio
{
  const G = new Map(), C = 32, K = (i, j) => i * 100003 + j;
  for (const e of EDIFICIOS) for (let i = Math.floor(e.x0 / C); i <= Math.floor(e.x1 / C); i++) for (let j = Math.floor(e.z0 / C); j <= Math.floor(e.z1 / C); j++) {
    const k = K(i, j); if (!G.has(k)) G.set(k, []); G.get(k).push(e); }
  const dentro = (x, z) => (G.get(K(Math.floor(x / C), Math.floor(z / C))) || []).find(e => x > e.x0 + 0.25 && x < e.x1 - 0.25 && z > e.z0 + 0.25 && z < e.z1 - 0.25);
  const malas = [];
  // los constructores de lugares arman sus edificios y lo de adentro; aquí se revisa lo que viene de la calle
  const DE_CALLE = /^(streetDress|roadLamps|busCorridor|crate|lamp|suelto|fillBlock$)/;
  for (const p of PIEZAS) {
    if (!DE_CALLE.test(p.de) || p.y0 > 3 || p.y1 - p.y0 < 0.3) continue;
    const e = dentro((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2);
    if (e) malas.push(`${p.de} ${en(p)}: está dentro de un edificio (${e.tipo})`);
  }
  for (const t of TRONCOS) { const e = dentro(t.x, t.z); if (e) malas.push(`árbol de ${t.de} (${t.x.toFixed(1)}, ${t.z.toFixed(1)}): nace dentro de un edificio (${e.tipo})`); }
  prueba('nadaDentroDeEdificios', malas, { edificios: EDIFICIOS.length });
}

// 4. árboles: el tronco no nace dentro de otra cosa ni pegado a un muro alto (la copa lo atravesaría)
{
  const malas = [];
  for (const t of TRONCOS) {
    const choca = (r, alto) => cerca(t.x - r, t.x + r, t.z - r, t.z + r).find(b => b !== t.caja && b.tag !== 'l' && b.y1 - b.y0 >= alto && b.y1 > t.y + 0.3 && b.y0 < t.y + 3.3 && CAJAS.get(b) !== undefined && !/tronco/.test(CAJAS.get(b)) && !TRONCOS.some(o => o.caja === b));
    const a = choca(0.6, 0.5), m = !a && choca(2.0, 2.6);
    if (a) malas.push(`árbol de ${t.de} (${t.x.toFixed(1)}, ${t.z.toFixed(1)}): nace dentro de una caja de ${CAJAS.get(a)}`);
    else if (m) malas.push(`árbol de ${t.de} (${t.x.toFixed(1)}, ${t.z.toFixed(1)}): está a menos de 2 m de un muro de ${CAJAS.get(m)}`);
  }
  prueba('arbolesConEspacio', malas, { arboles: TRONCOS.length });
}

// 5. nada flotando: la base de cada kiosco, puesto de control y marca toca su suelo (vereda 0,15 o pasto 0,03)
{
  const base = new Map();
  for (const p of PIEZAS) if (p.conj) { const b = base.get(p.conj); if (!b || p.y0 < b.y0) base.set(p.conj, p); }
  const malas = [];
  for (const p of base.values()) { const s = losa((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2);
    if (s && Math.abs(p.y0 - s) > 0.06) malas.push(`${p.de} ${en(p)}: base a ${p.y0.toFixed(2)} m y el suelo está a ${s.toFixed(2)} m`); }
  prueba('nadaFlotando', malas, { conjuntos: base.size });
}

// 6. las avenidas tienen vereda: junto a la solera no queda una franja de asfalto antes de la losa de un lote
{
  const malas = [];
  for (const r of mundo.MR) for (const lado of [0, 1]) {
    const hz = r.ax === 'x', out = lado ? 1 : -1, sol = lado ? r.a1 : r.a0;
    let desde = null;
    const cerrar = t => { if (desde !== null && t - desde >= 3) malas.push(`${r.n || 'calle sin nombre'}, lado ${hz ? (lado ? 'sur' : 'norte') : (lado ? 'oriente' : 'poniente')}, de ${desde} a ${t}: franja de asfalto entre la solera y la losa`); desde = null; };
    for (let t = Math.ceil(r.s0) + 1; t < r.s1 - 1; t++) {
      let hueco = false;
      if (!losa(...(hz ? [t, sol + out * 0.3] : [sol + out * 0.3, t])))
        for (let off = 0.8; off <= 14; off += 0.5) {
          const [x, z] = hz ? [t, sol + out * off] : [sol + out * off, t];
          if (x < mundo.WX0 || x > mundo.WX1 || z < mundo.WZ0 || z > mundo.WZ1 || mundo.onMR(x, z, r) || mundo.onDG(x, z, 0)) break;
          if (losa(x, z)) { hueco = !mundo.sueloVestido(x, z); break; }
        }
      if (hueco) { if (desde === null) desde = t; } else cerrar(t);
    }
    cerrar(Math.floor(r.s1) - 1);
  }
  prueba('avenidasConVereda', malas, { vias: mundo.MR.length });
}

console.log(fallas ? `${fallas} prueba(s) de colocación fallaron` : `colocación OK (${Math.round(performance.now() - t0)} ms)`);
process.exit(fallas ? 1 : 0);
