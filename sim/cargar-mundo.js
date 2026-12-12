// Carga el juego en Node, sin navegador ni dibujo: el mapa con todas sus colisiones, la física y los enemigos.
// Es la base del futuro servidor de la partida y la usa tests/simulacion.js.
//   const { evaluar } = require('./sim/cargar-mundo').cargarMundo();
//   evaluar('physics(1/60,{ix:0,iz:1}); players[0].st')
// Lee los mismos archivos que index.html y en el mismo orden (hasta js/core/fisica.js), así no hay dos versiones de las reglas.
// El documento y el lienzo son de mentira: aceptan cualquier llamada y no hacen nada.
// Falta (ver ROADMAP, "Etapas de red"): colisiones del metro PM-01 (se arman en escenas.js) e interiores cercanos (updArq).
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ULTIMO = 'js/core/fisica.js';
const nada = () => {};

function lienzo(el) {
  const degradado = { addColorStop: nada };
  const pixeles = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
  const base = {
    canvas: el, createLinearGradient: () => degradado, createRadialGradient: () => degradado, createPattern: () => null,
    measureText: t => ({ width: String(t).length * 8 }), getImageData: (x, y, w, h) => pixeles(w, h), createImageData: pixeles
  };
  return new Proxy(base, { get: (o, k) => (k in o ? o[k] : nada) });
}
function elemento(tag) {
  const el = {
    tagName: String(tag).toUpperCase(), style: {}, dataset: {}, hidden: true, width: 300, height: 150, clientWidth: 1280, clientHeight: 720,
    classList: { add: nada, remove: nada, toggle: nada, contains: () => false },
    appendChild: c => c, append: nada, addEventListener: nada, removeEventListener: nada, setAttribute: nada,
    querySelector: () => null, querySelectorAll: () => []
  };
  el.getContext = () => lienzo(el);
  return el;
}

function cargarMundo() {
  const porId = {};
  const g = {
    console, performance, atob, TextDecoder, TextEncoder, URLSearchParams,
    setTimeout: () => 0, clearTimeout: nada, requestAnimationFrame: () => 0, addEventListener: nada,
    document: { createElement: elemento, getElementById: id => porId[id] || (porId[id] = elemento('div')), addEventListener: nada, body: elemento('body') },
    localStorage: { getItem: () => null, setItem: nada, removeItem: nada },
    location: { search: '', protocol: 'file:' }, navigator: {}, Image: function () { return elemento('img'); },
    CV_SIN_DIBUJO: true
  };
  g.CV_RENDERER = new Proxy({ shadowMap: {}, capabilities: { getMaxAnisotropy: () => 1 } }, { get: (o, k) => (k in o ? o[k] : nada) });
  g.window = g.self = g;
  vm.createContext(g);
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const archivos = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]); // modelos/ incluido: el modelo de escombros cambia qué cajas hay
  const fin = archivos.indexOf(ULTIMO);
  if (fin < 0) throw new Error('index.html ya no carga ' + ULTIMO);
  for (const f of archivos.slice(0, fin + 1)) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), g, { filename: f });
  return { evaluar: codigo => vm.runInContext(codigo, g, { filename: 'sim' }) };
}

// Número que resume todas las cajas de colisión (en mm): si el mapa de Node y el del navegador difieren en algo, cambia.
// Va como texto para poder ejecutarla igual en los dos lados.
const HUELLA = `(() => { let h = 2166136261;
  for (const b of boxes) for (const v of [b.x0, b.x1, b.y0, b.y1, b.z0, b.z1]) { h ^= Math.round(v * 1000); h = Math.imul(h, 16777619); }
  return boxes.length + ':' + (h >>> 0); })()`;

module.exports = { cargarMundo, HUELLA };
