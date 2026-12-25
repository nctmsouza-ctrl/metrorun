// Empaqueta el botín que se ve (modelos/botin/*.glb, de tools/blender/botin.py) en un solo archivo, que el juego pide al acercarse al primer punto (js/juego/botin-vista.js).
// Va aparte de modelos.js para no hacer más larga la entrada, y como .js para que funcione igual abriendo index.html con doble clic.
// Uso: npm run botin
const fs = require('fs'), path = require('path'), { empaca } = require('./empaquetar-modelos');
const dir = path.join(__dirname, '..', 'modelos', 'botin'); let out = '/* generado por tools/empaquetar-botin.js: no editar ni leer */\nObject.assign(window.MODELOS_GLB||(window.MODELOS_GLB={}),{\n', n = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.glb')).sort()) { const r = empaca(f.slice(0, -4), dir, false); out += JSON.stringify(f.slice(0, -4)) + ':"' + r.sale.toString('base64') + '",\n'; n++; }
fs.writeFileSync(path.join(dir, 'botin.js'), out + '});\n');
console.log('botín · ' + n + ' modelos · ' + (out.length / 1048576).toFixed(2) + ' MB');
