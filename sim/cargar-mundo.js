// Carga el juego en Node, sin navegador ni dibujo: el mapa con todas sus colisiones, la física y los enemigos.
// Es la base del servidor de la partida (sim/partidas.js) y la usa tests/simulacion.js.
//   const { evaluar } = require('./sim/cargar-mundo').cargarMundo();
//   evaluar('physics(1/60,{ix:0,iz:1}); players[0].st')
// Lee los mismos archivos que index.html y en el mismo orden (hasta js/core/red-enemigos.js), así no hay dos versiones de las reglas.
// El documento y el lienzo son de mentira: aceptan cualquier llamada y no hacen nada.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ULTIMO = 'js/core/red-enemigos.js';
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

// lista de la escena chica que pide MAPA_PRUEBA, o undefined si va el Maipú real
const escenaChica = () => { const z = process.env.MAPA_PRUEBA; return z === undefined || z.split(',').includes('real') ? undefined : z; };
// alCargar(archivo, g): opcional; se llama después de cada archivo (tests/colocacion.js anota así qué pieza pone cada constructor)
function cargarMundo(alCargar) {
  const porId = {}, CHICA = escenaChica(); // escena chica de las pruebas (tests/puertos.js: escenaChica), igual que index.html?prueba
  // sin "contextificar" (Node 22.8 o más nuevo) el juego corre varias veces más rápido: cada nombre global deja de pasar por un intermediario
  const directo = vm.constants && vm.constants.DONT_CONTEXTIFY;
  const g = directo ? vm.createContext(directo) : vm.createContext({});
  Object.assign(g, {
    console, performance, atob, TextDecoder, TextEncoder, URLSearchParams,
    setTimeout: () => 0, clearTimeout: nada, requestAnimationFrame: () => 0, addEventListener: nada,
    document: { createElement: elemento, getElementById: id => porId[id] || (porId[id] = elemento('div')), addEventListener: nada, body: elemento('body') },
    localStorage: { getItem: () => null, setItem: nada, removeItem: nada },
    location: { search: CHICA === undefined ? '' : '?prueba=' + CHICA, protocol: 'file:' }, navigator: {}, Image: function () { return elemento('img'); },
    CV_SIN_DIBUJO: true
  });
  g.CV_RENDERER = new Proxy({ shadowMap: {}, capabilities: { getMaxAnisotropy: () => 1 } }, { get: (o, k) => (k in o ? o[k] : nada) });
  g.window = g.self = g;
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const archivos = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]); // modelos/ incluido: el modelo de escombros cambia qué cajas hay
  const fin = archivos.indexOf(ULTIMO);
  if (fin < 0) throw new Error('index.html ya no carga ' + ULTIMO);
  for (const f of archivos.slice(0, fin + 1)) {
    if (f.startsWith('modelos/') && !(process.env.MAPA_PRUEBA || '').includes('modelos')) continue; // no cambian los choques; quien los quiera, los pide ('real,modelos')
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), g, { filename: f });
    if (alCargar) alCargar(f, g);
  }
  // el refugio PM-01 se arma igual que en el navegador, solo para sacar sus choques
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/core/escenas.js'), 'utf8'), g, { filename: 'js/core/escenas.js' });
  vm.runInContext('pmInstalar(createSceneManager({THREE,scene,player:null,dog:null,camera:null,st:nuevoEstado(),respawnAt(){},toast(){},onSave(){}}))', g);
  return { evaluar: codigo => vm.runInContext(codigo, g, { filename: 'sim' }) };
}

// Número que resume todas las cajas de colisión: si el mapa de Node y el del navegador difieren en algo, cambia.
// Va como texto para poder ejecutarla igual en los dos lados.
const HUELLA = 'redHuella()';

module.exports = { cargarMundo, HUELLA, escenaChica };
