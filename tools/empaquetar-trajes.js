// Empaqueta los trajes por nivel (modelos/trajes/) en un archivo .js por traje, que el juego pide solo cuando alguien lo lleva puesto (js/juego/trajes.js).
// t_<vocación>_<nivel>.glb: piezas del traje (malla con huesos y sus texturas) · c_<vocación>_<nivel>.webp: color del cuerpo con ese traje, y al lado .tapa: lo que el traje tapa siempre (tools/trajes-tapado.py).
// p_vecina, p_trabajador: el cuerpo entero de quien todavía no tiene vocación (tools/blender/sobrevivientes.py).
// p_catalina, p_nacho, p_rosa, p_elba, p_washington: la gente de PM-01 (tools/blender/npc/refugio.py).
// p_elisa y los demás de CONFIG.gente: runners caídos, Topos y comunidades (tools/blender/npc/gente.py).
// Va como .js y no como .avif/.glb para que funcione igual abriendo index.html con doble clic. Los originales quedan intactos.
// Uso: npm run trajes [vocación | c_ para solo los colores]   (después de tools/blender/trajes/hacer.py)
const fs = require('fs'), path = require('path'), { empaca, avif } = require('./empaquetar-modelos');
const dir = path.join(__dirname, '..', 'modelos', 'trajes'), solo = process.argv[2] || '', peso = {}; let total = 0;
// copia más liviana de las criaturas de City Point (ver «afina» en empaquetar-modelos.js). Comparadas de cerca con la original: con más error que este se les nota en la cara, y a El Pliegue con cualquiera
const LIMPIA = { crf: [20, 22, 24] }, FINO = { error: 0.0005, giro: 4 }, AFINA = { t_p_abrazo: LIMPIA, t_p_cortina: LIMPIA, t_p_tabique: { tri: 50000, ...FINO, crf: [25, 29, 28] }, t_p_pliegue: { crf: [26, 30, 30] }, t_p_ovillo: { tri: 50000, ...FINO, crf: [26, 30, 30] } };
for (const f of fs.readdirSync(dir).filter(f => /\.(glb|webp)$/.test(f) && f.includes(solo)).sort()) {
  const n = f.replace(/\.\w+$/, ''); let s, nota = '';
  if (f.endsWith('.glb')) { const r = empaca(n, dir, true, { clase: n.startsWith('p_') || /^t_[a-z]+_\d$/.test(n), voc: /^t_[a-z]+_\d$/.test(n), ...AFINA[n] }); s = r.sale.toString('base64'); nota = r.nt + ' triángulos (' + r.lods.join('/') + ' de lejos)'; }
  else { const a = avif({ mime: 'image/webp', bytes: fs.readFileSync(path.join(dir, f)) }, 0); const t = path.join(dir, n + '.tapa'); s = a.mime + ',' + a.bytes.toString('base64') + (fs.existsSync(t) ? ',' + fs.readFileSync(t).toString('base64') : ''); }
  const out = '/* generado por tools/empaquetar-trajes.js: no editar ni leer */\nwindow.MODELOS_GLB[' + JSON.stringify(n) + ']="' + s + '";\n';
  fs.writeFileSync(path.join(dir, n + '.js'), out); total += out.length; peso[n] = out.length; console.log(n.padEnd(18), (out.length / 1024).toFixed(0).padStart(5) + ' KB', nota);
}
console.log('trajes · ' + Object.keys(peso).length + ' archivos · ' + (total / 1048576).toFixed(1) + ' MB');
