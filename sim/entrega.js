// Cómo se entrega el juego por la red. Por Hamachi cada MB cuesta segundos, así que:
// - los modelos van en pedazos chicos (la barra de carga avanza con cada uno) y todo texto va comprimido;
// - lo que lleva ?v= en la dirección queda guardado en el navegador: si no cambió, no se baja de nuevo.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { createHash } = require('crypto'), { promisify } = require('util');
const gzip = promisify(zlib.gzip); // gzip y no brotli: por http con una IP los navegadores no aceptan brotli
const PEDAZO = 400e3, TOPE = 120e6, TIPOS = { '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };
const PARA_SIEMPRE = 'public, max-age=31536000, immutable';
const huella = t => createHash('sha1').update(t).digest('hex').slice(0, 12);

function crearEntrega(ROOT) {
  const chicos = new Map(); let ocupa = 0; // comprimidos ya hechos, los menos usados salen primero
  async function comprimido(clave, datos) {
    let e = chicos.get(clave);
    if (e) chicos.delete(clave);
    else {
      e = { bytes: 0, z: gzip(datos, { level: 6 }) };
      e.z.then(b => { e.bytes = b.length; ocupa += b.length; for (const [k, v] of chicos) { if (ocupa <= TOPE) break; if (v !== e && v.bytes) { chicos.delete(k); ocupa -= v.bytes; } } }, () => chicos.delete(clave));
    }
    chicos.set(clave, e);
    return e.z;
  }
  async function enviar(req, res, clave, datos, tipo, cache) {
    res.set({ 'Content-Type': tipo, 'Cache-Control': cache, Vary: 'Accept-Encoding', ETag: `W/"${huella(clave)}"` });
    if (req.fresh) return res.status(304).end();
    if (!req.acceptsEncodings('gzip')) return res.end(req.method === 'HEAD' ? undefined : datos);
    const z = await comprimido(clave, datos);
    res.set({ 'Content-Encoding': 'gzip', 'Content-Length': z.length }).end(req.method === 'HEAD' ? undefined : z);
  }

  // modelos/modelos.js en pedazos. Se rehace solo si el archivo cambió. Un modelo grande sigue en el pedazo siguiente con +=
  let hechos = null;
  function modelos() {
    const f = path.join(ROOT, 'modelos/modelos.js'), s = fs.statSync(f), marca = s.size + '-' + s.mtimeMs;
    if (hechos && hechos.marca === marca) return hechos.pedazos;
    const pedazos = []; let va = 'window.MODELOS_GLB={};\n';
    const cierra = () => { pedazos.push({ codigo: va, v: huella(va) }); va = ''; };
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      const m = /^("\w+"):"([^"\\]*)",\r?$/.exec(l);
      if (!m) { if (/^\s*(\/\*.*\*\/|window\.MODELOS_GLB=\{|\};)?\s*$/.test(l)) continue; throw new Error('modelos/modelos.js: línea que no se entiende: ' + l.slice(0, 60)); }
      for (let i = 0; i < m[2].length || !i;) {
        const n = Math.max(1000, PEDAZO - va.length);
        va += `MODELOS_GLB[${m[1]}]${i ? '+' : ''}="${m[2].slice(i, i + n)}";\n`; i += n;
        if (va.length >= PEDAZO) cierra();
      }
    }
    if (va) cierra();
    hechos = { marca, pedazos };
    return pedazos;
  }

  // archivos de texto de las carpetas del juego; lo demás (imágenes, .glb, audio) sigue a express.static
  function texto(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    let ruta; try { ruta = path.normalize(path.join(ROOT, decodeURIComponent(req.baseUrl + req.path))); } catch (e) { return next(); }
    const tipo = TIPOS[path.extname(ruta).toLowerCase()], base = path.join(ROOT, req.baseUrl) + path.sep;
    if (!tipo || !ruta.startsWith(base) || ruta.slice(base.length).split(path.sep).some(p => p.startsWith('.'))) return next();
    fs.promises.stat(ruta).then(async s => {
      if (!s.isFile()) return next();
      // sin ?v= se pregunta siempre si cambió (no-cache): si no, la respuesta es de unos bytes
      await enviar(req, res, `${ruta}-${s.size}-${s.mtimeMs}`, await fs.promises.readFile(ruta), tipo, 'no-cache');
    }).catch(e => { if (e.code === 'ENOENT') next(); else next(e); });
  }
  return { enviar, modelos, texto, huella, PARA_SIEMPRE };
}
module.exports = { crearEntrega };
