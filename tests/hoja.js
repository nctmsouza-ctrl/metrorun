// Arma una hoja de comparación (una imagen) con varias fotos en grilla y un rótulo por fila o por foto.
// Uso: node tests/hoja.js <salida.jpg> <columnas> <ancho de cada foto> <foto[=rótulo]>...   ("-" deja un hueco; "#Título" abre una fila de título)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [sal, cols, ancho, ...fotos] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), W = +ancho, C = +cols;
  let html = `<body style="margin:0;background:#15171a;font:600 ${Math.max(13, W / 22)}px system-ui;color:#e8e6df"><div style="display:grid;grid-template-columns:repeat(${C},${W}px);gap:4px;padding:8px;width:max-content">`;
  for (const f of fotos) {
    if (f[0] === '#') { html += `<div style="grid-column:1/-1;padding:10px 4px 2px;font-size:${Math.max(16, W / 14)}px">${f.slice(1)}</div>`; continue; }
    if (f === '-') { html += '<div></div>'; continue; }
    const [ruta, rot] = f.split('='), ext = path.extname(ruta).slice(1).replace('jpg', 'jpeg');
    html += `<div style="position:relative"><img style="width:${W}px;display:block" src="data:image/${ext};base64,${fs.readFileSync(ruta).toString('base64')}">` + (rot ? `<span style="position:absolute;left:6px;top:4px;text-shadow:0 0 4px #000,0 0 2px #000">${rot}</span>` : '') + '</div>';
  }
  const p = await b.newPage(); await p.setContent(html + '</div></body>'); await p.waitForTimeout(300);
  const el = await p.$('body > div'); await el.screenshot({ path: path.resolve(sal), type: 'jpeg', quality: 88 });
  await b.close(); console.log('hoja', sal);
})();
