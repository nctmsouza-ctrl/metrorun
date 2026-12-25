const express = require('express');
const fs = require('fs');
const path = require('path');
const { crearPartidas } = require('./sim/partidas');
const { abrirTunel } = require('./sim/tunel');
const { crearEntrega } = require('./sim/entrega');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const entrega = crearEntrega(ROOT);
const JS = 'application/javascript; charset=utf-8';

function buildServePayload() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scriptRe = /[ \t]*<script src="(js\/[^"]+)"><\/script>\r?\n?/g;
  const files = [];
  let m;
  while ((m = scriptRe.exec(html)) !== null) files.push(m[1]);
  const bundle = files
    .map(f => `/* === ${f} === */\n` + fs.readFileSync(path.join(ROOT, f), 'utf8'))
    .join('\n;\n');
  let replaced = false;
  const servedHtml = html.replace(scriptRe, () => {
    if (replaced) return '';
    replaced = true;
    return `<script src="js/all.js?v=${entrega.huella(bundle)}"></script>\n`;
  });
  return { servedHtml, bundle };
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
  res.type('html').send(buildServePayload().servedHtml.replace('<script src="modelos/modelos.js"></script>', () => etiquetas).replace('data-partes="0"', `data-partes="${P.length + 2}"`)); // ?prueba: escena chica de las pruebas, sin los modelos (PRUEBA en js/core/arranque.js)
});

// pantalla dividida: dos mitades del juego, cada una un jugador de la misma sala
app.get('/dividida', (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.sendFile('dividida.html', { root: ROOT }); });

// con ?v= de lo que hay ahora, el navegador lo guarda; con otra (se editó algo entre la página y esto) va lo de ahora, sin guardarse
app.get('/js/all.js', (req, res, next) => {
  const { bundle } = buildServePayload(), v = entrega.huella(bundle);
  entrega.enviar(req, res, 'all-' + v, bundle, JS, req.query.v === v ? entrega.PARA_SIEMPRE : 'no-cache').catch(next);
});
app.get(/^\/modelos\/pedazo-(\d+)\.js$/, (req, res, next) => {
  const p = entrega.modelos()[req.params[0]];
  if (!p) return res.status(404).end();
  entrega.enviar(req, res, 'pedazo-' + p.v, p.codigo, JS, req.query.v === p.v ? entrega.PARA_SIEMPRE : 'no-cache').catch(next);
});

// solo las carpetas que usa el juego: el resto del proyecto (notas, pruebas, herramientas) no se entrega a quien entre por la red
for (const dir of ['css', 'img', 'js', 'modelos', 'vendor']) app.use('/' + dir, entrega.texto, express.static(path.join(ROOT, dir), {
  setHeaders(res, filePath) {
    res.setHeader('Cache-Control', /\.(png|webp|jpg|jpeg)$/i.test(filePath) ? 'public, max-age=300' : 'no-cache');
  }
}));
// las voces de Rubén no van en el repositorio: si faltan, respuesta vacía y el juego muestra su retrato (js/juego/ruben-radio.js)
app.get(/^\/modelos\/radio\//, (req, res) => res.status(204).end());

const servidor = app.listen(PORT, '0.0.0.0', err => {
  if (err) { console.error(err.code === 'EADDRINUSE' ? `El puerto ${PORT} ya está en uso: ¿hay otra ventana con npm start?` : err.message); process.exit(1); }
  console.log(`Metrorunners listening on http://0.0.0.0:${PORT}`);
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
const partidas = crearPartidas({ servidor, puerto: PORT, enemigos: process.env.SIN_ENEMIGOS !== '1' }); // SIN_ENEMIGOS=1: para las pruebas de movimiento
module.exports = { partidas, servidor };
