// Genera docs/MAPA.md: índice de código para que las IA vayan directo al archivo y la línea correctos.
// Uso: npm run mapa   (se puede volver a correr cuando cambie la estructura)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// Orden de carga real, tomado de index.html
const orden = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1].replace(/\?.*$/, ''))
  .filter((f) => f.startsWith('js/'));

const vistas = new Map(); // función de nivel superior -> archivo: si dos comparten nombre, la última pisa a la otra sin avisar
const out = [];
out.push('# Mapa de código (generado por `npm run mapa`; no editar a mano)');
out.push('');
out.push('Scripts clásicos con ámbito global; el orden de abajo es el orden de carga de `index.html`.');
out.push('Cada archivo muestra su tamaño y sus funciones de nivel superior con `línea`. Para un cambio puntual, abre el archivo con un rango de líneas (no entero).');
out.push('');

for (const rel of orden) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) { out.push(`## ${rel} (no existe)`, ''); continue; }
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split(/\r?\n/);
  const kb = (Buffer.byteLength(src) / 1024).toFixed(0);
  const cabecera = (lines.find((l) => /^\s*\/\/\s*\S/.test(l)) || '').replace(/^\s*\/\/\s*/, '').slice(0, 110);
  out.push(`## ${rel} — ${kb} KB, ${lines.length} líneas`);
  if (cabecera) out.push(`_${cabecera}_`);
  const items = [];
  for (const l of lines) { const m = l.match(/^(?:async\s+)?function\*?\s+([A-Za-z_$][\w$]*)/); if (!m) continue; if (vistas.has(m[1])) { console.error(`✗ ${m[1]} está en ${vistas.get(m[1])} y en ${rel}`); process.exitCode = 1; } vistas.set(m[1], rel); }
  lines.forEach((l, i) => {
    let m = l.match(/^ {0,2}(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/);
    if (m) return items.push(`${m[1]}:${i + 1}`);
    m = l.match(/^ {0,2}(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/);
    if (m && /^[A-Z][A-Z0-9_]{2,}$/.test(m[1])) items.push(`${m[1]}:${i + 1}`);
  });
  if (items.length) out.push('`' + items.join('` `') + '`');
  out.push('');
}

const destino = path.join(ROOT, 'docs', 'MAPA.md');
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, out.join('\n'));
console.log(`docs/MAPA.md: ${orden.length} archivos, ${(fs.statSync(destino).size / 1024).toFixed(1)} KB`);
