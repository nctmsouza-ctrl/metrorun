// Revisión de sintaxis de todos los scripts del juego, en el orden en que los carga index.html.
// 1) cada archivo por separado (errores con el nombre del archivo correcto)
// 2) todos juntos como un solo script: detecta nombres declarados dos veces entre archivos
//    (con scripts clásicos que comparten el ámbito global, eso rompe el juego al cargar).
// Uso: npm run check
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith('vendor/'));
let ok = true, all = '';
for (const f of files) {
  const code = fs.readFileSync(path.join(root, f), 'utf8');
  try { new vm.Script(code, { filename: f }); } catch (e) { ok = false; console.error('✗ ' + f + ': ' + e.message); }
  all += code + '\n;\n';
}
if (ok) { try { new vm.Script(all, { filename: 'todos-juntos' }); } catch (e) { ok = false; console.error('✗ al juntar los archivos: ' + e.message); } }
console.log(ok ? `sintaxis OK · ${files.length} archivos` : 'hay errores');
process.exit(ok ? 0 : 1);
