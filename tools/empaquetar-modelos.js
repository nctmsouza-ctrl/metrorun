// Empaqueta los modelos .glb de modelos/ en modelos/modelos.js (base64), para que el juego
// los cargue también abriendo index.html con doble clic (file:// no permite leer .glb con fetch).
// Uso: npm run modelos   (después de regenerar un .glb con Blender; ver tools/blender/)
// modelos/ está en .agentignore: las IA no deben leer ese archivo (son datos, no código).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'modelos');
const glbs = fs.readdirSync(dir).filter(f => f.endsWith('.glb')).sort();
let out = '/* generado por tools/empaquetar-modelos.js: no editar ni leer (datos base64) */\nwindow.MODELOS_GLB={\n';
for (const f of glbs) {
  const b64 = fs.readFileSync(path.join(dir, f)).toString('base64');
  out += JSON.stringify(f.replace(/\.glb$/, '')) + ':"' + b64 + '",\n';
}
out += '};\n';
fs.writeFileSync(path.join(dir, 'modelos.js'), out);
console.log('modelos/modelos.js · ' + glbs.length + ' modelos · ' + (Buffer.byteLength(out) / 1024).toFixed(0) + ' KB');
