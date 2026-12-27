const express = require('express');
const fs = require('fs');
const path = require('path');
const { crearPartidas, origenPermitido } = require('./sim/partidas');
const { abrirTunel } = require('./sim/tunel');
const { crearEntrega } = require('./sim/entrega');
const { crearRegistro } = require('./sim/registro');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const entrega = crearEntrega(ROOT);
const JS = 'application/javascript; charset=utf-8', PARTE = 250e3;

let ultimas = []; // las partes de la última página entregada: así cada pedido no vuelve a leer todos los archivos
function buildServePayload() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scriptRe = /[ \t]*<script src="(js\/[^"]+)"><\/script>\r?\n?/g;
  const files = [];
  let m;
  while ((m = scriptRe.exec(html)) !== null) files.push(m[1]);
  // en partes, y no de una vez: entre una y otra la página respira (avanza la barra, llega lo que abrieron los otros hilos)
  const partes = []; let va = '';
  const cierra = () => { if (va) partes.push({ codigo: va, v: entrega.huella(va) }); va = ''; };
  files.forEach(f => {
    if (/ensambl/.test(f)) cierra(); // cada tramo del mapa va solo: son los que más demoran
    va += `/* === ${f} === */\n` + fs.readFileSync(path.join(ROOT, f), 'utf8') + '\n;\n';
    if (va.length >= PARTE || /ensambl/.test(f)) cierra();
  });
  cierra();
  let replaced = false;
  const servedHtml = html.replace(scriptRe, () => {
    if (replaced) return '';
    replaced = true;
    return partes.map((p, i) => `<script src="js/parte-${i}.js?v=${p.v}"></script>\n`).join('');
  });
  ultimas = partes;
  return { servedHtml, partes };
}

// MAPA_PRUEBA=<lista>: servidor de pruebas con la escena chica (PRUEBA en js/core/arranque.js); la página va al mismo mapa que carga sim/cargar-mundo.js.
// Sin ella, o con 'real' (así lo arranca Metrorunners.bat), el juego de verdad: el Maipú real
const CHICA = require('./sim/cargar-mundo').escenaChica();
app.get(['/', '/index.html'], (req, res) => {
  if (CHICA !== undefined && req.query.prueba === undefined) return res.redirect(req.path + '?' + new URLSearchParams({ ...req.query, prueba: CHICA }).toString().replace(/%2C/g, ','));
  res.setHeader('Cache-Control', 'no-store');
  const conModelos = req.query.prueba === undefined || /modelos|real/.test(req.query.prueba);
  const P = conModelos ? entrega.modelos() : [];
  const etiquetas = conModelos ? P.map((p, i) => `<script src="modelos/pedazo-${i}.js?v=${p.v}"></script>`).join('\n') : '<script>window.MODELOS_GLB={}</script>';
  const { servedHtml, partes } = buildServePayload();
  res.type('html').send(servedHtml.replace('<script src="modelos/modelos.js"></script>', () => etiquetas).replace('data-partes="0"', `data-partes="${P.length + partes.length + 1}"`).replace('data-tramos="0"', `data-tramos="${partes.length}"`)); // ?prueba: escena chica de las pruebas, sin los modelos (PRUEBA en js/core/arranque.js)
});

// pantalla dividida: dos mitades del juego, cada una un jugador de la misma sala
app.get('/dividida', (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.sendFile('dividida.html', { root: ROOT }); });

// con ?v= de lo que hay ahora, el navegador lo guarda; con otra (se editó algo entre la página y esto) va lo de ahora, sin guardarse
app.get(/^\/js\/parte-(\d+)\.js$/, (req, res, next) => {
  const i = req.params[0], p = ultimas[i]?.v === req.query.v ? ultimas[i] : buildServePayload().partes[i];
  if (!p) return res.status(404).end();
  entrega.enviar(req, res, 'parte-' + p.v, p.codigo, JS, req.query.v === p.v ? entrega.PARA_SIEMPRE : 'no-cache').catch(next);
});
app.get(/^\/modelos\/pedazo-(\d+)\.js$/, (req, res, next) => {
  const p = entrega.modelos()[req.params[0]];
  if (!p) return res.status(404).end();
  entrega.enviar(req, res, 'pedazo-' + p.v, p.codigo, JS, req.query.v === p.v ? entrega.PARA_SIEMPRE : 'no-cache').catch(next);
});

// lo que se le cayó a un navegador jugando (js/core/fallas.js) queda en fallas.log, junto con lo del servidor
const registro = crearRegistro();
process.on('uncaughtExceptionMonitor', e => registro.error('servidor, se cerró', e));
app.post('/fallas', (req, res, next) => origenPermitido(req.headers.origin, req.headers.host) ? next() : res.status(403).end(), express.json({ limit: '4kb' }), (req, res) => { registro.deNavegador(req.body); res.status(204).end(); },
  (err, req, res, next) => res.status(400).end()); // un aviso mal hecho no devuelve la traza ni llena la consola
// solo las carpetas que usa el juego: el resto del proyecto (notas, pruebas, herramientas) no se entrega a quien entre por la red
for (const dir of ['css', 'img', 'js', 'modelos', 'vendor']) app.use('/' + dir, entrega.texto, express.static(path.join(ROOT, dir), {
  setHeaders(res, filePath) {
    res.setHeader('Cache-Control', /\.(png|webp|jpg|jpeg)$/i.test(filePath) ? 'public, max-age=300' : 'no-cache');
  }
}));
// las voces de Rubén no van en el repositorio: si faltan, respuesta vacía y el juego muestra su retrato (js/juego/ruben-radio.js)
app.get(/^\/modelos\/radio\//, (req, res) => res.status(204).end());

// servidor de internet (tools/servidor/): ENLACE es su dirección fija CLAVE la de quien puede crear partidas y CODIGO el de su sala, siempre el mismo. Ahí solo escucha a Caddy, que está en el mismo equipo y pone el https
const { ENLACE, CLAVE, CODIGO } = process.env;
if (ENLACE && !(CLAVE && CLAVE.length >= 8)) { console.error('Con ENLACE hace falta CLAVE, de 8 letras o más: si no, cualquiera crearía partidas.'); process.exit(1); }
// cuánta gente hay conectada: lo mira actualizar.sh para no cortar una partida. Solo desde el mismo equipo, no por Caddy
if (ENLACE) app.get('/estado', (req, res, next) => req.headers['x-forwarded-for'] ? next() : res.json({ conectados: partidas.conectados() }));

const servidor = app.listen(PORT, ENLACE ? '127.0.0.1' : '0.0.0.0', err => {
  if (err) { console.error(err.code === 'EADDRINUSE' ? `El puerto ${PORT} ya está en uso: ¿hay otra ventana con npm start?` : err.message); process.exit(1); }
  console.log(`Metrorunners listening on http://${ENLACE ? '127.0.0.1' : '0.0.0.0'}:${PORT}`);
  // npm run tunel: además, un enlace de internet para amigos que no están en la misma red
  if (process.argv.includes('--tunel')) {
    console.log('Abriendo el túnel de Cloudflare…');
    abrirTunel({ puerto: PORT, enlace: url => {
      partidas.ponerTunel(url);
      if (url) console.log(`Túnel listo: ${url}\nCrea la partida en http://127.0.0.1:${PORT} y copia desde ahí el enlace de invitación, que ya lleva el código.`);
    } });
  }
});
// partidas en red, en el mismo proceso y puerto (ruta /red). El mapa del servidor se carga recién al crear la primera partida.
const partidas = crearPartidas({ servidor, puerto: PORT, registro, enemigos: process.env.SIN_ENEMIGOS !== '1', fijo: ENLACE ? { url: ENLACE, clave: CLAVE, codigo: CODIGO } : null }); // SIN_ENEMIGOS=1: para las pruebas de movimiento
module.exports = { partidas, servidor };
