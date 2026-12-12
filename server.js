const express = require('express');
const fs = require('fs');
const path = require('path');
const { crearPartidas } = require('./sim/partidas');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;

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
    return '<script src="js/all.js"></script>\n';
  });
  return { servedHtml, bundle };
}

app.get(['/', '/index.html'], (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.type('html').send(buildServePayload().servedHtml);
});

app.get('/js/all.js', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.type('application/javascript; charset=utf-8').send(buildServePayload().bundle);
});

app.use(express.static(ROOT, {
  setHeaders(res, filePath) {
    res.setHeader('Cache-Control', /\.(png|webp|jpg|jpeg)$/i.test(filePath) ? 'public, max-age=300' : 'no-store');
  }
}));

const servidor = app.listen(PORT, '0.0.0.0', err => {
  if (err) { console.error(err.code === 'EADDRINUSE' ? `El puerto ${PORT} ya está en uso: ¿hay otra ventana con npm start?` : err.message); process.exit(1); }
  console.log(`Cyber-Vet listening on http://0.0.0.0:${PORT}`);
});
// partidas en red, en el mismo proceso y puerto (ruta /red). El mapa del servidor se carga recién al crear la primera partida.
crearPartidas({ servidor, puerto: PORT });
