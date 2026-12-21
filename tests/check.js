// Revisión de sintaxis de todos los scripts del juego, en el orden en que los carga index.html.
// 1) cada archivo por separado (errores con el nombre del archivo correcto)
// 2) todos juntos como un solo script: detecta nombres declarados dos veces entre archivos
//    (con scripts clásicos que comparten el ámbito global, eso rompe el juego al cargar).
// Uso: npm run check
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith('vendor/') && !f.startsWith('modelos/')); // modelos/: datos base64 generados
// Guardia de tamaño (ahorra tokens a las IA): aviso si un archivo pasa de MAX_KB; error si una línea pasa de MAX_LINEA
// (así no vuelven a entrar datos base64 ni código aplastado en una sola línea). Las imágenes van en img/.
const MAX_KB = 40, MAX_LINEA = 2000;
let ok = true, all = '';
for (const f of files) {
  const code = fs.readFileSync(path.join(root, f), 'utf8');
  const kb = Buffer.byteLength(code) / 1024;
  if (kb > MAX_KB) console.warn(`⚠ ${f}: ${kb.toFixed(0)} KB (> ${MAX_KB} KB); conviene partirlo por responsabilidad`);
  const larga = code.split(/\r?\n/).findIndex((l) => l.length > MAX_LINEA);
  if (larga >= 0) { ok = false; console.error(`✗ ${f}:${larga + 1}: línea de más de ${MAX_LINEA} caracteres (¿datos embebidos? muévelos a img/ o data/)`); }
  try { new vm.Script(code, { filename: f }); } catch (e) { ok = false; console.error('✗ ' + f + ': ' + e.message); }
  all += code + '\n;\n';
}
if (ok) {
  try { new vm.Script(all, { filename: 'todos-juntos' }); } catch (e) { ok = false; console.error('✗ al juntar los archivos: ' + e.message); }
  // dos funciones con el mismo nombre no dan error: la que carga después reemplaza a la otra sin avisar
  const F = new Map(); for (const f of files) for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/^(?:async )?function\*? *([\w$]+)/gm)) { if (F.has(m[1])) { ok = false; console.error(`✗ función repetida: ${m[1]} (${F.get(m[1])} y ${f})`); } else F.set(m[1], f); }
  // 0.3c: verifica que los contratos globales documentados en docs/INTERFACES.md existen en el orden de carga
  const contratos = ['CONFIG', 'LOOT_TABLES', 'lootTableFor', 'rollLoot', 'MAIPU_DATA', 'MAIPU_MAP', 'st', 'cam', 'GS', 'physics', 'updCamera', 'updCombat', 'zModel', 'createMetroBackpack', 'createMetroBase', 'createSceneManager', 'hud'];
  for (const sym of contratos) {
    if (!new RegExp(`\\b(const|let|var|function|window\\.)\\s*${sym}\\b|${sym}\\s*=`).test(all)) {
      ok = false; console.error(`✗ contrato faltante (docs/INTERFACES.md): ${sym}`);
    }
  }
}
console.log(ok ? `sintaxis OK · ${files.length} archivos` : 'hay errores');
process.exit(ok ? 0 : 1);
